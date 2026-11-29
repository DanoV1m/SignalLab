'use strict';
// Navigation, persisted theme and view scheduling. Numerical state belongs to app/session.
(()=>{
 const names={dashboard:'Overview',analyze:'Signal analyzer',filter:'Filter design',math:'Signal mathematics',academy:'Engineering academy'};
 const modules=Object.keys(names),nav=[...document.querySelectorAll('[data-nav]')];
 const get=id=>document.getElementById(id),theme=get('themeToggle'),workspace=get('workspace');
 let redrawPending=false;
 const narrow=matchMedia('(max-width: 900px)'),toggle=get('controlsToggle'),fields=get('controlFields');
 let mobileExpanded=false;
 function syncControls(){
  const isNarrow=narrow.matches;
  toggle.hidden=!isNarrow;
  if(isNarrow&&!mobileExpanded&&fields.contains(document.activeElement))toggle.focus({preventScroll:true});
  fields.hidden=isNarrow&&!mobileExpanded;
  toggle.setAttribute('aria-expanded',String(!fields.hidden));
  toggle.textContent=fields.hidden?'Signal settings — show':'Signal settings — hide';
 }
 toggle.addEventListener('click',()=>{mobileExpanded=!mobileExpanded;syncControls();redraw();});
 narrow.addEventListener('change',()=>{syncControls();redraw();});
 syncControls();
 function read(key){try{return localStorage.getItem(key);}catch{return null;}}
 function write(key,value){try{localStorage.setItem(key,value);}catch{}}
 function copyText(target,source){
  const node=get(target),value=get(source).textContent;
  if(node.textContent!==value)node.textContent=value;
 }
 function summary(){copyText('dashSource','source');copyText('dashProgress','labProgress');}
 // Coalesce navigation and theme changes in the same animation frame.
 function redraw(){
  if(redrawPending)return;
  redrawPending=true;
  requestAnimationFrame(()=>{redrawPending=false;if(last)drawAnalysis();summary();});
 }
 function focusWorkspace(){
  workspace.focus({preventScroll:true});
  workspace.scrollIntoView({block:'start'});
 }
 function show(id,focus=false){
  if(!modules.includes(id))id='dashboard';
  for(const m of modules)get('module-'+m).hidden=m!==id;
  for(const b of nav){
   if(b.dataset.nav===id)b.setAttribute('aria-current','page');
   else b.removeAttribute('aria-current');
  }
  const full=id==='dashboard'||id==='academy';
  get('signalControls').hidden=full;
  if(narrow.matches){mobileExpanded=false;syncControls();}
  document.querySelector('.layout').classList.toggle('full',full);
  workspace.setAttribute('aria-label','Workspace: '+names[id]);
  if(focus)focusWorkspace();
  redraw();
 }
 function setTheme(value){
  const light=value==='light';
  document.documentElement.dataset.theme=light?'light':'dark';
  theme.textContent='Light theme';
  theme.setAttribute('aria-pressed',String(light));
  write('signallab-theme',light?'light':'dark');
  redraw();
 }
 for(const b of nav)b.addEventListener('click',()=>show(b.dataset.nav,true));
 for(const b of document.querySelectorAll('[data-open]'))b.addEventListener('click',()=>show(b.dataset.open,true));
 document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();focusWorkspace();});
 theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light'));
 const observer=new MutationObserver(summary);
 for(const id of ['source','labProgress'])observer.observe(get(id),{childList:true,characterData:true,subtree:true});
 setTheme(read('signallab-theme'));show('dashboard');
})();
