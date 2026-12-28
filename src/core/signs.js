/* The map signs. Each one is one simple solid shape for the theme of the map, and a small piece of its road in 3D: two light strips with a ship that races along them. Only the sign you point at or have chosen is lit and moves */
const SIGNS=(()=>{
 const {sin,cos,exp,hypot,min,max,PI}=Math,TAU=PI*2,add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],hat=a=>{const l=hypot(...a)||1;return a.map(x=>x/l)},cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],step=(a,b,x)=>{const t=min(1,max(0,(x-a)/(b-a)));return t*t*(3-2*t)};
 // evenly spaced points along a line; side(tangent, position along it) tells which way the road is wide
 const road=(pts,side,n=170)=>{const L=[0];for(let i=1;i<pts.length;i++)L.push(L[i-1]+hypot(...add(pts[i],pts[i-1],-1)));const T=L[L.length-1],o=[];let j=0;for(let i=0;i<=n;i++){const d=T*i/n;while(j<L.length-2&&L[j+1]<d)j++;const k=(d-L[j])/(L[j+1]-L[j]||1);o.push(add(pts[j],add(pts[j+1],pts[j],-1),k))}
  return o.map((p,i)=>{const t=hat(add(o[min(n,i+1)],o[max(0,i-1)],-1));return{p,u:i/n,r:hat(side(t,i/n,p))}})};
 const spline=(c,m=16)=>{const o=[];for(let i=0;i<c.length-1;i++){const a=c[i-1]||c[i],b=c[i],d=c[i+1],e=c[i+2]||d;for(let j=0;j<m;j++){const t=j/m,t2=t*t,t3=t2*t;o.push([0,1,2].map(k=>.5*(2*b[k]+(d[k]-a[k])*t+(2*a[k]-5*b[k]+4*d[k]-e[k])*t2+(3*b[k]-a[k]-3*d[k]+e[k])*t3)))}}o.push(c[c.length-1]);return o};
 const seq=(n,f)=>[...Array(n+1)].map((_,i)=>f(i/n)),flat=t=>cross(t,[0,1,0]);
 // solid shapes: p is a list of points, smooth rounds it off
 const shape=(g,p,smooth)=>{const q=smooth?spline(p.map(a=>[a[0],a[1],0])):p;g.beginPath();q.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]))},ink=(g,y0,y1,a,b,k=1)=>{const G=g.createLinearGradient(0,y0,0,y1);G.addColorStop(0,a);G.addColorStop(1,b);const o=g.globalAlpha;g.globalAlpha=o*k;g.fillStyle=G;g.fill();g.globalAlpha=o};
 // an arm: thick at one end, a point at the other
 const arm=(g,p,a,b)=>{const c=spline(p.map(q=>[q[0],q[1],0])),l=[],r=[];c.forEach((q,i)=>{const u=c[i-1]||q,v=c[i+1]||q,x=v[0]-u[0],y=v[1]-u[1],h=hypot(x,y)||1,w=(a+(b-a)*i/(c.length-1))/2;l.push([q[0]-y/h*w,q[1]+x/h*w]);r.push([q[0]+y/h*w,q[1]-x/h*w])});shape(g,[...l,...r.reverse()])};
 const S=[
@maps card.js
 ];
 const rgb=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)),mixc=(c,k,b)=>'rgba('+c.map(x=>Math.round(x+(255-x)*k)).join()+','+b.toFixed(2)+')',C=S.map(s=>s.c.map(rgb)),TINT=S.map(s=>rgb(s.tint||s.c[1]));
 const buf=[3,6,12,24].map(()=>document.createElement('canvas')),bloom=(cv,k)=>{const g=cv.getContext('2d');let from=cv;buf.forEach((b,i)=>{const w=max(2,Math.ceil(cv.width/(3*2**i))),h=max(2,Math.ceil(cv.height/(3*2**i)));if(b.width!=w||b.height!=h){b.width=w;b.height=h}const x=b.getContext('2d');x.globalCompositeOperation='copy';x.globalAlpha=1;x.drawImage(from,0,0,w,h);from=b});
  for(let i=buf.length-1;i>0;i--){const x=buf[i-1].getContext('2d');x.globalCompositeOperation='lighter';x.globalAlpha=.6;x.drawImage(buf[i],0,0,buf[i-1].width,buf[i-1].height)}g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='lighter';g.globalAlpha=k;g.drawImage(buf[0],0,0,cv.width,cv.height);g.globalAlpha=1;g.globalCompositeOperation='source-over'};
 // draws sign k at time t; go: only this part of the road is lit, with the ship at the end of it; lit goes from 0, a sign that is off, to 1. box: which part of the 140 by 196 drawing the canvas shows
 function draw(cv,k,t,lit,box,name=true,go){const s=S[k],g=cv.getContext('2d'),z=cv.width/box[2],c=s.cam,on=1;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,cv.width,cv.height);g.setTransform(z,0,0,z,-box[0]*z,-box[1]*z);g.lineCap=g.lineJoin='round';
  const q=(col,w,b)=>{g.strokeStyle=mixc(rgb(col),.10*lit,on*b);g.lineWidth=w;g.stroke()};  const col=TINT[k],px=1/z,o=px/2,e=15,edge=(m=0)=>{if(!name){g.beginPath();g.rect(box[0],box[1],box[2],box[3]);return}g.beginPath();g.moveTo(o,o);g.lineTo(140-e,o);g.lineTo(140-o,e);g.lineTo(140-o,196-o);g.lineTo(e,196-o);g.lineTo(o,196-e);g.closePath()},line=()=>{edge();g.lineJoin='miter';g.lineWidth=px*(lit>.5?2:1);g.strokeStyle=mixc(col,.15*lit,.8+.2*lit);g.stroke();g.lineJoin='round'};if(name){edge();g.fillStyle='rgba(9,5,8,.9)';g.fill()}
  // scenery stays inside the box, but the squid may stick out
  const part=(f,free)=>{if(!f)return;g.save();if(!free){edge(1);g.clip()}f.call(s,g,t,lit);g.restore()};part(s.back);const under=()=>{if(!name)return;g.save();edge();g.clip();const D=g.createLinearGradient(0,148,0,196);D.addColorStop(0,'rgba(9,5,8,0)');D.addColorStop(.5,'rgba(9,5,8,.8)');D.addColorStop(1,'rgba(9,5,8,.9)');g.fillStyle=D;g.fillRect(0,148,140,48);g.restore();line()};if(!s.mid&&!s.front)under();else if(s.front&&k==3)under();
  const cy=cos(c.yaw),sy=sin(c.yaw),cp=cos(c.pitch),sp=sin(c.pitch),see=p=>{const x=p[0]-c.e[0],y=p[1]-c.e[1],w=p[2]-c.e[2],X=x*cy+w*sy,Z=-x*sy+w*cy,Y=y*cp+Z*sp,D=max(.5,Z*cp-y*sp);return[c.cx+c.f*X/D,c.cy-c.f*Y/D,c.f/D]};
  const R=s.make?s.make(t*1):s.road,n=R.length-1,h=go===undefined?s.head(t):[go,...s.head(t).slice(1)],upto=u=>go===undefined?1:.09+.91*step(go+.012,go-.012,u),A=R.map(o=>{const w=s.w*(s.taper?1-(1-s.taper)*o.u:1);return[see(add(o.p,o.r,-w)),see(add(o.p,o.r,w))]});
  const flash=u=>{const d=(h[0]-u)*(h[2]||1);return d>=0?exp(-d/h[1]):exp(-((d*70)**2))};
  const F=R.map(o=>flash(o.u)*lit*(s.out?step(1,1-s.out*.7,o.u):1)*(s.in?step(0,s.in,o.u):1)*upto(o.u)),B=R.map(o=>(s.dim?s.dim(o.u):1)*(s.in?step(0,s.in,o.u):1)*(s.out?step(1,1-s.out,o.u):1)*on*upto(o.u));
  // the road: dark, so that it stands out from what is behind it, and lit where the ship has just been
  const strips=side=>{const at=i=>!s.hide||(s.hide(R[i].p)?0:1)===side;
   const fill=(val,col)=>{let key=-1;const end=()=>{if(key>0){g.fillStyle=`rgba(${col},${key.toFixed(2)})`;g.fill()}};for(let i=0;i<n;i++){const v=at(i)?Math.round(val(i)*16)/16:0;if(v!==key){end();key=v;g.beginPath()}if(!v)continue;const a=A[i],b=A[i+1],p=[a[0],a[1],b[1],b[0]];if((p[2][0]-p[0][0])*(p[3][1]-p[1][1])<(p[2][1]-p[0][1])*(p[3][0]-p[1][0]))p.reverse();p.forEach((c,i)=>g[i?'lineTo':'moveTo'](c[0],c[1]));g.closePath()}end()};
   fill(i=>.75*min(1,B[i]*1.6),'10,5,9');fill(i=>.45*F[i],col.join());
   // in strokes as long as possible: a new one only starts where the brightness or the width changes, so there are no seams
   for(const j of[0,1]){let key='',open=false;for(let i=0;i<n;i++){if(!at(i)){if(open)g.stroke();open=false;key='';continue}const a=A[i][j],b=A[i+1][j],f=F[i],w=min(4.6,max(1,s.lw*a[2]*(s.taper?1-.55*R[i].u:1)))*(1+.3*f),W=Math.round(w*5)/5,M=Math.round(min(1,.08*lit+.45*f)*14)/14,P=Math.round(min(1,B[i]*.85+f)*18)/18,now=W+'|'+M+'|'+P;
    if(now!==key){if(open)g.stroke();key=now;open=true;g.lineCap=P>.95?'round':'butt';g.lineWidth=W;g.strokeStyle=mixc(C[k][j],M,P);g.beginPath();g.moveTo(a[0],a[1])}g.lineTo(b[0],b[1])}if(open)g.stroke()}
   // the ship: a small arrow that lies on the road
   if(lit>.02&&h[0]>0&&h[0]<1){const x=h[0]*n,i=min(n-1,x|0),q=R[i];if(at(i)){const d=(h[2]||1),T=hat(add(R[i+1].p,q.p,-1)),p=add(q.p,add(R[i+1].p,q.p,-1),x-i),w=s.w*(s.taper?max(.45,1-(1-s.taper)*q.u):1),v=lit*(s.out?step(1,1-s.out,h[0]):1)*(s.in?step(0,s.in,h[0]):1),V=[[1.9,0],[-1.1,.8],[-.6,0],[-1.1,-.8]].map(([a,b])=>see(add(add(p,T,a*w*d),q.r,b*w)));g.beginPath();V.forEach((a,i)=>g[i?'lineTo':'moveTo'](a[0],a[1]));g.closePath();g.fillStyle=`rgba(255,250,240,${v.toFixed(2)})`;g.fill()}}};
  if(s.hide)strips(0);if(s.mid){part(s.mid);under()}strips(1);
  if(s.front){part(s.front,s.free);if(!s.free)under()}
  if(lit<1){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(9,5,8,${(.44*(1-lit)).toFixed(3)})`;g.fillRect(box[0],box[1],box[2],box[3]);g.globalCompositeOperation='source-over'}
  bloom(cv,.08+.17*lit);
  if(name){g.setTransform(z,0,0,z,-box[0]*z,-box[1]*z);const col=TINT[k];g.font='italic 800 27px "Saira Condensed","Arial Narrow",sans-serif';g.textAlign='center';g.lineWidth=1;g.shadowColor=`rgba(${col.join()},${.7*lit})`;g.shadowBlur=3.5*z*lit;g.fillStyle=mixc(col,.1,.30+.25*lit);g.fillText(s.name,70,184);g.strokeStyle=mixc(col,.12+.68*lit,.85+.15*lit);g.strokeText(s.name,70,184);g.shadowBlur=0}}
 return{draw,crop:S.map(s=>s.crop),rush:S.map(s=>!!s.rush)}})();
