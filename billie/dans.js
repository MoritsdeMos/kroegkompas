// Alle bewegingen: eigen danshoudingen, achterwaartse glijpas, strompelloop en de eigen dans van de ondoden ("De Laatste Ronde").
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

// ---- ondoden ----
export function strompel(t,z){const f=t*1.05+z*3.1,h=Math.floor(f),x=f-h,a=h%2===0;const u=H();const S=17;const st=x=>-S+2*S*x;
  const sleep=a; // één been sleept
  const zwaai=ss(.05,.9,x);const staan=S-2*S*x,ga=-S+2*S*zwaai;const G=a?34:39,V=a?39:34;u[G]=(a?1:-1)*12;u[V]=(a?-1:1)*12;u[G+2]=ga+6;u[V+2]=staan+6;u[G+1]=(sleep?1.5:9)*sin(PI*x);u[G+4]=(sleep?.75:.4)*sin(PI*cl(x*1.1));u[V+4]=.3*ss(.75,1,x);u[G+3]=(a?.55:-.15);u[V+3]=(a?-.15:.55);
  const s=(a?-1:1)*sin(PI*x);u[0]=s*7;u[1]=-9-4*cos(TAU*x);u[3]=.18;u[4]=-s*.12;u[5]=-s*.1;u[6]=.42+.08*cos(TAU*x);u[7]=s*.18;u[8]=s*.2+.06;u[9]=-.35+.12*cos(TAU*x+.6);u[10]=.15*sin(f*1.3);u[11]=.42+.1*sin(f*PI);
  u.set([.3,-.9,.35+s*.2,.25,-.75,.6,.2,.6],12);u.set([.35,-.95,.05-s*.25,.1,-1,.12,-.4,.3],23);u.set([.45,.35,.2],20);u.set([.2,.5,.3],31);u[44]=.12+.1*sin(f*2);return u}
