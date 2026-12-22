// Boetseert de dansende agent uit wiskundige vormen
// en bakt hem naar een klein bestand met huidgewichten. Draaien: node bak.mjs
// Maten in centimeters, figuur kijkt naar +z, armen schuin omlaag (A-houding).
import fs from 'fs';
const clamp=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
const len=Math.hypot, abs=Math.abs, max=Math.max, min=Math.min;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k);
const ell=(x,y,z,cx,cy,cz,a,b,c)=>{x-=cx;y-=cy;z-=cz;const k0=len(x/a,y/b,z/c),k1=len(x/(a*a),y/(b*b),z/(c*c));return k1<1e-9?-min(a,b,c):k0*(k0-1)/k1};
const sph=(x,y,z,cx,cy,cz,r)=>len(x-cx,y-cy,z-cz)-r;
const cap=(x,y,z,a,b,ra,rb=ra)=>{const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],px=x-a[0],py=y-a[1],pz=z-a[2];
  const t=clamp((px*dx+py*dy+pz*dz)/(dx*dx+dy*dy+dz*dz));return len(px-dx*t,py-dy*t,pz-dz*t)-mix(ra,rb,t)};
const rbox=(x,y,z,a,b,c,r)=>{const X=abs(x)-a+r,Y=abs(y)-b+r,Z=abs(z)-c+r;return len(max(X,0),max(Y,0),max(Z,0))+min(max(X,Y,Z),0)-r};
const tab=(T,y)=>{const n=T.length;if(y<=T[0][0])return T[0].slice(1);for(let i=1;i<n;i++)if(y<=T[i][0]){const a=T[i-1],b=T[i],p=T[max(0,i-2)],q=T[min(n-1,i+1)],h=b[0]-a[0],t=(y-a[0])/h,t2=t*t,t3=t2*t;return a.slice(1).map((v,j)=>{const w=b[j+1],m0=i>1?(w-p[j+1])/(b[0]-p[0])*h:0,m1=i<n-1?(q[j+1]-v)/(q[0]-a[0])*h:0;return (2*t3-3*t2+1)*v+(t3-2*t2+t)*m0+(-2*t3+3*t2)*w+(t3-t2)*m1})}return T[n-1].slice(1)}; // vloeiend door de punten
const hash=(a,b,c)=>{let h=Math.sin(a*127.1+b*311.7+c*74.7)*43758.5453;return h-Math.floor(h)};
const noise=(x,y,z)=>{const X=Math.floor(x),Y=Math.floor(y),Z=Math.floor(z),f=t=>t*t*(3-2*t),u=f(x-X),v=f(y-Y),w=f(z-Z);let s=0;
  for(let i=0;i<8;i++){const a=i&1,b=i>>1&1,c=i>>2&1;s+=hash(X+a,Y+b,Z+c)*(a?u:1-u)*(b?v:1-v)*(c?w:1-w)}return s*2-1};

