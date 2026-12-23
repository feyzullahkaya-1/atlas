/* Atlas 0.7 – soru motoru */
const LANGS=[['tr','Türkçe'],['en','English'],['zh-Hans','简体中文（普通话）'],['zh-Hant','繁體中文'],['es','Español'],['hi','हिन्दी'],['pt','Português'],['ru','Русский'],['ja','日本語'],['fr','Français'],['it','Italiano']];
let LI=0;
const fill=(s,v)=>v?s.replace(/\{(\w)\}/g,(m,k)=>v[k]??m):s;
const t=(k,x)=>fill(AD.ui[k][LI],x===undefined?null:{x});
const tp=(k,v)=>fill(AD.tpl[k][LI],typeof v==='object'?v:{x:v});
const lx=k=>AD.lex[k][LI],cn=a=>AD.c[a].n[LI],nf=(n,o)=>new Intl.NumberFormat(LANGS[LI][0]==='hi'?'en-IN':LANGS[LI][0],o).format(n);
const ISOS=Object.keys(AD.c),C=AD.c;
const Q=(()=>{
 let R=Math.random;const ri=(a,b)=>a+Math.floor(R()*(b-a+1)),pk=a=>a[Math.floor(R()*a.length)],sh=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 // seçenekler: anahtar -> metin; metni aynı olanlar elenir
 const mk=(id,cat,l,text,ans,wrong,label=x=>x,ex={})=>{const a=label(ans),o=[a];for(const w of wrong){const s=label(w);if(!o.includes(s))o.push(s);if(o.length===4)break}if(o.length<4)return null;return {id,cat,l,text,answer:a,choices:sh(o),...ex}};
 const lvl=l=>l===1?ISOS.filter(a=>C[a].l===1):l===2?ISOS.filter(a=>C[a].l===2||C[a].l===1&&R()<.35):ISOS.filter(a=>C[a].l===3||C[a].l===2&&R()<.35);
 const TWIN=[['TD','RO'],['ID','MC'],['NL','LU'],['IE','CI'],['AU','NZ'],['VE','CO','EC'],['SN','ML','GN'],['NO','IS'],['SI','SK'],['AD','MD'],['HN','NI','SV']];
 const twins=a=>TWIN.filter(g=>g.includes(a)).flat();
 const near=(a,n=12)=>{const o=ISOS.filter(b=>b!==a&&C[b].sr===C[a].sr);return [...sh(o),...sh(ISOS.filter(b=>b!==a&&!o.includes(b)))].slice(0,n)};
 const others=(a,l)=>(l===1?sh(ISOS.filter(b=>b!==a&&C[b].l===1)):l===2?sh(ISOS.filter(b=>b!==a&&C[b].l<=2)):near(a)).filter(b=>!twins(a).includes(b));
 const near5=a=>!(C[a].cap&&C[a].n[1].slice(0,4)===C[a].cap[1].slice(0,4));
 const f=(a,when='now')=>({focus:{c:a},when});
 const top=(id,l,key,ratio)=>{for(let i=0;i<60;i++){const s=sh(lvl(l)).slice(0,4).sort((x,y)=>C[y][key]-C[x][key]);if(C[s[1]][key]>0&&C[s[0]][key]/C[s[1]][key]>=ratio)return mk(id+s.join(''),'geo',l,tp(id),s[0],s.slice(1),cn,f(s[0],'after'))}return null};
 const G={
  flag:l=>{const a=pk(lvl(l));return mk('gf'+a,'geo',l,tp('g_flag'),a,others(a,l),cn,{...f(a,'after'),flag:a})},
  map:l=>{const a=pk(lvl(l).filter(x=>World.features[C[x].i]&&C[x].ar>2e4));return mk('gm'+a,'geo',l,tp('g_map'),a,l===1?others(a,1):near(a),cn,{...f(a),map:1})},
  cap:l=>{const a=pk(lvl(l).filter(x=>C[x].cap&&near5(x)&&(l===1||C[x].alt)));if(!a)return null;return mk('gc'+a,'geo',l,tp('g_cap',cn(a)),C[a].cap,l>1?C[a].alt:others(a,1).filter(b=>C[b].cap).map(b=>C[b].cap),x=>x[LI],f(a))},
  capof:l=>{const a=pk(lvl(l).filter(x=>C[x].cap&&near5(x)));return mk('go'+a,'geo',l,tp('g_capof',C[a].cap[LI]),a,l===1?others(a,1):near(a),cn,f(a,'after'))},
  cont:l=>{const a=pk(lvl(l).filter(x=>C[x].ct));return mk('gt'+a,'geo',l,tp('g_cont',cn(a)),C[a].ct,sh(['ct_af','ct_as','ct_eu','ct_na','ct_sa','ct_oc']),lx,{...f(a,'after')})},
  border:l=>{const a=pk(lvl(l).filter(x=>C[x].b.length));const b=pk(C[a].b);return mk('gb'+a+b,'geo',l,tp('g_border',cn(a)),b,near(a,30).filter(x=>!C[a].b.includes(x)),cn,f(a))},
  nobord:l=>{const a=pk(ISOS.filter(x=>C[x].b.length>=3));const w=near(a,30).find(x=>!C[a].b.includes(x)&&C[x].lk<2);return mk('gn'+a+w,'geo',l,tp('g_nobord',cn(a)),w,sh(C[a].b),cn,f(a))},
  lang:l=>{const a=pk(lvl(l).filter(x=>C[x].lg));return a?mk('gl'+a,'geo',l,tp('g_lang',cn(a)),C[a].lg,sh(Object.keys(AD.langs)),k=>AD.langs[k][LI],f(a)):null},
  land:l=>{const a=pk(ISOS.filter(x=>C[x].lk&&C[x].l>=2));return mk('gk'+a,'geo',l,tp('g_land'),a,near(a,60).filter(x=>!C[x].lk&&!['KZ','AZ','TM'].includes(x)),cn,f(a,'after'))},
  pop:l=>top('g_pop',l,'pop',l===1?2:l===2?1.7:1.5),area:l=>top('g_area',l,'ar',l===1?2:l===2?1.5:1.25),
  mark:l=>{const m=pk(AD.items.filter(x=>x.t==='M'&&x.l===l));return mk('gx'+m.n[1],'geo',l,tp('g_mark',m.n[LI]),m.a,l===1?others(m.a,1):near(m.a),cn,f(m.a,'after'))}
 };
 const geo=l=>G[pk({1:['flag','flag','map','cap','cap','cont','mark','area','pop'],2:['flag','flag','capof','cap','map','border','lang','mark','pop'],3:['flag','cap','capof','nobord','land','mark','pop','area','map','border']}[l])](l);
 // hazır sorular
 const lab={'$':lx,'%':cn,'#':x=>{const d=nf(1.5)[1];x=x.replace(/^−?[\d ]+\.\d+/,m=>m.replace('.',d));return LI===0?x.replace(/^([\d,]+) %$/,'%$1'):x}};
 const fixed=(pool,cat,l)=>{const s=pool.filter(q=>q.l===l),q=pk(s.length?s:pool);if(!q)return null;return mk('q'+q.t[1],cat,q.l,q.t[LI],q.o[0],sh(q.o.slice(1)),lab[q.k],q.b?{focus:{b:q.b},when:q.k==='$'&&BODY(q.o[0])?'after':'now'}:q.k==='%'?f(q.o[0],'after'):{})};
 const BODY=k=>k in REL;
 const trq=(cat,l)=>{const s=AD.trq.filter(q=>q.c===cat&&q.l===l);const q=pk(s);return q?mk('t'+q.t,cat,l,q.t,q.o[0],sh(q.o.slice(1)),undefined,f(q.a,'after')):null};
 let NETM=false;const tr=p=>!NETM&&LI===0&&R()<p;
 const history=l=>{if(tr(.25))return trq('history',l);if(R()<.25&&AD.q.some(q=>q.c==='history'&&q.l===l))return fixed(AD.q.filter(q=>q.c==='history'),'history',l);
  const e=pk(AD.items.filter(x=>x.t==='Y'&&x.l===l)),y=+e.a;const sp={1:[8,45],2:[5,25],3:[2,14]}[l];const w=[];for(let i=0;i<40&&w.length<3;i++){const z=y+(R()<.5?-1:1)*ri(...sp);if(z<2026&&z!==y&&!w.includes(z)&&w.every(q=>Math.abs(q-z)>1))w.push(z)}
  return mk('y'+e.n[1],'history',l,tp('year',e.n[LI]),String(y),w.map(String))};
 const social=l=>{if(tr(.3))return trq('social',l);const s=AD.items.filter(x=>'WPC'.includes(x.t)&&x.l===l),e=pk(s);return mk('w'+e.n[1],'social',l,tp({W:'wrote',P:'painted',C:'composed'}[e.t],e.n[LI]),e.a,sh([...new Set(AD.items.filter(x=>x.t===e.t).map(x=>x.a))].filter(x=>x!==e.a)),lx)};
 const sport=l=>{if(tr(.25))return trq('sport',l);const r=R();if(r<.4){const ys=Object.keys(AD.cup).filter(y=>l===1?y>=1998:l===2?y>=1974&&y<2002:y<1980),y=pk(ys);return mk('wc'+y,'sport',l,tp('cup',y),AD.cup[y],sh(['BR','DE','IT','AR','FR','UY','ES','GB','NL','PT'].filter(a=>a!==AD.cup[y]&&a!=='GB')),cn,f(AD.cup[y],'after'))}
  if(r<.7&&l>1){const o=pk(AD.oly.filter(x=>l===2?x[0]>=1992:x[0]<1996));return mk('ol'+o[0],'sport',l,tp('oly',o[0]),o[1],sh(AD.oly.filter(x=>x[1][1]!==o[1][1])).map(x=>x[1]),x=>x[LI])}
  return fixed(AD.q.filter(q=>q.c==='sport'),'sport',l)};
 const EL=[['hydrogen','H',1,1],['helium','He',2,1],['lithium','Li',3,2],['carbon','C',6,1],['nitrogen','N',7,1],['oxygen','O',8,1],['fluorine','F',9,2],['neon','Ne',10,2],['sodium','Na',11,1],['magnesium','Mg',12,2],['aluminium','Al',13,2],['silicon','Si',14,2],['phosphorus','P',15,2],['sulfur','S',16,2],['chlorine','Cl',17,1],['potassium','K',19,2],['calcium','Ca',20,1],['iron','Fe',26,1],['nickel','Ni',28,2],['copper','Cu',29,2],['zinc','Zn',30,2],['silver','Ag',47,1],['tin','Sn',50,3],['iodine','I',53,2],['tungsten','W',74,3],['platinum','Pt',78,3],['gold','Au',79,1],['quicksilver','Hg',80,3],['lead','Pb',82,3],['uranium','U',92,2]];
 const science=l=>{if(tr(.2))return trq('science',l);if(R()<.42){const pool=EL.filter(e=>l===1?e[3]===1:l===2?e[3]<=2:true),e=pk(pool),o=sh(EL.filter(x=>x!==e));
   if(l===3)return mk('en'+e[1],'science',l,tp('e_num',lx(e[0])),String(e[2]),sh([e[2]+1,e[2]-1||4,e[2]+2,e[2]+4,Math.abs(e[2]-3)||6]).map(String));
   if(R()<.5)return mk('es'+e[1],'science',l,tp('e_sym',lx(e[0])),e[1],o.sort((a,b)=>(b[1][0]===e[1][0])-(a[1][0]===e[1][0])).map(x=>x[1]));
   return mk('ee'+e[1],'science',l,tp('e_name',e[1]),e[0],o.map(x=>x[0]),lx)}
  return fixed(AD.q.filter(q=>q.c==='science'),'science',l)};
 const general=l=>R()<.72?fixed(AD.q.filter(q=>q.c==='general'),'general',l):R()<.5?G.mark(l):G[pk(['pop','area','flag'])](l);
 // matematik
 const nw=(a,sp)=>{const s=new Set();for(let i=0;i<80&&s.size<6;i++){const d=ri(1,sp)*(R()<.5?-1:1);if(a+d!==a&&(a<0||a+d>=0))s.add(a+d)}return sh([...s])};
 const M=(id,l,text,ans,w,expr)=>mk('m'+id+(expr||text),'math',l,text,ans,w,x=>typeof x==='number'?nf(x):x,{expr});
 const prime=n=>{for(let i=2;i*i<=n;i++)if(n%i===0)return false;return n>1},gcd=(a,b)=>b?gcd(b,a%b):a;
 const mt={
  1:[()=>{const a=ri(12,89),b=ri(11,79);return M('a',1,tp('m_calc'),a+b,[a+b+10,a+b-10,...nw(a+b,4)],`${a} + ${b}`)},()=>{const a=ri(45,99),b=ri(12,40);return M('s',1,tp('m_calc'),a-b,[a-b+10,a-b-10,...nw(a-b,4)],`${a} − ${b}`)},()=>{const a=ri(3,12),b=ri(3,12);return M('m',1,tp('m_calc'),a*b,[a*(b+1),a*(b-1),(a+1)*b,...nw(a*b,5)],`${a} × ${b}`)},()=>{const a=ri(3,12),b=ri(3,12);return M('d',1,tp('m_calc'),a,nw(a,4),`${a*b} ÷ ${b}`)},()=>{const a=ri(2,15),d=ri(2,9);return M('n',1,tp('m_next'),a+4*d,nw(a+4*d,d+2),[0,1,2,3].map(i=>a+i*d).join(', ')+', ?')},()=>{const x=ri(3,20),b=ri(3,20);return M('x',1,tp('m_x'),x,nw(x,5),`x + ${b} = ${x+b}`)},()=>{const a=ri(3,12),b=ri(3,12);return a===b?null:M('r',1,tp('m_area',{a,b}),`${a*b} cm²`,[`${2*(a+b)} cm²`,`${a+b} cm²`,`${a*b+a} cm²`,`${a*b-b} cm²`])}],
  2:[()=>{const p=pk([5,10,15,20,25,30,40,60,75]),n=ri(2,20)*20;return M('p',2,tp('m_calc'),n*p/100,[n*p/100+n/20,n*p/50,n*p/200,...nw(n*p/100,9)].filter(Number.isInteger),LI===0?`${n} × %${p}`:`${n} × ${p}%`)},()=>{const a=ri(12,29),b=ri(6,19);return M('m',2,tp('m_calc'),a*b,[a*b+10,a*b-10,a*(b+1),...nw(a*b,12)],`${a} × ${b}`)},()=>{const a=ri(4,15),b=ri(3,9),c=ri(2,9);return M('o',2,tp('m_calc'),a+b*c,[(a+b)*c,a*b+c,...nw(a+b*c,6)],`${a} + ${b} × ${c}`)},()=>{const x=ri(2,14),a=ri(2,9),b=ri(3,25);return M('x',2,tp('m_x'),x,nw(x,5),`${a}x + ${b} = ${a*x+b}`)},()=>{const a=ri(11,20);return M('q',2,tp('m_calc'),a,nw(a,3),`√${a*a}`)},()=>{const a=ri(25,80),b=ri(25,75);return M('t',2,tp('m_tri',{a,b}),`${180-a-b}°`,[`${190-a-b}°`,`${170-a-b}°`,`${a+b}°`,`${185-a-b}°`])},()=>{const g=ri(3,12),a=pk([2,3,5]),b=pk([7,4,9]);return gcd(a,b)>1?null:M('g',2,tp('m_gcd',{a:g*a,b:g*b}),g,[g*2,1,g+1,g-1,...nw(g,5)])},()=>{const a=pk([50,60,70,80,90,110]),b=ri(2,6);return M('v',2,tp('m_speed',{a,b}),`${a*b} km`,[`${a*(b+1)} km`,`${a*b-20} km`,`${a*b+30} km`,`${a+b} km`])},()=>{const a=ri(1,3),r=pk([2,3]);return M('n',2,tp('m_next'),a*r**4,[a*r**4+r,a*r**3+a*r**2,a*r**4-r,a*r**5],[0,1,2,3].map(i=>a*r**i).join(', ')+', ?')},()=>{const c=[];while(c.length<3)c.push(ri(4,30));const m=ri(8,22),z=m*4-c[0]-c[1]-c[2];return z<2?null:M('av',2,tp('m_avg'),m,nw(m,4),[...c,z].join(', '))},()=>{const a=ri(4,25),b=ri(4,25);return M('pr',2,tp('m_per',{a,b}),`${2*(a+b)} cm`,[`${a+b} cm`,`${a*b} cm`,`${2*(a+b)+4} cm`,`${2*(a+b)-2} cm`])}],
  3:[()=>{const n=ri(20,150),p=[...Array(130)].map((_,i)=>i+20).filter(prime),np=[51,57,87,91,93,111,117,119,123,129,133,141,143,147,77,49];return M('pr'+n,3,tp('m_prime'),pk(p.filter(x=>x>40)),sh(np))},()=>{const x=ri(2,12),y=ri(2,9);return x===y?null:M('qe',3,tp('m_x')+' (x > 0)',x,nw(x,4),`x² ${x-y>0?'−':'+'} ${Math.abs(x-y)===1?'':Math.abs(x-y)}x − ${x*y} = 0`)},()=>{const [a,b,c]=pk([[6,8,10],[5,12,13],[9,12,15],[8,15,17],[7,24,25],[12,16,20],[20,21,29],[15,20,25],[9,40,41]]);return M('h',3,tp('m_hyp',{a,b}),c,[a+b,c+1,c-1,c+2,b+2])},()=>{const a=pk([6,8,9,12,14,15,18]),b=pk([10,20,21,24,27,28]);const m=a*b/gcd(a,b);return M('l',3,tp('m_lcm',{a,b}),m,[a*b,m*2,m+a,m-b,m/2].filter(x=>x!==m&&Number.isInteger(x)&&x>0))},()=>{const n=ri(5,12);return M('py',3,tp('m_poly',{a:n}),`${(n-2)*180}°`,[`${(n-1)*180}°`,`${n*180}°`,`${(n-3)*180}°`,`${(n-2)*90}°`])},()=>{const n=ri(5,11);return M('pw',3,tp('m_calc'),2**n,[2**n*2,2**(n-1),2*n,n*n,2**n+8],`2^${n}`)},()=>{const n=ri(4,7);const F=[1,1,2,6,24,120,720,5040,40320][n];return M('fa',3,tp('m_calc'),F,[F*2,F/2,F+n,F*n,n*n],`${n}!`)},()=>{const n=ri(4,10);return M('lg',3,tp('m_calc'),n,nw(n,3),`log₂ ${2**n}`)},()=>{const s=sh([[2,3],[3,4],[3,5],[4,5],[5,6],[5,8],[7,9],[4,7],[7,8],[5,9],[7,10]]).slice(0,4).sort((x,y)=>y[0]/y[1]-x[0]/x[1]);return M('fr',3,tp('m_frac'),s[0].join('/'),s.slice(1).map(x=>x.join('/')))},()=>{const a=ri(1,6),b=ri(1,8);const s=[a,b];while(s.length<7)s.push(s[s.length-1]+s[s.length-2]);return M('fi',3,tp('m_next'),s[6],[s[6]+1,s[6]-2,s[5]*2,s[6]+s[1],s[6]+3],s.slice(0,6).join(', ')+', ?')},()=>{const a=ri(21,49);return M('sq',3,tp('m_calc'),a*a,[a*a+10,a*a-10,a*a+a,(a+1)**2,a*a-20],`${a}²`)}]
 };
 const math=l=>pk(mt[l])();
 // uzay
 const S={mercury:[1,88,'d',1416,4900,23,[]],venus:[2,225,'d',5832,12100,54,[]],earth:[3,365,'d',24,12750,0,[]],mars:[4,687,'d',24.6,6800,23,['Phobos','Deimos']],jupiter:[5,11.9,'y',9.9,143000,152,['Io','Europa','Ganymede','Callisto']],saturn:[6,29.5,'y',10.7,120500,64,['Titan','Enceladus','Mimas']],uranus:[7,84,'y',17.2,51100,53,['Titania','Miranda']],neptune:[8,165,'y',16.1,49500,68,['Triton']]},PL=Object.keys(S);
 const apart=(v,all,r)=>{const o=[];for(const x of sh(all))if([v,...o].every(y=>Math.max(x,y)/Math.min(x,y)>=r))o.push(x);return o};
 const dur=h=>h<48?`${nf(h)} ${t('u_h')}`:`${nf(Math.round(h/24))} ${t('u_d')}`,yr=d=>d<800?`${nf(d)} ${t('u_d')}`:`${nf(Math.round(d/365.25))} ${t('u_y')}`;
 const days=k=>S[k][2]==='y'?S[k][1]*365.25:S[k][1];
 const spaceT=(k,l)=>{const s=S[k],F=w=>({focus:{b:k},when:w}),o=[];
  if(l===1){o.push(()=>mk('sw'+k,'space',l,tp('s_which'),k,sh(BODIES),lx,{...F('now'),which:1}));if(s)o.push(()=>mk('so'+k,'space',l,tp('s_order',lx(k)),String(s[0]),sh([1,2,3,4,5,6,7,8]).map(String),undefined,F('now')))}
  if(s&&l===2){o.push(()=>mk('sy'+k,'space',l,tp('s_year',lx(k)),days(k),apart(days(k),[...PL.map(days),900,2500],1.5),yr,F('now')));if(s[6].length)o.push(()=>{const m=pk(s[6]);return mk('sm'+m,'space',l,tp('s_moon',lx(m)),k,sh(PL.filter(x=>x!==k)),lx,F('after'))})}
  if(s&&l===3){o.push(()=>mk('sd'+k,'space',l,tp('s_day',lx(k)),s[3],apart(s[3],[...PL.map(x=>S[x][3]),4.5,38,240,720],1.35),dur,F('now')),()=>mk('si'+k,'space',l,tp('s_dia',lx(k)),s[4],apart(s[4],[...PL.map(x=>S[x][4]),25000,300000,2400],1.4),x=>nf(x)+' km',F('now')));if(s[5])o.push(()=>mk('sg'+k,'space',l,tp('s_grav',lx(k)),s[5],apart(s[5],[10,23,38,54,75,95,120,152],1.2),x=>nf(x)+' kg',F('now')))}
  return o.length?pk(o)():null};
 const space=(l,b)=>{if(!b&&l===1&&R()<.25){const s=sh(PL).slice(0,4),big=R()<.5,key=x=>big?S[x][4]:-S[x][0];s.sort((x,y)=>key(y)-key(x));return mk((big?'sb':'sn')+s.join(''),'space',l,tp(big?'s_big':'s_near'),s[0],s.slice(1),lx,{focus:{b:s[0]},when:'after'})}
  if(R()<.5){const p=AD.q.filter(q=>q.c==='space'&&(!b||q.b===b)&&(b||q.l===l));const q=fixed(p,'space',l);if(q)return q}return spaceT(b||pk(BODIES),l)};
 // sesli
 const animals=l=>{const a=pk(AD.snd);return mk('an'+a.id,'animals',l,tp('a_sound'),a.id,sh(AD.snd.map(x=>x.id).filter(x=>x!==a.id)),lx,{audio:{type:'animal',key:a.id}})};
 const MU={joy:[[64,.35],[64,.35],[65,.35],[67,.35],[67,.35],[65,.35],[64,.35],[62,.5]],elise:[[76,.22],[75,.22],[76,.22],[75,.22],[76,.22],[71,.22],[74,.22],[72,.22],[69,.65]]};
 const music=l=>{const r=R();if(l===3&&r<.5){const k=pk(['joy','elise']);return mk('mu'+k,'music',l,tp('u_comp'),'beethoven',sh(['mozart','bach','vivaldi','tchaikovsky']),lx,{audio:{type:'notes',notes:MU[k]}})}
  if(r<.6){const n=ri(l+1,l*2+3);return mk('mb'+n,'music',l,tp('u_beats'),String(n),sh([n-1,n+1,n+2,n+3]).filter(x=>x>0).map(String),undefined,{audio:{type:'beats',beats:n}})}
  const k=pk(['up','down','same','updown']),b=ri(55,68),sp=l===1?4:l===2?2:1,seq={up:[0,1,2,3],down:[3,2,1,0],same:[0,0,0,0],updown:[0,2,1,-1]}[k];return mk('mv'+k+b+l,'music',l,tp('u_move'),k,sh(['up','down','same','updown']).filter(x=>x!==k),lx,{audio:{type:'notes',notes:seq.map(i=>[b+i*sp,.38])}})};
 const CAT={geo,history,social,science,math,space,general,sport,animals,music};
 const one=(cat,l,seen,used,b)=>{let best=null;for(let i=0;i<60;i++){let q=null;q=b&&b!=='earth'?space(l,b):b==='earth'?(R()<.4?space(l,'earth'):geo(l)):CAT[cat](l);if(!q||used.has(q.id))continue;best=best||q;if(!seen.has(q.id)){best=q;break}}
  if(!best&&b){for(let i=0;i<60&&!best;i++){const q=space(ri(1,3),b);if(q&&!used.has(q.id))best=q}}for(let i=0;i<90&&!best&&!b;i++){const q=CAT[cat](ri(1,3));if(q&&!used.has(q.id))best=q}for(let i=0;i<200&&!best;i++)best=b&&b!=='earth'?space(ri(1,3),b):b?space(ri(1,3),'earth'):CAT[cat](l);used.add(best.id);return best};
 function build({cat='mixed',lv=0,n=5,body=null,rng=null,seen=[],net=false}){R=rng||Math.random;NETM=net;try{const S0=new Set(seen),used=new Set(),mix=[];while(mix.length<n)mix.push(...sh(['geo','history','social','science','math','space','general','sport','geo','space',...(net?[]:[R()<.5?'animals':'music'])]));
  return Array.from({length:n},(_,i)=>{const l=lv||(i<n*.4?1:i<n*.7?2:3);return one(cat==='mixed'?mix[i]:cat,l,S0,used,body)})}finally{R=Math.random;NETM=false}}
 return {build,CATS:Object.keys(CAT),S,seed:k=>{let n=2166136261;for(const c of k)n=Math.imul(n^c.charCodeAt(0),16777619);return()=>{n|=0;n=n+0x6D2B79F5|0;let x=Math.imul(n^n>>>15,1|n);x=x+Math.imul(x^x>>>7,61|x)^x;return((x^x>>>14)>>>0)/4294967296}}}
})();
