// Run: node v041-test.mjs (from the tests folder). 0.5.41: date choosers and calendars, locked muscle maps, your own exercises, week browsing, no empty workouts.
import fs from "fs";import path from "path";import {fileURLToPath} from "url";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY="workout-platform-05-t14";
const clock={t:new Date(2026,11,14,19,30).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load({__prod:true,Date:mkDate(),__seed:seed||{}});
const base=mk(),WP=base.WP,S0=JSON.parse(base.store[KEY]);
const cl=()=>JSON.parse(JSON.stringify(S0));
// ---- condensed: date box only ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"history"});U.click({a:"hview",v:"cond"});const m=U.main();
 ok("condensed log has the date box and no arrow or Latest buttons",/id="cnddate"/.test(m)&&!/data-a="cnd(prev|next|latest)"/.test(m)&&!/Latest day/.test(m),m.slice(0,400));}
// ---- workouts by date: calendar ----
{const s=cl();s.skips=[{date:"2026-12-10",reason:"recovery"}];const U=mk({[KEY]:JSON.stringify(s)});U.click({r:"history"});U.click({a:"hview",v:"date"});let m=U.main();
 ok("Workouts by date shows a calendar (not a list of dates) for the month of the latest workout",/class="cal"/.test(m)&&/December 2026/.test(m)&&!/data-a="hpickdate"/.test(m),m.slice(0,300));
 const days=[...m.matchAll(/data-d="(2026-12-\d\d)" class="([^"]*)"/g)].reduce((o,x)=>(o[x[1]]=x[2],o),{});
 ok("workout days (Dec 7, 8, 14) are gold; Dec 9 (no workout) is plain; Dec 10 (skipped) has the skipped look",/\bw\b/.test(days["2026-12-07"])&&/\bw\b/.test(days["2026-12-08"])&&/\bw\b/.test(days["2026-12-14"])&&!/\bw\b/.test(days["2026-12-09"])&&/\bsk\b/.test(days["2026-12-10"])&&!/\bw\b/.test(days["2026-12-10"]),JSON.stringify(days));
 ok("the latest day opens first, with only that day's workout shown",/Lower fatigue deload|Barbell Squat|Barbell Back Squat/i.test(m)&&(m.match(/<h3>Mon Dec 14|<h3>[A-Za-z]{3} Dec 14/g)||[]).length===1&&!/<h3>[A-Za-z]{3} Dec 8</.test(m));
 U.click({a:"calpick",k:"hist",d:"2026-12-08"});m=U.main();ok("tapping Dec 8 shows only Dec 8",/<h3>[A-Za-z]{3} Dec 8</.test(m)&&!/<h3>[A-Za-z]{3} Dec 14</.test(m)&&/Bench/.test(m));
 U.click({a:"calpick",k:"hist",d:"2026-12-09"});m=U.main();ok("a day with no workout says so",/No workout is saved on/.test(m)&&!/<h3>[A-Za-z]{3} Dec 8</.test(m));
 U.click({a:"calpick",k:"hist",d:"2026-12-10"});ok("a skipped day shows the reason",/Skipped or dropped: recovery/.test(U.main()));
 U.click({a:"calmonth",k:"hist",dir:"-1"});m=U.main();ok("the month arrows move the calendar (November 2026)",/November 2026/.test(m)&&/data-d="2026-11-16" class="w/.test(m));}
// ---- reports: calendar, no muscle maps ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"history"});U.click({a:"hview",v:"rep"});let m=U.main();
 ok("Reports shows the calendar with gold report days, and no Muscle maps button or file chooser",/class="cal"/.test(m)&&/data-d="2026-12-14" class="w/.test(m)&&!/Muscle maps/.test(m)&&!/mapfile/.test(m)&&!/data-a="rpick"/.test(m),m.slice(0,300));
 U.click({a:"calpick",k:"rep",d:"2026-12-14"});m=U.main();ok("tapping a gold day opens that day's report check",/Exercises/.test(m)&&/data-a="rgen"/.test(m)&&/All dates/.test(m));
 U.click({a:"rpick",id:""});U.click({a:"calpick",k:"rep",d:"2026-12-12"});ok("a day with no workout says so",/no workout to build a report from/.test(U.main()));}
// ---- exercise screen buttons ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"history"});U.click({a:"hview",v:"ex"});U.click({a:"hpickex",id:"Barbell_Squat"});const m=U.main();
 ok("Choose another exercise is the gold (big) button and Archive is the plain dark button",/<button class="big" data-a="hpickex" data-id="">Choose another exercise/.test(m)&&/<button data-a="archive"/.test(m)&&!/class="big" data-a="archive"/.test(m),m.slice(0,500));}
// ---- muscle maps locked ----
{ok("loading a muscle map file is refused: maps are built in",(()=>{try{WP.loadMaps(cl(),"[]",1);return false}catch(e){return /cannot be changed/.test(e.message)}})());
 const s=cl();s.maps={source:"x",loaded:1,total:1,kept:1,entries:{Barbell_Squat:{status:"CONFIRMED",primary:["calves"],secondary:[],sources:3}}};
 const U=mk({[KEY]:JSON.stringify(s)});U.click({a:"refresh"});const t=JSON.parse(U.store[KEY]);
 ok("a map file saved on the phone is dropped and ignored: squat is still quadriceps",t.maps===undefined&&U.WP.mapFor(t,"Barbell_Squat").primary.join()==="quadriceps,glutes"&&U.WP.mapFor(t,"Barbell_Squat").source==="reviewed",JSON.stringify(U.WP.mapFor(t,"Barbell_Squat")));
 ok("all 907 stock exercises are still covered and approved",WP.mapCoverage(cl()).total===907&&WP.mapCoverage(cl()).unapproved===0);}
// ---- your own exercises (core) ----
{const s=cl(),W=WP;
 const id=W.saveExercise(s,{name:"Zercher Squat",equipment:"Barbell",timed:false,muscles:["quadriceps","glutes"]});
 ok("a new exercise is added to the library with its equipment and muscles",W.exById(id)&&W.exById(id).name==="Zercher Squat"&&W.exById(id).equipment==="Barbell"&&W.mapFor(s,id).primary.join()==="quadriceps,glutes"&&W.mapFor(s,id).source==="user",id);
 ok("more than 3 muscles, a duplicate name and an unknown equipment are refused",["muscles","name","equipment"].every(k=>{try{W.saveExercise(cl(),k==="muscles"?{name:"A1",muscles:["chest","lats","glutes","calves"]}:k==="name"?{name:"barbell squat",muscles:["chest"]}:{name:"A2",equipment:"Rocket",muscles:["chest"]});return false}catch(e){return true}}));
 const sess=(ex)=>({id:"r1",date:"2026-12-20",startedAt:clock.t,endedAt:clock.t+3600000,dayId:"x",sets:[{t:1,exId:ex,kind:"work",setNo:1,weight:100,reps:5,u:"lb",rir:2,rirSource:"logged"},{t:2,exId:"Barbell_Squat",kind:"work",setNo:1,weight:100,reps:5,u:"lb",rir:2,rirSource:"logged"}]});
 s.history.push(sess(id));let pf=W.reportPreflight(s,"r1");
 ok("a report includes the new exercise, mapped from your muscles",pf.exercises.length===2&&pf.exercises.some(e=>e.exId===id&&e.map&&e.map.primary.length===2),JSON.stringify(pf.exercises.map(e=>[e.exId,!!e.map])));
 const id2=W.saveExercise(s,{name:"Mystery Move",equipment:"Dumbbell",muscles:[]});
 s.history[s.history.length-1].sets.push({t:3,exId:id2,kind:"work",setNo:1,weight:20,reps:10,u:"lb",rir:2,rirSource:"logged"});pf=W.reportPreflight(s,"r1");
 ok("an exercise with no muscles is left out of the report (no issue raised)",pf.exercises.every(e=>e.exId!==id2)&&!pf.issues.some(i=>/Mystery/.test(i.exercise)),JSON.stringify(pf.issues));
 const id3=W.saveExercise(s,{name:"Squat",equipment:"",muscles:["quadriceps"]}),id4=W.saveExercise(s,{name:"Squat (home)",equipment:"Bodyweight",muscles:["quadriceps"]});
 s.gear.locations.find(l=>l.id==="home").items=s.gear.locations.find(l=>l.id==="home").items;
 const alt=W.alternativesFor(s,"Barbell_Squat",{}),all=alt.same.concat(alt.related).map(x=>x.id);
 ok("an exercise with no equipment is never suggested as a replacement; the same one with equipment can be",all.indexOf(id3)<0&&all.indexOf(id4)>=0,JSON.stringify(all.slice(0,12)));
 const idT=W.saveExercise(s,{name:"Wall Sit Hold",equipment:"Bodyweight",timed:true,muscles:["quadriceps"]});W.addItem(s,0,idT);const it=s.plan.days[0].items.slice(-1)[0];
 ok("a timed exercise is added to a plan as a timed exercise (30 sec to start)",it.timedSec===30&&it.reps===1,JSON.stringify(it));
 ok("an exercise used in the plan cannot be deleted; an unused one can",(()=>{try{W.deleteUserExercise(s,idT);return false}catch(e){}const idU=W.saveExercise(s,{name:"Unused One",equipment:"Dumbbell",muscles:["chest"]});W.deleteUserExercise(s,idU);return !W.exById(idU)&&!s.userEx[idU]})());
 // stock edit
 const e0=W.exById("Barbell_Squat");const origName=e0.name;
 W.saveExercise(s,{id:"Barbell_Squat",name:"Back Squat (mine)",equipment:"Barbell",timed:false,muscles:["glutes","hamstrings"]});
 ok("editing a stock exercise changes its name and muscles; the built-in map table is untouched",W.exById("Barbell_Squat").name==="Back Squat (mine)"&&W.mapFor(s,"Barbell_Squat").primary.join()==="glutes,hamstrings"&&W.mapFor(cl(),"Barbell_Squat").primary.join()==="quadriceps,glutes",JSON.stringify(W.mapFor(s,"Barbell_Squat")));
 ok("it appears in the edited list and is searchable by its new name",W.editedStock(s).indexOf("Barbell_Squat")>=0&&W.searchEx("back squat mine").some(e=>e.id==="Barbell_Squat"));
 W.restoreMuscles(s,"Barbell_Squat");
 ok("Restore puts back only the muscle map: name stays, map is the built-in quadriceps and glutes again",W.mapFor(s,"Barbell_Squat").primary.join()==="quadriceps,glutes"&&W.exById("Barbell_Squat").name==="Back Squat (mine)"&&W.editedStock(s).indexOf("Barbell_Squat")>=0);
 W.saveExercise(s,{id:"Barbell_Squat",name:"Back Squat (mine)",equipment:"Barbell",muscles:["glutes"]});W.saveExercise(s,{id:"Barbell_Bench_Press_-_Medium_Grip",name:"Barbell Bench Press - Medium Grip",equipment:"Barbell",muscles:["lats"]});
 const n=W.restoreAllMuscles(s);
 ok("Restore all puts back muscle maps of "+n+" stock exercises and never touches the exercises you created",n===2&&W.mapFor(s,"Barbell_Bench_Press_-_Medium_Grip").primary.join()!=="lats"&&!!s.userEx[id]&&W.exById(id).name==="Zercher Squat");
 // stock with empty muscles excluded from the report
 W.saveExercise(s,{id:"Barbell_Squat",name:"Back Squat (mine)",equipment:"Barbell",muscles:[]});s.history[s.history.length-1].sets.push({t:9,exId:"Barbell_Squat",kind:"work",setNo:2,weight:100,reps:5,u:"lb",rir:2,rirSource:"logged"});
 ok("a stock exercise with its muscles cleared is left out of reports too",W.reportPreflight(s,"r1").exercises.every(e=>e.exId!=="Barbell_Squat"));
 // persistence
 const U=mk({[KEY]:JSON.stringify(s)});ok("after the app reloads the saved exercises and edits are still applied",U.WP.exById(id)&&U.WP.exById(id).name==="Zercher Squat"&&U.WP.exById("Barbell_Squat").name==="Back Squat (mine)");
 const bk=WP.parseBackup(WP.exportBackup(s,clock.t));ok("they travel in a backup",bk.userEx[id]&&bk.exEdit["Barbell_Squat"]);
}
// ---- exercises in Settings (screen) ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"settings"});ok("Settings has an Exercises button",/data-s="exercises"/.test(U.main()));
 U.click({a:"setsub",s:"exercises"});ok("the page offers Add an exercise and a search for stock exercises",/data-a="exnew"/.test(U.main())&&/Find an exercise to edit/.test(U.main()));
 U.click({a:"exnew"});let m=U.main();ok("the form has name, type, equipment and the first muscle chooser (the others appear one at a time) from the muscle map list",/id="exname"/.test(m)&&/id="extype"/.test(m)&&/id="exeq"/.test(m)&&/id="exm0"/.test(m)&&!/id="exm1"/.test(m)&&!/id="exm2"/.test(m)&&/Anterior deltoids/.test(m)&&/Tibialis anterior/.test(m)&&/left out of reports/.test(m));
 U.el("#exname").value="Cable Face Pull Mine";U.el("#extype").value="reps";U.el("#exeq").value="Cable";U.el("#exm0").value="posterior_deltoids";U.el("#exm1").value="trapezius";U.el("#exm2").value="";U.click({a:"exsave"});
 const s=JSON.parse(U.store[KEY]);ok("saving adds the exercise and returns to the list",Object.values(s.userEx).some(u=>u.name==="Cable Face Pull Mine"&&u.muscles.join()==="posterior_deltoids,trapezius")&&/Your exercises \(1\)/.test(U.main()),U.main().slice(0,300));
 const uid=Object.keys(s.userEx)[0];U.click({a:"exedit",id:uid});ok("tapping it opens the edit form with a Delete button",/id="exname"/.test(U.main())&&/data-a="exdel"/.test(U.main())&&/value="Cable Face Pull Mine"/.test(U.main()));
 U.click({a:"excancel"});U.click({a:"exedit",id:"Barbell_Squat"});m=U.main();ok("a stock exercise opens with its built-in muscles filled in and no Delete",/value="quadriceps" selected/.test(m)&&!/data-a="exdel"/.test(m)&&/Stock exercise/.test(m));
 U.el("#exname").value="Barbell Squat";U.el("#extype").value="reps";U.el("#exeq").value="Barbell";U.el("#exm0").value="glutes";U.el("#exm1").value="";U.el("#exm2").value="";U.click({a:"exsave"});
 U.click({a:"exedit",id:"Barbell_Squat"});ok("an edited stock exercise shows the restore-muscle-map button",/data-a="exrestore"/.test(U.main()));
 U.click({a:"exrestore"});ok("restore puts the muscle back and the button goes away",/value="quadriceps" selected/.test(U.main())&&!/data-a="exrestore"/.test(U.main()));}
