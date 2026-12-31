// שלט של פלייסטיישן (וגם כל שלט רגיל אחר): מקשים כמו במשחקי יריות מוכרים, רטט ותפריטים
export default function makePad(g){const{$,LIFE}=g;let on=false,prev=[],aim=false,rep=0,rd='',sel=null,last=0,help=0;const hold={};
const dz=(x,y,d=.14)=>{const l=Math.hypot(x,y);if(l<d)return[0,0];const k=Math.min(1,(l-d)/(1-d-.04))/l;return[x*k,y*k]};
/* דפדפן שלא מזהה את השלט נותן סדר מקשים אחר; כאן מתרגמים אותו לסדר הרגיל */
function read(p){const B=i=>{const b=p.buttons[i];return b?Math.max(b.value||0,b.pressed?1:0):0},X=i=>p.axes[i]||0;if(p.mapping==='standard'||!/054c|sony|dualsense|dualshock|wireless controller/i.test(p.id))return{l:[X(0),X(1)],r:[X(2),X(3)],b:Array.from({length:18},(_,i)=>B(i))};const h=X(9),o=p.axes.length>9&&h>=-1.01&&h<=1.01?Math.round((h+1)*3.5):-1;return{l:[X(0),X(1)],r:[X(2),X(5)],b:[B(1),B(2),B(0),B(3),B(4),B(5),B(6),B(7),B(8),B(9),B(10),B(11),+[7,0,1].includes(o),+[3,4,5].includes(o),+[5,6,7].includes(o),+[1,2,3].includes(o),B(12),B(13)]}}
function buzz(a=.5,ms=160){if(!on)return;const p=pads()[0];try{p?.vibrationActuator?.playEffect('dual-rumble',{duration:ms,strongMagnitude:Math.min(1,a),weakMagnitude:Math.min(1,a*.8)})?.catch?.(()=>{})}catch{}}
const pads=()=>{try{return[...navigator.getGamepads()].filter(p=>p&&p.connected&&p.buttons.length>5)}catch{return[]}};
const HELP=[['מקל שמאל','הליכה, והיגוי ברכב'],['מקל ימין','להסתכל מסביב'],['R2','לירות. ברכב: גז'],['L2','לכוון. ברכב: ברקס ורוורס'],['✕','קפיצה. ברכב: צפירה, באופנוע: גלגל'],['▢','לדבר, להיכנס, לעלות לרכב ולרדת'],['△','טלפון'],['◯','חזרה וסגירה'],['L1 / R1','להחליף נשק'],['R3','מהעיניים של הדמות'],['משטח המגע','מפה'],['חיצים','לבחור בתפריטים'],['במטוס','R2 טיל, ✕ טורבו']];
function showHelp(v){help=v;let e=$('padhelp');if(!e){e=document.createElement('div');e.id='padhelp';e.innerHTML=`<div class="box"><div class="top"><h2>השלט</h2><button id="padx">סגור</button></div><dl>${HELP.map(h=>`<dt>${h[0]}</dt><dd>${h[1]}</dd>`).join('')}</dl><button class="go" id="padhome">למסך הבית</button></div>`;document.body.append(e);e.querySelector('#padx').onclick=()=>showHelp(0);e.querySelector('#padhome').onclick=()=>{showHelp(0);g.setMode('street')}}e.hidden=!v;pick(null)}
const vis=e=>{if(e.disabled||e.closest('[hidden]'))return false;const r=e.getBoundingClientRect();return r.width>4&&r.height>4&&getComputedStyle(e).visibility!=='hidden'};
/* איפה החיצים עובדים עכשיו */
function area(){const L=g.life();if($('who'))return $('who');if($('load'))return $('load');if(help)return $('padhelp');if($('design')&&!$('design').hidden)return $('design');for(const k of['squish','bday'])if($(k)&&!$(k).hidden)return $(k);if(!$('modal').hidden)return $('modal');if(!$('sheet').hidden)return $('sheet');if(L?.phone.on)return $('phone');if(L?.nav.big)return $('bigmap');const m=g.mode();if(m==='street')return $('app');if(!$('ebar').hidden)return $('ebar');if($('app').classList.contains('talk')||m==='mart'||m==='rest')return $('card').hidden?null:$('card');return null}
function pick(e){sel?.classList.remove('psel');sel=e;if(e){e.classList.add('psel');e.scrollIntoView({block:'nearest',inline:'nearest'})}}
function go(d,A){const l=[...A.querySelectorAll('button')].filter(vis);if(!l.length)return;if(!sel||!sel.isConnected||!A.contains(sel)||!vis(sel)){pick(l.find(e=>e.classList.contains('go')||e.classList.contains('buy'))||l[0]);return}const a=sel.getBoundingClientRect(),x=a.left+a.width/2,y=a.top+a.height/2,[dx,dy]={u:[0,-1],d:[0,1],l:[-1,0],r:[1,0]}[d];let b=null,s=1e9;for(const e of l){if(e===sel)continue;const r=e.getBoundingClientRect(),u=r.left+r.width/2-x,v=r.top+r.height/2-y,f=u*dx+v*dy,o=Math.abs(u*dy)+Math.abs(v*dx);if(f<6)continue;const q=f+o*2.2;if(q<s){s=q;b=e}}if(b){pick(b);g.sfx.pick()}}
function use(v){if(on===v)return;on=v;document.body.classList.toggle('pad',v);if(!v){g.stick(null);pick(null);rel()}else g.sfx.pick()}
function rel(){const L=g.life();if(hold.f)L?.fire(0);if(hold.x)L?.hold(0);if(hold.a)L?.aim(0);hold.f=hold.x=hold.a=0;aim=false}
const set=(k,v,f)=>{if(!!hold[k]!==v){hold[k]=v;f(v?1:0)}};
addEventListener('gamepadconnected',()=>g.say('השלט מחובר! כפתור OPTIONS מראה את כל המקשים'));addEventListener('gamepaddisconnected',()=>{if(!pads().length){use(false);g.say('השלט התנתק')}});
addEventListener('pointerdown',e=>{if(on&&e.isTrusted&&e.pointerType!=='')use(false)},true);
function tick(ms){const dt=Math.min(.05,(ms-last)/1000);last=ms;const l=pads();if(!l.length||document.hidden){if(on)use(false);return}
 let p=null;for(const q of l){const s=read(q);if(!p||s.b.some(v=>v>.3)||Math.hypot(...s.l)>.35||Math.hypot(...s.r)>.35)p=s}
 const now=p.b.map(v=>v>.35),hit=i=>now[i]&&!prev[i],any=now.some(Boolean)||Math.hypot(...p.l)>.35||Math.hypot(...p.r)>.35;if(any)use(true);if(!on){prev=now;return}
 const L=g.life(),m=g.mode(),[lx,ly]=dz(...p.l),[rx,ry]=dz(...p.r,.1),A=area(),life=!!LIFE[m],mini=L?.phone.on&&L.phone.st,edit=!$('ebar').hidden&&L?.dbg.W&&life,drive=life&&L.dbg.drive;
 // ── תפריטים ──
 let d=now[12]?'u':now[13]?'d':now[14]?'l':now[15]?'r':'';if(!d&&A&&!edit&&(m==='street'||!$('sheet').hidden||!$('modal').hidden||L?.phone.on||L?.nav.big||help||$('app').classList.contains('talk'))&&Math.hypot(lx,ly)>.55)d=Math.abs(lx)>Math.abs(ly)?lx>0?'r':'l':ly>0?'d':'u';
 let mv='';if(d!==rd){rd=d;rep=.38;mv=d}else if(d&&(rep-=dt)<0){rep=.13;mv=d}
 if(sel&&(!A||!sel.isConnected||!vis(sel)||!A.contains(sel)))pick(null);
 if(mini){const K={u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight'}[mv];if(K&&L.phone.st.a==='snake')L.phone.key(K);if(hit(0)||hit(7))L.phone.key('Space')}
 else if(A&&mv)go(mv,A);
 if(A&&Math.abs(ry)>.1){const b=(sel&&sel.closest('.list,.box,.bms,.phm,.ph'))||A.querySelector('.box,.bms,.phm,.list');if(b&&(m==='street'||A!==$('app')))b.scrollTop+=ry*900*dt}
 const menu=A&&(A.id==='who'||A.id==='design'||A.id==='squish'||A.id==='bday')||A&&A!==$('card')&&A!==$('ebar')&&m!=='street'||help||$('load')||!$('modal').hidden||!$('sheet').hidden||L?.phone.on||L?.nav.big;
 if(hit(9)&&!$('load')){showHelp(help?0:1);prev=now;return}
 if(hit(1)){if(help)showHelp(0);else if(A?.id==='who'||A?.id==='design'||A?.id==='squish'||A?.id==='bday')window.gameBack();else if(mini)L.phone.click('home');else if(sel&&m==='street'&&$('modal').hidden&&$('sheet').hidden)pick(null);else if(!$('load')&&(menu||edit)){if(edit&&!menu)L.ed('done');else window.gameBack()}else if($('app').classList.contains('talk'))L.act('x')}
 if(menu){rel();g.stick(null);if(!mini&&hit(0)){if(sel)sel.click();else{const b=[...A.querySelectorAll('button')].filter(vis),f=b.find(e=>e.id==='start'||e.id==='mb')||(b.length===1?b[0]:null);f?f.click():go('d',A)}}prev=now;return}
 // ── המסך הראשי: R2 או ✕ לוחצים על המטבע ──
 if(m==='street'){if(hit(0)&&sel)sel.click();else if(hit(0)||hit(7))g.coin();if(hit(4)||hit(5)){const t=[...$('tabs').children],i=t.findIndex(e=>e.getAttribute('aria-selected')==='true');t[(i+(hit(5)?1:t.length-1))%t.length]?.click()}if(hit(2))$('gocity').click();prev=now;return}
 // ── עיצוב הבית ──
 if(edit){rel();g.stick(null);if(hit(4)||hit(5))L.padEdit.next(hit(5)?1:-1);if(hit(2))L.ed('rot');L.padEdit.move(lx*dt*3,ly*dt*3);if(hit(0)&&sel)sel.click();prev=now;return}
 // ── משחק ──
 const talk=$('app').classList.contains('talk');let sx=lx,sy=ly;if(drive){sx=lx;sy=p.b[6]-p.b[7]}if(talk)sx=sy=0;g.stick(Math.hypot(sx,sy)>.02?{id:'pad',x:sx,y:sy,on:true}:null);
 if(life){const s=aim?.42:1,c=v=>v*(.45+.55*Math.abs(v));if(rx||ry)L.look(c(rx)*3.1*s*dt,c(ry)*1.9*s*dt);
  const gun=!drive&&!talk;set('a',gun&&now[6]&&m!=='fly',v=>{aim=!!v;L.aim(v)});set('f',gun&&now[7],v=>L.fire(v));set('x',now[0]&&!talk&&!sel,v=>L.hold(v));
  if(hit(0)){if(sel)sel.click();else if(talk)go('d',$('card'));else L.jump()}
  if(hit(2))L.act();if(hit(3)&&m!=='fly'&&m!=='ski'&&!talk)L.phone.open();if(hit(11))L.toggleFp();
  if((hit(4)||hit(5))&&m==='city'&&!drive&&g.S().guns.length)L.swap(hit(4)?-1:1);if((hit(17)||hit(8))&&m==='city'&&!talk)L.nav.open()}
 else{if(hit(0)){if(sel)sel.click();else $('jump').click()}if(hit(2)){const b=[...$('card').querySelectorAll('button')].find(vis);if(vis($('talkb')))$('talkb').click();else if(b)b.click();else g.key('KeyE')}if(hit(3)&&vis($('bagb')))$('bagb').click();if((hit(17)||hit(8))&&vis($('mng')))$('mng').click()}
 prev=now}
(function loop(ms){try{tick(ms||0)}catch(e){console.error('pad',e)}requestAnimationFrame(loop)})(0);
return{buzz,get on(){return on},showHelp}}
