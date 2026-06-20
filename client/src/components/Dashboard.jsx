import { useMemo, useState } from "react";
import DecisionForm from "./DecisionForm.jsx";
import DecisionList from "./DecisionList.jsx";
import CalibrationPanel from "./CalibrationPanel.jsx";
import { buildStats } from "../calibration.js";
import { newId } from "../storage.js";

export default function Dashboard({ user, decisions, onChange, aiEnabled, onReset }) {
  const [tab, setTab] = useState("log"); // log | open | calibrate
  const stats = useMemo(() => buildStats(decisions), [decisions]);

  const open = decisions.filter((d) => d.status === "open");
  const resolved = decisions.filter((d) => d.status === "resolved");

  function addDecision(d) {
    const entry = {
      id: newId(),
      ...d,
      status: "open",
      correct: null,
      resolutionNote: "",
      createdAt: Date.now(),
      resolvedAt: null,
    };
    onChange([entry, ...decisions]);
    setTab("open");
  }

  function resolveDecision(id, correct, note) {
    onChange(
      decisions.map((d) =>
        d.id === id
          ? { ...d, status: "resolved", correct, resolutionNote: note, resolvedAt: Date.now() }
          : d
      )
    );
  }

  function deleteDecision(id) {
    onChange(decisions.filter((d) => d.id !== id));
  }

  const tabs = [
    { id: "log", label: "Log" },
    { id: "open", label: `Open (${open.length})` },
    { id: "calibrate", label: "Calibration" },
  ];

  return (
    <div className="min-h-full bg-paper">
      <header className="border-b border-mist bg-paper/90 backdrop-blur sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="font-display font-600 tracking-tight">Calibrate</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="hidden sm:inline font-mono text-xs text-slate">
              Hi, {user.name}
            </span>
            <button
              onClick={onReset}
              className="font-mono text-xs text-slate hover:text-wrong transition-colors"
              title="Sign out (your data stays on this device)"
            >
              Sign out
            </button>
          </div>
        </div>

        <div className="max-w-5xl mx-auto px-6">
          <nav className="flex gap-1 -mb-px">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`px-4 py-3 text-sm font-500 border-b-2 transition-colors ${
                  tab === t.id
                    ? "border-signal text-ink"
                    : "border-transparent text-slate hover:text-ink"
                }`}
              >
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {tab === "log" && (
          <DecisionForm
            onAdd={addDecision}
            history={decisions}
            aiEnabled={aiEnabled}
          />
        )}
        {tab === "open" && (
          <DecisionList
            open={open}
            resolved={resolved}
            onResolve={resolveDecision}
            onDelete={deleteDecision}
          />
        )}
        {tab === "calibrate" && (
          <CalibrationPanel stats={stats} decisions={decisions} aiEnabled={aiEnabled} />
        )}
      </main>
    </div>
  );
}

function Logo() {
  return (
    <svg width="20" height="20" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="10" stroke="#13141a" strokeWidth="1.5" />
      <path d="M3 19L19 3" stroke="#2f5bff" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7" cy="14" r="1.6" fill="#0f9d6b" />
      <circle cx="14" cy="6" r="1.6" fill="#e0533d" />
    </svg>
  );
}
