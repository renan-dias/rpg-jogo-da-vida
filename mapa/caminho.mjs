// utilitário: distribui N pontos igualmente ao longo de uma polilinha
export function distribuir(pts, n, incluirFim = true) {
  const seg = []; let tot = 0;
  for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]); seg.push(d); tot += d; }
  const out = []; const passo = tot / (incluirFim ? n - 1 : n);
  for (let k = 0; k < n; k++) {
    let s = k * passo, i = 0;
    while (i < seg.length - 1 && s > seg[i]) { s -= seg[i]; i++; }
    const t = Math.min(1, s / seg[i]);
    out.push([Math.round(pts[i][0] + (pts[i+1][0]-pts[i][0])*t), Math.round(pts[i][1] + (pts[i+1][1]-pts[i][1])*t)]);
  }
  return { out, tot, passo };
}
