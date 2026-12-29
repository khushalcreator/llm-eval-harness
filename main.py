from dotenv import load_dotenv
from rich.console import Console
from rich.table import Table

from evaluator import evaluate_all, get_active_model, persist_results

load_dotenv()


def render_results_table(results: dict, console: Console) -> None:
    table = Table(
        title=f"LLM Eval Harness Benchmark ({results['model']})",
        header_style="bold cyan",
        show_lines=True,
    )
    table.add_column("Strategy", style="bold")
    table.add_column("Category Acc", justify="right")
    table.add_column("Urgency Acc", justify="right")
    table.add_column("Exact Match", justify="right")
    table.add_column("Schema Valid", justify="right")
    table.add_column("Avg Latency (ms)", justify="right")
    table.add_column("Total Tokens", justify="right")

    winner = results["winner"]
    for name, item in results["strategies"].items():
        m = item["metrics"]
        exact_color = "green" if m["exact_match_accuracy"] >= 80 else "yellow" if m["exact_match_accuracy"] >= 60 else "red"
        label = f"{name} [bold green](Winner)[/bold green]" if name == winner else name
        table.add_row(
            label,
            f"{m['category_accuracy']:.1f}%",
            f"{m['urgency_accuracy']:.1f}%",
            f"[{exact_color}]{m['exact_match_accuracy']:.1f}%[/{exact_color}]",
            f"{m['schema_validity_rate']:.1f}%",
            f"{m['avg_latency_ms']:.1f}",
            f"{m['total_tokens']:,}",
        )

    console.print(table)


def main() -> None:
    console = Console()
    model = get_active_model()
    console.print(f"[bold cyan]Running evaluation with model:[/bold cyan] {model}")
    try:
        results = evaluate_all(model=model)
    except Exception as exc:
        console.print(f"[bold red]Evaluation failed:[/bold red] {exc}")
        raise SystemExit(1) from exc

    persist_results(results)
    render_results_table(results, console)
    console.print(f"[green]Saved REPORT.md, results.json, and updated runs_history.json (Run ID: {results['run_id']}).[/green]")


if __name__ == "__main__":
    main()
