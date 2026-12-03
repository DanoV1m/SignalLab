'use strict';
const fs=require('node:fs'),path=require('node:path'),{spawnSync}=require('node:child_process');const root=path.resolve(__dirname,'..');
require('./verify-generated.cjs').verifyGenerated(fs.existsSync(path.join(root,'../../web/portable/SignalLab.html'))&&path.basename(path.dirname(root))==='labs'?path.resolve(root,'../..'):undefined);
const files=fs.readdirSync(path.join(root,'tests/unit')).filter(f=>f.endsWith('.test.cjs')).map(f=>path.join(root,'tests/unit',f));const r=spawnSync(process.execPath,['--test','--test-reporter=tap',...files],{stdio:'inherit',cwd:root});if(r.error)throw r.error;process.exitCode=r.status??1;
