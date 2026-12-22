// Al het geluid wordt hier zelf gemaakt: geen opnames, geen bestaande melodieën.
let C,uit,galm,muz,R;const {sin,PI,random,exp,min,max,abs}=Math;const mt=n=>440*2**((n-69)/12);
export function wek(){if(!C){C=new (window.AudioContext||window.webkitAudioContext)();R=C.sampleRate;const k=C.createDynamicsCompressor();k.threshold.value=-12;k.ratio.value=8;k.attack.value=.003;k.release.value=.18;uit=C.createGain();uit.gain.value=.9;uit.connect(k).connect(C.destination);
  galm=C.createConvolver();const n=R*1.6|0,b=C.createBuffer(2,n,R);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(random()*2-1)*exp(-i/R*3.6)}galm.buffer=b;const g=C.createGain();g.gain.value=.35;galm.connect(g).connect(uit);
  muz=C.createGain();muz.connect(uit)}if(C.state!=='running')C.resume();return C}
export const nu=()=>C?C.currentTime:0;
const speel=(buf,t,vol=1,gal=0,rate=1,doel=uit)=>{const s=C.createBufferSource();s.buffer=buf;s.playbackRate.value=rate;const g=C.createGain();g.gain.value=vol;s.connect(g).connect(doel);if(gal){const h=C.createGain();h.gain.value=gal;g.connect(h).connect(galm)}s.start(t);return s};
const maak=(sec,f)=>{const n=sec*R|0,b=C.createBuffer(1,n,R),d=b.getChannelData(0);f(d,n);return b};
// stem: boventonen gewogen met klinkerresonanties (formanten)
function stem(d,i0,dur,toon,F,vol,adem=.1,ruw=0){const n=dur*R|0;let ph=0,rn=0,b1=0,b2=0,jit=0;const H=40;const amp=new Float32Array(H+1);for(let i=0;i<n;i++){const x=i/n;if(i%64===0){jit=jit*.8+(random()-.5)*ruw;const f=toon(x)*(1+jit);rn=f;for(let k=1;k<=H;k++){const w=k*f;let a=0;if(w<9500)for(const [fc,bw,g] of F)a+=g/(1+((w-fc)/bw)**2);amp[k]=a/k**.55}}
    ph+=2*PI*rn/R;let s=0;for(let k=1;k<=H;k++)if(amp[k]>.002)s+=amp[k]*sin(k*ph+k*k*.6*(ruw>.02?1:0));const w=random()*2-1;b1+=.32*(w-b1);b2+=.05*(b1-b2);s+=(b1-b2)*adem*2;const env=min(1,x*dur/.008)*min(1,(1-x)*dur/.035);d[i0+i]+=s*env*vol}}
const zucht=(d,i0,dur,vol)=>{const n=dur*R|0;let a=0,b=0;for(let i=0;i<n;i++){const w=random()*2-1;a+=.55*(w-a);b+=.18*(a-b);d[i0+i]+=(a-b)*vol*sin(PI*i/n)}};
const IE=[[420,130,1],[2350,190,.75],[3150,240,.6],[4300,420,.25]];
let hihis;const bouwHihi=()=>hihis??=[0,1,2,3].map(v=>maak(.55,d=>{const p=1+[0,.07,-.06,.12][v];const S=s=>s*R|0;
  zucht(d,0,.045,.5);stem(d,S(.032),.105,x=>p*(690+230*min(1,x*2.4)-90*max(0,x-.7)/.3),IE,.24,.16,.006);
  zucht(d,S(.165),.045,.55);stem(d,S(.198),.165,x=>p*(760+300*min(1,x*3)+14*sin(x*30)-210*max(0,x-.62)/.38),IE,.27,.18,.006)}));
export function hihi(){speel(bouwHihi()[random()*4|0],C.currentTime,2.3,.9,.97+random()*.07)}
export function voorbereid(){bouwHihi();trom();setTimeout(bouwEng,1200)}
export const proef=()=>{bouwHihi();bouwEng();trom();return {hihi:hihis,gil:[gil],brom,kick:[kick],klap:[klap]}};
let kick,klap,hat,tom;function trom(){if(kick)return;kick=maak(.4,(d,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/R;p+=2*PI*(46+130*exp(-t*38))/R;d[i]=sin(p)*exp(-t*9)*.95+(random()*2-1)*exp(-t*400)*.3}});
  klap=maak(.3,(d,n)=>{let a=0,b=0;for(let i=0;i<n;i++){const t=i/R,w=random()*2-1;a+=.4*(w-a);b+=.1*(a-b);const e=t<.03?exp(-(t%.01)*260):exp(-(t-.03)*22);d[i]=(a-b)*e*1.5}});
  hat=maak(.12,(d,n)=>{let a=0;for(let i=0;i<n;i++){const w=random()*2-1;d[i]=(w-a)*exp(-i/R*42)*.4;a=w}});
  tom=maak(.6,(d,n)=>{let p=0;for(let i=0;i<n;i++){const t=i/R;p+=2*PI*(72+70*exp(-t*16))/R;d[i]=sin(p)*exp(-t*6)*.9}})}
