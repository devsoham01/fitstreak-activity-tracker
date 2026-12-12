import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { sampleLogs, toISO, type Log } from "@/lib/fitstreak";
import { LogForm } from "@/components/fit/LogForm";
import { Dashboard } from "@/components/fit/Dashboard";
import { History } from "@/components/fit/History";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "FitStreak — Student Activity Tracker" },
      { name: "description", content: "Log workouts, track weekly active minutes and keep your fitness streak alive." },
      { property: "og:title", content: "FitStreak — Student Activity Tracker" },
      { property: "og:description", content: "Log workouts, track weekly active minutes and keep your fitness streak alive." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const KEY = "fitstreak:v1";
type Tab = "dash" | "log" | "history";

function Index() {
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");
  const [logs, setLogs] = useState<Log[]>([]);
  const [goal, setGoal] = useState(300);
  const [tab, setTab] = useState<Tab>("dash");
  const [flash, setFlash] = useState("");

  useEffect(() => {
    const t = toISO(new Date());
    setToday(t);
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const d: unknown = JSON.parse(raw);
        if (d && typeof d === "object" && "logs" in d && Array.isArray(d.logs)) setLogs(d.logs);
        if (d && typeof d === "object" && "goal" in d && typeof d.goal === "number") setGoal(d.goal);
      } else setLogs(sampleLogs(t));
    } catch {
      setLogs(sampleLogs(t));
    }
    setReady(true);
  }, []);

  useEffect(() => {
    if (ready) localStorage.setItem(KEY, JSON.stringify({ logs, goal }));
  }, [logs, goal, ready]);

  const hasSample = logs.some((l) => l.sample);
  const add = (v: Omit<Log, "id">) => {
    setLogs((p) => [...p, { ...v, id: `${Date.now()}` }]);
    setFlash("Activity logged! 💪");
    setTimeout(() => setFlash(""), 2500);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4 pb-28 pt-6 md:max-w-5xl">
        <header className="mb-5 flex items-center justify-between gap-2">
          <h1 className="font-display text-3xl font-bold tracking-tight">Fit<span className="text-primary-strong">Streak</span></h1>
          {hasSample && (
            <button onClick={() => setLogs((p) => p.filter((l) => !l.sample))} className="rounded-full border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent">
              Clear Sample Data
            </button>
          )}
        </header>

        {!ready ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <main className="grid flex-1 gap-6 md:grid-cols-2">
            <div className={`${tab === "dash" ? "block" : "hidden"} md:block`}>
              <Dashboard logs={logs} today={today} goal={goal} onGoal={setGoal} />
            </div>
            <div className="space-y-6">
              <section className={`${tab === "log" ? "block" : "hidden"} rounded-3xl border border-border bg-card p-5 md:block`}>
                <h2 className="mb-4 font-display text-xl font-bold">Log activity</h2>
                {flash && <p role="status" className="mb-3 rounded-xl bg-success/15 px-3 py-2 text-sm font-semibold text-success">{flash}</p>}
                <LogForm today={today} onSave={add} />
              </section>
              <div className={`${tab === "history" ? "block" : "hidden"} md:block`}>
                <h2 className="mb-3 font-display text-xl font-bold">Saved history</h2>
                <History
                  logs={logs}
                  today={today}
                  onUpdate={(id, v) => setLogs((p) => p.map((l) => (l.id === id ? { ...v, id } : l)))}
                  onDelete={(id) => setLogs((p) => p.filter((l) => l.id !== id))}
                />
              </div>
            </div>
          </main>
        )}

        <footer className="mt-10 text-center text-xs text-muted-foreground">
          For educational &amp; fitness tracking purposes only; not medical advice.
        </footer>
      </div>

      <nav className="fixed inset-x-0 bottom-0 z-10 border-t border-border bg-card/95 backdrop-blur md:hidden" aria-label="Sections">
        <div className="mx-auto grid max-w-xl grid-cols-3">
          {([["dash", "📊", "Dashboard"], ["log", "➕", "Log"], ["history", "🗂️", "History"]] as const).map(([k, i, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`flex flex-col items-center py-3 text-xs font-semibold ${tab === k ? "text-primary-strong" : "text-muted-foreground"}`}>
              <span className="text-lg">{i}</span>{label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
