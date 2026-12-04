import json
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:4173"


def make_sheets_mock():
    voucher_state = {
        "VIP20-C5DE": {"percent": 20, "status": "Used"},
        "VIP20-9D2H": {"percent": 20, "status": "Unused"},
    }
    order_seq = {"n": 0}

    def handler(route):
        req = route.request
        if req.method == "GET":
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps(
                    {
                        "ok": True,
                        "stockBySize": {
                            "30ml": {"size": "30ml", "total": 50, "taken": 0, "left": 50},
                            "50ml": {"size": "50ml", "total": 50, "taken": 0, "left": 50},
                        },
                    }
                ),
            )
            return

        payload = json.loads(req.post_data or "{}")
        action = payload.get("action")

        if action == "validateVoucher":
            code = (payload.get("code") or "").strip().upper()
            v = voucher_state.get(code)
            if not v:
                body = {"ok": False, "valid": False, "error": "Invalid voucher code. Please check your email."}
            elif v["status"] == "Used":
                body = {"ok": False, "valid": False, "used": True, "error": "This code has already been used"}
            else:
                body = {"ok": True, "valid": True, "code": code, "discountPercent": v["percent"]}
            route.fulfill(status=200, content_type="application/json", body=json.dumps(body))
            return

        if action == "createOrder":
            code = (payload.get("discountCode") or "").strip().upper()
            if code:
                v = voucher_state.get(code)
                if not v:
                    route.fulfill(
                        status=200,
                        content_type="application/json",
                        body=json.dumps({"ok": False, "voucherError": True, "error": "Invalid voucher code. Please check your email."}),
                    )
                    return
                if v["status"] == "Used":
                    route.fulfill(
                        status=200,
                        content_type="application/json",
                        body=json.dumps({"ok": False, "voucherError": True, "used": True, "error": "This code has already been used"}),
                    )
                    return
                v["status"] = "Used"

            order_seq["n"] += 1
            order_id = f"NUZA-261204-{order_seq['n']:03d}"
            route.fulfill(
                status=200,
                content_type="application/json",
                body=json.dumps(
                    {
                        "ok": True,
                        "orderId": order_id,
                        "certificateRange": f"#{order_seq['n']:02d}/100",
                        "status": "Awaiting payment",
                        "stockBySize": {
                            "30ml": {"size": "30ml", "total": 50, "taken": 0, "left": 50},
                            "50ml": {"size": "50ml", "total": 50, "taken": order_seq["n"], "left": 50 - order_seq["n"]},
                        },
                    }
                ),
            )
            return

        route.fulfill(status=200, content_type="application/json", body=json.dumps({"ok": True}))

    return handler, voucher_state


def open_desktop_checkout_step2(page):
    page.goto(f"{BASE_URL}/#collection", wait_until="networkidle")
    card = page.locator('[data-testid^="product-card-"]').first
    card.scroll_into_view_if_needed()
    card.get_by_role("button", name="Add to Cart").click()
    page.locator('header button:has-text("Order")').first.click()
    sheet = page.locator('[data-testid="checkout-modal-content"]')
    sheet.wait_for(state="visible", timeout=5000)
    sheet.locator('button:has-text("Continue to Pickup")').first.click()
    page.locator("#checkout-name").wait_for(state="visible", timeout=5000)
    return sheet


def main():
    handler, voucher_state = make_sheets_mock()
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        browser = p.chromium.launch()

        # Context 1: test invalid, already-used, and valid code
        ctx1 = browser.new_context(viewport={"width": 1440, "height": 900})
        ctx1.route("**/macros/s/**", handler)
        page1 = ctx1.new_page()
        page1.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page1.on("pageerror", lambda e: page_errors.append(str(e)))

        open_desktop_checkout_step2(page1)

        # 1. Invalid code
        page1.locator("#checkout-promo").fill("VIP20-NOPE")
        page1.locator('#checkout-promo').locator("xpath=ancestor::div[2]//button").click()
        page1.get_by_text("Invalid voucher code. Please check your email.").wait_for(state="visible", timeout=5000)

        # 2. Already-used code
        page1.locator("#checkout-promo").fill("VIP20-C5DE")
        page1.locator('#checkout-promo').locator("xpath=ancestor::div[2]//button").click()
        page1.get_by_text("This code has already been used").wait_for(state="visible", timeout=5000)

        # 3. Valid code applied in BOTH ctx1 and ctx2 before either submits (simultaneous use race)
        page1.locator("#checkout-promo").fill("VIP20-9D2H")
        page1.locator('#checkout-promo').locator("xpath=ancestor::div[2]//button").click()
        page1.get_by_text("Survey Discount Applied (20% off").wait_for(state="visible", timeout=5000)
        total_text = page1.locator('[data-testid="checkout-summary-total"]').inner_text()
        assert "55" in total_text, f"Expected discounted total RM 55, got {total_text}"

        # Context 2 also validates VIP20-9D2H while it is still Unused
        ctx2 = browser.new_context(viewport={"width": 1440, "height": 900})
        ctx2.route("**/macros/s/**", handler)
        page2 = ctx2.new_page()
        page2.on("console", lambda m: console_errors.append(m.text) if m.type == "error" else None)
        page2.on("pageerror", lambda e: page_errors.append(str(e)))

        open_desktop_checkout_step2(page2)
        page2.locator("#checkout-promo").fill("VIP20-9D2H")
        page2.locator('#checkout-promo').locator("xpath=ancestor::div[2]//button").click()
        page2.get_by_text("Survey Discount Applied (20% off").wait_for(state="visible", timeout=5000)

        # Page 1 submits first -> succeeds & redeems VIP20-9D2H
        page1.locator("#checkout-name").fill("Aina Syafiqah")
        page1.locator("#checkout-phone").fill("0123456789")
        page1.locator('[data-testid="checkout-submit-button"]').click()
        page1.locator('[data-testid="order-receipt"]').wait_for(state="visible", timeout=8000)
        receipt_total = page1.locator('[data-testid="receipt-grand-total"]').inner_text()
        assert "55" in receipt_total, f"Expected receipt total RM 55, got {receipt_total}"
        assert voucher_state["VIP20-9D2H"]["status"] == "Used"

        # Page 2 submits second with the same code -> must be rejected with "This code has already been used"
        page2.locator("#checkout-name").fill("Second Buyer")
        page2.locator("#checkout-phone").fill("0129876543")
        page2.locator('[data-testid="checkout-submit-button"]').click()
        page2.get_by_text("This code has already been used").wait_for(state="visible", timeout=8000)
        assert page2.locator('[data-testid="order-receipt"]').count() == 0, "Second simultaneous redemption must not succeed"

        browser.close()

    assert console_errors == [], f"Console errors: {console_errors}"
    assert page_errors == [], f"Page errors: {page_errors}"
    print(json.dumps({
        "ok": True,
        "invalidCodeRejected": True,
        "usedCodeRejected": True,
        "validCodeAppliedAndDiscountedTotal": True,
        "simultaneousSecondUseRejected": True,
        "consoleErrors": 0,
        "pageErrors": 0,
    }, indent=2))


if __name__ == "__main__":
    main()
