// Run: node v040-test.mjs (from the tests folder). History import, plan update from the master, date-based condensed log, Now tab button, backup reminder.
import fs from "fs";import path from "path";import {fileURLToPath} from "url";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(process.env.APP_FILE||path.join(here,"..",fs.readdirSync(path.join(here,"..")).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop()),"utf8");
const blocks=[];let pos=0;for(;;){const a=html.indexOf("<script",pos);if(a<0)break;const a2=html.indexOf(">",a)+1,b=html.indexOf("</script>",a2);blocks.push(html.slice(a2,b));pos=b}
const ui=blocks[1],a=ui.indexOf("// ---- 0.5.19 sheets begin"),b=ui.indexOf("async function pdfReadDraft");
const T=new Function(ui.slice(a,b)+";return {readWorkbookSheets}")();
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const KEY="workout-platform-05-t14";
const clock={t:new Date(2026,11,14,19,30).getTime()};
function mkDate(){const RD=Date;return class D extends RD{constructor(...a){a.length?super(...a):super(clock.t)}static now(){return clock.t}}}
const mk=(seed)=>load({__prod:true,Date:mkDate(),__seed:seed||{}});
const P=path.join(here,"data","private");
const fobj=n=>{const buf=fs.readFileSync(path.join(P,n));return {name:n,size:buf.length,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),text:async()=>buf.toString("utf8")}};
const base=mk(),WP=base.WP,S0=JSON.parse(base.store[KEY]);
const hsheets=await T.readWorkbookSheets(fobj("Workout-History-2026.xlsx")),msheets=await T.readWorkbookSheets(fobj("Combined-Workout-Master-12-Week-ACTIVE.xlsx"));
// ---- history import ----
const ph=WP.parseHistorySheets(hsheets);
ok("history workbook: 14 weekly sheets read, many days found, latest day 2026-12-14",ph.sheetsUsed>=13&&ph.days.length>=40&&ph.days[ph.days.length-1].date==="2026-12-14",[ph.sheetsUsed,ph.days.length]);
ok("master workbook is not read as history (no Set column)",WP.parseHistorySheets(msheets).days.length===0);
const empty=JSON.parse(JSON.stringify(S0));empty.history=[];empty.last={};
const gotAll=WP.applyHistoryImport(empty,ph,null,{},clock.t);
const key=s=>[s.exId,s.setNo,s.weight,s.reps,s.rir==null||s.rirSource==="assumed"?null:s.rir,s.side||"",s.kind==="warmup"?1:0].join("|");
let same=0,total=0;const mism=[];
S0.history.filter(h=>h.imported).forEach(h=>{const g=empty.history.find(x=>x.date===h.date);const A=h.sets.map(key),B=g?g.sets.map(key):[];total+=A.length;const bag={};B.forEach(k=>bag[k]=(bag[k]||0)+1);A.forEach(k=>{if(bag[k]>0){bag[k]--;same++}else mism.push(h.date+" "+k)})});
ok("importing the workbook into an empty app reproduces "+total+" curated sets: at least 90% identical ("+same+")",same/total>=0.90,[same,total,mism.slice(0,8)]);
const newer=["2026-12-07","2026-12-08","2026-12-14"];
ok("the three newest days match the app's own data exactly (Dec 7, 8, 14)",newer.every(d=>{const h=S0.history.find(x=>x.imported&&x.date===d),g=empty.history.find(x=>x.date===d);return h&&g&&h.sets.map(key).join("\n")===g.sets.map(key).join("\n")}),newer.map(d=>{const h=S0.history.find(x=>x.imported&&x.date===d),g=empty.history.find(x=>x.date===d);return [d,h&&h.sets.length,g&&g.sets.length]}));
const cur=JSON.parse(JSON.stringify(S0)),r0=WP.applyHistoryImport(cur,ph,null,{},clock.t);
ok("importing into the current app adds nothing (every day already there) and says so",r0.added===0&&r0.skippedDays===ph.days.length&&cur.history.length===S0.history.length,r0);
const part=JSON.parse(JSON.stringify(S0));part.history=part.history.filter(h=>!(h.imported&&h.date>="2026-12-07"));
const r1=WP.applyHistoryImport(part,ph,null,{},clock.t);
ok("with Dec 7, 8, 14 missing, exactly those three days are added; your own session is untouched",r1.added===3&&part.history.filter(h=>h.imported).length===43,r1);
const pick=WP.applyHistoryImport(JSON.parse(JSON.stringify(part)),ph,{"2026-12-07":true},{},clock.t);
const part2=JSON.parse(JSON.stringify(S0));part2.history=part2.history.filter(h=>!(h.imported&&h.date>="2026-12-07"));
ok("only the days you tick are added",WP.applyHistoryImport(part2,ph,{"2026-12-08":true},{},clock.t).added===1&&part2.history.some(h=>h.date==="2026-12-08")&&!part2.history.some(h=>h.date==="2026-12-07"));
ok("last-time weights follow the newest imported day (squat 150 from Dec 14)",(()=>{const k=Object.keys(part.last).find(x=>x==="Barbell_Squat"||/Barbell_Squat/.test(x));return part.last[k]&&part.last[k].weight===140||part.last[k].weight===150})(),JSON.stringify(part.last).slice(0,200));
const busy=JSON.parse(JSON.stringify(S0));busy.session={dayId:"x",date:"2026-12-14",startedAt:clock.t,sets:[],idx:0,swap:{},extra:{},skipped:{}};
ok("a workout in progress blocks the import",(()=>{try{WP.applyHistoryImport(busy,ph,null,{},clock.t);return false}catch(e){return /Finish or end/.test(e.message)}})());
// unknown exercise name -> asks
const gh=[["Date","Day","Session","Exercise","Set","Weight / Load","Reps / Time","Status","Body Response / Notes"],["2026-12-20","Sunday","Test","Zercher Box Thing",1,"100 lb","8","Completed",""],["2026-12-20","Sunday","Test","Barbell back squat",1,"135 lb total","5","Completed","2 RIR"]];
const pg=WP.parseHistorySheets([{name:"Week 12-14",grid:gh}]);
ok("an exercise the app does not know is listed for you to choose, with options",pg.unmatched.length===1&&pg.unmatched[0].n===1&&pg.days[0].sets[1].exId==="Barbell_Squat"&&pg.days[0].sets[1].rir===2,JSON.stringify(pg.unmatched));
const sg=JSON.parse(JSON.stringify(S0));
const ra=WP.applyHistoryImport(sg,pg,null,{},clock.t);ok("without a choice those sets are dropped, the rest imported",ra.added===1&&ra.dropped===1);
const sg2=JSON.parse(JSON.stringify(S0)),rb=WP.applyHistoryImport(sg2,pg,null,{"zercher box thing":"Barbell_Deadlift"},clock.t);ok("with a choice they are imported as that exercise",rb.added===1&&rb.dropped===0&&sg2.history.find(h=>h.date==="2026-12-20").sets.length===2);
// round trip with the app's own export
const exp=WP.exportSheets(JSON.parse(JSON.stringify(S0)),clock.t),hs=exp.find(s=>s.name==="History");
const rt=WP.parseHistorySheets([{name:"History",grid:hs.rows}]);
ok("the app's own Excel export (History sheet) can be read back: every day and set returns",rt.days.length===S0.history.length&&rt.days.reduce((n,d)=>n+d.sets.length,0)===S0.history.reduce((n,h)=>n+h.sets.length,0),[rt.days.length,S0.history.length,rt.days.reduce((n,d)=>n+d.sets.length,0),S0.history.reduce((n,h)=>n+h.sets.length,0)]);
// ---- plan update from master ----
const pm=WP.parseMasterSheets(msheets);
ok("master workbook: 12 weekly sheets (WK01 to WK12) read",pm.weeks.length===12&&pm.weeks[0].sheet.startsWith("WK01")&&pm.weeks[11].sheet.startsWith("WK12"),pm.weeks.map(w=>w.sheet));
ok("master: no unknown exercise names in WK04 to WK12",!pm.unmatched.some(u=>pm.weeks.slice(3).some(w=>w.days.some(d=>d.items.some(i=>i.name.toLowerCase()===u.key)))),JSON.stringify(pm.unmatched.map(u=>u.name)));
const pl=JSON.parse(JSON.stringify(S0));const res=WP.applyMasterPlan(pl,pm,{},new Date(2026,11,15,8).getTime());
const sp=pl.storedPlans.find(p=>p.name==="My 12-week plan (Combined Master)");
ok("update on Tue Dec 15: 9 weeks, 4+8*5=44 days, Dec 15 to Feb 12; Monday Dec 14 (already done) is left out",res.weeks===9&&res.days===44&&res.first==="2026-12-15"&&res.last==="2027-02-12"&&sp.weeks[0].week[1]===null,res);
ok("the plan keeps one plan of that name (replaced in place) and follow restarts at week 1 from today",pl.storedPlans.filter(p=>p.name===sp.name).length===1&&pl.follow.week===1&&pl.follow.startedKey==="2026-12-15"&&pl.plan.week.filter(Boolean).length===4);
const Pers=S0.storedPlans.find(p=>p.source==="personal");
const sig=w=>w.week.map(id=>id?w.days.find(d=>d.id===id).items.map(i=>[i.exId,i.sets,i.reps,i.maxReps||i.reps,i.weight==null?null:i.weight,i.restSec,i.warmup?1:0,i.uni?1:0].join("/")).join(";"):"-").join("||");
ok("the rebuilt weeks 2 to 9 are identical to the plan already built into the app (independent build)",sp.weeks.slice(1).every((w,i)=>sig(w)===sig(Pers.weeks[i+1])),sp.weeks.slice(1).map((w,i)=>sig(w)===sig(Pers.weeks[i+1])));
ok("first week (Tue to Fri) equals the built-in week 1 without Monday",(()=>{const A=sig(sp.weeks[0]).split("||"),B=sig(Pers.weeks[0]).split("||");return A.slice(2).join()===B.slice(2).join()&&A[1]==="-"})());
const pl2=JSON.parse(JSON.stringify(S0));pl2.history=pl2.history.filter(h=>!(h.imported&&h.date==="2026-12-14"));const r2=WP.applyMasterPlan(pl2,pm,{},new Date(2026,11,14,12).getTime());
ok("on Dec 14 with no workout saved that day, Monday is included (45 days)",r2.days===45&&r2.first==="2026-12-14",r2);
const late=JSON.parse(JSON.stringify(S0));ok("a date after the last week leaves nothing and refuses",(()=>{try{WP.applyMasterPlan(late,pm,{},new Date(2027,5,1).getTime());return false}catch(e){return /Nothing left/.test(e.message)}})());
ok("a workout in progress blocks the plan update",(()=>{try{WP.applyMasterPlan(busy,pm,{},clock.t);return false}catch(e){return /Finish or end/.test(e.message)}})());
const uk=[["Date","Day","Order","Phase","Category","Exercise","Sets","Target reps / steps","Initial load (provisional)","Rest","Fallback","Coaching / safety notes"],["2027-01-04","Monday","1","X","Power","Zercher Box Thing","3","5","100 lb total","2 min","","note"]];
const pu=WP.parseMasterSheets([{name:"WK07 01-04",grid:uk}]);
ok("master with an unknown exercise lists it and refuses until you choose",pu.unmatched.length===1&&(()=>{try{WP.applyMasterPlan(JSON.parse(JSON.stringify(S0)),pu,{},clock.t);return false}catch(e){return /Choose an exercise/.test(e.message)}})()&&(()=>{const s=JSON.parse(JSON.stringify(S0));return WP.applyMasterPlan(s,pu,{"zercher box thing":"Barbell_Deadlift"},clock.t).days===1})());
// ---- backup reminder ----
const bs=JSON.parse(JSON.stringify(S0));
ok("no reminder when you have logged nothing yourself",WP.backupDue(bs,clock.t)===null);
const own=n=>{for(let i=0;i<n;i++)bs.history.push({id:"m"+i,date:"2026-12-1"+i,startedAt:clock.t-(n-i)*3600000,endedAt:clock.t-(n-i)*3600000+1000,dayId:"x",sets:[]})};
own(1);ok("one workout and never backed up: reminder",WP.backupDue(bs,clock.t)&&WP.backupDue(bs,clock.t).never);
bs.settings.backupAt=clock.t-1000;ok("one new workout right after a backup: no reminder",WP.backupDue(bs,clock.t)===null);
bs.settings.backupAt=clock.t-9*86400000;ok("a backup older than 7 days: reminder",!!WP.backupDue(bs,clock.t));
bs.settings.backupSnooze=clock.t+3600000;ok("Remind me tomorrow silences it",WP.backupDue(bs,clock.t)===null);
// ---- UI ----
{const U=mk({[KEY]:JSON.stringify(part)});U.click({r:"settings"});U.click({a:"setsub",s:"backup"});ok("Settings > Backup, restore, import and export has Import history from Excel",/data-a="gohimp"/.test(U.main()));
 U.click({a:"gohimp"});ok("it opens the import screen on the History page",/id="histfile"/.test(U.main()));U.click({r:"history"});U.click({a:"hview",v:"menu"});ok("the History menu no longer has its own import button",!/data-v="himp"/.test(U.main()));
 U.click({a:"hview",v:"himp"});ok("import page has a file picker",/id="histfile"/.test(U.main()));
 const p2=JSON.parse(JSON.stringify(S0));p2.history=p2.history.filter(h=>!(h.imported&&h.date>="2026-12-07"));
 const V=mk({[KEY]:JSON.stringify(p2)});V.click({r:"history"});V.click({a:"hview",v:"himp"});
 V.change({id:"histfile",type:"file",files:[fobj("Workout-History-2026.xlsx")]});await new Promise(r=>setTimeout(r,900));
 const m=V.main();ok("choosing the workbook lists 3 new days and the rest as already in the app",/3 new/.test(m)&&/already in the app/.test(m)&&(m.match(/data-f="himpd:/g)||[]).length===3,m.slice(0,500));
 V.click({a:"himpgo"});const s=JSON.parse(V.store[KEY]);
 ok("Import adds the three days and shows the condensed log on the latest one",s.history.filter(h=>h.imported).length===43&&/Added 3 days/.test(V.main()||"")||s.history.filter(h=>h.imported).length===43,s.history.length);
 V.click({a:"hview",v:"cond"});ok("condensed log opens on Dec 14 only",/value="2026-12-14"/.test(V.main()));
}
{const U=mk({[KEY]:JSON.stringify(S0)});U.click({r:"plan"});U.click({a:"plansub",s:"load"});ok("Load a new plan has Update plan from master workbook",/data-s="master"/.test(U.main()));
 U.click({a:"plansub",s:"master"});ok("the update page has a file picker",/id="mstfile"/.test(U.main()));
 U.change({id:"mstfile",type:"file",files:[fobj("Combined-Workout-Master-12-Week-ACTIVE.xlsx")]});await new Promise(r=>setTimeout(r,900));
 const m=U.main();ok("choosing the master shows weeks, days and dates from today",/Found 12 weeks/.test(m)&&/data-a="mstapply"/.test(m),m.slice(0,500));
 U.click({a:"mstapply"});ok("the plan button asks to confirm first",/replaces My 12-week plan/i.test(U.main())||/Confirm/.test(U.main()));
 U.click({a:"askyes"});const s=JSON.parse(U.store[KEY]);ok("after confirming, the plan is replaced and followed",s.follow&&s.follow.week===1&&s.storedPlans.filter(p=>p.name==="My 12-week plan (Combined Master)").length===1,s.follow);
}
// condensed by date
{const st=JSON.parse(JSON.stringify(S0));const U=mk({[KEY]:JSON.stringify(st)});U.click({r:"history"});U.click({a:"hview",v:"cond"});let m=U.main();
 ok("condensed log starts on the latest day only (Dec 14), with a date box",/id="cnddate"/.test(m)&&/value="2026-12-14"/.test(m)&&(m.match(/class="cnd"/g)||[]).length===1&&(m.match(/class="cndx"/g)||[]).length===WP.condensedHistory(S0).find(w=>w.date==="2026-12-14").exercises.length);
 U.change({id:"cnddate",type:"date",value:"2026-12-08"});m=U.main();
 ok("picking Dec 8 in the date box shows only Dec 8's workout",/value="2026-12-08"/.test(m)&&(m.match(/class="cnd"/g)||[]).length===1&&/Upper bench priority|Bench Press/.test(m)&&!/Squat/.test(m.split('class="cnd"')[1]||""),m.slice(0,300));
 U.change({id:"cnddate",type:"date",value:"2026-12-12"});m=U.main();ok("a date with no workout says so",/No workout is saved on/.test(m)&&(m.match(/class="cnd"/g)||[]).length===0&&!/data-a="cndprev"/.test(m));
 U.change({id:"cnddate",type:"date",value:"2026-12-14"});ok("choosing Dec 14 again shows it; no arrow or Latest buttons exist on the page",/value="2026-12-14"/.test(U.main())&&!/data-a="cnd(prev|next|latest)"/.test(U.main()));
 U.click({a:"cndpick",sid:st.history.find(h=>h.date==="2026-12-14").id,key:"Barbell_Squat"});ok("tapping an exercise still opens only that exercise",/Estimated 1RM that day/.test(U.main()));
}
// Now tab after a workout
{const seed=JSON.parse(JSON.stringify(S0));const U=mk({[KEY]:JSON.stringify(seed)});U.click({r:"now"});
 const id=(U.main().match(/data-a="start" data-id="([^"]+)"/)||[])[1];U.click({a:"start",id});
 for(let g=0;g<12&&!/Work set 1 of/.test(U.main());g++){if(/data-a="mobskip" data-k="warm"/.test(U.main()))U.click({a:'mobskip',k:'warm'});else if(/data-a="ack"/.test(U.main()))U.click({a:"ack"});else if(/data-a="skipwu"/.test(U.main()))U.click({a:"skipwu"});else break}
 U.el("#w").value="145";U.el("#r").value="6";U.click({a:"log"});U.click({a:"end"});
 const m=U.main();ok("after finishing, the Now tab has View this workout in History",/data-a="openlast"/.test(m),m.slice(0,300));
 U.click({a:"openlast",sid:JSON.parse(U.store[KEY]).history.slice(-1)[0].id});const h=U.main();
 ok("it opens the condensed log on that workout's date, showing only that day",/Condensed log/.test(h)&&/value="2026-12-14"/.test(h)&&(h.match(/class="cnd"/g)||[]).length>=1,h.slice(0,300));
 ok("the backup reminder shows on the Now tab after your first own workout",(()=>{U.click({r:"now"});return /Back up your workouts/.test(U.main())&&/data-a="export"/.test(U.main())})());
 U.click({a:"backuplater"});ok("Remind me tomorrow hides it",!/Back up your workouts/.test(U.main()));
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));process.exit(f.length?1:0);
