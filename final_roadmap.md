# Final Submission Roadmap — Křečkomat (SWI 2026/27)

- **Cíl:** **45 bodů** (`CP1` 20 b + `CP2` 25 b) — hodnotí se celý projekt C01–C12 bez ústní obhajoby.
- **Výstup do LMS:** `SWI_Kreckomat.zip` se souborem `SUBMISSION.md` v kořeni projektu.
- **Zdroje:** [Final_Project_Submission_CZ_EN.md](zadani/SWI_Final_Submission_Students/Final_Project_Submission_CZ_EN.md), [C12_Validation_Execution_CZ_EN.md](zadani/SWI_Final_Submission_Students/C12_Validation_Execution_CZ_EN.md), [SUBMISSION.md (šablona)](zadani/SWI_Final_Submission_Students/SUBMISSION.md).
- **Poznámka:** Tento soubor (`final_roadmap.md`) je interní tracker týmu — do finálního ZIPu ho nepřikládejte.

## Progress Dashboard

| Fáze | Úkoly | Hotovo | Odhad času | Body / Dopad |
|---|---:|---:|---:|---|
| Fáze 1: Mezery C05–C11 a kód (PŘED C12) | 7 | `0 / 7` | ~60–135 min | CP1 (20 b) + CP2 (14 b) |
| Fáze 2: C12 Provedení validace (POVINNÉ, BLOCKER) | 5 | `0 / 5` | ~60–90 min | CP2 (5 b) |
| Fáze 3: `SUBMISSION.md` v kořeni | 6 | `0 / 6` | ~60–90 min | Navigace + náhrada obhajoby (45 b) |
| Fáze 4: Odkazy, verifikace, tag, ZIP, LMS | 6 | `0 / 6` | ~35–50 min | CP2 Release (3 b) + odevzdání |
| **Celkem** | **24** | **`0 / 24`** | **~3,5–6 h** | **45 b** |

---

## Fáze 1 — Doplnění mezer C05–C11 a rozhodnutí o kódu (PŘED C12)

> **Pravidlo pořadí:** Veškeré změny kódu (`T1.1`) udělejte **před** spuštěním validace C12 (`Fáze 2`), jinak C12 otestuje starší commit než finální odevzdanou verzi ([C12_Validation_Execution_CZ_EN.md](zadani/SWI_Final_Submission_Students/C12_Validation_Execution_CZ_EN.md)).

- [ ] **T1.1** Uzavřít nebo přiznat otevřené C06 nálezy `D4` a `F2` *(~15 min D4 / ~45 min F2 nebo 5 min rozhodnutí, owner: `[ ]`)*
  - **D4 (`src/domain.test.ts`):** Doplnit 2 unit testy přesné hranice 15 min (`-15 min` PASS, `-15 min + 1 ms` `LEAD_TIME_VIOLATION`) do C05 unit sady a spustit `npm test` (integračně už je v [src/decision-deadline.test.ts](src/decision-deadline.test.ts)).
  - **F2 ([public/index.html](public/index.html)):** Buď opravit UI denní limit (`PENDING_APPROVAL` + `Europe/Prague` + půlnoc) a otestovat, NEBO explicitně přiznat jako `KNOWN LIMITATION` v `SUBMISSION.md` (serverová `BR-04` je autoritativní).
  - **DoD:** `D4` testy v repu a `F2` buď opraveno před C12, nebo zapsáno jako známé omezení.
- [ ] **T1.2** Doplnit C07 Část A (Technical Design Review) + původní 6-slidový Status Report (Část C) *(~20–35 min, owner: `[ ]`)*
  - V repu je zatím jen prázdná šablona [zadani/SWI_C08_Project_Status_NEW_CLEAN.pptx](zadani/SWI_C08_Project_Status_NEW_CLEAN.pptx) a v `docs/` chybí záznam Části A; zajistit stejný `reporting baseline` commit/tag napříč Částí A, B i C (oddělený od C06 `996e9be`).
  - **DoD:** Záznam Části A + vyplněný/prezentovaný 6-slidový report (např. `docs/C07-project-status.pptx` nebo PDF) se stejným reporting baseline.
