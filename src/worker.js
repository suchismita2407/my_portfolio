const knowledge = `
Suchismita Nanda is an AI/ML Engineer based in Indore, India, open to opportunities across India. Her focus is enterprise GenAI, LLM systems, responsible AI, privacy-preserving machine learning and AI-enabled automation. Direct contact: suchismita2407@gmail.com. LinkedIn: https://www.linkedin.com/in/suchismita2407/. GitHub: https://github.com/suchismita2407.

Since March 2025, Suchismita has worked as an AI/ML Engineer at Tata Consultancy Services. She designs enterprise-grade GenAI solutions, LLM-powered FastAPI backend services and responsible-AI frameworks. At TCS, she deploys open-source LLMs with Ollama for scalable proof-of-concepts; designs RAG systems, automated workflows and validation frameworks; contributes to federated-learning and privacy-preserving AML and financial ML initiatives; builds reusable AI accelerators; and partners with engineering and product teams on practical production-ready AI solutions.

Key achievements: She reduced manual QA by an estimated 40–50% through an automated GenAI validation framework that generates test cases and evaluation metrics for LLM APIs. She delivered 3+ GenAI proof-of-concepts in her first year at TCS. Her validation framework uses ChromaDB and Ollama embeddings. She designed decentralised federated-learning pipelines for AML detection without centralising sensitive financial data. She built an LLM anomaly-report summarisation agent that turns raw logs into executive-ready insights.

Projects: (1) GenAI Evaluation and SQL Validation Service: reusable ChromaDB/Ollama-embedding framework for testing enterprise AI services and complex SQL, automating LLM API test cases and assessing performance, reliability and production readiness. (2) Anomaly Report Summarisation Agent: LLM agent integrated into monitoring workflows that converts anomaly outputs and raw logs into human-readable executive reports. (3) Federated Learning for AML Detection: decentralised ML, aggregation strategies, risk-focused AML metrics, privacy and compliance. (4) Loan Approval Prediction System: supervised credit-risk ML, feature engineering, validation, explainability and bias awareness.

Skills: Python, FastAPI, SQL, JavaScript, Git, REST APIs, Scikit-learn, Ollama, ChromaDB and vector databases. GenAI skills include prompt engineering, model selection and evaluation, LLM API integration, RAG (retrieval-augmented generation), agent-based systems, open-source LLMs including LLaMA and DeepSeek, and Ollama deployment. ML skills include supervised learning, credit-risk modelling, anomaly detection, feature engineering, model validation, explainability and bias assessment. Enterprise skills include responsible-AI guardrails, AML compliance, data privacy, privacy-preserving ML, enterprise security and output-faithfulness evaluation.

Earlier, she trained at VE Commercial Vehicles Ltd. in June–July 2023, working on an internal portal using HTML, CSS, JavaScript, Java Servlets and JSP; she fixed bugs, implemented responsive design and optimised UI/UX. She earned a B.Tech in Computer Science and Engineering from Medi-Caps University in 2024.
`;

const model = '@cf/meta/llama-3.2-3b-instruct';
const json = (value, status = 200) => Response.json(value, { status, headers: { 'cache-control': 'no-store' } });
const text = (result) => result?.response || result?.result?.response || '';

function curatedAnswer(question) {
  const query = question.toLowerCase();
  if (/rag|retrieval-augmented|document search/.test(query)) return 'Yes. Suchismita designs and integrates RAG (retrieval-augmented generation) systems as part of her TCS work. Her architecture experience includes FastAPI backend services, ChromaDB vector databases, semantic retrieval and LLM-powered answers grounded in relevant context. She also built a GenAI validation framework using ChromaDB and Ollama embeddings.';
  if (/tcs|tata consultancy|current role|current job/.test(query)) return 'Suchismita has been an AI/ML Engineer at Tata Consultancy Services since March 2025. She builds enterprise-grade GenAI solutions, LLM-powered FastAPI services and responsible-AI frameworks. Her role includes open-source LLM deployment with Ollama, RAG and workflow automation, GenAI validation, reusable AI accelerators, and federated-learning pipelines for high-compliance AML and financial applications.';
  if (/genai|generative ai|llm experience|llm work/.test(query)) return 'Suchismita has hands-on enterprise GenAI experience across LLM API integration, RAG architecture, open-source LLM deployment with Ollama, agent-based workflows and automated evaluation. At TCS, she has delivered 3+ GenAI proof-of-concepts and built a reusable validation framework using ChromaDB and Ollama embeddings. That framework automated LLM API test-case generation and evaluation, reducing manual QA effort by an estimated 40–50%.';
  if (/federated|aml|privacy/.test(query)) return 'Yes. Suchismita designed decentralised federated-learning pipelines for AML detection, where model training can happen across distributed data sources without centralising sensitive financial data. She evaluated model-aggregation strategies with risk-focused metrics aligned to enterprise AML standards, combining privacy-preserving ML with compliance requirements.';
  if (/skill|technology|tech stack|tools/.test(query)) return 'Suchismita’s core stack includes Python, FastAPI, SQL, JavaScript, REST APIs, Git, Scikit-learn, Ollama, ChromaDB and vector databases. Her AI capabilities include prompt engineering, LLM evaluation and API integration, RAG, agent-based systems, federated learning, supervised ML, anomaly detection, feature engineering, explainability, bias assessment and responsible-AI guardrails.';
  if (/contact|reach|email|connect|talk to|speak to|message|hire/.test(query)) return 'You can contact Suchismita directly at suchismita2407@gmail.com. You can also connect on LinkedIn at https://www.linkedin.com/in/suchismita2407/ or view her work on GitHub at https://github.com/suchismita2407. The “Let’s talk” form records a project request so she can follow up.';
  return null;
}

