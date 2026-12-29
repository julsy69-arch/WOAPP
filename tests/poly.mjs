// Stand-ins so pdf.js 6.5.438 loads in Node 20 (a current Chrome has these built in).
const IP=Object.getPrototypeOf(Object.getPrototypeOf([][Symbol.iterator]()));
function Iterator(){}; Iterator.prototype=IP; globalThis.Iterator=Iterator;
for(const [n,f] of Object.entries({join(s){return [...this].join(s)},toArray(){return [...this]},map(f){const it=this;return (function*(){let i=0;for(const x of it)yield f(x,i++)})()},filter(f){const it=this;return (function*(){let i=0;for(const x of it)if(f(x,i++))yield x})()},take(n){const it=this;return (function*(){let i=0;if(n<=0)return;for(const x of it){yield x;if(++i>=n)return}})()},forEach(f){let i=0;for(const x of this)f(x,i++)}})) if(!IP[n])Object.defineProperty(IP,n,{value:f,writable:true,configurable:true});
Promise.withResolvers=Promise.withResolvers||function(){let resolve,reject;const promise=new Promise((a,b)=>{resolve=a;reject=b});return{promise,resolve,reject}};
if(!Promise.try)Promise.try=function(f,...a){return new Promise(r=>r(f(...a)))};
if(!Math.sumPrecise)Math.sumPrecise=a=>{let s=0;for(const x of a)s+=x;return s};
if(!Uint8Array.prototype.toHex)Object.defineProperty(Uint8Array.prototype,"toHex",{value(){return [...this].map(b=>b.toString(16).padStart(2,"0")).join("")},configurable:true});
