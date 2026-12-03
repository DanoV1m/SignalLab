from pathlib import Path
import json, os, threading, functools, hashlib
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from playwright.sync_api import sync_playwright
from engine import launch_browser
ROOT=Path(__file__).resolve().parents[2]
class Quiet(SimpleHTTPRequestHandler):
    def log_message(self,*args): pass
server=ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(ROOT)))
threading.Thread(target=server.serve_forever,daemon=True).start()
count=0
try:
    with sync_playwright() as p:
        browser=launch_browser(p)
        for mode,url in [('modular',f'http://127.0.0.1:{server.server_port}/web/index.html'),('standalone',(ROOT/'web/SignalLab-V3-Preview.html').as_uri()),('content',None)]:
            if os.getenv('PREVIEW_MODE') and mode!=os.getenv('PREVIEW_MODE'): continue
            if mode=='content' and not os.getenv('PREVIEW_MODE'): continue
            page=browser.new_page(viewport={'width':1200,'height':900},accept_downloads=True)
            errors=[];external=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('request',lambda r:external.append(r.url) if r.url.startswith('http') and not r.url.startswith('http://127.0.0.1:') else None)
            def check(label, condition):
                global count
                assert condition, f'{mode}: {label}'
                count+=1;print(f'PASS {mode}: {label}',flush=True)
            if mode=='content': page.set_content((ROOT/'web/SignalLab-V3-Preview.html').read_text(encoding='utf-8'),wait_until='load')
            else: page.goto(url,timeout=10000)
            page.wait_for_function("document.querySelector('#status').textContent.includes('Analysis complete')")
            check('initial analysis',page.locator('#metrics output').count()==7)
            check('all seven numeric chart descriptions',page.evaluate("['wave','spectrum','bode','welch','stft','phase','delay'].every(id=>document.getElementById(id).getAttribute('aria-describedby').split(' ').includes(id+'-numeric-description') && document.getElementById(id+'-numeric-description').textContent.length>30)"))
            check('bypass equality described','samples are identical' in page.locator('#wave-numeric-description').inner_text())
            check('non-colour trace legend','Input: solid line. Output: dashed line.' in page.locator('#spectrum-numeric-description').inner_text())
            check('coherent THD',page.locator('#metrics output').nth(1).inner_text()=='10.00')
            check('coherent SNR',page.locator('#metrics output').nth(2).inner_text()=='33.98')
            for f in ['fir','butterworth','notch']:
                page.select_option('[name=filter]',f);check(f'{f} invalidates export',page.locator('#json').is_disabled())
                if f=='fir': check('stale chart descriptions cleared',page.evaluate("[...document.querySelectorAll('[id$=\"-numeric-description\"]')].every(p=>p.textContent.startsWith('No current analysis'))"))
                page.get_by_role('button',name='Run analysis').click();check(f'{f} analysis',page.locator('#status').get_attribute('data-error')=='false')
            check('IIR stable',page.locator('#metrics output').last.inner_text()=='Stable')
            page.locator('summary').click();page.select_option('[name=fftFactor]','4');check('stale metrics cleared',page.locator('#metrics output').count()==0 and page.locator('#json').is_disabled());page.get_by_role('button',name='Run analysis').click();check('zero-padded grid',page.locator('#metrics output').nth(5).inner_text()=='1.00');page.select_option('[name=fftFactor]','1');page.get_by_role('button',name='Run analysis').click()
            check('seven populated canvases',page.evaluate("Array.from(document.querySelectorAll('canvas')).every(c=>c.width>0&&new Set(c.getContext('2d').getImageData(0,0,c.width,c.height).data).size>10)"))
            with page.expect_download() as d: page.locator('#json').click()
            report=json.loads(Path(d.value.path()).read_text());check('JSON export current settings',report['settings']['filter']=='notch' and report['inputQuality']['thd']>0)
            with page.expect_download() as d: page.locator('#csv').click()
            rows=Path(d.value.path()).read_text().splitlines();check('CSV export',len(rows)==2049 and rows[0]=='time_s,input,output')
            page.locator('#compare').click();check('five filter comparison rows',page.locator('#comparison tr').count()==5)
            with page.expect_download() as d: page.locator('#compareExport').click()
            comparison=json.loads(Path(d.value.path()).read_text());check('comparison export',len(comparison['rows'])==5 and comparison['method']=='analytic steady-state tone response')
            page.select_option('[name=filter]','none');check('comparison invalidates on change',page.locator('#comparison tr').count()==0 and page.locator('#compareExport').is_disabled());page.get_by_role('button',name='Run analysis').click()
            page.select_option('[name=firMode]','band');page.fill('[name=cutoff2]','300')
            page.get_by_role('button',name='Run analysis').click()
            check('bypass succeeds with dormant reversed FIR cutoffs',page.locator('#status').get_attribute('data-error')=='false' and page.locator('#compare').is_enabled())
            page.locator('#compare').click()
            check('partial comparison names omitted FIR',page.locator('#comparison tr').count()==4 and 'FIR omitted' in page.locator('#compareStatus').inner_text())
            with page.expect_download() as d: page.locator('#compareExport').click()
            partial=json.loads(Path(d.value.path()).read_text(encoding='utf-8'))
            check('partial export preserves valid rows and omission reason',[r['name'] for r in partial['rows']]==['Bypass','Butterworth low-pass','Butterworth high-pass','Notch'] and [r['code'] for r in partial['omissions']]==['INVALID_SECOND_CUTOFF'])
            page.fill('[name=cutoff2]','1200');page.get_by_role('button',name='Run analysis').click();page.locator('#compare').click()
            check('corrected cutoffs restore all five rows',page.locator('#comparison tr').count()==5 and 'FIR omitted' not in page.locator('#compareStatus').inner_text())
            page.select_option('[name=firMode]','low')
            page.fill('[name=k]','205');page.get_by_role('button',name='Run analysis').click();check('invalid harmonic bound',page.locator('#status').get_attribute('data-error')=='true' and page.locator('#json').is_disabled())
            check('chart descriptions cleared after error',page.evaluate("[...document.querySelectorAll('[id$=\"-numeric-description\"]')].every(p=>p.textContent.startsWith('No current analysis'))"))
            page.fill('[name=k]','64');page.get_by_role('button',name='Run analysis').click();check('recovery',page.locator('#status').get_attribute('data-error')=='false')
            check('chart descriptions recovered',page.locator('[id$="-numeric-description"]').count()==7 and 'samples are identical' in page.locator('#wave-numeric-description').inner_text())
            page.locator('#liveStart').click();page.wait_for_function("Number(document.querySelector('#liveSamples').textContent)>0")
            page.locator('#livePause').click();n=int(page.locator('#liveSamples').inner_text());page.wait_for_timeout(150);check('live pause freezes sample counter',int(page.locator('#liveSamples').inner_text())==n)
            page.locator('#liveStart').click();page.wait_for_function(f"Number(document.querySelector('#liveSamples').textContent)>{n}");page.locator('#livePause').click();check('live resume preserves state',int(page.locator('#liveSamples').inner_text())>n)
            with page.expect_download() as d: page.locator('#liveExport').click()
            live=json.loads(Path(d.value.path()).read_text());check('live export',live['totalSamples']>n and live['schema']=='signallab-live-synthetic/1')
            check('live waveform uses populated solid input and dashed output',bool(page.locator('#liveIn').get_attribute('points')) and bool(page.locator('#liveOut').get_attribute('points')) and page.locator('#liveIn').get_attribute('stroke-dasharray') is None and page.locator('#liveOut').get_attribute('stroke-dasharray')=='7 4')
            page.locator('#liveReset').click();check('live reset',page.locator('#liveExport').is_disabled() and page.locator('#liveSamples').inner_text()=='—')
            check('adaptive default analysis',page.locator('#adaptiveStatus').inner_text()=='Adaptive analysis complete')
            check('adaptive estimated default lag',page.locator('#adaptiveMetrics output').first.inner_text()=='9')
            page.locator('#adaptiveForm [name=lag]').fill('-7');check('adaptive invalidates stale exports',page.locator('#adaptiveExport').is_disabled())
            page.get_by_role('button',name='Run adaptive analysis').click();check('adaptive negative lag',page.locator('#adaptiveMetrics output').first.inner_text()=='-7')
            check('adaptive plots populated',page.locator('#adaptiveCorr polyline').count()==1 and page.locator('#adaptiveWave polyline').count()==3 and page.locator('#adaptiveMse polyline').count()==2)
            with page.expect_download() as d: page.locator('#adaptiveExport').click()
            report=json.loads(Path(d.value.path()).read_text());check('adaptive JSON report',report['schema']=='signallab-adaptive-lab/1' and report['metrics']['estimatedLag']==-7 and report['metrics']['improvementDb']>3)
            page.locator('#intelRun').click();check('intelligence recommendation',page.locator('#intelResult').inner_text().startswith('Notch'))
            check('intelligence peaks detected',page.locator('#intelPeaks li').count()>=2)
            with page.expect_download() as d: page.locator('#intelExport').click()
            intel=json.loads(Path(d.value.path()).read_text(encoding='utf-8'));check('intelligence JSON',intel['schema']=='signallab-intelligence/1' and abs(intel['recommendation']['targetGainDb'])<=1)
            page.fill('[name=harmonic]','0');check('intelligence stale export cleared',page.locator('#intelExport').is_disabled())
            page.fill('[name=interference]','0');page.locator('#intelRun').click();check('intelligence bypass clean signal',page.locator('#intelResult').inner_text().startswith('Bypass'))
            page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(150);check('390px no horizontal overflow',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
            check('no uncaught JS errors',not errors);check('no external requests',not external)
            if mode=='standalone':
                artifact_dir=ROOT.parents[1]/'dist'
                artifact_dir.mkdir(parents=True,exist_ok=True)
                page.screenshot(path=str(artifact_dir/f'preview-{os.getenv("SIGNALLAB_BROWSER","chromium")}.png'),full_page=True)
            page.close()
        browser.close()
finally: server.shutdown()
print(f'{count} browser checks passed')