// ---------- skelet ----------
const B=[],bi={};const bone=(n,p,x,y,z)=>{bi[n]=B.length;B.push({n,p:p===null?-1:bi[p],x,y,z})};
const AD=[.64,-.768,0], arm=[18,143.5,-2], elb=[arm[0]+29*AD[0],arm[1]+29*AD[1],-2.4], wri=[elb[0]+26*AD[0],elb[1]+26*AD[1],-1.6];
const HC=[0,164.6,0],VN=['idx','mid','rin','pin'],FI=[[3.05,6.9,.86],[.95,7.7,.88],[-1.1,7.2,.85],[-3,5.7,.76]];
bone('hips',null,0,98,0);bone('spine','hips',0,107,0);bone('chest','spine',0,123,-1);bone('neck','chest',0,148.5,-2.5);bone('head','neck',0,154.8,-1);
bone('jaw','head',0,163.1,.3);
for(const [s,S] of [[1,'L'],[-1,'R']]){
  bone('eye'+S,'head',3.15*s,165.1,6.3);bone('lid'+S,'head',3.15*s,165.1,6.3);
  bone('cla'+S,'chest',3*s,143,0);bone('arm'+S,'cla'+S,arm[0]*s,arm[1],arm[2]);bone('fore'+S,'arm'+S,elb[0]*s,elb[1],elb[2]);bone('hand'+S,'fore'+S,wri[0]*s,wri[1],wri[2]);
  const H=(a,b,c)=>[(wri[0]+a*AD[0]+c*.768)*s,wri[1]+a*AD[1]+c*.64,wri[2]+b];
  FI.forEach(([fb,L],i)=>{const n=VN[i],q=fb*.035;let ou='hand'+S;[[8.7,.1],[8.8+L*.5,.02],[8.8+L*.78,-.25]].forEach(([a,c],j)=>{bone(n+'abc'[j]+S,ou,...H(a,fb+q*(a-8.8),c));ou=n+'abc'[j]+S})});
  bone('thua'+S,'hand'+S,...H(2.6,3.4,-.5));bone('thub'+S,'thua'+S,...H(6,6,-1));
  bone('thi'+S,'hips',9.5*s,93,0);bone('shin'+S,'thi'+S,10.5*s,50,1);bone('foot'+S,'shin'+S,11*s,9,-1.5);bone('toe'+S,'foot'+S,11.5*s,2.5,11);
}
bone('boei','hips',-20.7,94.4,5);
// ---------- hoofd ----------
function headD(X,Y,Z){ // in cm rond HC
  const x=abs(X),y=Y,z=Z;
  let d=ell(x,y,z,0,3.4,-1.2,7.3,8.5,9.1);
  d=smin(d,ell(x,y,z,0,-2.2,2.3,5.9,8.2,6.6),3);
  d=smin(d,ell(x,y,z,0,-6.8,2.7,4.7,3.9,5.3),2.2);
  d=smin(d,sph(x,y,z,4.7,-5.6,0,1.7),2.6);
  d=smin(d,ell(x,y,z,.7,-10,6.6,1.8,1.5,1.5),1.7);
  d=smin(d,ell(x,y,z,4.3,-2,5.1,2.2,1.6,2.3),2.2);
  d=smin(d,ell(x,y,z,3.4,-4.9,3.9,2.7,3.1,3.1),2.6);
  d=smin(d,cap(x,y,z,[1.3,2.5,7.9],[5.1,2.2,5.6],.95),1.3);
  // neus
  let n=cap(x,y,z,[0,1.5,8],[0,-2,10.2],.6,.85);
  n=smin(n,sph(x,y,z,0,-2.45,10.45,1.02),.8);n=smin(n,ell(x,y,z,1.15,-2.85,9.3,.72,.7,.95),.7);
  d=smin(d,n,1.1);
  d=smax(d,-ell(x,y,z,.62,-3.55,9.7,.38,.5,.6),.35);
  // oogkas
  d=smax(d,-ell(x,y,z,3.2,.5,8.9,2.2,1.3,1.75),1.3);
  // mond
  const my=.09*x*x; // mondhoeken omhoog
  d=smin(d,ell(x,y,z,0,-5.8,6.2,3.1,2.5,2.6),1.6);
  const lz=9.05-.2*x*x;
  let ul=len((y+5.25-my-.12*Math.cos(x*2.6))/.62,(z-lz+.12)/.72)-1;ul=max(ul*.62,x-2.75+.0*y);
  let ll=len((y+6.75-my)/.78,(z-lz+.25)/.8)-1;ll=max(ll*.78,x-2.35);
  d=smin(d,ul,.45);d=smin(d,ll,.55);
  d=smax(d,-(len((x)/.42,(y+4.2)/.9)-1)*.42-max(0,8.9-z)*2,.4); // philtrum
  // mondopening
  const oh=.36, oy=-5.92; const op=ell(x,y-my*.9,z,0,oy,7,2.45,oh,4.2);d=smax(d,-op,.25);
  // plooi neus-mondhoek
  d+=.16*Math.exp(-((cap(x,y,z,[1.9,-3,9],[3.5,-6,7.2],0))**2)*4);
  // oogleden rond oogbol
  const ex=x-3.15,ey=y-.5,ez=z-6.3,er=len(ex,ey,ez);
  const upE=.62-.27*ex*ex+.05*ex,loE=-.5+.2*ex*ex;
  let lid=er-(1.55);
  d=smin(d,lid,.55);
  const slit=max(ey-upE*(1),loE*(1)-ey,abs(ex)-1.45);
  d=smax(d,-max(slit,-(ez-.1)),.16);d=max(d,-(er-1.27));
  // oren
  const ea=(x-7.1)*.93-(z+.8)*.37, eb=(z+.8)*.93+(x-7.1)*.37;let e=ell(ea,y-.1,eb,0,0,-.4,.62,3.1,1.95);
  e=smax(e,-ell(ea,y-.3,eb,.75,0,-.3,.6,2,1.05),.35);d=smin(d,e,.6);
  // nek
  let k=cap(x,y,z,[0,-6,-1.8],[0,-20,-2.6],4.75,5.5);k=smin(k,cap(x,y,z,[5,-5,-2.5],[1.5,-19,2.4],1,1.1),1.6);k=smin(k,sph(x,y,z,0,-13.4,2.9,.9),1.2);
  d=smin(d,k,2);
  d=min(d,smax(-op-.55,1e9,1)); return d}
// ---------- romp ----------
const TT=[[84,16.6,11,-1],[93,16.4,11,-1],[100,14.8,10,-.4],[108,13.6,9.4,.2],[118,14.8,10.3,0],[128,17,11.7,-.2],[136,17.6,11.6,-.8],[142,16,9.8,-1.6],[147,11,7.8,-2.2],[152,6.4,6.4,-2.6]];
const torso=(x,y,z)=>{const [a,b,c]=tab(TT,y);const px=abs(x)/a,pz=(z-c)/b;return ((px**2.3+abs(pz)**2.3)**(1/2.3)-1)*min(a,b)*.92};
const body=(x,y,z)=>{const X=abs(x);let d=max(torso(x,y,z),y-152);return smin(d,cap(X,y,z,[8,142,-2],[17.5,142.5,-2],5.2,5.4),4)};
const folds=(x,y,z,s)=>.22*Math.sin(y*s+2.2*noise(x*.13,y*.13,z*.13)*3+z*.35)*(.5+.5*noise(x*.1+7,y*.1,z*.1));
function sleeve(x,y,z,g=0){const X=abs(x);let d=cap(X,y,z,[15.5,144.3,-2],elb,6.9+g,5.4+g);d=smin(d,cap(X,y,z,elb,[wri[0]-1.2*AD[0],wri[1]+1.2*-AD[1],wri[2]],5.3+g,4.5+g),1.4);
  const a=(X-elb[0])*AD[0]+(y-elb[1])*AD[1];const cu=(X-wri[0])*AD[0]+(y-wri[1])*AD[1];
  d-=.32*Math.exp(-((a/7)**2))*Math.sin(a*1.15+z*.5)+.12*Math.sin(a*.6+x*.4+z)*Math.exp(-(((cu+7)/6)**2));
  return max(d,cu-.4)}
