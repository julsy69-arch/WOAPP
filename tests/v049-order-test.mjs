// Run: node v049-order-test.mjs (from the tests folder). 0.5.49: imported weeks stay together and days stay in order.
import fs from "fs";import path from "path";import {fileURLToPath} from "url";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(process.env.APP_FILE||path.join(here,"..",fs.readdirSync(path.join(here,"..")).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop()),"utf8");
const blocks=[];let pos=0;for(;;){const a=html.indexOf("<script",pos);if(a<0)break;const a2=html.indexOf(">",a)+1,b=html.indexOf("</script>",a2);blocks.push(html.slice(a2,b));pos=b}
const ui=blocks[1],a=ui.indexOf("// ---- 0.5.19 sheets begin"),b=ui.indexOf("async function pdfReadDraft");
const T=new Function(ui.slice(a,b)+";return {readSheetFiles}")();
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,500)});
const S=path.join(here,"data","sheets");
const fileObj=n=>{const buf=fs.readFileSync(path.join(S,n));return {name:n,size:buf.length,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),text:async()=>buf.toString("utf8")}};
const WP=load().WP;
const want=[];for(let w=1;w<=18;w++)for(let d=1;d<=4;d++)want.push("Week "+w+" - Day "+d);
const x=(await T.readSheetFiles([fileObj("Bullmastiff-Strength-Program-Empire-Barbell-LiftVault.com.xlsx")])).drafts[0];
ok("the draft lists Week 1 Day 1, Week 1 Day 2, Week 1 Day 3, Week 1 Day 4, Week 2 Day 1 and so on to Week 18 Day 4",JSON.stringify(x.workouts.map(w=>"Week "+w.week+" - "+w.label))===JSON.stringify(want),x.workouts.slice(0,6).map(w=>w.week+"/"+w.label).join(", "));
const rv=WP.importReview(WP.newState(Date.now()),[x]);
ok("the review shows the same order",JSON.stringify(rv.days.map(d=>d.label))===JSON.stringify(want),rv.days.slice(0,6).map(d=>d.label).join(", "));
const c=(await T.readSheetFiles([fileObj("Bullmastiff-Base-Wave-1.csv")])).drafts[0];
ok("the CSV copy is ordered the same way (weeks 1 to 3)",JSON.stringify(c.workouts.map(w=>"Week "+w.week+" - "+w.label))===JSON.stringify(want.slice(0,12)));
rv.days.forEach((d,di)=>d.rows.forEach((q,ri)=>{if(!q.exId||q.status==="choose")WP.importPick(WP.newState(Date.now()),rv,di,ri,"Barbell_Squat")}));
rv.days.forEach(d=>d.rows.forEach(q=>{q.confirmed=true}));
const s=WP.newState(Date.now());WP.approveImportTo(s,rv,"plans",Date.now());const pl=s.storedPlans[s.storedPlans.length-1];
ok("each stored week holds that week's four days in day order (squat day first, then bench, deadlift, press)",pl.weeks.every((w,i)=>w.days.length===4&&w.days.every((dd,j)=>dd.items.length>0&&dd.items[0].importedFrom.label==="Week "+(i+1)+" - Day "+(j+1))),JSON.stringify(pl.weeks[0].days.map(d=>d.items[0].importedFrom.label)));
const f=R.filter(x=>!x.pass);console.log(JSON.stringify({passed:R.length-f.length,total:R.length,failed:f},null,1));
