# Recommended Target Architecture

This document outlines a **proposed target architecture** to evolve **PadangBooking** from its current single-browser prototype into a multi-tenant production SaaS platform. **None of the backend services described below exist in the current codebase.**

---

## 1. Gap Summary: Prototype vs. Production Requirements

| Capability | Current Prototype | Production Requirement |
|---|---|---|
| **Data Sharing** | Browser-local `localStorage` (`pb-demo-v1`, etc.) | Centralized multi-tenant database (PostgreSQL / Supabase) with row-level tenant isolation (`venue_id`). |
| **Authentication** | FNV-1a hash in `localStorage`, client-side `pb-session-v1` | Server-verified JWT / HTTP-only session cookies with `bcrypt`/`Argon2id` or managed Auth (Supabase Auth / Clerk). |
| **Authorization** | Client-side `ACCESS` map | Server-enforced RBAC + Row-Level Security (RLS) policies per `venue_id` and `role`. |
| **Booking Concurrency** | Client-side `slotState` check (race-prone across devices) | Database unique constraint `UNIQUE (field_id, day, start_min) WHERE status NOT IN ('cancelled', 'no-show')`. |
| **Payments** | Honor-system reference string; Base64 QR in `localStorage` | Object storage (S3/Supabase Storage) for QR images; DuitNow/FPX gateway or staff verification workflow (`pending_verification` → `confirmed`). |
| **Emails & Reminders** | Simulated `outbox[]` array | Transactional email provider (Resend / Postmark / SES) + scheduled cron worker for 24h reminders & overdue alerts. |

---

## 2. Recommended Target System Architecture

```mermaid
flowchart TD
    subgraph Clients["Client Applications"]
        Web["Public Venue Booking Page (/v/:slug)"]
        Admin["Venue Admin & Front Desk SPA"]
        Marketing["Marketing & Trial Signup (index.html)"]
    end

    subgraph Edge["API & Auth Layer (e.g., Supabase / Next.js / Fastify)"]
        Auth["Auth & JWT / Session Middleware"]
        API["REST / RPC Endpoints (Bookings, Slots, Setup, Billing)"]
        RBAC["Tenant & Role Policy Guard"]
    end

    subgraph Data["Persistence & Storage"]
        DB["PostgreSQL (Multi-tenant with venue_id + Booking Exclusion Constraints)"]
        Obj["Object Storage (Venue DuitNow QR Images)"]
    end

    subgraph Async["Background Workers & Integrations"]
        Cron["Scheduled Jobs (24h Reminders, Trial Warnings, Overdue Checks)"]
        Mail["Email Provider (Resend / Postmark)"]
        Pay["Payment Verification / FPX / DuitNow Webhook"]
    end

    Clients --> Auth
    Auth --> RBAC
    RBAC --> API
    API --> DB
    API --> Obj
    API --> Pay
    Cron --> DB
    Cron --> Mail
    API --> Mail
```

---

## 3. Recommended Module Boundaries

Split the monolithic 1,101-line `js/app.js` into focused modules:
1. **`core/pricing.js`**: Pure functions `slotsFor()`, `quote()`, `promoCheck()` (shared between client preview and server-side booking validation).
2. **`core/state.js` / API Client**: Replace `lsGet`/`lsSet` with typed API calls and optimistic UI updates.
3. **`views/booking.js`**: Customer slot picker, promo input, and waitlist UI (fixing `waitFor`).
4. **`views/desk.js` & `views/customers.js`**: Front desk operations and CRM.
5. **`views/setup.js`**: Restore missing UI for `OFFPEAK`, `PROMOS`, `blocks`, and `EMAILS` toggles.
6. **`views/billing.js`**: Enforce plan limits (e.g., 3-field cap on standard plans) on the backend.

---

## 4. Prioritized Improvement Roadmap

### Phase 1: Immediate Prototype Fixes (No Backend Required)
1. Fix `waitFor` (`app.js:308`) and remove `return 0;` in `notifyWaitlist` (`app.js:243`).
2. Add `cancel`, `waitlist`, `member`, `balance` to `DEF.emails` and `EMAIL_TYPES`.
3. Restore missing Setup UI sections (`OFFPEAK`, `PROMOS`, `blocks`, `EMAILS`) or remove dead handler code, and add the promo code input to `renderSummary()`.
4. Remove `<meta name="claude:viewport-fit-sides">` from `app.html` and unify HTML escaping in `landing.js`.

### Phase 2: Backend & Multi-Tenant Persistence
1. Introduce PostgreSQL (e.g., Supabase) with `venues`, `users`, `fields`, `rate_rules`, `bookings`, `waitlist`, `memberships`, `activity_logs`, and `email_outbox` tables.
2. Enforce booking uniqueness at the database level to eliminate double-bookings.
3. Move DuitNow QR uploads to object storage instead of `localStorage` DataURLs.

### Phase 3: Real Auth, Payments & Automation
1. Replace FNV-1a `sha()` with real authentication and server-enforced RBAC.
2. Add a background cron job for 24-hour game reminders, overdue balance alerts, and trial expiration emails.
3. Integrate automated payment verification (FPX / DuitNow QR webhook) or explicit staff verification states.
