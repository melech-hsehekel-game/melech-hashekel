/* הכביש הארוך: שדרה דו-מסלולית, צמתים עם רמזורים ומעברי חצייה, כיכר תנועה בקצה, וכיכר שמפגינים בה */
import {near} from './city.js';
import {LX} from './garage.js';
export const WJ=[-66,-170,-270],RB=-372,DX=-220;const PI=Math.PI;
export const wide=x=>x<-69.6,hw=x=>wide(x)?7.4:4,ped=x=>wide(x)?9.45:5.6;
const stub=x=>WJ.some(q=>Math.abs(q-x)<5.9);
/* עד איפה אפשר ללכת מהכביש, בצד הצפוני (s=-1) ובצד הדרומי */
export const walkZ=(x,s)=>x<-356?Math.sqrt(Math.max(1,16.6*16.6-(x-RB)**2)):stub(x)?35:s<0&&Math.abs(x-DX)<23.6?35.4:s>0&&Math.abs(x-LX)<20.2?25.4:wide(x)?11.2:8.7;
export const drv=(x,z)=>{const r=Math.hypot(x-RB,z);if(r<12.6)return r>6.4;if(x<-359)return false;if(WJ.some(q=>Math.abs(q-x)<2.6)&&Math.abs(z)<32)return true;if(!wide(x))return x<-53&&Math.abs(z)<4.1;return Math.abs(z)<7&&(Math.abs(z)>.75||x>-73.6||x<-354||WJ.some(q=>Math.abs(q-x)<7.4))};
export const asph=(x,z)=>Math.hypot(x-RB,z)<13||x>RB&&x<-54&&Math.abs(z)<hw(x)||WJ.some(q=>Math.abs(q-x)<3.6)&&Math.abs(z)<35;
const CY=28,G1=11,Y1=2,G2=11.5,Y2=2;/* ירוק לראשי, צהוב, ירוק לצד, צהוב */
export default function makeRoad(c){const{T,scene,LIB,mk,Person,sign,tone,pop,R,clamp,V3,mt,builder,floor,solid,bldg,S,emit}=c;
let clk=0,J=[],heads=[],IM=null,peds=[],cross=[],grp=[],demo=null,last='',fine=0,W=null,ready=null,vo=null,buf={},tr=[],plac=null;
const phase=j=>{const t=(clk+j.o)%CY;return t<G1?['g','r',t]:t<G1+Y1?['y','r',t-G1]:t<G1+Y1+.8?['r','r',0]:t<G1+Y1+.8+G2?['r','g',t-G1-Y1-.8]:['r','y',0]},st=(j,k)=>phase(j)[k];
const load=()=>ready||=Promise.all([import('./road_m.js').then(m=>c.glb(m.default)),import('./cars2_m.js').then(m=>c.glb(m.default)).then(q=>{for(const o of[...q.scene.children]){o.traverse(m=>{if(m.isMesh&&!m.geometry.attributes.uv)m.geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2))});LIB[o.name]=o}}),import('./voices6.js').then(m=>vo=m.default).catch(()=>vo={})]).then(([q])=>{for(const o of[...q.scene.children]){o.traverse(m=>{if(m.isMesh&&!m.geometry.attributes.uv)m.geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(m.geometry.attributes.position.count*2),2))});LIB[o.name]=o}}).catch(e=>{ready=null;throw e});
/* ---------- בנייה ---------- */
function build(w,L,lamps){W=w;clk=R()*20;heads=[];peds=[];cross=[];grp=[];demo=null;tr=[];last='';IM=null;
 J=[...L.X.map((x,i)=>({x,h:4,ph:5.6,o:i*9})),...WJ.map((x,i)=>({x,h:x===-66?7.4:7.4,h2:x===-66?4:7.4,ph:9.45,o:4+i*8,w:1})),{x:66,coast:1,o:15}];
 const part=(x)=>{const g=new T.Group();g.userData.x=x;w.g.add(g);grp.push(g);return builder(g)},pv=(x,z,a,d)=>w.pv0.push([x,z,a,d]);
 const pave=(b,x,z,a,d)=>{b.box(a,.14,d,mt.pave,x,0,z,.62);pv(x,z,a,d)};
 /* מעברי חצייה וקווי עצירה */
 const zebra=(b,x,z,len,ax)=>{const n=Math.round(len/1);for(let i=0;i<n;i++){const o=(i+.5)*len/n-len/2;ax?b.box(3,.014,.52,mt.line,x,.011,z+o):b.box(.52,.014,3,mt.line,x+o,.012,z)}};
 const b0=part(-20);for(const j of J){if(j.coast){zebra(b0,58.9,0,7.6,1);for(const s of[-1,1])zebra(b0,66,s*5.9,9,0);b0.box(.4,.014,3.7,mt.line,56.4,.011,2);b0.box(4.3,.014,.4,mt.line,63.7,.013,-8.2);b0.box(4.3,.014,.4,mt.line,68.4,.013,8.2);continue}if(j.w)continue;for(const e of[-1,1]){zebra(b0,j.x+e*5.5,0,7.6,1);b0.box(.4,.014,3.7,mt.line,j.x+e*7.6,.011,-e*2);b0.box(3.3,.014,.4,mt.line,j.x-e*1.8,.012,e*8)}}b0.done();
 floor(w.g,305,14.9,mt.asph,-213.5,0,0,.22);
 const lot=(b,x,s,wd,fl,seed,z=11.45,o={})=>{b.at(x,s*z,s<0?0:PI);const H=bldg(b,wd,fl,L.wall(),{seed,lite:1,...o});solid(w,x-wd/2,x+wd/2,s<0?-z-12:z,s<0?-z:z+12,H);b.at(0,0)};
 const rot=(b,x,z,e,wd,fl,seed)=>{b.at(x,z,e*PI/2);const H=bldg(b,wd,fl,L.wall(),{seed,lite:1});solid(w,e>0?x-12:x,e>0?x:x+12,z-wd/2,z+wd/2,H);b.at(0,0)};
 const AW=['aw1','aw2','aw3'],rnd=n=>Math.floor(L.r()*n);
 WJ.forEach((X,n)=>{const b=part(X-46),end=n<2?WJ[n+1]:-364,x0=X-3.6,x1=end+(n<2?3.6:0);
  /* הצומת והרחוב שחוצה */
  for(const s of[-1,1]){floor(w.g,7.4,28.6,mt.asph,X,.002,s*21.6,.22);if(!n)floor(w.g,7.4,4,mt.asph,X,.0015,s*5.6,.22);for(const e of[-1,1]){const zz=e>0&&!n?9:11.4;b.box(2.45,.14,36-zz,mt.pave,X+e*4.8,0,s*(36+zz)/2,.62);pv(X+e*4.8,s*(36+zz)/2,2.45,36-zz);b.box(.18,.16,36-(e>0&&!n?4:7.5),mt.kerb,X+e*3.6,0,s*(36+(e>0&&!n?4:7.5))/2);rot(b,X+e*6,s*(e>0&&!n?28.6:29.8),-e,e>0&&!n?14.8:12.5,3+rnd(3),301+n*9+e+s*3);b.model('x_light',X+e*3.95,s*(17+e*3),-e*PI/2,1,.07);solid(w,X+e*3.95-.12,X+e*3.95+.12,s*(17+e*3)-.12,s*(17+e*3)+.12,5);lamps.push([X+e*2.8,4.8,s*(17+e*3)])}
   lot(b,X,s,12,4+rnd(2),331+n*5+s,36);for(let i=0;i<4;i++)b.box(.13,.012,2.4,mt.line,X,.008,s*(15+i*5.4));zebra(b,X,s*(n?9.45:9.45),6.8,0);
   /* מעבר על השדרה */
   const hh=s>0&&!n?4:7.4;zebra(b,X+s*5.6,0,hh*2-.4,1);b.box(.4,.014,hh-.7,mt.line,X+s*7.8,.011,-s*(hh/2+.25));b.box(3.3,.014,.4,mt.line,X-s*1.8,.012,s*12)}
  if(!n)for(const s of[-1,1]){pave(b,-60.7,s*6.5,3.4,5);b.box(3.4,.16,.18,mt.kerb,-60.7,0,s*4.05);b.at(-57.2,s*9,s<0?0:PI);const H=bldg(b,5.9,3,L.wall(),{seed:361+s,shop:1,aw:'aw2'});solid(w,-60.2,-54.2,s<0?-21:9,s<0?-9:21,H);b.at(0,0)}
  /* מדרכות, אי תנועה ונתיבים */
  const cx=(x0+x1)/2,wd=x0-x1;for(const s of[-1,1]){pave(b,cx,s*9.45,wd,4);b.box(wd,.16,.18,mt.kerb,cx,0,s*7.5)}
  const m0=X-8.6,m1=end+(n<2?8.6:14);b.box(m0-m1,.2,1.1,mt.kerb,(m0+m1)/2,.02,0);floor(w.g,m0-m1-.3,.8,mt.grass,(m0+m1)/2,.126,0,.5);solid(w,m1,m0,-.55,.55,.13);
  for(let x=X-12;x>end+9;x-=5)for(const s of[-1,1])b.box(2.5,.012,.13,mt.line,x,.006,s*4.25);
  for(let x=X-15,i=0;x>end+12;x-=13,i++){b.model('x_palm',x,0,x,.9,.1);solid(w,x-.18,x+.18,-.18,.18,5);for(const s of[-1,1]){const q=x-6.5+(s>0?3:0);if(Math.abs(q-end)<9)continue;b.model('x_light',q,s*7.95,s<0?PI:0,1,.07);solid(w,q-.12,q+.12,s*7.95-.12,s*7.95+.12,5);lamps.push([q,4.8,s*6.8]);if(i%2&&!(s<0&&Math.abs(q+4-DX)<26)){b.model('x_bench',q+4,s*8.3,s<0?0:PI,1,.08);solid(w,q+3.1,q+4.9,s*8.3-.3,s*8.3+.3,.52)}}}
  /* בניינים */
  const row=(a,z,s,k)=>{const n1=Math.round((a-z)/k),q=(a-z)/n1;for(let i=0;i<n1;i++)lot(b,a-(i+.5)*q,s,q-.08,3+rnd(4),401+n*31+i*7+s,11.45,{shop:i%2===0,aw:AW[(i+n)%3]})},a=X-6,z=n<2?end+6:-358;
  if(n)row(a,z,1,17);else{row(a,LX+20.5,1,20);row(LX-20.5,z,1,20);c.garage.lot(w,b,{lot,rot,pave})}if(n===1){row(a,DX+24,-1,20);row(DX-24,z,-1,20);square(w,b,L,lot,rot,pave,rnd)}else row(a,z,-1,17);
  if(n===2)circle(w,b,L,rot,lot,pave,rnd,lamps);b.done()});
 /* שמות הרחובות */
 {const sg=(t,x,z,ry)=>{const s=sign(t,2.5,.5,'#1c4f9c','#fff');s.material.toneMapped=false;s.position.set(x,2.95,z);s.rotation.y=ry;w.g.add(s);const k=s.clone();k.rotation.y=ry+PI;w.g.add(k)};const nm=L.real[2].map(q=>q[0]),b=part(-160);WJ.forEach((X,i)=>{const x=X-4.6,z=8;b.box(.07,3.3,.07,mt.dark,x,1.65,z);solid(w,x-.08,x+.08,z-.08,z+.08,5);sg(L.main,x,z,0);sg(nm[5+i]?c.full(nm[5+i]):'רחוב '+['הגפן','התאנה','הרימון'][i],x,z,PI/2)});b.done()}
 /* כל הפנסים: מיקום, כיוון, איזה צומת ואיזה צד */
 const add=(j,k,x,z,ry)=>{heads.push({j,k,x,z,ry});solid(w,x-.17,x+.17,z-.17,z+.17,5)},pd=(j,x,z,ry)=>peds.push({j,x,z,ry});
 for(const j of J){if(j.coast){add(j,0,56.2,4.75,-PI/2);add(j,1,60.8,-8.6,PI);add(j,1,71.6,8.6,0);pd(j,57.2,-4.7,0);pd(j,57.2,4.6,PI);continue}
  for(const e of[-1,1]){const h=e>0&&j.h2||j.h,z=-e*(h+.55);add(j,0,j.x+e*7.7,z,e*PI/2);add(j,1,j.x-e*4.35,e*(j.w?12.3:8.2),e>0?0:PI);for(const s of[-1,1]){const X=j.x+e*7;pd(j,X-(s===-e?.0:0)+(s===-e?-e*3.2:0),s*(h+.45),s>0?PI:0)}cross.push({j,x:j.x+e*5.5,h})}}
 for(const p of peds)solid(w,p.x-.08,p.x+.08,p.z-.08,p.z+.08,4);
 load().then(()=>{if(w!==W||c.W0()!==w)return;c.onCars();c.garage.stock(w);const M=new Map();for(const h of heads){const k=Math.round(h.x/90)*90;if(!M.has(k))M.set(k,part(k));M.get(k).model('t_light',h.x,h.z,h.ry,1,.05)}for(const h of peds){const k=Math.round(h.x/90)*90;if(!M.has(k))M.set(k,part(k));M.get(k).model('t_ped',h.x,h.z,h.ry,1,.05)}for(const b of M.values())b.done();c.patch(w.g);
  const g=new T.CircleGeometry(.128,18),n=heads.length*6+peds.length*2;IM=new T.InstancedMesh(g,new T.MeshBasicMaterial({toneMapped:false}),n);IM.userData.nogi=1;IM.frustumCulled=false;const o=new T.Object3D();o.rotation.order='YXZ';let i=0;const put=(h,x,y,z,s)=>{const cs=Math.cos(h.ry),sn=Math.sin(h.ry);o.position.set(h.x+x*cs+z*sn,y+.05,h.z-x*sn+z*cs);o.rotation.y=h.ry;o.scale.setScalar(s);o.updateMatrix();IM.setMatrixAt(i,o.matrix);IM.setColorAt(i++,CO.off)};
  for(const h of heads)for(const[x,y,z,s]of[[0,2.75,.262,.8],[-3.2,5.35,.172,1]])for(const e of[1,0,-1])put(h,x,y+e*.31*s,z,s);for(const h of peds)for(const e of[.14,-.14])put(h,0,2.3+e,.2,.85);w.g.add(IM);last=''}).catch(e=>console.warn('road',e));
 plant(w)}
