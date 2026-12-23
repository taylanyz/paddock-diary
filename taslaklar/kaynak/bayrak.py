"""Köşe üçgenine göre dizilmiş bayraklar. Görünen alan: (0,0), (100,0), (100,100).
Bayrağı kırpmak yerine şeritler, arma ve yıldızlar bu alana sığacak şekilde yerleştirilir (parçalar flag-icons, MIT)."""
import math, pathlib, re

K = pathlib.Path(__file__).parent / "bayraklar"
rect = lambda x, y, w, h, c: f'<rect x="{x}" y="{y}" width="{w}" height="{h}" fill="{c}"/>'


def part(code, box, x, y, w, h=None):
    """A crop of the original flag, placed at x,y with width w (height keeps the proportions)."""
    s = (K / f"{code}.svg").read_text(encoding="utf-8")
    inner = re.sub(r"^.*?<svg[^>]*>|</svg>\s*$", "", s, flags=re.S)
    if box != FULL:  # drop the field behind the emblem: its cut edge would show as a hairline (clip paths have no fill and stay)
        inner = re.sub(r'<path(?=[^>]*\sfill=")[^>]*\sd="M-?[\d.]+ [\d.]+[hH][\d.]+[vV][\d.]+[hH]-?[\d.]+(?:[vV]-?[\d.]+)?z"\s*/>', "", inner) if code in ("es", "sg", "tr", "cn", "az", "mx", "ca", "sa") else inner
    if h is None:
        h = w * box[3] / box[2]
    return f'<svg x="{x}" y="{y}" width="{w}" height="{h}" viewBox="{" ".join(map(str, box))}" preserveAspectRatio="none" overflow="hidden">{inner}</svg>'


def star(x, y, r, n, inner, c="#fff"):
    p = " ".join(f"{x + math.sin(i * math.pi / n) * (inner * r if i % 2 else r):.2f},{y - math.cos(i * math.pi / n) * (inner * r if i % 2 else r):.2f}" for i in range(2 * n))
    return f'<polygon points="{p}" fill="{c}"/>'


def columns(a, ca, b, cb, cc):
    return rect(0, 0, a, 100, ca) + rect(a, 0, b - a, 100, cb) + rect(b, 0, 100 - b, 100, cc)


def rows(a, ca, b, cb, cc):
    return rect(0, 0, 100, a, ca) + rect(0, a, 100, b - a, cb) + rect(0, b, 100, 100 - b, cc)


def stripes(n, c1, c2):
    return "".join(rect(0, i * 100 / n, 100, 100 / n + 0.1, c2 if i % 2 else c1) for i in range(n))


def jack():
    """Union Jack with its centre moved into the triangle, so every arm of the crosses is seen."""
    x, y = 66, 34
    ends = [(0, 0), (100, 0), (100, 100), (x - 70, y + 70)]
    line = lambda w, c, d=0: "".join(f'<path d="M{x + d * sx} {y + d * sy}L{ex + d * sx} {ey + d * sy}" stroke="{c}" stroke-width="{w}"/>' for (ex, ey), (sx, sy) in zip(ends, [(-.6, 1), (-.6, -1), (.6, -1), (.6, 1)]))
    cross = lambda w, c: rect(x - w / 2, 0, w, 100, c) + rect(0, y - w / 2, 100, w, c)
    return rect(0, 0, 100, 100, "#012169") + line(13, "#fff") + line(4.4, "#c8102e", 1.6) + cross(21, "#fff") + cross(12.5, "#c8102e")


def serrated(x, d, n, c1, c2):
    """Bahrain: n white points on red."""
    h = 100 / n
    pts = " ".join(f"{x},{i * h:.2f} {x + d},{(i + .5) * h:.2f}" for i in range(n))
    return rect(0, 0, 100, 100, c2) + f'<polygon points="0,0 {pts} {x},100 0,100" fill="{c1}"/>'


FULL = (0, 0, 640, 480)
ART = {
    "jp": lambda: rect(0, 0, 100, 100, "#fff") + '<circle cx="69" cy="31" r="20" fill="#bc002d"/>',
    "tr": lambda: rect(0, 0, 100, 100, "#e30a17") + part("tr", (120, 100, 340, 280), 47, 9.5, 47),
    "cn": lambda: rect(0, 0, 100, 100, "#ee1c25") + part("cn", (20, 20, 290, 240), 43, 5, 53),
    "ca": lambda: columns(36, "#d52b1e", 84, "#fff", "#d52b1e") + part("ca", (185, 85, 270, 310), 42.5, 7, 35),
    "us": lambda: stripes(13, "#bd3d44", "#fff") + rect(45, 0, 55, 600 / 13, "#192f5d") + "".join(star(51.5 + i * 10.5 + (j % 2) * 0, 6 + j * 11.4, 4.1, 5, .382) for j in range(4) for i in range(5)),
    "au": lambda: rect(0, 0, 100, 100, "#012169") + part("gb", FULL, 46, 0, 54, 42) + star(84, 61, 9.5, 7, .45) + star(67, 53, 4.6, 7, .45) + star(95, 49, 3.8, 7, .45) + star(94.5, 79, 4.6, 7, .45) + star(33, 14, 4.6, 7, .45),
    "gb": jack,
    "es": lambda: rows(19, "#aa151b", 70, "#f1bf00", "#aa151b") + part("es", (110, 140, 215, 200), 55, 22, 35),
    "my": lambda: stripes(14, "#c00", "#fff") + part("my", (0, 0, 320, 274), 41, 0, 59, 50),
    "sg": lambda: rows(54, "#ed2939", 100, "#fff", "#fff") + part("sg", (30, 15, 290, 210), 43, 6, 54),
    "az": lambda: rows(20, "#0098c3", 61, "#ed2939", "#3f9c35") + part("az", (185, 165, 270, 150), 53, 27, 44),
    "mx": lambda: columns(36, "#006847", 84, "#fff", "#ce1126") + part("mx", (222, 135, 196, 205), 42, 6, 37),
    "br": lambda: rect(0, 0, 100, 100, "#229e45") + part("br", FULL, 34, 4, 65),
    "bh": lambda: serrated(46, 16, 5, "#fff", "#ce1126"),
    "sa": lambda: rect(0, 0, 100, 100, "#165d31") + part("sa", (120, 90, 400, 300), 44, 6, 52),
    "pt": lambda: columns(57, "#006600", 57, "#f00", "#f00") + part("pt", (130, 115, 252, 250), 39, 9, 37),
}


def triangle(code):
    art = ART[code]() if code in ART else part(code, FULL, 0, 0, 100, 100)
    return f'<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 100 100" preserveAspectRatio="none">{art}</svg>'
