/* פיצוץ אמיתי: ענן אש ועשן בנפח מלא (לא מדבקות), גל הדף, אור מהאש, שברים, ורעש שמגיע באיחור לפי המרחק */
export default function makeBlast({T,scene,cam,emit,tone,ac,mute,R}){
const V3=(x,y,z)=>new T.Vector3(x,y,z);let tex=null;
/* רעש תלת־ממדי שחוזר על עצמו: r=עננים, g=כדורים תפוחים כמו כרובית */
function noise(){const N=40,d=new Uint8Array(N*N*N*2),h=(x,y,z,s)=>{const q=Math.sin(x*127.1+y*311.7+z*74.7+s*19.3)*43758.5453;return q-Math.floor(q)},md=(a,n)=>(a%n+n)%n;
 const lat=(n,s)=>{const a=new Float32Array(n*n*n);for(let i=0;i<a.length;i++)a[i]=h(i%n,(i/n|0)%n,i/n/n|0,s);return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z),g=(i,j,k)=>a[md(X+i,n)+n*(md(Y+j,n)+n*md(Z+k,n))],m=(p,q,t)=>p+(q-p)*t;return m(m(m(g(0,0,0),g(1,0,0),u),m(g(0,1,0),g(1,1,0),u),v),m(m(g(0,0,1),g(1,0,1),u),m(g(0,1,1),g(1,1,1),u),v),w)}},A=lat(5,1),B=lat(10,2),C=lat(20,3);
 const pt=n=>{const a=[];for(let i=0;i<n*n*n;i++)a.push([h(i,1,2,5),h(i,3,4,6),h(i,5,6,7)]);return(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z);let b=9;for(let k=-1;k<2;k++)for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const q=a[md(X+i,n)+n*(md(Y+j,n)+n*md(Z+k,n))],dx=X+i+q[0]-x,dy=Y+j+q[1]-y,dz=Z+k+q[2]-z,e=dx*dx+dy*dy+dz*dz;if(e<b)b=e}return Math.max(0,1-b*1.15)}},W=pt(4),W2=pt(8);
 for(let z=0,i=0;z<N;z++)for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N,v=y/N,w=z/N;d[i++]=255*(A(u*5,v*5,w*5)*.5+B(u*10,v*10,w*10)*.32+C(u*20,v*20,w*20)*.18);d[i++]=255*(W(u*4,v*4,w*4)*.68+W2(u*8,v*8,w*8)*.32)}
 const t=new T.Data3DTexture(d,N,N,N);t.format=T.RGFormat;t.type=T.UnsignedByteType;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=t.wrapR=T.RepeatWrapping;t.unpackAlignment=1;t.needsUpdate=true;return t}