const jacketRuw=(x,y,z)=>jacket(x,y,z);
function jacket(x,y,z){const X=abs(x);
  let t=smin(max(torso(x,y,z)-1.6-.9*ss(112,100,y),y-149.5,96-y),cap(X,y,z,[8,143,-2],[17,143.6,-2],6,6.4),4);
  t-=folds(x,y,z,.42)*.55*Math.exp(-(((y-108)/8)**2))-.3*Math.exp(-((x/.35)**2))*(z>0?1:0);
  t=smin(t,sleeve(x,y,z),2.6);
  const cz=z+2.4,g=len(x,cz);const k=max(abs(g-6.9-(y-149)*.08)-.75,146-y,y-153+max(0,cz)*.12,cz>0?.5-X:-9); // kraagje
  return min(max(t,97-y),k)}
const vlak=(x,y)=>{let a=6,b=22;for(let i=0;i<18;i++){const m=(a+b)/2;jacket(x,y,m)<0?a=m:b=m}return a};
const BZ=vlak(-8.5,131),PZ=vlak(8.5,132);
const penning=(x,y,z)=>{const X=x+8.5,Y=y-131,Z=z-BZ-.25-X*.22;const a=Math.atan2(X,Y);return max(len(X,Y)-1.75-.35*Math.cos(a*8),abs(Z)-.4)-.1};
const porto=(x,y,z)=>{const X=x-8.5,Y=y-131,Z=z-PZ-.9+X*.22;return min(rbox(X,Y,Z,1.7,2.9,1,.4),cap(X,Y,Z,[1,2.5,0],[1,6.2,-.3],.42,.32),rbox(X,Y-.9,Z-1,1.1,1.2,.25,.15))};
const riem=(x,y,z)=>smax(torso(x,y,z)-3.15,abs(y-99)-2.5,.5);
const vlakR=(()=>{let a=6,b=22;for(let i=0;i<18;i++){const m=(a+b)/2;riem(0,99,m)<0?a=m:b=m}return a})();
const gesp=(x,y,z)=>rbox(x,y-99,z-vlakR,2.5,2.1,.7,.3);
const tasjes=(x,y,z)=>{const X=abs(x);return min(rbox(X-18.2,y-(x>0?94:96.5),z-(x>0?-1:2.5),2.1,x>0?7.5:4,3.2,1),rbox(X-9.5,y-99,z-vlakR+1.6,1.9,2.9,1.5,.5))};
const boei=(x,y,z)=>{const ring=(cx,cy,cz)=>len(len(y-cy,z-cz)-2.7,x-cx)-.42;return min(ring(-20.8,91.5,4.6),ring(-20.6,86.8,6.4))};
const lapje=(x,y,z)=>{const X=abs(x);return rbox((X-13.6)*.98,y-151.3+(X-12)*.12,z+2,3.9,.45,2.1,.3)};
function pants(x,y,z){const X=abs(x);let d=max(torso(x,y,z)-.7,y-103);d=smax(d,86-y,4);
  d=smin(d,ell(X,y,z,7.3,92.5,-4.6,8.6,8.6,8.2),4);
  let l=cap(X,y,z,[9.6,90,-.5],[10.5,50,1],8.7,6.6);l=smin(l,cap(X,y,z,[10.5,50,1],[11,10,-.8],6.5,6),2);
  l=smin(l,ell(X,y,z,11,8,1.2,6.2,4.5,7.6),3);l=smax(l,5.6-y-max(0,z-4)*.25,.3);
  l-=.3*Math.exp(-(((y-50)/8)**2))*Math.sin(y*.95+X*.5+z*.4)+.2*Math.sin(y*.7+z*.5+noise(x*.1,y*.1,z*.1)*3)*ss(34,12,y);
  l-=.35*Math.exp(-((X-10.4)**2)*1.6)*(z>0?1:0)*ss(88,70,y);l=min(l,rbox(X-18.4,y-66,z+.5,1.2,6,5,.8)+.4);
  d=smin(d,l,6);d-=.2*Math.sin(X*1.1+y*.45)*Math.exp(-(((y-84)/6)**2))*(z>0?1:0);return d}
function boot(x,y,z){const X=abs(x)-11.2-(z>4?(z-4)*.05:0);
  let d=ell(X,y,z,0,4.6,9.6,4.4,3.5,9);d=smin(d,cap(X,y,z,[0,6.5,-2],[0,16,-1.4],3.9,3.6),4);d=smin(d,ell(X,y,z,0,5.5,-2.6,3.7,4.5,4.3),3);d=smax(d,2-y,.4);
  const so=max(((abs(X)/4.4)**2.5+(abs(z-6)/12.8)**2.5)**.4*4.4-4.4,abs(y-1.25)-1.05);return smin(d,max(so,-max(abs(z-1.8)-2.2,y-1)),.25)}
