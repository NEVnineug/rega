"""Optimize source images from assets-src/ into docs/assets/img/ (WebP, responsive widths).

Run: python3 scripts/images.py
Writes docs/assets/img/manifest.json with intrinsic sizes used by the HTML generator
(width/height attributes prevent layout shift).
"""
import json
import os
import sys
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "assets-src"
OUT = ROOT / "docs" / "assets" / "img"

# group -> list of target widths (never upscaled)
WIDTHS = {
    "banners": [640, 1010],
    "content": [660],
    "photos": [640, 1100, 1800],
    "albums": [480, 1280],
}
# Larger variants for full-bleed images
EXTRA_WIDTHS = {"photos/drift": [640, 1100, 1800, 2400]}
QUALITY = 74


def save_variants(src: Path, rel: str, widths, manifest):
    im = Image.open(src)
    im = ImageOps.exif_transpose(im).convert("RGB")
    w0, h0 = im.size
    out_sizes = []
    for w in widths:
        w = min(w, w0)
        if out_sizes and w == out_sizes[-1]:
            continue
        h = round(h0 * w / w0)
        dst = OUT / f"{rel}-{w}.webp"
        dst.parent.mkdir(parents=True, exist_ok=True)
        if not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime:
            im.resize((w, h), Image.LANCZOS).save(dst, "WEBP", quality=QUALITY, method=6)
        out_sizes.append(w)
    manifest[rel] = {"w": w0, "h": h0, "sizes": out_sizes}


def main():
    manifest = {}
    previous = {}
    if (OUT / "manifest.json").exists():
        previous = json.loads((OUT / "manifest.json").read_text())
    for group, widths in WIDTHS.items():
        base = SRC / group
        if not base.exists():
            # Source not in the checkout (e.g. albums are git-ignored): keep the already built variants.
            print("skip", base, "(keeping built files)", file=sys.stderr)
            manifest.update({k: v for k, v in previous.items() if k.startswith(group + "/")})
            continue
        for src in sorted(base.rglob("*")):
            if src.suffix.lower() not in (".jpg", ".jpeg", ".png"):
                continue
            rel = str(src.relative_to(SRC).with_suffix("")).replace(os.sep, "/")
            save_variants(src, rel, EXTRA_WIDTHS.get(rel, widths), manifest)

    # brand
    logo = Image.open(SRC / "brand" / "logo.png").convert("RGBA")
    for h in (48, 96):
        w = round(logo.width * h / logo.height)
        (OUT / "brand").mkdir(parents=True, exist_ok=True)
        logo.resize((w, h), Image.LANCZOS).save(OUT / "brand" / f"logo-{h}.webp", "WEBP", quality=90, method=6)
        logo.resize((w, h), Image.LANCZOS).save(OUT / "brand" / f"logo-{h}.png", optimize=True)
    manifest["brand/logo"] = {"w": logo.width, "h": logo.height}

    # Open Graph image 1200x630 (logo on brand graphite)
    og = Image.new("RGBA", (1200, 630), (22, 24, 27, 255))
    lw = 820
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    og.alpha_composite(lg, ((1200 - lg.width) // 2, (630 - lg.height) // 2))
    og.convert("RGB").save(OUT / "brand" / "og.jpg", quality=86)

    # Apple touch icon 180x180
    ic = Image.new("RGBA", (180, 180), (29, 32, 36, 255))
    lw = 150
    lg = logo.resize((lw, round(logo.height * lw / logo.width)), Image.LANCZOS)
    ic.alpha_composite(lg, ((180 - lg.width) // 2, (180 - lg.height) // 2))
    ic.convert("RGB").save(OUT / "brand" / "apple-touch-icon.png", optimize=True)

    (OUT / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=0))
    print(f"{len(manifest)} images")


if __name__ == "__main__":
    main()
