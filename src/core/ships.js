/* ---------- The racer: nose points to -z ---------- */
const ship0=new THREE.Group(),lin=h=>{const c=new THREE.Color(h);return[c.r,c.g,c.b]};
const BOTS=[['Kestrel','#ffd21a','#2a2a2e'],['Vandal','#b6ff2e','#202226'],['Okami','#ff4fa0','#e8e2dc'],['Halcyon','#2ad4ff','#f0ece6'],['Rook','#f4f0ea','#1c1c20'],['Mirage','#ff9a1f','#3a4046'],['Juno','#35e0a0','#dcd8d2'],['Brimstone','#ff3020','#18181b'],['Pilgrim','#4c7dff','#d8d4ce'],['Tundra','#bfe9ff','#39444c'],['Saffron','#ffb52e','#f0e6d4'],['Hex','#c04cff','#222026'],['Marlin','#1fa0c8','#14262e'],['Dune','#d8a868','#54402e'],['Nettle','#6fd046','#ece8e0']].map(([name,col,body])=>({name,col,liv:lin(col),body:lin(body),grp:new THREE.Group(),ub:{value:0}}));
scene.add(ship0,...BOTS.map(b=>b.grp));
/* A hull is built from flat pieces of one material: 0 the painted body of the standard ship, 1 glass, 2 dark metal, 3 engine, 4 the driver's colour, 5 body, 6 skin of a wing, 7 edge of a wing, 8 light, 9 a wing in the driver's colour that turns red with the siphon, 10 plain body, 11 the electric core of the Relentless, 12 the inside of its loose pieces, which the core lights up, 13 its tongue, 14 its dark skin, 15 its fin and the inside of its frill, which glow along with the battery, 16 the gills of the Unyielding, which show how hot it is: dark at full health, then red, then white, 17 the grooves in its shell, which light up while the magnet pulls, 18 the rear edge of that shell, heated by its engines.
   Some pieces move: a wing goes from one place to another (uWing), a tail is a row of ten links that shows the health (uTail) */
