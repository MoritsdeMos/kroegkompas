import * as T from './drie.js';
import {laad,stofje,Figuur} from './figuur.js';
import * as D from './dans.js';import {Solo,T as TT,LANG} from './solo.js';import {Bh} from './bh.js';import * as G from './geluid.js';
const $=i=>document.getElementById(i),{sin,cos,PI,random,min,max,abs}=Math,cl=(x,a=0,b=1)=>max(a,min(b,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},mix=(a,b,t)=>a+(b-a)*t;
const test=location.hash.slice(1);
// ---------- beeld ----------
const r=new T.WebGLRenderer({canvas:$('c'),antialias:true,powerPreference:'high-performance',preserveDrawingBuffer:test==='stil'});
r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap;r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;
const S=new T.Scene();S.background=new T.Color(0x0b0612);S.fog=new T.Fog(0x120a1c,18,48);const cam=new T.PerspectiveCamera(24,1,.05,90);
{const e=new T.Scene(),pl=(x,y,z,w,h,c,i)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,0,0);e.add(m)};
 pl(0,5,3,5,2,0xffd9a8,9);pl(-5,1,1,1.5,5,0x5a7cff,5);pl(5,1,0,1.5,5,0xff5a8a,5);pl(0,-4,0,9,9,0x402818,.6);for(let i=0;i<9;i++)pl(-4+i,2.6,5,.25,.25,0xffe6b0,16);e.background=new T.Color(0x14121e);const p=new T.PMREMGenerator(r);S.environment=p.fromScene(e,.03).texture;S.environmentIntensity=.5;p.dispose()}
