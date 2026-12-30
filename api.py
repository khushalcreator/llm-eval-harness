import json
import os
from secrets import compare_digest
from typing import Any

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware

from evaluator import (
    HISTORY_PATH,
    RESULTS_PATH,
    evaluate_all,
    get_active_model,
    load_dataset,
    load_prompts,
    persist_results,
    save_dataset,
    save_prompts,
)
from schemas import PromptStrategyConfig, TestCaseInput

load_dotenv()

app = FastAPI(title="LLM Eval Harness API", version="1.0.0")

DASHBOARD_ORIGINS = ("http://localhost:5173", "http://127.0.0.1:5173")

app.add_middleware(
    CORSMiddleware,
    allow_origins=DASHBOARD_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/api/config")
def get_config() -> dict[str, Any]:
    prompts = load_prompts()
    dataset = load_dataset()
    return {
        "model": get_active_model(),
        "strategies": list(prompts.keys()),
        "strategy_count": len(prompts),
        "dataset_count": len(dataset),
        "api_key_configured": bool(os.getenv("GEMINI_API_KEY", "").strip()),
    }


@app.get("/api/prompts")
def get_prompts() -> dict[str, dict[str, str]]:
    return load_prompts()


@app.put("/api/prompts")
def update_prompts(payload: dict[str, PromptStrategyConfig]) -> dict[str, Any]:
    if not payload:
        raise HTTPException(status_code=400, detail="At least one prompt strategy is required.")
    normalized = {name: config.model_dump() for name, config in payload.items()}
    save_prompts(normalized)
    return {"status": "saved", "prompts": normalized}


@app.get("/api/dataset")
def get_dataset() -> list[dict[str, Any]]:
    return load_dataset()


@app.post("/api/dataset")
def add_dataset_case(case: TestCaseInput) -> dict[str, Any]:
    cases = load_dataset()
    if any(existing["id"] == case.id for existing in cases):
        raise HTTPException(status_code=409, detail=f"Case ID '{case.id}' already exists.")
    entry = case.model_dump()
    cases.append(entry)
    save_dataset(cases)
    return {"status": "created", "case": entry, "dataset_count": len(cases)}


@app.delete("/api/dataset/{case_id}")
def delete_dataset_case(case_id: str) -> dict[str, Any]:
    cases = load_dataset()
    filtered = [item for item in cases if item["id"] != case_id]
    if len(filtered) == len(cases):
        raise HTTPException(status_code=404, detail=f"Case ID '{case_id}' not found.")
    save_dataset(filtered)
    return {"status": "deleted", "id": case_id, "dataset_count": len(filtered)}


@app.post("/api/run")
def run_evaluation(request: Request) -> dict[str, Any]:
    origins = request.headers.getlist("origin")
    if origins and (len(origins) != 1 or origins[0] not in DASHBOARD_ORIGINS):
        raise HTTPException(status_code=403, detail="Untrusted evaluation request origin.")

    expected_token = os.getenv("EVAL_RUN_TOKEN", "").strip()
    if not expected_token:
        raise HTTPException(status_code=503, detail="Set EVAL_RUN_TOKEN on the backend to enable evaluations.")
    tokens = request.headers.getlist("x-eval-run-token")
    if len(tokens) != 1 or not compare_digest(tokens[0].encode(), expected_token.encode()):
        raise HTTPException(status_code=403, detail="A valid evaluation token is required.")

    try:
        results = evaluate_all()
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc)) from exc
    persist_results(results)
    return results


@app.get("/api/results")
def get_latest_results() -> dict[str, Any] | None:
    if not RESULTS_PATH.exists():
        return None
    try:
        return json.loads(RESULTS_PATH.read_text(encoding="utf-8"))
    except json.JSONDecodeError:
        return None


@app.get("/api/runs")
def get_runs_history() -> list[dict[str, Any]]:
    if not HISTORY_PATH.exists():
        return []
    try:
        loaded = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
        return loaded if isinstance(loaded, list) else []
    except json.JSONDecodeError:
        return []