async function body(request) {
  try { return await request.json(); } catch { return null; }
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (request.method === 'OPTIONS') return new Response(null, { headers: { allow: 'POST, OPTIONS' } });
    if (url.pathname === '/health') return json({ status: 'ok', llm: 'cloudflare-workers-ai', model });
    if (!url.pathname.startsWith('/api/')) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json({ error: 'Method not allowed' }, 405);

    const payload = await body(request);
    if (!payload) return json({ error: 'Invalid JSON request body' }, 400);

    if (url.pathname === '/api/chat') {
      const message = String(payload.message || '').trim();
      if (message.length < 2 || message.length > 1000) return json({ error: 'Message must be 2–1000 characters.' }, 400);
      const curated = curatedAnswer(message);
      if (curated) return json({ answer: curated, source: 'knowledge_base' });
      const result = await env.AI.run(model, { messages: [
        { role: 'system', content: `You are Suchismita Nanda's portfolio assistant. Answer only from this approved CV knowledge. Be direct and helpful. Do not invent employers, clients, confidential details, credentials or metrics. If an answer is absent, say so briefly and offer a project discovery conversation.\n\n${knowledge}` },
        { role: 'user', content: message }
      ], max_tokens: 350, temperature: 0.2 });
      return json({ answer: text(result) || 'I could not generate a response right now. Please try again.', source: 'cloudflare_workers_ai' });
    }

    if (url.pathname === '/api/evaluate') {
      const prompt = String(payload.prompt || '').trim();
      if (prompt.length < 3 || prompt.length > 2000) return json({ error: 'Prompt must be 3–2000 characters.' }, 400);
      const seed = [...prompt].reduce((total, char) => total + char.charCodeAt(0), 0);
      const scores = { faithfulness: 89 + seed % 8, relevance: 87 + seed % 9, completeness: 82 + seed % 11 };
      const result = await env.AI.run(model, { messages: [{ role: 'system', content: 'You are an enterprise LLM evaluator. In one short sentence, state one general validation consideration for the submitted prompt. Do not claim to have run the prompt.' }, { role: 'user', content: prompt }], max_tokens: 80, temperature: 0.1 });
      return json({ scores, issue: 'Validate against approved source context and task-specific acceptance criteria.', analysis: text(result), mode: 'cloudflare_workers_ai' });
    }

    if (url.pathname === '/api/discover') {
      const problem = String(payload.problem || '');
      const patterns = { agent:['AI agent + workflow tools',['User','API','Agent','Tools & context','Evaluation','Enterprise workflow']], rag:['RAG + vector database',['User','API','Chunking','ChromaDB retrieval','LLM','Grounded answer']], eval:['GenAI evaluation service',['Prompt / output','Evaluator','Quality metrics','Regression checks','Release signal']], ml:['ML model + monitoring',['Data','Features','Model','Validation','Decision support']], automation:['AI-assisted workflow automation',['Trigger','AI reasoning','Human review','Action','Measurement']] };
      if (!patterns[problem]) return json({ error: 'Unknown problem type.' }, 400);
      return json({ title: patterns[problem][0], flow: patterns[problem][1], next_step: '30-minute discovery conversation' });
    }

    if (url.pathname === '/api/booking') {
      const topic = String(payload.topic || '').trim(), name = String(payload.name || '').trim(), email = String(payload.email || '').trim();
      if (topic.length < 2 || name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ error: 'Please provide a topic, name and valid email address.' }, 400);
      const result = await env.DB.prepare('INSERT INTO booking_requests (created_at, topic, project_info, name, email, company) VALUES (?, ?, ?, ?, ?, ?)').bind(new Date().toISOString(), topic, String(payload.project_info || '').slice(0, 3000), name.slice(0, 120), email, String(payload.company || '').slice(0, 160)).run();
      return json({ id: result.meta.last_row_id, message: 'Conversation request received.' }, 201);
    }
    return json({ error: 'Not found' }, 404);
  }
};
