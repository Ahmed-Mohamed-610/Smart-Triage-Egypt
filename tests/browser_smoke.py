"""Run against a locally built Vite preview. Requires Python Playwright + Chromium."""
import argparse
from pathlib import Path
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

parser = argparse.ArgumentParser()
parser.add_argument("--url", default="http://127.0.0.1:4198/")
parser.add_argument("--chromium", default="/usr/bin/chromium")
parser.add_argument("--output", default="docs")
args = parser.parse_args()
base = urlparse(args.url)
out = Path(args.output)
out.mkdir(parents=True, exist_ok=True)
assert base.hostname in ("127.0.0.1", "localhost"), "Local preview only"

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=args.chromium, args=["--no-sandbox"])
    for label, w, h in (("desktop", 1440, 900), ("mobile",390,844)):
        page = browser.new_page(viewport={"width":w,"height":h},device_scale_factor=1)
        requests, errors = [], []
        page.on("request",lambda request: requests.append(request.url))
        page.on("pageerror",lambda error:errors.append(str(error)))
        response=page.goto(args.url)
        assert response and response.ok
        assert page.locator("html").get_attribute("dir") == "rtl"
        assert page.locator("input,textarea,form").count()==0
        preview=page.get_by_test_id("show-preview")
        assert preview.is_disabled()
        assert page.get_by_test_id("empty").is_visible()
        for i in range(1,4):
            ident=f"DEMO-0{i}"
            page.get_by_test_id(ident).click()
            assert preview.is_enabled()
            preview.click()
            card=page.get_by_test_id("preview")
            assert card.is_visible() and ident in card.inner_text()
        width = page.evaluate("document.documentElement.scrollWidth")
        assert width<=w, (label,width)
        page.locator("#demo").scroll_into_view_if_needed()
        page.screenshot(path=str(out/f"actual-{label}.png"),full_page=True,animations="disabled")
        page.get_by_role("button",name="إعادة الضبط").click()
        assert preview.is_disabled() and page.get_by_test_id("empty").is_visible()
        assert not errors, errors
        assert all(urlparse(r).netloc==base.netloc for r in requests),requests
        print(f"{label}: three scenarios, reset, RTL, no form/input, no overflow ({width}px), {len(requests)} local requests, zero page errors")
        page.close()
    browser.close()
