import json
import math
import os
import re
import time
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

import yaml
from google import genai
from google.genai import types
from pydantic import ValidationError

from schemas import TicketClassification

BASE_DIR = Path(__file__).resolve().parent
PROMPTS_PATH = BASE_DIR / "prompts.yaml"
DATASET_PATH = BASE_DIR / "dataset.jsonl"
REPORT_PATH = BASE_DIR / "REPORT.md"
RESULTS_PATH = BASE_DIR / "results.json"
HISTORY_PATH = BASE_DIR / "runs_history.json"
DEFAULT_MODEL = "gemini-3.5-flash-lite"
MAX_RETRIES = 3
BASE_RETRY_DELAY = 2.0


def get_active_model() -> str:
    return os.getenv("GEMINI_MODEL", DEFAULT_MODEL).strip() or DEFAULT_MODEL


def load_prompts(path: Path = PROMPTS_PATH) -> dict[str, dict[str, str]]:
    if not path.exists():
        return {}
    raw = yaml.safe_load(path.read_text(encoding="utf-8")) or {}
    normalized: dict[str, dict[str, str]] = {}
    for key, value in raw.items():
        if isinstance(value, str):
            normalized[key] = {
                "label": key.replace("_", " ").title(),
                "description": "",
                "template": value,
            }
        elif isinstance(value, dict):
            normalized[key] = {
                "label": str(value.get("label") or key.replace("_", " ").title()),
                "description": str(value.get("description") or ""),
                "template": str(value.get("template") or ""),
            }
    return normalized


def save_prompts(prompts: dict[str, dict[str, str]], path: Path = PROMPTS_PATH) -> None:
    path.write_text(
        yaml.safe_dump(prompts, sort_keys=False, allow_unicode=True),
        encoding="utf-8",
    )


def load_dataset(path: Path = DATASET_PATH) -> list[dict[str, Any]]:
    if not path.exists():
        return []
    cases: list[dict[str, Any]] = []
    for line in path.read_text(encoding="utf-8").splitlines():
        stripped = line.strip()
        if not stripped:
            continue
        cases.append(json.loads(stripped))
    return cases


def save_dataset(cases: list[dict[str, Any]], path: Path = DATASET_PATH) -> None:
    lines = [json.dumps(case, ensure_ascii=False) for case in cases]
    content = "\n".join(lines) + ("\n" if lines else "")
    path.write_text(content, encoding="utf-8")


def _render_prompt(template: str, input_text: str) -> str:
    if "{input_text}" in template:
        # Keep escaped braces used by existing prompts without evaluating format fields.
        replacements = {"{{": "{", "}}": "}", "{input_text}": input_text}
        return re.sub(r"\{\{|\}\}|\{input_text\}", lambda match: replacements[match[0]], template)
    return f"{template.rstrip()}\n\nEmail:\n{input_text}"


def _extract_tokens(response: Any) -> tuple[int, int]:
    usage = getattr(response, "usage_metadata", None)
    if usage is None:
        return 0, 0
    input_tokens = int(getattr(usage, "prompt_token_count", 0) or 0)
    output_tokens = int(getattr(usage, "candidates_token_count", 0) or 0)
    return input_tokens, output_tokens


def _percentile(values: list[float], pct: float) -> float:
    if not values:
        return 0.0
    ordered = sorted(values)
    index = max(0, min(len(ordered) - 1, math.ceil((pct / 100.0) * len(ordered)) - 1))
    return round(ordered[index], 1)


def _call_gemini(
    client: genai.Client,
    model: str,
    prompt: str,
) -> dict[str, Any]:
    last_error = ""
    for attempt in range(1, MAX_RETRIES + 1):
        start = time.perf_counter()
        try:
            response = client.models.generate_content(
                model=model,
                contents=prompt,
                config=types.GenerateContentConfig(
                    response_mime_type="application/json",
                    response_schema=TicketClassification,
                    temperature=0.0,
                ),
            )
            latency_ms = round((time.perf_counter() - start) * 1000.0, 1)
            input_tokens, output_tokens = _extract_tokens(response)
            raw_text = (getattr(response, "text", None) or "").strip()
            try:
                parsed = TicketClassification.model_validate_json(raw_text)
                return {
                    "schema_valid": True,
                    "prediction": parsed.model_dump(),
                    "raw_output": raw_text,
                    "error": None,
                    "latency_ms": latency_ms,
                    "input_tokens": input_tokens,
                    "output_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens,
                }
            except (ValidationError, ValueError, json.JSONDecodeError) as exc:
                return {
                    "schema_valid": False,
                    "prediction": None,
                    "raw_output": raw_text,
                    "error": f"Schema validation error: {exc}",
                    "latency_ms": latency_ms,
                    "input_tokens": input_tokens,
                    "output_tokens": output_tokens,
                    "total_tokens": input_tokens + output_tokens,
                }
        except Exception as exc:
            last_error = str(exc)
            message = last_error.lower()
            is_rate_limit = "429" in message or "quota" in message or "rate" in message
            is_transient = is_rate_limit or "503" in message or "timeout" in message or "unavailable" in message
            if attempt < MAX_RETRIES and is_transient:
                time.sleep(BASE_RETRY_DELAY * attempt)
                continue
            latency_ms = round((time.perf_counter() - start) * 1000.0, 1)
            return {
                "schema_valid": False,
                "prediction": None,
                "raw_output": "",
                "error": last_error,
                "latency_ms": latency_ms,
                "input_tokens": 0,
                "output_tokens": 0,
                "total_tokens": 0,
            }

    return {
        "schema_valid": False,
        "prediction": None,
        "raw_output": "",
        "error": last_error or "Unknown API error",
        "latency_ms": 0.0,
        "input_tokens": 0,
        "output_tokens": 0,
        "total_tokens": 0,
    }


