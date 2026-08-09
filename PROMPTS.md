# Vibe-coding prompt record

This file records project-focused prompts and constraints used while iterating on InterviewPilot AI. It intentionally excludes credentials, API keys, and other secrets.

## Product direction

> Build an adaptive technical-interview experience that is reliable for a live demo. It should ask candidate-specific questions, provide an interview report, and remain usable when the AI provider is unavailable.

## Reliability requirement

> Add a Gemini-backed question and feedback path, but keep a local fallback so the full interview can run without an API key, with network failure, or after quota errors. Return clear, presentation-safe UI status.

## UI direction

> Create a concise interview-room experience: candidate identity, progress through eight questions, answer input, AI/offline engine status, and an actionable feedback report. Keep the interface responsive and avoid exposing implementation errors to candidates.

## API and testing requirement

> Use a Node/Express API with request validation and session handling. Add automated tests that prove a complete interview and scored feedback still work with Gemini unconfigured.

## Deployment requirement

> Prepare the existing project for a public demo without adding product features. Serve the static frontend and API from one deployment, use a relative /api/interview endpoint in production, and keep secrets in environment variables rather than in the repository.

## Human review and iteration

The generated implementation was reviewed and adjusted for the existing project structure. The final submission keeps the Gemini integration optional so judges can run the demo even if external AI configuration is unavailable.
