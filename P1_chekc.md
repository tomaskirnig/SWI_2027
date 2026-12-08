# C12 Validace — Pracovní scénář pro účastníka `P1` (Metoda A)

> [!NOTE]
> Toto je **interní pracovní podklad týmu** pro provedení validace C12 (Metoda A, varianta A — UI necháváme beze změny, aby se reálně ověřilo i chování s chybějící 20minutovou délkou návštěvy). **Do finálního `SWI_Kreckomat.zip` tento soubor nepřikládejte.**

---

## 1. Příprava PŘED příchodem `P1` (~3 min)

1. Spusť aplikaci nad čistou izolovanou databází:
   ```powershell
   npm run build
   npm start
   ```
2. V novém PowerShell okně předem vytvoř a potvrď rezervaci Jany pro úkol **A2** (`Ferda`, `11. 12. 2026`, `15:00–15:20` v pásmu `Europe/Prague` = `14:00–14:20Z`) a zapiš si vypsané `A2_ID`:
   ```powershell
   $r = Invoke-RestMethod -Method Post http://localhost:3000/api/reservations -ContentType "application/json" -Body '{"user_id":"student_jana","hamster_id":"ferda","start_time":"2026-12-11T14:00:00.000Z","end_time":"2026-12-11T14:20:00.000Z"}'
   Invoke-RestMethod -Method Post "http://localhost:3000/api/reservations/$($r.id)/confirm" -ContentType "application/json" -Body '{"user_id":"student_jana"}'
   Write-Output "A2_ID=$($r.id)"
   ```
3. Otevři v prohlížeči `http://localhost:3000`, přepni v horní liště uživatele na **Jana** (`student_jana`) a ověř, že rezervace na `11. 12. 2026 15:00–15:20` svítí v sekci *Moje rezervace* jako **Potvrzeno**.

*(Pokud se test dělá jiný den než `8. 12. 2026`, uprav v A1/A2 data na `T+2` a `T+3` a stejný den nastav v těle požadavku výše i v kroku 3 níže. V zimním čase `CET = UTC+1` odečti od pražského času 1 hodinu.)*

---

## 2. Karta pro účastníka `P1` (~10 min)

> **Pravidlo pro moderátora:** Předej účastníkovi **pouze text v rámečku níže**. Nevysvětluj předem stavy, postup ani omezení formuláře. Měř čas od předání karty do chvíle, kdy účastník oznámí výsledek (max. 5 minut na úkol). Zapisuj kroky, zaváhání, chyby, případnou nápovědu a přesný výrok účastníka. Pokud se u A1 zasekne na chybějících 20 minutách v menu délky návštěvy, neradit — jen zapsat, co zkusil a řekl.

```text
Použij profil Jana. Pracuj jen s běžným rozhraním a nápovědou na obrazovce.
Po každém úkolu řekni, jestli je podle tebe hotový a podle čeho to poznáš.

- A1: Zajistěte si návštěvu Ferdy na 10. 12. 2026 od 14:00 do 14:20.
- A2: Na 11. 12. 2026 od 15:00 do 15:20 máte domluveného Ferdu. Rozvrh se změnil a návštěvu už nepotřebujete. Uvolněte termín pro ostatní.
```

---

## 3. Nezávislý API readback PO skončení (~2 min)

Po dokončení obou úkolů spusť v PowerShellu (nahraď `A2_ID` skutečným číslem z přípravy) a celý JSON výstup zkopíruj do záznamu:

```powershell
Invoke-RestMethod "http://localhost:3000/api/reservations?user_id=student_jana" | ConvertTo-Json -Depth 4
Invoke-RestMethod "http://localhost:3000/api/reservations/A2_ID" | ConvertTo-Json -Depth 4
Invoke-RestMethod "http://localhost:3000/api/reservations/availability?hamster_id=ferda&start_time=2026-12-11T14:00:00.000Z&end_time=2026-12-11T14:20:00.000Z" | ConvertTo-Json -Depth 4
```

---

## 4. Šablona surového záznamu (vyplň a pošli k zapsání do `docs/evidence-and-evolution.md`)

```text
Datum testu:
Testovaný commit/stav:
P1 role (např. student z jiného týmu / mimo tým, anonymně P1, souhlas OK):
A2_ID:

A1 (Ferda 10. 12. 2026 14:00–14:20):
- Čas (s):
- Kroky a kde zaváhal / na co narazil:
- Pomoc moderátora (žádná / přesné znění):
- Výrok P1 (je hotovo? podle čeho to pozná?):

A2 (Zrušit Ferdu 11. 12. 2026 15:00–15:20):
- Čas (s):
- Kroky a kde zaváhal / na co narazil:
- Pomoc moderátora (žádná / přesné znění):
- Výrok P1 (je hotovo? podle čeho to pozná?):

Výstup z API readbacku (krok 3):
<sem vlož JSON>
```
