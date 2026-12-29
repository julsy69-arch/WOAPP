// Run: node v057-test.js (from the tests folder). 0.5.57 (web app only): backup file name, lifetime totals, Google Sheets link, host hook for Health sync.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,29,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk0=(seed,extra)=>load(Object.assign({__prod:true,Date:mkDate()},extra||{},seed?{__seed:{[KEY]:JSON.stringify(seed)}}:{}));
function mk(seed,extra){const B=mk0(seed,extra),dirty={},oel=B.el,oclick=B.click;
 B.el=sel=>{const e=oel(sel);return new Proxy(e,{set(t,k,v){t[k]=v;if(k==='value')dirty[sel]=v;return true}})};
 B.click=a=>{const m=B.main()||'',re=/<input[^>]*?id="([^"]+)"[^>]*?value="([^"]*)"/g;let x;
  while((x=re.exec(m))){const sel='#'+x[1];oel(sel).value=(sel in dirty)?dirty[sel]:x[2].replace(/&amp;/g,'&')}
  Object.keys(dirty).forEach(k=>{oel(k).value=dirty[k]});
  oclick(a);Object.keys(dirty).forEach(k=>delete dirty[k])};
 return B}
const S=A=>JSON.parse(A.store[KEY]);
const T=(y,m,d,h,mi)=>new Date(y,m-1,d,h,mi).getTime();
const BENCH='Barbell_Bench_Press_-_Medium_Grip',OHP='Barbell_Shoulder_Press';
const mkSet=(t,exId,no,w,r,extra)=>Object.assign({t,exId,kind:'work',setNo:no,weight:w,reps:r,u:'lb',lk:exId,rir:2,rirSource:'logged',restPlannedSec:90,restSinceLastSetSec:null},extra||{});
function base(){
 const b=S(mk());
 b.history=[
  {id:'a',date:'2026-12-14',startedAt:T(2026,12,14,9,0),endedAt:T(2026,12,14,10,0),dayId:'d1',title:'Push',notes:{},skipped:{},resets:[],
   sets:[mkSet(1,BENCH,1,100,10,{kind:'warmup'}),mkSet(2,BENCH,1,135,8),mkSet(3,BENCH,2,135,8),mkSet(4,'Plank',1,0,0,{timed:true,secs:60})]},
  {id:'b',date:'2026-12-21',startedAt:T(2026,12,21,9,0),endedAt:T(2026,12,21,10,0),dayId:'d1',title:'Push',notes:{},skipped:{},resets:[],
   sets:[mkSet(5,OHP,1,50,10,{ea:true}),mkSet(6,OHP,2,60,5,{u:'kg'})]},
  {id:'c',date:'2026-12-22',startedAt:T(2026,12,22,9,0),sets:[]}];
 return b;
}
async function main(){
ok('version is 0.5.57 or later',/Workout Platform 0\.5\.(5[7-9]|[6-9]\d)/.test(mk().html)&&/^0\.5\.\d+$/.test(mk().WP.VERSION));
// ---- backup name
const dl=B=>Object.keys(B.els).filter(k=>/^new:a/.test(k)&&B.els[k].download).map(k=>B.els[k].download);
{const B=mk(base());B.click({r:'settings'});
 B.click({a:'export'});
 ok('first backup of the day is PLifts_MMDDYYYY.json',dl(B).join()==='PLifts_12292026.json',dl(B).join());
 B.click({a:'export'});B.click({a:'export'});
 ok('second backup the same day is _1, third is _2',dl(B).join()==='PLifts_12292026.json,PLifts_12292026_1.json,PLifts_12292026_2.json',dl(B).join());
 ok('the counter is saved with the settings',S(B).settings.backupSeq&&S(B).settings.backupSeq.n===2,JSON.stringify(S(B).settings.backupSeq));}
{const B=mk(base());B.click({r:'settings'});clock.t=new Date(2026,11,30,9,0).getTime();B.click({a:'export'});
 clock.t=new Date(2026,0,5,9,0).getTime();B.click({a:'export'});clock.t=new Date(2026,11,29,10,0).getTime();
 ok('a new day starts without a number and month and day have two digits',dl(B).join()==='PLifts_12302026.json,PLifts_01052026.json',dl(B).join());}
// ---- lifetime totals
{const B=mk(base()),t=B.WP.lifetimeTotals(S(B));
 ok('workouts count only saved workouts that have sets',t.workouts===2,JSON.stringify(t));
 ok('sets are working sets only (warm-up out, timed set counts)',t.sets===5,JSON.stringify(t));
 ok('reps are working sets only, timed sets add none',t.reps===8+8+10+5,JSON.stringify(t));
 const exp=135*8+135*8+50*10*2+Math.round(60*2.2046226218*5*100)/100*0;
 ok('total weight: weight x reps, per-hand counted twice, kg converted to lb',Math.abs(t.weight-Math.round(135*8*2+50*10*2+60*2.2046226218*5))<=1,JSON.stringify(t));
 ok('unit follows Settings',t.unit==='lb');}
{const b=base();b.settings.unit='kg';const B=mk(b),t=B.WP.lifetimeTotals(S(B));
 ok('in kg the total is shown in kg',t.unit==='kg'&&Math.abs(t.weight-Math.round(135*0.45359237*16+50*0.45359237*20+60*5))<=1,JSON.stringify(t));}
{const B=mk(base());B.click({r:'history'});
 ok('History has a Lifetime totals button',/data-a="hview" data-v="life"/.test(B.main()));
 B.click({a:'hview',v:'life'});const m=B.main();
 ok('the card shows the four numbers',/data-life="Workouts completed">2</.test(m)&&/data-life="Lifetime sets">5</.test(m)&&/data-life="Lifetime reps">31</.test(m)&&/data-life="Total weight lifted"/.test(m),m.slice(0,600));}
{const B=mk(base());B.click({r:'history'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d:'2026-12-21'});B.click({a:'hedit',id:'b'});
 B.el('#her0').value='20';B.click({a:'hesave'});B.click({a:'askyes'});
 ok('editing a past workout changes the lifetime totals',B.WP.lifetimeTotals(S(B)).reps===8+8+20+5,B.main().slice(0,300)+JSON.stringify(B.WP.lifetimeTotals(S(B))));}
// ---- host hook
{const b=base();b.body={log:[{d:'2026-12-27',w:180,steps:4000,src:'manual'},{d:'2026-12-28',w:181}],weeks:{},stepsOn:true,stepTarget:0};const B=mk(b);const P=B.win.PPApp;
 ok('the app exposes a neutral host hook',P&&typeof P.bodySync==='function'&&/^0\.5\.\d+$/.test(P.version())&&P.unit()==='lb');
 const rows=P.bodyRows();ok('bodyRows reports kilograms and the source',rows.length===2&&Math.abs(rows[0].kg-81.65)<0.01&&rows[0].src==='manual',JSON.stringify(rows));
 const n=P.bodySync([{d:'2026-12-27',kg:82.1,steps:9000},{d:'2026-12-29',kg:81.0}]);
 const L=S(B).body.log;
 ok('Health values replace the same day and add new days, converted to lb',n===2&&Math.abs(L.find(x=>x.d==='2026-12-27').w-180.99)<0.02&&L.find(x=>x.d==='2026-12-27').steps===9000&&Math.abs(L.find(x=>x.d==='2026-12-29').w-178.57)<0.02,JSON.stringify(L));
 ok('synced entries are marked as coming from Health',L.find(x=>x.d==='2026-12-27').src==='sync'&&L.find(x=>x.d==='2026-12-29').src==='sync');
 ok('zero steps and empty entries are ignored',P.bodySync([{d:'2026-12-26',steps:0},{d:'2026-12-25'}])===0&&!S(B).body.log.some(x=>x.d==='2026-12-26'));
 ok('future dates are refused quietly',P.bodySync([{d:'2027-01-05',kg:80}])===0);
 ok('sessions are listed for the heart rate page',P.sessions().length===3&&P.sessions()[0].id==='a');}
{const b=base();b.settings.unit='kg';b.body={log:[],weeks:{},stepsOn:false,stepTarget:0};const B=mk(b);B.win.PPApp.bodySync([{d:'2026-12-28',kg:80.4}]);
 ok('in kg the weight is stored as the same weight',Math.abs(S(B).body.log[0].w-177.25)<0.05&&B.WP.bodyDaily(S(B))[0].w===80.4,JSON.stringify(S(B).body.log));}
}
main().then(()=>{const passed=R.filter(x=>x.pass).length;console.log(JSON.stringify({passed,total:R.length,failed:R.filter(x=>!x.pass)},null,1))}).catch(e=>{console.log(JSON.stringify({passed:0,total:1,failed:[{name:'crash',detail:String(e&&e.stack||e)}]}))});
