import * as T from './drie.js';
import {laad,stofje,Figuur,H,PN} from './figuur.js';
import * as D from './dans.js';import * as G from './geluid.js';
const $=i=>document.getElementById(i),{sin,cos,PI,random,min,max,abs}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const test=location.hash.slice(1);
// ---------- beeld ----------
const r=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:test==='stil'});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
const S=new T.Scene();S.background=new T.Color(0x0b0612);S.fog=new T.Fog(0x120a1c,18,48);const cam=new T.PerspectiveCamera(24,1,.05,90);
{const e=new T.Scene(),pl=(x,y,z,w,h,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 pl(0,5,3,5,2,0xffd9a8,9);pl(-5,1,1,1.5,5,0x5a7cff,5);pl(5,1,0,1.5,5,0xff5a8a,5);pl(0,-4,0,9,9,0x402818,.6);for(let i=0;i<9;i++)pl(-4+i,2.6,5,.25,.25,0xffe6b0,16);e.background=new T.Color(0x14121e);const p=new T.PMREMGenerator(r);S.environment=p.fromScene(e,.03).texture;S.environmentIntensity=.5;p.dispose()}
const key=new T.SpotLight(0xffe0b8,4.4,0,.34,.5,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key,key.target);
const volg=new T.SpotLight(0xfff0d0,0,0,.055,.45,0);S.add(volg,volg.target);
const tegenA=new T.DirectionalLight(0x5b7bff,1.7),tegenB=new T.DirectionalLight(0xff4f8a,1.3);tegenA.position.set(-6,7,-7);tegenB.position.set(7,5,-6);S.add(tegenA,tegenB);
const hemel=new T.HemisphereLight(0x8a7cc0,0x3a1c20,.55);S.add(hemel);
const eng=new T.PointLight(0xcfe8ff,0,4,1);eng.position.set(.35,-28.0,.9);S.add(eng);const eng2=new T.PointLight(0x46d07a,0,4,1);eng2.position.set(-.6,-29.2,.3);S.add(eng2);
// ---------- podium ----------
const zaal=new T.Group();S.add(zaal);const HO=1.66,DI=1.4,SX=1.2;let lampen=[],rijen=0,kolommen=0,breed=0;
const plankT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=`hsl(${14+random()*8},38%,${15+random()*6}%)`;x.fillRect(i*32,0,31,256);x.strokeStyle='#0004';for(let k=0;k<7;k++){x.beginPath();const y=i*32+random()*31;x.moveTo(y,0);x.bezierCurveTo(y+3,90,y-3,170,y,256);x.stroke()}x.fillStyle='#000a';x.fillRect(i*32+31,0,1,256)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
const vloerM=new T.MeshStandardMaterial({map:plankT,roughness:.34,metalness:.1}),frontM=new T.MeshStandardMaterial({color:0x430a18,roughness:.38,metalness:.25}),goud=new T.MeshStandardMaterial({color:0xd8a02e,roughness:.28,metalness:.95});
const gloedT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffe9b8aa');g.addColorStop(.45,'#ff9a3a33');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const doekM=new T.MeshStandardMaterial({color:0x17305c,roughness:.7,metalness:.05,side:T.DoubleSide});
const bundelM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:new T.Color(0xffdca8)},s:{value:.1}},vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 k;uniform float s;varying float h;varying vec3 n,v;void main(){float e=pow(abs(dot(n,v)),2.);gl_FragColor=vec4(k*s*e*h*h,1.);}'});
const bundels=[];
function bouwZaal(){for(const o of[...zaal.children]){zaal.remove(o);o.geometry?.dispose()}lampen=[];bundels.length=0;breed=kolommen*SX+.55;const B=max(breed+9,16);
  const vl=new T.Mesh(new T.PlaneGeometry(B,14),vloerM);const uv=vl.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*B/1.6,uv.getY(i)*8);vl.rotation.x=-PI/2;vl.position.z=4;vl.receiveShadow=true;zaal.add(vl);
  const pos=[];for(let i=0;i<rijen;i++){const y=i*HO,z=-i*DI;if(i){const m=new T.Mesh(new T.BoxGeometry(B,HO,DI),[frontM,frontM,vloerM,frontM,frontM,frontM]);const u=m.geometry.attributes.uv;for(let k=8;k<12;k++)u.setXY(k,u.getX(k)*B/1.6,u.getY(k));m.position.set(0,y-HO/2,z);m.receiveShadow=true;zaal.add(m);
      const l=new T.Mesh(new T.BoxGeometry(B,.07,.07),goud);l.position.set(0,y-.02,z+DI/2+.02);zaal.add(l);const l2=l.clone();l2.position.y=y-.3;zaal.add(l2);
      const rib=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,HO-.36,8),frontM,Math.floor(B/.22));const M=new T.Matrix4();for(let k=0;k<rib.count;k++)rib.setMatrixAt(k,M.makeTranslation(-B/2+k*.22,y-.3-(HO-.36)/2,z+DI/2));rib.receiveShadow=true;zaal.add(rib);
      for(let x=-B/2;x<B/2;x+=.3)pos.push([x,y-.16,z+DI/2+.06])}}
  const top=rijen*HO+3.6,za=-rijen*DI-.6;
  // doek met plooien
  const dg=new T.PlaneGeometry(B+4,top+4,220,1),dp=dg.attributes.position;for(let i=0;i<dp.count;i++){const x=dp.getX(i);dp.setZ(i,.16*sin(x*5.2)+.07*sin(x*11.3+1))}dg.computeVertexNormals();const d=new T.Mesh(dg,doekM);d.position.set(0,top/2,za);zaal.add(d);
  // lichtbak: reusachtige bierdop met lampjes
  const cy=(rijen-1)*HO+1.55,R0=max(1.75,min(2.3,breed*.42));const vorm=[];const n=21*8;const kr=new T.Mesh(new T.CylinderGeometry(R0,R0*1.05,.22,n,1),goud),kp=kr.geometry.attributes.position;for(let i=0;i<kp.count;i++){const x=kp.getX(i),z=kp.getZ(i),a=Math.atan2(z,x),q=Math.hypot(x,z);if(q>.1){const f=1+.045*cos(a*21);kp.setX(i,x*f);kp.setZ(i,z*f)}}kr.geometry.computeVertexNormals();kr.rotation.x=PI/2;kr.position.set(0,cy,za+.45);zaal.add(kr);
  const sc=new T.Mesh(new T.CylinderGeometry(R0*.86,R0*.86,.06,64),new T.MeshStandardMaterial({color:0x4a0a16,roughness:.3,metalness:.3}));sc.rotation.x=PI/2;sc.position.set(0,cy,za+.6);zaal.add(sc);
  for(let i=0;i<21;i++){const a=i/21*2*PI;pos.push([cos(a)*R0*.93,cy+sin(a)*R0*.93,za+.68])}for(let k=0;k<12;k++)for(let j=2;j<7;j++){const a=k/12*2*PI+.13;pos.push([cos(a)*R0*.118*j,cy+sin(a)*R0*.118*j,za+.68])}
  const bol=new T.InstancedMesh(new T.SphereGeometry(.036,8,6),new T.MeshBasicMaterial({color:0xffffff}),pos.length);const M=new T.Matrix4();pos.forEach((p,i)=>{bol.setMatrixAt(i,M.makeTranslation(...p));bol.setColorAt(i,new T.Color(1,.8,.5))});zaal.add(bol);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3));pg.setAttribute('color',new T.Float32BufferAttribute(pos.flatMap(()=>[1,.8,.5]),3));const pt=new T.Points(pg,new T.PointsMaterial({size:.34,map:gloedT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}));zaal.add(pt);lampen={bol,pt,n:pos.length};
  for(let i=0;i<4;i++){const L=top+3,g=new T.ConeGeometry(1.15,L,32,1,true);g.translate(0,-L/2,0);const m=new T.Mesh(g,bundelM.clone());m.material.uniforms.k.value.set([0xffd9a0,0x7a9bff,0xff7aa8,0xffd9a0][i]);m.position.set((i-1.5)*breed*.42,top+1.6,za+1.4);zaal.add(m);bundels.push(m)}
  // licht richten
  const mid=(rijen-1)*HO/2+1;key.position.set(3,mid+7,15);key.target.position.set(0,mid,-rijen*DI/2);key.angle=Math.atan(max(breed*.62,(rijen*HO+2)*.6)/16);key.shadow.camera.near=6;key.shadow.camera.far=34}
