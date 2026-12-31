/* ---------- Sound. Everything is synthesised live, there are no audio files ---------- */
const BPM=176;let snd=null,volume=.8,muted=false,musicOn=true;
const loud=()=>muted?0:volume*volume;
function soundOn(){if(snd){if(!document.hidden)snd.ac.resume();return}const Ctx=window.AudioContext||window.webkitAudioContext;if(!Ctx)return;let ac;try{ac=new Ctx({latencyHint:'balanced'})}catch(_){return}
 const gain=(v,to)=>{const g=ac.createGain();g.gain.value=v;if(to)g.connect(to);return g},filt=(type,f,q,to)=>{const b=ac.createBiquadFilter();b.type=type;b.frequency.value=f;b.Q.value=q;b.connect(to);return b};
 const master=gain(loud(),ac.destination),limit=ac.createDynamicsCompressor();limit.threshold.value=-16;limit.ratio.value=9;limit.attack.value=.003;limit.release.value=.2;
 // soft ceiling: very loud moments round off instead of crackling
 const soft=ac.createWaveShaper();soft.curve=Float32Array.from({length:2049},(_,i)=>Math.tanh((i/1024-1)*2)*.97);soft.connect(master);limit.connect(gain(.5,soft));
 const mixer=gain(1.1,limit),engines=gain(1,mixer),fx=gain(1,mixer),beast=gain(.62,soft),chest=gain(.62,soft),cave=ac.createConvolver(); // the animals have their own way out, past the limiter, so engine and music can't push them down
 const noise=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate);{const d=noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
 // a short artificial echo gives explosions and shots some space
 const ir=ac.createBuffer(2,ac.sampleRate*1.5,ac.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/d.length,3.2)}
 // the animals sound in a big dark space: a long echo without any high tones
 const dark=ac.createBuffer(2,ac.sampleRate*3.2,ac.sampleRate);for(let c=0;c<2;c++){const d=dark.getChannelData(c);let y=0,z=0;for(let i=0;i<d.length;i++){y+=((Math.random()*2-1)-y)*.05;z+=(y-z)*.05;d[i]=z*Math.pow(1-i/d.length,2.4)}}
 cave.buffer=dark;beast.connect(cave);cave.connect(gain(.3,soft));
 const echo=ac.createConvolver();echo.buffer=ir;echo.connect(gain(.3,mixer));
 const osc=(type,to)=>{const o=ac.createOscillator();o.type=type;o.connect(to);o.start();return o},hiss=to=>{const n=ac.createBufferSource();n.buffer=noise;n.loop=true;n.connect(to);n.start(0,Math.random());return n};
 const set=(q,v,k=.05)=>q.setTargetAtTime(v,ac.currentTime,k);
 const engine=()=>{const pan=ac.createStereoPanner(),out=gain(0,pan),lp=filt('lowpass',400,.5,out),jet=gain(0,out),low=gain(0,out);pan.connect(engines);const a=osc('triangle',gain(.5,lp)),b=osc('triangle',gain(.4,lp)),c=osc('sine',gain(.5,lp)),bp=filt('bandpass',500,.45,jet),rb=filt('lowpass',160,.7,low);hiss(bp);hiss(rb);b.detune.value=9;
  return{car:null,set(f,bright,vol,p,push){set(a.frequency,f,.12);set(b.frequency,f*1.5,.12);set(c.frequency,f/2,.12);set(lp.frequency,bright,.1);set(jet.gain,.16+push*.5,.1);set(bp.frequency,260+f*4,.1);set(low.gain,.5+push,.1);set(out.gain,vol,.12);set(pan.pan,p,.06)}}};
 const loop=(type,f,q)=>{const g=gain(0,mixer),b=filt(type,f,q,g);hiss(b);return{g:g.gain,f:b.frequency}};
 const hum=gain(0,mixer),throb=gain(.6,hum),coil=filt('lowpass',420,5,throb),m1=osc('sawtooth',gain(.5,coil)),m2=osc('square',gain(.3,coil)),m3=osc('sine',gain(.8,throb)),lfo=osc('sine',gain(.4,throb.gain));m1.frequency.value=50;m2.frequency.value=100.7;m3.frequency.value=50;lfo.frequency.value=5.5;
 // boost: a deep roar under everything while it burns
 const roar=gain(0,mixer),drive=ac.createWaveShaper();drive.curve=Float32Array.from({length:513},(_,i)=>Math.tanh((i/256-1)*3.5));drive.connect(roar);const rl=filt('lowpass',240,1.1,gain(1.3,drive));hiss(rl);const rs=osc('sine',gain(.5,drive));rs.frequency.value=44;
 // music has its own chain: tone filter, pumping with the kick drum, and an echo in time with the beat
 const mus=gain(0,limit),mlp=filt('lowpass',9000,.6,mus),pump=gain(1,mlp),crush=ac.createWaveShaper(),dry=gain(1,crush),dly=ac.createDelay(1),fb=gain(.38,dly);dly.delayTime.value=60/BPM*.75;dly.connect(fb);dly.connect(gain(.5,pump));crush.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*2.4)*.8);crush.connect(mlp);
 // the growling bass is pushed into distortion, then rounded off so it stays heavy instead of harsh
 const grit=ac.createWaveShaper();grit.curve=Float32Array.from({length:2049},(_,i)=>{const x=i/1024-1;return Math.tanh(x*3.2)*.42});const bite=filt('peaking',1700,.8,pump);bite.gain.value=0;grit.connect(filt('lowpass',2600,.5,bite));const growl=filt('highpass',95,.6,grit);
 const amp=ac.createWaveShaper();amp.curve=Float32Array.from({length:1025},(_,i)=>Math.tanh((i/512-1)*4)*.3);amp.connect(filt('lowpass',3000,.6,filt('highpass',130,.6,pump)));const gtr=gain(1,amp);
 // wind: a dark rush of air, and three howls. A howl is noise through two narrow filters, so it hints at a pitch that can slide
 const gale=()=>{const v=(rate,p,g9,...F)=>{const g=gain(0,p?(()=>{const q=ac.createStereoPanner();q.pan.value=p;q.connect(mixer);return q})():mixer),f=[];let to=gain(g9,g);for(const[ty,q]of F){to=filt(ty,400,q,to);f.push(to.frequency)}hiss(to).playbackRate.value=rate;return{g:g.gain,f}};
  return{rush:v(.8,0,1,['lowpass',.4],['highpass',.3]),howl:[v(.83,-.4,3.4,['bandpass',5],['bandpass',3]),v(1,.4,3.4,['bandpass',6],['bandpass',3.5]),v(1.17,0,3.4,['bandpass',7],['bandpass',4])]}};
 snd={ac,set,master,mixer,engines,fx,beast,chest,hush:0,echo,noise,gain,filt,mine:engine(),others:[engine(),engine(),engine()],wind:gale(),scrape:loop('bandpass',2600,1.4),hum:hum.gain,coil:[m1.frequency,m2.frequency,m3.frequency,lfo.frequency],roar:roar.gain,roarF:rl.frequency,roarS:rs.frequency,mus:mus.gain,mlp:mlp.frequency,mlp0:mlp,pump,dry,dly,growl,gtr,M:{phase:'',sec:null,bar:0,n:0},step:0,next:0,live:0,last:{}};
 if(document.hidden)ac.suspend()}
