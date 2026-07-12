// This is the original application logic, extracted unmodified from the
// single-file version except for this wrapping function. It now runs after
// data-loader.js has fetched N/E/C/PF/CAT/DEFS and assigned them as globals,
// instead of running synchronously at parse time against inline data.
function initApp() {
const W=window.innerWidth,H=window.innerHeight;
const SIZE_MIN=Math.min(...N.map(n=>n.s));
const nodes=N.map(n=>{const cp=catPos[n.c]||{tx:0,ty:0};const bx=W/2+cp.tx*W*0.55,by=H/2+cp.ty*H*0.55;const exagSize=SIZE_MIN+(n.s-SIZE_MIN)*2;return{id:n.i,label:n.l,cat:n.c,size:exagSize,x:bx+(Math.random()-0.5)*180,y:by+(Math.random()-0.5)*180};});
const edges=E.map(e=>({source:e.s,target:e.t,w:e.w,x:e.x||'',bi:e.bi||false}));
const nm={};nodes.forEach(n=>nm[n.id]=n);


const aO={},aI={},aB={};
nodes.forEach(n=>{aO[n.id]=[];aI[n.id]=[];aB[n.id]=[];});
E.forEach(e=>{if(aO[e.s])aO[e.s].push(e.t);if(aI[e.t])aI[e.t].push(e.s);if(aB[e.s])aB[e.s].push(e.t);if(aB[e.t])aB[e.t].push(e.s);if(e.bi){if(aO[e.t])aO[e.t].push(e.s);if(aI[e.s])aI[e.s].push(e.t);}});
const edgeByPair={};
E.forEach(e=>{edgeByPair[e.s+'>'+e.t]=e;if(e.bi)edgeByPair[e.t+'>'+e.s]=e;});
let selNode=null,maxD=1,dir='both',pfFrom=null,pfTo=null,curPath=null,allPaths=[],selPathIdx=-1,showAllRoutes=false;
let chainFilter='all';
const hidCat=new Set();
let showEdgePos=true,showEdgeNeg=true,showEdgeNeutral=true;
let showMHROOT=true,showMHSYS=true,showSX=true,showTXRX=true,showTXOTC=true,showTXSUPP=true;
function nodeVis(d){if(hidCat.has(d.cat))return false;const g=CAT[d.cat]?.g;if(g==='MHROOT'&&!showMHROOT)return false;if(g==='MHSYS'&&!showMHSYS)return false;if(g==='SX'&&!showSX)return false;if(g==='TXRX'&&!showTXRX)return false;if(g==='TXOTC'&&!showTXOTC)return false;if(g==='TXSUPP'&&!showTXSUPP)return false;return true;}
function edgeVis(e){const s=typeof e.source==='object'?e.source.id:e.source,t=typeof e.target==='object'?e.target.id:e.target;if(!nm[s]||!nm[t]||!nodeVis(nm[s])||!nodeVis(nm[t]))return false;const val=e.bi?'neutral':(e.x==='tx'?'pos':'neg');if(val==='pos')return showEdgePos;if(val==='neg')return showEdgeNeg;return showEdgeNeutral;}

const svg=d3.select('#canvas').attr('width',W).attr('height',H);
const defs=svg.append('defs');
defs.append('marker').attr('id','ar').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#9fa0a9');
DC.forEach((c,i)=>{defs.append('marker').attr('id',`ad${i}`).attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto').append('path').attr('d','M0,-4L10,0L0,4').attr('fill',c);});
defs.append('marker').attr('id','ap').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',8).attr('markerHeight',8).attr('orient','auto').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#3A86FF');
defs.append('marker').attr('id','atx').attr('viewBox','0 -5 10 10').attr('refX',18).attr('refY',0).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto').append('path').attr('d','M8,-5L8,5').attr('stroke','#4cae6e').attr('stroke-width',2).attr('fill','none');
defs.append('marker').attr('id','ar-s').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto-start-reverse').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#9fa0a9');
defs.append('marker').attr('id','atx-s').attr('viewBox','0 -5 10 10').attr('refX',18).attr('refY',0).attr('markerWidth',7).attr('markerHeight',7).attr('orient','auto-start-reverse').append('path').attr('d','M8,-5L8,5').attr('stroke','#4cae6e').attr('stroke-width',2).attr('fill','none');
defs.append('marker').attr('id','apos').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#4cae6e');
defs.append('marker').attr('id','aneg').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#d9645f');
defs.append('marker').attr('id','apos-s').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto-start-reverse').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#4cae6e');
defs.append('marker').attr('id','aneg-s').attr('viewBox','0 -5 10 10').attr('refX',20).attr('refY',0).attr('markerWidth',6).attr('markerHeight',6).attr('orient','auto-start-reverse').append('path').attr('d','M0,-4L10,0L0,4').attr('fill','#d9645f');
let gf=defs.append('filter').attr('id','gw');gf.append('feGaussianBlur').attr('stdDeviation','3').attr('result','cb');let fm=gf.append('feMerge');fm.append('feMergeNode').attr('in','cb');fm.append('feMergeNode').attr('in','SourceGraphic');
let gp=defs.append('filter').attr('id','gp');gp.append('feGaussianBlur').attr('stdDeviation','5').attr('result','cb');let fm2=gp.append('feMerge');fm2.append('feMergeNode').attr('in','cb');fm2.append('feMergeNode').attr('in','SourceGraphic');
const g=svg.append('g');
const platG=g.append('g').attr('class','plat-layer');
const zb=d3.zoom().scaleExtent([0.08,5]).on('zoom',e=>g.attr('transform',e.transform));
svg.call(zb);svg.call(zb.transform,d3.zoomIdentity.translate(W/2,H/2).scale(0.35).translate(-W/2,-H/2));
const sim=d3.forceSimulation(nodes).force('link',d3.forceLink(edges).id(d=>d.id).distance(d=>d.x==='tx'?140:115-d.w*10).strength(d=>d.x==='tx'?0.02:d.w*0.06)).force('charge',d3.forceManyBody().strength(-220)).force('center',d3.forceCenter(W/2,H/2)).force('collision',d3.forceCollide().radius(d=>d.size+14)).force('x',d3.forceX(W/2).strength(0.008)).force('y',d3.forceY(H/2).strength(0.008)).alphaDecay(0.01).velocityDecay(0.38);

