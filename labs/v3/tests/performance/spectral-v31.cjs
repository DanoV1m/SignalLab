'use strict';
const {performance}=require('node:perf_hooks'),assert=require('node:assert/strict'),path=require('node:path'),{fft}=require('../../baseline/dsp.js'),candidate=require('../../src/dsp/spectral-v3.js');
const baseline=process.argv[2]?require(path.resolve(process.argv[2])):null;
const x=Float64Array.from({length:16384},(_,i)=>Math.sin(2*Math.PI*137*i/48000)+.2*Math.cos(2*Math.PI*980*i/48000));
const options={size:256,hop:64,fftSize:512,window:'hann'};
const cases=[['spectrum',m=>m.spectrum(x,48000,fft)],['welch',m=>m.welch(x,48000,fft,options)],['stft',m=>m.stft(x,48000,fft,options)],['jointAnalysis',m=>m.jointAnalysis(x,48000,fft,options)]];
function stats(a){const s=a.slice().sort((x,y)=>x-y);return {medianMs:+s[Math.floor(s.length/2)].toFixed(3),p95Ms:+s[Math.ceil(s.length*.95)-1].toFixed(3)};}
// Equivalent floating-point normalizations can differ by a few ulps. Keep
// structural and nonnumeric checks exact; reject nonfinite or out-of-tolerance values.
function equivalent(a,b,where='output'){
 if(typeof a==='number'&&typeof b==='number'){assert.ok(Number.isFinite(a)&&Number.isFinite(b),where+' nonfinite');assert.ok(Math.abs(a-b)<=1e-12*Math.max(Math.abs(a),Math.abs(b))+4*Number.MIN_VALUE,where+' differs: '+a+' vs '+b);return;}
 if(a&&b&&typeof a==='object'&&typeof b==='object'){assert.equal(Array.isArray(a),Array.isArray(b),where+' kind');const ka=Object.keys(a),kb=Object.keys(b);assert.deepEqual(ka,kb,where+' keys');for(const k of ka)equivalent(a[k],b[k],where+'.'+k);return;}
 assert.equal(a,b,where);
}
const results=[];for(const [name,run] of cases){if(baseline)equivalent(run(candidate),run(baseline),name);for(let i=0;i<4;i++){run(candidate);if(baseline)run(baseline);}let c=[],b=[];for(let i=0;i<15;i++){const order=baseline?(i%2?[[candidate,c],[baseline,b]]:[[baseline,b],[candidate,c]]):[[candidate,c]];for(const [m,a] of order){const t=performance.now();run(m);a.push(performance.now()-t);}}results.push({name,candidate:stats(c),baseline:baseline?stats(b):null});}console.log(JSON.stringify({node:process.version,platform:process.platform,arch:process.arch,recordLength:x.length,options,warmups:4,iterations:15,results},null,2));
