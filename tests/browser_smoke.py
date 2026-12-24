"""Check the published project layout, disposal choices, privacy and local OCR."""
import base64
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os
from pathlib import Path
import re
import shutil
from tempfile import TemporaryDirectory
import threading
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]


class QuietHandler(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def check_reader(page):
    data = page.evaluate("""() => {
      const c = document.createElement('canvas')
      c.width=840
      c.height=180
      const ctx=c.getContext('2d')
      ctx.fillStyle='white'
      ctx.fillRect(0,0,c.width,c.height)
      ctx.fillStyle='black'
      ctx.font='bold 64px Arial'
      ctx.fillText('PAPER COFFEE CUP',42,115)
      return c.toDataURL().split(',')[1]
    }""")
    page.click('#clear')
    page.locator('#lens input[type=file]').set_input_files(
        dict(name='label.png', mimeType='image/png', buffer=base64.b64decode(data)))
    page.get_by_role('button', name='Read selected text').click()
    expect(page.locator('#items')).to_have_value(re.compile('PAPER COFFEE CUP', re.I), timeout=60000)
    expect(page.locator('#report')).to_be_empty()
    page.click('#sort')
    expect(page.locator('#report .blue li')).to_have_count(1)


def check(page, base, shots):
    page.goto(base)
    page.click('#audit-reveal')
    expect(page.locator('#audit-answer')).to_contain_text('2.84 kg')
    page.locator('#audit-tag').drag_to(page.locator('#audit-carts [data-cart=Black]'))
    expect(page.locator('#audit-score')).to_contain_text('1 correct')
    page.click('#audit-next')
    page.locator('#audit-carts [data-cart=Green]').press('Enter')
    expect(page.locator('#audit-score')).to_contain_text('2 of 75')
    page.select_option('#audit-material','23')
    page.click('#audit-reveal')
    page.evaluate("window.scrollTo(0, 0)")
    expect(page.locator('#summary')).to_have_text('5 pieces listed')
    expect(page.locator('.blue li')).to_have_count(3)
    expect(page.locator('.green li')).to_have_count(2)
    page.screenshot(path=shots / 'desktop.png', full_page=True)
    assert not page.evaluate("performance.getEntriesByType('resource').some(r=>r.name.includes('/vendor/'))")
    page.click('#clear')
    expect(page.locator('#items')).to_be_empty()
    expect(page.locator('#print')).to_be_disabled()
    page.fill('#items', '<img src=x onerror="alert(1)">, AA batteries, old phone')
    page.click('#sort')
    expect(page.locator('#choices img')).to_have_count(0)
    expect(page.locator('#choices')).to_contain_text('onerror')
    expect(page.locator('.hazard li')).to_have_count(1)
    expect(page.locator('.electronic li')).to_have_count(1)
    expect(page.locator('.handoff a')).to_have_attribute(
        'href', 'https://coolcode.ca/depotfinder/?example=toronto-electronics#overlap')
    assert 'batteries' not in page.url
    page.click('#clear')
    page.fill('#find', 'paper coffee cups')
    page.locator('#matches button').first.click()
    expect(page.locator('.blue')).to_contain_text('City A0870')
    page.select_option('#home', 'private')
    expect(page.locator('.blue')).to_have_count(0)
    expect(page.locator('.building')).to_contain_text('Confirm')
    page.select_option('#home', 'apartment')
    expect(page.locator('#collection')).to_contain_text('waste room')
    page.fill('#items', 'compostable cup')
    expect(page.locator('#report')).to_be_empty()
    page.click('#sort')
    expect(page.locator('.grey li')).to_have_count(1)
    check_reader(page)
    page.set_viewport_size({'width': 320, 'height': 825})
    for path in ('', 'coffee-cup/', 'batteries-and-electronics/', 'pizza-box/'):
        page.goto(base + path)
        expect(page.locator('#station')).to_be_visible()
        expect(page.locator('link[rel=canonical]')).to_have_attribute('href', 'https://coolcode.ca/whichbin/' + path)
        assert page.evaluate('document.documentElement.scrollWidth <= innerWidth')
        assert page.locator('#items').bounding_box()['y'] < 825
        if path == 'batteries-and-electronics/':
            expect(page.locator('.handoff')).to_be_visible()
        if not path:
            page.screenshot(path=shots / 'mobile.png', full_page=True)
    expect(page.locator('#summary')).to_contain_text('1 awaiting')
    page.get_by_role('button', name='Clean lid + greasy base').click()
    expect(page.locator('#summary')).to_have_text('6 pieces listed')
    expect(page.locator('.blue')).to_contain_text('Clean pizza box')
    expect(page.locator('.green')).to_contain_text('Food-soiled pizza box')
    page.get_by_role('button', name='Change').first.click()
    page.get_by_role('button', name='Clean pizza box').click()
    expect(page.locator('#summary')).to_have_text('5 pieces listed')
    page.emulate_media(media='print')
    expect(page.locator('#address')).to_be_visible()
    expect(page.locator('#items')).not_to_be_visible()
    expect(page.locator('#report')).to_be_visible()


def main():
    shots = ROOT / 'browser-checks'
    shots.mkdir(exist_ok=True)
    with TemporaryDirectory() as temporary:
        shutil.copytree(ROOT / 'dist', Path(temporary) / 'whichbin')
        server = ThreadingHTTPServer(('127.0.0.1', 0), partial(QuietHandler, directory=temporary))
        threading.Thread(target=server.serve_forever, daemon=True).start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(executable_path=os.getenv('CHROMIUM_PATH') or None)
                page = browser.new_page(viewport={'width': 1120, 'height': 900})
                errors, requests = [], []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.context.on('request', lambda request: requests.append((request.method, request.url)))
                origin = f'http://127.0.0.1:{server.server_port}'
                check(page, origin + '/whichbin/', shots)
                assert not errors, errors
                assert all(method == 'GET' and url.startswith((origin+'/', 'blob:'+origin, 'data:'))
                           for method, url in requests), requests
                browser.close()
            print('Browser checks passed for sorting, print, private collection, local OCR and mobile.')
        finally:
            server.shutdown()
            server.server_close()


if __name__ == '__main__':
    main()
