'use strict';
const {test}=require('node:test'),a=require('node:assert/strict'),A=require('../../src/dsp/adaptive-v3.js');
function noise(n){let seed=29;return Float64Array.from({length:n},()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 2*seed/4294967296-1;});}
const x=noise(4096), near=(v,w,t=1e-8)=>a.ok(Math.abs(v-w)<t,`${v} != ${w}`);
for(const lag of [-19,-5,0,7,23])test('signed correlation lag '+lag,()=>{const y=Float64Array.from(x,(_,i)=>x[i-lag]??0);const r=A.correlation(x,y);a.equal(r.best.lag,lag);near(r.best.coefficient,1);});
test('inverted delayed signal with DC offset',()=>{const y=Float64Array.from(x,(_,i)=>10-3*(x[i-9]??0));const r=A.correlation(x,y);a.equal(r.best.lag,9);near(r.best.coefficient,-1);});
test('constant record produces undefined correlation',()=>a.equal(A.correlation(new Float64Array(64),new Float64Array(64)).best,null));
test('zero lag only',()=>a.equal(A.correlation(x,x,{maxLag:0}).best.lag,0));
for(const opt of [{maxLag:-1},{maxLag:4090},{minOverlap:2},{maxLag:1.5}])test('invalid correlation '+JSON.stringify(opt),()=>a.throws(()=>A.correlation(x,x,opt),RangeError));
for(const mode of ['lms','nlms']){test(mode+' identifies known FIR',()=>{const d=Float64Array.from(x,(v,i)=>.7*v-.3*(x[i-1]??0)+.2*(x[i-2]??0));const r=A.adapt(x,d,{mode,taps:3,mu:mode==='lms'?.08:.3});[.7,-.3,.2].forEach((v,i)=>near(r.weights[i],v,1e-6));a.ok(A.mse(r.error,3072)<1e-12);});test(mode+' reconstructs desired sample',()=>{const d=x.map(v=>v*.6),r=A.adapt(x,d,{mode,taps:4,mu:.1});d.forEach((v,i)=>near(r.estimate[i]+r.error[i],v));});}
test('zero reference preserves desired',()=>{const d=x.slice(0,128),r=A.adapt(new Float64Array(128),d);a.deepEqual(r.error,d);a.ok(r.weights.every(v=>v===0));});
test('NLMS rejects correlated interference with independent tone retained',()=>{const tone=x.map((_,i)=>Math.sin(2*Math.PI*i/57)),d=x.map((v,i)=>tone[i]+.8*v);const r=A.adapt(x,d,{taps:1,mu:.03,epsilon:.2});const before=A.mse(d.map((v,i)=>v-tone[i]),2048),after=A.mse(r.error.map((v,i)=>v-tone[i]),2048);a.ok(after<before*.1,`${after} vs ${before}`);});
test('LMS divergence is detected',()=>a.throws(()=>A.adapt(new Float64Array(100).fill(100),new Float64Array(100).fill(1),{mode:'lms',taps:1,mu:1}),/diverged/));
for(const opt of [{mu:0},{mu:2},{epsilon:0},{taps:0},{taps:257},{mode:'unknown'}])test('invalid adaptive '+JSON.stringify(opt),()=>a.throws(()=>A.adapt(x,x,opt),RangeError));
test('nonfinite sample rejection',()=>a.throws(()=>A.adapt([1,NaN],[1,2]),RangeError));
test('mismatched record rejection',()=>a.throws(()=>A.adapt([1],[1,2]),RangeError));
test('MSE with bounded interval',()=>near(A.mse([1,2,3],1,3),6.5));