// Clustering forces
let physCluster=0.06,physCohesion=0.006,physSpread=14,physCenterPull=0.008,physCharge=-220,physStick=0.38;
function clusterForce(){let ns;function force(alpha){const s=physCluster;for(const d of ns){const cp=catPos[d.cat];if(!cp)continue;const tx=W/2+cp.tx*W*0.55,ty=H/2+cp.ty*H*0.55;d.vx+=(tx-d.x)*s*alpha;d.vy+=(ty-d.y)*s*alpha;}}force.initialize=function(n){ns=n;};return force;}
sim.force('cluster',clusterForce());
function cohesionForce(){let ns;function force(alpha){const s=physCohesion;const cen={},cnt={};for(const d of ns){if(!cen[d.cat]){cen[d.cat]={x:0,y:0};cnt[d.cat]=0;}cen[d.cat].x+=d.x;cen[d.cat].y+=d.y;cnt[d.cat]++;}for(const k in cen){if(cnt[k]){cen[k].x/=cnt[k];cen[k].y/=cnt[k];}}for(const d of ns){const c=cen[d.cat];if(!c)continue;d.vx+=(c.x-d.x)*s*alpha;d.vy+=(c.y-d.y)*s*alpha;}}force.initialize=function(n){ns=n;};return force;}
sim.force('cohesion',cohesionForce());
// Platform pull: when platforms are toggled on, gently gather each platform's member
// nodes toward their own live centroid so the territory pops into a legible pocket
// without abandoning the underlying causal layout.
function platformForce(){let ns;function force(alpha){if(!activePF.size)return;const cen={};activePF.forEach(pid=>{let sx=0,sy=0,c=0;PF[pid].nodes.forEach(nid=>{const nd=nm[nid];if(nd&&nd.x!=null){sx+=nd.x;sy+=nd.y;c++;}});if(c)cen[pid]={x:sx/c,y:sy/c};});const s=0.05;for(const d of ns){const memberships=(nodeToPF[d.id]||[]).filter(p=>activePF.has(p));if(!memberships.length)continue;let tx=0,ty=0,c=0;memberships.forEach(pid=>{const ce=cen[pid];if(ce){tx+=ce.x;ty+=ce.y;c++;}});if(!c)continue;tx/=c;ty/=c;d.vx+=(tx-d.x)*s*alpha;d.vy+=(ty-d.y)*s*alpha;}}force.initialize=function(n){ns=n;};return force;}
sim.force('platform',platformForce());
// Platform repel: push nodes that are NOT members of an active platform out from
// inside that platform's territory, so the hull reads as a clean boundary rather
// than something outside nodes drift through.
function platformRepelForce(){let ns;function force(alpha){if(!activePF.size)return;const info={};activePF.forEach(pid=>{let sx=0,sy=0,c=0;const pts=[];PF[pid].nodes.forEach(nid=>{const nd=nm[nid];if(nd&&nd.x!=null){sx+=nd.x;sy+=nd.y;c++;pts.push(nd);}});if(!c)return;const cx=sx/c,cy=sy/c;let maxR=0;pts.forEach(p=>{const dx=p.x-cx,dy=p.y-cy;const r=Math.sqrt(dx*dx+dy*dy);if(r>maxR)maxR=r;});info[pid]={cx,cy,r:maxR+34};});const s=0.22;for(const d of ns){const memberships=new Set((nodeToPF[d.id]||[]).filter(p=>activePF.has(p)));activePF.forEach(pid=>{if(memberships.has(pid))return;const ip=info[pid];if(!ip)return;const dx=d.x-ip.cx,dy=d.y-ip.cy;const dist=Math.sqrt(dx*dx+dy*dy)||0.001;if(dist<ip.r){const pushPx=ip.r-dist;const ux=dx/dist,uy=dy/dist;d.vx+=ux*pushPx*s*alpha;d.vy+=uy*pushPx*s*alpha;}});}}force.initialize=function(n){ns=n;};return force;}
sim.force('platformRepel',platformRepelForce());

const link=g.append('g').selectAll('line').data(edges).join('line').attr('stroke',d=>valenceColor(d)).attr('stroke-width',d=>d.w*.65).attr('stroke-opacity',.35).attr('stroke-dasharray','none').attr('marker-end',d=>d.x==='tx'?'url(#atx)':'url(#ar)').attr('marker-start',msMarker);
function polyPoints(sides,r,rotDeg){const pts=[];for(let i=0;i<sides;i++){const a=(Math.PI*2*i/sides)+(rotDeg||0)*Math.PI/180;pts.push((r*Math.cos(a)).toFixed(2)+','+(r*Math.sin(a)).toFixed(2));}return pts.join(' ');}
function msMarker(d){return d.bi?(d.x==='tx'?'url(#atx-s)':'url(#ar-s)'):null;}
function valenceColor(d){return d.bi?'#a9aab3':(d.x==='tx'?'#4cae6e':'#d9645f');}
function valenceMarkerEnd(d){if(d.x==='tx')return 'url(#atx)';return d.bi?'url(#ar)':'url(#aneg)';}
const nodeG=g.append('g').selectAll('g').data(nodes).join('g').style('cursor','pointer').call(d3.drag().on('start',(e,d)=>{if(!e.active)sim.alphaTarget(.3).restart();d.fx=d.x;d.fy=d.y;}).on('drag',(e,d)=>{d.fx=e.x;d.fy=e.y;}).on('end',(e,d)=>{if(!e.active)sim.alphaTarget(0);d.fx=null;d.fy=null;}));
nodeG.append('circle').attr('class','dr').attr('r',d=>d.size+4).attr('fill','none').attr('stroke','transparent').attr('stroke-width',2.5).attr('stroke-opacity',0);
nodeG.each(function(d){
  const shape=CAT[d.cat].shape||'circle';
  const sel=d3.select(this);
  let el;
  if(shape==='square'){const s=d.size*0.82;el=sel.append('rect').attr('x',-s).attr('y',-s).attr('width',s*2).attr('height',s*2).attr('rx',2);}
  else if(shape==='triangle'){el=sel.append('polygon').attr('points',polyPoints(3,d.size*1.28,-90));}
  else if(shape==='octagon'){el=sel.append('polygon').attr('points',polyPoints(8,d.size*1.06,-90));}
  else{el=sel.append('circle').attr('r',d.size);}
  el.attr('class','nc').attr('fill',CAT[d.cat].cl).attr('fill-opacity',.2).attr('stroke',CAT[d.cat].cl).attr('stroke-width',1.5).attr('stroke-opacity',.7);
});
nodeG.each(function(d){const ls=d.label.split('\n');const el=d3.select(this);ls.forEach((l,i)=>{el.append('text').attr('text-anchor','middle').attr('dy',`${(i-(ls.length-1)/2)*10}px`).attr('fill','#2a2a30').attr('font-size',Math.max(6.5,Math.min(9.5,d.size*.5))+'px').attr('font-family',"'JetBrains Mono',monospace").attr('font-weight',d.size>20?'600':'400').attr('pointer-events','none').text(l);});});
sim.on('tick',()=>{link.attr('x1',d=>d.source.x).attr('y1',d=>d.source.y).attr('x2',d=>d.target.x).attr('y2',d=>d.target.y);nodeG.attr('transform',d=>`translate(${d.x},${d.y})`);if(activePF.size)updatePlatformHulls();});

function bfs(sid,depth,dr){const v=new Map();v.set(sid,0);let f=[sid];for(let d=1;d<=depth;d++){const nx=[];for(const nid of f){let nb=[];if(dr==='downstream')nb=aO[nid]||[];else if(dr==='upstream')nb=aI[nid]||[];else nb=aB[nid]||[];for(const n of nb){if(!v.has(n)&&nm[n]&&nodeVis(nm[n])){v.set(n,d);nx.push(n);}}}f=nx;}return v;}
// Signed BFS: composes edge valence hop-by-hop (therapeutic/green edges flip the running
// direction, causal/red and feedback/grey edges preserve it) so each reachable node and
// edge can be tagged as belonging to a net-positive (reduces the far end) or net-negative
// (increases the far end) chain from the selected node.
function bfsSigned(sid,depth,dr){
  const drugCats=new Set(['SH_TX_RX','SH_TX_OTC','SH_TX_SUPP']);
  const nodeSigns=new Map();nodeSigns.set(sid,new Set([1]));
  const edgeSigns={};
  const parent=new Map();parent.set(sid+':1',null);
  let frontier=[[sid,1]];
  const seen=new Set([sid+':1']);
  for(let d=1;d<=depth;d++){
    const next=[];
    for(const[nid,sign]of frontier){
      let nb=[];
      if(dr==='downstream')nb=aO[nid]||[];else if(dr==='upstream')nb=aI[nid]||[];else nb=aB[nid]||[];
      for(const n of nb){
        if(!nm[n]||!nodeVis(nm[n]))continue;
        if(dr==='downstream'&&n!==sid&&drugCats.has(nm[n].cat))continue;
        const edge=edgeByPair[nid+'>'+n]||edgeByPair[n+'>'+nid];
        if(!edge)continue;
        const newSign=sign*(edge.x==='tx'?-1:1);
        const ek=nid+'>'+n;
        (edgeSigns[ek]=edgeSigns[ek]||new Set()).add(newSign);
        if(!nodeSigns.has(n))nodeSigns.set(n,new Set());
        nodeSigns.get(n).add(newSign);
        const pk=n+':'+newSign;
        if(!seen.has(pk)){seen.add(pk);parent.set(pk,{prevKey:nid+':'+sign,edgeKey:ek});next.push([n,newSign]);}
      }
    }
    frontier=next;
  }
  return{nodeSigns,edgeSigns,parent};
}
function findAllPaths(fi,ti,maxP,maxL){maxP=maxP||10;maxL=maxL||8;const paths=[];
  function bfsEx(from,to,exN,exE){const v=new Set([from,...exN]),p={};let f=[from];while(f.length){const nx=[];for(const nid of f){for(const nb of(aO[nid]||[])){const ek=nid+'>'+nb;if(!v.has(nb)&&!exE.has(ek)&&nm[nb]&&nodeVis(nm[nb])){v.add(nb);p[nb]=nid;if(nb===to){const r=[to];let c=to;while(c!==from){c=p[c];r.unshift(c);}return r;}nx.push(nb);}}}f=nx;}return null;}
  const sp=bfsEx(fi,ti,[],new Set());if(!sp)return[];paths.push(sp);const cands=[];
  for(let k=1;k<maxP;k++){const prev=paths[k-1];for(let i=0;i<prev.length-1;i++){const spur=prev[i],root=prev.slice(0,i+1);const exE=new Set(),exN=[];
    for(const p of paths){if(p.length>i&&p.slice(0,i+1).join(',')==root.join(','))exE.add(p[i]+'>'+p[i+1]);}
    for(let j=0;j<i;j++)exN.push(root[j]);
    const sp2=bfsEx(spur,ti,exN,exE);if(sp2){const tot=[...root.slice(0,-1),...sp2];if(tot.length<=maxL){const key=tot.join(',');if(!paths.some(p=>p.join(',')==key)&&!cands.some(c=>c.join(',')==key))cands.push(tot);}}}
    if(!cands.length)break;cands.sort((a,b)=>a.length-b.length);paths.push(cands.shift());}
  return paths;}

