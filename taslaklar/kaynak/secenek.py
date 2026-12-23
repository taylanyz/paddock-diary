"""Bir pist için fikirleri yan yana dizer: önce olustur.py, sonra
  python taslaklar/kaynak/secenek.py silverstone   (ya da istanbul, bahreyn, cidde, portimao)
Çıktı: taslaklar/<ad>.html. Kartlar secenek-<ad>.js/.css, sıra ve açıklamalar secenek-<ad>-liste.js."""
import pathlib, sys
K, ad = pathlib.Path(__file__).parent, sys.argv[1]
read = lambda n: (K / n).read_text(encoding="utf-8")
fonts = K / f"secenek-{ad}-fontlar.css"
t = (K.parent / "pist-ucuk.html").read_text(encoding="utf-8")
t = t.replace("</style>", (fonts.read_text(encoding="utf-8") if fonts.exists() else "") + read("secenek.css") + read(f"secenek-{ad}.css") + "</style>", 1)
assert "\nreturn THEMES})();" in t
ortak = "" if "const circ=" in read(f"secenek-{ad}.js") else read("secenek-ortak.js")
t = t.replace("\nreturn THEMES})();", "\n" + ortak + read(f"secenek-{ad}.js") + "\nreturn THEMES})();", 1)
i = t.rindex("</script>")
(K.parent / f"{ad}.html").write_text(t[:i] + read(f"secenek-{ad}-liste.js") + read("secenek-son.js") + t[i:], encoding="utf-8")
print(ad, "tamam")
