# Security Architecture

> [!WARNING]
> **PadangBooking** is a client-side front-end prototype (`README.md`, lines 40–48). It has **no backend authentication, no server-side authorization, and no cryptographic security**. This document records the actual security mechanisms present in the code and their vulnerabilities.

---

## 1. Authentication Flow & Password Handling

- **Dual Entry Points**:
  1. `landing.js` (`#signup-form`, `#login-form`): Validates `pb-account` in `localStorage` and sets `pb-owner-session: true` before redirecting to `app.html`.
  2. `app.js` (`#login-form`, `#reg-form`): Validates against `pb-users-v1` in `localStorage` and sets `pb-session-v1` to `u.id`.
- **Password Hashing (`sha()` in `landing.js` line 7 & `app.js` line 27)**:
  - Despite being named `sha`, the function is **not** SHA-256 or any cryptographic hash. It is a **32-bit FNV-1a hash** (`offset = 2166136261`, `prime = 16777619`) with a static hardcoded prefix `"cove:"`, returning `"f" + h.toString(16)`.
  - **Weakness**: 32-bit output space (`2^32`) is trivially brute-forceable in milliseconds, and hashes are stored in `localStorage` readable by any script on the origin.
- **Hardcoded Demo Credentials**:
  - `app.js` line 148–153 seeds `admin`, `staff`, `owner`, and `customer` accounts with known demo passwords (`admin1234`, `staff1234`, `owner1234`, `demo1234`), and `app.html` lines 58–64 expose one-click `Use` buttons.

---

## 2. Authorization & Role-Based Access Control (RBAC)

- **Mechanism (`app.js`, lines 251–266)**:
  - `NAVS` defines visible navigation tabs per role (`guest`, `customer`, `staff`, `owner`, `admin`).
  - `ACCESS` defines allowed roles per view (`desk`, `customers`, `emails`, `owner`, `activity`, `setup`, `billing`, `mine`).
  - `show(v)` checks `ACCESS[v].includes(role())` before rendering.
- **Weakness**:
  - **Client-Side Only**: All 11 `<section class="view">` elements are present in `app.html` DOM at all times (merely toggled with `hidden`). Any user can edit `pb-session-v1` in DevTools (e.g., set it to `"U01"` or `"UOWN"`) and reload to gain full `admin` access, or inspect `pb-users-v1` to read all customers' phone numbers, emails, and bank account numbers.

---

## 3. Session & Trial Lock Enforcement

- **Session Persistence**: `pb-session-v1` holds a plain user ID string (`"UOWN"`, `"U04"`, etc.) with no expiration, no token signature, and no CSRF protection (no backend requests exist).
- **Trial / Subscription Lock (`renderSubBar()`, lines 1032–1041)**:
  - Enforced by unhiding `#lock` (`position: fixed; inset: 0; z-index: 20`). Trivially bypassed by removing the `#lock` element in DevTools or modifying `ACC.trialEnds` in `pb-account`.

---

## 4. Input Validation, XSS & File Upload Security

- **HTML Escaping**:
  - `app.js` defines `esc(s)` (line 23) escaping `& < > " '` and uses it consistently across `innerHTML` template literals.
  - `landing.js` line 13 sanitizes `acc.venue` with `.replace(/[<>&"]/g,"")` (omits single quote `'`, though placed inside double-quoted HTML text content).
  - `toast(msg)` uses `.textContent` (safe).
- **File Upload (`#vp-qr` in `app.js`, lines 1077–1079)**:
  - Accepts `image/*`, enforces `f.size <= 600 * 1024` (600 KB), and reads via `FileReader.readAsDataURL(f)` into `ACC.venuePay.qr`.
  - **Weakness**: No MIME-type or magic-byte verification beyond `accept="image/*"`; a crafted file or oversized SVG could be stored as a DataURL in `localStorage` and rendered in `<img src="...">`.
- **Payment Verification**:
  - `payDialog()` only checks `ref.length >= 4` for customer payments (line 990) and allows empty references for front-desk payments. There is no server-side reconciliation or DuitNow API webhook.
