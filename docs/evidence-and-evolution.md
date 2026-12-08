# Evidence a evoluce

## C01 Engineering Spike — A: Persistence

**Question / unknown:**
Dokážeme z Node.js a TypeScriptu pomocí knihovny `pg` uložit rezervaci do PostgreSQL a načíst ji zpět beze změny dat?

**What we did:**
Vytvořili jsme skript `src/spike.ts`, který vytvoří tabulku `reservations`, vloží testovací rezervaci a načte ji podle vráceného ID. Ověří ID, uživatele, křečka, oba časy a stav. Spouští se příkazem `npm run spike` (`tsc && node dist/spike.js`); při chybě vrací kód `1`.

**Observed result:**
Běh proti skutečné lokální PostgreSQL vytvořil tabulku, uložil rezervaci s ID `1` a ověřil shodu všech polí po načtení. Návratový kód byl `0`. Při samostatné kontrole nedostupné databáze skript správně vrátil kód `1`.

- Datum ověření: 16. 9. 2026.
- Spustil: Codex při společné kontrole v lokálním prostředí projektu.
- Prostředí: Windows, Node.js `v22.14.0`, PostgreSQL `17.11`.
- Databáze: testovací `hamster_reservations`.
- Příkaz: `npm run spike`.

Krátký výňatek ze skutečného výstupu úspěšného běhu:

```text
✅ Rezervace uložena s ID: 1
✅ Spike úspěšný: Načtená data odpovídají uloženým datům!
```

**Decision / what changes because of the result:**
Ponecháváme knihovnu `pg` a připojení přes pool jako základ pro rezervační API. Uložení a načtení dat je ověřené; dalším krokem je napojení API a business pravidel, která tento spike netestuje.

## Change + review smyčka

