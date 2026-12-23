'use strict';
/* Atlas çevrimiçi sunucusu – ek paket gerektirmez (Node 18+). Puan ve cevaplar yalnızca burada hesaplanır. */
const http=require('http'),fs=require('fs'),vm=require('vm'),crypto=require('crypto'),path=require('path');
const PORT=process.env.PORT||8787,FILE=process.env.DATA_FILE||path.join(__dirname,'veri.json'),CONTACT=process.env.CONTACT_EMAIL||'',ADS=process.env.REKLAM==='1';
// ---------- soru bankası (oyunla aynı) ----------
const ctx={window:{},Intl,console,Math,Set,Map,World:{features:Object.fromEntries(JSON.parse(fs.readFileSync(path.join(__dirname,'harita.json'))).map(k=>[k,1]))}};ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'data.js'),'utf8').replace(/^window\.AD=/,'var AD='),ctx);
vm.runInContext("const BODIES=['sun','mercury','venus','earth','moon','mars','jupiter','saturn','uranus','neptune'],REL=Object.fromEntries(BODIES.map(k=>[k,1]));\n"+fs.readFileSync(path.join(__dirname,'bank.js'),'utf8')+"\nglobalThis.setLI=i=>{LI=i};globalThis.QQ=Q;globalThis.LL=LANGS.map(x=>x[0]);",ctx);
const LL=ctx.LL,CATS=['mixed','geo','history','social','science','math','space','general','sport'];
const N=7,SECS=+process.env.TEST_SECS||15;
function quiz(cat,lv,langs){for(let a=0;a<25;a++){const s=crypto.randomUUID(),out={};let ok=true;const base=()=>ctx.QQ.build({cat,lv,n:N,rng:ctx.QQ.seed(s),net:true});
 for(const l of new Set(langs)){ctx.setLI(Math.max(0,LL.indexOf(l)));out[l]=base()}
 const [x,...r]=Object.values(out);for(const y of r)ok=ok&&y.every((q,i)=>q.id===x[i].id&&q.choices.indexOf(q.answer)===x[i].choices.indexOf(x[i].answer));if(ok)return out}
 const l=langs[0],o={};ctx.setLI(Math.max(0,LL.indexOf(l)));const q=ctx.QQ.build({cat,lv,n:N,net:true});for(const k of langs)o[k]=q;return o}
// ---------- veri ----------
let DB={users:{},reports:[]};
// Kalıcı kayıt: UPSTASH_REDIS_REST_URL ve _TOKEN tanımlıysa Upstash, değilse dosya.
const RU=process.env.UPSTASH_REDIS_REST_URL,RT=process.env.UPSTASH_REDIS_REST_TOKEN,KEY=process.env.DATA_KEY||'atlas';
const redis=async(...c)=>{const r=await fetch(RU,{method:'POST',headers:{authorization:'Bearer '+RT,'content-type':'application/json'},body:JSON.stringify(c),signal:AbortSignal.timeout(10000)});const d=await r.json();if(!r.ok||d.error)throw Error(d.error||r.status);return d.result};
async function load(){if(RU){const v=await redis('GET',KEY);if(v)DB=JSON.parse(v)}else try{DB=JSON.parse(fs.readFileSync(FILE,'utf8'))}catch(e){if(e.code!=='ENOENT')throw e}for(const u of Object.values(DB.users))byTok.set(u.tok,u.username);console.log('kayıt:',RU?'Upstash':'dosya','· oyuncu:',Object.keys(DB.users).length)}
let dirty=false;let saving=null;const persist=()=>saving||=(async()=>{if(!dirty)return;dirty=false;try{const s=JSON.stringify(DB);if(RU)await redis('SET',KEY,s);else{fs.writeFileSync(FILE+'.tmp',s);fs.renameSync(FILE+'.tmp',FILE)}}catch(e){dirty=true;console.error('kayıt:',e.message)}})().finally(()=>saving=null);setInterval(persist,RU?30000:15000).unref();
const byTok=new Map();
const live=new Map(),rooms=new Map(),L=n=>{let x=live.get(n);if(!x)live.set(n,x={rev:1,seen:0,wait:[],inv:new Map(),room:null,q:null});return x};
const hash=t=>crypto.createHash('sha256').update(t).digest('hex'),U=n=>DB.users[String(n||'').trim().replace(/^@/,'').toLowerCase()];
const online=n=>Date.now()-(live.get(n)?.seen||0)<40000,pub=u=>({username:u.username,name:u.name,country:u.country,animal:u.animal,total:u.total,online:online(u.username)});
function bump(...ns){for(const n of ns){const x=L(n);x.rev++;for(const f of x.wait.splice(0))f()}}
const BAD=/(fuck|shit|bitch|cunt|nigg|faggot|rape|hitler|nazi|orospu|siktir|amk|amcik|yarrak|gavat|pezevenk|ibne|puta|mierda|merde|cazzo|caralho|blyat|suka|admin|atlas_?resmi|moderator)/;
class E extends Error{constructor(s,c){super(c);this.s=s}}
const PTS={1:100,2:200,3:300};
// ---------- oda ----------
function mkRoom(a,b,cat,lv,auto,rnd){const id=crypto.randomUUID(),la=L(a).lang||'tr',lb=L(b).lang||'tr';for(const n of [a,b]){const o=rooms.get(L(n).room);if(o&&o.phase!=='finished')end(o,n);L(n).q=null;L(n).room=id;for(const [k,v] of L(n).inv)if(v.from===a||v.from===b)L(n).inv.delete(k)}
 const r={id,p:[a,b],lang:[la,lb],cat,lv,rnd:!!rnd,qs:quiz(cat,lv,[la,lb]),i:0,phase:'ready',ready:[auto,auto],ans:[null,null],score:[0,0],ok:[0,0],run:[0,0],hist:[],deadline:Date.now()+45000,re:[false,false]};rooms.set(id,r);if(auto)r.deadline=Date.now()+4000;arm(r);bump(a,b);return r}