const VS=`varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
const FS=`precision highp float;precision highp sampler3D;varying vec3 vP;uniform sampler3D n3;uniform vec3 ro,b0,b1;uniform mat4 pvm;uniform float t,sd;uniform vec3 am;
float smin(float a,float b,float k){float h=clamp(.5+.5*(b-a)/k,0.,1.);return mix(b,a,h)-k*h*(1.-h);}
/* x=צפיפות, y=חום */
vec2 mp(vec3 p){
#ifdef BIG
float r=length(p.xz),H=.30+1.62*(1.-exp(-t*.30)),Rc=.16+.62*(1.-exp(-t*.9))+.02*t;
vec3 c=vec3(p.x,p.y-H,p.z);float ca=(length(c/vec3(1.,.74,1.))-Rc);
float an=atan(c.y,r-Rc*.55);vec3 q=p*1.05+vec3(sd,-t*.10-an*.035,0.);
float st=max(r-(.15+.05*sin(p.y*5.+t)+.22*exp(-p.y*3.2)+.10*smoothstep(H-.7,H,p.y)),p.y-H);
float Rb=.25+1.55*(1.-exp(-t*.34)),ba=length(vec2(r-Rb,(p.y-.05)*1.25))-(.10+.10*(1.-exp(-t*.4)));ba=min(ba,max(r-Rb,p.y-.07));
float d=smin(ca,st,.16);vec2 a=texture(n3,q*.62).rg,b=texture(n3,q*1.9+.37).rg,e=texture(n3,q*4.6-vec3(0.,t*.05,0.)).rg;
float bl=a.g*.66+b.g*.26+e.g*.10,dc=d-(bl-.42)*.62-(a.r-.5)*.10-(e.r-.5)*.03,db=ba-(b.g*.55+e.g*.12+a.g*.6-.55)*.34;
float fd=1.-smoothstep(9.,15.,t)*.85;
float dn=clamp(-dc*16.,0.,1.),dg=clamp(-db*11.,0.,1.)*.8*smoothstep(.15,.9,t);
float up=smoothstep(H-Rc*.62,H+Rc*.35,p.y),co=exp(-t*.13);
float cv=smoothstep(.30,.78,a.g*.72+b.g*.30);float ht=(.10+.98*up)*(.13+1.12*cv*cv+.16*e.g)*co*1.25+exp(-t*2.6)*2.;
ht=mix(ht*.34+.30*cv*cv*b.g*co,ht,smoothstep(.16,.02,ca));
return vec2(max(dn,dg)*fd,dn>dg?ht:.02+.05*co);
#else
float r=.30+.62*(1.-exp(-t*5.))+.06*t;vec3 q=p*.8+vec3(sd,-t*.22,sd*1.7);vec2 a=texture(n3,q*.7).rg,b=texture(n3,q*2.1).rg,e=texture(n3,q*5.).rg;
float bl=a.g*.55+b.g*.33+e.g*.18,d=length(p-vec3(0.,t*.10,0.))-r*.72-(bl-.42)*.62-(a.r-.5)*.30;
return vec2(clamp(-d*12.,0.,1.)*(1.-smoothstep(1.1,3.,t+a.r*.9)),(.25+1.5*bl)*exp(-t*1.5)*1.3+exp(-t*9.)*3.);
#endif
}
vec3 fire(float h){h=max(0.,h);return vec3(1.,.30,.045)*pow(h,1.6)*3.2+vec3(.9,.72,.12)*pow(max(0.,h-.42),1.4)*6.+vec3(.8,.9,1.)*pow(max(0.,h-1.05),2.)*7.;}
void main(){vec3 rd=normalize(vP-ro),iv=1./rd,A=(b0-ro)*iv,B=(b1-ro)*iv,mn=min(A,B),mx=max(A,B);float s0=max(max(mn.x,mn.y),max(mn.z,0.)),s1=min(mx.x,min(mx.y,mx.z));if(s1<=s0)discard;
float st=(s1-s0)/float(STEPS),s=s0+st*fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));vec3 C=vec3(0.);float al=0.,hz=-1.;
for(int i=0;i<STEPS;i++){vec3 p=ro+rd*s;vec2 m=mp(p);if(m.x>.01){float k=1.-exp(-m.x*st*STEPK);
float up=mp(p+vec3(.02,.09,-.02)).x;vec3 sm=vec3(.17,.125,.105)*(am+vec3(1.,.36,.10)*GLOW*(1.-.6*up));
C+=(1.-al)*k*(fire(m.y)+sm*(1.-.55*up));al+=(1.-al)*k;if(hz<0.&&al>.35)hz=s;if(al>.98)break;}s+=st;}
if(al<.02)discard;vec4 c=pvm*vec4(ro+rd*(hz<0.?s1:hz),1.);gl_FragDepth=hz<0.?gl_FragCoord.z:clamp(c.z/c.w*.5+.5,0.,.999999);
gl_FragColor=vec4(C,al);}`;
function vol(big){const b=big?[V3(-2.25,0,-2.25),V3(2.25,3.15,2.25)]:[V3(-1.45,-1.45,-1.45),V3(1.45,1.45,1.45)],s=V3().subVectors(b[1],b[0]),g=new T.BoxGeometry(s.x,s.y,s.z);g.translate((b[0].x+b[1].x)/2,(b[0].y+b[1].y)/2,(b[0].z+b[1].z)/2);tex||=noise();
 const m=new T.ShaderMaterial({uniforms:{n3:{value:tex},ro:{value:V3()},b0:{value:b[0]},b1:{value:b[1]},pvm:{value:new T.Matrix4()},t:{value:99},sd:{value:0},am:{value:new T.Color(.5,.5,.5)}},vertexShader:VS,fragmentShader:FS,defines:big?{BIG:1,STEPS:76,STEPK:'30.',GLOW:'(1.9*exp(-t*.12))'}:{STEPS:24,STEPK:'14.',GLOW:'(2.4*exp(-t*1.6))'},side:T.BackSide,transparent:true,premultipliedAlpha:true,toneMapped:false});
 const o=new T.Mesh(g,m);o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.renderOrder=big?4:5;o.userData.nofx=1;return o}
let W=null,small=[],big=null,dome=null,ring=null,L=null,Lb=null,deb=null,dq=[],on=0;const M4=new T.Matrix4(),Q=new T.Quaternion(),E=new T.Euler(),S1=V3(1,1,1);
function setup(g){if(W===g)return;W=g;small=[0,1,2,3].map(()=>{const o=vol(0);g.add(o);o.scale.setScalar(.001);return{o,t:99,k:1}});big={o:vol(1),t:99,k:1};big.o.scale.setScalar(.001);g.add(big.o);
 L=new T.PointLight('#ff9a4a',0,0,1);Lb=new T.PointLight('#ff8a3a',0,0,1);g.add(L,Lb);
 dome=new T.Mesh(new T.SphereGeometry(1,40,20,0,6.2832,0,1.5708),new T.ShaderMaterial({uniforms:{a:{value:0}},vertexShader:'varying float f;void main(){vec4 p=modelViewMatrix*vec4(position,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-p.xyz)));gl_Position=projectionMatrix*p;}',fragmentShader:'varying float f;uniform float a;void main(){gl_FragColor=vec4(vec3(1.,.86,.7)*1.6,pow(f,5.)*a);}',transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));dome.visible=false;g.add(dome);
 ring=new T.Mesh(new T.RingGeometry(.86,1,96,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#ffd9b0',transparent:true,opacity:0,depthWrite:false}));ring.visible=false;g.add(ring);
 deb=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshStandardMaterial({color:'#3a2a1e',roughness:.9}),46);deb.visible=false;deb.frustumCulled=false;g.add(deb);dq=[];on=2}
/* רעש עמוק ואמיתי: רעש לבן שעובר בפילטר יורד */
function rumble(v,len){const A=ac();if(!A||mute())return;const n=A.sampleRate*len|0,b=A.createBuffer(1,n,A.sampleRate),d=b.getChannelData(0);let q=0;for(let i=0;i<n;i++){q=q*.97+(Math.random()*2-1)*.24;const x=i/n;d[i]=q*Math.pow(1-x,2.2)*Math.min(1,i/90)*(1+.5*Math.sin(x*60)*x)}const s=A.createBufferSource(),f=A.createBiquadFilter(),G=A.createGain();s.buffer=b;f.type='lowpass';const T0=A.currentTime;f.frequency.setValueAtTime(2600,T0);f.frequency.exponentialRampToValueAtTime(70,T0+len);G.gain.value=v;s.connect(f).connect(G).connect(A.destination);s.start();tone(52,len*.6,'sine',Math.min(.5,v*.7),0,22)}
function burst(p,k=1){if(!W)return;let s=small.reduce((a,b)=>a.t>b.t?a:b);s.t=0;s.k=13*k;s.o.position.copy(p);s.o.material.uniforms.sd.value=R()*7;const d=cam.position.distanceTo(p);later(d/340,()=>rumble(.55*k/(1+d*.004),1.6+k*.6));
 L.position.copy(p);L.userData.v=150*k}
function mega(p,k){if(!W)return;big.t=0;big.k=k;big.o.position.copy(p);big.o.material.uniforms.sd.value=R()*5;dome.visible=ring.visible=true;dome.position.copy(p);ring.position.copy(p).y+=.4}
function debris(p,dir){deb.visible=true;dq=[...Array(46)].map(()=>{const a=(R()-.5)*1.1,s=26+R()*46,c=Math.cos(a),n=Math.sin(a);return{p:V3(p.x+(R()-.5)*60,p.y+R()*16-2,p.z+(R()-.5)*60).addScaledVector(dir,-34-R()*50),v:V3((dir.x*c-dir.z*n)*s,3+R()*11,(dir.z*c+dir.x*n)*s),r:V3(R()*6,R()*6,R()*6),w:V3(R()*9-4,R()*9-4,R()*9-4),s:R()<.7?V3(.16,.05,1.2+R()*2.4):V3(.5+R(),.04,.5+R()),t:0}})}
const wait=[];function later(t,f){wait.push({t,f})}
function frame(dt,am){if(!W)return;for(let i=wait.length-1;i>=0;i--)if((wait[i].t-=dt)<=0)wait.splice(i,1)[0].f();
 for(const s of[...small,big]){s.t+=dt;const u=s.o.material.uniforms,live=s.t<(s===big?17:3.6);s.o.visible=live||on>0;if(!s.o.visible)continue;s.o.scale.setScalar(live?s.k:.001);s.o.updateMatrixWorld();u.t.value=s.t;if(am)u.am.value.copy(am);u.ro.value.copy(cam.position).sub(s.o.position).divideScalar(s.o.scale.x);cam.updateMatrixWorld();u.pvm.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse).multiply(s.o.matrixWorld)}
 if(on>0)on--;L.userData.v=(L.userData.v||0)*Math.exp(-dt*3.2);L.intensity=L.userData.v>.5?L.userData.v:0;
 const t=big.t,k=big.k;if(t<17){Lb.position.copy(big.o.position);Lb.position.y+=k*(.4+1.5*(1-Math.exp(-t*.3)));Lb.intensity=k*(24*Math.exp(-t*3)+13*Math.exp(-t*.15))*(1+.06*Math.sin(t*23)+.05*Math.sin(t*37));const r=Math.max(.01,t*150);dome.scale.setScalar(r);dome.material.uniforms.a.value=Math.max(0,.55-t*.2);dome.visible=t<2.8;ring.scale.setScalar(r*.98);ring.material.opacity=Math.max(0,.16-t*.035);ring.visible=t<4.6}else Lb.intensity=0;
 if(deb.visible){let al=0;dq.forEach((q,i)=>{q.t+=dt;if(q.t<5)al=1;q.v.y-=9*dt;q.p.addScaledVector(q.v,dt);q.r.addScaledVector(q.w,dt);E.set(q.r.x,q.r.y,q.r.z);deb.setMatrixAt(i,M4.compose(q.p,Q.setFromEuler(E),q.s))});deb.instanceMatrix.needsUpdate=true;if(!al)deb.visible=false}}
return{setup,burst,mega,debris,frame,rumble,later,get t(){return big?big.t:99},off(){W=null;wait.length=0}}}
