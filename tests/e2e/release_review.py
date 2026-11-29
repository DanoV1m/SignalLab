"""Candidate visual evidence and controlled driver-overhead experiment (synthetic only)."""
import json,pathlib,subprocess,threading,functools,http.server
from playwright.sync_api import sync_playwright
from heap_census import capture,compare
ROOT=pathlib.Path(__file__).resolve().parents[2]
subprocess.run(['node',str(ROOT/'scripts/build.cjs')],check=True)
out=ROOT/'dist'/'release-review';out.mkdir(exist_ok=True)
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(ROOT/'dist')))
threading.Thread(target=server.serve_forever,daemon=True).start()
url=f'http://127.0.0.1:{server.server_port}/'
modules=['dashboard','analyze','filter','math','academy']
# Same DOM actions in both driver modes, different number of Python/Playwright calls.
SET="""i=>set({...defaults,n:4096,fs:16000,freq:125*(1+i%8),amp2:0,noise:0,filter:i%2?'low':'none',cutoff:1200,window:['rect','hann','hamming','blackman'][i%4],stftSize:256})"""
VISIT="""async ([m,i])=>{
 document.querySelector('[data-nav='+m+']').click();
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 if(m==='filter'){const e=document.getElementById('firTaps');e.value=['15','31','63','127'][i%4];e.dispatchEvent(new Event('change',{bubbles:true}));}
 if(m==='math'){const e=document.getElementById('keep');e.value=4+i%12;e.dispatchEvent(new Event('input',{bubbles:true}));}
 await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 if(document.getElementById('module-'+m).hidden||last.x.length!==4096||!last.y.every(Number.isFinite))throw Error('invalid workload');
}"""
BATCH="async ([start,count])=>{const setRecord="+SET+";const visit="+VISIT+";for(let i=start;i<start+count;i++){setRecord(i);for(const m of "+json.dumps(modules)+")await visit([m,i]);}}"
def profile(browser,mode):
 page=browser.new_page(viewport={'width':1280,'height':900})
 errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(url);cdp=page.context.new_cdp_session(page)
 def drive(start,count):
  if mode=='batched':page.evaluate(BATCH,[start,count])
  else:
   for i in range(start,start+count):
    page.evaluate(SET,i)
    for m in modules:page.evaluate(VISIT,[m,i])
 def normalized():
  page.evaluate("""async()=>{document.querySelector('[data-nav=dashboard]').click();document.getElementById('reset').click();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));}""")
  cdp.send('HeapProfiler.collectGarbage')
  return cdp.send('Runtime.getHeapUsage')['usedSize'],cdp.send('Memory.getDOMCounters')
 drive(0,10);before,dom_before=normalized();a=capture(cdp)
 drive(10,60);after,dom_after=normalized();b=capture(cdp)
 assert not errors,errors
 result=dict(mode=mode,cycles=60,workspace_visits=300,heap_before=before,heap_after=after,heap_delta=after-before,dom_before=dom_before,dom_after=dom_after,census=compare(a,b))
 page.close();return result
try:
 with sync_playwright() as p:
  browser=p.chromium.launch()
  page=browser.new_page(viewport={'width':1440,'height':1000})
  errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
  page.goto(url)
  captures=[]
  for theme in ['dark','light']:
   if theme=='light':page.locator('#themeToggle').click()
   for m in modules:
    page.locator(f'[data-nav={m}]').click()
    page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
    assert page.locator(f'#module-{m}').is_visible()
    assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1')
    assert page.locator('html').get_attribute('data-theme')==theme
    if m=='analyze':assert page.locator('#binIn').inner_text()!='—'
    if m=='filter':assert 'taps' in page.locator('#firInfo').inner_text()
    if m=='math':assert 'RMSE' in page.locator('#reconInfo').inner_text()
    page.evaluate('window.scrollTo(0,0)')
    name=f'{theme}-{m}.png';page.screenshot(path=str(out/name),full_page=True);captures.append(name)
  page.set_viewport_size({'width':390,'height':844})
  for m in modules:
   page.locator(f'[data-nav={m}]').click()
   page.evaluate('()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))')
   assert page.evaluate('document.documentElement.scrollWidth<=innerWidth+1'),m
   page.evaluate('window.scrollTo(0,0)')
   name=f'mobile-{m}.png';page.screenshot(path=str(out/name),full_page=True);captures.append(name)
  assert not errors,errors
  page.close()
  # Fresh pages in one browser; not a randomized or replicated experiment.
  profiles=[profile(browser,m) for m in ['driver','batched']]
  report=dict(browser=browser.version,captures=captures,profiles=profiles,scope='Same synthetic DOM actions, 10 warmup and 60 measured cycles per mode; different evaluation batching. Shallow census, not retained paths or proof of leak absence. Screenshots are actual Chromium captures.')
  print(json.dumps(report,indent=2))
  (out/'review.json').write_text(json.dumps(report,indent=2)+'\n')
  browser.close()
finally:
 server.shutdown();server.server_close()
