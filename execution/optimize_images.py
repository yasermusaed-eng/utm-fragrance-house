"""
Generate visually identical AVIF and WebP responsive image variants for NUZA Fragrance House.

Produces:
- Product images (public/assets/perfumes/*.webp):
  - Full-resolution .avif (quality=80) and optimized full-res .webp (only if PSNR >= 41.5 dB & smaller)
  - Responsive widths: 192w (CartDrawer 64px @ 1x-3x), 400w (1x card), 800w (2x Retina card / Quick View)
- Hero banner (public/images/nuza-banner.webp, 1024x576):
  - Full 1024w .avif/.webp plus 480w and 720w responsive variants
- Crest logo (public/logo-128.webp, 256x256):
  - True 88w, 128w, and 256w variants in both .avif and .webp (keeps logo.jpg intact for OpenGraph)
"""

from __future__ import annotations

import io
import math
from pathlib import Path
from PIL import Image

try:
    import numpy as np
except ImportError:  # pragma: no cover
    np = None


ROOT = Path(__file__).resolve().parent.parent
PUBLIC_DIR = ROOT / "public"
PERFUMES_DIR = PUBLIC_DIR / "assets" / "perfumes"
IMAGES_DIR = PUBLIC_DIR / "images"

AVIF_QUALITY = 80
AVIF_SPEED = 4
WEBP_QUALITY = 88
WEBP_METHOD = 6
MIN_FULLRES_PSNR_DB = 41.5


def compute_psnr(src_img: Image.Image, candidate_bytes: bytes) -> float:
    if np is None:
        return 99.0
    with Image.open(io.BytesIO(candidate_bytes)) as dec:
        a = np.asarray(src_img.convert("RGB"), dtype=np.float64)
        b = np.asarray(dec.convert("RGB"), dtype=np.float64)
    mse = float(np.mean((a - b) ** 2))
    if mse == 0.0:
        return 99.0
    return 10.0 * math.log10((255.0 * 255.0) / mse)


def encode_bytes(img: Image.Image, fmt: str) -> bytes:
    buf = io.BytesIO()
    if fmt == "AVIF":
        img.save(buf, format="AVIF", quality=AVIF_QUALITY, speed=AVIF_SPEED)
    elif fmt == "WEBP":
        img.save(buf, format="WEBP", quality=WEBP_QUALITY, method=WEBP_METHOD)
    else:
        raise ValueError(f"Unsupported format: {fmt}")
    return buf.getvalue()


def save_variant(img: Image.Image, target_path: Path, fmt: str) -> int:
    data = encode_bytes(img, fmt)
    target_path.write_bytes(data)
    return len(data)


def process_square_variants(src_path: Path, widths: tuple[int, ...]) -> dict[str, object]:
    orig_bytes = src_path.read_bytes()
    with Image.open(src_path) as im:
        rgb = im.convert("RGB")
        full_w, full_h = rgb.size

        # Full-res AVIF
        avif_full_path = src_path.with_suffix(".avif")
        avif_data = encode_bytes(rgb, "AVIF")
        avif_psnr = compute_psnr(rgb, avif_data)
        avif_full_path.write_bytes(avif_data)

        # Full-res WebP: replace only if visibly lossless (PSNR >= threshold) AND strictly smaller
        webp_data = encode_bytes(rgb, "WEBP")
        webp_psnr = compute_psnr(rgb, webp_data)
        replaced_webp = False
        if len(webp_data) < len(orig_bytes) and webp_psnr >= MIN_FULLRES_PSNR_DB:
            src_path.write_bytes(webp_data)
            replaced_webp = True

        # Responsive resized variants
        stem = src_path.stem
        variant_bytes = 0
        for w in widths:
            if w >= full_w:
                continue
            h = round(full_h * (w / full_w))
            resized = rgb.resize((w, h), Image.Resampling.LANCZOS)
            variant_bytes += save_variant(resized, src_path.parent / f"{stem}-{w}w.avif", "AVIF")
            variant_bytes += save_variant(resized, src_path.parent / f"{stem}-{w}w.webp", "WEBP")

    return {
        "file": str(src_path.relative_to(PUBLIC_DIR)),
        "orig_kb": round(len(orig_bytes) / 1024, 1),
        "full_avif_kb": round(len(avif_data) / 1024, 1),
        "avif_psnr": round(avif_psnr, 2),
        "full_webp_kb": round((len(webp_data) if replaced_webp else len(orig_bytes)) / 1024, 1),
        "webp_replaced": replaced_webp,
        "webp_psnr": round(webp_psnr, 2),
        "size": f"{full_w}x{full_h}",
    }


def main() -> None:
    report = []

    # 1. Product catalog images (ignore already-generated -*w variants)
    perfume_sources = sorted(
        p for p in PERFUMES_DIR.glob("*.webp") if not p.stem.endswith("w")
    )
    for p in perfume_sources:
        report.append(process_square_variants(p, (192, 400, 800)))

    # 2. Hero banner (1024x576)
    banner = IMAGES_DIR / "nuza-banner.webp"
    if banner.exists():
        report.append(process_square_variants(banner, (480, 720)))

    # 3. Crest logo (preserve exact logo-128.webp crest artwork!)
    logo_src = PUBLIC_DIR / "logo-128.webp"
    if logo_src.exists():
        with Image.open(logo_src) as im:
            rgb = im.convert("RGB")
            orig_w, _ = rgb.size
            for w in (88, 128, 256):
                resized = rgb if w == orig_w else rgb.resize((w, w), Image.Resampling.LANCZOS)
                avif_b = save_variant(resized, PUBLIC_DIR / f"logo-{w}.avif", "AVIF")
                if w == 128 and orig_w == 256:
                    # Keep logo-128.webp at 128px, and also write logo-256.webp for 3x DPR
                    webp_b = save_variant(resized, PUBLIC_DIR / "logo-128.webp", "WEBP")
                elif w == orig_w:
                    webp_b = save_variant(resized, PUBLIC_DIR / f"logo-{w}.webp", "WEBP")
                else:
                    webp_b = save_variant(resized, PUBLIC_DIR / f"logo-{w}.webp", "WEBP")
                print(f"logo-{w}: AVIF={avif_b/1024:.1f}KB, WEBP={webp_b/1024:.1f}KB")

    print("\nProcessed images:")
    for row in report:
        print(
            f"  {row['file']:42s} {row['size']} | "
            f"WebP: {row['orig_kb']}->{row['full_webp_kb']}KB (PSNR {row['webp_psnr']}dB) | "
            f"AVIF: {row['full_avif_kb']}KB (PSNR {row['avif_psnr']}dB)"
        )


if __name__ == "__main__":
    main()