function toon(t,f,dur,type,vol,cut,doel=muz,gal=0,det=0){const o=C.createOscillator(),g=C.createGain(),l=C.createBiquadFilter();o.type=type;o.frequency.value=f;o.detune.value=det;l.type='lowpass';l.frequency.setValueAtTime(cut,t);l.frequency.exponentialRampToValueAtTime(max(90,cut*.35),t+dur);l.Q.value=3;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.008);g.gain.setValueAtTime(vol,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(l).connect(g).connect(doel);if(gal){const h=C.createGain();h.gain.value=gal;g.connect(h).connect(galm)}o.start(t);o.stop(t+dur+.02)}
// ---- maat ----
export const BPM=112,TEL=60/BPM;let klok,start0=0,stapNr=0,soort='';
// eigen discogroef in D mineur
const BAS=[[38,0,0,50,0,0,41,0,43,0,0,55,0,45,0,0],[36,0,0,48,0,43,0,0,46,0,0,58,0,0,45,43]],AKK=[[62,65,69,72],[60,64,67,70]];
const BASE=[[31,0,0,0,0,0,32,0,31,0,0,0,37,0,0,0],[31,0,0,0,34,0,0,0,30,0,0,32,0,0,31,0]],AKE=[[55,58,62,66],[56,59,63,67],[55,58,62,69],[54,57,60,66]];
function tik(){if(!soort)return;while(start0+stapNr*TEL/4<C.currentTime+.18){const t=start0+stapNr*TEL/4,s=stapNr%16,m=Math.floor(stapNr/16);
  if(soort==='disco'){const b=BAS[(m>>1)%2][s];if(s%4===0)speel(kick,t,.6,0,1,muz);if(s%8===4)speel(klap,t,.32,.12,1,muz);if(s%4===2)speel(hat,t,.5,0,1,muz);else if(s%2)speel(hat,t,.16,0,1.2,muz);if(b)toon(t,mt(b),TEL*.32,'sawtooth',.2,620);
    if([2,5,10,11].includes(s)&&m%4!==3)for(const n of AKK[(m>>1)%2])toon(t,mt(n),.11,'sawtooth',.035,2600,muz,.3,(n%3-1)*7);if(m%4===3&&s%4===0)toon(t,mt([74,72,69,67][s/4]),TEL*.8,'square',.035,2200,muz,.7)}
  else{const b=BASE[m%2][s];if(s===0||s===8||s===11)speel(kick,t,.95,0,.9,muz);if(s%8===4)speel(klap,t,.6,.5,.8,muz);if(s===6||s===14||s===15)speel(tom,t,.55,.2,s===15?.8:1,muz);if(s%2)speel(hat,t,.18,0,.8,muz);if(b)toon(t,mt(b),TEL*.7,'sawtooth',.32,420);
    if(s===0)for(const n of AKE[m%4]){toon(t,mt(n),TEL*3.6,'square',.035,1500,muz,.6,6);toon(t,mt(n-12),TEL*3.6,'sawtooth',.03,900,muz,.4,-6)}if(s===10&&m%2)for(const n of[79,80])toon(t,mt(n),.16,'square',.03,3200,muz,.9)}
  stapNr++}}
export function muziek(s,vol=1){if(!C)return;clearInterval(klok);soort=s;muz.gain.cancelScheduledValues(0);muz.gain.setValueAtTime(vol,C.currentTime);if(!s)return;trom();start0=C.currentTime+.06;stapNr=0;tik();klok=setInterval(tik,50);return start0}
export const tel=()=>soort&&C?(C.currentTime-start0)/TEL:0;
export function demp(v,sec=.5){if(C){muz.gain.cancelScheduledValues(0);muz.gain.setTargetAtTime(v,C.currentTime,sec/3)}}
// plaat die stilvalt + hartslag
export function stop(){clearInterval(klok);soort='';muz.gain.setTargetAtTime(0,C.currentTime,.05);const o=C.createOscillator(),g=C.createGain(),t=C.currentTime;o.type='sawtooth';o.frequency.setValueAtTime(190,t);o.frequency.exponentialRampToValueAtTime(24,t+.75);g.gain.setValueAtTime(.28,t);g.gain.linearRampToValueAtTime(0,t+.8);const l=C.createBiquadFilter();l.type='lowpass';l.frequency.value=700;o.connect(l).connect(g).connect(uit);o.start(t);o.stop(t+.85);
  for(const [q,v] of[[.75,.7],[.93,.5],[1.4,.9],[1.58,.6]])speel(tom,t+q,v,.1,.62)}
let gil,brom;function bouwEng(){if(gil)return;gil=maak(1.5,(d,n)=>{const A=[[900,260,1],[1500,320,.9],[2900,500,.7],[4200,700,.5]];stem(d,0,1.3,x=>430+420*min(1,x*5)-260*max(0,x-.55),A,.32,.9,.16);stem(d,0,1.2,x=>655+300*min(1,x*7)-330*max(0,x-.5),A,.24,.6,.2);let p=0;for(let i=0;i<n;i++){const t=i/R;p+=2*PI*(34+80*exp(-t*9))/R;d[i]=Math.tanh(d[i]*2.6)*.8+sin(p)*exp(-t*2.6)*.8}});
  brom=[0,1,2].map(v=>maak(1.7,d=>stem(d,0,1.6,x=>[74,88,66][v]*(1+.25*sin(x*3.4)),[[520,120,1],[900+v*90,140,.7],[2400,300,.18]],.34,.35,.09)))}
export function schrik(){bouwEng();speel(gil,C.currentTime,1.35,.6)}
export function kreun(v=0){bouwEng();speel(brom[v%3],C.currentTime,.5,.6,.85+random()*.3)}
export function dreun(){trom();const t=C.currentTime;speel(kick,t,1.3,.8,.6);speel(tom,t,1.1,.8,.5);speel(klap,t,.9,.9,.55);for(const n of[31,43,55,56,62])toon(t,mt(n),1.9,'sawtooth',.09,1900,uit,.8)}
export function tikje(){trom();speel(hat,C.currentTime,.5);toon(C.currentTime,mt(74),.09,'triangle',.12,3000,uit,.3)}
