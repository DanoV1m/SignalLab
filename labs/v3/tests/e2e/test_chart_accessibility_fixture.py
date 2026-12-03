"""Isolated UI regression with deterministic mocked Workbench results and actual browser-v3 rendering.
Does not replace the full preview/integrated smoke tests.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
from engine import launch_browser
root=Path(__file__).resolve().parents[2]
ids=['wave','spectrum','bode','welch','stft','phase','delay']
count=0
def check(label,condition):
    global count
    assert condition,label
    count+=1;print('PASS',label)
with sync_playwright() as p:
    b=launch_browser(p)
    page=b.new_page(viewport={'width':1200,'height':900})
    errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('<style>*{box-sizing:border-box}canvas{width:100%;height:220px}p{overflow-wrap:anywhere}</style><form id="controls"><label>Bin <input name="k" value="2" type="number"></label><button type="submit">Run analysis</button></form><div id="metrics"></div><p id="status"></p><p id="compareStatus"></p><table><tbody id="comparison"></tbody></table>'+''.join(f'<button id="{i}"></button>' for i in ['json','csv','compare','compareExport'])+''.join(f'<section><canvas id="{i}" role="img" aria-label="{i}"'+(' aria-describedby="original"' if i=='wave' else '')+'></canvas></section>' for i in ids)+'<p id="original">Original description</p>')
    page.add_script_tag(path=str(root/'baseline/dsp.js'))
    page.add_script_tag(content='''window.dashes=[];const originalDash=CanvasRenderingContext2D.prototype.setLineDash;CanvasRenderingContext2D.prototype.setLineDash=function(a){dashes.push([...a]);return originalDash.call(this,a);};window.WorkbenchV3={analyze(d){if(d.k===0)throw Error('Invalid bin');const input=Float64Array.from([0,1,0,-1]);const output=d.k===3?Float64Array.from([0,.5,0,-.5]):input.slice();return {input,output,quality:{thd:.1,snrDb:40,sinadDb:20},fundamentalHz:2,settings:{n:4,k:2,fs:8},raw:{bins:[{f:0,amplitude:2},{f:2,amplitude:1}],binSpacingHz:2},filtered:{bins:[{f:0,amplitude:0},{f:2,amplitude:1}],binSpacingHz:2},bode:[{f:1,magnitudeDb:0,unwrappedPhase:0,groupDelaySamples:0},{f:4,magnitudeDb:-3,unwrappedPhase:-1,groupDelaySamples:1}],welch:{bins:[{f:0,psd:.25},{f:2,psd:.5}],integratedPower:.75,frames:2},stft:{frames:[{centerSeconds:.1,bins:[{psd:.25},{psd:.5}]},{centerSeconds:.2,bins:[{psd:.5},{psd:.25}]}]}};}}''')
    page.add_script_tag(path=str(root/'src/ui/browser-v3.js'))
    check('seven descriptions connected to canvas',page.evaluate('''() => ['wave','spectrum','bode','welch','stft','phase','delay'].every(id=>document.getElementById(id).getAttribute('aria-describedby').split(' ').includes(id+'-numeric-description') && document.getElementById(id+'-numeric-description').textContent.length>30)'''))
    check('existing aria description preserved',page.locator('#wave').get_attribute('aria-describedby')=='original wave-numeric-description')
    check('solid and dashed lines actually drawn',page.evaluate('dashes.some(a=>a.length===0)&&dashes.some(a=>a.join(",")==="7,4")'))
    check('bypass equality explicitly stated','samples are identical' in page.locator('#wave-numeric-description').inner_text())
    check('DC strongest bin correctly described','Input strongest bin: 0.00 Hz' in page.locator('#spectrum-numeric-description').inner_text())
    check('spectral units included','sample-unit squared' in page.locator('#welch-numeric-description').inner_text() and 'dB/Hz' in page.locator('#welch-numeric-description').inner_text())
    page.locator('[name=k]').fill('3')
    check('all descriptions cleared immediately on edit',page.evaluate('''() => [...document.querySelectorAll('[id$="-numeric-description"]')].every(p=>p.textContent.startsWith('No current analysis'))'''))
    page.get_by_role('button',name='Run analysis').click()
    check('new analysis reports changed output','samples are identical' not in page.locator('#wave-numeric-description').inner_text() and 'output RMS 0.3536' in page.locator('#wave-numeric-description').inner_text())
    page.locator('[name=k]').fill('0');page.get_by_role('button',name='Run analysis').click()
    check('error clears all descriptions and disables export',page.locator('#status').get_attribute('data-error')=='true' and page.locator('#json').is_disabled() and page.evaluate('''() => [...document.querySelectorAll('[id$="-numeric-description"]')].every(p=>p.textContent.startsWith('No current analysis'))'''))
    page.locator('[name=k]').fill('2');page.get_by_role('button',name='Run analysis').click()
    check('recovery refreshes descriptions','samples are identical' in page.locator('#wave-numeric-description').inner_text())
    page.set_viewport_size({'width':390,'height':844});page.wait_for_timeout(200)
    check('resize does not duplicate descriptions',page.locator('[id$="-numeric-description"]').count()==7)
    check('no horizontal overflow at 390px in fixture',page.evaluate('document.documentElement.scrollWidth<=innerWidth'))
    check('no uncaught JavaScript errors',not errors)
    b.close()
print(f'{count} browser fixture checks passed')