function gl(id){const nid=typeof id==='object'?id.id:id;return nm[nid]?nm[nid].label.replace(/\n/g,' '):nid;}
function weightIcon(w){
  const rows=Math.max(1,Math.min(3,w));
  const ys=rows===1?[5]:(rows===2?[3.2,6.8]:[1.8,5,8.2]);
  const lines=ys.map(y=>`<line x1="1" y1="${y}" x2="13" y2="${y}" stroke="currentColor" stroke-width="1.4" stroke-dasharray="2,1.4" stroke-linecap="round"/>`).join('');
  return `<svg width="14" height="10" viewBox="0 0 14 10" style="vertical-align:middle;margin-right:4px;opacity:.7" title="Edge strength ${w}/3">${lines}</svg>`;
}
function eid(e){return{s:typeof e.source==='object'?e.source.id:e.source,t:typeof e.target==='object'?e.target.id:e.target};}
function rdl(show,depth){const el=document.getElementById('degree-legend');if(!show){el.style.display='none';return;}el.style.display='flex';el.innerHTML='';for(let i=0;i<=depth;i++){const it=document.createElement('div');it.className='degree-item';it.innerHTML=`<div class="degree-ring" style="border-color:${DC[i]};opacity:${i===0?1:Math.max(.3,1-i*.17)}"></div><span class="degree-label">${i===0?'Selected':i+'°'}</span>`;el.appendChild(it);}}

function render(){
  const si=document.getElementById('search-input');
  if(si&&document.activeElement!==si){si.value=selNode&&nm[selNode]?nm[selNode].label.replace(/\n/g,' '):'';}
  nodeG.select('.nc').attr('r',d=>d.size);
  nodeG.select('.dr').attr('r',d=>d.size+4);
  nodeG.each(function(d){d3.select(this).style('display',nodeVis(d)?null:'none');});
  link.each(function(e){d3.select(this).style('display',edgeVis(e)?null:'none');});
  if(activePF.size){renderPlatformMode();return;}
  platG.selectAll('*').remove();
  if((curPath&&curPath.length>1)||(showAllRoutes&&allPaths.length)){let ps,pe;
    if(showAllRoutes&&allPaths.length){ps=new Set();pe=new Set();allPaths.forEach(path=>{path.forEach(n=>ps.add(n));for(let i=0;i<path.length-1;i++)pe.add(path[i]+'→'+path[i+1]);});}
    else{ps=new Set(curPath);pe=new Set();for(let i=0;i<curPath.length-1;i++)pe.add(curPath[i]+'→'+curPath[i+1]);}
    nodeG.each(function(d){if(!nodeVis(d))return;const el=d3.select(this),on=ps.has(d.id);el.select('.nc').attr('fill-opacity',on?.5:.03).attr('stroke-opacity',on?1:.08).attr('filter',on?'url(#gp)':null).attr('stroke',on?'#3A86FF':CAT[d.cat].cl);el.select('.dr').attr('stroke',on?'#3A86FF':'transparent').attr('stroke-opacity',on?.5:0);el.selectAll('text').attr('fill-opacity',on?1:.08);});
    link.each(function(d){if(!edgeVis(d))return;const{s,t}=eid(d);const on=pe.has(s+'→'+t)||pe.has(t+'→'+s);d3.select(this).attr('stroke-opacity',on?.9:.03).attr('stroke',on?'#3A86FF':'#c6c7d0').attr('stroke-width',on?Math.max(d.w*1.5,2.5):d.w*.65).attr('stroke-dasharray','none').attr('marker-end',d.x==='tx'?'url(#atx)':(on?'url(#ap)':'url(#ar)')).attr('marker-start',msMarker);});
    rdl(false);document.getElementById('info-panel').style.display='none';return;}
  if(selNode){const dm=bfs(selNode,maxD,dir);
    const wantSign=chainFilter==='pos'?-1:(chainFilter==='neg'?1:null);
    const sig=wantSign!==null?bfsSigned(selNode,maxD,dir):null;
    let signVisibleNodes=null,qualifyingEdgeKeys=null;
    if(wantSign!==null){
      signVisibleNodes=new Set([selNode]);
      qualifyingEdgeKeys=new Set();
      for(const[nid,signs]of sig.nodeSigns){
        if(!signs.has(wantSign))continue;
        let pk=nid+':'+wantSign;
        if(!sig.parent.has(pk))continue;
        signVisibleNodes.add(nid);
        let guard=0;
        while(guard++<200){
          const p=sig.parent.get(pk);
          if(!p)break;
          qualifyingEdgeKeys.add(p.edgeKey);
          const[es,et]=p.edgeKey.split('>');
          signVisibleNodes.add(es);signVisibleNodes.add(et);
          pk=p.prevKey;
        }
      }
    }
    function passesFilter(nid){
      const dg=dm.get(nid);
      if(dg===undefined)return false;
      if(wantSign!==null)return signVisibleNodes.has(nid);
      return true;
    }
    nodeG.each(function(d){if(!nodeVis(d))return;const el=d3.select(this),dg=dm.get(d.id),sel=d.id===selNode;let vis=passesFilter(d.id);if(vis){const o=sel?.6:Math.max(.15,.5-dg*.08),so=sel?1:Math.max(.4,1-dg*.15),rc=DC[Math.min(dg,5)];el.select('.nc').attr('fill-opacity',o).attr('stroke-opacity',so).attr('filter',sel?'url(#gw)':null).attr('stroke',CAT[d.cat].cl);el.select('.dr').attr('stroke',rc).attr('stroke-opacity',sel?0:so*.8).attr('stroke-dasharray',dg>1?`${Math.max(2,6-dg)},${dg+1}`:'none');el.selectAll('text').attr('fill-opacity',Math.max(.4,1-dg*.15));}else{el.select('.nc').attr('fill-opacity',.03).attr('stroke-opacity',.08).attr('filter',null).attr('stroke',CAT[d.cat].cl);el.select('.dr').attr('stroke','transparent').attr('stroke-opacity',0);el.selectAll('text').attr('fill-opacity',.08);}});
    link.each(function(d){if(!edgeVis(d))return;const{s,t}=eid(d);let sh=false;if(wantSign!==null){sh=qualifyingEdgeKeys.has(s+'>'+t)||qualifyingEdgeKeys.has(t+'>'+s);}else{const sd=dm.get(s),td=dm.get(t);if(sd!==undefined&&td!==undefined){if(dir==='downstream')sh=sd<td;else if(dir==='upstream')sh=td<sd;else sh=Math.abs(sd-td)<=1;}}if(sh){const sd2=dm.get(s),td2=dm.get(t),md=(sd2!==undefined&&td2!==undefined)?Math.min(sd2,td2):0,eo=Math.max(.35,.85-md*.12);d3.select(this).attr('stroke-opacity',eo).attr('stroke',valenceColor(d)).attr('stroke-width',Math.max(d.w*.9,1.2)).attr('stroke-dasharray','none').attr('marker-end',valenceMarkerEnd(d)).attr('marker-start',msMarker);}else{d3.select(this).attr('stroke-opacity',.03).attr('stroke','#c6c7d0').attr('stroke-width',d.w*.65).attr('stroke-dasharray','none').attr('marker-end',d.x==='tx'?'url(#atx)':'url(#ar)').attr('marker-start',msMarker);}});
    rdl(true,maxD);showIP(selNode,dm);return;}
  rdl(false);document.getElementById('info-panel').style.display='none';
  nodeG.each(function(d){if(!nodeVis(d))return;const el=d3.select(this);el.select('.nc').attr('fill-opacity',.2).attr('stroke-opacity',.7).attr('filter',null).attr('stroke',CAT[d.cat].cl);el.select('.dr').attr('stroke','transparent').attr('stroke-opacity',0);el.selectAll('text').attr('fill-opacity',1);});
  link.each(function(d){if(!edgeVis(d))return;d3.select(this).attr('stroke-opacity',.35).attr('stroke',valenceColor(d)).attr('stroke-width',d.w*.65).attr('stroke-dasharray','none').attr('marker-end',valenceMarkerEnd(d)).attr('marker-start',msMarker);});
}