/* Music: original neurofunk drum and bass, composed while you race. Every section of 8 bars gets its own bass lines, breaks,
   fills and chords, and every race its own key and hook (a one-bar bass line that keeps coming back). The last lap cuts to the heaviest drop */
const hz=m=>440*Math.pow(2,(m-69)/12),rng=a=>()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
// 'drive' is the anime-racer side: a fast two-step break, rolling bass, guitar riffs and the hook of this race
const ORDER=['drive','drop','roll','drive','brk','drop','roll','drive','drop','brk','roll','drive','drop'];
const GTR=[[[0,2],[2,1],[3,1],[4,2],[6,2],[8,2],[10,1],[11,1],[12,4]],[[0,3],[3,3],[6,2],[8,3],[11,3],[14,2]],[[0,1],[2,1],[3,1],[6,2],[8,1],[10,1],[11,1],[14,2]],[[0,4],[6,1],[7,1],[8,4],[14,1],[15,1]]],GP=[0,0,0,3,5,-2,7,3];
const HOOKR=[[[0,3],[3,3],[6,4],[10,2],[12,4]],[[0,2],[2,2],[4,4],[8,3],[11,5]],[[0,6],[6,2],[8,2],[10,6]],[[0,3],[3,1],[4,4],[8,2],[10,2],[12,4]]],PENTA=[0,3,5,7,10,12,15,17,19];
// the hook: two bars of question, two of answer. It walks in small steps, so you can hum it
function tune(R){let k=3+Math.floor(R()*3);const bar=(r,end)=>r.map(([a,l],i,all)=>{k=clamp(k+pick(R,[-2,-1,-1,1,1,2]),1,8);if(end!==undefined&&i==all.length-1)k=end;return[a,l,PENTA[k]]}),r1=pick(R,HOOKR),r2=pick(R,HOOKR),A=bar(r1),B=bar(r2,4),C=bar(r2,pick(R,[3,5]));return[A,B,A,C]}
// bass rhythms as [step, length]
const RHY={drop:[[[0,3],[3,2],[6,3],[10,2],[13,3]],[[0,2],[2,1],[6,4],[10,1],[12,4]],[[0,4],[6,2],[8,1],[10,3],[14,2]],[[0,3],[4,1],[6,1],[7,4],[12,2],[14,2]],[[0,6],[7,1],[8,1],[10,6]],[[0,1],[2,1],[3,4],[8,2],[11,5]]],
 roll:[[[0,2],[2,2],[4,1],[6,2],[8,2],[10,1],[11,1],[12,2],[14,2]],[[0,3],[3,1],[4,2],[6,2],[8,3],[11,1],[12,2],[14,2]],[[0,1],[1,1],[3,2],[6,1],[7,2],[10,1],[11,2],[14,1],[15,1]],[[0,2],[3,2],[6,2],[9,2],[12,2],[14,2]]],
 half:[[[0,8],[8,5],[13,3]],[[0,6],[6,2],[8,8]],[[0,12],[12,4]],[[0,4],[4,4],[8,3],[11,5]]]};
const VOICES={drop:['yoi','wob','fm','stab','reese'],roll:['reese','fm','stab','reese'],half:['wob','yoi','wob','fm']},BPITCH=[0,0,0,0,1,3,-2,7,12,12,6];
// K kick, S snare, g quiet ghost snare
const DRUMS={drop:['K.g.S..g..K.S..g','K...S..g.gK.S.gg','K.K.S..g.gK.S.g.','K..KS..gg.K.S..g','K.g.S.gK..K.S.gK'],roll:['K.g.S..gKgK.S.gg','K..gS.gK..KgS..g','K.K.S.gK.gK.S.Kg','K.gKS..g.KK.S.gK'],drive:['K.g.S..g.gK.S..g','K.K.S..g.gK.S.g.','K.g.S.K..gK.S.gK','K..gS..gK.K.S..g'],half:['K.....g.S.....K.','K..K....S..g..K.','K.....K.S.g...gg'],
 fill:['K.SgS.KSgKS.SgSS','KgKgS.S.KKS.SSSS','K..SK..SK.S.SSgS','K.gSS.gSKgK.SgSS','K...S.SSK.SSSSSS'],stop:['K...S..gK.S.....','K.K.S.S.K.......','KKS.KKS.K...S...']};
