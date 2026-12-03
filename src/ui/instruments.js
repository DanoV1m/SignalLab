'use strict';
// Presentation-only instrument actions. Numerical state stays with the controller.
(()=>{
 const names={time:'Time domain',spectrum:'Magnitude spectrum',phase:'Phase spectrum',spectrogram:'Spectrogram',bodeMag:'Bode magnitude',bodePhase:'Bode phase',pz:'Pole-zero map',reconstruction:'Spectral reconstruction',convolution:'Linear convolution'};
 const make=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;return e;};
 function redraw(){if(last)drawAnalysis();}
 function exportChart(canvas,name,status){
  try{
   redraw();
   if(!canvas.width||!canvas.height||!canvas.getBoundingClientRect().width)throw Error('Chart is not visible');
   const out=document.createElement('canvas');out.width=canvas.width;out.height=canvas.height;
   const ctx=out.getContext('2d');ctx.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--field').trim();ctx.fillRect(0,0,out.width,out.height);ctx.drawImage(canvas,0,0);
   out.toBlob(blob=>{
    if(!blob){status.textContent='PNG export unavailable.';return;}
    const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`signallab-${canvas.id}.png`;document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);status.textContent=`${name} PNG prepared.`;
   },'image/png');
  }catch{status.textContent='PNG export unavailable.';}
 }
 for(const [id,name] of Object.entries(names)){
  const canvas=document.getElementById(id);if(!canvas)continue;
  const bar=make('div','instrument-bar','');bar.setAttribute('role','group');bar.setAttribute('aria-label',`${name} tools`);
  const label=make('span','instrument-label',name),actions=make('div','instrument-actions','');
  const expand=make('button','instrument-button','Expand'),save=make('button','instrument-button','PNG');
  for(const button of [expand,save])button.type='button';
  expand.setAttribute('aria-controls',id);expand.setAttribute('aria-pressed','false');expand.setAttribute('aria-label',`Expand ${name}`);save.setAttribute('aria-label',`Export ${name} PNG`);
  const status=make('span','instrument-status','');status.setAttribute('role','status');
  expand.addEventListener('click',()=>{const active=canvas.classList.toggle('instrument-expanded');expand.setAttribute('aria-pressed',String(active));expand.setAttribute('aria-label',`${active?'Restore':'Expand'} ${name}`);expand.textContent=active?'Restore':'Expand';requestAnimationFrame(redraw);});
  save.addEventListener('click',()=>exportChart(canvas,name,status));
  actions.append(expand,save);bar.append(label,actions);canvas.before(bar);canvas.after(status);
 }
})();