function tierRank(t){return t==='short'?0:(t==='long'?1:2);}
function renderPlatformMode(){
  const memberSet=new Set();
  activePF.forEach(pid=>PF[pid].nodes.forEach(nid=>memberSet.add(nid)));
  nodeG.each(function(d){
    if(!nodeVis(d))return;
    const el=d3.select(this);
    const core=(nodeToCore[d.id]||[]).filter(p=>activePF.has(p));
    const all=(nodeToPF[d.id]||[]).filter(p=>activePF.has(p));
    if(core.length){
      const bridge=core.length>1;
      const col=bridge?'#ffffff':PF[core[0]].color;
      const bestTier=core.map(p=>PF[p].tier).sort((a,b)=>tierRank(a)-tierRank(b))[0];
      const dash=bestTier==='short'?'none':(bestTier==='long'?'3,2':'1,3');
      const isDepr=bestTier==='deprioritized';
      el.select('.nc').attr('fill-opacity',isDepr?.35:.55).attr('stroke-opacity',isDepr?.7:1).attr('filter',isDepr?null:'url(#gw)').attr('stroke',col);
      el.select('.dr').attr('stroke',col).attr('stroke-opacity',isDepr?.55:.85).attr('stroke-width',bridge?3:2.5).attr('stroke-dasharray',dash);
      el.selectAll('text').attr('fill-opacity',isDepr?.7:1);
    }else if(all.length){
      const bridge=all.length>1;
      const col=bridge?'#2a2a30':PF[all[0]].color;
      el.select('.nc').attr('fill-opacity',.26).attr('stroke-opacity',.5).attr('filter',null).attr('stroke',col);
      el.select('.dr').attr('stroke',col).attr('stroke-opacity',.4).attr('stroke-width',1.4).attr('stroke-dasharray','2,3');
      el.selectAll('text').attr('fill-opacity',.55);
    }else{
      el.select('.nc').attr('fill-opacity',.04).attr('stroke-opacity',.1).attr('filter',null).attr('stroke',CAT[d.cat].cl);
      el.select('.dr').attr('stroke','transparent').attr('stroke-opacity',0);
      el.selectAll('text').attr('fill-opacity',.12);
    }
    if(d.cat==='MH_ROOT'&&all.length){
      const boost=core.length?2.0:1.5;
      el.select('.nc').attr('r',d.size*boost);
      el.select('.dr').attr('r',d.size*boost+4);
    }
  });
  link.each(function(d){
    if(!edgeVis(d))return;
    const{s,t}=eid(d);
    const on=memberSet.has(s)&&memberSet.has(t);
    d3.select(this).attr('stroke-opacity',on?.6:.03).attr('stroke',on?valenceColor(d):'#a9aab3').attr('stroke-width',on?Math.max(d.w*1.1,1.6):d.w*.65).attr('stroke-dasharray','none').attr('marker-end',d.x==='tx'?'url(#atx)':'url(#ar)').attr('marker-start',msMarker);
  });
  rdl(false);
  document.getElementById('info-panel').style.display='none';
  updatePlatformHulls();
}

function updatePlatformHulls(){
  platG.selectAll('*').remove();
  const line=d3.line().curve(d3.curveCatmullRomClosed.alpha(0.75));
  activePF.forEach(pid=>{
    const pf=PF[pid];
    const pts=[];
    pf.nodes.forEach(nid=>{
      const nd=nm[nid];
      if(!nd||nd.x==null||!nodeVis(nd))return;
      const pad=nd.size+24;
      pts.push([nd.x-pad,nd.y],[nd.x+pad,nd.y],[nd.x,nd.y-pad],[nd.x,nd.y+pad]);
    });
    if(pts.length<3)return;
    const hull=d3.polygonHull(pts);
    if(!hull)return;
    const isDepr=pf.tier==='deprioritized';
    const dash=pf.tier==='long'?'11,6':(isDepr?'2,5':'none');
    platG.append('path').attr('d',line(hull)).attr('fill',pf.color).attr('fill-opacity',isDepr?0.045:0.08).attr('stroke',pf.color).attr('stroke-width',isDepr?1.3:2).attr('stroke-opacity',isDepr?0.35:0.6).attr('stroke-dasharray',dash);
    const cx=d3.mean(hull,p=>p[0]),topY=d3.min(hull,p=>p[1]);
    platG.append('text').attr('x',cx).attr('y',topY-16).attr('text-anchor','middle').attr('fill',pf.color).attr('font-size','13px').attr('font-family',"'JetBrains Mono',monospace").attr('font-weight','700').attr('letter-spacing','1px').attr('opacity',isDepr?0.6:1).style('paint-order','stroke').attr('stroke','#eef0f3').attr('stroke-width','3px').text((pf.short||pf.label).toUpperCase());
  });
}

function updatePlatformButtonsUI(){
  document.querySelectorAll('.platform-btn').forEach(btn=>{
    const pid=btn.dataset.pf;
    if(activePF.has(pid)){btn.classList.add('on');}else{btn.classList.remove('on');}
  });
}

function togglePlatform(pid){
  selNode=null;curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;
  document.getElementById('path-result').style.display='none';
  if(activePF.has(pid))activePF.delete(pid);else activePF.add(pid);
  updatePlatformButtonsUI();
  sim.alpha(0.6).restart();
  render();
}

function clearPlatforms(){
  activePF.clear();
  updatePlatformButtonsUI();
  platG.selectAll('*').remove();
  render();
}


let infoPanelCollapsed=false;
function toggleInfoPanel(){
  infoPanelCollapsed=!infoPanelCollapsed;
  const p=document.getElementById('info-panel');
  p.classList.toggle('collapsed',infoPanelCollapsed);
  const btn=document.getElementById('info-collapse-btn');
  if(btn){btn.textContent=infoPanelCollapsed?'+':'–';btn.title=infoPanelCollapsed?'Expand':'Collapse';}
}

