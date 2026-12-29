// De bh die uit de zaal op het podium vliegt: een lapje stof van losse punten met draden ertussen (verlet).
import * as T from './drie.js';
const {sin,cos,PI,max,min,abs,sqrt,hypot}=Math;
const KO=57,RI=9,ST=17,H=1/120,G=9.81,IT=9;
export class Bh{
  constructor(){const P=[],C=[],F=[],kl=[],id=(i,j)=>i*RI+j,roze=new T.Color(0xff3f86),zwart=new T.Color(0x17070f);
    for(let i=0;i<KO;i++){const u=(i/(KO-1)-.5)*66,d=(abs(u)-9)/8.3,cup=max(0,1-d*d),wing=max(0,(abs(u)-17)/16);const top=4.2+9.5*cup**.62-1.6*wing,onder=-2.6*cup;
      for(let j=0;j<RI;j++){const y=onder+(top-onder)*j/(RI-1),b=1-d*d-((y-3.6)/8.4)**2;P.push(u*.96,y,6.6*sqrt(max(0,b)));const rand=j===0||j===RI-1||(cup===0&&j===RI-2);const c=rand?zwart:roze;kl.push(c.r,c.g,c.b)}}
    const link=(a,b,s=1)=>C.push([a,b,hypot(P[a*3]-P[b*3],P[a*3+1]-P[b*3+1],P[a*3+2]-P[b*3+2]),s]);
    for(let i=0;i<KO;i++)for(let j=0;j<RI;j++){if(j<RI-1)link(id(i,j),id(i,j+1));if(i<KO-1){link(id(i,j),id(i+1,j));if(j<RI-1){link(id(i,j),id(i+1,j+1),.7);link(id(i+1,j),id(i,j+1),.7);F.push(id(i,j),id(i+1,j),id(i+1,j+1),id(i,j),id(i+1,j+1),id(i,j+1))}}
      if(j<RI-2)link(id(i,j),id(i,j+2),.5);if(i<KO-2)link(id(i,j),id(i+2,j),.12);if(i<KO-5&&abs(i-28)<17)link(id(i,j),id(i+5,j),.10);if(j<RI-5)link(id(i,j),id(i,j+5),.35)}
    // bandjes
    this.band=[];this.sb=C.length;for(const s of[-1,1]){const b=P.length/3,i0=Math.round((s*10.2/66+.5)*(KO-1)),i1=Math.round((s*27/66+.5)*(KO-1)),a=id(i0,RI-1),e=id(i1,RI-1);
      for(let k=0;k<ST;k++){const f=k/(ST-1),x=P[a*3]+(P[e*3]-P[a*3])*f,y=P[a*3+1]+(P[e*3+1]-P[a*3+1])*f+15*sin(PI*f),z=P[a*3+2]*(1-f)+1.2*sin(PI*f);P.push(x-.55,y,z,x+.55,y+.02,z);kl.push(zwart.r,zwart.g,zwart.b,zwart.r,zwart.g,zwart.b)}
      for(let k=0;k<ST;k++){const q=b+k*2;link(q,q+1);if(k<ST-1){link(q,q+2);link(q+1,q+3);link(q,q+3,.7);link(q+1,q+2,.7);F.push(q,q+1,q+3,q,q+3,q+2)}if(k<ST-2){link(q,q+4,.08);link(q+1,q+5,.08)}}
      link(b,a);link(b+1,a);link(b,id(i0,RI-2));const l=b+(ST-1)*2;link(l,e);link(l+1,e);this.band.push(b+(ST-1)&~1)}
    this.n=P.length/3;this.p=Float32Array.from(P,v=>v/100);this.ca=Uint16Array.from(C,c=>c[0]*3);this.cb=Uint16Array.from(C,c=>c[1]*3);this.cl=Float32Array.from(C,c=>c[2]/100);this.cs=Float32Array.from(C,c=>c[3]*.5);this.rust=this.p.slice();this.o=this.p.slice();
    const g=this.g=new T.BufferGeometry();this.pa=new T.BufferAttribute(new Float32Array(this.n*3),3);g.setAttribute('position',this.pa);g.setAttribute('color',new T.Float32BufferAttribute(kl,3));g.setIndex(F);g.boundingSphere=new T.Sphere(new T.Vector3(),50);
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.42,metalness:.05});
    // glans van satijn en een kantpatroon langs de randen
    m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 rust;varying vec3 vQ;').replace('#include <begin_vertex>','#include <begin_vertex>\nvQ=rust;');
      s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vQ;').replace('#include <color_fragment>',`#include <color_fragment>
      {vec2 q=vQ.xy*100.;float a=min(length(fract(q*vec2(.55,.55))-.5),length(fract(q*.55+.5)-.5));float k=smoothstep(.30,.24,a)*smoothstep(.10,.15,a);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*.55,k*.8);}`)};
    g.setAttribute('rust',new T.BufferAttribute(this.rust,3));this.o3=new T.Mesh(g,m);this.o3.frustumCulled=false;this.o3.castShadow=this.o3.receiveShadow=true;this.o3.visible=false;this.fase='uit';this.rest=0;this.vast=null}
  // gooi van a naar b (meters) in T seconden
  gooi(a,b,duur){this.fase='vlucht';this.t=0;this.rest=0;this.vast=null;this.a=a.clone();this.duur=duur;this.v=b.clone().sub(a).divideScalar(duur);this.v.y+=.5*G*duur;this.geland=false;this.stil=0;this.o3.visible=true;
    const R=new T.Matrix4().makeRotationFromEuler(new T.Euler(.9,.5,1.9)),w=new T.Vector3(3.8,1.6,5.2),q=new T.Vector3(),d=new T.Vector3(),z=new T.Vector3();for(let i=0;i<this.n;i++)z.add(q.fromArray(this.rust,i*3));z.divideScalar(this.n);
    for(let i=0;i<this.n;i++){q.fromArray(this.rust,i*3).sub(z);q.x*=.94;q.applyMatrix4(R);d.crossVectors(w,q).add(this.v).multiplyScalar(H);q.add(a);q.toArray(this.p,i*3);q.sub(d).toArray(this.o,i*3)}}
  pak(i){this.vast={i,k:0}}
  punt(i,uit=new T.Vector3()){return uit.fromArray(this.p,i*3)}
  // een keer per beeld; loopt het toestel achter, dan halen we hooguit een paar stapjes in. Ligt hij stil, dan kost hij niets
  stap(dt,hand){if(this.fase==='uit'||(this.stil>.25&&!this.vast))return;this.rest=min(this.rest+dt,8*H);while(this.rest>=H){this.rest-=H;this.tik(hand)}
    if(this.geland&&!this.vast){let v=0;for(let i=0;i<this.p.length;i++)v=max(v,abs(this.p[i]-this.o[i]));this.stil=v<2.5e-4||this.t>this.duur+1.2?this.stil+dt:0}this.pa.array.set(this.p);this.pa.needsUpdate=true;this.g.computeVertexNormals()}
  // draden van a tot b weer op lengte trekken; alleen = alleen wat te lang is
  trek(a,b,alleen){const {p,ca,cb,cl,cs}=this;for(let q=a;q<b;q++){const i=ca[q],j=cb[q],l=cl[q],x=p[j]-p[i],y=p[j+1]-p[i+1],z=p[j+2]-p[i+2],d=sqrt(x*x+y*y+z*z)||1e-6;if(alleen&&d<l)continue;const f=(d-l)/d*(alleen?.5:cs[q]);p[i]+=x*f;p[i+1]+=y*f;p[i+2]+=z*f;p[j]-=x*f;p[j+1]-=y*f;p[j+2]-=z*f}}
  tik(hand){const {p,o,n}=this;this.t+=H;const lucht=1-H*(this.geland?(this.vast?4.5:.8):.25);
    for(let i=0;i<n;i++){const k=i*3;for(let c=0;c<3;c++){const v=(p[k+c]-o[k+c])*lucht;o[k+c]=p[k+c];p[k+c]+=v}p[k+1]-=G*H*H}
    const los=this.vast&&hand,N=this.cl.length,sb=this.sb;
    for(let r=0;r<IT;r++){this.trek(0,N,false);if(los){this.klem(hand);this.trek(sb,N,true);this.trek(sb,N,true);this.klem(hand)}}
    for(let i=0;i<n;i++){const k=i*3,y0=.005+.006*((i*7919%13)/13);if(p[k+1]<y0&&hypot(p[k],p[k+2])<2.13){if(!this.geland){this.geland=true;this.fase='ligt'}p[k+1]=y0;const w=.42;o[k]+=(p[k]-o[k])*w;o[k+2]+=(p[k+2]-o[k+2])*w;o[k+1]=y0+(o[k+1]-y0)*.2}}
    if(!this.geland){let x=0,y=0,z=0;for(let i=0;i<n;i++){x+=p[i*3];y+=p[i*3+1];z+=p[i*3+2]}const t=this.t,X=this.a.x+this.v.x*t-x/n,Y=this.a.y+this.v.y*t-.5*G*t*t-y/n,Z=this.a.z+this.v.z*t-z/n;for(let i=0;i<n;i++){const k=i*3;p[k]+=X;o[k]+=X;p[k+1]+=Y;o[k+1]+=Y;p[k+2]+=Z;o[k+2]+=Z}}
    if(this.vast)this.vast.k=min(1,this.vast.k+H*7)}
  klem(h){const {i,k}=this.vast;for(const q of[i,i+1,i+2,i+3]){const j=q*3,s=q<i+2?-1:1;for(let c=0;c<3;c++){const d=h.getComponent(c)+(c===1?s*.004:0);this.p[j+c]+=(d-this.p[j+c])*k}}}
  weg(){this.fase='uit';this.vast=null;this.o3.visible=false}
}
