// Het lijf: laadt de danser, zet een houding om naar botten (met been-IK) en regelt stof, huid en ogen.
import * as T from './drie.js';
const V3=T.Vector3,Q4=T.Quaternion,M4=T.Matrix4;
export async function laad(url){const b=await (await fetch(url)).arrayBuffer();const n=new DataView(b).getUint32(0,true);const k=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n)));const o=4+n;
  const g=new T.BufferGeometry(),A=(C,i,len)=>new C(b,o+k.off[i],len);
  const f=Float32Array.from(A(Int16Array,0,k.n*3),v=>v/16000);
  g.setAttribute('position',new T.BufferAttribute(f,3));g.setAttribute('normal',new T.BufferAttribute(A(Int8Array,1,k.n*3),3,true));
  g.setAttribute('aC',new T.BufferAttribute(A(Uint8Array,2,k.n*4),4,true));g.setAttribute('aM',new T.BufferAttribute(A(Uint8Array,3,k.n*4),4,true));
  g.setAttribute('skinIndex',new T.BufferAttribute(A(Uint8Array,4,k.n*4),4));g.setAttribute('skinWeight',new T.BufferAttribute(A(Uint8Array,5,k.n*4),4,true));
  g.setIndex(new T.BufferAttribute(A(k.wide?Uint32Array:Uint16Array,6,k.ix),1));g.boundingSphere=new T.Sphere(new V3(0,1,0),2.2);
  return {g,bones:k.bones}}

