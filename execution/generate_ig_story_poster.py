"""
Generate the official 1080x1920 (9:16) Instagram Story poster for NUZA Fragrance House.

Editorial luxury campaign layout grounded in NUZA's actual studio photography,
DESIGN.md maroon-and-gold color tokens, disciplined 3-option hierarchy, and
strict zero-leak Custom Budget Blend separation.

Outputs:
  - public/images/nuza-ig-story-poster.png
"""

from __future__ import annotations

import base64
import html
import io
import json
import subprocess
from pathlib import Path

from PIL import Image
import qrcode

ROOT = Path(__file__).resolve().parent.parent
TMP_DIR = ROOT / ".tmp"
PUBLIC_DIR = ROOT / "public"
PRODUCTS_JSON = ROOT / "src" / "data" / "products.json"
OUT_PNG = PUBLIC_DIR / "images" / "nuza-ig-story-poster.png"
EDGE_EXE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

# Single-weight Phosphor Regular icons for inline contact channels only
PHOSPHOR_REGULAR_PATHS = {
    "whatsapp": (
        "M187.58,144.84l-32-16a8,8,0,0,0-8,.5l-14.69,9.8a40.55,40.55,0,0,1-16-16l9.8-14.69a8,8,0,0,0,"
        ".5-8l-16-32A8,8,0,0,0,104,64a40,40,0,0,0-40,40,88.1,88.1,0,0,0,88,88,40,40,0,0,0,40-40A8,8,0,0,0,"
        "187.58,144.84ZM152,176a72.08,72.08,0,0,1-72-72A24,24,0,0,1,99.29,80.46l11.48,23L101,118a8,8,0,"
        "0,0-.73,7.51,56.47,56.47,0,0,0,30.15,30.15A8,8,0,0,0,138,155l14.61-9.74,23,11.48A24,24,0,0,1,152,"
        "176ZM128,24A104,104,0,0,0,36.18,176.88L24.83,210.93a16,16,0,0,0,20.24,20.24l34.05-11.35A104,"
        "104,0,1,0,128,24Zm0,192a87.87,87.87,0,0,1-44.06-11.81,8,8,0,0,0-6.54-.67L40,216,52.47,178.6a8,"
        "8,0,0,0-.66-6.54A88,88,0,1,1,128,216Z"
    ),
    "instagram": (
        "M128,80a48,48,0,1,0,48,48A48.05,48.05,0,0,0,128,80Zm0,80a32,32,0,1,1,32-32A32,32,0,0,1,128,"
        "160ZM176,24H80A56.06,56.06,0,0,0,24,80v96a56.06,56.06,0,0,0,56,56h96a56.06,56.06,0,0,0,56-56V80"
        "A56.06,56.06,0,0,0,176,24Zm40,152a40,40,0,0,1-40,40H80a40,40,0,0,1-40-40V80A40,40,0,0,1,80,40h96"
        "a40,40,0,0,1,40,40ZM192,76a12,12,0,1,1-12-12A12,12,0,0,1,192,76Z"
    ),
}


def svg_icon(name: str, size: int = 19, color: str = "#D4AF37") -> str:
    d = PHOSPHOR_REGULAR_PATHS[name]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
        f'viewBox="0 0 256 256" fill="{color}" aria-hidden="true">'
        f'<path d="{d}"/></svg>'
    )


def prepare_full_banner_data_uri() -> str:
    """Load the official NUZA studio showcase photograph at native 1024x576."""
    src = PUBLIC_DIR / "images" / "nuza-banner.webp"
    with Image.open(src) as im:
        rgb = im.convert("RGB")
        buf = io.BytesIO()
        rgb.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def prepare_qr_data_uri(url: str = "https://nuzafh.com") -> str:
    qr = qrcode.QRCode(
        version=None,
        error_correction=qrcode.constants.ERROR_CORRECT_M,
        box_size=12,
        border=2,
    )
    qr.add_data(url)
    qr.make(fit=True)
    img = qr.make_image(fill_color="#0e0205", back_color="#FFFFFF").convert("RGB")
    buf = io.BytesIO()
    img.save(buf, format="PNG")
    b64 = base64.b64encode(buf.getvalue()).decode("ascii")
    return f"data:image/png;base64,{b64}"


def load_scent_names() -> list[str]:
    products = json.loads(PRODUCTS_JSON.read_text(encoding="utf-8"))
    return [str(p["name"]).strip() for p in products]