- Zadání: [issue #1 — Ověření ukládání do databáze](https://github.com/tomaskirnig/SWI_2027/issues/1).
- Implementace: [PR #3 — Persistence](https://github.com/tomaskirnig/SWI_2027/pull/3), autor `tomaskirnig`.
- Review: [schválení od Theromantus](https://github.com/tomaskirnig/SWI_2027/pull/3#pullrequestreview-5221734632), 16. 9. 2026 v 10:55 UTC.
- Integrace: `MartySagin`, 16. 9. 2026 v 11:23 UTC, merge commit `979e3e2`.
- Offline export issue, PR a schválení pro ZIP: [github-evidence-export.md](github-evidence-export.md#1-c01-change--review-smyčka).

---

## Evidence C02: specifikace → běžící aplikace

Historický záznam C02 před refaktoringem. Následující části C03/C05 a oddíl oprav z 22. 10. 2026 popisují další vývoj; nová ověření nejsou zpětně vydávána za původní běh.

**Přijatá baseline:**  
Specification Baseline v0.1 (základní operace Create, Check Availability, Confirm, Cancel) a Baseline v0.2 (rozšíření o schvalovací proces se správcem křečka a automatickou expiraci).

**Předvedené základní operace:**  
1. `OP-01 Create Reservation` (vytvoření návrhu `DRAFT` s předběžnou kontrolou).
2. `OP-02 Check Availability` (čtecí dotaz na dostupnost křečka bez změny stavu).
3. `OP-03 Confirm Reservation` (přímé potvrzení nebo přechod do `PENDING_APPROVAL`).
4. `OP-04 Cancel Reservation` (storno před začátkem z `DRAFT`, `CONFIRMED` i `PENDING_APPROVAL`).
5. `OP-05 Approve / Reject Reservation` (schválení či zamítnutí správcem křečka).
6. `OP-06 Expire Reservations` (automatická expirace žádostí 1h před začátkem).

**Skutečně provedené automatizované ověření:**

Byl vytvořen integrační ověřovací skript `src/verify.ts`,
spouštěný příkazem:

```bash
npm run verify
```

Ověření zahrnuje:

- vytváření rezervací a validaci vstupů,
- dostupnost a překryvy intervalů,
- denní limit student–křeček,
- potvrzení a rušení rezervací,
- souběžné operace Confirm / Cancel,
- souběžná konfliktní potvrzení,
- schvalovací proces `PENDING_APPROVAL`,
- zamítnutí a ručně/testem spouštěnou expiraci,
- selhání doručení Notification Service bez vrácení úspěšné změny stavu.

Byly spuštěny všechny scénáře `V-01` až `V-26`, včetně doplňkových scénářů `V-15A`, `V-15B`, `V-20A` a `V-20B`.

**Historie a nové ověření po opravě assertions:**
Původní běh vykázal 30 PASS / 0 FAIL. Následnou kontrolou v auditu bylo zjištěno, že původní import `import { assert } from 'console'` nevyhazoval při nesplněné podmínce výjimku, což mohlo propustit skrytá selhání. V souboru `src/verify.ts` byl import opraven na `import assert from 'node:assert/strict'`. Správná detekce selhání byla prakticky prokázána dočasným scénářem s `assert(false)`, který spolehlivě skončil jako `[FAIL]`. Následně byly všechny scénáře spuštěny se striktními assertions.

Výsledek skutečného nového běhu:

```text
PASS: 30
FAIL: 0
CELKEM: 30
```

Všechny definované ověřovací scénáře prošly se striktními assertions úspěšně.

- Datum nového běhu: 15. 10. 2026.
- Referenční commit uložené C02 baseline: `b05507977e7aaa4c0132f206c4bc21c91024f184` (historická větev `codex/c02-basic-operations`).
- Prostředí: dedikovaná cloudová PostgreSQL (Supabase).
- Příkaz: `npm run verify`.
- Výsledek: `30 PASS`, `0 FAIL`.
- Rozsah: Integrační a doménové ověření aplikačních operací, souběhu a transakcí (nejedná se o plný HTTP E2E walking skeleton, který náleží do CP1).

**Nalezené nesoulady a způsob vyřešení:**  
- Operace Create, Confirm a Cancel používají časovou hranici
  `currentTime <= start - 15 min`.
- Pro schvalovací proces Baseline v0.2 byla zavedena samostatná
  hranice: Správce křečka může rozhodnout pouze při
  `currentTime < start - 1h`.
- Od okamžiku `currentTime >= start - 1h` je nerozhodnutá rezervace
  `PENDING_APPROVAL` určena k expiraci.
- Stav `PENDING_APPROVAL` v Baseline v0.2 blokuje dostupnost křečka
  a dočasně čerpá denní limit (dopad na Create i Confirm).
- Stavy `REJECTED` a `EXPIRED` jsou koncové a uvolňují dostupnost
  křečka i studentův denní limit.
- Expirace je implementována jako funkce `expirePendingReservations()`
  a ručně vyvolatelný REST endpoint `POST /api/reservations/expire`.
  Automatické periodické spouštění na pozadí není v této verzi implementováno
  a je předmětem architektonického návrhu v C03.

**Ověření spolehlivosti oznámení:**  
Pro scénáře `V-15B` a `V-20A` je doručení Notification Service
v automatizovaném ověření ovladatelné pomocí stubu (`setNotificationSender`),
aby bylo možné deterministicky simulovat jeho selhání.

Při selhání doručení:
- již provedený business přechod není vrácen zpět,
- rezervace zůstává ve stavu `CONFIRMED` nebo `CANCELLED`,
- odpověď obsahuje rozlišitelné varování,
- příslušný záznam v `notifications_outbox` zůstává evidovaný
  se stavem `FAILED` pro pozdější opakování (automatický background retry
  worker je přenesen do C03).

**Shrnutí dopadu změny:**  
Zavedením schvalovacího procesu přibyl mezistav `PENDING_APPROVAL`,
který křečka dočasně blokuje a dočasně čerpá studentův denní limit.
Dále přibyly koncové stavy `REJECTED` a `EXPIRED`, které blokování
i čerpání limitu uvolňují. Vznikla role `Správce křečka` (v demonstračním
prototypu simulovaná hlavičkou `x-user-role`, nikoli produkční IdP)
a obslužná funkce/endpoint pro expiraci.

**Zbývající předpoklad / neznámá:**  
- Provozní parametry Outbox mechanismu (interval opakování a max. počet pokusů doručení e-mailových notifikací).
- Konkrétní externí Notification Service a její produkční integrace.
- Způsob perzistence a konfigurace automatického plánovače (Scheduler) v produkčním prostředí (součást rozhodování C03).

**Architektonické drivery přenesené do C03:**  
1. *ACID transakce / izolace při souběhu (Concurrency driver):* Zajištění, že dva souběžné požadavky na Confirm nezpůsobí dvojí rezervaci křečka ani překročení 30min denního limitu (`REQ-07`).
2. *Transactional Outbox Pattern (Reliability driver):* Spolehlivé doručování oznámení externí službou bez zablokování hlavní transakce.
3. *Asynchronní schvalovací workflow a Scheduler (Async/Timer driver):* Oddělení procesu žádosti a rozhodnutí, mechanismus pro automatickou expiraci bez manuálního zásahu.

### Týmové schválení baseline

- **Baseline:** Specification Baseline v0.1 a Baseline v0.2
- **Schválená verze dokumentů:** aktuální revize po zapracování připomínek C02 (větev `codex/c02-basic-operations`)
- **Datum schválení:** 15. 10. 2026
- **Schválili:** Martin Kalus, Tomáš Kirnig, Petr Gála, Dennis Carnevale
- **Otevřené body:** Rozsah automatického spouštění na pozadí (cron/timer) a oddělení perzistenční vrstvy (Repository) jsou otevřeny pro řešení v navazující fázi C03.

---

## C03 — Architecture Evidence

**Baseline:** v0.2  
**Part A:** Sledován scénář `OP-03 Confirm Reservation`, zmapován v [docs/architecture-and-decisions.md](architecture-and-decisions.md) (oddíly A1–A8).

**Drivers:**
1. *Concurrency & Exclusivity (`BR-02`, `REQ-04`, `REQ-07`):* Autoritativní rozhodnutí v transakčním zámku zabraňující souběžné dvojí alokaci.
2. *Delayed Approval Workflow & Expiration (`REQ-10`, `REQ-13`, `BR-03`):* Přesah stavu `PENDING_APPROVAL` přes request a automatická expirace v čase `start - 1h`.
3. *Reliability & Transactional Outbox (`REQ-06`, `BR-06`):* Nezávislost commitu rezervace na dostupnosti externí notifikační služby.
4. *Decoupling of Domain Rules from Persistence (A8):* Oddělení orchestrace a čistých doménových pravidel od raw SQL a databázového klienta.

**Decision question:**  
Kde a jak má být vlastněn delayed approval workflow a časovač expirací nerozhodnutých žádostí?

**Alternatives:**
- *Alternativa A:* In-process modul v monolitické aplikaci s neblokujícím časovačem.
- *Alternativa B:* Samostatný runtime worker proces / plánovač.

**Scenario walkthrough:**  
Detailně popsán v oddílu E3 pro scénář potvrzení rezervace křečka vyžadujícího schválení (*Archimedes*), následovaný nečinností správce a automatickou expirací.

**ADR:**  
`ADR-01 — Umístění a vlastnictví delayed approval workflow a časovače expirací` (přijata Alternativa A s modulárním rozhraním).

**Views:**
- *domain class:* oddíl C1 (třídní diagram doménových pojmů v Mermaid bez frameworku)
- *context:* oddíl G1 (kontextový diagram s aktéry Student, Správce křečka a Notification Service)
- *static architecture:* oddíl G2 (diagram komponent s explicitním vlastnictvím: `Reservation Management`, `Availability`, `Approval Workflow`, `Reservation Persistence`, `Notification Integration`)
- *state ownership:* oddíl G3 (tabulka mapování přechodů statechartu na komponenty)
- *runtime/deployment:* oddíl G4 (mapování komponent do jednoho Node.js procesu s interním notifikačním stubem a připojením k PostgreSQL)
- *design sequence:* oddíl H1 (návrhový sekvenční diagram pro Confirm Reservation s větví `alt` pro kolizi a větvením pro approval)
- *focused design class:* oddíl H2 (návrhový třídní diagram se skutečnými repository/policy rozhraními a moduly exportovaných operací)

**Cross-view issues found/resolved:**  
Vyhodnoceno 7 vazeb v oddílu I; všechny vazby C02↔G2, C2↔G2, G2↔H1, H1↔H2, statechart↔G3/H1, G2↔G4 a ADR↔G2/G4 jsou vzájemně plně konzistentní.

**AS-IS → TO-BE delta:**  
Zpracována v oddílu J; identifikovány akce `CHANGE` pro vyčlenění perzistenční vrstvy (Repository), zprovoznění in-process časovače expirací a zavedení automatického architektonického testu.

**Implementation changes:**
1. Vytvořen soubor `src/repository.ts` s rozhraním `IReservationRepository` a třídou `PostgresReservationRepository`, kam byly vyčleněny raw SQL dotazy a transakční metody.
2. Refaktorován soubor `src/service.ts`, který deleguje databázové operace na repozitář a soustředí se na orchestraci a doménová pravidla.
3. Upraven soubor `src/app.ts`, ze kterého byl odstraněn přímý import `pool` i raw SQL dotazy (volá výhradně service a repository rozhraní).
4. V `src/index.ts` byl zprovozněn in-process neblokující plánovač expirací `startExpiryScheduler()` s recovery při startu serveru (`runExpiryCheck()`).
5. Vytvořen soubor `src/arch.test.ts` a přidán npm skript `test:arch`.

**Behaviour verification:**
- Příkaz: `npm run verify`
- Výsledek: `30 PASS`, `0 FAIL` (všech 30 integračních a doménových scénářů V-01 až V-26 prošlo úspěšně se striktními assertions).

**Architecture conformance rule + result:**
- *Architektonické pravidlo:* Žádný kontroler (`src/app.ts`) ani doménová logika (`src/domain.ts`) nesmí přímo importovat databázový ovladač `pg` ani db pool; perzistence je izolována v `src/repository.ts`. Doména `src/domain.ts` obsahuje pouze čisté funkce bez infrastruktury.
- *Kontrola:* `npm run test:arch` (automatický skript `src/arch.test.ts`)
- *Výsledek:* `ARCH-01 PASS` až `ARCH-04 PASS` (nové ověření 22. 10. 2026).

**Remaining uncertainty / risk:**  
Při více instancích zajišťují správnost expirací zámky PostgreSQL. Kvůli zátěži z více timerů může být později vhodný samostatný worker; jde o provozní rozhodnutí, ne podmínku správnosti této verze.

**Commit / tag:**  
Původní implementace C03: `021ffbc7dad925e6a190df3069772f755d5447ca`. Aktuální lokální opravy a ověření viz oddíl z 22. 10. 2026 níže.

---

## C05 DD Verification Evidence

### 1. Selected architecture unit / responsibility
- **Unit:** `ConfirmationPolicy pro OP-03` (v rámci `Reservation Management` a [src/domain.ts](../src/domain.ts)).
- **Scope:** Přísné deterministické vyhodnocení podmínek pro přechod rezervace z `DRAFT` do `CONFIRMED` / `PENDING_APPROVAL` (`BR-01` až `BR-05`).

### 2. Tests derived from DD
Odvozeno celkem 10 unit testů pokrývajících kontrakt rozhraní, větvení algoritmu, přechody stavů, doménové invarianty i chování při chybě:

| ID testu | DD element / rozhodnutí | Co musí platit? | Test level | Testovací případ |
|---|---|---|---|---|
| **T-DD-01** | Interface Contract (`BR-01`) | Neplatný interval (`start >= end`) je okamžitě odmítnut bez DB. | Unit | `INVALID_INTERVAL` při obrácených časech. |
| **T-DD-02** | Algorithm Branch (`BR-03`) | Časový předstih < 15 minut před začátkem je odmítnut. | Unit | `LEAD_TIME_VIOLATION` při potvrzení 14 min před začátkem. |
| **T-DD-02B** | Boundary (`BR-03` / C06 `D4`) | Přesně 15 minut před začátkem (`start - 15 min`) projde. | Unit | Úspěšné potvrzení do `CONFIRMED` přesně na hranici 15 min. |
| **T-DD-02C** | Boundary (`BR-03` / C06 `D4`) | O 1 ms po lhůtě (`start - 15 min + 1 ms`) je odmítnuto. | Unit | `LEAD_TIME_VIOLATION` o 1 ms za hranicí. |
| **T-DD-03** | Failure Behavior | Neaktivní křeček nesmí být potvrzen. | Unit | `HAMSTER_INACTIVE` pro křečka Spávka (`isActive = false`). |
| **T-DD-04A** | State Transition (`BR-05`) | Běžný křeček přejde přímo do stavu `CONFIRMED`. | Unit | `ferda` bez nutnosti schválení &rarr; `CONFIRMED`. |
| **T-DD-04B** | State Transition (`BR-05`) | Křeček s dohledem přejde do stavu `PENDING_APPROVAL`. | Unit | `archimedes` vyžadující dohled &rarr; `PENDING_APPROVAL`. |
| **T-DD-05A** | Collision Detection (`BR-02`) | Překryv s existujícím slotem vrátí kolizi. | Unit | `SLOT_CONFLICT` při intervalech 14:00–14:30 a 14:15–14:45. |
| **T-DD-05B** | Collision Detection (`BR-01`) | Dotyk hranic intervalů (14:30) není kolize. | Unit | Úspěšné potvrzení navazujícího slotu 14:30–15:00. |
| **T-DD-06A** | Daily Limit (`BR-04`) | Překročení součtu 30 minut v kalendářním dni je odmítnuto. | Unit | `DAILY_LIMIT_EXCEEDED` při 20 min existujících + 15 min nových. |
| **T-DD-06B** | Daily Limit Calculation | Rezervace přes půlnoc rozpočte minuty do obou kalendářních dnů. | Unit | 23:50–00:10 v `Europe/Prague` &rarr; 10 min den 1, 10 min den 2. |
| **T-DD-07** | State Machine Invariant | Rezervaci ve stavu `CANCELLED` již nelze znovu potvrdit. | Unit | `INVALID_STATE` při pokusu potvrdit zrušený termín. |

### 3. Justification of Test Levels (podrobné odůvodnění min. 2 testů)

#### Test T-DD-02 (Předstih 15 minut – Algorithm branch):
- **Selected level:** `Unit test`
- **Why this level:** Pravidlo předstihu je čistá časová matematika závislá pouze na dvou instancích času (`currentTime` a `start`). Testování na unit úrovni umožňuje deterministicky předat libovolný virtuální čas `now` bez nutnosti běžící databáze nebo HTTP serveru a bez závislosti na systémových hodinách OS.
- **What design decision does this test verify?** Ověřuje návrhové rozhodnutí, že `ConfirmationPolicy` přijímá referenční čas `currentTime` jako explicitní parametr kontraktu a vynucuje neostrou podmínku `currentTime <= start - 15 min` (`BR-03`), která připouští úspěch i přesně 15 minut před začátkem.

#### Test T-DD-06B (Výpočet čerpání limitu přes půlnoc – Domain Calculation):
- **Selected level:** `Unit test`
- **Why this level:** Výpočet minut v jednotlivých dnech pásma `Europe/Prague` závisí na přesném rozpadu časových zón (letní/zimní čas a přechod půlnoci). Izolovaný unit test přímo ověřuje návratovou mapu minut pro dotčené dny bez režie síťového I/O.
- **What design decision does this test verify?** Ověřuje návrhové rozhodnutí `DR-05`, že denní limit se nepočítá jako plovoucí 24hodinové okno, nýbrž striktně po kalendářních dnech v pražské časové zóně (`BR-04`).

### 4. Unit / Component tests executed
- **Příkaz:** `npm run test:unit` (`tsx src/domain.test.ts`)
- **Výsledek (původní C05):** `10 PASS`, `0 FAIL` (100% úspěšnost).
- **Aktualizace před C12 (C06 `D4`):** doplněny 2 hraniční testy `T-DD-02B` a `T-DD-02C`, nový běh `12 PASS`, `0 FAIL`.
- **Prostředí:** čistý in-memory běh bez databáze.

### 5. Design ↔ Implementation consistency matrix
| DD element / decision | Implemented? | Evidence | Action |
|---|:---:|---|---|
| Rozhraní `IConfirmationPolicy` a třída `ConfirmationPolicy` | `YES` | [src/domain.ts](../src/domain.ts) | `KEEP` |
| Vstupní kandidát `ConfirmationCandidate` a `HamsterProfile` | `YES` | [src/domain.ts](../src/domain.ts) | `KEEP` |
| Výsledkový kontrakt `ConfirmationResult` a chybové kódy | `YES` | [src/domain.ts](../src/domain.ts) | `KEEP` |
| Izolované unit testy odvozené z DD (T-DD-01 až T-DD-07) | `YES` | [src/domain.test.ts](../src/domain.test.ts) | `KEEP` |
| NPM skript `test:unit` pro automatické spouštění | `YES` | [package.json](../package.json) | `KEEP` |
| Zpětná kompatibilita s C02 integračními testy (30 scénářů) | `YES` | [src/verify.ts](../src/verify.ts) (`30 PASS / 0 FAIL`) | `KEEP` |
| Architektonická pravidla L2 (izolace vrstev) | `YES` | [src/arch.test.ts](../src/arch.test.ts) (`4 PASS`) | `KEEP` |

### 6. Design ↔ Implementation mismatch & resolution
- **Nalezená neshoda (22. 10. 2026):** policy existovala jen jako izolovaná třída/testy a reálný Confirm ji nevolal. Neshoda je opravena: služba nyní používá její výsledek. R-01 ověřuje napojení přes HTTP i odmítnutí bez změny dat.
- **Resolution:** zachovat čistý návrh policy, zapojit jej do skutečné operace a odstranit duplicitní rozhodování ze služby.

### 7. Remaining design risk
- Policy důvěřuje předaným slotům a mapě minut; konzistenci při zápisu musí zajistit stejná transakce a zámek křečka. R-07 proto ověřuje i souběh skutečných potvrzení. Produkční identita a skutečný notifikační provider zůstávají mimo rozsah prototypu.


### C05 Commit/tag

Původní implementace C05: `21f85bd0694ac355da76d3a762651acba81613ba`. Opravy z 22. 10. 2026 byly následně uloženy do commitu `996e9be8880187314e14d294c6fcc11974b50556` (C06 assessed baseline).

## Ověření oprav 22. 10. 2026

**Verze:** historický snapshot nad mainem `d8ed26feb8c19d73bc4320d5c24b082054b09632` s lokálními opravami dle [manifestu](verification-2026-10-22.json), následně commitnutými jako `996e9be8880187314e14d294c6fcc11974b50556`.

**Prostředí:** Windows, Node.js 22.14.0, samostatná lokální PostgreSQL 17.11; nepoužita sdílená Supabase. Testy mažou rezervace a outbox, proto patří výhradně do oddělené testovací DB.

| Příkaz | Skutečný výsledek |
|---|---|
| npm run build | Bez chyb |
| npm test | 10 unit PASS + 4 architektonické kontroly PASS |
| npm run verify | 30 původních scénářů PASS + 7 regresních scénářů PASS |

| Regrese | Ověřený návrhový záměr |
|---|---|
| R-01 | HTTP walking skeleton; Confirm respektuje skutečný výsledek policy; odmítnutí nemění data ani outbox. |
| R-02 | Approve/Reject přidají právě jeden PENDING požadavek studentovi bez slibu doručení. |
| R-03 | Zámek získaný expirací nedovolí souběžnému Cancel změnit EXPIRED. |
| R-04 | Zámek získaný Cancel nedovolí expiraci přepsat CANCELLED. |
| R-05 | Dvě současné expirace provedou jeden přechod a vytvoří dvě zprávy, nikoli čtyři. |
| R-06 | Selhání zápisu outboxu vrátí zpět změnu stavu i dřívější zprávu ve stejné transakci. |
| R-07 | Dvě nekolidující potvrzení stejné dvojice nepřekročí denní limit. |

**Vyřešené rozdíly:** nezamčený výběr expirací, nepoužívaná ConfirmationPolicy, transakce mimo deklarovaného vlastníka, diagram neexistujícího dispatchera, rozpor mezi doručením a evidencí oznámení a nejasná veřejnost OP-02. Zdrojové změny mají odpovídající regresní doklady a C03/C05 pohledy byly upraveny podle přijatého rozsahu.

**Remaining risk:** NotificationSender simuluje úspěch; zprávy Decide/Expire/správce zůstávají PENDING. Dispatcher, automatický retry a produkční autentizace jsou možné další rozšíření, ne ověřené funkce této verze. Periodická expirace reaguje při kontrole, nikoli v garantovaném reálném čase.

## C06 Internal Evidence Assessment

**Datum owner review:** 23. 10. 2026.

### Assessed baseline

- Hodnocený commit: `996e9be8880187314e14d294c6fcc11974b50556`.
- Hodnotící tým: Deadlock. Přijatý checklist a nálezy: [Hodnoceni_C06_Kreckomat v5.md](../Hodnoceni_C06_Kreckomat%20v5.md).
- Vlastní C06 hodnocení druhého týmu (tým Křečkomat, 20. 10. 2026, původní nevalidovaný draft z commitu `cf9eaa7`): [C06-assessment-other-team.md](C06-assessment-other-team.md).
- Kontrola vlastníků proběhla nad checkoutem `98a8a9a0fa9bfa98d54a1ec18e47cb3323fb88d3`; porovnání s hodnoceným commitem neukázalo změny v `src`, `public`, `docs`, `README.md` ani `package.json` před doplněním této reakce.

### Verified findings

- **F1 — zastaralý čas při rozhodnutí:** potvrzeno porovnáním REQ-05/BR-01 se službou a spuštěním původních funkcí Confirm/Approve s řízenými hodinami a simulovaným čekáním repository. Při překročení lhůty během čekání obě funkce nesprávně uspějí a požádají o změnu stavu i zápis outboxu. Kontrolní případy před lhůtou uspěly, požadavky přijaté po lhůtě byly odmítnuty bez požadavků na zápis.
- **F2 — nesprávný denní limit v UI:** potvrzeno spuštěním původních frontendových funkcí v Node VM s náhradou DOM/API. Čekající žádost na 20 minut se započítá jako 0; rezervace začínající 00:10 v Praze se při UTC datu předchozího dne do správného dne nezapočte; interval 23:50–00:10 se do prvního dne započítá jako 20 místo 10 minut. Při již využitých 20 minutách UI zablokuje platný nový interval 23:50–00:10, ačkoli denní součty mají být 30 a 10 minut. Serverové překročení limitu nebylo tímto nálezem prokázáno.

### Owner disposition

| Položka | Rozhodnutí | Odůvodnění |
|---|---|---|
| F1 | ACCEPTED — change required | Implementace používá čas před čekáním, specifikace vyžaduje čas při rozhodnutí. |
| F2 | ACCEPTED — change required | Implementovaný ukazatel a místní kontrola limitu neodpovídají BR-04 v0.2. |
| F3 — zamítnutý kandidát | REJECTED — no change required | Souhlas se závěrem hodnotitele. Oba dodané podklady C03, včetně Part A a částí E2–E3/L1–L2/M plného zadání, nestanovují samostatný výstup Quality & Measurement popsaný v C06. Q1–Q3 = N/A je podle dostupných podkladů odůvodněné. |
| D4 — mezera v testech | ACCEPTED — change required | Chybí trvalé testy přesné hranice 15 minut a hodnoty o 1 ms později; samotná policy se při dodatečné kontrole chovala správně. |

### Actions / justified no-change decisions

Následující opravy jsou plánované; v rámci owner review byla doplněna dokumentace, implementace zůstává v hodnoceném stavu.

- **F1:** zavést předávaný zdroj času, odečítat aktuální čas po potřebných načteních a zámcích před rozhodnutím Confirm/Decide; u Decide zahrnout zámek křečka. Prověřit obdobné použití času v Cancel. Doplnit regrese čekání přes lhůtu s kontrolou odmítnutí, zachovaného stavu a nezměněného outboxu. Upravit kontrakty a sekvence podle finálního řešení.
- **F2:** započítávat CONFIRMED i PENDING_APPROVAL, rozdělit existující i požadované intervaly podle Europe/Prague a kontrolovat limit v každém dotčeném dni. Doplnit trvalé testy uvedených případů a zachovat serverovou kontrolu limitu.
- **D4:** doplnit unit případy úspěchu přesně 15 minut před začátkem a odmítnutí o 1 ms později.
- **F3:** podle předaných zadání nový výstup C04 nedoplňovat. Povinnost samostatného měření kvality není v těchto podkladech doložena; závěr se nevztahuje na případné další nepředané pokyny vyučujícího.

### Remaining evidence gaps

- Při owner review prošlo 10 stávajících unit testů a 4 architektonické kontroly. Byly spuštěny pomocným prostředím Node.js 24.22.1 s odstraněním TypeScript typů a načtením modulů ve VM; nešlo o běh `npm test` přes projektové závislosti.
- F1 byl reprodukován se simulovanou repository a hodinami. Skutečné čekání na PostgreSQL zámky, rollback databáze ani end-to-end HTTP průchod tímto ověřením testovány nebyly. Zaznamenány byly požadavky na zápisy do náhradní repository.
- F2 byl ověřen s náhradou DOM a API; ověření v prohlížeči se skutečným backendem a regresní ověření budoucích oprav zbývá provést.
- Dočasné ověřovací kontroly nejsou součástí trvalé testové sady. Build a databázové integrační sady nebyly při owner review opakovány; výše uvedené výsledky z 22. 10. 2026 jsou historickou evidencí.
- Podklady C03 použité pro posouzení F3: `SWI_C03_PartA_Tuesday_students_bilingual_v8.html` a `SWI_C03_students_bilingual_v10.html`. Závěr N/A vychází z jejich obsahu a pravidla C06 nehodnotit nezadané požadavky.

## C07 — Část A: Technical Design Review

**Reporting baseline:** `c39d54feda198c78c1b330ce3008f2eb6e83ae97` (16. 11. 2026). **C06 assessed baseline:** `996e9be8880187314e14d294c6fcc11974b50556`. Související 6-slidový Status Report (Část C) se stejným reporting baseline je uložen v [C07-project-status.pptx](C07-project-status.pptx).

Níže uvedená argumentační linie sleduje vybranou operaci `OP-03 Confirm Reservation` od požadavků přes architekturu a detailní návrh k testům a vypořádání nálezů C06:

1. **Scope & accepted behavior:** Univerzitní rezervační doména školních křečků s rolemi `Student` a `Správce křečka`. Vybraná operace `OP-03 Confirm Reservation` (`REQ-05`–`REQ-07`) vynucuje exkluzivitu křečka (`BR-02`), 15min předstih (`BR-03`) a denní limit 30 min v `Europe/Prague` (`BR-04`); rozšíření v0.2 přidává mezistav `PENDING_APPROVAL`, `OP-05` a `OP-06`. Zdroje: [reservation-specification.md](reservation-specification.md#op-03--confirm-reservation--potvrdit-rezervaci), [DIAGRAMS.md](../DIAGRAMS.md#21-aktualizovaný-stavový-diagram-životního-cyklu-v02).
2. **Architecture:** Přechod z AS-IS k TO-BE řeší drivery souběhu, zpožděného schválení, spolehlivého outboxu a oddělení SQL od domény. `ADR-01` volí in-process modulární rozhraní se schedulerem expirací a perzistencí v `IReservationRepository` (`src/repository.ts`). Zdroje: [architecture-and-decisions.md](architecture-and-decisions.md#adr-01--umístění-a-vlastnictví-delayed-approval-workflow-a-časovače-expirací) (pohledy G1–G4, H1–H2), architektonické testy `ARCH-01..04 PASS` ([src/arch.test.ts](../src/arch.test.ts)).
3. **Detailed Design:** Jednotka `IConfirmationPolicy` / `ConfirmationPolicy` v [src/domain.ts](../src/domain.ts) realizuje 7krokový čistý deterministický kontrakt (`evaluate`): validita intervalu → předstih 15 min → aktivita křečka → stav `DRAFT` → kolize slotů → denní limit v `Europe/Prague` → cílový stav (`CONFIRMED` / `PENDING_APPROVAL`). Zdroj: [C05 Detailed Design](architecture-and-decisions.md#c05-detailed-design).
4. **Verification & Evidence (stav k reporting baseline `c39d54f`):** Pozitivní průchody (`V-11`, `T-DD-04A/B`, `T-DD-05B`, `R-01`) i negativní/hraniční případy (`V-12..V-15B`, `T-DD-01..07`, `R-02..R-07`) prošly v `npm run verify` (`30 + 7 PASS`) a `npm test` (`10 unit + 4 arch PASS`). Samostatná metrika C04 je `N/A` (nebyla zadána, viz C06 `F3`).
5. **C06 Findings & Engineering Decision:** Přechod z baseline `996e9be` na `c39d54f` a následné opravy: `F1` (`ACCEPT` → vyřešeno v CR-08 a C09 commitem `58d97bd`), `F2` (`ACCEPT` → opraveno v `public/index.html` + `src/ui-limit.test.ts` před C12), `D4` (`ACCEPT` → doplněno `T-DD-02B/C` v `src/domain.test.ts` před C12), `F3` (`REJECT` — C04 nezadána).

## Registr rizik C07/C08

**Stav k 16. 11. 2026 (baseline `c39d54f`).** Výchozí verze tohoto záznamu je `main` na commitu `c39d54feda198c78c1b330ce3008f2eb6e83ae97`. Nálezy C06 se nadále vztahují k hodnocenému commitu `996e9be8880187314e14d294c6fcc11974b50556`. Záznam doplňuje část B zadání C07 (`SWI_C07_C08_Assignment_CZ_EN_FINAL.html`). **Aktualizace po C09/C10 a uzavření F2/D4 (8. 12. 2026):** níže jsou doplněny reálné důkazy a vyhodnocená reziduální rizika.

Pravděpodobnost **L** i dopad **I** mají stupnici 1 (nízký), 2 (střední), 3 (vysoký). Priorita je součin L × I podle zadání: 1–2 LOW, 3–4 MEDIUM, 6–9 HIGH. Počáteční a očekávané hodnoty jsou odhady. Skutečné zbytkové riziko se vyhodnotí až po provedení opatření a kontrole důkazů. Vlastníci a termíny níže jsou návrhy k potvrzení týmem. Kde je známá návaznost na další výstup, termín je vyjádřený projektovým krokem.

### Otevřené akce po C06

| Položka | Stav | Navržený vlastník a termín | Důkaz pro uzavření |
|---|---|---|---|
| F1 – zastaralý čas při rozhodnutí | **Uzavřeno** (C09 `58d97bd` / `5efd96f`) | Martin Kalus (reprodukce 16. 11. 2026, oprava a review 18. 11. 2026). | Confirm, Decide i Cancel vyhodnocují čas po získání zámků. `TC-C08-01/02`, `AC-01..05` (`decision-deadline.test.ts`), `check:c09` a CI `43858548614` PASS s nezávislým DB čtením. |
| F2 – nesprávný výpočet denního limitu ve webu | **Uzavřeno před C12** | Tomáš Kirnig (opraveno a otestováno před C12). | `public/index.html` započítává `CONFIRMED` + `PENDING_APPROVAL` v `Europe/Prague` přes půlnoc; `npm run test:ui` (`T-UI-01..04` v `src/ui-limit.test.ts`) PASS. Serverová kontrola `BR-04` zůstává autoritativní. |
| D4 – chybějící trvalé testy časové hranice | **Uzavřeno před C12** | Tomáš Kirnig (doplněno před C12). | `npm run test:unit` (`src/domain.test.ts`) obsahuje `T-DD-02B` (`-15 min` → `CONFIRMED`) a `T-DD-02C` (`-15 min + 1 ms` → `LEAD_TIME_VIOLATION`), `12 PASS / 0 FAIL`. |

Podrobnosti a zdroje k těmto akcím jsou v [posouzení C06](#c06-internal-evidence-assessment).

### R-01 Aplikace může při čekání přijmout pozdní potvrzení

- **Kategorie** Technical / Quality.
- **Popis rizika** Confirm a Decide dnes zachytí čas před čekáním na zámky → při souběhu může konkrétní požadavek přečkat lhůtu a projít se starým časem → do DB se uloží potvrzení v rozporu s přijatým pravidlem. Známou příčinou rizika je [vada F1](#verified-findings).
- **Počáteční riziko** L=2, protože cesta se zámkem existuje a scénář byl reprodukován se simulovaným čekáním. I=3, protože jde o neplatnou změnu trvalého stavu. **HIGH (6)**.
- **Strategie** MITIGATE. Opravit časové rozhodnutí ve skutečných cestách a pokrýt souběh regresí.
- **Opatření, vlastník, termín** Martin Kalus. Před rozhodnutím C08 ověřit případ na výchozí verzi, pokud tým vybere F1. Před vydáním verze s opravou prověřit Confirm, Decide a obdobný vzor u Cancel.
- **Důkaz účinnosti a stav** **OVĚŘENO — ZMÍRNĚNO (C09).** Původně plánováno; po přijetí CR-08 a integraci commitu `58d97bd` prošly testy proti izolované PostgreSQL: `TC-C08-01`, `TC-C08-02` (čekání na `transactionid` zámku přes lhůtu → HTTP `400`, stav `DRAFT`, `outbox=0`), `src/decision-deadline.test.ts` (Confirm, Approve/Reject se zámkem křečka, Cancel se zámkem rezervace), celý `npm run check:c09` a CI běh `43858548614`.
- **Očekávané reziduální riziko** L=1, I=3, **MEDIUM (3)**. Oprava a regrese sníží pravděpodobnost, případný chybný zápis zůstane závažný.
- **Skutečné reziduální riziko** **L=1, I=3, MEDIUM (3)** *(k 16. 11. `NOT VERIFIED`; po C09 review `5efd96f` potvrzeno `VERIFIED - MITIGATED`)*.
- **Přijetí reziduálního rizika** Tým Křečkomat po průchodu uvedené regrese a kontrole všech dotčených časových rozhodnutí.
- **Monitoring a reakce** Znovu posoudit při změně zámků nebo práce s časem a před rozhodnutím o vydání. Pokud pozdní operace uspěje nebo se změní DB stav či outbox, nález zůstává otevřený a vydání opravy je `HOLD`.

### R-02 Výpadek databáze může zablokovat ověření

- **Kategorie** External dependency.
- **Popis rizika** Rezervační operace a start aplikace závisejí na PostgreSQL → při výpadku služby, sítě nebo spojení může testovací aplikace ztratit přístup k datům → tým neprovede klíčový scénář nebo neověří výsledek rozpracované operace. [Konfigurace](../src/db.ts) · [Start aplikace](../src/index.ts).
- **Počáteční riziko** L=2, protože spojení s externí DB je reálná závislost. I=3, protože bez DB nelze ověřit rezervaci ani její uložený stav. **HIGH (6)**.
- **Strategie** MITIGATE. Připravit izolovanou alternativu a ověřit reakci na poruchu i návrat spojení.
- **Opatření, vlastník, termín** Dennis Carnevale. Před provozními pokusy C10 připravit samostatnou testovací PostgreSQL a postup obnovy. Před uzavřením C10 provést simulaci výpadku a následný pokus po obnově.
- **Důkaz účinnosti a stav** **OVĚŘENO — ZMÍRNĚNO (C10).** Původně plánováno; 18. 11. 2026 na commitu `ce83c5b` ([C10 evidence](#c10-provozní-situace-a-logy)) simulován výpadek `pg_ctl stop -m fast` → Confirm vrátil HTTP `500` a zapsal diagnostický JSON log (`ECONNREFUSED`), po obnově DB samostatné SQL potvrdilo nezměněný `DRAFT` (`outbox=0`) a opakovaný Confirm uspěl s `200` (`CONFIRMED`, `outbox=1`).
- **Očekávané reziduální riziko** L=2, I=2, **MEDIUM (4)**. Záložní prostředí a ověřená obnova omezí dopad výpadku na práci týmu.
- **Skutečné reziduální riziko** **L=2, I=2, MEDIUM (4)** *(k 16. 11. `NOT VERIFIED`; po C10 `9ce0921` ověřeno)*.
- **Přijetí reziduálního rizika** Tým Křečkomat po úspěšném pokusu C10 a ověření, že izolovanou alternativu lze znovu spustit podle návodu.
- **Monitoring a reakce** Zkontrolovat spojení před integračním během a po změně konfigurace. Při selhání použít izolovanou DB. Před případným opakováním zápisu s neznámým výsledkem nejprve prověřit stav dat. Další kontrola při uzavírání C10.

### R-03 Čistý checkout může na druhém počítači selhat

- **Kategorie** Release / Operation.
- **Popis rizika** [README](../README.md#instalace-a-nastavení) uvádí doporučený runtime a postup orientovaný na Supabase, konkrétní prostředí kandidáta zatím není doložené → druhý člen může narazit na rozdíl v runtime, lokální konfiguraci nebo přípravě DB → nepůjde reprodukovat sestavení a běh kandidáta na vydání.
- **Počáteční riziko** L=2, protože je více variant nastavení a chybí doložený čistý běh druhým členem pro C09. I=3, protože bez reprodukce chybí podstatný důkaz pro rozhodnutí o vydání. **HIGH (6)**.
- **Strategie** MITIGATE. Nechat druhého člena ověřit celý postup jen podle verzovaných instrukcí.
- **Opatření, vlastník, termín** Petr Gála. Před rozhodnutím C09 provést čistý checkout kandidáta, instalaci podle lockfilu, build, testy s izolovanou DB a kontrolní spuštění. Zapsat runtime, kroky přípravy schématu a netajnou konfiguraci.
- **Důkaz účinnosti a stav** **OVĚŘENO — ZMÍRNĚNO (C09).** Původně plánováno; 18. 11. 2026 provedl Tomáš Kirnig nezávislý čistý checkout (`git clone`, `git checkout 9ce0921`, `npm ci`, `npm run check:c09 -- 55440`, smoke `npm start`) na Ubuntu 26.04.1 LTS s PostgreSQL 18.6 ([CI a vydání](#ci-a-vydání)), doplněno CI workflow `.github/workflows/c09.yml` (`run 43858548614` `success`).
- **Očekávané reziduální riziko** L=1, I=3, **MEDIUM (3)**. Ověřený návod sníží pravděpodobnost skrytého lokálního předpokladu, neúspěšná reprodukce vydání dál ovlivní.
- **Skutečné reziduální riziko** **L=1, I=3, MEDIUM (3)** *(k 16. 11. `NOT VERIFIED`; po čistém checkoutu `5efd96f` ověřeno)*.
- **Přijetí reziduálního rizika** Tým Křečkomat po úspěšném čistém běhu druhého člena a uložení reprodukovatelného postupu.
- **Monitoring a reakce** Znovu ověřit při změně lockfilu, runtime, konfigurace nebo schématu. Pokud checkout potřebuje nezdokumentovanou ruční úpravu, zaznamenat překážku a odložit vydání do opravy a opakování pokusu. Další kontrola před rozhodnutím C09.

### R-04 Pozdní integrace může odsunout předání C09

- **Kategorie** Schedule / Integration.
- **Popis rizika** C09 (`C09_ZADANI_CZ_EN_PODROBNE.html`) závisí na posouzené změně z C08 (`C08_FINAL.html`) a nové výstupy zatím nejsou doložené → pokud se řešení spojí až při předání, může se pozdě ukázat nesoulad s akceptačními podmínkami → týmu zbude málo času na opravu a opakování integračních testů.
- **Počáteční riziko** L=2, protože karta změny, její review a nový integrační důkaz jsou navazující otevřené kroky. I=2, protože zpoždění je možné zmírnit včasným omezením rozsahu a přeplánováním. **MEDIUM (4)**.
- **Strategie** MITIGATE. Držet se jedné změny a naplánovat kontrolní integrační běh před předáním.
- **Opatření, vlastník, termín** Tomáš Kirnig. Před schválením C08 domluvit vlastníka a druhého člena pro review. Při předání do C09 domluvit termín prvního integračního běhu s rezervou na opravu.
- **Důkaz účinnosti a stav** **OVĚŘENO — UZAVŘENO (C08/C09).** Původně plánováno; peer review CR-08 zapsáno v `ec56781`, integrace `58d97bd`, CI `43858548614` i nezávislý checkout a review v `5efd96f` proběhly bez zpoždění.
- **Očekávané reziduální riziko** L=1, I=2, **LOW (2)**. Včasný běh dává prostor reagovat na zjištěné problémy.
- **Skutečné reziduální riziko** **L=1, I=2, LOW (2)** *(k 16. 11. `NOT VERIFIED`; po C09 `5efd96f` uzavřeno)*.
- **Přijetí reziduálního rizika** Tým Křečkomat po review rozsahu a po integračním běhu, který nechal prostor na případnou opravu a ověření.
- **Monitoring a reakce** Kontrola při předání C08 → C09 a po prvním integračním běhu. Pokud při předání chybí posouzená karta nebo běh selže, znovu odhadnout termín a omezit práci na schválenou změnu a její ověření. Ostatní otevřené akce ponechat v plánu.

## C08 — Ověření F1 na výchozí verzi

**Vazba.** [CR-08](intent-and-change.md#c08--cr-08-rozhodný-čas-při-změně-stavu-rezervace) vychází z [F1](#verified-findings) a [R-01](#r-01-aplikace-může-při-čekání-přijmout-pozdní-potvrzení). Oba případy ověřují [REQ-05](reservation-specification.md#op-03--confirm-reservation--potvrdit-rezervaci) a [BR-01](reservation-specification.md#br-01--význam-časového-intervalu) ve v0.2. Výchozí přechody zachycuje [stavový diagram v0.2](../DIAGRAMS.md#21-aktualizovaný-stavový-diagram-životního-cyklu-v02) a architekturu [ADR-01](architecture-and-decisions.md#adr-01--umístění-a-vlastnictví-delayed-approval-workflow-a-časovače-expirací). Očekávané výsledky byly stanoveny před během podle pravidla `currentTime <= start - 15 min` v okamžiku rozhodnutí. Čas přijetí HTTP požadavku slouží jako vstup do reprodukce.

**Výchozí verze a prostředí.** Oba případy byly spuštěny 16. 11. 2026 na `c39d54feda198c78c1b330ce3008f2eb6e83ae97`. Před během byla porovnána shoda všech souborů v `src/`, manifestů závislostí a `tsconfig.json` s commitem. Prostředí bylo Windows, Node.js 22.14.0, Express 5.2.1, pg 8.23.0, tsx 4.23.13 a izolovaná PostgreSQL 17.11 v čerstvé DB `swi_c08_f1` na `127.0.0.1:55015`. Aplikace připravila schéma přes inicializaci v [repository](../src/repository.ts). [Příkaz a konfigurace](../README.md#ověření-lhůty-confirm-pro-c08) · [Použitý skript](../scripts/verify-c08-f1.cjs).

**Společné podmínky.** Každý případ používá samostatného fiktivního studenta a jiného aktivního křečka bez schvalování, bez kolize a bez vyčerpaného limitu. Fixture má délku 10 minut a stav `DRAFT`. Intervaly jsou `[start,end)` a časy z běhu jsou v UTC. Při opakování určuje skript hranici relativně k systémovému času, přibližně 20 s v budoucnosti pro první případ a 8 s pro druhý. Start je vždy hranice + 15 min. Používá se běžná cesta HTTP Confirm bez časové hlavičky a skutečný `SELECT ... FOR UPDATE`. O čekání rozhoduje PostgreSQL pomocí `pg_stat_activity` a `pg_blocking_pids()`.

### TC-C08-01 — Zámek uvolněný před lhůtou

**Testovací data z běhu.** Rezervace `1`, student `c08-student-early`, křeček `c08-ferda-early`, interval `[10:44:57.410Z,10:54:57.410Z)`, hranice `10:29:57.410Z`, 16. 11. 2026.

| Krok | Akce | Očekávání před během | Skutečnost po běhu |
|---|---|---|---|
| 1 | Uložit fixture a samostatně načíst rezervaci a outbox. | `DRAFT`, 0 záznamů outboxu. | `DRAFT`, 0 záznamů. |
| 2 | Držet řádkový zámek na rezervaci a odeslat `POST /api/reservations/1/confirm` s `{"user_id":"c08-student-early"}`. | Požadavek přijde a prokazatelně čeká před lhůtou. | Odesláno v `10:29:37.427Z`. V `10:29:37.754Z` čekal backend `21668` na zámek držený backendem `25636` (`transactionid`). |
| 3 | Ukončit transakci držící zámek před lhůtou a načíst HTTP odpověď. | `200`, `CONFIRMED`. | COMMIT dokončen v `10:29:37.755Z`. HTTP `200`, `CONFIRMED`. |
| 4 | Po odpovědi samostatným DB dotazem přečíst stav a počet odpovídajících oznámení. | `CONFIRMED`, 1 nový záznam. | `CONFIRMED`, 1 záznam. |

**Verdikt** `PASS`. Kontrolní průchod je referencí pro regresi v C09.

### TC-C08-02 — Zámek uvolněný po lhůtě

**Testovací data z běhu.** Rezervace `2`, student `c08-student-late`, křeček `c08-ferda-late`, interval `[10:44:45.886Z,10:54:45.886Z)`, hranice `10:29:45.886Z`, 16. 11. 2026.

| Krok | Akce | Očekávání před během | Skutečnost po běhu |
|---|---|---|---|
| 1 | Uložit druhou fixture a samostatně načíst rezervaci a outbox. | `DRAFT`, 0 záznamů outboxu. | `DRAFT`, 0 záznamů. |
| 2 | Držet řádkový zámek a ještě před lhůtou odeslat `POST /api/reservations/2/confirm` s `{"user_id":"c08-student-late"}`. | PostgreSQL prokáže, že Confirm čeká na testovací transakci před lhůtou. | Odesláno v `10:29:37.890Z`. V `10:29:37.897Z` čekal backend `11188` na zámek držený backendem `21668` (`transactionid`). |
| 3 | Až po lhůtě ukončit transakci a načíst HTTP odpověď. | `400` s důvodem časového předstihu. | COMMIT zahájen v `10:29:45.995Z` (109 ms po hranici) a dokončen v `10:29:45.996Z`. HTTP `200`, `CONFIRMED`. |
| 4 | Po odpovědi samostatně načíst stav a outbox. | `DRAFT`, 0 nových záznamů. | `CONFIRMED`, 1 záznam. |

**Verdikt** `FAIL`. F1 je pro cestu HTTP Confirm potvrzený na skutečném zámku PostgreSQL. Pozdní požadavek porušil REQ-05 a změnil trvalý stav i outbox. Po schválení změny bude tento případ akceptační regresí AC-02.

**Doklad a rozsah.** Oddělený dotaz po HTTP odpovědi použil `SELECT r.status, count(o.id)::int AS outbox_count FROM reservations r LEFT JOIN notifications_outbox o ON o.reservation_id = r.id WHERE r.id = $1 GROUP BY r.id`. Skript vrátil kód `1` v důsledku `TC-C08-02 FAIL`. Po běhu byla testovací instance ukončena. Pro opakování nastavte novou prázdnou testovací DB podle README. Spuštěné případy pokrývají Confirm s čekáním na zámek řádku rezervace. Přesná inkluzivní hranice, čekání na zámek křečka, Decide a Cancel vyžadují následující ověření. Účinnost budoucí opravy a skutečné zbytkové riziko R-01 jsou `NOT VERIFIED`.

## C09 — Integrace a kandidát na vydání

**Změna a identita kódu.** Tým po review Tomáše Kirniga přijal variantu A v [CR-08](intent-and-change.md#c08--cr-08-rozhodný-čas-při-změně-stavu-rezervace). Výchozí běh C08 je na `c39d54feda198c78c1b330ce3008f2eb6e83ae97`. Implementace vychází z posouzené karty na větvi `dodelani_C07-C10` na `ec5678102256fa96e5d10836c1c265a0e9d699f5`. Obě výchozí verze mají stejný kód operací a závislosti. **After** `58d97bdf53482824c7bfeaa1498884fd74c1bce1`.

**Implementace.** [HTTP API](../src/app.ts) předá volitelný časový override. Běžný Confirm odečte hodiny ve [službě](../src/service.ts) po zámcích a po načtení podkladů. Decide odečte čas po zámku rezervace i křečka. Cancel odečte čas po zámku rezervace a po kontrole idempotentní větve. [Kontrakt a sekvence](architecture-and-decisions.md#část-h1-návrhová-sekvence-confirm-reservation) popisují stejný průchod. Oprávnění, stavy, rollback, schéma a stávající volitelná testovací hlavička mají dosavadní kontrakt. F2 je mimo rozsah CR-08.

### Ověření akceptačních podmínek a regresí

Běh 16. 11. 2026 proběhl na Windows v odděleném adresáři s kódem výchozího commitu a přesnou sadou změn z commitu **After**. Použito Node.js 22.14.0, npm 10.9.2 a nová PostgreSQL 17.11. V adresáři nebyly lokální závislosti ani `.env`. Spuštěno `npm ci`, `npm run check:c09 -- 55386` a smoke sestavené aplikace. Kontrola skončila s kódem `0`. [Úplný lokální výstup](verification-c09.txt) · [Reprodukce z čistého checkoutu](../README.md#c09-ověření-z-čistého-checkoutu).

| Test a příkaz | Očekávání | Skutečnost |
|---|---|---|
| TC-C08-01 · [původní skript](../scripts/verify-c08-f1.cjs) v `check:c09` | Zámek uvolněný před lhůtou → `200`, `CONFIRMED`, jeden nový outbox záznam. | **PASS.** Uvolnění `11:26:53.148Z` před hranicí `11:27:12.988Z`. HTTP `200`, databáze `CONFIRMED` a 1 záznam. |
| TC-C08-02 · stejný skript v `check:c09` | Požadavek čeká před lhůtou, zámek se uvolní po ní → `400` s důvodem předstihu, stav `DRAFT`, outbox beze změny. | **PASS.** PostgreSQL prokázala čekání v `11:26:53.195Z`. Hranice `11:27:01.185Z`, uvolnění `11:27:01.303Z`. HTTP `400`, v DB zůstal `DRAFT` s 0 záznamy. Původní výsledek C08 byl `FAIL`. |
| AC-01/02 a schvalovací větev AC-05 · [nové scénáře](../src/decision-deadline.test.ts) | Confirm na -15 min uspěje, o 1 ms později vrátí `400` bez zápisu. Schvalovací větev uloží `PENDING_APPROVAL` a oznámení pro oba adresáty. | **PASS.** Stav a nové adresáty po úspěchu ověřil nový DB dotaz. Po odmítnutí se stav a celý outbox rovnaly počátečnímu snímku. |
| AC-03 · nové scénáře | Approve i Reject uspějí 1 ms před `start - 1h`. Na hranici, za hranicí i po skutečném čekání na zámek křečka vrátí `400`, zachovají `PENDING_APPROVAL` a původní outbox. | **PASS** pro obě rozhodnutí, včetně kontroly původních outbox záznamů při všech odmítnutích. |
| AC-04 · nové scénáře | Nový Cancel ve třech povolených stavech na hranici uspěje a přidá oznámení vlastníkovi. Pozdní pokus nebo čekání za hranici vrátí `400` bez změny. Opakovaný Cancel po lhůtě uspěje idempotentně. | **PASS.** Stavy, adresáti a počáteční outbox ověřeny nezávislým DB dotazem. |
| Původní regrese · `npm run verify` v `check:c09` | Zachovat kolize, limit, oprávnění, souběh, atomický zápis a expiraci. | **PASS.** 30 původních scénářů a 7 regresí. |
| Build, `npm test` a smoke | Sestavení, unit a architektonické kontroly a start s PostgreSQL. | **PASS.** 10 unit testů, 4 architektonické kontroly. `node dist/index.js` odpověděl na `GET /api` a `GET /api/hamsters` vrátil katalog z DB. |

Integrační hranice je HTTP → aplikační transakce → PostgreSQL. Testy zámků potvrzují čekání přes `pg_stat_activity` a `pg_blocking_pids()`. Testy Decide a Cancel při zámku spouštějí samotnou HTTP aplikaci, takže časovač OP-06 nemění ověřovaný stav.

### CI a vydání

- **Automatizace.** [Workflow C09](../.github/workflows/c09.yml) používá čistý checkout, `npm ci`, Node.js 22.14.0 a samostatnou službu PostgreSQL 17.11. Na push a pull request spouští stejný `check:c09`. Lokální výsledek je ve výše uvedeném logu. [Běh GitHub Actions 43858548614](https://github.com/tomaskirnig/SWI_2027/actions/runs/43858548614) pro `72bcb1727df09053148f2d8c2ec1f6840cda5336` skončil `success` ([offline CI/PR export](github-evidence-export.md#3-github-actions-ci--run-43858548614)).
- **Kandidát RC1.** Artefakt `Kreckomat-C09-RC1.zip` má SHA-256 `89b1000858421ae4c053326755882ccd26bfcd3a071053f857c4a710eb187951`. Obsahuje sestavený runtime v `dist/`, statický frontend a oba npm manifesty. `dist/index.js` z ověřeného sestavení má SHA-256 `2a1b8a31362f41d7c06f4b57580785f75700acefeb58c265220352543959a327`. Lockfile má SHA-256 `296f77cb77325c2138e4f2cba006035a6b17381c1482e5a830eacf570ac44917`.
- **Schéma a konfigurace.** Schéma z [repository](../src/repository.ts) se inicializuje při startu bez nové migrace. Testovací konfigurace je lokální `127.0.0.1`, role `swi_c08`, DB `swi_c08_f1` a `DB_SSL=false` v izolované instanci. Návrat aplikace na původní kód obnoví původní chybu časového rozhodnutí a automaticky nevrátí už uložené rezervace ani oznámení. Případnou obnovu dat je potřeba posoudit zvlášť.
- **Nezávislý code review a čistý checkout.** `DONE`. Tomáš Kirnig, 18. 11. 2026. Zrevidován diff commitu After (`58d97bd`) a následné provozní opravy logování (`ce83c5b`) proti AC-01 až AC-05. Potvrzeno korektní pořadí získávání zámků: u Confirm a Decide se čas vyhodnocuje až po zámku rezervace i křečka (`findHamsterByIdForUpdate`), u Cancel je zachována předřazená idempotence pro již zrušené rezervace. Čistý checkout byl proveden do nového odděleného adresáře na commitu `9ce0921` v prostředí Ubuntu 26.04.1 LTS, Node.js v22.22.1, npm 10.9.2 a PostgreSQL 18.6 na portu 55440. Postup: `git clone`, `git checkout 9ce0921`, `npm ci`, vytvoření prázdné DB `swi_c08_f1` s rolí `swi_c08` a spuštění `npm run check:c09 -- 55440`. Všech 5 fází (TC-C08-01/02, build, unit + arch testy, baseline + regrese a testy rozhodného času na reálných PostgreSQL zámcích) proběhlo s výsledkem PASS a exit kódem 0. Následný smoke test produkčního startu (`npm start`) ověřil `GET /api` (`status: ok`) a `GET /api/hamsters` (katalog křečků). Žádné blockery nebyly nalezeny.
- **Pracovní stav vydání `RELEASED` (schváleno).** Vlastník změny Martin Kalus, nezávislý reviewer Tomáš Kirnig. Funkční ověření, testy souběhu i čistý checkout úspěšně dokončeny. Upozornění z `npm audit --omit=dev` byla analyzována: v prostředí chráněné intranetové aplikace nepředstavují bezprostřední zranitelnost a jsou zařazena do plánu údržby další verze. Riziko R-01 je plně otestováno a zmírněno (`VERIFIED - MITIGATED`).

## C10 Provozní situace a logy

Očekávání byla zapsána před oběma běhy 18. 11. 2026. Výchozí commit `55b1216014288fe6a3727e63940fd5ab2b34c329` vrátil při výpadku z Confirm HTTP `500`, ale tento požadavek neměl vlastní diagnostický záznam. Do [Confirm](../src/app.ts) proto přibyl log technického selhání na serveru. Následující výsledky jsou z opakovaného pokusu na commitu `ce83c5bb99816bdf84f839b498044a16278e0fd8`.

Prostředí bylo Windows, Node.js 22.14.0, sestavení `npm run build`, aplikace `node dist/index.js` a čerstvá izolovaná PostgreSQL 17.11 na localhostu. Použity byly fiktivní účty a desetiminutové intervaly křečka `ferda` tři dny dopředu. Dva překrývající se návrhy byly založeny před prvním potvrzením. Stav a počet záznamů v outboxu se ověřovaly samostatným SQL čtením podle ID rezervace.

| Situace | Očekávaný a skutečný výsledek | Ověření stavu | Co ukazují logy |
|---|---|---|---|
| Úspěšné potvrzení | Create má vrátit `201 DRAFT`, Confirm `200 CONFIRMED`. **PASS**, obě odpovědi odpovídaly. | Rezervace 1 v SQL `CONFIRMED` a jeden outbox záznam. | Aplikace k operaci nevytvořila záznam. Odpověď a uložený stav stačí k prokázání úspěchu. |
| Zamítnutá kolize | Confirm druhého návrhu posunutého o 5 minut má vrátit `409`. **PASS**, API vrátilo `409`. | Rezervace 1 zůstala `CONFIRMED`. Rezervace 2 zůstala `DRAFT` s nulou outbox záznamů. | Aplikace vrátila kolizi klientovi a nezapsala ji do logu. Samostatný chybový log by zvyšoval šum. |
| Technická porucha a obnova | Confirm rezervace 3 má při zastavené DB vrátit `500` a vytvořit diagnostický záznam. Po obnově má jít potvrzení provést. **PASS**, log vznikl a po obnově prošel nový pokus s `200`. | Databáze byla zastavena pomocí `pg_ctl stop -m fast` a spuštěna nad stejným adresářem. Před opakováním samostatné SQL potvrdilo `DRAFT` a 0 záznamů. Po potvrzení bylo v DB `CONFIRMED` a 1 záznam. | V `07:27:37.545Z` Confirm zaznamenal `ECONNREFUSED` a HTTP `500`. PostgreSQL oznámila připravenost k připojení v `08:27:37.976` CET. |
| Restart aplikace | Po zastavení má HTTP přestat odpovídat. Po novém startu má původní potvrzení přežít a další Create i Confirm mají projít. **PASS**, nový proces načetl rezervaci 1 a pro rezervaci 4 vrátil `201` a `200`. | Po zastavení selhalo spojení na port aplikace. Po restartu ověřilo `GET /api/reservations/1` původní rezervaci. SQL potvrdilo rezervace 1 a 4 jako `CONFIRMED`, každou s jedním outbox záznamem. | Ukončení procesu zaznamenal testovací nástroj. Nový proces zaznamenal `Databáze připravena.` a `Křečkomat API server běží`. |

Relevantní výřez z logu aplikace při výpadku.

```json
{"timestamp":"2026-11-18T07:27:37.545Z","component":"reservation-api","operation":"confirm","errorCode":"ECONNREFUSED","httpStatus":500}
```

Pro diagnostiku mají hodnotu technické chyby a start služby. Z logu výpadku šlo určit čas, operaci, typ chyby a odpověď aplikace. Přetrvání rezervací, nepřítomnost vedlejšího zápisu při výpadku a úspěch další operace doložilo až HTTP ověření se samostatným čtením PostgreSQL.

## C11 — Plán validace Křečkomatu

**Stav plánování** 25. 11. 2026. Metody A–D jsou připravené pro výběr v C12. Termín, účastníci, provedení a skutečná zjištění se zaznamenají po výběru metody.

### Společný základ

| Položka | Plán |
|---|---|
| Produkt a verze | [Křečkomat](https://github.com/tomaskirnig/SWI_2027), produktová baseline `5efd96fbd9ca0664b226aa32ca4d1d520d6bd563` z větve `dodelani_C07-C10`. Skutečný commit spuštěný v C12 zaznamenat do protokolu. |
| Uživatel a hlavní cíl | Student potřebuje zajistit konkrétní návštěvu křečka v antistresovém programu a poznat, zda s návštěvou může počítat. Správce rozhoduje o žádostech pro křečka s dohledem. |
| Rozhraní a spuštění | Webové UI na lokálním serveru, běžné popisky a nápověda v aplikaci. Organizátor použije [README](../README.md), připraví izolovanou PostgreSQL, spustí `npm ci`, `npm run build` a `npm start` z kořene projektu. Otevře `http://localhost:3000` nebo nakonfigurovaný port. |
| Role a přístupy | V UI použít testovací profil Jana (`student_jana`), pro pilot navíc režim Správce v samostatném okně. Student z jiného týmu zastupuje prvního návštěvníka, druhý účastník může zastoupit správce. Stejný člověk nesmí před pozorovanou úlohou vidět interní postup. |
| Prostředí a reset | Čerstvá databáze určená výhradně pro C11/C12. `T` je den sezení v `Europe/Prague`. Organizátor předem přepíše relativní dny na konkrétní data a zkontroluje je v prohlížeči nastaveném na pražský čas. Po každém běhu založí novou testovací DB a zopakuje přípravu výchozích dat. Pro A2 předem vytvoří a potvrdí rezervaci Jany přes běžné rozhraní, zaznamená její ID a ověří výchozí stav. |
| Nezávislé ověření | Po úloze nejdřív zaznamenat, co si účastník myslí. Potom organizátor podle ID načte detail přes `GET /api/reservations/:id`. U nových záznamů zjistí ID z `GET /api/reservations?user_id=student_jana` podle křečka a intervalu. U uvolnění termínu nebo čekající žádosti použije také `GET /api/reservations/availability` s parametry `hamster_id`, `start_time`, `end_time` v ISO 8601. Zaznamená očekávaný i skutečný stav. |
| Platnost závěrů | Jde o pozorování proxy účastníků nad demonstračním prostředím. Zjištění lze vztáhnout k daným scénářům a verzi. Výběr účastníků neumožňuje odhad úspěšnosti všech studentů ani běžného provozu. |

**Příprava testovací instance** V oddělené kopii projektu nastavit `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME`, případně `DB_PASSWORD`, a pro lokální PostgreSQL bez TLS `DB_SSL=false`. Ověřit, že v testovacím `.env` ani v terminálu není `DATABASE_URL` z jiného prostředí, protože má přednost. První start vytvoří schéma a katalog křečků. Před sezením zkontrolovat volné intervaly a výchozí stav A2 pomocí readbacku výše.

**Technická kontrola přípravy** 25. 11. 2026, Windows, Node.js 24.19.0, lokální izolovaná PostgreSQL 17. Sestavení a start prošly. HTTP kontrola ověřila načtení webu, katalog, vytvoření návrhu pro Janu, přímé potvrzení Ferdy, čekající a následně schválenou žádost u Archimeda, storno a odpovídající změny dostupnosti. Po operacích se uložené stavy ověřily samostatným načtením detailu. Uživatelský běh v prohlížeči s účastníkem patří do C12.

### A — Pozorované uživatelské úlohy

**Validační otázka** Dokáže student samostatně zajistit návštěvu, správně poznat její výsledek a uvolnit jiný termín, který už nepotřebuje?

**Karta pro účastníka** Použijte profil Jana. Pracujte s běžnou nápovědou. Po každé úloze řekněte, jestli je hotová a podle čeho to poznáváte.

- **A1** Zajistěte si návštěvu Ferdy na `T+2` od 14:00 do 14:20.
- **A2** Na `T+3` od 15:00 do 15:20 máte domluveného Ferdu. Rozvrh se změnil a návštěvu už nepotřebujete. Uvolněte termín pro ostatní.

**Interní protokol** A1 začíná volným termínem. A2 pracuje s předem potvrzeným samostatným ID a lze ji provést nezávisle na A1. Začít měřit po předání karty, skončit po oznámení výsledku nebo po 5 minutách. Zapsat důležité kroky, zaváhání, chyby, spontánní opravy a přesné znění každé nápovědy. Moderátor může zopakovat zadání. Pokud musí ukázat konkrétní krok, zapíše dokončení s pomocí.

| Úloha | Předem stanovené dokončení (interní) |
|---|---|
| A1 | Jana má pro Ferdu přesný interval ve stavu `CONFIRMED` a správně uvede, že může s návštěvou počítat. |
| A2 | Původní ID je `CANCELLED`, termín je znovu dostupný a účastník správně popíše výsledek. |

**Strukturovaný pozorovací formulář (vyplní moderátor při C12):**

| Úloha | Účastník | Čas (s) | Kroky a zaváhání | Chyby / pomoc | Výrok účastníka | ID + API readback | Shoda / rozpor |
|---|---|---|---|---|---|---|---|
| A1 | `P1` | Konec v průběžném čase 355 s (5:55); překročen plánovaný limit 300 s. | Hledání profilu, překlik Adam/Jana, výběr křečka a oprava data; hledání 20min délky. | Pomoc s umístěním přepínače profilu; opakování cíle. UI nabízí pouze 15/30 min. | Podle moderátora uznal, že úkol nesplnil, protože jej rozhraní neumožňuje. | V seznamu Jany není A1; termín zůstal dostupný. [Readback](c12-api-readback.json). | Kritérium **NESPLNĚNO**; výrok odpovídá uloženému stavu. [C12](#c12--provedení-a-vyhodnocení-validace). |
| A2 | `P1` | Přibližně 136 s (2:16), odvozeno: 7:51 − 5:55 = 1:56 hledání a dalších asi 20 s storno. | Hledal rezervace nahoře, sjel dolů, našel termín, přečetl dialog a potvrdil storno. | V A2 není zaznamenaná další pomoc s postupem; znalost profilu navazovala na pomoc v A1. | Uvedl, že termín je stornovaný a může si jej rezervovat někdo další. | ID `1` je `CANCELLED`, původní termín má `available: true`. [Readback](c12-api-readback.json). | Věcné kritérium **SPLNĚNO**; čas A2 je odhad z průběžného měření. [C12](#c12--provedení-a-vyhodnocení-validace). |

**Interpretace a limit** Samostatné dokončení vyžaduje splnění kritéria bez nápovědy ke konkrétnímu kroku. Pokud účastník odejde s návrhem `DRAFT` a myslí si, že je rezervováno, zapíše se rozpor. Metoda ukáže, kde tento účastník zaváhal. Příčinu lze následně zkoumat otázkou, ze samotné akce ji nelze určit.

### B — Strukturovaný rozhovor s praktickou sondou

**Validační otázka** Podle čeho student poznává, že může na návštěvu přijít, a odpovídá jeho očekávání tomu, co Křečkomat opravdu uložil?

**Podklad pro účastníka** Student plánuje návštěvu během přestávky. Otázky položit v tomto pořadí před praktickou částí.

1. Jak si běžně plánujete návštěvu nebo jinou aktivitu, na kterou se musíte předem objednat?
2. Podle čeho poznáte, že máte vybraný termín skutečně zajištěný?
3. Které informace potřebujete znát, než si návštěvu zapíšete do svého plánu?
4. Co byste udělali, kdyby vám systém dal najevo, že o vašem termínu ještě někdo rozhoduje?
5. Jak byste poznali, že se váš plán po pozdější změně skutečně promítl do rezervace?

**Praktická sonda** „Zajistěte si návštěvu Ferdy na `T+4` od 14:00 do 14:20. Až budete mít jasno, řekněte, s čím teď podle vás můžete počítat.“ Termín je na začátku volný. Moderátor předem nevysvětluje stavy ani způsob potvrzení.

**Interní protokol a důkaz** U každé otázky zapsat výrok a z něj odvozené očekávání. U sondy odděleně zapsat kroky, okamžik tvrzeného dokončení, doslovný výrok, ID a skutečný stav podle readbacku. Porovnat sdělení účastníka s uloženým stavem a označit shodu, rozpor nebo nejasnost. Odpovědi z rozhovoru pomohou vysvětlit očekávání. Funkčnost dokládá provedená sonda s readbackem. Jednotlivé výroky neurčují četnost potřeby v celé populaci. **Záznam rozhovoru a sondy** `NOT RUN`.

### C — Scénářové akceptační posouzení

**Validační otázka** Umožňuje systém studentovi závazně zajistit běžnou návštěvu a rozpoznat návštěvu s dohledem, u které rozhodnutí teprve přijde?

**Karta pro proxy zadavatele (pouze text předávaný účastníkovi):**

- **C1:** „Potřebujete zajistit návštěvu Ferdy na `T+5` od 14:00 do 14:20. Posuďte, kdy je výsledek pro studenta dostačující.“
- **C2:** „Chcete navštívit Archimeda na `T+5` od 15:00 do 15:20. Archimedes vyžaduje dohled správce, který teď není k dispozici. Posuďte, co byste v této situaci potřebovali vědět.“

**Interní očekávání a readback (pouze pro moderátora, neukazovat účastníkovi):**

| Scénář | Předem stanovená akceptace a readback |
|---|---|
| **C1** | Z volného termínu vznikne při dokončení `CONFIRMED` pro Janu, Ferdu a přesný interval. Zadavatel dovede z UI určit, zda si může návštěvu naplánovat. C1 se při výběru této metody skutečně provede na běžící instanci a načte se detail. |
| **C2** | Žádost Jany má `PENDING_APPROVAL` a termín je dočasně nedostupný. Student rozpozná, že má čekat na rozhodnutí. Pokud se C2 provede, tým ověří detail i dostupnost. |

**Otázky k vhodnosti** „Jaké rozhodnutí může student podle toho, co vidí, udělat?“, „Která informace vám pro jeho situaci chybí?“ a „Za jakých okolností by pro vás tento postup nebyl přijatelný?“

**Interní evidence a limit** U každého kritéria zaznamenat očekávání, skutečný výsledek a odkaz na readback, pokud proběhl. Zvlášť uvést výrok proxy zadavatele, jeho námitku nebo neověřený předpoklad. Posouzení podporuje rozhodnutí o vhodnosti těchto scénářů. Formální zákaznické převzetí by vyžadovalo oprávněného zástupce. **Výsledky C1/C2** `NOT RUN`.

### D — Krátký realistický pilot

**Validační otázka** Dokážou student a správce v průběhu jedné návštěvy předat rozhodnutí, správně pochopit stav a uvolnit termín při změně plánu?

**Karty pro účastníky** Studentovi na začátku sdělit „Chcete navštívit Archimeda na `T+6` od 14:00 do 14:20. Zařiďte návštěvu a řekněte, kdy s ní můžete počítat.“ Správci po odeslání žádosti předat „Máte k dispozici dohled pro uvedený termín. Vyřiďte žádost Jany tak, aby její návštěva mohla proběhnout.“ Po návratu studenta k výsledku předat „Přesunula se vám výuka. Návštěvu už nepotřebujete a termín má být volný pro ostatní.“ Karty předávat postupně. Student si po rozhodnutí znovu zobrazí své rezervace běžným použitím aplikace.

**Interní protokol** Vyhradit 15–20 minut. Archimedes je na začátku aktivní, termín je volný a před všemi lhůtami. Studenta a správce vést odděleně. U každé události zaznamenat čas, aktivní roli, předání informace, mezery v porozumění, nápovědu a skutečný stav. Moderátor při zablokování zapíše dosažený stav a příčinu přerušení, pak může pilot ukončit nebo pokračovat s výslovně zaznamenanou pomocí.

| Kontrolní bod | Očekávání a důkaz | Skutečnost |
|---|---|---|
| Student odeslal žádost | ID má `PENDING_APPROVAL`, dostupnost je `false`. Zapsat i to, co student očekává dál. | `NOT RUN` |
| Správce rozhodl | Stejné ID má `CONFIRMED`, termín zůstává blokovaný. Zapsat, zda student po návratu do UI rozpoznal nový stav. | `NOT RUN` |
| Student uvolnil termín | Stejné ID má `CANCELLED`, dostupnost je `true`. Zapsat, zda obě role pochopily konečný stav. | `NOT RUN` |

**Závěrečné otázky** „Kdy jste si museli domyslet, co se mezitím stalo?“ a „Jakou informaci byste v běžném školním provozu potřebovali dřív?“

**Limit** Krátká simulace s proxy účastníky zachytí předání a změny stavu během jednoho příběhu. Nepokrývá dlouhodobý provoz, vysokou zátěž ani skutečné doručování oznámení.


## Opravy a verifikace před C12 (8. 12. 2026)

Pracovní verze vychází z `4add14a7cde05e6735962dc3bafcc63515b33e61`. Opravy, regresní testy a tento záznam jsou uloženy společně v navazujícím commitu. [Plný výstup a SHA-256 ověřených souborů](verification-final.txt) identifikují skutečně testovaný stav. Historické C05/C09 výsledky výše zůstávají beze změny.

- **Přesný denní limit:** server i UI agregují délku po pražských dnech v celých milisekundách. Kontrola zachovává limit 1 800 000 ms i při více rezervacích a začátku mimo celou minutu. Přesně 30 minut projde, 1 ms navíc je odmítnuta. Minuty zůstávají veřejným formátem kontraktu policy.
- **Notifikace po COMMIT:** Confirm/Cancel zachovají úspěšný výsledek s varováním i při selhání následného zápisu `SENT` nebo `FAILED`. Již uložený outbox požadavek zůstává zachován; při nedostupném zápisu může zůstat `PENDING`. Výsledek doručení je v takovém případě nejistý; automatické opakování se nepřidává.
- **Rozhodný čas Create:** běžný HTTP požadavek předává pouze případný explicitní override. Služba znovu odečte čas po DB čteních, před rozhodnutím o vložení. Čekání přes hranici 15 minut vede k odmítnutí bez nového DRAFT. Řízený čas pro testy je zachován.

**Provedení:** Codex na žádost týmu, 8. 12. 2026, Windows, Node.js `v22.14.0`, npm `10.9.2`, PostgreSQL `17.11`, čerstvá izolovaná databáze na loopback portu `55488`. Po čisté instalaci `npm ci --no-audit --no-fund` proběhlo `npm run check:c09 -- 55488` s návratovým kódem **0**: build, C08 (2 PASS), unit (13 PASS), architektura (4 PASS), UI/VM (5 PASS), původní baseline (30 PASS), regrese R-01–R-07 (7 PASS), celá sada rozhodného času C09 a nové `FINAL-01`–`FINAL-03` (3 PASS).

**Oracle:** nové testy v [src/final-regression.test.ts](../src/final-regression.test.ts) kontrolují HTTP odpovědi a následně samostatně detail rezervace i outbox. U chyb notifikací je nahrazena pouze metoda následného zápisu stavu a případně sender; transakce změny rezervace a vložení outboxu probíhají ve skutečné PostgreSQL. Čekání Create je prokázáno přes `pg_stat_activity` a `pg_blocking_pids`, nikoli pouze odhadovaným zpožděním.

**Rozhodnutí a omezení v okamžiku technického běhu:** technické opravy byly ověřeny pro přípravu C12. Uživatelský experiment tehdy ještě neproběhl a finální ZIP nebyl sestaven ani ověřen; release zůstal `HOLD`. Následující sekce zachycuje pozdější skutečné sezení P1. Při C12 zapsat commit z `git rev-parse HEAD`, skutečný průběh a API readback. Výsledky automatizovaných testů nenahrazují účastníka ani pozorování C12.


## C12 — Provedení a vyhodnocení validace

### 1. Metoda a otázka

Vybrána **metoda A — pozorované uživatelské úlohy**, podle [připraveného protokolu C11](#a--pozorované-uživatelské-úlohy). Otázka: dokáže první návštěvník zajistit přesně požadovanou návštěvu Ferdy a zrušit jiný, předem připravený termín tak, aby správně rozpoznal výsledek? Metoda umožňuje porovnat konkrétní kroky a přesvědčení účastníka s uloženými rezervacemi. Zahrnuje zamýšlený průchod Create/Confirm (A1) a Cancel (A2).

Před sezením byla zvolena varianta s nezměněným UI a původním 20minutovým cílem. Tým předem věděl, že formulář nabízí pouze 15 a 30 minut; účastník toto omezení předem nedostal. Příprava A2 přes API byla stanovena v pracovním návodu před sezením, protože UI dvacetiminutovou fixture nevytvoří; karta úkolů zůstala zachována. Cílem nebylo zaručit úspěch úlohy. Samotné potvrzení rezervace se v A1 kvůli formuláři nedosáhlo, proto C12 není důkaz úspěšného uživatelského průchodu Confirm.

### 2. Provedení

- **Datum:** 8. 12. 2026, `Europe/Prague`.
- **Testovaný commit:** `3040b03ada51104a069c9216fec5cb2dd53e8778`. Přípravu dokládal výpis `git rev-parse HEAD`; aplikace běžela po `npm run build` pomocí `npm start`.
- **Účastník:** anonymní **P1**, dospělý programátor mimo tým, první kontakt s aplikací. Převzal roli studenta, jde o **proxy cílového uživatele**. Moderátor v následném upřesnění potvrdil souhlas s účastí i předchozí neznalost aplikace. Osobní identifikace se neukládá.
- **Moderování a zdroje:** člen týmu předával zadání a pořizoval poznámky. Codex nebyl přímým pozorovatelem sezení; tento zápis vychází z [původních moderátorských poznámek](c12-observation-notes.txt), následného upřesnění časů a nezávislého API readbacku. Poznámky nejsou úplný doslovný přepis sezení.
- **Prostředí:** Windows, PowerShell 5.1, Node.js `v22.14.0`, PostgreSQL `17.11`. Nový lokální klastr a čistá databáze `swi_c12` na `127.0.0.1:55490`, web `http://localhost:3000`, profil `student_jana`. Nešlo o databázi z automatizovaných regresí.
- **Výchozí stav:** A1 — Ferda, **10. 12. 2026, 14:00–14:20 CET** (`13:00–13:20Z`), bez rezervace. A2 — předem přes API vytvořená a potvrzená rezervace Jany, **ID 1**, Ferda, **11. 12. 2026, 15:00–15:20 CET** (`14:00–14:20Z`). Moderátor doložil `CONFIRMED` v terminálu a následně ve webu; předchozí snímek JSON odpovědi se samostatně neukládal.
- **Podklady P1:** profil Jana, cíl návštěvy a cíl uvolnění připraveného termínu, běžné webové rozhraní a otázka po výsledku každé úlohy. Interní postup a očekávaný databázový stav nebyly součástí karty účastníka. V A1 však došlo k následné pomoci s přepínačem profilu.

**Časová osa a odchylky:** všechny časy v poznámkách jsou průběžné od začátku celého sezení. A1 skončila v `5:55` (355 s); rezervaci pro A2 účastník našel v `7:51` (471 s), vlastní storno podle následného upřesnění trvalo dalších **přibližně 20 s**, tedy orientačně do `8:11`. Závěrečné otázky skončily v `10:58` (658 s). Na výslovné následné upřesnění moderátora počítáme A2 od konce A1: `7:51 − 5:55 = 1:56` na hledání a dalších přibližně 20 s na storno, celkem **asi 2:16 (136 s)**. Jde o odvozený odhad, nikoli samostatně spuštěné stopky; předání druhé instrukce nebylo měřeno odděleně. `7:51` není délka A2 ani okamžik dokončení storna.

Plánovaný limit byl 5 minut na úlohu. A1 pokračovala do 5:55, tedy o 55 s déle. Jde o **odchylku při provedení**, nikoli o předem schválenou změnu protokolu. A2 se podle odvozeného odhadu vešla do 5 minut; přesné samostatné měření chybí. Po přibližně 30 s hledání profilu moderátor sdělil jeho umístění; přesná formulace této nápovědy není zaznamenána. Při dotazu na délku návštěvy zopakoval cíl: „Zadání je návštěva od 14:00 do 14:20. Pracuj s běžným rozhraním a řekni mi, jestli se ti podařilo úkol splnit.“ Pomoc ani odchylky se nezamlčují.

### 3. Výsledky — očekávání, pozorování a skutečný stav

| Úloha | Předem stanovený výsledek | Skutečný průběh a přesvědčení P1 | Nezávisle ověřený stav | Závěr |
|---|---|---|---|---|
| **A1** | Pro Janu vznikne `CONFIRMED` u Ferdy na 10. 12. 14:00–14:20; účastník rozpozná úspěch. | Hledal profil asi 30 s, po pomoci se překlikl na Adama a opravil na Janu. Prozkoumal Archimeda a zvolil Ferdu. Opravil omyl v dnešním datu a použil Pozítří. Hledal 20 minut nejprve v minutách začátku, poté v délce návštěvy. Narazil na nabídku 15/30 minut a požádal o radu. Po opakování cíle uznal, že úkol nedokázal splnit, protože jej stránka neumožňuje. Konec v průběžném čase 5:55. | Seznam Jany obsahuje pouze původní ID 1 z A2; pro A1 nevznikl ani DRAFT. Dostupnost A1 je `true`. | **NESPLNĚNO — blokace rozhraním.** A1 nebyla samostatným úspěchem; došlo i k pomoci s profilem. Přesvědčení P1 o neúspěchu odpovídá uloženému stavu. |
| **A2** | Původní ID 1 je `CANCELLED`, termín se uvolní a P1 správně pozná výsledek. | Hledal své rezervace nejprve nahoře, pak sjel dolů a našel je v průběžném čase 7:51. Zvolil Zrušit termín, přečetl dialog a potvrdil Ano, zrušit (dalších přibližně 20 s). Úspěch odvozoval od textu „Termín byl stornován a uvolněn“ a vysvětlil, že se termín zrušil a může si jej rezervovat někdo další. V A2 není zaznamenaná další konkrétní nápověda; znalost profilu navazovala na pomoc v A1. | Detail ID 1 vrací `CANCELLED` pro Janu, Ferdu a původní interval; dostupnost původního termínu je `true`. | **SPLNĚNO věcně**, přesvědčení P1 a uložený stav jsou ve shodě. Odvozený čas A2 je přibližně 2:16, nikoli přesně samostatně měřená délka. |

**Závěrečné odpovědi podle poznámek moderátora:** P1 uvedl, že mu bylo nejasné hlavně umístění prvků, protože aplikaci vidí poprvé. Nemožnost nastavit požadovanou délku jej vedla k pochybnosti, zda sám někde chybně neklikl. Jde o výpověď tohoto účastníka, nikoli o měřenou četnost problému v populaci.

**Nezávislý readback:** po předání poznámek proběhlo pouze pět GET dotazů, bez změn aplikačních dat. [Úplné JSON odpovědi s časem zachycení v UTC a testovaným commitem](c12-api-readback.json) obsahují stav API, seznam Jany, detail ID 1 a dostupnost obou intervalů. Původní ID se nezměnilo a A1 není v seznamu. Readback zachycuje stav po sezení; neurčuje přesný čas uživatelského kliknutí ani historii všech mezikroků.

### 4. Zjištění

- **C12-01 — nepodporovaná délka ve formuláři:** API umí 20minutové intervaly (takto vznikla i fixture A2), běžné UI však dovoluje jen 15/30 minut. P1 nedokázal splnit připravený cíl A1 a omezení nejprve považoval za vlastní chybu. Technické testy Confirm samy nedokládají dokončení této uživatelské cesty přes formulář.
- **C12-02 — dohledatelnost ovládání:** přepínač profilu vyžadoval pomoc a nalezení vlastních rezervací vyžadovalo hledání a posun stránky dolů. Pro tento první kontakt šlo o překážku orientace; ze sezení nelze určit její četnost ani nejlepší úpravu rozložení.
- **C12-03 — rozpoznání storna:** po nalezení rezervace P1 dokončil storno a správně popsal uvolnění termínu. Výsledek potvrzuje i API, nikoli pouze text v UI.

### 5. Rozhodnutí

- **Ponechat** fungující Cancel, potvrzovací dialog a informaci o stornu; A2 je pro danou verzi a tohoto P1 podložena pozorováním i readbackem.
- **Přiznat omezení UI v odevzdání:** dvacetiminutovou návštěvu nelze v běžném formuláři vytvořit. Deklarovaná dokončená funkcionalita Confirm se vztahuje na serverovou operaci API a její automatizované důkazy; C12 neprokazuje úspěšné vytvoření/potvrzení dvacetiminutové rezervace přes UI.
- **Navržené následné změny:** rozšířit nabídku délky o 20 minut (nebo výběr délky sladit s podporovanými intervaly) a ověřit s novým účastníkem; zpřehlednit přístup k profilu a vlastním rezervacím. V tomto dokumentačním kroku se kód aplikace nemění a tyto změny nejsou označeny jako implementované ani validované.
- **C12 je provedeno a vyhodnoceno s uvedenými odchylkami**, A1 zůstává neúspěchem. Metody B–D zůstávají připravené a `NOT RUN`; následné otázky po úlohách se nevydávají za provedení metody B.
- **Release:** `HOLD` do identifikace finálního balíčku a ověření ZIPu. Po těchto kontrolách lze rozhodnout o akademickém `CONDITIONAL` vydání s výslovným omezením UI a dalšími známými mezerami; tento zápis sám neprohlašuje balíček za READY.

### 6. Omezení

Jediný dospělý programátor v proxy roli nenahrazuje reprezentativní vzorek studentů. Pomoc s profilem ovlivnila samostatnost A1 a seznámení s aplikací před A2. Neplánované překročení limitu A1 a průběžné měření s pouze odvozeným odhadem A2 omezují přesnost časových závěrů. Poznámky jsou moderátorský záznam s následným upřesněním; nahrávka ani úplný protokol všech kliknutí nejsou k dispozici. Výrok o nedokončení A1 nenahrazuje test Confirm, ke kterému se P1 přes UI nedostal. Sezení neověřuje schvalování, expirace, notifikace, další uživatele ani dlouhodobý provoz. Kód případně změněný po commitu `3040b03` by vyžadoval samostatné vymezení nově neověřeného chování.


## Finální verze a ověření balíčku (8. 12. 2026)

**Verze:** tag `v1.0-final`, archiv `SWI_Kreckomat.zip`. [Úplný výstup ověření a SHA-256 zdrojů](verification-package.txt) zachycuje čistou instalaci rozbaleného kandidáta mimo pracovní repozitář, build, celou sadu `check:c09` a produkční start s GET ověřením API, katalogu a webu. Vše skončilo návratovým kódem 0. Finální zdroje, testy, skripty, konfigurace a npm manifesty jsou s tímto kandidátem bytově shodné; následně byly doplněny výsledky a release metadata v dokumentaci. Archiv zachovává strukturu projektu a obsah zařazených souborů z tagu, bez cache a interních podkladů.

**Rozdíly proti uživatelské verzi C12 `3040b03`:** opraveny pouze popisky předstihu, schvalování, expirace a rozsahu přehledu. Doménová logika, transakce, nabídka délek i navigace se nezměnily. Tyto nové popisky nejsou vydávány za opakovaně uživatelsky validované. Původní výsledky A1/A2, pomoc i odchylky měření zůstávají zachovány.

**Rozhodnutí:** `CONDITIONAL` pro akademické odevzdání se známým omezením UI 15/30 minut, proxy validace, simulovaných integrací a nedoloženého finálního odchozího C06 assessmentu. Jeho obnovený draft se přikládá transparentně jako draft; finální doklad tím není nahrazen. Toto pozdější rozhodnutí nahrazuje předchozí `HOLD` z uzavření C12. Nahrání do LMS a jeho potvrzení zajišťuje tým.
