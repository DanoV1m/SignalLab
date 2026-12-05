"""Scientific instrument actions on the actual main workspace, both distributions."""
from pathlib import Path
import argparse, threading, struct
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from engine import launch_browser, wait_for_condition
root=Path(__file__).resolve().parents[4]
p=argparse.ArgumentParser();p.add_argument('--modular',action='store_true');p.add_argument('--screenshot',type=Path);args=p.parse_args()
count=0
server=None
def check(label,condition):
    global count
    assert condition,label
    count+=1;print('PASS',label,flush=True)
def wait_for_chart_size(page, cid, before, expanded):
    # Backing bitmap redraw is scheduled separately from the CSS size change.
    wait_for_condition(page, '''([id,original,expanded])=>{
        const c=document.getElementById(id), toggle=document.querySelector(".instrument-button[aria-controls="+id+"]");
        return c.classList.contains("instrument-expanded")===expanded &&
            (expanded ? c.clientHeight>original : c.clientHeight===original) &&
            toggle.getAttribute("aria-pressed")===String(expanded) &&
            Math.abs(c.height-c.clientHeight*devicePixelRatio)<2;
    }''',arg=[cid,before,expanded])
try:
    with sync_playwright() as pw:
        browser=launch_browser(pw)
        page=browser.new_page(viewport={'width':1440,'height':960},accept_downloads=True,reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
        if args.modular:
            server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
            threading.Thread(target=server.serve_forever,daemon=True).start()
            page.goto(f'http://127.0.0.1:{server.server_port}/web/index.html',wait_until='load',timeout=15000)
        else:
            page.set_content((root/'web/portable/SignalLab.html').read_text(encoding='utf-8'),wait_until='load')
        check('nine unique tool groups',page.locator('.instrument-bar').count()==9 and page.locator('.instrument-bar').evaluate_all('(es)=>new Set(es.map(e=>e.getAttribute("aria-label"))).size')==9)
        for module,ids in [('analyze',['time','spectrum','phase','spectrogram']),('filter',['bodeMag','bodePhase','pz']),('math',['reconstruction','convolution'])]:
            page.locator(f'[data-nav={module}]').click()
            for cid in ids:
                canvas=page.locator('#'+cid);toggle=page.locator(f'button[aria-controls={cid}].instrument-button');before=canvas.evaluate('(e)=>e.clientHeight')
                toggle.focus();page.keyboard.press('Enter')
                wait_for_chart_size(page,cid,before,True)
                check(cid+' expand/redraw',canvas.evaluate('(e)=>e.clientHeight')>before and toggle.get_attribute('aria-pressed')=='true' and canvas.evaluate('(e)=>Math.abs(e.height-e.clientHeight*devicePixelRatio)<2'))
                page.keyboard.press('Enter');wait_for_chart_size(page,cid,before,False)
                check(cid+' restore',canvas.evaluate('(e)=>e.clientHeight')==before and toggle.get_attribute('aria-pressed')=='false')
        page.locator('[data-nav=analyze]').click();canvas=page.locator('#time');canvas.wait_for(state='visible')
        for theme in ('dark','light'):
            if page.locator('html').get_attribute('data-theme')!=theme:page.locator('#themeToggle').click()
            with page.expect_download() as download:
                page.get_by_role('button',name='Export Time domain PNG').click()
            d=download.value;raw=d.path().read_bytes();w,h=struct.unpack('>II',raw[16:24]);check(theme+' actual PNG export',d.suggested_filename=='signallab-time.png' and raw[:8]==b'\x89PNG\r\n\x1a\n' and (w,h)==tuple(canvas.evaluate('(e)=>[e.width,e.height]')) and len(raw)>1000)
        page.set_viewport_size({'width':390,'height':844});wait_for_condition(page, 'innerWidth===390')
        page.locator('button[aria-controls=time].instrument-button').click()
        wait_for_condition(page, 'document.getElementById("time").clientHeight>=380')
        check('mobile expanded chart stays within viewport',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and canvas.evaluate('(e)=>e.clientHeight')>=380)
        check('no uncaught errors',not errors)
        if args.screenshot:
            page.set_viewport_size({'width':1440,'height':960});page.locator('#themeToggle').click();canvas.scroll_into_view_if_needed();page.wait_for_timeout(100);args.screenshot.parent.mkdir(parents=True,exist_ok=True);page.screenshot(path=str(args.screenshot),animations='disabled')
        browser.close()
finally:
    if server:server.shutdown();server.server_close()
print(f'{count} instrument checks passed ({"hosted modular" if args.modular else "offline portable"})')
