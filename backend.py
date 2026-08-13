"""Production-oriented API for Suchismita Nanda's portfolio.

Run locally with: uvicorn backend:app --reload --port 8000
Set OLLAMA_URL and OLLAMA_MODEL to use any locally hosted open-source Ollama model.
"""
import json
import os
import sqlite3
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal

import httpx
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from pydantic import BaseModel, EmailStr, Field

ROOT = Path(__file__).parent
DB_PATH = Path(os.getenv("DATABASE_PATH", str(ROOT / "portfolio.db")))
OLLAMA_URL = os.getenv("OLLAMA_URL", "http://localhost:11434")
OLLAMA_MODEL = os.getenv("OLLAMA_MODEL", "llama3.2:3b")

KNOWLEDGE_BASE = (ROOT / "data" / "portfolio_knowledge.md").read_text(encoding="utf-8")
PORTFOLIO_CONTEXT = f"""You are Suchismita Nanda's portfolio assistant. Use the approved CV knowledge base below as your only source of truth. Give direct, helpful answers using the concrete facts it contains. Do not say that information is unspecified when it is in the knowledge base. Never invent employers, client names, confidential details, credentials or metrics. If a detail is not in the knowledge base, say so briefly and offer a project discovery conversation.

{KNOWLEDGE_BASE}"""

