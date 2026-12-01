(function(root,factory){const api=factory(typeof module==='object'&&module.exports?require('./measurements-v3.js'):root.MeasurementsV3);if(typeof module==='object'&&module.exports)module.exports=api;else root.FiltersV3=api;})(globalThis,M=>{
'use strict';
function rate(fs){if(!Number.isFinite(fs)||fs<=0)throw new RangeError('Invalid sample rate');}
function vector(x){if(!x||!Number.isSafeInteger(x.length)||!x.length)throw new RangeError('Empty coefficients');for(const v of x)if(!Number.isFinite(v))throw new RangeError('Nonfinite coefficient');}
function frequency(fs,f){rate(fs);if(!Number.isFinite(f)||f<0||f>fs/2)throw new RangeError('Frequency outside [0, Nyquist]');}
const sinc=x=>x===0?1:Math.sin(Math.PI*x)/(Math.PI*x);
// Type-I linear-phase windowed-sinc designs. Normalize at a passband reference.
function designFIR({fs,mode='low',fc,fc2,taps=63,window='hamming'}={}){
 rate(fs);if(!['low','high','band','stop'].includes(mode))throw new RangeError('Invalid filter mode');
 if(!Number.isSafeInteger(taps)||taps<3||taps>4095||taps%2!==1)throw new RangeError('Odd tap count 3..4095 required');
 if(!['rect','hann','hamming','blackman'].includes(window))throw new RangeError('Invalid window');
 if(!Number.isFinite(fc)||fc<=0||fc>=fs/2)throw new RangeError('Invalid cutoff');
 const two=mode==='band'||mode==='stop';if(two&&(!Number.isFinite(fc2)||fc2<=fc||fc2>=fs/2))throw new RangeError('Invalid upper cutoff');
 const m=(taps-1)/2, lp=(f,d)=>2*f/fs*sinc(2*f/fs*d);
 const h=Float64Array.from({length:taps},(_,i)=>{const d=i-m,p=2*Math.PI*i/(taps-1),delta=d===0?1:0;const lo=lp(fc,d),hi=two?lp(fc2,d):0;const w=window==='rect'?1:window==='hann'?.5-.5*Math.cos(p):window==='hamming'?.54-.46*Math.cos(p):.42-.5*Math.cos(p)+.08*Math.cos(2*p);return w*(mode==='low'?lo:mode==='high'?delta-lo:mode==='band'?hi-lo:delta-hi+lo);});
 const referenceHz=mode==='high'?fs/2:mode==='band'?fc+(fc2-fc)/2:0;
 let gain=0;for(let i=0;i<taps;i++)gain+=h[i]*Math.cos(2*Math.PI*(referenceHz/fs)*(i-m));
 if(!Number.isFinite(gain)||Math.abs(gain)<1e-10)throw new RangeError('Unresolvable passband normalization');
 return {coefficients:Float64Array.from(h,v=>v/gain),referenceHz,groupDelaySamples:m,mode,window};
}
// P(w) = sum c[k] exp(-j*w*k), and its exact derivative with respect to w.
function polynomial(c,w){let re=0,im=0,dr=0,di=0;for(let k=0;k<c.length;k++){const r=c[k]*Math.cos(w*k),i=-c[k]*Math.sin(w*k);re+=r;im+=i;dr+=k*i;di-=k*r;}return {re,im,dr,di};}
function phaseDerivative(p){return (p.di*p.re-p.dr*p.im)/(p.re*p.re+p.im*p.im);}
function evaluate(sections,fs,f){frequency(fs,f);if(!Array.isArray(sections)||!sections.length)throw new RangeError('Empty filter sections');const w=2*Math.PI*(f/fs);let re=1,im=0,delay=0,defined=true;
 for(const {a,b} of sections){vector(a);vector(b);if(a[0]===0)throw new RangeError('Invalid leading denominator');const p=polynomial(b,w),q=polynomial(a,w),den=q.re*q.re+q.im*q.im;const an=Array.from(a).reduce((s,v)=>s+Math.abs(v),0),bn=Array.from(b).reduce((s,v)=>s+Math.abs(v),0);if(Math.hypot(q.re,q.im)<=1e-14*an)throw new RangeError('Singular frequency response');const rr=(p.re*q.re+p.im*q.im)/den,ri=(p.im*q.re-p.re*q.im)/den;[re,im]=[re*rr-im*ri,re*ri+im*rr];if(Math.hypot(p.re,p.im)<=1e-12*bn||bn===0)defined=false;else delay+=phaseDerivative(q)-phaseDerivative(p);}
 const magnitude=Math.hypot(re,im);if(!Number.isFinite(magnitude))throw new RangeError('Nonfinite response');return {f,magnitude,magnitudeDb:20*Math.log10(magnitude),phase:defined?Math.atan2(im,re):null,groupDelaySamples:defined?delay:null};
}
function bode(sections,fs,{points=256,scale='log',minHz=fs/2048,maxHz=fs/2}={}){frequency(fs,minHz);frequency(fs,maxHz);if(maxHz<=minHz||!Number.isSafeInteger(points)||points<2||points>8192||!['linear','log'].includes(scale)||(scale==='log'&&minHz<=0))throw new RangeError('Invalid sweep');let prev=null,offset=0;return Array.from({length:points},(_,i)=>{const t=i/(points-1),f=i===0?minHz:i===points-1?maxHz:scale==='linear'?minHz+(maxHz-minHz)*t:Math.exp(Math.log(minHz)+(Math.log(maxHz)-Math.log(minHz))*t);const r=evaluate(sections,fs,f);if(r.phase===null){prev=null;offset=0;return {...r,unwrappedPhase:null};}if(prev!==null){let diff=r.phase-prev;if(diff>Math.PI)offset-=2*Math.PI;else if(diff< -Math.PI)offset+=2*Math.PI;}prev=r.phase;return {...r,unwrappedPhase:r.phase+offset};});}
function firBode(h,fs,options){vector(h);return bode([{a:[1],b:h}],fs,options);}
// Stateful causal FIR: circular buffer; state committed only after successful chunk.
function createStream(h){vector(h);if(h.length>8191)throw new RangeError('Too many FIR taps');const c=Float64Array.from(h);let history=new Float64Array(c.length),pos=0;return {reset(){history.fill(0);pos=0;},process(x){if(!x||!Number.isSafeInteger(x.length)||x.length>2**20)throw new RangeError('Invalid samples');for(const v of x)if(!Number.isFinite(v))throw new RangeError('Nonfinite sample');const next=history.slice(),y=new Float64Array(x.length);let p=pos;for(let i=0;i<x.length;i++){next[p]=x[i];let sum=0,j=p;for(let k=0;k<c.length;k++){sum+=c[k]*next[j];if(--j<0)j=c.length-1;}if(!Number.isFinite(sum))throw new RangeError('Nonfinite FIR output');y[i]=sum;if(++p===c.length)p=0;}history=next;pos=p;return y;}};}
return {designFIR,evaluate,bode,firBode,firApply:M.firApply,createStream};});
