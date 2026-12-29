// De solo in de spotlight: losse moves in eigen volgorde en maat, met gewicht, voeten die echt staan en naveren.
import {Vector3 as V} from './drie.js';
import {H,PN,spiegel} from './figuur.js';import {glij,GLIJ,zacht} from './dans.js';import {TEL} from './geluid.js';
const {sin,cos,PI,abs,max,min,exp,hypot,tanh,atan2}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const stoot=(t,b,op=.2,neer=.45)=>t<b-op||t>b+neer?0:t<b?ss(b-op,b,t):1-ss(b,b+neer,t);
// ---- tijden in tellen ----
export const LANG=31;
export const T={greep:.9,schop:4.6,zij:6.4,zijEind:9.4,tenen:10,tenenEind:12.4,draai:13,draaiEind:15,glij:15.4,glijEind:19.9,hang:20.5,hangEind:23.5,worp:21.75,land:23.5,loop:25,hurk:26.3,pak:27.2,op:27.45,kijk:29.7};
export const BHPLEK=new V(-.13,.1,.2);
// ---- houdingen ----
const STA=H({hip:[3,-4,0],hr:[0,-.1,.05],to:[.06,.05,-.06],hd:[.42,0,.05],aL:[.38,-.92,.06,.1,-.95,.25,0,0],aR:[.42,-.9,.05,.1,-.93,.3,0,0],fL:[17,0,8,.35,0],fR:[-17,0,4,-.35,0]});
const GREEP=t=>{const k=max(stoot(t,1.75),stoot(t,2.75),stoot(t,3.5,.2,.28),stoot(t,3.95,.18,.3));return H({hip:[0,-13+5*k,-5+15*k],hr:[.10-.34*k,.10,0],to:[.20-.02*k,.05,.05],hd:[-.02-.24*k,-.16,.06],aR:[.35,-.85,.35,-.3,-.7,.6,.3,.2],gR:[.34,.38,.35],aL:[.88,-.18-.10*k,.12,.42,.30+.25*k,.80-.3*k,.3,-.3+.25*k],gL:[.18,.26,.2],fL:[20,0,8,.42,.10*k],fR:[-20,0,5,-.42,.10*k],mond:.03+.12*k})};
const KNIEOP=H({hip:[-10,-3,-1],hr:[-.08,.12,-.07],to:[.14,-.18,.08],hd:[-.02,.1,0],aL:[.6,-.7,-.3,.35,-.5,.75,0,.2],aR:[.6,-.55,.45,-.1,.25,.95,0,0],gL:[.6,.7,.5],gR:[.6,.7,.5],fL:[10,44,26,.05,.55],fR:[-11,0,3,-.42,0]});
const SCHOP=H({hip:[-11,-2,-9],hr:[-.32,.26,-.12],to:[-.06,-.5,.12],hd:[.18,.2,0],aL:[.75,-.45,-.5,.45,-.35,.75,0,.2],aR:[.62,-.05,.80,.05,.2,.97,0,0],gL:[.6,.7,.5],gR:[.6,.7,.5],fL:[10,74,83,.05,.25],fR:[-12,0,3,-.45,.10],mond:.10});
const NEER=H({hip:[4,-10,4],hr:[.05,-.05,.04],to:[.10,.12,-.08],hd:[-.08,.1,0],aL:[.6,-.75,.1,.2,-.6,.75,0,.1],aR:[.6,-.75,-.1,.2,-.6,.75,0,.1],gL:[.35,.5,.3],gR:[.35,.5,.3],fL:[14,0,15,.3,0],fR:[-15,0,-2,-.4,.3]});
const ZIJ=16,zijglij=f=>{const h=Math.floor(f+1e-6),x=min(1,f-h),dicht=h%2===0,e=.7*x+.3*zacht(x),u=H();const voor=dicht?23-16*x:7+16*e,achter=dicht?-23+16*e:-7-16*x,op=.72*ss(0,.15,x)*(1-ss(.85,1,x));
  u[34]=voor;u[36]=8;u[37]=.25;u[38]=dicht?op:0;u[39]=achter;u[41]=8;u[42]=-.25;u[43]=dicht?0:op;const z=(dicht?1:-1)*cos(PI*x);u[0]=z*3;u[1]=-7+1.4*sin(PI*x);u[4]=.12;u[5]=z*.06;u[6]=.07;u[8]=-z*.11;u[10]=.55;u[11]=z*.05;
  u.set([.75,-.55+.14*z,.25,.8,-.1-.3*z,.45,0,-.25],12);u.set([.75,-.55-.14*z,.2,.7,-.35+.3*z,.45,0,-.25],23);u.set([.14,.22,.1],20);u.set([.14,.22,.1],31);return u};
