# Google Sheets & Apps Script Setup Guide (NUZA Fragrance House)

Follow these exact click-by-click steps to connect orders and the Founder Dashboard to your own Google Sheet without running any backend server.

---

## Step 1: Back up any existing browser orders (Optional, Recommended)

1. Open your live site before switching to the deployed sheet URL.
2. Click the gold **N** crest logo in the header **5 times** to open the Founder portal.
3. Click **Export Stored Orders (JSON)** (or open the dashboard and click **Export Orders JSON**) to save a `.json` backup of any orders currently saved in that browser.

---

## Step 2: Create the Google Sheet

1. Go to [sheets.google.com](https://sheets.google.com) while signed in to the Google account that will own the store records.
2. Click **Blank spreadsheet**.
3. Rename the spreadsheet at the top-left from *Untitled spreadsheet* to **NUZA Fragrance House — Orders**.

---

## Step 3: Paste the Apps Script Code

1. In the top menu of your new Google Sheet, click **Extensions** → **Apps Script**.
2. In the Apps Script editor tab that opens, select all text inside `Code.gs` and delete it.
3. Copy the entire contents of `apps-script/Code.gs` from this project and paste it into `Code.gs`.
4. Press **Ctrl+S** (or click the **Save project** floppy disk icon).

---

## Step 4: Run `setup()` to Create All Tabs, Settings & Formulas

1. In the Apps Script editor top toolbar, confirm the selected function dropdown next to **Debug** reads **`setup`**.
2. Click **Run**.
3. When prompted for permissions:
   - Click **Review permissions** → choose your Google account.
   - If you see *Google hasn't verified this app*, click **Advanced** → **Go to Untitled project (unsafe)** → **Allow**.
4. Return to your Google Sheet tab and confirm four tabs now exist cleanly:
   - **`Orders`**
   - **`OrderItems`**
   - **`Settings`** (seeded with `nuza-pricing-costs` oil/alcohol/bottle/bag costs, free delivery areas, `extra_cost_per_order = 0`, `bag_mode = per_bottle`, and the catalog price reference)
   - **`Summary`** (live formulas for Revenue, Cost, and Profit by Day/Week/Month, Signature vs Intense, and per-perfume totals)

---

## Step 5: Set Your Secret `DASHBOARD_TOKEN`

> Never put your token in `.env`, frontend files, or Git. Keep it only in Apps Script Properties and type it when signing into the dashboard.

1. In the Apps Script editor left sidebar, click **Project Settings** (gear icon).
2. Scroll down to **Script Properties** and click **Add script property**.
3. Enter:
   - **Property:** `DASHBOARD_TOKEN`
   - **Value:** A strong secret password/passphrase of your choice (e.g., 16+ characters — avoid simple 4-digit PINs).
4. Click **Save script properties**.

---

## Step 6: Deploy as a Web App

1. At the top-right of the Apps Script editor, click **Deploy** → **New deployment**.
2. Click the gear icon next to **Select type** and choose **Web app**.
3. Set the deployment options:
   - **Description:** `NUZA Orders & Dashboard v1`
   - **Execute as:** **Me** *(your Google account)*
   - **Who has access:** **Anyone** *(allows customer browsers on nuzafh.com to submit orders without Google login, while admin views stay locked behind `DASHBOARD_TOKEN`)*
4. Click **Deploy**.
5. Copy the **Web app URL** (it ends cleanly in `/exec`).

*(Note: Whenever you edit `Code.gs` later, click **Deploy** → **Manage deployments** → pencil icon → Version: **New version** → **Deploy** so changes go live.)*

---

## Step 7: Connect the Web App URL to Your Frontend Build

1. Create `.env` locally in the project root (copy `.env.example` → `.env`; `.env` is already listed in `.gitignore` so it will never be committed):
   ```dotenv
   VITE_SHEETS_WEBAPP_URL=https://script.google.com/macros/s/YOUR_DEPLOYMENT_ID/exec
   ```
2. Run a fresh production build (`npm run build`) and deploy your static site (or add `VITE_SHEETS_WEBAPP_URL` as an Environment Variable in your hosting provider's build settings and trigger a redeploy).

---

## Using the Live System

- **Orders:** Customer checkouts save locally first, immediately POST `text/plain` JSON to Apps Script (which locks, assigns `NUZA-YYMMDD-###`, writes `Orders` + `OrderItems`, and snapshots unit price & unit cost), retry automatically if offline/failed, and always keep the WhatsApp fallback link ready.
- **Founder Dashboard:** Click the header crest 5 times, enter your `DASHBOARD_TOKEN` (stored only in `sessionStorage` for your current tab session), and view live Google Sheet orders & stock with 60-second auto-refresh and manual Refresh.
