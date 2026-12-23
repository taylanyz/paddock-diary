"""Pist afişlerini tek dosyalık HTML olarak üretir; sayfada üç tema düğmesi olur.
  python taslaklar/kaynak/olustur.py veri-2026.json pist-ucuk.html
Varsayılan tema = ucuk.js + ucuk/*, sade tema = tema.js (olmayan pistte temel afiş), temel tema = afis.html."""
import base64, json, pathlib, re, sys

from bayrak import triangle

K = pathlib.Path(__file__).parent
read = lambda n: (K / n).read_text(encoding="utf-8")
data, out = sys.argv[1:3]
NOTE = {
    "varsayilan": ("Varsayılan tema", "Pistin kendisi o yerin bir parçasına dönüşüyor. Hareketi açıp kartların üzerine gel, Avusturya'da pisti dinle."),
    "sade": ("Sade tema", "Aynı afiş, ama bazı pistlerde halkalar o ülkenin bir nesnesine dönüşüyor. Özel teması olmayan pistler temel afişle durur."),
    "temel": ("Temel tema", "Gökyüzü perdesi, üçgen bayrak, kabartma pist ve podyum."),
}
t, d = read("afis.html"), json.loads(read(data))
codes = sorted(set(re.findall(r":\['([a-z]{2})',", t)))
flags = {c: "data:image/svg+xml;base64," + base64.b64encode(triangle(c).encode()).decode() for c in codes}
if "2026" in data:  # 2027 newcomers lead the page
    d["circuits"] = json.loads(read("veri-istanbul-2027.json"))["circuits"] + json.loads(read("veri-yeni-2027.json"))["circuits"] + d["circuits"]
fonts, js, css = read("fontlar.css"), "", ""
for key, name, figures in (("varsayilan", "ucuk", "ucuk-figurler.json"), ("sade", "tema", "figurler.json")):
    parts = [K / f"{name}.js"] + (sorted((K / name).glob("*.js")) if (K / name).is_dir() else [])
    body = "\n".join(p.read_text(encoding="utf-8") for p in parts).replace("/*FIGUR*/", read(figures))
    js += f"SETS.{key}=(()=>{{{body}\nreturn THEMES}})();\n"
    css += "\n".join(p.read_text(encoding="utf-8") for p in [K / f"{name}.css"] + sorted((K / name).glob("*.css"))) + "\n"
    fonts += read(f"{name}-fontlar.css")
t = t.replace("/*TEMACSS*/", css).replace("/*TEMA*/", js).replace("/*NOTLAR*/", json.dumps(NOTE, ensure_ascii=False))
t = t.replace("/*FONTS*/", fonts).replace("/*DATA*/", json.dumps(d, ensure_ascii=False)).replace("/*FLAGS*/", json.dumps(flags))
(K.parent / out).write_text(t, encoding="utf-8")
print(len(d["circuits"]), "afis,", len(t) // 1024, "KB")
