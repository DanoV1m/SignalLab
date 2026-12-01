"""Test the additional V3 iframe inside the original SignalLab UI, both distributions."""
from pathlib import Path
import sys, os, json, threading, functools
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
repo=Path(sys.argv[1]).resolve()
with sync_playwright() as p:
    executable=os.getenv('CHROMIUM_PATH') or os.getenv('CHROMIUM')
    browser=p.chromium.launch(**({'executable_path':executable} if executable else {}))
    for mode,directory,suffix in [('modular',repo,'web/index.html'),('standalone',repo/'dist','index.html')]:
        server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(SimpleHTTPRequestHandler,directory=str(directory)))
        threading.Thread(target=server.serve_forever,daemon=True).start()
        page=browser.new_page(viewport={'width':1200,'height':900},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        try:
            page.goto(f'http://127.0.0.1:{server.server_port}/{suffix}',timeout=15000)
            assert page.locator('#module-dashboard').is_visible()
            page.locator('#signallab-v3-lab summary').click()
            lab=page.frame_locator('#signallab-v3-lab iframe')
            lab.locator('#adaptiveStatus').wait_for();assert lab.locator('#adaptiveMetrics output').first.inner_text()=='9'
            lab.locator('#adaptiveForm [name=lag]').fill('-7');lab.get_by_role('button',name='Run adaptive analysis').click();assert lab.locator('#adaptiveMetrics output').first.inner_text()=='-7'
            with page.expect_download() as d: lab.locator('#adaptiveExport').click()
            assert json.loads(Path(d.value.path()).read_text())['metrics']['estimatedLag']==-7
            lab.locator('#intelRun').click();assert lab.locator('#intelResult').inner_text().startswith('Notch')
            with page.expect_download() as d: lab.locator('#intelExport').click()
            assert json.loads(Path(d.value.path()).read_text(encoding='utf-8'))['schema']=='signallab-intelligence/1'
            assert not errors,errors
            print(f'PASS {mode}: original dashboard, V3 adaptive iframe, signed delay, adaptive and intelligence JSON export, no uncaught errors',flush=True)
        finally: page.close();server.shutdown();server.server_close()
    browser.close()