let platformTrayCollapsed=false;
function togglePlatformTray(){
  platformTrayCollapsed=!platformTrayCollapsed;
  const body=document.getElementById('platform-tray-body');
  body.classList.toggle('collapsed',platformTrayCollapsed);
  const btn=document.getElementById('platform-tray-toggle');
  if(btn){btn.textContent=platformTrayCollapsed?'+':'–';btn.title=platformTrayCollapsed?'Expand':'Collapse';}
}

let physicsTrayCollapsed=false;
function togglePhysicsTray(){
  physicsTrayCollapsed=!physicsTrayCollapsed;
  const body=document.getElementById('physics-tray-body');
  body.classList.toggle('collapsed',physicsTrayCollapsed);
  const btn=document.getElementById('physics-tray-toggle');
  if(btn){btn.textContent=physicsTrayCollapsed?'+':'–';btn.title=physicsTrayCollapsed?'Expand':'Collapse';}
}

const PHYS_DEFAULTS={stick:38,charge:220,cluster:6,cohesion:6,spread:14,center:16};
function physUpdate(param,rawVal){
  const v=+rawVal;
  if(param==='stick'){
    physStick=v/100;
    sim.velocityDecay(physStick);
    document.getElementById('pv-stick').textContent=v+'%';
  }else if(param==='charge'){
    physCharge=-v;
    sim.force('charge').strength(physCharge);
    document.getElementById('pv-charge').textContent=v;
  }else if(param==='cluster'){
    physCluster=v/100;
    document.getElementById('pv-cluster').textContent=v+'%';
  }else if(param==='cohesion'){
    physCohesion=v/1000;
    document.getElementById('pv-cohesion').textContent=v+'%';
  }else if(param==='spread'){
    physSpread=v;
    sim.force('collision').radius(d=>d.size+physSpread);
    document.getElementById('pv-spread').textContent=v;
  }else if(param==='center'){
    physCenterPull=v/2000;
    sim.force('x').strength(physCenterPull);
    sim.force('y').strength(physCenterPull);
    document.getElementById('pv-center').textContent=v+'%';
  }
  sim.alpha(0.3).restart();
}
function physResetDefaults(){
  Object.keys(PHYS_DEFAULTS).forEach(param=>{
    const val=PHYS_DEFAULTS[param];
    document.getElementById('ps-'+param).value=val;
    physUpdate(param,val);
  });
}

function updateEdgeToggleUI(){
  const anyOn=showEdgePos||showEdgeNeg||showEdgeNeutral;
  document.getElementById('et-master').classList.toggle('off',!anyOn);
  const rows={pos:showEdgePos,neg:showEdgeNeg,neutral:showEdgeNeutral};
  Object.keys(rows).forEach(cat=>{
    document.getElementById('et-row-'+cat).classList.toggle('off',!rows[cat]);
    document.getElementById('et-dot-'+cat).textContent=rows[cat]?'●':'○';
  });
}
function toggleEdgeMaster(){
  const anyOn=showEdgePos||showEdgeNeg||showEdgeNeutral;
  const next=!anyOn;
  showEdgePos=showEdgeNeg=showEdgeNeutral=next;
  updateEdgeToggleUI();
  render();
}
function toggleEdgeCategory(cat){
  if(cat==='pos')showEdgePos=!showEdgePos;
  else if(cat==='neg')showEdgeNeg=!showEdgeNeg;
  else if(cat==='neutral')showEdgeNeutral=!showEdgeNeutral;
  updateEdgeToggleUI();
  render();
}
function showIP(nid,dm){const nd=nm[nid];if(!nd)return;
  const inb=[],outb=[];
  edges.forEach(e=>{const{s,t}=eid(e);let neighbor=null,asIn=false,asOut=false;
    if(t===nid){neighbor=s;asIn=true;if(e.bi)asOut=true;}
    else if(s===nid){neighbor=t;asOut=true;if(e.bi)asIn=true;}
    if(neighbor===null)return;
    if(!nm[neighbor]||!nodeVis(nm[neighbor]))return;
    if(asIn)inb.push({e,neighbor});
    if(asOut)outb.push({e,neighbor});
  });
  const cnt=dm?dm.size-1:0;
  const zone=CAT[nd.cat]?.g==='MH'?'METABOLIC':CAT[nd.cat]?.g==='WH'?"WOMEN'S":'SHARED';
  let h=`<div class="node-title"><div class="dot" style="background:${CAT[nd.cat].cl}"></div><span>${gl(nid)}</span><div id="info-collapse-btn" title="${infoPanelCollapsed?'Expand':'Collapse'}" onclick="toggleInfoPanel()">${infoPanelCollapsed?'+':'–'}</div></div>`;
  h+=`<div id="info-body">`;
  h+=`<div class="meta">${CAT[nd.cat].l} · ${zone} · ${inb.length} in · ${outb.length} out${cnt?` · ${cnt} nodes ≤${maxD}°`:''}</div>`;
  if(DEFS[nid]){h+=`<div class="node-def">${DEFS[nid]}</div>`;}
  if(inb.length){h+=`<div class="edge-section"><div class="section-label" style="color:${CAT[nd.cat].cl}">DRIVEN BY ←</div>`;inb.sort((a,b)=>b.e.w-a.e.w).forEach(({e,neighbor})=>{h+=`<div class="edge-item">${e.x==='tx'?'⊣ ':weightIcon(e.w)}${gl(neighbor)}${e.bi?' <span style="color:#6b6b75" title="Bidirectional / feedback loop">⇄</span>':''}</div>`;});h+='</div>';}
  if(outb.length){h+=`<div class="edge-section"><div class="section-label" style="color:${CAT[nd.cat].cl}">DRIVES →</div>`;outb.sort((a,b)=>b.e.w-a.e.w).forEach(({e,neighbor})=>{h+=`<div class="edge-item">${e.x==='tx'?'⊣ ':weightIcon(e.w)}${gl(neighbor)}${e.bi?' <span style="color:#6b6b75" title="Bidirectional / feedback loop">⇄</span>':''}</div>`;});h+='</div>';}
  const citeEdges=[],seenKeys=new Set();
  [...inb,...outb].forEach(({e})=>{const{s,t}=eid(e);const key=s+'\u2192'+t;if(seenKeys.has(key))return;seenKeys.add(key);if(C[key])citeEdges.push({s,t,c:C[key],bi:e.bi});});
  h+=`<div class="edge-section lit-section"><div class="section-label" style="color:${CAT[nd.cat].cl}">LITERATURE${citeEdges.length?` (${citeEdges.length})`:''}</div>`;
  if(citeEdges.length){
    citeEdges.forEach(({s,t,c,bi})=>{
      const pl=c.p?` · <a href="https://pubmed.ncbi.nlm.nih.gov/${c.p}/" target="_blank">PMID ${c.p}</a>`:'';
      h+=`<div class="lit-item"><div class="lit-edge">${gl(s)} <span style="color:#3A86FF">${bi?'⇄':'→'}</span> ${gl(t)}</div><div class="lit-cite">${c.a} — "${c.t}" <em>${c.j}</em> (${c.y})${pl}</div></div>`;
    });
  }else{
    h+=`<div style="color:#9a9aa4;font-style:italic;font-size:9px">No specific citations linked to this node's edges yet.</div>`;
  }
  h+='</div>';
  h+='</div>';
  const p=document.getElementById('info-panel');p.style.display='block';p.style.borderColor=CAT[nd.cat].cl+'44';p.classList.toggle('collapsed',infoPanelCollapsed);p.innerHTML=h;}

