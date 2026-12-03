'use strict';
(()=>{
 const modules=['dashboard','analyze','filter','math','academy'];
 const nav=[...document.querySelectorAll('[data-nav]')];
 const theme=document.getElementById('themeToggle');
 const get=id=>document.getElementById(id);
 const controlsToggle=get('controlsToggle');
 const narrow=matchMedia('(max-width: 900px)');
 const compactHeader=matchMedia('(max-width: 540px)');
 const headerToolsToggle=get('headerToolsToggle');
 const headerTools=[get('csv'),get('reset')];
 let headerToolsOpen=false;
 function showHeaderTools(){
  headerToolsToggle.hidden=!compactHeader.matches;
  for(const button of headerTools)button.hidden=compactHeader.matches&&!headerToolsOpen;
  headerToolsToggle.setAttribute('aria-expanded',String(compactHeader.matches&&headerToolsOpen));
  headerToolsToggle.textContent=headerToolsOpen?'Fewer tools':'More tools';
 }
 headerToolsToggle.addEventListener('click',()=>{headerToolsOpen=!headerToolsOpen;showHeaderTools();});
 compactHeader.addEventListener('change',showHeaderTools);
 showHeaderTools();
 let controlsCollapsed=false;
 function syncControls(){const full=document.querySelector('.layout').classList.contains('full');controlsToggle.hidden=full||!narrow.matches;document.querySelector('.layout').classList.toggle('controls-collapsed',controlsCollapsed&&narrow.matches&&!full);controlsToggle.setAttribute('aria-expanded',String(!controlsCollapsed||!narrow.matches));controlsToggle.textContent=controlsCollapsed&&narrow.matches?'Show signal controls':'Hide signal controls';}
 controlsToggle.addEventListener('click',()=>{controlsCollapsed=!controlsCollapsed;syncControls();redraw();});
 narrow.addEventListener('change',()=>{syncControls();redraw();});
 function read(key){try{return localStorage.getItem(key)}catch{return null}}
 function write(key,value){try{localStorage.setItem(key,value)}catch{}}
 function summary(){get('dashSource').textContent=get('source').textContent;get('dashProgress').textContent=get('labProgress').textContent;}
 function redraw(){requestAnimationFrame(()=>{if(last)drawAnalysis();summary();});}
 function show(id,focus=false){if(!modules.includes(id))id='dashboard';const telemetry=get('sessionTelemetry');if(id==='dashboard')get('dashboardTelemetry').append(telemetry);else get('module-dashboard').before(telemetry);for(const m of modules)get('module-'+m).hidden=m!==id;for(const b of nav){if(b.dataset.nav===id)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}const full=id==='dashboard'||id==='academy';get('signalControls').hidden=full;document.querySelector('.layout').classList.toggle('full',full);syncControls();if(focus){get('workspace').focus({preventScroll:true});get('workspace').scrollIntoView({block:'start'});}redraw();}
 function setTheme(value){const light=value==='light';document.documentElement.dataset.theme=light?'light':'dark';theme.textContent=light?'Dark mode':'Light mode';theme.setAttribute('aria-pressed',String(light));write('signallab-theme',light?'light':'dark');redraw();}
 for(const b of nav)b.addEventListener('click',()=>show(b.dataset.nav,true));for(const b of document.querySelectorAll('[data-open]'))b.addEventListener('click',()=>show(b.dataset.open,true));
 const lab=get('signallab-v3-lab');
 const labNav=document.querySelector('.nav-lab');
 function syncLab(){if(labNav&&lab)labNav.setAttribute('aria-expanded',String(lab.open));}
 if(lab)lab.addEventListener('toggle',syncLab);
 function openLab(){if(!lab)return;lab.open=true;syncLab();const summary=lab.querySelector('summary');if(summary)summary.focus({preventScroll:true});lab.scrollIntoView({block:'start'});}
 for(const link of document.querySelectorAll('a[href="#signallab-v3-lab"]'))link.addEventListener('click',e=>{e.preventDefault();openLab();});
 if(location.hash==='#signallab-v3-lab')openLab();
 theme.addEventListener('click',()=>setTheme(document.documentElement.dataset.theme==='light'?'dark':'light'));
 new MutationObserver(summary).observe(get('source'),{childList:true,characterData:true,subtree:true});new MutationObserver(summary).observe(get('labProgress'),{childList:true,characterData:true,subtree:true});
 setTheme(read('signallab-theme'));show('dashboard');
})();
