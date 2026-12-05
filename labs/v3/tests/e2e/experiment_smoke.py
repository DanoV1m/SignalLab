"""Experiment configuration and reference comparison on the real preview distributions."""
import argparse, json, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from engine import launch_browser, wait_for_condition
root=Path(__file__).resolve().parents[2]
p=argparse.ArgumentParser();p.add_argument('--modular',action='store_true');p.add_argument('--screenshot',type=Path);args=p.parse_args()
count=0;server=None
def check(label,condition):
    global count
    assert condition,label
    count+=1;print('PASS',label,flush=True)
try:
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True);errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        if args.modular:
            server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
            threading.Thread(target=server.serve_forever,daemon=True).start()
            page.goto(f'http://127.0.0.1:{server.server_port}/web/index.html',wait_until='load',timeout=15000)
        else:page.set_content((root/'web/SignalLab-V3-Preview.html').read_text(encoding='utf-8'),wait_until='load')
        def el(id):return page.locator('#'+id)
        def preset(id):page.locator(f'[data-preset={id}]').click()
        def run():page.locator('#controls button[type=submit]').click()
        check('initial result available',el('experimentPin').is_enabled())
        el('experimentPin').click();check('reference captured',el('experimentClear').is_enabled() and 'none' in el('experimentReference').inner_text())
        check('identical result zero delta',float(el('experimentDelta').inner_text())==0)
        preset('lowpass');check('edit invalidates current not reference',el('experimentPin').is_disabled() and el('experimentClear').is_enabled() and el('experimentDelta').inner_text()=='—')
        run();check('source change prevents comparison','withheld' in el('experimentComparison').inner_text())
        preset('reference');page.locator('#controls [name=filter]').select_option('butterworth');run()
        check('same source comparison',float(el('experimentDelta').inner_text())!=0 and 'current − reference' in el('experimentComparison').inner_text())
        with page.expect_download() as dl:el('experimentSave').click()
        data=dl.value.path().read_bytes();config=json.loads(data)
        check('actual configuration download',config['schema']=='signallab-experiment/1' and len(config['settings'])==16 and config['settings']['filter']=='butterworth')
        preset('resolution');run()
        def upload(raw):el('experimentFile').set_input_files({'name':'settings.json','mimeType':'application/json','buffer':raw})
        upload(data);wait_for_condition(page, "document.querySelector('#experimentNotice').textContent.startsWith('Settings loaded')")
        check('import restores all fields',page.evaluate("Object.fromEntries(new FormData(document.querySelector('#controls')))")=={k:str(v) for k,v in config['settings'].items()})
        check('import invalidates stale results',el('json').is_disabled() and el('experimentPin').is_disabled())
        run();check('replay fresh comparison',float(el('experimentDelta').inner_text())!=0 and el('json').is_enabled())
        upload(b'{');wait_for_condition(page, "document.querySelector('#experimentNotice').textContent==='Invalid JSON.'")
        check('invalid import preserves current state',el('json').is_enabled() and page.locator('#controls [name=filter]').input_value()=='butterworth')
        upload(b' '*8193);wait_for_condition(page, "document.querySelector('#experimentNotice').textContent.includes('8 KiB')")
        check('oversize rejected',el('json').is_enabled())
        bad=json.loads(data);bad['settings']['q']='4';upload(json.dumps(bad).encode());wait_for_condition(page, "document.querySelector('#experimentNotice').textContent.includes('Invalid type')")
        check('wrong type rejected atomically',el('json').is_enabled())
        el('experimentClear').click();check('clear reference',el('experimentClear').is_disabled() and el('experimentDelta').inner_text()=='—')
        el('experimentPin').click();page.locator('#controls [name=k]').fill('300');run();check('failed analysis clears current',el('experimentPin').is_disabled() and el('experimentDelta').inner_text()=='—')
        preset('reference');run();check('recovery',el('experimentPin').is_enabled())
        for width in (390,768,1440):
            page.set_viewport_size({'width':width,'height':1000});page.wait_for_timeout(100);check(f'{width}px no overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        check('no uncaught JS errors',not errors)
        if args.screenshot:
            args.screenshot.parent.mkdir(parents=True,exist_ok=True);el('experimentTitle').scroll_into_view_if_needed();el('experimentTitle').locator('..').screenshot(path=str(args.screenshot))
        browser.close()
finally:
    if server:server.shutdown()
print(f'{count} experiment browser checks passed')
