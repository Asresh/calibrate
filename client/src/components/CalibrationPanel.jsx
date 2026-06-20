import { useState } from "react";
import { getAnalysis } from "../api.js";

export default function CalibrationPanel({ stats, decisions, aiEnabled }) {
  const [analysis, setAnalysis] = useState("");
  const [state, setState] = useState("idle"); // idle | loading | done | error | nokey

  const hasData = stats.resolvedCount > 0;

  async function runAnalysis() {
    setState("loading");
    try {
      const text = await getAnalysis(decisions, {
        accuracy: stats.accuracy,
        brier: stats.brier,
        avgConfidence: stats.avgConfidence,
      });
      setAnalysis(text);
      setState("done");
    } catch (e) {
      setState(e.message === "no_key" ? "nokey" : "error");
    }
  }

  if (!hasData) {
    return (
      <div className="border border-dashed border-mist rounded-2xl p-12 text-center">
        <p className="font-display text-xl text-ink">Nothing to score yet</p>
        <p className="mt-2 text-sm text-slate">
          Resolve a few decisions as right or wrong and your calibration appears here.
        </p>
      </div>
    );
  }

  const gap = stats.gap;
  const gapLabel =
    gap == null
      ? "—"
      : gap > 8
      ? "Overconfident"
      : gap < -8
      ? "Underconfident"
      : "Well calibrated";
  const gapColor =
    gap == null ? "text-slate" : Math.abs(gap) <= 8 ? "text-right" : "text-wrong";

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Stat label="Accuracy" value={stats.accuracy != null ? `${stats.accuracy}%` : "—"} />
        <Stat label="Avg confidence" value={stats.avgConfidence != null ? `${stats.avgConfidence}%` : "—"} />
        <Stat label="Brier score" value={stats.brier ?? "—"} hint="lower is better" />
        <Stat label="Read" value={gapLabel} valueClass={gapColor} />
      </div>

      <section className="border border-mist rounded-2xl bg-white p-6">
        <div className="flex items-baseline justify-between mb-6">
          <h3 className="font-display font-600 text-lg text-ink tracking-tight">
            Calibration curve
          </h3>
          <span className="font-mono text-xs text-slate">
            confidence bucket → actual hit rate
          </span>
        </div>
        <Curve curve={stats.curve} />
        <p className="mt-5 text-sm text-slate leading-relaxed">
          Each bar is a confidence range; its height is how often you were actually
          right in that range. The dashed diagonal is perfect calibration — bars
          above it mean overconfidence, below means underconfidence.
        </p>
      </section>

      <section className="border border-mist rounded-2xl bg-white p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display font-600 text-lg text-ink tracking-tight">
            Blind-spot analysis
          </h3>
          <button
            onClick={runAnalysis}
            disabled={state === "loading"}
            className="bg-ink text-paper px-4 py-2 rounded-full text-sm font-500 hover:bg-signal transition-colors disabled:opacity-40"
          >
            {state === "loading" ? "Analyzing…" : "Analyze my history"}
          </button>
        </div>
        <div className="text-sm leading-relaxed text-ink min-h-[4rem]">
          {state === "idle" && (
            <p className="text-slate">
              Have the AI read your resolved decisions and name the patterns in how
              your confidence breaks down.
            </p>
          )}
          {state === "loading" && (
            <p className="text-slate animate-pulse">Reading every resolved decision…</p>
          )}
          {state === "done" && <p className="whitespace-pre-wrap">{analysis}</p>}
          {state === "nokey" && (
            <p className="text-slate">
              This needs an Anthropic API key on the backend. Add one to{" "}
              <span className="font-mono text-xs">server/.env</span> and restart the
              server. Your scores above work without it.
            </p>
          )}
          {state === "error" && (
            <p className="text-wrong">
              Couldn't reach the analyzer. Is the backend running on port 8787?
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

function Stat({ label, value, hint, valueClass = "text-ink" }) {
  return (
    <div className="border border-mist rounded-xl bg-white p-4">
      <p className="font-mono text-[11px] uppercase tracking-wider text-slate">{label}</p>
      <p className={`font-display font-600 text-2xl mt-1 ${valueClass}`}>{value}</p>
      {hint && <p className="font-mono text-[10px] text-slate mt-0.5">{hint}</p>}
    </div>
  );
}

function Curve({ curve }) {
  return (
    <div className="relative h-52 flex items-end gap-3">
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
        <line x1="0" y1="100%" x2="100%" y2="0" stroke="#cdd2dd" strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>
      {curve.map((b, i) => (
        <div key={i} className="flex-1 flex flex-col items-center justify-end gap-2 z-10 h-full">
          <div className="w-full flex-1 flex items-end">
            {b.hitRate == null ? (
              <div className="w-full rounded-t-md border border-dashed border-mist h-2 self-end opacity-50" />
            ) : (
              <div
                className="w-full rounded-t-md bg-signal/85 relative group"
                style={{ height: `${Math.max(b.hitRate, 3)}%` }}
              >
                <span className="absolute -top-5 left-1/2 -translate-x-1/2 font-mono text-[10px] text-ink">
                  {b.hitRate}%
                </span>
              </div>
            )}
          </div>
          <span className="font-mono text-[10px] text-slate text-center leading-tight">
            {b.label}
            <br />
            <span className="text-slate/70">n={b.count}</span>
          </span>
        </div>
      ))}
    </div>
  );
}
