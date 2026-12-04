import json
from playwright.sync_api import sync_playwright

BASE_URL = "http://127.0.0.1:4173"


def assert_clean_page_and_scroll(page, label: str):
    state = page.evaluate("""() => {
        const root = document.getElementById('root');
        const rootHtmlLen = root ? root.innerHTML.trim().length : 0;
        const bodyStyle = getComputedStyle(document.body);
        const fixedVisible = Array.from(document.querySelectorAll('*')).filter(el => {
            const s = getComputedStyle(el);
            if (s.position !== 'fixed') return false;
            if (s.display === 'none' || s.visibility === 'hidden' || parseFloat(s.opacity) === 0) return false;
            const r = el.getBoundingClientRect();
            return r.width >= window.innerWidth * 0.8 && r.height >= window.innerHeight * 0.8;
        }).map(el => ({
            tag: el.tagName,
            testId: el.getAttribute('data-testid'),
            className: String(el.className).slice(0, 100),
        }));
        const beforeY = window.scrollY;
        window.scrollTo({ top: beforeY === 0 ? 120 : 0, behavior: 'instant' });
        const afterY = window.scrollY;
        window.scrollTo({ top: beforeY, behavior: 'instant' });
        return {
            rootHtmlLen,
            bodyOverflow: bodyStyle.overflow,
            bodyPointerEvents: bodyStyle.pointerEvents,
            ariaHidden: root ? root.getAttribute('aria-hidden') : null,
            fixedVisible,
            canScroll: document.documentElement.scrollHeight <= window.innerHeight || afterY !== beforeY,
        };
    }""")
    assert state["rootHtmlLen"] > 0, f"[{label}] Blank #root: {state}"
    assert state["fixedVisible"] == [], f"[{label}] Leftover fixed overlay: {state}"
    assert state["ariaHidden"] is None, f"[{label}] #root left aria-hidden: {state}"
    assert state["bodyPointerEvents"] != "none", f"[{label}] body pointer-events stuck: {state}"
    assert state["canScroll"], f"[{label}] body cannot scroll: {state}"


