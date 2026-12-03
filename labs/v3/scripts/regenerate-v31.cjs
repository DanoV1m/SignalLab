'use strict';
// Local-only regeneration of three tracked distributions, no git/network operations.
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../..');
const escapeAttr=s=>s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
function replaceEmbedded(html,oldPreview,newPreview){
 const anchor='srcdoc="'+escapeAttr(oldPreview)+'"';
 if(html.split(anchor).length!==2)throw Error('Missing or ambiguous old V3 embedding');
 return html.replace(anchor,()=> 'srcdoc="'+escapeAttr(newPreview)+'"');
}
const BASE_PORTABLE_BLOB='9f138bef78797d47a5cefa6958afc1d365b3bd52';
function blobHash(data){const b=Buffer.from(data,'utf8');return crypto.createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');}
function regenerate(repo=root,{allowMainSourceChanges=false}={}){
 const files=['labs/v3/web/SignalLab-V3-Preview.html','web/index.html','web/portable/SignalLab.html'];
 const absolute=files.map(f=>path.join(repo,f)),original=absolute.map(f=>fs.readFileSync(f,'utf8'));
 const G=require(path.join(repo,'labs/v3/scripts/verify-generated.cjs'));
 const B=require(path.join(repo,'scripts/build.cjs'));
 if(B.build().trimEnd()!==original[2].trimEnd()&&!(allowMainSourceChanges&&blobHash(original[2])===BASE_PORTABLE_BLOB))throw Error('Original portable HTML already stale or not approved baseline');
 const preview=G.buildPreview(),html=replaceEmbedded(original[1],original[0],preview);
 try {
  fs.writeFileSync(absolute[0],preview);fs.writeFileSync(absolute[1],html);
  fs.writeFileSync(absolute[2],B.build());G.verifyGenerated(repo);
 }catch(error){
  for(let i=0;i<absolute.length;i++)fs.writeFileSync(absolute[i],original[i]);
  throw error;
 }
 return files;
}
if(require.main===module){try{console.log('PASS regenerated and verified:',regenerate(root,{allowMainSourceChanges:process.argv.includes('--main-source-changes')}).join(', '));}catch(e){console.error(e.message);process.exitCode=1;}}
module.exports={replaceEmbedded,regenerate,blobHash};
