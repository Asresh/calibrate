const BASE = import.meta.env.VITE_API_URL || "http://localhost:8787";

export async function checkHealth() {
  try {
    const res = await fetch(`${BASE}/api/health`);
    if (!res.ok) return { ok: false, ai: false };
    return await res.json();
  } catch {
    return { ok: false, ai: false };
  }
}

export async function getCoaching(decision, history) {
  const res = await fetch(`${BASE}/api/coach`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ decision, history }),
  });
  if (res.status === 503) throw new Error("no_key");
  if (!res.ok) throw new Error("coach_failed");
  const data = await res.json();
  return data.coaching;
}

export async function getAnalysis(history, stats) {
  const res = await fetch(`${BASE}/api/analyze`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ history, stats }),
  });
  if (res.status === 503) throw new Error("no_key");
  if (!res.ok) throw new Error("analyze_failed");
  const data = await res.json();
  return data.analysis;
}
