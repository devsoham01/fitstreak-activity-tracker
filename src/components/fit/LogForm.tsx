import { useState } from "react";
import { ACTIVITIES, validateLog, type Log, type LogErrors, type LogInput } from "@/lib/fitstreak";

interface Props {
  today: string;
  initial?: Log;
  onSave: (v: Omit<Log, "id">) => void;
  onCancel?: () => void;
}

const field = "w-full rounded-xl border border-input bg-background px-3 py-2.5 text-sm outline-hidden focus:ring-2 focus:ring-ring";

export function LogForm({ today, initial, onSave, onCancel }: Props) {
  const empty: LogInput = { date: today, activity: "", minutes: "", energy: "", note: "" };
  const [v, setV] = useState<LogInput>(
    initial
      ? { date: initial.date, activity: initial.activity, minutes: String(initial.minutes), energy: String(initial.energy), note: initial.note }
      : empty,
  );
  const [errors, setErrors] = useState<LogErrors>({});
  const set = (k: keyof LogInput, val: string) => setV((p) => ({ ...p, [k]: val }));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = validateLog(v, today);
    if (!r.ok) return setErrors(r.errors);
    setErrors({});
    onSave(r.value);
    if (!initial) setV(empty);
  };
  const err = (k: keyof LogInput) =>
    errors[k] ? <p role="alert" className="mt-1 text-xs font-medium text-destructive">{errors[k]}</p> : null;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      <div className="grid grid-cols-2 gap-3">
        <label className="block text-sm font-medium">
          Date
          <input type="date" max={today} value={v.date} onChange={(e) => set("date", e.target.value)} className={`${field} mt-1`} />
          {err("date")}
        </label>
        <label className="block text-sm font-medium">
          Minutes
          <input inputMode="numeric" placeholder="e.g. 30" value={v.minutes} onChange={(e) => set("minutes", e.target.value)} className={`${field} mt-1`} />
          {err("minutes")}
        </label>
      </div>
      <label className="block text-sm font-medium">
        Activity
        <select value={v.activity} onChange={(e) => set("activity", e.target.value)} className={`${field} mt-1`}>
          <option value="">Choose activity…</option>
          {ACTIVITIES.map((a) => <option key={a}>{a}</option>)}
        </select>
        {err("activity")}
      </label>
      <fieldset>
        <legend className="text-sm font-medium">Energy after</legend>
        <div className="mt-1 grid grid-cols-5 gap-2">
          {[1, 2, 3, 4, 5].map((n) => (
            <button
              type="button"
              key={n}
              aria-label={`Energy ${n}`}
              aria-pressed={v.energy === String(n)}
              onClick={() => set("energy", String(n))}
              className={`rounded-xl border py-2 text-sm font-semibold transition ${v.energy === String(n) ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`}
            >
              {n}
            </button>
          ))}
        </div>
        <p className="mt-1 text-xs text-muted-foreground">1 = drained · 5 = energised</p>
        {err("energy")}
      </fieldset>
      <label className="block text-sm font-medium">
        Note <span className="font-normal text-muted-foreground">(optional)</span>
        <input value={v.note} maxLength={200} onChange={(e) => set("note", e.target.value)} className={`${field} mt-1`} placeholder="How did it go?" />
        {err("note")}
      </label>
      <div className="flex gap-2">
        <button type="submit" className="flex-1 rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-(--shadow-glow) transition hover:opacity-90">
          {initial ? "Save changes" : "Log activity"}
        </button>
        {onCancel && (
          <button type="button" onClick={onCancel} className="rounded-xl border border-input px-4 text-sm font-medium hover:bg-accent">Cancel</button>
        )}
      </div>
    </form>
  );
}
