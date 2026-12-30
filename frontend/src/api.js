const API_BASE = "http://localhost:8000/api";

async function request(path, { headers, ...options } = {}) {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...headers,
    },
    ...options,
  });

  if (!response.ok) {
    let detail = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      if (payload && payload.detail) {
        detail = typeof payload.detail === "string" ? payload.detail : JSON.stringify(payload.detail);
      }
    } catch {
      detail = response.statusText || detail;
    }
    throw new Error(detail);
  }

  return response.json();
}

export const api = {
  getConfig: () => request("/config"),
  getPrompts: () => request("/prompts"),
  savePrompts: (prompts) =>
    request("/prompts", {
      method: "PUT",
      body: JSON.stringify(prompts),
    }),
  getDataset: () => request("/dataset"),
  addDatasetCase: (testCase) =>
    request("/dataset", {
      method: "POST",
      body: JSON.stringify(testCase),
    }),
  deleteDatasetCase: (caseId) =>
    request(`/dataset/${encodeURIComponent(caseId)}`, {
      method: "DELETE",
    }),
  runEvaluation: (token) =>
    request("/run", {
      method: "POST",
      headers: { "X-Eval-Run-Token": token },
    }),
  getResults: () => request("/results"),
  getRuns: () => request("/runs"),
};