const plat=a=>a;const BASE={mond:.1};const O=o=>H({...BASE,...o});
// Tapkraan: hangen aan een denkbeeldige kraan en hem met het hele lijf omlaag trekken
const TAP0=O({hip:[6,3,0],hr:[0,.1,.08],to:[-.1,.15,-.14],hd:[-.4,.1,.1],aR:[.35,.95,.4,.1,1,.35,0,.2],gR:[.8,.85,.6],aL:[.45,-.85,.1,.3,-.9,.2,0,.4],fL:[17,0,8,.3,0],fR:[-17,0,8,-.3,.55]});
const TAP1=O({hip:[-9,-24,2],hr:[.18,-.35,-.05],to:[.5,-.4,.2],hd:[.35,-.1,.15],aR:[.55,-.65,.55,-.1,-.75,.65,0,.1],gR:[.8,.85,.6],aL:[.9,.05,-.45,.85,.35,-.4,0,-.4],gL:[.3,.2,.2],fL:[24,0,10,.5,.35],fR:[-25,0,8,-.6,0],mond:.3});
const TAP2=O({hip:[8,-7,0],hr:[0,.5,.07],to:[-.15,.3,-.1],hd:[-.1,-.6,.25],aL:[.6,.15,.75,-.2,.95,.35,.2,0],gL:[.65,.65,.5],aR:[.5,-.85,-.2,.3,-.9,.1,0,.4],fL:[20,0,14,.6,0],fR:[-20,0,4,-.2,.6]});
const TAP3=O({hip:[8,-13,2],hr:[.05,.5,.07],to:[.12,.3,-.1],hd:[.25,-.6,-.3],aL:[.6,-.05,.8,-.2,.95,.25,.2,0],gL:[.65,.65,.5],aR:[.5,-.85,-.2,.3,-.9,.1,0,.4],fL:[20,0,14,.6,0],fR:[-20,0,4,-.2,.6]});
// Natte vloer: wegglijden in lage zijwaartse uitval, romp en armen slepen erachteraan
const NAT=O({hip:[20,-31,0],hr:[.15,.25,-.06],to:[.35,.45,.42],hd:[-.2,.5,.35],aL:[.55,-.65,-.45,.45,-.35,-.8,0,-.3],gL:[.3,.3,.2],aR:[.85,-.05,-.4,.9,.25,-.25,0,-.3],gR:[.3,.3,.2],fL:[37,0,10,.8,0],fR:[-42,0,4,-.35,.1],mond:.28});
const NATM=O({hip:[0,-9,0],hr:[.1,0,0],to:[.55,0,0],hd:[.45,0,-.2],aL:[.3,-.85,.45,-.5,-.7,.5,0,.4],aR:[.3,-.85,.45,-.5,-.7,.5,0,.4],fL:[10,0,8,.2,0],fR:[-10,0,8,-.2,0]});
// Kelderluik: ineenduiken en wervel voor wervel omhoog
const KEL0=O({hip:[0,-46,-8],hr:[.45,0,0],to:[.85,0,0],hd:[.6,0,0],aL:[.25,-.75,.65,-.9,-.1,.45,.2,.3],aR:[.25,-.7,.7,-.9,.05,.45,.2,.3],fL:[17,0,12,.5,.5],fR:[-17,0,6,-.5,.62]});
const KEL1=O({hip:[0,-30,-4],hr:[.35,.15,0],to:[.75,.2,.15],hd:[.7,.1,.2],aL:[.3,-.75,.6,-.75,-.35,.5,.2,.4],aR:[.35,-.9,.2,.1,-.95,.3,.2,.3],fL:[17,0,12,.5,.2],fR:[-17,0,6,-.5,.2]});
const KEL2=O({hip:[0,-13,0],hr:[.12,-.1,0],to:[.35,-.2,-.12],hd:[.65,-.1,-.2],aL:[.7,-.6,.35,.35,-.7,.6,0,.5],aR:[.7,-.6,.35,.35,-.7,.6,0,.5],fL:[17,0,12,.4,0],fR:[-17,0,6,-.4,0]});
const KEL3=O({hip:[0,2,3],hr:[-.16,0,0],to:[-.42,0,0],hd:[-.55,0,.12],aL:[.75,.62,-.1,.6,.8,.1,.4,-.4],gL:[.35,.3,.1],aR:[.75,.62,-.1,.6,.8,.1,.4,-.4],gR:[.35,.3,.1],fL:[17,0,12,.4,.3],fR:[-17,0,6,-.4,.3],mond:.5});
// Proost: stampen, glas vooruit, achterover en leegdrinken
const PR=(z,s)=>{const p=O({hip:[s*6,-12,z],hr:[.06,s*.22,s*.05],to:[.16,-s*.2,-s*.12],hd:[-.1,-s*.1,s*.25],aL:[.35,-.35,.75,-.1,.35,.95,0,0],gL:[.65,.65,.5],aR:[.75,-.6,-.2,-.45,-.7,.5,-.5,.6],gR:[.7,.9,.7],fL:[14,0,8+z+(s>0?16:0),.25,0],fR:[-14,0,8+z+(s<0?16:0),-.25,0],mond:.2});return p};
const SLOK=O({hip:[0,-10,38],hr:[-.22,0,0],to:[-.42,.1,-.05],hd:[-.6,0,0],aL:[.62,.45,.55,-.75,.35,-.15,.3,.1],gL:[.65,.65,.5],aR:[.75,-.6,-.35,-.35,-.75,.5,-.5,.6],gR:[.7,.9,.7],fL:[17,0,48,.35,0],fR:[-17,0,30,-.35,.3],mond:.55});
// Omvallen: stijf als een plank, en de laatste knak
const PL=s=>O({hip:[s*13,-1,34],hr:[0,0,-s*.2],to:[0,0,-s*.12],hd:[0,0,-s*.42],aL:[.2,-.98,0,.16,-.98,.05,0,-.5],gL:[.05,.05,.1],aR:[.2,-.98,0,.16,-.98,.05,0,-.5],gR:[.05,.05,.1],fL:[11,0,42,.15,s>0?0:.35],fR:[-11,0,42,-.15,s>0?.35:0]});
const EIND0=O({hip:[0,-20,34],hr:[.2,0,0],to:[.6,0,0],hd:[.7,0,0],aL:[.5,-.8,-.4,.4,-.7,-.6,0,-.3],aR:[.5,-.8,-.4,.4,-.7,-.6,0,-.3],fL:[20,0,44,.4,0],fR:[-20,0,38,-.4,0]});
const EIND=O({hip:[-5,-8,36],hr:[-.02,.3,-.08],to:[-.05,-.15,.12],hd:[-.08,-.12,.55],aL:[.85,.1,.45,-.35,-.6,.7,.3,.7],gL:[.5,.45,.3],aR:[.7,-.6,.3,.65,.1,.75,-1.2,-.6],gR:[.15,.25,.1],fL:[22,0,46,.5,.4],fR:[-18,0,36,-.45,0],mond:.42});
const S=spiegel,RIJ=[[0,H({hip:[0,-6,0],to:[.35,0,.1],hd:[.4,0,.3]}),1]];const k=(b,p,d=.55,e=rek)=>RIJ.push([b,p,d,e]);
for(const [o,m] of[[0,x=>x],[4,S]]){k(o+1,m(TAP0),.7);k(o+2,m(TAP1),.5);k(o+3,m(TAP2),.6);k(o+3.5,m(TAP3),.3);k(o+4,m(TAP2),.35)}
for(const [o,m] of[[8,x=>x],[10,S],[12,x=>x],[14,S]]){k(o+1,m(NAT),.7);k(o+2,NATM,.6)}
k(17,KEL0,.8);k(18.5,KEL0,.5);k(20.5,KEL1,1.9,zacht);k(22.4,KEL2,1.8,zacht);k(24,KEL3,1.2,zacht);
k(25,PR(0,1),.5);k(26,PR(12,-1),.5);k(27,PR(24,1),.5);k(28,SLOK,.7);k(28.8,SLOK,.3);
k(29.6,PL(1),.75,zacht);k(30.5,PL(-1),.85,zacht);k(31.2,EIND0,.55);k(32,EIND,.35);
export const DANSLENGTE=32;
export function ondans(tel,z){const t=cl(tel+(z-.5)*.09,0,99);let i=RIJ.length-1;while(i>0&&RIJ[i][0]-RIJ[i][2]>t)i--;let u;if(i===0)u=new Float32Array(RIJ[0][1]);else{const [b,p,d,e]=RIJ[i];u=stap(RIJ[i-1][1],p,(t-b+d)/d/1,e)}
  // ieder lijk danst net anders
  const s=z*40;u[1]-=1.2*abs(sin(t*PI));u[8]+=.05*sin(s);u[10]+=.12*sin(s*2);u[11]+=.12*sin(s*3)+.02*sin(t*9+s);u[13]+=.08*sin(s*4);u[24]+=.08*sin(s*5);u[16]+=.03*sin(t*7+s);u[27]+=.03*sin(t*8+s);u[44]+=.05*sin(t*3+s);return u}
export {TAP0,TAP1,TAP2,NAT,NATM,KEL0,KEL1,KEL2,KEL3,SLOK,EIND,PR,PL};