- [ ] **T1.3** Doplnit vlastní C06 hodnocení jiného týmu *(~10 min, owner: `[ ]`)*
  - V git historii existuje nevalidovaný draft `Hodnoceni_dalsiho_tymu.md` v commitu `cf9eaa7` (smazaný v merge `5a5b5e5`); dohledat finální odevzdanou verzi (např. do `docs/`), nebo pravdivě označit jako gap v `SUBMISSION.md`.
  - **DoD:** Finální C06 assessment v `docs/`, nebo přiznaný gap v `SUBMISSION.md`.
- [ ] **T1.4** Synchronizovat rizika `R-01..R-04`, C06 akce a C05 poznámku v `docs/evidence-and-evolution.md` *(~15 min, owner: `[ ]`)*
  - Aktualizovat `Důkaz účinnosti a stav` (ř. `370, 383, 396, 409`), `Skutečné reziduální riziko` (ř. `372, 385, 398, 411`), tabulku akcí (ř. `357`), datum hlavičky (ř. `349` při zachování C07 historie) a zastaralou C05 větu o „necommitnutých změnách“ (ř. `278, 282` → commit `996e9be`).
  - **DoD:** Stav rizik `R-01..R-04` a C05/C06 poznámky odpovídají reálným důkazům z C09/C10.
- [ ] **T1.5** Aktualizovat [README.md](README.md) a [.env.example](.env.example) *(~15 min, owner: `[ ]`)*
  - V `README.md`: doplnit `npm test` a `npm run check:c09`, doplnit `scripts/`, opravit cestu k `DIAGRAMS.md` (kořen, ne `docs/`), upravit ř. `97` (UI limit dle `F2`) a odstranit starý TODO na ř. `228`.
  - V `.env.example`: doplnit netajné proměnné `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL`, `EXPIRY_CHECK_INTERVAL_MS`.
  - **DoD:** `README.md` a `.env.example` odpovídají reálnému repu a konfiguraci.
- [ ] **T1.6** Přiložit offline CI/PR a C01 review důkazy do `docs/` *(~10 min, owner: `[ ]`)*
  - [docs/verification-c09.txt](docs/verification-c09.txt) má jen 4řádkové shrnutí GitHub Actions `run 43858548614`; doplnit plnější export CI běhu + offline výpis **C01 review smyčky** (`issues/1`, `pull/3#pullrequestreview-5221734632`) a klíčových PR (protože `.git/` v ZIPu není).
  - **DoD:** Hodnotitel vidí CI PASS i C01/PR review i offline v ZIPu.
- [ ] **T1.7** Doladit drobné mezery C11 v [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu) *(~10 min, owner: `[ ]`)*
  - Oddělit kartu pro účastníka u metody C (ř. `560–563`) od interního očekávaného stavu a doplnit strukturovaný pozorovací formulář se sloupci u metody A (ř. `533–536`).
  - **DoD:** Podklady účastníka u všech metod A–D neobsahují interní očekávané stavy.

---

## Fáze 2 — C12 Provedení validace (POVINNÉ, BLOCKER)

> Plány A–D v [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu); postup podle [C12_Validation_Execution_CZ_EN.md](zadani/SWI_Final_Submission_Students/C12_Validation_Execution_CZ_EN.md).

- [ ] **T2.1** Vybrat metodu z C11 (A–D) a zdůvodnit výběr *(~5 min, owner: `[ ]`)*
  - Doporučení: **A (Pozorované úlohy)** — stačí 1 účastník a pokrývá `Confirm Reservation`; při volbě **D (Pilot)** se 2 rolemi (Student + Správce) při 1 účastníkovi předem zapsat změnu protokolu (moderátor v roli Správce).
  - **DoD:** Zapsaný výběr metody a zdůvodnění výběru.
- [ ] **T2.2** Domluvit účastníka mimo tým (anonymně `P1`) *(~10 min, owner: `[ ]`)*
  - Min. 1 člověk mimo Křečkomat bez znalosti aplikace (výměna mezi týmy nebo jiný student), se souhlasem, označit jako `proxy`, bez osobních údajů.
  - **DoD:** Domluvený termín a anonymní kód `P1`.
