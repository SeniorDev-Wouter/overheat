/* ---------- The ship in the menu, on a pedestal that turns along. It is drawn on the canvas of the game, just before the game draws over it again, and copied from there.
   You can turn it. Point at an ability to see what it does: every ability has a short scene of its own (demo in its file). It repeats as long as you point at it, and always finishes.
   dash(t,from,back) is where a ship is that shoots off and comes gliding back.
   Every racer has a scene of its own, which plays when you choose it and every time you open this tab (show in its file). at(t) says where the ship is and what it does at that moment:
   go: how far along its nose, y, roll, pitch; lamp and ring: how bright the light and the ring of the pedestal are; boost (-1: engine off), wing, bat, nose (a red light on it), dark (1: you only see the light on its nose; towards 0 it becomes visible from the nose to the wings): the ship itself; turn: which way it stands; stand: how bright the pedestal itself is, if not as bright as lamp; piece(i): how far a piece of the ring is onto the shell, and off it again;
   and for an ability also hp: its health, bat and chg: its battery, rep: its fins are open, open: its mouth is open for the hook, rocket: where the rocket is;
   draw(beam): lines of light, from a to b as [right, up, forward] seen from the pedestal, with how thick, what colour and how bright they are, and how bright at a ---------- */
const dash=(t,from,back)=>t<from?-1.100*ss(from-.3,from,t):t<back?-1.100+52*((t-from)/.38)**1.700:-40*(1-clamp((t-back)/1.250,0,1))**3;
const STAGE={ship:new THREE.Group(),scene:new THREE.Scene(),cam:new THREE.PerspectiveCamera(30,2,.4,100),turn:2.5,grab:null,over:'',show:0,demo:null,slip:0,begin(){this.show=0;this.demo=null;this.slip=0;this.aim()},aim(){this.from=this.turn;const T=Math.PI*2;const a=this.face();this.from=a+((this.turn-a+T/2)%T+T)%T-T/2},face:()=>picked().show?.turn??2.5,c:{hp:100,st:0,wing:0,racer:null},
 size(w,h){if(this.w===w&&this.h===h)return;this.w=w;this.h=h;for(const t of[this.main,...this.glow||[]])if(t){t.depthTexture?.dispose();t.dispose()}this.main=rt(w,h,{depthBuffer:true,samples:4});this.glow=[1,2,3,4,5].map(i=>rt(Math.max(2,w>>i),Math.max(2,h>>i)))},
 draw(dt){if(play||tab!='load'||$('start').hidden){this.away=true;return}const v=$('model'),c=this.c,G=this.ship,d=Math.min(devicePixelRatio||1,2),W=v.clientWidth,H=v.clientHeight;if(!W||!H)return;
  const k=Math.min(d,cw/W,ch/H),w=Math.round(W*k),h=Math.round(H*k);if(v.width!==w||v.height!==h){v.width=w;v.height=h}this.size(w,h);
  if(c.racer!==picked()){c.racer=picked();G.wear(c.racer.hull);c.hp=100;c.tail=0;c.wing=0;this.turn=this.face();this.begin()}
  if(this.away){this.away=false;this.turn=this.face();this.begin()}
  let q=null;if(this.show!==null){const a=c.racer.show;this.show+=dt;if(!a||calm||this.show>=a.time)this.show=null;else{q=a.at(this.show,this);this.turn=mix(this.from,this.face(),ss(0,.35,this.show))}}
  // pointing at an ability
  if(q)this.demo=null;else{const k=this.over,D=()=>WEAPONS[this.demo.k].demo;if(WEAPONS[k]?.demo&&this.demo?.k!==k){this.slip+=this.go||0;if(this.slip>12)this.slip=-38;this.demo={k,t:0};this.aim()}
   if(this.demo&&(this.demo.t+=dt)>=D().time){if(k==this.demo.k){this.demo.t=0;this.from=this.turn}else this.demo=null}
   if(this.demo){q=D().at(this.demo.t,this);if(calm)q.go=0;this.turn=mix(this.from,this.face(),ss(0,.35,this.demo.t))}}
  this.slip*=Math.exp(-dt*7);this.go=q?.go||0;
  c.hp=q?.hp??100;c.bat=q?.bat??100;c.chg=q?.chg||0;c.rep=!!q?.rep;c.magOn=!!q?.pull;c.wing=q?.wing||0;this.up.uBoost.value=q?.boost||0;
  c.tongue=q?.open?1:0;
  if(!this.grab&&!calm&&!q)this.turn+=dt*.45;const nose=V(-Math.sin(this.turn),0,-Math.cos(this.turn)),side=V(Math.cos(this.turn),0,-Math.sin(this.turn));
  G.matrix.makeRotationFromEuler(new THREE.Euler(q?.pitch||0,this.turn,q?.roll||0,'YXZ')).setPosition(nose.clone().multiplyScalar(this.go+this.slip).setY(1.45+(q?.y||0)+Math.sin(time*2.3)*.06));if(G.hull.size)G.matrix.scale(V(...G.hull.size));G.updateMatrixWorld(true);
  // pieces of the ring that become the shell
  {this.tiles??=shellTiles(5,this.up,this.scene);startTiles(this.tiles);
   const cut=this.stand.material.uniforms.cut.value;cut.fill(0);if(q?.piece)for(let i=0;i<10;i++){const k=i%2?'m':'l',e=i%2?1:-1,[a,gone]=q.piece(i),n=i>>1,
     // the piece of the ring it is made of: five on each side
     w=(n-2)*Math.PI/5,ring=side.clone().multiplyScalar(e*Math.cos(w)*4.12).addScaledVector(nose,-Math.sin(w)*4.12).setY(-1.1);cut[e>0?n:9-n]=a>0?1-ss(.6,1,gone):0;const x=V(),y=V(),z=V();if(!a||gone>=1)continue;G.matrix.extractBasis(x,y,z);const o=V().setFromMatrixPosition(G.matrix);
    tileAt(this.tiles[k],i>>1,gone?1-gone:a,o,x,y,z.clone().negate(),ring)}
   endTiles(this.tiles)}
  moveParts(G,c,dt);{const p=this.stand;p.rotation.y=this.turn;const h=c.racer.icon[0];const U=p.material.uniforms;U.col.value.set(...[1,3,5].map(i=>(parseInt(h.substr(i,2),16)/255)**2.2));U.col2.value.copy(U.col.value);
   // the shell is made of rails, so under a ship with a shell the ring has the colours of the rails
   if(G.hull.shell)[U.col,U.col2].forEach((u,i)=>{const a=D.look.rails[i],m=Math.max(...a);u.value.set(a[0]/m,a[1]/m,a[2]/m)});
   const lamp=q?.lamp??1;U.ring.value=q?.ring??1;U.lamp.value=q?.stand??lamp;this.up.uLt.value.copy(this.light[0]).multiplyScalar(lamp);this.up.uAm.value.copy(this.light[1]).multiplyScalar(lamp);{const d=G.userData,k=Math.min(1,.01+lamp*1.500);d.uNose.value=q?.nose||0;d.uDark.value=q?.dark||0;d.uBody.value.copy(this.paint[0]).multiplyScalar(k);d.uLiv.value.copy(this.paint[1]).multiplyScalar(k)}}
  {const at=([r,u,f])=>side.clone().multiplyScalar(r).addScaledVector(nose,f).setY(1.45+u),B=this.beams;B.n=0;q?.draw?.((a,b,w,col,v,v0)=>B.add(at(a),at(b),w,col,v,v0));B.done()}
  {const m=this.rocket,p=q?.rocket;m.visible=!!p;if(p){m.matrix.makeBasis(side,nose,V().crossVectors(side,nose)).setPosition(side.clone().multiplyScalar(p[0]).addScaledVector(nose,p[2]).setY(1.45+p[1]))}}
  const E=this.cam;E.aspect=w/h;E.fov=clamp(50/E.aspect,17,60);E.position.set(0,6.2,17.5);E.lookAt(0,.75,0);E.updateProjectionMatrix();E.updateMatrixWorld(true);this.up.uCam.value.copy(E.position);this.up.uTime.value=time;
  R.setRenderTarget(this.main);R.clear();R.render(this.scene,E);
  // the same glow and colours as the game
  let u,src=this.main;const B=this.glow;B.forEach((b,i)=>{u=mDn.uniforms;u.a.value=src.texture;u.t.value.set(1/src.width,1/src.height);u.f.value=i?0:1;blit(mDn,b);src=b});for(let i=B.length-1;i>0;i--){u=mUp.uniforms;u.a.value=B[i].texture;u.t.value.set(1/B[i].width,1/B[i].height);u.w.value=.95;blit(mUp,B[i-1])}
  u=mOut.uniforms;u.a.value=this.main.texture;u.b.value=B[0].texture;u.g.value=B[4].texture;u.ray.value.set(0,0,0);for(const x of u.hot.value)x.w=0;u.t.value=time%60;u.v.value=u.bo.value=0;u.as.value=E.aspect;
  R.setRenderTarget(null);R.setViewport(0,0,w,h);blit(mOut,null);R.setViewport(0,0,cw,ch);
  const g=v.getContext('2d');g.clearRect(0,0,w,h);g.drawImage(R.domElement,0,ch-h,w,h,0,0,w,h)}};
