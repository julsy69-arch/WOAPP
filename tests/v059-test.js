// Run: node v059-test.js (from the tests folder). 0.5.59: sign-in sync decision logic (sync-engine.js), the app hooks it uses, and a fake-cloud end-to-end run.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ENG=fs.readFileSync(path.join(__dirname,'..','sync-engine.js'),'utf8'),win={};vm.runInNewContext(ENG,{window:win,console,localStorage:{getItem:()=>null,setItem(){}},document:{addEventListener(){},getElementById:()=>null},setTimeout:()=>0,Promise,JSON,Object,Math,Date,Array,Number,String});
const K=win.PPSyncCore,R=[],ok=(n,c,d)=>R.push({name:n,pass:!!c,detail:c?undefined:JSON.stringify(d)});
const rem=(v,ts,del)=>del?{del:true,ts}:{val:v,h:K.hashOf(v),ts};
const meta=(v,ts,lts)=>({h:K.hashOf(v),ts,lts});
const E={keys:{},hist:{}};
// keys
let P=K.plan({keys:{a:1},hist:{}},{keys:{},hist:{}},E,100);
ok('a new local item is pushed',P.pushKeys.join()==='a');
P=K.plan({keys:{a:1},hist:{}},{keys:{},hist:{}},{keys:{a:rem(2,50)},hist:{}},100);
ok('first sync: the cloud copy wins over a different local copy',P.applyKeys.a===2&&!P.pushKeys.length);
P=K.plan({keys:{},hist:{}},{keys:{},hist:{}},{keys:{a:rem(2,50)},hist:{}},100);
ok('an item only in the cloud is received',P.applyKeys.a===2);
P=K.plan({keys:{a:{x:1,y:2}},hist:{}},{keys:{},hist:{}},{keys:{a:rem({y:2,x:1},50)},hist:{}},100);
ok('same content in a different key order is not a change',!P.pushKeys.length&&!Object.keys(P.applyKeys).length);
P=K.plan({keys:{a:3},hist:{}},{keys:{a:meta(1,50)},hist:{}},{keys:{a:rem(1,50)},hist:{}},100);
ok('changed here only: push',P.pushKeys.join()==='a');
P=K.plan({keys:{a:1},hist:{}},{keys:{a:meta(1,50)},hist:{}},{keys:{a:rem(5,80)},hist:{}},100);
ok('changed in the cloud only: apply',P.applyKeys.a===5&&!P.pushKeys.length);
P=K.plan({keys:{a:3},hist:{}},{keys:{a:meta(1,50,90)},hist:{}},{keys:{a:rem(5,80)},hist:{}},100);
ok('both changed, local newer: local wins',P.pushKeys.join()==='a'&&!('a' in P.applyKeys));
P=K.plan({keys:{a:3},hist:{}},{keys:{a:meta(1,50,60)},hist:{}},{keys:{a:rem(5,80)},hist:{}},100);
ok('both changed, cloud newer: cloud wins',P.applyKeys.a===5&&!P.pushKeys.length);
// history
const w1={id:'w1',sets:[1]},w2={id:'w2',sets:[2]},w1e={id:'w1',sets:[1,2]};
P=K.plan({keys:{},hist:{w1:w1}},{keys:{},hist:{}},E,100);
ok('a finished workout here is pushed',P.pushHist.join()==='w1');
P=K.plan({keys:{},hist:{}},{keys:{},hist:{}},{keys:{},hist:{w2:rem(w2,50)}},100);
ok('a workout from another phone is received',P.applyHist.w2&&P.applyHist.w2.id==='w2');
P=K.plan({keys:{},hist:{}},{keys:{},hist:{w1:meta(w1,50)}},{keys:{},hist:{w1:rem(w1,50)}},100);
ok('deleted here (cloud unchanged): a deleted marker is sent',P.tombHist.join()==='w1'&&!Object.keys(P.applyHist).length);
P=K.plan({keys:{},hist:{w1:w1}},{keys:{},hist:{w1:meta(w1,50)}},{keys:{},hist:{w1:rem(null,70,true)}},100);
ok('deleted on the other phone: deleted here too',P.applyHist.w1===null);
P=K.plan({keys:{},hist:{w1:w1e}},{keys:{},hist:{w1:meta(w1,50,90)}},{keys:{},hist:{w1:rem(null,70,true)}},100);
ok('edited here after it was deleted elsewhere: the edit brings it back',P.pushHist.join()==='w1');
P=K.plan({keys:{},hist:{w1:w1e}},{keys:{},hist:{w1:meta(w1,50,60)}},{keys:{},hist:{w1:rem(null,70,true)}},100);
ok('edited here before it was deleted elsewhere: deletion wins',P.applyHist.w1===null);
P=K.plan({keys:{},hist:{w1:w1e}},{keys:{},hist:{w1:meta(w1,50)}},{keys:{},hist:{w1:rem(w1,50)}},100);
ok('a workout edited here is pushed',P.pushHist.join()==='w1');
P=K.plan({keys:{},hist:{}},{keys:{},hist:{w1:meta(w1,50)}},{keys:{},hist:{w1:rem(w1e,90)}},100);
ok('deleted here but edited later elsewhere: it comes back',P.applyHist.w1&&P.applyHist.w1.sets.length===2&&!P.tombHist.length);
P=K.plan({keys:{},hist:{}},{keys:{},hist:{w1:{tomb:1,ts:50}}},{keys:{},hist:{w1:rem(null,50,true)}},100);
ok('a settled deletion stays quiet',!P.tombHist.length&&!P.pushHist.length&&!Object.keys(P.applyHist).length);
// touch
const loc={keys:{a:3},hist:{}},m={keys:{a:meta(1,50)},hist:{}};K.touch(loc,m,77);
ok('touch remembers when a local change was first seen',m.keys.a.lts===77);
// app hooks
const load=require('./load-app.js'),KEY='workout-platform-05-t14';
{const B=load({__prod:true}),A=B.win.PPApp;
 ok('the app gives sync its saved data',A&&typeof A.syncGet==='function'&&Array.isArray(A.syncGet().history));
 const h0=A.syncGet().history.length,w={id:'hx1',dayId:'x',date:'2026-12-28',startedAt:1999999999000,endedAt:1999999999999,locId:'home',idx:0,sets:[{t:1999999999100,exId:'Squat',kind:'work',setNo:1,weight:100,reps:5,u:'lb',lk:'Squat'}]};
 const r1=A.syncApply({keys:{settings:Object.assign({},A.syncGet().settings,{warmupRest:77})},hist:{hx1:w}});
 ok('received settings and a workout are applied and saved',r1===true&&A.syncGet().settings.warmupRest===77&&A.syncGet().history.length===h0+1&&JSON.parse(B.store[KEY]).history.some(x=>x.id==='hx1'));
 A.syncApply({keys:{},hist:{hx1:null}});
 ok('a received delete removes the workout',A.syncGet().history.length===h0);
 A.syncGet().session={x:1};
 ok('nothing is applied during a workout in progress',A.syncApply({keys:{settings:{unit:'kg'}},hist:{}})===false&&A.syncGet().settings.unit!=='kg');
}
console.log(JSON.stringify({passed:R.filter(x=>x.pass).length,total:R.length,failed:R.filter(x=>!x.pass)},null,1));
