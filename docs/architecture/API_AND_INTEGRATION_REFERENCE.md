# API and Integration Reference

## 1. HTTP / Backend API Endpoints

**None.** PadangBooking has **no backend server, no REST/GraphQL endpoints, and no WebSocket connections**. All operations execute synchronously or via `Promise`-wrapped DOM dialogs (`payDialog`) inside `padangbooking-code/js/app.js` and `padangbooking-code/js/landing.js`.

---

## 2. Internal Module Interfaces (Key Functions in `js/app.js`)

| Function | Signature / Parameters | Return Value / Side Effects |
|---|---|---|
| `quote` | `(fid, dk, start, uid, opts)` | Returns `{base, disc, promo, promoErr, extras, total, note, slot}` or `null`. |
| `slotsFor` | `(fid, d)` | Returns `Array<{start, end, price}>` from `TYPES[f.type].grid[d.getDay()]`. |
| `slotState` | `(fid, dk, s)` | Returns `"blocked" \| "busy" \| "free"`. |
| `cancelBooking` | `(b, how)` | Mutates `b.status`, `b.forfeited` or `b.refund` & `u.credit`; calls `mailCancel` & `notifyWaitlist`; returns `late` (`boolean`). |
| `activateMembership` | `(u, t, how)` | Sets `u.membership`, appends to `memberSales`, calls `send("member", ...)`, calls `saveUsers()`. |
| `payDialog` | `({desk?, title, amount, to, payee, ref})` | Returns `Promise<{method, ref} \| null>` via `#pay-dlg` modal. |
| `subscribe` | `(planId)` | Calls `payDialog` against `PB_PAY`, updates `ACC.sub` & `ACC.payments`, calls `saveAcc()`. |
| `show` | `(v)` | Enforces `ACCESS[v]`, updates `#nav`/`#acct`, renders view `v`, updates `#sub-bar` and `#lock`. |

---

## 3. External Dependencies & Simulated Integrations

### 3.1 Google Fonts (Live External Dependency)
- **URL**: `https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@500;600;700&family=Figtree:wght@400;500;600;700&display=swap`
- **Referenced in**: `padangbooking-code/index.html` (lines 8–9), `padangbooking-code/app.html` (lines 4–5).
- **Failure Impact**: Falls back to system sans-serif (`Arial Narrow` / `system-ui`).

### 3.2 DuitNow QR & Malaysian Bank Transfers (Simulated / Manual)
- **Implementation**: `PB_PAY` (`app.js` line 10, placeholder Maybank account `5640 1234 5678`) and `ACC.venuePay` (line 14, default sample Maybank account `5123 4567 8901`, editable in `view-billing`).
- **QR Rendering**: Uses `sampleQr(seed)` SVG generator (lines 961–969) unless the venue uploads a custom QR image (`#vp-qr`, stored as Base64 DataURL).
- **Verification**: Manual honor-system reference entry (`ref.length >= 4` for customers); no payment gateway, DuitNow API, or webhook integration.

### 3.3 Email Notifications (Simulated Outbox)
- **Implementation**: `send(kind, uid, subject, body)` (`app.js` lines 231–236) prepends email objects to `outbox[]` (persisted in `pb-demo-v1`), displayed in `view-emails`. No SMTP, SendGrid, Resend, or backend mailer is connected.
- **Note on `EMAILS` gating**: `send()` returns immediately if `!EMAILS[kind]`. Currently `DEF.emails` only enables `confirm` and `remind` (line 75).

### 3.4 Browser Clipboard & FileReader APIs
- `navigator.clipboard.writeText(...)` (`app.js` line 987) for copying bank account numbers in `payDialog`.
- `FileReader.readAsDataURL(f)` (`app.js` line 1079) for reading uploaded DuitNow QR screenshots (`<= 600 KB`).