const PROG=[[0,0,-4,-2],[0,0,1,-2],[0,0,3,1],[0,-4,-2,1],[0,0,-5,1],[0,3,-4,1]],SHAPE={0:[0,3,7,14],[-4]:[0,4,7,11],[-2]:[0,4,7,14],1:[0,4,7,11],3:[0,4,7,14],[-5]:[0,3,7,10]};
const pick=(R,a)=>a[Math.floor(R()*a.length)];
function riff(R,kind,v){return pick(R,RHY[kind]).map(([a,l],k,all)=>[a,l,k?pick(R,BPITCH):0,R()<.18?pick(R,VOICES[kind]):v[k*2<all.length?0:1],pick(R,[1,1.5,2,3,4])])}
function compose(type,R,hook){const gr=()=>pick(R,GTR).map(([a,l],i)=>[a,l,i?pick(R,GP):0]),g1=gr(),g2=gr(),kind=type=='roll'||type=='half'?type:type=='drive'?'roll':'drop',set=VOICES[kind],v=[pick(R,set),pick(R,set)];if(v[0]==v[1])v[1]=pick(R,set.filter(x=>x!=v[0]));
 const vary=b=>b.map(n=>R()<.35?[n[0],n[1],R()<.5?pick(R,BPITCH):n[2],pick(R,set),pick(R,[1,1.5,2,3,4])]:n),A=kind=='drop'&&hook?hook:riff(R,kind,v),B=riff(R,kind,v);
 const ghosts=d=>d.replace(/[.]/g,x=>R()<.1?'g':x),dk=type=='drive'?'drive':kind,d1=pick(R,DRUMS[dk]),d2=pick(R,DRUMS[dk]);
 const run=()=>Array.from({length:16},(_,i)=>R()<(i%4?.55:.9)?pick(R,[0,0,3,7,10,12,15,1]):null);
 return{type,gtr:[g1,g1,g2,g1,g1,g2,g1,gr()],bass:[A,B,vary(A),riff(R,kind,v),vary(A),vary(B),vary(A),riff(R,kind,v)],drums:[d1,d2,d1,0,d1,d2,d2,1].map(d=>d===0?pick(R,DRUMS.fill):d===1?pick(R,R()<.5?DRUMS.stop:DRUMS.fill):ghosts(d)),prog:pick(R,PROG),
  arp:[run(),run()],stabs:[pick(R,[[3],[6],[3,11],[0,7],[6,14]]),pick(R,[[3,6],[11],[2,5,8],[14]])],lead:Array.from({length:4},()=>[pick(R,[0,2,4]),pick(R,[6,8,10]),pick(R,[0,3,7,10,12,13])]),ride:R()<.5,open:pick(R,[2,6,14])}}
// one bass note. Each voice moves in its own way, and they all go through the same distortion
function bass(kind,f,t,d,vol,rate){const{ac,growl}=snd,b=ac.createBiquadFilter(),g=ac.createGain(),q=b.frequency,os=[];let up=kind=='reese'||kind=='wob'?2:kind=='yoi'?2:1;while(f*up<62)up*=2;f*=up;
 const o=(type,m,det)=>{const x=ac.createOscillator();x.type=type;x.frequency.setValueAtTime(f*m*1.25,t);x.frequency.exponentialRampToValueAtTime(f*m,t+.03);x.detune.value=det;x.connect(b);os.push(x);return x};b.type='lowpass';b.Q.value=4;
 if(kind=='reese'){for(const e of[-24,2,21])o('sawtooth',1,e);q.setValueAtTime(380,t);q.exponentialRampToValueAtTime(1900,t+d*.6);q.exponentialRampToValueAtTime(500,t+d)}
 else if(kind=='wob'){for(const e of[-12,12])o('sawtooth',1,e);o('square',.5,0);b.Q.value=4;q.setValueAtTime(700,t);const l=ac.createOscillator(),h=ac.createGain();l.type='sine';l.frequency.value=BPM/60*rate;h.gain.value=480;l.connect(h);h.connect(q);os.push(l)}
 else if(kind=='yoi'){for(const e of[-15,14])o('sawtooth',1,e);b.type='bandpass';b.Q.value=3.2;vol*=2.6;q.setValueAtTime(260,t);q.exponentialRampToValueAtTime(1500,t+d*.45);q.exponentialRampToValueAtTime(420,t+d)}
 else if(kind=='fm'){const c=o('sine',1,0),c2=o('sawtooth',1,9),m=ac.createOscillator(),k=ac.createGain();m.frequency.value=f*(rate>2?3.01:1.5);k.gain.setValueAtTime(f*3,t);k.gain.exponentialRampToValueAtTime(f*.6,t+d);m.connect(k);k.connect(c.frequency);k.connect(c2.frequency);os.push(m);q.setValueAtTime(1800,t);q.exponentialRampToValueAtTime(700,t+d)}
 else{for(const e of[-10,10])o('sawtooth',1,e);o('square',2,0);d=Math.min(d,.16);q.setValueAtTime(2400,t);q.exponentialRampToValueAtTime(220,t+d)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.004);g.gain.setValueAtTime(vol,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d);b.connect(g);g.connect(growl);for(const x of os){x.start(t);x.stop(t+d+.02)}os[0].onended=()=>g.disconnect()}