const TENEN=t=>{const k=max(stoot(t,10.9,.25,.5),stoot(t,11.7,.25,.5)),w=sin(t*4.1)*.6+sin(t*6.7+1)*.4;return H({hip:[.7*w,1+1.2*k,1+6*k],hr:[-.05-.20*k,.05,.012*w],to:[-.12+.04*k,-.10,-.02*w],hd:[.30-.55*ss(10.6,11.1,t),-.18,-.08],aR:[.35,-.85,.35,-.3,-.7,.6,.3,.2],gR:[.34,.40,.35],aL:[.72,.62,.02,.12,.97,.12,.2,-.15+.1*w],gL:[.05,.10,.05],fL:[7.5,0,10,.14,1.15],fR:[-7.5,0,8,-.14,1.15],mond:.03+.1*k})};
const AANZET=H({hip:[2,-13,-1],hr:[.08,-.25,0],to:[.08,-.45,0],hd:[0,.75,0],aL:[.3,-.35,.9,-.75,-.05,.6,.2,.1],aR:[.95,-.2,-.25,.75,-.1,.5,0,-.2],gL:[.2,.3,.2],gR:[.2,.3,.2],fL:[1,0,1,.2,0],fR:[-24,0,-9,-.6,.45]});
const DRAAI=t=>{const o=1-ss(13.05,13.5,t)*(1-ss(14.55,15,t));return H({hip:[0,2.5,-7],to:[-.02,.12*(1-o)-.1*o,0],hd:[-.05,.25,0],aL:[mix(.35,.85,o),mix(-.72,-.3,o),.55,mix(-.88,.4,o),.32,.4,.3,.2],aR:[mix(.35,.85,o),mix(-.76,-.3,o),.5,mix(-.84,.4,o),.42,.35,.3,.2],gL:[.6,.7,.5],gR:[.6,.7,.5],fL:[0,0,0,0,.72],fR:[-5,20-14*ss(14.7,15,t),-4,-.5,1.0]})};
const hangt=t=>.90*ss(20.5,21.7,t)*(1-ss(22.5,23.45,t))+.010*sin(t*21)*ss(21.4,21.8,t)*(1-ss(22.4,22.7,t));
const HANG=t=>{const h=hangt(t);return H({hip:[0,-2-90*(1-cos(h)),2+90*sin(h)],hr:[h,0,0],to:[-.05-.05*h,0,0],hd:[-.42*h,0,0],aL:[.18,-.97,-.16*h,.12,-.97,.12-.1*h,0,-.25],aR:[.18,-.97,-.16*h,.12,-.97,.12-.1*h,0,-.25],gL:[.16,.24,.2],gR:[.16,.24,.2],fL:[9,0,8,.1,0],fR:[-9,0,8,-.1,0]})};
const ZIE=H({hip:[-2,-4,-4],hr:[.02,.05,-.02],to:[.10,.05,.03],hd:[.42,-.18,.10],aL:[.55,-.82,.1,.35,-.72,.6,.2,-.2],aR:[.55,-.82,.1,.35,-.72,.6,.2,-.2],gL:[.12,.2,.1],gR:[.12,.2,.1],fL:[10,0,12,.2,0],fR:[-12,0,-4,-.25,.2],mond:.16});
const LOOP=t=>{const z=sin((t-25)*PI*1.6);return H({hip:[0,-4,2],to:[.12,.10*z,0],hd:[.40,0,0],aL:[.32,-.92,-.25*z,.1,-.88,.35-.15*z,0,0],aR:[.32,-.92,.25*z,.1,-.88,.35+.15*z,0,0],gL:[.3,.42,.25],gR:[.3,.42,.25],fL:[8,0,9,.12,0],fR:[-8,0,7,-.12,0],mond:.04})};
const HURK=t=>H({hip:[-1,-47,-6],hr:[.30,.10,0],to:[.52,.12,.05],hd:[-.12,-.15,0],aL:[.55,-.55,.6,-.2,-.5,.8,0,.2],aR:[.3,-.75,.6,.1,-.85,.5,0,0],gL:[.25,.35,.25],gR:[.12,.16,.05].map((v,i)=>mix(v,[.42,.62,.42][i],ss(T.pak-.1,T.pak+.2,t))),fL:[15,0,19,.35,0],fR:[-11,0,-9,-.2,.95],mond:.03});
const HOUD=t=>{const n=ss(29.6,30.05,t),d=max(0,t-LANG),b=.5-.5*cos(d*PI),s=sin(d*PI*.5);return H({hip:[-5+2*s,-3-1.5*b,0],hr:[0,-.08,-.07],to:[-.05,.10,.07+.03*s],hd:[-.10+.10*n+.04*b,mix(-.55,.12,n),mix(.10,-.13,n)],aL:[.72,-.68,-.22,-.30,-.70,.42,-.3,.6],gL:[.45,.6,.4],aR:[.50,-.42,.72,.42,.72,.58,.15,.35],gR:[.42,.62,.42],fL:[17,0,9,.4,0],fR:[-14,0,5,-.35,0],mond:.03+.05*n})};
// ---- rooster: begin, duur, houding, vrije voeten (die volgen de houding precies in plaats van te blijven staan) ----
const R=[];const k=(t,d,p,vL=0,vR=0,e=zacht)=>R.push({t,d,p:typeof p==='function'?p:()=>p,vL,vR,e});
k(-1,.1,STA);k(.35,.6,GREEP);k(4.1,.32,KNIEOP,1);k(4.42,.24,SCHOP,1);k(4.95,.28,KNIEOP,1);k(5.25,.38,NEER,1);k(5.8,.5,()=>zijglij(0));
k(T.zij,.01,t=>zijglij(cl((t-T.zij)/3)*6-1e-4),1,1);k(T.zijEind,.6,TENEN);k(T.tenenEind,.55,AANZET);k(T.draai,.28,DRAAI,1,1);k(T.draaiEind-.05,.35,()=>glij(0));
k(T.glij,.05,t=>glij(cl((t-T.glij)/4.5)*5-1e-4),1,1);k(T.glijEind,.5,HANG);k(T.hangEind,.5,ZIE);k(T.loop,.4,LOOP);k(T.hurk,.85,HURK);k(T.op,2,HOUD);
const XE=T.zijEind,X1=6*ZIJ/100,X2=X1-5*GLIJ/100,X3=-.52;
const xOp=t=>t<T.zij?0:t<XE?X1*(t-T.zij)/3:t<T.glij?X1:t<T.glijEind?mix(X1,X2,(t-T.glij)/4.5):t<T.loop?X2:mix(X2,X3,ss(T.loop,T.hurk+.1,t));
// draaisnelheid: hard aanzetten, armen in, afremmen en een tikje doorschieten
const RT=6*PI+PI/2;const tol=(()=>{const N=200,a=[0];let s=0;for(let i=0;i<N;i++){const f=(i+.5)/N;s+=ss(0,.16,f)*(1-ss(.70,1,f));a.push(s)}return f=>{f=cl(f)*N;const i=min(N-1,f|0);return (a[i]+(a[i+1]-a[i])*(f-i))/s}})();
const ryOp=t=>t<12.4?0:t<T.draai?-.45*ss(12.45,T.draai,t):t<T.draaiEind?mix(-.45,RT+.10,tol((t-T.draai)/2)):t<24?RT+.10*(1-ss(T.draaiEind,T.draaiEind+.45,t)):t<T.op+.1?mix(RT,RT-.50,ss(23.8,24.6,t)):mix(RT-.50,RT-1.27,ss(T.op+.2,T.op+1.3,t));
const LEEG=new Float32Array(PN);
function doel(t){let i=R.length-1;while(i>0&&R[i].t>t)i--;const b=R[i],a=R[max(0,i-1)],f=cl((t-b.t)/b.d),e=b.e(f),B=b.p(t),u=new Float32Array(B);if(f<1){const A=a.p(min(t,b.t+.02));for(let q=0;q<PN;q++){if(q>=34&&q<44&&q!==38&&q!==43&&!(q<39?b.vL:b.vR))continue;u[q]=A[q]+(B[q]-A[q])*e}}
  return {u,x:xOp(t),ry:ryOp(t),v:[b.vL,b.vR]}}