// ---- your week: last/next week ----
{const U=mk({[KEY]:JSON.stringify(cl())});U.click({r:"plan"});U.click({a:"plansub",s:"week"});let m=U.main();
 ok("Your week has Last week and Next week, and no Saturday or Sunday buttons",/Last week/.test(m)&&/Next week/.test(m)&&!/&larr; Saturday/.test(m)&&!/Sunday &rarr;/.test(m)&&/Plan week 1 of 9/.test(m)&&/data-a="wkprev" disabled/.test(m),m.slice(-500));
 const before=JSON.stringify(JSON.parse(U.store[KEY]).follow)+JSON.stringify(JSON.parse(U.store[KEY]).plan.week);
 U.click({a:"wknext"});m=U.main();ok("Next week shows week 2 read-only with its exercises, and says viewing only",/Week 2 of 9/.test(m)&&/Viewing only/.test(m)&&/Squat|Bench/.test(m)&&!/data-a="plancard"/.test(m)&&!/Use this week/i.test(m));
 U.click({a:"wknext"});U.click({a:"wkprev"});U.click({a:"wkprev"});m=U.main();ok("Last week returns to the current week (the editable list)",/data-a="plancard"/.test(m)&&/your current week/.test(m));
 ok("browsing weeks changed nothing in your schedule",JSON.stringify(JSON.parse(U.store[KEY]).follow)+JSON.stringify(JSON.parse(U.store[KEY]).plan.week)===before);
 const s1=cl();s1.follow=null;const V=mk({[KEY]:JSON.stringify(s1)});V.click({r:"plan"});V.click({a:"plansub",s:"week"});ok("with no multi-week plan the week buttons are hidden",!/Last week/.test(V.main()),V.main().slice(0,200));}
