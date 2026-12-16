"""
Generate the official 1080x1350 (4:5) Instagram Feed Post poster for NUZA Fragrance House.

Editorial luxury campaign layout grounded in NUZA's actual studio photography
at exact 16:9 aspect ratio (zero cropping), double hairline champagne-gold architectural
frame, disciplined 3-option ledger, RM 3 UTM Hostels delivery highlight, zero public
bottle counting numbers, and strict zero-leak Custom Budget Blend separation.

Outputs:
  - public/images/nuza-ig-post-poster.png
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
OUT_PNG = PUBLIC_DIR / "images" / "nuza-ig-post-poster.png"
EDGE_EXE = Path(r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe")

# Single-weight Phosphor Regular icons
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
    "truck": (
        "M247.42,117l-14-35A15.93,15.93,0,0,0,218.58,72H184V64a8,8,0,0,0-8-8H24A16,16,0,0,0,8,72V184a16,"
        "16,0,0,0,16,16H41a32,32,0,0,0,62,0h50a32,32,0,0,0,62,0h17a16,16,0,0,0,16-16V120A8.13,8.13,0,0,0,"
        "247.42,117ZM184,88h34.58l9.6,24H184ZM24,72H168v64H24ZM72,208a16,16,0,1,1,16-16A16,16,0,0,1,72,"
        "208Zm81-24H103a32,32,0,0,0-62,0H24V152H168v12.31A32.11,32.11,0,0,0,153,184Zm31,24a16,16,0,1,1,"
        "16-16A16,16,0,0,1,184,208Zm48-24H215a32.06,32.06,0,0,0-31-24V128h48Z"
    ),
    "map_pin": (
        "M128,64a40,40,0,1,0,40,40A40,40,0,0,0,128,64Zm0,64a24,24,0,1,1,24-24A24,24,0,0,1,128,128Zm0-112"
        "a88.1,88.1,0,0,0-88,88c0,31.4,14.51,64.68,42,96.25a254.19,254.19,0,0,0,41.45,38.3,8,8,0,0,0,"
        "9.18,0A254.19,254.19,0,0,0,174,200.25c27.45-31.57,42-64.85,42-96.25A88.1,88.1,0,0,0,128,16Zm0,"
        "206c-16.53-13-72-60.75-72-118a72,72,0,0,1,144,0C200,161.23,144.53,209,128,222Z"
    ),
}


def svg_icon(name: str, size: int = 18, color: str = "#D4AF37") -> str:
    d = PHOSPHOR_REGULAR_PATHS[name]
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" '
        f'viewBox="0 0 256 256" fill="{color}" aria-hidden="true">'
        f'<path d="{d}"/></svg>'
    )


def prepare_full_banner_data_uri() -> str:
    """Load the official NUZA studio showcase photograph at native 1024x576 (exact 16:9)."""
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
    row1 = " &nbsp;·&nbsp; ".join(html.escape(name) for name in scents[:6])
    row2 = " &nbsp;·&nbsp; ".join(html.escape(name) for name in scents[6:])

    return f"""<!doctype html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>NUZA Fragrance House — Instagram Post Poster (1080x1350)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=EB+Garamond:ital,wght@0,500;0,600;0,700;1,500&display=swap"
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
      height: 1350px;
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
      height: 1350px;
      background-color: #0e0205;
      background-image:
        radial-gradient(90% 42% at 50% 34%, rgba(74, 14, 24, 0.52) 0%, transparent 72%),
        linear-gradient(180deg, #1a040a 0%, #0e0205 50%, #150308 100%);
      padding: 34px 52px 30px;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }}

    /* Architectural Double-Hairline Gold Frame + Corner Brackets */
    .frame-border {{
      position: absolute;
      inset: 16px;
      border: 1px solid rgba(212, 175, 55, 0.34);
      pointer-events: none;
    }}

    .frame-inner {{
      position: absolute;
      inset: 22px;
      border: 1px solid rgba(212, 175, 55, 0.14);
      pointer-events: none;
    }}

    .corner {{
      position: absolute;
      width: 16px;
      height: 16px;
      pointer-events: none;
    }}

    .corner-tl {{
      top: 16px;
      left: 16px;
      border-top: 2px solid #D4AF37;
      border-left: 2px solid #D4AF37;
    }}

    .corner-tr {{
      top: 16px;
      right: 16px;
      border-top: 2px solid #D4AF37;
      border-right: 2px solid #D4AF37;
    }}

    .corner-bl {{
      bottom: 16px;
      left: 16px;
      border-bottom: 2px solid #D4AF37;
      border-left: 2px solid #D4AF37;
    }}

    .corner-br {{
      bottom: 16px;
      right: 16px;
      border-bottom: 2px solid #D4AF37;
      border-right: 2px solid #D4AF37;
    }}

    /* Top Masthead */
    .masthead {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding-bottom: 10px;
      border-bottom: 1px solid rgba(212, 175, 55, 0.28);
      font-size: 12.5px;
      font-weight: 700;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #E2D4C6;
    }}

    .masthead-gold {{
      color: #D4AF37;
    }}

    /* Centered Luxury Editorial Header */
    .hero-head {{
      text-align: center;
      padding: 2px 0;
    }}

    .hero-head h1 {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 52px;
      font-weight: 600;
      line-height: 1.04;
      letter-spacing: -0.02em;
      color: #FFFFFF;
    }}

    .hero-head h1 span {{
      color: #F6E3B4;
      font-style: italic;
      font-weight: 500;
    }}

    .hero-lead {{
      margin-top: 6px;
      font-size: 15px;
      line-height: 1.4;
      color: #E2D4C6;
    }}

    .hero-lead strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    /* Exact 16:9 Studio Bottle & Velvet Pouch Showcase (ZERO CROPPING!) */
    .photo-section {{
      display: flex;
      flex-direction: column;
      align-items: center;
    }}

    .hero-photo-wrap {{
      position: relative;
      width: 904px;
      height: 508.5px; /* Exact 16:9 ratio of 1024x576 */
      overflow: hidden;
      border-radius: 10px;
      border: 1px solid rgba(212, 175, 55, 0.44);
      background-color: #0e0205;
    }}

    .hero-photo-wrap img {{
      width: 100%;
      height: 100%;
      object-fit: contain;
      object-position: center center;
      display: block;
    }}

    .photo-spec-strip {{
      width: 904px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 8px 2px 0;
      font-size: 13.5px;
      color: #D8C7B8;
    }}

    .photo-spec-strip strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    /* 3-Column Luxury Pricing Ledger */
    .ledger-section {{
      display: flex;
      flex-direction: column;
      gap: 8px;
    }}

    .ledger-heading {{
      display: flex;
      align-items: baseline;
      justify-content: space-between;
    }}

    .ledger-heading h2 {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 26px;
      font-weight: 600;
      color: #FFFFFF;
      letter-spacing: -0.01em;
    }}

    .ledger-heading span {{
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: #D4AF37;
    }}

    .ledger-grid {{
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      border-top: 1px solid rgba(212, 175, 55, 0.34);
      border-bottom: 1px solid rgba(212, 175, 55, 0.34);
    }}

    .ledger-col {{
      padding: 12px 18px 13px;
      border-right: 1px solid rgba(212, 175, 55, 0.22);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      min-height: 146px;
    }}

    .ledger-col:first-child {{
      padding-left: 0;
    }}

    .ledger-col:last-child {{
      border-right: none;
      padding-right: 0;
    }}

    .ledger-col.is-featured {{
      background: linear-gradient(180deg, rgba(74, 14, 24, 0.62) 0%, rgba(24, 4, 9, 0.38) 100%);
      border-top: 2px solid #D4AF37;
      margin-top: -1px;
    }}

    .col-top {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }}

    .col-title {{
      font-size: 17px;
      font-weight: 700;
      color: #FFFFFF;
    }}

    .col-tag {{
      font-size: 10.5px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 2.5px 8px;
      border-radius: 6px;
      background-color: #D4AF37;
      color: #140306;
    }}

    .col-sub {{
      font-size: 13px;
      color: #B8A79A;
      margin-top: 2px;
    }}

    .col-price {{
      margin-top: 6px;
      display: flex;
      align-items: baseline;
      gap: 6px;
    }}

    .col-price .from {{
      font-size: 13.5px;
      color: #E2D4C6;
    }}

    .col-price .rm {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 38px;
      font-weight: 700;
      color: #F6E3B4;
      line-height: 0.94;
      white-space: nowrap;
    }}

    .ledger-col.is-featured .col-price .rm {{
      color: #FFFFFF;
    }}

    .col-notes {{
      margin-top: 6px;
      font-size: 13px;
      line-height: 1.38;
      color: #E2D4C6;
    }}

    .col-notes strong {{
      color: #F6E3B4;
      font-weight: 600;
    }}

    /* 11 Debut Scents Index (2 Balanced Lines) */
    .scents-block {{
      text-align: center;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }}

    .scents-title {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 20px;
      font-weight: 600;
      color: #F6E3B4;
    }}

    .scents-line {{
      font-size: 12.8px;
      line-height: 1.44;
      color: #E2D4C6;
    }}

    /* Prominent RM 3 UTM Hostels Delivery & Pickup Strip */
    .delivery-banner {{
      background: linear-gradient(135deg, #240710 0%, #170409 100%);
      border: 1px solid rgba(212, 175, 55, 0.50);
      border-radius: 10px;
      padding: 12px 16px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
    }}

    .delivery-cell {{
      padding-right: 12px;
      border-right: 1px solid rgba(212, 175, 55, 0.22);
      display: flex;
      flex-direction: column;
      gap: 2px;
    }}

    .delivery-cell:last-child {{
      border-right: none;
      padding-right: 0;
    }}

    .delivery-kicker {{
      display: flex;
      align-items: center;
      gap: 5px;
      font-size: 10.5px;
      font-weight: 700;
      letter-spacing: 0.1em;
      text-transform: uppercase;
      color: #D4AF37;
    }}

    .delivery-main {{
      font-size: 15.5px;
      font-weight: 700;
      color: #FFFFFF;
    }}

    .delivery-main span {{
      color: #F6E3B4;
    }}

    .delivery-sub {{
      font-size: 12px;
      line-height: 1.32;
      color: #D8C7B8;
    }}

    /* Bottom Brand & QR Footer */
    .close-grid {{
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 20px;
    }}

    .order-cta-stack {{
      display: flex;
      flex-direction: column;
      gap: 5px;
    }}

    .order-url {{
      font-family: "EB Garamond", Georgia, serif;
      font-size: 42px;
      font-weight: 700;
      color: #FFFFFF;
      line-height: 0.96;
      letter-spacing: -0.01em;
    }}

    .order-contact {{
      display: flex;
      align-items: center;
      gap: 18px;
      font-size: 14px;
      font-weight: 600;
      color: #F6E3B4;
    }}

    .contact-item {{
      display: inline-flex;
      align-items: center;
      gap: 6px;
      white-space: nowrap;
    }}

    .payment-note {{
      font-size: 12.5px;
      color: #B8A79A;
      font-weight: 400;
    }}

    .qr-block {{
      display: flex;
      align-items: center;
      gap: 12px;
    }}

    .qr-copy {{
      text-align: right;
      display: flex;
      flex-direction: column;
      gap: 2px;
    }}

    .qr-copy strong {{
      font-size: 14px;
      color: #F6E3B4;
    }}

    .qr-copy span {{
      font-size: 12px;
      color: #B8A79A;
    }}

    .qr-frame {{
      width: 96px;
      height: 96px;
      padding: 5px;
      border-radius: 8px;
      background-color: #FFFFFF;
      border: 1px solid rgba(212, 175, 55, 0.85);
      flex-shrink: 0;
    }}

    .qr-frame img {{
      width: 100%;
      height: 100%;
      display: block;
      image-rendering: pixelated;
    }}

    .legal-line {{
      font-size: 11px;
      color: #B8A79A;
      text-align: center;
    }}
  </style>
</head>
<body>
  <main class="poster">
    <div class="frame-border"></div>
    <div class="frame-inner"></div>
    <div class="corner corner-tl"></div>
    <div class="corner corner-tr"></div>
    <div class="corner corner-bl"></div>
    <div class="corner corner-br"></div>

    <!-- 1. Masthead -->
    <header class="masthead">
      <span class="masthead-gold">NUZA Fragrance House · UTM Johor Bahru</span>
      <span>Drop 01 · Founders Edition</span>
    </header>

    <!-- 2. Centered Editorial Headline -->
    <section class="hero-head">
      <h1>Signature scents, <span>compounded at UTM.</span></h1>
      <p class="hero-lead">
        <strong>30% Signature</strong> &amp; <strong>50% Intense</strong> fragrance oils blended for strong all-day hold in Malaysian weather.
      </p>
    </section>

    <!-- 3. Uncropped Exact 16:9 Studio Bottle & Velvet Pouch Showcase -->
    <section class="photo-section">
      <div class="hero-photo-wrap">
        <img src="{banner_uri}" alt="NUZA Fragrance House frosted bottle and crimson velvet pouch" />
      </div>
      <div class="photo-spec-strip">
        <span><strong>30ml &amp; 50ml Editions</strong> · Hand-Compounded to Order</span>
        <span>Crimped Silver Atomizers &amp; Velvet Pouch Included</span>
      </div>
    </section>

    <!-- 4. Hairline-Ruled 3-Option Pricing Ledger -->
    <section class="ledger-section">
      <div class="ledger-heading">
        <h2>Bottles &amp; Custom Blend</h2>
        <span>Transparent RM Pricing</span>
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

    <!-- 5. 11 Debut Scents Index -->
    <section class="scents-block">
      <h2 class="scents-title">11 Signature Scents in Drop 01</h2>
      <div class="scents-line">
        <div>{row1}</div>
        <div>{row2}</div>
      </div>
    </section>

    <!-- 6. Highlighted Delivery & Campus Pickup Banner (RM 3 UTM Hostels!) -->
    <section class="delivery-banner" aria-label="Delivery and Pickup Rates">
      <div class="delivery-cell">
        <div class="delivery-kicker">
          {svg_icon("truck", 14, "#D4AF37")}
          <span>Now Delivering</span>
        </div>
        <div class="delivery-main">UTM Hostels · <span>RM&nbsp;3</span></div>
        <div class="delivery-sub">All UTM JB Kolej Kediaman (KTF, KTHO, KDSE, K9/K10 &amp; more)</div>
      </div>

      <div class="delivery-cell">
        <div class="delivery-kicker">
          {svg_icon("truck", 14, "#D4AF37")}
          <span>Free Delivery</span>
        </div>
        <div class="delivery-main">RM&nbsp;0 Delivery</div>
        <div class="delivery-sub">Melawis Apartments &amp; Desa Skudai</div>
      </div>

      <div class="delivery-cell">
        <div class="delivery-kicker">
          {svg_icon("map_pin", 14, "#D4AF37")}
          <span>Campus Pickup</span>
        </div>
        <div class="delivery-main">RM&nbsp;0 Pickup</div>
        <div class="delivery-sub">Arked Meranti, PSZ Library &amp; Melawis Apartment</div>
      </div>
    </section>

    <!-- 7. Direct Order & QR -->
    <section class="close-grid">
      <div class="order-cta-stack">
        <div class="order-url">nuzafh.com</div>
        <div class="order-contact">
          <span class="contact-item">
            {svg_icon("whatsapp", 16, "#D4AF37")}
            <span>+60 11-4009 7486</span>
          </span>
          <span class="contact-item">
            {svg_icon("instagram", 16, "#D4AF37")}
            <span>@nuzafh</span>
          </span>
          <span class="payment-note">DuitNow QR &amp; Touch 'n Go eWallet</span>
        </div>
      </div>

      <div class="qr-block">
        <div class="qr-copy">
          <strong>Scan to order</strong>
          <span>Instant checkout</span>
        </div>
        <div class="qr-frame">
          <img src="{qr_uri}" alt="QR code to nuzafh.com" />
        </div>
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

    html_path = TMP_DIR / "nuza-ig-post-poster.html"
    html_path.write_text(build_html(), encoding="utf-8")

    cmd = [
        str(EDGE_EXE),
        "--headless=new",
        "--disable-gpu",
        "--hide-scrollbars",
        "--force-device-scale-factor=1",
        "--window-size=1080,1350",
        "--virtual-time-budget=5000",
        f"--screenshot={OUT_PNG.resolve()}",
        html_path.resolve().as_uri(),
    ]
    subprocess.run(cmd, check=True)

    with Image.open(OUT_PNG) as im:
        print(f"Generated {OUT_PNG} ({im.size[0]}x{im.size[1]}, {im.mode})")


if __name__ == "__main__":
    main()