// ---------- hand ----------
function hand(x,y,z){const X=abs(x)-wri[0],Y=y-wri[1],a=X*AD[0]+Y*AD[1],c=X*.768+Y*.64,b=z-wri[2];
  let d=rbox(a-5.2,b-.1-(a-5)*.03,c,4.9,3.7+(a-5)*.08,1.35,1.25);
  d=smin(d,cap(a,b,c,[-7,0,0],[2,0,0],2.5,2.5),2);d=smin(d,ell(a,b,c,4,3,-.7,3.2,1.7,1.5),1.2);
  for(const [fb,L,r] of FI){const s=fb*.035;const p0=[8.6,fb,.1],p1=[8.8+L*.5,fb+s*L*.5,.02],p2=[8.8+L*.78,fb+s*L*.78,-.25],p3=[8.8+L,fb+s*L,-.6];
    let f=min(cap(a,b,c,p0,p1,r,r*.92),cap(a,b,c,p1,p2,r*.93,r*.84),cap(a,b,c,p2,p3,r*.84,r*.72));f=smin(f,sph(a,b,c,...p1,r*1.02),.25);f-=mix(-.07,.045,ss(-.55,.45,c))*(Math.exp(-((a-p1[0])**2)*9)+.8*Math.exp(-((a-p2[0])**2)*11));
    d=smin(d,f,.42);d=smin(d,ell(a,b,c,8.9,fb,.62,1.05,.72,.62),.7);d-=.035*Math.exp(-((b-fb)**2)*7)*ss(3,8,a)*ss(.1,.8,c);
    }
  let t=min(cap(a,b,c,[2.6,3.2,-.6],[6,6,-1],1.35,1.05),cap(a,b,c,[6,6,-1],[8.9,7.3,-1.3],1.05,.78));d=smin(d,t,1.1);
  d-=.07*Math.exp(-((b-1.9)**2)*5)*ss(1,8,a)*ss(-.2,.6,c);
  return d}
// ---------- haar, snor, wenkbrauw ----------
function hair(X,Y,Z){const x=abs(X);let d=ell(x,Y,Z,0,3.8,-1.5,7.65,8.4,9.35);
  d=smax(d,-(Y-3+(Z<-1?(-1-Z)*1.15:0)-(Z>3.5?(Z-3.5)*.95:0)),.6);d=smin(d,cap(x,Y,Z,[7.05,3.4,1.6],[6.75,-1.8,1.7],.62,.5),.7);
  const w=noise(X*.8,Y*.3,Z*.5)*2;return d+.09*Math.sin(Math.atan2(X,Z)*30+w*2)+.05*Math.sin(Math.atan2(X,Z)*71+w*4)}
// politiepet: band, bolle kruin en glimmende klep
function pet(X,Y,Z){const z=Z+.9,y=Y-z*.10;const b=(len(X/8.35,z/10)-1)*8.35;let d=smax(b,abs(y-6.1)-1.95,.9);
  let k=ell(X,y,z,0,9.2,.2,10.3,3.1,11.8);k=smin(k,ell(X,y,z,0,10.6,4.2,7.5,2.3,6),2);return smin(d,k,1.1)}
const klep=(X,Y,Z)=>{const y=Y-4.7+max(0,Z-7)*.34+X*X*.018;return max((len(X/7.9,(Z-6.4)/7.6)-1)*7.6,abs(y)-.32,(len(X/7.6,(Z+.9)/9.4)-1)*-7.6,3-Z)-.12};
const petster=(X,Y,Z)=>{const y=Y-9.1,z=Z-11.3+y*.42;const a=Math.atan2(X,y);return max(len(X,y)-1.7-.3*Math.cos(a*8),abs(z)-.6)-.1};
const stache=(X,Y,Z)=>{const x=abs(X);let d=cap(x,Y,Z,[.4,-4.15,9.45],[2.3,-4.6,8.55],.62,.52);d=smin(d,cap(x,Y,Z,[2.3,-4.6,8.55],[4.1,-4.5,7.2],.52,.14),.2);return d+.025*Math.sin(X*14+Y*6)};
const brow=(X,Y,Z)=>{const x=abs(X);let d=cap(x,Y,Z,[1.3,2.55,8.75],[3.6,3.35,7.95],.42,.36);d=smin(d,cap(x,Y,Z,[3.6,3.35,7.95],[5.4,2.6,6.3],.36,.12),.3);return d+.025*Math.sin(X*13-Y*9)};
const teethU=(X,Y,Z)=>{const zz=7.95-.2*X*X;let d=max(abs(Z-zz)-.3,abs(Y+(5.45))-.6,abs(X)-2.4);d+=.12*(abs(Math.sin(X*Math.PI/.74))<.22?1:0);return d-.05};
const teethD=(X,Y,Z)=>{const zz=7.6-.21*X*X;let d=max(abs(Z-zz)-.3,abs(Y+(6.75))-.5,abs(X)-2.1);d+=.12*(abs(Math.sin(X*Math.PI/.6))<.22?1:0);return d-.05};

