(()=>{'use strict';
const form=document.getElementById('controls');
const presets=Object.freeze({reference:{},lowpass:{filter:'butterworth',cutoff:380,harmonic:.35,interference:.02},notch:{filter:'notch',cutoff:260,q:30,harmonic:.05,interference:.3},resolution:{n:4096,k:128,fftFactor:4,segmentSize:512,overlap:75}});
const ids=['draftFundamental','draftDuration','draftRecord','draftGrid','draftHop'];
function update(){
 const d=Object.fromEntries(new FormData(form));const fs=Number(d.fs),n=Number(d.n),k=Number(d.k),factor=Number(d.fftFactor),segment=Number(d.segmentSize),overlap=Number(d.overlap);
 const valid=[fs,n,k,factor,segment].every(v=>Number.isFinite(v)&&v>0)&&Number.isInteger(k)&&k>=2&&5*k<n/2&&segment<=n&&[0,25,50,75].includes(overlap);
 const values=valid?[`${(k*fs/n).toFixed(3)} Hz`,`${(n/fs).toFixed(4)} s`,`${(fs/n).toFixed(3)} Hz`,`${(fs/(n*factor)).toFixed(3)} Hz`,`${segment*(100-overlap)/100} samples`]:ids.map(()=> '—');
 ids.forEach((id,i)=>document.getElementById(id).textContent=values[i]);
 document.getElementById('draftNotice').textContent=valid?'Derived from draft settings; not measured results. Zero padding changes grid density, not record resolution.':'Invalid sampling or spectral draft; check the fundamental bin and segment settings.';
}
for(const button of form.querySelectorAll('[data-preset]'))button.addEventListener('click',()=>{
 const preset=presets[button.dataset.preset];if(!preset)return;
 form.reset();for(const [key,value] of Object.entries(preset))form.elements.namedItem(key).value=String(value);
 // Existing listeners invalidate all dependent analysis/stream/intelligence state.
 form.dispatchEvent(new Event('input',{bubbles:true}));
});
form.addEventListener('input',update);form.addEventListener('change',update);update();
})();
