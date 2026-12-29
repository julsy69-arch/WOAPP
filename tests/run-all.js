// Runs every Node test suite and writes test-results.json.   Usage (from this folder):  node run-all.js
const {spawnSync}=require('child_process');const fs=require('fs');
const suites=[['screen-test','node',['screen-test.js']],['report-test','node',['report-test.js']],['new-tests','node',['new-tests.js']],['reader-test','node',['reader-test.mjs']],['sheet-test','node',['sheet-test.mjs']],['main-test','node',['main-test.js']],['migration-test','node',['migration-test.js']]];
if(fs.existsSync('extra-suites.json'))for(const s of JSON.parse(fs.readFileSync('extra-suites.json','utf8')))suites.push(s);
const out={};let P=0,T=0;
for(const [n,c,a] of suites){const r=spawnSync(c,a,{cwd:__dirname,encoding:'utf8',timeout:120000});const m=(r.stdout||'').match(/\{\s*"passed"[\s\S]*\}/);
 if(!m){out[n]={error:((r.stdout||'')+(r.stderr||'')).slice(-400)};console.log(n,'ERROR');continue}
 const d=JSON.parse(m[0]);out[n]={passed:d.passed,total:d.total,failed:d.failed};P+=d.passed;T+=d.total;console.log(n.padEnd(16),d.passed+'/'+d.total,d.failed.length?JSON.stringify(d.failed.map(x=>x.name||x.n)):'')}
console.log('TOTAL',P+'/'+T);fs.writeFileSync('test-results.json',JSON.stringify({total_passed:P,total:T,suites:out},null,1));