// ---------- gewichten ----------
const T=(n)=>bi[n];
function wTorso(x,y,z){const h=1-ss(98,109,y),s=ss(98,109,y)*(1-ss(114,127,y)),c=ss(114,127,y)*(1-ss(146,151,y)),n=ss(146,151,y);return [[T('hips'),h],[T('spine'),s],[T('chest'),c],[T('neck'),n]]}
function scale(w,f){return w.map(([b,v])=>[b,v*f])}
function wArm(x,y,z){const S=x>0?'L':'R',X=abs(x);const a=(X-arm[0])*AD[0]+(y-arm[1])*AD[1];const along=(X-elb[0])*AD[0]+(y-elb[1])*AD[1];
  const lat=(X-14.5)*.86-(y-143)*.38; let m=ss(-4.5,5.5,lat)*ss(-7,3,a); m*=ss(-10,-6,(X-arm[0])*.768+(y-arm[1])*.64);
  const f=ss(-4.2,4.2,along);const cl=ss(6,15,X)*ss(130,141,y)*(1-m)*.75;
  return [...scale(wTorso(x,y,z),1-m-cl),[T('cla'+S),cl],[T('arm'+S),m*(1-f)],[T('fore'+S),m*f]]}
function wLeg(x,y,z){const S=x>0?'L':'R',o=x>0?'R':'L';let t=ss(99,82,y-z*.15);const side=ss(-2.5,2.5,abs(x)*1);const k=ss(56,44,y);
  const mid=.5*(1-ss(0,3,abs(x)))*ss(78,88,y);
  return [...scale(wTorso(x,min(y,104),z),1-t),[T('thi'+S),t*(1-k)*(1-mid)],[T('thi'+o),t*(1-k)*mid],[T('shin'+S),t*k]]}
const LO={hoofd:1.6,handen:2,haar:2.6,jas:2.05,broek:2.05,riem:2,gesp:1.8,tas:2,boei:1.7,laars:2.1,lapjes:1.8,pet:2,klep:1.5,ster:1.7,penning:1.7,porto:1.8,snor:1.6,wenkbrauw:1.6,tandB:1.5,tandO:1.5};
const one=n=>()=>[[T(n),1]];
const wS=n=>(x)=>[[T(n+(x>0?'L':'R')),1]];
function wHead(x,y,z){const Y=y-HC[1],Z=z;const n=ss(-9.5,-14,Y+(Z-1)*.5);let j=0;
  const line=-5.92;const fr=ss(-1,3.5,Z);j=ss(line+.25+.09*x*x+ (abs(x)>2.4?1.2*(abs(x)-2.4):0),line-.35-.0*x-(abs(x)>2.4?1.6*(abs(x)-2.4):0),Y)*fr*(1-n);
  const c=ss(147,140,y);return [[T('jaw'),j],[T('neck'),n*(1-c)],[T('chest'),n*c],[T('head'),1-n-j]]}
function wHand(x,y,z){const S=x>0?'L':'R',X=abs(x)-wri[0],Y=y-wri[1],a=X*AD[0]+Y*AD[1],b=z-wri[2];
  const w=ss(-2.5,1.5,a);const th=ss(3.6,5.2,b+(a<3?(a-3)*.6:0)-max(0,a-8.6)*2)*ss(1.5,4,a);const fi=ss(7.6,9.8,a)*(1-th),td=ss(-1,1,(a-6)*.8+(b-6)*.6);
  let som=1e-9;const vg=FI.map(([fb,L])=>{const g=Math.exp(-(((b-fb*(1+.035*max(0,a-8.8)))/mix(.62,.40,ss(8.8,10.4,a)))**2));som+=g;const j=ss(-.8,.8,a-8.8-L*.5),l=ss(-.6,.6,a-8.8-L*.78);return [g,j,l]});
  return [[T('fore'+S),1-w],[T('thua'+S),w*th*(1-td)],[T('thub'+S),w*th*td],[T('hand'+S),w*(1-th)*(1-fi)],...vg.flatMap(([g,j,l],i)=>{const q=w*fi*g/som;return [[T(VN[i]+'a'+S),q*(1-j)],[T(VN[i]+'b'+S),q*j*(1-l)],[T(VN[i]+'c'+S),q*j*l]]})]}
function wBoot(x,y,z){const S=x>0?'L':'R';const t=ss(8,13.5,z+y*.25),s=ss(10,17,y);return [[T('shin'+S),s],[T('foot'+S),(1-s)*(1-t)],[T('toe'+S),(1-s)*t]]}

