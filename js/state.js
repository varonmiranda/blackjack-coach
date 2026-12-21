// One player's record: scores, weak spots, history and settings.
import {DEV,keyLabel} from './rules.js?v=20261221b';
export const pad2=n=>String(n).padStart(2,'0');
export const dayKey=(d=new Date())=>d.getFullYear()+'-'+pad2(d.getMonth()+1)+'-'+pad2(d.getDate());
export const DEFAULTS={speed:900,per:1,decks:6,h17:false,das:true,pen:75,ask:'running',checks:'random',length:'deck',seats:2};
export const base=()=>({v:2,who:null,goal:50,intro:false,pass:{},best:{},rev:{},it:{},day:{},lv:{},log:[],set:{...DEFAULTS},chips:500,joined:Date.now(),epoch:0,upd:0,uid:null});
export const copy=o=>JSON.parse(JSON.stringify(o));
// Saved records can come from another player (on the admin page), so every value is forced to its expected type.
const num=x=>Number.isFinite(+x)?+x:0,each=(o,f)=>Object.fromEntries(Object.entries(o&&typeof o==='object'?o:{}).map(([k,v])=>[k,f(v||0)])),nums=(...ks)=>v=>Object.fromEntries(ks.map(k=>[k,num(v[k])]));
export function norm(j){const o=Object.assign(base(),j&&typeof j==='object'?copy(j):{});
  o.it=each(o.it,nums('n','ok','ew','last'));o.day=each(o.day,nums('n','ok','ms','xp'));o.lv=each(o.lv,nums('n','ok','ms'));o.rev=each(o.rev,nums('box','due','last'));o.pass=each(o.pass,num);o.best=each(o.best,num);
  for(const k of['goal','chips','joined','epoch','upd'])o[k]=num(o[k]);o.who=o.who?.last?{title:String(o.who.title||''),last:String(o.who.last).slice(0,40)}:null;
  o.log=(Array.isArray(o.log)?o.log:[]).slice(-100).map(x=>({id:String(x?.id),t:num(x?.t),node:String(x?.node),ok:num(x?.ok),n:num(x?.n),pass:!!x?.pass,x:String(x?.x||'').slice(0,120)}));o.set=Object.assign({...DEFAULTS},o.set);
  if(![1,2,4,6,8].includes(o.set.decks))o.set.decks=6;for(const[k,a]of Object.entries({ask:['running','true','both'],checks:['random','end','both'],length:['half','deck','shoe'],per:[1,2],seats:[0,1,2],h17:[true,false],das:[true,false]}))if(!a.includes(o.set[k]))o.set[k]=DEFAULTS[k];o.set.speed=Math.min(2500,Math.max(150,+o.set.speed||900));o.set.pen=Math.min(90,Math.max(50,+o.set.pen||75));return o}
// Combines two copies of one record (two devices, or practice done before signing in). Safe to repeat.
export function merge(a,b){a=norm(a);b=norm(b);if(a.epoch!==b.epoch)return a.epoch>b.epoch?a:b;
  const[n,o]=a.upd>=b.upd?[a,b]:[b,a],r=copy(n);
  for(const k of['it','day','lv'])for(const[i,v]of Object.entries(o[k]))if(!r[k][i]||v.n>r[k][i].n)r[k][i]=copy(v);
  for(const[k,v]of Object.entries(o.rev))if(!r.rev[k]||v.last>r.rev[k].last)r.rev[k]=copy(v);
  for(const[k,v]of Object.entries(o.pass))r.pass[k]=Math.min(v,r.pass[k]||v);
  for(const[k,v]of Object.entries(o.best))r.best[k]=Math.min(v,r.best[k]||v);
  r.log=[...new Map([...o.log,...n.log].map(x=>[x.id,x])).values()].sort((x,y)=>x.t-y.t).slice(-100);
  r.joined=Math.min(n.joined,o.joined);r.intro=n.intro||o.intro;r.who=n.who||o.who;r.uid=n.uid||o.uid;return r}
// Records one answer. lv is the unit (1 to 6), it is the exact skill or hand, if any.
export function answer(S,lv,ok,ms,it,xp=1){const d=dayKey();
  const D=S.day[d]||(S.day[d]={n:0,ok:0,ms:0,xp:0}),L=S.lv[lv]||(S.lv[lv]={n:0,ok:0,ms:0}),t=Math.min(60000,Math.max(0,Math.round(ms)));
  for(const o of[D,L]){o.n++;o.ok+=ok?1:0;o.ms+=t}if(ok)D.xp+=xp;
  if(it){const k=S.it[it]||(S.it[it]={n:0,ok:0,ew:.7,last:0});k.n++;k.ok+=ok?1:0;k.ew=.7*k.ew+.3*(ok?1:0);k.last=Date.now()}}
export function bonus(S,xp){const d=dayKey();(S.day[d]||(S.day[d]={n:0,ok:0,ms:0,xp:0})).xp+=xp}
export const xpToday=S=>S.day[dayKey()]?.xp||0,xpAll=S=>Object.values(S.day).reduce((s,d)=>s+(d.xp||0),0);
export function streak(S){let n=0;const d=new Date();d.setHours(12,0,0,0);if(!S.day[dayKey(d)]?.n)d.setDate(d.getDate()-1);while(S.day[dayKey(d)]?.n){n++;d.setDate(d.getDate()-1)}return n}
export const lastDay=S=>Object.keys(S.day).filter(k=>S.day[k].n).sort().pop();
export function daysAway(S){const l=lastDay(S);if(!l)return null;const t=new Date();t.setHours(12,0,0,0);return Math.round((t-new Date(l+'T12:00'))/864e5)}
const SKILL={decks:[3,'Judging decks left from the tray'],true:[3,'Turning the running count into a true count'],run:[2,'Keeping the running count'],table:[5,'Keeping the count at the live table'],bet:[6,'Sizing the bet to the count']};
export function weakSpots(S){return Object.entries(S.it).filter(([,v])=>v.ok<v.n&&v.ew<.85).map(([id,v])=>{const i=id.indexOf(':'),p=id.slice(0,i),k=id.slice(i+1);let l=+p,label;
  if(p==='s'){if(!Object.hasOwn(SKILL,k))return null;[l,label]=SKILL[k]}else if(l===1)label=`Value of ${k}`;else if(l===4&&/^[hsp]\d+v\d+$/.test(k))label=keyLabel(k);else if(l===6)label=DEV.find(d=>d.id===k)?.label;
  return label?{id,l,k,label,...v}:null}).filter(Boolean).sort((a,b)=>a.ew-b.ew||(b.n-b.ok)-(a.n-a.ok))}
export function reviewed(S,id,passed){const r=S.rev[id]||(S.rev[id]={box:0,due:0,last:0});r.box=passed?Math.min(r.box+1,5):0;r.last=Date.now();r.due=r.last+[0,1,2,4,8,16][r.box]*864e5}
