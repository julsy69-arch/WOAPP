// Run: node v048-import-test.mjs (from the tests folder). 0.5.48: import of date-style ranges, Bullmastiff multi-week workbooks, weights and RPE, Edit and Add new exercise on the review.
import fs from "fs";import path from "path";import {fileURLToPath} from "url";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(process.env.APP_FILE||path.join(here,"..",fs.readdirSync(path.join(here,"..")).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop()),"utf8");
const blocks=[];let pos=0;for(;;){const a=html.indexOf("<script",pos);if(a<0)break;const a2=html.indexOf(">",a)+1,b=html.indexOf("</script>",a2);blocks.push(html.slice(a2,b));pos=b}
const ui=blocks[1],a=ui.indexOf("// ---- 0.5.19 sheets begin"),b=ui.indexOf("async function pdfReadDraft");
const T=new Function(ui.slice(a,b)+";return {xlsxToSheets,csvToGrid,sheetsToDraft,readSheetFiles,parseRepsCell,parseSetsCell,dateRangeText}")();
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const S=path.join(here,"data","sheets");
const fileObj=n=>{const buf=fs.readFileSync(path.join(S,n));return {name:n,size:buf.length,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),text:async()=>buf.toString("utf8")}};
const A0=load(),WP=A0.WP,st=()=>WP.newState(Date.now());
// ---- date-style ranges ----
ok("Excel date cells and date text become rep ranges",T.dateRangeText("date:45641")==="12-15"&&T.dateRangeText("15-Dec")==="12-15"&&T.dateRangeText("Dec-15")==="12-15"&&T.dateRangeText("12/15/2024")==="12-15"&&T.dateRangeText("2024-12-15")==="12-15"&&T.dateRangeText("12-Aug")==="8-12"&&T.dateRangeText("date:45356")==="3-5",[T.dateRangeText("date:45641"),T.dateRangeText("15-Dec"),T.dateRangeText("12-Aug"),T.dateRangeText("date:45356")].join());
ok("plain ranges and words are left alone",T.dateRangeText("12-15")===null&&T.dateRangeText("8-12")===null&&T.dateRangeText("AMRAP")===null&&T.dateRangeText("")===null);
{const r=T.parseRepsCell("15-Dec"),s=T.parseSetsCell("5-Mar");ok("a reps cell of 15-Dec reads as 12 to 15 and a sets cell of 5-Mar as 3 to 5",r.v&&r.v.min===12&&r.v.max===15&&s.v&&s.v.min===3&&s.v.max===5,JSON.stringify([r,s]));}
// ---- Bullmastiff workbook ----
const xr=await T.readSheetFiles([fileObj("Bullmastiff-Strength-Program-Empire-Barbell-LiftVault.com.xlsx")]);const d=xr.drafts[0];
ok("the workbook reads as 72 workouts (18 weeks x 4 days) with no errors",xr.files[0].ok&&d.workouts.length===72&&xr.files[0].flagged===0,JSON.stringify(xr.files[0]).slice(0,300));
ok("weeks run 1 to 18 across the six sheets with four days each",(()=>{const w=new Map();d.workouts.forEach(x=>w.set(x.week,(w.get(x.week)||0)+1));return w.size===18&&[...w.values()].every(n=>n===4)&&Math.min(...w.keys())===1&&Math.max(...w.keys())===18})());
ok("the program reads as 18 weeks, 4 days a week",d.program.duration==="18 weeks"&&d.program.days_per_week===4,JSON.stringify(d.program));
const wk=(n,day)=>d.workouts.find(x=>x.week===n&&x.label===day);
{const e=wk(1,"Day 1").exercises;
 ok("date-stored ranges import as 12-15 reps",e.find(x=>x.name_as_written==="Barbell Row").reps.min===12&&e.find(x=>x.name_as_written==="Barbell Row").reps.max===15);
 ok("a date in the sets cell reads as 3 to 5 sets and 8 to 12 reps in Peak Wave 1",(()=>{const r=wk(10,"Day 1").exercises.find(x=>x.name_as_written==="Barbell Row");return r.sets.min===3&&r.sets.max===5&&r.reps.min===8&&r.reps.max===12})());
 const sq=e[0];ok("the main lift gets its saved Load as the planned weight",sq.name_as_written==="Squat"&&sq.weight===165&&sq.sets.min===4&&sq.reps.min===6,JSON.stringify(sq));
 ok("week 2 uses its own saved Load",wk(2,"Day 1").exercises[0].weight===185,JSON.stringify(wk(2,"Day 1").exercises[0]));
 ok("the main lift's last set is noted as as many reps as possible",/as many reps as possible/i.test(sq.note||""),sq.note);
 ok("accessories and RPE rows get no weight",e.slice(1).every(x=>x.weight===undefined));
 ok("RPE6 reads as 4 reps in reserve, RPE7 as 3, RPE8 as 2",JSON.stringify(e[1].rir)==="[4,4]"&&JSON.stringify(wk(2,"Day 1").exercises[1].rir)==="[3,3]"&&JSON.stringify(wk(3,"Day 1").exercises[1].rir)==="[2,2]");
 ok("the fill-in columns are not imported",d.workouts.every(w=>w.exercises.every(x=>!/last set rep|next week load/i.test(JSON.stringify(x)))));
 ok("percent intensity is not turned into reps in reserve",e[0].rir===undefined&&e[0].intensity_pct===65);
}
// ---- CSV copy ----
const cr=await T.readSheetFiles([fileObj("Bullmastiff-Base-Wave-1.csv")]);const cd=cr.drafts[0];
ok("the CSV copy reads 12 workouts (3 weeks x 4 days) with the same weights and ranges",cr.files[0].ok&&cd.workouts.length===12&&cd.workouts[0].exercises[0].weight===165&&cd.workouts[0].exercises[2].reps.min===12&&cd.workouts[0].exercises[2].reps.max===15,JSON.stringify(cr.files[0]).slice(0,300));
ok("the CSV and the workbook agree on weeks 1 to 3",JSON.stringify(cd.workouts.map(w=>[w.week,w.label,w.exercises.map(x=>[x.name_as_written,x.weight,x.sets.min,x.reps.min,x.reps.max])]))===JSON.stringify(d.workouts.filter(w=>w.week<=3).map(w=>[w.week,w.label,w.exercises.map(x=>[x.name_as_written,x.weight,x.sets.min,x.reps.min,x.reps.max])])));
// ---- review and approve ----
const s1=st();const rv=WP.importReview(s1,[d]);
ok("the review lists 72 workouts and defaults to one stored plan",rv.days.length===72&&rv.dest==="plans"&&WP.defaultImportDest(rv)==="plans"&&rv.days[0].label==="Week 1 - Day 1"&&rv.days[71].label==="Week 18 - Day 4",rv.days[0].label+"|"+rv.days[71].label);
ok("rows carry the weight, reps in reserve and the note",rv.days[0].rows[0].weight===165&&/as many reps/i.test(rv.days[0].rows[0].note)&&JSON.stringify(rv.days[0].rows[1].rir)==="[4,4]");
{const rows=[];rv.days.forEach(x=>x.rows.forEach(q=>{if(!q.exId)rows.push(q)}));ok("some unmatched names need a choice before approval",rows.length>0&&WP.importBlockers(s1,rv).length>0);
 const target=rows[0];const first=rv.days.flatMap(x=>x.rows).filter(q=>q.name===target.name);
 WP.importPick(s1,rv,rv.days.findIndex(x=>x.rows.includes(target)),rv.days.find(x=>x.rows.includes(target)).rows.indexOf(target),"Barbell_Squat");
 ok("choosing an exercise for a repeated name fills the same name everywhere in the draft",first.length>1&&first.every(q=>q.exId==="Barbell_Squat"),first.length+" rows");
}
rv.days.forEach(x=>x.rows.forEach(q=>{if(!q.exId||q.status==="choose"){WP.importPick(s1,rv,rv.days.indexOf(x),x.rows.indexOf(q),"Barbell_Squat")}}));
WP.importConfirmDefaults(rv);rv.days.forEach(x=>x.rows.forEach(q=>{q.confirmed=true}));
const ap=WP.approveImportTo(s1,rv,"plans",Date.now());
const pl=s1.storedPlans[s1.storedPlans.length-1];
ok("approving stores one plan with 18 weeks of 4 days",ap.kind==="plans"&&pl.weeks.length===18&&pl.weeks.every(w=>w.days.length===4),JSON.stringify(ap.plans));
ok("each week has its own weights (week 1 squat 165, week 2 squat 185)",pl.weeks[0].days[0].items[0].weight===165&&pl.weeks[1].days[0].items[0].weight===185&&pl.weeks[9].days[0].items[0].weight===200,JSON.stringify([pl.weeks[0].days[0].items[0],pl.weeks[1].days[0].items[0]]));
ok("reps in reserve and the note carry into the plan",JSON.stringify(pl.weeks[0].days[0].items[1].rir)==="[4,4]"&&/as many reps/i.test(pl.weeks[0].days[0].items[0].note||""));
ok("the rep range and sets carry into the plan",pl.weeks[0].days[0].items[2].reps===12&&pl.weeks[0].days[0].items[2].maxReps===15&&pl.weeks[0].days[0].items[2].sets===2);
// ---- review buttons ----
{const D=load({__prod:true});
 D.click({r:"plan"});D.click({a:"plansub",s:"load"});D.click({a:"plansub",s:"import"});
 const draft={source_file:"t.json",schema:"workout-draft/1",source_kind:"pdf",program:{},workouts:[{label:"Day A",exercises:[{raw_row:"Zzqx Special Curl | 3 | 10",name_as_written:"Zzqx Special Curl",kind:"exercise",sets:{min:3,max:3},reps:{min:10,max:10},flags:[],weight:25},{raw_row:"Barbell Squat | 3 | 5",name_as_written:"Barbell Squat",kind:"exercise",sets:{min:3,max:3},reps:{min:5,max:5},flags:[]}]}],doc_flags:[]};
 D.el("#imptext").value=JSON.stringify(draft);D.click({a:"impreview"});let m=D.main();
 ok("each row keeps its dropdown, search and status and gains Add new exercise",/data-f="imp:0\.0"/.test(m)&&/class="rvpill/.test(m)&&(m.match(/data-a="impadd"/g)||[]).length===2);
 ok("a row with an exercise also gets Edit",(m.match(/data-a="impedit"/g)||[]).length===1,(m.match(/data-a="impedit"/g)||[]).length);
 ok("the review shows the starting weight",/Starting weight 25/.test(m));
 D.click({a:"impadd",di:"0",ii:"0"});m=D.main();
 ok("Add new exercise opens the regular create form with the imported name filled in",/Add an exercise/.test(m)&&/id="exname"[^>]*value="Zzqx Special Curl"/.test(m)&&/Import review/.test(m),m.slice(0,400));
 D.el("#exname").value="Zzqx Special Curl Custom";D.el("#extype").value="reps";D.el("#exsecs").value="";D.el("#exsets").value="";D.el("#exsides").value="both";D.el("#exright").checked=false;D.el("#exsiderest").checked=false;D.el("#exwarm").checked=false;D.el("#exstretch").checked=false;D.el("#exeq").value="Dumbbell";D.el("#exm0").value="";D.el("#exm1").value="";D.el("#exm2").value="";
 D.click({a:"exsave"});m=D.main();
 ok("saving selects the new exercise for the row and returns to the review",/Day A/.test(m)&&/Zzqx Special Curl Custom/.test(m)&&!/Add an exercise/.test(m),m.slice(0,300));
 ok("the row is marked chosen and the choice stays a draft until approval",(()=>{const s=JSON.parse(D.store["workout-platform-05-t14"]);return !s.plan.days.some(x=>x.items.some(i=>/zzqx/i.test(i.exId)))})());
 D.click({a:"impedit",di:"0",ii:"0"});m=D.main();
 ok("Edit opens the edit form for the chosen exercise",/Edit your exercise/.test(m)&&/id="exname"[^>]*value="Zzqx Special Curl Custom"/.test(m),m.slice(0,300));
 D.click({a:"excancel"});m=D.main();ok("cancel goes back to the review",/Day A/.test(m)&&!/Edit your exercise/.test(m));
 D.click({a:"impconfirm"});D.el("#impdest").value="plan";D.click({a:"impapprove"});
 const s=JSON.parse(D.store["workout-platform-05-t14"]);
 const item=s.plan.days.flatMap(x=>x.items).find(i=>/zzqx/i.test(i.exId));
 ok("approving puts the new exercise in the plan with the starting weight",item&&item.weight===25,JSON.stringify(item));
 ok("approving remembers the imported name as an alias of the new exercise",Object.keys(s.exAlias||{}).some(k=>/zzqx special curl$/.test(k))||JSON.stringify(s.exAlias||{}).toLowerCase().indexOf("zzqx special curl")>=0,JSON.stringify(s.exAlias));
}
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
