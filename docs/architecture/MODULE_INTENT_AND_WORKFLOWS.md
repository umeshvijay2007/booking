# Module Intent and Workflows

This document details the purpose, business requirement, inputs, internal logic, data dependencies, outputs, and failure modes of every module in **PadangBooking**.

---

## 1. Marketing & Onboarding Module (`index.html`, `js/landing.js`, `css/landing.css`)

- **Status**: Implemented.
- **Purpose**: Convert football/futsal venue owners into 30-day free trial users and allow returning owners to log in.
- **Business Requirement**: SaaS customer acquisition and self-serve trial provisioning without requiring a credit card.
- **Users**: Prospective and returning venue owners.
- **Inputs**: `#signup-form` (`venue`, `name`, `phone`, `email`, `pass`) or `#login-form` (`email`, `pass`).
- **Internal Logic**:
  - Validates non-empty venue/name, phone (`/^[0-9+\-\s]{9,14}$/`), email format, and password length `>= 8`.
  - Checks `pb-account` in `localStorage` to prevent duplicate signup with the same email.
  - Hashes password using 32-bit FNV-1a (`sha()`), sets `trialEnds = now + 30 days`.
- **Storage Interaction**: Reads/writes `pb-account` and `pb-owner-session`.
- **Output**: Redirects to `app.html?welcome=1` (signup) or `app.html` (login).
- **Dependents**: `app.js` requires `pb-account` to exist; otherwise it redirects back to `index.html#signup`.
- **Failure Modes**: If `localStorage` is disabled/full, `lsSet` silently catches the error and `app.js` will redirect back to `index.html#signup`.

---

## 2. Account Bootstrap, Seed & State Persistence (`js/app.js` lines 1–30, 144–229)

- **Status**: Implemented (prototype-scoped).
- **Purpose**: Initialize venue context, seed realistic Malaysian venue data, and persist browser-local state.
- **Business Requirement**: Allow immediate product evaluation ("Sample fields and bookings loaded") without backend setup.
- **Users**: All roles implicitly on app load.
- **Inputs**: `localStorage` keys (`pb-account`, `pb-demo-v1`, `pb-config-v1`, `pb-users-v1`, `pb-session-v1`, `pb-owner-session`).
- **Internal Logic**:
  - Generates 16 sample customers, 3 venue staff/admin/owner accounts, 3 memberships, 4 recurring series (`REG`), and ~15 days of bookings/cancellations/no-shows using seeded PRNG (`seed = 20261118`).
  - Loads `pb-demo-v1` only if `s.base === key(today)`.
  - Ensures `UOWN` exists in `users` with `role: "admin"` synced from `ACC`.
- **Output**: Populates in-memory arrays (`users`, `bookings`, `waitlist`, `outbox`, `logs`, `memberSales`, `blocks`) and `me`.
- **Failure Modes**: When the calendar date changes (`s.base !== key(today)`), `pb-demo-v1` is discarded and re-seeded, losing previous days' demo bookings and logs.

---

## 3. Navigation, RBAC & View Router (`js/app.js` lines 250–271)

- **Status**: Implemented (client-side only).
- **Purpose**: Control which navigation tabs and views each role can access.
- **Business Requirement**: Separate customer self-service from front-desk operations, owner reporting, and admin setup.
- **Users**: All roles.
- **Inputs**: Target view name `v` passed to `show(v)`, current `me` and `role()`.
- **Internal Logic**:
  - Checks `ACCESS[v]`. If unauthorized and logged out, saves `afterAuth = v` and redirects to `auth`. If unauthorized and logged in, redirects to `HOME[role()]`.
  - Re-renders `#nav` and `#acct` (`renderChrome()`), hides all `#view-*` except `v`, calls the view's `render*()` function, and calls `renderSubBar()`.
- **Failure Modes**: Client-side only; any user can call or modify `localStorage` to escalate roles.

---

## 4. Authentication & Registration Module (`view-auth`, `js/app.js` lines 273–303)

