// Pure graph algorithms extracted unmodified from app.js: adjacency
// construction and the three traversal functions (BFS, signed BFS, all-paths).
// No DOM/D3 dependency — operates only on plain node/edge arrays and the
// nodeVis callback passed in by the caller.

function buildNodeMap(nodes) {
  const nm = {};
  nodes.forEach(n => nm[n.id] = n);
  return nm;
}

function buildAdjacency(nodes, E) {
  const aO = {}, aI = {}, aB = {};
  nodes.forEach(n => { aO[n.id] = []; aI[n.id] = []; aB[n.id] = []; });
  E.forEach(e => { if (aO[e.s]) aO[e.s].push(e.t); if (aI[e.t]) aI[e.t].push(e.s); if (aB[e.s]) aB[e.s].push(e.t); if (aB[e.t]) aB[e.t].push(e.s); if (e.bi) { if (aO[e.t]) aO[e.t].push(e.s); if (aI[e.s]) aI[e.s].push(e.t); } });
  const edgeByPair = {};
  E.forEach(e => { edgeByPair[e.s + '>' + e.t] = e; if (e.bi) edgeByPair[e.t + '>' + e.s] = e; });
  return { aO, aI, aB, edgeByPair };
}

function graphBfs(aO, aI, aB, nm, nodeVis, sid, depth, dr) { const v = new Map(); v.set(sid, 0); let f = [sid]; for (let d = 1; d <= depth; d++) { const nx = []; for (const nid of f) { let nb = []; if (dr === 'downstream') nb = aO[nid] || []; else if (dr === 'upstream') nb = aI[nid] || []; else nb = aB[nid] || []; for (const n of nb) { if (!v.has(n) && nm[n] && nodeVis(nm[n])) { v.set(n, d); nx.push(n); } } } f = nx; } return v; }

// Signed BFS: composes edge valence hop-by-hop (therapeutic/green edges flip the running
// direction, causal/red and feedback/grey edges preserve it) so each reachable node and
// edge can be tagged as belonging to a net-positive (reduces the far end) or net-negative
// (increases the far end) chain from the selected node.
function graphBfsSigned(aO, aI, aB, edgeByPair, nm, nodeVis, sid, depth, dr) {
  const drugCats = new Set(['SH_TX_RX', 'SH_TX_OTC', 'SH_TX_SUPP']);
  const nodeSigns = new Map(); nodeSigns.set(sid, new Set([1]));
  const edgeSigns = {};
  const parent = new Map(); parent.set(sid + ':1', null);
  let frontier = [[sid, 1]];
  const seen = new Set([sid + ':1']);
  for (let d = 1; d <= depth; d++) {
    const next = [];
    for (const [nid, sign] of frontier) {
      let nb = [];
      if (dr === 'downstream') nb = aO[nid] || []; else if (dr === 'upstream') nb = aI[nid] || []; else nb = aB[nid] || [];
      for (const n of nb) {
        if (!nm[n] || !nodeVis(nm[n])) continue;
        if (dr === 'downstream' && n !== sid && drugCats.has(nm[n].cat)) continue;
        const edge = edgeByPair[nid + '>' + n] || edgeByPair[n + '>' + nid];
        if (!edge) continue;
        const newSign = sign * (edge.x === 'tx' ? -1 : 1);
        const ek = nid + '>' + n;
        (edgeSigns[ek] = edgeSigns[ek] || new Set()).add(newSign);
        if (!nodeSigns.has(n)) nodeSigns.set(n, new Set());
        nodeSigns.get(n).add(newSign);
        const pk = n + ':' + newSign;
        if (!seen.has(pk)) { seen.add(pk); parent.set(pk, { prevKey: nid + ':' + sign, edgeKey: ek }); next.push([n, newSign]); }
      }
    }
    frontier = next;
  }
  return { nodeSigns, edgeSigns, parent };
}

function graphFindAllPaths(aO, nm, nodeVis, fi, ti, maxP, maxL) {
  maxP = maxP || 10; maxL = maxL || 8; const paths = [];
  function bfsEx(from, to, exN, exE) { const v = new Set([from, ...exN]), p = {}; let f = [from]; while (f.length) { const nx = []; for (const nid of f) { for (const nb of (aO[nid] || [])) { const ek = nid + '>' + nb; if (!v.has(nb) && !exE.has(ek) && nm[nb] && nodeVis(nm[nb])) { v.add(nb); p[nb] = nid; if (nb === to) { const r = [to]; let c = to; while (c !== from) { c = p[c]; r.unshift(c); } return r; } nx.push(nb); } } } f = nx; } return null; }
  const sp = bfsEx(fi, ti, [], new Set()); if (!sp) return []; paths.push(sp); const cands = [];
  for (let k = 1; k < maxP; k++) {
    const prev = paths[k - 1]; for (let i = 0; i < prev.length - 1; i++) {
      const spur = prev[i], root = prev.slice(0, i + 1); const exE = new Set(), exN = [];
      for (const p of paths) { if (p.length > i && p.slice(0, i + 1).join(',') == root.join(',')) exE.add(p[i] + '>' + p[i + 1]); }
      for (let j = 0; j < i; j++) exN.push(root[j]);
      const sp2 = bfsEx(spur, ti, exN, exE); if (sp2) { const tot = [...root.slice(0, -1), ...sp2]; if (tot.length <= maxL) { const key = tot.join(','); if (!paths.some(p => p.join(',') == key) && !cands.some(c => c.join(',') == key)) cands.push(tot); } }
    }
    if (!cands.length) break; cands.sort((a, b) => a.length - b.length); paths.push(cands.shift());
  }
  return paths;
}
