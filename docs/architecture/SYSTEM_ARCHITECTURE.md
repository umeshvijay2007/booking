# System Architecture

**PadangBooking** is a **100% client-side, static-hosted Single-Page Application (SPA)** paired with a static marketing landing page. There is no backend server, no API layer, no real database, and no background job runner.

---

## 1. High-Level System Architecture

```mermaid
flowchart TD
    User["User Browser (Guest / Customer / Staff / Owner / Admin)"]
    Fonts["Google Fonts CDN (Barlow Condensed & Figtree)"]
    Host["Static File Host (Live Server / Python / Netlify / Vercel)"]

    subgraph Client["Client Browser Runtime"]
        Landing["Landing Page (index.html + landing.js)"]
        AppShell["SPA Shell (app.html + app.css)"]
        Engine["App Engine (js/app.js IIFE)"]
        LS["Browser localStorage (6 JSON Keys)"]
        Dialogs["Native Dialogs (#pay-dlg, #alert-dlg) & #lock"]
    end

    User --> Host
    Host --> Landing
    Host --> AppShell
    Landing -->|"Creates pb-account & pb-owner-session"| LS
    Landing -->|"Redirects to app.html?welcome=1"| AppShell
    AppShell --> Engine
    AppShell --> Fonts
    Engine <-->|"Reads / Writes JSON State"| LS
    Engine --> Dialogs
```

---

## 2. Frontend-to-State Request Lifecycle

Because there is no backend, user interactions flow directly from DOM event handlers to in-memory arrays and `localStorage`:

```mermaid
sequenceDiagram
    participant U as User
    participant DOM as app.html DOM
    participant R as View Router / Renderers (app.js)
    participant Q as Pricing & State Logic (quote / cancelBooking)
    participant LS as localStorage

    U->>DOM: Clicks slot / submits form
    DOM->>R: Event handler fires
    R->>Q: Validate & compute (quote, slotState, planAdd)
    alt Payment required
        R->>DOM: payDialog().showModal()
        U->>DOM: Selects DuitNow QR / Bank transfer + Ref
        DOM-->>R: Resolves {method, ref}
    end
    R->>Q: Mutate in-memory arrays (bookings, users, logs, outbox)
    R->>LS: save() / saveUsers() / saveCfg() / saveAcc()
    R->>DOM: Re-render view + toast()
```

---

## 3. Authentication and Authorization Flow

```mermaid
flowchart TD
    Start["Open app.html"] --> CheckAcc{"pb-account exists in localStorage?"}
    CheckAcc -- "No" --> Redir["Redirect to index.html#signup"]
    CheckAcc -- "Yes" --> Handoff{"pb-owner-session === true?"}
    Handoff -- "Yes" --> SetOwner["Set pb-session-v1 = UOWN, remove pb-owner-session"]
    Handoff -- "No" --> LoadSes["Load me = userById(pb-session-v1)"]
    SetOwner --> RoleCheck
    LoadSes --> RoleCheck

    RoleCheck["show(view): Check ACCESS[view].includes(role())"]
    RoleCheck -- "Allowed" --> RenderView["Render view + renderChrome() + renderSubBar()"]
    RoleCheck -- "Denied & !me" --> AuthView["Save afterAuth, show view-auth"]
    RoleCheck -- "Denied & me" --> HomeView["Redirect to HOME[role()]"]

    AuthView --> Login["#login-form: sha(pass) === u.pass"]
    AuthView --> Reg["#reg-form: Create or upgrade customer"]
    Login --> SignIn["signIn(u) -> afterAuth or HOME[u.role]"]
    Reg --> SignIn
```

---

## 4. Database Entity Relationships (Logical `localStorage` Schema)

```mermaid
erDiagram
    ACCOUNT ||--o{ SUBSCRIPTION_PAYMENT : "has payments"
    USER ||--o{ BOOKING : "makes"
    USER ||--o| MEMBERSHIP_TIER : "subscribes to"
    USER ||--o{ WAITLIST : "joins"
    USER ||--o{ EMAIL_OUTBOX : "receives"
    USER ||--o{ ACTIVITY_LOG : "triggers"
    USER ||--o{ MEMBER_SALE : "purchases"
    FIELD_TYPE ||--|{ FIELD : "configures"
    FIELD ||--o{ BOOKING : "booked for"
    FIELD ||--o{ FIELD_BLOCK : "closed by"
    FIELD ||--o{ WAITLIST : "watched by"
    MEMBERSHIP_TIER ||--o{ MEMBER_SALE : "sold as"
```

---

## 5. Major Business Workflows (Booking & Cancellation State Machine)

```mermaid
stateDiagram-v2
    [*] --> pending : Front desk Add Booking (Deposit due)
    [*] --> confirmed : Customer Online Booking / Front desk (Deposit paid or No deposit)
    pending --> confirmed : Front desk Record Deposit
    pending --> cancelled : Cancel (no deposit to refund)
    confirmed --> completed : Front desk Collect Balance
    confirmed --> no_show : Front desk No-show (deposit forfeited)
    confirmed --> cancelled : Cancel >= NOTICE hrs (deposit credited or owed)
    confirmed --> cancelled : Cancel < NOTICE hrs (deposit forfeited)
    confirmed --> confirmed : Move >= NOTICE hrs (deposit carried over)
    confirmed --> cancelled : Move < NOTICE hrs (old forfeited, new pending created)
```

---

## 6. External Service Integrations

As implemented in the current codebase, **there are no live external API integrations**:

```mermaid
flowchart LR
    App["PadangBooking Client App"]
    GF["Google Fonts (fonts.googleapis.com)"]
    DN["DuitNow QR / Malaysian Banks (Simulated via Manual Ref)"]
    SMTP["Email Delivery (Simulated via local outbox[])"]

    App -->|"CSS <link> (Live)"| GF
    App -.->|"Displays static/uploaded QR & bank info (No API)"| DN
    App -.->|"Stores email objects in localStorage (Not sent)"| SMTP
```

---

## 7. Deployment and Infrastructure Architecture

```mermaid
flowchart LR
    Repo["padangbooking-code/ (Static HTML/CSS/JS)"]
    StaticHost["Static Web Server (VS Code Live Server / Python / Netlify / Vercel / GitHub Pages)"]
    Browser["User Browser (localStorage per device/origin)"]

    Repo -->|"Zero build step"| StaticHost
    StaticHost -->|"HTTPS / HTTP static files"| Browser
```
