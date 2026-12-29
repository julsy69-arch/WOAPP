// Run:  node report-test.js   (Node 18+). Builds report data for the ready test days, draws each page on a recording canvas,
// and writes report-check.json. check_master.py then compares the data with the Python report master (v2.4.3).
const fs=require('fs'),path=require('path'),load=require('./load-app.js');
const A=load(),{WP,click,ctx}=A;
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,300)});
click({r:'plan'});click({a:'plansub',s:'tools'});
// the app keeps its state inside; test days are loaded through the Reports tab button
click({r:'reports'});click({a:'loadtd'});click({a:'sampleaudit'});
const hist=JSON.parse(A.store[Object.keys(A.store).find(k=>/workout/i.test(k))]).history;
const state=JSON.parse(A.store[Object.keys(A.store).find(k=>/workout/i.test(k))]);
const out=[];
for(const day of ['2026-11-16','2026-11-17','2026-11-20','2026-11-22']){
 const s=state.history.find(x=>x.date===day&&x.testDay);if(!s){ok('test day '+day+' loaded',false,'missing');continue}
 let pf;try{pf=WP.reportPreflight(state,s.id)}catch(e){ok('preflight '+day,false,e.message);continue}
 if(!pf.ready){ok(day+' ready',false,JSON.stringify(pf.issues));continue}
 const comp=WP.masterComposite(pf),est=WP.masterEst1RM(state,pf);
 // master input in schema 2.0.0 with left/right merged into one set (sides:2)
 const exs=[];pf.exercises.forEach(e=>{if(!e.map)return;
  const by={},sets=[];e.sets.forEach(x=>{const no=x.no||x.set;if(x.side){if(!by[no]){by[no]={set:no,parts:[]};sets.push(by[no])}by[no].parts.push(x)}else sets.push({set:no,parts:[x]})});
  const ss=sets.map(r=>{const p=r.parts,steps=p[0].steps!=null,v=p.map(q=>steps?q.steps:q.reps),per=v.reduce((a,b)=>a+b,0)/v.length,rir=p.reduce((a,q)=>a+q.rir,0)/p.length;
   const o={set:r.set,weight:p[0].weight,rir:rir};o[steps?'steps':'reps']=per;if(p.length===2)o.sides=2;return o});
  const reviewed=e.map.source==='reviewed'&&!e.map.explicit;
  exs.push(reviewed?{exercise_id:e.map.key,display_name:e.label,sets:ss}:{exercise:e.label,display_name:e.label,primary_groups:e.map.primary,secondary_groups:e.map.secondary||[],mapping_review:{reviewed_by:'test',technique_note:'test'},sets:ss})});
 out.push({date:day,input:{schema_version:'2.0.0',date:day,duration:'1:00',exercises:exs},js:comp,est});
}
ok('four ready test days produced report data',out.length===4,out.length);
// draw every page on a recording canvas and check what was drawn
const calls=[];const rec=new Proxy({},{get(t,k){if(k==='measureText')return s=>({width:String(s).length*5.2});if(k==='canvas')return {};return (...a)=>{calls.push([k,a])}},set(t,k,v){calls.push(['set:'+k,[v]]);return true}});
const src=A.blocks[1];const a=src.indexOf('const MP='),b=src.indexOf('function loadImg');
const mod=new Function(src.slice(a,b)+';return {mDraw,mPaginate}')();
const imgs={front:{naturalWidth:100,naturalHeight:300},rear:{naturalWidth:100,naturalHeight:300},side:{naturalWidth:60,naturalHeight:300}};
out.forEach(o=>{
 calls.length=0;const pages=mod.mPaginate(rec,o.js.blocks);
 const m={dateText:o.date,duration:'55:49 active',sum:o.js.summary,est:o.est,ranked:o.js.ranked,pageNo:1,pageCount:pages.length};
 mod.mDraw(rec,m,pages[0],imgs);
 const texts=calls.filter(c=>c[0]==='fillText').map(c=>String(c[1][0]));
 ok(o.date+': page shows the master headings',['WORK OUT SUMMARY FOR','EXERCISES PERFORMED','MUSCLES WORKED','ESTIMATED 1RM (EPLEY) \u00B7 NOT TESTED','COMBINED TOTAL','MUSCLE GROUP'].every(t=>texts.includes(t)),texts.slice(0,20).join('|'));
 ok(o.date+': every exercise name and every muscle group is drawn',o.js.blocks.every(bk=>texts.some(t=>t.indexOf(bk.label.split(' ')[0])>=0))&&o.js.ranked.every(g=>texts.includes(g.label)),'');
 ok(o.date+': three anatomy figures are placed',calls.filter(c=>c[0]==='drawImage').length===3,calls.filter(c=>c[0]==='drawImage').length);
 const xs=calls.filter(c=>c[0]==='fillText').map(c=>c[1][1]),ys=calls.filter(c=>c[0]==='fillText').map(c=>c[1][2]);
 ok(o.date+': all text stays inside the 1100 x 850 page',xs.every(x=>x>=0&&x<=1100)&&ys.every(y=>y>=0&&y<=850),Math.max(...xs)+','+Math.max(...ys));
 ok(o.date+': colors are unique per muscle group',new Set(o.js.ranked.map(g=>g.color)).size===o.js.ranked.length);
});
fs.writeFileSync(path.join(__dirname,'report-check.json'),JSON.stringify(out,null,1));
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass)},null,1));
process.exit(R.some(r=>!r.pass)?1:0);
