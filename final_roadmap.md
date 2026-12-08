# Final Submission Roadmap — Křečkomat (SWI 2026/27)

- **Cíl:** **45 bodů** (`CP1` 20 b + `CP2` 25 b) — hodnotí se celý projekt C01–C12 bez ústní obhajoby.
- **Výstup do LMS:** `SWI_Kreckomat.zip` se souborem `SUBMISSION.md` v kořeni projektu.
- **Zdroje:** [Final_Project_Submission_CZ_EN.md](zadani/SWI_Final_Submission_Students/Final_Project_Submission_CZ_EN.md), [C12_Validation_Execution_CZ_EN.md](zadani/SWI_Final_Submission_Students/C12_Validation_Execution_CZ_EN.md), [SUBMISSION.md (šablona)](zadani/SWI_Final_Submission_Students/SUBMISSION.md).
- **Poznámka:** Tento soubor (`final_roadmap.md`) je interní tracker týmu — do finálního ZIPu ho nepřikládejte.

## Progress Dashboard

| Fáze | Úkoly | Hotovo | Odhad času | Body / Dopad |
|---|---:|---:|---:|---|
| Fáze 1: Mezery C05–C11 a kód (PŘED C12) | 7 | `7 / 7` | ~60–135 min | CP1 (20 b) + CP2 (14 b) |
| Fáze 2: C12 Provedení validace (provedeno s nálezy) | 5 | `5 / 5` | ~60–90 min | CP2 (5 b) |
| Fáze 3: `SUBMISSION.md` v kořeni | 6 | `6 / 6` | ~60–90 min | Navigace + náhrada obhajoby (45 b) |
| Fáze 4: Odkazy, verifikace, tag, ZIP, LMS | 6 | `5 / 6` | ~35–50 min | CP2 Release (3 b) + odevzdání |
| **Celkem** | **24** | **`23 / 24`** | **~3,5–6 h** | **45 b** |

---

## Fáze 1 — Doplnění mezer C05–C11 a rozhodnutí o kódu (PŘED C12)

> **Doporučené pořadí:** Opravy dokončit před C12 a zaznamenat přesnou testovanou verzi. Zadání dovoluje pozdější změny, pokud se uvede, co po nich zůstává neověřeno.

- [x] **T1.1** Uzavřít nebo přiznat otevřené C06 nálezy `D4` a `F2` *(~15 min D4 / ~45 min F2 nebo 5 min rozhodnutí, owner: `[ ]`)*
  - **D4 (`src/domain.test.ts`):** Doplněny 2 unit testy přesné hranice 15 min (`T-DD-02B`, `T-DD-02C`) a ověřeno přes `npm test`.
  - **F2 ([public/index.html](public/index.html)):** Opraven UI denní limit (`CONFIRMED` + `PENDING_APPROVAL` v `Europe/Prague` vč. půlnoci + kalendář) a přidány regrese `src/ui-limit.test.ts` (`npm run test:ui`).
  - **DoD:** `D4` testy v repu a `F2` opraveno a otestováno před C12.
  - **Dodatečné opravy 8. 12.:** přesný limit v ms (server i UI), čas Create po DB čteních, varování po úspěšné transakci při selhání aktualizace notifikace. Testy: `T-DD-08`, `T-UI-05`, `src/final-regression.test.ts`; výsledky v `docs/evidence-and-evolution.md`.
- [x] **T1.2** Doplnit C07 Část A (Technical Design Review) + původní 6-slidový Status Report (Část C) *(~20–35 min, owner: `[ ]`)*
  - Doplněna sekce `C07 — Část A` v `docs/evidence-and-evolution.md` a vyplněný 6-slidový report `docs/C07-project-status.pptx` se společným reporting baseline `c39d54f`.
  - **DoD:** Záznam Části A + vyplněný/prezentovaný 6-slidový report (`docs/C07-project-status.pptx`) se stejným reporting baseline.
- [x] **T1.3** Doplnit vlastní C06 hodnocení jiného týmu *(~10 min, owner: `[ ]`)*
  - Obnoveno původní C06 hodnocení z commitu `cf9eaa7` do `docs/C06-assessment-other-team.md` s poznámkou o původu draftu.
  - **Uzavřeno dokumentačně s přiznanou mezerou:** přiložen obnovený nevalidovaný draft; finální odchozí assessment není doložen. SUBMISSION tuto mezeru výslovně uvádí a vydání je CONDITIONAL. C06 zůstává v přehledu PARTIAL.