- [ ] **T2.3** Připravit čistou testovací DB a prostředí *(~15 min, owner: `[ ]`)*
  - Čerstvá izolovaná PostgreSQL; v PowerShell 5.1 spustit postupně (bez `&&`): `npm ci`, `npm run build`, `npm start`. Časová zóna `Europe/Prague`, přepsat `T+2`/`T+3` na reálná data, u A2 předem vytvořit a potvrdit rezervaci Jany a zapsat ID + testovaný commit hash po `T1.1`.
  - **DoD:** Běžící aplikace + ověřený výchozí stav.
- [ ] **T2.4** Provést validaci a nezávislý readback *(~20–30 min, owner: `[ ]`)*
  - Dát účastníkovi pouze kartu pro účastníka (bez skrytého postupu), zapsat kroky, chyby, pomoc, čas, přesvědčení uživatele; po úloze nezávisle ověřit stav přes `GET /api/reservations/:id` a `GET /api/reservations/availability`.
  - **DoD:** Syrový protokol + API/DB readback (neúspěšné/blokované kroky přiznat).
- [ ] **T2.5** Zapsat výsledky C12 do `docs/evidence-and-evolution.md` *(~20 min, owner: `[ ]`)*
  - Přidat sekci `## C12 — Provedení a vyhodnocení validace` se 6 povinnými položkami (`Metoda a otázka`, `Provedení`: datum/commit/P1/role, `Výsledky`: očekávání vs. reálný stav + pomoc, `Zjištění`, `Rozhodnutí`, `Omezení`); nahradit `NOT RUN` u provedené metody.
  - **DoD:** Zapsáno v `docs/evidence-and-evolution.md`, bez osobních údajů.

---

## Fáze 3 — Vytvoření a vyplnění `SUBMISSION.md` v kořeni projektu

> `SUBMISSION.md` je jediný povinný rozcestník v kořeni projektu — neopisujte celé dokumenty, odkazujte přesně (cesta + sekce / ID / třída / metoda / test).

- [ ] **T3.1** Zkopírovat šablonu do kořenového `SUBMISSION.md` *(~5 min, owner: `[ ]`)*
  - Z [zadani/SWI_Final_Submission_Students/SUBMISSION.md](zadani/SWI_Final_Submission_Students/SUBMISSION.md) do `./SUBMISSION.md`.
- [ ] **T3.2** Vyplnit Sekci 1 — Identifikace *(~10 min, owner: `[ ]`)*
  - Doména, tým + cvičební skupina, **jména + studentská ID všech 4 členů**, repo URL, finální commit + tag **včetně explicitních rozdílů ZIP vs. Git commit** (`SUBMISSION.md`), build/run/test ([README.md](README.md)) a seed data (`initializeDatabase()` v [src/repository.ts](src/repository.ts)).
- [ ] **T3.3** Vyplnit Sekci 2 — Stav produktu *(~10 min, owner: `[ ]`)*
  - `YES` / `PARTLY` / `NO` pro Create, Check Availability, Confirm, Cancel, Approval workflow (`v0.2`), **`OP-05 Approve/Reject`**, **`OP-06 Expire`** a `BR-01..BR-07` s odkazy na důkazy / přiznané mezery (`F2` pokud neopraveno).
- [ ] **T3.4** Vyplnit Sekci 3 — Deklarovaná dokončená funkcionalita (`Confirm Reservation` / `OP-03`) *(~25 min, owner: `[ ]`)*
  - Kompletní 9řádková trasovatelnost: C02 (`OP-03`, `REQ-05`, `REQ-06`, `REQ-07`, `BR-01..BR-07`) → C03 (`ADR-01`) → C05 DD → kód ([src/domain.ts](src/domain.ts), [src/service.ts](src/service.ts), [src/app.ts](src/app.ts), [src/repository.ts](src/repository.ts)) → testy ([src/domain.test.ts](src/domain.test.ts), [src/verify.ts](src/verify.ts), [src/regression.test.ts](src/regression.test.ts), [src/decision-deadline.test.ts](src/decision-deadline.test.ts)) → C06 `F1` / C08 `CR-08` / C09 / C10 / C12 + známá omezení. Odlišit aktuální TO-BE od historického AS-IS.
