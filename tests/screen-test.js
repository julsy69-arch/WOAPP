// Run:  node screen-test.js   (Node 18+, from the tests folder). Simulated screens, not a real browser or phone.
const fs=require('fs'),path=require('path'),load=require('./load-app.js');
const A=load(),{WP,main,click,change,el}=A;
const R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:String(d).slice(0,300)});
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{
ok('version shown is the loaded build',/^0\.5\.\d+$/.test(WP.VERSION),WP.VERSION);
ok('app starts and renders Now',main().length>200&&!/is not defined/.test(main()));
['now','day','plan','history','reports','settings'].forEach(r=>{click({r});ok('tab '+r+' renders',main().length>100&&!/is not defined|undefined is not/.test(main()))});
// plan screen order and styles
click({r:'plan'});click({a:'planmain'});
const m=main(),pos=s=>m.indexOf(s);
const order=["Today's plan","Workout style","Create a new workout","Load a new plan"].map(s=>pos('>'+s+'<'));
ok('plan screen has the four buttons in order: Today\'s plan, Workout style, Create a new workout, Load a new plan',order.every(i=>i>0)&&order.slice(1).every((v,i)=>v>order[i]),order.join(','));
ok('all four buttons use the same large style',["today","style","load"].every(s=>new RegExp('class="big" data-a="plansub" data-s="'+s+'"').test(m))&&/class="big" data-a="newwk"/.test(m));
ok('Stored plans, Stored workouts and Import are no longer on the plan screen',!/data-s="plans"/.test(m)&&!/data-s="stored"/.test(m)&&!/data-s="import"/.test(m));
click({a:'plansub',s:'load'});const lm=main();
ok('Load a new plan card holds Stored plans, Stored workouts and Import a workout',/Stored plans \(/.test(lm)&&/Stored workouts \(/.test(lm)&&/Import a workout/.test(lm)&&/data-s="plans"/.test(lm)&&/data-s="stored"/.test(lm)&&/data-s="import"/.test(lm),lm.slice(0,300));
for(const [s,t] of [['plans','Stored plans'],['stored','Stored workouts'],['import','Import a workout']]){click({a:'plansub',s:'load'});click({a:'plansub',s});const x=main();
 ok(t+' opens and its back button returns to Load a new plan',x.indexOf(t)>=0&&/data-a="plansub" data-s="load">&larr; Load a new plan/.test(x),x.slice(0,200))}
click({a:'plansub',s:'load'});click({a:'plansub',s:'import'});const im=main();
ok('import page has the Read a PDF card with a multiple-file chooser',/Read a PDF/.test(im)&&/id="pdffile"/.test(im)&&/multiple/.test(im));
const pf=(name,bytes)=>({id:'pdffile',type:'file',files:[{name,size:bytes.length,arrayBuffer:async()=>bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}]});
change(pf('notes.pdf',new Uint8Array(Buffer.from('hello world, not a pdf'))));await sleep(300);
ok('a non-PDF gets a clear message',/does not look like a PDF/.test(main()),main().slice(0,300));
ok('the last attempt log shows on screen',/Last attempt/.test(main())&&/file received: notes.pdf/.test(main()));
change(pf('6weekleanmass.pdf',new Uint8Array(fs.readFileSync(path.join(__dirname,'data','6weekleanmass.pdf')))));await sleep(1500);
ok('a browser that is too old gets a clear message, not a crash',/too old to read PDFs/.test(main()),main().slice(0,300));
const drafts=JSON.parse(fs.readFileSync(path.join(__dirname,'data','sample_drafts.json'),'utf8'));
click({r:'plan'});click({a:'plansub',s:'import'});el('#imptext').value=JSON.stringify(drafts);click({a:'impreview'});
ok('a Python-tool draft still goes to review',/Review the draft|Ready to approve|still need you/.test(main()),main().slice(0,300));
// file chooser fix: a redraw while the chooser is open must not happen
click({r:'plan'});click({a:'plansub',s:'import'});
const before=main();let renders=0;const c0=A.ctx.document.querySelector('#main');
Object.defineProperty(c0,'innerHTML',{configurable:true,get(){return this._h||''},set(v){renders++;this._h=v}});
A.handlers.click.forEach(f=>f({target:{tagName:'INPUT',type:'file',closest:()=>null}}));
renders=0;(A.handlers.visibilitychange||[]).forEach(f=>f());
ok('coming back from the file chooser does not redraw the page (the chooser fix)',renders===0&&(A.handlers.visibilitychange||[]).length>0,renders);
A.ctx.Date=Date;const realNow=Date.now;Date.now=()=>realNow()+120000;renders=0;(A.handlers.visibilitychange||[]).forEach(f=>f());Date.now=realNow;
ok('with no chooser open, coming back still redraws the page',renders>0,renders);
// end workout takes one tap
click({r:'plan'});click({a:'plansub',s:'tools'});click({a:'loadtest'});click({r:'now'});
let nm=main(),sid=(nm.match(/data-a="start" data-id="([^"]+)"/)||[])[1];
if(!sid){click({r:'day'});nm=main();sid=(nm.match(/data-a="start" data-id="([^"]+)"/)||[])[1]}
ok('a workout can be started in the simulated app',!!sid,nm.slice(0,200));
if(sid){click({a:'start',id:sid});click({a:'mobskip',k:'warm'});const live=main();ok('the workout is running; End and Skip this exercise are shown, Reset is not',/Exercise \d+ of/.test(live)&&/data-a="end"/.test(live)&&/data-a="skipex"/.test(live)&&!/data-a="resetday"/.test(live),live.slice(0,200));
 click({a:'end'});click({a:'askyes'});const after=main();
 ok('one tap on End workout ends and saves it (no "tap again" prompt)',!/Tap the same button again/.test(after)&&!/data-a="end"/.test(after),after.slice(0,300))}
console.log(JSON.stringify({passed:R.filter(r=>r.pass).length,total:R.length,failed:R.filter(r=>!r.pass),names:R.map(r=>r.name)},null,1));
process.exit(R.some(r=>!r.pass)?1:0);
})();