const CO={off:new T.Color('#1b1c1d'),r:new T.Color('#ff2b1c').multiplyScalar(1.5),y:new T.Color('#ffb31a').multiplyScalar(1.4),g:new T.Color('#1dff7a').multiplyScalar(1.2)};
/* כיכר תנועה בקצה */
function circle(w,b,L,rot,lot,pave,rnd,lamps){const m=new T.Mesh(new T.CircleGeometry(13.1,56).rotateX(-PI/2),mt.asph);{const p=m.geometry.attributes.position,u=m.geometry.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)*.22,p.getZ(i)*.22)}m.position.set(RB,.003,0);m.receiveShadow=true;w.g.add(m);
 const a0=Math.asin(7.5/13);for(let i=0;i<26;i++){const a=a0+(i+.5)*(2*PI-2*a0)/26,l=(2*PI-2*a0)*17.2/26+.1;b.box(4.2,.14,l,mt.pave,RB+Math.cos(a)*15.1,-.001*(i%2),Math.sin(a)*15.1,.62,-a);w.pv0.push([RB+Math.cos(a)*15.1,Math.sin(a)*15.1,3.4,3.4]);b.box(.18,.16,l*.77,mt.kerb,RB+Math.cos(a)*13.05,0,Math.sin(a)*13.05,.4,-a)}
 const k=new T.Mesh(new T.CylinderGeometry(5.6,5.7,.24,48),mt.kerb);k.position.set(RB,.1,0);k.receiveShadow=true;w.g.add(k);const gr=new T.Mesh(new T.CircleGeometry(5.35,48).rotateX(-PI/2),mt.grass);gr.position.set(RB,.225,0);gr.receiveShadow=true;w.g.add(gr);b.model('x_fountain',RB,0,0,1,.2);solid(w,RB-4,RB+4,-4,4,.6);for(const[x,z]of[[3.6,2],[3.6,-2],[-3.6,2],[-3.6,-2]])b.model('x_palm',RB+x,z,x,.6,.2);
 for(const s of[-1,1]){lot(b,-375,s,34,4,701+s,17.4);b.model('x_light',RB+3,s*13.6,s<0?PI:0,1,.07);lamps.push([RB+3,4.8,s*12.4])}rot(b,-389.2,0,1,35,5,711)}