function buildCiteHTML(path){let html='';for(let i=0;i<path.length-1;i++){const fi=path[i],ti=path[i+1];const key=fi+'\u2192'+ti;let cite=C[key];let et=E.find(e=>e.s===fi&&e.t===ti);
  if(!et){const etRev=E.find(e=>e.s===ti&&e.t===fi&&e.bi);if(etRev){et=etRev;cite=C[ti+'\u2192'+fi];}}
  const isTx=et&&et.x==='tx';const isBi=et&&et.bi;
  html+=`<div class="path-hop"><div class="path-hop-header"><span class="path-hop-from">${gl(fi)}</span><span class="path-hop-arrow" style="${isTx?'color:#00C9A7':''}">${isTx?'\u22a3 reduces':(isBi?'\u21c4':'\u2192')}</span><span class="path-hop-to">${gl(ti)}</span>${isBi?'<span style="color:#74747e;font-size:8px;margin-left:4px">(bidirectional)</span>':''}</div>`;
  if(cite){const pl=cite.p?` \u00b7 <a href="https://pubmed.ncbi.nlm.nih.gov/${cite.p}/" target="_blank">PMID ${cite.p}</a>`:'';html+=`<div class="path-hop-cite">${cite.a} \u2014 "${cite.t}" <em>${cite.j}</em> (${cite.y})${pl}</div>`;}
  else{html+=`<div class="path-hop-cite" style="color:#9a9aa4;font-style:italic">Established mechanistic relationship</div>`;}
  html+=`</div>`;}return html;}

function showRoutes(){const el=document.getElementById('path-result');el.style.display='block';
  if(!allPaths.length){document.getElementById('path-label').textContent='NO PATH FOUND';document.getElementById('path-routes').innerHTML='<span style="color:#85858f;font-style:italic;font-size:10px">No path exists.</span>';document.getElementById('show-all-routes-btn').style.display='none';return;}
  document.getElementById('path-label').textContent=`${allPaths.length} ROUTE${allPaths.length>1?'S':''} FOUND`;
  const allBtn=document.getElementById('show-all-routes-btn');
  allBtn.style.display=allPaths.length>1?'block':'none';
  allBtn.classList.toggle('active',showAllRoutes);
  allBtn.textContent=showAllRoutes?'Showing All Routes \u2713':'Show All Routes';
  const container=document.getElementById('path-routes');container.innerHTML='';
  allPaths.forEach((path,idx)=>{const card=document.createElement('div');
    card.style.cssText='padding:5px 7px;margin-bottom:3px;border-radius:4px;border:1px solid '+(idx===selPathIdx?'#3A86FF88':'#dcdde3')+';cursor:pointer;background:'+(idx===selPathIdx?'#3A86FF0c':'#f4f5f8');
    let s='<div style="font-size:9.5px;color:#5c5c66;line-height:1.5;display:flex;flex-wrap:wrap;align-items:center;gap:1px">';
    path.forEach((nid,i)=>{const nd=nm[nid];const col=nd?CAT[nd.cat].cl:'#62626c';s+=`<span style="color:${col};font-weight:500">${gl(nid)}</span>`;if(i<path.length-1)s+='<span style="color:#3A86FF;margin:0 2px;font-size:8px">\u2192</span>';});
    s+='</div>';s+=`<div style="font-size:8.5px;color:#85858f;margin-top:1px">${path.length-1} hop${path.length-1>1?'s':''} \u00b7 ${idx===selPathIdx?'click to collapse':'click for sources'}</div>`;
    const cd=document.createElement('div');cd.style.cssText='margin-top:5px;padding-top:4px;border-top:1px solid #e6e6eb;display:'+(idx===selPathIdx?'block':'none');
    if(idx===selPathIdx)cd.innerHTML=buildCiteHTML(path);
    card.innerHTML=s;card.appendChild(cd);
    card.addEventListener('click',()=>{showAllRoutes=false;if(selPathIdx===idx){selPathIdx=-1;curPath=null;}else{selPathIdx=idx;curPath=path;}showRoutes();render();});
    container.appendChild(card);});}
function toggleShowAllRoutes(){
  showAllRoutes=!showAllRoutes;
  if(showAllRoutes){selPathIdx=-1;curPath=null;}
  showRoutes();render();
}

let hoverTipsOn=true;
const hoverTipEl=document.getElementById('node-hover-tip');
function hoverEnterFn(e,d){
  if(!nodeVis(d))return;
  hoverTipEl.textContent=d.label.replace(/\n/g,' ');
  hoverTipEl.style.display='block';
  hoverTipEl.style.left=(e.clientX+14)+'px';
  hoverTipEl.style.top=(e.clientY+14)+'px';
}
function hoverMoveFn(e,d){
  if(!nodeVis(d))return;
  hoverTipEl.style.left=(e.clientX+14)+'px';
  hoverTipEl.style.top=(e.clientY+14)+'px';
}
function hoverLeaveFn(){
  hoverTipEl.style.display='none';
}
function applyHoverBinding(){
  nodeG.on('mouseenter',hoverTipsOn?hoverEnterFn:null)
       .on('mousemove',hoverTipsOn?hoverMoveFn:null)
       .on('mouseleave',hoverTipsOn?hoverLeaveFn:null);
}
applyHoverBinding();
function toggleHoverTips(){
  hoverTipsOn=!hoverTipsOn;
  document.getElementById('hover-toggle-btn').classList.toggle('off',!hoverTipsOn);
  document.getElementById('hb-label').textContent='Hover Tooltips: '+(hoverTipsOn?'On':'Off');
  hoverTipEl.style.display='none';
  applyHoverBinding();
}
nodeG.on('click',(e,d)=>{
  e.stopPropagation();
  const inPathfinderMode=!!(pfFrom&&pfTo);
  curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;document.getElementById('path-result').style.display='none';
  if(activePF.size){activePF.clear();platG.selectAll('*').remove();updatePlatformButtonsUI();}
  if(e.shiftKey){
    if(pfFrom&&pfFrom!==d.id){
      pfTo=d.id;
      document.getElementById('path-to').value=d.label.replace(/\n/g,' ');
      tryP();
    }else{
      pfFrom=d.id;pfTo=null;
      document.getElementById('path-from').value=d.label.replace(/\n/g,' ');
      document.getElementById('path-to').value='';
      selNode=d.id;
      render();
    }
    return;
  }
  if(inPathfinderMode){
    pfFrom=d.id;pfTo=null;
    document.getElementById('path-from').value=d.label.replace(/\n/g,' ');
    document.getElementById('path-to').value='';
    selNode=d.id;
    render();
    return;
  }
  if(!(pfFrom&&pfTo)){
    pfFrom=d.id;
    document.getElementById('path-from').value=d.label.replace(/\n/g,' ');
    if(pfTo){tryP();return;}
  }
  selNode=selNode===d.id?null:d.id;
  render();
});
svg.on('click',()=>{
  selNode=null;curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;
  document.getElementById('path-result').style.display='none';
  pfFrom=null;pfTo=null;
  document.getElementById('path-from').value='';
  document.getElementById('path-to').value='';
  if(activePF.size){activePF.clear();platG.selectAll('*').remove();updatePlatformButtonsUI();}
  render();
});
document.getElementById('depth-slider').addEventListener('input',function(){maxD=parseInt(this.value);document.getElementById('depth-value').textContent=maxD;render();});
document.querySelectorAll('.direction-btn').forEach(btn=>{btn.addEventListener('click',()=>{document.querySelectorAll('.direction-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');dir=btn.dataset.dir;render();});});
document.querySelectorAll('.valence-btn').forEach(btn=>{btn.addEventListener('click',()=>{document.querySelectorAll('.valence-btn').forEach(b=>b.classList.remove('active'));btn.classList.add('active');chainFilter=btn.dataset.val;render();});});



