# End-to-End Workflows

Because **PadangBooking** is a pure client-side application, there are no HTTP API calls or server controllers; all execution flows occur in the browser between DOM event handlers, in-memory state arrays, and `localStorage`. Below are the exact execution traces from the source code.

---

## Workflow 1: Venue Owner 30-Day Trial Signup & Onboarding

1. **User Action & Entry Point**: Venue owner opens `index.html`, scrolls to `#signup`, fills `#signup-form` (`#s-venue`, `#s-name`, `#s-phone`, `#s-email`, `#s-pass`), and clicks **Start my free trial**.
2. **Frontend Validation (`js/landing.js`, lines 28–36)**:
   - Trims inputs; validates non-empty `venue` and `name`, `PHONE.test(phone)`, `EMAIL.test(email)`, and `pass.length >= 8`.
   - Checks `lsGet("pb-account")`; rejects if `old.email === email`.
3. **State Modification (`js/landing.js`, lines 39–41)**:
   - Computes `trialEnds = now + 30 * 864e5`.
   - Hashes password via `sha(pass)` (FNV-1a 32-bit).
   - Writes `pb-account` and `pb-owner-session: true` to `localStorage`.
4. **Navigation & Bootstrap (`js/landing.js` line 42 → `js/app.js` lines 3–5, 211–221, 1098–1100)**:
   - Browser navigates to `app.html?welcome=1`.
   - `app.js` reads `pb-account`, seeds `DEF` config and deterministic sample data (`SEED_USERS`, `bookings`, `logs`, `waitlist`).
   - Upserts `UOWN` (`role: "admin"`) in `users` using `ACC` details and saves `pb-users-v1`.
   - Sees `pb-owner-session === true`, sets `pb-session-v1` to `"UOWN"`, and deletes `pb-owner-session`.
   - Calls `show(HOME[role()])` → `show("desk")`.
   - Strips `?welcome=1` via `history.replaceState` and shows welcome toast.
5. **Error Paths**: Invalid form fields show `#s-err` and focus the offending input.

---

## Workflow 2: Customer Online Slot Booking & Deposit Payment

1. **User Action**: Customer opens `app.html` (`view-book`), selects a day (`#days`), a field (`#fields`), and an available slot (`#slots`).
2. **Frontend State & Quoting (`js/app.js`, lines 306–388)**:
   - Clicking a slot sets `selStart = +b.dataset.s`, calls `resetDraft()`, and `renderBook()` → `renderSummary()`.
   - `renderSummary()` calls `quote(selField, dk, selStart, uid, {answers: draft.answers, code: draft.code})`.
   - If logged in as `customer`, renders enabled `QUESTIONS`, price breakdown (`linesHtml(q)`), `depFor(q.total)`, credit checkbox (`#use-credit` if `me.credit > 0`), and submit button (`Pay RM... and book` or `Book using my credit`).
3. **Submission & Payment Dialog (`js/app.js`, lines 389–407)**:
   - On `#cust` submit:
     - Re-verifies `slotState(selField, dk, selStart) === "free"` and `!passed(dk, selStart)`.
     - Re-runs `quote()` and computes `fdep = depFor(fq.total)` and `fcr = draft.useCredit ? Math.min(me.credit || 0, fdep) : 0`.
     - If `fdep - fcr > 0`, awaits `payDialog({title: "Pay your deposit", amount: fdep - fcr, to: ACC.venuePay, payee: VENUE, ref: ...})`.
     - Inside `payDialog()` (lines 971–996), user chooses `DuitNow QR` or `Bank transfer`, enters transaction reference (`>= 4` chars), and clicks **I've paid**.
     - Re-checks `slotState === "free"` after dialog closes.
4. **Data Modification & Side Effects**:
   - `addB(...)` pushes new `confirmed` booking (`B####`) to `bookings`.
   - Deducts `fcr` from `me.credit` and calls `saveUsers()`.
   - Increments `p.used` on promo if used and calls `saveCfg()`.
   - Removes any matching `waitlist` entry for `me.id`.
   - Appends audit entry via `log(...)`.
   - Calls `mailConfirm(b)` → pushes confirmation email to `outbox`.
   - Calls `save()` (`pb-demo-v1`), resets selection/draft, re-renders `renderBook()`, and shows toast.