/* הכיכר הגדולה */
function square(w,b,L,lot,rot,pave,rnd){pave(b,DX,-23.6,48,24.4);lot(b,DX-12,-1,24,4,601,35.8,{shop:1,aw:'aw1'});lot(b,DX+12,-1,24,5,607,35.8,{shop:1,aw:'aw3'});for(const e of[-1,1])rot(b,DX+e*24.05,-29.7,-e,12.2,4,613+e);
 b.box(9,.5,4.4,mt.stone,DX,.32,-31.5,.5);solid(w,DX-4.5,DX+4.5,-33.7,-29.3,.57);b.box(5,.25,.8,mt.stone,DX,.19,-29);solid(w,DX-2.5,DX+2.5,-29.4,-28.6,.32);for(const e of[-1,1])for(const z of[-16,-24,-32]){b.model('x_palm',DX+e*20.5,z,z,1,.05);solid(w,DX+e*20.5-.2,DX+e*20.5+.2,z-.2,z+.2,5)}
 const s=sign('כיכר העיר',4,.62,'#1c4f9c','#fff');s.material.toneMapped=false;s.position.set(DX+12,4.3,-35.5);w.g.add(s)}
/* ---------- הולכי רגל שחוצים ברמזור ---------- */
function plant(w){const V=['g1','w1','m1','w2','l','g2'];const N=['רון','הילה','אבנר','גלית','ציפי','תומר'];[cross[0],cross[1],cross.find(q=>q.j.x===-66&&q.x>-66),cross.find(q=>q.j.x===-170&&q.x>-170),cross.find(q=>q.j.x===-170&&q.x<-170),cross.find(q=>q.j.x===-270)].forEach((q,i)=>{if(!q)return;const s=i%2?1:-1,p=c.npc(w,V[i],q.x+(i%3-1)*.7,s*(q.h+1.1),N[i]);p.cr={q,s,go:0,w:R()*3};p.stay=1;p.g.rotation.y=s>0?PI:0});
 for(const[v,x,z,d,n]of[['g3',-120,9.6,1,'עומר'],['w3',-150,-9.8,-1,'ענבל'],['m2',-300,9.4,1,'צבי'],['w1',-320,-9.5,-1,'סיגל']]){const p=c.npc(w,v,x,z,n);p.walk={ax:'x',d,a:-350,b:-72,v:1.2+R()*.4}}}
