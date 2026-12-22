// Alle bewegingen: eigen danshoudingen, achterwaartse glijpas en de solo in de spotlight.
import {H,PN,meng,spiegel} from './figuur.js';
const TAU=Math.PI*2,{sin,cos,PI,abs,max,min}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const LAAT=new Float32Array(PN);for(let i=0;i<PN;i++)LAAT[i]=i<6?0:i<9?.06:i<12?.17:(i<18||(i>=23&&i<29))?.1:(i<23||(i>=29&&i<34))?.2:i<44?0:.12;
const rek=x=>{x=cl(x);return x<1?1+2.2*(x-1)**3+1.2*(x-1)**2:1}; // snel erin, klein beetje doorschieten
const zacht=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)};
// van a naar b; f = tijd in 0..1(+vertraging), voeten krijgen een echte stap
export function stap(a,b,f,ease=zacht,uit=new Float32Array(PN)){for(let i=0;i<PN;i++){const e=ease((f-LAAT[i]*.55)/(1-LAAT[i]*.55));uit[i]=a[i]+(b[i]-a[i])*e}
  for(const i of[34,39]){const d=Math.hypot(a[i]-b[i],a[i+2]-b[i+2])+abs(a[i+3]-b[i+3])*6;if(d>1.5){const k=cl(i===34?f*1.25:f*1.25-.2),e=zacht(k),l=sin(PI*k);for(const j of[0,2,3])uit[i+j]=a[i+j]+(b[i+j]-a[i+j])*e;uit[i+1]+=l*min(9,2+d*.22);uit[i+4]+=l*.35}}
  return uit}

// ---- levende Billies: grote theatrale houdingen ----
export const POSES=[
 // Bliksemafleider: arm kaarsrecht omhoog, ver uitgezakte heup
 H({hip:[7,-5,0],hr:[0,-.35,.13],to:[-.08,.25,-.26],hd:[-.12,.45,-.1],aL:[.12,1,.05,.05,1,.02,0,0],gL:[0,1,1],aR:[.75,-.65,-.15,-.35,-.75,.55,-.6,.5],gR:[.5,.55,.4],fL:[15,0,4,.35,0],fR:[-24,0,14,-.75,.45]}),
 // Uitval: diep door de knie, armen als een gespannen boog
 H({hip:[12,-23,4],hr:[.05,.7,.03],to:[.05,-.35,-.12],hd:[-.05,-.4,.05],aL:[.75,.12,.75,.35,.3,.9,0,-.2],gL:[.1,.15,.2],aR:[.9,.35,-.35,.7,.75,-.2,0,.2],gR:[.15,.2,.2],fL:[34,0,22,.75,0],fR:[-36,0,-8,-.25,.55]}),
 // De Leunstoel: achterover, armen over elkaar
 H({hip:[-3,-4,6],hr:[-.2,.3,-.03],to:[-.24,.12,.04],hd:[.3,-.2,.1],aL:[.42,-.8,.42,-.95,.12,.42,.3,.1],gL:[.3,.35,.3],aR:[.42,-.82,.32,-.93,.28,.34,.3,.1],gR:[.3,.35,.3],fL:[14,0,26,.3,-.3],fR:[-12,0,2,-.45,0]}),
 // Vleugels: borst open, kin omhoog, op de tenen
 H({hip:[0,5,0],hr:[-.05,0,0],to:[-.26,0,.05],hd:[-.32,-.25,.06],aL:[.95,.35,-.15,.85,.6,.1,.3,-.3],gL:[.1,.18,.1],aR:[.95,.15,-.2,.9,.05,.15,.3,-.4],gR:[.1,.18,.1],fL:[9,0,10,.3,.75],fR:[-10,0,3,-.35,.75]}),
 // Zwaailicht: arm over het hoofd, andere wijst schuin omlaag
 H({hip:[-8,-10,0],hr:[.05,-.25,-.1],to:[.05,-.25,.34],hd:[.05,.5,.12],aL:[.55,.85,.05,-.75,.65,.15,.2,.4],gL:[.25,.3,.2],aR:[.8,-.6,.2,.78,-.62,.25,0,0],gR:[0,1,1],fL:[30,0,10,.65,0],fR:[-15,0,6,-.4,0]}),
 // Kroonluchter: beide armen hoog en gebogen, gekruiste voeten
 H({hip:[2,1,0],hr:[0,.45,.06],to:[-.1,.2,-.14],hd:[-.2,-.65,.12],aL:[.65,.75,.1,-.35,.95,.1,.4,.5],gL:[.2,.3,.1],aR:[.75,.62,.1,-.3,.95,.12,.4,.5],gR:[.2,.3,.1],fL:[-4,0,19,.5,.55],fR:[-9,0,2,-.2,0]}),
 // Vingerknip naar de zaal
 H({hip:[-6,-9,0],hr:[.08,.2,-.12],to:[.12,.1,.18],hd:[-.12,-.25,-.05],aL:[.35,-.15,.92,.05,.25,.97,0,0],gL:[0,1,1],aR:[.65,-.55,-.5,.25,.35,.55,.2,.3],gR:[.45,.7,.6],fL:[23,0,18,.55,.4],fR:[-15,0,2,-.45,0]}),
 // Schouderblik: half omgedraaid
 H({hip:[5,-6,0],hr:[0,-1.05,.09],to:[-.05,.45,-.12],hd:[-.05,.75,.02],aL:[.5,-.8,.3,-.45,.25,.8,.2,.2],gL:[.35,.5,.3],aR:[.7,-.55,-.45,.55,-.75,-.15,0,-.4],gR:[.15,.25,.1],fL:[10,0,6,-.6,0],fR:[-15,0,13,-1.35,.55]}),
];
POSES.push(...[0,4,6].map(i=>spiegel(POSES[i])));
export function leef(p,t,zaad,tel){const u=new Float32Array(p),b=tel*PI,s=zaad*7.3;u[1]-=1.6*abs(sin(b))**1.5;u[0]+=1.1*sin(b*.5+s);u[5]+=.025*sin(b*.5+s);u[6]+=.022*sin(t*1.9+s);u[8]+=.03*sin(b*.5+s+.5);u[9]+=.055*abs(sin(b))-.03;u[10]+=.06*sin(t*.6+s);
  u[13]+=.03*sin(t*1.9+s+.4);u[24]+=.03*sin(t*1.7+s+1);u[16]+=.04*sin(b*.5+s);u[28]+=.04*sin(b*.5+s+1);const v=u[38]>u[43]?38:43;if(u[v]<.7&&u[v]>=0)u[v]+=.13*max(0,sin(b))**2;return u}