5. **Error / Alternative Paths**:
   - If guest (`!me`), clicking **Log in or register** sets `afterAuth = "book"` and switches to `view-auth`.
   - If `payDialog` is cancelled (`!pay`), booking is aborted cleanly.
   - If slot is `busy`, `renderSummary()` shows the waiting list UI instead of booking form.

---

## Workflow 3: Customer Cancellation & Deposit Credit / Forfeiture

1. **User Action**: Logged-in customer opens `My bookings` (`view-mine`), clicks **Cancel** on an upcoming booking, then clicks **Cancel booking** in the expanded `.act` row.
2. **Notice Evaluation (`js/app.js`, lines 412–418, 465–468)**:
   - Calls `cancelBooking(b, how)` where `how = howOf("m")` (`"credit"` when `CREDIT_MODE === "credit"`).
   - Evaluates `late = hoursTo(b) < NOTICE`.
   - Sets `b.status = "cancelled"`.
   - If `b.dep > 0`:
     - If `late`: sets `b.forfeited = true`.
     - Else if `how === "credit"`: sets `b.refund = "credited"`, adds `b.dep` to `u.credit`, calls `saveUsers()`.
     - Else: sets `b.refund = "owed"`.
   - Calls `mailCancel(b, how)` (note: currently no-op because `EMAILS.cancel` is `undefined`).
   - Calls `notifyWaitlist(b.field, b.day, b.start)` (currently no-op due to `return 0` on line 243).
3. **Final Outcome**: Logs cancellation, calls `save()`, re-renders `renderMine()`, and shows toast confirming forfeiture or credit addition.

---

## Workflow 4: Front-Desk Recurring Booking & Payment Collection

1. **User Action**: `staff` or `admin` opens `Front desk` (`view-desk`), clicks **Add booking**, selects customer, field, slot, date range (`#a-from` to `#a-to`), weekdays (`[data-dow]`), deposit mode (`#a-dep`), and submits `#add-form`.
2. **Planning & Creation (`js/app.js`, lines 554–595)**:
   - `planAdd()` iterates days from `max(a, T)` to `b`, filtering by checked `dows`, checking `slotsFor(fid, d)` and `slotState === "free" && !passed()`.
   - Assigns shared `series = "S" + n` if `r.ok.length > 1`.
   - Calls `quote()` and `addB()` for each valid date (`status: "pending"` if `mode === "due"`, else `"confirmed"`).
   - Calls `mailConfirm()` (single) or `send("confirm", ...)` (series), logs action, calls `save()`, and jumps desk date to `made[0].day`.
3. **Later Balance Collection (`js/app.js`, lines 626–636)**:
   - On game day, staff clicks **Collect RM...** (`data-a="bal"`).
   - Awaits `payDialog({desk: true, ...})`. On confirm, sets `b.bal = amt`, `b.balBy = p.method`, `b.balRef = p.ref`, `b.status = "completed"`, logs, saves, and re-renders.

---

## Workflow 5: Trial Expiration, Lock Screen & Subscription Renewal

1. **Trigger**: `renderSubBar()` runs on every `show(v)` call (`js/app.js`, lines 1009–1042).
2. **Evaluation (`subState()`, lines 954–959)**:
   - Returns `trial`, `trial-paid`, `paid`, or `expired`.
   - If `admin` and `dl <= 7` (`trial` or `paid`), checks `ACC.alerts[key]` and opens `#alert-dlg` once per threshold (`7`, `3`, `1` days).
   - If `expired` and `view !== "billing" && view !== "auth"`, unhides `#lock` overlay:
     - `admin` sees **See plans** (navigates to `view-billing`) and **Log out**.
     - All other roles see **Online booking is paused** and **Venue owner? Log in**.
3. **Subscription Payment (`subscribe(planId)`, lines 997–1008)**:
   - Opens `payDialog` with `PB_PAY` details and `refCode` (`PB-<VENUE>`).
   - On confirm, sets `ACC.sub` (`status: "verifying"`) and prepends to `ACC.payments`, saves `pb-account`, and immediately unlocks the app (`renderSubBar()`).
