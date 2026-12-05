/* SignalLab DSP core — real-valued sampled signals, no dependencies. */
(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.DSP=api;})(globalThis,()=>{
'use strict';
function assertFiniteSamples(x){if(!x||typeof x.length!=='number')throw new RangeError('Samples must be array-like');for(let i=0;i<x.length;i++)if(!Number.isFinite(x[i]))throw new RangeError('Signal samples must be finite');}
function assertCutoff(fs,fc){if(!Number.isFinite(fs)||fs<=0)throw new RangeError('Sample rate must be positive and finite');if(!Number.isFinite(fc)||fc<=0||fc>=fs/2)throw new RangeError('Cutoff frequency must lie strictly inside (0, fs/2)');}
function fft(real){const n=real.length;if(n<2||(n&(n-1)))throw Error('FFT length must be a power of two >= 2');const re=Float64Array.from(real),im=new Float64Array(n);for(let i=1,j=0;i<n;i++){let bit=n>>1;for(;j&bit;bit>>=1)j^=bit;j^=bit;if(i<j)[re[i],re[j]]=[re[j],re[i]];}for(let len=2;len<=n;len*=2){for(let i=0;i<n;i+=len){for(let j=0;j<len/2;j++){const a=-2*Math.PI*j/len,c=Math.cos(a),s=Math.sin(a),p=i+j,q=p+len/2,tr=c*re[q]-s*im[q],ti=s*re[q]+c*im[q];re[q]=re[p]-tr;im[q]=im[p]-ti;re[p]+=tr;im[p]+=ti;}}}return {re,im};}
function spectrum(x,fs,window='hann'){const n=x.length,w=Float64Array.from(x,(_,i)=>window==='hann'?0.5-0.5*Math.cos(2*Math.PI*i/n):1),sum=w.reduce((a,b)=>a+b,0);const {re,im}=fft(Float64Array.from(x,(v,i)=>v*w[i]));return Array.from({length:n/2+1},(_,k)=>({f:k*fs/n,a:Math.hypot(re[k],im[k])*(k===0||k===n/2?1:2)/sum,phase:Math.atan2(im[k],re[k])}));}
function wave(type,p,h=9){switch(type){case 'square':return Math.sin(p)>=0?1:-1;case 'triangle':return 2/Math.PI*Math.asin(Math.sin(p));case 'saw':return 2*(p/(2*Math.PI)-Math.floor(p/(2*Math.PI)+0.5));case 'fourier':{let s=0;for(let k=1;k<=h;k+=2)s+=Math.sin(k*p)/k;return 4*s/Math.PI;}default:return Math.sin(p);}}
function generate({n,fs,f,amp=1,type='sine',noise=0,f2=0,amp2=0,h=9,seed=2026}){let state=seed>>>0;function rand(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}return Float64Array.from({length:n},(_,i)=>amp*wave(type==='chirp'?'sine':type,type==='chirp'?2*Math.PI*(f*i/fs+(f2-f)*(i/fs)**2/(2*((n-1)/fs))):2*Math.PI*f*i/fs,h)+(type==='chirp'?0:amp2)*Math.sin(2*Math.PI*f2*i/fs)+noise*(2*rand()-1));}
function low(x,fs,fc){assertFiniteSamples(x);assertCutoff(fs,fc);const a=1-Math.exp(-2*Math.PI*fc/fs);let y=0;return Float64Array.from(x,v=>y+=a*(v-y));}
function high(x,fs,fc){assertFiniteSamples(x);assertCutoff(fs,fc);const a=Math.exp(-2*Math.PI*fc/fs);let prev=0,y=0;return Float64Array.from(x,v=>{y=a*(y+v-prev);prev=v;return y;});}
function filter(x,fs,mode,fc,fc2){assertFiniteSamples(x);if(mode==='low')return low(x,fs,fc);if(mode==='high')return high(x,fs,fc);if(mode==='band'){assertCutoff(fs,fc);assertCutoff(fs,fc2);if(fc2<=fc)throw new RangeError('Upper cutoff must exceed lower cutoff');return low(high(x,fs,fc),fs,fc2);}return Float64Array.from(x);}
function rms(x){return Math.sqrt(x.reduce((s,v)=>s+v*v,0)/x.length);}
function alias(f,fs){return Math.abs(((f+fs/2)%fs+fs)%fs-fs/2);}
function peak(s){return s.slice(1).reduce((p,v)=>v.a>p.a?v:p,{f:0,a:0});}
// Dominant sampled component: compare the DC mean with peaks of the demeaned record.
// A Hann window spreads DC into bin 1, so searching the displayed spectrum alone is misleading.
// This is a bin estimate, not a calibrated frequency/noise detector; peak() retains its AC-only API.
function dominant(x,fs,window='hann'){
 const n=x?.length;
 if(!Number.isSafeInteger(n)||n<2||n>2**20||(n&(n-1)))throw new RangeError('Sample count must be a power of two from 2 to 1048576');
 if(!Number.isFinite(fs)||fs<=0||fs/n===0)throw new RangeError('Sample rate must be positive, finite and resolve FFT bins');
 if(!['rect','hann'].includes(window))throw new RangeError('Window must be rect or hann');
 let scale=0;for(let i=0;i<n;i++){const v=x[i];if(!Number.isFinite(v))throw new RangeError('Signal samples must be finite');scale=Math.max(scale,Math.abs(v));}
 if(scale===0)return {kind:'none',f:0,a:0};
 // Normalization avoids overflow/underflow in the FFT and mean for extreme finite input.
 const z=Float64Array.from({length:n},(_,i)=>x[i]/scale);let sum=0,c=0;
 for(const v of z){const y=v-c,t=sum+y;c=(t-sum)-y;sum=t;}
 const dc=sum/n;for(let i=0;i<n;i++)z[i]-=dc;
 const bins=spectrum(z,1,window);let k=1;
 for(let i=2;i<bins.length;i++)if(bins[i].a>bins[k].a)k=i;
 // At Nyquist a periodic Hann window can give the adjacent bin the same one-sided amplitude.
 const ny=bins.length-1,tol=32*Number.EPSILON*Math.max(1,bins[k].a,Math.abs(dc));
 if(window==='hann'&&k===ny-1&&bins[ny].a>=bins[k].a-tol)k=ny;
 const isDC=Math.abs(dc)>=bins[k].a-tol,amp=(isDC?Math.abs(dc):bins[k].a)*scale;
 if(!Number.isFinite(amp))throw new RangeError('Dominant amplitude exceeds numeric range');
 return {kind:isDC?'dc':'ac',f:isDC?0:(k/n)*fs,a:amp};
}
// Windowed short-time spectra; time coordinate is the centre of each frame.
function stft(x,fs,size=256,hop=size/4,window='hann'){
 if(!Number.isInteger(size)||size<2||(size&(size-1))||size>x.length||!Number.isInteger(hop)||hop<1||!Number.isFinite(fs)||fs<=0)throw Error('Invalid STFT parameters');
 const frames=[];for(let i=0;i+size<=x.length;i+=hop){frames.push({t:(i+(size-1)/2)/fs,bins:spectrum(x.slice(i,i+size),fs,window)});}return frames;
}
function db(a,ref=1,floor=-80){return Math.max(floor,20*Math.log10(Math.max(a,Number.MIN_VALUE)/ref));}
function metrics(x){let min=Infinity,max=-Infinity,sum=0;for(const v of x){min=Math.min(min,v);max=Math.max(max,v);sum+=v;}return {min,max,mean:sum/x.length,pp:max-min,rms:rms(x)};}
// Limit post-decode CPU and memory use; browser decoding itself occurs before this gate.
function mixDecodedAudio(buf){
 const {length:n,numberOfChannels:c,sampleRate:fs,duration}=buf||{};
 if(!Number.isSafeInteger(n)||n<1||!Number.isSafeInteger(c)||c<1||c>8||!Number.isFinite(fs)||fs<3000||fs>384000||!Number.isFinite(duration)||duration<=0||duration>600||n/fs>600||Math.abs(duration-n/fs)>1/fs||n>Math.floor(30000000/c)||typeof buf.getChannelData!=='function')throw new RangeError('Audio limits: 1–8 channels, 3–384 kHz, 10 minutes, 30 million total decoded samples');
 const samples=new Float32Array(n);
 for(let ch=0;ch<c;ch++){
  const a=buf.getChannelData(ch);
  if(!a||a.length!==n)throw new RangeError('Invalid decoded channel length');
  for(let i=0;i<n;i++){const v=a[i];if(!Number.isFinite(v)||Math.abs(v)>1e6)throw new RangeError('Invalid decoded audio sample');samples[i]+=v/c;}
 }
 return {samples,fs};
}
return {fft,spectrum,wave,generate,filter,rms,alias,peak,dominant,stft,db,metrics,mixDecodedAudio};});
