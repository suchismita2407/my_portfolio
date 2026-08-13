# Suchismita Nanda — Interactive AI Portfolio

This is a FastAPI portfolio application with a free, open-source LLM path through [Ollama](https://ollama.com). The site works without a model using grounded fallback content; when Ollama is online, the assistant and evaluation playground use the local model through the backend.

## Run locally

```powershell
python -m pip install -r requirements.txt
python -m uvicorn backend:app --reload --port 8000
```

Open `http://localhost:8000`.

For live AI, install Ollama, then download a small free model:

```powershell
ollama pull llama3.2:3b
ollama serve
```

The API reads `OLLAMA_URL` (default: `http://localhost:11434`) and `OLLAMA_MODEL` (default: `llama3.2:3b`). `llama3.2:3b` is a good balance for a portfolio assistant; select a larger model if the deployment machine has more memory.

## Docker deployment

```bash
docker compose up --build -d
docker compose exec ollama ollama pull llama3.2:3b
```

Open `http://localhost:8000`. The compose file persists both model data and booking data in Docker volumes.

## Production checklist

- Copy `.env.example` to `.env` and set your production domain in `CORS_ORIGINS`.
- Put the app behind HTTPS via your hosting platform or reverse proxy.
- Replace the placeholder Email, LinkedIn and GitHub links in `index.html`.
- Booking requests are stored in SQLite. For serverless hosts or multi-instance deployments, replace this with Postgres and send a notification through your preferred email/CRM webhook.
- Only the approved context in `backend.py` is supplied to the assistant. Keep it updated alongside the portfolio facts.
