// node record.js <page.html> <out.json> <map> <race|pictures|pictures2|menu|switch>
// Records everything about each map that must not change: track, jumps, boost pads, shapes, bot races, sounds and pictures.
// Randomness, clocks and time steps are fixed, so the same page always gives the same recording.
const {chromium}=require('playwright-core'),fs=require('fs'),path=require('path');
const [page,out,map,part]=process.argv.slice(2),maps=[+map];
function inside([k,part]){
 const t=__t,S=t.S,o={map:t.MAP,name:t.MAPS[k].name},r=(x,d=1000)=>Math.round(x*d)/d;
 let seed=12345;Math.random=()=>{seed=(seed*1664525+1013904223)>>>0;return seed/4294967296};
 const hash=()=>{let h=2166136261;return{add(x){h=Math.imul(h^(typeof x=='number'?Math.round(x*1000)|0:[...String(x)].reduce((a,c)=>Math.imul(a,31)+c.charCodeAt(0)|0,7)),16777619)},get v(){return(h>>>0).toString(16)}}};
 // the menu: the signs, big and small, off and on, and the texts
 if(part=='menu'){const v=document.createElement('canvas');o.menu=[];for(const[w,h,box,name]of[[280,392,[0,0,140,196],true],[208,168,[0,SIGNS.crop[k],140,113],false]])for(const[tt,lit,go]of[[0,0],[1.1,1],[2.7,.6],[5.3,1],[1.5,.7,.4]]){v.width=w;v.height=h;SIGNS.draw(v,k,tt,lit,box,name,go);const h9=hash(),d=v.getContext('2d').getImageData(0,0,w,h).data;for(let i=0;i<d.length;i+=3)h9.add(d[i]);o.menu.push(h9.v)}for(const i of['maplist','s-race','mapt'])o.menu.push(document.getElementById(i).innerHTML);o.pictures=[];return o}
 if(part=='race'){
 // the track
 {const h=hash();for(const f of t.F)for(const v of[f.p.x,f.p.y,f.p.z,f.u.x,f.u.y,f.u.z,f.r.x,f.r.y,f.r.z,f.w,f.kx*1e3])h.add(v);o.track={points:t.F.length,length:r(t.L),hash:h.v};o.jumps=t.JUMPS.map(j=>[j.r0,j.a,j.e,j.lip,j.up,j.g,j.ng].map(x=>r(x))+(j.big?' big':'')+(j.launch?' launch':''));o.pads=t.PADS.map(x=>r(x));o.air=t.AIR.map(a=>[a.s,a.u,a.r,a.len,a.lift,a.push].map(x=>r(x)).join());o.boxes=t.boxes.length;o.spin=t.SPIN.map(q=>q.map(x=>r(x)).join())}
 {const h=hash();const V=t.VOL;const walk=(x,p,d)=>{if(d>3)return;if(typeof x=='number'){if(isFinite(x))h.add(x)}else if(x&&typeof x=='object'&&!x.isMesh&&!x.isObject3D)for(const n of Object.keys(x).sort())if(typeof x[n]!='function'){h.add(n);walk(x[n],p+n,d+1)}};if(V)walk(V,'',0);o.places=h.v}
 // every shape in the world
 o.shapes=[];t.scene.traverse(m=>{if(!m.geometry)return;const h=hash(),g=m.geometry;for(const n of Object.keys(g.attributes).sort()){h.add(n);const a=g.attributes[n].array;h.add(a.length);for(let i=0;i<a.length;i+=1+(a.length>4000?7:0))h.add(a[i])}if(g.index){const a=g.index.array;h.add(a.length);for(let i=0;i<a.length;i+=11)h.add(a[i])}o.shapes.push(g.attributes.position.count+' '+h.v)});o.shapes.sort();}
 // first visit two other maps and drive there, so that anything they leave behind shows
 const visit=(m,q)=>{t.setMap(m);seed=500+m;t.setMix([0,0,0,0]);t.lineUp(0);t.race.mode='race';t.race.c=0;t.set({s:q*t.L,u:0,v:210,yaw:0,h:0,vh:0,air:null,dead:0,fall:0,hp:100});for(let n=0;n<40;n++){t.step1(1/60);if(n%20==0)t.draw1()}};
 // sound: which effects, and what the lasting sounds are set to
 t.setArmed(true);t.setMix([3,4,4,4]);document.querySelector('#go').onclick();const snd=t.snd;let clock=1;Object.defineProperty(snd.ac,'currentTime',{get:()=>clock});const said=[];let mix=hash();
 for(const n in t.SFX){const f=t.SFX[n];t.SFX[n]=(a,b)=>{said.push(n);try{f(a,b)}catch(e){said.push(n+' '+e.message)}}}const set0=snd.set;snd.set=(p,v,c)=>{mix.add(+v||0);set0(p,v,c)};
 const real=t.R.render;t.R.render=()=>{};const DT=1/60,go=()=>{clock+=DT;t.step1(DT);t.soundTick(DT);t.draw1()};
 // a race with 15 armed bots; your own ship follows the road by itself
 seed=777;t.set({lap:1});t.lineUp(0);t.race.mode='race';t.race.c=0;t.race.t=0;const key=(c,d)=>dispatchEvent(new KeyboardEvent(d?'keydown':'keyup',{code:c}));o.race=[];o.sounds=[];const n0=part=='race'?60*75:0;let falls=0,was=0;
 for(let n=1;n<=n0;n++){if(!S.dead){const f=t.frame(S.s),w=-S.u*.07-S.yaw*2.4+f.kx*S.v*.42;key('ArrowUp',1);key('ArrowRight',w>.35);key('ArrowLeft',w<-.35);key('ShiftLeft',Math.abs(f.kx)<.004&&S.en>.05);if(n%240==0)key('KeyE',1);else if(n%240==9)key('KeyE',0);key('KeyF',n%90<40)}go();if(S.dead&&!was)falls++;was=S.dead;
  if(n%300==0){const h=hash();for(const c of t.cars){h.add(c.s);h.add(c.u);h.add(c.v);h.add(c.h);h.add(c.hp);h.add(c.lap)}h.add(t.cam.position.x);h.add(t.cam.position.y);h.add(t.cam.fov);h.add(t.shots.length);o.race.push('second '+n/60+' '+h.v+' leader '+Math.round(Math.max(...t.cars.map(t.total)))+' you '+Math.round(t.total(S)));o.sounds.push(mix.v+' '+said.splice(0).join(' '));mix=hash()}}
 if(part=='race'){o.falls=falls;return o}delete o.race;delete o.sounds;for(const c of['ArrowUp','ArrowRight','ArrowLeft','ShiftLeft','KeyF','KeyE'])key(c,0);
 // pictures at fixed places, after half a second of driving, at the speed of a normal race
 if(part=='switch'){visit((k+1)%6,.45);visit((k+3)%6,.75);t.setMap(k);seed=400}
 t.setArmed(false);t.setMix([0,0,0,0]);t.lineUp(0);t.race.mode='race';t.race.c=0;t.race.t=0;t.R.render=real;const c=document.querySelector('#c'),w=240,H=140,g=Object.assign(document.createElement('canvas'),{width:w,height:H}).getContext('2d',{willReadFrequently:true});o.pictures=[];
 const M=26;for(let i=part=='pictures2'?1:part=='switch'?3:0;i<M;i+=part=='switch'?7:2){const s=(i+.5)/M*t.L;seed=99+i;t.R.render=()=>{};t.set({s:s-105,u:0,v:210,yaw:0,h:0,vh:0,air:null,dead:0,fall:0,fin:0,hp:100,en:1,lap:1,boost:0});t.race.t=10;for(let n=0;n<30;n++){if(!S.air){S.v=210;S.u=0;S.yaw=0}S.hp=100;if(S.fall||S.dead)break;go()}t.R.render=real;t.draw1();g.drawImage(c,0,0,w,H);const d=g.getImageData(0,0,w,H).data;let b='';for(let q=0;q<d.length;q+=4)b+=String.fromCharCode(d[q],d[q+1],d[q+2]);o.pictures.push([Math.round(s),btoa(b)])}if(part=='switch'){o.after=o.pictures;o.pictures=[]}return o}
(async()=>{const b=await chromium.launch({executablePath:process.env.CH,args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required']});const all={};let bad=0;
 for(const k of maps){const t0=Date.now(),p=await b.newPage({viewport:{width:240,height:140}});p.on('pageerror',e=>{bad++;console.log('ERROR on map',k,e.message.slice(0,300))});p.on('console',m=>m.type()=='error'&&(bad++,console.log('ERROR on map',k,m.text().slice(0,500))));
  await p.addInitScript(k=>{let s=4321;Math.random=()=>{s=(s*1664525+1013904223)>>>0;return s/4294967296};try{localStorage.clear();localStorage.setItem('overheat-map',k)}catch(_){ }},k);await p.route('**/fonts.g*/**',q=>q.fulfill({contentType:'text/css',body:''}));await p.goto('file://'+encodeURI(path.resolve(page))+'#test');await p.waitForFunction('window.__t',null,{timeout:25000});
  all[k]=await p.evaluate(inside,[k,part]);if(process.env.LOUD)console.log(all[k].name,part,((Date.now()-t0)/1000).toFixed(0)+' s');await p.close()}
 fs.writeFileSync(out,JSON.stringify(all));await b.close();process.exit(bad?1:0)})()
