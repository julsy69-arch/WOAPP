
import fs from "fs";import path from "path";import {fileURLToPath} from "url";import {createRequire} from "module";
const require=createRequire(import.meta.url),load=require("./load-app.js");
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(path.join(here,"..",fs.readdirSync(path.join(here,"..")).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop()),"utf8");
const blocks=[];let pos=0;for(;;){const a=html.indexOf("<script",pos);if(a<0)break;const a2=html.indexOf(">",a)+1,b=html.indexOf("</script>",a2);blocks.push(html.slice(a2,b));pos=b}
const ui=blocks[1],a=ui.indexOf("// ---- 0.5.19 sheets begin"),b=ui.indexOf("async function pdfReadDraft");
const T=new Function(ui.slice(a,b)+";return {xlsxToSheets,csvToGrid,sheetsToDraft,readSheetFiles,parseRepsCell,parseSetsCell,dateRangeText}")();
const S=path.join(here,"data","sheets");
const fileObj=n=>{const buf=fs.readFileSync(path.join(S,n));return {name:n,size:buf.length,arrayBuffer:async()=>buf.buffer.slice(buf.byteOffset,buf.byteOffset+buf.byteLength),text:async()=>buf.toString("utf8")}};
const A=load(),WP=A.WP,st=()=>WP.newState(Date.now());
const r=await T.readSheetFiles([fileObj("Bullmastiff-Strength-Program-Empire-Barbell-LiftVault.com.xlsx")]);
console.log(JSON.stringify(r.files));
const d=r.drafts[0];console.log(d.workouts.length,JSON.stringify(d.program));
const w=d.workouts[0];console.log(w.label,w.week,JSON.stringify(w.exercises.slice(0,3)));
console.log(JSON.stringify(d.workouts[1].exercises.slice(0,3)));
const wl=d.workouts.find(x=>x.week===10&&x.label==='Day 1');console.log(JSON.stringify(wl.exercises.slice(0,5)));
const t0=Date.now();const rv=WP.importReview(st(),[d]);console.log('review ms',Date.now()-t0,rv.days.length,rv.dest,JSON.stringify(rv.stats));
console.log(rv.days[0].label,JSON.stringify(rv.days[0].rows.map(q=>[q.name,q.exId,q.status,q.weight,q.rir,q.note,q.flags])));
const c=await T.readSheetFiles([fileObj("Bullmastiff-Base-Wave-1.csv")]);console.log(JSON.stringify(c.files),c.drafts[0]&&c.drafts[0].workouts.length);
