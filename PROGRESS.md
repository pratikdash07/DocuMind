# Progress (1 January 2027)

## Done

- Reviewed the whole repo (code quality, security, tests, DevOps).
- Ran the backend on all 15 sample files, with a temporary stand-in for the CRM and compliance endpoints.
- Changed the Gemini model from `gemini-2.0-flash` (shut down) to `gemini-3.5-flash-lite`, and handled its list-style replies. One test classification worked.
- Created `.env` with `GOOGLE_API_KEY`. It is ignored by git.

## Found

Seen when running it:

- Flagged PDFs are routed to `/crm/log`, not `/compliance/flag`.
- `invoice_high.pdf`, `sample_invoice.pdf` and `sample_policy.pdf` are plain text files. No text is read from them and all three are accepted.
- `fraud_risk.json` (1,000,000, noted as suspicious) is routed as routine.
- 7 of 17 tests fail: they call methods with missing arguments.
- The Docker image builds, but uploads fail because Redis is hardcoded to `localhost`.
- The `frontend` folder is empty (submodule pointer with no `.gitmodules`). A built copy, without source, is in the local Docker image `mas_experiment-frontend`.

From reading the code, not yet tested:

- The upload's filename is used in a file path (`main.py`).
- The detected intent never affects routing.
- A politely worded legal threat is not escalated.
- The invoice total regex misses `$12,000` and can match `Subtotal`.
- No authentication or upload size limit; CORS allows any origin.

## Next, in order

1. PDF routing and fraud routing; replace the three fake sample PDFs.
2. Filename handling, error messages and upload size limit.
3. Tests that run offline, then CI.
4. Docker Compose and pinned dependencies.
5. README (project name, model name, frontend section, screenshot link) and LICENSE.

## How to run again

1. Start Docker Desktop, then Redis:
   `docker run -d --rm --name documind-redis -p 127.0.0.1:6379:6379 redis:7-alpine`
2. Set up Python (first time only):
   `python -m venv venv` then `venv\Scripts\pip install -r requirements.txt`
3. Start the backend: `venv\Scripts\uvicorn main:app`
4. Start the frontend:
   `docker run -d --rm --name documind-frontend -p 127.0.0.1:8080:80 mas_experiment-frontend`
   Open http://localhost:8080 and go to the demo page from there (`/demo` typed directly gives a 404).
5. Nothing in the repo serves port 8001. Without a mock service there, each upload retries and reports the routing as failed.

## Reminder

Replace the Gemini API key: it was pasted into a chat. Create a new one in Google AI Studio and put it in `.env`.
