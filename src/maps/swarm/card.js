{name:'Swarm',c:['#ffb01e','#6fd6ff'],w:1.05,lw:.15,taper:.34,cam:{e:[0,0,-20],yaw:0,pitch:0,f:150,cx:70,cy:82},crop:6,in:.10,
 // what the racer sees: the road winds down the pit, further and further away, into the jaws of the antlion
 road:road(spline([[-1.5,-10.4,0],[-.6,-8.6,0],[2.8,-7.2,0],[4.3,-5.6,0],[2.4,-4.2,0],[-1.7,-3.6,0],[-3.1,-2.4,0],[-1.6,-1.2,0],[1.1,-.8,0],[1.9,.2,0],[.7,1.1,0],[0,2.1,0],[0,3.6,0]],12),t=>[-t[1],t[0],0],240),head:t=>{const k=t%1.8/.95;return[k*.32+k*k*.72,.3]},rush:true,
 back(g){const G=g.createLinearGradient(0,0,0,196);G.addColorStop(0,'#9c5616');G.addColorStop(1,'#4a2406');g.fillStyle=G;g.fillRect(0,0,140,196);
  [[104,92,'#7e4410'],[84,74,'#63340b'],[65,57,'#472307'],[47,41,'#2c1405'],[30,25,'#120702']].forEach(([a,b,c],i)=>{g.beginPath();g.ellipse(70,82-i*5,a,b,0,0,TAU);g.fillStyle=c;g.fill()})},
 front(g,t){const o=.04+.09*sin(t*1.1);g.translate(70,46);g.scale(.88,-.88);g.translate(-70,-160);
  shape(g,[[48,182],[40,200],[46,216],[70,222],[94,216],[100,200],[92,182]],true);ink(g,170,222,'#5a2a0c','#a05a1a');
  for(const m of[-1,1]){g.save();g.translate(70+m*17,160);g.rotate(m*o);g.scale(m,1);shape(g,[[-8,6],[14,2],[31,-16],[36,-40],[27,-62],[8,-76],[17,-58],[19,-46],[8,-50],[19,-36],[18,-26],[7,-28],[14,-16],[4,-10],[-8,-6]]);ink(g,-76,6,'#ffc05a','#8a360a');g.restore()}
  shape(g,[[44,190],[37,172],[46,157],[70,151],[94,157],[103,172],[96,190],[70,194],[44,190]],true);ink(g,150,194,'#a8541a','#5a260a');for(const m of[-1,1]){g.beginPath();g.ellipse(70+m*23,166,2.6,3.8,m*-.7,0,TAU);g.fillStyle='#ffe09a';g.fill()}}},
