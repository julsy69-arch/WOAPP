const _fs=require('fs'),_p=require('path');const APPFILE=process.env.APP_FILE||_p.join(__dirname,'..',_fs.readdirSync(_p.join(__dirname,'..')).filter(f=>/^workout-platform-05\d\d\.html$/.test(f)).sort().pop());
// Loads the app file into a simulated page (no real browser). Used by the screen and report tests.
const fs=require('fs'),vm=require('vm'),path=require('path');
module.exports=function(extra){
 let html=fs.readFileSync((extra&&extra.__file)||APPFILE,'utf8');
 if(!(extra&&extra.__prod)&&!(extra&&extra.__file))html=html.replace('const TEST_BUILD=false;','const TEST_BUILD=true;');
 const blocks=[];{let pos=0;for(;;){const a=html.indexOf('<script',pos);if(a<0)break;const a2=html.indexOf('>',a)+1,b=html.indexOf('</script>',a2);blocks.push(html.slice(a2,b));pos=b}}
 const store=Object.assign({},(extra&&extra.__seed)||{}),els={},handlers={},win={handlers:{}},ivs=[];
 if(extra&&extra.speechSynthesis)win.speechSynthesis=extra.speechSynthesis;
 const el=sel=>els[sel]||(els[sel]={value:'',innerHTML:'',textContent:'',dataset:{},style:{},classList:{toggle(){},add(){},remove(){}},setAttribute(){},appendChild(){},remove(){},click(){},files:[]});
 const doc={querySelector:s=>s==='meta[name=theme-color]'?null:el(s),querySelectorAll:()=>[],getElementById:s=>null,createElement:t=>el('new:'+t+Math.random()),head:{appendChild(){}},documentElement:{setAttribute(){}},body:{appendChild(){}},hidden:false,addEventListener:(t,f,cap)=>{(handlers[t]=handlers[t]||[]).push(f)}};
 win.addEventListener=(t,f)=>{(win.handlers[t]=win.handlers[t]||[]).push(f)};win.scrollTo=()=>{};
 const g=Object.assign({console,document:doc,window:win,localStorage:{getItem:k=>store[k]||null,setItem:(k,v)=>{store[k]=v},removeItem:k=>{delete store[k]}},navigator:{},setTimeout:f=>{try{f()}catch(e){}},clearTimeout(){},setInterval:f=>{ivs.push(f);return 0},clearInterval(){},Blob:function(p,o){this.parts=p;this.type=o&&o.type},URL:{createObjectURL:b=>{win.lastBlob=b;return ''},revokeObjectURL(){}},Image:function(){},Date,Math,JSON,Array,Object,Number,String,Error,Promise,Set,Map,RegExp,Uint8Array,Float32Array,isNaN,parseInt,parseFloat,atob,Response,TextDecoder,DecompressionStream,AudioContext:undefined},extra||{});
 const ctx=vm.createContext(g);ctx.globalThis=ctx;
 vm.runInContext(blocks[0],ctx);vm.runInContext(blocks[1],ctx);win.handlers.DOMContentLoaded.forEach(f=>f());
 return {ctx,els,el,handlers,win,store,blocks,html,ivs,main:()=>els['#main'].innerHTML,
  click:a=>{const b={dataset:a};(handlers.click||[]).forEach(f=>f({target:{closest:()=>b}}))},
  change:t=>(handlers.change||[]).forEach(f=>f({target:t})),WP:ctx.WP};
};
