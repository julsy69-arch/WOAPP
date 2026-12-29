// Sign-in and live sync for P&P Lift (Google sign-in + Firebase Cloud Firestore).
// Runs in the browser with the Firebase web SDK (loaded only after you tap Sign in, so the app still starts offline),
// and in the Android wrapper through window.PPSyncNative (wrapper-sync-native.js), which uses the native Firebase plugins.
// What syncs: every setting, plan, stored plan, gear, schedule, body weight and steps, and every finished workout (one record each).
// What does not sync: a workout in progress (it syncs when you finish it), Health Connect itself (each phone keeps its own),
// and the app's internal one-time migration markers.
// Conflicts: the newest change wins, per item (one setting group, one plan list, or one workout). Deleting a workout leaves a
// small "deleted" marker so the other phone deletes it too.
// It talks to the app only through window.PPApp.syncGet / syncApply.
(function(){
 'use strict';
 var SKIP={session:1,app:1,schema:1,history:1,preloadV:1,personalV:1,testPurgedV:1,fixV:1};
 var MAXLEN=900000;

 // ---------- pure core (also used by tests/sync-test.js) ----------
 function canon(v){
  if(v===null||typeof v!=='object')return JSON.stringify(v===undefined?null:v);
  if(Array.isArray(v))return '['+v.map(canon).join(',')+']';
  return '{'+Object.keys(v).sort().filter(function(k){return v[k]!==undefined}).map(function(k){return JSON.stringify(k)+':'+canon(v[k])}).join(',')+'}';
 }
 function hash(s){
  var h1=0xdeadbeef,h2=0x41c6ce57,i,c;
  for(i=0;i<s.length;i++){c=s.charCodeAt(i);h1=Math.imul(h1^c,2654435761);h2=Math.imul(h2^c,1597334677)}
  h1=Math.imul(h1^(h1>>>16),2246822507)^Math.imul(h2^(h2>>>13),3266489909);
  h2=Math.imul(h2^(h2>>>16),2246822507)^Math.imul(h1^(h1>>>13),3266489909);
  return (h2>>>0).toString(16)+(h1>>>0).toString(16)+'.'+s.length;
 }
 function hashOf(v){return hash(canon(v))}
 function union(){var o={};for(var i=0;i<arguments.length;i++)Object.keys(arguments[i]||{}).forEach(function(k){o[k]=1});return Object.keys(o)}

 // Decide one item. L = local hash or null, M = remembered {h,ts,lts,tomb}, R = remote {h,ts,del}.
 // Returns 'push', 'apply', 'delete-local', 'push-tomb', or 'same'.
 function decide(L,M,R,now,isHist){
  if(M&&M.tomb)M=null;
  if(!R)return L!==null?'push':'none';
  if(R.del){
   if(L===null)return 'same';
   if(!M)return 'push';
   var ch=L!==M.h;
   if(ch&&(M.lts||now)>R.ts)return 'push';
   return 'delete-local';
  }
  if(L===null){
   if(isHist&&M&&M.h===R.h&&M.ts===R.ts)return 'push-tomb';
   return 'apply';
  }
  if(L===R.h)return 'same';
  if(!M)return 'apply';
  var lc=L!==M.h,rc=R.ts!==M.ts||R.h!==M.h;
  if(lc&&!rc)return 'push';
  if(!lc)return 'apply';
  return (M.lts||now)>R.ts?'push':'apply';
 }
 function plan(local,meta,remote,now){
  var out={pushKeys:[],pushHist:[],tombHist:[],applyKeys:{},applyHist:{},meta:{keys:{},hist:{}}};
  union(local.keys,remote.keys,meta.keys).forEach(function(k){
   var has=Object.prototype.hasOwnProperty.call(local.keys,k),L=has?hashOf(local.keys[k]):null,R=remote.keys[k],M=meta.keys[k];
   var d=decide(L,M,R,now,false);
   if(d==='push'){out.pushKeys.push(k);out.meta.keys[k]={h:L,ts:now}}
   else if(d==='apply'){out.applyKeys[k]=R.val;out.meta.keys[k]={h:R.h,ts:R.ts}}
   else if(d==='same'){if(R)out.meta.keys[k]={h:R.h,ts:R.ts}}
  });
  union(local.hist,remote.hist,meta.hist).forEach(function(id){
   var has=Object.prototype.hasOwnProperty.call(local.hist,id),L=has?hashOf(local.hist[id]):null,R=remote.hist[id],M=meta.hist[id];
   var d=decide(L,M,R,now,true);
   if(d==='push'){out.pushHist.push(id);out.meta.hist[id]={h:L,ts:now}}
   else if(d==='apply'){out.applyHist[id]=R.val;out.meta.hist[id]={h:R.h,ts:R.ts}}
   else if(d==='push-tomb'){out.tombHist.push(id);out.meta.hist[id]={tomb:1,ts:now}}
   else if(d==='delete-local'){out.applyHist[id]=null;out.meta.hist[id]={tomb:1,ts:R.ts}}
   else if(d==='same'){out.meta.hist[id]=R&&R.del?{tomb:1,ts:R.ts}:(R?{h:R.h,ts:R.ts}:undefined);if(!out.meta.hist[id])delete out.meta.hist[id]}
  });
  return out;
 }
 // remember when a local change was first seen (used only when both phones changed the same item)
 function touch(local,meta,now){
  Object.keys(local.keys).forEach(function(k){var M=meta.keys[k];if(M&&!M.tomb&&!M.lts&&hashOf(local.keys[k])!==M.h)M.lts=now});
  Object.keys(local.hist).forEach(function(id){var M=meta.hist[id];if(M&&!M.tomb&&!M.lts&&hashOf(local.hist[id])!==M.h)M.lts=now});
 }
 var core={canon:canon,hashOf:hashOf,decide:decide,plan:plan,touch:touch,SKIP:SKIP};
 window.PPSyncCore=core;

 // ---------- transport + app glue ----------
 // Fill these from Firebase console > Project settings > Your apps > Web app (SDK setup and configuration). Already filled in for pin-and-plate-lift. Leave apiKey empty to keep web sign-in off.
 var WEB_CONFIG={apiKey:'AIzaSyBLaQnBd8rFwCAYjaC20g6-6eFWJ6S6cRQ',authDomain:'pin-and-plate-lift.firebaseapp.com',projectId:'pin-and-plate-lift',appId:'1:674007232289:web:b20b2ca1bb627256b4d860'};
 var SDK='https://www.gstatic.com/firebasejs/12.0.0/';
 function webTransport(){
  var cfg=window.PPFirebaseWeb||WEB_CONFIG;
  if(!cfg||!cfg.apiKey||!cfg.projectId)return null;
  var mods=null;
  function load(){
   if(mods)return mods;
   mods=Promise.all([import(SDK+'firebase-app.js'),import(SDK+'firebase-auth.js'),import(SDK+'firebase-firestore.js')]).then(function(m){
    var app=m[0].initializeApp({apiKey:cfg.apiKey,authDomain:cfg.authDomain||(cfg.projectId+'.firebaseapp.com'),projectId:cfg.projectId,appId:cfg.appId});
    return {A:m[1],F:m[2],auth:m[1].getAuth(app),db:m[2].getFirestore(app)};
   });
   return mods;
  }
  function usr(u){return u?{uid:u.uid,email:u.email||u.displayName||''}:null}
  return {
   signIn:function(){return load().then(function(x){return x.A.signInWithPopup(x.auth,new x.A.GoogleAuthProvider()).then(function(r){return usr(r.user)})})},
   signOut:function(){return load().then(function(x){return x.A.signOut(x.auth)})},
   current:function(){return load().then(function(x){return x.auth.authStateReady().then(function(){return usr(x.auth.currentUser)})})},
   listen:function(path,cb){return load().then(function(x){
    return x.F.onSnapshot(x.F.collection(x.db,path),function(snap){cb(snap.docs.map(function(d){return {id:d.id,data:d.data()}}),null)},function(err){cb([],err)})})},
   stop:function(h){try{if(typeof h==='function')h()}catch(e){}},
   put:function(path,data){return load().then(function(x){return x.F.setDoc(x.F.doc(x.db,path),data)})}
  };
 }
 try{
  var T=null;
  // the wrapper's native connection is added after the app loads, so pick the connection a moment later
  setTimeout(function(){T=window.PPSyncNative||webTransport();refreshCard()},0);
  var LS_ON='pp-sync-on',LS_META='pp-sync-meta',LS_DEV='pp-sync-dev',LS_LAST='pp-sync-last',LS_STATE='workout-platform-05-t14';
  function lsGet(k){try{return localStorage.getItem(k)}catch(e){return null}}
  function lsSet(k,v){try{localStorage.setItem(k,v);return true}catch(e){return false}}
  var dev=lsGet(LS_DEV);if(!dev){dev='d'+Math.random().toString(36).slice(2,10);lsSet(LS_DEV,dev)}
  var user=null,meta=loadMeta(),remote={keys:{},hist:{}},listeners=[],ready={data:false,workouts:false},busy=false,again=false,applying=false,debT=null,status='',deferredT=null;
  function loadMeta(){try{var m=JSON.parse(lsGet(LS_META)||'null');if(m&&m.keys&&m.hist)return m}catch(e){}return {uid:null,keys:{},hist:{}}}
  function saveMeta(){lsSet(LS_META,JSON.stringify(meta))}
  function errText(e){return (e&&(e.message||e.errorMessage))||String(e)}
  function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;')}
  function setStatus(t){status=t;var el=document.getElementById('pp-sync-status');if(el)el.innerHTML=statusHtml()}
  function lastText(){return lsGet(LS_LAST)||''}
  function statusHtml(){
   if(!T)return 'Sign-in is not set up in this browser yet. It needs the Firebase web settings.';
   if(!user)return esc(status||'Not signed in. Your data stays only on this device.');
   return esc((user.email||'Signed in')+' - '+(status||lastText()||'Starting...'));
  }
  function appOk(){var A=window.PPApp;return A&&typeof A.syncGet==='function'&&typeof A.syncApply==='function'}
  function readLocal(){
   var st=window.PPApp.syncGet(),o={keys:{},hist:{}};
   Object.keys(st).forEach(function(k){if(!SKIP[k]&&st[k]!==undefined)o.keys[k]=st[k]});
   (st.history||[]).forEach(function(w){if(w&&w.id!==undefined)o.hist[String(w.id)]=w});
   return o;
  }
  function inSession(){try{return !!window.PPApp.syncGet().session}catch(e){return false}}
  function base(){return 'users/'+user.uid}
  function docId(id){return encodeURIComponent(id).replace(/%/g,'_x')}
  function put(col,id,data){return T.put(base()+'/'+col+'/'+docId(id),data)}

  function ingest(col,snaps){
   (snaps||[]).forEach(function(s){
    var d=s&&s.data;if(!d)return;
    try{
     if(col==='data'){var k=d.k||s.id;if(typeof d.v!=='string')return;var val=JSON.parse(d.v);remote.keys[k]={val:val,h:hashOf(val),ts:Number(d.ts)||0}}
     else{var id=d.id!==undefined?String(d.id):s.id;
      if(d.del){remote.hist[id]={del:true,ts:Number(d.ts)||0}}
      else if(typeof d.v==='string'){var w=JSON.parse(d.v);remote.hist[id]={val:w,h:hashOf(w),ts:Number(d.ts)||0}}}
    }catch(e){}
   });
   ready[col]=true;
  }
  function listen(){
   stopListening();ready={data:false,workouts:false};remote={keys:{},hist:{}};
   ['data','workouts'].forEach(function(col){
    var r;
    try{
     r=T.listen(base()+'/'+col,function(snaps,err){
      if(err){setStatus('Sync listener problem: '+errText(err));return}
      ingest(col,snaps);schedule(400);
     });
    }catch(e){setStatus('Could not start live sync: '+errText(e));return}
    Promise.resolve(r).then(function(h){if(h!==undefined&&h!==null)listeners.push(h)},function(e){setStatus('Could not start live sync: '+errText(e))});
   });
  }
  function stopListening(){var l=listeners;listeners=[];l.forEach(function(h){try{T.stop(h)}catch(e){}})}
  function schedule(ms){clearTimeout(debT);debT=setTimeout(run,ms||0)}

  function run(){
   if(!T||!user||!ready.data||!ready.workouts)return Promise.resolve();
   if(!appOk()){setStatus('The app is not ready for sync yet.');return Promise.resolve()}
   if(busy){again=true;return Promise.resolve()}
   if(inSession()){setStatus('A workout is in progress. Sync resumes when it ends.');clearTimeout(deferredT);deferredT=setTimeout(function(){schedule(0)},20000);return Promise.resolve()}
   busy=true;
   var now=Date.now(),first=meta.uid!==user.uid;
   if(first){meta={uid:user.uid,keys:{},hist:{}};try{var cur=lsGet(LS_STATE);if(cur)lsSet(LS_STATE+'-presync',cur)}catch(e){}}
   var local=readLocal();
   core.touch(local,meta,now);
   var P=core.plan(local,meta,remote,now),jobs=[],skipped=[];
   P.pushKeys.forEach(function(k){var v=JSON.stringify(local.keys[k]);if(v.length>MAXLEN){skipped.push(k);delete P.meta.keys[k];return}
    jobs.push(put('data',k,{k:k,v:v,ts:now,dev:dev}).then(function(){remote.keys[k]={val:local.keys[k],h:hashOf(local.keys[k]),ts:now}}))});
   P.pushHist.forEach(function(id){jobs.push(put('workouts',id,{id:id,v:JSON.stringify(local.hist[id]),del:false,ts:now,dev:dev}).then(function(){remote.hist[id]={val:local.hist[id],h:hashOf(local.hist[id]),ts:now}}))});
   P.tombHist.forEach(function(id){jobs.push(put('workouts',id,{id:id,v:'',del:true,ts:now,dev:dev}).then(function(){remote.hist[id]={del:true,ts:now}}))});
   return Promise.all(jobs).then(function(){
    var nApply=Object.keys(P.applyKeys).length+Object.keys(P.applyHist).length;
    if(nApply){
     applying=true;
     var ok=false;try{ok=window.PPApp.syncApply({keys:P.applyKeys,hist:P.applyHist})}finally{applying=false}
     if(!ok)throw new Error('The app could not take the synced changes (a workout may have just started).');
    }
    var keep={keys:{}};
    Object.keys(meta.keys).forEach(function(k){if(!(k in P.meta.keys)&&k in local.keys&&!(k in remote.keys))keep.keys[k]=meta.keys[k]});
    meta={uid:user.uid,keys:Object.assign(keep.keys,P.meta.keys),hist:P.meta.hist};
    saveMeta();
    var t=new Date().toLocaleString()+' - sent '+(P.pushKeys.length+P.pushHist.length+P.tombHist.length-skipped.length)+', received '+nApply+(skipped.length?'. Too large to sync: '+skipped.join(', '):'');
    lsSet(LS_LAST,'Last sync '+t);setStatus('Last sync '+t);
   }).then(function(){busy=false;if(again){again=false;schedule(300)}},function(e){busy=false;setStatus('Sync failed: '+errText(e));again=false});
  }

  window.__ppSaved=function(){
   if(applying||!user)return;
   clearTimeout(debT);debT=setTimeout(function(){
    if(appOk()){var l=readLocal();core.touch(l,meta,Date.now());saveMeta()}
    run();
   },2500);
  };

  function start(u){user=u;lsSet(LS_ON,'1');setStatus('Connecting...');refreshCard();listen()}
  function signIn(){
   if(!T)return Promise.reject(new Error('Sign-in is not set up in this browser yet.'));
   setStatus('Signing in...');
   return Promise.resolve(T.signIn()).then(function(u){if(!u)throw new Error('No account was returned.');start(u)});
  }
  function signOut(){
   stopListening();clearTimeout(debT);
   return Promise.resolve(T&&T.signOut()).then(function(){},function(){}).then(function(){
    user=null;lsSet(LS_ON,'0');meta={uid:null,keys:{},hist:{}};saveMeta();status='Signed out. Your data stays on this device.';refreshCard();
   });
  }
  function resume(){
   if(!T||lsGet(LS_ON)!=='1')return;
   Promise.resolve(T.current()).then(function(u){
    if(u){if(!user||user.uid!==u.uid)start(u);else schedule(500)}
    else{status='Signed out. Tap Sign in with Google.';refreshCard()}
   },function(){});
  }
  setTimeout(resume,2000);
  document.addEventListener('visibilitychange',function(){if(!document.hidden)setTimeout(resume,1000)});
  if(window.addEventListener)window.addEventListener('online',function(){if(user)schedule(1000)});

  function work(label,fn){setStatus(label+'...');Promise.resolve().then(fn).then(function(){},function(e){setStatus(label+' failed: '+errText(e))})}
  function cardHtml(){
   return '<h3>Sign in and sync</h3><p class="small" id="pp-sync-status">'+statusHtml()+'</p>'+
    (!T?'':(user?'<button class="big" id="pp-sync-now">Sync now</button><button class="big" id="pp-sync-out">Sign out</button>':'<button class="big" id="pp-sync-in">Sign in with Google</button>'))+
    '<p class="small">Keeps your history, plans and settings the same on every device you sign in on. The newest change wins. A workout in progress syncs when you finish it. Health Connect data stays on each phone.</p>';
  }
  function refreshCard(){var c=document.getElementById('pp-sync-card');if(c)c.innerHTML=cardHtml()}
  function injectCard(){
   try{if(document.getElementById('pp-sync-card'))return;
    var main=document.getElementById('main');if(!main)return;
    var anchor=document.getElementById('pp-hc-card');
    if(!anchor){var bt=main.querySelector('button[data-a="setsub"][data-s="backup"]');if(!bt)return;anchor=bt.closest?bt.closest('.card'):bt.parentNode}
    if(!anchor||!anchor.parentNode)return;
    var c=document.createElement('div');c.className='card';c.id='pp-sync-card';c.innerHTML=cardHtml();
    anchor.parentNode.insertBefore(c,anchor.nextSibling);
   }catch(e){}
  }
  document.addEventListener('click',function(e){
   var id=e&&e.target&&e.target.id;
   if(id==='pp-sync-in')work('Sign in',signIn);
   else if(id==='pp-sync-now')work('Sync',function(){schedule(0);return Promise.resolve()});
   else if(id==='pp-sync-out')work('Sign out',signOut);
  });
  if(typeof MutationObserver==='function')new MutationObserver(injectCard).observe(document.body,{childList:true,subtree:true});
  injectCard();
  window.PPSync={run:run,signIn:signIn,signOut:signOut,state:function(){return {user:user,meta:meta,remote:remote}}};
 }catch(e){try{console.warn('sync: not active',e)}catch(_){}}
})();
