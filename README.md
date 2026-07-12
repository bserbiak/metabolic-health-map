# Metabolic Health Map

An interactive causal graph of metabolic health: root causes → biological
systems → symptoms/side effects, with therapeutics (Rx/OTC/supplements)
connected via cited edges. Built for exploring mechanism, tracing
positive/negative treatment chains, and pressure-testing innovation strategy
against real biology.

**Current scale:** 221 nodes, 723 edges, 162 literature citations, 23
platform/vertical groupings.

---

## Quick start

```bash
npm run dev
# then open http://localhost:3000
```

This just runs `npx serve public`. There is no build step — it's plain
HTML/CSS/JS plus JSON data files, loaded via `fetch()`. **You must run a
local server**; opening `public/index.html` directly via `file://` will fail,
because browsers block `fetch()` of local files under that protocol for
security reasons. Any static server works (`serve`, `python -m http.server`,
Vite's dev server, etc.) — `npm run dev` is just the zero-config option.

## Deploying

This repo is set up to deploy on Vercel with zero configuration beyond what's
in `vercel.json` (which just points `outputDirectory` at `public/` — there is
no build command, since nothing needs bundling). Push to GitHub, import the
repo in Vercel, done.

---

## Project structure

```
public/
  index.html          — HTML shell + all CSS (inline, in <style>)
  data/
    nodes.json         — every node: {i: id, l: label, c: category, s: size}
    edges.json         — every edge: {s: source, t: target, w: weight(1-3),
                                       x: 'tx' if therapeutic, bi: true if
                                       bidirectional}
    citations.json      — keyed by "sourceId→targetId", literature backing
                          specific edges (NOT every edge has one — see
                          "Data model notes" below)
    categories.json     — the 6 node categories (colors, shapes, grouping)
    platforms.json      — the 4 Opportunity Platforms + their functional-need
                          verticals, each with a curated `core` node list and
                          a computed `nodes` (1-hop-expanded context) list
    definitions.json    — plain-language definitions for ~90 of the more
                          technical/jargon-heavy nodes, shown at the top of
                          the node detail panel
  js/
    config.js           — DC (degree-ring color ramp) and catPos (layout
                          quadrant targets per category) — small visual
                          constants, not content, so they're code not JSON
    data-loader.js       — fetches the 6 JSON files, assigns them to
                          window.N/E/C/PF/CAT/DEFS, then calls initApp()
    app.js               — ALL application logic: D3 force simulation,
                          rendering, the explore-node / pathfinder / platform
                          UI, tooltips, everything. See "app.js is one big
                          file on purpose" below.
package.json
vercel.json
```

## Data model notes

**Not every edge has a citation.** By design, ~22% of edges carry a specific
literature citation (novel, quantified, or contested claims); the rest
represent well-established textbook physiology that didn't need individual
sourcing. Don't treat citation absence as a data gap to fill indiscriminately
— check `citations.json` before assuming a claim is unsupported.

**Edge valence (`x` and `bi` fields) drives color and chain logic, not just
display:**
- Default/plain edge (no `x`, no `bi`): causal/negative — red. Source
  increases/worsens target.
- `x: "tx"`: therapeutic/positive — green. Source (always a Rx/OTC/Supp node)
  treats/reduces target. **Every `tx` edge's source category is one of
  SH_TX_RX / SH_TX_OTC / SH_TX_SUPP** — this is a hard invariant the chain
  logic depends on.
- `bi: true`: bidirectional/neutral — grey. Feedback loop, both directions.

**Platform `core` vs `nodes`:** `core` is a hand-curated list (what should
glow when the platform is selected). `nodes` is `core` plus every node one
edge-hop away from it — computed once and cached in the JSON rather than
recomputed live. **If you add or remove edges touching any node in a
platform's `core`, you must recompute that platform's `nodes` array**, or
the platform view will silently show stale context. The recompute logic is
simple (see `expand()` — grep for it in git history / ask Claude Code to
reconstruct it): union of core, plus every node connected to core by exactly
one edge in either direction.

## `app.js` is one big file on purpose — here's the plan for splitting it

This file was extracted unmodified from a single-file prototype that grew
over many iterations. It works correctly as one file, but at ~700 lines of
densely-packed logic it's a bad shape for anyone (human or agent) to work in
long-term. **I deliberately did not split it further**, because that requires
live browser testing to verify each cut is safe, and I didn't have that here.
That's the right first task for Claude Code, which does have a browser to
verify against.

Suggested module boundaries, in dependency order (each can become a
`<script>` tag loaded in this sequence, or converted to real ES modules if
you want proper `import`/`export` — either works, just verify each split
against the running app before moving to the next):

1. **`graph-core.js`** — adjacency construction (`aO`/`aI`/`aB`/`edgeByPair`),
   `nm` lookup, `bfs()`, `bfsSigned()`, `findAllPaths()`. Pure graph
   algorithms, no DOM/D3 dependency. Good first extraction — easiest to unit
   test in isolation.
2. **`simulation.js`** — D3 force sim setup, the four custom forces
   (`clusterForce`, `cohesionForce`, `platformForce`, `platformRepelForce`),
   and the physics-tray slider wiring (`physUpdate`, `physResetDefaults`).
3. **`render.js`** — the main `render()` function, `valenceColor`/
   `valenceMarkerEnd`/`msMarker`, shape/marker helpers. This is the biggest,
   most load-bearing piece — save it for after the previous two are proven
   stable in isolation.
4. **`interactions.js`** — node click handler, hover tooltip
   (`hoverEnterFn`/`hoverMoveFn`/`hoverLeaveFn`/`applyHoverBinding`), search
   dropdown (`setupDD`).
5. **`legend.js`** — `buildHeader`, `legendShapeIcon`, `zoneFlag`,
   `setHeaderState`, edge-toggle panel logic (`toggleEdgeMaster`,
   `toggleEdgeCategory`).
6. **`platforms-ui.js`** — platform button rendering, `renderPlatformMode`,
   `updatePlatformHulls`, `togglePlatform`, `clearPlatforms`.
7. **`pathfinder.js`** — `showRoutes`, `buildCiteHTML`, `toggleShowAllRoutes`,
   `clearPath`, `tryP`.
8. **`info-panel.js`** — `showIP`, node definition lookup/display,
   `toggleInfoPanel`.

**Known gotcha to preserve when splitting:** the HTML uses inline
`onclick="functionName()"` attributes throughout (search for `onclick=` in
`index.html`), which resolve against **global** scope. If you wrap split
modules in IIFEs or convert to ES modules, you'll need to either (a)
explicitly do `window.functionName = functionName` for every function an
inline handler calls, or (b) replace the inline `onclick` attributes with
`addEventListener` calls in JS instead (cleaner long-term, but touch
`index.html` and verify each one). The current `app.js` already does (a) at
the bottom — grep `window\.` in `app.js` for the full list of what needs to
stay globally reachable if you keep the inline-onclick pattern.

## Things that took real debugging effort — don't regress these

- **Signed chain tracing (Explore Node → Positive/Negative filter):** a node
  is only shown if it's the root or an endpoint of a "qualifying" edge; edge
  qualification is determined by walking the *full path* back to the root via
  parent pointers (see `bfsSigned`'s `parent` map), not by checking each
  edge's own isolated sign. This was a real bug fixed across several rounds —
  the naive "filter edges by their own sign" approach produces disconnected,
  confusing partial chains. See git history / prior conversation for the
  Erectile Dysfunction and Dry Mouth test cases that exposed this.
- **Drugs can only be chain *origins*, never reached by walking backward into
  them — but only in `downstream` direction.** In `upstream`/`both` mode,
  walking back into a drug via its own treats-edge is the whole point
  (finding what treats a symptom). Blocking it there breaks the feature. The
  `dr==='downstream'` condition in `bfsSigned`'s drug-category check is load
  bearing.
- **Tooltip hover scope:** tooltips trigger on hovering the `?` icon
  specifically (`.tip-icon:hover + .tip`), not the whole row. This requires
  the icon and the `.tip` div to be adjacent siblings in the DOM — don't
  insert anything between them when editing.
- **`body { overflow: hidden; width: 100vw }`** means anything positioned
  near the viewport edge needs a real safety margin or it gets silently
  clipped. Tooltips near the right-edge panels are deliberately narrower
  (185px) with a `max-width: calc(100vw - 24px)` backstop for this reason.

## What was deliberately left out of this pass

- **No Supabase / database.** Data is static JSON. If you outgrow that
  (multi-editor workflows, needing row-level history, etc.), the JSON
  structure maps close to 1:1 onto simple Postgres tables — see the schema
  sketch from the prior planning conversation if picking this up later.
- **No TypeScript, no bundler, no framework.** This was a deliberate choice
  to keep the handoff to Claude Code low-friction — plain scripts, no build
  step to debug. Feel free to introduce one once the module split above is
  done and stable, if you want it.
