"""Testes locais. Nenhuma rede social é acessada durante a execução."""
from pathlib import Path
import os
from tempfile import TemporaryDirectory
import shutil
from playwright.sync_api import sync_playwright, expect

base = os.environ.get("LINKDROP_URL", "http://localhost:3000").rstrip("/") + "/"
root = Path(__file__).resolve().parents[1]
opened = []
errors = []


def intercept(route):
    url = route.request.url
    if url.startswith((base, "file:", "blob:", "data:")):
        route.continue_()
    else:
        opened.append(url)
        route.fulfill(content_type="text/html", body="<title>Simulação</title>")


def check_layout(page):
    page.evaluate("document.fonts.ready")
    for width in [320, 360, 375, 390, 430, 768, 900, 1280, 1440]:
        page.set_viewport_size({"width": width, "height": 800})
        overflow = page.evaluate("""() => {
          const bad = [...document.querySelectorAll('main, .card, .nav, .panel, h1, .buttons, .choices, .fields, .topbar, #checklist')]
             .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName);
          if (document.documentElement.scrollWidth > innerWidth + 1) bad.push('html');
          return bad;
        }""")
        assert not overflow, (width, overflow, page.locator('body').inner_text()[-300:])


def click_link(page, url):
    with page.expect_popup() as popup:
        page.locator("#action").click()
    tab = popup.value
    tab.wait_for_load_state()
    assert tab.url == url, (tab.url, url)
    tab.close()


def test_saved_settings(page):
    page.goto(base)
    page.evaluate("""() => {
        const cfg = JSON.parse(document.querySelector('#campaign').textContent);
        localStorage.setItem("social-drop:campaign:v1", JSON.stringify({
            ...cfg, x: "WWWWWWWWWWWWWWW", destination: "https://example.org/antigo"
        }));
    }""")
    page.reload()
    expect(page.locator("#profile span")).to_have_text("@WWWWWWWWWWWWWWW")
    check_layout(page)
    for width in [320, 375, 520]:
        page.set_viewport_size({"width": width, "height": 720})
        assert page.locator("#profile").evaluate("""el => el.getBoundingClientRect().right
            <= document.querySelector('.art img').getBoundingClientRect().left""")
    page.goto(base + "configurar.html")
    expect(page.locator("[name=destination]")).to_have_value("https://example.org/antigo")
    page.evaluate("localStorage.clear()")
    print("OK • Rascunho da versão anterior e perfil longo no celular")


def test_editor(page, directory):
    page.goto(base + "configurar.html")
    check_layout(page)
    expect(page.locator("[name=x]")).to_have_value("@dellanioz")
    expect(page.locator("[value=visitor]")).to_be_checked()
    expect(page.locator(".byline a")).to_have_text("@dellanioz")
    page.click("#clear")
    page.fill("[name=x]", "@test_x")
    page.check("[value=fixed]")
    page.fill("[name=destination]", "https://example.org/recurso?utm=teste#fim")
    page.click("[value=preview]")
    expect(page.locator("#post-error")).to_be_visible()
    page.fill("[name=post]", "https://x.com/test_x/status/98765")
    page.fill("[name=returnSeconds]", "3")
    page.fill("[name=nextSeconds]", "2")
    page.click("[value=preview]")
    expect(page.locator(".error")).to_have_count(1)
    page.fill("[name=returnSeconds]", "1")
    page.click("[value=preview]")
    expect(page.locator("#profile span")).to_have_text("@test_x")
    expect(page.locator(".byline a")).to_have_text("@dellanioz")
    expect(page.locator(".card")).to_have_attribute("data-step", "paste")
    page.click("#editor")
    expect(page.locator("[name=x]")).to_have_value("@test_x")
    expect(page.locator("[value=fixed]")).to_be_checked()
    with page.expect_download() as event:
        page.click("[value=download]")
    path = Path(directory) / "index.html"
    event.value.save_as(path)
    assert "t.me/" not in path.read_text(encoding="utf-8")
    # Entrega os bytes baixados em uma rota local, como numa publicação estática.
    page.route(base + "exportado.html", lambda r: r.fulfill(path=path, content_type="text/html"))
    page.goto(base + "exportado.html")
    expect(page.locator("#editor")).to_have_count(0)
    assert "@test_x" in page.title()
    expect(page.locator(".byline a")).to_have_attribute("href", "https://x.com/dellanioz")
    print("OK • Editor, validação, gravação, download e abertura em HTTP local")