// ---------- kleuren (sRGB 0..1); mat = [ruwheid, metaal, pailletten, soort]  soort: 0 stof 1 huid 2 haar 3 oog 4 jas(kleurbaar) 5 tand 6 metaal
const hex=h=>[(h>>16)/255,(h>>8&255)/255,(h&255)/255],mc=(a,b,t)=>a.map((v,i)=>mix(v,b[i],clamp(t)));
function cHead(x,y,z){const X=abs(x),Y=y-HC[1],my=.09*x*x;
  let c=hex(0xdba683);c=mc(c,hex(0xc97a5e),.55*Math.exp(-(((X-4.6)/2)**2+((Y+2.4)/1.9)**2))*(z>3));c=mc(c,hex(0xcf7f66),.45*Math.exp(-((x/1.6)**2+((Y+2.6)/1.4)**2))*(z>8));
    c=mc(c,hex(0xb98a74),.5*ss(-3.8,-6,Y)*ss(-14,-10,Y)*ss(-2,1,z)*(.75+.25*noise(x*3,Y*3,z*3)));
    c=mc(c,hex(0x9c5a4a),.4*Math.exp(-(((X-3.15)/1.7)**2+((Y-.7)/1.2)**2))*(z>5));
    const lip=X<2.75&&z>6?ss(.85,.55,abs(Y+5.95-my)-.28*(1-(X/2.8)**2)):0;c=mc(c,hex(0xb5574f),.8*lip);
    if(len(X-3.15,Y-.5,z-6.3)<1.5&&z>6.4&&Y<1.3&&Y>-.3)c=mc(c,hex(0x5a2f28),.55);
    c=mc(c,hex(0x2a0a0b),ss(8.5,7.7,z)*(z>0?1:0)*ss(2.8,2.3,X)*ss(.75,.4,abs(Y+5.92-my)));return c}
const cHand=(x,y,z)=>{const a=(abs(x)-wri[0])*AD[0]+(y-wri[1])*AD[1];const X=(abs(x)-wri[0])*.768+(y-wri[1])*.64,b=z-wri[2];let k=mc(hex(0xd8a581),hex(0xc77d63),.35*ss(7,17,a));
  for(const [fb,L,r] of FI){const q=fb*(1+.035*(L*.93)),na=a-8.8-L*.93,nb=b-q;if(X>-.5+r*.45&&len(na/.76,nb/.56)<1)k=mc(hex(0xf0c9b4),hex(0xfbeee2),ss(.45,.62,na));
    const kn=max(Math.exp(-((a-8.8-L*.5)**2)*5),Math.exp(-((a-8.8)**2)*2.5))*Math.exp(-(nb**2)*2);k=mc(k,hex(0xb9674f),.32*kn*(X>0?1:0))}return k};
const flat=h=>()=>hex(h);
const NAVY=0x2b4687,DONKER=0x233666,ZWART=0x121318,GOUD=0xe0a83a,hd=f=>(x,y,z)=>f(x,y-HC[1],z);
// soort 4 = uniformstof: de shader tekent daar de blokband en de rugtekst op
const parts=[
 ['hoofd',hd(headD),[-9.5,144.6,-11.5],[9.5,178.1,12.5],.42,.27,wHead,cHead,[.5,0,0,1]],
 ['handen',hand,[47,78,-8.5],[72,107,9],.5,.33,wHand,cHand,[.55,0,0,1],1],
 ['jas',jacket,[-58,95,-17],[58,154.5,16],1.25,.85,wArm,flat(NAVY),[.62,0,0,4]],
 ['lapjes',lapje,[9,148,-5],[18.5,154,1],.5,.33,wS('cla'),x=>abs(abs(x)-16.2)<.55?hex(0xe8f22e):hex(ZWART),[.55,0,0,0],1],
 ['penning',penning,[-11.5,128,BZ-3],[-5.5,134,BZ+2.5],.4,.25,wTorso,flat(GOUD),[.34,.6,0,6]],
 ['porto',porto,[6,127,PZ-3],[11,138,PZ+3.5],.4,.28,wTorso,flat(ZWART),[.4,.1,0,0]],
 ['riem',riem,[-21,95.5,-17],[21,102.5,16],.8,.55,one('hips'),flat(ZWART),[.36,.05,0,6]],
 ['gesp',gesp,[-3.2,96,vlakR-1.4],[3.2,102,vlakR+1.6],.4,.28,one('hips'),flat(0xc9ced6),[.2,.95,0,6]],
 ['tas',tasjes,[-21.5,85,-5.5],[21.5,103,17],.75,.5,one('hips'),flat(ZWART),[.42,.05,0,6]],
 ['boei',boei,[-22,83,1],[-19,95,10],.34,.24,one('boei'),flat(0xd5dae2),[.16,1,0,6]],
 ['broek',pants,[-24,4,-17],[24,105,15],1.35,.95,wLeg,flat(DONKER),[.68,0,0,0]],
 ['laars',boot,[5,-.5,-9],[18,20,20],.75,.55,wBoot,flat(0x0c0c0f),[.2,.1,0,6],1],
 ['haar',hd(hair),[-10,157,-13],[10,178,10],.45,.3,one('head'),(x,y,z)=>mc(hex(0x2c1a10),hex(0x54331d),.5+.5*noise(x*1.3,y*.4,z*.4)),[.45,0,0,2]],
 ['pet',hd(pet),[-11.5,166,-14],[11.5,179.5,13],.6,.42,one('head'),flat(0x141d3a),[.7,0,0,4]],
 ['klep',hd(klep),[-9,164,-1],[9,171.5,15],.32,.24,one('head'),flat(0x07080c),[.08,.2,0,6]],
 ['ster',hd(petster),[-3,170.5,7],[3,177,14],.34,.24,one('head'),flat(GOUD),[.2,.95,0,6]],
 ['snor',hd(stache),[-5,158.4,6],[5,162.4,10.8],.25,.16,one('head'),flat(0x3c2414),[.5,0,0,2]],
 ['wenkbrauw',hd(brow),[-6.3,166,5.5],[6.3,169.1,10],.28,.18,one('head'),flat(0x3c2414),[.55,0,0,2]],
 ['tandB',hd(teethU),[-2.8,158.1,5.8],[2.8,160.2,8.6],.22,.13,one('head'),flat(0xf6f1e6),[.25,0,0,5]],
 ['tandO',hd(teethD),[-2.6,155.6,5.4],[2.6,158.6,8.3],.22,.14,one('jaw'),flat(0xefe9dc),[.25,0,0,5]],
];

