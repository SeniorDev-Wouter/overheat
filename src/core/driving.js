/* ---------- Driving ---------- */
const car=o=>({s:30,u:0,v:120,yaw:0,vy:0,roll:0,st:0,en:1,boost:0,pad:0,shake:0,h:0,vh:0,pt:0,air:null,fall:0,lap:1,t:0,best:0,fin:0,pace:1,bo:false,draft:0,...o});
const S=car({name:'You',col:'#ff4a1c',grp:ship0,si:U.uSI,ub:U.uBoost,trail:makeTrail(U.uBoost,[2.6,.42,.08])});
for(const b of BOTS)Object.assign(b,car({...b,name0:b.name,si:{value:new THREE.Matrix4()},trail:makeTrail(b.ub,b.liv.map(x=>x*2.2+.1))}));
// every racer is one entry in "cars". Later a real player can fill a slot instead of a bot
const LAPS=3,MAXBOTS=15,TIERS=['Very fast','Fast','Medium','Slow'],race={mode:'demo',t:0,c:0},total=c=>(c.lap-1)*L+c.s;
let mix4=[3,4,4,4],cars=[S];
// Every ship is equally fast. Tiers differ in skill, from very fast to slow:
const SKILL={
 line:[1,.7,.35,.1],     // how well it uses the inside of corners
 lift:[.04,.07,.1,.15],     // how much throttle it gives up in corners
 wait:[4.5,6,8,13],       // seconds it hesitates before using a full boost
 miss:[.004,.01,.02,.035],// chance to take off crooked and miss the landing, per jump
 wind:[.95,.8,.6,.35],    // chance that it uses hot air above a jump
 pads:[1,.75,.45,.2],     // share of boost pads it lines up for
 late:[.06,.08,.09,.11],  // reaction time in seconds
 sway:[.6,1.1,1.5,2],     // how far it drifts off its line, in metres
 slip:[80,32,18,13]};     // average seconds between mistakes (running wide in a corner)
const skill=(k,q)=>{q=clamp(q,0,3);const i=Math.min(2,Math.floor(q));return mix(SKILL[k][i],SKILL[k][i+1],q-i)};
const wrap=d=>d-Math.round(d/L)*L,rank=()=>[...cars].sort((a,b)=>(a.fin||1e9)-(b.fin||1e9)||total(b)-total(a));
// line everyone up, four per row. Faster bots start further forward and the player starts at the back
const botify=t=>({tier:t,sk:t+(Math.random()-.5)*.3,wait:0,slip:0,pad9:-1,goPad:false,luck:Math.random(),err:Math.random(),lane:(Math.random()-.5)*9,ph:Math.random()*6.3,q:t+Math.random()*1.6});
const anyLoad=()=>Object.keys(WEAPONS).sort(()=>Math.random()-.5).slice(0,SLOTS);
// put a racer on place k of the grid with everything reset
function onGrid(c,k,v,load){const d=12+(k>>2)*12+(k&3)*2;Object.assign(c,{s:L-d,u:[-13.5,-4.5,4.5,13.5][k&3],v,yaw:0,vy:0,roll:0,st:0,en:1,lap:0,t:0,boost:0,pad:0,fin:0,shake:0,h:0,vh:0,pt:0,air:null,fall:0,thrown:null,bo:false,draft:0,net:null,id:k,gun:null,gunAt:-9,P:null});arm(c,load);c.trail.clear()}
function clearTrack(){shots=[];rings=[];booms=[];bits=[];feed=['',0];for(const e of tagEl.values())e.remove();tagEl.clear();for(const b of BOTS)b.grp.visible=b.trail.mesh.visible=cars.includes(b);first=true}
function lineUp(v){const list=mix4.flatMap((n,t)=>new Array(n).fill(t)),free=[...BOTS].sort(()=>Math.random()-.5);
 const bots=list.map(t=>{const b=free.pop();return Object.assign(b,botify(t),{name:b.name0})}).sort((a,b)=>a.q-b.q);
 cars=[...bots,S];cars.forEach((c,k)=>onGrid(c,k,v,c===S?[...myLoad]:anyLoad()));clearTrack()}
const keys={};let play=false,nose=false,touch=0;
const K=(...c)=>c.some(k=>keys[k]);
addEventListener('keydown',e=>{if(/SELECT|INPUT/.test(e.target.tagName))return;if(e.code=='KeyM'&&!e.repeat){muted=!muted;drawSound()}if(e.code=='KeyN'&&!e.repeat){musicOn=!musicOn;drawSound()}if(/^(Arrow|Space)/.test(e.code)&&play)e.preventDefault();keys[e.code]=1;if(e.code=='KeyC'&&!e.repeat)nose=!nose;if(play&&!e.repeat&&S.load.length){const n=S.load.length;if(e.code=='KeyQ')S.sel=(S.sel+n-1)%n;if(e.code=='KeyE')S.sel=(S.sel+1)%n;const d=+/^Digit([1-4])$/.exec(e.code)?.[1];if(d&&d<=n)S.sel=d-1;if(e.code=='KeyX')launchReq=true}if(e.code=='KeyR'&&!e.repeat&&play&&!NET.on)start();if(e.code=='Escape'&&NET.on)NET.quit('You left the race.')});
addEventListener('keyup',e=>{keys[e.code]=0});addEventListener('blur',()=>{for(const k in keys)keys[k]=0;touch=0;mouse=false});
$('c').addEventListener('contextmenu',e=>e.preventDefault());addEventListener('pointerup',()=>mouse=false);
$('c').addEventListener('pointerdown',e=>{if(e.pointerType=='mouse'&&play){if(e.button==2)launchReq=true;else if(e.button==0)mouse=true}if(e.pointerType!='mouse')touch=e.clientX<innerWidth/2?-1:1});for(const e of['pointerup','pointercancel'])addEventListener(e,()=>touch=0);
let touchUser=matchMedia('(pointer:coarse)').matches;
function start(){soundOn();if(MAP!==mapPick&&(TEST||WORLDS[mapPick]))setMap(mapPick);if(!okay()){want=true;gate();if(MAP!==mapPick)setTimeout(()=>{if(want&&MAP!==mapPick){setMap(mapPick);race.mode='demo';lineUp(150)}},60);return}lineUp(0);S.best=0;play=true;race.mode='count';race.c=3;race.t=0;$('start').hidden=$('tab-res').hidden=true;$('notes').close();$('hud').hidden=false}
// a page can't choose the graphics card, but it can tell when Windows gave it the slow one
{let g='',off=false;try{const x=R.getContext(),e=x.getExtension('WEBGL_debug_renderer_info');g=String(x.getParameter(e?e.UNMASKED_RENDERER_WEBGL:x.RENDERER))}catch(_){ }try{off=localStorage.getItem('overheat-gpu')=='1'}catch(_){ }
 const slow=/intel|radeon(\(tm\)|™)? *(vega *\d* *)?(graphics|\d{3}m\b)/i.test(g)&&!/\barc\b.*\b[ab]\d{3}|\brx\b/i.test(g);$('gpu').hidden=off||!slow||!/Windows/.test(navigator.userAgent);$('gpuX').onclick=()=>{$('gpu').hidden=true;try{localStorage.setItem('overheat-gpu','1')}catch(_){ }}}
/* Patch notes: every push to the site is one version, newest first. [version, date, title, what changed for the player] */