const GL=`varying vec3 vR;varying vec4 vC;varying vec4 vMt;
uniform vec3 uJas;uniform vec3 uRand;uniform float uOnd,uGloei,uFlits;uniform vec3 uOog;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
export function stofje(jas,ondood){const m=new T.MeshStandardMaterial({roughness:1,metalness:1,side:ondood?T.DoubleSide:T.FrontSide});
  const u=m.userData.u={uJas:{value:new T.Color(jas)},uRand:{value:new T.Color(0,0,0)},uOnd:{value:ondood?1:0},uGloei:{value:0},uFlits:{value:0},uOog:{value:new T.Color(ondood?0xd8e8c0:0x3f6b3a)}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC;attribute vec4 aM;varying vec3 vR;varying vec4 vC;varying vec4 vMt;').replace('#include <begin_vertex>','#include <begin_vertex>\nvR=position*100.;vC=aC;vMt=vec4(aM.xyz,aM.w*255.);');
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL)
    .replace('#include <color_fragment>',`
      int srt=int(vMt.w+.5);vec3 kl=pow(vC.rgb,vec3(2.2));float ao=vC.a;float px=length(fwidth(vR));
      if(srt==4)kl*=uJas;
      if(uOnd>.5&&(srt==4||srt==0)){float n=ns(vR*.42)*.6+ns(vR*1.3)*.4;float zoom=srt==4?max(smoothstep(84.,58.,vR.y)*step(abs(vR.x),30.),smoothstep(44.,56.,abs(vR.x))):smoothstep(26.,4.,vR.y);
        if(n<zoom*.62||ns(vR*.17+5.)*.7+n*.3<.215)discard;}
      if(srt==3){vec3 d=normalize(vC.rgb*2.-1.);float r=acos(clamp(d.z,-1.,1.));float a=atan(d.y,d.x);
        vec3 wit=mix(vec3(.80,.77,.73),vec3(.62,.32,.27),smoothstep(.75,1.35,r));float iris=smoothstep(.50,.46,r);
        vec3 ir=uOog*(.55+.6*ns(vec3(a*7.,r*5.,1.)))*mix(1.5,.35,smoothstep(.2,.48,r));kl=mix(wit,ir,iris);kl=mix(kl,vec3(.004),smoothstep(.22,.19,r)*(uOnd>.5?.55:1.));if(uOnd>.5)kl=mix(kl,vec3(.75,.8,.6),.45);}
      diffuseColor.rgb=kl;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=vMt.x;').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMt.y;')
    .replace('#include <normal_fragment_maps>',`
      if(srt==4){float c=max(.62,px*1.6);c=.62*pow(2.,ceil(log2(c/.62)));vec3 q=vR/c;q.x+=.5*mod(floor(q.y),2.);vec3 r=h3(floor(q)+3.);normal=normalize(normal+(r-.5)*(uOnd>.5?.35:.72));
        vec3 ff=fract(q)-.5;float rand=smoothstep(.62,.45,length(ff.xy));roughnessFactor=mix(.6,.24+.14*r.x,rand);metalnessFactor=uOnd>.5?.25:.72;diffuseColor.rgb*=.65+.75*r.y;}
      else if(srt==1||srt==0){float s=srt==1?7.:9.;float w=clamp(1.-px*s*.9,0.,1.)*(srt==1?.10:.16);if(w>0.){vec3 q=vR*s;normal=normalize(normal+w*(vec3(ns(q),ns(q+31.),ns(q+57.))-.5));}
        if(srt==1)roughnessFactor*=.82+.4*ns(vR*.7);}
      else if(srt==2){float st=ns(vec3(vR.x*5.,vR.y*1.1,vR.z*1.4));diffuseColor.rgb*=.62+.7*st;roughnessFactor=.34+.25*st;}`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      float a2=mix(1.,ao,.65);reflectedLight.directDiffuse*=a2;reflectedLight.directSpecular*=a2;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;
      float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      if(srt==1){float lum=dot(reflectedLight.directDiffuse,vec3(.33));reflectedLight.directDiffuse+=diffuseColor.rgb*(uOnd>.5?vec3(.02,.06,.03):vec3(.20,.05,.02))*sqrt(max(lum,0.))*ao;}
      totalEmissiveRadiance+=uRand*fr*ao*(srt==2?1.4:srt==4?.3:1.);totalEmissiveRadiance+=uFlits*diffuseColor.rgb;
      if(srt==3)totalEmissiveRadiance+=uGloei*uOog*2.2;`)};
  m.customProgramCacheKey=()=>'billie'+(ondood?1:0);return m}

// ---------- houding ----------
const D={hip:[0,3],hr:[3,3],to:[6,3],hd:[9,3],aL:[12,8],gL:[20,3],aR:[23,8],gR:[31,3],fL:[34,5],fR:[39,5],mond:[44,1],cl:[45,2]};export const PN=47;
const BASIS={hip:[0,-1.5,0],aL:[.28,-.96,.05,.16,-.94,.3,0,.1],aR:[.28,-.96,.05,.16,-.94,.3,0,.1],gL:[.35,.5,.25],gR:[.35,.5,.25],fL:[12,0,8,.18,0],fR:[-12,0,8,-.18,0]};
// hoeken in radialen, lengtes in cm; armrichtingen met x naar buiten, in borstruimte
export function H(o={}){const p=new Float32Array(PN);for(const k in D){const v=o[k]??BASIS[k];if(v!==undefined)p.set(Array.isArray(v)?v:[v],D[k][0])}return p}
export function meng(a,b,t,uit=new Float32Array(PN)){for(let i=0;i<PN;i++)uit[i]=a[i]+(b[i]-a[i])*t;return uit}
export function spiegel(p){const q=new Float32Array(p);const w=(a,b,n)=>{for(let i=0;i<n;i++){q[a+i]=p[b+i];q[b+i]=p[a+i]}};q[0]=-p[0];for(const b of[3,6,9]){q[b+1]=-p[b+1];q[b+2]=-p[b+2]}w(12,23,8);w(20,31,3);w(34,39,5);w(45,46,1);q[34]*=-1;q[37]*=-1;q[39]*=-1;q[42]*=-1;return q}

const v=()=>new V3(),q=()=>new Q4(),X=new V3(1,0,0),Y=new V3(0,1,0),Z=new V3(0,0,1);
const m1=new M4(),m2=new M4(),a1=v(),a2=v(),a3=v(),t1=v(),t2=v(),t3=v(),t4=v(),q1=q(),q2=q(),q3=q(),eu=new T.Euler();
function richt(uit,d0,s0,d,s){ // draaiing die (d0,s0) op (d,s) legt
  a1.copy(d0).normalize();a3.crossVectors(a1,s0).normalize();a2.crossVectors(a3,a1);m1.makeBasis(a1,a2,a3);
  a1.copy(d).normalize();a3.crossVectors(a1,s);if(a3.lengthSq()<1e-6)a3.crossVectors(a1,Math.abs(a1.y)<.9?Y:X);a3.normalize();a2.crossVectors(a3,a1);m2.makeBasis(a1,a2,a3);
  return uit.setFromRotationMatrix(m2.multiply(m1.transpose()))}
export class Figuur{
  constructor(model,mat){this.o=new T.Group();this.b={};const bs=model.bones.map(b=>{const k=new T.Bone();k.name=b.n;return k});
    model.bones.forEach((b,i)=>{const p=b.p>=0?model.bones[b.p]:{x:0,y:0,z:0};bs[i].position.set((b.x-p.x)/100,(b.y-p.y)/100,(b.z-p.z)/100);bs[i].userData.r=new V3(b.x/100,b.y/100,b.z/100);if(b.p>=0)bs[b.p].add(bs[i]);this.b[b.n]=bs[i]});
    this.mat=mat;this.mesh=new T.SkinnedMesh(model.g,mat);this.mesh.frustumCulled=false;this.mesh.castShadow=this.mesh.receiveShadow=true;this.mesh.add(bs[0]);this.o.add(this.mesh);this.mesh.updateMatrixWorld(true);this.mesh.bind(new T.Skeleton(bs));
    this.r={};for(const S of 'LR'){const g=n=>this.b[n+S].userData.r;this.r[S]={up:g('fore').clone().sub(g('arm')),fo:g('hand').clone().sub(g('fore')),th:g('shin').clone().sub(g('thi')),sh:g('foot').clone().sub(g('shin')),ab:g('foot').clone().sub(new V3(g('toe').x,0,g('toe').z)),ah:g('foot').clone().sub(new V3(g('foot').x,0,-.045))}}
    this.knip=0;this.volgKnip=1+Math.random()*4;this.kijk=[0,0];this.lid=0;this.veer={};this.heupRust=this.b.hips.position.clone()}
  zet(p,dt=.016,o={}){const b=this.b,R=this.r,wq={};
    b.hips.position.set(this.heupRust.x+p[0]/100,this.heupRust.y+p[1]/100,this.heupRust.z+p[2]/100);
    const e=(uit,i,f=1)=>uit.setFromEuler(eu.set(p[i]*f,p[i+1]*f,p[i+2]*f,'YXZ'));
    e(b.hips.quaternion,3);e(b.spine.quaternion,6,.45);e(b.chest.quaternion,6,.55);e(b.neck.quaternion,9,.4);e(b.head.quaternion,9,.6);
    b.jaw.rotation.set(p[44],0,0);
    const hq=b.hips.quaternion,cq=q3.copy(hq).multiply(b.spine.quaternion).multiply(b.chest.quaternion).clone();
    for(const S of 'LR'){const s=S==='L'?1:-1,i=S==='L'?12:23,r=R[S];
      const u=t1.set(p[i]*s,p[i+1],p[i+2]).normalize(),f=t2.set(p[i+3]*s,p[i+4],p[i+5]).normalize();
      // schouder doet mee
      const op=Math.max(0,u.y+.25)*.42+p[S==='L'?45:46],vo=Math.max(-.5,u.z)*.22;b['cla'+S].quaternion.setFromEuler(eu.set(0,-vo*s-(u.x*s<0?.18*s:0),op*s));
      const cl=q1.copy(b['cla'+S].quaternion);
      t3.copy(f).addScaledVector(u,-f.dot(u));t3.addScaledVector(t4.set(0,.25,1),.12);
      const wu=richt(q(),r.up,Z,u,t3);b['arm'+S].quaternion.copy(cl.clone().invert()).multiply(wu);
      const sn=1-Math.abs(u.dot(f));t3.copy(u).multiplyScalar(-Math.min(1,sn*2.5)).addScaledVector(t4.set(0,.3,1),.25+.6*(1-Math.min(1,sn*2.5)));
      const wf=richt(q(),r.fo,Z,f,t3);q2.setFromAxisAngle(t4.copy(f),p[i+6]*s*.55);wf.premultiply(q2);b['fore'+S].quaternion.copy(wu.invert()).multiply(wf);
      const as=t4.copy(r.fo).normalize();b['hand'+S].quaternion.setFromAxisAngle(as,p[i+6]*s*.45).multiply(q2.setFromAxisAngle(Z,-p[i+7]*s));
      const g=S==='L'?20:31;b['idxa'+S].quaternion.setFromAxisAngle(Z,-p[g]*s*1.25);b['idxb'+S].quaternion.setFromAxisAngle(Z,-p[g]*s*1.6);b['fina'+S].quaternion.setFromAxisAngle(Z,-p[g+1]*s*1.35);b['finb'+S].quaternion.setFromAxisAngle(Z,-p[g+1]*s*1.7);
      b['thu'+S].quaternion.setFromAxisAngle(Z,-p[g+2]*s*.7).multiply(q2.setFromAxisAngle(as,p[g+2]*s*.5))}
    // benen
    const doel={};for(const S of 'LR'){const i=S==='L'?34:39,r=R[S],pi=p[i+4];const fq=q().setFromEuler(eu.set(pi,p[i+3],0,'YXZ'));const an=(pi>=0?r.ab:r.ah).clone().applyQuaternion(fq);an.x+=p[i]/100;an.y+=p[i+1]/100;an.z+=(p[i+2]-(pi>=0?0:12.5))/100;doel[S]={fq,an}}
    for(let k=0;k<2;k++)for(const S of 'LR'){const r=R[S],h=t1.copy(b['thi'+S].position).applyQuaternion(hq).add(b.hips.position),an=doel[S].an,L=(r.th.length()+r.sh.length())*.997;const hz=(h.x-an.x)**2+(h.z-an.z)**2;const mh=Math.sqrt(Math.max(.01,L*L-hz));if(h.y-an.y>mh)b.hips.position.y-=h.y-an.y-mh}
    for(const S of 'LR'){const s=S==='L'?1:-1,r=R[S],h=t1.copy(b['thi'+S].position).applyQuaternion(hq).add(b.hips.position);const an=doel[S].an,A=r.th.length(),C=r.sh.length();
      const d=t2.copy(an).sub(h);let l=Math.min(d.length(),(A+C)*.9995);d.normalize();const yaw=p[(S==='L'?34:39)+3];
      const pool=t3.set(Math.sin(yaw)+.12*s,0,Math.cos(yaw)).addScaledVector(Z.clone().applyQuaternion(hq),.6);pool.addScaledVector(d,-pool.dot(d)).normalize();
      const co=(A*A+l*l-C*C)/(2*A*l),si=Math.sqrt(Math.max(0,1-co*co));const dt2=d.clone().multiplyScalar(co).addScaledVector(pool,si);const kn=h.clone().addScaledVector(dt2,A);const ds=an.clone().sub(kn);
      const wt=richt(q(),r.th,Z,dt2,pool);b['thi'+S].quaternion.copy(hq).invert().multiply(wt);const ws=richt(q(),r.sh,Z,ds,pool);b['shin'+S].quaternion.copy(wt.invert()).multiply(ws);
      b['foot'+S].quaternion.copy(ws.invert()).multiply(doel[S].fq);const pi=p[(S==='L'?34:39)+4];b['toe'+S].quaternion.setFromAxisAngle(X,-Math.max(0,pi)*.92)}
    // ogen en knipperen
    this.volgKnip-=dt;if(this.volgKnip<0){this.knip=1;this.volgKnip=1.8+Math.random()*4}this.knip=Math.max(0,this.knip-dt*6.5);
    const kn=Math.max(Math.sin(Math.PI*this.knip),this.lid);for(const S of 'LR'){b['eye'+S].rotation.set(-this.kijk[1],this.kijk[0],0);b['lid'+S].rotation.set(kn*1.0-.05-this.kijk[1]*.5,0,0)}
    this.o.updateMatrixWorld(true);this.slinger(dt,o)}
  slinger(dt,o){dt=Math.min(dt,.04);const b=this.b;const doe=(n,punt,ouder,stijf,demp,zw,mi,ma,fac)=>{const k=b[n],w=t1.set(...punt).applyMatrix4(k.parent.matrixWorld.clone().multiply(m1.makeTranslation(k.position.x,k.position.y,k.position.z)));let s=this.veer[n];if(!s||o.reset||s.p.distanceTo(w)>1)s=this.veer[n]={p:w.clone(),v:v()};
      const st=2;for(let i=0;i<st;i++){const h=dt/st;s.v.addScaledVector(t2.copy(w).sub(s.p),stijf*h);s.v.y-=zw*h;s.v.multiplyScalar(Math.exp(-demp*h));s.p.addScaledVector(s.v,h)}
      const loc=t3.copy(s.p).applyMatrix4(k.parent.matrixWorld.clone().invert()).sub(k.position);const L=Math.hypot(...punt);
      const dx=(loc.x-punt[0])/L*fac,dz=(loc.z-punt[2])/L*fac;const sg=punt[1]<0?-1:1;k.rotation.set(T.MathUtils.clamp(dz*sg,mi,ma),0,T.MathUtils.clamp(-dx*sg,-.5,.5));k.updateMatrixWorld(true)};
    const bil=S=>Math.max(-.1,-0);for(const S of 'LR'){doe('taila'+S,[0,-.2,-.01],0,120,7,2,-.12,1.1,1);doe('tailb'+S,[0,-.2,-.01],0,80,5,2,-.25,.9,1)}
    doe('hair',[0,.09,.01],0,420,11,0,-.22,.22,.8)}
  weg(){this.mesh.skeleton.dispose();this.mat.dispose()}
}