/* הולכים לאורך המדרכה: מחכים כשלמכוניות מהצד יש ירוק */
function hold(n){const k=n.walk;if(k.ax!=='x')return false;for(const j of J){if(j.coast)continue;const d=(j.x-k.d*4.1-n.p.x)*k.d;if(d>-.1&&d<.5&&st(j,1)!=='r')return true}return false}
function walkers(dt){for(const p of W.npc){const r=p.cr;if(!r)continue;const a=phase(r.q.j),E=r.q.h+1.1;p.p.y=.07;if(!r.go){r.w-=dt;if(p.hold>0)continue;p.play('Idle');p.face(p.p.x,-r.s*20,dt*.5);if(r.w<0&&a[1]==='g'&&a[2]<2.5){r.go=1}}else{p.p.z-=r.s*Math.max(1.35,r.q.h/4.6)*dt;p.face(p.p.x,-r.s*40,dt);p.play('Walk',r.q.h>5?1.15:1);if(Math.abs(p.p.z)<r.q.h)p.p.y=0;if(p.p.z*r.s<-E){r.s=-r.s;r.go=0;r.w=4+R()*5}}}}
/* ---------- מכוניות ---------- */
/* נתיב לפי המקום: ברחוב הצר נתיב אחד, בשדרה שניים */
const lz=(q,x)=>{const k=clamp((-58-x)/16,0,1);return q.d*(1.9+k*((q.ln?5.7:2.7)-1.9))};
function limit(q){/* מהירות מותרת לפי הרמזור הבא */let v=99;for(const j of J){const k=j.coast?(q.ax?1:0):q.ax?-1:0;if(k<0)continue;const ln=j.coast?(q.ax?-q.d*8.4:56.2):j.x-q.d*8;if(j.coast&&!q.ax&&q.d<0)continue;const d=(ln-q.p)*q.d-(q.hl||2.3),s=st(j,k);if(d<-1.2||d>32||s==='g'||s==='y'&&d<q.s*q.s/14)continue;v=Math.min(v,Math.sqrt(2*5.5*Math.max(0,d-.15)));if(d<.5)v=0}return v}
/* מונית ואוטובוס: כמה מהר מותר לפי הפנס שלפנינו */
function ahead(q,r,hl){let v=99;const fx=Math.sin(r),fz=Math.cos(r);for(const h of heads){const dx=-Math.sin(h.ry),dz=-Math.cos(h.ry);if(dx*fx+dz*fz<.9||st(h.j,h.k)==='g')continue;const a=(h.x-q.x)*dx+(h.z-q.z)*dz-hl-.2,la=(q.z-h.z)*Math.sin(h.ry)-(q.x-h.x)*Math.cos(h.ry);if(a<-.7||a>30||la<0||la>7.4||st(h.j,h.k)==='y'&&a<7)continue;v=Math.min(v,Math.sqrt(9*Math.max(0,a-.1)));if(a<.4)v=0}return v}
const arc=(q,A,C1,B,len,done)=>{q.tn={t:0,A,C1,B,len,done};q.s=Math.min(q.s,6)};
/* מחזיר true כשהמכונית באמצע פנייה */
function turn(q,dt,cars,P){if(q.tn){const n=q.tn,m=q.m;let stop=false;const h=m.rotation.y,fx=Math.sin(h),fz=Math.cos(h);for(const o of[P,...cars.filter(k=>k!==q).map(k=>k.m.position),c.car().position]){const x=o.x-m.position.x,z=o.z-m.position.z,a=x*fx+z*fz,b=Math.abs(x*fz-z*fx);if(a>.5&&a<6.5&&b<1.7&&!(o===P&&c.inCar()))stop=true}q.s+=((stop?0:6)-q.s)*Math.min(1,dt*(stop?7:2));n.w=stop?(n.w||0)+dt:0;if(n.w>9)q.s=3;n.t=Math.min(1,n.t+q.s*dt/n.len);
  if(n.R){const a=n.a0+(n.a1-n.a0)*n.t;m.position.set(RB+Math.cos(a)*n.r(n.t),0,Math.sin(a)*n.r(n.t));const a2=a-.02,t2=Math.min(1,n.t+.02/Math.abs(n.a1-n.a0));m.rotation.y=Math.atan2(RB+Math.cos(a2)*n.r(t2)-m.position.x,Math.sin(a2)*n.r(t2)-m.position.z)}else{const u=n.t,v=1-u,X=k=>v*v*n.A[k]+2*u*v*n.C1[k]+u*u*n.B[k],D=k=>2*v*(n.C1[k]-n.A[k])+2*u*(n.B[k]-n.C1[k]);m.position.set(X(0),0,X(1));m.rotation.y=Math.atan2(D(0),D(1))}
  m.scale.setScalar(1);if(n.t>=1){q.tn=null;n.done()}return true}
 if(!q.ax&&q.d>0&&q.p>58.6){q.p=58.6;arc(q,[58.6,1.9],[63.7,1.9],[63.7,7.4],9.2,()=>{q.ax=1;q.l=63.7;q.p=7.4});return true}
 if(q.ax&&q.d<0&&q.p<3.6&&q.p>1.5&&q.want===undefined)q.want=R()<.6&&!cars.some(k=>k!==q&&k.ax&&k.d>0&&k.p>-22&&k.p<5);
 if(q.ax&&q.d<0&&q.p<3.4&&q.p>0&&q.want){q.want=undefined;arc(q,[68.4,3.4],[68.4,-1.9],[59.5,-1.9],11.5,()=>{q.ax=0;q.p=59.5;q.ln=R()<.5?1:0});return true}if(q.ax&&q.p<-10)q.want=undefined;
 if(!q.ax&&q.d<0&&q.p<-357){/* סיבוב בכיכר, נגד כיוון השעון */const z=lz(q,-357),r0=Math.hypot(15,z),a0=Math.atan2(z,15),e=q.ln?5.7:2.7,a1=Math.atan2(e,15)-2*PI,sm=k=>k*k*(3-2*k);q.tn={R:1,t:0,a0,a1,len:58,r:k=>r0+(9.6-r0)*sm(clamp(k*7,0,1))*sm(clamp((1-k)*7,0,1)),done(){q.d=1;q.p=-357}};q.s=Math.min(q.s,7);return true}
 if(!q.ax){q.l=lz(q,q.p);/* עוקפים רכב חונה */const C=c.car().position,d=(C.x-q.p)*q.d,o=C.z-q.l;let w=0;if(!c.inCar()&&d>-7&&d<17&&Math.abs(o)<2.3)w=o>0?o-2.35:o+2.35;q.sh=(q.sh||0)+(w-(q.sh||0))*Math.min(1,dt*2.6);q.l+=q.sh}return false}