- [ ] **T3.5** Vyplnit Sekci 4 — Index výstupů C01–C12 *(~15 min, owner: `[ ]`)*
  - Přesné relativní cesty, sekce, verze/commity a případné gaps pro všech 11 řádků C01–C12 (C01 vč. [docs/future-pressure.md](docs/future-pressure.md) + walking skeleton, C04 nevyžadované, C07 soulad A/B/C baseline).
- [ ] **T3.6** Vyplnit Sekci 5 — Závěrečné technické zhodnocení (nahrazuje ústní obhajobu) *(~20 min, owner: `[ ]`)*
  - 4 body: co je funkční + důkazy, klíčové rozhodnutí + trade-off (`ADR-01` + `CR-08`), co zbývá/rizika, release rozhodnutí (`READY` / `CONDITIONAL` / `HOLD`) s odůvodněním.

---

## Fáze 4 — Odkazy, finální verifikace, Git tag, ZIP a odevzdání do LMS

- [ ] **T4.1** Opravit rozbité/ZIP-závislé odkazy a staré kořenové soubory *(~10 min, owner: `[ ]`)*
  - Vyřešit 4 odkazy na `../zadani/*.html` ([docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#registr-rizik-c07c08), [docs/review-c08.md](docs/review-c08.md)) — buď přepsat na prostý text, nebo do ZIPu přibalit jen ty 3 HTML (nikoli `zadani/prednasky/`).
  - Opravit nefunkční odkaz `[zadani.txt]` v [DIAGRAMS.md](DIAGRAMS.md).
  - [Dokumentace.md](Dokumentace.md) a [CURRENT_ANALYZE.md](CURRENT_ANALYZE.md) (35 lokálních Linux cest `file:///home/tomas/...`): vyjmout ze ZIPu nebo zřetelně označit jako historický snapshot.
- [ ] **T4.2** Spustit finální verifikaci na odevzdávaném commitu *(~10 min, owner: `[ ]`)*
  - Postupně: `npm ci`, `npm run build`, `npm test`, případně `npm run check:c09` proti izolované PostgreSQL; zapsat pravdivý výsledek a commit do `SUBMISSION.md`.
- [ ] **T4.3** Vytvořit a pushnout finální Git tag *(~5 min, owner: `[ ]`)*
  - Např. `git tag -a v1.0-final -m "Final SWI submission"` a `git push origin v1.0-final`; zapsat přesný commit + tag do `SUBMISSION.md` Sekce 1.
- [ ] **T4.4** Zabalit `SWI_Kreckomat.zip` bez tajných a zbytečných souborů *(~10 min, owner: `[ ]`)*
  - Zachovat strukturu projektu:
    - **ZAHRNOUT:** `SUBMISSION.md`, `src/`, `public/`, `docs/`, `scripts/`, `package.json`, `package-lock.json`, `tsconfig.json`, `.env.example`, `.gitignore`, `.github/workflows/c09.yml`, `README.md`, `DIAGRAMS.md`, `Hodnoceni_C06_Kreckomat v5.md`, doplněné C06/C07/CI artefakty (a příp. 3 odkazované HTML z `zadani/` dle `T4.1`).
    - **VYLOUČIT:** `.env` (hesla/tokeny!), `node_modules/`, `.local/`, `.git/`, `dist/`, `final_roadmap.md`, `prednasky/`, `zadani/prednasky/` a nepotřebná zadání.
- [ ] **T4.5** Otestovat rozbalení ZIPu v čisté složce *(~10 min, owner: `[ ]`)*
  - Rozbalit `SWI_Kreckomat.zip` do prázdné temp složky, ověřit `SUBMISSION.md`, zkontrolovat relativní odkazy, spustit postupně `npm ci`, `npm run build`, `npm test`, ověřit absenci `.env` a osobních údajů.
- [ ] **T4.6** Nahrát `SWI_Kreckomat.zip` do LMS před termínem *(~2 min, owner: `[ ]`)*
  - 1 ZIP za celý tým, potvrdit nahrání ostatním členům.

---

## Přehled: Co už je HOTOVO (a zbývající detaily)

| Oblast | Stav | Kde v repozitáři |
|---|---|---|
| C01 — Project Frame, spike, walking skeleton, future pressure | `DONE` | [docs/intent-and-change.md](docs/intent-and-change.md), [docs/future-pressure.md](docs/future-pressure.md), [src/spike.ts](src/spike.ts), [README.md](README.md), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c01-engineering-spike--a-persistence) |
| C02 — Specifikace v0.1/v0.2, schvalování, diagramy, ověření | `DONE` | [docs/reservation-specification.md](docs/reservation-specification.md), [DIAGRAMS.md](DIAGRAMS.md), [src/verify.ts](src/verify.ts), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#evidence-c02-specifikace--běžící-aplikace) |
| C03 — AS-IS, architektura, ADR-01, arch testy | `DONE` | [docs/architecture-and-decisions.md](docs/architecture-and-decisions.md), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c03--architecture-evidence), [src/arch.test.ts](src/arch.test.ts), [src/repository.ts](src/repository.ts), [src/index.ts](src/index.ts) |
| C04 — Quality & Measurement | `N/A` | Zadání potvrzuje: samostatnou C04 nevyžadují |
| C05 — Detailed Design a unit testy | `PARTIAL` | [docs/architecture-and-decisions.md](docs/architecture-and-decisions.md#c05-detailed-design), [src/domain.test.ts](src/domain.test.ts) (zbývá `D4` v `T1.1` + sync poznámky v `T1.4`) |
| C06 — Přijaté hodnocení a disposition | `PARTIAL` | [Hodnoceni_C06_Kreckomat v5.md](Hodnoceni_C06_Kreckomat%20v5.md), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c06-internal-evidence-assessment) (chybí naše hodnocení 2. týmu — `T1.3`, draft v `cf9eaa7`) |
| C07 — Technical Review, Registr rizik a Status Report | `PARTIAL` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#registr-rizik-c07c08) (chybí Část A + 6-slidový report — `T1.2`, sync rizik v `T1.4`) |
| C08 — CR-08, baseline reprodukce F1, review | `DONE` | [docs/intent-and-change.md](docs/intent-and-change.md#c08--cr-08-rozhodný-čas-při-změně-stavu-rezervace), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c08--ověření-f1-na-výchozí-verzi), [docs/review-c08.md](docs/review-c08.md), [scripts/verify-c08-f1.cjs](scripts/verify-c08-f1.cjs) |
| C09 — Oprava CR-08, regrese, CI, clean checkout | `DONE` | [src/decision-deadline.test.ts](src/decision-deadline.test.ts), [scripts/check-c09.cjs](scripts/check-c09.cjs), [.github/workflows/c09.yml](.github/workflows/c09.yml), [docs/verification-c09.txt](docs/verification-c09.txt), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c09--integrace-a-kandidát-na-vydání) |
| C10 — 4 provozní situace, logy a obnova DB | `DONE` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c10-provozní-situace-a-logy), [src/app.ts](src/app.ts) |
| C11 — Plány validace A–D | `PARTIAL` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu) (drobný úklid karet/formuláře v `T1.7`) |

---

## Rychlá mapa bodování (45 bodů)

| Část | Kritérium | Body |
|---|---|---:|
| **CP1** | Scope & Requirements | 5 |
| **CP1** | Architecture & Detailed Design | 5 |
| **CP1** | Working Solution & Evidence | 5 |
| **CP1** | Engineering Review & Defence | 5 |
| **CP2** | Funkční rozsah a implementace | 7 |
| **CP2** | Konzistence požadavků, architektury a DD | 4 |
| **CP2** | Verifikace, validace a rizika | 5 |
| **CP2** | Řízená změna | 3 |
| **CP2** | Reprodukovatelný build a release | 3 |
| **CP2** | Technická argumentace a zbývající omezení | 3 |
| **Celkem** | | **45** |
