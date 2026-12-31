/* דמויות אנושיות: מעבירים את האנימציות מבלנדר (models.py) לשלד של הגוף המציאותי (humans.py) */
import {clone as skClone} from './utils/SkeletonUtils.js';
export default function makeRig(T,P,anims){
const Q=()=>new T.Quaternion(),V=()=>new T.Vector3(),DOWN=(x)=>V().set(x,-1,0).normalize();
const PART={upperarm_r:'armR',upperarm_l:'armL',lowerarm_r:'foreR',lowerarm_l:'foreL',thigh_r:'legR',thigh_l:'legL',calf_r:'shinR',calf_l:'shinL'};
const VAR={};
for(const a of P.scene.children){const nm=a.userData.name||a.name;a.updateMatrixWorld(true);const B={},inv=a.matrixWorld.clone().invert();
 a.traverse(o=>{if(o.isBone){const n=o.userData.name||o.name;B[n]=o;o.name='b_'+n}});
 const W={},pos={};for(const n in B){const m=inv.clone().multiply(B[n].matrixWorld),p=V(),q=Q(),s=V();m.decompose(p,q,s);W[n]=q;pos[n]=p}
 const dir=(x,y)=>pos[y].clone().sub(pos[x]).normalize(),D={};
 for(const s of['l','r']){const k=s==='l'?1:-1;D['upperarm_'+s]=Q().setFromUnitVectors(dir('upperarm_'+s,'lowerarm_'+s),DOWN(k*.13));D['lowerarm_'+s]=Q().setFromUnitVectors(dir('lowerarm_'+s,'hand_'+s),DOWN(k*.03));D['hand_'+s]=D['lowerarm_'+s];D['thigh_'+s]=Q().setFromUnitVectors(dir('thigh_'+s,'calf_'+s),DOWN(k*.03));D['calf_'+s]=Q().setFromUnitVectors(dir('calf_'+s,'foot_'+s),DOWN(0));D['foot_'+s]=Q()}
 const order=[];a.traverse(o=>{if(o.isBone)order.push(o.name.slice(2))});const par={};for(const n of order){const p=B[n].parent;par[n]=p?.isBone?p.name.slice(2):null}
 const hip=pos.pelvis.y,clips=[];
 for(const c of anims){if(c.name==='Tap'||c.name==='Cat')continue;const tr={};for(const t of c.tracks){const[n,p]=t.name.split('.');(tr[n]||={})[p]=t}if(!tr.armR)continue;
  const n=Math.max(2,Math.round(c.duration*20)),times=new Float32Array(n+1),out={},pp=new Float32Array((n+1)*3);for(const b of order)out[b]=new Float32Array((n+1)*4);
  const ev=(k,p,t)=>{const x=tr[k]?.[p];if(!x)return null;x.__i||=x.createInterpolant();return x.__i.evaluate(t)};const by=(tr.body?.position?.values)?.[1];
  for(let f=0;f<=n;f++){const t=times[f]=f/n*c.duration,R={};for(const k of['body','head','armR','armL','foreR','foreL','legR','legL','shinR','shinL']){const v=ev(k,'quaternion',t);R[k]=v?Q().fromArray(v):Q()}
   const bd=R.body,hd=bd.clone().multiply(R.head),AR=bd.clone().multiply(R.armR),AL=bd.clone().multiply(R.armL),id=Q();const A={pelvis:id.clone().slerp(bd,.15),spine_01:id.clone().slerp(bd,.45),spine_02:id.clone().slerp(bd,.75),spine_03:bd,neck_01:bd.clone().slerp(hd,.5),head:hd,clavicle_l:bd,clavicle_r:bd,upperarm_r:AR,upperarm_l:AL,lowerarm_r:AR.clone().multiply(R.foreR),lowerarm_l:AL.clone().multiply(R.foreL),thigh_r:R.legR,thigh_l:R.legL,calf_r:R.legR.clone().multiply(R.shinR),calf_l:R.legL.clone().multiply(R.shinL)};
   A.hand_r=A.lowerarm_r;A.hand_l=A.lowerarm_l;A.foot_r=A.calf_r.clone();A.foot_l=A.calf_l.clone();if(c.name==='Sit'||c.name==='Eat'){A.foot_r=id;A.foot_l=id}
   const G={};for(const b of order){G[b]=(A[b]||id).clone().multiply(D[b]||id).multiply(W[b]);const l=par[b]?G[par[b]].clone().invert().multiply(G[b]):G[b];l.toArray(out[b],f*4)}
   const v=ev('body','position',t),dy=v?v[1]-by0(tr,c):0;pp[f*3]=pos.pelvis.x;pp[f*3+1]=pos.pelvis.y+dy*(hip/.77)*(c.name==='Sit'||c.name==='Eat'?1.35:1);pp[f*3+2]=pos.pelvis.z}
  const ks=order.map(b=>new T.QuaternionKeyframeTrack('b_'+b+'.quaternion',times,out[b]));ks.push(new T.VectorKeyframeTrack('b_pelvis.position',times,pp));const k=new T.AnimationClip(c.name,c.duration,ks);k.optimize();clips.push(k)}
 a.traverse(o=>{if(o.isMesh){o.castShadow=o.receiveShadow=true;o.frustumCulled=false}});
 VAR[nm]={a,W,pos,D,clips,h:nm==='kid'?1.28:pos.head.y+.2}}
function by0(){return .77}
/* עוגנים לכובע, מגש ושקית: צירים ישרים כמו במודל הישן */
return{VAR,make(n){const v=VAR[n]||VAR.omri,g=new T.Group(),m=skClone(v.a);m.position.set(0,0,0);g.add(m);const bone={};m.traverse(o=>{if(o.isBone)bone[o.name.slice(2)]=o});
 const an=(name,b)=>{const o=new T.Object3D();o.name=name;o.quaternion.copy((v.D[b]?v.D[b].clone().multiply(v.W[b]):v.W[b].clone()).invert());bone[b].add(o);return o};
 for(const[a,b]of[['head','head'],['body','spine_03'],['foreR','lowerarm_r'],['foreL','lowerarm_l'],['handR','hand_r']])an(a,b);g.userData={v,bone};return{g,clips:v.clips,v}}}}