let lichtstand=1;function lampjes(t){const c=new T.Color(),{bol,pt,n}=lampen;if(!n)return;const pc=pt.geometry.attributes.color;for(let i=0;i<n;i++){const v=(.35+.9*max(0,sin(i*1.05-t*5))**2)*lichtstand+.012;c.setRGB(1.5*v,1.05*v,.5*v);bol.setColorAt(i,c);pc.setXYZ(i,v*.62,v*.4,v*.16)}bol.instanceColor.needsUpdate=true;pc.needsUpdate=true;bundels.forEach((b,i)=>{b.rotation.z=.22*sin(t*.5+i*1.7);b.rotation.x=-.32+.08*sin(t*.37+i);b.material.uniforms.s.value=.13*lichtstand})}
// mist voor de ondoden
const mist=[];{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,0,64,64,64);g.addColorStop(0,'#ffffff66');g.addColorStop(.5,'#ffffff22');g.addColorStop(1,'#fff0');x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);for(let i=0;i<26;i++){const s=new T.Sprite(new T.SpriteMaterial({map:t,color:0x5f8f86,transparent:true,opacity:0,depthWrite:false,depthTest:false}));s.userData={x:(random()-.5)*9,z:random()*5-.4,v:(random()-.5)*.5};s.scale.set(3.6,1.0,1);S.add(s);mist.push(s)}}
let mistig=0;function mistje(t){for(const s of mist){const u=s.userData;s.position.set(((u.x+u.v*t+50)%10)-5,.22+.1*sin(t*.6+u.x),u.z);s.material.opacity=.26*mistig;s.visible=mistig>.01}}

