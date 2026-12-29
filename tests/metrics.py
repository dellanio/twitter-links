"""Run after npm run build. All requests are intercepted."""
from pathlib import Path
import json
import shutil
from playwright.sync_api import sync_playwright, expect

template = (Path(__file__).resolve().parents[1] / "generated/campaign.html").read_text("utf-8")
config = dict(slug="demo-1", x="dellanioz", post="", destination="https://example.org/",
              language="pt", returnSeconds=1, nextSeconds=1)
events, errors = [], []


def intercept(route):
    request = route.request
    if request.url == "https://example.org/api/event":
        assert request.headers["x-linkdrop-event"] == "1"
        events.append(request.post_data_json)
        route.fulfill(status=503)
    elif request.url == "https://example.org/demo-1":
        route.fulfill(content_type="text/html", body=template.replace("%%CAMPAIGN%%", json.dumps(config)))
    else:
        route.abort()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    page = browser.new_page()
    page.route("**/*", intercept)
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto("https://example.org/demo-1")
    page.fill("#url", "x.com/demo/status/123")
    page.click("#next")
    for _ in range(2):
        page.locator("#action").evaluate("""a => {
          a.addEventListener('click', e => e.preventDefault(), {once:true}); a.click()
        }""")
        page.click("#next", timeout=5000)
    expect(page.locator(".card")).to_have_attribute("data-step", "unlock")
    page.click("#back")
    page.click("#next")
    page.select_option("#language", "en")
    expect(page.locator("#action")).to_have_attribute("href", config["destination"])
    page.wait_for_load_state("networkidle")
    assert events == [dict(slug="demo-1", event=name) for name in ("visit", "unlock")], events
    assert not errors, errors
    browser.close()
    print("OK: one visit and one unlock despite HTTP 503, navigation and language change")
