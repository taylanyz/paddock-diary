"use client";

import { useId, useState, useTransition } from "react";
import { Button } from "@/components/ui";
import { savePredictions } from "../actions";
import {
  formatPoints,
  KIND_LABELS,
  MAX_WEEKEND_SCORE,
  PREDICTION_KINDS,
  sessionTypeFor,
  type PredictionKind,
  type ScoredPick,
} from "../lib/scoring";
import type { PredictionDriver } from "../queries";
import { DriverName, LateTag, OutcomeBadge } from "./outcome";

type Props = {
  meetingId: string;
  drivers: PredictionDriver[];
  picks: ScoredPick[];
  score: number;
  onTimeScore: number;
  decided: number;
  /** label like "Cmt 17:00" per session, null when unknown */
  startLabels: { QUALIFYING: string | null; RACE: string | null };
  /** session already started (computed on the server to avoid hydration drift) */
  started: { QUALIFYING: boolean; RACE: boolean };
};

const SESSION_NAME = { QUALIFYING: "Sıralama", RACE: "Yarış" } as const;

const focusRing = "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber";

export function PredictionBoard({
  meetingId,
  drivers,
  picks,
  score,
  onTimeScore,
  decided,
  startLabels,
  started,
}: Props) {
  const baseId = useId();
  const initial = Object.fromEntries(picks.map((p) => [p.kind, p.driverId ?? ""])) as Record<PredictionKind, string>;
  const hasPicks = picks.some((p) => p.driverId);
  const [values, setValues] = useState(initial);
  const [saved, setSaved] = useState(initial);
  const [editing, setEditing] = useState(!hasPicks && decided === 0);
  const [status, setStatus] = useState<{
    kind: "ok" | "error";
    text: string;
  } | null>(null);
  const [pending, start] = useTransition();

  const byId = new Map(drivers.map((d) => [d.id, d]));
  const dirty = PREDICTION_KINDS.some((k) => values[k] !== saved[k]);
  const anyLate = picks.some((p) => p.driverId && p.late);
  const showCompare = hasPicks || decided > 0;

  function save() {
    start(async () => {
      const res = await savePredictions({ meetingId, picks: values });
      if (res.ok) {
        setSaved(values);
        setStatus({ kind: "ok", text: "Kaydedildi" });
        setEditing(false);
      } else setStatus({ kind: "error", text: res.error });
    });
  }

  return (
    <section aria-labelledby={`${baseId}-h`} className="rounded-2xl border border-subtle bg-surface p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-teal">Yarış öncesi → yarış sonrası</p>
          <h3 id={`${baseId}-h`} className="mt-1 font-display text-3xl font-extrabold uppercase leading-none">
            Tahmin ve gerçek
          </h3>
        </div>
        {decided > 0 && (
          <div className="text-right">
            <p className="font-display text-4xl font-extrabold leading-none text-amber">
              {formatPoints(score)}
              <span className="text-xl text-muted">/{MAX_WEEKEND_SCORE}</span>
            </p>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-widest text-muted">
              Hafta puanı
              {anyLate && ` · zamanında ${formatPoints(onTimeScore)}`}
            </p>
          </div>
        )}
      </div>

      {showCompare && (
        <table className="w-full table-fixed border-collapse text-sm">
          <caption className="sr-only">Tahminlerim ve gerçek sonuçlar</caption>
          <thead>
            <tr className="font-mono text-[10px] uppercase tracking-widest text-muted">
              <th scope="col" className="w-20 pb-2 text-left font-normal">
                Ne
              </th>
              <th scope="col" className="pb-2 text-left font-normal">
                Tahminim
              </th>
              <th scope="col" className="pb-2 text-left font-normal">
                Gerçek
              </th>
              <th scope="col" className="w-52 pb-2 text-right font-normal">
                Sonuç
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-subtle border-t border-subtle">
            {picks.map((p) => (
              <tr key={p.kind}>
                <th scope="row" className="py-3 text-left font-display text-lg font-bold uppercase">
                  {KIND_LABELS[p.kind].short}
                </th>
                <td className="py-3">
                  <span className="flex flex-wrap items-center gap-2">
                    <DriverName driver={p.driverId ? byId.get(p.driverId) : undefined} />
                    {p.driverId && p.late && <LateTag />}
                  </span>
                </td>
                <td className="py-3">
                  <DriverName driver={p.actualId ? byId.get(p.actualId) : undefined} fallback="Henüz yok" />
                </td>
                <td className="py-3 text-right">
                  <OutcomeBadge outcome={p.outcome} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {editing ? (
        <form
          className={`flex flex-col gap-4 ${showCompare ? "mt-6 border-t border-subtle pt-5" : ""}`}
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
        >
          <div className="grid gap-4 sm:grid-cols-2">
            {PREDICTION_KINDS.map((kind) => {
              const session = sessionTypeFor(kind);
              const id = `${baseId}-${kind}`;
              const hintId = `${id}-hint`;
              const color = byId.get(values[kind])?.teamColorHex;
              return (
                <div key={kind} className="flex flex-col gap-1.5">
                  <label htmlFor={id} className="font-mono text-xs uppercase tracking-widest text-muted">
                    {kind === "POLE" ? "Pole (sıralama)" : `${KIND_LABELS[kind].short} · ${KIND_LABELS[kind].long}`}
                  </label>
                  <div className="flex items-center gap-2">
                    <span
                      aria-hidden
                      className="h-11 w-1.5 shrink-0 rounded-full"
                      style={{
                        background: color ? `#${color.replace(/^#/, "")}` : "var(--border-subtle)",
                      }}
                    />
                    <select
                      id={id}
                      aria-describedby={hintId}
                      value={values[kind]}
                      onChange={(e) => {
                        setValues((v) => ({ ...v, [kind]: e.target.value }));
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
                  <p id={hintId} className="font-mono text-[11px] text-muted">
                    {started[session]
                      ? `${SESSION_NAME[session]} başladı · yeni seçim "sonradan girildi" sayılır`
                      : startLabels[session]
                        ? `${SESSION_NAME[session]} başlayınca kilitlenir · ${startLabels[session]}`
                        : `${SESSION_NAME[session]} saati bilinmiyor`}
                  </p>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <p aria-live="polite" className="min-h-5 font-mono text-xs">
              {status && <span className={status.kind === "ok" ? "text-teal" : "text-red"}>{status.text}</span>}
            </p>
            <div className="flex gap-2">
              {showCompare && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setValues(saved);
                    setEditing(false);
                    setStatus(null);
                  }}
                >
                  Vazgeç
                </Button>
              )}
              <Button type="submit" disabled={pending || !dirty}>
                {pending ? "Kaydediliyor…" : "Tahmini kaydet"}
              </Button>
            </div>
          </div>
        </form>
      ) : (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <p aria-live="polite" className="font-mono text-xs">
            {status?.kind === "ok" && <span className="text-teal">{status.text}</span>}
          </p>
          <Button variant="secondary" onClick={() => setEditing(true)}>
            {hasPicks ? "Tahmini düzenle" : "Tahmin gir"}
          </Button>
        </div>
      )}

      <p className="mt-5 border-t border-subtle pt-4 text-xs leading-relaxed text-muted">
        Puanlama: tam isabet 1, podyumdaki pilotu yanlış sıraya koymak 0,5 (en çok {MAX_WEEKEND_SCORE}). Pole tahmini
        sıralama, podyum tahmini yarış başlayınca kilitlenir; sonradan girilen tahminler işaretlenir ve sezon isabet
        oranının “zamanında” sayısına girmez.
      </p>
    </section>
  );
}
