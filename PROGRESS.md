# Progress (1 January 2027)

## Done

- Gemini model updated to `gemini-3.5-flash-lite`.
- Routing fixed: flagged and unreadable PDFs go to compliance, fraud goes to `/risk_alert`.
- Upload filename no longer used as a path; 10 MB limit; generic error messages; CORS limited to the frontend.
- Email parsing, tone order, JSON validation and router failure handling fixed.
- Frontend source restored into `frontend/` (from `data-canvas-preview` commit `b4fc0a3`), replacing the broken submodule pointer. It builds.
- 29 tests pass offline. Added a CI workflow, Docker Compose, a mock CRM, pinned dependencies, README and LICENSE.
- Removed the three fake PDFs, the committed log and two empty model files.

## Verified

- `docker compose up --build`: all samples and two generated invoices routed as expected, with live Gemini calls.
- The web app serves `/` and `/demo`.

## Not yet verified

- An upload clicked through in the browser.
- The CI workflow (runs on first push).

## Open

- No authentication; Redis records never expire.
- Replace the Gemini API key: it was pasted into a chat.