// ---------- dansers ----------
const KLEUR=[0x0f8a62,0x1f57b8,0x9a1f66,0xb8740e,0x5b2aa8,0xb02a22];let mod={},dansers=[],lijken=[],kop,fase='laad',aantal=+(ls('billie_n')||12),kwaad=-1,over=0,t0=0,schud=0;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}}
class Danser{constructor(i,rij,kol){this.i=i;this.f=new Figuur(mod.billie,stofje(KLEUR[(i*5+rij)%6]));this.f.mat.userData.u.uRand.value.set(.10,.10,.2);this.rij=rij;const n=min(kolommen,aantal-rij*kolommen);this.x=(kol-(n-1)/2)*SX;this.z=-rij*DI-.28;this.f.o.position.set(this.x,rij*HO,this.z);this.zaad=random();this.pi=(i*4+(random()*3|0))%D.POSES.length;this.p=D.POSES[this.pi];this.van=this.p;this.w=2;this.st='leef';this.volgende=2+random()*7;this.draai=0;S.add(this.f.o);this.uit=this.p}
  nieuw(){let q;const bezet=dansers.filter(d=>d!==this&&d.st==='leef'&&abs(d.rij-this.rij)+abs(d.x-this.x)/SX<1.6).map(d=>d.pi);let k=0;do q=random()*D.POSES.length|0;while((q===this.pi||bezet.includes(q))&&++k<12);this.van=this.uit;this.pi=q;this.p=D.POSES[q];this.w=0}
  stap(dt,t,tel){const f=this.f;
    if(this.st==='leef'){if(fase==='spel'||fase==='start'){this.volgende-=dt;if(this.volgende<0&&tel%1<.15){this.nieuw();this.volgende=4+random()*8}}this.w=min(1,this.w+dt/.62);const b=D.leef(this.p,t,this.zaad,tel);this.uit=this.w<1?D.stap(this.van,b,this.w):b;f.kijk=[.25*sin(t*.5+this.zaad*9),.05];f.zet(this.uit,dt);return}
    this.s+=dt;const s=this.s;
    if(this.st==='veilig'){ // uitroep, kwartslag, en glijden maar
      const doel=-this.kant*PI/2;let p;
      if(s<.5)p=D.stap(this.van,D.UITROEP,cl(s/.26));
      else{const g=(s-.5)/.4;const m=D.glij(max(0,g-.9));p=g<.9?D.stap(D.UITROEP,m,g/.9):m;this.f.o.rotation.y=doel*ss(0,1,(s-.5)/.36);this.f.o.position.z=this.z+.62*ss(.45,.95,s);const afst=max(0,g-.9)*D.GLIJ/100;this.f.o.position.x=this.x+this.kant*afst;
        if(abs(this.f.o.position.x)>breed/2+1.3+this.ruim){this.klaar();return}}
      this.uit=p;f.lid=s<.5?.75*ss(.05,.2,s):.12;f.kijk=[0,0];f.zet(p,dt);
      if(volgt===this){volg.target.position.set(f.o.position.x,f.o.position.y+.95,f.o.position.z);volg.position.set(-1.5,f.o.position.y+7,15);volg.intensity=mix(volg.intensity,5,.15)}return}
    if(this.st==='kwaad'){const p=new Float32Array(this.van);const k=ss(.1,1.1,s);p[9]=mix(p[9],.22,k);p[10]=mix(p[10],-(p[4]+p[7]),k);p[11]=mix(p[11],.42*ss(1.0,1.15,s),k);p[44]=.42*ss(1.0,1.25,s);p[6]+=.02*sin(s*55)*k;f.lid=s<.95?ss(.35,.8,s):0;f.kijk=[0,0];const u=f.mat.userData.u;u.uGloei.value=ss(.93,1.05,s)*2.4;u.uOog.value.set(0xc9ff6a);f.zet(p,dt);return}
    f.zet(this.uit,0)}
  klaar(){this.st='weg';S.remove(this.f.o);this.f.weg();if(volgt===this)volgt=null}}