const key=new T.SpotLight(0xffe0b8,6.2,0,.34,.5,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.bias=-.0006;key.shadow.normalBias=.03;S.add(key,key.target);
const volg=new T.SpotLight(0xfff0d0,0,0,.055,.45,0);S.add(volg,volg.target);
const tegenA=new T.DirectionalLight(0x5b7bff,1.7),tegenB=new T.DirectionalLight(0xff4f8a,1.3);tegenA.position.set(-6,7,-7);tegenB.position.set(7,5,-6);S.add(tegenA,tegenB);
const hemel=new T.HemisphereLight(0x8a7cc0,0x3a1c20,.95);S.add(hemel);
// ---------- podium ----------
const zaal=new T.Group(),solozaal=new T.Group();S.add(zaal,solozaal);solozaal.visible=false;let HO=1.54;const DI=1.4;let SX=1.2;let lampen=[],rijen=0,kolommen=0,breed=0;
const plankT=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const x=c.getContext('2d');for(let i=0;i<8;i++){x.fillStyle=`hsl(${14+random()*8},38%,${15+random()*6}%)`;x.fillRect(i*32,0,31,256);x.strokeStyle='#0004';for(let k=0;k<7;k++){x.beginPath();const y=i*32+random()*31;x.moveTo(y,0);x.bezierCurveTo(y+3,90,y-3,170,y,256);x.stroke()}x.fillStyle='#000a';x.fillRect(i*32+31,0,1,256)}const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;return t})();
const vloerM=new T.MeshStandardMaterial({map:plankT,roughness:.34,metalness:.1}),frontM=new T.MeshStandardMaterial({color:0x430a18,roughness:.38,metalness:.25}),goud=new T.MeshStandardMaterial({color:0xd8a02e,roughness:.28,metalness:.95});
const gloedT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'#fff');g.addColorStop(.18,'#ffe9b8aa');g.addColorStop(.45,'#ff9a3a33');g.addColorStop(1,'#0000');x.fillStyle=g;x.fillRect(0,0,64,64);return new T.CanvasTexture(c)})();
const doekM=new T.MeshStandardMaterial({color:0x3d0a16,roughness:.75,metalness:.05,side:T.DoubleSide});
const bundelM=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{k:{value:new T.Color(0xffdca8)},s:{value:.1},m:{value:0}},vertexShader:'varying float h;varying vec3 n,v;void main(){h=uv.y;n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform vec3 k;uniform float s,m;varying float h;varying vec3 n,v;void main(){float e=pow(abs(dot(n,v)),2.);gl_FragColor=vec4(k*s*e*mix(m,1.,h*h),1.);}'});
const bundels=[];let bordH=2.3;const breedbeeld=()=>innerWidth/innerHeight>.95;
function bordT(a){const c=document.createElement('canvas'),W=1536,Hh=Math.round(W/a);c.width=W;c.height=Hh;const x=c.getContext('2d');const g=x.createRadialGradient(W/2,Hh/2,10,W/2,Hh/2,W*.6);g.addColorStop(0,'#24407f');g.addColorStop(1,'#0a1130');x.fillStyle=g;x.fillRect(0,0,W,Hh);
  const k=30;for(let i=0;i*k<W;i++)for(let j=0;j<2;j++){for(const y of[72+j*k,Hh-72-(2-j)*k]){if(a>3||i*k<78||i*k>W-108)continue;x.fillStyle=(i+j)%2?'#e8f22e':'#1d4fb8';x.fillRect(i*k,y,k,k)}}
  x.textAlign='center';x.textBaseline='middle';x.lineJoin='round';const zet=(t,y,h,mw)=>{x.font=`${h}px Bangers,Impact,sans-serif`;const m=x.measureText(t).width,s=Math.min(1,mw/m),b=Math.min(1.45,mw/(m*s));x.font=`${h*s}px Bangers,Impact,sans-serif`;x.save();x.translate(W/2,0);x.scale(b,1);x.translate(-W/2,0);for(let i=16;i>0;i--){x.fillStyle=i>9?'#5c0d0b':'#c22a1e';x.fillText(t,W/2+i*.35,y+i)}x.strokeStyle='#3a0806';x.lineWidth=7;x.strokeText(t,W/2,y);const f=x.createLinearGradient(0,y-h*s/2,0,y+h*s/2);f.addColorStop(0,'#fff0a8');f.addColorStop(.5,'#ffc93c');f.addColorStop(1,'#f59a12');x.fillStyle=f;x.fillText(t,W/2,y);x.restore()};
  if(a>3)zet('Billie Leuter',Hh/2+4,Hh*.74,W*.86);else{const b=126,h=(Hh-2*b)/2;zet('Billie',b+h*.52,h*1.14,W*.84);zet('Leuter',b+h*1.5,h*1.14,W*.84)}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function bouwZaal(){for(const o of[...zaal.children]){zaal.remove(o);o.geometry?.dispose()}lampen=[];bundels.length=0;breed=kolommen*SX+.55;const B=max(breed+9,16);
  const vl=new T.Mesh(new T.PlaneGeometry(B,14),vloerM);const uv=vl.geometry.attributes.uv;for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)*B/1.6,uv.getY(i)*8);vl.rotation.x=-PI/2;vl.position.z=4;vl.receiveShadow=true;zaal.add(vl);
  const pos=[];for(let i=0;i<rijen;i++){const y=i*HO,z=-i*DI;if(i){const m=new T.Mesh(new T.BoxGeometry(B,HO,DI),[frontM,frontM,vloerM,frontM,frontM,frontM]);const u=m.geometry.attributes.uv;for(let k=8;k<12;k++)u.setXY(k,u.getX(k)*B/1.6,u.getY(k));m.position.set(0,y-HO/2,z);m.receiveShadow=true;zaal.add(m);
      const l=new T.Mesh(new T.BoxGeometry(B,.07,.07),goud);l.position.set(0,y-.02,z+DI/2+.02);zaal.add(l);const l2=l.clone();l2.position.y=y-.3;zaal.add(l2);
      const rib=new T.InstancedMesh(new T.CylinderGeometry(.05,.05,HO-.36,8),frontM,Math.floor(B/.22));const M=new T.Matrix4();for(let k=0;k<rib.count;k++)rib.setMatrixAt(k,M.makeTranslation(-B/2+k*.22,y-.3-(HO-.36)/2,z+DI/2));rib.receiveShadow=true;zaal.add(rib);
      for(let x=-B/2;x<B/2;x+=.3)pos.push([x,y-.16,z+DI/2+.06])}}
  const top=rijen*HO+5.5,za=-rijen*DI-.6;
  // doek met plooien
  const dg=new T.PlaneGeometry(B+4,top+4,220,1),dp=dg.attributes.position;for(let i=0;i<dp.count;i++){const x=dp.getX(i);dp.setZ(i,.16*sin(x*5.2)+.07*sin(x*11.3+1))}dg.computeVertexNormals();const d=new T.Mesh(dg,doekM);d.position.set(0,top/2,za);zaal.add(d);
  // lichtbord met de naam van het spel
  const rh=(rijen-1)*HO+2.3,kk=.95*innerWidth/innerHeight/.95;const bw=breedbeeld()?8.2:min(9,max(breed,kk*rh/(1-.52*kk)));bordH=breedbeeld()?1.45:bw*.52;const by=(rijen-1)*HO+2.22+bordH/2,bz=-(rijen-1)*DI-.62;const bord=new T.Group();bord.position.set(0,by,bz);zaal.add(bord);
  const bak=new T.Mesh(new T.BoxGeometry(bw+.16,bordH+.16,.22),goud);bak.position.z=-.13;bord.add(bak);const vl2=new T.Mesh(new T.PlaneGeometry(bw,bordH),new T.MeshBasicMaterial({map:bordT(bw/bordH),toneMapped:false,fog:false}));vl2.position.z=.01;bord.add(vl2);
  const rx=bw/2-.1,ry=bordH/2-.1;for(let x=-rx;x<=rx+.01;x+=rx/Math.round(rx/.2))for(const s of[1,-1])pos.push([x,by+s*ry,bz+.05]);for(let y=-ry+.2;y<ry-.1;y+=.2)for(const s of[1,-1])pos.push([s*rx,by+y,bz+.05]);
  const bol=new T.InstancedMesh(new T.SphereGeometry(.036,8,6),new T.MeshBasicMaterial({color:0xffffff}),pos.length);const M=new T.Matrix4();pos.forEach((p,i)=>{bol.setMatrixAt(i,M.makeTranslation(...p));bol.setColorAt(i,new T.Color(1,.8,.5))});zaal.add(bol);
  const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(pos.flat(),3));pg.setAttribute('color',new T.Float32BufferAttribute(pos.flatMap(()=>[1,.8,.5]),3));const pt=new T.Points(pg,new T.PointsMaterial({size:.34,map:gloedT,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexColors:true}));zaal.add(pt);lampen={bol,pt,n:pos.length};
  for(let i=0;i<4;i++){const L=top+3,g=new T.ConeGeometry(1.15,L,32,1,true);g.translate(0,-L/2,0);const m=new T.Mesh(g,bundelM.clone());m.material.uniforms.k.value.set([0xffd9a0,0x7a9bff,0xff7aa8,0xffd9a0][i]);m.position.set((i-1.5)*breed*.42,top+1.6,za+1.4);zaal.add(m);bundels.push(m)}
  // licht richten
  const mid=(rijen-1)*HO/2+1;key.position.set(3,mid+7,15);key.target.position.set(0,mid,-rijen*DI/2);key.angle=Math.atan(max(breed*.62,(rijen*HO+2)*.6)/16);key.shadow.camera.near=6;key.shadow.camera.far=34}
