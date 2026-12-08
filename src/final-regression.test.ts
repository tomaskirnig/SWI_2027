import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { once } from 'node:events';
import { setTimeout as delay } from 'node:timers/promises';
import { app } from './app';
import { pool } from './db';
import { repository } from './repository';
import { initializeDatabase } from './service';
import { resetNotificationSender, setNotificationSender } from './notification';

const minute = 60_000;
const now = Date.parse('2032-01-05T07:00:00Z');
const start = Date.parse('2032-01-05T10:00:00Z');
const runId = `final-${randomUUID().slice(0, 8)}`;
let sequence = 0;

interface ApiBody {
  id?: number;
  status?: string;
  warning?: string;
  error?: string;
  start_time?: string;
  end_time?: string;
}

async function request(base: string, method: string, path: string, body?: unknown, time?: number) {
  const headers: Record<string, string> = { 'content-type': 'application/json' };
  if (time !== undefined) headers['x-current-time'] = new Date(time).toISOString();
  const response = await fetch(base + path, {
    method,
    headers,
    signal: AbortSignal.timeout(20_000),
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  return { status: response.status, body: await response.json() as ApiBody };
}

type Reply = Awaited<ReturnType<typeof request>>;

async function fixture() {
  const suffix = ++sequence;
  const user = `${runId}-user-${suffix}`;
  const hamster = `${runId}-hamster-${suffix}`;
  await pool.query(`INSERT INTO hamsters (id, name, is_active, requires_approval)
    VALUES ($1, $1, true, false)`, [hamster]);
  return { user, hamster };
}

type Fixture = Awaited<ReturnType<typeof fixture>>;

function create(base: string, target: Fixture, from: number, to: number, time?: number) {
  return request(base, 'POST', '/api/reservations', {
    user_id: target.user,
    hamster_id: target.hamster,
    start_time: new Date(from).toISOString(),
    end_time: new Date(to).toISOString(),
  }, time);
}

async function stored(base: string, id: number) {
  const response = await request(base, 'GET', `/api/reservations/${id}`);
  assert.equal(response.status, 200);
  const { rows: outbox } = await pool.query<{
    id: number; recipient: string; message: string; status: string;
  }>('SELECT id, recipient, message, status FROM notifications_outbox WHERE reservation_id=$1 ORDER BY id', [id]);
  return { reservation: response.body, outbox };
}

async function noReservation(target: Fixture) {
  const { rows: [row] } = await pool.query<{ count: number }>(
    'SELECT COUNT(*)::int AS count FROM reservations WHERE user_id=$1 AND hamster_id=$2',
    [target.user, target.hamster]);
  assert.equal(row.count, 0, 'Odmítnutý Create nesmí vložit rezervaci.');
}

function createdId(reply: Reply): number {
  assert.equal(reply.status, 201, JSON.stringify(reply.body));
  assert.equal(reply.body.status, 'DRAFT');
  assert.equal(typeof reply.body.id, 'number');
  return reply.body.id!;
}

async function confirm(base: string, id: number, target: Fixture) {
  return request(base, 'POST', `/api/reservations/${id}/confirm`, { user_id: target.user }, now);
}

async function testDailyLimit(base: string) {
  // Přesně 30 minut i při začátku mimo celou minutu. Tyto dvě hodnoty
  // reprodukovaly původní součet 30.000000000000004 minut.
  for (const offset of [2_000, 9]) {
    const target = await fixture();
    const from = start + offset;
    const to = from + 30 * minute;
    const id = createdId(await create(base, target, from, to, now));
    const reply = await confirm(base, id, target);
    assert.equal(reply.status, 200, JSON.stringify(reply.body));
    assert.equal(reply.body.status, 'CONFIRMED');
    const after = await stored(base, id);
    assert.equal(after.reservation.status, 'CONFIRMED');
    assert.equal(after.reservation.start_time, new Date(from).toISOString());
    assert.equal(after.reservation.end_time, new Date(to).toISOString());
  }

  const tooLong = await fixture();
  const refusedCreate = await create(base, tooLong, start, start + 30 * minute + 1, now);
  assert.equal(refusedCreate.status, 400);
  assert.match(refusedCreate.body.error ?? '', /limit/i);
  await noReservation(tooLong);

  // Přímá fixture dovoluje ověřit nezávislou kontrolu Confirm, i když
  // takto dlouhý interval už opravený Create nepřijme.
  const { rows: [draft] } = await pool.query<{ id: number }>(`
    INSERT INTO reservations (user_id, hamster_id, start_time, end_time, status)
    VALUES ($1, $2, $3, $4, 'DRAFT') RETURNING id`,
  [tooLong.user, tooLong.hamster, new Date(start), new Date(start + 30 * minute + 1)]);
  const before = await stored(base, draft.id);
  const refusedConfirm = await confirm(base, draft.id, tooLong);
  assert.equal(refusedConfirm.status, 400);
  assert.match(refusedConfirm.body.error ?? '', /limit/i);
  assert.deepEqual(await stored(base, draft.id), before);

  // Dvě uložené alokace a nový interval mají dohromady přesně
  // 1 800 000 ms. Součet jejich desetinných minut dříve přesáhl 30.
  const total = await fixture();
  const durations = [1_391_888, 28_243, 379_869];
  assert.equal(durations.reduce((sum, duration) => sum + duration, 0), 30 * minute);
  for (const [index, duration] of durations.slice(0, 2).entries()) {
    const from = start + index * 60 * minute;
    await pool.query(`INSERT INTO reservations (user_id, hamster_id, start_time, end_time, status)
      VALUES ($1, $2, $3, $4, 'CONFIRMED')`,
    [total.user, total.hamster, new Date(from), new Date(from + duration)]);
  }
  const from = start + 120 * minute;
  const id = createdId(await create(base, total, from, from + durations[2], now));
  const reply = await confirm(base, id, total);
  assert.equal(reply.status, 200, JSON.stringify(reply.body));
  assert.equal((await stored(base, id)).reservation.status, 'CONFIRMED');
  console.log('[PASS] FINAL-01: Create/Confirm přesně 30 min včetně sekund, ms a součtu; +1 ms odmítnuto bez vedlejšího zápisu');
}

async function testPostCommitFailure(base: string) {
  for (const operation of ['confirm', 'cancel'] as const) {
    for (const failure of ['sender', 'sent-status'] as const) {
      const target = await fixture();
      const id = createdId(await create(base, target, start, start + 10 * minute, now));
      if (operation === 'cancel') assert.equal((await confirm(base, id, target)).status, 200);
      const before = await stored(base, id);
      const originalUpdate = repository.updateOutboxStatus;
      const attempts: string[] = [];
      let senderCalls = 0;
      try {
        setNotificationSender(async () => {
          senderCalls++;
          if (failure === 'sender') throw new Error('FINAL: simulované selhání odesílače.');
        });
        // Změna rezervace i INSERT outboxu zůstávají skutečné a commitují
        // do PostgreSQL. Selže pouze pozdější zápis výsledku doručování.
        repository.updateOutboxStatus = async (_notificationId, status) => {
          attempts.push(status);
          throw new Error('FINAL: simulované selhání zápisu stavu outboxu po COMMIT.');
        };
        const reply = await request(base, 'POST', `/api/reservations/${id}/${operation}`, { user_id: target.user }, now);
        assert.equal(reply.status, 200, JSON.stringify(reply.body));
        const expectedStatus = operation === 'confirm' ? 'CONFIRMED' : 'CANCELLED';
        assert.equal(reply.body.status, expectedStatus);
        assert.equal(typeof reply.body.warning, 'string');
        assert(reply.body.warning!.trim().length > 0);
        assert.equal(senderCalls, 1);
        assert(attempts.includes(failure === 'sender' ? 'FAILED' : 'SENT'));
        const after = await stored(base, id);
        assert.equal(after.reservation.status, expectedStatus);
        assert.equal(after.outbox.length, before.outbox.length + 1);
        assert.deepEqual(after.outbox.slice(0, before.outbox.length), before.outbox);
        assert.equal(after.outbox.at(-1)!.recipient, target.user);
        assert.equal(after.outbox.at(-1)!.status, 'PENDING');
      } finally {
        repository.updateOutboxStatus = originalUpdate;
        resetNotificationSender();
      }
    }
  }
  console.log('[PASS] FINAL-02: Confirm/Cancel zachovají HTTP 200, warning a commit při selhání senderu nebo zápisu SENT/FAILED');
}

async function waitForHamsterLock(blocker: number, cutoff: number) {
  while (Date.now() < cutoff) {
    const { rows } = await pool.query<{ query: string }>(`
      SELECT query FROM pg_stat_activity
      WHERE datname=current_database() AND wait_event_type='Lock'
        AND $1::integer=ANY(pg_blocking_pids(pid))`, [blocker]);
    if (Date.now() < cutoff && rows.some(row => /FROM\s+hamsters\b/i.test(row.query))) return;
    await delay(20);
  }
  assert.fail('Create nezačal před lhůtou prokazatelně čekat na zámek tabulky hamsters.');
}

async function createWhileLocked(base: string, releaseAfterCutoff: boolean) {
  const target = await fixture();
  const cutoff = Date.now() + (releaseAfterCutoff ? 5_000 : 10_000);
  const from = cutoff + 15 * minute;
  const holder = await pool.connect();
  let pending: Promise<Reply> | undefined;
  let released = false;
  try {
    await holder.query('BEGIN');
    const { rows: [{ pid }] } = await holder.query<{ pid: number }>('SELECT pg_backend_pid() AS pid');
    // Obyčejný SELECT v Create nečeká na řádkový FOR UPDATE.
    // ACCESS EXCLUSIVE prokáže skutečné čekání jeho načítání katalogu.
    await holder.query('LOCK TABLE hamsters IN ACCESS EXCLUSIVE MODE');
    pending = create(base, target, from, from + 10 * minute);
    void pending.catch(() => {});
    await waitForHamsterLock(pid, cutoff);
    if (releaseAfterCutoff) {
      while (Date.now() <= cutoff) await delay(cutoff - Date.now() + 30);
    } else {
      assert(Date.now() < cutoff, 'Kontrolní případ musí uvolnit zámek před lhůtou.');
    }
    await holder.query('COMMIT');
    released = true;
  } finally {
    if (!released) await holder.query('ROLLBACK').catch(() => {});
    holder.release();
    await pending?.catch(() => {});
  }
  assert(pending);
  const reply = await pending;
  if (releaseAfterCutoff) {
    assert.equal(reply.status, 400, JSON.stringify(reply.body));
    assert.match(reply.body.error ?? '', /nejpozději 15 minut/i);
    await noReservation(target);
  } else {
    const id = createdId(reply);
    assert.equal((await stored(base, id)).reservation.status, 'DRAFT');
  }
}

async function testCreateDecisionTime(base: string) {
  await createWhileLocked(base, false);
  await createWhileLocked(base, true);
  const exact = await fixture();
  const id = createdId(await create(base, exact, start, start + 10 * minute, start - 15 * minute));
  assert.equal((await stored(base, id)).reservation.status, 'DRAFT');
  const late = await fixture();
  const reply = await create(base, late, start, start + 10 * minute, start - 15 * minute + 1);
  assert.equal(reply.status, 400);
  assert.match(reply.body.error ?? '', /nejpozději 15 minut/i);
  await noReservation(late);
  console.log('[PASS] FINAL-03: Create po skutečném čekání na PostgreSQL posoudí živý čas; přesný override zůstává deterministický');
}

async function main() {
  await initializeDatabase();
  // HTTP aplikace bez časovače OP-06 a vlastní fixtures bez TRUNCATE.
  const server = app.listen(0, '127.0.0.1');
  try {
    await once(server, 'listening');
    const address = server.address();
    assert(address && typeof address !== 'string');
    const base = `http://127.0.0.1:${address.port}`;
    await testDailyLimit(base);
    await testPostCommitFailure(base);
    await testCreateDecisionTime(base);
    console.log('FINAL REGRESSION PASS: 3; FAIL: 0');
  } finally {
    resetNotificationSender();
    if (server.listening) await new Promise<void>(resolve => server.close(() => resolve()));
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; }).finally(() => pool.end());