// ---------- surface nets ----------
function net(f,lo,hi,h){const nx=Math.ceil((hi[0]-lo[0])/h)+1,ny=Math.ceil((hi[1]-lo[1])/h)+1,nz=Math.ceil((hi[2]-lo[2])/h)+1;const G=new Float32Array(nx*ny*nz).fill(9e9),I=(i,j,k)=>i+nx*(j+ny*k);
  const Q=4;for(let k=0;k<nz;k+=Q)for(let j=0;j<ny;j+=Q)for(let i=0;i<nx;i+=Q){const c=f(lo[0]+(i+Q/2)*h,lo[1]+(j+Q/2)*h,lo[2]+(k+Q/2)*h);const far=abs(c)>Q*h*1.9+.8;
    for(let c3=k;c3<min(k+Q,nz);c3++)for(let b=j;b<min(j+Q,ny);b++)for(let a=i;a<min(i+Q,nx);a++)G[I(a,b,c3)]=far?c:f(lo[0]+a*h,lo[1]+b*h,lo[2]+c3*h)}
  const V=[],vi=new Int32Array(nx*ny*nz).fill(-1),F=[];const E=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
  for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){const g=[];let m=0;for(let q=0;q<8;q++){const v=G[I(i+(q&1),j+(q>>1&1),k+(q>>2))];g.push(v);if(v<0)m|=1<<q}if(m===0||m===255)continue;
    let x=0,y=0,z=0,n=0;for(const [a,b] of E)if((g[a]<0)!==(g[b]<0)){const t=g[a]/(g[a]-g[b]);x+=mix(a&1,b&1,t);y+=mix(a>>1&1,b>>1&1,t);z+=mix(a>>2,b>>2,t);n++}
    vi[I(i,j,k)]=V.length;V.push([lo[0]+(i+x/n)*h,lo[1]+(j+y/n)*h,lo[2]+(k+z/n)*h])}
  const quad=(a,b,c,d,fl)=>{if(a<0||b<0||c<0||d<0)return;fl?F.push(a,c,b,a,d,c):F.push(a,b,c,a,c,d)};
  for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=G[I(i,j,k)]<0;
    if(s!==G[I(i+1,j,k)]<0)quad(vi[I(i,j-1,k-1)],vi[I(i,j,k-1)],vi[I(i,j,k)],vi[I(i,j-1,k)],!s);
    if(s!==G[I(i,j+1,k)]<0)quad(vi[I(i-1,j,k-1)],vi[I(i-1,j,k)],vi[I(i,j,k)],vi[I(i,j,k-1)],!s);
    if(s!==G[I(i,j,k+1)]<0)quad(vi[I(i-1,j-1,k)],vi[I(i,j-1,k)],vi[I(i,j,k)],vi[I(i-1,j,k)],!s)}
  return {V,F}}
const grad=(f,p,e)=>{const [x,y,z]=p;const n=[f(x+e,y,z)-f(x-e,y,z),f(x,y+e,z)-f(x,y-e,z),f(x,y,z+e)-f(x,y,z-e)];const l=len(...n)||1;return n.map(v=>v/l)};

