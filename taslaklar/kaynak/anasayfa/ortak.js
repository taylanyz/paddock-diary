/* Shared by every home page draft: data V, small helpers, countdown, draft bar. */
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TZ = "Europe/Istanbul", gun = (d, o = { day: "numeric", month: "short" }) => new Date(d).toLocaleDateString("tr-TR", { ...o, timeZone: TZ });
const hafta = (r) => { const a = gun(r.start), b = gun(r.end ?? r.start), [x, m] = a.split(" "), [y, n] = b.split(" "); return m === n ? `${x}–${y} ${m}` : `${a} – ${b}`; };
const puan = (n) => String(n).replace(".", ",");
const iki = (n) => String(n).padStart(2, "0");
const R = (i, k = 0) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };
const ILK = V.next[0], SAMP = V.drivers[0];
/* Outline as an SVG path in a w×h box. */
function cizgi(c, w, h, pad = 4) {
  const a = (c.rot * Math.PI) / 180, P = c.pts.map(([x, y]) => [x * Math.cos(a) - y * Math.sin(a), -(x * Math.sin(a) + y * Math.cos(a))]);
  if (!P.length) return "";
  const X = P.map((p) => p[0]), Y = P.map((p) => p[1]), x0 = Math.min(...X), y0 = Math.min(...Y), W = Math.max(...X) - x0, H = Math.max(...Y) - y0;
  const s = Math.min((w - 2 * pad) / W, (h - 2 * pad) / H), ox = (w - W * s) / 2, oy = (h - H * s) / 2;
  return "M" + P.map((p) => `${((p[0] - x0) * s + ox).toFixed(1)} ${((p[1] - y0) * s + oy).toFixed(1)}`).join("L") + "Z";
}
/* Elements with data-say="gun|saat|dakika|saniye" count down to the first start. */
function say() {
  const s = Math.max(0, Math.floor((Date.parse(ILK.poster.at) - Date.now()) / 1000));
  const v = { gun: Math.floor(s / 86400), saat: iki(Math.floor(s / 3600) % 24), dakika: iki(Math.floor(s / 60) % 60), saniye: iki(s % 60) };
  for (const e of $$("[data-say]")) if (e.textContent !== String(v[e.dataset.say])) e.textContent = v[e.dataset.say];
}
addEventListener("DOMContentLoaded", () => { say(); setInterval(say, 1000); });
const sakin = matchMedia("(prefers-reduced-motion: reduce)").matches;
/* A poster narrower than its design size is drawn full size and scaled, so its small print stays in proportion. */
const afisK = (el, c, w) => { el.style.cssText += `;width:396px;zoom:${w / 396}`; afis(el, c); };
