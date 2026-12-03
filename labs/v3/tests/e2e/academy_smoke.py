"""Exercise the actual academy notebook and exported lab report in both distributions."""
import argparse, threading
from pathlib import Path
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from engine import launch_browser
root=Path(__file__).resolve().parents[4]
p=argparse.ArgumentParser();p.add_argument('--modular',action='store_true');p.add_argument('--screenshot',type=Path);args=p.parse_args()
count=0;server=None
def check(label,condition):
    global count
    assert condition,label
    count+=1;print('PASS',label,flush=True)
try:
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        page=browser.new_page(viewport={'width':1440,'height':1000},accept_downloads=True,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        if args.modular:
            server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
            threading.Thread(target=server.serve_forever,daemon=True).start()
            page.goto(f'http://127.0.0.1:{server.server_port}/web/index.html',wait_until='load',timeout=15000)
        else:page.set_content((root/'web/portable/SignalLab.html').read_text(encoding='utf-8'),wait_until='load')
        def el(id):return page.locator('#'+id)
        page.locator('[data-nav=academy]').click()
        check('six experiment cards and one selected',page.locator('.academy-card').count()==6 and page.locator('.academy-card[aria-pressed=true]').count()==1)
        check('initial experiment boundaries',el('labPrev').is_disabled() and el('labNext').is_enabled() and el('labPosition').inner_text()=='01 / 06')
        check('initial measurement and export unavailable',el('labResults').is_hidden() and el('labExport').is_disabled() and el('labOpenGraphs').is_disabled())
        el('labHint').focus();page.keyboard.press('Enter');check('keyboard hint disclosure',el('labHint').get_attribute('aria-expanded')=='true' and el('labHintText').is_visible())
        el('labHint').click();check('hide hint',el('labHintText').is_hidden() and el('labHint').get_attribute('aria-expanded')=='false')
        el('labCheck').click();check('empty prediction rejected','finite numerical' in el('labFeedback').inner_text())
        el('labAnswer').fill('100');el('labCheck').click();check('incorrect prediction not mastered','Not quite' in el('labFeedback').inner_text() and el('labBar').get_attribute('value')=='0')
        el('labAnswer').fill('250');el('labCheck').click();check('correct prediction mastered','Correct' in el('labFeedback').inner_text() and el('labBar').get_attribute('value')=='1')
        mastery=page.locator('[data-lab=sampling] .academy-card-state')
        check('catalog reflects mastery',mastery.is_visible() and mastery.inner_text()=='Mastered')
        el('labNotes').fill('Aliasing observation: 750 Hz folds to 250 Hz.');el('labRun').click()
        check('fixed experiment measured',el('labResults').is_visible() and el('labExpected').inner_text()=='250 Hz' and abs(float(el('labMeasured').inner_text().split()[0])-250)<1)
        check('session count separate from mastery',el('labRunCount').inner_text()=='1 / 6' and el('labBar').get_attribute('value')=='1')
        with page.expect_download() as download:el('labExport').click()
        d=download.value;report=d.path().read_text(encoding='utf-8')
        check('actual Markdown download',d.suggested_filename=='signallab-sampling-report.md' and 'Prediction: 250 Hz' in report and 'Prediction correct: yes' in report and 'Aliasing observation' in report and '"fs":1000' in report)
        el('labNext').click();check('next lab blank independent draft',el('labSelect').input_value()=='resolution' and el('labAnswer').input_value()=='' and el('labNotes').input_value()=='' and el('labExport').is_disabled())
        el('labAnswer').fill('7.8125');el('labNotes').fill('Resolution draft');el('labCheck').click();el('labRun').click()
        check('second lab counted',el('labRunCount').inner_text()=='2 / 6' and el('labBar').get_attribute('value')=='2')
        page.locator('[data-lab=sampling]').click();check('first lab draft restored',el('labAnswer').input_value()=='250' and 'Aliasing observation' in el('labNotes').input_value() and el('labResults').is_visible())
        check('stale graph shortcut disabled',el('labOpenGraphs').is_disabled())
        el('labAnswer').fill('249')
        with page.expect_download() as download:el('labExport').click()
        check('edited unverified prediction omitted from report','Prediction: not submitted' in download.value.path().read_text(encoding='utf-8'))
        el('labRun').click();el('reset').click();check('global reset invalidates graph shortcut',el('labOpenGraphs').is_disabled() and el('labResults').is_visible())
        el('labRun').click();el('labOpenGraphs').click();check('inspect graphs navigates',el('module-analyze').is_visible())
        page.locator('[data-nav=academy]').click();check('graph claim invalidated after leaving academy',el('labOpenGraphs').is_disabled() and el('labResults').is_visible())
        el('labSelect').select_option('convolution');check('last lab boundary',el('labNext').is_disabled() and el('labPrev').is_enabled() and el('labPosition').inner_text()=='06 / 06')
        el('labRun').click();check('convolution fixed result',el('labMeasured').inner_text()=='1039 samples')
        page.locator('[data-lab=resolution]').click();check('second lab draft restored',el('labNotes').input_value()=='Resolution draft' and el('labAnswer').input_value()=='7.8125')
        el('labClear').click();check('clear only current draft, not mastery',el('labNotes').input_value()=='' and el('labAnswer').input_value()=='' and el('labExport').is_disabled() and el('labBar').get_attribute('value')=='2' and el('labRunCount').inner_text()=='2 / 6')
        page.locator('[data-lab=sampling]').click();check('other lab draft retained','Aliasing observation' in el('labNotes').input_value() and el('labResults').is_visible())
        check('configuration discloses actual sample rate','1000' in el('labPreset').text_content())
        # In-memory drafts are deliberately not persisted; hosted run also tests real localStorage.
        if args.modular:
            page.reload();page.locator('[data-nav=academy]').click();check('mastery survives reload but draft does not',el('labBar').get_attribute('value')=='2' and el('labNotes').input_value()=='' and el('labExport').is_disabled())
        for theme in ('dark','light'):
            if page.locator('html').get_attribute('data-theme')!=theme:el('themeToggle').click()
            for width in (390,768,1440):
                page.set_viewport_size({'width':width,'height':1000});page.wait_for_timeout(80)
                check(f'{theme} {width} academy fits viewport',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
        if args.screenshot:
            if page.locator('html').get_attribute('data-theme')!='dark':el('themeToggle').click()
            el('labAnswer').fill('250');el('labCheck').click();el('labRun').click();page.evaluate('scrollTo(0,0)');args.screenshot.parent.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(args.screenshot),animations='disabled',full_page=True)
        check('no uncaught errors',not errors);browser.close()
finally:
    if server:server.shutdown();server.server_close()
print(f'{count} academy checks passed ({"hosted modular" if args.modular else "offline portable"})')
