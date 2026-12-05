"""Advanced DSP presets and measurement context on the real preview distributions."""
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
        check('all seven navigation targets exist',page.evaluate("[...document.querySelectorAll('.lab-nav a')].length===7&&[...document.querySelectorAll('.lab-nav a')].every(a=>document.getElementById(a.hash.slice(1)))"))
        check('initial derived frequency',el('draftFundamental').inner_text()=='256.000 Hz')
        check('initial duration and spacing',el('draftDuration').inner_text()=='0.2500 s' and el('draftRecord').inner_text()=='4.000 Hz')
        check('initial grid and hop',el('draftGrid').inner_text()=='4.000 Hz' and el('draftHop').inner_text()=='128 samples')
        el('compare').click();el('intelRun').click();el('liveStart').click();wait_for_condition(page, "document.querySelector('#liveSamples').textContent!=='—'")
        preset('notch')
        check('preset invalidates analysis exports',el('json').is_disabled() and el('csv').is_disabled() and el('metrics').locator('output').count()==0)
        check('preset clears comparison and intelligence',el('compareExport').is_disabled() and el('intelExport').is_disabled() and el('comparison').locator('tr').count()==0)
        check('preset stops and clears stream',el('liveStart').is_enabled() and el('livePause').is_disabled() and el('liveExport').is_disabled() and el('liveSamples').inner_text()=='—')
        check('notch parameters',page.locator('[name=filter]').input_value()=='notch' and page.locator('[name=cutoff]').input_value()=='260' and page.locator('[name=q]').input_value()=='30')
        run();check('notch analysis succeeds',el('json').is_enabled() and 'Analysis complete' in el('status').inner_text())
        with page.expect_download() as dl:el('json').click()
        report=json.loads(dl.value.path().read_text(encoding='utf-8'))
        check('real JSON matches notch settings',report['settings']['filter']=='notch' and report['settings']['q']==30 and report['fundamentalHz']==256)
        preset('resolution');check('resolution preset resets filter and Q',page.locator('[name=filter]').input_value()=='none' and page.locator('[name=q]').input_value()=='4')
        check('padding distinguished from record spacing',el('draftRecord').inner_text()=='2.000 Hz' and el('draftGrid').inner_text()=='0.500 Hz')
        check('resolution duration and hop',el('draftDuration').inner_text()=='0.5000 s' and el('draftHop').inner_text()=='128 samples')
        run();check('resolution analysis succeeds',el('json').is_enabled() and '29 STFT frames' in el('status').inner_text())
        preset('lowpass');run();check('lowpass preset runs',el('json').is_enabled() and page.locator('[name=cutoff]').input_value()=='380')
        preset('reference');check('reference restores default settings',page.locator('#controls [name=n]').input_value()=='2048' and page.locator('#controls [name=harmonic]').input_value()=='0.1' and el('draftGrid').inner_text()=='4.000 Hz')
        page.locator('#controls [name=k]').fill('0');check('invalid draft clears derived context',el('draftFundamental').inner_text()=='—' and 'Invalid' in el('draftNotice').inner_text())
        preset('reference');run();check('recovery',el('json').is_enabled() and el('draftFundamental').inner_text()=='256.000 Hz')
        for width in (390,768,1440):
            page.set_viewport_size({'width':width,'height':1000});page.wait_for_timeout(120)
            check(f'{width}px no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        check('no uncaught JavaScript errors',not errors)
        if args.screenshot:
            args.screenshot.parent.mkdir(parents=True,exist_ok=True);page.evaluate('scrollTo(0,0)');page.screenshot(path=str(args.screenshot))
        browser.close()
finally:
    if server:server.shutdown()
print(f'{count} advanced design checks passed')
