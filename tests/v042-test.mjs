// Run: node v042-test.mjs (from the tests folder). 0.5.42: create exercises from imports, other names tied to exercises, unlinking, Settings card, skipped-day fixes.
import fs from "fs";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY="workout-platform-05-t14";
const clock={t:new Date(2026,11,14,19,30).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load({__prod:true,Date:mkDate(),__seed:seed||{}});
const base=mk(),WP=base.WP,S0=JSON.parse(base.store[KEY]);
const cl=()=>JSON.parse(JSON.stringify(S0));
const parsedFor=(date,name,n)=>{const sets=[];for(let i=1;i<=n;i++)sets.push({name:name,key:name.toLowerCase(),alias:false,exId:null,setNo:i,weight:50,reps:10,rir:2,side:null,warm:0});return {days:[{date:date,sets:sets}],unmatched:[{key:name.toLowerCase(),name:name,options:[],n:n}],skippedRows:0,sheetsUsed:1}};
// ---- fixes to skipped days ----
{const s=cl();ok("Dec 7 and Dec 8 (workouts logged) carry no skip; Dec 9, 10, 11 are skipped",(()=>{const a=WP.ensure(JSON.parse(JSON.stringify(Object.assign(cl(),{skips:[{date:"2026-12-07",reason:"x"},{date:"2026-12-08",reason:"x"},{date:"2026-12-09",reason:"skipped"}],fixV:0}))));const d=a.skips.map(k=>k.date).sort();return d.join()==="2026-12-09,2026-12-10,2026-12-11"})(),JSON.stringify(WP.ensure(cl()).skips));
 const e=WP.ensure(JSON.parse(JSON.stringify(Object.assign(cl(),{skips:[],fixV:42}))));ok("the one-time correction does not run twice",e.skips.length===0);}
{const s=cl();s.skips=[{date:"2026-12-03",reason:"x"}];s.fixV=42;const p=parsedFor("2026-12-03","Zzz Move",3);
 const t=WP.ensure(s);t.history=t.history.filter(h=>h.date!=="2026-12-03");const r=WP.applyHistoryImport(t,p,null,{"zzz move":"Barbell_Squat"},clock.t);
 ok("importing a workout for a date clears the skip on that date",r.added===1&&!t.skips.some(k=>k.date==="2026-12-03"));}
// ---- create from import ----
{const s=WP.ensure(cl());s.history=s.history.filter(h=>h.date!=="2026-12-03");const p=parsedFor("2026-12-03","Zzz Cable Rotation",4);
 const before=WP.mapCoverage(s).total;const r=WP.applyHistoryImport(s,p,null,{"zzz cable rotation":"__new"},clock.t);
 const ex=s.userEx&&Object.values(s.userEx).find(u=>u.name==="Zzz Cable Rotation");
 ok("choosing Add as a new exercise creates it in the library (no equipment, no muscles) and imports the sets",r.created===1&&r.added===1&&r.sets===4&&ex&&ex.equipment===""&&ex.muscles.length===0&&WP.exById(Object.keys(s.userEx)[0]),JSON.stringify(r));
 const h=s.history.find(x=>x.date==="2026-12-03");ok("the sets are logged under the new exercise",h.sets.every(x=>x.exId===ex.id));
 ok("a new exercise has no muscles, so it stays out of reports",WP.reportExcluded(s,ex.id));
 const m2=WP.parseHistorySheets([{name:"x",grid:[["Date","Exercise","Set","Load","Reps","Status"],["2026-12-04","Zzz Cable Rotation",1,"50 lb",10,"Completed"]]}]);
 ok("next time the name matches by itself (no prompt)",m2.days.length===1&&m2.days[0].sets[0].exId===ex.id&&m2.unmatched.length===0,JSON.stringify(m2.unmatched));}
// ---- alias tied to an existing exercise ----
{const s=WP.ensure(cl());s.history=s.history.filter(h=>h.date!=="2026-12-03");const p=parsedFor("2026-12-03","Zzz Back Squat Heavy",3);
 const r=WP.applyHistoryImport(s,p,null,{"zzz back squat heavy":"Barbell_Squat"},clock.t);
 ok("matching a name to an existing exercise ties the name to it",r.linked===1&&s.exAlias["zzz back squat heavy"].id==="Barbell_Squat"&&WP.aliasesOf(s,"Barbell_Squat").length===1&&WP.aliasesOf(s,"Barbell_Squat")[0].sets===3,JSON.stringify(WP.aliasesOf(s,"Barbell_Squat")));
 const up=WP.historyByExercise(s,"Barbell_Squat");ok("the history under that name counts as the exercise's history",up.some(x=>x.date==="2026-12-03"&&x.reps===10));
 const m2=WP.parseHistorySheets([{name:"x",grid:[["Date","Exercise","Set","Load","Reps","Status"],["2026-12-04","Zzz Back Squat Heavy",1,"50 lb",10,"Completed"]]}]);
 ok("the next import matches it automatically",m2.days[0].sets[0].exId==="Barbell_Squat"&&m2.days[0].sets[0].alias===true&&!m2.unmatched.length);
 ok("a name can be added by hand; a library name or a name tied elsewhere is refused",(()=>{WP.addAlias(s,"Barbell_Squat","Zzz Hand Added");let bad=0;try{WP.addAlias(s,"Barbell_Squat","Barbell Squat")}catch(e){bad++}try{WP.addAlias(s,"Barbell_Bench_Press_-_Medium_Grip","Zzz Hand Added")}catch(e){bad++}return bad===2&&WP.aliasesOf(s,"Barbell_Squat").length===2})());
 // unlink: move to a new exercise
 const n0=WP.historyByExercise(s,"Barbell_Squat").length;const u=WP.unlinkAlias(s,"zzz back squat heavy","move");
 const nw=WP.exById(u.dest);ok("Unlink > move: the 3 sets leave the squat and sit under a new exercise with that name; the name is no longer tied",u.moved===3&&nw.name==="Zzz Back Squat Heavy"&&WP.historyByExercise(s,"Barbell_Squat").length===n0-3&&WP.historyByExercise(s,u.dest).length===3&&!s.exAlias["zzz back squat heavy"],JSON.stringify(u));
 ok("the moved sets can be found again by name on the next import",WP.parseHistorySheets([{name:"x",grid:[["Date","Exercise","Set","Load","Reps","Status"],["2026-12-05","Zzz Back Squat Heavy",1,"50 lb",10,"Completed"]]}]).days[0].sets[0].exId===u.dest);
 // unlink: stop only
 const s2=WP.ensure(cl());s2.history=s2.history.filter(h=>h.date!=="2026-12-03");WP.applyHistoryImport(s2,parsedFor("2026-12-03","Zzz Alt Name",2),null,{"zzz alt name":"Barbell_Squat"},clock.t);
 const c0=WP.historyByExercise(s2,"Barbell_Squat").length;const u2=WP.unlinkAlias(s2,"zzz alt name","stop");
 ok("Unlink > stop matching: past sets stay on the exercise, future imports ask again",u2.moved===0&&WP.historyByExercise(s2,"Barbell_Squat").length===c0&&WP.parseHistorySheets([{name:"x",grid:[["Date","Exercise","Set","Load","Reps","Status"],["2026-12-06","Zzz Alt Name",1,"50 lb",10,"Completed"]]}]).unmatched.length===1);
 // unlink: move to another exercise
 const s3=WP.ensure(cl());s3.history=s3.history.filter(h=>h.date!=="2026-12-03");WP.applyHistoryImport(s3,parsedFor("2026-12-03","Zzz Third",2),null,{"zzz third":"Barbell_Squat"},clock.t);
 const u3=WP.unlinkAlias(s3,"zzz third","move","Barbell_Bench_Press_-_Medium_Grip");
 ok("Unlink > move to another exercise: the sets and the tie follow the exercise you chose",u3.moved===2&&s3.exAlias["zzz third"].id==="Barbell_Bench_Press_-_Medium_Grip"&&WP.historyByExercise(s3,"Barbell_Bench_Press_-_Medium_Grip").some(x=>x.date==="2026-12-03"));
 ok("sets without a workbook name cannot be moved",WP.aliasSetCount(WP.ensure(cl()),"nothing","Barbell_Squat")===0);}
// ---- master workbook import ----
{const s=WP.ensure(cl());const parsed={weeks:[{sheet:"WK05",days:[{date:"2026-12-21",wd:1,name:"Mon: Test",items:[{exId:null,alias:false,name:"Zzz Master Move",sets:3,min:8,max:10,weight:null,rest:90,warm:0,note:"",load:"",uni:false}]}]}],unmatched:[{key:"zzz master move",name:"Zzz Master Move",options:[],n:1}],sheetsUsed:1};
 const r=WP.applyMasterPlan(s,parsed,{"zzz master move":"__new"},clock.t);
 ok("plan update: Add as a new exercise creates it and puts it in the plan",r.created===1&&Object.values(s.userEx).some(u=>u.name==="Zzz Master Move")&&s.storedPlans.some(p=>p.weeks.some(w=>w.days.some(d=>d.items.some(i=>WP.exById(i.exId).name==="Zzz Master Move")))),JSON.stringify(r));
 const s2=WP.ensure(cl());const r2=WP.applyMasterPlan(s2,parsed,{"zzz master move":"Barbell_Squat"},clock.t);
 ok("plan update: matching it to an existing exercise ties the name",r2.linked===1&&s2.exAlias["zzz master move"].id==="Barbell_Squat");
 const s3=WP.ensure(cl());const r3=WP.applyMasterPlan(s3,parsed,{"zzz master move":"__skip"},clock.t);
 ok("plan update: Leave it out works (no error)",r3.weeks===1&&!s3.exAlias["zzz master move"]);}
// ---- screens ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"settings"});const m=U.main();const i1=m.indexOf("<h2>General</h2>"),i2=m.indexOf("<h2>Exercises</h2>"),i3=m.indexOf("<h2>Workout</h2>");
 ok("Settings has an Exercises section between General and Workout, and the button moved there",i1>=0&&i1<i2&&i2<i3&&m.slice(i1,i2).indexOf('data-s="exercises"')<0&&m.slice(i2,i3).indexOf('data-s="exercises"')>0,[i1,i2,i3]);
 U.click({a:"setsub",s:"exercises"});U.click({a:"exedit",id:"Barbell_Squat"});let h=U.main();ok("an exercise's edit screen has Also known as with an add box",/Also known as/.test(h)&&/id="exalias"/.test(h));
 U.el("#exalias").value="Zzz Screen Name";U.click({a:"aladd"});h=U.main();ok("adding a name lists it with an Unlink button",/Zzz Screen Name/.test(h)&&/data-a="alunlink"/.test(h),h.slice(-500));
 U.click({a:"alunlink",k:"zzz screen name"});h=U.main();ok("Unlink explains that no sets can be moved for a name added by hand",/No logged sets can be moved/.test(h)&&/Only stop matching/.test(h)&&!/data-m="move"/.test(h));
 U.click({a:"alunlinkgo",m:"stop"});ok("stop matching removes the name",!/Zzz Screen Name/.test(U.main()));
 const s=WP.ensure(cl());s.history=s.history.filter(x=>x.date!=="2026-12-03");WP.applyHistoryImport(s,parsedFor("2026-12-03","Zzz Ui Name",2),null,{"zzz ui name":"Barbell_Squat"},clock.t);
 const V=mk({[KEY]:JSON.stringify(s)});V.click({r:"settings"});V.click({a:"setsub",s:"exercises"});V.click({a:"exedit",id:"Barbell_Squat"});V.click({a:"alunlink",k:"zzz ui name"});h=V.main();
 ok("with logged sets the Unlink screen offers to move them",/2 logged sets came in under this name/.test(h)&&/data-m="move"/.test(h)&&/Or move them to another exercise/.test(h));
 V.click({a:"alunlinkgo",m:"move"});ok("moving shows a message and the name is gone",/Moved 2 sets to Zzz Ui Name/.test(V.main())&&!/data-a="alunlink"/.test(V.main()),V.main().slice(0,300));}
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"history"});U.click({a:"hview",v:"rep"});ok("the Reports calendar has no Gold days tip",!/Gold days/.test(U.main()));
 const s=cl();s.settings.clubPage=true;const V=mk({[KEY]:JSON.stringify(s)});V.click({r:"history"});V.click({a:"hview",v:"club"});ok("the 1000 lb Club page has no formula tip at the bottom",!/Same formula as your reports/.test(V.main())&&/1000 lb Club/.test(V.main()));
 const W=mk({[KEY]:JSON.stringify(cl())});W.click({r:"history"});W.click({a:"hview",v:"date"});const m=W.main();const days=[...m.matchAll(/data-d="(2026-12-\d\d)" class="([^"]*)"/g)].reduce((o,x)=>(o[x[1]]=x[2],o),{});
 ok("calendar: Dec 7 and 8 are workout days only; Dec 9, 10 and 11 are skipped",/\bw\b/.test(days["2026-12-07"])&&!/\bsk\b/.test(days["2026-12-07"])&&/\bw\b/.test(days["2026-12-08"])&&!/\bsk\b/.test(days["2026-12-08"])&&["09","10","11"].every(d=>!/\bw\b/.test(days["2026-12-"+d])),JSON.stringify(days));}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));process.exit(f.length?1:0);