let volgt=null;
function rooster(){const a=innerWidth/innerHeight;if(a<.95)kolommen=aantal<=6?2:3;else kolommen=aantal<=6?6:aantal===9?5:6;rijen=Math.ceil(aantal/kolommen)}
function opstellen(){for(const d of dansers)if(d.st!=='weg')d.klaar();rooster();bouwZaal();dansers=[];for(let i=0;i<aantal;i++)dansers.push(new Danser(i,Math.floor(i/kolommen),i%kolommen));kwaad=random()*aantal|0;over=aantal;for(const l of lijken)S.remove(l.f.o);maat()}
// ---------- camera ----------
const kijk={p:new T.Vector3(),n:new T.Vector3()},wil={p:new T.Vector3(),n:new T.Vector3(),fov:24};let traag=3;
function overzicht(){const a=cam.aspect;const hoog=(rijen-1)*HO+2.35,W=breed+.1;const t=Math.tan(12*PI/180);const nut=.80;const d=max(hoog/2/t/nut,W/2/t/a)+.6;const my=hoog/2-.05;wil.p.set(0,my+1.7,d);wil.n.set(0,my+.02*hoog,-(rijen-1)*DI/2);wil.fov=24}
function hero(){const m=dansers[Math.min(1,kolommen-1)];const a=cam.aspect;wil.p.set(m.x+.3,1.25,a<1?4.9:4.6);wil.n.set(m.x,a<1?1.12:1.0,-.3);wil.fov=a<1?34:30}
function maat(){const w=innerWidth,h=innerHeight;r.setPixelRatio(min(devicePixelRatio||1,test==='stil'?1:2)*schaal);r.setSize(w,h,false);cam.aspect=w/h;if(fase==='start'||fase==='laad')hero();else if(fase==='spel')overzicht()}
let schaal=1;addEventListener('resize',()=>{const o=kolommen;if(fase==='start'){opstellen()}maat()});
function cameraNu(){kijk.p.copy(wil.p);kijk.n.copy(wil.n);cam.fov=wil.fov}
// ---------- verloop ----------
const zeg=x=>{const z=$('zeg');z.textContent=x;z.classList.remove('pop');void z.offsetWidth;z.classList.add('pop')};
const stand=()=>$('tel').textContent=over===1?'Nog 1 danser':`Nog ${over} dansers, kans 1 op ${over}`;
function toon(...ids){for(const i of['start','hud','eind'])$(i).classList.toggle('weg',!ids.includes(i))}
function begin(){G.wek();G.voorbereid();fase='spel';toon('hud');stand();zeg('Tik een danser aan');overzicht();traag=1.7;G.muziek('disco',.75);lichtstand=1}
function raak(x,y){if(fase!=='spel')return;let best,bd=1e9;const v=new T.Vector3();for(const d of dansers)if(d.st==='leef'){const q=d.f.o.position;v.set(q.x,q.y+1.0,q.z).project(cam);const sx=(v.x+1)/2*innerWidth,sy=(1-v.y)/2*innerHeight;v.set(q.x,q.y+2,q.z).project(cam);const h=abs(sy-(1-v.y)/2*innerHeight);const e=Math.hypot((x-sx)/(h*.72),(y-sy)/(h*1.12));if(e<bd){bd=e;best=d}}
  if(!best||bd>1)return;kies(best)}
