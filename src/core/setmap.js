let up=null;function setMap(k){if(!MAPS[k])k=0;D?.leave?.();U.uTw.value.set(-1,-1);const w=WORLDS[k];for(const o of WORLDS)if(o)for(const m of o.made)m.visible=false;
 if(w){for(const m of w.made)m.visible=true;({D,L,G,F,SPIN,JUMPS,PADS,AIR,boxes,VOL}=w)}else{layTrack(k);made=[];U.LEN.value=L;raiseWorld();WORLDS[k]={D,L,G,F,SPIN,JUMPS,PADS,AIR,boxes,VOL,made};made=null}
 MAP=k;U.LEN.value=L;U.G.value=G;const o=D.look;SUN.set(...o.sun).normalize();o.h.forEach((c,i)=>U.uH.value[i].set(...c));U.uLt.value.set(...o.light);U.uAm.value.set(...o.amb);o.rails.forEach((c,i)=>U.uRG.value[i].set(...c));U.uGC.value.set(...o.gate);
 for(let i=0;i<NJ;i++){const j=JUMPS[i];U.uJ.value[i].set(...(j?[j.r0,j.a,j.e,j.ng]:[-9,-9,-9,-9]))}U.uPad.value=[...PADS];if(VOL?.side)U.uTw.value.set(VOL.side[0]-40,VOL.side[1]+40);nBox();for(const m of SHARED)dress(m,D);if(up)up(k);if(!w)warm=WORLDS[k]}
let mapPick=0;try{mapPick=+(localStorage.getItem('overheat-map')??0)}catch(_){ }if(!MAPS[mapPick])mapPick=0;setMap(mapPick);

