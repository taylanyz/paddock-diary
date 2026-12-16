import { perpendicularAt, project, toPath } from "./geometry";
import type { TrackOutline } from "./types";

const SIZE = 1000;
const PADDING = 70;
const LABEL_OFFSET = 34;

export interface TrackMapSvgProps {
  outline: TrackOutline;
  /** Accessible name, e.g. "Bahreyn pist haritası". */
  title: string;
  showCorners?: boolean;
  className?: string;
}

/**
 * Pure SVG rendering of a stored outline. No data access, so it can be used
 * from client components later (replay, ghost car) as the base layer.
 */
export function TrackMapSvg({ outline, title, showCorners = true, className }: TrackMapSvgProps) {
  const p = project(outline.points, outline.corners, outline.rotation, SIZE, PADDING, LABEL_OFFSET);
  const d = toPath(p.points);
  const [x1, y1, x2, y2] = perpendicularAt(p.points, 0, 22);

  // Direction chevron a little after the line, pointing along the track.
  const a = p.points[0];
  const b = p.points[Math.min(3, p.points.length - 1)];
  const angle = (Math.atan2(b[1] - a[1], b[0] - a[0]) * 180) / Math.PI;

  return (
    <svg
      viewBox={`0 0 ${Math.round(p.width)} ${Math.round(p.height)}`}
      role="img"
      aria-label={title}
      className={className}
      style={{ width: "100%", height: "auto", display: "block" }}
    >
      <title>{title}</title>
      <path d={d} fill="none" stroke="var(--border-subtle)" strokeWidth={22} strokeLinejoin="round" />
      <path d={d} fill="none" stroke="var(--text-primary)" strokeWidth={7} strokeLinejoin="round" />

      <g aria-hidden="true">
        <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="var(--accent-red)" strokeWidth={8} strokeLinecap="round" />
        <path
          d="M-9 -9 L5 0 L-9 9"
          fill="none"
          stroke="var(--accent-red)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          transform={`translate(${(a[0] + b[0]) / 2 + (x2 - a[0]) * 1.6} ${(a[1] + b[1]) / 2 + (y2 - a[1]) * 1.6}) rotate(${angle})`}
        />
      </g>

      {showCorners && p.corners.length > 0 && (
        <g aria-hidden="true" fontFamily="var(--font-data), monospace" fontSize={17} fontWeight={500}>
          {p.corners.map((c) => (
            <g key={`${c.number}${c.letter}`}>
              <line x1={c.sx} y1={c.sy} x2={c.lx} y2={c.ly} stroke="var(--border-subtle)" strokeWidth={2} />
              <circle cx={c.lx} cy={c.ly} r={15} fill="var(--bg-raised)" stroke="var(--border-subtle)" strokeWidth={2} />
              <text x={c.lx} y={c.ly} textAnchor="middle" dominantBaseline="central" fill="var(--text-muted)">
                {c.number}
                {c.letter}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
}
