/* לשכת ראש הממשלה: עומרי, דמות מומצאת עם שיער ארוך. נותן מענק אחד ביום ומצטלם */
export default function makeGov(c){const{T,Person,sign,tone,sfx,pop,fmt,V3,mt,solid,room,win,npc,S,g,go,say,flag}=c,PI=Math.PI;
let ld=null,going=0;const load=()=>ld||=Promise.all([import('./pm.js').then(m=>g.glb(m.default)).then(g.addChar),import('./voices4.js').then(v=>Object.assign(c.VOICE,v.default)).catch(()=>{})]).catch(e=>{ld=null;throw e});
const enter=()=>going?0:(going=1,load()).then(()=>go('gov')).catch(()=>{const p=c.me().p;pop('הלשכה לא נטענה. מנסים שוב',V3(p.x,2.4,p.z))}).finally(()=>going=0);
function build(){const BS=S().city==='באר שבע',PN=BS?'אלמוג':'עומרי',P1=BS?'b_bs':'pm1';if(BS)import('./voices7.js').then(v=>Object.assign(c.VOICE,v.default)).catch(()=>{});const w=room('gov',14,11,'planks','pl',{dx:0}),b=w.b;b.at(0,0);
 b.box(14,1.1,.06,mt.wood,0,.55,-5.46);for(const e of[-1,1])b.box(.06,1.1,11,mt.wood,e*6.96,.55,0);
 b.box(3,.08,1.2,mt.wood,0,.8,-2.5);b.box(2.8,.72,.08,mt.wood,0,.4,-2);for(const e of[-1,1])b.box(.6,.76,1,mt.wood,e*1.1,.38,-2.5);solid(w,-1.5,1.5,-3.1,-1.9,.86);b.box(.36,.02,.26,mt.white,-.7,.85,-2.4);b.box(.3,.02,.22,mt.white,-.62,.87,-2.35,.4,.2);b.box(.5,.32,.03,mt.dark,.75,1.06,-2.55);b.box(.16,.1,.12,mt.dark,.75,.88,-2.6);
 b.model('h_books',-5.4,-5.1);b.model('h_books',5.4,-5.1);solid(w,-6,-4.8,-5.4,-4.8,2);solid(w,4.8,6,-5.4,-4.8,2);b.model('h_rug',0,1,0,1.7);b.model('h_sofa',-5.9,1.2,PI/2);solid(w,-6.5,-5.3,0,2.4,.5);b.model('h_sofa',5.9,1.2,-PI/2);solid(w,5.3,6.5,0,2.4,.5);b.model('h_plant',-6.3,4.7,0,1.3);b.model('h_plant',6.3,4.7,1,1.3);win(b,-3.4,1.75,-5.47,1.7,1.4);win(b,3.4,1.75,-5.47,1.7,1.4);b.done();
 for(const x of[-3.1,1.95])flag(w,x,-4.4,2.75,.5);
 {const s=sign('ראש הממשלה '+PN,3.2,.5,'#123a7a','#fff');s.position.set(0,2.72,-5.4);w.g.add(s)}{const s=sign(PN+', ראש הממשלה',1.1,.17,'#c9a14a','#1d1405');s.position.set(0,.62,-1.94);w.g.add(s)}
 for(const x of[-3.5,3.5]){const l=new T.PointLight('#ffe6c0',11,14,1.6);l.position.set(x,2.75,.6);w.g.add(l)}
 const o=w.owner=new Person(BS?{v:'guy',shirt:'#23262b',pants:'#23262b',hair:'#4a2f1c',sc:1}:{v:'pm',hair:'#3b2518',skin:'#dba57f',sc:1});o.p.set(0,0,-3.7);w.g.add(o.g);o.stay=1;o.nm='ראש הממשלה '+PN;o.k=BS?'g3':'m2';w.npc.push(o);
 for(const e of[-1,1]){const p=npc(w,'m1',e*3.7,-3.3,e<0?'המאבטח דורון':'המאבטח אלי');p.g.rotation.y=-e*.35}
 const above=t=>{const p=c.me().p;pop(t,V3(p.x,p.y+2.3,p.z))},sum=()=>Math.max(500,Math.round(g.price()*25)),spot=(x,l,b,sub,no,act)=>w.spots.push({x,z:-1.1,r:1,l,b,sub,no,act});
 spot(0,'ראש הממשלה '+PN,'לדבר','פותח את הדלת לכל בעל עסק',()=>!!o.bub,()=>say(P1,o));
 spot(-1.7,'מענק לעסקים',()=>S().pmD===S().day?'מחר שוב':'לבקש '+fmt(sum()),'פעם אחת בכל יום במשחק',()=>!!o.bub,()=>{const s=S();if(s.pmD===s.day){say('pm3',o);return}const n=sum();s.pmD=s.day;s.cash+=n;say('pm2',o);sfx.win();above('+'+fmt(n));g.hud();g.save()});
 spot(1.7,'תמונה ביחד','להצטלם','סלפי בלשכה',()=>!!o.bub,()=>{say('pm4',o);setTimeout(()=>{tone(1900,.05,'square',.05);tone(1300,.07,'square',.05,.09);const f=document.getElementById('fade');f.textContent='';f.style.transition='none';f.style.background='#fff';f.style.opacity=.9;f.offsetWidth;f.style.transition='opacity .6s';f.style.opacity=0;setTimeout(()=>f.style.background='',700);above('יצאה תמונה מעולה!')},900)});
 w.cn=S().city;w.hi=()=>say(P1,o);return w}
return{enter,build,load}}
