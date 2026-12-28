/* ---------- The racer: nose points to -z ---------- */
const ship0=new THREE.Group(),lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const BOTS=[['Kestrel','#ffd21a','#2a2a2e'],['Vandal','#b6ff2e','#202226'],['Okami','#ff4fa0','#e8e2dc'],['Halcyon','#2ad4ff','#f0ece6'],['Rook','#f4f0ea','#1c1c20'],['Mirage','#ff9a1f','#3a4046'],['Juno','#35e0a0','#dcd8d2'],['Brimstone','#ff3020','#18181b'],['Pilgrim','#4c7dff','#d8d4ce'],['Tundra','#bfe9ff','#39444c'],['Saffron','#ffb52e','#f0e6d4'],['Hex','#c04cff','#222026'],['Marlin','#1fa0c8','#14262e'],['Dune','#d8a868','#54402e'],['Nettle','#6fd046','#ece8e0']].map(([name,col,body])=>({name,col,liv:lin(col),body:lin(body),grp:new THREE.Group(),ub:{value:0}}));
scene.add(ship0,...BOTS.map(b=>b.grp));
{const P=[],A=[];const tri=(a,b,c,m)=>{P.push(...a,...b,...c);A.push(m,m,m)};
const sec=(z,w,t,b,k=.55,cx=0,cy=0)=>[[-w,(t+b)*.4],[-w*k,t],[w*k,t],[w,(t+b)*.4],[w*k,b],[-w*k,b]].map(q=>[q[0]+cx,q[1]+cy,z]);
const loft=(S,m,cap=m)=>{for(let i=0;i<S.length-1;i++)for(let j=0;j<6;j++){const k=(j+1)%6,a=S[i][j],b=S[i][k],c=S[i+1][j],d=S[i+1][k];tri(a,b,c,m);tri(b,d,c,m)}for(const[s,q]of[[S[0],m],[S[S.length-1],cap]])for(let j=1;j<5;j++)tri(s[0],s[j],s[j+1],q)};
const prism=(o,f,m)=>{const a=o.map(q=>f(q,0)),b=o.map(q=>f(q,1)),n=o.length;for(let j=1;j<n-1;j++){tri(a[0],a[j],a[j+1],m);tri(b[0],b[j],b[j+1],m)}for(let j=0;j<n;j++){const k=(j+1)%n;tri(a[j],a[k],b[j],m);tri(a[k],b[k],b[j],m)}};
loft([sec(-5.6,.07,.02,-.06),sec(-4.2,.34,.16,-.14),sec(-2.4,.62,.36,-.24),sec(-.4,.92,.52,-.32),sec(1.6,1.06,.66,-.34),sec(3.2,.86,.58,-.26),sec(3.9,.62,.44,-.16)],0,2);
loft([sec(-2.5,.10,.40,.28),sec(-1.6,.34,.66,.3),sec(-.5,.42,.86,.4),sec(.7,.34,.86,.5),sec(1.7,.12,.74,.5)],1);
loft([sec(.6,.10,.88,.6),sec(1.4,.24,1.08,.5),sec(3.2,.20,1.0,.4),sec(3.9,.10,.7,.4)],0);
for(const s of[-1,1]){const x=1.95*s;
 loft([sec(-4.4,.05,.03,-.05,.5,x,-.12),sec(-3,.26,.18,-.2,.5,x,-.08),sec(-.6,.44,.32,-.3,.55,x,-.04),sec(1.8,.54,.4,-.34,.55,x),sec(3.5,.48,.36,-.3,.6,x)],0);
 loft([sec(3.5,.42,.32,-.26,.6,x),sec(4.2,.38,.30,-.24,.7,x)],2);loft([sec(4.2,.29,.22,-.17,.7,x),sec(4.22,.29,.22,-.17,.7,x)],3);
 loft([sec(-3.0,.07,.05,-.05,.6,x,.02),sec(-3.15,.05,.03,-.03,.6,x,.02)],2);
 prism([[.4,-2.2],[1.7,-1.5],[1.7,-.4],[.4,-1.0]],(q,e)=>[q[0]*s,.02+e*.1,q[1]],0);
 prism([[.6,.6],[1.8,.3],[1.8,2.9],[.6,3.3]],(q,e)=>[q[0]*s,-.02+e*.18,q[1]],2);
 prism([[2.3,.9],[3.5,2.5],[3.6,3.6],[2.3,3.1]],(q,e)=>[q[0]*s,-.05-(q[0]-2.3)*.28+e*.1,q[1]],0);
 prism([[1.5,0],[3.3,1.65],[4.4,1.75],[3.6,0]],(q,e)=>[x+s*(.1+q[1]*.22+e*.09),.3+q[1],q[0]],0);
 loft([sec(3.7,.075,.5,.0,.7,x+s*.52,1.45),sec(4.42,.075,.5,.0,.7,x+s*.52,1.45)],0,3)}
prism([[-2.35,3.5],[2.35,3.5],[2.35,4.3],[-2.35,4.3]],(q,e)=>[q[0],1.8+(q[1]-3.5)*.22+e*.08,q[1]],0);
const g=geo({position:[P,3],aP:[A,1]});g.computeVertexNormals();
for(const[ship,own,body,liv]of[[ship0,{},[.74,.70,.66],[.86,.085,.02]],...BOTS.map(b=>[b.grp,{uBoost:b.ub},b.body,b.liv])]){
const uf={uBody:{value:V(...body)},uLiv:{value:V(...liv)},...own,fR:{value:V()},fU:{value:V()},fT:{value:V()},fL:{value:V()},fK:{value:new THREE.Vector2()}};ship.userData=uf;
const m=add(g,mat(`attribute float aP;varying vec3 P,l;flat varying vec3 n;flat varying float p;void main(){l=position;p=aP;vec4 w=modelMatrix*vec4(position,1.);P=w.xyz;n=mat3(modelMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,`
uniform vec3 fR,fU,fT,fL,uBody,uLiv;uniform vec2 fK;varying vec3 P,l;flat varying vec3 n;flat varying float p;
void main(){W=uWW.x;Ws=uWW.y;vec3 v=normalize(P-uCam),N=normalize(n);if(dot(N,v)>0.)N=-N;
 if(p>2.5){gl_FragColor=vec4(mix(vec3(11.,3.4,.7),vec3(4.,10.,14.),uBoost),0.);return;}
 float ax=abs(l.x);vec3 al=uBody;float f0=.05,met=0.;
 if(p<.5){float st=step(.0,sin((l.z*1.0+ax*1.5)*1.6)-.62);bool red=(ax>1.5&&l.z<1.2)||(ax<1.1&&l.z<-3.4)||l.y>1.6||(ax>2.2&&l.y>.75)||(ax>2.9&&l.y<.3);if(red)al=uLiv;else if(ax>1.2&&st>.5)al=vec3(.03);
  if(ax<.10&&l.z<1.)al=vec3(.03);
  vec2 g=abs(fract(vec2(l.z*.62+.2,ax*1.1+.1))-.5);al*=1.-.75*smoothstep(.482,.495,max(g.x,g.y));}
 else if(p<1.5){al=vec3(.01,.012,.016);f0=.16;}
 else{al=vec3(.045,.042,.046);f0=.3;al*=.6+.6*step(.5,fract(l.z*4.));}
 float sh=uQ>0&&dot(N,uSun)>0.?shadow(P+N*.05,uSun,false):1.;
 vec3 d=reflect(v,N),q=P-fL;float fr=f0+(1.-f0)*pow(1.-clamp(dot(-v,N),0.,1.),5.);
 vec3 lo=vec3(dot(q,fR),max(dot(q,fU),.05),dot(q,fT));lo.z+=fK.x*0.;
 vec3 am=mix(vec3(.10,.07,.075),vec3(.34,.42,.48)*uAm,.5+.5*dot(N,fU));
 vec3 c=al*(vec3(4.6,1.9,.85)*uLt*max(dot(N,uSun),0.)*sh+am);
 c+=al*(railGlow(-1.)*max(dot(N,-fR),0.)+railGlow(1.)*max(dot(N,fR),0.))*.22;
 vec3 r=trace(P+N*.05,d,vec3(lo.x,lo.y,lo.z+uS),vec3(dot(d,fR),dot(d,fU),dot(d,fT)),uKK,false);
 c+=min(r,vec3(10.))*fr;
 c+=vec3(18.,7.,2.6)*pow(max(dot(d,uSun),0.),500.)*sh;
 gl_FragColor=vec4(c,0.);}`.replace('uniform vec2 fK;','uniform vec2 fK,uKK,uWW;uniform float uS;'),{uniforms:{...uf,uS:uf.uS={value:0},uKK:uf.uKK={value:new THREE.Vector2()},uWW:uf.uWW={value:new THREE.Vector2(W,0)}}}));ship.add(m);m.renderOrder=ship===ship0?-2:-1;
/* engine plumes */
const pl=[];for(const[x,y,r]of[[-1.95,.02,.33],[1.95,.02,.33]])for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832;for(const[t,h]of[[a,0],[b,0],[a,1],[b,0],[b,1],[a,1]])pl.push(x+Math.cos(t)*r*(1-h*.85),y+Math.sin(t)*r*.8*(1-h*.85),h)}
ship.add(add(geo({position:[pl,3]}),mat(`varying float h;varying vec3 n,P;uniform float uTime,uBoost;void main(){h=position.z;vec3 q=position;q.z=4.2+h*(2.2+uBoost*2.2)*(1.+.12*sin(uTime*90.));P=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float h;varying vec3 P;void main(){float d=.75+.25*sin(h*26.-uTime*60.);gl_FragColor=vec4(mix(vec3(4.,1.1,.18),vec3(.9,3.6,5.),uBoost)*pow(clamp(1.-h,0.,1.),1.6)*d,0.);}`,{uniforms:own,p:ADD})))}}

/* light trails from the tail fins */
const TR=44;
function makeTrail(boost,col){const pts=[],g=geo({position:[new Array(TR*2*2*3).fill(0),3],aH:[Array.from({length:TR*4},(_,i)=>1-Math.floor((i%(TR*2))/2)/(TR-1)),1]},(()=>{const x=[];for(let k=0;k<2;k++)for(let i=0;i<TR-1;i++){const a=k*TR*2+i*2;x.push(a,a+1,a+2,a+1,a+3,a+2)}return x})());
 const mesh=add(g,mat(`attribute float aH;varying float h;void main(){h=aH;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying float h;uniform vec3 uCol;void main(){gl_FragColor=vec4(mix(uCol,vec3(.3,2.2,2.9),uBoost)*h*h*(.35+uBoost*.45),0.);}`,{uniforms:{uBoost:boost,uCol:{value:V(...col)}},p:ADD}));
 const A=g.attributes.position;return{mesh,clear(){pts.length=0},move(m){for(const q of pts){q[0].applyMatrix4(m);q[1].applyMatrix4(m)}},push(m,up){const e=x=>V(x*2.47,1.7,4.4).applyMatrix4(m);pts.unshift([e(-1),e(1),up]);if(pts.length>TR)pts.pop();
  for(let k=0;k<2;k++)for(let i=0;i<TR;i++){const q=pts[Math.min(i,pts.length-1)],w=.032*(1-i/TR);for(let j=0;j<2;j++){const o=q[k],c=j?w:-w;A.setXYZ(k*TR*2+i*2+j,o.x+q[2].x*c,o.y+q[2].y*c,o.z+q[2].z*c)}}A.needsUpdate=true}}}
/* dust streaks and sparks, as thin additive lines */
const ND=150,NS=90,NA=64,air=Array.from({length:NA},()=>({a:rnd()*6.283,r:3.6+rnd()*3.2,z:rnd()*46})),dust=Array.from({length:ND},()=>({u:(rnd()-.5)*60,h:rnd()*20+.4,d:rnd()*230})),sparks=Array.from({length:NS},()=>({l:0,p:V(),v:V()})),lg=geo({position:[new Array((ND+NS+NA)*6).fill(0),3],aC:[new Array((ND+NS+NA)*6).fill(0),3]});
{const l=new THREE.LineSegments(lg,mat(`attribute vec3 aC;varying vec3 c;void main(){c=aC;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec3 c;void main(){gl_FragColor=vec4(c,0.);}`,{p:ADD}));l.frustumCulled=false;scene.add(l)}

/* weapon effects. GLOW is additive and also exempts bright pixels from motion blur */
const GLOW={...ADD,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};function inst(base,n,at){const g=new THREE.InstancedBufferGeometry();g.index=base.index;for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);for(const[k,z]of at)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*z),z).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g}
const NBM=2000,beams=inst(new THREE.PlaneGeometry(2,2),NBM,[['iA',4],['iB',3],['iC',3]]);
add(beams,mat(`attribute vec4 iA;attribute vec3 iB,iC;varying vec2 q;varying vec3 c;void main(){q=position.xy;c=iC;vec4 a=viewMatrix*vec4(iA.xyz,1.),b=viewMatrix*vec4(iB,1.);if(a.z>-.6||b.z>-.6){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 d=b.xy/-b.z-a.xy/-a.z;d=length(d)<1e-5?vec2(1.,0.):normalize(d);vec4 p=position.y>0.?b:a;float w=max(iA.w,-p.z*.0018);p.xy+=(vec2(-d.y,d.x)*position.x+d*position.y)*w;gl_Position=projectionMatrix*p;}`,
 `varying vec2 q;varying vec3 c;void main(){float f=exp(-q.x*q.x*5.)*(1.-smoothstep(.8,1.,abs(q.y)))*(1.-smoothstep(.75,1.,abs(q.x)));gl_FragColor=vec4(c*(f+f*f*f*1.5),clamp(f*max(c.r,max(c.g,c.b)),0.,1.));}`,{p:GLOW}));
let nBeam=0;const beam=(a,b,w,r,g,bl)=>{if(nBeam>=NBM)return;const t=beams.attributes;t.iA.setXYZW(nBeam,a.x,a.y,a.z,w);t.iB.setXYZ(nBeam,b.x,b.y,b.z);t.iC.setXYZ(nBeam++,r,g,bl)};
const NBB=60,bubbles=inst(new THREE.IcosahedronGeometry(1,4),NBB,[['iP',4],['iC',4]]);
add(bubbles,mat(`attribute vec4 iP,iC;varying vec3 P,n;varying vec4 c;void main(){n=normalize(position);c=iC;P=position*iP.w+iP.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 `varying vec3 P,n;varying vec4 c;void main(){vec3 v=normalize(P-uCam);float e=1.-abs(dot(normalize(n),v)),f=c.a>.5?pow(e,2.4)*(1.+.5*sin(n.y*26.-uTime*14.))+.03:(1.-e*.6)*(.35+.9*fbm(n.xy*4.+n.z*3.+uTime*3.));gl_FragColor=vec4(c.rgb*f,0.);}`,{p:GLOW}));
let nBub=0;const bubble=(p,rad,r,g,b,k)=>{if(nBub>=NBB)return;const t=bubbles.attributes;t.iP.setXYZW(nBub,p.x,p.y,p.z,rad);t.iC.setXYZW(nBub++,r,g,b,k)};
const solid=(g,n,fs)=>{const m=new THREE.InstancedMesh(g,mat(`varying vec3 P,n,l;void main(){l=position;vec4 w=instanceMatrix*vec4(position,1.);P=w.xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,`varying vec3 P,n,l;void main(){vec3 v=normalize(P-uCam),N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 al,em=vec3(0.);${fs}gl_FragColor=vec4(al*(vec3(4.6,1.9,.85)*uLt*max(dot(N,uSun),0.)+vec3(.4,.42,.46))+haze(reflect(v,N))*.2+em,0.);}`),n);m.frustumCulled=false;m.count=0;scene.add(m);return m};
const rocketG=new THREE.CylinderGeometry(.34,.34,2.4,8).toNonIndexed(),tip=new THREE.ConeGeometry(.34,.9,8).toNonIndexed();tip.translate(0,1.65,0);
{const a=rocketG.attributes.position.array,b=tip.attributes.position.array;const m=new Float32Array(a.length+b.length);m.set(a);m.set(b,a.length);rocketG.setAttribute('position',new THREE.BufferAttribute(m,3));rocketG.deleteAttribute('uv');rocketG.computeVertexNormals()}
const rocketM=solid(rocketG,90,`al=l.y>1.2?vec3(.86,.08,.02):vec3(.75,.72,.68);if(abs(l.y+.7)<.15)al=vec3(.03);`);
let nR=0,nM=0;const M4=new THREE.Matrix4(),put3=(m,i,p,x,y,z,k=1)=>{M4.makeBasis(x.clone().multiplyScalar(k),y.clone().multiplyScalar(k),z.clone().multiplyScalar(k)).setPosition(p);m.setMatrixAt(i,M4)};

