# Diagramy systému Křečkomat (C02)

Tento dokument obsahuje vizuální specifikaci chování systému **Křečkomat** pro fázi **C02**. Diagramy jsou zapsány ve formátu [Mermaid](https://mermaid.js.org/) a lze je přímo prohlížet v Markdown náhledu (např. v GitHubu nebo VS Code) i v [Mermaid Live Editoru](https://mermaid.live).

Diagramy vycházejí z doménových pravidel a požadavků definovaných v [docs/reservation-specification.md](docs/reservation-specification.md) a zohledňují rozšíření schvalovacího procesu podle [Specification Baseline v0.2](docs/reservation-specification.md#4-specification-baseline-v02--změna-schvalovací-proces-část-b).

---

> Diagramy v0.1 jsou historický základ C02. Aktuální runtime C03/C05 popisuje docs/architecture-and-decisions.md. Notifikační hranice je simulovaná; Decide/Expire vytvářejí požadavky do outboxu. Automatický dispatcher není implementovaný.

## Obsah

- [Část 1: Baseline v0.1 — Minimální systém](#část-1-baseline-v01--minimální-systém)
  - [1.1 Diagram případů užití (Use Case diagram — bod 9a)](#11-diagram-případů-užití-use-case-diagram--bod-9a)
  - [1.2 Stavový diagram životního cyklu Reservation (bod 9b)](#12-stavový-diagram-životního-cyklu-reservation-bod-9b)
  - [1.3 Diagram aktivit — OP-03: Potvrzení rezervace (bod 9c)](#13-diagram-aktivit--op-03-potvrzení-rezervace-bod-9c)
  - [1.4 Diagram aktivit — OP-04: Zrušení rezervace (bod 9c)](#14-diagram-aktivit--op-04-zrušení-rezervace-bod-9c)
- [Část 2: Baseline v0.2 — Změna: Schvalovací proces](#část-2-baseline-v02--změna-schvalovací-proces)
  - [2.1 Aktualizovaný stavový diagram životního cyklu (v0.2)](#21-aktualizovaný-stavový-diagram-životního-cyklu-v02)
  - [2.2 Aktualizovaný diagram případů užití (v0.2)](#22-aktualizovaný-diagram-případů-užití-v02)

---

# Část 1: Baseline v0.1 — Minimální systém

## 1.1 Diagram případů užití (Use Case diagram — bod 9a)

Diagram znázorňuje hranici systému Křečkomat, primárního aktéra (**Student**), podpůrný externí systém (**Notification Service**) a 4 základní operace minimálního systému.

- **Vazba na pravidla:** 
  - `OP-01` až `OP-04` odpovídají 4 základním operacím.
  - Asynchronní předání notifikací z operací Confirm a Cancel odpovídá pravidlu `BR-06`.

```mermaid
flowchart LR
    classDef actorStyle fill:#e1f5fe,stroke:#0288d1,stroke-width:2px,color:#01579b;
    classDef extStyle fill:#ede7f6,stroke:#7e57c2,stroke-width:2px,color:#311b92;
    classDef ucStyle fill:#ffffff,stroke:#37474f,stroke-width:1.5px,color:#263238;

    Student["👤 Student<br/><i>(primární aktér)</i>"]:::actorStyle
    
    subgraph System[" Systém Křečkomat (hranice systému) "]
        UC1(["OP-01: Vytvořit rezervaci (Create)"]):::ucStyle
        UC2(["OP-02: Zkontrolovat dostupnost (Check Availability)"]):::ucStyle
        UC3(["OP-03: Potvrdit rezervaci (Confirm)"]):::ucStyle
        UC4(["OP-04: Zrušit rezervaci (Cancel)"]):::ucStyle
    end

    NotificationService["🔔 Notification Service<br/><i>(podpůrný externí systém)</i>"]:::extStyle

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4

    UC3 -.->|"předání oznámení (BR-06)"| NotificationService
    UC4 -.->|"předání oznámení (BR-06)"| NotificationService
```

---

## 1.2 Stavový diagram životního cyklu Reservation (bod 9b)

Zachycuje celý životní cyklus rezervace v Baseline v0.1, přípustné stavy (`DRAFT`, `CONFIRMED`, `CANCELLED`), podmínky přechodů a korektní ukončení životnosti.

- **Vazba na pravidla:**
  - `BR-01`: Sémantika intervalů a časů.
  - `BR-02`: Jeden křeček nemůže mít dvě potvrzené rezervace ve stejný čas.
  - `BR-03`: Politika rušení a termínů (potvrzení i storno nejpozději 15 minut před začátkem rezervace: `currentTime <= start - 15 min`, idempotentní úspěch pro `CANCELLED`).
  - `BR-04`: Denní limit 30 minut student–křeček.
  - `BR-05`: Dopad stavů na křečka a limit (pouze `CONFIRMED` křečka reálně blokuje a počítá se do 30min limitu; `DRAFT` ani `CANCELLED` křečka neobsazují). 
- **Chování DRAFTu při časové hranici (pravidlo 15 minut předem):**
  - Pokud student potvrdí návrh včas (`currentTime <= start - 15 min`), přejde do `CONFIRMED`.
  - Při `currentTime > start - 15 min` je potvrzení odmítnuto s rozlišitelným důvodem. Rezervace zůstane `DRAFT`. Automatický posun termínu ani expirace `DRAFT` nejsou součástí baseline.

```mermaid
stateDiagram-v2
    [*] --> DRAFT : OP-01 Create Reservation [křeček aktivní, začátek >= 15 min v budoucnu, nekolize a limit]

    note right of DRAFT
        Návrh neblokuje křečka ani denní limit.
        Pozdní Confirm je odmítnut bez změny stavu.
        Samotné uplynutí času DRAFT nemění.
    end note

    DRAFT --> CONFIRMED : OP-03 Confirm Reservation [currentTime <= start - 15 min, aktivní křeček, žádný překryv, limit <= 30 min]
    DRAFT --> CANCELLED : OP-04 Cancel Reservation [storno nejpozději 15 min před začátkem]

    note right of CONFIRMED
        Jediný stav v v0.1, který
        závazně alokuje křečka
        a čerpá denní limit 30 min.
    end note

    CONFIRMED --> CANCELLED : OP-04 Cancel Reservation [storno nejpozději 15 min před začátkem: currentTime <= start - 15 min]
    CONFIRMED --> [*] : Uplynutí termínu rezervace (proběhla)

    note right of CANCELLED
        Uvolňuje alokaci i limit.
        Opakovaný Cancel je idempotentní
        (beze změny dat a bez nové notifikace).
    end note

    CANCELLED --> [*] : Konec životního cyklu / archivace
```

---

## 1.3 Diagram aktivit — OP-03: Potvrzení rezervace (bod 9c)

Modeluje procesní tok a rozhodovací logiku operace **Potvrzení rezervace**. Znázorňuje rozdělení odpovědnosti mezi klienta, validační vrstvu, atomickou databázovou transakci (ochrana proti souběhu `REQ-07`) a externí notifikační službu.

- **Barevné rozlišení:**
  - 🟢 **Zelená:** Úspěšné dokončení operace.
  - 🔴 **Červená:** Odmítnutí požadavku (beze změny stavu).
  - 🟡 **Žlutá:** Úspěšné potvrzení s varováním (selhání notifikace, zařazeno do retry).

```mermaid
flowchart TD
    classDef success fill:#d4edda,stroke:#28a745,stroke-width:2px,color:#155724;
    classDef fail fill:#f8d7da,stroke:#dc3545,stroke-width:2px,color:#721c24;
    classDef warn fill:#fff3cd,stroke:#ffc107,stroke-width:2px,color:#856404;
    classDef decision fill:#e8f4fd,stroke:#0d6efd,stroke-width:1.5px,color:#084298;
    classDef step fill:#f8f9fa,stroke:#495057,stroke-width:1.5px,color:#212529;

    subgraph ClientLane["👤 Student (Klient)"]
        ReqConfirm(["Požadavek na potvrzení (OP-03)"]):::step
        RespSuccess(["Konec: Úspěšně potvrzeno"]):::success
        RespWarning(["Konec: Potvrzeno s varováním (notifikace k retry)"]):::warn
        RespFail(["Konec: Odmítnuto (chyba, beze změny)"]):::fail
    end

    subgraph ApiLane["⚙️ Křečkomat API (Validace)"]
        CheckAuth{"Existuje rezervace a<br/>patří studentovi?"}:::decision
        CheckState{"Je stav rezervace<br/>DRAFT?"}:::decision
        CheckTime{"Platí časové pravidlo<br/>currentTime <= start - 15 min?"}:::decision
        PromptTime["Odmítnout: do začátku zbývá méně než 15 min"]:::fail
        CheckHamster{"Je křeček<br/>aktivní?"}:::decision
        RejectAuth["Odmítnout: Neexistující nebo cizí"]:::fail
        RejectState["Odmítnout: Neplatný stav"]:::fail
        RejectHamster["Odmítnout: Křeček není aktivní"]:::fail
    end

    subgraph DbLane["🗄️ Databáze (ACID Transakce — ochrana proti souběhu REQ-07)"]
        LockAndCheck{"Transakční kontrola:<br/>Překryv s CONFIRMED nebo<br/>překročení limitu 30 min?"}:::decision
        RejectConflict["Rollback & odmítnout:<br/>Kolize nebo překročen limit"]:::fail
        CommitConfirm["Commit transakce:<br/>Změna stavu na CONFIRMED<br/>(alokace křečka a čerpání limitu)"]:::step
    end

    subgraph NotifLane["🔔 Notification Service"]
        SendNotif{"Předání zprávy<br/>Notification Service"}:::decision
        EnqueueRetry["Evidovat zprávu k pozdějšímu opakování<br/>(Outbox / Retry queue)"]:::warn
    end

    ReqConfirm --> CheckAuth
    CheckAuth -- "Ne" --> RejectAuth --> RespFail
    CheckAuth -- "Ano" --> CheckState
    
    CheckState -- "Ne" --> RejectState --> RespFail
    CheckState -- "Ano" --> CheckTime
    
    CheckTime -- "Ne" --> PromptTime --> RespFail
    CheckTime -- "Ano" --> CheckHamster
    
    CheckHamster -- "Ne" --> RejectHamster --> RespFail
    CheckHamster -- "Ano" --> LockAndCheck

    LockAndCheck -- "Kolize / Limit" --> RejectConflict --> RespFail
    LockAndCheck -- "V pořádku" --> CommitConfirm

    CommitConfirm --> SendNotif
    SendNotif -- "Úspěch" --> RespSuccess
    SendNotif -- "Selhání" --> EnqueueRetry --> RespWarning
```

---

## 1.4 Diagram aktivit — OP-04: Zrušení rezervace (bod 9c)

Znázorňuje průběh operace **Zrušení rezervace**. Demonstruje okamžitý idempotentní úspěch při opakovaném volání na již zrušenou rezervaci (`REQ-09`), časové pravidlo stornování a spolehlivé uvolnění křečka.

```mermaid
flowchart TD
    classDef success fill:#d4edda,stroke:#28a745,stroke-width:2px,color:#155724;
    classDef fail fill:#f8d7da,stroke:#dc3545,stroke-width:2px,color:#721c24;
    classDef warn fill:#fff3cd,stroke:#ffc107,stroke-width:2px,color:#856404;
    classDef decision fill:#e8f4fd,stroke:#0d6efd,stroke-width:1.5px,color:#084298;
    classDef step fill:#f8f9fa,stroke:#495057,stroke-width:1.5px,color:#212529;

    subgraph ClientLane["👤 Student (Klient)"]
        ReqCancel(["Požadavek na zrušení (OP-04)"]):::step
        RespIdempotent(["Konec: Idempotentní úspěch (beze změny a bez notifikace)"]):::success
        RespCancelSuccess(["Konec: Rezervace úspěšně zrušena"]):::success
        RespCancelWarn(["Konec: Zrušeno s varováním notifikace"]):::warn
        RespCancelFail(["Konec: Odmítnuto (chyba, beze změny)"]):::fail
    end

    subgraph ApiLane["⚙️ Křečkomat API (Validace)"]
        CheckAuthCancel{"Existuje rezervace a<br/>patří studentovi?"}:::decision
        CheckAlreadyCancelled{"Je již ve stavu<br/>CANCELLED?"}:::decision
        CheckAllowedState{"Je ve stavu<br/>DRAFT nebo CONFIRMED?"}:::decision
        CheckCancelTime{"Platí časové pravidlo<br/>currentTime <= start - 15 min?"}:::decision
        RejectAuthCancel["Odmítnout: Neexistující nebo cizí"]:::fail
        RejectInvalidState["Odmítnout: Nepovolený výchozí stav"]:::fail
        RejectPastTime["Odmítnout: Do začátku zbývá méně než 15 min / již proběhla"]:::fail
    end

    subgraph DbLane["🗄️ Databáze (Perzistence)"]
        SetCancelled["Změna stavu na CANCELLED<br/>(uvolnění alokace a denního limitu,<br/>fyzické zachování záznamu)"]:::step
    end

    subgraph NotifLane["🔔 Notification Service"]
        SendCancelNotif{"Předání zprávy<br/>Notification Service"}:::decision
        EnqueueCancelRetry["Evidovat zprávu k pozdějšímu opakování<br/>(Outbox / Retry queue)"]:::warn
    end

    ReqCancel --> CheckAuthCancel
    CheckAuthCancel -- "Ne" --> RejectAuthCancel --> RespCancelFail
    CheckAuthCancel -- "Ano" --> CheckAlreadyCancelled

    CheckAlreadyCancelled -- "Ano" --> RespIdempotent
    CheckAlreadyCancelled -- "Ne" --> CheckAllowedState

    CheckAllowedState -- "Ne" --> RejectInvalidState --> RespCancelFail
    CheckAllowedState -- "Ano" --> CheckCancelTime

    CheckCancelTime -- "Ne" --> RejectPastTime --> RespCancelFail
    CheckCancelTime -- "Ano" --> SetCancelled

    SetCancelled --> SendCancelNotif
    SendCancelNotif -- "Úspěch" --> RespCancelSuccess
    SendCancelNotif -- "Selhání" --> EnqueueCancelRetry --> RespCancelWarn
```

---

## 1.5 Diagram aktivit — OP-01: Vytvoření rezervace (bod 9c)

Modeluje procesní tok vytvoření nezávazného návrhu (`DRAFT`). Zobrazuje předběžnou kontrolu časového pravidla (nejpozději 15 min předem), existence a aktivity křečka a předběžné ověření kolizí (s `CONFIRMED` i `PENDING_APPROVAL`) a denního limitu. Úspěšné vytvoření uloží `DRAFT` bez závazné alokace prostředku.

```mermaid
flowchart TD
    classDef success fill:#d4edda,stroke:#28a745,stroke-width:2px,color:#155724;
    classDef fail fill:#f8d7da,stroke:#dc3545,stroke-width:2px,color:#721c24;
    classDef decision fill:#e8f4fd,stroke:#0d6efd,stroke-width:1.5px,color:#084298;
    classDef step fill:#f8f9fa,stroke:#495057,stroke-width:1.5px,color:#212529;

    subgraph ClientLane["👤 Student (Klient)"]
        ReqCreate(["Požadavek na vytvoření rezervace (OP-01)"]):::step
        RespCreateSuccess(["Konec: Vytvořen DRAFT (vráceno ID)"]):::success
        RespCreateFail(["Konec: Odmítnuto (chyba, data beze změny)"]):::fail
    end

    subgraph ApiLane["⚙️ Křečkomat API (Validace)"]
        CheckInterval{"Platný interval a<br/>currentTime <= start - 15 min?"}:::decision
        CheckHamsterExists{"Křeček existuje a<br/>je aktivní?"}:::decision
        RejectCreateTime["Odmítnout: Neplatný čas / méně než 15 min"]:::fail
        RejectCreateHamster["Odmítnout: Křeček neexistuje / neaktivní"]:::fail
    end

    subgraph DbLane["🗄️ Databáze (Předběžná kontrola a uložení)"]
        PreCheckConflict{"Předběžná kontrola:<br/>Kolize s CONFIRMED / PENDING_APPROVAL<br/>nebo překročen limit 30 min?"}:::decision
        RejectCreateConflict["Odmítnout: Termín koliduje / vyčerpán limit"]:::fail
        InsertDraft["Uložit rezervaci se stavem DRAFT<br/>(nealokuje křečka, neblokuje limit)"]:::step
    end

    ReqCreate --> CheckInterval
    CheckInterval -- "Ne" --> RejectCreateTime --> RespCreateFail
    CheckInterval -- "Ano" --> CheckHamsterExists

    CheckHamsterExists -- "Ne" --> RejectCreateHamster --> RespCreateFail
    CheckHamsterExists -- "Ano" --> PreCheckConflict

    PreCheckConflict -- "Kolize / Limit" --> RejectCreateConflict --> RespCreateFail
    PreCheckConflict -- "V pořádku" --> InsertDraft --> RespCreateSuccess
```

---

## 1.6 Diagram aktivit — OP-02: Ověření dostupnosti (v0.2) (bod 9c)

Modeluje operaci dotazu na dostupnost křečka v zadaném časovém intervalu. Zahrnuje rozlišení chybného požadavku od platného výsledku nedostupnosti a zohledňuje blokování termínu rezervacemi ve stavu `CONFIRMED` i `PENDING_APPROVAL`.

```mermaid
flowchart TD
    classDef available fill:#d4edda,stroke:#28a745,stroke-width:2px,color:#155724;
    classDef unavailable fill:#fff3cd,stroke:#ffc107,stroke-width:2px,color:#856404;
    classDef error fill:#f8d7da,stroke:#dc3545,stroke-width:2px,color:#721c24;
    classDef decision fill:#e8f4fd,stroke:#0d6efd,stroke-width:1.5px,color:#084298;
    classDef step fill:#f8f9fa,stroke:#495057,stroke-width:1.5px,color:#212529;

    ReqAvail(["Dotaz na dostupnost křečka v intervalu (OP-02)"]):::step
    CheckAvailInterval{"Platný interval<br/>(start < end)?"}:::decision
    CheckAvailHamster{"Křeček existuje<br/>v katalogu?"}:::decision
    CheckAvailActive{"Je křeček<br/>aktivní?"}:::decision
    CheckAvailOverlap{"Překryv s CONFIRMED nebo<br/>PENDING_APPROVAL?"}:::decision

    RejectAvail["Odmítnout: Chybný požadavek (400/404)<br/>beze změny dat"]:::error
    ResultInactive["Vrátit UNAVAILABLE<br/>(důvod: křeček není aktivní)"]:::unavailable
    ResultReserved["Vrátit UNAVAILABLE<br/>(důvod: termín je obsazen)"]:::unavailable
    ResultAvailable["Vrátit AVAILABLE<br/>(termín je volný k rezervaci)"]:::available

    ReqAvail --> CheckAvailInterval
    CheckAvailInterval -- "Ne" --> RejectAvail
    CheckAvailInterval -- "Ano" --> CheckAvailHamster

    CheckAvailHamster -- "Ne" --> RejectAvail
    CheckAvailHamster -- "Ano" --> CheckAvailActive

    CheckAvailActive -- "Ne" --> ResultInactive
    CheckAvailActive -- "Ano" --> CheckAvailOverlap

    CheckAvailOverlap -- "Ano" --> ResultReserved
    CheckAvailOverlap -- "Ne" --> ResultAvailable
```

---

# Část 2: Baseline v0.2 — Změna: Schvalovací proces

Tato část rozšiřuje systém podle **Části B zadání C02**:
> *„Některé Resources vyžadují schválení oprávněnou osobou dříve, než se Reservation může stát CONFIRMED. Schválení může být opožděno, zamítnuto nebo může vypršet.“*

### Rozhodnutí o chování v0.2:
1. **Dva režimy potvrzení křečků:**
   - **Běžný křeček (nevyžaduje schválení):** Přímé automatické potvrzení `DRAFT → CONFIRMED` (stejná pravidla kolize a limitu jako ve v0.1).
   - **Křeček vyžadující schválení (speciální resource):** Přechod `DRAFT → PENDING_APPROVAL`.
2. **Blokování prostředku v `PENDING_APPROVAL`:**
   - Aby jiný student nemohl termín mezitím zabrat, rezervace ve stavu `PENDING_APPROVAL` **křečka dočasně blokuje a započítává se do denního limitu**.
3. **Pravidla expirace a rušení:**
   - **Expirace schválení:** Pokud je rezervace stále ve stavu
  `PENDING_APPROVAL` v okamžiku `currentTime >= start - 1h`, při nejbližší automatické nebo ruční kontrole ji systém převede do `EXPIRED` a křeček i denní limit se uvolní.
   - **Storno studentem:** Student může čekající žádost zrušit (`CANCELLED`) nejpozději 15 minut před začátkem rezervace, čímž se mu limit uvolní.

---

## 2.1 Aktualizovaný stavový diagram životního cyklu (v0.2)

Zachycuje všechny stavy včetně schvalovacího procesu (`PENDING_APPROVAL`), zamítnutí (`REJECTED`) a expirace (`EXPIRED`) a obsahuje řádné zakončení životního cyklu (`[*]`).

```mermaid
stateDiagram-v2
    [*] --> DRAFT : OP-01 Create

    note right of DRAFT
        Návrh neblokuje křečka ani denní limit.
        Pozdní Confirm je odmítnut bez změny stavu.
        Samotné uplynutí času DRAFT nemění.
    end note

    DRAFT --> CONFIRMED : OP-03 Confirm [nevyžaduje schválení & splňuje pravidla]
    DRAFT --> PENDING_APPROVAL : OP-03 Confirm [vyžaduje schválení & splňuje pravidla]
    DRAFT --> CANCELLED : OP-04 Cancel [storno nejpozději 15 min před začátkem]
    
    note right of PENDING_APPROVAL
        Blokuje křečka před kolizí
        a dočasně čerpá denní limit.
    end note

    PENDING_APPROVAL --> CONFIRMED : OP-05 Approve [currentTime < start - 1h]
    PENDING_APPROVAL --> REJECTED : OP-05 Reject [currentTime < start - 1h]
    PENDING_APPROVAL --> EXPIRED : OP-06 Timer [currentTime >= start - 1h]
    PENDING_APPROVAL --> CANCELLED : OP-04 Cancel [storno studentem nejpozději 15 min před začátkem]

    CONFIRMED --> CANCELLED : OP-04 Cancel [storno studentem nejpozději 15 min před začátkem]
    CONFIRMED --> [*] : Termín rezervace proběhl

    REJECTED --> [*]
    EXPIRED --> [*]
    CANCELLED --> [*]
```

---

## 2.2 Aktualizovaný diagram případů užití (v0.2)

Do systému přibývá nová role aktéra (**Správce křečka**),
systémový aktér (**Automatický časovač / Scheduler**) a nové operace
**OP-05: Rozhodnout o rezervaci (Approve / Reject)** a
**OP-06: Expirovat nevyřízené žádosti (Expire)**.

```mermaid
flowchart LR
    classDef actorStyle fill:#e1f5fe,stroke:#0288d1,stroke-width:2px,color:#01579b;
    classDef extStyle fill:#ede7f6,stroke:#7e57c2,stroke-width:2px,color:#311b92;
    classDef timerStyle fill:#fff8e1,stroke:#ffa000,stroke-width:2px,color:#ff6f00;
    classDef ucStyle fill:#ffffff,stroke:#37474f,stroke-width:1.5px,color:#263238;

    Student["👤 Student<br/><i>(primární aktér)</i>"]:::actorStyle
    Approver["🧑‍🏫 Správce křečka<br/><i>(oprávněná osoba)</i>"]:::actorStyle
    Timer["⏱️ Systémový časovač<br/><i>(automatický plánovač)</i>"]:::timerStyle

    subgraph System[" Systém Křečkomat (hranice systému v0.2) "]
        UC1(["OP-01: Vytvořit rezervaci (Create)"]):::ucStyle
        UC2(["OP-02: Zkontrolovat dostupnost (Check Availability)"]):::ucStyle
        UC3(["OP-03: Potvrdit / požádat o schválení (Confirm)"]):::ucStyle
        UC4(["OP-04: Zrušit rezervaci (Cancel)"]):::ucStyle
        UC5(["OP-05: Rozhodnout o rezervaci (Approve / Reject)"]):::ucStyle
        UC6(["OP-06: Expirovat nevyřízené žádosti (Expire)"]):::ucStyle
    end

    Student --> UC1
    Student --> UC2
    Student --> UC3
    Student --> UC4

    Approver --> UC5
    Timer --> UC6
    Approver --> UC6

```

Notifikační provider není skutečný externí aktér této demonstrační verze. Po Confirm/Cancel je vyvolán simulovaný pokus o předání; Decide/Expire ukládají požadavky do outboxu. Timer z části C03 běží uvnitř procesu, nikoli jako další služba.
