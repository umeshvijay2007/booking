# PadangBooking

Online booking for football and futsal fields. Plain HTML, CSS and JavaScript, with no build step.

## Files

| File | What it holds |
|---|---|
| `index.html` | Landing page: features, pricing, FAQ, sign up / log in |
| `app.html` | Booking app and dashboard |
| `css/landing.css`, `css/app.css` | Styles |
| `js/landing.js`, `js/app.js` | Behaviour |

## Run in VS Code

1. Unzip, then choose **File > Open Folder** and pick `padangbooking-code`.
2. Install the recommended **Live Server** extension.
3. Right-click `index.html` and choose **Open with Live Server**.

Or, with Python installed: `python -m http.server 8000`, then open http://localhost:8000.
(On some systems the command is `python3`.)

## Host

Upload the whole folder, keeping its structure, to any static host (Netlify, Vercel,
Cloudflare Pages, GitHub Pages or cPanel).

## Demo logins

`app.html` needs a trial account first: sign up on `index.html`, then use these logins in the app.
If you are signed in as the venue owner, log out to switch users.

| Role | Email | Password |
|---|---|---|
| Customer | ahmad@example.com | demo1234 |
| Admin | admin@covearena.my | admin1234 |
| Staff | staff@covearena.my | staff1234 |
| Owner | owner@covearena.my | owner1234 |

## Before going live

This is a front-end prototype.

- Data is saved in each browser's `localStorage`, so devices do not share bookings.
- Logins are checked in the browser and are not secure.
- Emails are listed in the app but not sent. Payments are not verified automatically.
- Add a backend (for example Supabase or Firebase) for the database, authentication and email.
- Remove the demo accounts, sample data and demo tools.
