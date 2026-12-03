const test=require('node:test'),assert=require('node:assert/strict');
const I=require('../../src/dsp/iir-v3.js'),F=require('../../src/dsp/filters-v3.js'),R=require('../fixtures/iir-reference.json');
const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b} within ${t}`);
for(const c of R.cases)test(`SciPy reference ${c.mode} N=${c.order}, fs=${c.fs}, fc=${c.fc}`,()=>{const s=I.butterworth(c);assert.ok(I.stability(s).stable);assert.equal(I.stability(s).radii.length,c.order);for(let j=0;j<c.f.length;j++)near(F.evaluate(s,c.fs,c.f[j]).magnitude,c.mag[j],2e-8);const x=new Float64Array(128);x[0]=1;const y=I.apply(x,s);for(let j=0;j<128;j++)near(y[j],c.impulse[j],2e-9);});
for(const [mode,f,expected] of [['low',0,1],['high',24000,1],['band',3000,1],['notch',3000,0],['allpass',3000,1],['peak',3000,2]])test(`biquad ${mode} reference gain`,()=>{const s=I.biquad({fs:48000,fc:3000,mode,q:4,gainDb:20*Math.log10(2)});near(F.evaluate(s,48000,f).magnitude,expected);});
test('allpass magnitude unity across sweep',()=>{const s=I.biquad({fs:48000,fc:3000,mode:'allpass',q:4});for(const p of F.bode(s,48000))near(p.magnitude,1);});
test('unstable and marginal poles rejected by apply',()=>{for(const a of [[1,-1],[1,-1.1],[1,-2,1],[1,-0.5,1.01]]){const s=[{a,b:a.map((_,i)=>i===0?1:0)}];assert.equal(I.stability(s).stable,false);assert.throws(()=>I.apply([1,0],s));}});
test('bad parameters rejected',()=>{for(const p of [{fs:0},{fc:0},{fc:24000},{mode:'unknown'},{q:0},{q:101},{gainDb:30}])assert.throws(()=>I.biquad({fs:48000,fc:3000,...p}));for(const order of [0,17,1.5])assert.throws(()=>I.butterworth({fs:48000,fc:3000,order}));});
test('finite impulse stress on supported edge ratios',()=>{for(const fc of [4.8,23995.2])for(const mode of ['low','high']){const s=I.butterworth({fs:48000,fc,mode,order:16});const x=new Float64Array(8192);x[0]=1;const y=I.apply(x,s);assert.ok(y.every(Number.isFinite));assert.ok(Math.max(...Array.from(y,Math.abs))<=1.001);}});
test('filter does not mutate input; zero input and invalid samples',()=>{const x=[1,2,3],s=I.butterworth({fs:8000,fc:500});I.apply(x,s);assert.deepEqual(x,[1,2,3]);assert.ok(I.apply([0,0],s).every(v=>v===0));assert.throws(()=>I.apply([NaN],s));});
test('biquad and odd Butterworth are invariant at the same extreme finite sample-rate ratio',()=>{
 const fs=Number.MAX_VALUE;
 for(const [designer,options] of [[I.biquad,{mode:'low'}],[I.butterworth,{mode:'high',order:5}]]){
  assert.deepEqual(designer({fs,fc:fs/4,...options}),designer({fs:8192,fc:2048,...options}));
 }
});