document.getElementById('reset-btn').addEventListener('click',function(){
  // Clear all UI state
  curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;pfFrom=null;pfTo=null;selNode=null;
  activePF.clear();platG.selectAll('*').remove();updatePlatformButtonsUI();
  document.getElementById('path-from').value='';
  document.getElementById('path-to').value='';
  document.getElementById('path-result').style.display='none';
  document.getElementById('search-input').value='';
  // Position nodes: vertical cascade (root top -> systems -> symptoms bottom) with Rx/OTC/Supplements stacked to the right
  var cl={MH_ROOT:{c:0,r:0},SH_BIO:{c:0,r:1},MH_SX:{c:0,r:2},SH_TX_RX:{c:1,r:0},SH_TX_OTC:{c:1,r:1},SH_TX_SUPP:{c:1,r:2}};
  var lw=1700,lh=1900;
  var mg=100,cw=(lw-mg*2)/2;
  var cc=[550,1400];
  var mr={0:3,1:3};
  var cg={};nodes.forEach(function(n){if(!cg[n.cat])cg[n.cat]=[];cg[n.cat].push(n);});
  nodes.forEach(function(n){
    var lo=cl[n.cat];if(!lo)return;
    var col=lo.c,row=lo.r,rh=(lh-mg*2)/Math.max(mr[col],1);
    var cx=cc[col],cy=mg+rh*row+rh*0.5;
    var grp=cg[n.cat]||[];var idx=grp.indexOf(n),tot=grp.length;
    var pr=Math.ceil(Math.sqrt(tot)),gx=idx%pr,gy=Math.floor(idx/pr);
    var sp=Math.min(cw*0.8/pr,55);
    n.x=cx+(gx-(pr-1)/2)*sp;n.y=cy+(gy-(Math.ceil(tot/pr)-1)/2)*sp;
    n.vx=0;n.vy=0;n.fx=null;n.fy=null;
  });
  sim.alpha(0.8).restart();
  // Fit to screen centered
  var x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
  nodes.forEach(function(n){if(n.x<x0)x0=n.x;if(n.x>x1)x1=n.x;if(n.y<y0)y0=n.y;if(n.y>y1)y1=n.y;});
  var bw=x1-x0||1,bh=y1-y0||1;
  var sc=Math.min((W-160)/bw,(H-120)/bh,0.8);
  var midX=x0+bw/2,midY=y0+bh/2;
  svg.transition().duration(600).call(zb.transform,d3.zoomIdentity.translate(W/2-midX*sc,H/2-midY*sc).scale(sc));
  render();
});


function setupDD(iEl,dEl,onS){iEl.addEventListener('input',()=>{const q=iEl.value.toLowerCase().trim();if(!q){dEl.style.display='none';return;}const m=nodes.filter(n=>nodeVis(n)&&(n.label.toLowerCase().replace(/\n/g,' ').includes(q)||n.id.includes(q))).slice(0,8);if(!m.length){dEl.style.display='none';return;}dEl.style.display='block';dEl.innerHTML='';m.forEach(n=>{const div=document.createElement('div');div.className='search-dropdown-item';const zone=CAT[n.cat]?.g==='MH'?'MH':CAT[n.cat]?.g==='WH'?'WH':'SH';div.innerHTML=`<span style="display:inline-block;width:7px;height:7px;border-radius:50%;background:${CAT[n.cat].cl};margin-right:5px;opacity:.7"></span>${n.label.replace(/\n/g,' ')} <span style="color:#85858f;font-size:8px">${zone}</span>`;div.addEventListener('mousedown',e=>{e.preventDefault();onS(n);dEl.style.display='none';});dEl.appendChild(div);});});iEl.addEventListener('blur',()=>{setTimeout(()=>dEl.style.display='none',200);});}
setupDD(document.getElementById('search-input'),document.getElementById('search-dropdown'),n=>{document.getElementById('search-input').value=n.label.replace(/\n/g,' ');curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;document.getElementById('path-result').style.display='none';if(activePF.size){activePF.clear();platG.selectAll('*').remove();updatePlatformButtonsUI();}selNode=n.id;render();const t=d3.zoomTransform(svg.node());svg.transition().duration(500).call(zb.transform,d3.zoomIdentity.translate(W/2-n.x*t.k,H/2-n.y*t.k).scale(t.k));});
setupDD(document.getElementById('path-from'),document.getElementById('from-dropdown'),n=>{document.getElementById('path-from').value=n.label.replace(/\n/g,' ');pfFrom=n.id;tryP();});
setupDD(document.getElementById('path-to'),document.getElementById('to-dropdown'),n=>{document.getElementById('path-to').value=n.label.replace(/\n/g,' ');pfTo=n.id;tryP();});
// Clear paths when inputs are emptied or changed
document.getElementById('path-from').addEventListener('input',function(){
  if(!this.value.trim()){pfFrom=null;clearPath();}
  else{var match=nodes.find(n=>n.label.replace(/\n/g,' ').toLowerCase()===this.value.trim().toLowerCase());if(match&&match.id!==pfFrom){pfFrom=match.id;tryP();}}
});
document.getElementById('path-to').addEventListener('input',function(){
  if(!this.value.trim()){pfTo=null;clearPath();}
  else{var match=nodes.find(n=>n.label.replace(/\n/g,' ').toLowerCase()===this.value.trim().toLowerCase());if(match&&match.id!==pfTo){pfTo=match.id;tryP();}}
});
function clearPath(){curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;document.getElementById('path-result').style.display='none';render();}
function tryP(){if(!pfFrom||!pfTo)return;selNode=null;selPathIdx=-1;curPath=null;showAllRoutes=false;if(activePF.size){activePF.clear();platG.selectAll('*').remove();updatePlatformButtonsUI();}allPaths=findAllPaths(pfFrom,pfTo,10,8);showRoutes();render();}
document.getElementById('path-clear').addEventListener('click',()=>{curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;pfFrom=null;pfTo=null;document.getElementById('path-from').value='';document.getElementById('path-to').value='';document.getElementById('path-result').style.display='none';render();});
document.getElementById('path-swap').addEventListener('click',()=>{
  const tmp=pfFrom;pfFrom=pfTo;pfTo=tmp;
  const fromEl=document.getElementById('path-from'),toEl=document.getElementById('path-to');
  const tmpVal=fromEl.value;fromEl.value=toEl.value;toEl.value=tmpVal;
  if(pfFrom&&pfTo){tryP();}else{curPath=null;allPaths=[];selPathIdx=-1;showAllRoutes=false;document.getElementById('path-result').style.display='none';render();}
});

document.querySelectorAll('.platform-btn').forEach(btn=>{btn.addEventListener('click',()=>{togglePlatform(btn.dataset.pf);});});
document.getElementById('platform-clear').addEventListener('click',clearPlatforms);


// LEGEND
const legEl=document.getElementById('legend');
const sections=[
  {hdr:'Root Causes',color:'#A8A8A8',cats:['MH_ROOT'],zone:'MHROOT',innov:'Audience & Occasion',tip:"<b>Biological name:</b> the behavioral, dietary, or environmental driver.<br><b>Innovation framing:</b> defines <i>who</i> has this problem and <i>when</i> they're in-market for a solution \u2014 the audience/occasion layer, not the benefit itself."},
  {hdr:'Systems',color:'#6A40D4',cats:['SH_BIO'],zone:'MHSYS',innov:'MOA',tip:"<b>Biological name:</b> the mechanism being disrupted \u2014 inflammation, insulin resistance, hormone dysregulation.<br><b>Innovation framing:</b> the Mechanism of Action R&D targets. Often the exact same fact as the RTB, just written for scientists instead of consumers."},
  {hdr:'Symptoms & Side Effects',color:'#E63946',cats:['MH_SX'],zone:'SX',innov:'Marketable Benefit',tip:"<b>Biological name:</b> the patient-perceivable outcome.<br><b>Innovation framing:</b> the Marketable Benefit \u2014 what a product claims to reduce or improve, and the reason someone actually buys. Reached from a therapeutic via a green (positive) edge."},
  {hdr:'THERAPEUTICS',color:'#00C9A7',innov:'Solution / RTB Carrier',tip:"<b>Biological name:</b> the drug, OTC product, or supplement itself.<br><b>Innovation framing:</b> the Solution. Its cited edges to Systems and Symptoms nodes are the raw material for the Reason to Believe \u2014 the evidence- or mechanism-based story for why it works.",sub:[
    {hdr:'Prescription (Rx)',color:'#00C9A7',cats:['SH_TX_RX'],zone:'TXRX'},
    {hdr:'Over-the-Counter (OTC)',color:'#00C9A7',cats:['SH_TX_OTC'],zone:'TXOTC'},
    {hdr:'Supplements',color:'#00C9A7',cats:['SH_TX_SUPP'],zone:'TXSUPP'},
  ]},
];

