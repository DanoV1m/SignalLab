'use strict';
// Check the distributable against its source without altering tracked files.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..'),web=path.join(root,'web');
function buildPreview(){return fs.readFileSync(path.join(web,'index.html'),'utf8').replace(/<script src="([^"]+)"><\/script>/g,(_,src)=>'<script>\n'+fs.readFileSync(path.resolve(web,src),'utf8').replace(/<\/script/gi,'<\\/script')+'\n</script>');}
function verifyGenerated(repo){const preview=buildPreview();if(fs.readFileSync(path.join(web,'SignalLab-V3-Preview.html'),'utf8')!==preview)throw Error('Stale V3 portable build');if(repo){const {escapeAttr}=require('./legacy/prepare-overlay.cjs');const html=fs.readFileSync(path.join(repo,'web/index.html'),'utf8');if(!html.includes('srcdoc="'+escapeAttr(preview)+'"'))throw Error('Embedded V3 preview drift');const {build}=require(path.join(repo,'scripts/build.cjs'));if(build().trimEnd()!==fs.readFileSync(path.join(repo,'web/portable/SignalLab.html'),'utf8').trimEnd())throw Error('Stale original portable build');}return preview;}
if(require.main===module){try{verifyGenerated(process.argv[2]&&path.resolve(process.argv[2]));console.log('PASS generated files match source');}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={buildPreview,verifyGenerated};
