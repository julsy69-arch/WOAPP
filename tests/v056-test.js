// Run: node v056-test.js (from the tests folder). 0.5.56 (web app only): edit a saved workout from Workouts by date.
const load=require('./load-app.js');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,24,10,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk0=(seed)=>load(Object.assign({__prod:true,Date:mkDate()},seed?{__seed:{[KEY]:JSON.stringify(seed)}}:{}));
function mk(seed){const B=mk0(seed),dirty={},oel=B.el,oclick=B.click;
 B.el=sel=>{const e=oel(sel);return new Proxy(e,{set(t,k,v){t[k]=v;if(k==='value')dirty[sel]=v;return true}})};
 B.click=a=>{const m=B.main()||'',re=/<input[^>]*?id="([^"]+)"[^>]*?value="([^"]*)"/g;let x;
  while((x=re.exec(m))){const sel='#'+x[1];oel(sel).value=(sel in dirty)?dirty[sel]:x[2].replace(/&amp;/g,'&')}
  Object.keys(dirty).forEach(k=>{oel(k).value=dirty[k]});
  oclick(a);Object.keys(dirty).forEach(k=>delete dirty[k])};
 return B}
const S=A=>JSON.parse(A.store[KEY]);
const T=(y,m,d,h,mi)=>new Date(y,m-1,d,h,mi).getTime();
const mkSet=(t,exId,no,w,r,extra)=>Object.assign({t,exId,kind:'work',setNo:no,weight:w,reps:r,u:'lb',lk:exId,rir:2,rirSource:'logged',restPlannedSec:90,restSinceLastSetSec:null},extra||{});
function base(){
 const b=S(mk());
 b.history=[
  {id:'s-old',date:'2026-12-14',startedAt:T(2026,12,14,9,0),endedAt:T(2026,12,14,10,0),dayId:'d1',title:'Push',notes:{},skipped:{},resets:[],
   sets:[mkSet(T(2026,12,14,9,5),BENCH,1,135,8),mkSet(T(2026,12,14,9,10),BENCH,2,135,8)]},
  {id:'s-new',date:'2026-12-21',startedAt:T(2026,12,21,9,0),endedAt:T(2026,12,21,10,0),dayId:'d1',title:'Push',notes:{[BENCH]:'felt heavy'},skipped:{},resets:[],
   sets:[mkSet(T(2026,12,21,9,5),BENCH,1,145,8),mkSet(T(2026,12,21,9,10),BENCH,2,145,7),mkSet(T(2026,12,21,9,20),OHP,1,85,10)]},
  {id:'s-oth',date:'2026-12-23',startedAt:T(2026,12,23,9,0),endedAt:T(2026,12,23,10,0),dayId:'d1',title:'Legs',notes:{},skipped:{},resets:[],
   sets:[mkSet(T(2026,12,23,9,5),SQUAT,1,185,5)]}];
 b.last={[BENCH]:{weight:145,reps:7,date:'s-new',rir:2},[OHP]:{weight:85,reps:10,date:'s-new',rir:2}};
 return b;
}
const BENCH='Barbell_Bench_Press_-_Medium_Grip',OHP='Barbell_Shoulder_Press',SQUAT='Barbell_Squat';
const B0=mk(base());
const ids=[BENCH,OHP,SQUAT];
const have=ids.map(i=>!!B0.WP.exById(i));
ok('test exercises exist',have.slice(0,3).every(Boolean),JSON.stringify(have));
const open=(B,d,sid)=>{B.click({r:'history'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d});B.click({a:'hedit',id:sid})};
ok('version is 0.5.56 or later',/Workout Platform 0\.5\.(5[6-9]|[6-9]\d)/.test(mk().html)&&/^0\.5\.\d+$/.test(mk().WP.VERSION));
{const B=mk(base());B.click({r:'history'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d:'2026-12-21'});
 ok('a saved workout shows an Edit this workout button',/data-a="hedit" data-id="s-new"/.test(B.main()),B.main().slice(0,300));
 B.click({a:'hedit',id:'s-new'});const m=B.main();
 ok('edit view: date box, weight and reps boxes for every set, add/replace/delete buttons',/id="hedate"[^>]*value="2026-12-21"/.test(m)&&/id="hew2"/.test(m)&&/id="her2"/.test(m)&&/data-a="heset"/.test(m)&&/data-a="herep"/.test(m)&&/data-a="hexdel"/.test(m)&&/data-a="hesave"/.test(m),m.slice(0,400));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hew0').value='150';B.el('#her1').value='9';B.click({a:'hesave'});
 ok('Save asks first and changes nothing yet',/Please confirm/.test(B.main())&&S(B).history[1].sets[0].weight===145&&S(B).history[1].sets[1].reps===7,B.main().slice(0,300));
 B.click({a:'askyes'});const s=S(B).history[1];
 ok('confirming saves the new weight and reps',s.sets[0].weight===150&&s.sets[1].reps===9&&s.sets[1].weight===145&&s.sets.length===3,JSON.stringify(s.sets.map(r=>[r.weight,r.reps])));
 ok('the edit window closes and the day still shows',!/id="hedate"/.test(B.main())&&/Saved changes/.test(B.main()));
 ok('estimated 1RM history uses the corrected sets',(()=>{const rows=B.WP.historyByExercise(S(B),BENCH);return rows.some(r=>r.date==='2026-12-21'&&Number(r.weight)===150)})());
 ok('next-time weight (last) follows the corrected latest workout',S(B).last[BENCH].weight===145&&S(B).last[BENCH].reps===9&&S(B).last[BENCH].date==='s-new',JSON.stringify(S(B).last[BENCH]));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'hesave'});B.click({a:'askyes'});
 ok('saving with no changes keeps weights exactly as they were',S(B).history[1].sets.map(r=>r.weight).join()==='145,145,85');}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hew0').value='999';B.click({a:'hecancel'});
 ok('Cancel changes nothing',S(B).history[1].sets[0].weight===145&&!/id="hedate"/.test(B.main()));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'heset',k:BENCH});
 ok('Add a set puts a new box after the exercise sets (nothing saved yet)',/id="hew3"/.test(B.main())&&S(B).history[1].sets.length===3);
 B.el('#hew2').value='145';B.el('#her2').value='6';B.click({a:'hesave'});B.click({a:'askyes'});
 const s=S(B).history[1].sets.filter(r=>r.exId===BENCH);
 ok('saving keeps the added set and numbers the sets 1, 2, 3',s.length===3&&s.map(r=>r.setNo).join()==='1,2,3'&&s[2].reps===6,JSON.stringify(s.map(r=>[r.setNo,r.weight,r.reps])));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'hesetdel',i:1});
 ok('Delete a set asks first',/Please confirm/.test(B.main())&&S(B).history[1].sets.length===3);
 B.click({a:'askyes'});B.click({a:'hesave'});B.click({a:'askyes'});
 const s=S(B).history[1].sets.filter(r=>r.exId===BENCH);
 ok('after deleting set 2 and saving, one bench set is left',s.length===1&&s[0].setNo===1,JSON.stringify(s));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'hesetdel',i:1});B.click({a:'askno'});
 ok('answering No keeps the set',S(B).history[1].sets.length===3&&/id="hew1"/.test(B.main()));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'herep',k:BENCH});
 ok('Replace opens a search box',/id="exres-hrep"/.test(B.main()));
 B.click({a:'hreppick',id:SQUAT});
 ok('the other exercise is already in this workout? no, so it swaps in the draft',S(B).history[1].sets[0].exId===BENCH);
 B.click({a:'hesave'});B.click({a:'askyes'});const s=S(B).history[1];
 ok('replacing keeps weights, reps and the number of sets and moves the note',s.sets.slice(0,2).every(r=>r.exId===SQUAT)&&s.sets[0].weight===145&&s.sets[1].reps===7&&s.sets.length===3&&s.notes[SQUAT]==='felt heavy'&&s.notes[BENCH]===undefined,JSON.stringify(s));
 ok('history by exercise now shows those sets under the new exercise',B.WP.historyByExercise(S(B),SQUAT).some(r=>r.date==='2026-12-21'&&Number(r.weight)===145));
 ok('the next-time weight for the old exercise returns to the earlier workout',S(B).last[BENCH]&&S(B).last[BENCH].date==='s-old'&&S(B).last[BENCH].weight===135,JSON.stringify(S(B).last[BENCH]));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'herep',k:BENCH});B.click({a:'hreppick',id:OHP});
 ok('replacing with an exercise already in the workout is refused',/already in this workout/.test(B.main())&&S(B).history[1].sets[0].exId===BENCH,B.main().slice(0,300));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'hexdel',k:OHP});
 ok('Delete exercise asks first',/Please confirm/.test(B.main())&&S(B).history[1].sets.length===3);
 B.click({a:'askyes'});B.click({a:'hesave'});B.click({a:'askyes'});
 ok('the exercise and its sets are gone after saving',S(B).history[1].sets.length===2&&!S(B).history[1].sets.some(r=>r.exId===OHP));
 ok('its next-time weight record is dropped',S(B).last[OHP]===undefined,JSON.stringify(S(B).last[OHP]));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.click({a:'hexdel',k:BENCH});B.click({a:'askyes'});B.click({a:'hexdel',k:OHP});B.click({a:'askyes'});B.click({a:'hesave'});
 ok('a workout cannot be saved with no sets left',/at least one set/.test(B.main())&&S(B).history[1].sets.length===3,B.main().slice(0,300));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hedate').value='2026-12-18';B.click({a:'hesave'});
 ok('moving to an empty day asks first',/Please confirm/.test(B.main())&&/Fri Dec 18/.test(B.main())&&!/already has/.test(B.main()),B.main().slice(0,400));
 B.click({a:'askyes'});const s=S(B).history[1];const dt=new Date(s.startedAt);
 ok('the workout moves: date, start and end keep their time of day',s.date==='2026-12-18'&&dt.getDate()===18&&dt.getHours()===9&&new Date(s.endedAt).getDate()===18&&new Date(s.sets[0].t).getDate()===18,JSON.stringify([s.date,dt.toString()]));
 ok('Workouts by date now shows it on the new day',/Fri Dec 18/.test(B.main()));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hedate').value='2026-12-23';B.click({a:'hesave'});
 ok('moving onto a day that has a workout says so and that nothing is overwritten',/Please confirm/.test(B.main())&&/already has a saved workout/.test(B.main())&&/overwritten or moved/.test(B.main()),B.main().slice(0,500));
 B.click({a:'askno'});
 ok('answering No leaves both workouts as they were',S(B).history[1].date==='2026-12-21'&&S(B).history[2].date==='2026-12-23'&&S(B).history.length===3);
 B.click({a:'hesave'});B.click({a:'askyes'});
 ok('answering Yes keeps both workouts, now on the same day',S(B).history.length===3&&S(B).history.filter(x=>x.date==='2026-12-23').length===2&&S(B).history[2].sets.length===1);}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hedate').value='2026-12-30';B.click({a:'hesave'});
 ok('a future date is refused and nothing changes',/future/.test(B.main())&&S(B).history[1].date==='2026-12-21',B.main().slice(0,300));}
{const B=mk(base());open(B,'2026-12-21','s-new');B.el('#hew0').value='abc';B.click({a:'hesave'});
 ok('a bad weight is refused with a message',/weight must be/.test(B.main())&&S(B).history[1].sets[0].weight===145,B.main().slice(0,300));}
{const b=base();b.settings.unit='kg';const B=mk(b);open(B,'2026-12-21','s-new');const m=B.main();
 ok('in kg the boxes show kg values',/id="hew0"[^>]*value="65\.77"/.test(m),m.slice(m.indexOf('id="hew0"')-20,m.indexOf('id="hew0"')+120));
 B.el('#hew0').value='70';B.click({a:'hesave'});B.click({a:'askyes'});const w=S(B).history[1].sets[0].weight;
 ok('a typed kg weight is stored in the unit the set was recorded in (lb)',Math.abs(w-154.32)<0.01,w);}
{const B=mk(base());open(B,'2026-12-14','s-old');B.el('#hew0').value='140';B.click({a:'hesave'});B.click({a:'askyes'});
 ok('editing an older workout does not change the next-time weight',S(B).last[BENCH].weight===145&&S(B).last[BENCH].date==='s-new');}
{const B=mk(base());B.click({r:'history'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d:'2026-12-21'});B.click({a:'hedit',id:'s-new'});B.click({a:'hview',v:'menu'});B.click({a:'hview',v:'date'});B.click({a:'calpick',k:'hist',d:'2026-12-21'});
 ok('leaving the page ends the edit',!/id="hedate"/.test(B.main())&&/data-a="hedit"/.test(B.main()));}
const passed=R.filter(x=>x.pass).length;
console.log(JSON.stringify({passed,total:R.length,failed:R.filter(x=>!x.pass)},null,1));
