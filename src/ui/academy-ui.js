'use strict';
(()=>{
 const a=id=>document.getElementById(id),select=a('labSelect'),labs=Academy.labs,key='signallab-academy-v13';
 let completed=new Set(),active=null;
 const drafts=new Map(),fresh=()=>({raw:'',notes:'',answer:null,passed:false,feedback:'',hint:false,result:null,loaded:false});
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');if(Array.isArray(saved))completed=new Set(saved.filter(id=>labs.some(l=>l.id===id)));}catch(e){}
 const fmt=v=>Math.abs(v)>0&&Math.abs(v)<.0001?v.toExponential(4):Number(v.toFixed(6)).toString();
 const current=()=>labs.find(l=>l.id===active),draft=()=>drafts.get(active),index=()=>labs.findIndex(l=>l.id===active);
 const labels={type:'Waveform',fs:'Sample rate (Hz)',n:'Samples',freq:'Frequency (Hz)',amp:'Amplitude',freq2:'Second frequency (Hz)',amp2:'Second amplitude',noise:'Noise',window:'Window',filter:'Filter',cutoff:'Cutoff (Hz)',order:'Filter order',keep:'Retained groups',kernel:'Kernel samples'};
 const cards=new Map();
 function progress(){
  a('labProgress').textContent=`${completed.size} / ${labs.length} predictions mastered`;a('labBar').value=completed.size;
  a('labRunCount').textContent=`${[...drafts.values()].filter(d=>d.result).length} / ${labs.length}`;
  for(const option of select.options){const l=labs.find(l=>l.id===option.value);option.textContent=(completed.has(l.id)?'✓ ':'')+l.title;}
  for(const l of labs){const {button,status}=cards.get(l.id);const isActive=l.id===active;button.setAttribute('aria-pressed',String(isActive));status.textContent=completed.has(l.id)?'Mastered':drafts.get(l.id)?.result?'Measured':'Ready';}
  a('labState').textContent=completed.has(active)?'Prediction mastered':draft().result?'Measured':'Ready to predict';
 }
 function hint(){a('labHintText').hidden=!draft().hint;a('labHint').setAttribute('aria-expanded',String(draft().hint));a('labHint').textContent=draft().hint?'Hide hint':'Show hint';}
 function results(){const r=draft().result;a('labResults').hidden=!r;a('labExport').disabled=!r;a('labOpenGraphs').disabled=!draft().loaded;a('labRunNotice').textContent=r?(draft().loaded?'Fixed experiment loaded. Results below remain independent of live controls.':'Saved session result. Run again to reload its signal graphs.'):'Run this experiment to compare theory and numerical results.';if(r){for(const [id,value] of Object.entries({labExpected:r.expected,labMeasured:r.measured,labError:r.error}))a(id).textContent=fmt(value)+' '+r.unit;a('labExplanation').textContent=current().explain;}}
 function save(){if(active){draft().raw=a('labAnswer').value;draft().notes=a('labNotes').value;}}
 function load(id){if(!labs.some(l=>l.id===id))return;save();active=id;if(!drafts.has(id))drafts.set(id,fresh());select.value=id;const l=current(),d=draft(),i=index();
  for(const [key,value] of Object.entries({labTitle:l.title.replace(/^\d+ · /,''),labSequence:`Experiment ${String(i+1).padStart(2,'0')}`,labPosition:`${String(i+1).padStart(2,'0')} / ${String(labs.length).padStart(2,'0')}`,labGoal:l.goal,labFormula:l.formula,labConditions:l.conditions,labQuestion:l.question,labHintText:l.hint,labUnit:l.unit,labFeedback:d.feedback}))a(key).textContent=value;
  a('labPreset').replaceChildren();for(const [k,v] of Object.entries(l.preset)){if(!(k in labels))continue;const dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=labels[k];dd.textContent=String(v);a('labPreset').append(dt,dd);}
  a('labAnswer').value=d.raw;a('labNotes').value=d.notes;a('labPrev').disabled=i===0;a('labNext').disabled=i===labs.length-1;hint();results();progress();
 }
 for(const l of labs){const o=document.createElement('option');o.value=l.id;o.textContent=l.title;select.append(o);const button=document.createElement('button'),title=document.createElement('strong'),status=document.createElement('span');button.type='button';button.className='academy-card';button.dataset.lab=l.id;title.textContent=l.title;status.className='academy-card-state';button.append(title,status);button.onclick=()=>load(l.id);a('labCatalog').append(button);cards.set(l.id,{button,status});}
 select.onchange=()=>load(select.value);a('labPrev').onclick=()=>load(labs[index()-1].id);a('labNext').onclick=()=>load(labs[index()+1].id);
 a('labHint').onclick=()=>{draft().hint=!draft().hint;hint();};
 a('labAnswer').addEventListener('input',()=>{const d=draft();d.raw=a('labAnswer').value;d.answer=null;d.passed=false;d.feedback='';a('labFeedback').textContent='';});
 a('labNotes').addEventListener('input',save);
 a('labCheck').onclick=()=>{const d=draft(),raw=a('labAnswer').value.trim();if(!raw||!Number.isFinite(Number(raw))){d.feedback='Enter a finite numerical prediction.';a('labFeedback').textContent=d.feedback;return;}d.answer=Number(raw);d.passed=Academy.check(active,d.answer);d.feedback=d.passed?'Correct — prediction mastered.':'Not quite. Use the hint and try again.';a('labFeedback').textContent=d.feedback;if(d.passed){completed.add(active);try{localStorage.setItem(key,JSON.stringify([...completed]));}catch(e){}progress();}};
 a('labRun').onclick=()=>{const l=current();set({...defaults,...l.preset});for(const d of drafts.values())d.loaded=false;draft().result=Academy.run(l.id);draft().loaded=true;results();progress();};
 // Navigating into live instruments invalidates the loaded-configuration claim: controls can be changed there.
 const invalidateLoaded=()=>{for(const d of drafts.values())d.loaded=false;results();};
 for(const button of document.querySelectorAll('[data-nav],[data-open]'))button.addEventListener('click',()=>{if((button.dataset.nav||button.dataset.open)!=='academy')invalidateLoaded();});
 for(const id of ['mic','reset','importAudio'])a(id).addEventListener('click',invalidateLoaded);
 a('audioFile').addEventListener('change',invalidateLoaded);
 a('labClear').onclick=()=>{drafts.set(active,fresh());a('labAnswer').value='';a('labNotes').value='';load(active);};
 a('labExport').onclick=()=>{const d=draft();if(!d.result)return;save();const blob=new Blob([Academy.report(active,d.result,d.answer,d.passed,d.notes)],{type:'text/markdown;charset=utf-8'});const url=URL.createObjectURL(blob),link=document.createElement('a');link.href=url;link.download=`signallab-${active}-report.md`;link.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};load(labs[0].id);
})();
