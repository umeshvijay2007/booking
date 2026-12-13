# Complete Codebase Analysis

## 1. Repository Structure & File Inventory

The entire codebase resides inside `padangbooking-code/` and consists of **9 files** totaling ~177 KB across HTML, CSS, JavaScript, Markdown, and editor config. There is no `package.json`, bundler, transpiler, or server-side runtime.

| File Path | Lines | Size | Role |
|---|---:|---:|---|
| `padangbooking-code/README.md` | 48 | 1,689 B | Setup instructions, demo credentials, and prototype disclaimers. |
| `padangbooking-code/.gitignore` | 2 | 20 B | Ignores `.DS_Store` and `Thumbs.db`. |
| `padangbooking-code/.vscode/extensions.json` | 3 | 51 B | Recommends `ritwickdey.LiveServer` for local static serving. |
| `padangbooking-code/index.html` | 231 | 16,052 B | Public SaaS landing page: hero, pain points, features, payments, how-it-works, pricing, FAQ, trial signup/login card. |
| `padangbooking-code/css/landing.css` | 139 | 9,661 B | Stylesheet for `index.html` (responsive grid, pitch-green theme, product mock, pricing cards, signup card). |
| `padangbooking-code/js/landing.js` | 55 | 2,822 B | Landing page tab switching, trial account creation (`pb-account`), login validation, and redirect to `app.html`. |
| `padangbooking-code/app.html` | 219 | 11,633 B | Multi-view SPA shell containing 11 `<section class="view">` containers, 2 `<dialog>` modals, trial lock overlay, and toast. |
| `padangbooking-code/css/app.css` | 235 | 18,859 B | Stylesheet for `app.html` (light + dark mode via `prefers-color-scheme` and `[data-theme]`, safe-area insets, tables, heatmaps, dialogs). |
| `padangbooking-code/js/app.js` | 1,101 | 116,519 B | Monolithic IIFE containing all state, seed data, pricing engine, RBAC, 11 view renderers, payment dialog, and subscription lifecycle. |

---

## 2. Technology Stack & External Dependencies

- **Markup / Styling / Logic**: HTML5, CSS3 (CSS Custom Properties, Grid, Flexbox, `<dialog>`, `<details>`), ES2020+ Vanilla JavaScript.
- **External Assets**:
  - Google Fonts (`Barlow Condensed` weights 500, 600, 700; `Figtree` weights 400, 500, 600, 700) loaded via `<link>` in `index.html` (lines 8–9) and `app.html` (lines 4–5).
- **Browser APIs Used**:
  - `localStorage` for all persistence (`pb-account`, `pb-owner-session`, `pb-demo-v1`, `pb-config-v1`, `pb-session-v1`, `pb-users-v1`).
  - `HTMLDialogElement.prototype.showModal()` / `.close()` for `#pay-dlg` and `#alert-dlg`.
  - `FileReader.prototype.readAsDataURL()` for uploading custom DuitNow QR images (capped at 600 KB).
  - `navigator.clipboard.writeText()` for copying bank account numbers.
  - `history.replaceState()` to strip `?welcome=1` from the URL after first load.

---

## 3. Frontend Architecture (`index.html` + `landing.js`)

`index.html` is a static marketing page with anchor navigation (`#features`, `#payments`, `#pricing`, `#faq`, `#signup`).
- **Header CTA Hydration**: On load, `landing.js` (lines 11–14) checks `localStorage.getItem("pb-account")`. If an account already exists, it replaces the header's `Log in` / `Start free trial` buttons with a single `Go to <Venue>` link to `app.html`.
- **Auth Card**: Uses `aria-selected` tab buttons (`#tab-signup`, `#tab-login`) to toggle `#signup-form` and `#login-form`.
- **Account Creation**: Validates venue name, owner name, Malaysian-style phone regex (`/^[0-9+\-\s]{9,14}$/`), email regex, and password length (`>= 8`). Hashes the password with `sha()` (FNV-1a 32-bit with `"cove:"` prefix) and writes `pb-account` + `pb-owner-session: true`, then navigates to `app.html?welcome=1`.

---

## 4. Application Architecture (`app.html` + `app.js`)

`app.js` is structured as a single `async` IIFE `(async function(){ ... })()` with no module bundler or external state library. Internally, it is organized into clear logical sections:

