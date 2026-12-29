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
uniform vec3 uRand,uOog;uniform sampler2D uTekst;uniform vec4 uBuig;
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
vec3 h3(vec3 p){return vec3(h1(p),h1(p+17.3),h1(p+41.7));}
float ns(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
#ifdef FIJN
float richel(vec3 p){float a=1.-abs(2.*ns(p)-1.);return a*a;}
float naad(float d,float b){return -exp(-d*d/(b*b));}
// hoogtekaart van het uniform in centimeters: plooien die met de ledematen meebuigen, naden, rits en zakken
float hoog(vec3 p,int s){float X=abs(p.x),h=0.;
  if(s==4&&p.y<151.){float a=(X-36.56)*.64-(p.y-121.23)*.768,mw=smoothstep(18.,21.,X+(p.y-120.)*.30);float b=p.x>0.?uBuig.x:uBuig.y;
    vec3 w=p+1.6*(vec3(ns(p*.21),ns(p*.21+9.),ns(p*.21+23.))-.5);
    float m=richel(vec3(a*.21+w.z*.11,w.z*.07+p.x,w.y*.03))*(.10+.34*b*exp(-a*a/120.))+.12*richel(vec3(a*.34-w.z*.16,w.z*.1,7.))*exp(-pow((a-18.)/8.,2.));
    m*=smoothstep(-34.,-13.,a);m+=.10*(naad(a-22.4,.16)+.5*naad(a-23.1,.07));m+=.07*naad(p.z-3.,.10)*step(a,22.)*smoothstep(-16.,-10.,a);
    float t=.20*richel(vec3(w.x*.16+w.y*.10*sign(p.x),w.y*.055,w.z*.1))*smoothstep(146.,128.,p.y)+.26*richel(vec3(w.x*.30,w.y*.11,w.z*.30))*exp(-pow((p.y-104.)/6.,2.));
    t+=.16*richel(vec3(w.x*.12-w.y*.17*sign(p.x),w.z*.1,3.))*exp(-pow((X-15.)/5.,2.)-pow((p.y-131.)/10.,2.));
    if(p.z>0.){t+=.16*naad(X-.42,.14)+(X<.36?.06*step(.5,fract(p.y*2.6)):0.)+.06*naad(X-2.3,.09)+.10*naad(p.y-139.+X*.06,.13)*step(2.4,X);
      vec2 q=abs(vec2(X-8.6,p.y-125.6))-vec2(4.3,1.9);float r=max(q.x,q.y);t+=.13*naad(r,.12)+.07*smoothstep(.1,-.1,r);}
    else t+=.10*naad(p.y-138.,.13);
    h=mix(t,m,mw);}
  else if(s==0&&p.y<97.){float b=p.x>0.?uBuig.z:uBuig.w;vec3 w=p+2.*(vec3(ns(p*.16),ns(p*.16+9.),ns(p*.16+23.))-.5);float k=p.y-50.;
    h=richel(vec3(w.y*.17+w.z*.08,w.x*.07,w.z*.05))*(.07+.42*b*exp(-k*k/150.))+.34*richel(vec3(w.y*.20+w.x*.05,w.z*.06,5.))*smoothstep(32.,12.,p.y);
    h+=.26*richel(vec3(atan(X-1.,96.-p.y)*3.4,length(vec2(X,p.y-88.))*.05,1.))*smoothstep(70.,84.,p.y);
    h+=.10*naad(p.z+.6,.12)*step(12.,X)+.08*naad(p.z-1.2,.07)*step(12.,X);if(p.z>0.)h+=.10*naad((X-10.)*.8+(p.y-90.)*.45,.13)*step(82.,p.y)*step(X,16.);}
  else if(s==1){h=.007*ns(p*11.)+.010*ns(p*vec3(5.,5.,4.));if(p.y>150.&&p.y<160.&&p.z>2.)h+=.012*ns(p*26.);
    if(p.y<120.){h+=.035*richel(vec3(p.x*1.7,p.y*1.7,p.z*.5));}}
  return h;}
#endif
`;
let tekst;const rugtekst=()=>{if(tekst)return tekst;const c=document.createElement('canvas');c.width=512;c.height=168;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,512,168);x.fillStyle='#fff';x.font='800 118px Archivo,Arial,sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText('POLITIE',256,88,490);tekst=new T.CanvasTexture(c);tekst.anisotropy=4;return tekst};
export function stofje(fijn=false){const m=new T.MeshStandardMaterial({roughness:1,metalness:1});if(fijn)m.defines={...m.defines,FIJN:''};
  const u=m.userData.u={uRand:{value:new T.Color(.1,.12,.2)},uOog:{value:new T.Color(0x3a6a8a)},uTekst:{value:rugtekst()},uBuig:{value:new T.Vector4()},uVlaag:{value:Array.from({length:5},()=>new T.Vector3())},uGelaat:{value:new T.Vector4()}};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,u);
    s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 aC;attribute vec4 aM;varying vec3 vR;varying vec4 vC;varying vec4 vMt;\nuniform vec3 uVlaag[5];uniform vec4 uGelaat;').replace('#include <begin_vertex>',`#include <begin_vertex>\nvR=position*100.;vC=aC;vMt=vec4(aM.xyz,aM.w*255.);
#ifdef FIJN
{float srt=vMt.w,X=abs(vR.x),g=sign(vR.x),Y=vR.y-164.6;vec3 d=vec3(0.);
 if(vR.y>150.&&vR.z>2.&&X<7.5){ // gelaat: x = lach, y = wenkbrauwen op, z = frons, w = ogen toegeknepen
  float mh=exp(-(pow((X-2.9)/1.5,2.)+pow((Y+5.7)/1.7,2.)));d+=uGelaat.x*mh*vec3(.42*g,.62,-.22);
  d+=uGelaat.x*exp(-(pow((X-4.3)/1.8,2.)+pow((Y+2.5)/1.7,2.)))*vec3(.12*g,.38,.42);
  float wb=exp(-pow((Y-3.)/1.5,2.))*smoothstep(4.5,6.5,vR.z);d+=wb*vec3(-.22*g*uGelaat.z*smoothstep(4.,1.,X),.62*uGelaat.y*(1.+.35*g)-.55*uGelaat.z*smoothstep(4.5,1.5,X),.12*uGelaat.z);
  d.y+=uGelaat.w*.30*exp(-(pow((X-3.15)/1.6,2.)+pow((Y+.75)/.6,2.)))*step(srt,2.5);}
 transformed+=d*.01;}
#endif`).replace('#include <skinning_vertex>',`#include <skinning_vertex>
#ifdef FIJN
{float srt=vMt.w,X=abs(vR.x);int i=-1;float w=0.;
 if(srt<.5&&vR.y<90.){i=vR.x>0.?0:1;w=exp(-pow((vR.y-15.)/15.,2.));}
 else if(srt>3.5&&srt<4.5&&vR.y<150.){float a=(X-36.56)*.64-(vR.y-121.23)*.768;if(X+(vR.y-120.)*.3>19.){i=vR.x>0.?2:3;w=.7*exp(-pow((a-9.)/9.,2.));}else{i=4;w=.8*exp(-pow((vR.y-107.)/8.,2.));}}
 if(i>=0){vec3 o=i==0?uVlaag[0]:i==1?uVlaag[1]:i==2?uVlaag[2]:i==3?uVlaag[3]:uVlaag[4];float l=length(o);if(l>1e-5)transformed+=o*w*(.25+.75*max(0.,dot(normalize(objectNormal),o/l)));}}
#endif`);
    s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\n'+GL)
    .replace('#include <color_fragment>',`
      int srt=int(vMt.w+.5);vec3 kl=pow(vC.rgb,vec3(2.2));float ao=vC.a;float px=length(fwidth(vR)),bandR=1.;
            if(srt==3){vec3 d=normalize(vC.rgb*2.-1.);float r=acos(clamp(d.z,-1.,1.));float a=atan(d.y,d.x);
        vec3 wit=mix(vec3(.80,.77,.73),vec3(.62,.32,.27),smoothstep(.75,1.35,r));float iris=smoothstep(.50,.46,r);
        vec3 ir=uOog*(.55+.6*ns(vec3(a*7.,r*5.,1.)))*mix(1.5,.35,smoothstep(.2,.48,r));kl=mix(wit,ir,iris);kl=mix(kl,vec3(.004),smoothstep(.22,.19,r));}
      if(srt==4){float hoek=atan(vR.x,vR.z+1.);bool pet=vR.y>160.;float y0=pet?168.55+(vR.z+.9)*.10:117.5,cel=pet?1.25:3.;float rij=(vR.y-y0)/cel,arm=pet?0.:step(19.2,abs(vR.x)+(vR.y-120.)*.30);
        if(rij>0.&&rij<2.&&arm<.5&&(!pet||length(vec2(vR.x,(vR.z+.9)*.84))<8.8)){float k=mod(floor(rij)+floor(hoek*(pet?5.2:5.1)+40.),2.);kl=k>.5?vec3(.80,.90,.03):vec3(.012,.075,.46);bandR=.3;}
        if(!pet&&vR.z<-4.&&abs(vR.x)<13.&&vR.y>126.&&vR.y<134.5){float a=texture2D(uTekst,vec2(.5-vR.x/26.,(vR.y-126.)/8.5)).r;kl=mix(kl,vec3(.9),a);}}
      diffuseColor.rgb=kl;`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=min(vMt.x,bandR);').replace('#include <metalnessmap_fragment>','float metalnessFactor=vMt.y;')
    .replace('#include <normal_fragment_maps>',`
      
#ifdef FIJN
      float px1=clamp(1.6-px*3.,0.,1.);if(px1>0.&&srt!=2&&srt!=3&&srt<5){float h0=hoog(vR,srt);vec3 dx=dFdx(vR),dy=dFdy(vR),sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition);float hx=(hoog(vR+dx,srt)-h0)*.01,hy=(hoog(vR+dy,srt)-h0)*.01;
        vec3 r1=cross(sy,normal),r2=cross(normal,sx);float det=dot(sx,r1);vec3 gr=sign(det)*(hx*r1+hy*r2);normal=normalize(abs(det)*normal-gr*px1);
        if(srt==4||srt==0)diffuseColor.rgb*=clamp(.86+1.1*h0,.45,1.15);}
#endif
      if(srt==1||srt==0||srt==4){float s=srt==1?7.:9.;float w=clamp(1.-px*s*.9,0.,1.)*(srt==1?.10:.16);if(w>0.){vec3 q=vR*s;normal=normalize(normal+w*(vec3(ns(q),ns(q+31.),ns(q+57.))-.5));}
        if(srt==1)roughnessFactor*=.82+.4*ns(vR*.7);}
      else if(srt==2){float st=ns(vec3(vR.x*5.,vR.y*1.1,vR.z*1.4));diffuseColor.rgb*=.62+.7*st;roughnessFactor=.34+.25*st;}`)
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      if(srt==1)ao=mix(1.,ao,.72);float a2=mix(1.,ao,.65);reflectedLight.directDiffuse*=a2;reflectedLight.directSpecular*=a2;reflectedLight.indirectDiffuse*=ao;reflectedLight.indirectSpecular*=ao*ao;
      float fr=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      if(srt==1){float lum=dot(reflectedLight.directDiffuse,vec3(.33));reflectedLight.directDiffuse+=diffuseColor.rgb*vec3(.20,.05,.02)*sqrt(max(lum,0.))*ao;}
      totalEmissiveRadiance+=uRand*fr*ao*(srt==2?1.4:1.);
`)};
  m.customProgramCacheKey=()=>'billie'+fijn;return m}

// ---------- houding ----------
const D={hip:[0,3],hr:[3,3],to:[6,3],hd:[9,3],aL:[12,8],gL:[20,3],aR:[23,8],gR:[31,3],fL:[34,5],fR:[39,5],mond:[44,1],cl:[45,2]};export const PN=47;
const BASIS={hip:[0,-1.5,0],aL:[.28,-.96,.05,.16,-.94,.3,0,.1],aR:[.28,-.96,.05,.16,-.94,.3,0,.1],gL:[.35,.5,.25],gR:[.35,.5,.25],fL:[12,0,8,.18,0],fR:[-12,0,8,-.18,0]};
// hoeken in radialen, lengtes in cm; armrichtingen met x naar buiten, in borstruimte
export function H(o={}){const p=new Float32Array(PN);for(const k in D){const v=o[k]??BASIS[k];if(v!==undefined)p.set(Array.isArray(v)?v:[v],D[k][0])}return p}
export function meng(a,b,t,uit=new Float32Array(PN)){for(let i=0;i<PN;i++)uit[i]=a[i]+(b[i]-a[i])*t;return uit}
export function spiegel(p){const q=new Float32Array(p);const w=(a,b,n)=>{for(let i=0;i<n;i++){q[a+i]=p[b+i];q[b+i]=p[a+i]}};q[0]=-p[0];for(const b of[3,6,9]){q[b+1]=-p[b+1];q[b+2]=-p[b+2]}w(12,23,8);w(20,31,3);w(34,39,5);w(45,46,1);q[34]*=-1;q[37]*=-1;q[39]*=-1;q[42]*=-1;return q}

const VN=['idx','mid','rin','pin'],HF={L:new V3(.64,-.768,0),R:new V3(-.64,-.768,0)},HN={L:new V3(.768,.64,0),R:new V3(-.768,.64,0)};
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
    this.pak={L:null,R:null};this.knip=0;this.volgKnip=1+Math.random()*4;this.kijk=[0,0];this.lid=0;this.heupRust=this.b.hips.position.clone()}
  zet(p,dt=.016){const b=this.b,R=this.r,wq={};
    b.hips.position.set(this.heupRust.x+p[0]/100,this.heupRust.y+p[1]/100,this.heupRust.z+p[2]/100);
    const e=(uit,i,f=1)=>uit.setFromEuler(eu.set(p[i]*f,p[i+1]*f,p[i+2]*f,'YXZ'));
    e(b.hips.quaternion,3);e(b.spine.quaternion,6,.45);e(b.chest.quaternion,6,.55);e(b.neck.quaternion,9,.4);e(b.head.quaternion,9,.6);
    b.jaw.rotation.set(p[44],0,0);
    const hq=b.hips.quaternion,cq=q3.copy(hq).multiply(b.spine.quaternion).multiply(b.chest.quaternion).clone();
    // benen
    const doel={};for(const S of 'LR'){const i=S==='L'?34:39,r=R[S],pi=p[i+4];const fq=q().setFromEuler(eu.set(pi,p[i+3],0,'YXZ'));const an=(pi>=0?r.ab:r.ah).clone().applyQuaternion(fq);an.x+=p[i]/100;an.y+=p[i+1]/100;an.z+=(p[i+2]-(pi>=0?0:12.5))/100;doel[S]={fq,an}}
    for(let k=0;k<2;k++)for(const S of 'LR'){const r=R[S],h=t1.copy(b['thi'+S].position).applyQuaternion(hq).add(b.hips.position),an=doel[S].an,L=(r.th.length()+r.sh.length())*.997;const hz=(h.x-an.x)**2+(h.z-an.z)**2;const mh=Math.sqrt(Math.max(.01,L*L-hz));if(p[(S==='L'?34:39)+1]<20&&h.y-an.y>mh)b.hips.position.y-=h.y-an.y-mh}
    for(const S of 'LR'){const s=S==='L'?1:-1,i=S==='L'?12:23,r=R[S],gp=this.pak[S],gw=gp?gp.w:0;
      const u=t1.set(p[i]*s,p[i+1],p[i+2]).normalize(),f=t2.set(p[i+3]*s,p[i+4],p[i+5]).normalize();
      // schouder doet mee
      const op=Math.max(0,u.y+.25)*.42+p[S==='L'?45:46],vo=Math.max(-.5,u.z)*.22;b['cla'+S].quaternion.setFromEuler(eu.set(0,-vo*s-(u.x*s<0?.18*s:0),op*s));
      const cl=q1.copy(b['cla'+S].quaternion);
      if(gw>.001){const doelp=gp.p.clone();if(gp.heup)doelp.applyQuaternion(hq).add(b.hips.position);const sp=this.schouder(S,hq,cq),D=doelp.sub(sp).applyQuaternion(cq.clone().invert()),A=r.up.length(),C=r.fo.length(),l=Math.min(D.length(),(A+C)*.995);D.normalize();const pool=t4.set(.9*s,-.25,-.45);pool.addScaledVector(D,-pool.dot(D)).normalize();
        const co=(A*A+l*l-C*C)/(2*A*l),si=Math.sqrt(Math.max(0,1-co*co));const U=D.clone().multiplyScalar(co).addScaledVector(pool,si),F=D.clone().multiplyScalar(l).addScaledVector(U,-A).normalize();u.lerp(U,gw).normalize();f.lerp(F,gw).normalize()}
      t3.copy(f).addScaledVector(u,-f.dot(u));t3.addScaledVector(t4.set(0,.25,1),.12);
      const wu=richt(q(),r.up,Z,u,t3);b['arm'+S].quaternion.copy(cl.clone().invert()).multiply(wu);
      const sn=1-Math.abs(u.dot(f));t3.copy(u).multiplyScalar(-Math.min(1,sn*2.5)).addScaledVector(t4.set(0,.3,1),.25+.6*(1-Math.min(1,sn*2.5)));
      const wf=richt(q(),r.fo,Z,f,t3);q2.setFromAxisAngle(t4.copy(f),p[i+6]*s*.55);wf.premultiply(q2);b['fore'+S].quaternion.copy(wu.invert()).multiply(wf);
      const as=t4.copy(r.fo).normalize();b['hand'+S].quaternion.setFromAxisAngle(as,p[i+6]*s*.45).multiply(q2.setFromAxisAngle(Z,-p[i+7]*s));
      const g=S==='L'?20:31;VN.forEach((n,j)=>{const c=(j?p[g+1]*(.92+.09*j)+.03*(j-1):p[g]);for(const [k,m] of[['a',1.12],['b',1.45],['c',.8]])b[n+k+S].quaternion.setFromAxisAngle(Z,-c*s*m)});
      b['thua'+S].quaternion.setFromAxisAngle(Z,-p[g+2]*s*.62).multiply(q2.setFromAxisAngle(as,p[g+2]*s*.45));b['thub'+S].quaternion.setFromAxisAngle(Z,-p[g+2]*s*.7);
      // hand die echt iets vastpakt: vaste plek en richting in de ruimte van het figuur
      if(gw>.001){const Qh=richt(q(),HF[S],HN[S],gp.f,gp.n);if(gp.heup)Qh.premultiply(hq);const na=cq.clone().multiply(b['cla'+S].quaternion).multiply(b['arm'+S].quaternion).multiply(b['fore'+S].quaternion).invert().multiply(Qh);b['hand'+S].quaternion.slerp(na,gw)}}
    for(const S of 'LR'){const s=S==='L'?1:-1,r=R[S],h=t1.copy(b['thi'+S].position).applyQuaternion(hq).add(b.hips.position);const an=doel[S].an,A=r.th.length(),C=r.sh.length();
      const d=t2.copy(an).sub(h);let l=Math.min(d.length(),(A+C)*.9995);d.normalize();const yaw=p[(S==='L'?34:39)+3];
      const pool=t3.set(Math.sin(yaw)+.12*s,0,Math.cos(yaw)).addScaledVector(Z.clone().applyQuaternion(hq),.6);pool.addScaledVector(d,-pool.dot(d)).normalize();
      const co=(A*A+l*l-C*C)/(2*A*l),si=Math.sqrt(Math.max(0,1-co*co));const dt2=d.clone().multiplyScalar(co).addScaledVector(pool,si);const kn=h.clone().addScaledVector(dt2,A);const ds=an.clone().sub(kn);
      const wt=richt(q(),r.th,Z,dt2,pool);b['thi'+S].quaternion.copy(hq).invert().multiply(wt);const ws=richt(q(),r.sh,Z,ds,pool);b['shin'+S].quaternion.copy(wt.invert()).multiply(ws);
      b['foot'+S].quaternion.copy(ws.invert()).multiply(doel[S].fq);const pi=p[(S==='L'?34:39)+4];b['toe'+S].quaternion.setFromAxisAngle(X,-Math.max(0,pi)*.92)}
    // ogen en knipperen
    this.volgKnip-=dt;if(this.volgKnip<0){this.knip=1;this.volgKnip=1.8+Math.random()*4}this.knip=Math.max(0,this.knip-dt*6.5);
    const kn=Math.max(Math.sin(Math.PI*this.knip),this.lid);for(const S of 'LR'){b['eye'+S].rotation.set(-this.kijk[1],this.kijk[0],0);b['lid'+S].rotation.set(kn*1.0-.05-this.kijk[1]*.5,0,0)}
    this.o.updateMatrixWorld(true)}
  schouder(S,hq,cq){const b=this.b,sq=hq.clone().multiply(b.spine.quaternion);return b.spine.position.clone().applyQuaternion(hq).add(b.hips.position).add(b.chest.position.clone().applyQuaternion(sq)).add(b['cla'+S].position.clone().applyQuaternion(cq)).add(b['arm'+S].position.clone().applyQuaternion(b['cla'+S].quaternion).applyQuaternion(cq))}
  // stof loopt achter op het lijf: veer per broekspijp, mouw en jaspand; plus buiging voor de plooien
  waai(dt){const b=this.b,u=this.mat.userData.u;const P=[['shinL','footL',.8],['shinR','footR',.8],['foreL','handL',.4],['foreR','handR',.4],['hips','spine',1]];this.vl??=P.map(()=>null);const inv=this.o.getWorldQuaternion(new Q4()).invert();
    P.forEach(([a,c,f],i)=>{const p=b[a].getWorldPosition(v()).lerp(b[c].getWorldPosition(v()),f);const s=this.vl[i]??={q:p.clone(),v:v()};const w=[34,34,38,38,42][i];for(let k=0;k<3;k++){s.v.addScaledVector(t4.copy(p).sub(s.q),w*w*dt/3);s.v.multiplyScalar(Math.exp(-w*.5*dt/3));s.q.addScaledVector(s.v,dt/3)}
      const o=u.uVlaag.value[i].copy(s.q).sub(p);const l=o.length(),m=i<2?.034:.022;if(l>.5)s.q.copy(p);if(l>1e-6)o.multiplyScalar(m*Math.tanh(l/m)/l);o.applyQuaternion(inv)});
    u.uBuig.value.set(...['foreL','foreR','shinL','shinR'].map(n=>Math.min(1,.12+3.2*(1-b[n].quaternion.w))))}
  weg(){this.mesh.skeleton.dispose();this.mat.dispose()}
}

