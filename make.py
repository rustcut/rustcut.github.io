#!/usr/bin/env python3
"""Puts the pages together: pages/frame.html around pages/en/*.html and pages/ru/*.html, with what stands in facts.toml.
python3 make.py writes them, python3 make.py --check only says whether they are up to date."""
import html, pathlib, re, sys, tomllib

HERE = pathlib.Path(__file__).parent
SITE = "https://rustcut.github.io"
# in the order of the menu, by the names of the files. The first page is not in it, the crab leads there
MENU = ["features", "install", "roadmap", "safe", "versions", "help"]


def facts(lang):
    """The texts of one language and the plain values. A key that ends in _NAME takes the place of the one without, once NAME is true"""
    all = tomllib.loads((HERE / "facts.toml").read_text())
    f = {k: v for k, v in all.items() if not isinstance(v, dict)} | all[lang]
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
    other = "/" + path if lang == "ru" else f"/ru/{path}"
    link = lambda n: f'<a href="{f["root"]}{n}/"' + (' aria-current="page"' if n == name else "") + f">{f['menu_' + n]}</a>"
    f |= {"lang": lang, "path": path, "here": f["root"] + path, "other": other, "body": body, "menu": "\n    ".join(map(link, MENU))}
    f.setdefault("short", f["title"])
    f["english"] = lang == "en"
    f["first"] = name == "index"
    # twice: the body and the facts have places to fill as well
    return fill(fill((HERE / "pages/frame.html").read_text(), f), f)


def write(to, text, old):
    if not to.exists() or to.read_text() != text:
        old.append(str(to.relative_to(HERE)))
        if "--check" not in sys.argv:
            to.parent.mkdir(parents=True, exist_ok=True)
            to.write_text(text)


def main():
    old, places = [], []
    for lang, root in ("en", ""), ("ru", "ru/"):
        for source in sorted((HERE / "pages" / lang).glob("*.html")):
            to = HERE / root / ("" if source.stem == "index" else source.stem) / "index.html"
            text = page(lang, source.stem)
            assert "{{" not in text and "<!--if" not in text, to
            write(to, text, old)
            places.append(f"{SITE}/{to.parent.relative_to(HERE)}/".replace("/./", "/"))
    # so search engines find all of them
    each = "".join(f"<url><loc>{p}</loc></url>\n" for p in places)
    write(HERE / "sitemap.xml", f'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n{each}</urlset>\n', old)
    write(HERE / "robots.txt", f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n", old)
    print("\n".join(old) or "nothing changed")
    return 1 if old and "--check" in sys.argv else 0


sys.exit(main())
