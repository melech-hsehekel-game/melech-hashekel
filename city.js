/* תוכנית העיר: לכל עיר סדר מקומות, רחובות צד, צבעים ושמות רחובות משלה */
import ST from './streets.js';
const SEA=new Set(['אשדוד','אשקלון','בת ים','הרצליה','חדרה','חיפה','נהריה','נתניה','עכו','קריית ים','ראשון לציון','תל אביב-יפו','אילת',"ג'סר א-זרקא",'קיסריה','עתלית']),KIN=new Set(['טבריה','קבוצת כנרת',"דגניה ב'","דגניה א'",'מגדל','גינוסר']);
export const full=n=>/^(שדרות|שד'|דרך|סמטת|כיכר|שדרת|רחוב|מעלה|מדרחוב|טיילת)/.test(n)?n:'רחוב '+n;
const memo={};
export function plan(c){if(memo[c])return memo[c];let h=7;for(const q of c||'')h=(h*31+q.charCodeAt(0))%2147483647;for(let i=0;i<5;i++)h=(h*16807)%2147483647;const r=()=>(h=(h*16807)%2147483647)/2147483647,pick=a=>a.splice(Math.floor(r()*a.length),1)[0];
 const real=ST[c]||[1000,'',[]],nm=real[2].map(q=>full(q[0]));
 // רחובות צד: אחד או שניים, רחוקים זה מזה
 const X=[];{const n=r()<.45?2:1;let a=[-3,-2,-1,0,1,2];X.push(pick(a));if(n>1){a=a.filter(i=>Math.abs(i-X[0])>=3);if(a.length)X.push(pick(a))}X.sort((a,b)=>a-b)}
 const free=s=>[-4,-3,-2,-1,0,1,2,3,4].filter(i=>!X.includes(i)),N=free(),S=free(),take=(a,i)=>a.splice(a.indexOf(i),1)[0];
 const pairs=S.filter(i=>S.includes(i+1)&&i>-4&&i<3),pk=pairs[Math.floor(r()*pairs.length)];take(S,pk);take(S,pk+1);
 const my=take(N,(a=>a[Math.floor(r()*a.length)])(N.filter(i=>Math.abs(i)<=2)));
 const near=S.filter(i=>Math.abs(i-my)<=4&&i<4),hm=take(S,near.length?near[Math.floor(r()*near.length)]:S[0]);
 const rest=[...N.map(i=>[i,-1]),...S.map(i=>[i,1])],cl=rest.filter(q=>Math.abs(q[0]-my)<=2),mt=(cl.length?cl:rest)[Math.floor(r()*(cl.length||rest.length))];rest.splice(rest.indexOf(mt),1);
 const fu=pick(rest),bots=[0,1,2,3,4].map(()=>pick(rest)),w=q=>({x:q[0]*12,s:q[1]}),nr=()=>rest.splice(rest.indexOf([...rest].sort((a,b)=>Math.abs(a[0]-my)-Math.abs(b[0]-my))[0]),1)[0],ml=nr(),gv=nr();
 const jer=/ירושלים|מבשרת|מעלה אדומים|בית שמש|צפת|ביתר|אבו גוש/.test(c),dry=/באר שבע|אילת|ערד|דימונה|אופקים|נתיבות|רהט|ירוחם|מצפה|שדרות|נווה זוהר/.test(c),wl=jer?['stone','stone','pl2']:dry?['pl','pl4','stone','pl2']:['pl','pl3','brick','stone','pl2','pl4'];
 return memo[c]={c,X:X.map(i=>i*12),pk:pk*12+6,my:my*12,hm:hm*12,mart:w(mt),furn:w(fu),mall:w(ml),gov:w(gv),bots:bots.map(w),blank:rest.map(w),wall:()=>wl[Math.floor(r()*wl.length)],r,trees:dry?'x_palm':'x_tree',
  main:nm[0]||'הרחוב הראשי',coast:nm[1]||'הטיילת',cross:X.map((_,i)=>nm[2+i]||'סמטה '+'אבג'[i]),
  sea:c==='אילת'?'ים סוף':SEA.has(c)?'הים':KIN.has(c)?'הכנרת':'האגם',hills:c==='אילת'?'#9a6a50':SEA.has(c)?'':dry?'#b89f78':'#7f9468',real}}
export const near=(p,x,m=6.2)=>p.X.some(q=>Math.abs(q-x)<m);
const D='0123456789abcdefghijklmnopqrstuvwxyz',V=s=>D.indexOf(s[0])*36+D.indexOf(s[1]);
/* המפה האמיתית: כל הכבישים של העיר */
export function drawReal(c,p,w){const[R,L,nm]=p.real,k=w/1295,pts=s=>{const o=[];for(let i=0;i<s.length;i+=4)o.push([V(s.slice(i,i+2))*k,V(s.slice(i+2,i+4))*k]);return o},st=(s,cl,lw)=>{const a=pts(s);c.strokeStyle=cl;c.lineWidth=lw;c.beginPath();a.forEach((q,i)=>i?c.lineTo(...q):c.moveTo(...q));c.stroke()};c.fillStyle='#eef0ea';c.fillRect(0,0,w,w);c.lineCap=c.lineJoin='round';const l=L?L.split(' '):[];
 for(const q of[3,2,1,0])for(const s of l)if(+s[0]===q)st(s.slice(1),['#d99a2b','#c9ced6','#d3d8de','#dfe3e7'][q],[6,5.4,4.2,2.6][q]);for(const q of[3,2,1,0])for(const s of l)if(+s[0]===q)st(s.slice(1),['#ffd36b','#fff','#fff','#fff'][q],[4,3.6,2.8,1.6][q]);
 if(nm[0]){st(nm[0][1],'#0b57a8',7);st(nm[0][1],'#2aa8ff',4.4)}
 return nm.map((q,i)=>[full(q[0]),V(q[2])*k,V(q[2].slice(2))*k,i])}
