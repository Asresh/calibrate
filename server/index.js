import express from "express";
import cors from "cors";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: "1mb" }));

const PORT = process.env.PORT || 8787;
const MODEL = process.env.ANTHROPIC_MODEL || "claude-sonnet-4-6";
const API_KEY = process.env.ANTHROPIC_API_KEY;

const HAS_KEY = Boolean(API_KEY && API_KEY.startsWith("sk-ant"));

/**
 * Thin wrapper around the Anthropic Messages API.
 * Keeps the API key on the server so it never reaches the browser.
 */
async function callClaude({ system, prompt, maxTokens = 1024 }) {
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": API_KEY,
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system,
      messages: [{ role: "user", content: prompt }],
    }),
  });

  if (!res.ok) {
    const detail = await res.text();
    throw new Error(`Anthropic API ${res.status}: ${detail}`);
  }

  const data = await res.json();
  return (data.content || [])
    .filter((b) => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}

// Health + capability probe so the client can disable AI panels gracefully.
app.get("/api/health", (_req, res) => {
  res.json({ ok: true, ai: HAS_KEY, model: MODEL });
});

/**
 * Coach a single new decision, conditioned on the user's own track record
 * for similar past decisions.
 */
app.post("/api/coach", async (req, res) => {
  if (!HAS_KEY) {
    return res.status(503).json({ error: "no_api_key" });
  }
  try {
    const { decision, history = [] } = req.body || {};
    if (!decision || !decision.title) {
      return res.status(400).json({ error: "missing_decision" });
    }

    const resolved = history.filter((d) => d.status === "resolved");
    const trackRecord = resolved.length
      ? resolved
          .map(
            (d) =>
              `- "${d.title}" | category: ${d.category} | reversible: ${d.reversible} | confidence: ${d.confidence}% | outcome: ${d.correct ? "RIGHT" : "WRONG"}`
          )
          .join("\n")
      : "(no resolved decisions yet)";

    const prompt = `Here is the user's resolved decision history:
${trackRecord}

They are about to make a NEW decision:
- Title: ${decision.title}
- Category: ${decision.category}
- Reversible: ${decision.reversible}
- Stated confidence: ${decision.confidence}%
- Their reasoning: ${decision.reasoning || "(none given)"}
- Predicted outcome: ${decision.prediction || "(none given)"}

Coach them. Be concise (max ~120 words). Reference their actual track record where relevant (e.g. if they tend to be overconfident in this category). Point out one specific blind spot or check they should run, and whether their stated confidence looks too high or too low given their history. Do not flatter. No preamble.`;

    const text = await callClaude({
      system:
        "You are a sharp, honest decision coach trained in calibration and forecasting. You help people notice overconfidence and reasoning blind spots. You are concise and specific, never generic or flattering.",
      prompt,
      maxTokens: 400,
    });

    res.json({ coaching: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "coach_failed", detail: String(err.message) });
  }
});

/**
 * Analyze the user's whole resolved history for recurring blind spots.
 */
app.post("/api/analyze", async (req, res) => {
  if (!HAS_KEY) {
    return res.status(503).json({ error: "no_api_key" });
  }
  try {
    const { history = [], stats = {} } = req.body || {};
    const resolved = history.filter((d) => d.status === "resolved");

    if (resolved.length < 3) {
      return res.json({
        analysis:
          "Resolve at least 3 decisions to unlock blind-spot analysis. The more you log and resolve, the sharper this gets.",
      });
    }

    const rows = resolved
      .map(
        (d) =>
          `- "${d.title}" | category: ${d.category} | reversible: ${d.reversible} | confidence: ${d.confidence}% | outcome: ${d.correct ? "RIGHT" : "WRONG"} | reasoning: ${d.reasoning || "n/a"}`
      )
      .join("\n");

    const prompt = `The user's resolved decision history (${resolved.length} decisions):
${rows}

Computed stats: overall accuracy ${stats.accuracy ?? "?"}%, Brier score ${stats.brier ?? "?"}, average confidence ${stats.avgConfidence ?? "?"}%.

Write a blind-spot report (max ~180 words). Identify 2-3 concrete, recurring patterns in HOW they decide and where their confidence breaks down (e.g. overconfident in a specific category, worse on irreversible calls, confidence not tracking outcomes). Tie each pattern to specific decisions above. End with one habit they should adopt. Be direct and useful. No flattery, no preamble, use short paragraphs or bullets.`;

    const text = await callClaude({
      system:
        "You are a calibration analyst. You read a person's decision track record and name their real reasoning blind spots, grounded in the specific data. Direct, specific, never generic.",
      prompt,
      maxTokens: 600,
    });

    res.json({ analysis: text });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "analyze_failed", detail: String(err.message) });
  }
});

app.listen(PORT, () => {
  console.log(`Calibrate server on http://localhost:${PORT}`);
  console.log(HAS_KEY ? `AI enabled (${MODEL})` : "AI disabled — add ANTHROPIC_API_KEY to .env");
});