function guitar(f,t,d,vol,mute){const{ac}=snd,b=ac.createBiquadFilter(),g=ac.createGain(),os=[];b.type='lowpass';b.Q.value=1.2;b.frequency.setValueAtTime(mute?1500:2600,t);b.frequency.exponentialRampToValueAtTime(mute?350:1300,t+d);
 for(const[m,e]of[[1,-7],[1,8],[1.4983,3],[2,-4]]){const o=ac.createOscillator();o.type='sawtooth';o.frequency.setValueAtTime(f*m*(mute?1:.97),t);o.frequency.linearRampToValueAtTime(f*m,t+.03);o.detune.value=e;o.connect(b);os.push(o)}
 g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);if(mute)g.gain.exponentialRampToValueAtTime(vol*.08,t+d);else g.gain.setValueAtTime(vol,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d+.01);b.connect(g);g.connect(snd.gtr);for(const o of os){o.start(t);o.stop(t+d+.03)}os[0].onended=()=>g.disconnect()}
function riser(t,d,vol){const{ac}=snd,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=snd.noise;n.loop=true;b.type='bandpass';b.Q.value=1.6;b.frequency.setValueAtTime(350,t);b.frequency.exponentialRampToValueAtTime(8500,t+d);g.gain.setValueAtTime(.002,t);g.gain.exponentialRampToValueAtTime(vol,t+d*.97);g.gain.linearRampToValueAtTime(0,t+d);n.connect(b);b.connect(g);g.connect(snd.mlp0);n.start(t);n.stop(t+d+.02);n.onended=()=>g.disconnect();note(snd.mlp0,'sawtooth',hz(snd.M.key+24),t,d,vol*.12,300,5000)}
function note(to,type,f,t,dur,vol,cut0,cut1,det=0,send=0){const{ac}=snd,o=ac.createOscillator(),b=ac.createBiquadFilter(),g=ac.createGain();o.type=type;o.frequency.value=f;o.detune.value=det;b.type='lowpass';b.Q.value=3;b.frequency.setValueAtTime(cut0,t);b.frequency.exponentialRampToValueAtTime(cut1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.01,dur/5));g.gain.setValueAtTime(vol,t+dur*.55);g.gain.linearRampToValueAtTime(0,t+dur);o.connect(b);b.connect(g);g.connect(to);if(send)g.connect(snd.dly);o.start(t);o.stop(t+dur+.02);o.onended=()=>g.disconnect()}
function drum(kind,t,vol){const{ac}=snd,g=ac.createGain();g.connect(snd.dry);const d={kick:.21,snare:.23,hat:.035,open:.13,crash:1.5}[kind];
 const thump=(f0,f1,fall,v,len)=>{const o=ac.createOscillator(),h=ac.createGain();o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+fall);h.gain.setValueAtTime(v,t);h.gain.exponentialRampToValueAtTime(.001,t+len);o.connect(h);h.connect(g);o.start(t);o.stop(t+len+.02);return o};
 const n=ac.createBufferSource(),b=ac.createBiquadFilter(),h=ac.createGain();n.buffer=snd.noise;n.loop=true;b.type=kind=='snare'?'bandpass':'highpass';b.frequency.value={kick:3000,snare:2700,hat:9000,open:7500,crash:5200}[kind];b.Q.value=kind=='snare'?.45:.7;
 g.gain.value=vol;const nd=kind=='kick'?.012:d;h.gain.setValueAtTime(kind=='kick'?.5:kind=='snare'?1.8:1,t);h.gain.exponentialRampToValueAtTime(.001,t+nd);n.connect(b);b.connect(h);h.connect(g);n.start(t,Math.random()*1.5);n.stop(t+nd+.02);
 let end=n;if(kind=='kick'){end=thump(210,47,.07,1.1,d);const p=snd.pump.gain;p.setValueAtTime(.3,t);p.linearRampToValueAtTime(1,t+.12)}if(kind=='snare')end=thump(410,196,.045,1.2,.17);end.onended=()=>g.disconnect()}