let lichtstand=1;function lampjes(t){const c=new T.Color(),{bol,pt,n}=lampen;if(!n)return;const pc=pt.geometry.attributes.color;for(let i=0;i<n;i++){const v=(.35+.9*max(0,sin(i*1.05-t*5))**2)*lichtstand+.012;c.setRGB(1.5*v,1.05*v,.5*v);bol.setColorAt(i,c);pc.setXYZ(i,v*.62,v*.4,v*.16)}bol.instanceColor.needsUpdate=true;pc.needsUpdate=true;bundels.forEach((b,i)=>{b.rotation.z=.22*sin(t*.5+i*1.7);b.rotation.x=-.32+.08*sin(t*.37+i);b.material.uniforms.s.value=.13*lichtstand})}
// het lege podium voor de solo: rond plateau, doek en één lichtbundel
const kegel=(()=>{const L=9,g=new T.ConeGeometry(1.25,L,48,1,true);g.translate(0,-L/2,0);const m=new T.Mesh(g,bundelM.clone());m.material.uniforms.k.value.set(0xfff0cf);m.material.uniforms.m.value=.12;m.material.side=T.BackSide;m.position.set(-1.1,8.9,1.2);return m})();let soloLamp;
{const v=new T.Mesh(new T.RingGeometry(2.1,16,64),new T.MeshStandardMaterial({color:0x0d0a12,roughness:.22,metalness:.3}));v.rotation.x=-PI/2;v.position.y=-.42;v.receiveShadow=true;solozaal.add(v);
 const m=new T.MeshStandardMaterial({map:plankT.clone(),roughness:.26,metalness:.12});m.map.repeat.set(2,2);const p=new T.Mesh(new T.CylinderGeometry(2.15,2.2,.42,96,1,true),frontM);p.position.y=-.21;m.transparent=true;m.opacity=.80;const pl=new T.Mesh(new T.CircleGeometry(2.15,96),m);pl.rotation.x=-PI/2;pl.receiveShadow=true;solozaal.add(pl);p.receiveShadow=true;solozaal.add(p);
 for(const y of[-.03,-.38]){const l=new T.Mesh(new T.CylinderGeometry(2.21,2.21,.05,96,1,true),goud);l.position.y=y;solozaal.add(l)}
 const n=22,b=new T.InstancedMesh(new T.SphereGeometry(.05,8,6),new T.MeshBasicMaterial({color:0xffffff}),n),M=new T.Matrix4(),q=[];for(let i=0;i<n;i++){const a=mix(.05,.95,(i+.5)/n)*PI;q.push(cos(a)*2.24,-.2,sin(a)*2.24);b.setMatrixAt(i,M.makeTranslation(cos(a)*2.24,-.2,sin(a)*2.24));b.setColorAt(i,new T.Color(1,.8,.5))}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(q,3));const pt=new T.Points(g,new T.PointsMaterial({size:.4,color:0xa86a28,map:gloedT,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));solozaal.add(b,pt);soloLamp={b,pt,n};
 const dg=new T.PlaneGeometry(22,14,300,1),dp=dg.attributes.position;for(let i=0;i<dp.count;i++){const x=dp.getX(i);dp.setZ(i,.2*sin(x*4.1)+.08*sin(x*9.7+1))}dg.computeVertexNormals();const d=new T.Mesh(dg,new T.MeshStandardMaterial({color:0x5a0c1a,roughness:.75,side:T.DoubleSide}));d.position.set(0,6,-4.2);solozaal.add(d);solozaal.add(kegel)}
