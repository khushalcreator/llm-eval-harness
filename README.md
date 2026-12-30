# LLM Eval Harness

A full-stack prompt engineering evaluation harness for benchmarking LLM prompt strategies on customer support ticket triage using **Google Gemini (`google-genai`)**, **Pydantic v2** structured outputs, **FastAPI**, and a **React (Vite) + Material 3** analytics dashboard.

Every metric, chart bar, table row, and historical run in the dashboard is populated live from the backend (`prompts.yaml`, `dataset.jsonl`, `results.json`, and `runs_history.json`) with zero hardcoded mock data.

## Tech Stack

- **LLM & SDK:** Google Gemini (`gemini-2.5-flash` by default, configurable via `GEMINI_MODEL`) using the official `google-genai` SDK
- **Schema Validation:** Pydantic v2 structured outputs (`response_mime_type="application/json"`, `response_schema=TicketClassification`)
- **Backend API & CLI:** Python 3.11+, FastAPI, Uvicorn, PyYAML, Rich, python-dotenv
- **Frontend Dashboard:** React 18, Vite, Material UI (custom Material 3 tonal theme with light/dark mode), Recharts

## Architecture

```mermaid
flowchart LR
    A["dataset.jsonl"] --> C["evaluator.py"]
    B["prompts.yaml"] --> C
    S["schemas.py (Pydantic v2)"] --> C
    C --> G["Gemini API (Structured Outputs)"]
    G --> C
    C --> R["REPORT.md"]
    C --> J["results.json / runs_history.json"]
    J --> F["FastAPI (api.py)"]
    F --> U["React + Material 3 Dashboard"]
```

## Setup (Windows `cmd.exe`)

1. Navigate into the project directory and create a virtual environment:

```cmd
cd d:\projects(heizen)\llm-eval-harness
python -m venv .venv
.venv\Scripts\activate
```

2. Install Python dependencies:

```cmd
pip install -r requirements.txt
```

3. Configure your Gemini API key:

```cmd
copy .env.example .env
```

Open `.env` and replace `your_gemini_api_key_here` with your real key:

```env
GEMINI_API_KEY=your_actual_api_key
GEMINI_MODEL=gemini-2.5-flash
```

4. Install frontend dependencies:

```cmd
cd frontend
npm install
cd ..
```

## Running the Project (Windows `cmd.exe`)

### Option A: CLI Benchmark (`rich` table + `REPORT.md`)

```cmd
cd d:\projects(heizen)\llm-eval-harness
.venv\Scripts\activate
python main.py
```

### Option B: Full-Stack Dashboard

Open two Command Prompt windows:

**Terminal 1 — FastAPI Backend:**

```cmd
cd d:\projects(heizen)\llm-eval-harness
.venv\Scripts\activate
uvicorn api:app --reload
```

**Terminal 2 — React (Vite) Frontend:**

```cmd
cd d:\projects(heizen)\llm-eval-harness\frontend
npm run dev
```

<!-- coderabbit-ai-generated:v1 -->

<!-- coderabbit-ai-generated-section:v1:57d11dc32688d79b2bdd36155bfd4ee1525c1443a38b2c6af263d5c4195bc876 -->

Before starting the backend, generate a separate evaluation token:

```cmd
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Set `EVAL_RUN_TOKEN` in the backend's `.env` to the generated value. If the backend is already running, restart it. Keep this token private and separate from `GEMINI_API_KEY`.

Open `http://localhost:5173` in your browser, click **Run Evaluation**, and enter the evaluation token to run the benchmark. Direct HTTP callers must send the token in the `X-Eval-Run-Token` request header on `POST /api/run`. Browser requests with an Origin must come from `http://localhost:5173` or `http://127.0.0.1:5173`. The `python main.py` CLI does not require this token.

<!-- /coderabbit-ai-generated:v1 -->

## Tracked Metrics

- **Category Accuracy (%)**
- **Urgency Accuracy (%)**
- **Exact Match Accuracy (%)** (category and urgency both match ground truth)
- **Schema Validity Rate (%)** (responses passing Pydantic v2 validation)
- **Average & p95 Latency (ms)**
- **Total Tokens** (input + output tokens from usage metadata)
