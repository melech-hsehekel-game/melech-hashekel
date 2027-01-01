/* משחקים ביחד בזמן אמת: חדר עם קוד סודי, רואים איפה כל חבר נמצא וכותבים הודעות */
import CFG from './net_cfg.js';
const AB='ABCDEFGHJKMNPQRSTUVWXYZ23456789',MAX=8,HZ=130,SEE={pj:1,nail:1,villa:0,lux:1,lux2:1,roof:1,hosp:1,school:1,fun:1,city:1,mall:1,air:1,abroad:1,gov:1,furn:1};
const okR=r=>/^[A-HJKMNP-Z2-9]{10}$/.test(r),n=(v,m)=>{v=+v;return Number.isFinite(v)?Math.max(-m,Math.min(m,v)):0};
const txt=t=>String(t||'').replace(/[\p{C}<>&`=]/gu,' ').replace(/\s+/g,' ').trim().slice(0,80);
export const live=!!CFG;
/* קוד חדר מתוך הודעה או קישור */
export const roomOf=t=>{const m=/(?:SHEKELR|[?&#]r=)([A-Z2-9]{10})(?![A-Z0-9])/.exec(String(t||''));if(m&&okR(m[1]))return m[1];const q=String(t||'').replace(/[\s-]/g,'').toUpperCase();return okR(q)?q:''};
export default function makeNet(c){const{S,T,scene,mk,TY,friends,make,bubble,unbubble,looks,patch,sfx}=c;
let F=null,db=null,uid='',room='',st='',P=new Map,off=[],tm=0,sent='',sentT=0,lastSay=0,since=0,ui0=()=>{},hudF=()=>{};const ui=()=>{ui0();hudF()};
const blk=()=>S().blk||=[],where=()=>{const v=c.me();if(!v||!SEE[v.mode])return'';return[v.mode,v.k||'',/^(city|mall|gov|furn|air)$/.test(v.mode)?S().city:''].join('~').replace(/\|/g,'')};
async function init(){if(db)return;F=await import('./p2p.js');const a=F.initializeApp(CFG),au=F.getAuth(a);db=F.getDatabase(a);uid=(await F.signInAnonymously(au)).user.uid;F.onValue(F.ref(db,'.info/connected'),s=>{if(s.val()&&room)hello();st=s.val()?'on':'wait';if(st==='wait'&&room)for(const id of[...calls.keys()])drop(id);ui()})}
const R=p=>F.ref(db,`r/${room}/${p}`);
/* נכנסים (וגם חוזרים אחרי ניתוק): כשהחיבור נופל השרת מוחק אותי מהחדר */
function hello(){const r=R('p/'+uid);F.onDisconnect(r).remove();F.set(r,{i:JSON.stringify(friends.mine()).slice(0,1500),s:state(),v:mic?1:0}).catch(e=>{st='err';console.warn('net',e.code);ui()});sent=''}
const f2=v=>Math.round(v*100)/100;
function state(){const v=c.me(),w=where();if(!w)return'';const d=v.drive,o=d?d.o:v.me.g,k=d?d.k==='car'?S().myc||'super':d.k:'';return[w,f2(o.position.x),f2(o.position.y),f2(o.position.z),f2(o.rotation.y),v.me.cur||'Idle',k,k&&S().cars?.[k]||''].join('|')}
function tick(){if(!room||!db||st!=='on')return;const s=state(),t=Date.now();if(s===sent)return;if(document.hidden&&t-sentT<1000)return;sent=s;sentT=t;F.set(R(`p/${uid}/s`),s).catch(()=>{})}
/* כל מה שמגיע מחבר נבדק לפני שמציגים אותו */
function parse(s){const a=String(s||'').slice(0,160).split('|');if(a.length!==8)return null;return{w:a[0],x:n(a[1],400),y:n(a[2],30),z:n(a[3],400),r:n(a[4],50),a:a[5],k:Object.hasOwn(TY,a[6])||a[6]==='moto'||a[6]==='scoot'?a[6]:'',c:/^#[0-9a-f]{6}$/i.test(a[7])?a[7]:''}}
function kill(q){if(q.p){unbubble(q.p);scene.remove(q.p.g)}if(q.car)scene.remove(q.car)}
function got(id,v,neu){if(id===uid||!v||blk().includes(id))return;let q=P.get(id);if(!q){if(P.size>=MAX-1)return;let f=null;try{f=friends.check(JSON.parse(v.i))}catch{}if(!f)return;q={id,f,s:null,p:null,b:0};P.set(id,q);if(f.id!==S().fid)friends.add(f);if(neu){sfx.bell?.();log(f.name+' בחדר!')}}q.s=parse(v.s);const w0=String(v.s||'').split('|')[0],mv=w0!==q.w0;q.w0=w0;const c1=v.v===1?1:0;if(c1!==(q.v||0)){q.v=c1;if(c1){if(mic)pair(q);else log(q.f.name+' בשיחה. לוחצים על המיקרופון כדי להצטרף')}else drop(id);ui()}else if(neu||mv)ui()}
async function join(r,own){leave(1);await init();await F.enter(r,own);room=r;S().room=r;since=Date.now();c.save();st='on';hello();
 off=[F.onChildAdded(R('p'),s=>got(s.key,s.val(),1)),F.onChildChanged(R('p'),s=>got(s.key,s.val())),F.onChildRemoved(R('p'),s=>{const q=P.get(s.key);if(q){drop(s.key);kill(q);P.delete(s.key);log(q.f.name+' יצא מהחדר');ui()}}),
 F.onChildAdded(F.query(R('m'),F.orderByChild('t'),F.startAt(since-3000),F.limitToLast(20)),s=>{const m=s.val();if(!m||m.u===uid)return;const q=P.get(m.u),t=txt(m.s);if(!q||!t)return;log(q.f.name+': '+t);sfx.pick?.();if(q.p?.g.visible){bubble(q.p,t,'');const b=q.p.bub;setTimeout(()=>{if(q.p?.bub===b)unbubble(q.p)},6000)}})];
 clearInterval(tm);tm=setInterval(tick,HZ);ui()}
/* נכנסים מקישור: אם החבר עבר רגע לוואטסאפ והחיבור נרדם, מנסים שוב */
async function enter(r,say){for(let i=0;;i++)try{return await join(r)}catch(e){if(i>4||e.type==='full')throw e;say?.();await new Promise(k=>setTimeout(k,2500))}}
const open=()=>join(Array.from(crypto.getRandomValues(new Uint8Array(10)),b=>AB[b%AB.length]).join(''),1);
function leave(keep){hang();for(const f of off)f();off=[];clearInterval(tm);for(const q of P.values())kill(q);P.clear();if(room&&db){const r=R('p/'+uid);F.onDisconnect(r).cancel();F.remove(r).catch(()=>{});setTimeout(()=>{if(!room)F.exit()},250)}room='';if(!keep){S().room='';if(S().hc){S().city=S().hc;S().hc=''}c.save();ui()}}
/* ההודעה נמחקת מהשרת אחרי דקה */
function say(t){t=txt(t);if(!room||!t||Date.now()-lastSay<700)return false;lastSay=Date.now();const r=F.push(R('m'));F.onDisconnect(r).remove();F.set(r,{u:uid,s:t,t:F.serverTimestamp()}).catch(()=>log('ההודעה לא נשלחה'));setTimeout(()=>F.remove(r).catch(()=>{}),60000);log('אני: '+t);return true}
/* שיחה קולית: רק מי שלחץ על המיקרופון נכנס אליה. הקול עובר ישר בין השחקנים ולא נשמר בשום מקום */
let mic=null,muted=false,calls=new Map,vo=[];
const inCall=q=>q.v===1;
async function call(){if(mic||!room)return;const r0=room;mic=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});if(room!==r0){mic.getTracks().forEach(t=>t.stop());mic=null;return}muted=false;vo=[F.onChildAdded(R('v/'+uid),s=>sig(s.key,s.val())),F.onChildChanged(R('v/'+uid),s=>sig(s.key,s.val()))];F.onDisconnect(R('v/'+uid)).remove();await F.set(R(`p/${uid}/v`),1);for(const q of P.values())pair(q);log('נכנסת לשיחה');ui()}
function drop(id){const k=calls.get(id);if(!k)return;calls.delete(id);k.pc.onconnectionstatechange=null;k.pc.close();k.au.srcObject=null;k.au.remove()}
function hang(){if(!mic)return;mic.getTracks().forEach(t=>t.stop());mic=null;for(const f of vo)f();vo=[];for(const id of[...calls.keys()])drop(id);if(room&&db){F.set(R(`p/${uid}/v`),0).catch(()=>{});F.remove(R('v/'+uid)).catch(()=>{})}ui()}
function peer(id,nn){drop(id);const pc=new RTCPeerConnection({iceServers:F.iceServers()}),au=document.createElement('audio'),k={pc,au,nn,t:Date.now()};au.autoplay=true;au.setAttribute('playsinline','');document.body.append(au);calls.set(id,k);for(const t of mic.getTracks())pc.addTrack(t,mic);pc.ontrack=e=>{au.srcObject=e.streams[0]||new MediaStream([e.track]);au.play().catch(()=>{})};pc.onconnectionstatechange=()=>{const q=P.get(id),z=pc.connectionState;if(z==='connected')log('שומעים את '+(q?.f.name||'החבר'));if(z==='failed'){log('השיחה עם '+(q?.f.name||'החבר')+' לא התחברה. מנסים שוב...');drop(id);k.again=setTimeout(()=>{const q=P.get(id);if(q&&mic)pair(q)},4000)}ui()};return k}
const ice=pc=>new Promise(r=>{if(pc.iceGatheringState==='complete')return r();const e=()=>{if(pc.iceGatheringState==='complete')r()};pc.addEventListener('icegatheringstatechange',e);setTimeout(r,2500)});
const send=(id,t,d,nn)=>F.set(R(`v/${id}/${uid}`),{t,d,n:nn});
/* מי שהמזהה שלו קטן יותר מתקשר, כדי ששניהם לא יתקשרו יחד */
async function pair(q){if(!mic||!inCall(q)||calls.has(q.id)||uid>q.id)return;const nn=Math.random().toString(36).slice(2,10),k=peer(q.id,nn);try{await k.pc.setLocalDescription(await k.pc.createOffer());await ice(k.pc);if(calls.get(q.id)===k)await send(q.id,'o',k.pc.localDescription.sdp,nn)}catch(e){console.warn('net call',e);drop(q.id)}}
async function sig(id,m){const q=P.get(id);if(!q||!mic||!m||typeof m.d!=='string'||m.d.length>12000||blk().includes(id))return;try{if(m.t==='o'&&id<uid){const k=peer(id,m.n);await k.pc.setRemoteDescription({type:'offer',sdp:m.d});await k.pc.setLocalDescription(await k.pc.createAnswer());await ice(k.pc);if(calls.get(id)===k)await send(id,'a',k.pc.localDescription.sdp,m.n)}else if(m.t==='a'){const k=calls.get(id);if(k&&k.nn===m.n&&k.pc.signalingState==='have-local-offer')await k.pc.setRemoteDescription({type:'answer',sdp:m.d})}}catch(e){console.warn('net sig',e)}}
function mute(){if(!mic)return;muted=!muted;for(const t of mic.getAudioTracks())t.enabled=!muted;ui()}
let L=null;function log(t){if(!L){L=document.createElement('div');L.id='nlog';L.setAttribute('role','log');document.body.append(L)}const e=document.createElement('p');e.textContent=t;L.append(e);while(L.children.length>5)L.firstChild.remove();setTimeout(()=>e.remove(),15000)}
function step(dt){if(!room)return;const w=where();for(const q of P.values()){const s=q.s,on=!!(w&&s&&s.w===w);if(!on){if(q.p)q.p.g.visible=false;if(q.car)q.car.visible=false;q.see=0;continue}
 if(!q.p){if(!q.b){q.b=1;make(q.f).then(p=>{if(p&&P.get(q.id)===q){q.p=p;p.g.visible=false;scene.add(p.g);looks(p.g);patch(p.g)}q.b=p?1:0},()=>setTimeout(()=>q.b=0,5000))}continue}
 const p=q.p,car=s.k&&s.k!=='moto'&&s.k!=='scoot';if(car){if(q.ck!==s.k+s.c){if(q.car)scene.remove(q.car);q.car=new T.Group;const m=mk(TY[s.k][7]);m.traverse(o=>{if(o.isMesh){o.castShadow=true;if(s.c&&o.material.name==='x_paint'){o.material=o.material.clone();o.material.color.set(s.c)}}});q.car.add(m);patch(q.car);scene.add(q.car);q.ck=s.k+s.c;q.see=0}}if(q.car)q.car.visible=!!car;
 const o=car?q.car:p.g,d=Math.hypot(o.position.x-s.x,o.position.z-s.z);if(!q.see||d>14||q.wc!==car){o.position.set(s.x,s.y,s.z);o.rotation.y=s.r;q.see=1;q.wc=car}else{const k=1-Math.exp(-dt*(car?8:11));o.position.x+=(s.x-o.position.x)*k;o.position.y+=(s.y-o.position.y)*k;o.position.z+=(s.z-o.position.z)*k;let a=(s.r-o.rotation.y)%(Math.PI*2);if(a>Math.PI)a-=Math.PI*2;if(a<-Math.PI)a+=Math.PI*2;o.rotation.y+=a*k}
 p.g.visible=!car;if(!car){const a=p.bub&&s.a==='Idle'?'Talk':p.act[s.a]?s.a:'Idle';p.play(a,a==='Walk'?1.3:1);if(p.tag)p.tag.visible=!p.bub;p.tick(dt)}}}
return{live,call,hang,mute,get mic(){return mic?muted?'mute':'on':''},get talk(){return[...P.values()].filter(inCall).length},get calls(){return calls},open,join,enter,leave,say,get here(){return where()},step,roomOf,get room(){return room},get on(){return !!room&&st==='on'},get st(){return st},get ui(){return ui},set ui(f){ui0=f},hide(){for(const q of P.values()){if(q.p){unbubble(q.p);q.p.g.visible=false}if(q.car)q.car.visible=false}},set hud(f){hudF=f},get list(){return[...P.values()].map(q=>({id:q.id,name:q.f.name,w:q.s?.w||'',s:q.s,f:q.f}))},block(id){const q=P.get(id);if(!blk().includes(id))blk().push(id);drop(id);if(q){kill(q);P.delete(id)}c.save();ui()}}}