// "raak!": korte kick-ball-uitroep bij de hi hi
export const UITROEP=H({hip:[0,2,-3],hr:[-.12,.15,.08],to:[-.3,.15,-.12],hd:[-.42,.1,.12],aL:[.5,.8,.25,-.1,.95,.3,.2,.3],gL:[.1,.25,.1],aR:[.75,-.45,-.4,.55,-.5,.4,.1,-.3],gR:[.2,.3,.2],fL:[11,0,10,.3,.7],fR:[-11,0,2,-.3,.1],mond:.24});
// achterwaartse glijpas. fase loopt 1 per halve pas; snelheid = GLIJ cm per halve pas
export const GLIJ=36;
export function glij(f){const h=Math.floor(f),x=f-h,S=GLIJ/2;const u=H();const a=(h%2===0);
  // steunvoet op de teen: staat stil op de vloer (schuift dus vooruit t.o.v. het lijf); andere voet glijdt plat naar achter
  const teen=-S+2*S*x,glijd=S-2*S*(x*.75+.25*zacht(x));const hiel=.92*(1-ss(.86,1,x))*ss(-.12,.06,x),neer=.92*ss(.93,1.08,x);
  const T=a?39:34,G=a?34:39;u[T]=(a?-1:1)*8;u[G]=(a?1:-1)*8;u[T+2]=teen+8;u[G+2]=glijd+8;u[T+4]=hiel;u[G+4]=neer;u[T+3]=(a?-1:1)*.1;u[G+3]=(a?1:-1)*.1;
  const z=(a?1:-1)*cos(PI*x);u[0]=-z*1.2;u[1]=-6.5+.8*sin(PI*x);u[3]=.1;u[4]=z*.1;u[5]=-z*.035;u[6]=.13+.02*sin(PI*x);u[7]=-z*.2;u[8]=z*.03;u[9]=-.16;u[10]=z*.1;
  const zw=(i,k)=>{u.set([.25,-.94,k*.34,.05,-.8,.42+k*.4,0,.1],i)};zw(12,-z);zw(23,z);u.set([.3,.45,.3],20);u.set([.3,.45,.3],31);return u}

