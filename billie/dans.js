// Dansjes in de rij: eigen houdingen en de achterwaartse glijpas. De solo staat in solo.js.
import {H,PN,meng,spiegel} from './figuur.js';
const TAU=Math.PI*2,{sin,cos,PI,abs,max,min}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)};
const LAAT=new Float32Array(PN);for(let i=0;i<PN;i++)LAAT[i]=i<6?0:i<9?.06:i<12?.17:(i<18||(i>=23&&i<29))?.1:(i<23||(i>=29&&i<34))?.2:i<44?0:.12;
const rek=x=>{x=cl(x);return x<1?1+2.2*(x-1)**3+1.2*(x-1)**2:1}; // snel erin, klein beetje doorschieten
export const zacht=x=>{x=cl(x);return x*x*x*(x*(6*x-15)+10)};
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
