/* ---------- Loading. A graphics card has to prepare every material once, which can take a while. That happens in the background, so the page keeps working ---------- */
const TEST=/[#]test/.test(location.hash),pause=ms=>new Promise(r=>setTimeout(r,ms));
const LOAD={ok:new Set(),p:{},hold:false,
 async run(k){if(TEST||this.ok.has(k)||this.p[k]!==undefined)return;this.p[k]=.12;await pause(30);const w=WORLDS[k],other=new Set(WORLDS.flatMap((o,i)=>o&&i!==k?o.made:[])),list=[];scene.traverse(o=>{if(o.material&&!other.has(o))list.push(o)});
  for(const m of[mBlur,mDn,mUp,mRay,mOut])list.push(new THREE.Mesh(qm.geometry,m));
  try{R.setRenderTarget(RS);const all=[...R.compile({traverse:f=>list.forEach(f),traverseVisible(){}},cam,scene)],t0=performance.now();
   for(;;){const n=all.filter(m=>!R.properties.get(m).currentProgram.isReady()).length;this.p[k]=Math.max(this.p[k],.12+.38*(1-n/all.length)+.42*(1-Math.exp((t0-performance.now())/15000)));if(!n)break;await pause(60)}
   // draw everything once where nobody sees it, a few things at a time
   for(let i=0;i<w.made.length;i+=6){const some=new Set(w.made.slice(i,i+6)),was=[];scene.traverse(o=>{if(o.isMesh||o.isLine||o.isPoints){was.push([o,o.visible,o.frustumCulled]);o.visible=some.has(o);if(o.visible)o.frustumCulled=false}});R.setRenderTarget(RS);R.render(scene,cam);for(const[o,v,f]of was){o.visible=v;o.frustumCulled=f}await pause(0)}
  }catch(e){console.warn('Loading in the background did not work',e)}
  this.p[k]=1;this.ok.add(k);settle=-1;ft=16;slow=0;if(MAP===k){first=true;render(1/60)}NET.at=0}};
// is the map that is chosen now ready to be raced on?
const loaded=(k=mapPick)=>MAP===k&&(TEST?!LOAD.hold:LOAD.ok.has(k)),okay=k=>loaded(k)&&SPLASH.done;
// the race you asked for starts as soon as its map is ready
let want=false;const PATIENCE=30;
function gate(){document.body.classList.toggle('dark',!TEST&&!LOAD.ok.has(MAP));
 const l=NET.lobby(),here=okay(),w=NET.joined&&!NET.on?NET.waits(l):0,race1=NET.on&&race.mode!='done'&&!here;
 if(NET.waiting&&!NET.on){if(!NET.joined||!l[0]?.me)NET.waiting=0;else if(l.every(p=>p.ok)||performance.now()-NET.waiting>PATIENCE*1000){NET.waiting=0;NET.go();return}}
 if(want&&(NET.on||NET.busy))want=false;if(want&&here){want=false;start()}
 if(!(want||w||race1)){SPLASH.hide();return}
 SPLASH.p=loaded()?1:MAP===mapPick?LOAD.p[mapPick]||.05:.05;SPLASH.show(mapPick);
 if(w)SPLASH.say(here?'Waiting for the others':'Loading','The race starts when everyone is ready, or in '+w+(w>1?' seconds.':' second.'),l,true);else SPLASH.say('Loading',race1?'The others are starting. You can drive as soon as the map is ready.':'',null,true)}
$('ldb').onclick=()=>{want=false;SPLASH.hide(true);if(NET.on)NET.quit('You left the race.');else if(NET.waiting){NET.waiting=0;NET.at=0;NET.send()}else if(NET.joined)NET.leave();$('ldb').blur();gate()};
