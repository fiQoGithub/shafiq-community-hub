#!/usr/bin/env python3
"""Dependency-free checks for Explore Malaysia's static website.

Run: python3 scripts/check_site.py
Checks are deliberately limited; manual mobile, security and live-site tests remain required.
"""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import sys

ROOT = Path(__file__).resolve().parents[1]
PAGES = [ROOT / "index.html", ROOT / "property-talk.html"]

class PageParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.ids = set()
        self.links = []
        self.labels = set()
        self.fields = set()
        self.titles = []
        self.in_title = False
        self.images_missing_alt = 0

    def handle_starttag(self, tag, attrs):
        a = dict(attrs)
        if "id" in a:
            self.ids.add(a["id"])
        if tag == "a" and "href" in a:
            self.links.append(a["href"])
        if tag == "label" and "for" in a:
            self.labels.add(a["for"])
        if tag in ("input", "select", "textarea") and a.get("id") and a.get("type") != "hidden":
            self.fields.add(a["id"])
        if tag == "img" and "alt" not in a:
            self.images_missing_alt += 1
        if tag == "title":
            self.in_title = True

    def handle_data(self, data):
        if self.in_title:
            self.titles.append(data)

    def handle_endtag(self, tag):
        if tag == "title":
            self.in_title = False

def main():
    errors = []
    pages = {}
    for file in PAGES:
        if not file.is_file():
            errors.append(f"Missing required page: {file.name}")
            continue
        source = file.read_text(encoding="utf-8")
        p = PageParser()
        p.feed(source)
        pages[file.resolve()] = p
        if not "".join(p.titles).strip():
            errors.append(f"{file.name}: missing page title")
        if 'name="viewport"' not in source:
            errors.append(f"{file.name}: missing viewport meta tag")
        if p.images_missing_alt:
            errors.append(f"{file.name}: {p.images_missing_alt} images missing alt text")
        for field in p.fields - p.labels:
            errors.append(f"{file.name}: input {field!r} lacks matching label")
    for file, p in pages.items():
        for href in p.links:
            parsed = urlsplit(href)
            if parsed.scheme or parsed.netloc or href.startswith(("mailto:", "tel:", "//")):
                continue
            target = unquote(parsed.path)
            destination = (file.parent / target).resolve() if target else file
            if destination.is_dir():
                destination /= "index.html"
            if not destination.is_file():
                errors.append(f"{file.name}: broken local link {href!r}")
                continue
            if parsed.fragment:
                target_page = pages.get(destination)
                if target_page is None:
                    target_page = PageParser()
                    target_page.feed(destination.read_text(encoding="utf-8"))
                if unquote(parsed.fragment) not in target_page.ids:
                    errors.append(f"{file.name}: missing anchor in {href!r}")
    if errors:
        for error in errors:
            print("FAIL:", error)
        return 1
    print(f"PASS: {len(pages)} pages checked for local links, anchors, labels, titles, viewport and image alt attributes.")
    print("NOTE: Live deployment, browser functionality, contrast, keyboard and security require separate tests.")
    return 0

if __name__ == "__main__":
    sys.exit(main())