/* ---------- ההפגנה ---------- */
const TXT=['לא רוצים להתגייס','לא מתגייסים!','תנו לנו לבחור','לא לגיוס','מקשיבים לנו?','הבחירה שלנו'],SG=[['#fff','#c0182f'],['#ffd43b','#1d2329'],['#fff','#15539e'],['#c0182f','#fff'],['#fff','#1d2329'],['#1f8a5b','#fff']];
function placard(i,h=1.5){const g=new T.Group(),s=sign(TXT[i%6],.86,.56,...SG[i%6]),k=s.clone();s.position.y=k.position.y=h;s.position.z=.018;k.position.z=-.018;k.rotation.y=PI;const p=new T.Mesh(PG,mt.wood);p.scale.y=h+.2;p.position.y=(h+.2)/2-.0;g.add(s,k,p);p.castShadow=s.castShadow=true;return g}
const PG=new T.BoxGeometry(.035,1,.02);
/* קהל קל: "מצלמים" אדם בתנוחה, מפשטים, ומשכפלים */
function bake(v,clip,t){const p=new Person({v,sc:1});p.g.scale.setScalar(1);p.play(clip);p.mx.update(.4);p.mx.update(t);p.g.updateMatrixWorld(true);const cell=.034,A={s:[new Map(),[],[],[]],r:[new Map(),[],[],[]]},v0=new T.Vector3(),PAL={skin:'#c98f6c',hair:'#241a13',pants:'#3b4a66',brow:'#3a2a1e',eyeball:'#e8e4de'};
 p.g.traverse(m=>{if(!m.isSkinnedMesh&&!m.isMesh||!m.visible)return;const k=m.material.name.split('_')[0];if(k==='lash')return;const sh=k==='shirt',B=A[sh?'s':'r'],col=new T.Color(PAL[k]||'#33302e'),g=m.geometry,ix=g.index,n=g.attributes.position.count,id=new Int32Array(n);for(let i=0;i<n;i++){m.getVertexPosition(i,v0);v0.applyMatrix4(m.matrixWorld);const q=Math.round(v0.x/cell)+','+Math.round(v0.y/cell)+','+Math.round(v0.z/cell)+k;let j=B[0].get(q);if(j===undefined){j=B[1].length/3;B[0].set(q,j);B[1].push(v0.x,v0.y,v0.z);B[2].push(col.r,col.g,col.b)}id[i]=j}for(let i=0;i<ix.count;i+=3){const a=id[ix.getX(i)],b=id[ix.getX(i+1)],d=id[ix.getX(i+2)];if(a!==b&&b!==d&&a!==d)B[3].push(a,b,d)}});
 return['s','r'].map(k=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(A[k][1],3));if(k==='r')g.setAttribute('color',new T.Float32BufferAttribute(A[k][2],3));g.setIndex(A[k][3]);g.computeVertexNormals();return g})}
