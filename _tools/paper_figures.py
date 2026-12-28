"""Build missing Figure 1 previews for accepted papers. Run from repository root."""
import argparse
import io
import re
import sys
import time
import urllib.request
from pathlib import Path
from urllib.parse import urlparse, parse_qs

import fitz
import yaml
from PIL import Image

OUTPUT = Path("assets/images/papers")
HOSTS = {"arxiv.org", "openreview.net", "aclanthology.org", "proceedings.mlr.press"}
LIMIT = 60 * 1024 * 1024


def pdf_urls(paper):
    if paper.get("pdf"):
        yield paper["pdf"]
    links = paper["links"]
    for key in ("arXiv", "ACL Anthology", "OpenReview"):
        if not links.get(key):
            continue
        url = urlparse(links[key])
        if key == "arXiv":
            yield "https://arxiv.org/pdf/" + url.path.split("/")[-1]
        elif key == "ACL Anthology":
            yield "https://aclanthology.org/" + url.path.strip("/") + ".pdf"
        elif "id" in parse_qs(url.query):
            yield "https://openreview.net/pdf?id=" + parse_qs(url.query)["id"][0]


def checked(url):
    parsed = urlparse(url)
    if parsed.scheme != "https" or parsed.netloc not in HOSTS:
        raise ValueError("Unsupported PDF host")
    return url


class Redirects(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, checked(newurl))


def fetch(url):
    opener = urllib.request.build_opener(Redirects)
    with opener.open(checked(url), timeout=35) as response:
        data = response.read(LIMIT + 1)
    if len(data) > LIMIT or not data.startswith(b"%PDF-"):
        raise ValueError("Not a PDF or over size limit")
    return data


def locate(doc, number):
    """Use caption geometry for columns and whitespace above it for the upper edge."""
    label = re.compile(rf"^\s*Fig(?:ure|\.)\s*{number}\s*[:.]", re.I)
    for page in doc.pages(0, min(10, len(doc))):
        for block in page.get_text("dict", flags=3)["blocks"]:
            for line in block.get("lines", []):
                if not label.match("".join(s["text"] for s in line["spans"])):
                    continue
                x0, y, x1, _ = line["bbox"]
                width = page.rect.width
                left, right = x0 - 3, width - x0 + 3
                if x0 > width * .45:  # right column
                    right = x1 + 4
                elif x1 < width * .498 and x0 < width * .14:
                    right = width / 2 - 6
                if y < 90 or right - left < 110:
                    continue
                # Work in PDF points. A band can include vector artwork, labels and photos.
                area = fitz.Rect(left, 0, right, y - 2) & page.rect
                mask = page.get_pixmap(clip=area, colorspace=fitz.csGRAY)
                pixels = mask.samples
                rows = [j for j in range(mask.height)
                        if min(pixels[j*mask.stride:(j+1)*mask.stride]) < 228]
                if not rows or y - rows[-1] > 49:
                    continue
                bottom = rows[-1]
                top = bottom
                for row in reversed(rows[:-1]):
                    if top - row > 10 and bottom - top > 40:
                        break
                    top = row
                if bottom - top >= 45:
                    return page.number, fitz.Rect(left, max(0, top - 3), right, bottom + 3)
    raise ValueError("No unambiguous figure caption found. Set figure_crop.")


def render(data, paper, target):
    with fitz.open(stream=data, filetype="pdf") as doc:
        if paper.get("figure_crop"):
            page, *coords = paper["figure_crop"]
            index, rect = page - 1, fitz.Rect(coords)
        else:
            index, rect = locate(doc, int(paper.get("figure", 1)))
        rect &= doc[index].rect
        if rect.is_empty or not .45 <= rect.width / rect.height <= 7:
            raise ValueError("Check the figure aspect ratio")
        scale = min(1440 / rect.width, 1150 / rect.height, 5)
        pix = doc[index].get_pixmap(clip=rect, matrix=fitz.Matrix(scale, scale), alpha=False)
        result = io.BytesIO()
        Image.frombytes("RGB", (pix.width, pix.height), pix.samples).save(result, "WEBP", quality=91)
        target.write_bytes(result.getvalue())
        print(target.name, "page", index + 1, "crop", [round(v) for v in rect])


def options():
    parser = argparse.ArgumentParser()
    parser.add_argument("--only", help="Regenerate just this paper by its art key")
    parser.add_argument("--local", type=Path, help="Directory of PDFs named <art>.pdf")
    parser.add_argument("--watch", action="store_true", help="Watch for new or accepted papers until Ctrl+C")
    return parser.parse_args()


def build(args):
    OUTPUT.mkdir(parents=True, exist_ok=True)
    failed = []
    for path in sorted(Path("_publications").glob("**/*.md")):
        paper = yaml.safe_load(path.read_text(encoding="utf-8").split("---", 2)[1])
        if paper.get("accepted") is not True:
            continue
        key = paper["art"]
        if not re.fullmatch("[a-z0-9-]+", key):
            raise ValueError("Invalid art key")
        target = OUTPUT / (key + ".webp")
        if (args.only and args.only != key) or (target.exists() and not args.only):
            continue
        if args.local:
            pdf = args.local / (key + ".pdf")
            if not pdf.is_file():
                failed.append(key)
                continue
            try:
                render(pdf.read_bytes(), paper, target)
            except Exception as exc:
                print(key, str(exc), file=sys.stderr)
                failed.append(key)
            continue
        for url in pdf_urls(paper):
            try:
                render(fetch(url), paper, target)
                break
            except Exception as exc:
                print(key, str(exc), file=sys.stderr)
        else:
            failed.append(key)
    if failed:
        print("Could not generate previews:", ", ".join(failed), file=sys.stderr)
        return 1
    return 0


def main():
    args = options()
    if not args.watch:
        return build(args)
    previous = None
    try:
        while True:
            files = list(Path("_publications").glob("**/*.md"))
            if args.local:
                files.extend(args.local.glob("*.pdf"))
            state = {p: p.stat().st_mtime_ns for p in files if p.is_file()}
            if state != previous:
                try:
                    build(args)
                except (yaml.YAMLError, KeyError, ValueError, IndexError) as exc:
                    print("Check publication metadata:", exc, file=sys.stderr)
                previous = state
            time.sleep(3)
    except KeyboardInterrupt:
        return 0


if __name__ == "__main__":
    sys.exit(main())
