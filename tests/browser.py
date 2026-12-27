"""Testes locais. Nenhuma rede social é acessada durante a execução."""
from pathlib import Path
from tempfile import TemporaryDirectory
import shutil
from playwright.sync_api import sync_playwright, expect

base = "http://localhost:3000/"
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
          const bad = [...document.querySelectorAll('main, .card, nav, .panel, h1, .buttons, .choices, .fields')]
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


def test_editor(page, directory):
    page.goto(base + "configurar.html")
    check_layout(page)
    page.click("#clear")
    page.fill("[name=x]", "@test_x")
    page.fill("[name=channel]", "Canal de teste")
    page.fill("[name=telegram]", "https://t.me/canal_teste")
    page.fill("[name=destination]", "https://example.org/recurso?utm=teste#fim")
    page.check("[value=visitor]")
    assert not page.is_visible("[name=post]")
    page.fill("[name=returnSeconds]", "3")
    page.fill("[name=nextSeconds]", "2")
    page.click("[value=preview]")
    expect(page.locator(".error")).to_have_count(1)
    page.fill("[name=returnSeconds]", "1")
    page.click("[value=preview]")
    expect(page.locator("#profile span")).to_have_text("@test_x")
    expect(page.locator("#channel span")).to_have_text("Canal de teste")
    expect(page.locator("#position")).to_have_text("1 / 5")
    page.click("#editor")
    expect(page.locator("[name=x]")).to_have_value("test_x")
    expect(page.locator("[value=visitor]")).to_be_checked()
    with page.expect_download() as event:
        page.click("[value=download]")
    path = Path(directory) / "index.html"
    event.value.save_as(path)
    assert "Extin_69" not in path.read_text()
    # Entrega os bytes baixados em uma rota local, como numa publicação estática.
    page.route(base + "exportado.html", lambda r: r.fulfill(path=path, content_type="text/html"))
    page.goto(base + "exportado.html")
    expect(page.locator("#editor")).to_have_count(0)
    assert "Canal de teste" in page.title()
    print("OK • Editor, validação, gravação, download e abertura em HTTP local")


def test_site(page):
    expect(page.locator("#back")).to_be_disabled()
    page.fill("#url", "https://x.com/perfil")
    page.click("#next")
    expect(page.locator("#position")).to_have_text("1 / 5")
    expect(page.locator("#url")).to_have_attribute("aria-invalid", "true")
    page.fill("#url", "mobile.twitter.com/nome/status/1234?s=20")
    page.press("#url", "Enter")
    for step, target in enumerate(["https://x.com/test_x", "https://t.me/canal_teste",
                                   "https://x.com/nome/status/1234"], start=2):
        expect(page.locator("#position")).to_have_text(f"{step} / 5")
        page.click("#next")
        expect(page.locator("#message")).to_have_class("error")
        click_link(page, target)
        page.evaluate("window.dispatchEvent(new Event('blur'))")
        if step == 2:
            page.evaluate("window.dispatchEvent(new Event('focus'))")
            expect(page.locator("#message")).to_contain_text("cedo")
            page.click("#next")
            expect(page.locator("#position")).to_have_text("2 / 5")
            page.reload()
        else:
            page.wait_for_timeout(1050)
            page.evaluate("window.dispatchEvent(new Event('focus'))")
        expect(page.locator("#message")).to_have_class("good")
        page.click("#next")
    expect(page.locator("#position")).to_have_text("5 / 5")
    expect(page.locator("#count")).to_have_text("4 de 4 etapas concluídas")
    page.reload()
    expect(page.locator("#position")).to_have_text("5 / 5")
    expect(page.locator("#next")).to_be_hidden()
    click_link(page, "https://example.org/recurso?utm=teste#fim")
    print("OK • Fluxo exportado, links interceptados, retorno, tempo real e recarga")


def test_languages(page):
    for language in ["pt", "en", "fr", "es", "hi"]:
        page.select_option("#language", language)
        expect(page.locator("html")).to_have_attribute("lang", "pt-BR" if language == "pt" else language)
        for i in range(5):
            check_layout(page)
            if i < 4:
                page.click("#back")
        for i in range(4):
            page.click("#next")
        expect(page.locator("#position")).to_have_text("5 / 5")
    print("OK • Cinco etapas × cinco idiomas × nove larguras")


def test_demo(context):
    page = context.new_page()
    page.goto(base)
    assert page.locator("#url").input_value() == ""
    page.evaluate("navigator.clipboard.writeText('x.com/demo/status/555')")
    page.click("#paste")
    expect(page.locator("#message")).to_have_text("Link aceito")
    page.click("#next")
    for step in range(3):
        if step == 2:
            assert page.locator("#action").get_attribute("href").endswith("/Extin_69/status/2136798704686535067")
        page.locator("#action").evaluate("""el => {
          el.addEventListener('click', e => e.preventDefault(), {once:true});
          el.click()
        }""")
        expect(page.locator("#message")).to_contain_text("8 s")
        page.click("#next")
        expect(page.locator("#position")).to_have_text(f"{step + 2} / 5")
        expect(page.locator("#message")).to_have_text("Já pode avançar.", timeout=9500)
        page.click("#next")
    expect(page.locator("#position")).to_have_text("5 / 5")
    print("OK • Colar, post fixo e três esperas reais de oito segundos")


with sync_playwright() as pw, TemporaryDirectory(dir=root) as directory:
    browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
    context = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    context.on("page", lambda tab: tab.on("pageerror", lambda error: errors.append(str(error))))
    context.route("**/*", intercept)
    page = context.new_page()
    test_editor(page, directory)
    test_site(page)
    test_languages(page)
    clean = browser.new_context(reduced_motion="reduce", permissions=["clipboard-read", "clipboard-write"])
    clean.route("**/*", intercept)
    clean.on("page", lambda tab: tab.on("pageerror", lambda error: errors.append(str(error))))
    test_demo(clean)
    assert opened == ["https://x.com/test_x", "https://t.me/canal_teste", "https://x.com/nome/status/1234",
                      "https://example.org/recurso?utm=teste"], opened
    assert not errors, errors
    print("OK • Nenhuma requisição inesperada")
    browser.close()