// ---- de solo ----
// Eigen routine van 48 tellen; de losse moves (glijpas, voorover hangen, greep, op de tenen) staan elk op zichzelf.
const RUG=H({hip:[0,-3,0],to:[.12,0,0],hd:[.45,0,0],aL:[.42,-.9,.05,.1,-.95,.25,0,0],aR:[.42,-.9,.05,.1,-.95,.25,0,0],fL:[21,0,6,.35,0],fR:[-21,0,6,-.35,0]});
const RUG2=H({hip:[5,-5,0],hr:[0,0,.08],to:[-.02,0,-.12],hd:[.05,1.05,.05],aL:[.42,-.9,.05,.1,-.95,.25,0,0],aR:[.95,-.1,.05,.75,-.6,.2,0,-.3],gR:[.1,.2,.1],fL:[21,0,6,.35,0],fR:[-21,0,6,-.35,.5]});
const RUG3=spiegel(RUG2);
const SALUUT=H({hip:[4,-3,0],hr:[0,-.15,.07],to:[-.12,.12,-.1],hd:[-.08,.1,-.08],aR:[.5,.55,.65,-.85,.42,-.30,.2,0],gR:[.03,.05,.3],aL:[.65,-.72,-.1,-.45,-.7,.5,-.6,.5],gL:[.5,.55,.4],fL:[17,0,6,.35,0],fR:[-17,0,10,-.45,.5]});
const HEUP=a=>H({hip:[13*a,-9,0],hr:[0,-.2*a,.2*a],to:[.02,.3*a,-.32*a],hd:[-.05,.1*a,.18*a],aL:a>0?[.9,.1,.2,.2,.85,.45,0,0]:[.4,-.8,-.3,.3,-.6,.7,0,.2],aR:a>0?[.4,-.8,-.3,.3,-.6,.7,0,.2]:[.9,.1,.2,.2,.85,.45,0,0],gL:[.5,.7,.6],gR:[.5,.7,.6],fL:[20,0,8,.4,a>0?0:.6],fR:[-20,0,8,-.4,a>0?.6:0]});
const GREEP=k=>H({hip:[0,-9+5*k,2+7*k],hr:[-.12*k,.12,0],to:[.36-.08*k,.16,.16],hd:[-.28-.1*k,-.1,.16],aR:[.02,-.97,.25,-.62,-.74,.40,.3,.2],gR:[.55,.6,.6],aL:[.85,.45,.1,.35,.9,.25,.2,-.3],gL:[.1,.2,.1],fL:[14,0,7,-.12,.35+.3*k],fR:[-14,0,7,.12,.35+.3*k],mond:.1+.16*k});
const DRAAI=H({hip:[0,2,0],to:[-.03,0,0],hd:[-.05,0,0],aL:[.35,-.7,.6,-.85,.35,.35,.3,.2],aR:[.35,-.75,.5,-.8,.45,.3,.3,.2],gL:[.6,.7,.5],gR:[.6,.7,.5],fL:[2,0,8,0,.6],fR:[-7,17,1,-.5,.9]});
const TENEN=H({hip:[0,4,5],hr:[.06,.1,0],to:[-.2,-.15,.06],hd:[-.12,-.35,-.1],aL:[.75,.55,-.1,-.15,.98,.15,.2,-.2],gL:[.05,.1,.05],aR:[.65,-.72,-.22,.62,-.76,.12,0,-.6],gR:[.1,.15,.1],fL:[6,0,8,.12,1.22],fR:[-6,0,5,-.12,1.22]});
const SCHOP=H({hip:[-8,-4,-8],hr:[-.30,.25,-.10],to:[-.10,-.45,.10],hd:[.22,.15,0],aL:[.6,-.6,-.5,.3,-.55,.7,0,.2],aR:[.55,-.05,.85,.1,.15,.98,0,0],gL:[.6,.7,.5],gR:[.6,.7,.5],fL:[9,62,80,.05,-.2],fR:[-12,0,4,-.45,0]});
const KNIE=(a,armen)=>{const p=H({hip:[7,-7,0],hr:[0,-.22,.10],to:[.04,.30,-.16],hd:[-.02,-.1,.06],aL:[.55,-.75,.3,-.5,-.45,.7,.1,.3],aR:armen?[.9,.25,.1,.45,.88,.1,0,0]:[.7,-.65,-.25,.45,-.85,.2,0,-.3],gL:[.55,.7,.5],gR:[.1,.15,.1],fL:[16,0,6,.4,0],fR:[-13,0,12,.75,1.0]});return a>0?p:spiegel(p)};
// losse lijfdelen: borstkas en heup schuiven tegen elkaar in, hoofd blijft staan
const LOS=(a,b)=>H({hip:[-9*a,-6,-5*b],hr:[.14*b,0,-.13*a],to:[-.30*b,0,.30*a],hd:[.16*b,0,-.17*a],aL:[.5,-.86,.1,.2,-.7,.68,.2,.2],aR:[.5,-.86,.1,.2,-.7,.68,.2,.2],gL:[.35,.45,.3],gR:[.35,.45,.3],fL:[17,0,8,.3,0],fR:[-17,0,8,-.3,0]});
const WIJD=H({hip:[0,-26,0],hr:[.1,0,0],to:[.2,0,0],hd:[-.1,0,0],aL:[.95,.05,.1,.1,-.95,.2,0,.2],aR:[.95,.05,.1,.1,-.95,.2,0,.2],gL:[.2,.3,.2],gR:[.2,.3,.2],fL:[35,0,8,.8,0],fR:[-35,0,8,-.8,0]});
const KLAP=H({hip:[0,3,0],to:[-.16,0,0],hd:[-.25,0,0],aL:[.45,.75,.5,-.6,.75,.2,.3,.1],aR:[.45,.75,.5,-.6,.75,.2,.3,.1],gL:[.05,.05,.1],gR:[.05,.05,.1],fL:[7,0,8,.2,.6],fR:[-7,0,8,-.2,.6]});
const SLOT=H({hip:[8,-21,2],hr:[.02,.2,.05],to:[-.05,-.05,-.12],hd:[-.02,-.2,-.08],aR:[.5,.55,.65,-.85,.42,-.30,.2,0],gR:[.03,.05,.3],aL:[.3,-.1,.95,.02,-.05,1,0,0],gL:[0,1,1],fL:[31,0,20,.7,0],fR:[-34,0,-4,-.4,.4],mond:.2});
// voorover hangen: het hele lijf kantelt als een plank om de enkels
const hang=h=>H({hip:[0,-2-90*(1-cos(h)),2+90*sin(h)],hr:[h,0,0],to:[-.04,0,0],hd:[-.32*h,0,0],aL:[.16,-.98,-.12*h,.1,-.98,.1,0,-.3],aR:[.16,-.98,-.12*h,.1,-.98,.1,0,-.3],gL:[.15,.2,.2],gR:[.15,.2,.2],fL:[9,0,8,.1,0],fR:[-9,0,8,-.1,0]});
// zijwaartse glijpas: open en dicht, om en om een steunvoet op de teen die stilstaat op de vloer. ZIJ = cm per halve pas
const ZIJ=16,zijglij=(f,ri)=>{const h=Math.floor(f+1e-6),x=min(1,f-h),dicht=h%2===0,e=.7*x+.3*zacht(x);const u=H();const voor=dicht?23-16*x:7+16*e,achter=dicht?-23+16*e:-7-16*x;const op=.72*ss(0,.15,x)*(1-ss(.85,1,x));
  u[34]=voor;u[36]=8;u[37]=.25;u[38]=dicht?op:0;u[39]=achter;u[41]=8;u[42]=-.25;u[43]=dicht?0:op;const z=(dicht?1:-1)*cos(PI*x);u[0]=z*2;u[1]=-6+sin(PI*x);u[4]=.12;u[5]=z*.05;u[6]=.06;u[8]=-z*.10;u[10]=.55;u[11]=z*.05;
  u.set([.75,-.55+.12*z,.25,.8,-.1-.25*z,.45,0,-.25],12);u.set([.75,-.55-.12*z,.2,.7,-.35+.25*z,.45,0,-.25],23);u.set([.12,.2,.1],20);u.set([.12,.2,.1],31);return ri>0?u:spiegel(u)};
