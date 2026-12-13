# Project Overview — PadangBooking

## 1. Executive Summary

**PadangBooking** is a client-side web application prototype for **online football and futsal field booking, deposit collection, front-desk operations, membership management, and venue owner reporting** tailored to sports venue operators in Malaysia.

It is implemented entirely in **plain HTML, CSS, and vanilla JavaScript** with **no build step, no backend server, and no external runtime dependencies** (aside from Google Fonts `Barlow Condensed` and `Figtree`). All application state is persisted locally in the browser via `localStorage`, and initial operational data is deterministically seeded in-browser so venue owners can test the full workflow immediately after starting a 30-day free trial.

---

## 2. Primary Purpose and Business Objectives

### 2.1 The Problem Being Solved
As documented in the landing page (`padangbooking-code/index.html`, lines 67–78), football and futsal venue operators in Malaysia commonly face three operational pain points:
1. **Manual WhatsApp & Spreadsheet Coordination**: Bookings live in chat threads and shared spreadsheets, requiring manual replies late at night and causing double bookings.
2. **No-Shows Without Financial Commitment**: Teams reserve slots without paying deposits, leaving pitches empty and unpaid when teams fail to show up.
3. **Lack of Operational & Financial Visibility**: Venue owners cannot easily see field utilisation, upcoming revenue, forfeited deposits, or overdue post-game balances.

### 2.2 Business Objectives
- Provide venues with a **24/7 self-service online booking page** with dynamic rate cards (by field type, day of week, and time slot).
- Collect **fixed deposits** via **DuitNow QR** or **bank transfer** directly into the venue's own bank account (zero payment gateway middleware or per-booking gateway fees).
- Equip venue staff with a **Front Desk** view for walk-ins, WhatsApp/phone bookings, recurring league/training series, deposit recording, balance collection, rescheduling, cancellations, and no-show handling.
- Enable **customer retention** through paid **Memberships** (time-windowed percentage discounts and optional monthly quotas) and **booking credit** on timely cancellations.
- Monetize the platform as a **B2B SaaS** with a **30-day free trial** and **Monthly (RM199/mo)** or **Yearly (RM1,990/yr)** subscription plans, plus an optional **RM500 one-time setup service**.

---

## 3. Intended Users, Stakeholders, and Roles

The application defines **five distinct user roles** in `padangbooking-code/js/app.js` (lines 251–253, `NAVS`, `ACCESS`, `HOME`):

| Role | Identifier | Description & Primary Needs | Accessible Views |
|---|---|---|---|
| **Guest** | `guest` | Unauthenticated visitor browsing availability and membership plans. | `book`, `membership`, `auth` |
| **Customer** | `customer` | Player or team captain booking slots, paying deposits, managing bookings, joining memberships, and maintaining profile/credit. | `book`, `mine`, `membership` |
| **Counter Staff** | `staff` | Front-desk operator handling daily check-ins, recording deposits/balances, adding walk-in/phone/league bookings, and managing customers. | `desk`, `customers` |
| **Field Owner** | `owner` | Venue stakeholder needing read-only financial/utilisation reports and audit visibility. | `owner`, `activity` |
| **Admin** | `admin` | Full venue operator (including the trial signup owner `UOWN` and seeded `U01`). Manages front desk, customers, email outbox, reports, activity log, venue setup, and SaaS billing. | `desk`, `customers`, `emails`, `owner`, `activity`, `setup`, `billing`, `book` (Customer view) |

---

## 4. Complete End-to-End Business Workflow

1. **Venue Onboarding (`index.html` → `app.html`)**:
   - A venue owner visits `index.html`, reviews features/pricing/FAQ, and submits the 30-day free trial signup form (`#signup-form`).
   - `landing.js` creates the venue account (`pb-account` in `localStorage`) with a 30-day `trialEnds` timestamp, sets a handoff flag (`pb-owner-session`), and redirects to `app.html?welcome=1`.
2. **Venue Configuration (`Setup` & `Plan & payments`)**:
   - The admin (`UOWN`) enters `app.html`, views pre-seeded sample fields (`Padang A (FIFA)`, `Padang 9 – 1`, `Padang 9 – 2`), rate grids, booking rules, and 14+ days of sample bookings.
   - The admin configures their bank account and uploads a DuitNow QR image in **Plan & payments** (`view-billing`), and customizes fields, slot prices, deposit amount, cancellation notice hours, booking window, questions, and membership tiers in **Setup** (`view-setup`).
3. **Customer Discovery & Booking (`Book a field`)**:
   - A guest or logged-in customer browses available dates (within `WINDOW` days), selects a field, picks an available slot (seeing member/off-peak discounts if applicable), answers optional booking questions (e.g., Ball +RM10, Referee +RM150), applies credit if available, and completes the deposit payment dialog (DuitNow QR or Bank Transfer with transaction reference).
   - The booking is created as `confirmed`, credit is deducted, and a confirmation email is queued in the simulated `outbox`.
4. **Front Desk Operations (`Front desk` & `Customers`)**:
   - Staff/admin view daily bookings, record deposits for `pending` bookings, add single or recurring (`series`) bookings for walk-ins/leagues, move bookings to another slot, mark `no-show` (forfeiting deposit), cancel bookings (crediting or forfeiting deposit based on `NOTICE` hours), and collect post-game balances (`completed`).
5. **Owner Reporting & Audit (`Reports` & `Activity log`)**:
   - Owner/admin monitor 7-day utilisation %, booking value by field, active member counts, forfeited deposits, overdue balances, and customer credit liabilities, plus a filterable audit trail of all actions.
6. **SaaS Subscription Lifecycle (`Plan & payments`)**:
   - As the 30-day trial approaches expiration (7, 3, and 1 days left), `app.js` displays warning banners and modal reminders.
   - If the trial or paid plan expires, the booking app locks (`#lock`) for customers and staff until the admin submits a Monthly/Yearly subscription payment reference.

---

## 5. Expected Outcomes vs. Current Prototype Scope

As explicitly noted in `padangbooking-code/README.md` (lines 40–48), **this is a front-end prototype**:
- **Implemented**: Complete UI/UX for all 5 roles, deterministic sample data generation, dynamic pricing/quoting engine, booking/cancellation/move/no-show state machine, membership discounts & quotas, customer credit ledger, DuitNow QR / bank transfer dialog with custom QR upload, simulated email outbox, activity logging, and trial/subscription lock lifecycle.
- **Not Implemented (Prototype Gaps)**: Multi-device shared database, real server-side authentication, real email delivery, automated bank/DuitNow payment verification, and backend enforcement of subscription/plan limits (e.g., the advertised "Up to 3 fields" cap). Several features also have partial or disabled code paths (e.g., waitlist notifications, off-peak/promo UI, bank refund mode), which are detailed in [ISSUES_AND_TECHNICAL_DEBT.md](file:///c:/Users/umesh/OneDrive/图片/文档/booking/docs/architecture/ISSUES_AND_TECHNICAL_DEBT.md).
