# InterviewPilot AI — Version 2

An adaptive technical-interview experience designed for reliable live demos.

## What changed

- **Hybrid question engine:** tries Gemini first and switches to the local question bank if the API key, quota, network, or response fails.
- **Hybrid feedback:** returns Gemini analysis when valid; otherwise produces scored, actionable local feedback from interview answers.
- **Safe API flow:** validates requests and sessions, returns clear client-safe errors, and keeps questions/feedback contracts consistent.
- **Premium interview room:** thinking indicators, progress, responsive report dashboard, source-aware status, and accessible messaging.
- **Report export scaffold:** downloads a portable text report now; the `exportReport` function is the single future integration point for a PDF library such as jsPDF.

## Run it

```bash
cd backend
npm install
npm start
```

Open `frontend/index.html` with a local static server, enter a valid candidate such as `CAND-001`, and start the interview.

## Gemini (optional)

Create `backend/.env`:

```env
GEMINI_API_KEY=your_key_here
GEMINI_MODEL=gemini-2.0-flash
```

No key is required for a complete offline interview.

## Verify

```bash
cd backend
npm test
```