function build(hi,ver){const P=[],N=[],C=[],M=[],SI=[],SW=[],IX=[];const ps=parts;
  const bounds=ps.map(p=>[p[2],p[3],p[1],p[9]]);
  const scene=(x,y,z)=>{let d=99;for(const [a,b,f,mir] of bounds){const X=mir?abs(x):x;const m=2;if(X<a[0]-m||X>b[0]+m||y<a[1]-m||y>b[1]+m||z<a[2]-m||z>b[2]+m)continue;d=min(d,f(X,y,z))}return d};
  const add=(p,n,c,ao,m,w)=>{P.push(...p);N.push(...n);C.push(...c,ao);M.push(...m);w=w.filter(a=>a[1]>.004).sort((a,b)=>b[1]-a[1]).slice(0,4);while(w.length<4)w.push([0,0]);const s=w.reduce((a,b)=>a+b[1],0)||1;w.forEach(a=>{SI.push(a[0]);SW.push(a[1]/s)})};
  for(const [naam,f,lo,hh,hl,hf,wf,cf,mat,mir] of ps){const h=hi?hf*({hoofd:1.0,handen:.72,klep:.75,pet:1.05,jas:.95,broek:1.1}[naam]??1.33):hl*(LO[naam]||1.7)*(ver?1.75:1);const N0=net(f,lo,hh,h);
    const and=ps.filter(p=>p[1]!==f&&!(/hoofd|tand/.test(naam)&&/tand|snor|wenk|haar|pet|klep/.test(p[0]))&&!(/snor|wenk|tand|penning|porto|lapjes|klep|ster|boei/.test(naam)));
    const weg=N0.V.map(v=>{for(const p of and){const X=p[9]?abs(v[0]):v[0];if(X<p[2][0]||X>p[3][0]||v[1]<p[2][1]||v[1]>p[3][1]||v[2]<p[2][2]||v[2]>p[3][2])continue;if(p[1](X,v[1],v[2])<-.75)return true}return false});
    const nr=new Int32Array(N0.V.length).fill(-1),V=[],F=[];for(let i=0;i<N0.F.length;i+=3){const t=[N0.F[i],N0.F[i+1],N0.F[i+2]];if(weg[t[0]]&&weg[t[1]]&&weg[t[2]])continue;for(const q of t){if(nr[q]<0){nr[q]=V.length;V.push(N0.V[q])}F.push(nr[q])}}
    for(const S of mir?[1,-1]:[1]){const b0=P.length/3;
      for(const v of V){const n=grad(f,v,naam==='haar'||naam==='snor'?.12:h*.35);
        let o=0,k=1;for(let i=1;i<=5;i++){const e=i*.9;o+=k*max(0,e-scene(v[0]+n[0]*e,v[1]+n[1]*e,v[2]+n[2]*e));k*=.62}
        const ao=clamp(1-.23*o,.12,1);const p=[v[0]*S,v[1],v[2]],w=wf(...p);add(p,[n[0]*S,n[1],n[2]],cf(...p),ao,mat,w)}
      for(let i=0;i<F.length;i+=3)S>0?IX.push(b0+F[i],b0+F[i+1],b0+F[i+2]):IX.push(b0+F[i],b0+F[i+2],b0+F[i+1])}
    if(hi)console.log(naam,V.length);let L=0,wie;for(let i=0;i<F.length;i+=3){const a=V[F[i]],b=V[F[i+1]];const l=len(a[0]-b[0],a[1]-b[1],a[2]-b[2]);if(l>L){L=l;wie=[a,b]}}if(!(L<3*h))console.log('LANG',naam,L,wie);const nn=V.filter(v=>!(abs(v[0]+v[1]+v[2])<999)).length;if(nn)console.log('NaN',naam,nn)}
  // ogen + bewegende bovenleden
  for(const [s,S] of [[1,'L'],[-1,'R']]){const c=[3.15*s,165.1,6.3];const a=hi?28:14,b=hi?20:10;let b0=P.length/3;
    for(let j=0;j<=b;j++)for(let i=0;i<=a;i++){const th=j/b*Math.PI,ph=i/a*2*Math.PI;const n=[Math.sin(th)*Math.cos(ph),Math.sin(th)*Math.sin(ph),Math.cos(th)];add(n.map((v,q)=>c[q]+v*1.25),n,n.map(v=>v*.5+.5),1,[.08,0,0,3],[[bi['eye'+S],1]])}
    for(let j=0;j<b;j++)for(let i=0;i<a;i++){const q=b0+j*(a+1)+i;IX.push(q,q+a+1,q+1,q+1,q+a+1,q+a+2)}
    b0=P.length/3;const u=16,w=10; // bovenlid: kapje, in rust omhoog gedraaid
    for(let j=0;j<=w;j++)for(let i=0;i<=u;i++){const ph=(i/u-.5)*2.5,la=mix(.42,1.75,j/w)-.1*Math.cos(ph*1.2)*0;const n=[Math.sin(ph)*Math.cos(la),Math.sin(la),Math.cos(ph)*Math.cos(la)];
      add(n.map((v,q)=>c[q]+v*(j===0?1.31:1.33)),n,j===0?(hex(0x3a1d18)):(hex(0xc88f70)),.9,[.5,0,0,1],[[bi['lid'+S],1]])}
    for(let j=0;j<w;j++)for(let i=0;i<u;i++){const q=b0+j*(u+1)+i;IX.push(q,q+1,q+u+1,q+1,q+u+2,q+u+1)}}
  const n=P.length/3;const wide=n>65535;const bufs=[Int16Array.from(P,v=>Math.round(v*160)),Int8Array.from(N,v=>Math.round(v*127)),Uint8Array.from(C,v=>Math.round(clamp(v)*255)),Uint8Array.from(M,(v,i)=>i%4===3?v:Math.round(v*255)),Uint8Array.from(SI),Uint8Array.from(SW,v=>Math.round(v*255)),wide?Uint32Array.from(IX):Uint16Array.from(IX)];
  const kop={n,ix:IX.length,wide,bones:B,off:[]};let o=0;for(const b of bufs){kop.off.push(o);o+=(b.byteLength+3)&~3}
  const js=Buffer.from(JSON.stringify(kop));const pad=(4-(js.length%4))%4;const out=Buffer.alloc(4+js.length+pad+o);out.writeUInt32LE(js.length+pad,0);js.copy(out,4);out.fill(32,4+js.length,4+js.length+pad);
  bufs.forEach((b,i)=>Buffer.from(b.buffer).copy(out,4+js.length+pad+kop.off[i]));
  const nm=new URL('../'+'billie'+(hi?'-fijn':ver?'-ver':'')+'.bin',import.meta.url);fs.writeFileSync(nm,out);console.log(nm.pathname,n,'punten',IX.length/3,'driehoeken',(out.length/1e6).toFixed(2)+'MB')}
const only=process.argv[2];
for(const [k,h,v] of [['bf',1],['b',0],['bv',0,1]])if(!only||only===k)build(h,v); // fijn = solo, ver = 32 agenten tegelijk
