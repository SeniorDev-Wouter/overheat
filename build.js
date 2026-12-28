// node build.js [out.html]   joins everything in src into one page (index.html)
// src/page.html is the frame: "@include file" puts a file there. "@maps file" does that for every map in src/maps/list.txt, in that order.
const fs=require('fs'),path=require('path'),src=path.join(__dirname,'src'),read=f=>fs.readFileSync(path.join(src,f),'utf8').replace(/\n$/,'');
const list=fs.existsSync(path.join(src,'maps/list.txt'))?read('maps/list.txt').split('\n').filter(l=>l&&l[0]!='#'):[];
const join=t=>t.split('\n').flatMap(l=>{let m;if(m=l.match(/^@include (.+)$/))return[join(read(m[1]))];if(m=l.match(/^@maps (.+)$/))return list.map(k=>join(read(`maps/${k}/${m[1]}`)));return[l]}).join('\n');
fs.writeFileSync(process.argv[2]||path.join(__dirname,'index.html'),join(read('page.html'))+'\n');
