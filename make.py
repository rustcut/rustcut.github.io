#!/usr/bin/env python3
"""Puts the pages together: pages/frame.html around pages/CODE/*.html, with what stands in facts.toml. A language is a folder and a section there.
python3 make.py writes them, python3 make.py --check only says whether they are up to date."""
import html, pathlib, re, sys, tomllib

HERE = pathlib.Path(__file__).parent
SITE = "https://rustcut.github.io"
# in the order of the menu, by the names of the files. The first page is not in it, the crab leads there
MENU = ["features", "guide", "install", "roadmap", "safe", "versions", "help"]

ALL = tomllib.loads((HERE / "facts.toml").read_text())
LANGS = [k for k, v in ALL.items() if isinstance(v, dict)]


def facts(lang):
    """The texts of one language and the plain values. A key that ends in _NAME takes the place of the one without, once NAME is true"""
    f = {k: v for k, v in ALL.items() if not isinstance(v, dict)} | ALL[lang]
    for on in [k for k, v in f.items() if v is True]:
        f |= {k.removesuffix("_" + on): v for k, v in f.items() if k.endswith("_" + on)}
    f["open"] = f["all"] - f["done"] - f["begun"]
    return f


def fill(text, f):
    """{{key}}, and <!--if key-->...<!--else-->...<!--end-->"""
    choose = lambda m: (m[2] if f[m[1]] else m[3] or "")
    text = re.sub(r"<!--if (\w+)-->\n?(.*?)(?:<!--else-->\n?(.*?))?<!--end-->\n?", choose, text, flags=re.S)

    def value(m):
        v = f[m[1]]
        return "\n".join(f"    <li>{x}</li>" for x in v) if isinstance(v, list) else str(v)

    return re.sub(r"\{\{(\w+)\}\}", value, text)


def page(lang, name):
    head, body = (HERE / f"pages/{lang}/{name}.html").read_text().split("\n\n", 1)
    f = facts(lang) | dict(line.split(": ", 1) for line in head.splitlines())
    path = "" if name == "index" else name + "/"
    switch = [
        f'<a href="{t["root"]}{path}" lang="{t["tag"]}" hreflang="{l}" data-also="{t["also"]}"' + (' aria-current="true"' if l == lang else "") + f'>{t["name"]}</a>'
        for l, t in ((l, ALL[l]) for l in LANGS)
    ]
    link = lambda n: f'<a href="{f["root"]}{n}/"' + (' aria-current="page"' if n == name else "") + f">{f['menu_' + n]}</a>"
    f |= {"lang": lang, "path": path, "here": f["root"] + path, "body": body, "switch": "\n      ".join(switch), "alternates": "\n".join(alternates(path, "link")), "menu": "\n    ".join(map(link, MENU))}
    f.setdefault("short", f["title"])
    f["first"] = name == "index"
    # twice: the body and the facts have places to fill as well
    return fill(fill((HERE / "pages/frame.html").read_text(), f), f)


def alternates(path, tag):
    """The same page in every language, for search engines. Whoever speaks none of them gets English"""
    places = [(l, ALL[l]["root"]) for l in LANGS] + [("x-default", "/")]
    end = "/" if tag != "link" else ""
    return [f'<{tag} rel="alternate" hreflang="{l}" href="{SITE}{root}{path}"{end}>' for l, root in places]


def write(to, text, old):
    if not to.exists() or to.read_text() != text:
        old.append(str(to.relative_to(HERE)))
        if "--check" not in sys.argv:
            to.parent.mkdir(parents=True, exist_ok=True)
            to.write_text(text)


def main():
    old, places = [], []
    for lang in LANGS:
        for source in sorted((HERE / "pages" / lang).glob("*.html")):
            to = HERE / ALL[lang]["root"][1:] / ("" if source.stem == "index" else source.stem) / "index.html"
            text = page(lang, source.stem)
            assert "{{" not in text and "<!--if" not in text, to
            write(to, text, old)
            path = "" if source.stem == "index" else source.stem + "/"
            places.append((f"{SITE}{ALL[lang]['root']}{path}", "".join(alternates(path, "xhtml:link"))))
    # so search engines find all of them
    each = "".join(f"<url><loc>{p}</loc>{others}</url>\n" for p, others in places)
    write(HERE / "sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n{each}</urlset>\n', old)
    # the same as a plain list: Google would not read the other one on 1 January 2027, and did not say why
    write(HERE / "sitemap.txt", "".join(f"{p}\n" for p, _ in places), old)
    write(HERE / "robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", old)
    print("\n".join(old) or "nothing changed")
    return 1 if old and "--check" in sys.argv else 0


sys.exit(main())