def run_target(browser_name: str, width: int, height: int, is_mobile: bool, mock_mode: str):
    console_errors = []
    page_errors = []

    with sync_playwright() as p:
        launcher = p.chromium if browser_name == "chromium" else p.webkit
        browser = launcher.launch(headless=True)
        ctx = browser.new_context(
            viewport={"width": width, "height": height},
            is_mobile=is_mobile if browser_name == "chromium" else False,
            has_touch=is_mobile,
        )
        page = ctx.new_page()
        page.on("console", lambda m: console_errors.append(f"[{m.type}] {m.text}") if m.type == "error" else None)
        page.on("pageerror", lambda e: page_errors.append(str(e)))

        if mock_mode == "ok":
            page.route("**/macros/s/**", lambda r: r.fulfill(status=200, content_type="application/json", body='{"ok":true}'))
        else:
            page.route("**/macros/s/**", lambda r: r.abort("failed"))

        page.goto(f"{BASE_URL}/#collection", wait_until="networkidle")
        page.wait_for_timeout(300)

        # 1. Quick View x10 (cycled across cards, alternating X / Escape / backdrop)
        cards = page.locator('[data-testid^="product-card-"]')
        card_count = cards.count()
        assert card_count == 11, f"Expected 11 cards, got {card_count}"

        for i in range(10):
            card = cards.nth(i % card_count)
            card.scroll_into_view_if_needed()
            card.get_by_role("button", name="Quick View").last.click()
            modal = page.locator('[role="dialog"]')
            modal.wait_for(state="visible", timeout=5000)
            if i == 0:
                intense = modal.get_by_role("button", name="Nuza Intense")
                if intense.count() > 0:
                    intense.first.click()
            if i % 3 == 0:
                modal.locator('button[aria-label*="Close" i]').first.click()
            elif i % 3 == 1:
                page.keyboard.press("Escape")
            else:
                # Backdrop click outside modal box
                page.mouse.click(4, 4)
            modal.wait_for(state="detached", timeout=5000)
            assert_clean_page_and_scroll(page, f"{browser_name}-quickview-{i}")

        # 2. Add to Cart & Cart Drawer x10
        cards.first.scroll_into_view_if_needed()
        cards.first.get_by_role("button", name="Add to Cart").click()
        page.wait_for_timeout(150)

        for i in range(10):
            if is_mobile:
                page.locator('[data-testid="mobile-menu-button"]').click()
                drawer_cart = page.locator('[data-testid="drawer-cart-button"]')
                drawer_cart.wait_for(state="visible", timeout=5000)
                drawer_cart.click()
            else:
                page.locator('[data-testid="navbar-cart-button"]').click()
            drawer = page.locator('[data-testid="cart-drawer"]')
            drawer.wait_for(state="visible", timeout=5000)
            if i % 2 == 0:
                drawer.locator('button[aria-label="Close shopping cart"]').click()
            else:
                page.keyboard.press("Escape")
            drawer.wait_for(state="detached", timeout=5000)
            assert_clean_page_and_scroll(page, f"{browser_name}-cart-{i}")

        # 3. Checkout / Quick Order Sheet x10
        for i in range(10):
            if is_mobile:
                page.locator('[data-testid="mobile-menu-button"]').click()
                menu_drawer = page.locator('[data-testid="mobile-menu-drawer"]')
                menu_drawer.wait_for(state="visible", timeout=5000)
                menu_drawer.locator('button:has-text("Pre-Order")').click()
            else:
                page.locator('header button:has-text("Order")').first.click()
            sheet = page.locator('[data-testid="checkout-modal-content"], [data-testid="mobile-order-sheet"]').first
            sheet.wait_for(state="visible", timeout=5000)
            if i % 2 == 0:
                sheet.locator('button[aria-label*="Close" i]').first.click()
            else:
                page.keyboard.press("Escape")
            sheet.wait_for(state="detached", timeout=5000)
            assert_clean_page_and_scroll(page, f"{browser_name}-checkout-{i}")

        # 4. Founder Vault PIN Modal x10
        crest = page.locator('header button[aria-label="NUZA Fragrance House Crest"]')
        for i in range(10):
            for _ in range(5):
                crest.click()
            pin_modal = page.locator('[role="dialog"]').first
            pin_modal.wait_for(state="visible", timeout=5000)
            if i % 2 == 0:
                pin_modal.locator('button[aria-label*="Close" i]').first.click()
            else:
                page.keyboard.press("Escape")
            pin_modal.wait_for(state="detached", timeout=5000)
            assert_clean_page_and_scroll(page, f"{browser_name}-founder-pin-{i}")

        # 5. Mobile Menu Drawer x10 (on mobile viewports)
        if is_mobile:
            menu_btn = page.locator('[data-testid="mobile-menu-button"]')
            for i in range(10):
                menu_btn.click()
                menu_drawer = page.locator('[data-testid="mobile-menu-drawer"]')
                menu_drawer.wait_for(state="visible", timeout=5000)
                if i % 2 == 0:
                    menu_drawer.locator('[data-testid="mobile-menu-close"]').click()
                else:
                    page.keyboard.press("Escape")
                menu_drawer.wait_for(state="detached", timeout=5000)
                assert_clean_page_and_scroll(page, f"{browser_name}-menu-{i}")

        # 6. End-to-End Test Order -> Receipt -> Close
        if is_mobile:
            page.locator('[data-testid="mobile-menu-button"]').click()
            menu_drawer = page.locator('[data-testid="mobile-menu-drawer"]')
            menu_drawer.wait_for(state="visible", timeout=5000)
            menu_drawer.locator('button:has-text("Pre-Order")').click()
        else:
            page.locator('header button:has-text("Order")').first.click()
        sheet = page.locator('[data-testid="checkout-modal-content"], [data-testid="mobile-order-sheet"]').first
        sheet.wait_for(state="visible", timeout=5000)
        if not is_mobile:
            # Desktop CheckoutModal: Step 1 -> Step 2
            next_btn = sheet.locator('button:has-text("Continue to Pickup")').first
            next_btn.wait_for(state="visible", timeout=5000)
            next_btn.click()
        page.locator('#checkout-name, input[placeholder="e.g. Aina Syafiqah"]').first.fill("Aina Syafiqah")
        page.locator('#checkout-phone, input[placeholder="12-3456789"]').first.fill("0123456789")
        page.locator('[data-testid="checkout-submit-button"]').click()
        receipt = page.locator('[data-testid="order-receipt"]')
        receipt.wait_for(state="visible", timeout=8000)
        page.keyboard.press("Escape")
        sheet.wait_for(state="detached", timeout=5000)
        assert_clean_page_and_scroll(page, f"{browser_name}-after-e2e-order-{mock_mode}")

        browser.close()

    assert console_errors == [], f"Console errors on {browser_name} {width}x{height}: {console_errors}"
    assert page_errors == [], f"Page errors on {browser_name} {width}x{height}: {page_errors}"
    return {
        "target": f"{browser_name}-{width}x{height}-{mock_mode}",
        "ok": True,
        "quickViewCycles": 10,
        "cartCycles": 10,
        "checkoutCycles": 10,
        "founderPinCycles": 10,
        "mobileMenuCycles": 10 if is_mobile else 0,
        "e2eOrderPassed": True,
        "consoleErrors": 0,
        "pageErrors": 0,
    }


def main():
    results = [
        run_target("chromium", 1440, 900, False, "ok"),
        run_target("webkit", 390, 844, True, "ok"),
        run_target("webkit", 360, 640, True, "fail"),
    ]
    print(json.dumps({"ok": True, "results": results}, indent=2))


if __name__ == "__main__":
    main()
