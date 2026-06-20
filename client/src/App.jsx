import { useEffect, useState } from "react";
import Landing from "./components/Landing.jsx";
import Onboarding from "./components/Onboarding.jsx";
import Dashboard from "./components/Dashboard.jsx";
import {
  loadUser,
  saveUser,
  clearUser,
  loadDecisions,
  saveDecisions,
} from "./storage.js";
import { checkHealth } from "./api.js";

export default function App() {
  const [view, setView] = useState("loading"); // loading | landing | onboarding | dashboard
  const [user, setUser] = useState(null);
  const [decisions, setDecisions] = useState([]);
  const [aiEnabled, setAiEnabled] = useState(false);

  useEffect(() => {
    const u = loadUser();
    setDecisions(loadDecisions());
    setView(u ? "dashboard" : "landing");
    setUser(u);
    checkHealth().then((h) => setAiEnabled(Boolean(h.ai)));
  }, []);

  function handleStart() {
    setView("onboarding");
  }

  function handleOnboard(name) {
    const u = { name: name.trim() || "there", createdAt: Date.now() };
    saveUser(u);
    setUser(u);
    setView("dashboard");
  }

  function updateDecisions(next) {
    setDecisions(next);
    saveDecisions(next);
  }

  function handleReset() {
    clearUser();
    setUser(null);
    setView("landing");
  }

  if (view === "loading") {
    return (
      <div className="min-h-full grid place-items-center text-slate">
        <span className="font-mono text-sm">Loading…</span>
      </div>
    );
  }

  if (view === "landing") return <Landing onStart={handleStart} />;
  if (view === "onboarding")
    return <Onboarding onComplete={handleOnboard} onBack={() => setView("landing")} />;

  return (
    <Dashboard
      user={user}
      decisions={decisions}
      onChange={updateDecisions}
      aiEnabled={aiEnabled}
      onReset={handleReset}
    />
  );
}
