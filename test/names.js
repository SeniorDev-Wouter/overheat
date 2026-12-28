// Finds names in the game that are used but do not exist: node --expose-internals test/names.js page.html
const acorn=require('internal/deps/acorn/acorn/dist/acorn'),fs=require('fs');
const page=fs.readFileSync(process.argv[2],'utf8'),known=new Set([...Object.getOwnPropertyNames(globalThis),...'THREE Peer window document localStorage location history navigator addEventListener innerWidth innerHeight devicePixelRatio requestAnimationFrame matchMedia Path2D OffscreenCanvas AudioContext webkitAudioContext OfflineAudioContext Image FileReader KeyboardEvent MouseEvent HTMLCanvasElement getComputedStyle removeEventListener getSelection arguments undefined claude'.split(' ')]);
let bad=0;
function check(tree,first){
 const names=(p,o)=>{if(!p)return;if(p.type=='Identifier')o.add(p.name);else if(p.type=='ObjectPattern')p.properties.forEach(q=>names(q.value||q.argument,o));else if(p.type=='ArrayPattern')p.elements.forEach(q=>names(q,o));else if(p.type=='AssignmentPattern')names(p.left,o);else if(p.type=='RestElement')names(p.argument,o)};
 const kids=n=>Object.entries(n).flatMap(([k,v])=>k=='loc'?[]:Array.isArray(v)?v.filter(x=>x&&x.type):v&&v.type?[v]:[]);
 const collect=(n,o)=>{for(const c of kids(n)){if(c.type=='VariableDeclaration')c.declarations.forEach(d=>names(d.id,o));if(c.type=='FunctionDeclaration'||c.type=='ClassDeclaration'){o.add(c.id.name)}}};
 const vars=(n,o)=>{for(const c of kids(n)){if(/Function/.test(c.type))continue;if(c.type=='VariableDeclaration'&&c.kind=='var')c.declarations.forEach(d=>names(d.id,o));vars(c,o)}};
 const go=(n,s)=>{
  if(n.type=='Identifier'){if(!s.some(o=>o.has(n.name))&&!known.has(n.name)){bad++;console.log('unknown name '+n.name+' on line '+(n.loc.start.line+first))}return}
  if(/Function/.test(n.type)){const o=new Set();n.params.forEach(p=>names(p,o));if(n.id)o.add(n.id.name);vars(n.body,o);s=[o,...s]}
  else if(/^(Program|BlockStatement|For|SwitchStatement|SwitchCase|CatchClause)/.test(n.type)){const o=new Set();collect(n,o);if(n.type=='Program')vars(n,o);if(n.param)names(n.param,o);s=[o,...s]}
  if(n.type=='MemberExpression'){go(n.object,s);if(n.computed)go(n.property,s);return}
  if(n.type=='Property'||n.type=='MethodDefinition'||n.type=='PropertyDefinition'){if(n.computed)go(n.key,s);if(n.value)go(n.value,s);return}
  if(/^(Labeled|Break|Continue)Statement$/.test(n.type)){if(n.body)go(n.body,s);return}
  kids(n).forEach(c=>go(c,s))};
 const o=new Set();collect(tree,o);o.forEach(n=>known.add(n)); // scripts further down see the names of this one
 go(tree,[]);
}
for(const m of page.matchAll(/<script>([\s\S]*?)<\/script>/g)){const tree=acorn.parse(m[1],{ecmaVersion:'latest',locations:true,sourceType:'script'});check(tree,page.slice(0,m.index).split('\n').length-1)}
process.exit(bad?1:0);
