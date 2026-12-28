{name:'Abyss',free:true,c:['#16e0c8','#ff4f8e'],w:1.7,lw:.2,cam:{e:[0,5.6,0],yaw:0,pitch:.10,f:112,cx:70,cy:112},crop:26,out:.10,
 // the road winds over the sea floor, underneath the squid
 road:road(spline([[-4,0,150],[-9,0,100],[-9,0,72],[2,0,50],[11,0,38],[9,0,31],[-4,0,25],[-7.4,0,20.5],[-5,0,17],[.6,0,13.6],[2.2,0,11],[1.6,0,8.4]]),flat,220),
 head:t=>{const k=t%3/2.1;return[k*.8+k*k*.25,.2]},
 back(g){const G=g.createLinearGradient(0,0,0,110);G.addColorStop(0,'#0c5563');G.addColorStop(1,'#052029');g.fillStyle=G;g.fillRect(0,0,140,196);
  shape(g,[[0,84],[9,82],[13,70],[19,70],[23,86],[34,95],[52,99],[88,99],[104,94],[113,80],[116,62],[123,62],[127,78],[140,86],[140,120],[0,120]]);ink(g,62,104,'#062731','#041820');g.fillStyle='#03131a';g.fillRect(0,101,140,95)},
 // a giant squid: a long slim body with small fins, large eyes, eight arms and two far longer tentacles with a club at the end
 front(g,t){g.translate(70,1.6*sin(t*1.1));const w=(i,j)=>sin(t*1.1-j*.8+i*1.3)*j,E=(x,y,a,b,r,c)=>{g.beginPath();g.ellipse(x,y,a,b,r,0,TAU);g.fillStyle=c;g.fill()};
  for(const m of[-1,1]){const p=[[3,48],[13,64],[27,80],[41,95],[42,112],[47,124]].map(([x,y],j)=>[m*x+w(m,j),y+w(m+2,j)*.3]),[u,v]=p.slice(-2);arm(g,p,3,1.8);ink(g,48,126,'#c02a44','#7c1838');E(v[0],v[1],8,2.7,Math.atan2(v[1]-u[1],v[0]-u[0]),'#a8223f')}
  [[[2,48],[4,62],[2,76],[6,90],[4,103]],[[4,48],[10,60],[11,75],[17,88],[15,100]],[[5,47],[16,55],[20,69],[27,81],[26,94]],[[6,46],[20,48],[30,58],[36,70],[35,83]]].forEach((p,i)=>{for(const m of[-1,1]){arm(g,p.map(([x,y],j)=>[m*x+w(i+m*2,j),y+w(i+2,j)*.4]),6.4,.9);ink(g,42,104,i%2?'#c42a46':'#9a1c3a',i%2?'#5a1030':'#3a0a20')}});
  for(const m of[-1,1]){shape(g,[[0,-45],[m*6,-38],[m*15,-24],[m*13,-17],[m*5,-9],[0,-9]]);ink(g,-45,-9,'#a01c3c','#6a1230')}
  shape(g,[[0,-47],[-4,-38],[-8,-20],[-10.5,2],[-10.5,20],[-8.5,33],[0,36],[8.5,33],[10.5,20],[10.5,2],[8,-20],[4,-38],[0,-47]],true);ink(g,-47,36,'#ee4a56','#94183a');
  shape(g,[[-7,32],[-9.5,40],[-7,49],[0,53],[7,49],[9.5,40],[7,32],[0,30],[-7,32]],true);ink(g,30,54,'#c62c48','#8a1836');
  for(const m of[-1,1]){E(m*7,41,3.3,3.7,m*.2,'#ffb84a');E(m*7.1,41.1,2.8,3.2,m*.2,'#12030a');E(m*6.3,40,.6,.8,0,'#ffd98a')}}},
