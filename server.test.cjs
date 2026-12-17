const {test}=require('node:test'),assert=require('node:assert/strict'),{createAtlasServer,makeQuestions}=require('./server.cjs');
test('five unique countries, fair questions, all seven categories',()=>{for(const cat of ['mixed','geo','history','sport','science','social','animals','music'])for(let n=0;n<100;n++){const q=makeQuestions(cat);assert.equal(q.length,5);assert.equal(new Set(q.map(x=>x.country)).size,5);q.forEach(x=>{assert.equal(new Set(x.choices).size,4);assert(x.choices.includes(x.answer));assert(!/undefined|null/.test(x.answer))})}});
test('two clients: auth, friends, invitation, shared deadlines, expiry, replay, scoring',async()=>{
 let now=100000;const a=createAtlasServer({now:()=>now});await new Promise(r=>a.server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+a.server.address().port;
 async function api(p,body,token,status=200){const r=await fetch(url+p,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined});const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d}
 try{
 const one=await api('/v1/register',{username:'ada',name:'Ada',country:'TR'},null,201),two=await api('/v1/register',{username:'ege',name:'Ege',country:'TR'},null,201);
 await api('/v1/register',{username:'ADA'},null,409);await api('/v1/state',null,'bad',401);
 await api('/v1/friends/request',{username:'ege'},one.token);assert.equal((await api('/v1/state',null,two.token)).requests[0].username,'ada');await api('/v1/friends/accept',{username:'ada'},two.token);assert.equal((await api('/v1/state',null,one.token)).friends.length,1);
 await api('/v1/invite',{username:'ege',category:'history'},one.token);let state=await api('/v1/state',null,two.token),id=state.invitations[0].id;state=await api('/v1/invite/accept',{id},two.token);const room=state.room.id;
 await api('/v1/rooms/'+room+'/ready',{},one.token);state=await api('/v1/rooms/'+room+'/ready',{},two.token);assert.equal(state.room.deadline,now+10000);assert(!('answer'in state.room.question));
 for(let rank=0;rank<5;rank++){
 const r=a.rooms.get(room),q=r.questions[rank],good=q.answer,bad=q.choices.find(c=>c!==good);
 let s=await api('/v1/rooms/'+room+'/answer',{questionId:q.id,choice:good},one.token);assert.equal(s.room.phase,'question');assert.equal(s.room.scores[0],rank===0?0:r.history.at(-1).scores[0]);assert.equal(s.room.result,null);
 await api('/v1/rooms/'+room+'/answer',{questionId:'stale',choice:good},two.token,409);
 if(rank===1){now+=10000;s=await api('/v1/state',null,two.token);assert.equal(s.room.phase,'result');assert.equal(s.room.result.answers[1],null);await api('/v1/rooms/'+room+'/answer',{questionId:q.id,choice:good},two.token,409)}
 else{s=await api('/v1/rooms/'+room+'/answer',{questionId:q.id,choice:bad},two.token);assert.equal(s.room.phase,'result')}
 assert.equal(s.room.result.q.answer,good);now+=1001;state=await api('/v1/state',null,one.token);
 }
 assert.equal(state.room.phase,'finished');assert.equal(state.room.scores[0],1150);assert.equal(state.room.scores[1],0);assert.equal(state.profile.total,1150);
 await api('/v1/rooms/'+room+'/rematch',{},one.token);state=await api('/v1/state',null,two.token);assert.equal(state.invitations.length,1);await api('/v1/invite/accept',{id:state.invitations[0].id},two.token);
 assert.equal((await api('/v1/state',null,one.token)).room.phase,'ready');
 }finally{await new Promise(r=>a.server.close(r))}
});
test('random matchmaking, audio joint start, third-party access denied',async()=>{
 let now=200000;const a=createAtlasServer({now:()=>now});await new Promise(r=>a.server.listen(0,'127.0.0.1',r));const url='http://127.0.0.1:'+a.server.address().port;
 async function api(p,b,t,status=200){const r=await fetch(url+p,{method:b?'POST':'GET',headers:{'Content-Type':'application/json',...(t?{Authorization:'Bearer '+t}:{})},body:b?JSON.stringify(b):undefined});const d=await r.json();assert.equal(r.status,status,JSON.stringify(d));return d}
 try{const x=await api('/v1/register',{username:'userx'},null,201),y=await api('/v1/register',{username:'usery'},null,201),z=await api('/v1/register',{username:'userz'},null,201);
 await api('/v1/queue',{category:'animals'},x.token);let s=await api('/v1/queue',{category:'animals'},y.token),r=s.room.id;await api('/v1/rooms/'+r+'/ready',{},z.token,404);await api('/v1/rooms/'+r+'/ready',{},x.token);s=await api('/v1/rooms/'+r+'/ready',{},y.token);assert.equal(s.room.phase,'listening');assert.equal(s.room.deadline,null);
 const q=s.room.question;await api('/v1/rooms/'+r+'/heard',{questionId:q.id},x.token);s=await api('/v1/state',null,y.token);assert.equal(s.room.phase,'listening');s=await api('/v1/rooms/'+r+'/heard',{questionId:q.id},y.token);assert.equal(s.room.phase,'question');assert.equal(s.room.deadline,now+10000);
 }finally{await new Promise(r=>a.server.close(r))}
});