let BK=null;const SH=['#3b5b7c','#e6e2d8','#7a3b34','#23272e','#8d9aa6','#c48a7a','#3d6a6b','#b98a2f','#5b3f70','#d9d4c8'];
function crowd(w){const g=new T.Group();w.g.add(g);const d=demo={g,w,men:[],im:[],t:0,n:0,k:0};
 BK||=[bake('guy','Cheer',.25),bake('woman','Idle',.3),bake('man','Cheer',.7),bake('guy','Idle',.9)];const N=64,pos=[];let sd=5;const r=()=>(sd=(sd*16807)%2147483647)/2147483647;
 for(let t=0;pos.length<N&&t<4000;t++){const x=(r()-.5)*33,z=-17.3-r()*7.2;if(pos.some(q=>Math.hypot(q[0]-x,q[1]-z)<1.02)||Math.abs(x)<1.5)continue;pos.push([x,z,r()])}
 const mr=new T.MeshStandardMaterial({vertexColors:true,roughness:.85}),ms=new T.MeshStandardMaterial({roughness:.9}),M=new T.Matrix4(),col=new T.Color();BK.forEach(([a,b],k)=>{const L=pos.filter((_,i)=>i%4===k),A=[[a,ms],[b,mr]].map(([q,m],j)=>{const o=new T.InstancedMesh(q,m,L.length);o.castShadow=o.receiveShadow=true;o.frustumCulled=false;if(!j)L.forEach((_,i)=>o.setColorAt(i,col.set(SH[(i*3+k)%SH.length])));g.add(o);return o});d.im.push({A,L,k})});d.M=M;
 /* שלטים של הקהל */
 pos.forEach((q,i)=>{if(i%4===1||i%3)return;const s=placard(i,1.45);s.position.set(DX+q[0]+.25,.75,q[1]+.2);s.userData.y=.75;s.userData.q=q;g.add(s);(d.sg||=[]).push(s)});
 for(const[x,z]of pos)if(w.col.length)w.col.push({x0:DX+x-.24,x1:DX+x+.24,z0:z-.2,z1:z+.2,h:1.7,dy:1,cr:1});
 /* השורה הראשונה: אנשים מלאים */
 const V=['guy','woman','man','lady','guy','woman','man','guy'],X=[-7.6,-5.4,-3.2,-1.2,1.2,3.3,5.5,7.7];V.forEach((v,i)=>{const p=new Person({v,sc:1});p.p.set(DX+X[i],.07,-15.6-(i%2)*.5);p.g.rotation.y=(R()-.5)*.3;p.rest='Cheer';p.play('Cheer',.8+R()*.4);p.mx.update(R()*2);p.k='x';p.nm='מפגין';p.stay=1;p.seat=1;p.demo=1;g.add(p.g);d.men.push(p);if(i%2===0){const s=placard(i/2,1.15),h=p.g.getObjectByName('handR');s.rotation.z=PI;h.add(s);d.hs=(d.hs||[]).concat(s)}});
 /* הדובר על הבמה */
 const L0=d.lead=new Person({v:'guy',shirt:'#e6e2d8',sc:1});L0.p.set(DX,.57,-31);L0.play('Talk');L0.nm='נועם';g.add(L0.g);d.men.push(L0);{const m=mk('t_mega',0,0,0,1,0);L0.g.getObjectByName('head').add(m);m.position.set(0,.01,.22)}
 {const s=sign('לא רוצים להתגייס!',8.4,1.15,'#fff','#c0182f');s.position.set(DX,3.5,-33.4);s.castShadow=true;g.add(s);const b=builder(g);for(const e of[-1,1])b.box(.08,4.1,.08,mt.dark,DX+e*4.25,2.05,-33.45);for(let i=0;i<9;i++)if(i!==4)b.model('t_fence',DX-9.6+i*2.4,-12.7,0,1,.07);b.done();for(const[x0,x1]of[[-10.8,-1.2],[1.2,10.8]])w.col.push({x0:DX+x0,x1:DX+x1,z0:-12.85,z1:-12.55,h:1.1,dy:1,cr:1})}
 /* שוטרים ששומרים על הסדר, וניידת */
 for(const e of[-1,1]){const o=new Person({v:'man',shirt:'#7fa3cf',pants:'#1b2438',hair:'#16130f',cap:'#14213d',sc:1});o.p.set(DX+e*9,.07,-11.6);o.g.rotation.y=e*.5;o.play('Idle');o.k='m2';g.add(o.g);d.men.push(o);if(e>0)d.cop=o}
 {const m=mk('x_car',DX+17,-9.9,PI/2+.0,1,.08);m.traverse(o=>{if(o.isMesh&&o.material.name==='x_paint'){o.material=o.material.clone();o.material.color.set('#f4f6f8')}});c.police(m);g.add(m);d.pc=m;w.col.push({x0:DX+14.7,x1:DX+19.3,z0:-10.9,z1:-8.9,h:1.4,dy:1,cr:1})}
 g.traverse(o=>{if(o.isMesh)o.userData.nog=1});c.patch(g);
 w.spots.push({x:DX,z:-13.4,r:2.4,demo:1,l:'ההפגנה בכיכר',b:'להרים שלט',sub:'מפגינים שלא רוצים להתגייס',no:()=>!on(),act:join},{x:DX,z:-28.2,r:1.9,demo:1,l:'נועם, מהמפגינים',b:'לדבר',sub:'למה באתם לפה?',no:()=>!on()||d.tk,act:()=>talk(L0,['dm1','dm2'])},{x:DX+9,z:-10.4,r:1.7,demo:1,l:'שוטר',b:'לדבר',sub:'שומר על הסדר',no:()=>!on()||d.tk,act:()=>talk(d.cop,['dm3'])})}