// stofjes die door de lichtbundel zweven
const stof=(()=>{const n=110,g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(n*3),3));const p=new T.Points(g,new T.PointsMaterial({size:.022,map:gloedT,color:0xffe9c8,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));p.frustumCulled=false;p.zaad=Array.from({length:n},()=>{const a=random()*2*PI,q=Math.sqrt(random())*1.1;return [cos(a)*q,random()*4.2,sin(a)*q,.03+random()*.06]});solozaal.add(p);return p})();
const bh=new Bh();{solozaal.add(bh.o3);const m=new T.Mesh(bh.o3.geometry,bh.o3.material);m.frustumCulled=false;const g=new T.Group();g.scale.y=-1;g.add(m);bh.o3.add(g)}

// ---------- dansers ----------
let mod={},dansers=[],ster,dans,fase='laad',aantal=+(ls('billie_n')||12),kwaad=-1,over=0,t0=0,schud=0;
function ls(k,v){try{if(v===undefined)return localStorage.getItem(k);localStorage.setItem(k,v)}catch{}}
class Danser{constructor(i,rij,kol){this.i=i;this.f=new Figuur(aantal>12?mod.ver:mod.billie,stofje());this.f.mat.userData.u.uRand.value.set(.20,.24,.38);this.rij=rij;const n=min(kolommen,aantal-rij*kolommen);this.x=(kol-(n-1)/2)*SX;this.z=-rij*DI-.28;this.f.o.position.set(this.x,rij*HO,this.z);this.zaad=random();this.pi=(i*4+(random()*3|0))%D.POSES.length;this.p=D.POSES[this.pi];this.van=this.p;this.w=2;this.st='leef';this.volgende=2+random()*7;this.draai=0;S.add(this.f.o);this.uit=this.p}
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
    if(this.st==='kwaad'){const p=new Float32Array(this.van);const k=ss(.1,1.1,s);p[9]=mix(p[9],.22,k);p[10]=mix(p[10],-(p[4]+p[7]),k);p[11]=mix(p[11],.16,k);p[44]=.10*k;f.lid=ss(.25,.45,s)*(1-ss(.55,.75,s));f.kijk=[0,0];f.zet(p,dt);return}
    f.zet(this.uit,0)}
  klaar(){this.st='weg';S.remove(this.f.o);this.f.weg();if(volgt===this)volgt=null}}
