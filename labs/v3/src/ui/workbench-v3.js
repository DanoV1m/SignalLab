(function(root,factory){const node=typeof module==='object'&&module.exports;const api=factory(...(node?[require('../../baseline/dsp.js'),require('../dsp/measurements-v3.js'),require('../dsp/filters-v3.js'),require('../dsp/iir-v3.js'),require('../dsp/spectral-v3.js')]:[root.DSP,root.MeasurementsV3,root.FiltersV3,root.IIRV3,root.SpectralV3]));if(node)module.exports=api;else root.WorkbenchV3=api;})(globalThis,(D,M,F,I,S)=>{
'use strict';
const invalidFIRSecondCutoff=(mode,fc,fc2,fs)=>['band','stop'].includes(mode)&&(!Number.isFinite(fc2)||fc2<=fc||fc2>=fs/2);
function analyze(options={}){
 const {fs=8192,n=2048,k=64,harmonic=.1,interference=.02,filter='none',cutoff=600,window='hann',firMode='low',cutoff2=1200,taps=63,order=4,q=4,fftFactor=1,segmentSize=256,overlap=50}=options;
 if(![4096,8192,16384,32768].includes(fs)||![1024,2048,4096,8192].includes(n)||!Number.isInteger(k)||k<1||5*k>=n/2||![harmonic,interference].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||!['none','fir','butterworth','butterworth-high','notch','allpass','band'].includes(filter)||!['rect','hann','hamming','blackman'].includes(window)||!Number.isFinite(cutoff)||cutoff<=0||cutoff>=fs/2)throw new RangeError('Invalid workbench parameters');
 if(!['low','high','band','stop'].includes(firMode)||!Number.isSafeInteger(taps)||taps<3||taps>255||taps%2===0||!Number.isSafeInteger(order)||order<1||order>16||!Number.isFinite(q)||q<.05||q>100||![1,2,4].includes(fftFactor)||![128,256,512,1024].includes(segmentSize)||segmentSize>n||![0,25,50,75].includes(overlap))throw new RangeError('Invalid advanced settings');
 if(filter==='fir'&&invalidFIRSecondCutoff(firMode,cutoff,cutoff2,fs))throw new RangeError('Invalid second cutoff');
 const hop=segmentSize*(100-overlap)/100;
 const f=k*fs/n, x=Float64Array.from({length:n},(_,i)=>Math.sin(2*Math.PI*k*i/n)+harmonic*Math.sin(2*Math.PI*2*k*i/n)+interference*Math.sin(2*Math.PI*(k+1)*i/n));
 // k=1 makes the interference bin coincide with the second harmonic.
 if(k===1&&interference!==0)throw new RangeError('Interference and harmonic bins overlap; use fundamental bin >= 2');
 let y=x.slice(),sections=[{a:[1],b:[1]}],stability=null;
 if(filter==='fir'){const h=F.designFIR({fs,mode:firMode,fc:cutoff,fc2:cutoff2,taps,window:'hamming'}).coefficients;sections=[{a:[1],b:h}];y=F.firApply(x,h);}
 if(['butterworth','butterworth-high','notch','allpass','band'].includes(filter)){sections=filter.startsWith('butterworth')?I.butterworth({fs,fc:cutoff,order,mode:filter==='butterworth'?'low':'high'}):I.biquad({fs,fc:cutoff,mode:filter,q});stability=I.stability(sections);y=I.apply(x,sections);}
 const raw=S.spectrum(x,fs,D.fft,{window,fftSize:n*fftFactor}),filtered=S.spectrum(y,fs,D.fft,{window,fftSize:n*fftFactor}),{welch,stft}=S.jointAnalysis(y,fs,D.fft,{window,size:segmentSize,hop});
 return {settings:{fs,n,k,harmonic,interference,filter,cutoff,window,firMode,cutoff2,taps,order,q,fftFactor,segmentSize,overlap},fundamentalHz:f,input:x,output:y,quality:M.coherentQuality(x,fs,k),raw,filtered,welch,stft,bode:F.bode(sections,fs,{points:256}),stability};
}
const finite=v=>Number.isFinite(v)?v:v===Infinity?'Infinity':v===-Infinity?'-Infinity':null;
// Steady-state response for the three known input tones; not a measurement of the transient record.
function compareDetailed(r){const {fs,cutoff,cutoff2,taps,order,q,firMode,harmonic,interference}=r.settings,f=r.fundamentalHz,df=fs/r.settings.n;
 const omissions=[];
 const candidates=[['Bypass',[{a:[1],b:[1]}]]];
 function add(name,design){
  try{candidates.push([name,design()]);}
  catch(error){if(!(error instanceof RangeError))throw error;
   omissions.push({name,code:'FILTER_DESIGN_UNAVAILABLE',message:`${name} omitted: ${error.message}.`});
  }
 }
 if(invalidFIRSecondCutoff(firMode,cutoff,cutoff2,fs)){
  omissions.push({name:'FIR',code:'INVALID_SECOND_CUTOFF',message:`FIR omitted: its second cutoff must be greater than ${cutoff} Hz and below Nyquist (${fs/2} Hz).`});
 }else add('FIR',()=>[{a:[1],b:F.designFIR({fs,mode:firMode,fc:cutoff,fc2:cutoff2,taps,window:'hamming'}).coefficients}]);
 add('Butterworth low-pass',()=>I.butterworth({fs,fc:cutoff,order,mode:'low'}));
 add('Butterworth high-pass',()=>I.butterworth({fs,fc:cutoff,order,mode:'high'}));
 add('Notch',()=>I.biquad({fs,fc:cutoff,mode:'notch',q}));
 const rows=candidates.map(([name,sections])=>{const a=F.evaluate(sections,fs,f),h=F.evaluate(sections,fs,2*f),i=F.evaluate(sections,fs,f+df),signal=a.magnitude,distortion=harmonic*h.magnitude,spur=interference*i.magnitude;return {name,fundamentalGainDb:a.magnitudeDb,harmonicGainDb:h.magnitudeDb,interferenceGainDb:i.magnitudeDb,delaySamples:a.groupDelaySamples,predictedThd:signal>1e-12?distortion/signal:null,predictedSnrDb:signal>1e-12?20*Math.log10(signal/spur):null};});
 return {rows,omissions};
}
function compare(r){return compareDetailed(r).rows;}
function report(r){return {schema:'signallab-v3-preview/1',settings:r.settings,fundamentalHz:r.fundamentalHz,inputQuality:Object.fromEntries(Object.entries(r.quality).map(([k,v])=>[k,finite(v)])),inputRms:D.rms(r.input),outputRms:D.rms(r.output),spectral:{binSpacingHz:r.raw.binSpacingHz,recordSpacingHz:r.raw.recordSpacingHz,enbwHz:r.raw.enbwHz,welchIntegratedPower:r.welch.integratedPower,stftFrameSpacingSeconds:r.stft.frameSpacingSeconds,welchFrames:r.welch.frames,stftFrames:r.stft.frames.length},stability:r.stability,limitations:['Synthetic coherent input only; quality metrics are for unfiltered input.','Filtered spectra include causal startup transients.','PSD units are sample-unit squared/Hz; not calibrated acoustic levels.','Zero padding changes FFT grid density, not physical resolution.','Local preview; original SignalLab UI integration requires the offline overlay and verification.']};}
function csv(r){return ['time_s,input,output',...Array.from(r.input,(v,i)=>[i/r.settings.fs,v,r.output[i]].join(','))].join('\n')+'\n';}
return {analyze,report,csv,compare,compareDetailed};});