function kies(d){d.van=d.uit;d.s=0;if(d.i===kwaad){fout(d);return}
  d.st='veilig';d.kant=d.x<-.01?-1:d.x>.01?1:random()<.5?-1:1;d.ruim=0;volgt=d;volg.intensity=2;G.hihi();over--;stand();zeg(over===1?'Er is er nog maar één over…':'Veilig! Geef door')}
function fout(d){fase='fout';t0=klokT;d.st='kwaad';slecht=d;G.stop();zeg('');toon();volgt=null;const q=d.f.o.position;volg.target.position.set(q.x,q.y+1.1,q.z);volg.position.set(-1.5,q.y+7,15);volg.intensity=4.5;wil.p.set(q.x*.7,q.y+1.45,q.z+6.2);wil.n.set(q.x,q.y+1.35,q.z);traag=1.6;wil.fov=24}
let slecht,klokT=0,dansStart=0,vlag={};
const PLEK=[[0,2.7],[-.95,1.55],[.95,1.55],[-1.75,.45],[1.75,.45],[0,.35]];
function maakLijken(){if(!lijken.length)for(let i=0;i<PLEK.length;i++){const m=stofje([0x6e2038,0x55561c,0x1f4a55,0x4a2a60,0x6a4316,0x2a4a2c][i],true);m.userData.u.uRand.value.set(.05,.16,.14);m.userData.u.uGloei.value=.5;lijken.push({f:new Figuur(mod.ondood,m),z:(i*.37+.21)%1})}}
const smal=()=>cl(cam.aspect/.62,.72,1.35);
function engFase(t,dt){
  if(fase==='fout'){lichtstand=1-ss(.1,.9,t);key.intensity=4.4*(1-.93*ss(.05,.8,t));hemel.intensity=.55*(1-.8*ss(.05,.8,t));S.environmentIntensity=.5*(1-.75*ss(.05,.8,t));
    if(t>1.45)volg.intensity=0;if(t>1.45){tegenA.intensity=tegenB.intensity=.05;S.environmentIntensity=.02;key.intensity=hemel.intensity=0}
    if(t>1.95){$('zwart').style.opacity=1}
    if(t>2.35){fase='schrik';t0=klokT;$('zwart').style.opacity=0;G.schrik();navigator.vibrate?.([80,40,300]);kop??=new Figuur(mod.fijn||mod.ondood,(()=>{const m=stofje(0x6e2038,true);m.userData.u.uGloei.value=1.6;return m})());S.add(kop.o);kop.o.position.set(0,-30,0);S.fog.near=1;S.fog.far=6;S.background.set(0)}}
  else if(fase==='schrik'){const k=1-(1-cl(t/.2))**3;const hap=.56+.28*sin(t*38)*(t<.9?1:.3);const p=H({hip:[0,-4,0],to:[.35*k,.1*sin(t*23),.06*sin(t*31)],hd:[-.35*k+.05*sin(t*47),.12*sin(t*29),.3*k+.12*sin(t*21)],mond:hap,aL:[.55,.25+.4*k,.8,-.1,.5,.9,-.6,-.5],aR:[.6,.1+.4*k,.8,-.05,.45,.95,-.6,-.4],gL:[.25,.35,.1],gR:[.2,.4,.1]});
    kop.o.position.z=mix(-1.5,-.02,k)+.12*t;kop.kijk=[0,.05];kop.zet(p,dt);const hx=new T.Vector3().setFromMatrixPosition(kop.b.head.matrixWorld);cam.position.set(.02*sin(t*61),hx.y+.05+.02*sin(t*53),cam.aspect<1?.84:.74);cam.lookAt(hx.x*.6,hx.y+.045,hx.z);cam.rotation.z+=.05*sin(t*43);cam.fov=mix(46,cam.aspect<1?33:36,cl(t/1.1));cam.updateProjectionMatrix();
    const fl=t<.08?1.7:(sin(t*70)>-.35?1:.25);eng.intensity=4.2*fl;eng2.intensity=2.4*fl;if(t>1.12)$('zwart').style.opacity=1;if(t>1.42)naarDans()}
  else if(fase==='dans'||fase==='uit'){const tel=(test!=='stil'&&G.tel())||((klokT-t0)/G.TEL);const loop=tel-dansStart;t=tel*G.TEL;$('zwart').style.opacity=max(0,1-t*2.2);mistig=ss(0,1.5,t);
    const flits=(tel%4<.12)?.5:0;key.intensity=1.5+flits;volg.intensity=4.2;tegenA.intensity=3.2+.8*sin(t*2);tegenB.intensity=2.4;
    lijken.forEach((l,i)=>{const [X,Z]=PLEK[i],x=X*smal(),kant=X?Math.sign(X):-1;const ver=2.9+abs(X)*.2+i*.18;const T0=dansStart*G.TEL-.25;const nog=max(0,T0-t);const q=l.f.o.position;let p;
      if(nog>0){const w=D.strompel(t,l.z);q.set(x+kant*nog*.66,0,Z-nog*.1);l.f.o.rotation.y=-kant*1.25*ss(.0,1.1,nog);p=w;if(nog<.7)p=D.stap(D.ondans(0,l.z),w,nog/.7)}
      else{q.set(x,0,Z);l.f.o.rotation.y=0;let lt=loop;if(lt>D.DANSLENGTE+2)lt=(lt-2)%D.DANSLENGTE;p=D.ondans(min(lt,D.DANSLENGTE+1),l.z);if(loop>D.DANSLENGTE+2&&lt<.8)p=D.stap(D.ondans(D.DANSLENGTE,l.z),D.ondans(lt,l.z),lt/.8)}
      l.f.kijk=[0,.05];l.f.zet(p,dt)});
    const a=cam.aspect,ver=a<1?mix(9.4,8.2,cl((a-.42)/.3)):8.4;
    // drie shots
    if(loop<16){const k=ss(-6,16,loop);wil.p.set(mix(-1.4,.9,k),mix(1.9,1.0,k),mix(ver+1.6,ver-.3,k));wil.n.set(0,1.15,1);wil.fov=30;traag=loop<-5.5?99:2.5}
    else if(loop<24.2){const k=ss(16,24,loop);wil.p.set(mix(1.5,-.5,k),mix(1.5,.42,k),2.7+mix(4.3,4.7,k)*(a<1?1.05:.8));wil.n.set(0,mix(.75,1.2,k),2.2);wil.fov=a<1?33:28;traag=loop<16.15?99:3}
    else{const k=ss(24,32,min(loop,32));wil.p.set(mix(1.2,0,k),mix(.7,1.25,k),ver+mix(.6,-.7,k));wil.n.set(0,1.2,1);wil.fov=30;traag=loop<24.35?99:2.5}
    if(!vlag.k1&&t>.5){vlag.k1=1;G.kreun(0)}if(!vlag.k2&&t>1.6){vlag.k2=1;G.kreun(1)}if(!vlag.k3&&t>2.5){vlag.k3=1;G.kreun(2)}
    if(fase==='dans'&&loop>=D.DANSLENGTE)uitslag()}}
