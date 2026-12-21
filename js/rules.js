// Cards, counting and strategy. No page code here, so it can be tested on its own.
import {STRATEGY} from './strategy-data.js?v=20261221b';
export const RANKS=['A','2','3','4','5','6','7','8','9','10','J','Q','K'],TENS=['10','J','Q','K'];
export const SUITS=['♠︎','♥︎','♦︎','♣︎'];
export const NAME={H:'Hit',S:'Stand',D:'Double',P:'Split',Y:'Take insurance',N:'No insurance'};
export const hl=r=>'23456'.includes(r)?1:'789'.includes(r)?0:-1;
export const val=r=>r==='A'?11:TENS.includes(r)?10:+r;
export const rnd=n=>Math.floor(Math.random()*n);
export const pick=a=>a[rnd(a.length)];
export const sgn=n=>n>0?'+'+n:n<0?'−'+-n:'0';
export const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(2*Math.PI*Math.random());
export const mk=r=>({r,s:pick(SUITS)});
export function shuffle(c){for(let i=c.length-1;i>0;i--){const j=rnd(i+1);[c[i],c[j]]=[c[j],c[i]]}return c}
export function shoe(decks){const c=[];for(let d=0;d<decks;d++)for(const s of SUITS)for(const r of RANKS)c.push({r,s});return shuffle(c)}
export function total(cs){let t=0,a=0;for(const c of cs){t+=val(c.r);if(c.r==='A')a++}while(t>21&&a){t-=10;a--}return{t,soft:a>0}}
// The true count, dropped toward zero. Rounding down is also accepted, and so is using the nearest half deck.
export const trueCount=(rc,left)=>Math.trunc(rc/left)||0;
export function trueOk(a,rc,left){const half=Math.max(.5,Math.round(left*2)/2);return[left,half].some(d=>a===trueCount(rc,d)||a===Math.floor(rc/d))}
// Best play for these rules: {decks:1|2|4|6|8, h17, das}
export function play(cs,up,rules,canD=cs.length===2,canP=cs.length===2&&val(cs[0].r)===val(cs[1].r)){
  const T=STRATEGY[rules.decks+(rules.h17?'H':'S')],u=val(up.r)-2,{t,soft}=total(cs);
  if(canP){const p=val(cs[0].r)%11||1;if(T[rules.das?'y':'n'][p][u]==='P')return'P'}
  const a=soft?(t<13?'H':t>20?'S':T.s[t][u]):t<5?'H':t>19?'S':T.h[t][u];
  return a==='D'?(canD?'D':'H'):a==='E'?(canD?'D':'S'):a}
export function handKey(cs,up){const a=val(cs[0].r),b=val(cs[1].r),t=total(cs).t;return(a===b?'p'+a:cs.some(c=>c.r==='A')?'s'+t:'h'+t)+'v'+val(up.r)}
export function keyLabel(k){const kind=k[0],[a,b]=k.slice(1).split('v').map(Number),u=b===11?'A':b;return kind==='h'?`Hard ${a} vs ${u}`:kind==='s'?`Soft ${a} (A,${a-11}) vs ${u}`:`${a===11?'A,A':a+','+a} vs ${u}`}
const rankOf=v=>v===11?'A':v===10?pick(TENS):String(v);
export function fromKey(k){const kind=k[0],[n,u]=k.slice(1).split('v').map(Number);let cs;
  if(kind==='p')cs=[mk(rankOf(n)),mk(rankOf(n))];else if(kind==='s')cs=[mk('A'),mk(rankOf(n-11))];
  else{let a,b;do{a=2+rnd(9);b=n-a}while(b<2||b>10||a===b);cs=[mk(rankOf(a)),mk(rankOf(b))]}
  return{cs,up:mk(rankOf(u))}}
// kind: hard, soft, pair or any
export function dealHand(kind){const up=mk(pick(RANKS));if(kind==='any'){const x=Math.random();kind=x<.2?'pair':x<.45?'soft':'hard'}
  if(kind==='pair'){const r=pick(RANKS);return{cs:[mk(r),mk(r)],up}}
  if(kind==='soft')return{cs:[mk('A'),mk(String(2+rnd(8)))],up};
  let cs;do{cs=[mk(pick(RANKS.slice(1))),mk(pick(RANKS.slice(1)))]}while(val(cs[0].r)===val(cs[1].r)||(total(cs).t>=18&&Math.random()<.75)||(total(cs).t<8&&Math.random()<.7));return{cs,up}}
// The 18 most valuable count-based plays, for 4 to 8 decks with the dealer standing on soft 17
export const DEV=[['ins','Insurance, dealer shows A',null,'A',3,'Y','N'],['16v10','16 vs 10',['10','6'],'10',0,'S','H'],['15v10','15 vs 10',['10','5'],'10',4,'S','H'],['TTv5','10,10 vs 5',['K','Q'],'5',5,'P','S'],['TTv6','10,10 vs 6',['K','Q'],'6',4,'P','S'],['10v10','10 vs 10',['6','4'],'10',4,'D','H'],['12v3','12 vs 3',['10','2'],'3',2,'S','H'],['12v2','12 vs 2',['10','2'],'2',3,'S','H'],['11vA','11 vs A',['6','5'],'A',1,'D','H'],['9v2','9 vs 2',['5','4'],'2',1,'D','H'],['10vA','10 vs A',['6','4'],'A',4,'D','H'],['9v7','9 vs 7',['5','4'],'7',3,'D','H'],['16v9','16 vs 9',['10','6'],'9',5,'S','H'],['13v2','13 vs 2',['10','3'],'2',-1,'S','H'],['12v4','12 vs 4',['10','2'],'4',0,'S','H'],['12v5','12 vs 5',['10','2'],'5',-2,'S','H'],['12v6','12 vs 6',['10','2'],'6',-1,'S','H'],['13v3','13 vs 3',['10','3'],'3',-2,'S','H']].map(([id,label,h,up,idx,at,below])=>({id,label,h,up,idx,at,below}));
// At the table: the count-based play for this hand, if one applies under these rules
export function devPlay(cs,up,tc,rules,canD,canP){if(rules.h17||rules.decks<4)return null;const{t,soft}=total(cs);if(soft)return null;
  const id=(canP&&t===20?'TT':t)+'v'+(up.r==='A'?'A':val(up.r)),d=DEV.find(x=>x.id===id);if(!d)return null;
  if(cs.length===2&&val(cs[0].r)===val(cs[1].r)&&id[0]!=='T')return null;
  const a=tc>=d.idx?d.at:d.below;return(a==='D'&&!canD)||(a==='P'&&!canP)?null:a}
export const ramp=tc=>tc>=5?12:tc>=4?8:tc>=3?4:tc>=2?2:1,BETS=[1,2,4,8,12];
export const edge=tc=>-.005+.005*tc;
