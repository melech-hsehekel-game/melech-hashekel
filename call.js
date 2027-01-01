/* שיחה פנים אל פנים ברחוב: לוחצים פעם אחת, מדברים בקול, והדמות עונה. אם הדפדפן לא יודע להקשיב, מדברים דרך המיקרופון של המקלדת */
import {moveLink,move} from './save.js';import {reply,makeMem} from './bot.js';
export default function makeCall(c){const{S,g,tone,tts,fem,invite,bubble,unbubble,me,onOpen,onHang}=c;
let el=null,p=null,st='',rec=null,tk=0,tm=null,t0=0,miss=0,kb=0,idle=null,ok=0,way=0,ml='';
const svg=(d,r='')=>`<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" ${r}><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const $=q=>el?.querySelector(q),note=t=>{const e=$('.cn');if(e){e.textContent=t||'';e.hidden=!t}},stat=t=>{const e=$('.cs');if(e)e.textContent=t};
/* המילים מופיעות בבועה מעל מי שמדבר */
const shut=()=>{const q=p?.src;if(!q)return;for(const a of[q,me()]){unbubble(a);if(a.cur==='Talk')a.play(a.rest||'Idle')}};
const line=(w,t)=>{shut();const a=w?me():p.src;bubble(a,t,'');if(!a.seat)a.play('Talk')};
const stopRec=()=>{const q=rec;rec=null;if(q)hush(0);clearTimeout(q?.wd);clearTimeout(q?.sl);try{q?.abort()}catch{}};
function hang(){if(!el)return;shut();tk++;stopRec();clearTimeout(tm);clearTimeout(idle);window.speechSynthesis?.cancel();el?.remove();el=null;p=null;st='';onHang()}
const mode=()=>{const b=$('.ct');if(!b)return;b.classList.toggle('on',st==='hear');b.lastChild.textContent=st==='hear'?'מקשיבים! דברו עכשיו':st==='talk'?'לחצו כדי לענות':'לחצו ודברו';$('.cf').hidden=!kb};
function keyb(t){kb=1;if(t[0]!=='א'||/אישור/.test(t)){$('.cv').hidden=false;moveLink(S()).then(v=>ml=v)}stopRec();st='idle';mode();note(t);$('.cf input').focus()}
/* בזמן שמקשיבים העיר שותקת, כדי שהמיקרופון ישמע רק את מי שמדבר */
const hush=on=>{const a=g.ac();try{if(on)a?.suspend();else if(a?.state==='suspended')a.resume()}catch{}};
/* שלוש דרכים להקשיב: אם אחת לא קולטת בטלפון הזה, מנסים את הבאה */
const WAY=[['he-IL',true],['he-IL',false],['iw-IL',false]];
function listen(){if(!el||st==='think'||rec)return;if(kb){st='idle';mode();$('.cf input').focus();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return keyb('הדפדפן הזה לא יודע להקשיב. פותחים את המשחק בכרום, או לוחצים על המיקרופון שבמקלדת ומדברים.');
 const q=rec=new SR(),w=WAY[way%3];q.lang=w[0];q.continuous=w[1];q.interimResults=true;q.maxAlternatives=1;let er='',live=0,end=0;q.tx='';st='hear';mode();hush(1);
 const fin=()=>{if(rec!==q||end)return;end=1;clearTimeout(q.wd);clearTimeout(q.sl);rec=null;try{q.abort()}catch{}hush(0);if(!el)return;const t=q.tx.replace(/\s+/g,' ').trim().slice(0,160);if(t){miss=0;ok=1;return said(t)}st='idle';mode();stat('');
  if(/not-allowed|audio-capture/.test(er))return keyb('אין אישור למיקרופון. מאשרים אותו בדפדפן, או לוחצים על המיקרופון שבמקלדת ומדברים. ('+er+')');
  if(!ok)way++;if(++miss>=3){miss=0;if(!ok)return keyb('לא הצלחתי לשמוע. לוחצים על המיקרופון שבמקלדת ומדברים, וזה נשלח לבד. ('+(er||'no-result')+')');note('לא שומעים אותך. לוחצים על הכפתור ומדברים.');return}setTimeout(listen,300)};q.fin=fin;
 q.onstart=q.onaudiostart=()=>{live=1};q.onspeechstart=()=>{live=1;if(!q.tx)stat('שומעים אותך...')};
 q.onresult=e=>{if(rec!==q)return;live=1;let s='',f=1;for(const r of e.results){const t=r[0].transcript.trim();if(!r.isFinal)f=0;s=!s||t.startsWith(s)?t:s.endsWith(t)?s:s+' '+t}if(!s)return;q.tx=s;stat(s);clearTimeout(q.sl);q.sl=setTimeout(fin,f?700:1500)};
 q.onerror=e=>er=e.error||'x';q.onend=fin;q.wd=setTimeout(()=>{if(rec===q&&!live){er='start';fin()}},9000);
 try{q.start()}catch(e){er=e.name;fin()}}
function speak(t,f){const k=++tk;st='talk';mode();clock();line(0,t);tts(t,p,()=>{if(k!==tk||!el)return;shut();st='idle';mode();f?.()})}
function said(t){if(!el)return;stopRec();tk++;window.speechSynthesis?.cancel();note('');line(1,t);st='think';mode();clock();const s=S(),r=reply(t,p.mem,{h:s.tod,d:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'][(s.day-1)%7]}),k=tk;if(r.a==='i')invite(p);tm=setTimeout(()=>{if(k===tk&&el)speak(r.t,()=>r.a==='x'?hang():setTimeout(listen,200))},350)}
const clock=()=>stat('');
function open(q){hang();onOpen();p={nm:q.nm,k:q.k,p:{x:0,z:0},mem:q.mem||=makeMem(q.nm,q.k,fem(q)?1:0),src:q};kb=0;ok=0;miss=0;way=0;const s=S();
 el=document.createElement('div');el.id='call';el.setAttribute('role','dialog');el.innerHTML=`<div class="ch_"><h2></h2><button type="button" class="cx">להתראות</button></div><div class="cs" role="status"></div><div class="cn" role="status" hidden></div><button type="button" class="cv" hidden>לפתוח בכרום עם המשחק שלי</button><form class="cf" autocomplete="off" hidden><input type="text" lang="he" maxlength="160" enterkeyhint="send" aria-label="מה להגיד" placeholder="כותבים או מדברים"><button>לשלוח</button></form><button type="button" class="ct">${svg('M16 4a4 4 0 0 1 4 4v8a4 4 0 0 1-8 0V8a4 4 0 0 1 4-4zM7 15a9 9 0 0 0 18 0M16 24v4')}<span></span></button><div class="cb"><button type="button" class="ci">בואו לאכול אצלי!</button><button type="button" class="ck">מקלדת</button><button type="button" class="cm"></button></div>`;
 $('h2').textContent='מדברים עם '+q.nm;el.setAttribute('aria-label','מדברים עם '+q.nm);document.body.append(el);el.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')hang()};el.onkeyup=e=>e.stopPropagation();
 const mu=()=>$('.cm').textContent=S().mute?'להפעיל קול':'קול פועל';mu();$('.cm').onclick=()=>{document.getElementById('snd').click();mu();if(!S().mute)note('')};
 $('.cv').onclick=async()=>{if(!ml)return;g.save();const r=await move(ml);note(r?'הקישור הועתק! אם כרום לא נפתח לבד: פותחים כרום, מדביקים למעלה ולוחצים כניסה.':'אם כרום לא נפתח: בטלפון שבמשחק, בפרופיל, מעתיקים את קוד השמירה.')};$('.cx').onclick=()=>{if(st==='think')return;said('להתראות')};$('.ci').onclick=()=>{if(st!=='think')said('בוא לאכול במסעדה שלי!')};$('.ck').onclick=()=>{if(kb){kb=0;note('');mode();if(st==='idle')listen()}else keyb('אפשר לכתוב, או ללחוץ על המיקרופון שבמקלדת ולדבר.')};
 $('.ct').onclick=()=>{if(st==='hear'){if(rec?.tx)rec.fin();else stat('מקשיבים! אפשר לדבר עכשיו');return}if(st==='think')return;if(st==='talk'){tk++;window.speechSynthesis?.cancel();shut();st='idle'}kb=0;miss=0;note('');listen()};
 const i=$('.cf input'),send=()=>{clearTimeout(idle);const t=i.value.replace(/[\p{C}]/gu,' ').replace(/\s+/g,' ').trim();if(!t||st==='think')return;i.value='';said(t)};$('.cf').onsubmit=e=>{e.preventDefault();send()};i.oninput=()=>{clearTimeout(idle);idle=setTimeout(send,2200)};
 st='idle';mode();try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='he-IL';if(!s.mute&&/Apple/.test(navigator.vendor))window.speechSynthesis.speak(u)}catch{}
 note('אומרים מה שרוצים, למשל "מה קורה?". לא אומרים כתובת, טלפון או סיסמה.');listen()}
return{open,hang,note,get on(){return!!el}}}
