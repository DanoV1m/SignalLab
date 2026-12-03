const test=require('node:test');const assert=require('node:assert/strict');const M=require('../../src/dsp/measurements-v3.js');const near=(a,b,t=1e-9)=>assert.ok(Math.abs(a-b)<=t,`${a} != ${b}`);
const h=M.firLowpass(4096,500,63);const n=1024,fs=4096,k=32;const tone=(bin,amp=1)=>Array.from({length:n},(_,i)=>amp*Math.sin(2*Math.PI*bin*i/n));
test('FIR unit DC gain',()=>near(h.reduce((a,b)=>a+b,0),1));
test('FIR symmetric coefficients',()=>h.forEach((v,i)=>near(v,h[h.length-1-i],1e-14)));
test('FIR lowpass passband',()=>assert.ok(M.firResponse(h,fs,100).magnitude>0.98));
test('FIR lowpass stopband',()=>assert.ok(M.firResponse(h,fs,1500).magnitude<0.01));
test('FIR group delay in passband',()=>near(M.firResponse(h,fs,20).phase,-2*Math.PI*20*31/fs));
test('FIR impulse response',()=>assert.deepEqual(M.firApply([1,...Array(62).fill(0)],h),h));
test('FIR steady state DC',()=>near(M.firApply(Array(128).fill(1),h)[127],1));
test('FIR invalid sample rate',()=>assert.throws(()=>M.firLowpass(0,100)));
test('FIR invalid cutoff and taps',()=>{assert.throws(()=>M.firLowpass(fs,fs/2));assert.throws(()=>M.firLowpass(fs,100,64));});
test('FIR invalid input',()=>assert.throws(()=>M.firApply([NaN],h)));
test('pure coherent sine',()=>{const q=M.coherentQuality(tone(k),fs,k);near(q.fundamentalPower,0.5);near(q.thd,0,1e-12);assert.equal(q.snrDb,Infinity);});
test('known 10 percent THD',()=>{const x=tone(k).map((v,i)=>v+tone(2*k,0.1)[i]);const q=M.coherentQuality(x,fs,k);near(q.thd,0.1);near(q.thdDb,-20);});
test('known 40 dB SNR and 20 dB THD',()=>{const a=tone(k),b=tone(2*k,.1),c=tone(17,.01);const q=M.coherentQuality(a.map((v,i)=>v+b[i]+c[i]),fs,k);near(q.snrDb,40,1e-7);near(q.thdDb,-20);near(q.sinadDb,-10*Math.log10(.0101),1e-7);});
test('DC excluded from analysis',()=>near(M.coherentQuality(tone(k).map(v=>v+5),fs,k).fundamentalPower,.5));
test('reject unresolved fundamental',()=>assert.throws(()=>M.coherentQuality(Array(n).fill(2),fs,k)));
test('reject harmonics at Nyquist',()=>assert.throws(()=>M.coherentQuality(tone(128),fs,128,4)));
test('reject nonfinite sample',()=>assert.throws(()=>M.coherentQuality([NaN,...tone(k)],fs,k)));
test('FIR response uses normalized frequency before angular scaling',()=>{
 const fs=Number.MAX_VALUE,response=M.firResponse([1,1],fs,fs/4);
 near(response.re,1);near(response.im,-1);near(response.magnitude,Math.SQRT2);
});
test('batch FIR rejects unrepresentable output instead of returning Infinity',()=>{
 assert.throws(()=>M.firApply([1e308,1e308],[1,1]),/Nonfinite FIR output/);
 assert.throws(()=>M.firResponse([1e308,1e308],4096,0),/Nonfinite FIR response/);
});
test('coherent analysis avoids frequency overflow and rejects unrepresentable power',()=>{
 const fs=Number.MAX_VALUE;
 assert.equal(M.coherentQuality(tone(k),fs,k).fundamentalHz,fs*(k/n));
 assert.throws(()=>M.coherentQuality(tone(k,1e308),4096,k),/Unrepresentable coherent signal power/);
});
