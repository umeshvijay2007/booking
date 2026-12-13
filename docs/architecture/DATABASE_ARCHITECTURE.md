# Database Architecture

**PadangBooking** has **no relational or cloud database**. All persistence is implemented client-side using **6 `localStorage` keys** storing JSON-serialized objects and arrays.

---

## 1. Storage Schema (`localStorage` Keys)

| `localStorage` Key | Constant | Owner Module | Lifecycle & Reset Behavior |
|---|---|---|---|
| `pb-account` | `ACC_KEY` | `landing.js`, `app.js` | Created on trial signup (`index.html`). Persists venue account, `trialEnds`, `sub`, `payments`, `alerts`, `venuePay`. |
| `pb-owner-session` | `SES_KEY` | `landing.js`, `app.js` | Ephemeral handoff flag (`true`) set on `index.html` login/signup; deleted immediately by `app.js` line 217. |
| `pb-session-v1` | `SES` | `app.js` | Stores currently logged-in user `id` (e.g., `"UOWN"`, `"U04"`) or `null`. |
| `pb-users-v1` | `USR` | `app.js` | Array of all `User` objects (`UOWN`, `U01`–`U19`, plus newly registered customers). |
| `pb-config-v1` | `CFG` | `app.js` | Venue configuration object (`deposit`, `notice`, `window`, `creditMode`, `fields`, `types`, `questions`, `tiers`, `offpeak`, `promos`, `emails`, `blocks`). |
| `pb-demo-v1` | `LS` | `app.js` | Operational state `{base, bookings, n, waitlist, outbox, logs, sales, wn, mn}`. **Discarded and re-seeded if `base !== key(today)`**. |

---

## 2. Logical Entity Schemas

### 2.1 `Account` (`pb-account`)
| Field | Type | Description |
|---|---|---|
| `venue` | `string` | Venue display name. |
| `name`, `phone`, `email` | `string` | Trial owner contact details. |
| `pass` | `string` | FNV-1a 32-bit hash (`"f" + hex`). |
| `created`, `trialEnds` | `ISO8601 string` | Account creation and 30-day trial expiration timestamps. |
| `sub` | `object \| null` | `{plan, from, until, status: "verifying" \| "confirmed", method, ref}`. |
| `payments` | `Payment[]` | Array of `{at, plan, amount, method, ref, status, from, until}`. |
| `alerts` | `Record<string, ISO8601>` | Map of shown reminder keys (`${kind}-${step}-${YYYY-MM-DD}`) to timestamps. |
| `venuePay` | `object` | `{bank, name, acct, qr: DataURL \| null, sample: boolean}`. |

### 2.2 `User` (`pb-users-v1[]`)
| Field | Type | Constraints / Notes |
|---|---|---|
| `id` | `string` (PK) | `"UOWN"`, `"U01"`–`"U19"`, or `"U" + pad(max + 1)`. |
| `name`, `team`, `phone`, `email` | `string` | `email` is treated as unique (case-insensitive) at registration. |
| `role` | `enum` | `"admin" \| "staff" \| "owner" \| "customer"`. |
| `pass` | `string \| null` | `null` for customers registered at front desk until they self-register. |
| `bank`, `acct` | `string` | Optional refund bank details. |
| `credit` | `number` | Customer store credit balance in RM (`>= 0`). |
| `membership` | `object?` | `{tier: string (FK -> Tier.id), from: YYYY-MM-DD, until: YYYY-MM-DD}`. |

### 2.3 `Booking` (`pb-demo-v1.bookings[]`)
| Field | Type | Notes |
|---|---|---|
| `id` | `string` (PK) | `"B" + pad(n++, 4)` (e.g., `"B0001"`). |
| `field` | `string` (FK) | References `Field.id` (`F01`, `F02`, `F03`). |
| `day` | `YYYY-MM-DD` | Booking date key. |
| `start`, `end` | `number` | Minutes from midnight (e.g., `1200` = 8:00pm, `1440` = 12:00am). |
| `uid` | `string` (FK) | References `User.id`. |
| `base`, `amount` | `number` | Base slot price and final total after discounts/extras (RM). |
| `disc` | `object \| null` | `{kind: "member" \| "offpeak", name, pct, amt}`. |
| `promo` | `object \| null` | `{code, amt}`. |
| `extras` | `Array<{label, fee}>` | Snapshot of paid booking question extras. |
| `answers` | `Record<string, boolean \| string>` | Answers to `QUESTIONS`. |
| `dep`, `depBy`, `depRef` | `number, string, string` | Deposit paid, payment method, and receipt reference. |
| `bal`, `balBy`, `balRef` | `number, string, string` | Balance collected, payment method, and receipt reference. |
| `status` | `enum` | `"pending" \| "confirmed" \| "completed" \| "no-show" \| "cancelled"`. |
| `forfeited` | `boolean` | True if deposit was forfeited via no-show or late cancel/move. |
| `refund` | `enum \| null` | `null \| "credited" \| "owed" \| "paid"`. |
| `noDeposit` | `boolean` | True for exempted bookings (e.g., weekend league). |
| `via` | `string` | `"Online" \| "Front desk" \| "WhatsApp" \| "Phone" \| "Walk-in" \| "Moved"`. |
| `series`, `label` | `string \| null, string` | Recurring series ID (`"S1"`, etc.) and series label. |

### 2.4 Supporting Collections (`pb-demo-v1` & `pb-config-v1`)
- **`waitlist[]`**: `{id: "W#", uid, field, day, start, at, notified}`.
- **`outbox[]`** (capped at 200): `{id: "E#", at, kind, to, uid, subject, body}`.
- **`logs[]`** (capped at 400 on save): `{at, uid, text}`.
- **`memberSales[]`**: `{uid, tier, price, at}`.
- **`fields[]`**: `{id: "F##", name, type, size, active}`.
- **`types{}`**: Keyed by type name (`"11-a-side"`, `"9-a-side"`), containing `{starts: number[], grid: Record<dow, Record<start, price>>, refFrom: number | null}`.
- **`tiers[]`**: `{id: "M#", name, price, months, pct, from, to, quota, types[]}`.
- **`blocks[]`**: `{field, day, start: number | null, reason}`.

---

## 3. Data Lifecycle, Integrity & Bottlenecks

- **Daily Wipe of Operational Data**: `app.js` line 212 checks `s.base === key(today)`. As soon as midnight passes and the page reloads, all `bookings`, `waitlist`, `outbox`, `logs`, and `memberSales` in `pb-demo-v1` are discarded and regenerated from `SEED_USERS` + PRNG, while `pb-users-v1` and `pb-config-v1` persist.
- **Data Duplication / Denormalization**: `Booking` intentionally snapshots `base`, `disc`, `extras`, `amount`, and `end` at booking time so later rate-card edits in `Setup` do not alter existing bookings (`renderSetup` line 911).
- **Orphan Risk**: Removing a field is blocked if any booking references it (`app.js` line 871), and removing a membership tier is blocked if any active member uses it (line 885). However, `outbox`, `logs`, and `memberSales` retain `uid` references; `uname(uid)` falls back to `"Unknown"`.
- **`localStorage` Quota Bottleneck**: Uploading a 600 KB QR image as a Base64 DataURL (`~800 KB` string) consumes ~16% of a typical 5 MB `localStorage` quota, and `save()` serializes up to 400 logs + 200 emails + all bookings synchronously on every mutation.
