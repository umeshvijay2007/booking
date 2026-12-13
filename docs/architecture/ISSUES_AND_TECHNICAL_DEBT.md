# Issues and Technical Debt

Every issue below is verified directly against the source files in `padangbooking-code/`.

---

## 1. Broken & Disabled Functionality

### 1.1 Waitlist Feature Is Silently Broken
- **Evidence**:
  - `app.js` line 308: `const waitFor=(fid,dk,s)=>[];` always returns an empty array.
  - `app.js` line 242–243: `function notifyWaitlist(fid,dk,start){ return 0; ... }` returns `0` immediately, making lines 244–247 unreachable dead code.
- **Impact**: Customers can click **Join waiting list** on a booked slot (`renderSummary`, line 362) and append entries to `waitlist[]`, but `waitFor()` returns `[]`, so they never see their waitlist position, cannot leave the waitlist, and never receive notifications when a slot is cancelled or moved. Front-desk `chipsOf(b, true)` (line 443) also never shows waitlist counts.
- **Recommended Solution**: Restore `waitFor` to filter `waitlist.filter(w => w.field === fid && w.day === dk && w.start === start)` and remove the early `return 0;` in `notifyWaitlist`.

### 1.2 Cancellation, Refund, Waitlist & Membership Emails Are Silently Dropped
- **Evidence**:
  - `DEF.emails` (`app.js` line 75) only defines `{confirm: true, remind: true}`.
  - `send(kind, ...)` (line 232) exits early if `!EMAILS[kind]`.
  - Code calls `send("cancel", ...)` (lines 241, 679), `send("waitlist", ...)` (line 245), and `send("member", ...)` (line 496), and `renderEmails()` checks `EMAILS.balance` and `EMAILS.member` (lines 713–714).
- **Impact**: Cancellation emails, refund-sent emails, waitlist alerts, and membership activation emails are never added to `outbox`, and balance/membership reminders never appear in "Due to send".
- **Recommended Solution**: Add `cancel: true, waitlist: true, member: true, balance: true` to `DEF.emails` and `EMAIL_TYPES`.

---

## 2. Missing UI for Implemented Backend/Engine Logic (Dead Code)

### 2.1 Off-Peak Discounts, Promo Codes, Field Closures & Email Settings Missing from `Setup`
- **Evidence**:
  - `quote()` (lines 123–142) and `promoCheck()` (lines 114–121) implement `OFFPEAK` and `PROMOS`.
  - `renderSetup()` contains `readOff()`, `readPromos()`, `dowChecks()`, `fillSlots_unused` (line 857), and click handlers for `rmblock`, `addop`, `rmop`, `addpromo`, `rmpromo` (lines 874, 887–890).
  - However, `renderSetup()` HTML (lines 771–855) only renders sections 1–5 + "Add a field type", omitting the panels for Off-Peak Discounts, Promo Codes, Field Closures (`blocks`), and Email Settings.
  - `renderSummary()` passes `code: draft.code` to `quote()` (line 367), and `app.css` styles `.promo-row` (lines 190–191), but no promo input is rendered in `renderSummary()`.
- **Impact**: Dead code (~40 lines) in `app.js`, and admins cannot manage closures, off-peak rules, or promo codes in the UI.

### 2.2 Unused `q3` Custom Question & Locked `CREDIT_MODE`
- **Evidence**: `renderSetup()` has special-case branches for `q.id === "q3"` (lines 823, 858, 922) which does not exist in `DEF.questions`. `CREDIT_MODE` select (`line 812`) only has one `<option value="credit">`, making `"bank"` refund UI in `renderMine()`, `cancelChoiceHtml()`, and `renderCustomers()` unreachable unless `pb-config-v1` is manually edited.

---

## 3. Business Logic & Product Gaps

### 3.1 Advertised Plan Limits Not Enforced
- **Evidence**: `index.html` (line 150) and `renderBilling()` (line 1064) state **"Up to 3 fields"**, but `renderSetup()` (`#f-form`, lines 894–902) allows adding unlimited fields.
- **Impact**: Revenue leakage / mismatch between pricing copy and app behavior.

### 3.2 Daily Wipe of Operational Data at Midnight
- **Evidence**: `app.js` line 212: `if(s && s.base === key(today) && Array.isArray(s.bookings))` — if the browser opens on a new calendar day, `pb-demo-v1` is ignored and overwritten with fresh seed data.
- **Impact**: Any bookings, logs, or waitlist entries created on previous days are lost on the next day.

---

## 4. Security & Architectural Technical Debt

| Category | Issue | Evidence | Impact |
|---|---|---|---|
| **Authentication** | Non-cryptographic 32-bit FNV-1a hash named `sha` | `landing.js:7`, `app.js:27` | Trivial offline brute-force; misleading function name. |
| **Authorization** | Client-side-only RBAC (`ACCESS`, `pb-session-v1`) | `app.js:252, 265` | Anyone can escalate to `admin` or read all users' PII/bank accounts via DevTools. |
| **Multi-tenancy** | Single-browser `localStorage` isolation | `README.md:44` | Customers on their own phones cannot see or book a venue's slots. |
| **Payments** | Unverified honor-system reference (`ref.length >= 4`) | `app.js:990` | Fake references confirm bookings immediately without bank verification. |
| **Storage** | 600 KB Base64 QR image in `localStorage` | `app.js:1078-1079` | Risks `QuotaExceededError` (~5 MB browser limit). |
| **XSS Hygiene** | `landing.js:13` strips `[<>&"]` but omits `'` | `landing.js:13` | Minor; safe in current double-quoted context but inconsistent with `esc()`. |
| **Artifact Tag** | Leftover `<meta name="claude:viewport-fit-sides">` | `app.html:3` | Non-standard meta tag left in production HTML. |
