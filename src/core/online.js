/* ---------- Playing together. Everyone shares their own current state through the room; nothing is stored.
   Each computer flies its own ship and decides what hits it. The host also flies the bots. Moments such as a rocket launch
   are repeated for a few seconds, so a lost message does no harm. Everything that comes in is untrusted: numbers are clamped, names are plain text ---------- */
const MAXHUMANS=4,GONE=6000,fin=(x,a,b,d=0)=>typeof x=='number'&&isFinite(x)?clamp(x,a,b):d,clean=n=>(typeof n=='string'?n.replace(/[^\p{L}\p{N} ._'-]/gu,'').trim().slice(0,14):'')||'Player';
const NET={room:null,joined:false,on:false,name:'',j:0,off:0,synced:false,pings:[],seen:new Map(),ans:new Map(),heard:new Map(),lastEv:new Map(),evs:[],seq:0,R:null,done:0,own:[],by:[],taken:[],at:0,drawn:0,note:'',mine:true,
 me(){return this.room?.peers().find(p=>p.sameTab)?.peer},
 // who is in the lobby, longest first. The first one is the host
 lobby(){return this.room?this.room.peers().filter(p=>p.sameTab?this.joined:typeof p.presence?.j=='number').map(p=>({peer:p.peer,me:p.sameTab,j:p.sameTab?this.j:p.presence.j,ok:p.sameTab?okay():p.presence.r===undefined||p.presence.r===mapPick,name:p.sameTab?this.name:clean(p.presence.n),busy:!p.sameTab&&!!p.presence.b})).sort((a,b)=>a.j-b.j||(a.peer<b.peer?-1:1)):[]},
 now(){return performance.now()+this.off},t(){return(this.now()-this.R.t)/1000},
 ev(...a){if(this.on&&race.mode!='count')this.evs.push([++this.seq,Math.round(this.now()),...a])},
 // inside Claude the page has a room of its own; on any other website players connect directly: through the list of public lobbies, or with the code of a private one
 web:!/claude/.test(location.hostname)&&!window.claude,code:null,busy:false,hostMix:null,hostArms:true,
 lost(msg){this.waiting=0;if(this.on)this.quit(msg);this.room?.close?.();this.room=null;this.joined=this.busy=false;this.code=null;this.note=msg;$('tab-online').hidden=!this.web;if(!this.web&&tab=='online')show('race');this.hostMix=null;drawLoad();drawMix();this.draw()},
 async init(){if(this.web){$('tab-online').hidden=false;setInterval(()=>LIST.tick(),500);this.draw();return}try{const room=await window.claude?.use?.('room');if(!room)return;this.room=room;const dead=()=>this.lost('The connection was lost.');room.onPeers(()=>{},dead);room.onConnection(()=>{},dead);$('tab-online').hidden=false;this.draw()}catch(_){ }},
 async enter(how={}){if(!this.web){this.join();return}if(this.busy||this.joined)return;soundOn();this.busy=true;this.note='';this.draw();const lost=m=>this.lost(m);
  try{if(how.id)this.room=await directRoom(how.id,false,lost);
   else{ // a public lobby takes the first free spot, a private one a new code
    const free=[...Array(SPOTS)].map((_,i)=>[i+1,(LIST.s[i+1].info?1:0)+Math.random()*.9]).sort((a,b)=>a[1]-b[1]).map(q=>q[0]);let room=null;for(let n=0;n<SPOTS&&!room;n++){const code=how.hidden?newCode():null;try{room=await directRoom(code?PRIVATE+code:PUBLIC+free[n],true,lost);this.code=code}catch(e){if(!e.taken)throw e}}
    if(!room)throw new Error('All '+SPOTS+' public spots are taken. You can still host a private lobby.');this.room=room}
   this.busy=false;this.join()}catch(e){this.lost(e.message||'Could not connect.')}},
 join(){if(!this.room)return;this.name=clean($('nick').value);$('nick').value=this.name;try{localStorage.setItem('overheat-name',this.name)}catch(_){ }soundOn();this.j=Math.max(0,...this.lobby().map(p=>fin(p.j,0,1e6)))+1;this.joined=true;this.note='';this.pings=[];this.synced=false;this.off=0;this.at=0;this.send();drawLoad();this.draw()},
 leave(){this.waiting=0;if(this.on)this.quit('');this.joined=false;this.note='';this.room?.presence({n:null,j:null,m:null,g:null,T:null,q:null,a:null,R:null,b:null,i:null,s:null,e:null,k:null,r:null,w:null}).catch(()=>{});if(this.web){this.room?.close();this.room=null;this.code=null}this.hostMix=null;drawLoad();this.draw()},
 waiting:0,
 // the host waits until everyone has the map ready, but not for ever. Whoever is still loading then starts from the grid later. waits: seconds left
 waits(l){if(this.waiting)return Math.max(1,Math.ceil(PATIENCE-(performance.now()-this.waiting)/1000));const h=l[0];return h&&!h.me?fin(this.room?.peers().find(p=>p.peer===h.peer)?.presence?.w,0,PATIENCE):0},
 launch(){const l=this.lobby();if(!l.length||!l[0].me||this.waiting)return;if(l.every(p=>p.ok)){this.go();return}if(this.on)this.quit('');this.waiting=performance.now();this.at=0;this.send();gate();if(MAP!==mapPick)setTimeout(()=>{if(MAP!==mapPick&&!this.on){setMap(mapPick);race.mode='demo';lineUp(150)}},60)},
 // the host makes the grid: bots in front, players at the back in random order
 go(){const l=this.lobby(),me=this.me();if(!l.length||!l[0].me||!me)return;const hum=l.slice(0,MAXHUMANS).sort(()=>Math.random()-.5),ix=BOTS.map((_,i)=>i).sort(()=>Math.random()-.5);
  const bots=mix4.flatMap((n,t)=>new Array(n).fill(t)).slice(0,16-hum.length).map(t=>[0,ix.pop(),t,t+Math.random()*1.6]).sort((a,b)=>a[3]-b[3]).map(b=>b.slice(0,3));
  this.off=0;this.synced=true;this.begin({i:Math.floor(Math.random()*1e9)+1,t:Math.round(performance.now()+3900),a:this.mine?1:0,m:mapPick,c:[...bots,...hum.map(p=>[p.peer,p.name])]},me)},
 begin(R,host){const me=this.me(),used=new Set(R.c.filter(e=>e[0]===0).map(e=>e[1])),free=BOTS.filter((_,i)=>!used.has(i));soundOn();
  Object.assign(this,{R,host,on:true,done:R.i,own:R.c.map(e=>e[0]||host),taken:[],evs:[],hostName:clean(R.c.find(e=>e[0]===host)?.[1]),note:''});this.lastEv.clear();this.heard.clear();
  mapPick=R.m||0;if(MAP!==mapPick)setMap(mapPick);armed=!!R.a;const who=deal(R.c.length);this.by=R.c.map((e,k)=>{const c=e[0]===me?S:e[0]===0?BOTS[e[1]]:free.pop();if(c!==S)Object.assign(c,botify(e[0]===0?e[2]:1),{name:e[0]===0?c.name0:clean(e[1])});onGrid(c,k,0,c===S?picked():who[k]);if(this.own[k]!==me)c.net={T:0};return c});
  for(const p of new Set(this.own))this.heard.set(p,performance.now()+3000);
  cars=[...this.by.filter(c=>c!==S),S];clearTrack();S.best=0;play=true;race.mode='count';race.c=3;race.t=0;$('start').hidden=$('tab-res').hidden=true;$('notes').close();$('hud').hidden=false;$('res').hidden=true;this.at=0},
 valid(R){return R&&Number.isInteger(R.i)&&typeof R.t=='number'&&isFinite(R.t)&&(R.m===undefined||MAPS[R.m])&&Array.isArray(R.c)&&R.c.length<=16&&R.c.every(e=>Array.isArray(e)&&(e[0]===0?Number.isInteger(e[1])&&e[1]>=0&&e[1]<BOTS.length&&[0,1,2,3].includes(e[2]):typeof e[0]=='string'))&&new Set(R.c.map(e=>e[0]===0?e[1]:e[0])).size===R.c.length},
 quit(note){this.on=false;this.note=note;this.R=null;armed=this.mine;for(const c of cars)c.net=null;const kept=race.mode=='done';play=false;race.mode='demo';lineUp(150);if(!kept){$('tab-res').hidden=$('res').hidden=true;show(this.joined?'online':'race')}$('msg').textContent=note;$('hud').hidden=true;$('start').hidden=false;drawLoad();this.at=0;this.draw()},
 recv(){if(!this.room||!this.joined)return;const now=performance.now(),peers=this.room.peers(),l=this.lobby(),boss=this.on?this.host:l[0]?.peer;
  for(const p of peers){if(p.sameTab||p.kind=='agent'||this.seen.get(p.peer)===p)continue;this.seen.set(p.peer,p);const d=p.presence||{};if(typeof d.j!='number')continue;
   if(typeof d.q=='number')this.ans.set(p.peer,[d.q,Math.round(now)]);
   if(p.peer===boss&&boss!==this.me()){const a=Array.isArray(d.a)&&d.a.find(a=>Array.isArray(a)&&a[0]===this.me());
    // clock: half the round trip, using the fastest of the recent answers
    if(a&&typeof d.T=='number'&&isFinite(a[1]+a[2]+d.T)&&a[1]!==this.lastQ){this.lastQ=a[1];const rtt=Math.max(0,now-a[1]-(d.T-a[2]));this.pings.push([rtt,d.T+rtt/2-now]);if(this.pings.length>60)this.pings.shift();const best=this.pings.reduce((x,y)=>y[0]<x[0]?y:x);this.ping=best[0];this.off=this.synced&&this.on?this.off+clamp(best[1]-this.off,-3,3):best[1];this.synced=this.synced||this.pings.length>3}
    if(Array.isArray(d.g)&&d.g.length==5&&d.g.every(x=>Number.isInteger(x)&&x>=0)&&d.g.slice(0,4).reduce((a,b)=>a+b)<=MAXBOTS){this.hostMix=d.g.slice(0,4);this.hostArms=!!d.g[4]}
    if(d.w&&this.on&&race.mode=='done')this.quit('');
    if(!this.on&&!d.b&&Number.isInteger(d.m)&&d.m!==mapPick&&MAPS[d.m])choose(d.m,false); // guests get to see the host's choice, and have it built in time
    if(d.R&&this.synced&&d.R.i!==this.done&&this.valid(d.R)&&d.R.c.some(e=>e[0]===this.me())&&this.now()<d.R.t+8000){this.begin(d.R,p.peer)}
    else if(this.on&&(!d.R||d.R.i!==this.R.i)&&now>this.heard.get(boss)-3000+2500){this.quit(this.hostName+' ended the race.');return}}
   if(!this.on||d.i!==this.R.i)continue;this.heard.set(p.peer,Math.max(now,this.heard.get(p.peer)||0));
   if(p.peer===this.host&&Array.isArray(d.k))for(const k of d.k)if(this.by[k]&&!this.taken.includes(k)){this.taken.push(k);this.own[k]=this.host;if(this.by[k]===S){this.quit('The connection dropped for too long, so a bot took over your ship.');return}say(this.by[k].name+' left. A bot took over')}
   if(Array.isArray(d.s))for(const a of d.s)if(Array.isArray(a)&&this.own[a[0]]===p.peer)this.take(this.by[a[0]],a,fin(d.T,0,1e12));
   if(Array.isArray(d.e)){let last=this.lastEv.get(p.peer)||0;for(const e of d.e)if(Array.isArray(e)&&e[0]>last){last=e[0];if(this.own[e[3]]===p.peer)this.moment(e,this.by[e[3]])}this.lastEv.set(p.peer,last)}}
  if(!this.on)return;
  if(!this.room.connected()){this.cut??=now;if(now-this.cut>GONE)this.quit('The connection was lost.');return}this.cut=undefined;
  if(this.host!==this.me()){if(now-this.heard.get(this.host)>GONE||!peers.some(p=>p.peer===this.host)&&now-this.heard.get(this.host)>2500)this.quit(this.hostName+' left, so the race is over.');return}
  this.own.forEach((o,k)=>{if(o===this.host)return;const q=now-this.heard.get(o);if(q>GONE||q>2500&&!peers.some(p=>p.peer===o)){const c=this.by[k];this.own[k]=this.host;this.taken.push(k);c.net=null;Object.assign(equip(c,c.racer),botify(1),{hook:null,armour:[]});if(!c.fin)say(c.name+' left. A bot took over')}})},
 // one ship's state as short whole numbers
 pack(c){const n=k=>c.armour.reduce((a,b)=>a+(b.k==k),0);return[c.id,Math.round(total(c)*10),Math.round(c.u*100),Math.round(c.v*10),Math.round(c.yaw*1000),Math.round(c.h*10),Math.round(c.vh*10),Math.max(c.dead?0:1,Math.round(c.hp)),(c.air?1:0)|(c.fall?2:0)|(c.jam>0?4:0)|(c.rep?8:0)|(c.magOn?16:0)|(c.turbo>0?32:0)|(c.inv>0?64:0)|(c.chg>0?128:0)|(c.siphon>0?256:0),Math.round(c.boost*10),Math.round(c.dead*10),race.t-c.gunAt<.16?c.gunTo+2:0,c.hook?c.hook.o.id+1:0,n('b'),n('r'),Math.round(c.fin*100),Math.round((c.st||0)*10),RACERS.indexOf(c.racer),n('l'),n('m')]},
 take(c,a,T){if(!c||!c.net||T<c.net.T)return;const f=fin(a[8],0,511)|0,was=c.net.f||0,dead=fin(a[10],0,90)/10;c.net={T,f,tot:fin(a[1],-2000,1e7)/10,u:fin(a[2],-9000,9000)/100,v:fin(a[3],0,5000)/10,yaw:fin(a[4],-1500,1500)/1000,h:fin(a[5],-900,900)/10,vh:fin(a[6],-3000,3000)/10,st:fin(a[16],-10,10)/10,boost:fin(a[9],0,10)/10};
  const r9=RACERS[a[17]];if(r9&&r9!==c.racer)equip(c,r9); // until its first message it has a racer by chance
  c.hp=fin(a[7],0,100);c.jam=f&4?.2:0;c.rep=!!(f&8);c.magOn=!!(f&16);c.turbo=f&32?.3:0;c.inv=f&64?.3:0;c.siphon=f&256?.3:0;
  if(f&32&&!(was&32))sfx('turbo',c);if(f&128&&!(was&128)){c.chg=WEAPONS.pulse.CHARGE;c.pulse=WEAPONS.pulse.PULSECD;sfx('charge',c)}if(f&256&&!(was&256))sfx('siphon',c);
  c.gun=a[11]>0?fin(a[11],1,20)-2:null;const o=a[12]>0&&this.by[a[12]-1];c.hook=o&&o!==c?{o,t:0}:null;
  for(const[k,i]of[['b',13],['r',14],['l',18],['m',19]]){const n=fin(a[i],0,40);let m=c.armour.filter(q=>q.k==k).length;while(m<n){c.armour.push({k,v:WORTH[k],t:0,spot:m,a:Math.random()*6.283,e:Math.random()*2-1});m++}while(m>n){shed(c,...c.armour.splice(c.armour.findLastIndex(q=>q.k==k),1));m--}}
  if(dead&&!c.dead){boom(c.s,c.u,13,[9,3,.7],c.h);c.hook=null}if(!dead&&c.dead)c.net.snap=true;c.dead=dead;const e=fin(a[15],0,1e6)/100;if(e)c.fin=e},
 moment(e,c){const age=clamp((this.now()-e[1])/1000,0,.6),to=k=>this.by[k]||null;if(this.now()-e[1]>2500||!c)return;
  if(e[2]===0){fire(c,'r',{lock:to(e[8])});const q=shots[shots.length-1];q.v=Math.max(fin(e[7],0,500),120)+25;q.yaw=fin(e[6],-1500,1500)/1000;q.s=mod(fin(e[4],0,1e6)/10+6+q.v*age);q.u=fin(e[5],-9000,9000)/100+q.v*Math.sin(q.yaw)*age}
  if(e[2]===1){c.chg=0;WEAPONS.pulse.blast(c)}
  if(e[2]===3){const k=to(e[4]);if(k&&k!==c)reward(k,c)}
  if(e[2]===5){const o=to(e[4]);if(o&&o!==c)WEAPONS.siphon.bite(c,o)}
  if(e[2]===4){sfx('hook',c);if(to(e[4])===S)say(c.name+' hooked onto you')}},
 send(){if(!this.room||!this.joined)return;const now=performance.now();if(now-this.at<(this.on?38:250))return;this.at=now;const me=this.me(),host=this.on?this.host===me:this.lobby()[0]?.me,x=this.now();
  this.evs=this.evs.filter(e=>x-e[1]<2000).slice(-30);
  const o={n:this.name,j:this.j,m:host?mapPick:null,g:host?[...mix4,this.mine?1:0]:null,T:Math.round(x),q:Math.round(now),a:host?[...this.ans].filter(([p])=>this.seen.has(p)).slice(-6).map(([p,a])=>[p,...a]):null,R:this.on&&host?this.R:null,b:this.on&&race.mode!='done'?1:null,r:okay(MAP)?MAP:-1,w:this.waiting&&host?this.waits():null,i:this.on?this.R.i:null,s:this.on?cars.filter(c=>!c.net).map(c=>this.pack(c)):null,e:this.on&&this.evs.length?this.evs:null,k:this.on&&host&&this.taken.length?this.taken:null};
  this.size=JSON.stringify(o).length;this.room.presence(o).catch(()=>{});if(now-this.drawn>240&&!$('start').hidden)this.draw()},
 draw(){this.drawn=performance.now();const l=this.lobby(),others=this.room?this.room.peers().filter(p=>!p.sameTab&&p.kind!='agent').length:0,host=l[0],go=$('go'),me=l.find(p=>p.me),lead=!this.joined||host?.me;
  const web=this.web,out=!this.joined;$('join').textContent=out?'Join lobby':'Leave lobby';$('join').hidden=web&&out;for(const b of['hostP','hostV']){$(b).hidden=!web||!out;$(b).disabled=this.busy}$('codeGo').disabled=$('code').disabled=this.busy;$('nick').disabled=!out||this.busy;$('open').hidden=!web||!out;$('inv').hidden=!(this.joined&&this.code);$('url').textContent=(this.code||'').toUpperCase();drawMaps(!lead);{const k=JSON.stringify([lead,this.hostMix,this.hostArms]);if(k!==this.ruled){this.ruled=k;drawMix();drawLoad()}}if(web&&out)LIST.draw();
  // only when something changed, otherwise a button could vanish under your mouse
  const key=JSON.stringify(l);if(key!==this.shown){this.shown=key;$('who').replaceChildren(...l.map((p,i)=>{const e=document.createElement('li');e.textContent=p.name+(p.me?' (you)':'')+(i==0?', host':'')+(p.busy?', racing':l.length<2?'':p.ok?', ready':', loading')+(i>=MAXHUMANS?', waiting for a place':'');if(!p.me&&host.me&&this.room.kick){const b=document.createElement('button');b.textContent='Remove';b.setAttribute('aria-label','Remove '+p.name+' from the lobby');b.onclick=()=>{this.room?.kick(p.peer);this.draw()};e.append(b)}return e}))}
  if(out){$('tmsg').textContent=web?this.busy?'Connecting…':this.note||'Everyone can see and join a public lobby. A private one only opens with its code.':l.length?l.map(p=>p.name).join(', ')+(l.length>1?' are':' is')+' in the lobby.':others?(others>1?others+' others have':'Someone else has')+' this page open.':'Share this page with the others. Everyone types a name and joins the lobby.';go.disabled=false;if(race.mode!='done')go.textContent='Start race';return}
  const busy=l.filter(p=>!p.me&&p.busy),late=busy.length&&race.mode=='done'&&this.t&&this.on&&performance.now()-(this.finAt??=performance.now())<30000;if(race.mode!='done')this.finAt=undefined;
  if(host?.me){const wait=busy.length&&(late||!this.on);go.disabled=!!wait;go.textContent=wait?busy.map(p=>p.name).join(', ')+' still racing':(race.mode=='done'?'Race again':'Start race')+(l.length>1?' together':'');$('tmsg').textContent=l.length>1?'You are the host: you pick the map and the bots, and start the race.'+(botCount()+Math.min(l.length,MAXHUMANS)>16?' The grid holds 16, so the last bots make room.':''):this.web?(this.code?'Give the code to your friends.':'Your lobby is in the list now, so others can join.')+' You are the host, so keep this page open.':'Waiting for the others to join. You are the host.'}
  else{go.disabled=true;go.textContent='Waiting for '+(host?host.name:'the host');$('tmsg').textContent=(host?.busy?'A race is running. You are in the next one. ':'')+(host?host.name:'The host')+' picks the map and the bots, and starts the race.'+(this.synced?' Delay '+Math.round((this.ping||0)/2)+' ms.':' Connecting…')}}};
$('join').onclick=e=>{NET.joined?NET.leave():NET.enter();e.target.blur()};$('nick').onkeydown=e=>{if(e.key=='Enter'&&!NET.joined){if(!NET.web)NET.enter();e.target.blur()}};try{$('nick').value=clean(localStorage.getItem('overheat-name')||'').replace(/^Player$/,'')}catch(_){ }
$('hostP').onclick=()=>NET.enter();$('hostV').onclick=()=>NET.enter({hidden:true});
$('byc').onsubmit=e=>{e.preventDefault();const c=$('code').value.toLowerCase().replace(/[^a-z0-9]/g,'');if(c.length!=5){NET.note='A code has 5 letters and numbers.';NET.draw();return}$('code').blur();NET.enter({id:PRIVATE+c})};
$('copy').onclick=async e=>{const b=e.target;try{await navigator.clipboard.writeText($('url').textContent);b.textContent='Copied'}catch(_){getSelection().selectAllChildren($('url'));document.execCommand('copy');b.textContent='Selected'}setTimeout(()=>b.textContent='Copy code',1600)};
/* The same few calls as Claude's room, over direct browser connections (WebRTC). Everyone connects to the host, who passes
   the others' state on. PeerJS only helps browsers find each other. Messages are numbered, because they can arrive late or not at all */
// the 2 in the addresses keeps out versions before 2.0, which don't check versions themselves. From 2.0 on the host only lets in the same version
const PUBLIC='overheat-2-lobby-',SPOTS=8,PRIVATE='overheat-2-race-',SILENT=8000,newCode=()=>[...crypto.getRandomValues(new Uint32Array(5))].map(x=>'abcdefghjkmnpqrstuvwxyz23456789'[x%31]).join('');
// a random number for this browser, so that a host who removes someone doesn't see them walk straight back in
const WHO=(()=>{let w='';try{w=localStorage.getItem('overheat-who')||'';if(!/^[0-9a-f]{16}$/.test(w))localStorage.setItem('overheat-who',w=[...crypto.getRandomValues(new Uint8Array(8))].map(x=>x.toString(16).padStart(2,'0')).join(''))}catch(_){ }return w})();
const REFUSE={full:'That lobby is full.',out:'The host removed you from the lobby.',version:'You and the host have different versions of the game. Both refresh the page, then try again.'};
let peerLib=null;const loadPeer=()=>peerLib??=new Promise((ok,no)=>{const e=document.createElement('script');e.src='https://cdn.jsdelivr.net/npm/peerjs@1.5.5/dist/peerjs.min.js';e.integrity='sha384-x0YgkOr/3UOZP2CRDxGW9e0Q+2Qjyr3uJrm4xU32Y7ZCNAo7Cc7bjhrZMi/dwczu';e.crossOrigin='anonymous';e.onload=ok;e.onerror=()=>{peerLib=null;no(new Error('Could not load the connection library. Check your internet connection.'))};document.head.append(e)});
/* The service that helps browsers find each other only accepts so many new connections from one address, and an office shares one. So every page keeps a single line
   open for the list and for joining, a host adds one for the lobby, and after a refusal we wait longer each time */
const AWAY='The service that connects players cannot be reached. Wait a minute and try again.',later=n=>Math.min(60000,5000*2**n)*(1+Math.random()*.3);
const LINE={p:null,ok:false,fails:0,wait:0,going:null,hear:new Set(),
 open(){if(this.ok)return Promise.resolve(this.p);if(this.p&&!this.going)return Promise.reject(new Error(AWAY));
  return this.going??=loadPeer().then(()=>new Promise((ok,no)=>{const p=this.p=new Peer();let was=false;const end=()=>{if(was||this.p!==p)return;this.p=null;this.wait=performance.now()+later(this.fails++);p.destroy();no(new Error(AWAY))},t=setTimeout(end,15000);
   p.on('open',()=>{clearTimeout(t);was=this.ok=true;this.fails=0;ok(p)});
   p.on('error',e=>{if(e.type=='browser-incompatible'){end();return}if(e.type=='peer-unavailable'){const id=/overheat-2-[a-z]+-[a-z0-9]+/.exec(e.message||'')?.[0];for(const f of[...this.hear])f(id)}else if(!was)end()});
   // running races don't need the service, so only the line itself is picked up again
   p.on('disconnected',()=>{this.ok=false;if(!was){end();return}setTimeout(()=>{if(this.p===p&&!p.destroyed&&p.disconnected)try{p.reconnect()}catch(_){ }},later(this.fails++))})})).finally(()=>this.going=null)}};
async function directRoom(name,own,lost){await loadPeer();const line=own?null:await LINE.open();
 return new Promise((ok,no)=>{const peer=own?new Peer(name):line,look=new Set(),ban=new Set(),P=new Map(),at=new Map(),num=new Map(),links=new Map();let me='',mine={},seq=Date.now(),snap=null,open=false,up=null,heard=0,shut=false,timer=0;
  const put=(id,d)=>{P.set(id,Object.freeze({peer:id,by:null,isMe:id===me,sameTab:id===me,kind:'viewer',guest:false,presence:Object.freeze(d),updatedAt:Date.now()}));snap=null},drop=id=>{P.delete(id);at.delete(id);snap=null};
  const push=(c,m)=>{try{if(c.open&&!(c.dataChannel?.bufferedAmount>65536))c.send(m)}catch(_){ }},all=(m,not)=>{for(const[id,c]of links)if(id!==not)push(c,m)};
  const tell=()=>{const m={p:me,n:++seq,d:mine};if(own)all(m);else if(up)push(up,m)};
  const good=m=>m&&typeof m=='object'&&m.d&&typeof m.d=='object'&&!Array.isArray(m.d)&&Number.isInteger(m.n)&&JSON.stringify(m.d).length<=4096;
  const take=(id,m)=>{if(m.n<=(num.get(id)||0))return false;num.set(id,m.n);at.set(id,performance.now());put(id,m.d);return true};
  const close=()=>{if(shut)return;shut=true;clearInterval(timer);removeEventListener('pagehide',close);const x={x:me};all(x);if(up)push(up,x);for(const c of look)push(c,{l:0});LINE.hear.delete(none);const c=up;setTimeout(()=>own?peer.destroy():c?.close(),150)},none=id=>{if(id===name&&!open)fail(name.startsWith(PUBLIC)?'That lobby has just closed.':'There is no open lobby with this code. Check the code with the host.')};
  const fail=m=>{if(shut)return;close();if(open)lost(m);else no(new Error(m))};
  // what the list of lobbies shows about this one
  const sign=()=>({l:{n:NET.name,m:mapPick,c:NET.lobby().length,b:NET.on&&race.mode!='done'?1:0}});
  const refuse=(c,why)=>{for(const t of[0,150,400])setTimeout(()=>push(c,{no:why}),t);setTimeout(()=>c.close(),900)};
  const room={kick:own?id=>{const c=links.get(id);if(!c)return;if(c.metadata?.w)ban.add(c.metadata.w);links.delete(id);drop(id);all({x:id});refuse(c,'out')}:null,peers:()=>snap??=Object.freeze([...P.values()]),presence:async p=>{const n={...mine,...p};for(const k in n)if(n[k]===null)delete n[k];mine=n;put(me,n);tell()},connected:()=>own||performance.now()-heard<2500,close};
  const ready=()=>{if(open)return;open=true;ok(room)};addEventListener('pagehide',close);
  const dial=()=>{if(shut)return;const c=peer.connect(name,{reliable:false,serialization:'json',metadata:{w:WHO,v:NOTES[0][0]}});up=c;c.on('open',tell);c.on('data',m=>{if(up!==c||!m||typeof m!='object')return;heard=performance.now();if(typeof m.no=='string'){fail(REFUSE[m.no]||REFUSE.out);return}if(typeof m.x=='string'){if(m.x===name)fail('The host closed the lobby.');else drop(m.x);return}if(typeof m.p!='string'||m.p===me||!good(m))return;take(m.p,m);if(m.p===name)ready()})};
  if(!own){me=peer.id;put(me,{});LINE.hear.add(none);dial()}else{let miss=0;peer.on('open',id=>{miss=0;if(me)return;me=id;put(me,{});ready()});
  // the host accepts as many visitors as fit in a race and passes on what each of them sends. Someone who only looks at the list gets a line about this lobby now and then
  peer.on('connection',c=>{if(c.metadata?.look){if(look.size>=40){c.close();return}look.add(c);c.on('open',()=>push(c,sign()));c.on('close',()=>look.delete(c));c.on('error',()=>look.delete(c));return}
   const why=ban.has(c.metadata?.w)?'out':c.metadata?.v!==NOTES[0][0]?'version':links.size>=MAXHUMANS-1&&!links.has(c.peer)?'full':'';if(why){c.on('open',()=>refuse(c,why));return}const id=c.peer;links.get(id)?.close();links.set(id,c);num.delete(id);
   c.on('open',tell);c.on('data',m=>{if(links.get(id)!==c||!m||typeof m!='object')return;if(m.x!==undefined){links.delete(id);drop(id);all({x:id});return}if(good(m)&&take(id,m))all({p:id,n:m.n,d:m.d},id)});c.on('close',()=>{if(links.get(id)===c){links.delete(id);drop(id);all({x:id})}})});
  peer.on('disconnected',()=>{if(open&&!shut)setTimeout(()=>{if(!shut&&!peer.destroyed&&peer.disconnected)try{peer.reconnect()}catch(_){ }},later(miss++))});
  peer.on('error',e=>{if(open)return;if(e.type=='unavailable-id'){close();no(Object.assign(new Error('This spot is taken.'),{taken:true}))}else if(e.type=='browser-incompatible')fail('This browser cannot make direct connections.');else if(e.type!='peer-unavailable'&&e.type!='webrtc')fail(AWAY)})}
  let tries=0,beat=0,born=performance.now();timer=setInterval(()=>{const now=performance.now();if(me)tell();for(const[id,t]of at)if(now-t>SILENT){drop(id);if(own)all({x:id})}
   if(own){if(++beat%2)for(const c of look)push(c,sign());if(!open&&now-born>15000)fail(AWAY);return}
   const quiet=now-(heard||born);if(!open&&now-born>20000)fail('No direct connection with the host. A strict network can block this: try a phone hotspot.');else if(open&&quiet>20000)fail('The connection with the host was lost.');else if(open&&quiet>5000&&++tries%4==1){up?.close();dial()}else if(quiet<2000)tries=0},1000)})}
/* The list of public lobbies, without a server that keeps one. There are 8 fixed spots; the menu knocks on all of them and shows the ones that answer.
   Only while you are in the menu and not in a lobby. Everything a host says about itself is untrusted */
const LIST={s:Object.fromEntries([...Array(SPOTS)].map((_,i)=>[i+1,{c:null,info:null,at:0,next:0,known:false}])),on:false,shown:'',
 clear(q,later){const c=q.c;q.c=null;q.info=null;q.next=performance.now()+later;c?.close()},
 none(id){const q=LIST.s[id?.startsWith(PUBLIC)?id.slice(PUBLIC.length):0];if(q?.c){q.known=true;LIST.clear(q,8000);if(LIST.on)NET.draw()}},
 tick(){const now=performance.now();LINE.hear.add(this.none);
  if(NET.joined||NET.busy||play||document.hidden||$('start').hidden){if(this.on){this.on=false;for(const k in this.s){this.clear(this.s[k],0);this.s[k].known=false;this.s[k].at=0}}return}this.on=true;
  if(!LINE.ok){if(!LINE.p&&!LINE.going&&now>LINE.wait)LINE.open().catch(()=>{});this.draw();return}
  if(!$('lobE').textContent.startsWith('No'))this.draw();
  for(const k in this.s){const q=this.s[k];if(q.c&&now-q.at>(q.info?7000:12000)){this.clear(q,2000);NET.draw()}
   if(!q.c&&now>q.next){q.at=now;const c=q.c=LINE.p.connect(PUBLIC+k,{reliable:true,serialization:'json',metadata:{look:1}});if(!c)continue;
    c.on('data',m=>{if(q.c!==c||!m||typeof m!='object')return;const l=m.l;q.at=performance.now();q.known=true;if(l===0)this.clear(q,3000);else if(l&&typeof l=='object')q.info={n:clean(l.n),m:Number.isInteger(l.m)&&MAPS[l.m]?l.m:0,c:Math.round(fin(l.c,1,MAXHUMANS,1)),b:!!l.b};NET.draw()});c.on('close',()=>{if(q.c===c){this.clear(q,2000);NET.draw()}})}}},
 draw(){const all=Object.entries(this.s),l=all.filter(([,q])=>q.info&&!q.info.b).map(([k,q])=>[k,q.info]);$('lobE').textContent=l.length?'':!LINE.ok&&LINE.fails?'The list cannot be reached right now. Trying again…':all.every(([,q])=>q.known||q.at&&performance.now()-q.at>3000)?'No open lobbies right now. Host one and your friends will see it here.':'Looking for lobbies…';
  drawSide();const key=JSON.stringify(l);if(key===this.shown)return;this.shown=key;const had=$('lobs').contains(document.activeElement)&&document.activeElement.dataset.k;
  $('lobs').replaceChildren(...l.map(([k,q])=>{const b=document.createElement('button'),t=document.createElement('b'),x=document.createElement('span'),j=document.createElement('em'),full=q.c>=MAXHUMANS;b.className='lob';b.dataset.k=k;b.style.setProperty('--m',MAPS[q.m].icon[0]);b.append(poster(q.m,true));t.textContent=q.n;x.textContent=MAPS[q.m].name+', '+q.c+' of '+MAXHUMANS+' players';j.textContent=full?'Full':'Join';b.disabled=full;b.append(t,x,j);b.onclick=()=>NET.enter({id:PUBLIC+k});return b}));if(had)$('lobs').querySelector('[data-k="'+had+'"]')?.focus()}};
// a ship flown on another computer: continue from its last known state, and ease away the difference
function ghost(c,dt){const n=c.net;if(!n.T)return;const age=clamp((NET.now()-n.T)/1000,0,1),cs=Math.cos(n.yaw),sn=Math.sin(n.yaw),air=n.f&1;c.shake=0;c.v=n.v;c.st=mix(c.st,n.st,Math.min(1,dt*9));c.boost+=(n.boost-c.boost)*Math.min(1,dt*10);c.tb+=((c.turbo>0?1:0)-c.tb)*Math.min(1,dt*6);
 if(c.dead){c.dead=Math.max(.05,c.dead-dt);return}
 const f=frame(n.tot),to=n.tot+n.v*cs/(1-clamp(n.u*f.kx,-.5,.5))*age;let u=n.u+n.v*sn*age*(1-age*.5);if(!air){const m=cell(to).w-3.7;u=clamp(u,-m,m)}
 let x=total(c)+n.v*cs*dt;const jump=n.snap||Math.abs(to-x)>45,k=jump?1:1-Math.exp(-dt*11);x+=(to-x)*k;c.u+=(u-c.u)*k;c.yaw+=(n.yaw-c.yaw)*(jump?1:1-Math.exp(-dt*14));c.lap=Math.floor(x/L)+1;c.s=mod(x);n.snap=false;if(jump)c.trail.clear();
 const j=air?c.air||inGap(c.s)||JUMPS.reduce((a,b)=>Math.abs(wrap(b.e-c.s))<Math.abs(wrap(a.e-c.s))?b:a):null;if(j&&!c.air)sfx('jump',c,j.big);if(!j&&c.air)sfx('land',c,.6);c.air=j;c.fall=n.f&2?1:0;
 const h=j?n.h+n.vh*age-j.g*age*age/2:ground(c.s)||0;c.h+=(h-c.h)*(jump?1:1-Math.exp(-dt*16));c.vh=n.vh;c.pt+=((j?Math.atan2(n.vh-j.g*age,Math.max(n.v,80)):slope(c.s))-c.pt)*Math.min(1,dt*7);c.roll+=((c.st*.55+c.yaw*.5)-c.roll)*Math.min(1,dt*6)}
function ghostArms(c,dt){c.hitT-=dt;c.shock-=dt;for(const k in WEAPONS)WEAPONS[k].ghost?.(c,dt);for(const a of c.armour)a.t=Math.min(1,a.t+dt*3);if(c.gun===null){c.gunT=0;return}
 if((c.gunT-=dt)<=0){c.gunT=.1;c.side*=-1;const o=NET.by[c.gun],d=o&&o!==c?Math.max(8,wrap(o.s-c.s)):0;fire(c,'b',{u:c.side*1.9,yaw:(d?leadYaw(c,o,d,480)-c.yaw-c.side*1.9/d:0)+(Math.random()-.5)*(d?.01:.03),to:d?o:null})}}

