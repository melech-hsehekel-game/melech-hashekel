/* שיחה פנים אל פנים ברחוב: לוחצים פעם אחת, מדברים בקול, והדמות עונה. אם הדפדפן לא יודע להקשיב, מדברים דרך המיקרופון של המקלדת */
import {reply,makeMem} from './bot.js';
export default function makeCall(c){const{S,g,tone,tts,fem,invite,bubble,unbubble,me,onOpen,onHang}=c;
let el=null,p=null,st='',rec=null,tk=0,tm=null,t0=0,miss=0,kb=0,idle=null,ok=0,asked=0;
const svg=(d,r='')=>`<svg viewBox="0 0 32 32" width="34" height="34" aria-hidden="true" ${r}><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const $=q=>el?.querySelector(q),note=t=>{const e=$('.cn');if(e){e.textContent=t||'';e.hidden=!t}},stat=t=>{const e=$('.cs');if(e)e.textContent=t};
/* המילים מופיעות בבועה מעל מי שמדבר */
const shut=()=>{const q=p?.src;if(!q)return;for(const a of[q,me()]){unbubble(a);if(a.cur==='Talk')a.play(a.rest||'Idle')}};
const line=(w,t)=>{shut();const a=w?me():p.src;bubble(a,t,'');if(!a.seat)a.play('Talk')};
const stopRec=()=>{const q=rec;rec=null;clearTimeout(q?.wd);try{q?.abort()}catch{}};
function hang(){if(!el)return;shut();tk++;stopRec();clearTimeout(tm);clearTimeout(idle);window.speechSynthesis?.cancel();el?.remove();el=null;p=null;st='';onHang()}
const mode=()=>{const b=$('.ct');if(!b)return;b.classList.toggle('on',st==='hear');b.lastChild.textContent=st==='hear'?'מקשיבים לך, אפשר לדבר':st==='talk'?'לחצו כדי לענות':'לחצו ודברו';$('.cf').hidden=!kb};
function keyb(t){kb=1;stopRec();st='idle';mode();note(t);$('.cf input').focus()}
function listen(){if(!el||st==='think'||rec)return;if(kb){st='idle';mode();$('.cf input').focus();return}
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return keyb('הדפדפן הזה לא יודע להקשיב. לוחצים על המיקרופון שבמקלדת ומדברים, וזה נשלח לבד.');
 const q=rec=new SR();q.lang=asked?'iw-IL':'he-IL';q.interimResults=true;q.continuous=false;q.maxAlternatives=1;let tx='',er='',live=0;st='hear';mode();
 q.onstart=q.onaudiostart=()=>{live=1};q.onspeechstart=()=>stat('שומעים אותך...');
 q.onresult=e=>{if(rec!==q)return;live=1;let s='';for(const r of e.results){const t=r[0].transcript.trim();s=!s||t.startsWith(s)?t:s.endsWith(t)?s:s+' '+t}tx=s;stat(s)};
 q.onerror=e=>er=e.error||'x';q.onend=()=>{if(rec!==q)return;clearTimeout(q.wd);rec=null;if(!el)return;const t=tx.replace(/\s+/g,' ').trim().slice(0,160);if(t){miss=0;ok=1;return said(t,1)}st='idle';mode();clock();
  if(/not-allowed|audio-capture/.test(er))return keyb('אין אישור למיקרופון בדפדפן. אפשר לאשר בהגדרות, או ללחוץ על המיקרופון שבמקלדת ולדבר. ('+er+')');
  if(/language/.test(er)&&!asked){asked=1;return setTimeout(listen,200)}
  if(/service|network|language/.test(er))return keyb('ההקשבה לא עובדת בדפדפן הזה. לוחצים על המיקרופון שבמקלדת ומדברים. ('+er+')');
  if(++miss>=(ok?3:2)){miss=0;if(!ok)return keyb('לא הצלחתי לשמוע. לוחצים על המיקרופון שבמקלדת ומדברים, וזה נשלח לבד. ('+(er||'no-result')+')');note('לא שומעים אותך. לוחצים על הכפתור הירוק ומדברים.');return}setTimeout(listen,350)};
 q.wd=setTimeout(()=>{if(rec===q&&!live){stopRec();if(el)keyb('המיקרופון לא נפתח. לוחצים על המיקרופון שבמקלדת ומדברים. (start)')}},6000);
 try{q.start()}catch(e){stopRec();keyb('המיקרופון לא נפתח. לוחצים על המיקרופון שבמקלדת ומדברים. ('+e.name+')')}}
function speak(t,f){const k=++tk;st='talk';mode();clock();line(0,t);tts(t,p,()=>{if(k!==tk||!el)return;shut();st='idle';mode();f?.()})}
function said(t){if(!el)return;stopRec();tk++;window.speechSynthesis?.cancel();note('');line(1,t);st='think';mode();clock();const s=S(),r=reply(t,p.mem,{h:s.tod,d:['ראשון','שני','שלישי','רביעי','חמישי','שישי','שבת'][(s.day-1)%7]}),k=tk;if(r.a==='i')invite(p);tm=setTimeout(()=>{if(k===tk&&el)speak(r.t,()=>r.a==='x'?hang():setTimeout(listen,200))},350)}
const clock=()=>stat('');
/* מבקשים מיקרופון מתוך הלחיצה עצמה, ואז סוגרים אותו כדי שהזיהוי יוכל להשתמש בו */
async function perm(){if(!navigator.mediaDevices?.getUserMedia)return;try{const m=await navigator.mediaDevices.getUserMedia({audio:true});m.getTracks().forEach(t=>t.stop())}catch(e){if(/NotAllowed|NotFound|Security/.test(e.name))return e.name}}
function open(q){hang();onOpen();p={nm:q.nm,k:q.k,p:{x:0,z:0},mem:q.mem||=makeMem(q.nm,q.k,fem(q)?1:0),src:q};kb=0;ok=0;miss=0;asked=0;const s=S();
 el=document.createElement('div');el.id='call';el.setAttribute('role','dialog');el.innerHTML=`<div class="ch_"><h2></h2><button type="button" class="cx">להתראות</button></div><div class="cs" role="status"></div><div class="cn" role="status" hidden></div><form class="cf" autocomplete="off" hidden><input type="text" lang="he" maxlength="160" enterkeyhint="send" aria-label="מה להגיד" placeholder="כותבים או מדברים"><button>לשלוח</button></form><button type="button" class="ct">${svg('M16 4a4 4 0 0 1 4 4v8a4 4 0 0 1-8 0V8a4 4 0 0 1 4-4zM7 15a9 9 0 0 0 18 0M16 24v4')}<span></span></button><div class="cb"><button type="button" class="ci">בואו לאכול אצלי!</button><button type="button" class="ck">מקלדת</button><button type="button" class="cm"></button></div>`;
 $('h2').textContent='מדברים עם '+q.nm;el.setAttribute('aria-label','מדברים עם '+q.nm);document.body.append(el);el.onkeydown=e=>{e.stopPropagation();if(e.key==='Escape')hang()};el.onkeyup=e=>e.stopPropagation();
 const mu=()=>$('.cm').textContent=S().mute?'להפעיל קול':'קול פועל';mu();$('.cm').onclick=()=>{document.getElementById('snd').click();mu();if(!S().mute)note('')};
 $('.cx').onclick=()=>{if(st==='think')return;said('להתראות')};$('.ci').onclick=()=>{if(st!=='think')said('בוא לאכול במסעדה שלי!')};$('.ck').onclick=()=>{if(kb){kb=0;note('');mode();if(st==='idle')listen()}else keyb('אפשר לכתוב, או ללחוץ על המיקרופון שבמקלדת ולדבר.')};
 $('.ct').onclick=()=>{if(st==='hear'){try{rec?.stop()}catch{}return}if(st==='think')return;if(st==='talk'){tk++;window.speechSynthesis?.cancel();shut();st='idle'}kb=0;miss=0;note('');listen()};
 const i=$('.cf input'),send=()=>{clearTimeout(idle);const t=i.value.replace(/[\p{C}]/gu,' ').replace(/\s+/g,' ').trim();if(!t||st==='think')return;i.value='';said(t)};$('.cf').onsubmit=e=>{e.preventDefault();send()};i.oninput=()=>{clearTimeout(idle);idle=setTimeout(send,2200)};
 st='idle';mode();if(s.mute)note('הצליל במשחק כבוי. לוחצים "להפעיל קול" כדי לשמוע.');try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;u.lang='he-IL';if(!s.mute)window.speechSynthesis.speak(u)}catch{}
 const k=tk;perm().then(bad=>{if(k!==tk||!el)return;if(bad)keyb('אין אישור למיקרופון. מאשרים אותו בדפדפן, או לוחצים על המיקרופון שבמקלדת ומדברים. ('+bad+')');else{if(!s.mute)note('הדפדפן הופך את הקול לטקסט. לא אומרים כתובת, טלפון או סיסמה.');listen()}})}
return{open,hang,note,get on(){return!!el}}}
