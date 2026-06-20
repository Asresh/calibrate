import { useState } from "react";
import { getCoaching } from "../api.js";

const CATEGORIES = ["Career", "Money", "Health", "Relationships", "Product", "Other"];

export default function DecisionForm({ onAdd, history, aiEnabled }) {
  const [title, setTitle] = useState("");
  const [reasoning, setReasoning] = useState("");
  const [prediction, setPrediction] = useState("");
  const [confidence, setConfidence] = useState(50);
  const [category, setCategory] = useState("Career");
  const [reversible, setReversible] = useState("Reversible");

  const [coaching, setCoaching] = useState("");
  const [coachState, setCoachState] = useState("idle"); // idle | loading | done | error | nokey

  const valid = title.trim().length > 1;

  function buildDecision() {
    return { title: title.trim(), reasoning, prediction, confidence, category, reversible };
  }

  async function coach() {
    if (!valid) return;
    setCoachState("loading");
    setCoaching("");
    try {
      const text = await getCoaching(buildDecision(), history);
      setCoaching(text);
      setCoachState("done");
    } catch (e) {
      setCoachState(e.message === "no_key" ? "nokey" : "error");
    }
  }

  function submit() {
    if (!valid) return;
    onAdd(buildDecision());
    reset();
  }

  function reset() {
    setTitle("");
    setReasoning("");
    setPrediction("");
    setConfidence(50);
    setCategory("Career");
    setReversible("Reversible");
    setCoaching("");
    setCoachState("idle");
  }

  return (
    <div className="grid md:grid-cols-5 gap-8">
      <div className="md:col-span-3">
        <h2 className="font-display font-600 text-2xl tracking-tight text-ink">
          Log a decision
        </h2>
        <p className="mt-2 text-sm text-slate">
          Capture it as a forecast: what you're deciding, what you predict, and how
          sure you are.
        </p>

        <div className="mt-6 space-y-5">
          <Field label="What are you deciding?">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Take the offer at company X"
              className="input"
            />
          </Field>

          <Field label="Your reasoning">
            <textarea
              value={reasoning}
              onChange={(e) => setReasoning(e.target.value)}
              rows={3}
              placeholder="Why you're leaning this way…"
              className="input resize-none"
            />
          </Field>

          <Field label="What do you predict will happen?">
            <input
              value={prediction}
              onChange={(e) => setPrediction(e.target.value)}
              placeholder="e.g. I'll be happier and better paid within 6 months"
              className="input"
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label="Category">
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input"
              >
                {CATEGORIES.map((c) => (
                  <option key={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Reversibility">
              <select
                value={reversible}
                onChange={(e) => setReversible(e.target.value)}
                className="input"
              >
                <option>Reversible</option>
                <option>Hard to reverse</option>
                <option>Irreversible</option>
              </select>
            </Field>
          </div>

          <Field label={`How confident are you that you're right?  —  ${confidence}%`}>
            <input
              type="range"
              min="0"
              max="100"
              value={confidence}
              onChange={(e) => setConfidence(Number(e.target.value))}
              className="conf w-full"
              style={{ "--p": `${confidence}%` }}
            />
          </Field>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              onClick={submit}
              disabled={!valid}
              className="bg-ink text-paper px-5 py-2.5 rounded-full font-500 text-sm hover:bg-signal transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Save decision
            </button>
            <button
              onClick={coach}
              disabled={!valid || coachState === "loading"}
              className="border border-mist text-ink px-5 py-2.5 rounded-full font-500 text-sm hover:border-signal transition-colors disabled:opacity-40"
            >
              {coachState === "loading" ? "Thinking…" : "Coach me first"}
            </button>
          </div>
        </div>
      </div>

      <aside className="md:col-span-2">
        <div className="border border-mist rounded-2xl bg-white p-5 sticky top-28">
          <span className="font-mono text-xs uppercase tracking-wider text-slate">
            AI coach
          </span>
          <div className="mt-3 text-sm leading-relaxed text-ink min-h-[6rem]">
            {coachState === "idle" && (
              <p className="text-slate">
                Hit <span className="text-ink font-500">Coach me first</span> to get
                a read on your confidence and blind spots — based on how you've done
                on similar decisions.
              </p>
            )}
            {coachState === "loading" && (
              <p className="text-slate animate-pulse">Reading your track record…</p>
            )}
            {coachState === "done" && <p className="whitespace-pre-wrap">{coaching}</p>}
            {coachState === "nokey" && (
              <p className="text-slate">
                AI coaching needs an Anthropic API key on the backend. Add one to{" "}
                <span className="font-mono text-xs">server/.env</span> to enable it.
                Logging and scoring still work without it.
              </p>
            )}
            {coachState === "error" && (
              <p className="text-wrong">
                Couldn't reach the coach. Is the backend running on port 8787?
              </p>
            )}
          </div>
        </div>
      </aside>

      <style>{`
        .input {
          width: 100%;
          border: 1px solid #eef0f4;
          border-radius: 0.75rem;
          padding: 0.625rem 0.75rem;
          background: #fff;
          color: #13141a;
          font-size: 0.9rem;
          transition: border-color .15s, box-shadow .15s;
        }
        .input:focus {
          outline: none;
          border-color: #2f5bff;
          box-shadow: 0 0 0 3px rgba(47,91,255,.12);
        }
      `}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="block text-xs font-500 text-slate mb-1.5">{label}</span>
      {children}
    </label>
  );
}
