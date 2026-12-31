/* חברים קבועים: לכל שחקן קוד חבר קצר. מי שאישר חברות רואה מתי החבר מחובר ויכול להזמין אותו.
   החיבור ישיר בין הטלפונים, ורק עם מי שמכיר את הקוד. כל הודעה שמגיעה נבדקת */
import CFG from './net_cfg.js';
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',ID='shekel-il-f-',MAX=30,rnd=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>AB[b%AB.length]).join('');
export const okC=c=>typeof c==='string'&&/^[A-HJKMNP-Z2-9]{8}$/.test(c);
export const show=c=>c.slice(0,4)+'-'+c.slice(4);
/* קוד חבר מתוך קישור או טקסט */
export const palOf=t=>{t=String(t||'');const m=/[?&]f=([A-Za-z2-9]{4}-?[A-Za-z2-9]{4})(?![A-Za-z0-9])/.exec(t);const q=(m?m[1]:t).replace(/[\s-]/g,'').toUpperCase();return okC(q)?q:''};
const okK=k=>typeof k==='string'&&/^[A-Z2-9]{16}$/.test(k),okR=r=>typeof r==='string'&&/^[A-HJKMNP-Z2-9]{10}$/.test(r);
export default function makePals(c){const{S,friends,save}=c;let F=null,peer=null,busy=0,tm=0,t0=0,t1=0,dup=0,lastW='',on_=()=>{},ev=()=>{};const R=new Map,req=new Map;
const L=()=>S().pal||=[],find=q=>L().find(p=>p.c===q),me=()=>{const s=S();if(!okC(s.fc)){s.fc=rnd(8);save()}return s.fc},nop=()=>S().nop||=[],rt=q=>{let r=R.get(q);if(!r)R.set(q,r={cs:new Set,t:0,w:'',said:0});return r},ui=()=>on_();
const card=()=>JSON.stringify(friends.mine()).slice(0,1500),live1=q=>[...(R.get(q)?.cs||[])].find(x=>x.open),isOn=q=>!!(find(q)?.ok&&R.get(q)?.hi&&Date.now()-R.get(q).t<52000);
/* כשאין חיבור ישיר בין הטלפונים (קורה ברשת סלולרית), ההודעה הקטנה עוברת דרך שירות ההיכרות. השולח מזוהה שם לפי הקוד שלו */
const raw=(q,m)=>{if(!peer?.open)return false;try{peer.socket.send({type:'OFFER',payload:{type:'sk',connectionId:'sk',m},dst:ID+q});if(m.t==='hi')rt(q).rh=Date.now();return true}catch{return false}};
const tell=(q,m)=>{const x=live1(q);if(x)try{x.send(m);return true}catch{}return raw(q,m)};
function relay(e){const q=String(e?.src||'').startsWith(ID)?e.src.slice(ID.length):'',m=e?.payload?.m;if(e.type!=='OFFER'||e.payload?.type!=='sk'||!okC(q)||!m||typeof m!=='object'||nop().includes(q)||q===S().fc||!R.has(q)&&!find(q)&&R.size>90)return;const r=rt(q),z=Date.now();if(z-(r.rt||0)>4000){r.rt=z;r.rn=0}if(++r.rn>30)return;r.t=z;const p=find(q);if(m.t==='hi'&&p&&!p.no&&z-(r.rh||0)>6000)raw(q,hi(p));got(q,m,r)}
const hi=p=>({t:'hi',k:p.k,o:p.ok?1:0,i:card(),w:c.where()});
const readCard=(i,q)=>{if(typeof i!=='string'||i.length>1500)return null;try{const f=friends.check(JSON.parse(i));if(f)f.fc=q;return f}catch{return null}};
function took(p,f){if(f){p.id=f.id;p.n=f.name;friends.add(f)}}
async function start(){if(!CFG||peer||busy||F)return;busy=1;try{F=await import('./p2p.js');me();boot()}catch(e){console.warn('pals',e)}busy=0;ui();clearInterval(tm);tm=setInterval(tick,3000)}
/* מפתח של הטלפון הזה בלבד: מאפשר לחזור מיד לאותו קוד אחרי ניתוק */
let fk_='';const fk=()=>{if(fk_)return fk_;try{fk_=localStorage.getItem('melech-fk')||'';if(!okK(fk_)){fk_=rnd(16);localStorage.setItem('melech-fk',fk_)}}catch{fk_=rnd(16)}return fk_};
function boot(){t1=Date.now();const p=peer=F.mkPeer(ID+me(),{...(CFG.local||{debug:0}),token:fk()});p.socket.on('message',relay);p.on('open',()=>{dup=0;for(const q of R.values())q.d=0;sweep();ui()});p.on('connection',x=>wire(x,1));
 p.on('error',e=>{if(e.type==='peer-unavailable'){const q=String(e.message).split(ID)[1]?.slice(0,8);if(q&&R.has(q)){const r=R.get(q);for(const x of r.cs)if(!x.open){r.cs.delete(x);x.close()}if(!live1(q)&&r.hi){r.hi=0}const w=find(q);if(w&&!w.ok&&w.g){delete w.g}ui()}return}if(p!==peer)return;if(e.type==='unavailable-id'){peer=null;dup++;try{p.destroy()}catch{}setTimeout(()=>{if(!peer)boot()},5000)}ui()});
 p.on('disconnected',()=>setTimeout(()=>{if(peer===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch{}},3000))}
function sweep(){if(!peer?.open)return;for(const p of L())if(!p.no&&!live1(p.c)){if(!isOn(p.c))raw(p.c,hi(p));const r=rt(p.c);if(!isOn(p.c)||Date.now()-(r.d||0)>60000)dial(p.c)}}
function dial(q){if(!peer?.open||q===me())return;const r=rt(q);if(live1(q)||r.d&&Date.now()-r.d<7000)return;r.d=Date.now();const x=peer.connect(ID+q,{reliable:true});if(x)wire(x,0)}
function wire(x,inc){const q=String(x.peer||'').startsWith(ID)?x.peer.slice(ID.length):'';if(!okC(q)||nop().includes(q)||inc&&!find(q)&&[...R.values()].filter(r=>r.cs.size).length>45){x.on('open',()=>x.close());return}const r=rt(q);r.cs.add(x);let n=0,t=Date.now();
 const bye=()=>{if(!r.cs.delete(x))return;if(!live1(q))ui()};x.on('open',()=>{r.t=Date.now();const p=find(q);if(p&&!p.no)x.send(hi(p));else if(!inc)x.close()});x.on('close',bye);x.on('error',bye);x.on('iceStateChanged',s=>{if(s==='failed'||s==='closed'){bye();x.close()}});
 x.on('data',m=>{const z=Date.now();if(z-t>4000){t=z;n=0}if(++n>30||!m||typeof m!=='object')return;r.t=z;got(q,m,r)});setTimeout(()=>{if(!x.open){x.close();r.cs.delete(x)}},14000)}
const wh=w=>typeof w==='string'&&w.length<=60?w.replace(/[<>&"|]/g,''):'';
function got(q,m,r){let p=find(q);if(m.t==='hi'){if(!okK(m.k))return;const f=readCard(m.i,q);r.w=wh(m.w);if(p&&(p.k===m.k||!p.ok&&!m.o)){const nw=!p.ok||!r.hi,was=p.ok;if(p.k!==m.k)p.k=p.k<m.k?p.k:m.k;p.ok=1;delete p.no;took(p,f);r.hi=1;save();if(!was){tell(q,hi(p));ev('ok',p)}else if(nw&&Date.now()-r.said>12e4&&Date.now()-t0>9000)ev('on',p);r.said=Date.now();ev('hi',p);ui();return}
  if(p&&p.ok&&p.k!==m.k&&!m.o){if(f)ask(q,m.k,f);return}
  if(!p){if(m.o){tell(q,{t:'del'});return}if(f)ask(q,m.k,f)}return}
 if(m.t==='got'){if(p&&!p.ok&&!p.g){p.g=1;save();ui()}return}
 if(!p)return;if(m.t==='del'){L().splice(L().indexOf(p),1);save();r.hi=0;ui();return}if(m.t==='dec'&&!p.ok){p.no=1;save();ev('dec',p);ui();return}
 if(!p.ok||!r.hi)return;if(m.t==='off'){r.hi=0;ui()}else if(m.t==='w'){const w=wh(m.w);if(w!==r.w){r.w=w;ui()}}else if(m.t==='inv'&&okR(m.r)){if(Date.now()-(r.iv||0)<4000)return;r.iv=Date.now();ev('inv',p,m.r)}else if(m.t==='msg'||m.t==='ack'||m.t==='rd')ev('msg',p,m);else if(m.t==='call'&&okR(m.r)){if(Date.now()-(r.cl||0)<4000)return;r.cl=Date.now();ev('call',p,m.r)}else if(m.t==='bye')ev('bye',p);else if(m.t==='no')ev('no',p);else if(m.t==='yes')ev('yes',p)}
function ask(q,k,f){if(req.size>=10&&!req.has(q))return;const nw=!req.has(q);req.set(q,{c:q,k,f});tell(q,{t:'got'});if(nw)ev('req',{c:q,n:f.name,f});ui()}
function accept(q){const a=req.get(q);if(!a)return;req.delete(q);let p=find(q);if(!p){if(L().length>=MAX)L().pop();p={c:q};L().unshift(p)}p.k=a.k;p.ok=1;took(p,a.f);rt(q).hi=1;delete p.no;delete p.g;save();tell(q,hi(p));dial(q);ui()}
function decline(q,block){req.delete(q);if(block&&!nop().includes(q)){nop().push(q);nop().splice(0,nop().length-60)}tell(q,{t:'dec'});ui()}
/* מוסיפים חבר לפי קוד. אם החבר לא מחובר, הבקשה מחכה ונשלחת כשהוא נכנס */
function add(q){if(!okC(q))return'bad';if(q===me())return'me';const n=nop().indexOf(q);if(n>=0)nop().splice(n,1);if(req.has(q)){accept(q);return'ok'}const p=find(q);if(p?.ok)return'have';if(p)delete p.no;else{if(L().length>=MAX)return'full';L().unshift({c:q,k:rnd(16),ok:0,n:''})}save();if(!peer)start();else{const r=rt(q);r.d=0;tell(q,hi(find(q)));dial(q)}ui();return'sent'}
function del(q){const p=find(q);if(!p)return;tell(q,{t:'del'});L().splice(L().indexOf(p),1);R.delete(q);save();ui()}
function tick(){if(!peer){if(F&&!busy&&Date.now()-t1>9000)boot();else if(!F)start();return}if(peer.destroyed||!peer.open&&Date.now()-t1>20000&&!peer.disconnected){fresh();return}const w=c.where(),z=Date.now();if(w!==lastW||z-t0>9000){const beat=z-(tick.b||0)>16000;if(w!==lastW||beat){lastW=w;tick.b=z;for(const p of L())if(p.ok&&isOn(p.c))tell(p.c,{t:'w',w})}}if(z-(tick.s||0)>20000){tick.s=z;if(peer.disconnected&&!peer.destroyed)try{peer.reconnect()}catch{}sweep();ui()}}
/* חזרנו מוואטסאפ או מנעילת מסך: החיבור כנראה נרדם, אז פותחים חדש */
function fresh(){const p=peer;peer=null;try{p?.destroy()}catch{}for(const r of R.values()){r.cs.clear();r.d=0}boot()}
let hid=0;t0=Date.now();document.addEventListener('visibilitychange',()=>{if(document.hidden){hid=Date.now();return}if(peer&&F&&Date.now()-hid>5000)fresh()});addEventListener('online',()=>{if(F)fresh()});
/* יוצאים מהמשחק: החברים רואים מיד שכבר לא מחוברים */
addEventListener('pagehide',()=>{for(const p of L())tell(p.c,{t:'off'})});
return{live:!!CFG,start,add,accept,decline,del,isOn,get me(){return me()},get list(){return L()},get req(){return[...req.values()]},w:q=>R.get(q)?.w||'',inv:(q,r)=>tell(q,{t:'inv',r}),say:(q,t)=>tell(q,{t}),tell:(q,m)=>isOn(q)&&tell(q,m),sweep,get up(){return!!peer?.open},get dup(){return dup>2},set ui(f){on_=f},set ev(f){ev=f}}}