function music(){const q=snd.set,m=race.mode,on=musicOn&&m!='demo';q(snd.mus,on?(m=='race'?(S.air?.42:.48):.38)*(snd.ac.currentTime<snd.hush?snd.hushK:1):0,.1);q(snd.mlp,S.dead?380:m=='race'?(S.air?S.air.launch?6000:S.air.big?2400:5000:9000+S.boost*7000)*(D.wet?.()?.62:1):2600,.12); // muffled while you are out
 const now=snd.ac.currentTime,len=60/BPM/4,M=snd.M;if(snd.next<now-.1)snd.next=now+.03;if(!on){snd.next=0;return}
 while(snd.next<now+(m=='race'?.45:.14)){const t=snd.next,i=snd.step%16,p=snd.pump,last=m=='race'&&S.lap>=LAPS;
  if(i==0||!M.sec){const next=(type,bars=8)=>{M.sec=compose(type,M.R,M.hook);M.bar=type=='brk'?4:0;M.len=bars};
   if(M.phase!==m||!M.sec){M.phase=m;if(m=='count'||!M.R){M.R=rng(Math.random()*2**31|0);M.key=D.music.key+Math.floor(M.R()*D.music.keys);M.order=D.music.order||ORDER;M.hook=riff(M.R,'drop',['yoi','wob']);M.tune=tune(M.R)}M.n=0;M.final=false;next(m=='race'?(M.order||ORDER)[0]:m=='count'?'intro':'outro')}
   else if(last&&!M.final){M.final=true;M.n=-1;next('rise',2)}
   else if(++M.bar>=M.len)next(m!='race'?M.sec.type:M.final?['drive','final','roll'][++M.n%3]:(M.order||ORDER)[++M.n%(M.order||ORDER).length])}
  const c=M.sec,ty=c.type,bar=M.bar,rel=c.prog[(bar>>1)%4],root=M.key+rel,ch=SHAPE[rel].map(x=>root+24+x),sw=i%2?len*.1:0,fin=ty=='final',drv=ty=='drive',big=drv&&M.final,hard=fin||drv||ty=='drop'||ty=='roll'||ty=='half',build=ty=='rise'||ty=='brk'&&bar>=4,bb=ty=='rise'?bar+2:bar-4;
  if(hard){const h=c.drums[bar][i],stop=bar==7&&/[.]{4}$/.test(c.drums[7])&&i>12;
   if(h=='K'||h=='B')drum('kick',t,1.05);if(h=='S'||h=='B')drum('snare',t+(h=='B'?0:sw),1);if(h=='g')drum('snare',t+sw,.23);
   if(!stop){if(i%2==0)drum(i%8==c.open%8?'open':'hat',t,i%4?.22:.14);else drum('hat',t+sw,.12);if(i%4==2&&(bar>3||fin))drum('open',t,.17);if((fin||big||c.ride&&ty=='roll')&&i%4==0)drum('open',t,.18)}
   if(i==0&&bar%4==0){drum('crash',t,.34);note(p,'sine',hz(root),t,len*7,.5,500,60)}
   if(drv&&!stop){
    for(const[a,l,up]of c.gtr[bar])if(a==i)guitar(hz(root+24+(up>7?up-12:up)),t,len*l*.92,.2,l<2);
    if(bar>3||big)for(const[a,l,n]of M.tune[bar%4])if(a==i)for(const[e,o,v]of[[-8,0,.05],[8,0,.05],[0,12,big?.028:.014]])note(p,'sawtooth',hz(M.key+36+n+o),t,len*l*.94,v,big?3000:2300,900,e,1)}
   for(const[a,l,up,voice,rate]of c.bass[bar])if(a==i&&!stop){const f=hz(root+up),d=len*l*.94;note(p,'sine',hz(root+(up>6?up-12:up)),t,d,fin?.58:.54,700,700);bass(voice,f,t,d,fin?.3:drv?.17:.23,rate)}
   if(c.stabs[bar%2].includes(i)&&(fin||bar%2))for(const n of ch.slice(0,3))note(p,'sawtooth',hz(n+12),t,len*1.4,.055,4200,500,n%2?11:-11,1);
   const a=c.arp[bar%2][i];if(a!==null&&(fin||ty=='roll'||drv&&bar>3))note(p,'square',hz(M.key+36+a),t,len*.75,fin?.05:.036,1700+bar*420,600,0,1);
   if(D.music.bells&&i%4==(bar%2?2:0)&&!stop){const b=c.arp[bar%2][i]??c.arp[0][0]??0;note(p,'sine',hz(M.key+60+b),t,len*5,.05,6000,2500,0,1);note(p,'sine',hz(M.key+72+b)*1.004,t,len*3,.018,8000,4000,0,1)}
   if(fin&&i==c.lead[bar%4][0])for(const d of[-9,9])note(p,'sawtooth',hz(M.key+36+c.lead[bar%4][2]),t,len*c.lead[bar%4][1],.045,3000,900,d,1)}
  else{if(i%4==2)drum('hat',t,.09);if(ty=='brk'||ty=='outro'){if(i==c.lead[bar%4][0])for(const d of[-7,7])note(p,'sawtooth',hz(M.key+36+c.lead[bar%4][2]),t,len*c.lead[bar%4][1],.045,1500,500,d,1);const a=c.arp[bar%2][i];if(a!==null&&i%2==0)note(p,'triangle',hz(M.key+36+a),t,len*1.2,.07,2400,500,0,1);
    if(i==0)for(const e of[-14,13])note(snd.growl,'sawtooth',hz(root+12),t,len*15.5,.05,160,700,e)}
   if(build){if(i==0&&(ty=='rise'?bar==0:bar==4))riser(t,len*16*(ty=='rise'?2:4),.3);const every=[4,4,2,1][bb];if(i%every==0&&!(bb==3&&i>13))drum('snare',t,.12+.13*bb+i*.012)}}
  if(i==0)for(const n of ch)for(const d of[-9,9])note(p,'sawtooth',hz(n),t,len*16,hard?.016:.036,hard?420:500,hard?1000:1700,d,hard?0:1);
  snd.next+=len;snd.step++}}