def build_html() -> str:
    banner_uri = prepare_full_banner_data_uri()
    qr_uri = prepare_qr_data_uri("https://nuzafh.com")
    scents = load_scent_names()

    rows = [scents[:4], scents[4:7], scents[7:]]
    scent_lines_html = "".join(
        '<div class="scent-line">'
        + ", ".join(html.escape(name) for name in row)
        + ("," if idx < len(rows) - 1 else ".")
        + "</div>"
        for idx, row in enumerate(rows)
        if row
    )

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NUZA Fragrance House — Instagram Story Poster</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;0,700;1,400;1,500&display=swap"
    rel="stylesheet"
  />
  <style>
    * {{
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }}

    html, body {{
      width: 1080px;
      height: 1920px;
      overflow: hidden;
      background-color: #0e0205;
      color: #f5ede4;
      font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text", "Segoe UI", system-ui, sans-serif;
      font-variant-numeric: lining-nums tabular-nums;
      font-feature-settings: "lnum" 1, "tnum" 1;
      -webkit-font-smoothing: antialiased;
    }}

    .poster {{
      position: relative;
      width: 1080px;
      height: 1920px;
      background-color: #0e0205;
      background-image:
        radial-gradient(85% 36% at 50% 41%, rgba(74, 14, 24, 0.42) 0%, transparent 72%),
        linear-gradient(180deg, #160408 0%, #0e0205 60%, #0e0205 100%);
      padding: 156px 64px 176px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}

    /* Quiet top meta row safely clear of IG Story UI */
    .masthead {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding-bottom: 16px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.24);
      font-size: 16px;
      font-weight: 600;
      color: #E2D4C6;
    }}

    .masthead-place {{
      color: #F6E3B4;
    }}

    /* Hero Editorial Typography */
    .hero-head {{
      margin-top: -4px;
    }}

    .hero-head h1 {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 74px;
      font-weight: 600;
      line-height: 1.02;
      letter-spacing: -0.02em;
      color: #FFFFFF;
    }}

    .hero-lead {{
      margin-top: 14px;
      font-size: 20px;
      font-weight: 400;
      line-height: 1.48;
      color: #E2D4C6;
      max-width: 820px;
    }}

    /* Full-bleed Studio Product Photograph matching 16:9 ratio cleanly */
    .photo-section {{
      margin-top: -2px;
    }}

    .hero-photo-wrap {{
      position: relative;
      margin: 0 -64px;
      width: 1080px;
      height: 586px;
      overflow: hidden;
      background-color: #0e0205;
    }}

    .hero-photo-wrap img {{
      width: 100%;
      height: 100%;
      object-fit: cover;
      object-position: center center;
      display: block;
    }}

    .hero-photo-wrap::after {{
      content: "";
      position: absolute;
      inset: 0;
      background:
        linear-gradient(180deg, #0e0205 0%, rgba(14, 2, 5, 0.45) 5%, transparent 13%, transparent 87%, rgba(14, 2, 5, 0.55) 95%, #0e0205 100%);
      pointer-events: none;
    }}

    .photo-spec-strip {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      padding: 12px 0 16px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.22);
      font-size: 16px;
      color: #E2D4C6;
    }}

    .photo-spec-strip strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    /* 3-Column Editorial Pricing Ledger (Max 3 options, 1 highlighted, zero SaaS cards) */
    .ledger-section {{
      padding-top: 4px;
    }}

    .ledger-heading {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      margin-bottom: 14px;
    }}

    .ledger-heading h2 {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 32px;
      font-weight: 600;
      color: #FFFFFF;
      letter-spacing: -0.01em;
    }}

    .ledger-heading span {{
      font-size: 16px;
      color: #B8A79A;
    }}

    .ledger-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid rgba(212, 175, 55, 0.28);
      border-bottom: 1px solid rgba(212, 175, 55, 0.28);
    }}

    .ledger-col {{
      padding: 18px 22px 20px;
      border-right: 1px solid rgba(212, 175, 55, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 212px;
    }}

    .ledger-col:first-child {{
      padding-left: 0;
    }}

    .ledger-col:last-child {{
      border-right: none;
      padding-right: 0;
    }}

    .ledger-col.is-featured {{
      background: linear-gradient(180deg, rgba(74, 14, 24, 0.44) 0%, rgba(29, 5, 12, 0.22) 100%);
      border-top: 2px solid #D4AF37;
      margin-top: -1px;
    }}

    .col-top {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 8px;
    }}

    .col-title {{
      font-size: 20px;
      font-weight: 700;
      color: #FFFFFF;
      letter-spacing: -0.01em;
    }}

    .col-tag {{
      font-size: 14px;
      font-weight: 700;
      color: #D4AF37;
    }}

    .col-sub {{
      font-size: 16px;
      color: #B8A79A;
      margin-top: 3px;
    }}

    .col-price {{
      margin-top: 12px;
      display: flex;
      align-items: baseline;
      gap: 7px;
    }}

    .col-price .from {{
      font-size: 16px;
      color: #E2D4C6;
    }}

    .col-price .rm {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 48px;
      font-weight: 700;
      color: #F6E3B4;
      line-height: 0.95;
      white-space: nowrap;
    }}

    .ledger-col.is-featured .col-price .rm {{
      color: #FFFFFF;
    }}

    .col-notes {{
      margin-top: 12px;
      font-size: 16px;
      line-height: 1.44;
      color: #E2D4C6;
    }}

    .col-notes strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    /* 11 Scents Editorial Index */
    .scents-block {{
      padding-bottom: 18px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.22);
    }}

    .scents-title {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 26px;
      font-weight: 600;
      color: #F6E3B4;
      margin-bottom: 6px;
    }}

    .scent-line {{
      font-size: 16px;
      font-weight: 400;
      line-height: 1.54;
      color: #E2D4C6;
    }}

    /* Bottom Logistics & Direct Order */
    .close-grid {{
      display: grid;
      grid-template-columns: 1fr auto;
      align-items: end;
      gap: 32px;
    }}

    .facts-stack {{
      display: flex;
      flex-direction: column;
      gap: 5px;
      font-size: 16px;
      line-height: 1.44;
      color: #E2D4C6;
      margin-bottom: 18px;
    }}

    .facts-stack strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    .order-cta-stack {{
      display: flex;
      flex-direction: column;
      gap: 10px;
    }}

    .order-url {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 50px;
      font-weight: 700;
      color: #FFFFFF;
      line-height: 0.96;
      letter-spacing: -0.01em;
    }}

    .order-contact {{
      display: flex;
      align-items: center;
      gap: 22px;
      font-size: 18px;
      font-weight: 600;
      color: #F6E3B4;
    }}

    .contact-item {{
      display: inline-flex;
      align-items: center;
      gap: 8px;
      white-space: nowrap;
    }}

    .qr-block {{
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 7px;
    }}

    .qr-frame {{
      width: 130px;
      height: 130px;
      padding: 7px;
      border-radius: 8px;
      background-color: #FFFFFF;
      border: 1px solid rgba(212, 175, 55, 0.85);
    }}

    .qr-frame img {{
      width: 100%;
      height: 100%;
      display: block;
      image-rendering: pixelated;
    }}

    .qr-label {{
      font-size: 14px;
      font-weight: 600;
      color: #E2D4C6;
    }}

    .legal-line {{
      position: absolute;
      left: 64px;
      right: 64px;
      bottom: 56px;
      font-size: 14px;
      color: #B8A79A;
      text-align: center;
    }}
  </style>