function naarDans(){fase='dans';t0=klokT;vlag={};kop&&S.remove(kop.o);eng.intensity=eng2.intensity=0;maakLijken();for(const l of lijken){l.f.veer={};S.add(l.f.o)}
  S.background.set(0x070d14);S.fog.color.set(0x0a161c);S.fog.near=6;S.fog.far=26;S.environmentIntensity=.3;lichtstand=.1;hemel.color.set(0x6fae9e);hemel.intensity=.55;key.color.set(0xcfe6d0);key.position.set(3.5,6.5,11);key.target.position.set(0,.9,1.4);key.angle=.33;key.shadow.camera.near=3;key.shadow.camera.far=20;tegenA.color.set(0x43c79a);tegenB.color.set(0x8a4fd0);volg.color.set(0xe8ffd8);volg.position.set(-2.5,6,9);volg.target.position.set(0,1,2.4);volg.angle=.16;
  if(slecht&&slecht.st==='kwaad')slecht.klaar();G.muziek('eng',1);dansStart=8}
function uitslag(){if(fase==='uit')return;fase='uit';G.dreun();schud=1;toon('eind');const l=$('leut');l.classList.remove('knal');void l.offsetWidth;l.classList.add('knal');const o=document.querySelector('#eind .onder');o.style.opacity=0;o.style.pointerEvents='none';$('weer').disabled=true;setTimeout(()=>{o.style.opacity=1;$('weer').disabled=false;o.style.pointerEvents=''},1300);G.demp(.55,1.5)}
function licht0(){S.background.set(0x0b0612);S.fog.color.set(0x120a1c);S.fog.near=18;S.fog.far=48;S.environmentIntensity=.5;lichtstand=1;mistig=0;hemel.color.set(0x8a7cc0);hemel.intensity=.55;key.color.set(0xffe0b8);key.intensity=4.4;tegenA.color.set(0x5b7bff);tegenB.color.set(0xff4f8a);tegenA.intensity=1.7;tegenB.intensity=1.3;volg.color.set(0xfff0d0);volg.intensity=0;volg.angle=.055;$('zwart').style.opacity=0}
function opnieuw(){licht0();fase='spel';opstellen();overzicht();cameraNu();begin()}
// ---------- lus ----------
let dtGem=.016,telDt=0;
function beeldje(dt,stil){klokT+=dt;const t=klokT;const tel=fase==='spel'?(G.tel()||t/G.TEL):t/G.TEL;
  const eng_=fase==='dans'||fase==='uit';for(const d of dansers)if(d.st!=='weg'){d.f.o.visible=fase!=='schrik'&&!eng_;if(eng_){if(!vlag['f'+d.i]){vlag['f'+d.i]=1;d.f.zet(d.uit,0)}}else if(fase!=='schrik'){if(fase==='fout'&&d.st==='leef')continue;d.stap(dt,t,tel)}}
  if(!volgt&&fase==='spel')volg.intensity*=Math.exp(-dt*5);
  if(['fout','schrik','dans','uit'].includes(fase))engFase(t-t0,dt);lampjes(t);mistje(t);
  if(fase!=='schrik'){const k=1-Math.exp(-dt*traag);kijk.p.lerp(wil.p,k);kijk.n.lerp(wil.n,k);cam.fov+=(wil.fov-cam.fov)*k;schud*=Math.exp(-dt*5);cam.position.copy(kijk.p);if(fase==='start')cam.position.x+=.25*sin(t*.4);cam.position.x+=schud*.12*sin(t*70);cam.position.y+=schud*.12*sin(t*83);cam.lookAt(kijk.n);cam.updateProjectionMatrix()}
  if(!stil)r.render(S,cam)}