// one-shot building blocks: a falling or rising tone, and a burst of filtered noise
function tone(to,type,f0,f1,dur,vol,wait=0){const{ac}=snd,t=ac.currentTime+wait,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+Math.min(.008,dur/4));g.gain.exponentialRampToValueAtTime(.0008,t+dur);o.connect(g);g.connect(to);o.start(t);o.stop(t+dur+.02);snd.live++;o.onended=()=>{snd.live--;g.disconnect()}}
function burst(to,type,f0,f1,q,dur,vol,wait=0){const{ac}=snd,t=ac.currentTime+wait,n=ac.createBufferSource(),b=ac.createBiquadFilter(),g=ac.createGain();n.buffer=snd.noise;n.loop=true;b.type=type;b.Q.value=q;b.frequency.setValueAtTime(f0,t);b.frequency.exponentialRampToValueAtTime(f1,t+dur);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.006);g.gain.exponentialRampToValueAtTime(.0008,t+dur);n.connect(b);b.connect(g);g.connect(to);n.start(t,Math.random()*1.5);n.stop(t+dur+.02);snd.live++;n.onended=()=>{snd.live--;g.disconnect()}}
const SFX={
 gun:o=>{burst(o,'bandpass',2100,600,.8,.085,1.1);tone(o,'square',210,75,.07,.3)},
 rocket:o=>{burst(o,'bandpass',500,2600,.7,.75,.7);tone(o,'sawtooth',150,55,.5,.25)},
 jam:o=>{tone(o,'triangle',520,70,.6,.5);for(let i=0;i<5;i++)burst(o,'bandpass',1800,900,2,.05,.5,.05+i*.09)},
 repOn:o=>{for(const[i,f]of[392,523,659].entries())tone(o,'sine',f,f,.22,.3,i*.07)},
 repOff:o=>{for(const[i,f]of[659,523].entries())tone(o,'sine',f,f,.16,.22,i*.07)},
 hook:o=>{burst(o,'bandpass',900,2600,1.2,.28,.6);tone(o,'triangle',240,620,.3,.35);tone(o,'sine',120,60,.2,.7,.26)},
 turbo:o=>{// the boost, but bigger: the same layers, lower, louder and longer, with a second blow right behind it
  tone(o,'sine',190,24,1.1,2.4);tone(o,'triangle',95,22,.7,1.1);tone(o,'sine',120,20,1.3,1.5,.12);burst(o,'lowpass',4200,80,.7,.8,2.3);burst(o,'bandpass',200,1900,.8,1.2,1.1,.04)},
 charge:o=>{tone(o,'sine',180,900,.34,.35);tone(o,'triangle',360,1500,.34,.12)},
 pulse:o=>{tone(o,'sine',190,28,.7,1.4);burst(o,'lowpass',3200,90,.7,.6,1.1);tone(o,'triangle',900,140,.3,.2)},
 warn:(o,x)=>{const f=620+x*380;tone(o,'triangle',f,f,.07,.42);tone(o,'sine',f*1.5,f*1.5,.07,.14)},
 boom:(o,x)=>{const k=x/9;burst(o,'lowpass',2400,70,.6,.55+.45*k,1.15*k);tone(o,'sine',110,26,.5+.25*k,.95);burst(o,'highpass',2500,5000,.5,.12,.3)},
 grab:(o,k)=>{const h=k=='b'?1:.55,v=k=='b'?.5:1.3;for(const[f,a]of[[1870,.13],[2710,.09],[4130,.05]])tone(o,'sine',f*h*(.96+Math.random()*.08),f*h*.98,.1+.12*(1-h),a*v);tone(o,'sine',190*h,70*h,.09,.35*v)},
 magOn:o=>{tone(o,'sine',150,48,.16,.8);for(const f of[430,1130,1690])tone(o,'triangle',f,f*.97,.07,.16);tone(o,'sawtooth',38,110,.35,.12);burst(o,'lowpass',900,150,1,.09,.5)},
 magOff:o=>{tone(o,'sine',105,32,.4,.45);tone(o,'triangle',610,580,.05,.12)},
 clang:o=>{tone(o,'square',870,820,.13,.14);tone(o,'triangle',1390,1300,.2,.2);burst(o,'highpass',3000,5000,1,.05,.2)},
 hit:o=>{burst(o,'lowpass',1500,200,1,.12,.55);tone(o,'triangle',170,60,.12,.4)},
 tick:o=>tone(o,'sine',1750,1500,.04,.16),
 kill:o=>{tone(o,'triangle',620,625,.12,.32);tone(o,'triangle',930,940,.26,.36,.1)},
 wall:(o,x)=>{const k=x>.26?clamp(x*3,.3,1):.1+x;burst(o,'lowpass',1300,110,.8,.28,.9*k);tone(o,'sine',95,38,.24,.8*k)},
 pad:o=>{burst(o,'bandpass',500,3800,.9,.5,.5);tone(o,'sawtooth',150,460,.38,.18)},
 boost:o=>{tone(o,'sine',165,30,.75,1.5);tone(o,'triangle',85,27,.45,.6);burst(o,'lowpass',5200,120,.7,.5,1.5);burst(o,'bandpass',260,2600,.6,.95,.8,.04);burst(o,'highpass',4000,2500,.7,.05,.6)},
 jump:(o,x)=>{burst(o,'bandpass',420,2600,.7,x?1.3:.55,.8);tone(o,'sine',70,x?260:180,x?.9:.4,.5)},
 land:(o,x)=>{tone(o,'sine',120,27,.4+.35*x,1.5*x);burst(o,'lowpass',1700,80,.8,.3+.25*x,1.2*x);burst(o,'highpass',3200,5200,.6,.16,.25*x)},
 lift:o=>{burst(o,'bandpass',300,1900,.6,1.1,1);tone(o,'sine',90,210,.9,.35);burst(o,'highpass',2600,5200,.5,.7,.16,.1)},
 boostEnd:o=>{burst(o,'bandpass',1500,220,.7,.4,.45);tone(o,'sine',72,36,.25,.3)},
 pass:(o,x)=>burst(o,'bandpass',1500,330,.8,.5,clamp(.25+x/90,.25,.8)),
 alarm:(o,x)=>{const f=720+x*420;tone(o,'square',f,f*.8,.1,.17);tone(o,'triangle',f,f*.8,.11,.3)},
 low:o=>{tone(o,'sine',330,300,.13,.4);tone(o,'sine',330,300,.13,.3,.17)},
 lock:o=>{tone(o,'sine',1250,1250,.045,.13);tone(o,'sine',1660,1660,.05,.13,.06)},
 ready:o=>tone(o,'triangle',700,1100,.12,.18),
 count:o=>{tone(o,'square',392,392,.2,.13);tone(o,'sine',392,392,.24,.4)},
 go:o=>{tone(o,'square',784,784,.55,.14);tone(o,'sine',784,784,.6,.45)},
 lap:o=>{tone(o,'triangle',659,659,.14,.3);tone(o,'triangle',988,988,.3,.32,.12)},
 unlock:o=>{tone(o,'sawtooth',220,440,.18,.13);tone(o,'triangle',523,523,.12,.28,.1);tone(o,'triangle',784,784,.25,.3,.2)},
 back:o=>{tone(o,'sine',160,900,.45,.3);burst(o,'bandpass',400,3000,1,.4,.25)},
 end:(o,x)=>(x==1?[523,659,784,1047,1319]:x<=3?[523,659,784,1047]:[392,523,659]).forEach((f,i)=>tone(o,'triangle',f,f,.5,.34,i*.13))};
