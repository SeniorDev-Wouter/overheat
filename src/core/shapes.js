/* Everything that lives in Abyss. Shapes are collected as points with a colour and two extras: how much they glow and how far they sway */
function shape(){const p=[],c=[],ix=[];const B={p,c,ix,v(x,y,z,k){p.push(x,y,z);c.push(...k);return p.length/3-1},
 // a tube through points [x,y,z] with a radius per point; col(w,a) gives [r,g,b,glow,sway]
 tube(P,R,seg,col,squash=1){let last=null;const b=p.length/3;P.forEach((q,i)=>{const t=V(...P[Math.min(i+1,P.length-1)]).sub(V(...P[Math.max(i-1,0)])).normalize();let r=last?last.clone().addScaledVector(t,-last.dot(t)):V().crossVectors(t,Math.abs(t.y)>.9?V(1,0,0):V(0,1,0));r.normalize();last=r;const u=V().crossVectors(r,t);for(let j=0;j<=seg;j++){const a=j%seg/seg*6.28318,x=Math.cos(a)*R[i],y=Math.sin(a)*R[i]*squash;B.v(q[0]+r.x*x+u.x*y,q[1]+r.y*x+u.y*y,q[2]+r.z*x+u.z*y,col(i/(P.length-1),a))}
   if(i)for(let j=0;j<seg;j++){const a=b+(i-1)*(seg+1)+j,d=a+seg+1;ix.push(a,d,a+1,a+1,d,d+1)}})},
 ball(x,y,z,rx,ry,rz,n,col){const b=p.length/3,m=n*2;for(let i=0;i<=n;i++)for(let j=0;j<=m;j++){const a=i/n*Math.PI,e=j/m*6.28318,X=Math.sin(a)*Math.cos(e),Y=Math.cos(a),Z=Math.sin(a)*Math.sin(e);B.v(x+X*rx,y+Y*ry,z+Z*rz,col(X,Y,Z));if(i&&j){const k=b+i*(m+1)+j;ix.push(k-m-2,k-1,k-m-1,k-m-1,k-1,k)}}},
 geo(inst){const g=inst?new THREE.InstancedBufferGeometry():new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('aC',new THREE.Float32BufferAttribute(c.filter((_,i)=>i%5<3),3));g.setAttribute('aX',new THREE.Float32BufferAttribute(c.filter((_,i)=>i%5>2),2));g.setIndex(ix);g.computeVertexNormals();
  if(inst){g.setAttribute('iA',new THREE.InstancedBufferAttribute(new Float32Array(inst.flatMap(q=>q.slice(0,4))),4));g.setAttribute('iB',new THREE.InstancedBufferAttribute(new Float32Array(inst.flatMap(q=>q.slice(4,8))),4));g.setAttribute('iC',new THREE.InstancedBufferAttribute(new Float32Array(inst.flatMap(q=>q.slice(8,11))),3));g.instanceCount=inst.length}return g}};return B}
// iA: place and size. iB: angle or speed, circle size, phase, kind (0 stands still, 1 swims in circles, 2 floats like a jellyfish). iC: colour
const PROPV=`attribute vec3 aC,iC;attribute vec2 aX;attribute vec4 iA,iB;varying vec3 P,n,al;varying float gl,ph;uniform float uTime;
void main(){vec3 l=position*iA.w,m=normal;float a=iB.x,t=uTime;ph=iB.z;vec3 o=iA.xyz;
 if(iB.w>.5&&iB.w<1.5){float q=t*iB.x+iB.z;l.x+=sin(t*11.+iB.z*9.+position.z*1.6)*.16*iA.w*(position.z-.4);o+=vec3(cos(q)*iB.y,sin(q*2.3+iB.z)*4.,sin(q)*iB.y);a=-q+(iB.x<0.?3.14159:0.);}
 else if(iB.w>1.5){float k=sin(t*1.7+iB.z*7.);l.xz*=1.+.16*k*step(-.2,position.y);o.y+=sin(t*.5+iB.z*5.)*9.+k*2.;l.x+=sin(t*1.3+position.y*.5+iB.z)*aX.y*iA.w;}
 else{float w=aX.y*iA.w;l.x+=sin(t*1.5+iB.z*6.+o.x*.03+l.y*.12)*w;l.z+=cos(t*1.2+iB.z*4.+o.z*.03+l.y*.10)*w*.7;}
 float c=cos(a),s=sin(a);l.xz=vec2(c*l.x+s*l.z,-s*l.x+c*l.z);m.xz=vec2(c*m.x+s*m.z,-s*m.x+c*m.z);P=o+l;n=m;al=aC*mix(vec3(1.),iC,step(0.,aX.x)*step(aX.x,1.5));gl=aX.x;gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);}`,
PROPF=`//@glowing
varying vec3 P,n,al;varying float gl,ph;void main(){vec3 v=P-uCam;float t=length(v);v/=t;vec3 m=normalize(n);if(dot(m,v)>0.)m=-m;float ro=vn(P.xz*.55+P.y*.35)*.6+vn(P.xy*1.7+P.z*1.3)*.4;vec3 c=lit(al*(.45+1.1*ro),m,P,v,t);c+=al*gl*glowing()*(.75+.25*sin(uTime*1.6+ph*20.));gl_FragColor=vec4(fog(c,v,t),1.);}`;
const vnoise=(x,y)=>{const h=(a,b)=>{const n=Math.sin(a*127.1+b*311.7)*43758.5453;return n-Math.floor(n)},i=Math.floor(x),j=Math.floor(y);let a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return mix(mix(h(i,j),h(i+1,j),a),mix(h(i,j+1),h(i+1,j+1),a),b)};
const mixc=(a,b,w)=>a.map((v,i)=>mix(v,b[i],w));
