# CyberQuest 404

**Turn cyber-safety practice into a quest.** CyberQuest 404 is a colorful, game-inspired cybersecurity learning demo with an eight-mission path, retry-friendly hearts, XP and streaks, a 100-lesson course, hands-on practice labs, skill tracking, and an optional Gemini-powered AI Cyber Mentor. It is designed to make everyday security choices easier to understand through short, interactive scenarios.

> **Project status: demo and actively in progress.** Features and content may change as the project develops. The certificate screens are mockups only; the app does not award an officially recognized credential or process payments.

## Get the project

- Select **Code → Download ZIP** on GitHub, then unzip the project; or clone the repository with `git clone <repository-url>`.
- Install [Node.js 18 or newer](https://nodejs.org/), open the project folder, and run `npm start`.
- Visit `http://localhost:3000` in a modern browser.
- To try the optional AI Cyber Mentor, copy `.env.example` to `.env` and add your own Gemini API key as `GEMINI_API_KEY`. The key stays in your local `.env` file; never commit or share it.

## Requirements

- Node.js 18 or newer
- A modern browser
- A Google Gemini API key only if you want to use the live AI Cyber Mentor

The Mentor uses Google's Gemini API with the `gemini-3.5-flash-lite` model. Gemini 2.5 Flash-Lite remains restricted to projects that used a Gemini 2.5 model before, so this project uses the current Flash-Lite model for wider availability.

No npm packages are required for the current web/PWA version.

## Start CyberQuest

1. Extract the project folder.
2. Open the project folder in a terminal.
3. Open the `.env` file in the project root. Copy `.env.example` there as `.env` if needed.
4. Put a Google AI Studio Gemini API key in `GEMINI_API_KEY`. Keep the key private.
5. Run:

   ```bash
   npm start
   ```

6. Open http://localhost:3000 in your browser.

If you do not have an API key yet, leave the placeholder in `.env`. Lessons, quizzes, local progress, Practice Lab simulations, skills, and Career Paths still work. The live AI Mentor will explain that it is not connected.

Never share your key or upload `.env` to a public repository.

## Features in this version

- 100 structured lessons in 20 chapters, with 5 lessons each.
- Beginner, Intermediate, and Advanced lesson explanations and adaptive quiz wording.
- Manual learning-level selection and performance-based difficulty recommendations.
- Five-question lesson checks, answer explanations, lesson unlocking, and XP.
- AI Cyber Mentor server endpoint using Google's Gemini `generateContent` API with Gemini 3.5 Flash-Lite. The key is read server-side and is not sent to the browser.
- Practice simulations: phishing inbox, local password checker and generator, URL structure inspector, firewall policy, SOC logs, cloud access settings, incident-response ordering, safe web-input concepts, and local encryption/hash demonstrations.
- Skills dashboard, baseline snapshot, practical evidence, and Skill Passport JSON export.
- 15 cybersecurity career profiles with lessons, skills, and practical next steps.
- Local browser progress storage and PWA shell caching.
- Eight interactive CyberQuest missions, a 5-heart retry-friendly system, and a profile-only demo code entry.
- Student, teacher, and invigilator demo portals opened from Profile; local school roster, score, and lesson library views are stored in this browser.
- Skills view certificate-preparation progress across all 100 lessons, all 8 game missions, and all 9 Practice Lab missions. The final live supervised exam and any issuer fee are external requirements.
- Demo-only streak repair and watermarked certificate preview; no payment is collected and no official credential is issued by this app.

## Important notes

- The platform is an educational learning record, not an accredited certification or guarantee of employment. Completing app activities does not make a CyberQuest certificate officially recognized. A recognized credential must come from its credential issuer and follow that issuer’s exam, identity, fee, and application rules. This prototype does not provide a live exam, payment processing, or credential issuance.
- All labs use fictional data and controlled local simulations. They do not test real systems.
- The URL inspector does not visit URLs or check threat-intelligence reputation. It only checks URL structure locally.
- The password checker is illustrative. Never type a real password into a training app.
- The current deliverable is the web/PWA version. Tauri desktop and Capacitor mobile packaging are not included or claimed as built in this version.
- Progress is stored in the current browser. Use the Profile export to make a backup. Demo access codes are embedded in browser JavaScript and are presentation shortcuts only; they are not secure administrator authentication. The certificate demo code shows a watermarked preview and bypasses no real issuer verification.
- Role IDs are hardcoded demo credentials for Northstar STEM Academy only. The role switcher and dashboards are a front-end/localStorage prototype, not real authentication or a shared school information system. Teacher and invigilator data only reflects students and staff who used this app in the same browser profile.

## Tests

Run the included checks:

```bash
npm test
npm run check
```

## Project structure

```text
CyberQuest/
├── public/
│   ├── app.js
│   ├── curriculum.js
│   ├── logic.js
│   ├── index.html
│   ├── styles.css
│   ├── manifest.webmanifest
│   ├── service-worker.js
│   └── icon.svg
├── tests/
├── .vscode/
├── .env.example
├── .gitignore
├── package.json
├── server.js
├── start-windows.bat
└── README.md
```
