// Loads the six JSON data files and exposes them as the global names (N, E, C, PF,
// CAT, DEFS) that js/app.js expects. This is the ONLY thing that changed from the
// original single-file version's data model — app.js itself is otherwise unmodified,
// just wrapped in initApp() so it runs after these fetches resolve instead of running
// synchronously at parse time.
async function loadData() {
  const base = 'data/';
  const [nodes, edges, citations, platforms, categories, definitions] = await Promise.all([
    fetch(base + 'nodes.json').then(r => r.json()),
    fetch(base + 'edges.json').then(r => r.json()),
    fetch(base + 'citations.json').then(r => r.json()),
    fetch(base + 'platforms.json').then(r => r.json()),
    fetch(base + 'categories.json').then(r => r.json()),
    fetch(base + 'definitions.json').then(r => r.json()),
  ]);

  window.N = nodes;
  window.E = edges;
  window.C = citations;
  window.PF = platforms;
  window.CAT = categories;
  window.DEFS = definitions;
}

loadData()
  .then(() => initApp())
  .catch(err => {
    console.error('Failed to load map data:', err);
    document.body.innerHTML =
      '<div style="padding:40px;font-family:monospace;color:#c0392b">' +
      '<h2>Failed to load map data</h2>' +
      '<p>' + err.message + '</p>' +
      '<p>If you opened this file directly (file://), the browser is blocking the JSON ' +
      'fetch requests. Run a local server instead, e.g.:</p>' +
      '<pre>npx serve public</pre>' +
      '</div>';
  });
