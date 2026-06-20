# Calibrate — AI Decision Journal & Calibration Coach

> Log a decision with how confident you are. Resolve it later. Calibrate learns whether your confidence matches reality — and coaches your next call using your own track record.

Most "AI journal" apps just summarize what you wrote. **Calibrate is different.** It treats every decision as a *forecast*: you record what you're deciding, what you predict will happen, and a confidence percentage (0–100%). When the outcome is known, you mark it resolved. Calibrate then computes your **calibration score** — the gap between how confident you were and how often you were actually right — and uses an LLM to surface the reasoning blind spots that show up across your history. Before your next decision, it coaches you using patterns from your own past calls.

This is the loop that professional forecasters and traders use to get sharper over time, packaged as a clean personal app.

---

## Why this is original

The combination here is the novel part, not any single feature:

- **Confidence-weighted logging** — every decision carries a numeric confidence, not just text.
- **Calibration math** — the app buckets your past predictions by confidence and shows, per bucket, how often you were actually right (a real reliability/calibration curve).
- **Blind-spot analysis** — the AI reads your *resolved* history and names recurring failure patterns (e.g. "you're overconfident on reversible decisions made under time pressure").
- **Track-record-aware coaching** — when you log a new decision, the AI's advice is conditioned on how you've performed on similar past decisions, not generic tips.

A plain AI journal does none of the scoring or the personalized, history-conditioned coaching. That feedback loop is what makes this a coach rather than a notebook.

---

## Features

1. **Log a decision** — title, your reasoning, a predicted outcome, a confidence slider (0–100%), category, and reversibility. Optionally get instant AI coaching before you commit.
2. **Resolve decisions** — when reality is known, mark each as *Right* or *Wrong* and add a short note. This is what feeds the scoring.
3. **Calibration dashboard** — Brier score, overall accuracy, an overconfidence/underconfidence read, a per-bucket calibration curve, and an AI-written blind-spot report across your whole history.

## Tech stack

- **Frontend:** React (Vite) + Tailwind CSS — clean, modern, minimal, fully mobile-responsive.
- **Backend:** Node.js + Express — serves AI endpoints and proxies the Anthropic API so your key never reaches the browser.
- **AI:** Anthropic Messages API (`claude-sonnet-4-6`).
- **Data persistence:** Browser `localStorage` by default (zero-setup, private to the device). The code is structured so a database can drop in later behind the same client API.

## User flow

Landing page → frictionless one-field onboarding (just your name, stored locally — no password wall) → straight into the dashboard. From there you log, resolve, and review.

---

## Project structure

```
calibrate/
├── README.md
├── .gitignore
├── client/                 # React + Tailwind frontend (Vite)
│   ├── index.html
│   ├── package.json
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       ├── index.css
│       ├── App.jsx
│       ├── api.js          # talks to the backend
│       ├── storage.js      # localStorage persistence layer
│       ├── calibration.js  # Brier score + calibration-curve math
│       └── components/
│           ├── Landing.jsx
│           ├── Onboarding.jsx
│           ├── Dashboard.jsx
│           ├── DecisionForm.jsx
│           ├── DecisionList.jsx
│           └── CalibrationPanel.jsx
└── server/                 # Node + Express backend
    ├── package.json
    ├── .env.example
    └── index.js
```

---

## Getting started

You need **Node.js 18+** installed.

### 1. Backend

```bash
cd server
npm install
cp .env.example .env
# open .env and paste your Anthropic API key
npm start
```

The server runs on `http://localhost:8787`.

Get an API key at https://console.anthropic.com → API Keys.

### 2. Frontend

In a second terminal:

```bash
cd client
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

The frontend talks to the backend at `http://localhost:8787` by default. To point elsewhere, set `VITE_API_URL` in a `client/.env` file.

> **No API key?** The app still fully works. Logging, resolving, and all calibration math run locally; only the AI coaching and blind-spot text need the key. Without it, those panels show a friendly "add a key to enable coaching" message instead of failing.

---

## How the calibration score works

When you resolve decisions as Right/Wrong, the app groups them into confidence buckets (e.g. 50–60%, 60–70%, …). Within each bucket it compares your **average confidence** to your **actual hit rate**. Perfect calibration means a 70%-confidence bucket is right ~70% of the time. The dashboard also shows your **Brier score** (mean squared error of your probability forecasts — lower is better, 0 is perfect) and an overall over/under-confidence read.

---

## Privacy

Your decisions live in your browser's `localStorage` — nothing is stored on a server. The backend only relays the text you choose to send for AI coaching to the Anthropic API and returns the response.

## License

MIT — do what you like.
