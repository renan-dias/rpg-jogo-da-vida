// Peças comuns dos mapas da v5: utilidades, pinos das casas (com LOD), placas de encruzilhada e marcos de capítulo.
export const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function rnd(seed) { let k = Math.abs(Math.round(seed)) % 233280; return () => { k = (k * 9301 + 49297) % 233280; return k / 233280; }; }
export const pathDe = (pts) => 'M' + pts.map(p => `${Math.round(p[0])} ${Math.round(p[1])}`).join(' L');
export function caixas(B) { const bx = {}; for (const c of B.CASAS) { const b = bx[c.regiao] ||= { x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9 }; b.x0 = Math.min(b.x0, c.x); b.y0 = Math.min(b.y0, c.y); b.x1 = Math.max(b.x1, c.x); b.y1 = Math.max(b.y1, c.y); } return bx; }
export function longe(B, x, y, m) { for (const tr of Object.values(B.TRACOS)) for (let i = 0; i < tr.length; i += 2) if (Math.abs(tr[i][0] - x) < m && Math.abs(tr[i][1] - y) < m) return false; return true; }
// direção da estrada numa casa (graus)
export function direcaoCasa(B, n) { const c = B.CASAS[+n]; if (!c) return 0; const tr = B.TRACOS && B.TRACOS[c.seg]; if (tr && c.fi != null) { const a = tr[Math.max(0, c.fi - 1)], b = tr[Math.min(tr.length - 1, c.fi + 1)]; if (a !== b) return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI; } return 0; }
// ligações entre trechos (fim de um trecho -> começo do próximo)
export function ligacoes(B) { const out = []; for (const sg of B.SEGMENTOS) for (const v of sg.vai) { const a = B.CASAS[sg.fim], b = B.CASAS[v]; out.push({ a, b, pts: B.trajeto(a.n, b.n), de: sg, para: B.SEGMENTOS.find(s => s.ini === v) }); } return out; }
// rótulo de idade/tempo por modo
export function tempoCasa(B, c) { if (B.id === 'log') { const ano = Math.floor(c.idade) + 1; const mes = Math.round((c.idade % 1) * 12) + 1; return `ano ${Math.min(ano, 5)} · mês ${Math.min(mes, 12)}`; } return `${Math.floor(c.idade)} anos`; }
// pinos numerados das casas. estilo: 'cidade' | 'mundo' | 'estrada'
export function pinosCasas(B, estilo = B.estilo) {
  const T = B.CASA_TAM || 160; let s = '';
  for (const c of B.CASAS) { const t = B.TIPOS[c.tipo] || { cor: '#5f6368', rot: c.tipo, nome: c.tipo }; const big = c.tipo === 'inicio' || c.tipo === 'final' || c.tipo === 'escolha'; const r = big ? T * .5 : T * .4;
    const rot = (t.rot || t.nome || '').slice(0, 14); const marco = big || c.n % 5 === 0;
    s += `<g id="casa-${c.n}" class="casa5 t-${c.tipo}" transform="translate(${c.x} ${c.y})"><g class="pz">`;
    if (estilo === 'mundo') {
      s += `<circle r="${r + 16}" fill="${t.cor}" opacity=".22"/><circle r="${r}" fill="#0a1328" stroke="${t.cor}" stroke-width="${big ? 14 : 10}"/>`;
      s += `<text y="${big ? 24 : 20}" text-anchor="middle" font-size="${big ? 66 : c.n > 99 ? 46 : 54}" font-weight="700" fill="#e8f6ff" font-family="'JetBrains Mono',ui-monospace,Menlo,monospace">${c.n}</text>`;
    } else if (estilo === 'estrada') {
      const w = r * 2.1; s += `<rect x="${-w / 2}" y="${-r + 6}" width="${w}" height="${r * 2}" rx="14" fill="#000" opacity=".18"/><rect x="${-w / 2}" y="${-r}" width="${w}" height="${r * 2}" rx="${big ? 26 : 18}" fill="${t.cor}" stroke="#fff" stroke-width="${big ? 12 : 9}"/>`;
      s += `<text y="${big ? 24 : 21}" text-anchor="middle" font-size="${big ? 70 : 60}" font-weight="800" fill="#fff" font-family="'Barlow Condensed','Roboto Condensed',Roboto,Arial">${c.n}</text>`;
    } else {
      s += `<circle cy="8" r="${r + 4}" fill="#000" opacity=".18"/><circle r="${r}" fill="${t.cor}" stroke="#fff" stroke-width="${big ? 14 : 11}"/>`;
      s += `<text y="${big ? 26 : 22}" text-anchor="middle" font-size="${big ? 74 : c.n > 99 ? 54 : 62}" font-weight="700" fill="#fff">${c.n}</text>`;
    }
    s += `</g><g class="rot5">`;
    const corTx = estilo === 'mundo' ? t.cor : t.cor, borda = estilo === 'mundo' ? '#0a1328' : '#fff';
    s += `<text y="${r + 46}" text-anchor="middle" font-size="${rot.length > 9 ? 32 : 36}" font-weight="700" fill="${corTx}" stroke="${borda}" stroke-width="9" paint-order="stroke" letter-spacing="1">${esc(rot)}</text>`;
    if (marco) s += `<text y="${-r - 18}" text-anchor="middle" font-size="30" font-weight="600" fill="${estilo === 'mundo' ? '#9fb8d9' : '#5f6368'}" stroke="${borda}" stroke-width="8" paint-order="stroke">${esc(tempoCasa(B, c))}</text>`;
    s += `</g></g>`; }
  return s;
}
export function placasForks(B, { cor = '#1a73e8', borda = '#fff', txt = '#fff' } = {}) { let s = '';
  for (const sg of B.SEGMENTOS.filter(g => g.fork)) { const f = B.CASAS[sg.fim], BF = B.BIFURCACOES[sg.fork]; if (!BF) continue;
    sg.vai.forEach((v, i) => { const c = B.CASAS[v], c2 = B.CASAS[(c.prox || [])[0]] || c; const t = BF.op[i] || ''; const w = t.length * 30 + 110; const x = Math.max(w / 2 + 20, Math.min(B.W - w / 2 - 20, (c.x + c2.x) / 2)), y = (c.y + c2.y) / 2 - 175;
      s += `<g class="placa5"><rect x="${x - w / 2}" y="${y - 46}" width="${w}" height="88" rx="14" fill="${cor}" stroke="${borda}" stroke-width="8"/><text x="${x}" y="${y + 14}" text-anchor="middle" font-size="46" font-weight="700" fill="${txt}">${i === 0 ? '↱' : '↳'} ${esc(t)}</text></g>`; }); }
  return s; }
export function marcosCapitulo(B, { W = B.W, borda = '#fff', fonte = '' } = {}) { let s = '';
  for (const C of B.CAPITULOS) { const c = B.CASAS.find(k => k.cap === C.n); if (!c) continue; const txt = `CAPÍTULO ${C.n} · ${C.nome.toUpperCase()} · ${C.sub}`, w = txt.length * 26 + 80; const x = Math.max(60, Math.min(W - w - 60, c.x - w / 2)), y = c.y - 250;
    s += `<g class="marco5"><rect x="${x}" y="${y - 52}" width="${w}" height="84" rx="42" fill="${C.cor}" stroke="${borda}" stroke-width="8"/><text x="${x + w / 2}" y="${y + 6}" text-anchor="middle" font-size="42" font-weight="700" fill="#fff" letter-spacing="2" ${fonte}>${esc(txt)}</text></g>`; }
  return s; }
// tipos presentes no tabuleiro (para a legenda)
export function tiposPresentes(B) { const vistos = new Set(B.CASAS.map(c => c.tipo)); return Object.entries(B.TIPOS).filter(([id]) => vistos.has(id)).map(([id, t]) => ({ id, ...t, qtd: B.CASAS.filter(c => c.tipo === id).length })); }