const LINKS=10;
// with the siphon (wing above 0) a wing only lights up. Boosting (below 0) sweeps it back
const bend=c=>Math.min(c.wing||0,0);
function hull(build){const P=[],A=[],O=[],T=[];let link=0,mid=null,loose=0;
const tri=(a,b,c,m,o)=>{P.push(...a,...b,...c);A.push(m,m,m);const k=link||loose;T.push(k,k,k);O.push(...(link?[mid,mid,mid]:o||[a,b,c]).flat())};
const sec=(z,w,t,b,k=.55,cx=0,cy=0)=>[[-w,(t+b)*.4],[-w*k,t],[w*k,t],[w,(t+b)*.4],[w*k,b],[-w*k,b]].map(q=>[q[0]+cx,q[1]+cy,z]);
const loft=(S,m,cap=m)=>{for(let i=0;i<S.length-1;i++)for(let j=0;j<6;j++){const k=(j+1)%6,a=S[i][j],b=S[i][k],c=S[i+1][j],d=S[i+1][k];tri(a,b,c,m);tri(b,d,c,m)}for(const[s,q]of[[S[0],m],[S[S.length-1],cap]])for(let j=1;j<5;j++)tri(s[0],s[j],s[j+1],q)};
const prism=(o,f,m)=>{const a=o.map(q=>f(q,0)),b=o.map(q=>f(q,1)),n=o.length;for(let j=1;j<n-1;j++){tri(a[0],a[j],a[j+1],m);tri(b[0],b[j],b[j+1],m)}for(let j=0;j<n;j++){const k=(j+1)%n;tri(a[j],a[k],b[j],m);tri(a[k],b[k],b[j],m)}};
// a piece with a second place to move to: f gives its corners, first for one place and then for the other
const both=(n,f,m)=>{const a=f(0),b=f(1);for(let i=0;i<n;i+=3)tri(a[i],a[i+1],a[i+2],m,[b[i],b[i+1],b[i+2]]);for(let i=0;i<n;i++){T[T.length-n+i]=a[i].stay?0:-1;A[A.length-n+i]+=(a[i].web||0)*.4}}; // stay: this corner is fixed to the body and doesn't turn up with the wing. web: how far this corner of the skin is from a finger, 0 to 1
// a thin beam with N sides between two such points, thinner towards its end
const rib=(A,B,r,m,end=.35,N=3)=>both(6*N,k=>{const p=A[k],q=B[k],d=V(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize(),u=V(0,1,0).addScaledVector(d,-d.y).normalize(),w=V().crossVectors(d,u),c=(o,j,z)=>{const g=j*6.28319/N;return[0,1,2].map(n=>o[n]+(u.getComponent(n)*Math.cos(g)+w.getComponent(n)*Math.sin(g))*r*z)},o=[];for(let j=0;j<N;j++)o.push(c(p,j,1),c(q,j,end),c(p,j+1,1),c(p,j+1,1),c(q,j,end),c(q,j+1,end));return o},m);
const o=build({tri,sec,loft,prism,both,rib,link(i,c){link=i;mid=c},
 // loose pieces of the Relentless. 0 to 5 are the plates of its frill (even is left, odd is right, from top to bottom), which fan out when the battery fills. 6 and 7 are the halves of its head, which open for the tongue. 8 to 13 are its engines, which float loose too: the plates above, the plates below and the cores.
 // 28 is its tongue: there o gives how far along the tongue a corner is, 0 to 1. piece() is the body again
 piece(j){loose=j===undefined?0:-2-j}})||{};
const g=geo({position:[P,3],aP:[A,1],aT:[T,1],aO:[O,3]}),h=geo({position:[O,3]});g.computeVertexNormals();h.computeVertexNormals();g.setAttribute('aN',h.attributes.normal);
// flames: where each one starts with the wings folded and open, half as wide, half as high, how long. moves: it sits in a wing
const pl=[],fa=[],fb=[],fl=[];for(const f of o.flames||[{a:[1.95,.02,4.2],w:.33,h:.264,l:1}])for(const m of[-1,1])for(let i=0;i<14;i++){const a=i/14*6.2832,b=(i+1)/14*6.2832,at=q=>[q[0]*m,q[1],q[2]];for(const[t,h]of[[a,0],[b,0],[a,1],[b,0],[b,1],[a,1]]){pl.push(Math.cos(t)*f.w*(1-h*.85),Math.sin(t)*f.h*(1-h*.85),h);fa.push(...at(f.a));fb.push(...at(f.b||f.a));fl.push(f.l,f.b?1:0)}}
// energy around a ship: o.aura is a row of points, each with the place on the ship it grows out of, and its inner and outer edge
let aura=null;if(o.aura){const q=[],r=[],w=[],n=o.aura.length-1;for(const m of[-1,1])for(let i=0;i<n;i++){const at=(k,h)=>{const[a,b,c]=o.aura[i+k];q.push(a[0]*m,a[1],a[2]);r.push(...[0,1,2].map(d=>mix(b[d],c[d],h)*(d?1:m)));w.push(h,(i+k)/n)};for(let e=0;e<4;e++)for(const[k,h]of[[0,e],[1,e],[0,e+1],[1,e],[1,e+1],[0,e+1]])at(k,h/4)}aura=geo({position:[q,3],aOut:[r,3],aH:[w,2]})}
return{pods:[.1,4.1,1.95,0],...o,aura,g,plume:geo({position:[pl,3],aA:[fa,3],aB:[fb,3],aL:[fl,2]})}}
// the shell of the Unyielding: that of a turtle, highest in the middle and round towards its tail. a: from the middle (0) to the edge (1), t: from front (0) to back (1), o: how far above the surface, e: -1 left, 1 right
const along=(l,t)=>{const x=clamp(t,0,1)*(l.length-1),i=Math.min(l.length-2,Math.floor(x));return mix(l[i],l[i+1],x-i)},
 carapace=(e,a,t,o=0)=>{const w=along([1.10,2.06,2.56,2.78,2.78,2.62,2.28,1.72],t),h=along([.50,.90,1.20,1.36,1.36,1.20,.90,.44],t),b=Math.abs(a);return[e*w*a,.04+h*(1-b**2.3)**.62+o,-2.15+(5.35+.45*Math.sin(Math.min(1,b*1.05)*Math.PI)**1.5)*t]},
 // the five plates on each side, corner by corner in a and t. The rear ones, which you see best from behind, come first, because the magnet covers them in this order
 SCUTES=[[[.07,.49],[.62,.49],[.46,.66],[.50,1],[.07,1]],[[.46,.66],[1,.66],[1,1],[.50,1]],[[.46,.33],[1,.33],[1,.66],[.46,.66],[.62,.49]],[[.07,0],[.50,0],[.46,.33],[.62,.49],[.07,.49]],[[.50,0],[1,0],[1,.33],[.46,.33]]],
 // the triangles of a plate: a bit smaller than its place, so a groove stays open around it, and highest in its middle. up: how high it lies, thick: how far its sides go down
 scute=(e,c,up,thick,grow,tri)=>{const N=c.length,m=[0,1].map(k=>c.reduce((a,q)=>a+q[k],0)/N),K=3,ring=[];for(let i=0;i<N;i++)for(let k=0;k<K;k++)ring.push([0,1].map(d=>mix(c[i][d],c[(i+1)%N][d],k/K)));
  const at=(q,f,o)=>carapace(e,mix(m[0],q[0],f*grow),mix(m[1],q[1],f*grow),o),M=ring.length;
  for(let i=0;i<M;i++){const p=ring[i],q=ring[(i+1)%M],a=at(p,1,up),b=at(q,1,up),A=at(p,.55,up+.09),B=at(q,.55,up+.09);tri(a,b,A,0);tri(b,B,A,0);tri(A,B,at(m,1,up+.11),1);const u=at(p,1,up-thick),v=at(q,1,up-thick);tri(u,v,a,2);tri(v,b,a,2)}};
const STANDARD=hull(({sec,loft,prism})=>{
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
prism([[-2.35,3.5],[2.35,3.5],[2.35,4.3],[-2.35,4.3]],(q,e)=>[q[0],1.8+(q[1]-3.5)*.22+e*.08,q[1]],0)});
function paint(ship,own,body,liv){const g=STANDARD.g;own={uWing:{value:0},uNose:{value:0},uDark:{value:0},uLift:{value:new THREE.Vector2()},uJoint:{value:new THREE.Vector2()},uSway:{value:0},uTail:{value:new THREE.Vector4(1,0,0,1)},uN:{value:LINKS},uRed:{value:0},uCharge:{value:1},uFire:{value:0},uFlex:{value:0},uSpread:{value:0},uOpen:{value:0},uDart:{value:V()},...own};
const uf={uBody:{value:V(...body)},uLiv:{value:V(...liv)},...own,fR:{value:V()},fU:{value:V()},fT:{value:V()},fL:{value:V()},fK:{value:new THREE.Vector2()}};ship.userData=uf;
const m=add(g,mat(`attribute float aP,aT;attribute vec3 aO,aN;uniform float uWing,uSway,uTime,uN,uFlex,uSpread,uOpen;uniform vec3 uDart,uCam;uniform vec2 uLift,uJoint;uniform vec4 uTail;varying vec3 P,l;flat varying vec3 n;flat varying float p;varying float web;// piece i of the health: shrinks to its middle, and tumbles away behind the ship when it was just lost
vec3 part(float i,vec3 d,float side,inout vec3 m){float k=clamp(uTail.x*uN-i,0.,1.);vec3 o=vec3(0.);
 if(k<=0.&&i>=uTail.y&&i<uTail.z&&uTail.w<1.){float t=uTail.w,a=t*(9.+i*2.);k=1.-t*t;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));d.yz=r*d.yz;m.yz=r*m.yz;o=vec3(side*t*(1.+i*.22),t*1.6-t*t*3.,t*(9.+i*2.2));}
 return d*k+o;}
void main(){l=position;p=aP;web=(aP-6.)*2.5;vec3 q=position,m=normal;
 if(aT<.5){q=mix(position,aO,uWing);m=mix(normal,aN,uWing);
  // the tongue stretches, gets thinner in the middle, and swings a bit while it is short
  if(aT<-29.){float t=aO.x,L=length(uDart);q.xy=vec2(0.,.45)+(q.xy-vec2(0.,.45))*(1.-.3*sin(t*3.14)*min(L*.04,1.))*mix(.3,1.,min(L*.5,1.));q+=uDart*t;q.y+=sin(t*3.14)*min(L*.05,1.1)*sin(uTime*21.+t*5.)*.5;m=normal;
   // it gets thinner until it is gone where it passes close to the camera, so it never hides the ship it holds
   vec3 o=vec3(uDart.xy*t+vec2(0.,.45),q.z);q=o+(q-o)*smoothstep(6.,15.,distance((modelMatrix*vec4(o,1.)).xyz,uCam));}
  // the plates of the frill turn around where they start at the neck, and float loose around it
  else if(aT<-1.5){float j=floor(-aT-1.5),s=mod(j,2.)<.5?-1.:1.;
   if(j<5.5){float k=floor(j/2.),a=k<.5?1.05:k<1.5?.55:-.5,off=k<1.5?.7:.4,t=uSpread*1.12,c=cos(t),e=sin(t);vec2 r=vec2(s*cos(a),sin(a));float o=dot(q.xy-vec2(0.,.45),r)-.75,z=q.z+2.2,g=dot(m.xy,r);
    q.xy+=r*(o*c+z*e+uSpread*(off+.13*sin(uTime*2.3+j*1.9))-o);q.z=-2.2+z*c-o*e+uSpread*.16*sin(uTime*1.7+j*2.6);m.xy+=r*(g*c+m.z*e-g);m.z=m.z*c-g*e;q+=uSpread*.014*sin(uTime*vec3(47.,53.,41.)+j*2.1);}
   else{float t=uOpen*.36*s,c=cos(t),e=sin(t);mat2 r=mat2(c,-e,e,c);q.xz=vec2(0.,-2.2)+r*(q.xz-vec2(0.,-2.2));m.xz=r*m.xz;}}
  // a wing turns up around its shoulder where there is no room for it
  if(aT<-.5){float s=q.x<0.?-1.:1.,a=s<0.?uLift.x:uLift.y,c=cos(a),e=sin(a)*s;mat2 r=mat2(c,e,-e,c);vec2 j=vec2(uJoint.x*s,uJoint.y);q.xy=j+r*(q.xy-j);m.xy=r*m.xy;}}
 else{float i=aT-1.;q=aO+part(i,position-aO,mod(i,2.)*2.-1.,m);float u=clamp((q.z-2.9)/4.2,0.,1.);q.x+=u*u*uSway+u*.16*sin(uTime*3.1-u*4.);}
 // only the body of an eel, not its loose pieces: bends along in corners and swims
 if(uFlex>0.&&aT>-1.5){float u=clamp((q.z-.2)/4.8,0.,1.);q.x+=(u*u*uSway+u*.34*sin(uTime*3.4-q.z*1.05))*uFlex;}
 vec4 w=modelMatrix*vec4(q,1.);P=w.xyz;n=mat3(modelMatrix)*m;gl_Position=projectionMatrix*viewMatrix*w;}`,`
uniform vec3 fR,fU,fT,fL,uBody,uLiv;uniform float uRed,uCharge,uFire,uWing,uNose,uDark;uniform vec2 fK;varying vec3 P,l;flat varying vec3 n;flat varying float p;varying float web;
void main(){W=uWW.x;Ws=uWW.y;vec3 v=normalize(P-uCam),N=normalize(n);if(dot(N,v)>0.)N=-N;
 if(abs(p-3.)<.5){gl_FragColor=vec4(mix(mix(vec3(11.,3.4,.7),vec3(4.,10.,14.),max(uBoost,0.)),vec3(14.,.7,.9),uRed)*clamp(1.+uBoost,0.,1.),0.);return;}
 float ax=abs(l.x),open=uRed;vec3 al=uBody;float f0=.05,met=0.;vec3 glow=vec3(0.);
 if(p<.5){float st=step(.0,sin((l.z*1.0+ax*1.5)*1.6)-.62);bool red=(ax>1.5&&l.z<1.2)||(ax<1.1&&l.z<-3.4)||l.y>1.6||(ax>2.2&&l.y>.75)||(ax>2.9&&l.y<.3);if(red)al=uLiv;else if(ax>1.2&&st>.5)al=vec3(.03);
  if(ax<.10&&l.z<1.)al=vec3(.03);
  vec2 g=abs(fract(vec2(l.z*.62+.2,ax*1.1+.1))-.5);al*=1.-.75*smoothstep(.482,.495,max(g.x,g.y));}
 else if(p<1.5){al=vec3(.01,.012,.016);f0=.16;}
 // the core only shows between the loose pieces. Lightning runs over it, brighter the fuller it is
 else if(p>17.5){al=vec3(.05,.045,.045);glow=mix(vec3(1.5,.22,.03),vec3(3.6,1.1,.25),uBoost)*(.85+.15*sin(uTime*31.+ax*3.));}
 else if(p>16.5){al=vec3(.03,.033,.038);f0=.12;glow=vec3(.30,1.7,2.4)*uCharge*(.7+.3*sin(l.z*4.-uTime*16.));}
 else if(p>15.5){float h=uFire;al=mix(uLiv*.30+.015,vec3(.03),h);glow=(vec3(3.2,.30,.03)*smoothstep(.05,.55,h)+vec3(2.6,2.3,1.5)*smoothstep(.5,1.,h))*(.8+.2*sin(ax*2.6-uTime*7.));}
 else if(p>14.5){al=uLiv;float r=length(l.xy);glow=(uLiv*.85+.02)*uCharge*(.65+.35*sin(r*3.-uTime*6.));}
 else if(p>13.5){al=vec3(.026,.031,.036);f0=.10;vec2 g=abs(fract(vec2(l.z*.31+.2,ax*.55+.1))-.5);al*=1.-.6*smoothstep(.49,.498,max(g.x,g.y));}
 else if(p>12.5){al=vec3(.03,.035,.04);f0=.12;glow=vec3(.10,1.1,.34)*(.22+1.3*pow(.5+.5*sin(l.z*16.+uTime*22.),4.));}
 else if(p>11.5){al=vec3(.03,.032,.035);glow=vec3(.011,.13,.04)*uCharge*(.8+.2*sin(uTime*23.+l.z));}
 else if(p>10.5){float a=atan(l.y,l.x),q=sin(l.z*2.1+a*2.+uTime*5.)+sin(l.z*5.3-a+uTime*13.)*.6,v=pow(1.-min(abs(q),1.),5.);al=vec3(.012,.02,.016);glow=vec3(.10,1.1,.34)*(.05+2.1*v)*(uFire>0.?2.2:uCharge);}
 else if(p>9.5){al=uBody;vec2 g=abs(fract(vec2(l.z*.31+.2,ax*.55+.1))-.5);al*=1.-.5*smoothstep(.492,.498,max(g.x,g.y));}
 else if(p>8.5||p>3.5&&p<5.5){if(p<4.5||p>8.5)al=uLiv;else if(sin((l.z+ax*1.5)*1.6)>.86)al=vec3(.03);vec2 g=abs(fract(vec2(l.z*.62+.2,ax*1.1+.1))-.5);al*=1.-.75*smoothstep(.482,.495,max(g.x,g.y));
  // the wing of a siphon turns red all over, with its plates still visible, and the light flows from the tip to the body
  if(p>8.5){al=mix(al,vec3(.05,.001,.003),open);glow=vec3(1.9,.008,.035)*open*(.55+.75*pow(.5+.5*sin(ax*2.4+uTime*11.),2.))*(1.-.7*smoothstep(.482,.495,max(g.x,g.y)))*(.6+.4*abs(dot(N,fU)));}}
 else if(p>7.5){al=vec3(.02);glow=vec3(6.5,.62,.2);}
 else if(p>6.5){al=mix(uLiv,vec3(.03),open);glow=vec3(2.6,.02,.06)*open;}
 // the skin only lights up close to the fingers, and less where it faces away, so that its shape stays visible
 else if(p>5.5){float e=1.-smoothstep(0.,.75,web);al=mix(vec3(.022,.014,.017),vec3(.12,.008,.014),open);f0=.12;glow=vec3(1.5,.03,.06)*open*(.05+.95*e*e)*(.35+.65*abs(dot(N,normalize(fU+fT*.6))))*(.85+.15*sin(l.z*3.-uTime*9.));}
 else{al=vec3(.045,.042,.046);f0=.3;al*=.6+.6*step(.5,fract(l.z*4.));}
 // in the menu: the ship is dark, and becomes visible from the nose to the tips of the wings, with a bright red edge in front
 float vis=1.;if(uDark>0.){vis=smoothstep(0.,.30,(1.-uDark)*1.30-clamp((l.z+5.4)/10.+ax*.03,0.,1.));glow=glow*vis+vec3(3.4,.05,.07)*vis*(1.-vis)*4.;}
 // a red light on nothing but the nose
 if(uNose>0.)glow+=vec3(2.6,.02,.035)*uNose*smoothstep(-2.4,-5.4,l.z)*(.12+.88*pow(abs(dot(N,normalize(fU+fR*.5))),2.));
 float sh=uQ>0&&dot(N,uSun)>0.?shadow(P+N*.05,uSun,false):1.;
 vec3 d=reflect(v,N),q=P-fL;float fr=f0+(1.-f0)*pow(1.-clamp(dot(-v,N),0.,1.),5.);
 vec3 lo=vec3(dot(q,fR),max(dot(q,fU),.05),dot(q,fT));lo.z+=fK.x*0.;
 vec3 am=mix(vec3(.10,.07,.075),vec3(.34,.42,.48)*uAm,.5+.5*dot(N,fU));
 vec3 c=al*(vec3(4.6,1.9,.85)*uLt*max(dot(N,uSun),0.)*sh+am);
 c+=al*(railGlow(-1.)*max(dot(N,-fR),0.)+railGlow(1.)*max(dot(N,fR),0.))*.22;
 vec3 r=trace(P+N*.05,d,vec3(lo.x,lo.y,lo.z+uS),vec3(dot(d,fR),dot(d,fU),dot(d,fT)),uKK,false);
 c+=min(r,vec3(10.))*fr;
 c+=vec3(18.,7.,2.6)*pow(max(dot(d,uSun),0.),500.)*sh;
 gl_FragColor=vec4(c*vis+glow,0.);}`.replace('uniform vec2 fK;','uniform vec2 fK,uKK,uWW;uniform float uS;'),{uniforms:{...uf,uS:uf.uS={value:0},uKK:uf.uKK={value:new THREE.Vector2()},uWW:uf.uWW={value:new THREE.Vector2(W,0)}}}));ship.add(m);m.renderOrder=ship===ship0?-2:-1;
/* engine plumes */
const e=add(STANDARD.plume,mat(`attribute vec3 aA,aB;attribute vec2 aL;uniform float uWing,uTime,uBoost,uRed,uOpen;uniform vec2 uLift,uJoint;varying float h;varying vec3 P;
// a flame at the back of the head moves along when the head opens, but keeps pointing straight back
void cheek(inout vec3 q){float s=q.x<0.?-1.:1.,t=uOpen*.36,c=cos(t),e=sin(t);vec2 h=vec2(1.5,1.3);q+=vec3(s*(c*h.x+e*h.y-h.x),0.,c*h.y-e*h.x-h.y);}
void main(){h=position.z;vec3 q=mix(aA,aB,uWing);
 if(aL.y>.5){float s=q.x<0.?-1.:1.,a=s<0.?uLift.x:uLift.y,c=cos(a),e=sin(a)*s;vec2 j=vec2(uJoint.x*s,uJoint.y);q.xy=j+mat2(c,e,-e,c)*(q.xy-j);}
 // a flame in a wing dies down when the wing opens
 q+=vec3(position.xy,h*(2.2+uBoost*2.2+uRed*1.4)*aL.x*(1.+.12*sin(uTime*90.))*(1.-aL.y*.85*clamp(uWing,0.,1.)));if(uOpen>0.)cheek(q);P=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying float h;varying vec3 P;uniform float uRed;void main(){float d=.75+.25*sin(h*26.-uTime*60.);gl_FragColor=vec4(mix(mix(vec3(4.,1.1,.18),vec3(.9,3.6,5.),max(uBoost,0.)),vec3(6.5,.10,.20),uRed)*pow(clamp(1.-h,0.,1.),1.6)*d*clamp(1.+uBoost,0.,1.),0.);}`,{uniforms:{...own},p:ADD}));ship.add(e);
/* the energy around a ship: grows out of it with the siphon, and flows back towards it */
const f=add(STANDARD.plume,mat(`attribute vec3 aOut;attribute vec2 aH;uniform float uRed;uniform vec2 uLift,uJoint;varying vec2 h;varying vec3 P;
void main(){h=aH;float g=smoothstep(0.,.95,uRed);vec3 q=mix(position,aOut,g);
 float s=q.x<0.?-1.:1.,a=(s<0.?uLift.x:uLift.y)*smoothstep(0.,max(uJoint.x,.01),abs(q.x)),c=cos(a),e=sin(a)*s;vec2 j=vec2(uJoint.x*s,uJoint.y);q.xy=j+mat2(c,e,-e,c)*(q.xy-j);
 P=(modelMatrix*vec4(q,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,`varying vec2 h;varying vec3 P;uniform float uRed,uDark;
void main(){float x=clamp(h.x,0.,1.),w=sin(h.y*12.+uTime*2.)*.5,flow=pow(.5+.5*sin(x*7.+w+uTime*15.),2.);
 float a=(.46+.42*flow+.8*exp(-x*6.))*(1.-smoothstep(.97,1.,x))+1.5*smoothstep(.87,.94,x)*(1.-smoothstep(.96,1.,x)); // its edge is light, like that of the wing itself
 gl_FragColor=vec4(vec3(2.3,.035,.10)*a*smoothstep(0.,.5,uRed)*(1.-uDark),0.);}`,{uniforms:{...own},p:ADD}));f.visible=false;ship.add(f);
ship.wear=h=>{f.visible=!!h.aura;if(h.aura)f.geometry=h.aura;uf.uN.value=h.parts||LINKS;uf.uFlex.value=h.flex||0;uf.uDart.value.set(0,0,0);m.geometry=h.g;e.geometry=h.plume;uf.uJoint.value.set(...h.joint||[0,0]);ship.hull=h};ship.wear(STANDARD)}
paint(ship0,{},[.74,.70,.66],[.86,.085,.02]);for(const b of BOTS)paint(b.grp,{uBoost:b.ub},b.body,b.liv);
// the place of a point of a wing, for side m (-1 left, 1 right): q is where it is folded and open
const wingAt=(c,q,m)=>{const H=c.grp.hull.joint,w=bend(c),v=q[0].map((x,i)=>mix(x,q[1][i],w)),a=c.lift?c.lift[m>0?1:0]:0,x=v[0]-H[0],y=v[1]-H[1];return[(H[0]+x*Math.cos(a)-y*Math.sin(a))*m,H[1]+x*Math.sin(a)+y*Math.cos(a),v[2]]};
// where the engines are for the mirror image in the road. Engines in a wing move along with it
const podsOf=c=>{const H=c.grp.hull,f=H.flames&&H.flames[0];if(!f||!f.b)return H.pods;const v=wingAt(c,[f.a,f.b],1);return[v[2]-2.25,1.9,v[0],v[1]]};
// how far each wing has to turn up to stay above the road and inside the walls. Looks at the road under every point of the wing, because it can twist within the length of the ship
function liftWings(c,{pos,rr,up,fw},h,dt){const H=c.grp.hull,x9=clamp(c.wing||0,0,1),w=H.wing&&(x9>.02&&H.tips?[...H.wing,...H.tips.map(([a,b])=>{const p=a.map((v,i)=>mix(v,b[i],x9));return[p,p]})]:H.wing);if(!w){c.lift=null;return}const was=c.lift||[0,0];c.lift=[0,0];
 const at=w.map(q=>{const z=wingAt(c,q,1)[2],e=frame(c.s-z-(c.grp.hull.back||0)),d=pos.clone().addScaledVector(fw,-z).sub(e.p);return[d.dot(e.u),rr.dot(e.u),up.dot(e.u),d.dot(e.r),rr.dot(e.r),up.dot(e.r),h<5?e.w-.35:1e9]});
 for(const i of[0,1]){const m=i*2-1,fits=a=>{c.lift[i]=a;return w.every((q,n)=>{const[x,y]=wingAt(c,q,m),e=at[n];return e[0]+x*e[1]+y*e[2]>.4&&(e[3]+x*e[4]+y*e[5])*m<e[6]})};
  let a=0;while(a<1.4&&!fits(a))a+=.1;if(a){let lo=a-.1,hi=a;for(let n=0;n<5;n++){const b=(lo+hi)/2;if(fits(b))hi=b;else lo=b}a=hi}c.lift[i]=mix(was[i],a,1-Math.exp(-dt*(a>was[i]?22:7)))}}
// how full the battery of the Relentless is, 0 to 1
const chargeOf=c=>clamp((c.bat||0)/100,0,1);
// the parts that move with what a racer is doing. The tail loses links at once and grows back
function moveParts(G,c,dt){const d=G.userData,hp=clamp(c.hp/100,0,1),n=x=>Math.ceil(x*(c.grp?.hull.parts||G.hull.parts||LINKS)-.001);c.tail??=hp;
 if(hp<c.tail){if(n(hp)<n(c.tail))c.torn=[n(hp),n(c.tail),0];c.tail=hp}else c.tail+=Math.min(hp-c.tail,dt*1.1);
 if(c.torn&&(c.torn[2]+=dt/.75)>=1)c.torn=null;d.uTail.value.set(c.tail,...(c.torn||[0,0,1]));
 if(G.hull.gills){c.gill??=0;c.gillV??=0;for(let i=0;i<2;i++){c.gillV+=(((c.rep?1+.05*Math.sin(time*4):0)-c.gill)*81-13*c.gillV)*dt/2;c.gill+=c.gillV*dt/2}}d.uWing.value=G.hull.gills?c.gill:bend(c);d.uRed.value=clamp(c.wing||0,0,1);{const H=G.hull;c.volt=mix(c.volt??0,chargeOf(c),1-Math.exp(-dt*6));d.uCharge.value=H.spread?c.volt:chargeOf(c);if(H.shell)d.uCharge.value=c.pull=mix(c.pull||0,c.magOn?1:0,1-Math.exp(-dt*9));
 // the frill starts and stops gently, both ways. It stays as it is until the shockwave goes off, and never closes completely
 if(H.spread){c.spread??=H.rest;c.spin??=0;const to=c.chg>0?c.spread:mix(H.rest,H.spread,chargeOf(c)),W=7.5;for(let i=0;i<2;i++){c.spin+=((to-c.spread)*W*W-2*W*c.spin)*dt/2;c.spread+=c.spin*dt/2}}else c.spread=0;d.uSpread.value=c.spread;
 const o=G.hull.nose?c.tongue>0?1:0:0;c.open=mix(c.open||0,o,1-Math.exp(-dt*(o>(c.open||0)?26:7)));d.uOpen.value=c.open}c.heat=mix(c.heat??0,1-hp,1-Math.exp(-dt*5));d.uFire.value=G.hull.gills?c.heat:c.chg>0?1-c.chg/WEAPONS.pulse.CHARGE:0;d.uLift.value.set(...c.lift||[0,0]);c.sway=mix(c.sway||0,c.st*1.3,1-Math.exp(-dt*5));d.uSway.value=c.sway}

/* light trails from the tail fins */
const TR=44;
function makeTrail(boost,col){const red={value:0},pts=[],g=geo({position:[new Array(TR*2*2*3).fill(0),3],aH:[Array.from({length:TR*4},(_,i)=>1-Math.floor((i%(TR*2))/2)/(TR-1)),1]},(()=>{const x=[];for(let k=0;k<2;k++)for(let i=0;i<TR-1;i++){const a=k*TR*2+i*2;x.push(a,a+1,a+2,a+1,a+3,a+2)}return x})());
 const mesh=add(g,mat(`attribute float aH;varying float h;void main(){h=aH;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying float h;uniform vec3 uCol;uniform float uRed;void main(){gl_FragColor=vec4(mix(mix(uCol,vec3(.3,2.2,2.9),uBoost)*(.35+uBoost*.45),vec3(3.6,.04,.09),uRed)*h*h,0.);}`,{uniforms:{uRed:red,uBoost:boost,uCol:{value:V(...col)}},p:ADD}));
 const A=g.attributes.position;return{mesh,red,clear(){pts.length=0},move(m){for(const q of pts){q[0].applyMatrix4(m);q[1].applyMatrix4(m)}},push(m,up,tip=x=>[x*2.47,1.7,4.4]){const e=x=>V(...tip(x)).applyMatrix4(m);pts.unshift([e(-1),e(1),up]);if(pts.length>TR)pts.pop();
  for(let k=0;k<2;k++)for(let i=0;i<TR;i++){const q=pts[Math.min(i,pts.length-1)],w=.032*(1+2.6*red.value)*(1-i/TR);for(let j=0;j<2;j++){const o=q[k],c=j?w:-w;A.setXYZ(k*TR*2+i*2+j,o.x+q[2].x*c,o.y+q[2].y*c,o.z+q[2].z*c)}}A.needsUpdate=true}}}
/* dust streaks and sparks, as thin additive lines */
const ND=150,NS=90,NA=64,air=Array.from({length:NA},()=>({a:rnd()*6.283,r:3.6+rnd()*3.2,z:rnd()*46})),dust=Array.from({length:ND},()=>({u:(rnd()-.5)*60,h:rnd()*20+.4,d:rnd()*230})),sparks=Array.from({length:NS},()=>({l:0,p:V(),v:V()})),lg=geo({position:[new Array((ND+NS+NA)*6).fill(0),3],aC:[new Array((ND+NS+NA)*6).fill(0),3]});
{const l=new THREE.LineSegments(lg,mat(`attribute vec3 aC;varying vec3 c;void main(){c=aC;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,`varying vec3 c;void main(){gl_FragColor=vec4(c,0.);}`,{p:ADD}));l.frustumCulled=false;scene.add(l)}

/* weapon effects. GLOW is additive and also exempts bright pixels from motion blur */
const GLOW={...ADD,blendDstAlpha:THREE.OneMinusSrcAlphaFactor};function inst(base,n,at){const g=new THREE.InstancedBufferGeometry();g.index=base.index;for(const k in base.attributes)g.setAttribute(k,base.attributes[k]);for(const[k,z]of at)g.setAttribute(k,new THREE.InstancedBufferAttribute(new Float32Array(n*z),z).setUsage(THREE.DynamicDrawUsage));g.instanceCount=0;return g}
const NBM=2000,beams=inst(new THREE.PlaneGeometry(2,2),NBM,[['iA',4],['iB',3],['iC',3]]);
add(beams,mat(`attribute vec4 iA;attribute vec3 iB,iC;varying vec2 q;varying vec3 c;void main(){q=position.xy;c=iC;vec4 a=viewMatrix*vec4(iA.xyz,1.),b=viewMatrix*vec4(iB,1.);if(a.z>-.6||b.z>-.6){gl_Position=vec4(2.,2.,2.,1.);return;}
 vec2 d=b.xy/-b.z-a.xy/-a.z;d=length(d)<1e-5?vec2(1.,0.):normalize(d);vec4 p=position.y>0.?b:a;float w=max(iA.w,-p.z*.0018);p.xy+=(vec2(-d.y,d.x)*position.x+d*position.y)*w;gl_Position=projectionMatrix*p;}`,
 `varying vec2 q;varying vec3 c;void main(){float f=exp(-q.x*q.x*5.)*(1.-smoothstep(.8,1.,abs(q.y)))*(1.-smoothstep(.75,1.,abs(q.x)));gl_FragColor=vec4(c*(f+f*f*f*1.5),clamp(f*max(c.r,max(c.g,c.b)),0.,1.));}`,{p:GLOW}));
let nBeam=0;const beam=(a,b,w,r,g,bl)=>{if(nBeam>=NBM||a.distanceToSquared(b)>2.5e5)return;const t=beams.attributes;t.iA.setXYZW(nBeam,a.x,a.y,a.z,w);t.iB.setXYZ(nBeam,b.x,b.y,b.z);t.iC.setXYZ(nBeam++,r,g,bl)};
const NBB=60,bubbles=inst(new THREE.IcosahedronGeometry(1,4),NBB,[['iP',4],['iC',4]]);
add(bubbles,mat(`attribute vec4 iP,iC;varying vec3 P,n;varying vec4 c;void main(){n=normalize(position);c=iC;P=position*iP.w+iP.xyz;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
 `varying vec3 P,n;varying vec4 c;void main(){vec3 v=normalize(P-uCam);float e=1.-abs(dot(normalize(n),v)),f=c.a>.5?pow(e,2.4)*(1.+.5*sin(n.y*26.-uTime*14.))+.03:(1.-e*.6)*(.35+.9*fbm(n.xy*4.+n.z*3.+uTime*3.));gl_FragColor=vec4(c.rgb*f,0.);}`,{p:GLOW}));
let nBub=0;const bubble=(p,rad,r,g,b,k)=>{if(nBub>=NBB)return;const t=bubbles.attributes;t.iP.setXYZW(nBub,p.x,p.y,p.z,rad);t.iC.setXYZW(nBub++,r,g,b,k)};
const solid=(g,n,fs,own,to=scene)=>{const m=new THREE.InstancedMesh(g,mat(`attribute float aS;varying float s;varying vec3 P,n,l;void main(){l=position;s=aS;vec4 w=instanceMatrix*vec4(position,1.);P=w.xyz;n=mat3(instanceMatrix)*normal;gl_Position=projectionMatrix*viewMatrix*w;}`,`varying float s;varying vec3 P,n,l;void main(){vec3 v=normalize(P-uCam),N=normalize(n);if(dot(N,v)>0.)N=-N;vec3 al,em=vec3(0.);${fs}gl_FragColor=vec4(al*(vec3(4.6,1.9,.85)*uLt*max(dot(N,uSun),0.)+vec3(.4,.42,.46))+haze(reflect(v,N))*.2+em,0.);}`,own?{uniforms:own}:{}),n);m.frustumCulled=false;m.count=0;to.add(m);return m};
const rocketG=new THREE.CylinderGeometry(.34,.34,2.4,8).toNonIndexed(),tip=new THREE.ConeGeometry(.34,.9,8).toNonIndexed();tip.translate(0,1.65,0);
{const a=rocketG.attributes.position.array,b=tip.attributes.position.array;const m=new Float32Array(a.length+b.length);m.set(a);m.set(b,a.length);rocketG.setAttribute('position',new THREE.BufferAttribute(m,3));rocketG.deleteAttribute('uv');rocketG.computeVertexNormals()}
const rocketM=solid(rocketG,90,`al=l.y>1.2?vec3(.86,.08,.02):vec3(.75,.72,.68);if(abs(l.y+.7)<.15)al=vec3(.03);`);
// a tile lies on a plate of the shell of the Unyielding (see scute). l: on the left, m: on the right
const tileG=(e,n)=>{const P=[],A=[];scute(e,SCUTES[n],.20,.17,.97,(a,b,c,s)=>{P.push(...a,...b,...c);A.push(s,s,s)});const g=geo({position:[P,3],aS:[A,1]});g.computeVertexNormals();return g};
// one mesh for every tile
const shellTiles=(n,own,to)=>Object.fromEntries([['l',-1],['m',1]].map(([k,e])=>[k,SCUTES.map((_,b)=>solid(tileG(e,b),n,`vec3 g=railGlow(${e}.);g/=max(g.r,max(g.g,g.b));al=g*.42+.02;em=g*.10;if(s>1.5){al*=.3;em*=.2;}else if(s>.5)em=railGlow(${e}.)*1.5;`,own,to))])),shellM=shellTiles(16);
const startTiles=M=>{for(const k in M)for(const m of M[k])m.count=0},endTiles=M=>{for(const k in M)for(const m of M[k])m.instanceMatrix.needsUpdate=true};
// a tile in the matrix of the ship. t: 0 at the rail it comes from, 1 in its place
const tileAt=(M,spot,t,pos,x,y,fw,from)=>{const m=M[spot%5];if(m.count>=16)return;const q=t*t,s=(1-t)*5,p=t<1?from.clone().lerp(pos,q):pos,b=fw.clone().negate(),X=x.clone().multiplyScalar(Math.cos(s)).addScaledVector(y,Math.sin(s)),Y=V().crossVectors(b,X);put3(m,m.count++,p,X,Y,b,mix(.45,1,q))};
// the same tile coming off: it tips up at its front, slides off sideways and stays behind, while it tumbles and gets smaller. loose: how far it already rattles on the shell, 0 to 1. t: seconds since it came off
const tileOff=(M,k,spot,t,loose,pos,x,y,fw)=>{const m=M[k][spot%5];if(m.count>=16)return;const e=k=='l'?-1:1,c=SCUTES[spot%5],n=c.length,[cx,cy,cz]=carapace(e,c.reduce((a,q)=>a+q[0],0)/n,c.reduce((a,q)=>a+q[1],0)/n,.2),
 a=loose*(.07+.025*Math.sin(time*41+spot*2))+t*2.4+t*t*3,s=e*(t*1.6+t*t*2.5),b=fw.clone().negate(),
 X=x.clone().multiplyScalar(Math.cos(s)).addScaledVector(y,-Math.sin(s)),Y0=y.clone().multiplyScalar(Math.cos(s)).addScaledVector(x,Math.sin(s)),Y=Y0.clone().multiplyScalar(Math.cos(a)).addScaledVector(b,Math.sin(a)),Z=V().crossVectors(X,Y),g=1-ss(.38,.9,t),
 p=pos.clone().addScaledVector(x,cx+e*(t*1.4+t*t*3.8)).addScaledVector(y,cy+loose*.07+t*1.6-t*t*2.6).addScaledVector(b,cz+t+t*t*9.5).addScaledVector(X,-cx*g).addScaledVector(Y,-cy*g).addScaledVector(Z,-cz*g);put3(m,m.count++,p,X,Y,Z,g)};
let nR=0,nM=0;const M4=new THREE.Matrix4(),put3=(m,i,p,x,y,z,k=1)=>{M4.makeBasis(x.clone().multiplyScalar(k),y.clone().multiplyScalar(k),z.clone().multiplyScalar(k)).setPosition(p);m.setMatrixAt(i,M4)};

