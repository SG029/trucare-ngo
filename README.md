# TruCare NGO

A safe, human-led web app for teens (12–18) in NGO programmes: 1:1 chat with a verified NGO counsellor and counsellor-led group circles, with guardian SMS consent and helplines on every screen. No AI, no emotion detection.

Built with **React + Vite + Tailwind CSS**, **Firebase Authentication (email + password)** and **Cloud Firestore**, with one **Vercel serverless function** for guardian consent.

---

## Run it locally

```bash
npm install
npm run dev          # http://localhost:5173
```

With no Firebase keys the app runs in **demo mode**: a sample NGO, teens and counsellors are stored in your browser only. Demo logins (password `demo1234`): `riya@demo.in` (teen), `ananya@demo.in` (counsellor), `kavita@demo.in` (safeguarding lead), `admin@demo.in` (NGO admin). Invite code for joining: `PUN015`.

Tip: each browser tab keeps its own demo login, so you can be the teen in one tab and the counsellor in another and watch chat messages arrive live.

---

## Go live with Firebase (about 15 minutes)

### 1. Firebase console (project `trucare-ngo`)
1. **Authentication → Sign-in method →** enable **Email/Password**.
2. **Firestore Database → Create database →** production mode, region **asia-south1 (Mumbai)**.
3. **Firestore → Rules →** paste the contents of `firestore.rules` → **Publish**.
4. **Project settings → General → Your apps →** add a **Web app** (`</>`) and copy its config values.
5. After your first Vercel deploy: **Authentication → Settings → Authorized domains →** add your `*.vercel.app` domain (needed for password-reset and verification links).

### 2. Create your NGO and admin (run once, on your computer)
```bash
node scripts/setup-firebase.mjs --key ./path/to/service-account.json \
  --org udaan --name "Udaan NGO" --city "Delhi" \
  --admin-email you@yourngo.org --admin-password "choose-a-strong-one"
```
This prints two starter invite codes. **Never commit the service-account file** (`.gitignore` already blocks the usual names).

### 3. Push to GitHub
```bash
git init && git add . && git commit -m "TruCare NGO"
git branch -M main
git remote add origin https://github.com/<you>/trucare-ngo.git
git push -u origin main
```

### 4. Deploy on Vercel
Import the repo in Vercel (it detects Vite). Under **Settings → Environment Variables** add:

| Variable | Value |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` | from the Firebase web-app config |
| `FIREBASE_SERVICE_ACCOUNT` | the **entire** service-account JSON, pasted as one line |
| `ALLOW_DEV_OTP` | `true` while testing without SMS (shows the guardian code on screen). Set to `false` for real use. |
| `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_FROM` | optional — sends real SMS to guardians |

Redeploy after adding variables. `VITE_*` values are baked in at build time.

### 5. First run
1. Log in with the admin email → **Invite codes** (create codes per centre/school).
2. Counsellors sign up at **/staff/signup** → you approve them in **Counsellors** (and can make one the **safeguarding lead**).
3. **Circles → Schedule a circle** with an approved counsellor as host.
4. Teens join with a code; their guardian approves by SMS.

---

## How privacy works

- **Real names are never stored in plain text.** The teen’s name is encrypted in the browser (AES-GCM, key derived from their password with PBKDF2) and only the ciphertext goes to Firestore. Counsellors and admins only ever see the alias (e.g. “Sunny Otter”). After a password reset the teen is asked to type their name again, because the old key is gone.
- **Roles can’t be self-assigned.** `firestore.rules` only lets teens create teen accounts and counsellors create *pending* accounts; an NGO admin approves and assigns roles.
- **Guardian consent is checked on the server.** OTPs are hashed and verified in `api/guardian.js` with rate limits; the browser can’t mark consent as approved.
- **Least privilege.** Counsellors see their assigned teens’ chats; the safeguarding lead sees concerns and the audit log; admins see numbers only, never chats. Every counsellor view of a teen’s record is written to the audit log.
- **Quick exit** (top-left “Exit”, or press **Esc twice**) leaves for a neutral site immediately. An optional 4-digit PIN locks TruCare on shared computers.

## What’s not included yet
- **Audio/video** in circles and sessions — the UI shows them as “coming soon”; everything runs in text mode.
- **SMS** needs a provider (Twilio code is included). In India, production SMS needs DLT registration.
- **Push notifications** — there are in-tab browser notifications only (never showing message text).
- Hindi translation covers the main teen screens; staff screens are English.

## Project layout
```
api/guardian.js            Vercel function: consent SMS/OTP, guardian data requests, admin deletion
firestore.rules            Security rules (paste into the Firebase console)
scripts/setup-firebase.mjs Creates your NGO, admin and first invite codes
scripts/subset-icons.py    Rebuilds the small icon font if you add new icons
src/lib/                   Data layer (Firebase + demo), encryption, session
src/pages/                 Teen app, guardian pages, counsellor, safeguarding and admin screens
```
