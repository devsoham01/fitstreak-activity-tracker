import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Activity, History as HistoryIcon, LayoutDashboard, Plus, RefreshCw, Timer as TimerIcon, Trash2 } from "lucide-react";
import { sampleLogs, toISO, type Activity as ActivityType, type Log } from "@/lib/fitstreak";
import { LogForm, type LogPrefill } from "@/components/fit/LogForm";
import { Dashboard } from "@/components/fit/Dashboard";
import { History } from "@/components/fit/History";
import { WorkoutTimer } from "@/components/fit/WorkoutTimer";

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
type Tab = "dash" | "timer" | "log" | "history";
type TimerPrefill = LogPrefill & { id: number };

function Index() {
  const [ready, setReady] = useState(false);
  const [today, setToday] = useState("");
  const [logs, setLogs] = useState<Log[]>([]);
  const [goal, setGoal] = useState(300);
  const [tab, setTab] = useState<Tab>("dash");
  const [flash, setFlash] = useState("");
  const [prefill, setPrefill] = useState<TimerPrefill | null>(null);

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
    setPrefill(null);
    setFlash("Activity logged! 💪");
    setTimeout(() => setFlash(""), 2500);
  };
  const fillFromTimer = (activity: ActivityType, minutes: number) => {
    setPrefill({ activity, minutes, id: Date.now() });
    setTab("log");
    setFlash(`${minutes} min of ${activity} added below. Rate your energy and save when ready.`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };
  const toggleSamples = () => {
    if (hasSample) setLogs((current) => current.filter((log) => !log.sample));
    else setLogs((current) => [...current, ...sampleLogs(today)]);
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="mx-auto flex min-h-screen max-w-xl flex-col px-4 pb-28 pt-6 md:max-w-5xl">
        <header className="mb-5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="rounded-xl bg-primary p-2 text-primary-foreground">
              <Activity className="size-5" aria-hidden="true" />
            </span>
            <h1 className="font-display text-3xl font-bold tracking-tight">Fit<span className="text-primary-strong">Streak</span></h1>
          </div>
          <button disabled={!ready} onClick={toggleSamples} className="inline-flex min-h-10 items-center justify-center gap-1.5 rounded-full border border-input px-3 py-1.5 text-xs font-medium hover:bg-accent disabled:opacity-50">
            {hasSample ? <Trash2 className="size-3.5" aria-hidden="true" /> : <RefreshCw className="size-3.5" aria-hidden="true" />}
            {hasSample ? "Clear Sample Data" : "Load Sample Data"}
          </button>
        </header>

        {!ready ? (
          <p className="text-sm text-muted-foreground">Loading…</p>
        ) : (
          <main className="grid flex-1 gap-6 md:grid-cols-2">
            <div className={`${tab === "dash" ? "block" : "hidden"} md:block`}>
              <Dashboard logs={logs} today={today} goal={goal} onGoal={setGoal} />
            </div>
            <div className="space-y-6">
              <div className={`${tab === "timer" ? "block" : "hidden"} md:block`}>
                <WorkoutTimer onSaveToLog={fillFromTimer} />
              </div>
              <section className={`${tab === "log" ? "block" : "hidden"} rounded-3xl border border-border bg-card p-5 md:block`}>
                <h2 className="mb-4 font-display text-xl font-bold">Log activity</h2>
                {flash && <p role="status" className="mb-3 rounded-xl bg-success/15 px-3 py-2 text-sm font-semibold text-success">{flash}</p>}
                <LogForm key={prefill?.id ?? "new"} today={today} {...(prefill ? { prefill } : {})} onSave={add} />
              </section>
              <div className={`${tab === "history" ? "block" : "hidden"} md:block`}>
                <h2 className="mb-3 font-display text-xl font-bold">Saved history</h2>
                <History
                  logs={logs}
                  today={today}
                  onUpdate={(id, v) => setLogs((p) => p.map((l) => (l.id === id ? { ...l, ...v, id } : l)))}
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
        <div className="mx-auto grid max-w-xl grid-cols-4">
          {([
            ["dash", LayoutDashboard, "Dashboard"],
            ["timer", TimerIcon, "Timer"],
            ["log", Plus, "Log"],
            ["history", HistoryIcon, "History"],
          ] as const).map(([key, Icon, label]) => (
            <button key={key} onClick={() => setTab(key)} aria-pressed={tab === key} className={`flex min-h-16 flex-col items-center justify-center gap-1 py-2 text-[11px] font-semibold transition ${tab === key ? "text-primary-strong" : "text-muted-foreground"}`}>
              <Icon className="size-5" aria-hidden="true" />{label}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
