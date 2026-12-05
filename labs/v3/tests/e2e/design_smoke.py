"""Offline design regression, using the real self-contained HTML (no HTTP server)."""
from pathlib import Path
import argparse, os, atexit, threading
from functools import partial
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from engine import launch_browser, wait_for_condition
root=Path(__file__).resolve().parents[4]
parser=argparse.ArgumentParser();parser.add_argument('--screenshots',type=Path);parser.add_argument('--modular',action='store_true',help='Load actual modular assets through localhost');args=parser.parse_args()
count=0
def load_main(page):
    if not args.modular:
        page.set_content((root/'web/portable/SignalLab.html').read_text(encoding='utf-8'),wait_until='load')
        return
    server=ThreadingHTTPServer(('127.0.0.1',0),partial(SimpleHTTPRequestHandler,directory=str(root)))
    threading.Thread(target=server.serve_forever,daemon=True).start()
    def close_server():
        server.shutdown();server.server_close()
    atexit.register(close_server)
    page.goto(f'http://127.0.0.1:{server.server_port}/web/index.html',wait_until='load',timeout=15000)

def check(label,condition):
    global count
    assert condition,label
    count+=1; print('PASS',label,flush=True)
def shot(page,name):
    if args.screenshots:
        args.screenshots.mkdir(parents=True,exist_ok=True)
        page.screenshot(path=str(args.screenshots/name),animations='disabled')