function legendShapeIcon(shape,color){
  const f=color+'59',s=1.3;
  if(shape==='square')return `<svg width="12" height="12" viewBox="0 0 12 12"><rect x="1.5" y="1.5" width="9" height="9" rx="1.5" fill="${f}" stroke="${color}" stroke-width="${s}"/></svg>`;
  if(shape==='triangle')return `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="6,1 11,10.5 1,10.5" fill="${f}" stroke="${color}" stroke-width="${s}"/></svg>`;
  if(shape==='octagon'){const pts=polyPoints(8,5.1,-90).split(' ').map(p=>{const xy=p.split(',');return (parseFloat(xy[0])+6).toFixed(2)+','+(parseFloat(xy[1])+6).toFixed(2);}).join(' ');return `<svg width="12" height="12" viewBox="0 0 12 12"><polygon points="${pts}" fill="${f}" stroke="${color}" stroke-width="${s}"/></svg>`;}
  return `<svg width="12" height="12" viewBox="0 0 12 12"><circle cx="6" cy="6" r="4.8" fill="${f}" stroke="${color}" stroke-width="${s}"/></svg>`;
}

function zoneFlag(zone,val){
  if(zone==='MHROOT'){if(val!==undefined)showMHROOT=val;return showMHROOT;}
  if(zone==='MHSYS'){if(val!==undefined)showMHSYS=val;return showMHSYS;}
  if(zone==='SX'){if(val!==undefined)showSX=val;return showSX;}
  if(zone==='TXRX'){if(val!==undefined)showTXRX=val;return showTXRX;}
  if(zone==='TXOTC'){if(val!==undefined)showTXOTC=val;return showTXOTC;}
  if(zone==='TXSUPP'){if(val!==undefined)showTXSUPP=val;return showTXSUPP;}
}

function buildHeader(hdrLabel,color,isSub,shapeIcon,innov,tip){
  const hdr=document.createElement('div');
  hdr.className='legend-header'+(isSub?' sub':'')+(tip?' tooltip-trigger':'');
  hdr.style.color=color;hdr.style.borderColor=color+'33';hdr.style.background=color+'0a';hdr.style.position='relative';
  if(shapeIcon){const ic=document.createElement('span');ic.className='hdr-shape';ic.innerHTML=shapeIcon;hdr.appendChild(ic);}
  else{const dot=document.createElement('span');dot.className='hdr-dot';dot.style.background=color;hdr.appendChild(dot);}
  const hdrText=document.createElement('span');hdrText.className='hdr-label';
  const mainLine=document.createElement('span');mainLine.textContent=hdrLabel;hdrText.appendChild(mainLine);
  if(innov){const innovLine=document.createElement('span');innovLine.className='hdr-innov';innovLine.textContent=innov;hdrText.appendChild(innovLine);}
  hdr.appendChild(hdrText);
  if(tip){
    const ic=document.createElement('span');ic.className='tip-icon';ic.textContent='?';hdr.appendChild(ic);
    const tipEl=document.createElement('div');tipEl.className='tip';tipEl.style.cssText='right:0;left:auto;top:calc(100% + 2px);width:185px;color:#34343d';tipEl.innerHTML=tip;hdr.appendChild(tipEl);
  }
  const tog=document.createElement('span');tog.className='hdr-toggle';tog.textContent='●';hdr.appendChild(tog);
  hdr._tog=tog;hdr._items=[];hdr._color=color;
  return hdr;
}

function setHeaderState(hdr,isOn){
  hdr._tog.textContent=isOn?'●':'○';
  if(isOn){hdr.classList.remove('off');hdr.style.borderColor=hdr._color+'33';hdr.style.background=hdr._color+'0a';}
  else{hdr.classList.add('off');hdr.style.borderColor='transparent';hdr.style.background='transparent';}
  hdr._items.forEach(function(it){
    if(isOn){hidCat.delete(it.dataset.cat);it.classList.remove('hidden');}
    else{hidCat.add(it.dataset.cat);it.classList.add('hidden');}
  });
}

sections.forEach((sec,si)=>{
  if(si>0){const sep=document.createElement('div');sep.className='legend-sep';legEl.appendChild(sep);}
  if(sec.sub){
    // Master header — click toggles all sub-classes together
    const masterCat=CAT[sec.sub[0].cats[0]];
    const hdr=buildHeader(sec.hdr,sec.color,false,masterCat?legendShapeIcon(masterCat.shape,masterCat.cl):null,sec.innov,sec.tip);
    legEl.appendChild(hdr);
    const subHeaders=[];
    hdr.addEventListener('click',function(e){
      if(e.target.closest&&(e.target.closest('span[style*="cursor:help"]')||e.target.closest('.tip-icon')))return;
      const anyOn=subHeaders.some(sh=>zoneFlag(sh._zone));
      const newState=!anyOn;
      subHeaders.forEach(sh=>{zoneFlag(sh._zone,newState);setHeaderState(sh,newState);});
      setHeaderState(this,newState);
      render();
    });
    sec.sub.forEach(subSec=>{
      const cat=CAT[subSec.cats[0]];
      const subHdr=buildHeader(subSec.hdr,subSec.color,true,legendShapeIcon(cat.shape,cat.cl),subSec.innov,subSec.tip);
      subHdr._zone=subSec.zone;
      legEl.appendChild(subHdr);
      subHdr.addEventListener('click',function(e){
        if(e.target.closest&&(e.target.closest('span[style*="cursor:help"]')||e.target.closest('.tip-icon')))return;
        const isOn=!zoneFlag(this._zone);
        zoneFlag(this._zone,isOn);
        setHeaderState(this,isOn);
        render();
      });
      subSec.cats.forEach(key=>{const item=document.createElement('div');item.className='legend-item sub';item.dataset.cat=key;item.style.display='none';legEl.appendChild(item);subHdr._items.push(item);});
      subHeaders.push(subHdr);
    });
  }else{
    const flatCat=CAT[sec.cats[0]];
    const hdr=buildHeader(sec.hdr,sec.color,false,flatCat?legendShapeIcon(flatCat.shape,flatCat.cl):null,sec.innov,sec.tip);
    hdr._zone=sec.zone;
    legEl.appendChild(hdr);
    hdr.addEventListener('click',function(e){
      if(e.target.closest&&(e.target.closest('span[style*="cursor:help"]')||e.target.closest('.tip-icon')))return;
      const isOn=!zoneFlag(this._zone);
      zoneFlag(this._zone,isOn);
      setHeaderState(this,isOn);
      render();
    });
  }
});
window.addEventListener('resize',()=>{const w=window.innerWidth,h=window.innerHeight;svg.attr('width',w).attr('height',h);sim.force('center',d3.forceCenter(w/2,h/2));sim.alpha(.3).restart();});
render();

// The HTML uses inline onclick/oninput attributes (onclick="toggleHoverTips()" etc.),
// which resolve names against the GLOBAL scope. Since everything above is now inside
// initApp()'s function scope, the functions those attributes call have to be explicitly
// exposed on window here — otherwise every button in the UI throws "not defined".
window.toggleHoverTips = toggleHoverTips;
window.toggleInfoPanel = toggleInfoPanel;
window.togglePhysicsTray = togglePhysicsTray;
window.togglePlatformTray = togglePlatformTray;
window.toggleShowAllRoutes = toggleShowAllRoutes;
window.physResetDefaults = physResetDefaults;
window.physUpdate = physUpdate;
window.toggleEdgeCategory = toggleEdgeCategory;
window.toggleEdgeMaster = toggleEdgeMaster;
}