let volgt=null;
function rooster(){const a=innerWidth/innerHeight;HO=aantal>12&&a<.95?1.4:1.54;SX=aantal>12&&a<.8?1.5:1.2;if(aantal>12){kolommen=a<.8?4:a<1.3?6:11;rijen=Math.ceil(aantal/kolommen);return}if(a<.95)kolommen=aantal<=6?2:3;else kolommen=aantal<=6?6:aantal===9?5:6;rijen=Math.ceil(aantal/kolommen)}
function opstellen(){for(const d of dansers)if(d.st!=='weg')d.klaar();rooster();bouwZaal();dansers=[];for(let i=0;i<aantal;i++)dansers.push(new Danser(i,Math.floor(i/kolommen),i%kolommen));kwaad=random()*aantal|0;over=aantal;if(ster)S.remove(ster.o,ster.sp);maat()}
// ---------- camera ----------
const kijk={p:new T.Vector3(),n:new T.Vector3()},wil={p:new T.Vector3(),n:new T.Vector3(),fov:24};let traag=3;
function overzicht(){const a=cam.aspect;const hoog=(rijen-1)*HO+2.3+bordH,W=breedbeeld()?8.6:breed+.3;const t=Math.tan(12*PI/180),nut=.95;const d=max(hoog/2/t/nut,W/2/t/a)+.6;const my=hoog/2;const extra=0;wil.p.set(0,my+1.2-extra,d);wil.n.set(0,my-extra,-(rijen-1)*DI/2);wil.fov=24;S.fog.near=d+2;S.fog.far=d+34}
function hero(){const m=dansers[Math.min(1,kolommen-1)];const a=cam.aspect;wil.p.set(m.x+.3,1.25,a<1?4.9:4.6);wil.n.set(m.x,a<1?1.12:1.0,-.3);wil.fov=a<1?34:30}
function maat(){const w=innerWidth,h=innerHeight;r.setPixelRatio(min(devicePixelRatio||1,test==='stil'?1:2)*schaal);r.setSize(w,h,false);cam.aspect=w/h;if(fase==='start'||(fase==='laad'&&dansers.length))hero();else if(fase==='spel')overzicht()}
let schaal=1;addEventListener('resize',()=>{const o=kolommen;if(fase==='start'){opstellen()}maat()});
function cameraNu(){kijk.p.copy(wil.p);kijk.n.copy(wil.n);cam.fov=wil.fov}
// ---------- verloop ----------
function toon(...ids){for(const i of['start','eind'])$(i).classList.toggle('weg',!ids.includes(i));$('terug').classList.toggle('weg',!ids.includes('start')&&!ids.includes('eind'))}
function begin(){G.wek();G.voorbereid();fase='spel';toon('hud');overzicht();traag=1.7;G.muziek('disco',.75);lichtstand=1}
function raak(x,y){if(fase!=='spel')return;let best,bd=1e9;const v=new T.Vector3();for(const d of dansers)if(d.st==='leef'){const q=d.f.o.position;v.set(q.x,q.y+1.0,q.z).project(cam);const sx=(v.x+1)/2*innerWidth,sy=(1-v.y)/2*innerHeight;v.set(q.x,q.y+2,q.z).project(cam);const h=abs(sy-(1-v.y)/2*innerHeight);const e=Math.hypot((x-sx)/(h*.72),(y-sy)/(h*1.12));if(e<bd){bd=e;best=d}}
  if(!best||bd>1)return;kies(best)}
function kies(d){d.van=d.uit;d.s=0;if(d.i===kwaad){fout(d);return}
  d.st='veilig';d.kant=d.x<-.01?-1:d.x>.01?1:random()<.5?-1:1;d.ruim=0;volgt=d;volg.intensity=2;G.hihi();over--}
