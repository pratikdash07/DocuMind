# DocuMind

![Python](https://img.shields.io/badge/Python-3.11+-blue.svg)
![FastAPI](https://img.shields.io/badge/FastAPI-Backend-green)
![React](https://img.shields.io/badge/React-Frontend-61DAFB)
![License](https://img.shields.io/badge/License-MIT-yellow)

A multi-agent document processing system that classifies emails, JSON files and PDFs, extracts key details, and routes each one to a follow-up action. (The web UI is branded "Flowbit".)

## How it works

```mermaid
flowchart TD
    A[Upload: email, JSON or PDF] --> B{Classifier: format and intent}
    B -->|Email| C[Email agent: sender, urgency, tone]
    B -->|JSON| D[JSON agent: schema validation]
    B -->|PDF| E[PDF agent: totals and compliance terms]
    C --> F{Action router}
    D --> F
    E --> F
    C & D & E --> G[(Redis trace)]
```

Intent is one of RFQ, Complaint, Invoice, Regulation or Fraud Risk. It comes from known JSON schemas or from Google Gemini (`gemini-3.5-flash-lite` by default), with keyword rules if the model is unavailable.

| Situation | Endpoint |
|---|---|
| Intent is Fraud Risk, or JSON has anomalies | `/risk_alert` |
| PDF has a total over 10,000, a compliance term, or no readable text | `/compliance/flag` |
| Other PDFs and valid JSON | `/compliance/accept` |
| Email that is urgent, escalating or threatening | `/crm/escalate` |
| Other email | `/crm/log` |

The CRM and compliance services are external. `mock_crm/` stands in for them locally.

## Run with Docker

```
copy .env.example .env      # then add your GOOGLE_API_KEY
docker compose up --build
```

Open http://localhost:8080.

## Run without Docker

You need Python 3.11+, Node 22 and a Redis server on `localhost:6379`.

```
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
uvicorn mock_crm.app:app --port 8001     # in one terminal
uvicorn main:app --reload                # in another
cd frontend && npm ci && npm run dev     # in a third, then open http://localhost:8080
```

## Configuration

Set these in `.env` or the environment. The frontend reads `VITE_API_URL` at build time.

| Variable | Default |
|---|---|
| `GOOGLE_API_KEY` | none (keyword rules only) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` |
| `REDIS_HOST`, `REDIS_PORT` | `localhost`, `6379` |
| `ROUTER_BASE_URL` | `http://localhost:8001` |
| `ALLOWED_ORIGINS` | `http://localhost:8080,http://127.0.0.1:8080` |

## Tests

```
pip install -r requirements-dev.txt
python -m unittest discover -s tests -t .
```

The tests use a fake Redis and a fake model, so they need no services or API key.

## Limitations

There is no authentication, and extracted document contents are stored in Redis without expiry. Do not expose this to the internet as it is.

## Screenshots

| Landing page | Upload |
|---|---|
| ![](./docs/Landing_page.png) | ![](./docs/Input_location.png) |

| Developer section | Result |
|---|---|
| ![](./docs/Abt_Developer_Section.png) | ![](./docs/Output_result.png) |

![](./docs/Action_Router_op.png)

## License

MIT. See [LICENSE](LICENSE).

## Author

**Pratik Dash**
