// Construtor genérico de tabuleiros da v5. Cada modo descreve trechos (tipos das casas em ordem + pontos do caminho)
// e recebe de volta o mesmo "objeto tabuleiro" que o motor da v3/v4 usa: CASAS, caminhar, proxima, FINAL...
// O tabuleiro da Vida clássica continua sendo o da v4 (embrulhado em vida5.js).
function curva(pts) {
  const P = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))];
  const amostras = [];
  for (let i = 0; i < pts.length - 1; i++) for (let k = 0; k < 40; k++) { const t = k / 40, p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const f = (a, b, c, d) => .5 * ((2 * b) + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t * t * t);
    amostras.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]); }
  amostras.push(pts[pts.length - 1]);
  const dist = [0]; for (let i = 1; i < amostras.length; i++) dist.push(dist[i - 1] + Math.hypot(amostras[i][0] - amostras[i - 1][0], amostras[i][1] - amostras[i - 1][1]));
  return { amostras, dist, L: dist[dist.length - 1] };
}
function noPonto(cv, s, onda) {
  const { amostras, dist } = cv; let i = 1; while (i < dist.length - 1 && dist[i] < s) i++;
  const a = amostras[i - 1], b = amostras[i], t = (s - dist[i - 1]) / ((dist[i] - dist[i - 1]) || 1);
  const x = a[0] + (b[0] - a[0]) * t, y = a[1] + (b[1] - a[1]) * t; const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
  const w = Math.sin(s / 520) * onda; return [Math.round(x - dy / n * w), Math.round(y + dx / n * w)];
}

// def: { id, W, H, CASA_TAM, TIPOS, CAPITULOS, BIFURCACOES, REGIOES, SEGS, estilo, extra }
export function construirTabuleiro(def) {
  const casas = [], inicioSeg = {}, TRACOS = {};
  for (const s of def.SEGS) {
    inicioSeg[s.id] = casas.length; const n = s.tipos.length; const cv = curva(s.pts);
    const fino = []; for (let d = 0; d <= cv.L; d += 60) fino.push(noPonto(cv, d, s.onda || 0)); fino.push(noPonto(cv, cv.L, s.onda || 0)); TRACOS[s.id] = fino;
    s.tipos.forEach((t, i) => {
      const [tipo, ref] = String(t).split(':');
      const f = n === 1 ? 0 : i / (n - 1);
      const [x, y] = noPonto(cv, cv.L * f, s.onda || 0);
      const idade = s.ia + (s.ib - s.ia) * (i === 0 && s.id === def.SEGS[0].id ? 0 : (i + 1) / n);
      // índice do ponto fino mais próximo (para o carro andar pela estrada)
      let fi = 0, md = 1e18; fino.forEach((p, k) => { const d = (p[0] - x) ** 2 + (p[1] - y) ** 2; if (d < md) { md = d; fi = k; } });
      casas.push({ n: casas.length, x, y, tipo, ref: ref || null, seg: s.id, bairro: s.regiao, regiao: s.regiao, cap: s.cap, idade: Math.round(idade * 100) / 100, fork: i === n - 1 ? s.fork || null : null, fi });
    });
  }
  for (const s of def.SEGS) { const a = inicioSeg[s.id], n = s.tipos.length;
    for (let i = 0; i < n; i++) { const c = casas[a + i]; c.prox = i < n - 1 ? [a + i + 1] : (s.vai || []).map(v => inicioSeg[v]); } }
  const SEGMENTOS = def.SEGS.map(s => ({ id: s.id, cap: s.cap, regiao: s.regiao, ini: inicioSeg[s.id], fim: inicioSeg[s.id] + s.tipos.length - 1, fork: s.fork || null, vai: (s.vai || []).map(v => inicioSeg[v]), voo: !!s.voo, pts: s.pts }));
  return montarObjeto({ ...def, CASAS: casas, TRACOS, SEGMENTOS });
}

// funções de caminho comuns (também usadas para embrulhar o tabuleiro da v4)
export function montarObjeto(B) {
  const CASAS = B.CASAS; const FINAL = CASAS.length - 1;
  function proxima(n, rota = {}) { const c = CASAS[+n]; if (!c || !c.prox.length) return null; if (c.prox.length === 1) return c.prox[0]; return c.prox[rota[c.fork] ?? 0]; }
  function caminhar(de, passos, rota = {}) {
    const cam = []; let n = +de;
    for (let k = 0; k < passos; k++) { const c = CASAS[n]; if (c.fork && rota[c.fork] == null) break; const p = proxima(n, rota); if (p == null) break; n = p; cam.push(n); if (CASAS[n].fork || CASAS[n].tipo === 'final') break; }
    return cam;
  }
  function adiante(de, rota = {}, max = 8) { const out = []; let n = +de; for (let k = 0; k < max; k++) { const c = CASAS[n]; if (c.fork && rota[c.fork] == null) break; const p = proxima(n, rota); if (p == null) break; n = p; out.push(n); } return out; }
  function ateBifurcacao(de, rota = {}) { let n = +de, k = 0; while (k < 300) { const c = CASAS[n]; if (c.fork && rota[c.fork] == null) return { casa: n, passos: k, fork: c.fork }; const p = proxima(n, rota); if (p == null) return null; n = p; k++; } return null; }
  // pontos da estrada entre duas casas vizinhas (para animar o carro andando pela via, não em linha reta)
  function trajeto(a, b) {
    const A = CASAS[+a], Bc = CASAS[+b]; if (!A || !Bc) return [];
    if (A.seg === Bc.seg && B.TRACOS && B.TRACOS[A.seg]) { const tr = B.TRACOS[A.seg]; const i0 = A.fi ?? 0, i1 = Bc.fi ?? tr.length - 1; const pts = i0 <= i1 ? tr.slice(i0, i1 + 1) : tr.slice(i1, i0 + 1).reverse(); return [[A.x, A.y], ...pts, [Bc.x, Bc.y]]; }
    // ligação entre trechos: curva (ou rota aérea no Dev Life)
    const pts = []; const voo = B.estilo === 'mundo'; const mx = (A.x + Bc.x) / 2, my = (A.y + Bc.y) / 2, d = Math.hypot(Bc.x - A.x, Bc.y - A.y);
    const cx = voo ? mx : mx, cy = voo ? my - d * .28 : my; for (let t = 0; t <= 1.0001; t += .04) { const u = 1 - t; pts.push([u * u * A.x + 2 * u * t * cx + t * t * Bc.x, u * u * A.y + 2 * u * t * cy + t * t * Bc.y]); }
    return pts;
  }
  return { ...B, FINAL, proxima, caminhar, adiante, ateBifurcacao, trajeto };
}
