# LLM Eval Harness Report

- **Run ID:** `eval-20261229-160646-4826b2`
- **Timestamp (UTC):** `2026-12-29T16:06:46.387622+00:00`
- **Model:** `gemini-3.5-flash-lite`
- **Dataset Size:** 10 support tickets
- **Winning Strategy:** `zero_shot` (80.0% Exact Match)

## Strategy Comparison

| Strategy | Category Acc | Urgency Acc | Exact Match | Schema Valid | Avg Latency (ms) | Total Tokens |
| :--- | ---: | ---: | ---: | ---: | ---: | ---: |
| `zero_shot` | 90.0% | 90.0% | 80.0% | 100.0% | 5359.6 | 1,453 |
| `few_shot` | 90.0% | 80.0% | 70.0% | 100.0% | 5258.0 | 3,610 |
| `chain_of_thought` | 60.0% | 50.0% | 50.0% | 60.0% | 1496.2 | 1,921 |

## Mismatches

### `case_03` — Expected `account / medium`

> Two former employees are still showing up as active members in our org directory after we deactivated their emails. Could you remove them before next month's renewal?

- **`few_shot`**: predicted `account / low`

### `case_04` — Expected `feature_request / low`

> Our analytics team keeps hitting the 10,000-row cap on CSV exports. Are there any plans to increase that limit or add Parquet export support?

- **`chain_of_thought`**: error — `429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 15, model: gemini-3.5-flash-lite, description: Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 43.994758324s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', 'quotaDimensions': {'model': 'gemini-3.5-flash-lite', 'location': 'global'}, 'quotaValue': '15'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '43s'}]}}`

### `case_05` — Expected `billing / medium`

> We received an invoice charging $1,240 instead of our negotiated $980 nonprofit rate. Please issue a corrected invoice so finance can process it next week.

- **`chain_of_thought`**: error — `429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 15, model: gemini-3.5-flash-lite, description: Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 37.150976103s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.5-flash-lite'}, 'quotaValue': '15'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '37s'}]}}`

### `case_06` — Expected `account / high`

> After turning on mandatory 2FA for our workspace, our on-call engineer is locked out because his authenticator device was wiped. Can you issue a temporary recovery code?

- **`chain_of_thought`**: error — `429 RESOURCE_EXHAUSTED. {'error': {'code': 429, 'message': 'You exceeded your current quota, please check your plan and billing details. For more information on this error, head to: https://aistudio.google.com/docs/rate-limits. To monitor your current usage, head to: https://aistudio.google.com/rate-limit. \n* Quota exceeded for metric: generativelanguage.googleapis.com/generate_content_free_tier_requests, limit: 15, model: gemini-3.5-flash-lite, description: Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.\nPlease retry in 30.466576359s.', 'status': 'RESOURCE_EXHAUSTED', 'details': [{'@type': 'type.googleapis.com/google.rpc.Help', 'links': [{'description': 'Learn more about Gemini API quotas', 'url': 'https://aistudio.google.com/docs/rate-limits'}]}, {'@type': 'type.googleapis.com/google.rpc.QuotaFailure', 'violations': [{'description': 'Generate content requests per minute limit exceeded on Free Tier. See https://aistudio.google.com/docs/rate-limits.', 'quotaMetric': 'generativelanguage.googleapis.com/generate_content_free_tier_requests', 'quotaId': 'GenerateRequestsPerMinutePerProjectPerModel-FreeTier', 'quotaDimensions': {'location': 'global', 'model': 'gemini-3.5-flash-lite'}, 'quotaValue': '15'}]}, {'@type': 'type.googleapis.com/google.rpc.RetryInfo', 'retryDelay': '30s'}]}}`

### `case_07` — Expected `technical / medium`

> Our Python client v4.1.0 occasionally raises a TimeoutError on bulk uploads larger than 20 MB. Retrying once usually succeeds, but it's slowing down our nightly ETL job.

- **`chain_of_thought`**: error — `503 UNAVAILABLE. {'error': {'code': 503, 'message': 'This model is currently experiencing high demand. Spikes in demand are usually temporary. Please try again later.', 'status': 'UNAVAILABLE'}}`

### `case_08` — Expected `feature_request / medium`

> Could you add a native Microsoft Teams integration that posts failed deployment alerts directly into a chosen channel?

- **`zero_shot`**: predicted `feature_request / low`
- **`few_shot`**: predicted `feature_request / low`
- **`chain_of_thought`**: predicted `feature_request / low`

### `case_10` — Expected `account / low`

> Where in the admin portal can I find the current IP allowlist so we can verify it matches our office firewall rules?

- **`zero_shot`**: predicted `technical / low`
- **`few_shot`**: predicted `technical / low`
