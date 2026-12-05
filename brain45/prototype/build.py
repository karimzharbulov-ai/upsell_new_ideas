"""Bundle src/ into one self-contained index.html (the artifact CSP only allows inline CSS/JS).

The output is pure ASCII: every non-ASCII character in the JS becomes a \\uXXXX escape and
in the CSS a CSS escape, so the page reads correctly whatever text encoding a viewer assumes.
"""
from pathlib import Path

ROOT = Path(__file__).resolve().parent
SRC = ROOT / "src"
JS_ORDER = [
    "js/core.js", "js/art.js", "js/funnel.js", "js/paywall.js", "js/app.js", "js/guide.js", "js/shots.js",
    "js/games/pairs.js", "js/games/sudoku.js", "js/games/shopping.js", "js/games/wordsearch.js",
    "js/games/crossword.js", "js/games/checkers.js", "js/games/chess.js", "js/games/quickspot.js",
    "js/boot.js",
]


def js_ascii(text: str) -> str:
    out = []
    for ch in text:
        if ord(ch) < 128:
            out.append(ch)
        else:  # UTF-16 code units, so emoji become surrogate pairs
            units = ch.encode("utf-16-be")
            for i in range(0, len(units), 2):
                out.append("\\u%04x" % int.from_bytes(units[i:i + 2], "big"))
    return "".join(out)


def css_ascii(text: str) -> str:
    return "".join(ch if ord(ch) < 128 else "\\%06x" % ord(ch) for ch in text)


def main() -> None:
    template = (SRC / "template.html").read_text(encoding="utf-8")
    css = css_ascii((SRC / "styles.css").read_text(encoding="utf-8"))
    js = js_ascii("\n".join((SRC / p).read_text(encoding="utf-8") for p in JS_ORDER))
    if "</script" in js.lower():
        raise SystemExit("JS contains a closing script tag")
    out = template.replace("/*CSS*/", css).replace("/*JS*/", js)
    if any(ord(c) > 127 for c in out):
        raise SystemExit("non-ASCII characters left in index.html")
    (ROOT / "index.html").write_text(out, encoding="ascii")
    print(f"index.html: {len(out) // 1024} KB, ASCII only")


if __name__ == "__main__":
    main()
