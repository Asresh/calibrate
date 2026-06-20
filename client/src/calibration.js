// Pure functions for scoring a user's forecasting calibration.

export function resolvedDecisions(decisions) {
  return decisions.filter((d) => d.status === "resolved");
}

// Brier score: mean squared error between the probability assigned to the
// outcome that occurred and 1. Lower is better; 0 is perfect.
// We treat "confidence" as the probability the user assigned to being RIGHT.
export function brierScore(decisions) {
  const r = resolvedDecisions(decisions);
  if (!r.length) return null;
  const sum = r.reduce((acc, d) => {
    const p = d.confidence / 100; // probability they assigned to being right
    const outcome = d.correct ? 1 : 0;
    return acc + (p - outcome) ** 2;
  }, 0);
  return +(sum / r.length).toFixed(3);
}

export function accuracy(decisions) {
  const r = resolvedDecisions(decisions);
  if (!r.length) return null;
  const right = r.filter((d) => d.correct).length;
  return Math.round((right / r.length) * 100);
}

export function avgConfidence(decisions) {
  const r = resolvedDecisions(decisions);
  if (!r.length) return null;
  return Math.round(r.reduce((a, d) => a + d.confidence, 0) / r.length);
}

// Positive => overconfident (avg confidence exceeds hit rate).
export function confidenceGap(decisions) {
  const a = accuracy(decisions);
  const c = avgConfidence(decisions);
  if (a == null || c == null) return null;
  return c - a;
}

// Group resolved decisions into confidence buckets and compare
// stated confidence vs. actual hit rate per bucket.
export function calibrationCurve(decisions) {
  const r = resolvedDecisions(decisions);
  const buckets = [
    { label: "0–20%", lo: 0, hi: 20 },
    { label: "20–40%", lo: 20, hi: 40 },
    { label: "40–60%", lo: 40, hi: 60 },
    { label: "60–80%", lo: 60, hi: 80 },
    { label: "80–100%", lo: 80, hi: 101 },
  ];
  return buckets.map((b) => {
    const items = r.filter((d) => d.confidence >= b.lo && d.confidence < b.hi);
    const hitRate = items.length
      ? Math.round((items.filter((d) => d.correct).length / items.length) * 100)
      : null;
    const mid = (b.lo + Math.min(b.hi, 100)) / 2;
    return { ...b, count: items.length, hitRate, mid };
  });
}

export function buildStats(decisions) {
  return {
    accuracy: accuracy(decisions),
    brier: brierScore(decisions),
    avgConfidence: avgConfidence(decisions),
    gap: confidenceGap(decisions),
    curve: calibrationCurve(decisions),
    resolvedCount: resolvedDecisions(decisions).length,
  };
}