- [x] **T1.4** Synchronizovat rizika `R-01..R-04`, C06 akce a C05 poznámku v `docs/evidence-and-evolution.md` *(~15 min, owner: `[ ]`)*
  - Aktualizovány stavy akcí `F1`, `F2`, `D4`, rizik `R-01..R-04` (důkazy z C09/C10 + reziduální riziko) i C05 poznámka o commitu `996e9be`.
  - **DoD:** Stav rizik `R-01..R-04` a C05/C06 poznámky odpovídají reálným důkazům z C09/C10.
- [x] **T1.5** Aktualizovat [README.md](README.md) a [.env.example](.env.example) *(~15 min, owner: `[ ]`)*
  - Doplněny `npm test`, `npm run test:ui`, `npm run check:c09`, `scripts/`, `.github/workflows/c09.yml`, opravena cesta `DIAGRAMS.md`, aktualizován UI popis a odstraněno TODO; `.env.example` obsahuje všechny netajné proměnné vč. `EXPIRY_CHECK_INTERVAL_MS`.
  - **DoD:** `README.md` a `.env.example` odpovídají reálnému repu a konfiguraci.
- [x] **T1.6** Přiložit offline CI/PR a C01 review důkazy do `docs/` *(~10 min, owner: `[ ]`)*
  - Vytvořen offline export `docs/github-evidence-export.md` (Issue #1, PR #3 + review `5221734632`, přehled PR #2–#8, GitHub Actions run `43858548614` s kroky) a propojen do `docs/evidence-and-evolution.md` a `docs/verification-c09.txt`.
  - **DoD:** Hodnotitel vidí CI PASS i C01/PR review i offline v ZIPu.
- [x] **T1.7** Doladit drobné mezery C11 v [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu) *(~10 min, owner: `[ ]`)*
  - Oddělena čistá karta pro účastníka u metody C od interního očekávaného stavu a doplněn strukturovaný pozorovací formulář u metody A.
  - **DoD:** Podklady účastníka u všech metod A–D neobsahují interní očekávané stavy.

---

## Fáze 2 — C12 Provedení validace (provedeno a vyhodnoceno)

> Plány A–D v [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu); postup podle [C12_Validation_Execution_CZ_EN.md](zadani/SWI_Final_Submission_Students/C12_Validation_Execution_CZ_EN.md).
> **Výsledky sezení 8. 12. 2026:** [C12 v evidenci](docs/evidence-and-evolution.md#c12--provedení-a-vyhodnocení-validace), [poznámky](docs/c12-observation-notes.txt), [API readback](docs/c12-api-readback.json). A1 NESPLNĚNO (20 min v UI chybí), A2 SPLNĚNO; pomoc i odchylky měření jsou zaznamenány. Pracovní návod zůstává v [P1_chekc.md](P1_chekc.md).

- [x] **T2.1** Vybrat metodu z C11 (A–D) a zdůvodnit výběr *(~5 min, owner: `[ ]`)*
  - Vybrána **Metoda A (Pozorované úlohy)**, varianta A (UI ponecháno v aktuálním stavu, aby se reálně ověřilo i chování u 20min délky) — 1 anonymní účastník `P1` mimo tým. Zamýšlený průchod Confirm byl v A1 blokován před potvrzením; A2 Cancel byla dokončena.
  - **DoD:** Zapsaný výběr metody v [P1_chekc.md](P1_chekc.md).
- [x] **T2.2** Domluvit účastníka mimo tým (anonymně `P1`) *(~10 min, owner: `[ ]`)*
  - Min. 1 člověk mimo Křečkomat bez znalosti aplikace (výměna mezi týmy nebo jiný student), se souhlasem, označit jako `proxy`, bez osobních údajů.
  - **Hotovo:** 8. 12. 2026, anonymní P1 — programátor mimo tým, první kontakt s aplikací, souhlas potvrdil moderátor.
- [x] **T2.3** Připravit čistou testovací DB a prostředí *(~15 min, owner: `[ ]`)*
  - Čerstvá izolovaná PostgreSQL; v PowerShell 5.1 spustit postupně (bez `&&`): `npm ci`, `npm run build`, `npm start`. Časová zóna `Europe/Prague`, přepsat `T+2`/`T+3` na reálná data, u A2 předem vytvořit a potvrdit rezervaci Jany a zapsat ID + testovaný commit hash po `T1.1`.
  - **Hotovo:** nový klastr a DB `swi_c12` na portu 55490, commit `3040b03`, build a start; fixture A2 ID 1 předem potvrzena přes API a zkontrolována v UI.
- [x] **T2.4** Provést validaci a nezávislý readback *(~20–30 min, owner: `[ ]`)*
  - Dát účastníkovi pouze kartu pro účastníka (bez skrytého postupu), zapsat kroky, chyby, pomoc, čas, přesvědčení uživatele; po úloze nezávisle ověřit stav přes `GET /api/reservations/:id` a `GET /api/reservations/availability`.
  - **Hotovo:** původní poznámky a pět GET odpovědí v `docs/`; A1 bez nového záznamu, A2 ID 1 `CANCELLED` a termín dostupný. A1 skončila v 5:55 s pomocí; A2 asi 2:16 odvozeno z průběžného měření.
- [x] **T2.5** Zapsat výsledky C12 do `docs/evidence-and-evolution.md` *(~20 min, owner: `[ ]`)*
  - Přidat sekci `## C12 — Provedení a vyhodnocení validace` se 6 povinnými položkami (`Metoda a otázka`, `Provedení`: datum/commit/P1/role, `Výsledky`: očekávání vs. reálný stav + pomoc, `Zjištění`, `Rozhodnutí`, `Omezení`); nahradit `NOT RUN` u provedené metody.
  - **Hotovo:** šest povinných oblastí zapsáno v sekci C12, bez osobní identifikace; neúspěch A1 a odchylky od protokolu zachovány.

---

## Fáze 3 — Vytvoření a vyplnění `SUBMISSION.md` v kořeni projektu

> `SUBMISSION.md` je jediný povinný rozcestník v kořeni projektu — neopisujte celé dokumenty, odkazujte přesně (cesta + sekce / ID / třída / metoda / test).

- [x] **T3.1** Zkopírovat šablonu do kořenového `SUBMISSION.md` *(~5 min, owner: `[ ]`)*
  - Vytvořen kořenový [SUBMISSION.md](SUBMISSION.md) podle šablony.
- [x] **T3.2** Vyplnit Sekci 1 — Identifikace *(~10 min, owner: `[ ]`)*
  - Doplněna cvičební skupina (`Pondělí 16:00, M. Lašinská`) i studentské loginy všech 4 členů (`KAL0326`, `KIR0041`, `GAL0195`, `CAR0091`) v `SUBMISSION.md` a `README.md`; finální verze je označena tagem **v1.0-final**, rozdíly ZIP vs. Git jsou popsány v SUBMISSION.
- [x] **T3.3** Vyplnit Sekci 2 — Stav produktu *(~10 min, owner: `[ ]`)*
  - Vyplněno pro Create, Check Availability, Confirm, Cancel, Approval (`OP-05`), Expiration (`OP-06`), `BR-01..BR-07` i Notifikace (`BR-06`).
- [x] **T3.4** Vyplnit Sekci 3 — Deklarovaná dokončená funkcionalita (`Confirm Reservation` / `OP-03`) *(~25 min, owner: `[ ]`)*
  - Vyplněna 9řádková trasovatelnost od C02 přes `ADR-01` a C05 DD ke kódu, testům a omezením (C12 doplněno; dokončený rozsah vymezen na serverové API Confirm, UI 20 min zůstává omezením).
- [x] **T3.5** Vyplnit Sekci 4 — Index výstupů C01–C12 *(~15 min, owner: `[ ]`)*
  - Vyplněno C01–C12; C12 odkazuje na sezení P1, původní poznámky, readback i skutečné výsledky A1/A2.
- [x] **T3.6** Vyplnit Sekci 5 — Závěrečné technické zhodnocení (nahrazuje ústní obhajobu) *(~20 min, owner: `[ ]`)*
  - Zhodnocení uzavřeno jako CONDITIONAL pro akademický rozsah; známé mezery a výsledky C12 zachovány. Důkaz čisté funkční kontroly je v docs/verification-package.txt.

---

## Fáze 4 — Odkazy, finální verifikace, Git tag, ZIP a odevzdání do LMS

- [x] **T4.1** Opravit rozbité/ZIP-závislé odkazy a staré kořenové soubory *(~10 min, owner: `[ ]`)*
  - Odstraněny odkazy na `../zadani/*.html` v `docs/evidence-and-evolution.md` a `docs/review-c08.md`.
  - Opraven nefunkční odkaz `[zadani.txt]` v [DIAGRAMS.md](DIAGRAMS.md).
  - [Dokumentace.md](Dokumentace.md) a [CURRENT_ANALYZE.md](CURRENT_ANALYZE.md) (historické snapshoty s lokálními cestami) ponechány mimo ZIP v `T4.4`.
- [x] **T4.2** Spustit finální verifikaci na odevzdávaném commitu *(~10 min, owner: `[ ]`)*
  - Čistě rozbalený kandidát se zdroji shodnými s finálním tagem: npm ci bez auditu, build, celá sada check:c09 a produkční smoke PASS, exit 0. Viz docs/verification-package.txt; historická před-C12 kontrola zůstává v docs/verification-final.txt.
- [x] **T4.3** Vytvořit a pushnout finální Git tag *(~5 min, owner: `[ ]`)*
  - Finální označení v1.0-final a poslední commit v main; zveřejnění main a tagu je součástí dokončení vydání. SUBMISSION identifikuje verzi tagem.
- [x] **T4.4** Zabalit `SWI_Kreckomat.zip` bez tajných a zbytečných souborů *(~10 min, owner: `[ ]`)*
  - Zachovat strukturu projektu:
    - **ZAHRNOUT:** `SUBMISSION.md`, `src/`, `public/`, `docs/`, `scripts/`, `package.json`, `package-lock.json`, `tsconfig.json`, `.env.example`, `.gitignore`, `.github/workflows/c09.yml`, `README.md`, `DIAGRAMS.md`, `Hodnoceni_C06_Kreckomat v5.md`. Všechny relativní odkazy jsou uvnitř této sady; žádné HTML zadání není potřeba.
    - **VYLOUČIT:** `.env` (hesla/tokeny!), `node_modules/`, `.local/`, `.git/`, `dist/`, `final_roadmap.md`, `P1_chekc.md`, `prednasky/`, `zadani/prednasky/` a nepotřebná zadání.
- [x] **T4.5** Otestovat rozbalení ZIPu v čisté složce *(~10 min, owner: `[ ]`)*
  - Kandidát rozbalen mimo projekt: čistá instalace, kompletní funkční sada i smoke prošly. U výsledného SWI_Kreckomat.zip se znovu kontroluje shoda zdrojů s kandidátem/tagem, úplnost, odkazy a čistá instalace/build/testy. Artefakt je uložen v ignorované .local/release, nikoli součástí Git zdrojů.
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
| C05 — Detailed Design a unit testy | `DONE` | [docs/architecture-and-decisions.md](docs/architecture-and-decisions.md#c05-detailed-design), [src/domain.test.ts](src/domain.test.ts) (D4 doplněno, C05 identifikace synchronizována) |
| C06 — Přijaté hodnocení a disposition | `PARTIAL` | [Hodnoceni_C06_Kreckomat v5.md](Hodnoceni_C06_Kreckomat%20v5.md), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c06-internal-evidence-assessment) (obnovený draft v `docs/C06-assessment-other-team.md`; finální doklad dosud nedoložen) |
| C07 — Technical Review, Registr rizik a Status Report | `DONE` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#registr-rizik-c07c08) (Část A a `docs/C07-project-status.pptx` doplněny; rizika aktualizována) |
| C08 — CR-08, baseline reprodukce F1, review | `DONE` | [docs/intent-and-change.md](docs/intent-and-change.md#c08--cr-08-rozhodný-čas-při-změně-stavu-rezervace), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c08--ověření-f1-na-výchozí-verzi), [docs/review-c08.md](docs/review-c08.md), [scripts/verify-c08-f1.cjs](scripts/verify-c08-f1.cjs) |
| C09 — Oprava CR-08, regrese, CI, clean checkout | `DONE` | [src/decision-deadline.test.ts](src/decision-deadline.test.ts), [scripts/check-c09.cjs](scripts/check-c09.cjs), [.github/workflows/c09.yml](.github/workflows/c09.yml), [docs/verification-c09.txt](docs/verification-c09.txt), [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c09--integrace-a-kandidát-na-vydání) |
| C10 — 4 provozní situace, logy a obnova DB | `DONE` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c10-provozní-situace-a-logy), [src/app.ts](src/app.ts) |
| C11 — Plány validace A–D | `DONE` | [docs/evidence-and-evolution.md](docs/evidence-and-evolution.md#c11--plán-validace-křečkomatu) (karty a formulář doplněny) |
| C12 — Provedení a vyhodnocení validace | `DONE` | [C12](docs/evidence-and-evolution.md#c12--provedení-a-vyhodnocení-validace), P1, 8. 12. 2026, commit `3040b03`; A1 NESPLNĚNO, A2 SPLNĚNO, readback doložen. |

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
