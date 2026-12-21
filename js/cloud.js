// Logins and saving. The page works without this; progress then stays in the browser.
import {SUPABASE_URL,SUPABASE_KEY,GOOGLE_SIGN_IN} from '../config.js?v=20261221b';
import {base,copy,merge,norm} from './state.js?v=20261221b';
const KEY='countcoach.v2',OUT='countcoach.out';
const ls={get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch{return null}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}},del(k){try{localStorage.removeItem(k)}catch{}}};
const keyFor=u=>u?KEY+'.'+u:KEY;
export const enabled=!!(SUPABASE_URL&&SUPABASE_KEY),google=enabled&&GOOGLE_SIGN_IN;
export const C={S:base(),user:null,admin:false,st:enabled?'out':'local',rev:0,ready:false,recovery:false,booting:false,notice:'',on:()=>{}};
let sb=null,timer=0,busy=false,dirty=false,fail=0,gen=0;
const site=()=>location.origin+location.pathname;
export function save(){C.S.upd=Date.now();ls.set(keyFor(C.S.uid),C.S);if(C.user){dirty=true;later()}C.on('saved')}
export function logDrill(d){C.S.log.push(d);C.S.log=C.S.log.slice(-100);const q=ls.get(OUT)||[];q.push({...d,uid:C.S.uid});ls.set(OUT,q.slice(-300))}
const later=(ms=1500)=>{if(C.ready&&!timer)timer=setTimeout(()=>{timer=0;push()},ms)};
export async function push(){if(!C.ready||busy||!dirty)return;busy=true;dirty=false;const g=gen;C.st='saving';C.on('status');let wait=1500;
  try{const u=C.user.id;const{data,error}=await sb.rpc('save_progress',{p_state:copy(C.S),p_rev:C.rev});if(error)throw error;if(g!==gen)return;
    if(data==null){await pull();dirty=true;wait=200}else C.rev=data;
    const q=(ls.get(OUT)||[]).filter(d=>!d.uid||d.uid===u);
    if(q.length){const{error:e}=await sb.from('drills').upsert(q.map(d=>({user_id:u,id:d.id,lesson:d.node,correct:d.ok,answered:d.n,passed:d.pass,detail:d.x||'',played_at:new Date(d.t).toISOString()})),{onConflict:'user_id,id',ignoreDuplicates:true});
      if(e)throw e;const sent=new Set(q.map(d=>d.id));ls.set(OUT,(ls.get(OUT)||[]).filter(d=>!sent.has(d.id)))}
    if(g!==gen)return;fail=0;C.st='saved'}
  catch{if(g===gen){dirty=true;C.st='retry';wait=Math.min(60000,3000*2**fail++)}}
  finally{busy=false;if(g===gen){if(dirty)later(wait);C.on('status')}}}
async function pull(){const{data,error}=await sb.from('progress').select('state,rev').eq('user_id',C.user.id).maybeSingle();if(error)throw error;
  if(data){C.S=merge(C.S,data.state);C.S.uid=C.user.id;C.rev=data.rev}else C.rev=0;ls.set(keyFor(C.user.id),C.S)}
async function enter(user){const g=++gen;C.user=user;C.ready=false;C.st='link';C.on('status');
  // Practice done before signing in joins this account. Another account's copy never does.
  const guest=C.S.uid?null:C.S,mine=ls.get(keyFor(user.id));if(C.S.uid!==user.id){C.S=mine?norm(mine):base();C.S.uid=user.id;C.rev=0}
  for(let n=0;;n++)try{await pull();if(g!==gen)return;
    const{data:p,error}=await sb.from('profiles').select('title,last_name').eq('user_id',user.id).maybeSingle();if(error)throw error;const{data:a}=await sb.rpc('is_admin');if(g!==gen)return;
    if(guest&&guest.upd){guest.epoch=C.S.epoch;C.S=merge(C.S,guest)}C.S.uid=user.id;
    const m=user.user_metadata||{};
    if(p)C.S.who={title:p.title,last:p.last_name};else if(m.last_name)C.S.who={title:['Mr.','Ms.','Mrs.','Mx.'].includes(m.title)?m.title:'',last:String(m.last_name).slice(0,40)};
    if(!p&&C.S.who?.last)await putName(C.S.who);
    if(g!==gen)return;C.admin=!!a;C.ready=true;C.booting=false;ls.del(KEY);save();C.on('user');return}
  catch{if(g!==gen)return;C.st='retry';if(C.booting){C.booting=false;C.on('user')}C.on('status');await new Promise(r=>setTimeout(r,Math.min(60000,3000*2**n)));if(g!==gen)return}}