function fout(d){fase='fout';t0=klokT;d.st='kwaad';slecht=d;G.stop();toon();volgt=null;const q=d.f.o.position;volg.target.position.set(q.x,q.y+1.1,q.z);volg.position.set(-1.5,q.y+7,15);volg.intensity=4.5;wil.p.set(q.x*.7,q.y+1.45,q.z+6.2);wil.n.set(q.x,q.y+1.35,q.z);traag=1.6;wil.fov=24}
let slecht,klokT=0,vlag={};
function eindFase(t,dt){
  if(fase==='fout'){const k=ss(.05,.8,t);lichtstand=1-ss(.1,.9,t);key.intensity=6.2*(1-.93*k);hemel.intensity=.95*(1-.8*k);S.environmentIntensity=.5*(1-.75*k);
    if(t>1.5&&!vlag.uit){vlag.uit=1;G.klak()}if(t>1.5){volg.intensity=0;$('zwart').style.opacity=1}if(t>2.3)naarSolo()}
  else{const tel=soloTel(),aan=ss(.0,.12,tel),d=tel;
    if(!vlag.aan){vlag.aan=1;G.klak();$('zwart').style.opacity=0}
    dans.stap(tel,cam.position);const X=dans.x;
    for(const [b,n,doe] of[[1.7,'g',G.hihi],[10.85,'t',G.hihi],[TT.worp-.5,'w',()=>{G.fluit();G.demp(.45,.6)}],[TT.worp+.1,'z',G.zoef],[TT.kijk+.25,'k',G.hihi]])if(!vlag[n]&&tel>b){vlag[n]=1;if(tel<b+1)doe()}
    if(bh.geland&&!vlag.plof){vlag.plof=1;G.plof()}
    volg.intensity=aan*6.6;tegenA.intensity=2.3*aan;tegenB.intensity=1.8*aan;hemel.intensity=.20*aan;S.environmentIntensity=.26*aan;key.intensity=.35*aan;
    kegel.material.uniforms.s.value=.30*aan;const vx=X*.8+.12*ss(TT.worp+.8,TT.land,d)*(1-ss(TT.op,TT.op+1,d));kegel.rotation.z=Math.atan2(vx+1.1,8.9);volg.target.position.set(vx,.85,0);
    {const p=stof.geometry.attributes.position;for(let i=0;i<p.count;i++){const q=stof.zaad[i],y=(q[1]+klokT*q[3])%4.2,l=(8.9-y)/8.9;p.setXYZ(i,mix(-1.1,vx,l)+q[0]*l+.05*sin(klokT*.4+i),y,mix(1.2,0,l)+q[2]*l)}p.needsUpdate=true;stof.material.opacity=.55*aan}
    const c=new T.Color();for(let i=0;i<soloLamp.n;i++){const v=(.2+.8*(((i+Math.floor(tel*2))%4)===0))*aan+.05;soloLamp.b.setColorAt(i,c.setRGB(1.5*v,1.05*v,.5*v))}soloLamp.b.instanceColor.needsUpdate=true;soloLamp.pt.material.opacity=.15+.5*aan;
    const smal=cam.aspect<1,ver=smal?mix(7.5,6.2,cl((cam.aspect-.42)/.3)):5.4,z=(p,n,f,s)=>{wil.p.set(...p);wil.n.set(...n);wil.fov=f;traag=s},knip=(b,n)=>tel>=b&&!vlag[n]?(vlag[n]=1,99):3;
    if(d<6)z([.35-.05*d,.95,ver*(.80-.008*d)],[X,.94,0],30,knip(0,'a'));
    else if(d<9.6)z([X*.8,1.0,ver*.95],[X*.92,.92,0],30,3);
    else if(d<12.4){const k=ss(9.8,12,d);z([X-.35*k,mix(.9,.45,k),ver*mix(.84,.70,k)],[X,mix(.95,1.02,k),0],30,2.6)}
    else if(d<15.2)z([X*.85,1.0,ver*.86],[X*.95,.94,0],30,3);
    else if(d<20.3)z([X*.85,.70,ver*.88],[X*.9,.86,0],30,3);
    else if(d<TT.worp+.6){const k=ss(20.4,21.8,d);z([X+.62*k,.75,ver*.94],[X+.68*k,.84,0],30,4)}
    else if(d<TT.op+.3){const k=ss(TT.loop,TT.pak,d);z([-.30,mix(.95,.85,k),ver*mix(.90,.74,k)],[-.38,mix(.84,.72,k),0],30,2.4)}
    else{const k=ss(TT.op+.3,LANG+.6,d);z([X-.10+.05*sin(d*.25)*k,mix(.95,1.22,k),ver*mix(.74,smal?.52:.68,k)],[X-.06,mix(.85,smal?1.16:1.05,k),0],30,2.6)}
    if(fase==='solo'&&tel>=LANG)uitslag()}}
