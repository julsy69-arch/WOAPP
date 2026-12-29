// Run:  node reader-test.mjs   (Node 20+, from the tests folder)
import "./poly.mjs";
import fs from "fs";import vm from "vm";import zlib from "zlib";import crypto from "crypto";import path from "path";import {fileURLToPath,pathToFileURL} from "url";
const here=path.dirname(fileURLToPath(import.meta.url));
const html=fs.readFileSync(process.env.APP_FILE||path.join(here,"..",fs.readdirSync(path.join(here,"..")).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop()),"utf8");
const blocks=[];let pos=0;for(;;){const a=html.indexOf("<script",pos);if(a<0)break;const a2=html.indexOf(">",a)+1,b=html.indexOf("</script>",a2);blocks.push(html.slice(a2,b));pos=b}
const R=[];const ok=(n,c,d)=>R.push({n,pass:!!c,d:c?undefined:String(d).slice(0,300)});
ok("4 script blocks",blocks.length===4,blocks.length);
try{new vm.Script(blocks[0]);new vm.Script(blocks[1]);ok("both app scripts parse",true)}catch(e){ok("both app scripts parse",false,e.message)}
const sha=b=>crypto.createHash("sha256").update(b).digest("hex"),tmp=fs.mkdtempSync(path.join(here,"tmp-"));
for(const [i,f] of [[2,"pdf.mjs"],[3,"pdf.worker.mjs"]]){const raw=zlib.gunzipSync(Buffer.from(blocks[i].trim(),"base64"));ok("embedded "+f+" identical to pdf-js/"+f,sha(raw)===sha(fs.readFileSync(path.join(here,"..","pdf-js",f))));fs.writeFileSync(path.join(tmp,f),raw)}
const ui=blocks[1],a=ui.indexOf("const PDF_STYLE_WORDS"),b=ui.indexOf("async function readPdfFiles");
const pdfReadDraft=new Function(ui.slice(a,b)+";return pdfReadDraft")();
const pdfjs=await import(pathToFileURL(path.join(tmp,"pdf.mjs")).href);pdfjs.GlobalWorkerOptions.workerSrc=pathToFileURL(path.join(tmp,"pdf.worker.mjs")).href;
const exp=JSON.parse(fs.readFileSync(path.join(here,"data","sample_drafts.json"),"utf8"));let Wk=0,Rw=0,flagged=0,mism=0;
for(const e of exp){const g=await pdfReadDraft(pdfjs,new Uint8Array(fs.readFileSync(path.join(here,"data",e.source_file))),e.source_file);
 const canon=o=>JSON.stringify(o,Object.keys(o).sort());if(canon(g.program)!==canon(e.program)){mism++;console.log('program differs',e.source_file)}
 if(JSON.stringify((g.doc_flags||[]).filter(x=>/doubled letters/.test(x)))!==JSON.stringify((e.doc_flags||[]).filter(x=>/doubled letters/.test(x)))){mism++;console.log('fake-bold flag differs',e.source_file)}
 Wk+=g.workouts.length;g.workouts.forEach((w,i)=>{Rw+=w.exercises.length;const x=e.workouts[i];if(!x||x.label!==w.label||x.subtitle!==w.subtitle)mism++;w.exercises.forEach((r,j)=>{const y=x&&x.exercises[j];if(!y||JSON.stringify(y.sets)!==JSON.stringify(r.sets)||JSON.stringify(y.reps)!==JSON.stringify(r.reps)||y.kind!==r.kind||(!y.flags.length&&y.name_as_written!==r.name_as_written))mism++;if(r.flags.length)flagged++})})}
ok("12 workouts",Wk===12,Wk);ok("82 rows",Rw===82,Rw);ok("labels, program info, sets, reps, kinds match the Python tool",mism===0,mism);ok("the one overprinted row is flagged",flagged===1,flagged);
{const g=await pdfReadDraft(pdfjs,new Uint8Array(fs.readFileSync(path.join(here,"data","boostyourbenchpress.pdf"))),"boostyourbenchpress.pdf");
const rows=g.workouts.reduce((s,w)=>s+w.exercises.length,0),fl=g.workouts.flatMap(w=>w.exercises.filter(r=>r.flags.length).map(r=>r.name_as_written));
ok("4-column PDF (Exercise Sets Reps Rest): 5 workouts, 30 rows",g.workouts.length===5&&rows===30,[g.workouts.length,rows]);
ok("its labels are the Day titles",g.workouts.map(w=>w.label).join("|")==="Day 1: Upper Body|Day 2: Lower Body Day|Day 3: Light Bench Day|Day 4: Upper Body Day|Day 5: Lower Body Day (Optional)",g.workouts.map(w=>w.label));
const r0=g.workouts[0].exercises[0],r2=g.workouts[2].exercises[0];
ok("Bench 5 x 1-4 and light-day bench 8 x 3 read correctly, rest kept in the row text",r0.sets.min===5&&r0.reps.min===1&&r0.reps.max===4&&/90 - 120 Sec/.test(r0.raw_row)&&r2.sets.min===8&&r2.reps.min===3&&r2.reps.max===3,[r0,r2]);
const pl=g.workouts[4].exercises.find(e=>e.name_as_written==="Plank");
ok("the timed Plank row (30 - 60 Sec) is read as a timer: 30 sec, range kept, no flag",pl&&pl.timed_sec===30&&pl.timed_hi===60&&pl.reps===null&&pl.flags.length===0&&pl.sets.min===3,pl);
ok("no other row in the bench PDF is flagged or timed",fl.length===0&&g.workouts.flatMap(w=>w.exercises).filter(e=>e.timed_sec).length===1,fl);
ok("program info read: Beginner, 10 Weeks, 4 days",g.program.level==="Beginner"&&g.program.duration==="10 Weeks"&&g.program.days_per_week==="4",g.program)}
fs.rmSync(tmp,{recursive:true,force:true});
const out={passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass),names:R.map(r=>r.n)};console.log(JSON.stringify(out,null,1));process.exit(out.failed.length?1:0);