function arm(r){clearTimeout(r.t);r.t=setTimeout(()=>tick(r),Math.max(0,r.deadline-Date.now())+(r.phase==='question'?350:0))}
function ask(r){r.phase='question';r.ans=[null,null];r.deadline=Date.now()+SECS*1000+700;arm(r);bump(...r.p)}
function tick(r){if(r.phase==='ready'){if(r.ready[0]&&r.ready[1])return ask(r);r.phase='cancelled';drop(r);bump(...r.p)}else if(r.phase==='question')show(r);else if(r.phase==='result'){r.i++;if(r.i<N)ask(r);else fin(r)}else if(r.phase==='finished'||r.phase==='cancelled'){for(const n of r.p)if(L(n).room===r.id)L(n).room=null;rooms.delete(r.id)}}
function drop(r){r.deadline=Date.now()+60000;arm(r)}
function show(r){const q=r.qs[r.lang[0]][r.i],k=q.choices.indexOf(q.answer);r.correct=r.ans.map(a=>a===k);r.correct.forEach((c,w)=>{if(!c){r.run[w]=0;return}r.run[w]++;r.ok[w]++;r.score[w]+=PTS[q.l]+(r.run[w]>=3?(r.run[w]-2)*25:0)});r.phase='result';r.deadline=Date.now()+2600;arm(r);bump(...r.p)}
function fin(r,left){r.phase='finished';r.left=left||null;const [a,b]=r.score;r.p.forEach((n,w)=>{const u=DB.users[n];if(!u)return;u.games++;u.total+=r.score[w];if(left?left!==n:r.score[w]>r.score[1-w])u.wins++});dirty=true;drop(r);bump(...r.p)}
function end(r,who){if(r.phase==='finished'||r.phase==='cancelled')return;if(r.phase==='ready'){r.phase='cancelled';drop(r);bump(...r.p)}else fin(r,who)}
function view(r,n){const w=r.p.indexOf(n),q=r.qs[r.lang[w]][Math.min(r.i,N-1)],s=r.phase==='result',open=q.when==='now'||s;
 return {id:r.id,phase:r.phase,you:w,i:r.i,n:N,rnd:r.rnd,run:r.run,players:r.p.map(x=>DB.users[x]?pub(DB.users[x]):{username:x,name:x}),ready:r.ready,answered:r.ans.map(a=>a!==null),scores:r.score,ok:r.ok,deadline:r.deadline,left:r.left||null,
 question:r.phase==='question'||s?{id:r.id+':'+r.i,cat:q.cat,l:q.l,max:SECS,text:q.text,expr:q.expr,flag:q.flag,map:q.map,which:q.which,choices:q.choices,when:q.when,focus:open?q.focus:null}:null,
 result:s?{answer:q.choices.indexOf(q.answer),answers:r.ans,correct:r.correct}:null,history:r.phase==='finished'?r.qs[r.lang[w]].slice(0,r.left?r.i:N).map(x=>({t:(x.expr?x.expr+' — ':'')+x.text,a:x.answer})):null}}