// ---- create a new workout: no empty workout saved ----
{const U=mk({[KEY]:JSON.stringify(cl())});const n0=JSON.parse(U.store[KEY]).plan.days.length;U.click({r:"plan"});U.click({a:"newwk"});
 U.click({a:"planmain"});ok("opening Create a new workout and leaving without a change leaves no workout in My new workouts",!/My new workouts/.test(U.main())&&!/Unnamed workout/.test(U.main()));
 const stored=JSON.parse(U.store[KEY]);const V=mk({[KEY]:JSON.stringify(stored)});V.click({a:"refresh"});ok("after the app restarts nothing is left behind",JSON.parse(V.store[KEY]).plan.days.length===n0,[JSON.parse(V.store[KEY]).plan.days.length,n0]);
 U.click({r:"plan"});U.click({a:"newwk"});U.el("#bname")&&0;U.change({dataset:{f:"bname"},id:"",value:"Arms day"});
 const W2=JSON.parse(U.store[KEY]);ok("giving it a name keeps it",W2.plan.days.some(d=>d.name==="Arms day"),JSON.stringify(W2.plan.days.map(d=>d.name)));
 U.click({a:"planmain"});ok("a named workout stays listed",/Arms day/.test(U.main()));}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));process.exit(f.length?1:0);