- **Status**: Implemented (prototype-scoped).
- **Purpose**: Authenticate existing users (customers, staff, owner, admin) and register new customers.
- **Business Requirement**: Identify customers for bookings, discounts, credit, and email notifications; provide demo quick-fill buttons.
- **Users**: Guests, customers, staff, owner, admin.
- **Inputs**: `#login-form` (`l-email`, `l-pass`), `#reg-form` (`r-name`, `r-team`, `r-phone`, `r-email`, `r-pass`), or `[data-fill]` demo buttons.
- **Internal Logic**:
  - On login: hashes password with `sha()` and matches against `users`. Detects front-desk-registered customers (`u && !u.pass`) and prompts them to register with the same email to set a password.
  - On registration: if email exists with `pass: null` (created at front desk), upgrades that user record with `name`, `team`, `phone`, and `pass`; otherwise creates a new `U##` customer.
- **Storage Interaction**: Reads/writes `pb-users-v1`, `pb-session-v1`, `pb-demo-v1` (activity log).
- **Output**: Sets `me`, logs action, and routes via `signIn(u)` to `afterAuth` or `HOME[u.role]`.

---

## 5. Slot & Pricing / Quoting Engine (`slotsFor`, `quote`, `promoCheck`, `js/app.js` lines 90–142)

- **Status**: Implemented (with `OFFPEAK` and `PROMOS` UI missing in Setup/Book).
- **Purpose**: Compute bookable time slots, prices, discounts, and add-on fees.
- **Business Requirement**: Support dynamic pricing by field type, day of week, time of day, member discounts with monthly quotas, off-peak rules, promo codes, and optional extras.
- **Inputs**: `fid` (field ID), `dk` (date key), `start` (minutes from midnight), `uid` (user ID), `opts` (`answers`, `code`, `exclude`).
- **Internal Logic**:
  1. Looks up `slot` in `slotsFor(fid, d)` (where `end` = next slot start, or previous duration for last slot).
  2. Checks active membership (`memberActive(u, dk)`): verifies field type, time window `[from, to)`, and monthly quota (`memberUsed < quota`).
  3. Checks `OFFPEAK` rules: picks whichever discount (`member` or `offpeak`) gives the higher RM amount.
  4. Checks `promoCheck(code)` if `opts.code` is provided.
  5. Adds enabled `yesno` `QUESTIONS` fees (skipping `ref` if `hasRef(fid, start)` is true).
- **Output**: `{base, disc, promo, promoErr, extras, total, note, slot}`.
- **Dependents**: `renderBook`, `renderSummary`, `mkB`, `renderAdd` (`preview`), `renderDesk` (`do-move`).

---

## 6. Customer Booking & Waitlist Module (`view-book`, `js/app.js` lines 305–408)

- **Status**: Booking is **Implemented**; Waitlist is **Broken / Partially Disabled** (`waitFor` returns `[]` on line 308, `notifyWaitlist` returns `0` on line 243); Promo code input UI is **Missing**.
- **Purpose**: Allow customers to browse availability for the next `WINDOW` days, select a slot, answer questions, apply credit, pay deposit, and confirm booking.
- **Users**: Guests (browse), Customers (book), Admin (preview via "Customer view").
- **Inputs**: Selected day (`selDay`), field (`selField`), slot (`selStart`), question answers (`draft.answers`), credit toggle (`draft.useCredit`), payment dialog result.
- **Internal Logic**:
  - Re-checks `slotState === "free"` and `!passed()` before and after `payDialog()`.
  - Deducts `fcr` from `me.credit`, increments `p.used` if promo used, removes user from `waitlist`, creates `confirmed` booking, logs event, calls `mailConfirm(b)`, saves state.
- **Failure Modes**: If `payDialog` is cancelled, no booking is created. Because `waitFor` always returns `[]`, customers who click "Join waiting list" on a `busy` slot can join repeatedly without seeing their waitlist status or being able to leave.

---

## 7. Customer Portal (`view-mine`, `js/app.js` lines 447–488)

- **Status**: Implemented (bank refund fields hidden when `CREDIT_MODE === "credit"`).
- **Purpose**: Let customers view upcoming/past bookings, cancel bookings, check credit/membership KPIs, and update profile details.
- **Users**: Customers.
- **Inputs**: Cancel confirmation (`m-do`), profile form (`#me-form`).
- **Internal Logic**: Calls `cancelBooking(b, how)` which checks `hoursTo(b) < NOTICE`. If late, deposit is forfeited; otherwise credited to `u.credit` (or marked `refund: "owed"`).

