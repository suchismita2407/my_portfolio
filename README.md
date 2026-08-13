# Suchismita Nanda — Interactive AI Portfolio

A production-oriented AI/ML engineering portfolio that demonstrates the systems behind the work, not just a list of skills. It combines a responsive portfolio site, guided AI solution explorer, CV-grounded assistant, LLM evaluation playground and project-discovery flow.

## Highlights

- **Solution Explorer** — visitors choose a business goal and see a plain-language AI approach, visual system flow and related proof of work.
- **CV-grounded AI assistant** — answers questions about experience, TCS work, GenAI, RAG, federated learning and technical skills using the approved knowledge base.
- **Free, open-source LLM path** — uses Ollama with a local model such as `llama3.2:latest`; safe CV-backed responses remain available if Ollama is offline.
- **Interactive AI Lab** — includes an LLM evaluation demonstration and a visual RAG explainer.
- **Lead capture** — project discovery requests are validated by the API and stored locally in SQLite.
- **Deployment-ready** — FastAPI API, Dockerfile, Docker Compose configuration and environment-variable configuration included.

## Stack

- Frontend: HTML, CSS and vanilla JavaScript
- API: FastAPI / Python
- AI: Ollama and an open-source LLM
- Data: SQLite (replace with Postgres for multi-instance production hosting)
- Containerisation: Docker and Docker Compose

## Run locally

### 1. Start the portfolio API

```powershell
python -m pip install -r requirements.txt
python -m uvicorn backend:app --reload --port 8000
```

Open [http://localhost:8000](http://localhost:8000).

### 2. Enable the live local LLM (recommended)

Install [Ollama](https://ollama.com), then run:

```powershell
ollama pull llama3.2:latest
ollama serve
```

The app detects Ollama at `http://localhost:11434` by default. With Ollama online, the assistant and evaluation playground use the local model; otherwise, the assistant continues using safe CV-grounded fallback responses.

You can choose a different installed model with an environment variable:

```powershell
$env:OLLAMA_MODEL = 'qwen2.5:7b'
python -m uvicorn backend:app --port 8000
```

## Docker

The included compose configuration starts both the portfolio and Ollama:

```bash
docker compose up --build -d
docker compose exec ollama ollama pull llama3.2:latest
```

Open [http://localhost:8000](http://localhost:8000). Docker volumes retain Ollama model files and booking data across restarts.

## Configuration

Copy `.env.example` and set these values for your environment:

| Variable | Purpose |
| --- | --- |
| `OLLAMA_URL` | Address of the Ollama service. |
| `OLLAMA_MODEL` | Model to use, such as `llama3.2:latest`. |
| `DATABASE_PATH` | SQLite booking database location. |
| `CORS_ORIGINS` | Comma-separated public domains permitted to call the API. |

## Knowledge base

The assistant is grounded in [`data/portfolio_knowledge.md`](data/portfolio_knowledge.md), a maintained, CV-derived knowledge base. Update this file whenever the portfolio facts change. The API deliberately refuses to invent confidential client details, metrics or experience not present in the source material.

## Before public deployment

- Replace the placeholder contact, LinkedIn and GitHub links in `index.html`.
- Connect booking requests to email, a CRM or a scheduling provider; SQLite saves them locally but does not send notifications.
- Use a container host or VPS with enough memory to run the selected Ollama model. Static-only hosts cannot run the LLM service.
- Use HTTPS and set `CORS_ORIGINS` to the exact production domain.
- For scaled or serverless hosting, migrate booking storage from SQLite to Postgres.

## License

Personal portfolio project. All professional experience and project details belong to Suchismita Nanda.