const on=()=>{const t=S().tod;return t>=7&&t<22};
function play(id,g=1,rate=1,when=0){const a=c.ac();if(!a||!vo?.[id]?.[1]||S().mute)return 0;const go=b=>{const s=a.createBufferSource(),q=a.createGain();s.buffer=b;s.playbackRate.value=rate;q.gain.value=g;s.connect(q).connect(a.destination);s.start(a.currentTime+when)};if(buf[id])go(buf[id]);else a.decodeAudioData(Uint8Array.from(atob(vo[id][1]),x=>x.charCodeAt(0)).buffer).then(b=>{buf[id]=b;go(b)}).catch(()=>{});return buf[id]?.duration||2.2}
function talk(p,ids){const d=demo;if(!d)return;d.tk=1;const next=i=>{if(!ids[i]||demo!==d){d.tk=0;c.unbubble(p);if(p!==d.lead)p.play('Idle');return}c.bubble(p,vo?.[ids[i]]?.[0]||'','');p.play('Talk');const l=play(ids[i],.9);setTimeout(()=>next(i+1),Math.max(2600,l*1000+500))};next(0)}
function join(){const me=c.me();if(plac)return;plac=placard(0,1.15);plac.rotation.z=PI;me.g.getObjectByName('handR').add(plac);c.busy(5.2);me.g.rotation.y=0;me.play('Cheer');chant();setTimeout(()=>{plac?.removeFromParent();plac=null},5200)}
/* "לא רוצים להתגייס!": קריאה אחת מהרמקול, ואז כל הקהל יחד */
function chant(){const P=c.me().p,D=Math.hypot(P.x-DX,P.z+20),g=clamp(1.15-D/75,0,1);if(g<.03)return;const k=demo.k++%3===2?2:1;play('ch1_1',.5*g,1.04);for(const i of k===2?[1,3,0,2]:[1,5,0,3])for(let r=0;r<2;r++)play(`ch${k}_${i}`,(i===1||i===5?.26:.13)*g,.92+R()*.17,1.75+R()*.16+r*.03);for(let i=0;i<6;i++)setTimeout(()=>tone(i%2?120:86,.13,'triangle',.1*g,0,50),1700+i*330)}
function demoStep(dt,P,t){const D=Math.abs(P.x-DX);if(!demo){if(D<105&&LIB.t_fence&&on())try{crowd(W)}catch(e){console.warn('demo',e);demo={g:new T.Group(),men:[],im:[],t:1e9}}return}const d=demo,v=D<150&&on();d.g.visible=v;for(const q of W.col)if(q.cr)q.skip=v?null:()=>true;if(!v)return;d.t-=dt;if(d.t<0&&!d.tk){d.t=6.5+R()*2.5;chant()}
 if(D<75)for(const p of d.men){p.tick?p.tick(dt):p.mx.update(dt);if(p.demo&&p.cur!=='Cheer')p.play('Cheer')}
 const M=d.M;if(M&&D<120){for(const{A,L,k}of d.im){for(let i=0;i<L.length;i++){const q=L[i],b=Math.abs(Math.sin(t*3.1+q[2]*6))*(k%2?.02:.09);M.makeRotationY((q[2]-.5)*.8+Math.sin(t*1.3+q[2]*9)*.1);M.setPosition(DX+q[0],.07+b,q[1]);for(const o of A)o.setMatrixAt(i,M)}for(const o of A)o.instanceMatrix.needsUpdate=true}for(const s of d.sg||[]){const q=s.userData.q;s.position.y=s.userData.y+Math.abs(Math.sin(t*3.1+q[2]*6))*.12;s.rotation.z=Math.sin(t*2.2+q[2]*8)*.1;s.rotation.y=(q[2]-.5)*.5}}
 if(d.pc?.lb){const f=Math.sin(t*9)>0;d.pc.lb[0].material.emissiveIntensity=f?3:.1;d.pc.lb[1].material.emissiveIntensity=f?.1:3}}
