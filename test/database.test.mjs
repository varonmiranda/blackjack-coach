// Runs supabase/migrations/20261221000000_count_coach.sql on an in-memory Postgres and checks who can read and change what.
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {PGlite} from '@electric-sql/pglite';
const sql=readFileSync(new URL('../supabase/migrations/20261221000000_count_coach.sql',import.meta.url),'utf8');
const A='00000000-0000-0000-0000-00000000000a',B='00000000-0000-0000-0000-00000000000b',C='00000000-0000-0000-0000-00000000000c';
const db=new PGlite();
await db.exec(`create role anon;create role authenticated;create schema auth;
 create table auth.users(id uuid primary key,email varchar(255),created_at timestamptz default now(),last_sign_in_at timestamptz);
 create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('app.uid',true),'')::uuid$$;
 grant usage on schema auth,public to anon,authenticated;grant execute on function auth.uid() to anon,authenticated;
 alter default privileges in schema public grant all on tables to anon,authenticated;alter default privileges in schema public grant execute on functions to anon,authenticated;
 insert into auth.users(id,email) values('${A}','a@example.com'),('${B}','b@example.com'),('${C}','admin@example.com');`);
await db.exec(sql);await db.exec(sql); // twice: safe to run again
await db.exec(`insert into public.admins values('${C}')`);
const as=async(uid,q,p)=>{await db.exec(`set role ${uid?'authenticated':'anon'};select set_config('app.uid','${uid||''}',false)`);try{return (await db.query(q,p)).rows}finally{await db.exec('reset role')}};
const no=(uid,q,p)=>assert.rejects(as(uid,q,p));
const save=(u,s,r)=>as(u,'select public.save_progress($1::jsonb,$2) r',[JSON.stringify(s),r]).then(x=>x[0].r);
const drill=(u,id,ok=5,n=10)=>as(u,`insert into public.drills(user_id,id,lesson,correct,answered) values('${u}','${id}','x',${ok},${n})`);
test('players save and read only their own rows',async()=>{
  for(const[u,n]of[[A,'Ames'],[B,'Bell']]){await as(u,`insert into public.profiles(user_id,title,last_name) values('${u}','Ms.','${n}')`);assert.equal(await save(u,{who:n},0),1);await drill(u,'d1')}
  for(const t of['profiles','progress','drills']){const r=await as(A,`select user_id from public.${t}`);assert.deepEqual(r.map(x=>x.user_id),[A],t)}});
test('players cannot touch another player',async()=>{
  await no(A,`insert into public.drills(user_id,id,lesson,correct,answered) values('${B}','x','x',1,1)`);
  await no(A,`update public.profiles set user_id='${C}'`);
  await as(A,`update public.profiles set last_name='Hacked' where user_id='${B}'`);
  assert.equal((await as(B,'select last_name from public.profiles'))[0].last_name,'Bell')});
test('players cannot rewrite history or progress directly',async()=>{
  await no(A,'update public.drills set correct=99');await no(A,'delete from public.drills');
  await no(A,`update public.progress set state='{}'`);await no(A,`insert into public.progress(user_id,state) values('${A}','{}')`);
  await assert.rejects(drill(A,'d2',11,10))});
test('nobody can make themselves admin',async()=>{await no(A,`insert into public.admins values('${A}')`);await no(A,'select * from public.admins');await no(A,'select * from public.admin_players()');
  assert.equal((await as(A,'select public.is_admin() x'))[0].x,false)});
test('a stale save is refused, not overwritten',async()=>{assert.equal(await save(A,{v:2},1),2);assert.equal(await save(A,{v:'old'},1),null);assert.equal(await save(A,{v:'old'},0),null);
  assert.deepEqual((await as(A,'select state,rev from public.progress'))[0],{state:{v:2},rev:2});await assert.rejects(save(A,[1],2));await assert.rejects(save(A,{x:'y'.repeat(200001)},2))});
test('signed-out visitors get nothing',async()=>{for(const t of['profiles','progress','drills','admins'])await no(null,`select * from public.${t}`);await no(null,"select public.save_progress('{}',0)");await no(null,'select public.delete_my_account()')});
test('the admin sees everyone with login details',async()=>{const r=await as(C,'select * from public.admin_players()');assert.equal(r.length,3);assert.ok(r.find(x=>x.email==='a@example.com'&&x.last_name==='Ames'));
  assert.equal((await as(C,'select * from public.progress')).length,2)});
test('deleting an account removes only that player',async()=>{await as(A,'select public.delete_my_account()');for(const t of['public.profiles','public.progress','public.drills'])assert.deepEqual((await db.query(`select user_id from ${t}`)).rows.map(x=>x.user_id),[B],t);
  assert.equal((await db.query('select 1 from auth.users')).rows.length,2)});