def evaluate_all(
    api_key: str | None = None,
    model: str | None = None,
    prompts: dict[str, dict[str, str]] | None = None,
    dataset: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    resolved_key = (api_key or os.getenv("GEMINI_API_KEY") or "").strip()
    if not resolved_key:
        raise ValueError("GEMINI_API_KEY is missing. Add it to your .env file before running an evaluation.")

    resolved_model = (model or get_active_model()).strip()
    loaded_prompts = prompts if prompts is not None else load_prompts()
    loaded_dataset = dataset if dataset is not None else load_dataset()

    if not loaded_prompts:
        raise ValueError("No prompt strategies found in prompts.yaml.")
    if not loaded_dataset:
        raise ValueError("No test cases found in dataset.jsonl.")

    client = genai.Client(api_key=resolved_key)
    strategy_results: dict[str, Any] = {}
    all_latencies: list[float] = []
    grand_total_tokens = 0
    grand_input_tokens = 0
    grand_output_tokens = 0
    case_map: dict[str, dict[str, Any]] = {
        case["id"]: {
            "id": case["id"],
            "input_text": case["input_text"],
            "expected": case["expected"],
            "predictions": {},
            "all_matched": True,
        }
        for case in loaded_dataset
    }

    for strategy_name, strategy_meta in loaded_prompts.items():
        template = strategy_meta["template"]
        case_outcomes: list[dict[str, Any]] = []
        latencies: list[float] = []
        cat_hits = 0
        urg_hits = 0
        exact_hits = 0
        valid_hits = 0
        input_sum = 0
        output_sum = 0

        for case in loaded_dataset:
            prompt_text = _render_prompt(template, case["input_text"])
            call_res = _call_gemini(client, resolved_model, prompt_text)
            prediction = call_res["prediction"]
            expected = case["expected"]

            category_match = bool(prediction and prediction["category"] == expected["category"])
            urgency_match = bool(prediction and prediction["urgency"] == expected["urgency"])
            exact_match = category_match and urgency_match

            if call_res["schema_valid"]:
                valid_hits += 1
            if category_match:
                cat_hits += 1
            if urgency_match:
                urg_hits += 1
            if exact_match:
                exact_hits += 1

            latencies.append(call_res["latency_ms"])
            all_latencies.append(call_res["latency_ms"])
            input_sum += call_res["input_tokens"]
            output_sum += call_res["output_tokens"]

            outcome = {
                "id": case["id"],
                "input_text": case["input_text"],
                "expected": expected,
                "predicted": prediction,
                "raw_output": call_res["raw_output"],
                "schema_valid": call_res["schema_valid"],
                "category_match": category_match,
                "urgency_match": urgency_match,
                "exact_match": exact_match,
                "latency_ms": call_res["latency_ms"],
                "input_tokens": call_res["input_tokens"],
                "output_tokens": call_res["output_tokens"],
                "total_tokens": call_res["total_tokens"],
                "error": call_res["error"],
            }
            case_outcomes.append(outcome)
            case_map[case["id"]]["predictions"][strategy_name] = outcome
            if not exact_match:
                case_map[case["id"]]["all_matched"] = False

        total_cases = len(loaded_dataset)
        total_tokens = input_sum + output_sum
        grand_input_tokens += input_sum
        grand_output_tokens += output_sum
        grand_total_tokens += total_tokens

        strategy_results[strategy_name] = {
            "name": strategy_name,
            "label": strategy_meta.get("label", strategy_name),
            "description": strategy_meta.get("description", ""),
            "metrics": {
                "category_accuracy": round((cat_hits / total_cases) * 100.0, 1),
                "urgency_accuracy": round((urg_hits / total_cases) * 100.0, 1),
                "exact_match_accuracy": round((exact_hits / total_cases) * 100.0, 1),
                "schema_validity_rate": round((valid_hits / total_cases) * 100.0, 1),
                "avg_latency_ms": round(sum(latencies) / total_cases, 1) if total_cases else 0.0,
                "p95_latency_ms": _percentile(latencies, 95.0),
                "total_tokens": total_tokens,
                "total_input_tokens": input_sum,
                "total_output_tokens": output_sum,
                "exact_matches": exact_hits,
                "total_cases": total_cases,
            },
            "cases": case_outcomes,
        }

    ranked = sorted(
        strategy_results.values(),
        key=lambda item: (
            item["metrics"]["exact_match_accuracy"],
            item["metrics"]["category_accuracy"] + item["metrics"]["urgency_accuracy"],
            -item["metrics"]["avg_latency_ms"],
        ),
        reverse=True,
    )
    winner_name = ranked[0]["name"]
    winner_metrics = ranked[0]["metrics"]

    runner_up_exact = ranked[1]["metrics"]["exact_match_accuracy"] if len(ranked) > 1 else winner_metrics["exact_match_accuracy"]
    exact_delta = round(winner_metrics["exact_match_accuracy"] - runner_up_exact, 1)

    timestamp = datetime.now(timezone.utc).isoformat()
    run_id = f"eval-{datetime.now(timezone.utc).strftime('%Y%m%d-%H%M%S')}-{uuid.uuid4().hex[:6]}"

    return {
        "run_id": run_id,
        "timestamp": timestamp,
        "model": resolved_model,
        "dataset_count": len(loaded_dataset),
        "strategy_count": len(loaded_prompts),
        "winner": winner_name,
        "summary": {
            "best_strategy": winner_name,
            "best_strategy_label": strategy_results[winner_name]["label"],
            "top_exact_match": winner_metrics["exact_match_accuracy"],
            "exact_match_delta": exact_delta,
            "exact_matches": winner_metrics["exact_matches"],
            "total_cases": len(loaded_dataset),
            "avg_latency_ms": round(sum(all_latencies) / len(all_latencies), 1) if all_latencies else 0.0,
            "p95_latency_ms": _percentile(all_latencies, 95.0),
            "total_tokens": grand_total_tokens,
            "total_input_tokens": grand_input_tokens,
            "total_output_tokens": grand_output_tokens,
            "total_evaluations": len(all_latencies),
        },
        "strategies": strategy_results,
        "cases_comparison": list(case_map.values()),
    }


def generate_markdown_report(results: dict[str, Any]) -> str:
    summary = results["summary"]
    lines = [
        "# LLM Eval Harness Report",
        "",
        f"- **Run ID:** `{results['run_id']}`",
        f"- **Timestamp (UTC):** `{results['timestamp']}`",
        f"- **Model:** `{results['model']}`",
        f"- **Dataset Size:** {results['dataset_count']} support tickets",
        f"- **Winning Strategy:** `{summary['best_strategy']}` ({summary['top_exact_match']:.1f}% Exact Match)",
        "",
        "## Strategy Comparison",
        "",
        "| Strategy | Category Acc | Urgency Acc | Exact Match | Schema Valid | Avg Latency (ms) | Total Tokens |",
        "| :--- | ---: | ---: | ---: | ---: | ---: | ---: |",
    ]
    for name, item in results["strategies"].items():
        m = item["metrics"]
        lines.append(
            f"| `{name}` | {m['category_accuracy']:.1f}% | {m['urgency_accuracy']:.1f}% | "
            f"{m['exact_match_accuracy']:.1f}% | {m['schema_validity_rate']:.1f}% | "
            f"{m['avg_latency_ms']:.1f} | {m['total_tokens']:,} |"
        )

    lines.extend(["", "## Mismatches", ""])
    mismatch_count = 0
    for row in results["cases_comparison"]:
        if row["all_matched"]:
            continue
        mismatch_count += 1
        exp = row["expected"]
        lines.append(f"### `{row['id']}` — Expected `{exp['category']} / {exp['urgency']}`")
        lines.append("")
        lines.append(f"> {row['input_text']}")
        lines.append("")
        for sname, outcome in row["predictions"].items():
            if outcome["exact_match"]:
                continue
            pred = outcome["predicted"]
            if pred:
                lines.append(f"- **`{sname}`**: predicted `{pred['category']} / {pred['urgency']}`")
            else:
                lines.append(f"- **`{sname}`**: error — `{outcome['error']}`")
        lines.append("")

    if mismatch_count == 0:
        lines.append("All strategies achieved exact matches across every test case.")
        lines.append("")

    return "\n".join(lines)


def persist_results(results: dict[str, Any]) -> None:
    REPORT_PATH.write_text(generate_markdown_report(results), encoding="utf-8")
    RESULTS_PATH.write_text(json.dumps(results, indent=2), encoding="utf-8")
    history: list[dict[str, Any]] = []
    if HISTORY_PATH.exists():
        try:
            loaded = json.loads(HISTORY_PATH.read_text(encoding="utf-8"))
            if isinstance(loaded, list):
                history = loaded
        except json.JSONDecodeError:
            history = []
    history.insert(0, results)
    HISTORY_PATH.write_text(json.dumps(history, indent=2), encoding="utf-8")
