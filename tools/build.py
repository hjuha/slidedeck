"""Build a deck into one self-contained HTML file.

    python3 tools/build.py [src/deck.html] [-o dist/deck.html] [--base-url https://host/path/] [--no-preview]

Stylesheets and scripts named in the page are inlined. The build also saves a share preview next to the
output, <name>-preview.png: a 1200 x 630 picture of the cover, taken after the cover's animations have run.
It is named in the Open Graph and Twitter tags of the page, together with the page's <title> and
<meta name="description">. Sharing sites want an absolute address for the picture, so pass --base-url
once the deck has a public address.
"""
import argparse, html as htmllib, pathlib, re, shutil, sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
W, H = 1200, 630


def inline(page):
    text, folder = page.read_text(), page.parent
    text = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: "<style>\n" + (folder / m.group(1)).read_text() + "</style>", text)
    return re.sub(r'<script src="([^"]+)"></script>', lambda m: "<script>\n" + (folder / m.group(1)).read_text().replace("</script", "<\\/script") + "</script>", text)


def share_tags(text, out, base):
    find = lambda pat: htmllib.unescape((re.search(pat, text) or [None, ""])[1])
    title, desc = find(r"<title>(.*?)</title>"), find(r'<meta name="description" content="([^"]*)"')
    alt = find(r'<meta name="preview-alt" content="([^"]*)"') or "Cover slide: " + title
    img, e = base + out.stem + "-preview.png", lambda s: htmllib.escape(s, quote=True)
    tags = ['<meta property="og:type" content="website">', f'<meta property="og:title" content="{e(title)}">']
    if desc: tags.append(f'<meta property="og:description" content="{e(desc)}">')
    # the page's own address: a file named index.html is reached under the address of its folder
    if base: tags.append(f'<meta property="og:url" content="{e(base if out.name == "index.html" else base + out.name)}">')
    tags += [f'<meta property="og:image" content="{e(img)}">', '<meta property="og:image:type" content="image/png">',
             f'<meta property="og:image:width" content="{W}">', f'<meta property="og:image:height" content="{H}">',
             f'<meta property="og:image:alt" content="{e(alt)}">', '<meta name="twitter:card" content="summary_large_image">',
             f'<meta name="twitter:title" content="{e(title)}">']
    if desc: tags.append(f'<meta name="twitter:description" content="{e(desc)}">')
    tags += [f'<meta name="twitter:image" content="{e(img)}">', f'<meta name="twitter:image:alt" content="{e(alt)}">']
    text = re.sub(r'<!--.*?-->\n?|<meta name="preview-alt" content="[^"]*">\n?', "", text, flags=re.S)
    block = "\n".join(tags) + "\n"
    at = text.find("<style>")                                # the embedded fonts alone are 100 kB: the tags must come before them
    return text[:at] + block + text[at:] if at >= 0 else text.replace("</head>", block + "</head>", 1)


def preview(out):
    """Open the built deck, wait until the cover has been still for two seconds, save 1200 x 630."""
    from playwright.sync_api import sync_playwright
    from _pw import launch
    png = out.with_name(out.stem + "-preview.png")
    with sync_playwright() as p:
        browser = launch(p); page = browser.new_page(viewport={"width": W, "height": H})
        page.goto(out.resolve().as_uri() + "?thumb=1"); page.wait_for_timeout(400)
        quiet, waited = 0, 400
        while quiet < 2000 and waited < 12000:              # timers start animations late, so one quiet moment is not enough
            page.wait_for_timeout(250); waited += 250
            quiet = 0 if page.evaluate("document.getAnimations().some(a => a.playState === 'running')") else quiet + 250
        page.screenshot(path=str(png)); browser.close()
    print(png, png.stat().st_size, "bytes")


def main():
    ap = argparse.ArgumentParser(description="Build a deck into one self-contained HTML file with a share preview.")
    ap.add_argument("page", nargs="?", default=str(ROOT / "src" / "deck.html")); ap.add_argument("-o", "--out")
    ap.add_argument("--base-url", default="", help="public address of the folder the deck is served from")
    ap.add_argument("--no-preview", action="store_true", help="skip the preview picture (no browser needed)")
    a = ap.parse_args()
    page = pathlib.Path(a.page); out = pathlib.Path(a.out) if a.out else ROOT / "dist" / (("style-guide" if page.stem == "guide" else page.stem) + ".html")
    base = a.base_url.rstrip("/") + "/" if a.base_url else ""
    if not a.no_preview:
        try:
            import playwright  # noqa: F401
        except ImportError:
            if shutil.which("uv"):
                from _pw import need; need("playwright")      # starts this build again through uv
            print("no preview picture: Playwright is not installed (pip install playwright && playwright install chromium)"); a.no_preview = True
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(share_tags(inline(page), out, base)); print(out, out.stat().st_size, "bytes")
    if not a.no_preview:
        preview(out)
        if not base: print("note: the preview is named by file name only; add --base-url https://... when the deck has a public address")


if __name__ == "__main__":
    sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); main()
