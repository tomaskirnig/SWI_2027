import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

interface DailyLimitEvalResult {
  exceeded: boolean;
  focusDay: string;
  usedOnFocusDay: number;
  requestedOnFocusDay: number;
}

interface ReservationRecord {
  user_id: string;
  hamster_id: string;
  status: string;
  start_time: string;
  end_time: string;
}

const htmlPath = path.resolve(__dirname, '../public/index.html');
const html = fs.readFileSync(htmlPath, 'utf8');

const startMarker = '// === DAILY_LIMIT_HELPERS_START ===';
const endMarker = '// === DAILY_LIMIT_HELPERS_END ===';
const startIdx = html.indexOf(startMarker);
const endIdx = html.indexOf(endMarker);

assert(startIdx !== -1 && endIdx !== -1 && endIdx > startIdx, 'Chybí blok DAILY_LIMIT_HELPERS v public/index.html');
const helperCode = html.slice(startIdx, endIdx + endMarker.length);

const context: Record<string, unknown> = { myReservations: [] };
vm.createContext(context);
vm.runInContext(helperCode, context);

const evaluateDailyLimitForInterval = context.evaluateDailyLimitForInterval as (
  userId: string,
  hamsterId: string,
  start: Date,
  end: Date,
  reservationsList?: ReservationRecord[]
) => DailyLimitEvalResult;

const calculateUsedMinutesPerDay = context.calculateUsedMinutesPerDay as (
  userId: string,
  hamsterId: string,
  reservationsList?: ReservationRecord[]
) => Map<string, number>;

assert.equal(typeof evaluateDailyLimitForInterval, 'function');
assert.equal(typeof calculateUsedMinutesPerDay, 'function');

console.log('=== Křečkomat – Unit/VM testy denního limitu v UI (F2) ===\n');

// T-UI-01: PENDING_APPROVAL se započítá do denního limitu (BR-04 v0.2)
{
  const existing: ReservationRecord[] = [
    {
      user_id: 'student_jana',
      hamster_id: 'archimedes',
      status: 'PENDING_APPROVAL',
      start_time: '2027-10-01T10:00:00.000Z',
      end_time: '2027-10-01T10:20:00.000Z',
    },
  ];
  const over = evaluateDailyLimitForInterval(
    'student_jana',
    'archimedes',
    new Date('2027-10-01T12:00:00.000Z'),
    new Date('2027-10-01T12:15:00.000Z'),
    existing
  );
  assert.equal(over.exceeded, true);
  assert.equal(over.usedOnFocusDay, 20);

  const exact = evaluateDailyLimitForInterval(
    'student_jana',
    'archimedes',
    new Date('2027-10-01T12:00:00.000Z'),
    new Date('2027-10-01T12:10:00.000Z'),
    existing
  );
  assert.equal(exact.exceeded, false);
  console.log('[PASS] T-UI-01: PENDING_APPROVAL se započítává do denního limitu (20+15 blok, 20+10 OK).');
}

// T-UI-02: Rezervace 00:10–00:25 v Europe/Prague (UTC předchozí den) se započte do správného dne
{
  const existing: ReservationRecord[] = [
    {
      user_id: 'student_jana',
      hamster_id: 'ferda',
      status: 'CONFIRMED',
      start_time: '2027-07-01T22:10:00.000Z', // 2027-07-02 00:10 Europe/Prague (UTC+2)
      end_time: '2027-07-01T22:25:00.000Z',
    },
  ];
  const map = calculateUsedMinutesPerDay('student_jana', 'ferda', existing);
  assert.equal(map.get('2027-07-01') || 0, 0);
  assert.equal(map.get('2027-07-02'), 15);
  console.log('[PASS] T-UI-02: Noční rezervace s odlišným UTC datem se započte do pražského kalendářního dne.');
}

// T-UI-03: Interval přes půlnoc 23:50–00:10 při vyčerpaných 20 min v 1. dni projde (30 min a 10 min)
{
  const existing: ReservationRecord[] = [
    {
      user_id: 'student_jana',
      hamster_id: 'ferda',
      status: 'CONFIRMED',
      start_time: '2027-10-01T12:00:00.000Z',
      end_time: '2027-10-01T12:20:00.000Z',
    },
  ];
  const res = evaluateDailyLimitForInterval(
    'student_jana',
    'ferda',
    new Date('2027-10-01T21:50:00.000Z'), // 23:50 Europe/Prague
    new Date('2027-10-01T22:10:00.000Z'), // 00:10 Europe/Prague (další den)
    existing
  );
  assert.equal(res.exceeded, false);
  console.log('[PASS] T-UI-03: Půlnoční interval 23:50–00:10 při 20 min vyčerpání v 1. dni projde (30 a 10 min).');
}

// T-UI-04: Stejný půlnoční interval při vyčerpaných 25 min v 1. dni je odmítnut (25+10=35 > 30)
{
  const existing: ReservationRecord[] = [
    {
      user_id: 'student_jana',
      hamster_id: 'ferda',
      status: 'CONFIRMED',
      start_time: '2027-10-01T12:00:00.000Z',
      end_time: '2027-10-01T12:25:00.000Z',
    },
  ];
  const res = evaluateDailyLimitForInterval(
    'student_jana',
    'ferda',
    new Date('2027-10-01T21:50:00.000Z'),
    new Date('2027-10-01T22:10:00.000Z'),
    existing
  );
  assert.equal(res.exceeded, true);
  assert.equal(res.focusDay, '2027-10-01');
  assert.equal(res.usedOnFocusDay, 25);
  console.log('[PASS] T-UI-04: Půlnoční interval 23:50–00:10 při 25 min vyčerpání v 1. dni je odmítnut.');
}

// T-UI-05: shodná přesnost limitu jako na serveru, včetně součtu více rezervací.
{
  const start = new Date('2027-10-01T14:00:02.009Z');
  const end = new Date(start.getTime() + 1_800_000);
  assert.equal(evaluateDailyLimitForInterval('u', 'ferda', start, end, []).exceeded, false);
  assert.equal(evaluateDailyLimitForInterval('u', 'ferda', start, new Date(end.getTime() + 1), []).exceeded, true);
  const existing: ReservationRecord[] = [0, 1, 2].map(i => ({
    user_id: 'u', hamster_id: 'ferda', status: 'CONFIRMED',
    start_time: new Date(start.getTime() - (i + 1) * 1_200_000).toISOString(),
    end_time: new Date(start.getTime() - (i + 1) * 1_200_000 + 400_001).toISOString(),
  }));
  const remaining = 1_800_000 - 3 * 400_001;
  assert.equal(evaluateDailyLimitForInterval('u', 'ferda', start, new Date(start.getTime() + remaining), existing).exceeded, false);
  assert.equal(evaluateDailyLimitForInterval('u', 'ferda', start, new Date(start.getTime() + remaining + 1), existing).exceeded, true);
  console.log('[PASS] T-UI-05: Přesně 30 min se sekundami, milisekundami a více záznamy projde; 1 ms navíc ne.');
}

console.log('\nPASS: 5, FAIL: 0');