// Eigen klok voor de solo, bijgestuurd door de muziek. Valt het geluid stil (iPhone onderbreekt het soms), dan danst hij gewoon door.
let sTel=0,sGeluid=0,sNu=0;function soloTel(){if(test==='stil')return (klokT-t0)/G.TEL;const nu=performance.now();sTel+=min(.25,(nu-sNu)/1000)/G.TEL;sNu=nu;const g=G.tel();if(g>sGeluid){const v=g-sTel;if(v>.5)sTel=g;else if(v>-.5)sTel+=v*.12}sGeluid=g;return sTel}
let vangnet;function naarSolo(){sTel=sGeluid=0;sNu=performance.now();clearTimeout(vangnet);vangnet=setTimeout(()=>{if(fase==='solo')uitslag()},(LANG*G.TEL+4)*1000);fase='solo';t0=klokT;vlag={};zaal.visible=false;solozaal.visible=true;if(!ster||(mod.fijn&&!ster.fijn)){if(ster){S.remove(ster.o);S.remove(ster.sp)}ster=new Figuur(mod.fijn||mod.billie,stofje(true));ster.fijn=!!mod.fijn;ster.mat.userData.u.uRand.value.set(.10,.11,.16);
  // spiegeling in de gelakte vloer: zelfde lijf, op zijn kop
  const m=new T.SkinnedMesh(mod.billie.g,stofje());m.bindMode='detached';m.bind(ster.mesh.skeleton,new T.Matrix4());m.frustumCulled=false;ster.sp=new T.Group();ster.sp.scale.y=-1;ster.sp.add(m);dans=new Solo(ster,bh)}S.add(ster.o,ster.sp);dans.opnieuw();if(slecht&&slecht.st==='kwaad')slecht.klaar();
  S.background.set(0x050308);S.fog.color.set(0x050308);S.fog.near=9;S.fog.far=22;key.position.set(2.5,4,9);key.target.position.set(0,.9,0);key.angle=.3;key.shadow.camera.near=3;key.shadow.camera.far=16;volg.position.set(-1.6,7.5,6);volg.angle=.142;volg.castShadow=true;volg.shadow.mapSize.set(2048,2048);volg.shadow.radius=3;volg.shadow.bias=-.0004;volg.shadow.normalBias=.012;volg.shadow.camera.near=3;volg.shadow.camera.far=14;hemel.color.set(0x8a7cc0);tegenA.color.set(0x8fa6ff);tegenB.color.set(0xffa894);G.muziek('solo',1)}
