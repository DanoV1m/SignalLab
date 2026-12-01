const test=require('node:test'),assert=require('node:assert/strict'),F=require('../../src/dsp/filters-v3.js'),M=require('../../src/dsp/measurements-v3.js');
const fs=4096,near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);const design=(mode,window='hamming')=>F.designFIR({fs,mode,fc:500,fc2:1000,taps:129,window});const mag=(h,f)=>M.firResponse(h,fs,f).magnitude;
for(const mode of ['low','high','band','stop']){
 test(`${mode} symmetric taps and normalized reference`,()=>{const r=design(mode);r.coefficients.forEach((v,i)=>near(v,r.coefficients[128-i],1e-14));near(mag(r.coefficients,r.referenceHz),1);assert.equal(r.groupDelaySamples,64);});
 test(`${mode} passband and stopband`,()=>{const h=design(mode).coefficients;const pass={low:[100],high:[1500],band:[750],stop:[100,1500]}[mode];const stop={low:[1500],high:[100],band:[100,1500],stop:[750]}[mode];for(const f of pass)assert.ok(mag(h,f)>.97);for(const f of stop)assert.ok(mag(h,f)<.01);});
}
for(const window of ['rect','hann','hamming','blackman'])test(`${window} finite symmetric coefficients`,()=>{const h=design('low',window).coefficients;assert.ok(h.every(Number.isFinite));near(mag(h,0),1);});
test('legacy lowpass equivalence',()=>{const h=F.designFIR({fs,fc:500,taps:63}).coefficients;M.firLowpass(fs,500,63).forEach((v,i)=>near(h[i],v,1e-14));});
test('pure delay exact phase derivative',()=>{const r=F.evaluate([{a:[1],b:[0,0,1]}],fs,321);near(r.magnitude,1);near(r.groupDelaySamples,2);});
test('first order IIR DC gain and delay analytic',()=>{const r=F.evaluate([{a:[1,-.5],b:[.5]}],fs,0);near(r.magnitude,1);near(r.groupDelaySamples,1);});
test('first order IIR Nyquist gain and delay analytic',()=>{const r=F.evaluate([{a:[1,-.5],b:[.5]}],fs,fs/2);near(r.magnitude,1/3);near(r.groupDelaySamples,-1/3);});
test('cascade gains multiply and delays add',()=>{const s={a:[1,-.5],b:[.5]},r=F.evaluate([s,s],fs,300),single=F.evaluate([s],fs,300);near(r.magnitude,single.magnitude**2);near(r.groupDelaySamples,2*single.groupDelaySamples);});
test('IIR derivative agrees with finite difference',()=>{const s=[{a:[1,-.7,.2],b:[.4,.1]}],f=650,delta=.001;const r=F.evaluate(s,fs,f),a=F.evaluate(s,fs,f-delta),b=F.evaluate(s,fs,f+delta);near(r.groupDelaySamples,-(b.phase-a.phase)/(2*delta*2*Math.PI/fs),1e-7);});
test('FIR analytic group delay matches symmetry',()=>{const h=design('band').coefficients;near(F.evaluate([{a:[1],b:h}],fs,750).groupDelaySamples,64,1e-8);});
test('phase unwrap on densely sampled delay',()=>{const b=[0,0,0,1],r=F.bode([{a:[1],b}],fs,{scale:'linear',minHz:0,points:101});r.forEach(x=>near(x.unwrappedPhase,-2*Math.PI*3*x.f/fs,1e-10));});
test('log grid endpoints and constant ratio',()=>{const r=F.bode([{a:[1],b:[1]}],fs,{minHz:10,maxHz:1000,points:5});near(r[0].f,10);near(r[4].f,1000);near(r[1].f/r[0].f,Math.sqrt(10));r.forEach(x=>near(x.magnitudeDb,0));});
test('zero phase and delay undefined',()=>{const r=F.evaluate([{a:[1],b:[1,-1]}],fs,0);assert.equal(r.phase,null);assert.equal(r.groupDelaySamples,null);assert.equal(r.magnitudeDb,-Infinity);});
test('singular denominator rejected',()=>assert.throws(()=>F.evaluate([{a:[1,-1],b:[1]}],fs,0)));
test('reject invalid design settings',()=>{for(const p of [{fc:0},{fc:fs/2},{taps:64},{mode:'bad'},{window:'bad'},{mode:'band',fc2:400},{fs:NaN}])assert.throws(()=>F.designFIR({fs,fc:500,...p}));});
test('reject invalid sweep and coefficients',()=>{for(const p of [{points:1},{minHz:0},{maxHz:fs},{scale:'bad'}])assert.throws(()=>F.bode([{a:[1],b:[1]}],fs,p));assert.throws(()=>F.evaluate([{a:[1],b:[NaN]}],fs,0));assert.throws(()=>F.evaluate([{a:[0,1],b:[1]}],fs,0));});