function state(n){const u=DB.users[n],x=L(n);for(const [k,v] of x.inv)if(Date.now()-v.at>120000||!DB.users[v.from])x.inv.delete(k);const r=rooms.get(x.room);
 return {rev:x.rev,serverNow:Date.now(),profile:{username:n,total:u.total,games:u.games,wins:u.wins},invitations:[...x.inv].map(([id,v])=>({id,from:pub(DB.users[v.from])})),requests:u.req.filter(k=>DB.users[k]).map(k=>pub(DB.users[k])),friends:u.fr.filter(k=>DB.users[k]).map(k=>pub(DB.users[k])),queue:!!x.q,room:r?view(r,n):null}}
function match(){const w=[...live].filter(([n,x])=>x.q&&online(n)&&DB.users[n]).sort((a,b)=>a[1].q.at-b[1].q.at);for(let i=0;i<w.length;i++)for(let j=i+1;j<w.length;j++){const [a,x]=w[i],[b,y]=w[j];if(!x.q||!y.q||DB.users[a].blk.includes(b)||DB.users[b].blk.includes(a))continue;const old=Date.now()-Math.min(x.q.at,y.q.at)>8000;if(x.q.cat!==y.q.cat&&!old)continue;mkRoom(a,b,x.q.cat===y.q.cat?x.q.cat:'mixed',x.q.lv===y.q.lv?x.q.lv:0,true,true);return match()}}
setInterval(()=>{match();for(const r of rooms.values())if(r.phase==='question'||r.phase==='result'){const g=r.p.find(n=>Date.now()-L(n).seen>45000);if(g)end(r,g)}},2000).unref();
// ---------- uçlar ----------
const R={
 'POST /v2/register'(b){const n=String(b.username||'').trim().replace(/^@/,'').toLowerCase();if(!/^[a-z0-9_][a-z0-9_.]{2,19}$/.test(n)||BAD.test(n.replace(/[._]/g,'').replace(/0/g,'o').replace(/1/g,'i').replace(/3/g,'e'))||BAD.test(n))throw new E(400,'e_name');if(DB.users[n])throw new E(409,'e_taken');
  const tok=crypto.randomBytes(24).toString('base64url'),h=hash(tok);DB.users[n]={username:n,name:BAD.test(String(b.name).toLowerCase())?n:String(b.name||n).slice(0,20),country:/^[A-Z]{2}$/.test(b.country)?b.country:'TR',animal:String(b.animal||'fox').slice(0,10),total:0,games:0,wins:0,fr:[],req:[],blk:[],tok:h,at:Date.now()};byTok.set(h,n);dirty=true;L(n).lang=LL.includes(b.lang)?b.lang:'tr';L(n).seen=Date.now();return {token:tok,...state(n)}},
 'POST /v2/friends/request'(b,u){const f=U(b.username);if(!f||f===u||f.blk.includes(u.username))throw new E(404,'e_nouser');if(u.req.includes(f.username))return R['POST /v2/friends/accept'](b,u);if(!u.fr.includes(f.username)&&!f.req.includes(u.username)){f.req=[...f.req,u.username].slice(-50);dirty=true;bump(f.username)}},
 'POST /v2/friends/accept'(b,u){const f=U(b.username);if(!f||!u.req.includes(f.username))throw new E(404,'e_nouser');u.req=u.req.filter(x=>x!==f.username);for(const [p,q] of [[u,f],[f,u]])if(!p.fr.includes(q.username))p.fr.push(q.username);dirty=true;bump(f.username)},
 'POST /v2/invite'(b,u){const f=U(b.username);if(!f||f===u||f.blk.includes(u.username))throw new E(404,'e_nouser');const x=L(f.username);for(const [k,v] of x.inv)if(v.from===u.username)x.inv.delete(k);if(x.inv.size>20)throw new E(429,'e_slow');x.inv.set(crypto.randomUUID(),{from:u.username,at:Date.now(),cat:CATS.includes(b.category)?b.category:'mixed',lv:[1,2,3].includes(b.level)?b.level:0});bump(f.username)},
 'POST /v2/invite/accept'(b,u){const x=L(u.username),v=x.inv.get(b.id);x.inv.delete(b.id);if(!v||!DB.users[v.from])throw new E(404,'e_nouser');mkRoom(v.from,u.username,v.cat,v.lv,false)},
 'POST /v2/queue'(b,u){L(u.username).q={at:Date.now(),cat:CATS.includes(b.category)?b.category:'mixed',lv:[1,2,3].includes(b.level)?b.level:0};match()},
 'POST /v2/queue/cancel'(b,u){L(u.username).q=null},
 'POST /v2/room'(b,u){const r=rooms.get(L(u.username).room);if(!r||r.id!==b.id)return;const w=r.p.indexOf(u.username);
  if(b.act==='ready'&&r.phase==='ready'){r.ready[w]=true;if(r.ready[0]&&r.ready[1]){r.deadline=Date.now()+3700;arm(r)}bump(...r.p)}
  else if(b.act==='answer'&&r.phase==='question'&&b.q===r.id+':'+r.i&&r.ans[w]===null&&Number.isInteger(b.choice)&&b.choice>=0&&b.choice<4&&Date.now()<r.deadline+400){r.ans[w]=b.choice;if(r.ans[1-w]!==null)show(r);else bump(...r.p)}
  else if(b.act==='leave'){end(r,u.username);L(u.username).room=null}
  else if(b.act==='rematch'&&r.phase==='finished'){r.re[w]=true;const o=r.p[1-w];if(r.re[0]&&r.re[1])mkRoom(r.p[0],r.p[1],r.cat,r.lv,true);else if(DB.users[o])R['POST /v2/invite']({username:o,category:r.cat,level:r.lv},u)}},
 'POST /v2/report'(b,u){const f=U(b.username);if(!f)throw new E(404,'e_nouser');DB.reports=[...DB.reports,{by:u.username,who:f.username,at:Date.now()}].slice(-2000);if(!u.blk.includes(f.username))u.blk.push(f.username);u.fr=u.fr.filter(x=>x!==f.username);u.req=u.req.filter(x=>x!==f.username);f.fr=f.fr.filter(x=>x!==u.username);console.log('ŞİKAYET',u.username,'→',f.username);dirty=true},
 'POST /v2/delete'(b,u){const n=u.username,r=rooms.get(L(n).room);if(r)end(r,n);byTok.delete(u.tok);delete DB.users[n];for(const o of Object.values(DB.users)){o.fr=o.fr.filter(x=>x!==n);o.req=o.req.filter(x=>x!==n);o.blk=o.blk.filter(x=>x!==n)}live.delete(n);dirty=true;persist();return {ok:true}},
 'GET /v2/leaderboard'(){return {players:Object.values(DB.users).filter(u=>u.total>0).sort((a,b)=>b.total-a.total).slice(0,50).map(pub)}}
};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const PRIV=`<!doctype html><html lang="tr"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Atlas: Dünya Keşfi – Gizlilik / Privacy</title><body style="font:17px/1.6 system-ui;max-width:680px;margin:40px auto;padding:0 20px"><h1>Atlas: Dünya Keşfi – Gizlilik Politikası</h1><p>Tek kişilik oyundaki ilerlemen yalnızca kendi cihazında saklanır. Çevrimiçi oyunu açarsan sunucuda şunlar tutulur: seçtiğin kullanıcı adı, görünen ad, ülke, avatar, arkadaş listesi, engellediklerin, şikâyet kayıtları ve oyun puanları. IP adresin yalnızca kötüye kullanımı önlemek için kısa süre bellekte tutulur, kaydedilmez. ${ADS?'Ödüllü reklamlar Google AdMob ile gösterilir; AdMob cihaz bilgisi ve reklam kimliği işleyebilir, izin tercihin sana sorulur.':'Reklam ya da izleme kullanılmaz.'} Veriler satılmaz.</p><p>Hesabını oyunda <b>Ayarlar → Çevrimiçi hesabı sil</b> ile dilediğin an silebilirsin.</p><h1>Privacy Policy</h1><p>Single-player progress stays on your device. If you use online play, the server stores your chosen username, display name, country, avatar, friends, blocked players, reports and scores. Your IP address is kept briefly in memory to prevent abuse and is not stored. ${ADS?'Rewarded ads are served by Google AdMob, which may process device data and an advertising identifier; you are asked for your consent.':'There are no ads or tracking.'} Data is never sold.</p><p>You can delete your account at any time in the game: <b>Settings → Delete online account</b>.</p><p>İletişim / Contact: ${esc(CONTACT)||'—'}</p></body></html>`;
// oyunun tarayıcı sürümü
let PAGE=null;try{const z=require('zlib'),part=fs.readdirSync(__dirname).filter(f=>/^oyun\.gz\.\d+$/.test(f)).sort();let raw,gz;if(part.length){gz=Buffer.concat(part.map(f=>fs.readFileSync(path.join(__dirname,f))));raw=z.gunzipSync(gz)}else{raw=fs.readFileSync(path.join(__dirname,'index.html'));gz=z.gzipSync(raw,{level:6})}PAGE={raw,gz,tag:'"'+hash(raw).slice(0,20)+'"'}}catch(e){console.error('sayfa:',e.message)}
const hits=new Map();setInterval(()=>hits.clear(),10000).unref();
const srv=http.createServer((q,s)=>{const url=new URL(q.url,'http://x'),H={'access-control-allow-origin':'*','access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,OPTIONS','access-control-max-age':'86400','cache-control':'no-store'};
 const send=(c,o)=>{if(s.writableEnded)return;s.writeHead(c,{...H,'content-type':'application/json'});s.end(JSON.stringify(o))};
 if(q.method==='OPTIONS'){s.writeHead(204,H);return s.end()}
 if(url.pathname==='/gizlilik'||url.pathname==='/privacy'){s.writeHead(200,{'content-type':'text/html; charset=utf-8'});return s.end(PRIV)}
 if(url.pathname==='/'){if(!PAGE)return send(503,{error:'hazırlanıyor'});const gz=/gzip/.test(q.headers['accept-encoding']||''),h={'content-type':'text/html; charset=utf-8',etag:PAGE.tag,'cache-control':'no-cache',vary:'accept-encoding'};if(q.headers['if-none-match']===PAGE.tag){s.writeHead(304,h);return s.end()}if(gz)h['content-encoding']='gzip';s.writeHead(200,h);return s.end(gz?PAGE.gz:PAGE.raw)}
 if(url.pathname==='/icon.png'){let b;try{b=fs.readFileSync(path.join(__dirname,'icon.png'))}catch(e){return send(404,{error:'yok'})}s.writeHead(200,{'content-type':'image/png','cache-control':'public,max-age=86400'});return s.end(b)}
 if(url.pathname==='/health')return send(200,{ok:true,game:'atlas',v:2,kayit:RU?'upstash':'dosya',players:[...live.keys()].filter(online).length,rooms:rooms.size});
 const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress).split(',')[0],k=(url.pathname==='/v2/register'?'r':'')+ip,c=(hits.get(k)||0)+1;hits.set(k,c);if(c>(k[0]==='r'?8:240))return send(429,{error:'e_slow'});
 let raw='',big=false;q.on('data',d=>{raw+=d;if(raw.length>4096){big=true;q.destroy()}});q.on('end',()=>{if(big)return;try{
  const key=q.method+' '+url.pathname,b=raw?JSON.parse(raw):{};let u=null;if(key!=='POST /v2/register'){const n=byTok.get(hash(String(q.headers.authorization||'').replace('Bearer ','')));u=n&&DB.users[n];if(!u)throw new E(401,'auth');const x=L(u.username);const was=online(u.username);x.seen=Date.now();if(LL.includes(b.lang))x.lang=b.lang;if(!was)for(const f of u.fr)if(live.has(f))bump(f)}
  if(key==='GET /v2/state'){const x=L(u.username),n=u.username,l=url.searchParams.get('lang');if(LL.includes(l))x.lang=l;const go=()=>{clearTimeout(tm);DB.users[n]?send(200,state(n)):send(401,{error:'auth'})};let tm;if(+url.searchParams.get('rev')!==x.rev)return go();
   // değişiklik olana kadar bekle (uzun yoklama)
   tm=setTimeout(()=>{x.wait=x.wait.filter(f=>f!==go);go()},20000);x.wait.push(go);q.on('close',()=>{});s.on('close',()=>{x.wait=x.wait.filter(f=>f!==go);clearTimeout(tm)});return}
  const f=R[key];if(!f)throw new E(404,'yok');const o=f(b,u);if(o)return send(200,o);bump(u.username);send(200,state(u.username))
 }catch(e){if(e instanceof E)send(e.s,{error:e.message});else if(e instanceof SyntaxError)send(400,{error:'json'});else{console.error(e);send(500,{error:'sunucu'})}}})});
srv.requestTimeout=0;
// kayıt okunamazsa boş veriyle açılıp eskisinin üstüne yazmasın diye başlamaz
load().then(()=>srv.listen(PORT,()=>console.log('Atlas sunucusu hazır:',PORT))).catch(e=>{console.error('Kayıt okunamadı, sunucu başlatılmadı:',e.message);process.exit(1)});
for(const g of ['SIGTERM','SIGINT'])process.on(g,async()=>{srv.close();if(saving)await saving;await persist();process.exit(0)});
