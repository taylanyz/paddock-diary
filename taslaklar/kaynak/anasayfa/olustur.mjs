/* node taslaklar/kaynak/anasayfa/olustur.mjs [name …]  → taslaklar/anasayfa-<name>.html
   Needs veri.json first: node taslaklar/kaynak/anasayfa/olustur.mjs veri */
import { build } from "esbuild";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
const D = "taslaklar/kaynak/anasayfa/", read = (p) => readFileSync(p, "utf8");
const stub = { name: "stub", setup(b) {
  b.onResolve({ filter: /^next\/(cache|link)$/ }, (a) => ({ path: a.path, namespace: "stub" }));
  b.onLoad({ filter: /.*/, namespace: "stub" }, (a) => ({ loader: "js", contents: a.path.endsWith("cache") ? "export const cacheLife=()=>{},cacheTag=()=>{}" : "export default 'a'" }));
} };
if (process.argv[2] === "veri") {
  const f = D + ".veri.mjs";
  await build({ entryPoints: [D + "veri.ts"], bundle: true, platform: "node", format: "esm", packages: "external", outfile: f, plugins: [stub], alias: { "next/cache": "next/cache" }, logLevel: "error" });
  try { execFileSync(process.execPath, [f], { stdio: "inherit" }); } finally { rmSync(f); }
  process.exit();
}
const out = await build({ entryPoints: [D + "afis.tsx"], bundle: true, minify: true, write: false, outdir: "x", format: "iife", jsx: "automatic", plugins: [stub],
  loader: { ".woff2": "dataurl" }, define: { "process.env.NODE_ENV": '"production"' }, logLevel: "error" });
const flags = Object.fromEntries(readdirSync("public/posters/flags").map((f) => [f.slice(0, -4), "data:image/svg+xml;base64," + readFileSync("public/posters/flags/" + f).toString("base64")]));
const safe = (s) => s.replace(/<\/script/gi, "<\\/script");
let js = out.outputFiles.find((f) => f.path.endsWith(".js")).text;
if (!/`\/posters\/flags\/\$\{(\w+)\}\.svg`/.test(js)) throw new Error("flag path not found");
js = js.replace(/`\/posters\/flags\/\$\{(\w+)\}\.svg`/g, "window.BAYRAK[$1]");
const css = out.outputFiles.find((f) => f.path.endsWith(".css")).text;
const face = (name) => { // file names: <family>-<weight>-<l|x>.woff2
  const slug = name.toLowerCase().replaceAll(" ", "-");
  const files = readdirSync(D + "fontlar").filter((f) => f.startsWith(slug + "-") && /^-[\dv]+-[lx]\.woff2$/.test(f.slice(slug.length)));
  if (!files.length) throw new Error("font " + name);
  return files.map((f) => { const [w, k] = f.slice(slug.length + 1, -6).split("-");
    return `@font-face{font-family:"${name}";font-weight:${w === "v" ? "100 900" : w};font-display:block;unicode-range:${k === "l" ? "U+0000-00FF,U+0131,U+2000-206F,U+20AC,U+2122,U+2190-2193,U+2212" : "U+0100-0130,U+0132-02BA,U+1E00-1EFF"};src:url(data:font/woff2;base64,${readFileSync(D + "fontlar/" + f).toString("base64")}) format("woff2")}`; }).join("\n");
};
const V = read(D + "veri.json"), all = readdirSync(D).filter((f) => f.endsWith(".html")).map((f) => f.slice(0, -5));
for (const n of process.argv.length > 2 ? process.argv.slice(2) : all) {
  const src = read(D + n + ".html"), [, title] = src.match(/<!-- title: (.+?) -->/), fonts = src.match(/<!-- fonts: (.+?) -->/)[1].split(/, */);
  const style = src.match(/<style>([\s\S]*?)<\/style>/)[1], script = src.match(/<script>([\s\S]*?)<\/script>/)[1], body = src.replace(/<style>[\s\S]*?<\/style>|<script>[\s\S]*?<\/script>|<!-- (title|fonts|file): .+? -->/g, "").trim();
  new Function(script); // syntax check
  writeFileSync(`taslaklar/${src.match(/<!-- file: (.+?) -->/)?.[1] ?? "anasayfa-" + n}.html`, `<!DOCTYPE html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${title}</title><style>${[...new Set(["DM Sans", "Barlow Condensed", ...fonts])].map(face).join("\n")}\n${read(D + "ortak.css")}${css}${style}</style></head><body>${body}<script>window.BAYRAK=${JSON.stringify(flags)};const V=${safe(V)};\n${read(D + "ortak.js")}</script><script>${safe(js)}</script><script>${script}</script></body></html>`);
  console.log(n, "tamam");
}