def test_site(page):
    expect(page.locator("#back")).to_be_hidden()
    page.fill("#url", "https://x.com/perfil")
    page.click("#next")
    expect(page.locator(".card")).to_have_attribute("data-step", "paste")
    expect(page.locator("#url")).to_have_attribute("aria-invalid", "true")
    page.fill("#url", "mobile.twitter.com/nome/status/1234?s=20")
    page.press("#url", "Enter")
    for step, target in enumerate(["https://x.com/test_x", "https://x.com/test_x/status/98765"], start=2):
        expect(page.locator("#tag")).to_have_text(f"Etapa 0{step} de 3")
        page.click("#next")
        expect(page.locator("#message")).to_have_class("error")
        click_link(page, target)
        page.evaluate("window.dispatchEvent(new Event('blur'))")
        if step == 2:
            page.evaluate("window.dispatchEvent(new Event('focus'))")
            expect(page.locator("#message")).to_contain_text("cedo")
            expect(page.locator("#next")).to_be_disabled()
            expect(page.locator(".card")).to_have_attribute("data-step", "follow")
            page.reload()
        else:
            page.wait_for_timeout(1050)
            page.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(page.locator("#message")).to_have_class("good")
        page.click("#next")
    expect(page.locator(".card")).to_have_attribute("data-step", "unlock")
    expect(page.locator("#checklist li.done")).to_have_count(4)
    page.reload()
    expect(page.locator(".card")).to_have_attribute("data-step", "unlock")
    expect(page.locator("#next")).to_be_hidden()
    click_link(page, "https://example.org/recurso?utm=teste#fim")
    print("OK • Fluxo exportado, links interceptados, retorno, tempo real e recarga")


def test_languages(page):
    for language in ["pt", "en", "fr", "es", "hi"]:
        page.select_option("#language", language)
        expect(page.locator("html")).to_have_attribute("lang", "pt-BR" if language == "pt" else language)
        for i in range(4):
            check_layout(page)
            if i < 3:
                page.click("#back")
        for i in range(3):
            page.click("#next")
        expect(page.locator(".card")).to_have_attribute("data-step", "unlock")
    print("OK • Quatro telas × cinco idiomas × nove larguras")


def test_demo(context):
    page = context.new_page()
    page.goto(base)
    assert page.locator("#url").input_value() == ""
    expect(page.locator("#profile span")).to_have_text("@dellanioz")
    expect(page.locator("#profile")).to_have_attribute("href", "https://x.com/dellanioz")
    expect(page.locator("#checklist li")).to_have_count(4)
    assert "telegram" not in page.locator("body").inner_text().lower()
    assert page.locator(".art img").evaluate("el => el.complete && el.naturalWidth > 0")
    page.evaluate("navigator.clipboard.writeText('x.com/demo/status/555')")
    page.click("#paste")
    expect(page.locator("#message")).to_have_text("Link aceito")
    page.click("#next")
    for url in ["https://x.com/dellanioz", "https://x.com/demo/status/555"]:
        expect(page.locator("#action")).to_have_attribute("href", url)
        page.locator("#action").evaluate("""el => {
          el.addEventListener('click', e => e.preventDefault(), {once:true});
          el.click()
        }""")
        expect(page.locator("#message")).to_contain_text("8 s")
        expect(page.locator("#next")).to_be_disabled()
        expect(page.locator("#message")).to_have_text("Já pode continuar.", timeout=9500)
        page.click("#next")
    expect(page.locator(".card")).to_have_attribute("data-step", "unlock")
    print("OK • Colar, post do visitante e duas esperas reais de oito segundos")


with sync_playwright() as pw, TemporaryDirectory(dir=root) as directory:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    context.on("page", lambda tab: tab.on("pageerror", lambda error: errors.append(str(error))))
    context.route("**/*", intercept)
    page = context.new_page()
    test_saved_settings(page)
    test_editor(page, directory)
    test_site(page)
    test_languages(page)
    clean = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    clean.route("**/*", intercept)
    clean.on("page", lambda tab: tab.on("pageerror", lambda error: errors.append(str(error))))
    test_demo(clean)
    assert opened == ["https://x.com/test_x", "https://x.com/test_x/status/98765",
                      "https://example.org/recurso?utm=teste"], opened
    assert not errors, errors
    print("OK • Nenhuma requisição inesperada")
    browser.close()
