// D3 force simulation setup: base forces, the four custom forces
// (cluster/cohesion/platform-pull/platform-repel), and the physics-tray
// slider wiring (physUpdate/physResetDefaults). Extracted unmodified from
// app.js — each factory takes the app state it needs as explicit params
// instead of closing over app.js's internal scope directly.

function createSimulation(nodes, edges, W, H) {
  return d3.forceSimulation(nodes)
    .force('link', d3.forceLink(edges).id(d => d.id).distance(d => d.x === 'tx' ? 140 : 115 - d.w * 10).strength(d => d.x === 'tx' ? 0.02 : d.w * 0.06))
    .force('charge', d3.forceManyBody().strength(-220))
    .force('center', d3.forceCenter(W / 2, H / 2))
    .force('collision', d3.forceCollide().radius(d => d.size + 14))
    .force('x', d3.forceX(W / 2).strength(0.008))
    .force('y', d3.forceY(H / 2).strength(0.008))
    .alphaDecay(0.01).velocityDecay(0.38);
}

function createClusterForce(catPos, W, H, phys) {
  let ns;
  function force(alpha) { const s = phys.cluster; for (const d of ns) { const cp = catPos[d.cat]; if (!cp) continue; const tx = W / 2 + cp.tx * W * 0.55, ty = H / 2 + cp.ty * H * 0.55; d.vx += (tx - d.x) * s * alpha; d.vy += (ty - d.y) * s * alpha; } }
  force.initialize = function (n) { ns = n; };
  return force;
}

function createCohesionForce(phys) {
  let ns;
  function force(alpha) { const s = phys.cohesion; const cen = {}, cnt = {}; for (const d of ns) { if (!cen[d.cat]) { cen[d.cat] = { x: 0, y: 0 }; cnt[d.cat] = 0; } cen[d.cat].x += d.x; cen[d.cat].y += d.y; cnt[d.cat]++; } for (const k in cen) { if (cnt[k]) { cen[k].x /= cnt[k]; cen[k].y /= cnt[k]; } } for (const d of ns) { const c = cen[d.cat]; if (!c) continue; d.vx += (c.x - d.x) * s * alpha; d.vy += (c.y - d.y) * s * alpha; } }
  force.initialize = function (n) { ns = n; };
  return force;
}

// Platform pull: when platforms are toggled on, gently gather each platform's member
// nodes toward their own live centroid so the territory pops into a legible pocket
// without abandoning the underlying causal layout.
function createPlatformForce(activePF, PF, nm, nodeToPF) {
  let ns;
  function force(alpha) { if (!activePF.size) return; const cen = {}; activePF.forEach(pid => { let sx = 0, sy = 0, c = 0; PF[pid].nodes.forEach(nid => { const nd = nm[nid]; if (nd && nd.x != null) { sx += nd.x; sy += nd.y; c++; } }); if (c) cen[pid] = { x: sx / c, y: sy / c }; }); const s = 0.05; for (const d of ns) { const memberships = (nodeToPF[d.id] || []).filter(p => activePF.has(p)); if (!memberships.length) continue; let tx = 0, ty = 0, c = 0; memberships.forEach(pid => { const ce = cen[pid]; if (ce) { tx += ce.x; ty += ce.y; c++; } }); if (!c) continue; tx /= c; ty /= c; d.vx += (tx - d.x) * s * alpha; d.vy += (ty - d.y) * s * alpha; } }
  force.initialize = function (n) { ns = n; };
  return force;
}

// Platform repel: push nodes that are NOT members of an active platform out from
// inside that platform's territory, so the hull reads as a clean boundary rather
// than something outside nodes drift through.
function createPlatformRepelForce(activePF, PF, nm, nodeToPF) {
  let ns;
  function force(alpha) { if (!activePF.size) return; const info = {}; activePF.forEach(pid => { let sx = 0, sy = 0, c = 0; const pts = []; PF[pid].nodes.forEach(nid => { const nd = nm[nid]; if (nd && nd.x != null) { sx += nd.x; sy += nd.y; c++; pts.push(nd); } }); if (!c) return; const cx = sx / c, cy = sy / c; let maxR = 0; pts.forEach(p => { const dx = p.x - cx, dy = p.y - cy; const r = Math.sqrt(dx * dx + dy * dy); if (r > maxR) maxR = r; }); info[pid] = { cx, cy, r: maxR + 34 }; }); const s = 0.22; for (const d of ns) { const memberships = new Set((nodeToPF[d.id] || []).filter(p => activePF.has(p))); activePF.forEach(pid => { if (memberships.has(pid)) return; const ip = info[pid]; if (!ip) return; const dx = d.x - ip.cx, dy = d.y - ip.cy; const dist = Math.sqrt(dx * dx + dy * dy) || 0.001; if (dist < ip.r) { const pushPx = ip.r - dist; const ux = dx / dist, uy = dy / dist; d.vx += ux * pushPx * s * alpha; d.vy += uy * pushPx * s * alpha; } }); } }
  force.initialize = function (n) { ns = n; };
  return force;
}

const PHYS_DEFAULTS = { stick: 38, charge: 220, cluster: 6, cohesion: 6, spread: 14, center: 16 };

function createPhysUpdate(sim, phys) {
  return function physUpdate(param, rawVal) {
    const v = +rawVal;
    if (param === 'stick') {
      phys.stick = v / 100;
      sim.velocityDecay(phys.stick);
      document.getElementById('pv-stick').textContent = v + '%';
    } else if (param === 'charge') {
      phys.charge = -v;
      sim.force('charge').strength(phys.charge);
      document.getElementById('pv-charge').textContent = v;
    } else if (param === 'cluster') {
      phys.cluster = v / 100;
      document.getElementById('pv-cluster').textContent = v + '%';
    } else if (param === 'cohesion') {
      phys.cohesion = v / 1000;
      document.getElementById('pv-cohesion').textContent = v + '%';
    } else if (param === 'spread') {
      phys.spread = v;
      sim.force('collision').radius(d => d.size + phys.spread);
      document.getElementById('pv-spread').textContent = v;
    } else if (param === 'center') {
      phys.center = v / 2000;
      sim.force('x').strength(phys.center);
      sim.force('y').strength(phys.center);
      document.getElementById('pv-center').textContent = v + '%';
    }
    sim.alpha(0.3).restart();
  };
}

function createPhysResetDefaults(physUpdate) {
  return function physResetDefaults() {
    Object.keys(PHYS_DEFAULTS).forEach(param => {
      const val = PHYS_DEFAULTS[param];
      document.getElementById('ps-' + param).value = val;
      physUpdate(param, val);
    });
  };
}
