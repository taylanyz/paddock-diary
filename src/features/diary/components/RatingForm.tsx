"use client";

import { useId, useState, useTransition } from "react";
import { clearRaceRating, saveRaceRating } from "../actions";
import { SCORE_MAX, SCORE_MIN } from "../lib/validation";
import type { DiaryDriver } from "../lib/types";

type Props = {
  meetingId: string;
  drivers: DiaryDriver[];
  initialScore: number | null;
  initialDriverId: string | null;
};

const SCORES = Array.from({ length: SCORE_MAX - SCORE_MIN + 1 }, (_, i) => SCORE_MIN + i);

const focusRing =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber";

export function RatingForm({ meetingId, drivers, initialScore, initialDriverId }: Props) {
  const scoreName = useId();
  const dotwId = useId();
  const [score, setScore] = useState<number | null>(initialScore);
  const [driverId, setDriverId] = useState<string>(initialDriverId ?? "");
  const [saved, setSaved] = useState({ score: initialScore, driverId: initialDriverId ?? "" });
  const [status, setStatus] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const [pending, start] = useTransition();

  const dirty = score !== saved.score || driverId !== saved.driverId;
  const driver = drivers.find((d) => d.id === driverId);
  const color = driver?.teamColorHex ? `#${driver.teamColorHex.replace(/^#/, "")}` : null;

  function save() {
    if (score === null) return;
    start(async () => {
      const res = await saveRaceRating({ meetingId, score, driverOfTheWeekId: driverId || null });
      if (res.ok) {
        setSaved({ score, driverId });
        setStatus({ kind: "ok", text: "Kaydedildi" });
      } else setStatus({ kind: "error", text: res.error });
    });
  }

  function clear() {
    start(async () => {
      const res = await clearRaceRating({ meetingId });
      if (res.ok) {
        setScore(null);
        setDriverId("");
        setSaved({ score: null, driverId: "" });
        setStatus({ kind: "ok", text: "Puan silindi" });
      } else setStatus({ kind: "error", text: res.error });
    });
  }

  return (
    <form
      className="flex flex-col gap-5"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-3 flex w-full items-baseline justify-between">
          <span className="font-mono text-xs uppercase tracking-widest text-muted">Yarış puanı</span>
          <span className="font-display text-4xl font-extrabold leading-none text-amber" aria-hidden>
            {score ?? "–"}
            <span className="text-xl text-muted">/{SCORE_MAX}</span>
          </span>
        </legend>
        <div className="grid grid-cols-5 gap-1.5 sm:grid-cols-10">
          {SCORES.map((n) => (
            <label key={n} className="relative">
              <input
                type="radio"
                name={scoreName}
                value={n}
                checked={score === n}
                onChange={() => {
                  setScore(n);
                  setStatus(null);
                }}
                className="peer sr-only"
              />
              <span
                className={`grid min-h-11 cursor-pointer place-items-center rounded-lg border font-mono text-[16px] transition peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-amber ${
                  score !== null && n <= score
                    ? "border-amber bg-amber/15 text-amber"
                    : "border-subtle bg-raised text-muted hover:border-muted hover:text-primary"
                } ${score === n ? "bg-amber! text-[var(--bg-base)]!" : ""}`}
              >
                {n}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor={dotwId} className="font-mono text-xs uppercase tracking-widest text-muted">
          Haftanın pilotu
        </label>
        <div className="flex items-center gap-3">
          <span
            aria-hidden
            className="h-11 w-1.5 shrink-0 rounded-full"
            style={{ background: color ?? "var(--border-subtle)" }}
          />
          <select
            id={dotwId}
            value={driverId}
            onChange={(e) => {
              setDriverId(e.target.value);
              setStatus(null);
            }}
            className={`min-h-11 w-full rounded-lg border border-subtle bg-raised px-3 text-primary ${focusRing}`}
          >
            <option value="">Seçilmedi</option>
            {drivers.map((d) => (
              <option key={d.id} value={d.id}>
                {d.firstName} {d.lastName}
                {d.teamName ? ` · ${d.teamName}` : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <p aria-live="polite" className="min-h-5 font-mono text-xs">
          {status && (
            <span className={status.kind === "ok" ? "text-teal" : "text-red"}>{status.text}</span>
          )}
          {!status && score === null && <span className="text-muted">Bu haftaya henüz puan vermedin.</span>}
        </p>
        <div className="flex gap-2">
          {saved.score !== null && (
            <button
              type="button"
              onClick={clear}
              disabled={pending}
              className={`min-h-11 rounded-lg border border-subtle px-4 text-sm font-medium text-muted hover:text-primary disabled:opacity-50 ${focusRing}`}
            >
              Puanı sil
            </button>
          )}
          <button
            type="submit"
            disabled={pending || score === null || !dirty}
            className={`min-h-11 rounded-lg bg-red px-5 text-sm font-bold text-[var(--bg-base)] hover:bg-red/90 disabled:opacity-40 ${focusRing}`}
          >
            {pending ? "Kaydediliyor…" : "Kaydet"}
          </button>
        </div>
      </div>
    </form>
  );
}
