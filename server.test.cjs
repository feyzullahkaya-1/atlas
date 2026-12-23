const {test,after}=require('node:test'),assert=require('node:assert'),{spawn}=require('node:child_process'),os=require('node:os'),path=require('node:path');
const PORT=18000+Math.floor(Math.random()*2000),B='http://127.0.0.1:'+PORT;
const env={...process.env,PORT,TEST_SECS:'1',DATA_FILE:path.join(os.tmpdir(),'atlas-test-'+process.pid+'.json')};delete env.UPSTASH_REDIS_REST_URL;
const p=spawn(process.execPath,[path.join(__dirname,'server.js')],{env,stdio:'inherit'});after(()=>p.kill('SIGKILL'));
const w=n=>new Promise(r=>setTimeout(r,n));
const call=async(r,tok,b)=>{const s=await fetch(B+r,{method:b?'POST':'GET',headers:{authorization:'Bearer '+tok},body:b?JSON.stringify(b):undefined});return {s:s.status,d:await s.json()}};
test('iki oyuncu eşleşir, 7 soruluk maçı bitirir, hesabını siler',{timeout:90000},async()=>{
 for(let i=0;i<50;i++){try{if((await fetch(B+'/health')).ok)break}catch(e){}await w(100)}
 const a=(await call('/v2/register','',{username:'test_a',lang:'tr'})).d,b=(await call('/v2/register','',{username:'test_b',lang:'ja'})).d;
 assert.ok(a.token&&b.token);assert.equal((await call('/v2/register','',{username:'test_a'})).s,409);assert.equal((await call('/v2/state','yok')).s,401);
 await call('/v2/queue',a.token,{});await call('/v2/queue',b.token,{});
 const seen=new Set();let r;for(let i=0;i<900;i++){r=(await call('/v2/state',a.token)).d.room;if(r?.phase==='finished')break;
  if(r?.phase==='question'){seen.add(r.i);assert.ok(!('answer' in r.question),'cevap sızdı');if(!r.answered[0])await call('/v2/room',a.token,{id:r.id,act:'answer',q:r.question.id,choice:0})}await w(80)}
 assert.equal(r.phase,'finished');assert.equal(seen.size,7);assert.equal(r.history.length,7);
 assert.equal((await call('/v2/delete',a.token,{})).s,200);assert.equal((await call('/v2/state',a.token)).s,401)});