/* ---------- כל פריים ---------- */
let pp=null;function step(dt,P,t){if(!W)return;clk+=dt;for(const g of grp)g.visible=Math.abs(g.userData.x-P.x)<235;const s=J.map(j=>{const a=phase(j);return a[0]+a[1]+(a[1]==='g'&&a[2]<6?1:0)}).join();
 if(IM&&s!==last){last=s;let i=0;for(const h of heads){const a=st(h.j,h.k);for(let e=0;e<2;e++)for(const k of['r','y','g'])IM.setColorAt(i++,a===k?CO[k]:CO.off)}for(const h of peds){const a=phase(h.j),g=a[1]==='g'&&a[2]<6;IM.setColorAt(i++,g?CO.off:CO.r);IM.setColorAt(i++,g?CO.g:CO.off)}IM.instanceColor.needsUpdate=true}
 walkers(dt);c.garage.step(dt);demoStep(dt,P,t);
 /* מצלמת רמזור */
 fine-=dt;const d=c.drive();if(d&&pp&&Math.abs(d.v)>3&&fine<=0){for(const h of heads){if(st(h.j,h.k)!=='r')continue;const dx=-Math.sin(h.ry),dz=-Math.cos(h.ry),a=(pp.x-h.x)*dx+(pp.z-h.z)*dz,b=(P.x-h.x)*dx+(P.z-h.z)*dz,la=(P.z-h.z)*Math.sin(h.ry)-(P.x-h.x)*Math.cos(h.ry);if(a<.8&&b>=.8&&b<4&&la>.3&&la<7.4){fine=9;const f=Math.min(50,Math.floor(S().cash));S().cash-=f;c.hud();c.flash();tone(1500,.09,'square',.06);pop(f?`עברת באדום! דוח של ₪${f}`:'עברת באדום! פעם הבאה עוצרים',V3(P.x,2.4,P.z));break}}}pp={x:P.x,z:P.z}}
/* ציור במפה */
function draw(x){x.fillStyle='#cfd5dc';const bl=(a,b,z,d)=>x.fillRect(a,z,b-a,d);const q=[-60,...WJ.slice(1),RB+14];for(let i=0;i<3;i++){const a=(i?WJ[i]:-66)-6,b=(i<2?WJ[i+1]+6:-358);if(i)bl(b,a,11.5,12);else{bl(LX+20,a,11.5,12);bl(b,LX-20,11.5,12);bl(LX-20,LX+20,25.8,10);x.fillStyle='#d6e2ee';bl(LX-20,LX+20,11.5,14);x.fillStyle='#cfd5dc'}if(i===1){bl(DX+24,a,-23.5,12);bl(b,DX-24,-23.5,12);x.fillStyle='#e7d9c2';bl(DX-24,DX+24,-35.5,24);x.fillStyle='#cfd5dc'}else bl(b,a,-23.5,12)}const R0=()=>{x.beginPath();x.moveTo(-54,0);x.lineTo(RB+10,0);for(const X of WJ){x.moveTo(X,-34);x.lineTo(X,34)}x.moveTo(RB+9.6,0);x.arc(RB,0,9.6,0,7);x.stroke()};x.strokeStyle='#fff';x.lineCap='round';x.lineWidth=9.5;R0();x.lineWidth=15.5;x.beginPath();x.moveTo(-72,0);x.lineTo(RB+12,0);x.stroke();x.strokeStyle='#c9ced6';x.lineWidth=.5;x.beginPath();x.moveTo(-74,0);x.lineTo(RB+14,0);x.stroke();
 x.lineWidth=1;for(const j of J){if(j.coast)continue;for(const[k,z]of[['#e0322b',-1.7],['#ffb31a',0],['#1fae5b',1.7]]){x.fillStyle=k;x.beginPath();x.arc(j.x,z,.75,0,7);x.fill()}}}
return{build,step,load,play,ahead,hold,limit,turn,draw,on,st,get J(){return J},get heads(){return heads},get demo(){return demo},get clk(){return clk},set clk(v){clk=v},drop(){W=null;IM=null;demo=null;heads=[]}}}