let vorig=0;function lus(n){const dt=min(.05,(n-vorig)/1000||.016);vorig=n;beeldje(dt);
  // traag toestel: iets minder pixels
  if(document.visibilityState==='visible'){dtGem=mix(dtGem,dt,.03);if(++telDt>90&&dtGem>.027&&schaal>.55){schaal*=.82;telDt=0;dtGem=.018;maat()}}requestAnimationFrame(lus)}
$('go').onclick=()=>{ls('billie_n',aantal);begin()};$('weer').onclick=()=>{G.tikje();opnieuw()};
const knop=()=>document.querySelectorAll('.keus button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===aantal));document.querySelectorAll('.keus button').forEach(b=>b.onclick=()=>{G.wek();G.tikje();aantal=+b.dataset.n;knop();if(fase==='start'){opstellen();cameraNu()}});knop();
$('c').addEventListener('pointerdown',e=>{if(G.nu())G.wek();if(fase==='spel')raak(e.clientX,e.clientY);else if(fase==='dans'&&klokT-t0>4)uitslag()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)G.demp(0,.1);else if(G.nu()){G.wek();G.demp(fase==='uit'?.55:fase==='dans'?1:.75)}});
try{[mod.billie,mod.ondood]=await Promise.all([laad('billie.bin'),laad('ondood.bin')]);opstellen();fase='start';hero();cameraNu();$('go').textContent='Spelen';$('go').disabled=false;maakLijken();
  if(test!=='stil'){requestAnimationFrame(lus);laad('ondood-fijn.bin').then(m=>mod.fijn=m,()=>{})}
  window.billie={beeldje,kies:i=>kies(dansers[i]),begin,get fase(){return fase},get kwaad(){return kwaad},dansers,mod,laad,r,naarDans,uitslag,cam,zetN:n=>{aantal=n;opstellen();cameraNu()},zetTijd:x=>{t0=klokT-x},G};
}catch(e){console.error(e);$('go').textContent='Laden mislukt, ververs de pagina'}
