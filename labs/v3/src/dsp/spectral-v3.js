(function(root,factory){const api=factory();if(typeof module==='object'&&module.exports)module.exports=api;else root.SpectralV3=api;})(globalThis,()=>{
'use strict';
function validN(n){return Number.isSafeInteger(n)&&n>=2&&n<=2**20&&(n&(n-1))===0;}
function record(x,fs){if(!Number.isFinite(fs)||fs<=0)throw new RangeError('Invalid sample rate');if(!x||!Number.isSafeInteger(x.length)||x.length<2||x.length>2**20)throw new RangeError('Invalid record length');for(let i=0;i<x.length;i++)if(!Number.isFinite(x[i]))throw new RangeError('Nonfinite sample');}
function windowWeights(n,window){if(!validN(n))throw new RangeError('Invalid FFT size');if(!['rect','hann','hamming','blackman'].includes(window))throw new RangeError('Invalid window');return Float64Array.from({length:n},(_,i)=>{const p=2*Math.PI*i/n;return window==='rect'?1:window==='hann'?.5-.5*Math.cos(p):window==='hamming'?.54-.46*Math.cos(p):.42-.5*Math.cos(p)+.08*Math.cos(2*p);});}
// Build one analysis plan per call. Reuse immutable window weights and normalization
// across complete frames, without caching caller data or FFT output.
function plan(n,fs,fft,window,fftSize){
 if(!validN(fftSize)||fftSize<n||!validN(n)||typeof fft!=='function')throw new RangeError('Power-of-two record and FFT size required');
 const w=windowWeights(n,window),sum=w.reduce((a,b)=>a+b,0),energy=w.reduce((a,b)=>a+b*b,0),df=fs/fftSize,recordSpacingHz=fs/n,enbwHz=fs*(energy/(sum*sum));
 if(!(df>0)||!(recordSpacingHz>0)||!(enbwHz>0)||!Number.isFinite(enbwHz))throw new RangeError('Unrepresentable frequency scale');
 return {n,fftSize,w,sum,energy,df,recordSpacingHz,enbwHz,coherentGain:sum/n,rootFs:Math.sqrt(fs),rootEnergy:Math.sqrt(energy)};
}
function integrated(bins,df){const power=bins.reduce((s,b)=>s+b.psd*df,0);if(!Number.isFinite(power))throw new RangeError('Unrepresentable integrated power');return power;}
function frame(x,start,fft,p){
 const {n,fftSize,w,sum,df,rootFs,rootEnergy}=p,z=new Float64Array(fftSize);
 for(let i=0;i<n;i++)z[i]=x[start+i]*w[i];
 const result=fft(z);if(!result||typeof result!=='object')throw new RangeError('Invalid FFT output');
 const {re,im}=result;if(re?.length!==fftSize||im?.length!==fftSize)throw new RangeError('Invalid FFT output');
 const bins=Array.from({length:fftSize/2+1},(_,k)=>{
  if(!Number.isFinite(re[k])||!Number.isFinite(im[k]))throw new RangeError('Nonfinite FFT output');
  const factor=k===0||k===fftSize/2?1:2,mag=Math.hypot(re[k],im[k]),amplitude=(mag/sum)*factor,normalized=(mag/rootFs)/rootEnergy,psd=factor*normalized*normalized;
  if(!Number.isFinite(amplitude)||!Number.isFinite(psd))throw new RangeError('Unrepresentable spectral magnitude or power');
  return {f:k*df,amplitude,psd,phase:Math.atan2(im[k],re[k])};
 });
 // Preserve per-frame power validation for STFT as well as Welch.
 return {bins,integratedPower:integrated(bins,df)};
}
function spectrum(x,fs,fft,{window='hann',fftSize=x?.length}={}){record(x,fs);const p=plan(x.length,fs,fft,window,fftSize),r=frame(x,0,fft,p);return {bins:r.bins,binSpacingHz:p.df,recordSpacingHz:p.recordSpacingHz,coherentGain:p.coherentGain,enbwHz:p.enbwHz,integratedPower:r.integratedPower};}
function framesPlan(x,fs,fft,size,hop,window,fftSize,limit,message){
 record(x,fs);if(!validN(size)||size>x.length||!Number.isSafeInteger(hop)||hop<1||hop>size||!validN(fftSize)||fftSize<size)throw new RangeError(limit===2e7?'Invalid Welch settings':'Invalid STFT settings');
 const count=Math.floor((x.length-size)/hop)+1;if(count*(fftSize/2+1)>limit)throw new RangeError(message);
 return {p:plan(size,fs,fft,window,fftSize),count};
}
function averageResult(avg,count,p){const bins=Array.from(avg,(psd,k)=>({f:k*p.df,psd}));return {frames:count,binSpacingHz:p.df,enbwHz:p.enbwHz,bins,integratedPower:integrated(bins,p.df)};}
// Averaged one-sided periodograms (Welch); complete segments only; no detrending.
function welch(x,fs,fft,{size=256,hop=size/2,window='hann',fftSize=size}={}){
 const {p,count}=framesPlan(x,fs,fft,size,hop,window,fftSize,2e7,'Analysis workload exceeds limit'),avg=new Float64Array(fftSize/2+1);
 for(let i=0;i<count;i++){const r=frame(x,i*hop,fft,p);for(let k=0;k<avg.length;k++)avg[k]+=r.bins[k].psd/count;}
 return averageResult(avg,count,p);
}
function timeScale(value){if(!Number.isFinite(value)||value<=0)throw new RangeError('Unrepresentable time scale');return value;}
function timeFrames(x,fs,fft,{size=256,hop=size/4,window='hann',fftSize=size}={},collect=false){
 const {p,count}=framesPlan(x,fs,fft,size,hop,window,fftSize,1e6,'STFT output exceeds limit');
 const frameSpacingSeconds=timeScale(hop/fs),windowSeconds=timeScale(size/fs),avg=collect?new Float64Array(fftSize/2+1):null;
 const frames=Array.from({length:count},(_,i)=>{const start=i*hop,centerSeconds=timeScale((start+(size-1)/2)/fs),{bins}=frame(x,start,fft,p);if(avg)for(let k=0;k<avg.length;k++)avg[k]+=bins[k].psd/count;return {startSample:start,centerSeconds,bins};});
 const stft={frameSpacingSeconds,windowSeconds,binSpacingHz:p.df,frames};
 return collect?{stft,welch:averageResult(avg,count,p)}:stft;
}
function stft(x,fs,fft,options={}){return timeFrames(x,fs,fft,options);}
// Welch and STFT share identical complete frames, so each FFT is evaluated once.
function jointAnalysis(x,fs,fft,options={}){return timeFrames(x,fs,fft,options,true);}
return {windowWeights,spectrum,welch,stft,jointAnalysis};});
