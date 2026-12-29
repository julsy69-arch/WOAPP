const load=require('./load-app.js'),fs=require('fs'),path=require('path');
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,600)});
const KEY='workout-platform-05-t14';
const clock={t:new Date(2026,11,7,9,0).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load({__prod:true,Date:mkDate(),__seed:seed||{}});
const base=mk();const baseState=JSON.parse(base.store[KEY]);const WP=base.WP;
// ---------- A. timer in imports and plan editor ----------
{const A=mk();A.click({r:'plan'});A.click({a:'plansub',s:'load'});A.click({a:'plansub',s:'import'});
 const draft=[{source_file:'t.pdf',schema:'workout-draft/1',program:{},workouts:[{label:'Core day',subtitle:null,exercises:[
  {raw_row:'Plank | 3 | 30 - 60 Sec',name_as_written:'Plank',kind:'exercise',sets:{min:3,max:3},reps:null,flags:[],timed_sec:30,timed_hi:60},
  {raw_row:'Crunch | 3 | 15',name_as_written:'Ab Crunch',kind:'exercise',sets:{min:3,max:3},reps:{min:15,max:15},flags:[]}]}]}];
 const rv=WP.importReview(baseState,draft);const r0=rv.days[0].rows[0];
 ok('timed draft row is read as a timer, with sets and no missing-reps problem',r0.timedSec===30&&r0.sets.min===3&&r0.reps.min===1&&!r0.absent.reps&&!r0.flags.length&&/shortest time/.test(r0.timedNote||''),JSON.stringify(r0));
 ok('a normal row in the same draft is unaffected',!rv.days[0].rows[1].timedSec&&rv.days[0].rows[1].reps.min===15);
 A.el('#imptext').value=JSON.stringify(draft);A.click({a:'impreview'});const m=A.main();
 ok('review card shows the time ("30 sec each (timed)") and a Timer box with seconds input',/3 sets \u00d7 30 sec each \(timed\)/.test(m)&&/class="timersec"/.test(m)&&/data-f="impsec:0\.0"/.test(m),m.slice(m.indexOf('rvday'),m.indexOf('rvday')+900));
 A.el('#x').value='';A.change({dataset:{f:'impsec:0.0'},id:'',value:'45'});
 const m2=A.main();ok('changing the seconds on the review card updates the card',/45 sec each \(timed\)/.test(m2)&&/value="45"/.test(m2),m2.slice(m2.indexOf('Timer'),m2.indexOf('Timer')+300));
 A.change({dataset:{f:'impsec:0.0'},id:'',value:'3'});ok('an invalid time (3 sec) is refused with a message and the old value stays',/5 to 3600/.test(A.main())&&/45 sec each/.test(A.main()));
 const items=(()=>{const st=JSON.parse(JSON.stringify(baseState));const rv2=WP.importReview(st,draft);rv2.days[0].rows.forEach(r=>{if(!r.exId){const o=r.options[0];if(o)WP.importPick(st,rv2,0,rv2.days[0].rows.indexOf(r),o.id)}});WP.importConfirmDefaults(rv2);
  const free=WP.freeWeekdays(st);if(!free.length){st.plan.week=[null,null,null,null,null,null,null]}
  const res=WP.approveImport(st,rv2,clock.t);const day=st.plan.days.find(d=>d.id===res.days[0].id);return day.items})();
 ok('approved plan item is a timed exercise (timedSec 30, reps 1, no warm-up or RIR)',items[0].timedSec===30&&items[0].sets===3&&items[0].reps===1&&items[0].warmup===false&&items[0].rir===undefined&&!items[1].timedSec,JSON.stringify(items));
}
{const U=mk();U.click({r:'plan'}); // open first exercise card
 U.click({a:'plancard',i:'1'});U.click({a:'editcard',di:'0',ii:'0'});const e=U.main();ok('the exercise card has a Timed set checkbox and no Timer section',/data-f="it:0\.0\.timedOn"/.test(e)&&!/<b>Timer<\/b>/.test(e),e.slice(0,200));}
// ---------- B. condensed history ----------
const st0=JSON.parse(JSON.stringify(baseState));const imp=st0.history.filter(h=>h.imported);
const ch=WP.condensedHistory(st0);
ok('condensed list has one card per saved workout, newest first',ch.length===st0.history.length&&ch.every((w,i)=>i===0||ch[i-1].startedAt>=w.startedAt),ch.length+' vs '+st0.history.length);
ok('every card has a title, a date and only working sets (no warm-ups)',ch.every(w=>w.title&&w.date&&w.exercises.every(e=>e.sets.length>0)));
const mkSess=(sets)=>({id:'t1',date:'2026-12-14',startedAt:new Date(2026,11,14,8,24).getTime(),endedAt:new Date(2026,11,14,9,24).getTime(),dayId:'zz',sets,notes:{'Barbell_Bench_Press_-_Medium_Grip':'felt heavy'},skipped:{}});
const sX=JSON.parse(JSON.stringify(baseState));const bid='Barbell_Bench_Press_-_Medium_Grip',oid=sX.plan.days[0].items[1].exId;
const S=(ex,no,w,r,extra)=>Object.assign({exId:ex,kind:'work',setNo:no,weight:w,reps:r,rir:1,rirSource:'logged',unit:'lb',t:no},extra||{});
sX.history=[mkSess([S(bid,1,190,5),S(bid,2,190,3),S(bid,3,190,5,{failure:true}),S(bid,4,190,17),S(oid,1,90,12),S(oid,2,90,12),S(oid,3,90,12),S(oid,4,90,12),{exId:oid,kind:'warmup',setNo:1,weight:45,reps:10,unit:'lb',t:0}])];
const c1=WP.condensedHistory(sX)[0],eb=c1.exercises.find(e=>e.exId===bid),eo=c1.exercises.find(e=>e.exId===oid);
ok('uniform sets summarise as sets \u00d7 reps and weight ("4\u00d712 90lb")',eo.summary==='4\u00d712 90lb',eo.summary);
ok('mixed sets summarise as the best set (heaviest, then most reps): "17\u00d7190lb"',eb.summary==='17\u00d7190lb',eb.summary);
ok('badges are one per working set, in order, warm-up left out',eb.sets.map(x=>x.n).join()==='5,3,5,17'&&eo.sets.length===4);
ok('a failed set gets the lighter badge',eb.sets[2].lite===true&&eb.sets[0].lite===false);
sX.history[0].sets.push(S(oid,5,0,45,{timed:true,secs:45}),S(oid,6,0,45,{timed:true,secs:45}));
const eo2=WP.condensedHistory(sX)[0].exercises.find(e=>e.exId===oid);ok('timed sets show seconds on their badges',eo2.sets.filter(x=>x.timed).map(x=>x.n).join()==='45,45');
{const U=mk({[KEY]:JSON.stringify(sX)});U.click({r:'history'});const m0=U.main();ok('History menu has a Condensed log button',/data-v="cond"/.test(m0));
 U.click({a:'hview',v:'cond'});U.el('#cnddate').value='2026-12-14';U.click({a:'cnddate'});const m=U.main();
 ok('condensed card shows header, exercise rows with summaries and badges',/class="cnd"/.test(m)&&/class="cndh"/.test(m)&&/17\u00d7190lb/.test(m)&&/class="cb lite"/.test(m)&&(m.match(/class="cndx"/g)||[]).length>=2,m.slice(0,300));
 ok('the card header is not tappable (no action on the header)',!/class="cndh"[^>]*data-a/.test(m)&&!/<div class="cnd" data-a/.test(m));
 U.click({a:'cndpick',sid:'t1',key:bid});const d=U.main();
 ok('tapping an exercise opens only that exercise (all its sets, planned vs done, 1RM that day, note)',/Barbell Bench Press/.test(d)&&/<table>/.test(d)&&(d.match(/<tr><td>/g)||[]).length===4&&!new RegExp(WP.exById(oid).name).test(d.replace(/Barbell Bench Press/g,''))&&/Estimated 1RM that day/.test(d)&&/felt heavy/.test(d),d.slice(0,600));
 U.click({a:'cndback'});ok('back returns to the condensed log',/class="cnd"/.test(U.main())&&!/Estimated 1RM that day/.test(U.main()));
 const U2=mk();U2.click({r:'history'});U2.click({a:'hview',v:'cond'});const mm=U2.main();ok('long histories show only the latest day by default (one card per workout that day)',(mm.match(/class="cnd"/g)||[]).length===st0.history.filter(h=>(h.date||'')===ch[0].date).length&&/id="cnddate"/.test(mm),(mm.match(/class="cnd"/g)||[]).length);
 U2.click({a:'cndprev'});ok('the earlier-day arrow moves to the previous day with a workout and shows only that day',(()=>{const m=U2.main();return /class="cnd"/.test(m)&&m.indexOf('value="'+ch[0].date+'"')<0})());}
// ---------- C. 1000 lb club ----------
{const c=WP.clubStatus(st0);const best={};
 for(const [id,ids] of [['squat',['Barbell_Squat']],['bench',['Barbell_Bench_Press_-_Medium_Grip']],['deadlift',['Barbell_Deadlift']]]){let b=null;for(const h of st0.history)for(const r of h.sets||[]){if(r.kind!=='work'||r.alt||r.timed||ids.indexOf(r.exId)<0||!(r.reps>0)||!(r.weight>0))continue;const w=r.unit==='kg'?r.weight*2.2046226218:r.weight,e=w*(1+r.reps/30);if(!b||e>b)b=e}best[id]=b==null?null:Math.round(b)}
 ok('club lifts use the report formula exactly (independent recalculation matches)',c.lifts.every(l=>l.e1rm===best[l.id]),JSON.stringify([c.lifts.map(l=>[l.id,l.e1rm]),best]));
 ok('club total is the sum of the three rounded estimates',c.total===c.lifts.reduce((a,l)=>a+(l.e1rm||0),0)&&c.target===1000);
 const rp=WP.reportPreflight(st0,imp.slice(-1)[0].id);const me=WP.masterEst1RM(st0,rp);
 ok('club equals the report master estimate for the latest imported day (same function result, all three lifts)',me.squat_lb===c.lifts[0].e1rm&&me.bench_lb===c.lifts[1].e1rm&&me.deadlift_lb===c.lifts[2].e1rm,JSON.stringify([me.squat_lb,me.bench_lb,me.deadlift_lb,c.lifts.map(l=>l.e1rm)]));
}
{const s2=JSON.parse(JSON.stringify(baseState));const dl='Barbell_Deadlift',sq='Barbell_Squat',bp='Barbell_Bench_Press_-_Medium_Grip';
 s2.history=[{id:'a',date:'2026-12-01',startedAt:new Date(2026,11,1,9).getTime(),dayId:'x',sets:[S(sq,1,300,5),S(bp,1,200,5)]},{id:'b',date:'2026-12-05',startedAt:new Date(2026,11,5,9).getTime(),dayId:'x',sets:[S(dl,1,400,3)]},{id:'c',date:'2026-12-09',startedAt:new Date(2026,11,9,9).getTime(),dayId:'x',sets:[S(dl,1,400,3,{alt:'Trap bar'})]}];
 const c=WP.clubStatus(s2);ok('club: 300x5, 200x5 and 400x3 give 350 + 233 + 440 = 1023 and first reached on 2026-12-05',c.total===1023&&c.reached&&c.reachedDate==='2026-12-05'&&c.lifts[0].e1rm===350&&c.lifts[1].e1rm===233&&c.lifts[2].e1rm===440,JSON.stringify(c));
 s2.history.pop();s2.history.pop();const c2=WP.clubStatus(s2);ok('club: missing a lift means not reached, partial total only',!c2.haveAll&&!c2.reached&&c2.total===583);
 const U=mk({[KEY]:JSON.stringify(s2)});U.click({r:'history'});ok('club page is off by default: no menu button, no club text anywhere in History',!/1000 lb Club/.test(U.main()));
 U.click({r:'settings'});ok('Settings has the switch, off by default',/id="clubon"/.test(U.main())&&!/id="clubon"[^>]*checked/.test(U.main()));
 U.el('#clubon').checked=true;U.change({id:'clubon',type:'checkbox',checked:true});ok('switching it on is saved',JSON.parse(U.store[KEY]).settings.clubPage===true);
 U.click({r:'history'});ok('History menu now has the 1000 lb Club button',/data-v="club"/.test(U.main()));
 U.click({a:'hview',v:'club'});const m=U.main();ok('club page shows total, progress bar, three lifts with source sets, and no tip at the bottom',/583 lb/.test(m)&&/class="clubbar"/.test(m)&&/Squat/.test(m)&&/300 lb \u00d7 5/.test(m)&&/No logged sets yet/.test(m)&&!/Same formula as your reports/.test(m),m.slice(0,500));
 U.el('#clubon').checked=false;U.click({r:'settings'});U.el('#clubon').checked=false;U.change({id:'clubon',type:'checkbox',checked:false});U.click({r:'history'});ok('switching it off hides the page again and keeps the lift data',!/1000 lb Club/.test(U.main())&&JSON.parse(U.store[KEY]).history.length===1);
 const bk=WP.parseBackup(WP.exportBackup(JSON.parse(U.store[KEY]),clock.t));ok('the setting travels in a backup',bk.settings.clubPage===false);
}
// ---------- D. all exercises page ----------
{const seed=JSON.parse(JSON.stringify(baseState));const U=mk({[KEY]:JSON.stringify(seed)});
 U.click({r:'now'});U.click({a:'start',id:(U.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1]});
 ok('live workout has an All exercises button',/data-a="allex"/.test(U.main()));
 const idx0=JSON.parse(U.store[KEY]).session.idx;U.click({a:'allex'});const m=U.main();
 const day=WP.allExercisesToday(JSON.parse(U.store[KEY]));
 ok('the page lists every exercise of the workout in plan order with plan, progress and 1RM estimate',day.length>=3&&(m.match(/class="allx"/g)||[]).length===day.length&&/Est\. 1RM/.test(m)&&/sets$|sets</.test(m),m.slice(0,400));
 ok('estimates use the report formula on the best logged set (checked against an independent calculation)',day.filter(x=>x.est).every(x=>{const st=JSON.parse(U.store[KEY]);let b=0;for(const h of st.history)for(const r of h.sets||[]){if(r.exId===x.exId&&r.kind==='work'&&!r.alt&&!r.timed&&r.reps>0&&r.weight>0){const w=r.unit==='kg'?r.weight*2.2046226218:r.weight;b=Math.max(b,w*(1+r.reps/30))}}return Math.abs(x.est.value-Math.round(b))<=1}),JSON.stringify(day.slice(0,3)));
 ok('the page has a search box',/data-f="allexq"/.test(m)&&/id="allexlist"/.test(m));
 U.click({a:'allexclose'});ok('Back to workout returns to the same place in the workout (nothing changed)',JSON.parse(U.store[KEY]).session.idx===idx0&&/(Exercise|Warm-up item) \d+ of/.test(U.main()));
 U.click({a:'allex'});U.click({a:'resetday'});
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
