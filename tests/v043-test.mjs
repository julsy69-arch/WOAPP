// Run: node v043-test.mjs (from the tests folder). 0.5.43: warm-ups and stretches in the pool, sides (left/right) options, stretch timer, backup reminder settings.
import fs from "fs";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY="workout-platform-05-t14";
const clock={t:new Date(2026,11,14,19,30).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load({__prod:true,Date:mkDate(),__seed:seed||{}});
const base=mk(),WP=base.WP,S0=JSON.parse(base.store[KEY]);
const cl=()=>WP.ensure(JSON.parse(JSON.stringify(S0)));
const T0=clock.t;
// ---- pool ----
{const L=WP.LIBRARY,w=L.filter(e=>e.mobKind==="warmup"),s=L.filter(e=>e.mobKind==="stretch");
 ok("the 27 warm-ups and 21 stretches are in the exercise pool, flagged",w.length===27&&s.length===21,[w.length,s.length]);
 ok("every built-in stretch is timed, 30 seconds, 2 sets; 16 are left and right separately",s.every(e=>e.timedDefault===30&&e.defSets===2)&&s.filter(e=>e.sides==="sep").length===16,JSON.stringify(s.filter(e=>e.sides!=="sep").map(e=>e.id)));
 ok("they are found by search like any exercise",WP.searchEx("doorway chest").some(e=>e.id==="s_chest"));
 const c=WP.mapCoverage(cl());ok("the 907 stock exercises are still the ones covered by muscle maps",c.total===907&&c.unapproved===0);
 const st=cl();st.history.push({id:"rx",date:"2026-12-20",startedAt:T0,endedAt:T0+1,dayId:"x",sets:[{t:1,exId:"s_quad",kind:"work",setNo:1,weight:0,reps:1,u:"lb",rir:null,rirSource:"none"},{t:2,exId:"Barbell_Squat",kind:"work",setNo:1,weight:100,reps:5,u:"lb",rir:2,rirSource:"logged"}]});
 const pf=WP.reportPreflight(st,"rx");ok("a stretch in a workout is left out of the report with no issue",pf.exercises.every(e=>e.exId!=="s_quad")&&!pf.issues.length,JSON.stringify(pf.issues));
 const alt=WP.alternativesFor(st,"Barbell_Squat",{});ok("stretches and warm-ups are never offered as replacements",alt.same.concat(alt.related).every(x=>!/^(s|w)_/.test(x.id)));
 const spec=WP.mobSpec("s_quad");ok("the stretch runs 30 seconds, 2 sets, per side",spec.timed&&spec.secs===30&&spec.sets===2&&spec.perSide&&!spec.sideRest);}
// ---- form rules ----
{const s=cl(),W=WP;
 const bad=(f)=>{try{W.saveExercise(s,f);return false}catch(e){return e.message}};
 ok("a warm-up with no muscle is refused, with a reason",/warm-up needs at least 1 muscle/.test(bad({name:"Zz Warm",mob:"warmup",muscles:[]})));
 ok("a stretch with no muscle is refused",/stretch needs at least 1 muscle/.test(bad({name:"Zz Stretch",mob:"stretch",muscles:[]})));
 ok("ticking both boxes is refused",/not both/.test(bad({name:"Zz Both",mob:"stretch",warmupBox:true,stretchBox:true,muscles:["chest"]})));
 const id=W.saveExercise(s,{name:"Zz Neck Stretch",mob:"stretch",timed:true,secs:"30",sets:"2",sides:"sep",startRight:true,sideRest:false,muscles:["neck"]});
 const e=W.exById(id);ok("a stretch can be added: flagged, timed, per side, starts on the right",e.mobKind==="stretch"&&e.timedDefault===30&&e.sides==="sep"&&e.startRight===true&&W.mobById(id)&&W.mobById(id)[1]==="stretch");
 ok("it is left out of reports",W.reportExcluded(s,id));
 W.addItem(s,0,id);const it=s.plan.days[0].items.slice(-1)[0];ok("added to a plan it is a timed, left-and-right card that starts on the right",it.timedSec===30&&it.uni===true&&it.startRight===true&&!it.sideRest&&it.sets===2&&it.restSec===15,JSON.stringify(it));
 const sets=W.saveExercise(s,{name:"Zz Row Side",sides:"sep",sideRest:true,muscles:["lats"]});W.addItem(s,0,sets);const it2=s.plan.days[0].items.slice(-1)[0];
 ok("rest between sides carries to the plan card",it2.uni===true&&it2.sideRest===true&&!it2.startRight);
 const st=W.saveExercise(s,{id:"Barbell_Squat",name:"Barbell Squat",equipment:"Barbell",sides:"sep",startRight:true,muscles:["quadriceps","glutes"]});
 ok("a stock exercise can be set to left and right, and restored by editing it back",W.exById("Barbell_Squat").sides==="sep"&&W.exById("Barbell_Squat").startRight===true&&(()=>{W.saveExercise(s,{id:"Barbell_Squat",name:"Barbell Squat",equipment:"Barbell",sides:"both",muscles:["quadriceps","glutes"]});return W.exById("Barbell_Squat").startRight!==true&&!s.exEdit["Barbell_Squat"]})());
 const sq=W.saveExercise(s,{id:"s_chest",name:"Doorway chest stretch",equipment:"Bodyweight",timed:false,sets:"3",sides:"both",muscles:["chest"]});
 ok("a built-in stretch can be edited (untimed, 3 sets) and keeps its flag",W.exById("s_chest").timedDefault===undefined&&W.exById("s_chest").defSets===3&&W.exById("s_chest").mobKind==="stretch");
 ok("a built-in stretch cannot be left with no muscle",/at least 1 muscle/.test(bad({id:"s_chest",name:"Doorway chest stretch",muscles:[]})));
 const f=W.exerciseForm(cl(),"s_quad");ok("its form shows the muscles it is suggested for and its sides",f.mob==="stretch"&&f.sides==="sep"&&f.timed&&f.muscles.length>0&&f.builtinMob);
 const sug=W.mobilityPlan(Object.assign(cl(),{}),cl().plan.days[0].id);ok("suggestions still work",sug.stretch.length>0&&sug.warm.length>0);}
// ---- left and right in a workout ----
function sess(opts){const s=cl();const id=WP.saveExercise(s,{name:"Zz Side Test",sides:"sep",startRight:!!opts.right,sideRest:!!opts.rest,timed:!!opts.timed,secs:"30",equipment:"Bodyweight",muscles:["chest"]});
 s.plan.days[0].items=[];WP.addItem(s,0,id);s.plan.days[0].items[0].sets=2;if(!opts.timed){s.plan.days[0].items[0].reps=10;s.plan.days[0].items[0].weight=20}
 WP.startSession(s,s.plan.days[0].id,T0,s.gear.active);return {s,id}}
{let {s}=sess({timed:true});let t=T0+1000;WP.startTimed(s,t);let r1=WP.finishTimed(s,t+30000);
 ok("timed, no rest between sides: the right-side timer starts at once, with no rest",r1.side==="L"&&s.session.timer&&!s.session.restEnd,JSON.stringify([r1.side,!!s.session.timer,s.session.restEnd]));
 let r2=WP.finishTimed(s,t+60000);ok("after the second side the rest starts and the set counter moves on",r2.side==="R"&&!s.session.timer&&s.session.restEnd>0&&r2.setNo===1);
 s.session.restEnd=null;WP.startTimed(s,t+90000);const r3=WP.finishTimed(s,t+120000);ok("set 2 begins on the left again",r3.side==="L"&&r3.setNo===2&&s.session.timer);
 WP.finishTimed(s,t+150000);ok("the exercise is finished after set 2, right side",s.session.idx===1&&!s.session.timer);}
{let {s}=sess({timed:true,right:true});WP.startTimed(s,T0+1000);const a=WP.finishTimed(s,T0+31000),b=WP.finishTimed(s,T0+61000);ok("start on the right: right first, then left, then rest",a.side==="R"&&b.side==="L"&&s.session.restEnd>0);}
{let {s}=sess({timed:true,rest:true});WP.startTimed(s,T0+1000);const a=WP.finishTimed(s,T0+31000);ok("rest between sides: the rest starts after the first side and the timer waits",a.side==="L"&&!s.session.timer&&s.session.restEnd>0&&s.session.autoStart===true);}
{let {s}=sess({timed:false});const l=WP.logSet(s,{weight:20,reps:10,rirInput:"2",now:T0+1000});ok("reps, no rest between sides: logging the left side starts no rest and the next set is the right side",l.side==="L"&&!s.session.restEnd&&/right/.test(WP.guide(s).sub||WP.guide(s).text||""),JSON.stringify(WP.guide(s)).slice(0,300));
 const r=WP.logSet(s,{weight:20,reps:10,rirInput:"2",now:T0+60000});ok("logging the right side starts the rest",r.side==="R"&&s.session.restEnd>0);}
{let {s}=sess({timed:false,right:true,rest:true});const l=WP.logSet(s,{weight:20,reps:10,rirInput:"2",now:T0+1000});ok("start right + rest between sides: right first, rest after it",l.side==="R"&&s.session.restEnd>0);}
// ---- stretch timer ----
{const s=cl();s.plan.days[0].items=[];WP.addItem(s,0,"Barbell_Squat");WP.startSession(s,s.plan.days[0].id,T0,s.gear.active);s.session.mob={plan:null,warm:{},stretch:{},hide:{}};
 let t=T0;WP.mobStart(s,"stretch","s_quad",t);const ev=[];const step=(dt)=>{t+=dt;const e=WP.mobTick(s,t);if(e){ev.push(e.ev+(e.word?":"+e.word:""));if(e.ev==="switch"||e.ev==="nextset")WP.mobGo(s,t)}};
 step(30000);step(30000);step(30000);step(30000);
 ok("a per-side stretch: left, switch sides and wait for a tap, right, next set and wait, left, switch, right, then done (marked done)",ev.join()==="switch:right,nextset:left,switch:right,done",ev.join());
 ok("the stretch is checked off when its timer finishes",!!s.session.mob.stretch.s_quad&&!s.session.mobRun);
 {const q=cl();q.plan.days[0].items=[];WP.addItem(q,0,"Barbell_Squat");WP.startSession(q,q.plan.days[0].id,T0,q.gear.active);q.session.mob={plan:null,warm:{},stretch:{},hide:{}};WP.mobStart(q,"stretch","s_quad",T0);const e1=WP.mobTick(q,T0+30000);
  ok("after a side ends the timer waits for a tap: no further event however long it waits",e1.ev==="switch"&&q.session.mobRun.phase==="ready"&&WP.mobTick(q,T0+10*60000)===null&&q.session.mobRun.phase==="ready");
  ok("the next timer runs only after a tap, for the full time",(()=>{WP.mobGo(q,T0+60000);return q.session.mobRun.phase==="run"&&q.session.mobRun.end===T0+60000+30000})());
  ok("tapping start when nothing is waiting is refused",(()=>{try{WP.mobGo(q,T0+61000);return false}catch(e){return /Nothing is waiting/.test(e.message)}})());
  const z=cl();z.plan.days[0].items=[];WP.addItem(z,0,"Barbell_Squat");WP.startSession(z,z.plan.days[0].id,T0,z.gear.active);z.session.mob={plan:null,warm:{},stretch:{},hide:{}};z.session.mobRun={kind:"stretch",id:"s_quad",set:1,side:0,phase:"rest",after:"side",end:T0};const e2=WP.mobTick(z,T0+1);
  ok("a timer saved by 0.5.45 in its rest phase moves to a tap-to-start prompt",e2&&e2.ev==="switch"&&z.session.mobRun.phase==="ready"&&z.session.mobRun.side===1);}
}
{const s=cl();const id=WP.saveExercise(s,{name:"Zz Timer Stretch",mob:"stretch",timed:true,secs:"30",sets:"1",sides:"sep",startRight:true,sideRest:true,muscles:["lats"]});s.plan.days[0].items=[];WP.addItem(s,0,"Barbell_Squat");WP.startSession(s,s.plan.days[0].id,T0,s.gear.active);s.session.mob={plan:null,warm:{},stretch:{},hide:{}};
 WP.mobStart(s,"stretch",id,T0);const ev=[];let t=T0;[30000,30000].forEach(d=>{t+=d;const e=WP.mobTick(s,t);if(e){ev.push(e.ev+(e.word?":"+e.word:""));if(e.ev==="switch"||e.ev==="nextset")WP.mobGo(s,t)}});
 ok("your own stretch: starts right, then a switch prompt, then left, one set",ev.join()==="switch:left,done",ev.join());
 ok("a timer is refused for a stretch that is not timed",(()=>{try{WP.mobStart(s,"warmup","w_bwsquat",T0);return false}catch(e){return /not timed/.test(e.message)}})());}
// ---- backup reminder ----
{const s=cl();s.history=s.history.filter(h=>!h.imported);const day=86400000;s.settings.backupAt=T0-2*day;s.settings.backupSnooze=0;
 for(let i=0;i<4;i++)s.history.push({id:"b"+i,date:"2026-12-1"+i,startedAt:T0-day+i*1000,endedAt:T0-day+i*1000+500,dayId:"x",sets:[]});
 ok("4 new workouts in 2 days: no reminder (days only)",WP.backupDue(s,T0)===null);
 ok("after 7 days it appears",WP.backupDue(s,T0+6*day)&&WP.backupDue(s,T0+6*day).days===7);
 s.settings.backupDays=3;ok("the days setting changes when it appears",WP.backupDue(s,T0+1*day)&&!WP.backupDue(s,T0+0.5*day));
 s.settings.backupRemind=false;ok("with reminders off it never appears",WP.backupDue(s,T0+30*day)===null);}
{const s=cl();s.settings.backupAt=T0-30*86400000;s.history=s.history.filter(h=>!h.imported);s.history.push({id:"b1",date:"2026-12-14",startedAt:T0-1000,endedAt:T0,dayId:"x",sets:[]});const U=mk({[KEY]:JSON.stringify(s)});
 U.click({r:"now"});let m=U.main();ok("the reminder card has Ignore and the Settings checkbox",/data-a="backupignore"/.test(m)&&/id="bkoff"/.test(m)&&/Remind me tomorrow/.test(m),m.slice(0,200));
 U.click({a:"backupignore"});const t1=JSON.parse(U.store[KEY]);ok("Ignore hides it for the reminder period and leaves reminders on",!/data-a="backupignore"/.test(U.main())&&t1.settings.backupRemind!==false&&t1.settings.backupSnooze>T0+6*86400000);
 const V=mk({[KEY]:JSON.stringify(s)});V.click({r:"now"});V.el("#bkoff").checked=true;V.click({a:"backupignore"});const t2=JSON.parse(V.store[KEY]);ok("Ignore with the checkbox turns reminders off",t2.settings.backupRemind===false&&!/data-a="backupignore"/.test(V.main()));
 V.click({r:"settings"});V.click({a:"setsub",s:"backup"});let b=V.main();ok("Settings > Backup shows the reminder switch (off) and the days field",/id="bkremind"/.test(b)&&!/id="bkremind"[^>]*checked/.test(b)&&/id="bkdays"[^>]*value="7"/.test(b),b.slice(0,600));
 V.el("#bkremind").checked=true;V.change({id:"bkremind",type:"checkbox",checked:true});V.el("#bkdays").value="14";V.change({id:"bkdays",type:"number",value:"14"});const t3=JSON.parse(V.store[KEY]);ok("switching reminders on and setting 14 days is saved",t3.settings.backupRemind===true&&t3.settings.backupDays===14);
 V.el("#bkdays").value="99";V.change({id:"bkdays",type:"number",value:"99"});ok("a days value outside 1 to 60 is refused",JSON.parse(V.store[KEY]).settings.backupDays===14);}
// ---- screens ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"settings"});U.click({a:"setsub",s:"exercises"});U.click({a:"exnew"});const m=U.main();
 ok("Add an exercise has the warm-up and stretch boxes and sides, with seconds, sets, start right and rest between sides hidden until chosen",/id="exwarm"/.test(m)&&/id="exstretch"/.test(m)&&!/id="exsecs"/.test(m)&&!/id="exsets"/.test(m)&&/id="exsides"/.test(m)&&!/id="exright"/.test(m)&&!/id="exsiderest"/.test(m)&&/Both sides together/.test(m)&&/Left and right separately/.test(m)&&!/Stretches section/.test(m));
 U.el("#exname").value="Zz Screen Stretch";U.el("#exwarm").checked=false;U.el("#exstretch").checked=true;U.el("#extype").value="time";U.el("#exsecs").value="30";U.el("#exsets").value="2";U.el("#exsides").value="sep";U.el("#exright").checked=true;U.el("#exsiderest").checked=false;U.el("#exeq").value="";U.el("#exm0").value="";U.el("#exm1").value="";U.el("#exm2").value="";
 U.click({a:"exsave"});ok("saving a stretch with no muscle shows the reason, stays on the form and keeps what you typed",/needs at least 1 muscle/.test(U.main())&&/id="exname"[^>]*value="Zz Screen Stretch"/.test(U.main())&&/<option value="time" selected>/.test(U.main())&&/<option value="sep" selected>/.test(U.main()));
 U.el("#exm0").value="neck";U.click({a:"exsave"});const s=JSON.parse(U.store[KEY]),u=Object.values(s.userEx).find(x=>x.name==="Zz Screen Stretch");ok("with a muscle it saves as a timed, left-and-right stretch",u&&u.mob==="stretch"&&u.timed&&u.sides==="sep"&&u.startRight===true&&u.sideRest===false&&u.muscles[0]==="neck",JSON.stringify(u));}
{const s=cl();s.plan.days[0].items=[];WP.addItem(s,0,"Barbell_Squat");const U=mk({[KEY]:JSON.stringify(s)});U.click({r:"plan"});U.click({a:"plansub",s:"week"});U.click({a:"plancard",i:1});U.click({a:"editcard",di:0,ii:0});const m=U.main();
 ok("the plan card editor has Sides, and the two checkboxes only for left and right",/Sides<select/.test(m)&&/Both sides together/.test(m)&&!/Start on the right side/.test(m));
 const t=JSON.parse(U.store[KEY]);t.plan.days[0].items[0].uni=true;const V=mk({[KEY]:JSON.stringify(t)});V.click({r:"plan"});V.click({a:"plansub",s:"week"});V.click({a:"plancard",i:1});V.click({a:"editcard",di:0,ii:0});ok("with left and right separately, Start on the right side and Rest between sides appear",/Start on the right side/.test(V.main())&&/Rest between sides/.test(V.main()));}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));process.exit(f.length?1:0);