const RIJ=[[0,RUG,1,rek]],k=(b,p,d=.5,e=rek)=>RIJ.push([b,p,d,e]);
k(2,RUG2);k(3,RUG3);k(4.4,SALUUT,.9);
k(5.5,LOS(1,0),.4);k(6,LOS(0,1),.4);k(6.5,LOS(-1,0),.4);k(7,LOS(0,-1),.4);k(7.5,LOS(1,.6),.4);k(8.2,GREEP(0),.55);
k(13.6,KNIE(1),.45);k(14.1,KNIE(-1),.4);k(14.6,KNIE(1,1),.4);
k(22.3,hang(0),.7,zacht);k(28,SCHOP,.45);k(28.9,LOS(0,0),.6);k(29.5,spiegel(SCHOP),.45);k(30.3,DRAAI,.5,zacht);
k(32.6,WIJD,.55);k(33.3,HEUP(1),.45);k(33.8,HEUP(-1),.4);k(34.4,KLAP,.5);k(35.2,TENEN,.6);k(39.8,WIJD,.6);
k(43.7,KNIE(-1,1),.4);k(44.3,DRAAI,.45,zacht);k(46.4,HEUP(1),.45);k(46.8,HEUP(-1),.35);k(47.8,SLOT,.8);
// glijstukken: [van, tot, x begin, x eind, houding(f), aantal halve passen]
const GLIJD=[[10,13.2,0,.96,f=>zijglij(f,1),6],[15.4,21.4,.96,-.98,glij,194/GLIJ],[40.2,43.4,0,-.96,f=>zijglij(f,-1),6]];
// plek en draai op het podium: [tel, x in meters, draaiing]
const W2=PI*6,W3=PI*14,WEG=[[0,0,PI],[3.6,0,PI],[4.4,0,0],[9.9,0,0],[13.2,.96,0],[14.7,.96,0],[15.3,.96,PI/2],[21.4,-.98,PI/2],[22.2,-.98,1.2],[26.8,-.98,1.2],[27.6,-.8,.35],[30,-.4,0],[31.9,0,W2],[40.2,0,W2],[43.4,-.96,W2],[44,-.9,W2],[46,0,W3],[48,0,W3]];
export const DANSLENGTE=48;export const GREEPTEL=8.2,TENENTEL=35.2;
function rij(t){let i=RIJ.length-1;while(i>0&&RIJ[i][0]-RIJ[i][2]>t)i--;if(!i)return new Float32Array(RUG);const [b,p,d,e]=RIJ[i],f=(t-b+d)/d;let naar=p;
  if(b===8.2&&t>8.2)naar=GREEP(max(0,sin((t-8.2)*PI/.42))**2);
  if(b===22.3&&t>22.5)naar=hang(.93*ss(22.7,24.3,t)*(1-ss(25.7,26.9,t))+.012*sin(t*22)*ss(24,24.4,t)*(1-ss(25.7,26,t)));
  if(b===35.2&&t>35.4){naar=new Float32Array(TENEN);naar[8]+=.03*sin(t*4);naar[0]+=.8*sin(t*5)}
  const g=GLIJD.find(g=>g[1]<=b&&b-g[1]<1.2),van=g&&RIJ[i-1][0]<g[1]?g[4](g[5]-1e-4):b===28?hang(0):RIJ[i-1][1];return f>=1.6?new Float32Array(naar):stap(van,naar,f,e)}
export function solo(tel){const t=cl(tel,0,DANSLENGTE+4);let u,gx;
  const g=GLIJD.find(g=>t>g[0]-.4&&t<=g[1]);if(g){const [a,b,x0,x1,fn,n]=g,v=cl((t-a)/(b-a));u=fn(v*n-1e-4*v);if(t<a)u=stap(rij(a-.4),u,(t-a+.4)/.4);else gx=x0+(x1-x0)*v}else u=rij(t);
  let i=WEG.length-1;while(i>0&&WEG[i][0]>t)i--;const a=WEG[i],b=WEG[min(i+1,WEG.length-1)],f=ss(0,1,(t-a[0])/max(.01,b[0]-a[0]));
  const x=gx??a[1]+(b[1]-a[1])*f,ry=a[2]+(b[2]-a[2])*f;
  if(!g&&!(t>22.4&&t<27)&&!(t>35&&t<39.3))u[1]-=1.1*abs(sin(t*PI));return {p:u,x,ry}}
