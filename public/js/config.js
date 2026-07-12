// Visual layout configuration — not content data, so it lives in code rather than JSON.
// DC: color ramp used for the "degree of separation" rings when exploring a node.
const DC = ['#ffffff', '#E85D04', '#DC2F02', '#9D0208', '#6A40D4', '#3A86FF'];

// catPos: the quadrant each node category is pulled toward by the layout's cluster force.
// tx/ty are fractional offsets from canvas center (-0.5 to 0.5 roughly).
const catPos = {
  MH_ROOT:   { tx: -0.18, ty: -0.40 },
  SH_BIO:    { tx: -0.18, ty:  0.02 },
  MH_SX:     { tx: -0.18, ty:  0.42 },
  SH_TX_RX:  { tx:  0.42, ty: -0.40 },
  SH_TX_OTC: { tx:  0.42, ty:  0.02 },
  SH_TX_SUPP:{ tx:  0.42, ty:  0.42 }
};
