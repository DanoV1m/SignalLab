'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict'),D=require('../../baseline/dsp.js'),S=require('../../src/dsp/spectral-v3.js'),W=require('../../src/ui/workbench-v3.js'),fs=require('node:fs'),path=require('node:path');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const x=D.generate({n:2048,fs:8192,f:256,noise:.2});
for(const window of ['rect','hann','hamming','blackman'])for(const hop of [64,128,256])test(`joint matches separate ${window} hop=${hop}`,()=>{const o={window,size:256,hop,fftSize:512};let calls=0;const j=S.jointAnalysis(x,8192,v=>{calls++;return D.fft(v)},o);assert.deepEqual(j.welch,S.welch(x,8192,D.fft,o));assert.deepEqual(j.stft,S.stft(x,8192,D.fft,o));assert.equal(calls,j.stft.frames.length);});
test('workbench preserves STFT/PSD values',()=>{const r=W.analyze({filter:'butterworth',fftFactor:4,segmentSize:512,overlap:75});const o={window:r.settings.window,size:512,hop:128};assert.deepEqual(r.welch,S.welch(r.output,r.settings.fs,D.fft,o));assert.deepEqual(r.stft,S.stft(r.output,r.settings.fs,D.fft,o));});
test('comparison bypass preserves known ratios',()=>{const r=W.analyze(),b=W.compare(r)[0];near(b.fundamentalGainDb,0);near(b.predictedThd,.1);near(b.predictedSnrDb,20*Math.log10(50));near(b.delaySamples,0);});
test('comparison notch suppresses second harmonic at center',()=>{const r=W.analyze({cutoff:512}),b=W.compare(r).find(r=>r.name==='Notch');assert.ok(b.predictedThd<1e-10);});
test('comparison low-pass attenuates second harmonic relatively',()=>{const r=W.analyze({cutoff:300}),b=W.compare(r).find(r=>r.name==='Butterworth low-pass');assert.ok(b.predictedThd<.1);});
test('comparison FIR delay exact',()=>{const r=W.analyze({taps:127}),b=W.compare(r).find(r=>r.name==='FIR');near(b.delaySamples,63);});
test('zero interference ratio is infinite',()=>{const r=W.analyze({interference:0});assert.equal(W.compare(r)[0].predictedSnrDb,Infinity);});
test('comparison suppresses unreliable ratios at zero fundamental',()=>{const r=W.analyze({cutoff:256}),b=W.compare(r).find(r=>r.name==='Notch');assert.equal(b.predictedThd,null);assert.equal(b.predictedSnrDb,null);});
test('comparison does not mutate input or settings',()=>{const r=W.analyze(),before=JSON.stringify(r.settings),x=r.input.slice();W.compare(r);assert.equal(JSON.stringify(r.settings),before);assert.deepEqual(r.input,x);});
test('comparison UI and export buttons exist in standalone',()=>{const h=fs.readFileSync(path.resolve(__dirname,'../../web/SignalLab-V3-Preview.html'),'utf8');for(const id of ['compare','compareExport','comparison','compareStatus'])assert.ok(h.includes(`id="${id}"`));assert.ok(h.includes('analytic steady-state tone response'));});
const I=require('../../src/dsp/iir-v3.js'),F=require('../../src/dsp/filters-v3.js');
const h=F.designFIR({fs:8192,fc:600,taps:63}).coefficients,sections=I.butterworth({fs:8192,fc:600,order:9});
for(const [name,create,batch] of [['FIR',()=>F.createStream(h),x=>F.firApply(x,h)],['IIR',()=>I.createStream(sections),x=>I.apply(x,sections)]]){
 for(const size of [1,17,256,1000])test(`${name} streaming chunk ${size}`,()=>{const f=create(),out=[];for(let i=0;i<x.length;i+=size)out.push(...f.process(x.slice(i,i+size)));const expected=batch(x);out.forEach((v,i)=>near(v,expected[i],1e-12));});
 test(`${name} reset and empty chunk`,()=>{const f=create(),a=f.process(x);assert.equal(f.process([]).length,0);f.reset();assert.deepEqual(f.process(x),a);});
 test(`${name} invalid chunk leaves state intact`,()=>{const f=create(),g=create();f.process(x.slice(0,100));g.process(x.slice(0,100));assert.throws(()=>f.process([1,NaN]),RangeError);assert.deepEqual(f.process(x.slice(100)),g.process(x.slice(100)));});
}