const GAP={gun:.035,tick:.05,grab:.03,clang:.05,hit:.05,wall:.18,boom:.05,pass:.09};
// three seconds of sound that repeat without a seam. make fills x with noise and lets it resonate with ring(frequency, sharpness, loudness)
function noiseLoop(make){const sr=snd.ac.sampleRate,n=sr*3|0,b=snd.ac.createBuffer(1,n,sr),o=b.getChannelData(0),x=new Float32Array(n),R=()=>Math.random()*2-1,
 ring=(f,q,g)=>{const r=Math.exp(-3.1416*f/q/sr),c=2*r*Math.cos(6.2832*f/sr),y=new Float32Array(n);let y1=0,y2=0,e=0;for(let i=0;i<n*1.1;i++){const j=i%n,v=x[j]-x[(j+n-2)%n]+c*y1-r*r*y2;y2=y1;y1=v;if(i>=n*.1){y[j]=v;e+=v*v}}e=g/Math.sqrt(e/n);for(let i=0;i<n;i++)o[i]+=y[i]*e};
 make({x,n,sr,R,ring});
 let e=0;for(const v of o)e+=v*v;e=Math.sqrt(e/n);for(let i=0;i<n;i++)o[i]=Math.tanh(o[i]/e*.42)*.6;return b}
// The sounds of the maps. calls: sounds that always get through. hush: how many seconds everything else is turned down, soft: only a little. to: fx, beast or chest
const CALLS={};for(const m of MAPS){Object.assign(SFX,m.sfx);Object.assign(CALLS,m.calls)}
// plays a sound where it happens: quieter with distance and panned to the side it comes from
function sfx(name,from,x){const call=CALLS[name];if(!snd||race.mode=='demo'||race.mode=='done'&&call||snd.live>70&&!call)return; // the animals always get through, however busy the fight is
 const t=snd.ac.currentTime,own=!from||from===S,key=name+(own?'':'*');if(t-(snd.last[key]??-9)<(GAP[name]||0))return;
 let g=1,p=0;if(!own){const d=wrap(from.s-S.s),e=from.u-S.u,far=Math.hypot(d,e);if(far>300)return;g=.85/(1+Math.pow(far/42,1.7));p=clamp(e/(9+Math.abs(d)*.35),-.9,.9)}
 snd.last[key]=t;const pan=snd.ac.createStereoPanner(),out=snd.gain(g,pan);pan.pan.value=p;if(call?.hush){if(!call.soft||t>snd.hush)snd.hushK=call.soft?.75:.5;snd.hush=Math.max(snd.hush,t+call.hush)}pan.connect(snd[call?.to||(call?'beast':'fx')]);if(/boom|rocket|launch|gun|wall|end|go|boost$|magOn|pulse|turbo|land/.test(name)||call?.echo)pan.connect(snd.echo);SFX[name](out,x);setTimeout(()=>{pan.disconnect()},5000)}
