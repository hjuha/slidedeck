"""Shared by the tools that need a browser: use Playwright, or re-run the tool through uv if it is missing."""
import os, shutil, sys

HELP = ("This tool needs Playwright with a Chromium browser:\n"
        "  pip install playwright && playwright install chromium\n"
        "or, with uv installed, only the browser:  uv run --with playwright playwright install chromium")


def need(*packages):
    """Make sure the packages can be imported; otherwise start the same command again through uv."""
    packages = packages or ("playwright",)
    try:
        for name in packages: __import__({"fonttools": "fontTools"}.get(name, name))
    except ImportError:
        if os.environ.get("SLIDEDECK_VIA_UV") or not shutil.which("uv"): sys.exit(HELP if "playwright" in packages else "Missing Python packages: " + ", ".join(packages))
        os.environ["SLIDEDECK_VIA_UV"] = "1"
        args = [a for name in packages for a in ("--with", name)]
        os.execvp("uv", ["uv", "run", "-q", *args, "python", *sys.argv])


def launch(p):
    try:
        return p.chromium.launch()
    except Exception as e:
        sys.exit(HELP + "\n(" + str(e).splitlines()[0] + ")")
