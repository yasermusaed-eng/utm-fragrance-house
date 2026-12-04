# Voucher Migration & Mailer Guide (`MIGRATE-VOUCHERS.md`)

This guide moves the 129 UTM survey VIP vouchers (plus the replacement code `VIP20-9D2H` for `6808sharika@gmail.com`) into a single source of truth in your **Nuza Orders** Google Sheet (`Vouchers` tab), with atomic `LockService` redemption and a built-in **Voucher Mailer** menu.

> **Safety rules:**
> - **Never delete or overwrite** your old voucher spreadsheet.
> - **Never commit** `vouchers-export.csv` or any customer email list to Git (`vouchers-export.csv` is listed in `.gitignore`).

---

## 1. Paste the Updated Apps Script

1. Open your **Nuza Orders** Google Sheet.
2. Click **Extensions → Apps Script**.
3. Open `Code.gs`, replace its contents with the updated [apps-script/Code.gs](./apps-script/Code.gs), and press **Save** (`Ctrl+S`).

---

## 2. Run `setup()` Safely (Adds `Vouchers` Tab Only)

1. In the Apps Script editor toolbar, select **`setup`** from the function dropdown.
2. Click **Run**.
3. `setup()` will create the **`Vouchers`** tab with headers and `Unused` / `Used` validation **without touching** your existing `Orders`, `OrderItems`, or `Settings` data.
4. Close/refresh the spreadsheet tab so the new **`Voucher Mailer`** menu appears in the top menu bar.

---

## 3. Import `vouchers-export.csv` into the `Vouchers` Tab

The local `vouchers-export.csv` file contains **130 rows**:
- The **129** original survey vouchers (`VIP20-C5DE` pre-marked **`Used`** with date `2026-12-04`)
- Row 130: **`VIP20-9D2H`** (`Unused`, `20%`, `English`) as the replacement for `6808sharika@gmail.com`

To import:
1. Open the **`Vouchers`** tab in your **Nuza Orders** sheet.
2. Click **File → Import → Upload** and select `vouchers-export.csv`.
3. Choose **Replace current sheet** (or **Append to current sheet** if you only want to add data below row 1 — if you choose *Replace current sheet*, re-run `setup()` once afterwards to restore the dark maroon header styling and `Status` dropdown validation).
4. Verify there are **130 data rows** (rows `2` through `131`), with `VIP20-C5DE` = `Used` and `VIP20-9D2H` = `Unused`.

---

## 4. Re-Authorize Email Permissions & Configure Reply-To

1. In the spreadsheet menu bar, click **Voucher Mailer → Set Reply-To Email** and enter the email address where customer replies/unsubscribes should go.
2. Google will prompt you to **Authorize** the script because it now requests `MailApp` permission to send emails on your behalf:
   - Click **Continue** → choose your Google account.
   - If you see *"Google hasn't verified this app"*, click **Advanced → Go to ... (unsafe) → Allow**.

---

## 5. Redeploy a New Version of the Same Web App (Keep the Same URL)

> **Important:** Do **not** create a brand-new deployment, or your Web App URL will change.

1. In the Apps Script editor, click **Deploy → Manage deployments**.
2. Click the **Edit (pencil)** icon on your active Web App deployment.
3. Under **Version**, select **New version**.
4. Confirm **Execute as: Me** and **Who has access: Anyone**.
5. Click **Deploy**. Your existing `VITE_SHEETS_WEBAPP_URL` stays exactly the same.

---

## 6. Verification Checklist

Run through each check before sending to all customers:

- [ ] **Row count check:** `129` original survey codes + `1` replacement (`VIP20-9D2H`) = `130` rows in the `Vouchers` tab, matching `Founder Dashboard → VIP Survey Vouchers`.
- [ ] **Spot-check 10 codes:** Pick 10 codes across English and Malay rows; confirm `Code`, `Email`, `Discount_Percent` (`20`), `Survey_Language`, and `Status` (`Unused`, except `VIP20-C5DE` = `Used`) match your old sheet.
- [ ] **Test email received:** Run **Voucher Mailer → Send test to me (Row 1)**. Confirm the `[TEST]` email arrives in your inbox with the `NUZA Fragrance House` sender name, working `Reply-To`, `https://nuzafh.com` link, and unsubscribe line.
- [ ] **Valid code redemption works:** On `https://nuzafh.com`, apply an unused test code (or `VIP20-9D2H` only when testing with consent), confirm the 20% discount updates the checkout total, QR payment amount, and receipt, and verify the `Vouchers` tab updates `Status` → `Used`, `Used_At`, and `Order_ID`.
- [ ] **Used code rejected:** Try applying `VIP20-C5DE` (or the code you just redeemed) again — confirm checkout rejects it with **`This code has already been used`**.
- [ ] **Reissue button check:** In **Founder Dashboard → VIP Survey Vouchers**, click **Reissue code** on a test row and confirm the old code becomes `Used` and a new `VIP20-XXXX` row appears as `Unused`.

---

## 7. Sending Vouchers with Quota Safety

1. Click **Voucher Mailer → Check remaining quota** (`gmail.com` accounts allow up to `100` recipients/day; Google Workspace allows `1,500`/day).
2. Click **Voucher Mailer → Send to unsent rows** and confirm the count dialog.
3. The mailer sends **1 email per recipient** (1-second pause between sends), marks `Email_Status = Sent` and `Email_Sent_At`, skips `Used` / invalid / duplicate emails, and stops cleanly before the daily quota or 6-minute execution limit.
4. If your account hits the 100/day limit, wait 24 hours and click **Voucher Mailer → Send to unsent rows** again — it automatically resumes from the remaining unsent rows.

---

## 8. When Is It Safe to Archive the Old Spreadsheet?

Archive (**never delete**) your old voucher spreadsheet only after:
1. All `130` rows are verified in the `Vouchers` tab of **Nuza Orders**.
2. A test email, a real redemption, and a used-code rejection (`VIP20-C5DE`) have all passed on the live site.
3. You have exported a local backup copy of the old spreadsheet if desired, then moved the old spreadsheet to an **Archive** folder in Google Drive (set to Read-Only / View-Only).
