import { useState } from "react";

export default function Onboarding({ onComplete, onBack }) {
  const [name, setName] = useState("");

  function submit() {
    onComplete(name);
  }

  return (
    <div className="min-h-full bg-paper grid place-items-center px-6">
      <div className="w-full max-w-md">
        <button
          onClick={onBack}
          className="font-mono text-xs text-slate hover:text-ink mb-8 transition-colors"
        >
          ← Back
        </button>

        <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal mb-3">
          One step
        </p>
        <h1 className="font-display font-600 text-3xl tracking-tight text-ink">
          What should we call you?
        </h1>
        <p className="mt-3 text-slate text-sm leading-relaxed">
          That's the whole signup. No email, no password. Everything you log
          stays in this browser.
        </p>

        <div className="mt-8">
          <input
            autoFocus
            value={name}
            onChange={(e) => setName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            placeholder="Your name"
            className="w-full border border-mist rounded-xl px-4 py-3 text-ink bg-white focus:outline-none focus:border-signal focus:ring-2 focus:ring-signal/15 transition"
          />
          <button
            onClick={submit}
            className="mt-4 w-full bg-ink text-paper py-3 rounded-xl font-500 text-sm hover:bg-signal transition-colors"
          >
            Go to my dashboard
          </button>
        </div>
      </div>
    </div>
  );
}