// its own light, so it looks the same whatever map is behind the menu
STAGE.up={uBoost:{value:0},uCam:{value:V()},uTime:{value:0},uLt:{value:V(.62,.95,1.5)},uAm:{value:V(1.5,1.5,1.6)},uSun:{value:V(-.45,.62,.64).normalize()},uNB:{value:0},uRv:{value:0},uSI:{value:new THREE.Matrix4().makeTranslation(0,9999,0)}};
paint(STAGE.ship,STAGE.up,[.74,.70,.66],[.86,.085,.02]);{const G=STAGE.ship,d=G.userData;G.matrixAutoUpdate=false;STAGE.scene.add(G);d.fR.value.set(1,0,0);d.fU.value.set(0,1,0);d.fT.value.set(0,0,-1);
 // the pedestal: dark metal with a ring of light in the colour of the racer
 {const g=new THREE.LatheGeometry([[0,0],[4.35,0],[4.62,-.10],[4.72,-.30],[4.72,-.62],[5.35,-.86],[5.5,-1.05],[5.5,-1.5],[0,-1.5]].map(q=>new THREE.Vector2(...q)),96);
  STAGE.stand=new THREE.Mesh(g,new THREE.ShaderMaterial({side:THREE.DoubleSide,uniforms:{col:{value:V(1,1,1)},col2:{value:V(1,1,1)},ring:{value:1},lamp:{value:1},cut:{value:new Array(10).fill(0)}},vertexShader:'varying vec3 L,W;void main(){L=position;vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:`precision highp float;varying vec3 L,W;uniform vec3 col,col2;uniform float ring,lamp,cut[10];
void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W))),v=normalize(cameraPosition-W);if(dot(n,v)<0.)n=-n;float r=length(L.xz),a=atan(L.z,L.x),w=fwidth(r),top=step(-.02,L.y);
 float f=pow(1.-max(dot(n,v),0.),3.);vec3 c=vec3(.020,.021,.025)*(.4+1.2*max(dot(n,normalize(vec3(-.45,.62,.64))),0.))+vec3(.05,.055,.07)*f;
 // notches on the top, so you see it turn, and the shadow of the ship
 float s=abs(fract(a*24./6.28318)-.5),k=smoothstep(.44,.47,s)*smoothstep(3.35,3.4,r)*smoothstep(3.95,3.9,r)*top;c=mix(c,vec3(.10,.10,.11),k);
 vec2 p=L.xz/vec2(2.3,3.9);c*=1.-.85*top*exp(-dot(p,p)*1.3);
 float g=smoothstep(.035+w,.035,abs(r-4.12))*top+smoothstep(.035,.02,abs(L.y+.46))*step(4.6,r)*step(r,4.8);// the ring is made of ten pieces, and they can be gone
 float at=fract((a+1.570796)/6.2831853)*10.,gone=0.;for(int i=0;i<10;i++)if(int(floor(at))==i)gone=cut[i];gone*=top;
 c*=lamp;c+=(L.x<0.?col:col2)*ring*(g*2.6*(1.-gone)+.10*top*exp(-abs(r-4.12)*3.)*(1.-gone));gl_FragColor=vec4(c,1.);}`}));STAGE.stand.position.y=-1.15;STAGE.scene.add(STAGE.stand)}
 // the rocket
 {const m=STAGE.rocket=new THREE.Mesh(rocketG,new THREE.ShaderMaterial({side:THREE.DoubleSide,vertexShader:'varying vec3 W;varying float y;void main(){vec4 w=modelMatrix*vec4(position,1.);W=w.xyz;y=position.y;gl_Position=projectionMatrix*viewMatrix*w;}',fragmentShader:'varying vec3 W;varying float y;void main(){vec3 n=normalize(cross(dFdx(W),dFdy(W)));gl_FragColor=vec4((y>.5?vec3(.75,.10,.02):vec3(.62,.60,.56))*(.25+.9*max(dot(n,normalize(vec3(-.45,.62,.64))),0.)),1.);}'}));m.matrixAutoUpdate=false;m.frustumCulled=false;m.visible=false;STAGE.scene.add(m)}
 // lines of light
 STAGE.light=[STAGE.up.uLt.value.clone(),STAGE.up.uAm.value.clone()];STAGE.paint=[STAGE.ship.userData.uBody.value.clone(),STAGE.ship.userData.uLiv.value.clone()];{const MAX=260,g=new THREE.BufferGeometry(),P=new Float32Array(MAX*12),C=new Float32Array(MAX*12),S=new Float32Array(MAX*8),I=[];for(let i=0;i<MAX;i++){const k=i*4;I.push(k,k+1,k+2,k+1,k+3,k+2);S.set([-1,0,1,0,-1,1,1,1],i*8)}g.setIndex(I);g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setAttribute('col',new THREE.BufferAttribute(C,3));g.setAttribute('at',new THREE.BufferAttribute(S,2));
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:'attribute vec3 col;attribute vec2 at;varying vec3 vC;varying vec2 vA;void main(){vC=col;vA=at;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}',fragmentShader:'precision highp float;varying vec3 vC;varying vec2 vA;void main(){float k=1.-vA.x*vA.x;gl_FragColor=vec4(vC*k*k,1.);}'}));m.frustumCulled=false;STAGE.scene.add(m);
  STAGE.beams={n:0,add(a,b,w,col,v,v0=v){if(this.n>=MAX)return;const s=V().crossVectors(b.clone().sub(a),STAGE.cam.position.clone().sub(a)).normalize().multiplyScalar(w),i=this.n++*12;[a.clone().sub(s),a.clone().add(s),b.clone().sub(s),b.clone().add(s)].forEach((p,j)=>{P.set([p.x,p.y,p.z],i+j*3);C.set(col.map(x=>x*(j<2?v0:v)),i+j*3)})},done(){g.setDrawRange(0,this.n*6);g.attributes.position.needsUpdate=g.attributes.col.needsUpdate=true;m.visible=this.n>0}}}
 const v=$('model');v.onpointerdown=e=>{if(STAGE.show!==null)return;STAGE.demo=null;STAGE.grab={x:e.clientX,a:STAGE.turn};v.setPointerCapture(e.pointerId)};v.onpointermove=e=>{const g=STAGE.grab;if(g)STAGE.turn=g.a+(e.clientX-g.x)*.011};v.onpointerup=v.onpointercancel=()=>STAGE.grab=null;
 $('load').onpointerover=e=>STAGE.over=e.target.closest('[data-k]')?.dataset.k||'';$('load').onpointerleave=()=>STAGE.over=''}