</head>
<body>
  <main class="poster">
    <!-- 1. Quiet Masthead -->
    <header class="masthead">
      <span class="masthead-place">Universiti Teknologi Malaysia, Skudai</span>
      <span>Drop 01 Founders Edition</span>
    </header>

    <!-- 2. Editorial Headline -->
    <section class="hero-head">
      <h1>Signature scents,<br />compounded at UTM.</h1>
      <p class="hero-lead">
        European and Arabian-inspired fragrance oils in 30% Signature and 50% Intense concentrations, blended for strong all-day hold in Malaysian weather.
      </p>
    </section>

    <!-- 3. Full-Bleed Studio Bottle & Velvet Pouch Showcase -->
    <section class="photo-section">
      <div class="hero-photo-wrap">
        <img src="{banner_uri}" alt="NUZA Fragrance House frosted bottle and crimson velvet pouch" />
      </div>
      <div class="photo-spec-strip">
        <span><strong>100 numbered bottles</strong> (50 × 30ml, 50 × 50ml)</span>
        <span>Crimped silver atomizers &amp; velvet pouch included</span>
      </div>
    </section>

    <!-- 4. Hairline-Ruled 3-Option Pricing Ledger -->
    <section class="ledger-section">
      <div class="ledger-heading">
        <h2>Bottles &amp; Custom Blend</h2>
        <span>Transparent RM pricing</span>
      </div>
      <div class="ledger-grid">
        <div class="ledger-col">
          <div>
            <div class="col-top">
              <span class="col-title">30ml Pocket</span>
            </div>
            <div class="col-sub">230 sprays</div>
            <div class="col-price">
              <span class="from">From</span>
              <span class="rm">RM&nbsp;49</span>
            </div>
          </div>
          <div class="col-notes">
            <strong>Signature (30% oil):</strong> RM&nbsp;49–59<br />
            <strong>Intense (50% oil):</strong> RM&nbsp;59–69
          </div>
        </div>

        <div class="ledger-col is-featured">
          <div>
            <div class="col-top">
              <span class="col-title">50ml Popular</span>
              <span class="col-tag">Best pick</span>
            </div>
            <div class="col-sub">380 sprays</div>
            <div class="col-price">
              <span class="from">From</span>
              <span class="rm">RM&nbsp;69</span>
            </div>
          </div>
          <div class="col-notes">
            <strong>Signature (30% oil):</strong> RM&nbsp;69–85<br />
            <strong>Intense (50% oil):</strong> RM&nbsp;79–99
          </div>
        </div>

        <div class="ledger-col">
          <div>
            <div class="col-top">
              <span class="col-title">Custom Blend</span>
            </div>
            <div class="col-sub">Any whole RM</div>
            <div class="col-price">
              <span class="from">From</span>
              <span class="rm">RM&nbsp;10</span>
            </div>
          </div>
          <div class="col-notes">
            Tell us your RM budget and receive the exact perfume you picked.
          </div>
        </div>
      </div>
    </section>

    <!-- 5. 11 Scents Index -->
    <section class="scents-block">
      <h2 class="scents-title">11 scents in Drop 01</h2>
      {scent_lines_html}
    </section>

    <!-- 6. Campus Pickup, Delivery & Direct Order -->
    <section class="close-grid">
      <div>
        <div class="facts-stack">
          <div><strong>RM&nbsp;0 campus pickup:</strong> Arked Meranti, PSZ Library, Melawis Apartment</div>
          <div><strong>Delivery:</strong> Free to Melawis Apartments &amp; Desa Skudai, RM&nbsp;3 to UTM Hostels</div>
          <div><strong>Payment:</strong> DuitNow QR &amp; Touch 'n Go eWallet (cashless)</div>
        </div>
        <div class="order-cta-stack">
          <div class="order-url">nuzafh.com</div>
          <div class="order-contact">
            <span class="contact-item">
              {svg_icon("whatsapp", 19, "#D4AF37")}
              <span>+60 11-4009 7486</span>
            </span>
            <span class="contact-item">
              {svg_icon("instagram", 19, "#D4AF37")}
              <span>@nuzafh</span>
            </span>
          </div>
        </div>
      </div>

      <div class="qr-block">
        <div class="qr-frame">
          <img src="{qr_uri}" alt="QR code to nuzafh.com" />
        </div>
        <span class="qr-label">Scan to order</span>
      </div>
    </section>

    <div class="legal-line">
      Independent student fragrance compounders; not affiliated with designer trademark holders.
    </div>
  </main>
</body>
</html>
"""


def main() -> None:
    if not EDGE_EXE.exists():
        raise FileNotFoundError(f"Microsoft Edge not found at {EDGE_EXE}")

    TMP_DIR.mkdir(parents=True, exist_ok=True)
    OUT_PNG.parent.mkdir(parents=True, exist_ok=True)

    html_path = TMP_DIR / "nuza-ig-story-poster.html"
    html_path.write_text(build_html(), encoding="utf-8")

    cmd = [
        str(EDGE_EXE),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1080,1920",
        "--virtual-time-budget=5000",
        f"--screenshot={OUT_PNG.resolve()}",
        html_path.resolve().as_uri(),
    ]
    subprocess.run(cmd, check=True)

    with Image.open(OUT_PNG) as im:
        print(f"Generated {OUT_PNG} ({im.size[0]}x{im.size[1]}, {im.mode})")


if __name__ == "__main__":
    main()
