# Offline export GitHub důkazů (Issue, PR/Review, CI)

Exportováno z veřejného API repozitáře `tomaskirnig/SWI_2027` dne 8. 12. 2026 pro offline dostupnost v odevzdávaném ZIP archivu (bez `.git/`).

## 1. C01 Change + Review smyčka

### Issue #1: C01 Engineering Spike: Ověření ukládání do databáze (Persistence)
- **Stav:** `closed`
- **Autor:** `MartySagin`
- **Vytvořeno:** 2026-09-14T15:05:28Z · **Uzavřeno:** 2026-09-16T11:23:40Z
- **URL:** https://github.com/tomaskirnig/SWI_2027/issues/1

**Zadání issue:**

```text
Cíl: Ověřit, že se dokážeme připojit na PostgreSQL, vytvořit tabulku pro rezervace křečka, uložit rezervaci a následně ji úspěšně načíst zpět.

Engineering spike: A — Persistence

Kroky pro splnění (Definition of Done):

- [x] Vytvořit připojení k PostgreSQL.
- [x] Vytvořit tabulku `reservations`, pokud ještě neexistuje.
- [x] Uložit testovací rezervaci do databáze.
- [x] Načíst uloženou rezervaci zpět z databáze.
- [x] Ověřit, že načtená data odpovídají uloženým datům.
- [x] Spustit test nebo skript a ověřit, že vše funguje.
- [x] Výsledek spike zapsat do `docs/evidence-and-evolution.md`.
- [x] Změny poslat přes Pull Request.
- [x] Jiný člen týmu provede Code Review před mergem.
- [x] Po schválení mergnout změny do `main`.
```

### Pull Request #3: Implementováno C01 Engineering Spike: Persistence
- **Stav:** `closed` · **Sloučeno:** 2026-09-16T11:23:29Z · **Merge commit:** `979e3e2ac3abcc908cff16b08ec550c80ad2d88c`
- **Autor:** `tomaskirnig` · **Sloučil:** `MartySagin`
- **URL:** https://github.com/tomaskirnig/SWI_2027/pull/3

**Review záznamy PR #3:**

| Review ID | Reviewer | Stav | Datum (UTC) | Poznámka |
|---|---|---|---|---|
| `5201404998` | `MartySagin` | `COMMENTED` | 2026-09-14T18:32:16Z | Super, vypadá to bombasticky ;) |
| `5221734632` | `Theromantus` | `APPROVED` | 2026-09-16T10:55:49Z | Super práce s dokumentací + se mi hodně líbí přehledné logování do konzole |

## 2. Přehled klíčových Pull Requestů

| PR | Název | Autor | Stav | Sloučeno (UTC) | Merge SHA |
|---|---|---|---|---|---|
| #2 | adding future pressure | `MartySagin` | `closed` | 2026-09-14T15:09:21Z | `6cc6d3b` |
| #3 | Implementováno C01 Engineering Spike: Persistence | `tomaskirnig` | `closed` | 2026-09-16T11:23:29Z | `979e3e2` |
| #4 | Doplnění C01 dokumentace a oprava persistence spike | `MartySagin` | `closed` | 2026-09-21T05:26:06Z | `e16571f` |
| #5 | Define C02 basic reservation operations | `MartySagin` | `closed` | 2026-10-15T14:07:18Z | `8050a39` |
| #6 | C03 | `tomaskirnig` | `closed` | 2026-10-20T15:04:00Z | `d8ed26f` |
| #7 | feat: Added review from the other team | `tomaskirnig` | `closed` | 2026-10-23T09:36:47Z | `98a8a9a` |
| #8 | Dodelani c07 c10 | `tomaskirnig` | `closed` | 2026-11-30T21:33:19Z | `e39f9bb` |

## 3. GitHub Actions CI — Run 43858548614

- **Workflow:** C09 verification (`.github/workflows/c09.yml`)
- **Spouštěč:** `push` · **Větev:** `dodelani_C07-C10` · **Commit:** `72bcb1727df09053148f2d8c2ec1f6840cda5336`
- **Stav:** `completed` · **Výsledek:** `success`
- **Spuštěno:** 2026-11-16T11:31:44Z · **Aktualizováno:** 2026-11-16T11:32:40Z
- **URL:** https://github.com/tomaskirnig/SWI_2027/actions/runs/43858548614

### Job: verify (`success`)
- **Runner:** GitHub Actions 1000000105 · **Čas:** 2026-11-16T11:31:46Z → 2026-11-16T11:32:40Z

| Krok | Stav | Výsledek |
|---|---|---|
| 1. Set up job | `completed` | `success` |
| 2. Initialize containers | `completed` | `success` |
| 3. Run actions/checkout@v6 | `completed` | `success` |
| 4. Run actions/setup-node@v6 | `completed` | `success` |
| 5. Run npm ci | `completed` | `success` |
| 6. Run npm run check:c09 -- 55439 | `completed` | `success` |
| 10. Post Run actions/setup-node@v6 | `completed` | `success` |
| 11. Post Run actions/checkout@v6 | `completed` | `success` |
| 12. Stop containers | `completed` | `success` |
| 13. Complete job | `completed` | `success` |

