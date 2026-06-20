import { useState } from "react";

export default function DecisionList({ open, resolved, onResolve, onDelete }) {
  if (open.length === 0 && resolved.length === 0) {
    return (
      <div className="border border-dashed border-mist rounded-2xl p-12 text-center">
        <p className="font-display text-xl text-ink">No decisions yet</p>
        <p className="mt-2 text-sm text-slate">
          Head to <span className="font-500 text-ink">Log</span> and record your first
          one. Calibration unlocks once you resolve a few.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-10">
      <section>
        <h2 className="font-display font-600 text-xl tracking-tight text-ink mb-4">
          Open decisions
        </h2>
        {open.length === 0 ? (
          <p className="text-sm text-slate">Nothing open. All caught up.</p>
        ) : (
          <div className="space-y-3">
            {open.map((d) => (
              <OpenCard key={d.id} d={d} onResolve={onResolve} onDelete={onDelete} />
            ))}
          </div>
        )}
      </section>

      {resolved.length > 0 && (
        <section>
          <h2 className="font-display font-600 text-xl tracking-tight text-ink mb-4">
            Resolved
          </h2>
          <div className="space-y-3">
            {resolved.map((d) => (
              <ResolvedCard key={d.id} d={d} onDelete={onDelete} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function Meta({ d }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      <Chip>{d.category}</Chip>
      <Chip>{d.reversible}</Chip>
      <Chip accent>{d.confidence}% sure</Chip>
    </div>
  );
}

function OpenCard({ d, onResolve, onDelete }) {
  const [note, setNote] = useState("");
  const [resolving, setResolving] = useState(false);

  return (
    <div className="border border-mist rounded-2xl bg-white p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="font-500 text-ink">{d.title}</p>
          {d.prediction && (
            <p className="text-sm text-slate mt-1">Predicts: {d.prediction}</p>
          )}
          <Meta d={d} />
        </div>
        <button
          onClick={() => onDelete(d.id)}
          className="font-mono text-xs text-slate hover:text-wrong shrink-0"
        >
          delete
        </button>
      </div>

      {!resolving ? (
        <button
          onClick={() => setResolving(true)}
          className="mt-4 text-sm font-500 text-signal hover:underline"
        >
          Resolve this →
        </button>
      ) : (
        <div className="mt-4 border-t border-mist pt-4">
          <input
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="What actually happened? (optional)"
            className="w-full border border-mist rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-signal mb-3"
          />
          <div className="flex gap-2">
            <button
              onClick={() => onResolve(d.id, true, note)}
              className="flex-1 bg-right/10 text-right border border-right/30 rounded-lg py-2 text-sm font-500 hover:bg-right/20 transition-colors"
            >
              I was right
            </button>
            <button
              onClick={() => onResolve(d.id, false, note)}
              className="flex-1 bg-wrong/10 text-wrong border border-wrong/30 rounded-lg py-2 text-sm font-500 hover:bg-wrong/20 transition-colors"
            >
              I was wrong
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function ResolvedCard({ d, onDelete }) {
  return (
    <div className="border border-mist rounded-2xl bg-white/60 p-5">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span
              className={`text-xs font-600 px-2 py-0.5 rounded-full ${
                d.correct ? "bg-right/12 text-right" : "bg-wrong/12 text-wrong"
              }`}
            >
              {d.correct ? "RIGHT" : "WRONG"}
            </span>
            <p className="font-500 text-ink truncate">{d.title}</p>
          </div>
          {d.resolutionNote && (
            <p className="text-sm text-slate mt-1.5">{d.resolutionNote}</p>
          )}
          <Meta d={d} />
        </div>
        <button
          onClick={() => onDelete(d.id)}
          className="font-mono text-xs text-slate hover:text-wrong shrink-0"
        >
          delete
        </button>
      </div>
    </div>
  );
}

function Chip({ children, accent }) {
  return (
    <span
      className={`font-mono text-[11px] px-2 py-0.5 rounded-full border ${
        accent ? "border-signal/30 text-signal" : "border-mist text-slate"
      }`}
    >
      {children}
    </span>
  );
}