with sync_playwright() as p:
    browser=launch_browser(p)
    page=browser.new_page(viewport={'width':1440,'height':960},reduced_motion='reduce');errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    load_main(page)
    check('brand and dashboard',page.locator('.brand-mark').is_visible() and page.locator('#module-dashboard').is_visible())
    check('version consistency', 'V3.1' in page.locator('header .tag').inner_text() and 'V3.1' in page.locator('.footer').inner_text())
    check('desktop sidebar layout',page.locator('.module-nav').evaluate('(e)=>getComputedStyle(e).flexDirection')=='column')
    check('desktop controls toggle hidden',not page.locator('#controlsToggle').is_visible())
    check('sidebar has six destinations',page.locator('.module-nav button,.module-nav a').count()==6)
    check('dashboard prioritises introduction over measurements',page.locator('.hero-figure svg').is_visible() and page.locator('#dashboardTelemetry #sessionTelemetry').count()==1)
    shot(page,'dashboard-dark.png')
    page.locator('.advanced-card a').focus();page.keyboard.press('Enter')
    check('keyboard opens advanced lab',page.locator('#signallab-v3-lab').evaluate('(e)=>e.open'))
    check('focus transferred to advanced summary',page.locator('#signallab-v3-lab summary').evaluate('(e)=>e===document.activeElement'))
    frame=page.frame_locator('#signallab-v3-lab iframe');frame.locator('#metrics output').first.wait_for()
    check('sandbox retains exact restrictions',page.locator('#signallab-v3-lab iframe').get_attribute('sandbox')=='allow-scripts allow-downloads')
    check('embedded V3 analysis available',frame.locator('#metrics output').count()==7)
    page.locator('#signallab-v3-lab summary').click()
    page.locator('.nav-lab').click()
    check('sidebar opens advanced lab',page.locator('#signallab-v3-lab').evaluate('(e)=>e.open'))
    check('sidebar reports advanced lab expanded',page.locator('.nav-lab').get_attribute('aria-expanded')=='true')
    page.locator('#signallab-v3-lab summary').click()
    wait_for_condition(page, "document.querySelector('.nav-lab').getAttribute('aria-expanded')==='false'")
    check('sidebar reports advanced lab collapsed',page.locator('.nav-lab').get_attribute('aria-expanded')=='false')
    page.locator('[data-nav=analyze]').click();page.locator('#time').wait_for(state='visible')
    check('analyzer visible',page.locator('#time').is_visible())
    check('instrument keeps current telemetry outside dashboard',page.locator('#workspace > #sessionTelemetry').is_visible())
    plot_refs = {'time': ['timeRead', 'timeHelp'], 'spectrum': ['freqRead', 'spectrumHelp'],
                 'phase': ['phaseHelp'], 'spectrogram': ['stftInfo']}
    refs_valid = r'''(plots) => Object.entries(plots).every(([id, refs]) => {
        const ids = document.getElementById(id)?.getAttribute('aria-describedby')?.trim().split(/\s+/);
        return ids?.length === refs.length && refs.every(ref =>
            ids.includes(ref) && document.querySelectorAll('#' + CSS.escape(ref)).length === 1);
    })'''
    assert page.evaluate(refs_valid, plot_refs), 'plot aria-describedby must name the expected unique readouts'
    # Navigation reveals the canvases synchronously but the next animation frame
    # computes the STFT status. Wait for the readout, not a fixed delay.
    wait_for_condition(page, "document.querySelector('#stftInfo')?.textContent.trim().length > 0", timeout=3000)
    check('plot data alternatives reference existing visible readouts',
          page.evaluate(refs_valid, plot_refs) and all(
              page.locator('#' + ref).is_visible() and page.locator('#' + ref).text_content().strip()
              for refs in plot_refs.values() for ref in refs))
    page.evaluate('''()=>{window.designDashes=[];const old=CanvasRenderingContext2D.prototype.setLineDash;CanvasRenderingContext2D.prototype.setLineDash=function(a){designDashes.push([...a]);return old.call(this,a)};drawAnalysis()}''')
    check('main traces use distinct line styles',page.evaluate('designDashes.some(a=>a.join(",")==="7,4")&&designDashes.some(a=>a.length===0)'))
    page.evaluate('scrollTo(0,0)');shot(page,'analyzer-dark.png')
    page.locator('#themeToggle').click();wait_for_condition(page, "document.documentElement.dataset.theme==='light'")
    check('light theme',page.locator('html').get_attribute('data-theme')=='light')
    page.evaluate('scrollTo(0,0)');shot(page,'analyzer-light.png')
    page.set_viewport_size({'width':390,'height':844})
    page.locator('#controlsToggle').wait_for(state='visible')
    check('mobile control disclosure visible',page.locator('#controlsToggle').is_visible())
    check('mobile navigation horizontal',page.locator('.module-nav').evaluate('(e)=>getComputedStyle(e).flexDirection')=='row')
    page.locator('#controlsToggle').focus();page.keyboard.press('Enter')
    check('keyboard collapses signal controls',not page.locator('#signalControls').is_visible() and page.locator('#controlsToggle').get_attribute('aria-expanded')=='false')
    check('chart remains visible when controls collapse',page.locator('#time').is_visible())
    page.locator('[data-nav=filter]').click()
    check('collapse persists across instrument navigation',not page.locator('#signalControls').is_visible())
    page.locator('#controlsToggle').click()
    check('controls reopen',page.locator('#signalControls').is_visible() and page.locator('#controlsToggle').get_attribute('aria-expanded')=='true')
    page.locator('#controlsToggle').click()
    page.set_viewport_size({'width':1440,'height':960});page.locator('#controlsToggle').wait_for(state='hidden');page.locator('#signalControls').wait_for(state='visible')
    check('desktop restores instrument controls',page.locator('#signalControls').is_visible() and not page.locator('#controlsToggle').is_visible())
    page.set_viewport_size({'width':390,'height':844});page.locator('#controlsToggle').wait_for(state='visible');page.locator('#signalControls').wait_for(state='hidden')
    check('mobile restores collapsed preference',not page.locator('#signalControls').is_visible())
    page.locator('#controlsToggle').click()
    for width in (390,768,1200,1440):
        page.set_viewport_size({'width':width,'height':844 if width==390 else 960})
        wait_for_condition(page, '(width)=>innerWidth===width',arg=width)
        for module in ('dashboard','analyze','filter','math','academy'):
            page.locator(f'[data-nav={module}]').click();page.locator(f'#module-{module}').wait_for(state='visible')
            check(f'{width}px {module}: no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'))
    page.set_viewport_size({'width':390,'height':844});page.locator('[data-nav=dashboard]').click();page.locator('#themeToggle').click();page.evaluate('scrollTo(0,0)');shot(page,'dashboard-mobile.png')
    check('dashboard hides signal controls disclosure',not page.locator('#controlsToggle').is_visible())
    page.set_viewport_size({'width':320,'height':720})
    tools=page.locator('#headerToolsToggle');tools.wait_for(state='visible')
    collapsed=tools.is_visible() and tools.get_attribute('aria-expanded')=='false' and not page.locator('#reset').is_visible()
    tools.focus();page.keyboard.press('Enter')
    expanded=tools.get_attribute('aria-expanded')=='true' and page.locator('#reset').is_visible() and page.locator('#csv').is_visible()
    page.keyboard.press('Enter')
    check('320px onboarding and keyboard disclosure',collapsed and expanded and not page.locator('#reset').is_visible() and page.evaluate('document.documentElement.scrollWidth<=innerWidth+1') and page.get_by_role('button',name='Open signal analyzer').is_visible())
    check('reduced motion respected',page.locator('.module-card').first.evaluate('(e)=>getComputedStyle(e).transitionDuration')=='0s')
    check('no uncaught errors',not errors)
    page.close()
    page=browser.new_page(viewport={'width':1440,'height':1000},reduced_motion='reduce');page.set_content((root/'labs/v3/web/SignalLab-V3-Preview.html').read_text(encoding='utf-8'),wait_until='load');page.locator('#metrics output').first.wait_for()
    check('standalone V3 branding and measurements','V3.1' in page.locator('header small').inner_text() and page.locator('#metrics output').count()==7)
    shot(page,'advanced-dsp.png');browser.close()
print(f'{count} design checks passed ({"hosted modular" if args.modular else "offline portable"})',flush=True)
