"""Run from repository root: python3 tools/check_links.py [--online] > links.csv
Online checks use curl. Review HTTP errors manually before removing anything.
"""
import csv
import json
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from urllib.parse import urljoin

root = Path(__file__).resolve().parents[1]
data = (root / "data/recipes.js").read_text(encoding="utf-8")
recipes = json.loads(data.split("=", 1)[1].strip().rstrip(";"))
base = "https://doggy88.github.io/egyszeru-receptek/"


def check(item):
    recipe, key = item
    value = recipe[key]
    link = urljoin(base, value)
    result = "unchecked"
    if not value:
        result = "missing"
    elif link.startswith(base) and (root / link[len(base):]).is_file():
        result = "local"
    elif "--online" in sys.argv:
        proc = subprocess.run([
            "curl", "-sL", "--proto", "=https,http", "--max-redirs", "5",
            "--max-time", "12", "--max-filesize", "5000000",
            "-o", "/dev/null", "-w", "%{http_code} %{content_type}", link
        ], capture_output=True, text=True)
        status, _, mime = proc.stdout.partition(" ")
        result = f"curl-{proc.returncode}" if proc.returncode else status
        if result == "200" and key == "image" and not mime.startswith("image/"):
            result = "unexpected-type " + mime
    elif link.startswith(base):
        result = "missing-local"
    return recipe["title"], key, result, value


if __name__ == "__main__":
    writer = csv.writer(sys.stdout)
    writer.writerow(["title", "field", "status", "link"])
    with ThreadPoolExecutor(max_workers=5) as pool:
        for row in pool.map(check, ((r, k) for r in recipes for k in ("url", "image"))):
            writer.writerow(row)
            sys.stdout.flush()
