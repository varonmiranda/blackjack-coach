// Works out basic strategy from first principles for each set of table rules and writes js/strategy-data.js.
// Method: exact expected value of every play, from the cards actually left in the shoe, given that the dealer
// has already checked for blackjack. Splits: one split only, as in the app; split aces get one card each.
// Run: node tools/make-strategy.mjs
import {writeFileSync} from 'node:fs';
import {Worker,isMainThread,parentPort,workerData} from 'node:worker_threads';
const UPS=[2,3,4,5,6,7,8,9,10,1];
export function solve(decks,h17){
  const base=Array.from({length:11},(_,i)=>i===0?0:i===10?16*decks:4*decks);
  const add=(t,s,c)=>{t+=c;if(c===1&&t+10<=21&&!s){return[t+10,true]}if(s&&t>21)return[t-10,false];return[t,s]};
  function dealer(shoe,up){ // outcome chances for 17..21, bust; no dealer blackjack
    const out=[0,0,0,0,0,0];let n=0;for(let i=1;i<=10;i++)n+=shoe[i];
    const go=(t,s,p,left)=>{if(t>21){out[5]+=p;return}if(t>17||(t===17&&!(s&&h17))){out[t-17]+=p;return}
      for(let c=1;c<=10;c++){if(!shoe[c])continue;const q=shoe[c]/left;shoe[c]--;const[a,b]=add(t,s,c);go(a,b,p*q,left-1);shoe[c]++}};
    const bad=up===1?10:up===10?1:0,tot=n-(bad?shoe[bad]:0),[t0,s0]=add(0,false,up);
    for(let c=1;c<=10;c++){if(c===bad||!shoe[c])continue;const q=shoe[c]/tot;shoe[c]--;const[a,b]=add(t0,s0,c);go(a,b,q,n-1);shoe[c]++}
    return out}
  const res={};
  for(const up of UPS){
    const shoe=base.slice();shoe[up]--;const memoS=new Map(),memoB=new Map();
    const key=()=>{let k=0;for(let i=1;i<=10;i++)k=k*22+(base[i]-shoe[i]);return k};
    const stand=t=>{if(t>21)return -1;const k=key();let d=memoS.get(k);if(!d){d=dealer(shoe,up);memoS.set(k,d)}let e=d[5];for(let i=0;i<5;i++)e+=d[i]*Math.sign(t-17-i);return e};
    // chance of drawing each card, allowing for the hidden card not making a blackjack
    const draw=()=>{let n=0;for(let i=1;i<=10;i++)n+=shoe[i];const bad=up===1?10:up===10?1:0,p=[];for(let c=1;c<=10;c++){if(!bad){p[c]=shoe[c]/n;continue}
      const nb=n-shoe[bad];p[c]=c===bad?shoe[c]/(n-1):shoe[c]/nb*(nb-1)/(n-1)}return p};
    const best=(t,s)=>{if(t>=21)return stand(t);const k=(key()*32+t)+(s?':s':'');const m=memoB.get(k);if(m!==undefined)return m;const e=Math.max(stand(t),hit(t,s));memoB.set(k,e);return e};
    const hit=(t,s)=>{const p=draw();let e=0;for(let c=1;c<=10;c++){if(!shoe[c])continue;shoe[c]--;const[a,b]=add(t,s,c);e+=p[c]*(a>21?-1:best(a,b));shoe[c]++}return e};
    const dbl=(t,s)=>{const p=draw();let e=0;for(let c=1;c<=10;c++){if(!shoe[c])continue;shoe[c]--;const[a]=add(t,s,c);e+=p[c]*(a>21?-1:stand(a));shoe[c]++}return 2*e};
    const acc={};
    for(let a=1;a<=10;a++)for(let b=a;b<=10;b++){if(a===1&&b===10)continue;
      const w=a===b?shoe[a]*(shoe[a]-1)/2:shoe[a]*shoe[b];if(w<=0)continue;shoe[a]--;shoe[b]--;
      let[t,s]=add(0,false,a);[t,s]=add(t,s,b);const e={S:stand(t),H:hit(t,s),D:dbl(t,s)};
      if(a===b){const one=das=>{const p=draw(),[t1,s1]=add(0,false,a);let x=0;for(let c=1;c<=10;c++){if(!shoe[c])continue;shoe[c]--;const[u,v]=add(t1,s1,c);x+=p[c]*(a===1?stand(u):Math.max(best(u,v),das?dbl(u,v):-9));shoe[c]++}return 2*x};
        for(const das of[true,false])acc['p'+a+(das?'y':'n')]={H:e.H,S:e.S,D:e.D,P:one(das)}}
      // two-card totals: pairs count toward the total only where no other hand makes it
      const id=(s?'s':'h')+t;if(a!==b||['h4','h20','s12'].includes(id)){const q=acc[id]||(acc[id]={H:0,S:0,D:0,w:0});for(const k of['H','S','D'])q[k]+=w*e[k];q.w+=w}
      shoe[a]++;shoe[b]++}
    for(const[id,e]of Object.entries(acc)){const w=e.w||1;let a;if(id[0]==='p'){const m=Math.max(e.H,e.S,e.D,e.P);a=e.P===m?'P':'-'}
      else{const H=e.H/w,S=e.S/w,D=e.D/w;a=D>H&&D>S?(S>H?'E':'D'):H>S?'H':'S'} // E = double, else stand
      (res[id]||(res[id]={}))[up]=a}}
  const line=id=>UPS.map(u=>res[id][u]).join('');
  const t={h:{},s:{},y:{},n:{}};for(let i=5;i<=19;i++)t.h[i]=line('h'+i);for(let i=13;i<=20;i++)t.s[i]=line('s'+i);
  for(let i=1;i<=10;i++){t.y[i]=line('p'+i+'y');t.n[i]=line('p'+i+'n')}return t}
if(!isMainThread&&workerData?.strategy){const[d,h]=workerData.strategy;parentPort.postMessage(solve(d,h))}
else if(process.argv[1]?.endsWith('make-strategy.mjs')){
  const jobs=[1,2,4,6,8].flatMap(d=>[[d,false],[d,true]]);
  const out=await Promise.all(jobs.map(j=>new Promise((ok,no)=>new Worker(new URL(import.meta.url),{workerData:{strategy:j}}).once('message',ok).once('error',no))));
  const all=Object.fromEntries(jobs.map(([d,h],i)=>[d+(h?'H':'S'),out[i]]));
  writeFileSync(new URL('../js/strategy-data.js',import.meta.url),'// Made by tools/make-strategy.mjs. Do not edit by hand.\n// Key: decks + S or H (dealer stands or hits on soft 17). Rows: h hard totals, s soft totals, y pairs with double after split, n pairs without.\n// Each row lists the play against dealer 2,3,4,5,6,7,8,9,10,A. H hit, S stand, D double else hit, E double else stand, P split, - play the total.\nexport const STRATEGY='+JSON.stringify(all).replace(/("\d[SH]":)/g,'\n$1')+';\n')}