1. **Bootstrap & Account Guard (Lines 1–30)**:
   - Reads `pb-account`. If missing or invalid, immediately redirects to `index.html#signup` (`location.replace`).
   - Initializes `PB_PAY` (PadangBooking's own receiving bank details), `PLANS` (`monthly`, `yearly`), `ACC.venuePay` default sample bank details, and utility helpers (`$`, `esc`, `rm`, `tm`, `tmx`, `sha`, `lsGet`, `lsSet`, `clone`).
2. **Calendar & Time Horizon (Lines 32–45)**:
   - Builds `DAYS` array of `HORIZON + 1` (191) `Date` objects starting at `Yesterday` (`index 0`), `Today` (`T = 1`), up to ~6 months ahead (`HORIZON = 190`).
   - Provides date key (`YYYY-MM-DD`) lookup `IDX`, `idxOf()`, `dayOff()`, `addMonths()`, and formatting helpers.
3. **Default Configuration & Slot Engine (Lines 47–106)**:
   - `DEF` defines default `deposit` (150), `notice` (48h), `window` (14d), `creditMode` (`"credit"`), 3 `fields` (`F01`, `F02`, `F03`), 2 `types` (`11-a-side`, `9-a-side` with 7-day price grids and `refFrom`), 2 `questions` (`ball`, `ref`), 2 `tiers` (`M1` Academy, `M2` Social Team), empty `offpeak` & `promos`, `emails`, and 1 sample closure `blocks` entry.
   - `slotsFor(fid, d)` dynamically computes slot `[start, end, price]` from the field's type grid for `d.getDay()`.
4. **Pricing & Quoting Engine (Lines 108–142)**:
   - `quote(fid, dk, start, uid, opts)` computes `base`, best of `member` or `offpeak` discount (`disc`), `promo` code discount, `extras` from yes/no questions, and final `total`.
5. **Deterministic Seed Generator (Lines 144–208)**:
   - Uses a linear congruential PRNG (`rnd()`) seeded with `20261118` to generate 16 sample customers (`U04`–`U19`), 3 staff/admin/owner users (`U01`–`U03`), 3 active memberships (`SEED_SALES`), 4 recurring league/training series (`REG`), and ~15 days of randomized bookings, cancellations, no-shows, customer credits, waitlist entries, and activity logs.
6. **LocalStorage Hydration & Session State (Lines 210–229)**:
   - Loads `pb-demo-v1` (only if `s.base === key(today)`), `pb-config-v1`, `pb-users-v1`.
   - Upserts `UOWN` (admin) from `ACC` into `users` and consumes `pb-owner-session` to auto-sign in `UOWN`.
7. **Simulated Email Engine (Lines 230–248)**:
   - `send()`, `mailConfirm()`, `mailCancel()`, and `notifyWaitlist()` (currently disabled via early `return 0`).
8. **Navigation, RBAC & View Router (Lines 250–271)**:
   - `NAVS`, `ACCESS`, `HOME`, `VIEWS`, `renderChrome()`, `show(v)` enforce role-based access and toggle `hidden` on `#view-*` sections.
9. **View Renderers (Lines 273–947)**:
   - `renderAuth`, `renderBook` + `renderSummary`, `renderMine`, `renderMembership`, `renderDesk` + `renderAdd`, `renderCustomers`, `renderEmails`, `renderOwner`, `renderActivity`, `renderSetup`.
10. **Payment Dialog & SaaS Subscription Lifecycle (Lines 948–1101)**:
    - `subState()`, `sampleQr()`, `payDialog()`, `subscribe()`, `renderSubBar()`, `openAlert()`, `renderBilling()`, and `demo-tools`.

---

## 5. Configuration, Environment & Deployment

- **Environment Variables**: None. All configuration is hardcoded in `DEF` / `PB_PAY` or stored in `localStorage`.
- **Build & Tooling**: None required. Can be served by any static file server (VS Code Live Server, `python -m http.server 8000`, Netlify, Vercel, Cloudflare Pages, GitHub Pages, cPanel).
- **Responsive & Theme Support**:
  - `css/app.css` supports automatic dark mode via `@media (prefers-color-scheme: dark)` and explicit `[data-theme="dark"]`, plus iOS `env(safe-area-inset-*)` padding.
  - `css/landing.css` is light-mode only.