// the sounds that never stop, and events that are easiest to spot by comparing with the previous frame
const was={};
// what a map plays without end goes through here (to: 'mixer' or 'beast'). It can only be heard during a race on that map, never in a menu or on another map
const mapOut=to=>{const all=snd.maps??={},k=D.name+' '+to;return all[k]??=Object.assign(snd.gain(0,snd[to]),{of:D.name})};
function soundTick(dt){if(!snd)return;if(VOL)D.sound?.(dt);const q=snd.set,racing=race.mode=='race'||race.mode=='count';for(const k in snd.maps)q(snd.maps[k].gain,racing&&snd.maps[k].of==D.name?1:0,racing?.05:.25);const on=race.mode!='demo',v=S.v,b=S.boost,dead=S.dead>0,quiet=race.mode=='done'?.35:1;q(snd.mixer.gain,1.1*quiet,.3);const hush=snd.ac.currentTime<snd.hush;q(snd.engines.gain,hush?snd.hushK:1,hush?.06:.35);
 // the engine sits in the background at a steady speed and comes forward when you accelerate or brake
 const pull=Math.abs(v-(was.v??v))/Math.max(dt,.004);was.v=v;was.load=mix(was.load||0,clamp(pull/70,0,1),1-Math.exp(-dt*5));const idle=race.mode=='count'?5*Math.sin(time*7)+8:0;
 snd.mine.set(40+v*.2+b*8+S.tb*10+idle,190+v*1.5+was.load*320+b*300,on&&!dead?.17+was.load*.2:0,clamp((S.st||0)*.12,-.2,.2),clamp(v/900,0,.3)+was.load*.25);
 const burn=clamp(b*1.15-.1,0,1);q(snd.roar,on&&!dead?burn*(.3+.25*S.tb):0,.05);q(snd.roarF,170+burn*330,.12);q(snd.roarS,38+burn*15,.15);
 for(let i=0;i<4;i++)q(snd.coil[i],[50,100.7,50,5.5][i]*(S.magOn?1.32:S.grp.hull.blade?2:1),S.magOn?1.1:.2);
 // the wind swells while you are in the air and dies down slowly after you land: a small jump gives a hint of a howl, a giant one all of it. At top speed on the road there is always a trace. Under water there is no wind to howl
 {const W=snd.wind,wet=D.wet?.()?1:0,x=on&&!dead?Math.min(1.5,Math.pow(v/300,2)):0,fly=S.air?1:0,t=time;was.fly=mix(was.fly||0,fly,1-Math.exp(-dt*(fly?.8:.7)));const y=(.10*ss(180,300,v)+.90*Math.pow(was.fly,1.5))*(1-wet);
  q(W.rush.g,x*mix(.28,.40,was.fly)*(.85+.15*Math.sin(t*1.9)*Math.sin(t*.73))+(on&&!dead?S.draft*.12:0),.12);q(W.rush.f[1],70,.2);q(W.rush.f[0],(260+v*1.1+S.draft*260)*(wet?.6:1),.2);
  W.howl.forEach((h,i)=>{const a=t*[.61,.83,1.07][i]+i*2.1,bend=.7*Math.sin(a*.6)+.3*Math.sin(a*1.37+i),gust=Math.pow(.5+.5*Math.sin(t*[.55,.74,.93][i]+i*2.4+.8*Math.sin(t*.31+i)),1.2),f=[230,350,540][i]*(.62+.52*Math.min(1.35,v/300))*Math.pow(2,bend*.24);
   q(h.g,x*y*[1,.8,.4][i]*(.4+.6*gust),.12);for(const p of h.f)q(p,f,.10)})}
 
 const edge=cell(S.s).w-3.7-Math.abs(S.u);q(snd.scrape.g,on&&!dead&&edge<.15&&v>40?.3:0,.03);{const full=!!S.grp.hull.blade&&chargeOf(S)>=1;q(snd.hum,on&&!dead?(S.magOn?.38:full?.06:0):0,S.magOn?.05:.3)}music();
 // the three closest rivals get their own engine, with the pitch shift you hear when something flies past
 const near=cars.filter(c=>c!==S&&!c.dead&&c.P).map(c=>{const d=wrap(c.s-S.s);return{c,d,far:Math.hypot(d,c.u-S.u)}}).filter(o=>o.far<170).sort((a,b)=>a.far-b.far).slice(0,3);
 for(const e of snd.others)if(e.car&&!near.some(o=>o.c===e.car)){e.set(120,500,0,0,0);e.car=null}
 for(const{c,d,far}of near){let e=snd.others.find(e=>e.car===c);if(!e){e=snd.others.find(e=>!e.car);if(!e)continue;e.car=c;c.ear=far}
  const rate=(far-(c.ear??far))/Math.max(dt,.004);c.ear=far;c.dop=mix(c.dop||0,clamp(rate,-140,140),.2);const voice=.86+(c.name.charCodeAt(0)*7%10)/28;
  e.set((60+c.v*.3+c.boost*14)*voice*(1-c.dop/260),420+c.v*2.4+c.boost*700,on?.42/(1+Math.pow(far/16,1.6)):0,clamp((c.u-S.u)/(7+Math.abs(d)*.3),-.85,.85),.3+c.boost*.4)}
 for(const c of cars)if(c!==S){const d=wrap(c.s-S.s);if(c.side0!==undefined&&Math.abs(d)<25&&Math.abs(c.side0)<25&&Math.sign(d)!==Math.sign(c.side0)&&!c.dead&&!dead)sfx('pass',c,Math.abs(c.v-S.v));c.side0=d}
 if(on){const n=race.mode=='count'?Math.ceil(race.c):0;if(n&&n!==was.n)sfx('count');if(was.n&&!n){sfx('go');snd.step=0;snd.next=snd.ac.currentTime+.03}was.n=n;
  if(play&&race.mode=='race'){if(S.lap>was.lap&&S.lap>1&&S.lap<=LAPS)sfx('lap');if(armed&&S.load.length&&race.t>UNLOCK&&was.t<=UNLOCK)sfx('unlock');if(S.lock&&S.lock!==was.lock)sfx('lock');if(S.load.some(k=>was.ready&&was.ready[k]===false&&WEAPONS[k].ready?.(S)))sfx('ready');if(S.threat){if((was.wt=(was.wt||0)-dt)<=0){const x=clamp(1-S.threat.d/(S.threat.q.cl||30)/3,0,1);sfx('warn',null,x);was.wt=.6-x*.5}}else was.wt=0;if(b>.12&&was.b<=.12&&!(S.turbo>0))sfx('boost');if(b<.5&&was.b>=.5)sfx('boostEnd');if(S.burn){if((was.beep=(was.beep||0)-dt)<=0){const x=1-S.hp/100;sfx('alarm',null,x);was.beep=.34-x*.22}}else was.beep=0;if(S.hp<35&&!dead&&!S.burn){if((was.lw=(was.lw||0)-dt)<=0){sfx('low');was.lw=1.1}}else was.lw=0;if(S.magOn!==was.mag)sfx(S.magOn?'magOn':'magOff');if(was.dead&&!dead)sfx('back')}}
 Object.assign(was,{mag:S.magOn,lap:S.lap,t:race.t,lock:S.lock,ready:Object.fromEntries(S.load.map(k=>[k,WEAPONS[k].ready?.(S)])),b,dead})}
document.addEventListener('visibilitychange',()=>{if(snd)document.hidden?snd.ac.suspend():snd.ac.resume()});
function drawSound(){if(snd)snd.set(snd.master.gain,loud(),.02);$('mute').textContent=muted||!volume?'Sound off':'Sound on';$('mute2').setAttribute('aria-pressed',!(muted||!volume));$('wav').setAttribute('d',muted||!volume?'M16 9l6 6M22 9l-6 6':'M16 9q2.500 3 0 6M19 6q5 6 0 12');$('vol').value=Math.round(volume*100);$('mus').textContent=musicOn?'Music on':'Music off';try{localStorage.setItem('overheat-sound',JSON.stringify([muted,volume,musicOn]))}catch(_){ }}
$('mute2').onclick=e=>{$('mute').onclick(e);e.currentTarget.blur()};$('mus').onclick=e=>{musicOn=!musicOn;drawSound();e.target.blur()};$('mute').onclick=e=>{muted=!muted;if(!muted&&!volume)volume=.8;drawSound();e.target.blur()};$('vol').oninput=e=>{volume=e.target.value/100;muted=false;drawSound()};$('vol').onchange=e=>e.target.blur();
try{const[m,v,u]=JSON.parse(localStorage.getItem('overheat-sound'));if(u===false)musicOn=false;if(typeof v=='number'&&v>=0&&v<=1){volume=v;muted=!!m}}catch(_){ }drawSound();

