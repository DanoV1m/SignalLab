"""Native browser PCM-WAV decode + real import controller + DSP, isolated DOM fixture.
The rest of the application, actual microphone and browser resampling precision are not tested here.
"""
import io, math, struct, wave
from pathlib import Path
from playwright.sync_api import sync_playwright
from engine import launch_browser
repo=Path(__file__).resolve().parents[4]
source=(repo/'src/ui/app.js').read_text(encoding='utf-8')
controller=next(line for line in source.splitlines() if line.startswith("$('importAudio').onclick"))
def wav(channels=1, kind='tone'):
    b=io.BytesIO(); fs=48000; n=8192
    with wave.open(b,'wb') as w:
        w.setnchannels(channels);w.setsampwidth(2);w.setframerate(fs)
        values=[]
        for i in range(n):
            a=round(16000*math.sin(2*math.pi*750*i/fs))
            values.extend([a] if channels==1 else [a,-a if kind=='cancel' else a//2])
        w.writeframes(struct.pack('<'+'h'*len(values),*values))
    return b.getvalue()
count=0
def check(label,condition):
    global count
    assert condition,label
    count+=1;print('PASS',label,flush=True)
with sync_playwright() as p:
    b=launch_browser(p)
    page=b.new_page();errors=[];page.on('pageerror',lambda e:errors.append(str(e)))
    page.set_content('<input id="audioFile" type="file"><button id="importAudio"></button><button id="clearAudio"></button><input id="audioOffset"><div id="audioControls" class="hidden"></div><input id="fs"><p id="source"></p><p id="status"></p>')
    page.add_script_tag(path=str(repo/'src/dsp/dsp.js'))
    page.add_script_tag(content='''const $=id=>document.getElementById(id);let audio=null,audioToken=0;const native=window.AudioContext;let opened=0,closed=0;window.AudioContext=class extends native{constructor(){super();opened++;}async close(){await super.close();closed++;}};function stop(){audioToken++;audio=null;$('audioControls').classList.add('hidden');$('fs').disabled=false;$('source').textContent='Synthetic';}function render(){};window.inspect=()=>({opened,closed,audio:audio?{fs:audio.fs,length:audio.samples.length,rms:DSP.rms(audio.samples),peak:DSP.dominant(audio.samples.slice(0,4096),audio.fs)}:null});'''+controller)
    def select(data,name='test.wav'):
        page.locator('#audioFile').set_input_files({'name':name,'mimeType':'audio/wav','buffer':data})
        page.wait_for_function('inspect().opened===inspect().closed')
    select(wav());page.wait_for_function('inspect().opened===1 && inspect().closed===1 && inspect().audio!==null')
    r=page.evaluate('inspect()');check('native mono WAV decoded',r['audio']['length']>=4096)
    check('native decoded tone frequency within FFT bin',abs(r['audio']['peak']['f']-750)<=r['audio']['fs']/4096)
    check('mono amplitude RMS',.30<r['audio']['rms']<.39)
    check('source and controls reflect audio',page.locator('#fs').is_disabled() and 'test.wav' in page.locator('#source').inner_text())
    select(wav(2));page.wait_for_function('inspect().opened===2 && inspect().closed===2');r=page.evaluate('inspect()');check('stereo downmix RMS',.22<r['audio']['rms']<.30)
    select(wav(2,'cancel'));page.wait_for_function('inspect().opened===3 && inspect().closed===3');r=page.evaluate('inspect()');print('Residual RMS after native decoding:',r['audio']['rms']);check('opposite polarity stereo cancels within one PCM16 LSB',r['audio']['rms']<=1/32768)
    select(b'not an audio file','bad.wav');page.wait_for_function('inspect().opened===4 && inspect().closed===4');check('invalid native file fails safely',page.evaluate('inspect().audio===null') and 'Audio import failed' in page.locator('#status').inner_text())
    select(wav());page.wait_for_function('inspect().opened===5 && inspect().closed===5');check('recovery after invalid native file',page.evaluate('inspect().audio!==null'))
    page.locator('#clearAudio').click();check('clear restores source controls',page.evaluate('inspect().audio===null') and not page.locator('#fs').is_disabled())
    check('all native contexts closed',page.evaluate('inspect().opened===5 && inspect().closed===5'))
    check('no uncaught JavaScript errors',not errors);b.close()
print(f'{count} native audio fixture checks passed')