function uitslag(){if(fase==='uit')return;fase='uit';G.dreun();schud=1;toon('eind');const l=$('leut');l.classList.remove('knal');void l.offsetWidth;l.classList.add('knal');const o=document.querySelector('#eind .onder');o.style.opacity=0;o.style.pointerEvents='none';$('weer').disabled=true;setTimeout(()=>{o.style.opacity=1;$('weer').disabled=false;o.style.pointerEvents=''},1300);G.demp(.55,1.5)}
function licht0(){zaal.visible=true;solozaal.visible=false;volg.castShadow=false;key.shadow.camera.near=6;key.shadow.camera.far=34;S.background.set(0x0b0612);S.fog.color.set(0x120a1c);S.environmentIntensity=.5;lichtstand=1;hemel.color.set(0x8a7cc0);hemel.intensity=.95;key.color.set(0xffe0b8);key.intensity=6.2;tegenA.color.set(0x5b7bff);tegenB.color.set(0xff4f8a);tegenA.intensity=1.7;tegenB.intensity=1.3;volg.color.set(0xfff0d0);volg.intensity=0;volg.angle=.055;$('zwart').style.opacity=0}
function opnieuw(){licht0();fase='spel';opstellen();overzicht();cameraNu();begin()}
// ---------- lus ----------
let beeldNr=0,dtGem=.016,telDt=0;
function beeldje(dt,stil){klokT+=dt;const t=klokT;const tel=fase==='spel'?(G.tel()||t/G.TEL):t/G.TEL;
  const solo=fase==='solo'||fase==='uit';for(const d of dansers)if(d.st!=='weg'){d.f.o.visible=!solo;if(solo||(fase==='fout'&&d.st==='leef'))continue;if(aantal>12&&d.st==='leef'){if((d.i+beeldNr)%2)continue;d.stap(dt*2,t,tel)}else d.stap(dt,t,tel)}beeldNr++;
  if(!volgt&&fase==='spel')volg.intensity*=Math.exp(-dt*5);
  if(fase==='fout'||solo)eindFase(t-t0,dt);if(!solo)lampjes(t);
  {const k=1-Math.exp(-dt*traag);kijk.p.lerp(wil.p,k);kijk.n.lerp(wil.n,k);cam.fov+=(wil.fov-cam.fov)*k;schud*=Math.exp(-dt*5);cam.position.copy(kijk.p);if(fase==='start')cam.position.x+=.25*sin(t*.4);cam.position.x+=schud*.12*sin(t*70);cam.position.y+=schud*.12*sin(t*83);cam.lookAt(kijk.n);cam.updateProjectionMatrix()}
  if(!stil)r.render(S,cam)}
let vorig=0,fouten=0;function lus(n){requestAnimationFrame(lus);const dt=min(.05,(n-vorig)/1000||.016);vorig=n;const zwaar=fase==='solo'||fase==='uit';
  try{beeldje(dt)}catch(e){if(!fouten++)console.error(e);if(fase==='solo')uitslag()} // een fout in een beeld mag het spel nooit stilzetten
  // traag toestel: iets minder pixels
  if(document.visibilityState==='visible'){dtGem=mix(dtGem,dt,zwaar?.1:.03);if(++telDt>(zwaar?20:90)&&dtGem>.027&&schaal>.55){schaal*=.82;telDt=0;dtGem=.018;maat()}}}
$('c').addEventListener('webglcontextlost',e=>{e.preventDefault();if(fase==='solo'||fase==='fout')uitslag()});
if(location.pathname.endsWith('/billie/')&&location.protocol.startsWith('http')&&!/claude/.test(location.hostname))$('terug').hidden=false;
$('go').onclick=()=>{ls('billie_n',aantal);begin()};$('weer').onclick=()=>{G.tikje();opnieuw()};
const knop=()=>document.querySelectorAll('.keus button').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.n===aantal));document.querySelectorAll('.keus button').forEach(b=>b.onclick=()=>{G.wek();G.tikje();aantal=+b.dataset.n;knop();if(fase==='start'){opstellen();cameraNu()}});knop();
$('c').addEventListener('pointerdown',e=>{if(G.nu())G.wek();if(fase==='spel')raak(e.clientX,e.clientY);else if(fase==='solo'&&klokT-t0>3)uitslag()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)G.demp(0,.1);else if(G.nu()){G.wek();G.demp(fase==='uit'?.55:fase==='solo'?1:.75)}});
try{[mod.billie,mod.ver]=await Promise.all([laad('billie.bin'),laad('billie-ver.bin'),document.fonts?.load('80px Bangers').catch(()=>{})]);opstellen();fase='start';hero();cameraNu();$('go').textContent='Spelen';$('go').disabled=false;
  if(test!=='stil'){requestAnimationFrame(lus);laad('billie-fijn.bin').then(m=>mod.fijn=m,()=>{})}
  window.billie={S,bh,get dans(){return dans},get ster(){return ster},beeldje,kies:i=>kies(dansers[i]),begin,get dansers(){return dansers},get fase(){return fase},get kwaad(){return kwaad},mod,laad,r,naarSolo,uitslag,cam,zetN:n=>{aantal=n;opstellen();cameraNu()},zetTijd:x=>{t0=klokT-x},G};
}catch(e){console.error(e);$('go').textContent='Laden mislukt, ververs de pagina'}