// veerkracht per deel van het lijf (Hz) en demping
const VE=new Float32Array(PN),DE=new Float32Array(PN);for(let i=0;i<PN;i++){VE[i]=i<3?0:i<6?6:i<9?5.2:i<12?4.4:i<20||(i>=23&&i<31)?((i-(i<20?12:23))<3?4.6:(i-(i<20?12:23))<6?3.9:4.6):i<34?5.5:i===44?7:0;DE[i]=i<9?.72:i<12?.62:.56}
export class Solo{
  constructor(f,bh){this.f=f;this.bh=bh;this.opnieuw()}
  opnieuw(){this.t=0;const d=doel(0);this.y=new Float32Array(d.u);this.dy=new Float32Array(PN);this.vt=[0,1].map(i=>this.plek(d,i));this.gx=0;this.gz=0;this.vx=0;this.x0=d.x;this.g=new Float32Array(4);this.oog=[0,0];this.pakR=0;this.bh.weg();this.gegooid=false;this.f.pak={L:null,R:null};this.hand=new V()}
  plek(d,i){const u=d.u,q=34+i*5,c=cos(d.ry),s=sin(d.ry);return {X:d.x*100+u[q]*c+u[q+2]*s,Z:-u[q]*s+u[q+2]*c,Y:d.ry+u[q+3],k:1,l:0,p:0}}
  // tel: plek in de muziek; cam: waar het publiek zit
  stap(tel,cam){let r=(tel-this.t)*TEL;if(r<=0){this.een(1e-4,cam);return}
    // grote achterstand (haperend toestel) niet stap voor stap inhalen: dan kost inhalen meer tijd dan er verstrijkt en loopt alles vast
    const heel=r;if(r>.24){this.t=tel-.24/TEL;this.x0=doel(this.t).x;r=.24}const n=Math.ceil(r/.02);r/=n;for(let i=0;i<n;i++){this.t+=r/TEL;this.een(r,cam)}this.t=tel;
    const bh=this.bh;if(bh.fase!=='uit'){const f=this.f;f.b.idxcR.getWorldPosition(this.hand).lerp(f.b.thubR.getWorldPosition(new V()),.45);if(tel>=T.pak&&!bh.vast)bh.pak(bh.band[0]);bh.stap(heel,this.hand)}}
  een(dt,cam){const t=this.t,d=doel(t),u=d.u,f=this.f,bh=this.bh;
    // ---- voeten ----
    const vx=(d.x-this.x0)/dt;this.x0=d.x;const ax=(vx-this.vx)/dt;this.vx=mix(this.vx,vx,min(1,dt*30));let sx=0,sz=0,sg=0;
    const c=cos(d.ry),s=sin(d.ry);
    for(let i=0;i<2;i++){const q=34+i*5,w=this.vt[i],a=this.vt[1-i],D=this.plek(d,i);
      if(d.v[i]){Object.assign(w,D)}
      else{D.X+=this.vx*14;while(D.Y-w.Y>PI)w.Y+=2*PI;while(D.Y-w.Y<-PI)w.Y-=2*PI;const e=hypot(D.X-w.X,D.Z-w.Z)+abs(D.Y-w.Y)*13;
        if(w.k>=1&&e>2.2&&(a.k>=.72||d.v[1-i])&&!(a.k>=1&&!d.v[1-i]&&this.fout(d,1-i)>e+.5)){w.k=0;w.fX=w.X;w.fZ=w.Z;w.fY=w.Y;w.e=e;w.T=.19+min(.10,e*.0022)}
        if(w.k<1){w.k=min(1,w.k+dt/w.T);const z=zacht(w.k),b=sin(PI*w.k);w.X=mix(w.fX,D.X,z);w.Z=mix(w.fZ,D.Z,z);w.Y=mix(w.fY,D.Y,z);w.l=b*min(9,1.6+.2*w.e);w.p=.55*sin(PI*min(1,w.k*1.35))*min(1,w.e/22)-.16*ss(.6,.85,w.k)*(1-ss(.88,1,w.k))*min(1,w.e/22)}else{w.l=0;w.p=0}
        const X=w.X-d.x*100,Z=w.Z;u[q]=X*c-Z*s;u[q+2]=X*s+Z*c;u[q+3]=w.Y-d.ry;u[q+1]+=w.l;u[q+4]+=w.p}
      const g=1-ss(1,9,u[q+1]);sx+=u[q]*g;sz+=u[q+2]*g;sg+=g}
    // gewicht boven de voet die draagt
    if(sg>.01){const wx=(sx/sg-(u[34]+u[39])/2)*.42*(d.v[0]||d.v[1]?0:1),wz=(sz/sg-(u[36]+u[41])/2)*.25*(d.v[0]||d.v[1]?0:1),e=1-exp(-dt*13);this.gx+=(wx-this.gx)*e;this.gz+=(wz-this.gz)*e}u[0]+=this.gx;u[2]+=this.gz;
    if(!d.v[0]&&!d.v[1])u[1]-=.9*(1-abs(2*((t*.5)%1)-1))*(t<9||t>28?1:0);
    // ---- naveren, ademen, traagheid ----
    const av=ax*s,az=-ax*c;u[6]-=.05*tanh(av*.10);u[8]+=.05*tanh(az*.10);u[6]+=.012*sin(t*1.9);u[13]+=.012*sin(t*1.9+.6);u[24]+=.012*sin(t*1.9+.9);
    const y=this.y,dy=this.dy;for(let i=3;i<PN;i++){if(!VE[i]){y[i]=u[i];continue}const w=2*PI*VE[i];dy[i]+=((u[i]-y[i])*w*w-dy[i]*2*DE[i]*w)*dt;y[i]+=dy[i]*dt;u[i]=y[i]}
    // ---- handen die iets vastpakken ----
    const o=f.o;o.position.set(d.x,0,0);o.rotation.y=d.ry;
    const kruis=max(ss(.45,.95,t)*(1-ss(4.0,4.25,t)),ss(9.5,10,t)*(1-ss(12.4,12.75,t)));
    const raap=ss(26.35,27.1,t)*(1-ss(T.pak+.15,T.op+.5,t));f.pak.R=null;
    if(kruis>0)f.pak.R={w:kruis,heup:true,p:new V(-.026,-.055,.150),f:new V(.20,-.95,-.22),n:new V(-.10,.16,1)};
    else if(raap>0&&bh.fase!=='uit'){const n=bh.punt(bh.band[0]).add(new V(0,.02,0));const g=n.sub(o.position),X=g.x*c-g.z*s,Z=g.x*s+g.z*c;const F=new V(.12,-.80,.58).normalize();f.pak.R={w:raap,p:new V(X,g.y,Z).addScaledVector(F,-.135),f:F,n:new V(-.35,.5,.6)}}
    f.zet(u,dt);
    // ---- gezicht en ogen ----
    const G=[0,0,0,0];const st=max(stoot(t,1.75),stoot(t,2.75),stoot(t,3.95),stoot(t,4.62,.2,.4));G[2]=.8*st+.7*ss(13,13.2,t)*(1-ss(14.8,15.2,t));G[3]=.7*st+.6*ss(20.6,21.2,t)*(1-ss(22.4,23,t));G[0]=.35+.5*ss(10.9,11.3,t)*(1-ss(12.2,12.6,t));
    G[1]=.9*ss(T.land-.1,T.land+.2,t)*(1-ss(25.6,26.2,t))+1.0*ss(T.kijk,T.kijk+.3,t);G[0]+=.75*ss(T.kijk+.1,T.kijk+.6,t)*.6-.35*ss(23.3,23.7,t)*(1-ss(28.4,29.6,t));
    const e=1-exp(-dt*16);for(let i=0;i<4;i++)this.g[i]+=(G[i]-this.g[i])*e;f.mat.userData.u.uGelaat.value.fromArray(this.g);f.lid=.18*this.g[3]+.45*(st*.6)+.04;
    const naar=t>T.worp+.9&&t<T.kijk&&bh.fase!=='uit'?bh.punt(bh.band[0]):cam;if(naar){const q=f.b.head,p=q.worldToLocal(naar.clone());p.y-=.103;const yw=cl(atan2(p.x,p.z),-.55,.55),pt=cl(atan2(p.y,hypot(p.x,p.z)),-.38,.30),m=1-exp(-dt*22);if(p.z>-.2){this.oog[0]+=(yw-this.oog[0])*m;this.oog[1]+=(pt-this.oog[1])*m}f.kijk=this.oog}
    f.waai(dt);
    // ---- de bh ----
    if(!this.gegooid&&t>=T.worp){this.gegooid=true;bh.gooi(new V(1.5,1.1,5.2),BHPLEK,(T.land-T.worp)*TEL)}
    this.x=d.x;this.ry=d.ry}
  fout(d,i){const D=this.plek(d,i),w=this.vt[i];return hypot(D.X+this.vx*14-w.X,D.Z-w.Z)+abs(D.Y-w.Y)*13}
}