---

## 8. Membership Module (`view-membership`, `js/app.js` lines 490–510)

- **Status**: Implemented (`send("member", ...)` email is silently dropped because `EMAILS.member` is undefined).
- **Purpose**: Display active membership status and allow customers to purchase or renew membership tiers.
- **Users**: Guests, Customers, Venue Staff (read-only info).
- **Inputs**: Tier selection (`[data-tier]`) + `payDialog`.
- **Internal Logic**: Prevents switching to a different tier while another is active. Extends `until` if renewing same tier, or starts from `today` if new. Records sale in `memberSales`.

---

## 9. Front Desk Module (`view-desk`, `js/app.js` lines 512–656)

- **Status**: Implemented.
- **Purpose**: Daily operational console for staff and admin to manage bookings, payments, walk-ins, recurring series, moves, cancellations, and no-shows.
- **Users**: `staff`, `admin`.
- **Inputs**: Date navigation, `#add-form` (single or recurring date range + days of week + deposit mode), inline row actions (`dep`, `bal`, `move`, `noshow`, `cancel`).
- **Internal Logic**:
  - `planAdd()` validates date range, weekday checkboxes, and slot availability, separating `ok` and `skip` dates.
  - `dep`/`bal` open `payDialog({desk: true})` and transition `pending → confirmed → completed`.
  - `do-move` either carries over deposit (if `>= NOTICE` hours) or forfeits old deposit and creates a new `pending` booking (if `< NOTICE` hours).
  - `do-cancel` supports cancelling a single booking or all later bookings in a `series`.

---

## 10. Customer Directory Module (`view-customers`, `js/app.js` lines 658–707)

- **Status**: Implemented.
- **Purpose**: Searchable CRM of all registered customers, showing membership, credit, upcoming bookings, overdue balances, and pending refunds.
- **Users**: `staff` (view + register), `admin` (view + register + mark refunded + activate/renew membership).
- **Inputs**: Search input (`#c-search`), `#nc-form` (front-desk registration with `pass: null`), admin action buttons (`refunded`, `member`).

---

## 11. Email Outbox Module (`view-emails`, `js/app.js` lines 709–719)

- **Status**: Partially Implemented (simulated outbox only; `balance` and `member` scheduled checks and `cancel`/`waitlist`/`member` `send()` calls are inactive due to missing keys in `DEF.emails`).
- **Purpose**: Show upcoming scheduled reminders ("Due to send") and previously generated emails ("Sent").
- **Users**: `admin`.

---

## 12. Owner Reports & Activity Log (`view-owner`, `view-activity`, `js/app.js` lines 721–756)

- **Status**: Implemented.
- **Purpose**: Provide 7-day operational/financial KPIs, field utilisation bars, revenue bars, slot-by-day occupancy heatmap, and a filterable audit log.
- **Users**: `owner`, `admin`.

---

## 13. Venue Setup Module (`view-setup`, `js/app.js` lines 758–947)

- **Status**: Partially Implemented (Fields, Rate Grids, Booking Rules, Questions, Membership Plans, Add Field Type are implemented; UI for Off-Peak Discounts, Promo Codes, Field Closures/Blocks, and Email Toggles is missing despite dead handler code present; `CREDIT_MODE` dropdown only offers `"credit"`).
- **Purpose**: Configure venue inventory, pricing, rules, and plans.
- **Users**: `admin`.

---

## 14. SaaS Billing & Trial Lock Module (`view-billing`, `#sub-bar`, `#lock`, `js/app.js` lines 948–1094)

- **Status**: Implemented (with demo controls for testing trial states).
- **Purpose**: Manage the venue's 30-day free trial, 7/3/1-day expiration warnings, subscription payment submission (`PB_PAY`), venue receiving bank/DuitNow QR (`ACC.venuePay`), and full-app lock when expired.
- **Users**: `admin` (full billing + venue payment config), `staff`/`owner` (status bar only), `customer`/`guest` (lock screen when expired).
