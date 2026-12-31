/* אוטובוסים: תחנות, רב-קו עם תמונה של הדמות, טעינה ונסיעה בין תחנות */
const PI=Math.PI,FARE=8;
export default function makeBus(c){const{T,S,fmt,sfx,tone,pop,V3,solid,mk,sign}=c;let L=[],pic='';
/* מקום פנוי למדרכה: זזים עד שאין עמוד, עץ או ספסל בדרך */
function free(w,x,z,ax){for(let k=0;k<40;k++){const o=(k%2?1:-1)*Math.ceil(k/2)*.9,X=ax?x:x+o,Z=ax?z+o:z,a=ax?.95:2.5,b=ax?2.5:.95;if(!w.col.some(q=>X+a>q.x0&&X-a<q.x1&&Z+b>q.z0&&Z-b<q.z1)&&!w.spots.some(q=>q.dz&&Math.hypot(q.x-X,q.z-Z)<3.4))return[X,Z]}return null}
const list=()=>L;
function stops(w){if(!w||w.busOn)return;w.busOn=1;L=[];const m=c.CT();for(const[n,x,z,ax]of[['המסעדה שלך',m.my+(m.my>0?-9:9),6.9,0],['מגרש המכוניות',-95,9.75,0],['כיכר ההפגנות',-196,-9.75,0],['כיכר התנועה',-335,-9.75,0],['הטיילת',72.9,22,1],['שדה התעופה',72.9,-90,1],['בסיס חיל האוויר',72.9,88,1]]){const p=free(w,x,z,ax);if(!p)continue;const i=L.length,ry=ax?-PI/2:z>0?PI:0;L.push({i,n,x:p[0],z:p[1]});const g=mk('t_stop',p[0],p[1],ry,1,.07);g.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true}});
  const s=sign(n,2.2,.36,'#1f8a5b','#fff');s.material.toneMapped=false;s.position.set(0,2.8,.5);g.add(s);const k=s.clone();k.rotation.y=PI;k.position.z=.47;g.add(k);w.g.add(g);c.patch(g);
  const loc=(a,b)=>[p[0]+a*Math.cos(ry)+b*Math.sin(ry),p[1]-a*Math.sin(ry)+b*Math.cos(ry)];{const[a,b]=loc(0,-.42),q=Math.abs(Math.cos(ry))>.5;solid(w,a-(q?1.75:.2),a+(q?1.75:.2),b-(q?.2:1.75),b+(q?.2:1.75),2.6)}const[sx,sz]=loc(0,.75);
  w.spots.push({x:sx,z:sz,r:2.1,l:'תחנת אוטובוס: '+n,b:()=>S().rk?'לאן נוסעים?':'להוציא רב-קו',sub:()=>S().rk?`ברב-קו יש ${fmt(S().rk.b)}`:'צריך רב-קו כדי לעלות לאוטובוס',no:()=>!!c.taxi(),act:()=>{c.phone().open();c.phone().click(S().rk?'bus':'rk')}})}}
const card=()=>`<div class="rk"><b>רב-קו</b><i></i><span>${HN}</span><small>יתרה: ${fmt(S().rk?.b||0)}</small>${pic?`<img src="${pic}" alt="התמונה שלי">`:''}</div>`;
function app(a,page){const s=S();if(a==='rk'||a.startsWith('rk:')){const[,op,v]=a.split(':');if(op==='new'&&!s.rk){s.rk={b:16};sfx.win();c.save()}if(op==='add'&&s.rk&&s.cash>=+v){s.cash-=+v;s.rk.b+=+v;sfx.coin();c.hud();c.save()}
  if(!s.rk){page('רב-קו','<p>עם רב-קו עולים על האוטובוסים בעיר. הכרטיס בחינם, עם התמונה של הדמות שלך ועם שתי נסיעות מתנה.</p><button class="fl" data-ph="rk:new" style="--c:#1f8a5b"><b>להוציא רב-קו</b><i>חינם</i></button>');return 1}
  if(!pic||!op)try{pic=c.portrait()}catch(e){console.warn('portrait',e)}
  page('הרב-קו שלי',card()+[20,50,100].map(v=>`<button class="fl" data-ph="rk:add:${v}" style="--c:#1f8a5b" ${s.cash<v?'disabled':''}><b>לטעון ${fmt(v)}</b><small>${v/FARE|0} נסיעות</small></button>`).join('')+'<button class="fl" data-ph="bus" style="--c:#0f5fae"><b>להזמין אוטובוס מהתחנה</b></button>');return 1}
 if(a!=='bus'&&!a.startsWith('bus:'))return 0;const P=c.me()?.p,at=c.city()&&P&&L.find(q=>Math.hypot(q.x-P.x,q.z-P.z)<4.5);if(c.busy()){page('אוטובוס','<p>אי אפשר לחכות לאוטובוס עכשיו. קודם יורדים מהרכב.</p>');return 1}if(!s.rk)return app('rk',page);
 if(!at){page('אוטובוס','<p>הולכים לתחנת אוטובוס, ומשם בוחרים לאן לנסוע. את התחנות רואים במפה, בכפתור "לאן?".</p>');return 1}
 if(a==='bus'){page('לאן נוסעים?',`<p>אתם בתחנה: ${at.n}. נסיעה עולה ${fmt(FARE)} מהרב-קו.</p>`+L.filter(q=>q!==at).map(q=>`<button class="fl" data-ph="bus:${q.i}" style="--c:#1f8a5b"><b>${q.n}</b><small>קו ${q.i+3}</small></button>`).join(''));return 1}
 const d=L[+a.slice(4)];if(d){c.phone().close();c.call({...d,id:'bs'+d.i,ln:d.i+3})}return 1}
const info=()=>S().rk?.b>=FARE?`ברב-קו יש ${fmt(S().rk.b)}, נסיעה ${fmt(FARE)}`:'אין מספיק ברב-קו, צריך לטעון';
/* מתקפים: הכרטיס עולה על המסך, צפצוף, ונוסעים */
function tap(){const s=S();if(!s.rk||s.rk.b<FARE){tone(220,.3,'square',.06);c.phone().open();c.phone().click('rk');return false}s.rk.b-=FARE;if(!pic)try{pic=c.portrait()}catch{}const e=document.createElement('div');e.className='rkt';e.innerHTML=card();document.body.append(e);setTimeout(()=>e.remove(),1800);setTimeout(()=>{tone(1320,.12,'sine',.12);setTimeout(()=>tone(1760,.16,'sine',.12),130)},600);c.save();return true}
return{list,stops,app,info,tap}}