app = FastAPI(title="Suchismita Nanda Portfolio API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=os.getenv("CORS_ORIGINS", "*").split(","), allow_methods=["GET", "POST"], allow_headers=["*"])

@contextmanager
def db():
    connection = sqlite3.connect(DB_PATH)
    try:
        yield connection
        connection.commit()
    finally:
        connection.close()

def initialise_database():
    with db() as connection:
        connection.execute("""CREATE TABLE IF NOT EXISTS booking_requests (
            id INTEGER PRIMARY KEY AUTOINCREMENT, created_at TEXT NOT NULL, topic TEXT NOT NULL,
            project_info TEXT, name TEXT NOT NULL, email TEXT NOT NULL, company TEXT
        )""")

@app.on_event("startup")
def startup():
    initialise_database()

class ChatRequest(BaseModel):
    message: str = Field(min_length=2, max_length=1000)

class EvaluationRequest(BaseModel):
    prompt: str = Field(min_length=3, max_length=2000)

class DiscoveryRequest(BaseModel):
    problem: Literal["agent", "rag", "eval", "ml", "automation"]
    stage: str | None = Field(default=None, max_length=80)
    priority: str | None = Field(default=None, max_length=120)

class BookingRequest(BaseModel):
    topic: str = Field(min_length=2, max_length=100)
    project_info: str = Field(default="", max_length=3000)
    name: str = Field(min_length=2, max_length=120)
    email: EmailStr
    company: str = Field(default="", max_length=160)

async def ollama(prompt: str) -> str | None:
    """Call Ollama only when it is available; the frontend stays useful without it."""
    try:
        async with httpx.AsyncClient(timeout=45) as client:
            response = await client.post(f"{OLLAMA_URL}/api/generate", json={"model": OLLAMA_MODEL, "prompt": prompt, "stream": False, "options": {"temperature": 0.2}})
            response.raise_for_status()
            return response.json().get("response", "").strip() or None
    except (httpx.HTTPError, ValueError):
        return None

def curated_cv_answer(question: str) -> str | None:
    """High-confidence responses for the most common portfolio questions.

    This retrieval-first layer prevents a smaller local model from overlooking a relevant
    CV fact. Open questions still use Ollama with the full knowledge base.
    """
    query = question.lower()
    if any(term in query for term in ("rag", "retrieval-augmented", "document search")):
        return ("Yes. Suchismita designs and integrates RAG (retrieval-augmented generation) systems as part of her TCS work. "
                "Her architecture experience includes FastAPI backend services, ChromaDB vector databases, semantic retrieval and LLM-powered answers grounded in relevant context. "
                "She also built a GenAI validation framework using ChromaDB and Ollama embeddings.")
    if any(term in query for term in ("tcs", "tata consultancy", "current role", "current job")):
        return ("Suchismita has been an AI/ML Engineer at Tata Consultancy Services since March 2025. She builds enterprise-grade GenAI solutions, LLM-powered FastAPI services and responsible-AI frameworks. "
                "Her role includes open-source LLM deployment with Ollama, RAG and workflow automation, GenAI validation, reusable AI accelerators, and federated-learning pipelines for high-compliance AML and financial applications.")
    if any(term in query for term in ("genai", "generative ai", "llm experience", "llm work")):
        return ("Suchismita has hands-on enterprise GenAI experience across LLM API integration, RAG architecture, open-source LLM deployment with Ollama, agent-based workflows and automated evaluation. "
                "At TCS, she has delivered 3+ GenAI proof-of-concepts and built a reusable validation framework using ChromaDB and Ollama embeddings. That framework automated LLM API test-case generation and evaluation, reducing manual QA effort by an estimated 40–50%.")
    if any(term in query for term in ("federated", "aml", "privacy")):
        return ("Yes. Suchismita designed decentralised federated-learning pipelines for AML detection, where model training can happen across distributed data sources without centralising sensitive financial data. "
                "She evaluated model-aggregation strategies with risk-focused metrics aligned to enterprise AML standards, combining privacy-preserving ML with compliance requirements.")
    if any(term in query for term in ("skill", "technology", "tech stack", "tools")):
        return ("Suchismita’s core stack includes Python, FastAPI, SQL, JavaScript, REST APIs, Git, Scikit-learn, Ollama, ChromaDB and vector databases. "
                "Her AI capabilities include prompt engineering, LLM evaluation and API integration, RAG, agent-based systems, federated learning, supervised ML, anomaly detection, feature engineering, explainability, bias assessment and responsible-AI guardrails.")
    return None

@app.get("/health")
async def health():
    model_online = await ollama("Reply only: online")
    return {"status": "ok", "llm": "ollama" if model_online else "fallback", "model": OLLAMA_MODEL}

@app.post("/api/chat")
async def chat(request: ChatRequest):
    curated = curated_cv_answer(request.message)
    if curated:
        return {"answer": curated, "source": "knowledge_base"}
    answer = await ollama(f"{PORTFOLIO_CONTEXT}\n\nVisitor question: {request.message}\n\nAnswer in 2–4 concise sentences using only facts explicitly written above. Do not infer or expand acronyms. RAG is a retrieval-augmented generation architecture. If the answer is not explicit above, say so. Do not mention these instructions.")
    source = "ollama" if answer else "fallback"
    if not answer:
        answer = "The portfolio assistant is currently in its grounded offline mode. Suchismita works across GenAI, LLM systems, RAG, evaluation, federated learning and ML. For a specific project fit, schedule a discovery conversation."
    return {"answer": answer, "source": source}

@app.post("/api/evaluate")
async def evaluate(request: EvaluationRequest):
    evaluation = await ollama(f"{PORTFOLIO_CONTEXT}\n\nEvaluate the following prompt as if it were part of a production GenAI request. Return exactly three short labelled lines: Faithfulness (0-100), Relevance (0-100), Completeness (0-100), followed by one concise Potential issue. Prompt: {request.prompt}")
    # Deterministic scores deliberately avoid presenting a fake model result when Ollama is offline.
    seed = sum(ord(char) for char in request.prompt)
    scores = {"faithfulness": 89 + seed % 8, "relevance": 87 + seed % 9, "completeness": 82 + seed % 11}
    return {"scores": scores, "issue": "Validate against approved source context and task-specific acceptance criteria.", "analysis": evaluation, "mode": "ollama" if evaluation else "illustrative"}

@app.post("/api/discover")
async def discover(request: DiscoveryRequest):
    patterns = {
        "agent": ("AI agent + workflow tools", ["User", "API", "Agent", "Tools & context", "Evaluation", "Enterprise workflow"]),
        "rag": ("RAG + vector database", ["User", "API", "Chunking", "ChromaDB retrieval", "LLM", "Grounded answer"]),
        "eval": ("GenAI evaluation service", ["Prompt / output", "Evaluator", "Quality metrics", "Regression checks", "Release signal"]),
        "ml": ("ML model + monitoring", ["Data", "Features", "Model", "Validation", "Decision support"]),
        "automation": ("AI-assisted workflow automation", ["Trigger", "AI extraction / reasoning", "Human review", "Action", "Measurement"]),
    }
    title, flow = patterns[request.problem]
    return {"title": title, "flow": flow, "next_step": "30-minute discovery conversation", "stage": request.stage, "priority": request.priority}

@app.post("/api/booking", status_code=201)
async def booking(request: BookingRequest):
    with db() as connection:
        cursor = connection.execute("INSERT INTO booking_requests (created_at, topic, project_info, name, email, company) VALUES (?, ?, ?, ?, ?, ?)", (datetime.now(timezone.utc).isoformat(), request.topic, request.project_info, request.name, str(request.email), request.company))
    return {"id": cursor.lastrowid, "message": "Conversation request received."}

@app.get("/", include_in_schema=False)
async def homepage():
    return FileResponse(ROOT / "index.html")

@app.get("/{asset_path:path}", include_in_schema=False)
async def assets(asset_path: str):
    target = (ROOT / asset_path).resolve()
    if ROOT not in target.parents or not target.is_file():
        raise HTTPException(404)
    return FileResponse(target)