const putName=async w=>{const{error}=await sb.from('profiles').upsert({user_id:C.user.id,title:w.title||'',last_name:w.last},{onConflict:'user_id'});return error};
export async function setName(w){C.S.who=w;save();if(C.ready){const e=await putName(w);if(e)return'Your name is saved here but not in your account yet. Try again in a minute.'}return''}
const words=e=>{const c=e?.code||'',m=e?.message||'';return c==='invalid_credentials'?'That email and password don’t match. Check both, or reset your password.':c==='email_not_confirmed'?'Open the confirmation email first, then sign in.':c==='user_already_exists'||c==='email_exists'?'That email already has an account. Sign in instead.':c==='weak_password'?'Pick a stronger password: at least 8 characters, and not a common one.':/rate_limit/.test(c)?'Too many tries for now. Wait a few minutes and try again.':c==='same_password'?'That is your current password. Pick a new one.':/fetch|network/i.test(m)?'Can’t reach the login service. Check your connection and try again.':m||'That didn’t work. Try again.'};
export const auth={
  async up(email,password,who){const{data,error}=await sb.auth.signUp({email,password,options:{emailRedirectTo:site(),data:{title:who.title,last_name:who.last}}});if(error)return{err:words(error)};return data.session?{}:{msg:'Check your email for a confirmation link. If you already have an account, sign in instead.'}},
  async in(email,password){const{error}=await sb.auth.signInWithPassword({email,password});return error?{err:words(error)}:{}},
  async google(){const{error}=await sb.auth.signInWithOAuth({provider:'google',options:{redirectTo:site()}});return error?{err:words(error)}:{}},
  async forgot(email){const{error}=await sb.auth.resetPasswordForEmail(email,{redirectTo:site()});return error?{err:words(error)}:{msg:'If that email has an account, a reset link is on its way. Open it in this browser.'}},
  async password(p){const{error}=await sb.auth.updateUser({password:p});if(error)return{err:words(error)};C.recovery=false;return{msg:'Password changed.'}},
  async out(){if(timer){clearTimeout(timer);timer=0}await push();if(dirty)return{err:'Your last answers aren’t saved to your account yet. Check your connection, then sign out.'};const u=C.user.id;await sb.auth.signOut({scope:'local'});ls.del(keyFor(u));return{}},
  async remove(){const u=C.user.id,{error}=await sb.rpc('delete_my_account');if(error)return{err:words(error)};gen++;await sb.auth.signOut({scope:'local'}).catch(()=>{});ls.del(keyFor(u));ls.set(OUT,(ls.get(OUT)||[]).filter(d=>d.uid!==u));return{}},
  async players(){const{data,error}=await sb.rpc('admin_players');return error?{err:words(error)}:{rows:data}}};
function left(){gen++;clearTimeout(timer);timer=0;dirty=false;C.user=null;C.admin=false;C.ready=false;C.rev=0;C.st='out';C.S=norm(ls.get(KEY));C.S.uid=null;C.on('user')}
export function start(on){C.on=on;C.S=norm(ls.get(KEY));C.S.uid=null;if(!enabled)return;
  if(!window.supabase){C.st='down';return}
  const q=new URLSearchParams(location.search);if(q.get('error_description'))C.notice=q.get('error_description').slice(0,200);
  try{C.booting=Object.keys(localStorage).some(k=>/^sb-.*-auth-token$/.test(k))||q.has('code')}catch{}
  sb=window.supabase.createClient(SUPABASE_URL,SUPABASE_KEY,{auth:{flowType:'pkce',detectSessionInUrl:true,persistSession:true}});
  // Supabase asks that its own calls are not made inside this callback, hence setTimeout.
  sb.auth.onAuthStateChange((ev,s)=>setTimeout(()=>{if(ev==='INITIAL_SESSION'&&location.search)history.replaceState(null,'',location.pathname+location.hash);
    if(ev==='PASSWORD_RECOVERY'){C.recovery=true;C.on('recovery')}
    if(s?.user){if(C.user?.id!==s.user.id)enter(s.user)}else if(C.user||C.booting){C.booting=false;left()}},0));
  addEventListener('online',()=>{if(dirty){clearTimeout(timer);timer=0;push()}});
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&dirty){clearTimeout(timer);timer=0;push()}})}
export const status=()=>({local:'Saved in this browser only',out:'Not signed in. Saved in this browser only',link:'Opening your account...',saving:'Saving...',saved:'Saved to your account',retry:'Can’t reach your account. Retrying',down:'Logins didn’t load. Saved in this browser only'}[C.st]);
