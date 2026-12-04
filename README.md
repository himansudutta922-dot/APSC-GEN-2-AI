# APSC 2030 AI Command Centre v2

## Upload to GitHub Pages
1. Extract this ZIP.
2. Upload **all contents** of this folder to the repository root, preserving folders `.github/`, `worker/`, and `scripts/`.
3. Commit changes.
4. Repository → Settings → Pages → Deploy from branch → `main` → `/ (root)` → Save.
5. Open the Pages URL. The website's study tracker and exams work in the browser.

## What works immediately
- Local study log, syllabus checkboxes, daily/weekly/monthly practice tests, readiness index, backup export/import.
- In-page reminder while the site is open and notification permission is granted.
- Static news list (`news.json`) is initially empty.
- Browser localStorage saves progress on that browser/device.

## AI mentor setup (external account required)
1. Create an account at https://aistudio.google.com/ and obtain a Gemini API key.
2. Create a Cloudflare account: https://dash.cloudflare.com/
3. Create a Worker and deploy `worker/worker.js` (paste file contents in Worker editor).
4. Worker Settings → Variables and Secrets → add secret `GEMINI_API_KEY`.
5. Deploy and copy the Worker URL.
6. On website Settings, paste Worker URL into AI mentor endpoint and save.
Never put the API key in `config.js` or any public GitHub file. Free-tier availability and model names/quotas can change.

## Current affairs workflow
The included GitHub Actions workflow runs the RSS script daily and commits `news.json`.
After upload, open GitHub → Actions and enable workflows if GitHub asks. Run “Daily APSC services” manually once to test. RSS availability and publisher terms may change. Verify important facts using original sources.

## WhatsApp automation (not active by default)
Requires Meta Developer account, WhatsApp Business Cloud API, a sender phone number, recipient opt-in, approved template, and a supported scheduled backend. The included `scripts/send_whatsapp.py` is only a template sender; it does not automatically calculate study progress or schedule itself. Do not add a personal phone number to public code. A real daily report needs a secure database/backend that stores the user's progress and a scheduler that calls the script. Meta policies and charges may apply.

## Cloud progress
This version stores data in browser localStorage and supports manual JSON backup/restore. `supabase-schema.sql` is a starter table schema only; cloud sync is NOT implemented in the front end yet. For secure multi-device sync, configure Supabase Auth + Row Level Security and implement authenticated sync before storing personal progress. Never expose a service-role key in browser code.

## Alarms and exam schedule
Browser reminder runs only while the page is open. Browser notifications require permission. Reliable alarms when the browser is closed need a push service/native app and server scheduler. Sunday and monthly exams can be started from the Exams tab; they are not auto-launched.

## Important exam note
This is an independent study tool, not an official APSC application. The included questions are starter practice questions, not official previous-year questions. Readiness index is a progress indicator based on syllabus completion, average test score, and consistency—not a probability of clearing APSC. Check the latest official APSC notification for syllabus, pattern, eligibility and marking rules.
