export default function Landing({ onStart }) {
  return (
    <div className="min-h-full bg-paper">
      <header className="max-w-5xl mx-auto px-6 pt-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Logo />
          <span className="font-display font-600 text-lg tracking-tight">Calibrate</span>
        </div>
        <button
          onClick={onStart}
          className="text-sm font-500 text-slate hover:text-ink transition-colors"
        >
          Start →
        </button>
      </header>

      <main className="max-w-5xl mx-auto px-6">
        <section className="pt-20 pb-16 md:pt-28 md:pb-24">
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-signal mb-6">
            Decision journal · calibration coach
          </p>
          <h1 className="font-display font-600 text-ink text-4xl md:text-6xl leading-[1.05] tracking-tight max-w-3xl">
            Find out whether your{" "}
            <span className="italic">confidence</span> matches reality.
          </h1>
          <p className="mt-6 text-lg text-slate max-w-xl leading-relaxed">
            Log each decision with how sure you are. Resolve it when you know the
            outcome. Calibrate scores the gap between your confidence and your
            results — and coaches your next call using your own track record.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-4">
            <button
              onClick={onStart}
              className="bg-ink text-paper px-6 py-3 rounded-full font-500 text-sm hover:bg-signal transition-colors"
            >
              Start logging decisions
            </button>
            <span className="font-mono text-xs text-slate">
              No account. Stays on your device.
            </span>
          </div>
        </section>

        {/* The signature element: a tiny live calibration curve illustration */}
        <section className="pb-24">
          <div className="border border-mist rounded-2xl bg-white p-8 md:p-10 max-w-3xl">
            <div className="flex items-baseline justify-between mb-6">
              <span className="font-mono text-xs uppercase tracking-wider text-slate">
                Your calibration, illustrated
              </span>
              <span className="font-mono text-xs text-slate">confidence vs. reality</span>
            </div>
            <CurveDemo />
            <p className="mt-6 text-sm text-slate leading-relaxed">
              A perfectly calibrated person is right about 70% of the time when
              they say they're 70% sure. The diagonal is perfect; the bars are a
              sample read. Most people sit above it — overconfident.
            </p>
          </div>
        </section>
      </main>

      <footer className="border-t border-mist">
        <div className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between font-mono text-xs text-slate">
          <span>Calibrate</span>
          <span>Right ↔ Wrong, measured.</span>
        </div>
      </footer>
    </div>
  );
}

function Logo() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden="true">
      <circle cx="11" cy="11" r="10" stroke="#13141a" strokeWidth="1.5" />
      <path d="M3 19L19 3" stroke="#2f5bff" strokeWidth="1.5" strokeLinecap="round" />
      <circle cx="7" cy="14" r="1.6" fill="#0f9d6b" />
      <circle cx="14" cy="6" r="1.6" fill="#e0533d" />
    </svg>
  );
}

function CurveDemo() {
  const sample = [
    { label: "20%", you: 35 },
    { label: "40%", you: 52 },
    { label: "60%", you: 58 },
    { label: "80%", you: 71 },
    { label: "100%", you: 84 },
  ];
  return (
    <div className="relative h-44 flex items-end gap-3">
      {/* perfect-calibration diagonal */}
      <svg className="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none">
        <line x1="0" y1="100%" x2="100%" y2="0" stroke="#cdd2dd" strokeWidth="1.5" strokeDasharray="4 4" />
      </svg>
      {sample.map((s, i) => (
        <div key={i} className="flex-1 flex flex-col items-center gap-2 z-10">
          <div
            className="w-full rounded-t-md bg-signal/85"
            style={{ height: `${s.you}%` }}
          />
          <span className="font-mono text-[10px] text-slate">{s.label}</span>
        </div>
      ))}
    </div>
  );
}
