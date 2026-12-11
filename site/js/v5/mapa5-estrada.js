// Mapa "estrada" do modo Logística: atlas rodoviário do Sudeste (estilizado), rodovias com acostamento e faixa amarela,
// porto, aeroporto, cidades, CDs e outdoors das marcas parceiras (paródias, sem logos reais) e os pinos das casas como placas.
import { esc, rnd, pathDe, caixas, longe, ligacoes, pinosCasas, placasForks, marcosCapitulo } from './mapa5-comum.js';
const COND = `font-family="'Barlow Condensed','Roboto Condensed',Roboto,Arial,sans-serif"`;
function blocos(B, b, seed, dens) { const r = rnd(seed); let s = ''; for (let x = b.x0 - 200; x < b.x1 + 200; x += 150) for (let y = b.y0 - 330; y < b.y1 + 330; y += 150) { if (r() > dens || !longe(B, x, y, 200)) continue; s += `<rect x="${x | 0}" y="${y | 0}" width="${(70 + r() * 50) | 0}" height="${(70 + r() * 50) | 0}" rx="6" fill="#d9d4c7" stroke="#c9c2b2" stroke-width="3"/>`; } return s; }
function lavouras(B, b, seed) { const r = rnd(seed); const cores = ['#dfe8c2', '#e8e2b8', '#cfe3b5', '#e3dcc0']; let s = ''; for (let x = b.x0 - 360; x < b.x1 + 360; x += 300) for (let y = b.y0 - 380; y < b.y1 + 380; y += 260) { if (!longe(B, x + 140, y + 120, 200)) continue; s += `<rect x="${x}" y="${y}" width="280" height="240" rx="14" fill="${cores[Math.floor(r() * 4)]}"/>`; for (let k = 1; k < 4; k++) s += `<line x1="${x + 16}" y1="${y + k * 60}" x2="${x + 264}" y2="${y + k * 60}" stroke="#c5d39d" stroke-width="5" opacity=".6"/>`; } return s; }
export function cdSVG(M, nome) { // galpão de CD com telhado na cor da marca e letreiro
  return `<ellipse cx="0" cy="8" rx="230" ry="30" fill="#000" opacity=".2"/><rect x="-210" y="-150" width="420" height="150" fill="#eceff1" stroke="#90a4ae" stroke-width="6"/><path d="M-226 -150 L0 -230 L226 -150Z" fill="${M.cor}" stroke="#263238" stroke-width="6"/><path d="M-226 -150 L226 -150" stroke="${M.cor2}" stroke-width="16"/>`
    + [-150, -75, 0, 75, 150].map(x => `<rect x="${x - 28}" y="-74" width="56" height="74" fill="#546e7a"/><line x1="${x - 28}" y1="-50" x2="${x + 28}" y2="-50" stroke="#78909c" stroke-width="4"/><line x1="${x - 28}" y1="-26" x2="${x + 28}" y2="-26" stroke="#78909c" stroke-width="4"/>`).join('')
    + `<rect x="${-nome.length * 13 - 26}" y="-136" width="${nome.length * 26 + 52}" height="50" rx="8" fill="${M.cor}" stroke="${M.cor2}" stroke-width="5"/><text y="-99" text-anchor="middle" font-size="36" font-weight="800" fill="${M.cor2}" ${COND}>${esc(nome.toUpperCase())}</text>`; }
export function outdoorSVG(M, nome) { const w = Math.max(220, nome.length * 22 + 60);
  return `<rect x="-8" y="-150" width="16" height="150" fill="#607d8b"/><rect x="${-w / 2}" y="-250" width="${w}" height="110" rx="10" fill="${M.cor}" stroke="#263238" stroke-width="6"/><rect x="${-w / 2 + 10}" y="-240" width="${w - 20}" height="18" fill="${M.cor2}" opacity=".9"/><text y="-168" text-anchor="middle" font-size="40" font-weight="800" fill="${M.cor2}" ${COND}>${esc(nome)}</text>`; }
const GLIFO = {
  posto: `<rect x="-40" y="-120" width="80" height="120" rx="8" fill="#e53935"/><rect x="-26" y="-104" width="52" height="34" rx="4" fill="#fff"/><path d="M40 -90 Q70 -90 70 -50 L70 -10" stroke="#263238" stroke-width="10" fill="none"/>`,
  pedagio: `<rect x="-90" y="-110" width="180" height="24" fill="#fbc02d"/><rect x="-80" y="-86" width="40" height="86" fill="#90a4ae"/><rect x="40" y="-86" width="40" height="86" fill="#90a4ae"/><line x1="-40" y1="-60" x2="60" y2="-60" stroke="#d32f2f" stroke-width="12" stroke-dasharray="20 14"/>`,
  balanca: `<rect x="-110" y="-30" width="220" height="30" fill="#78909c"/><path d="M0 -140 L0 -40 M-60 -110 L60 -110 M-60 -110 L-80 -70 L-40 -70Z M60 -110 L40 -70 L80 -70Z" stroke="#37474f" stroke-width="8" fill="#b0bec5"/>`,
  oficina: `<circle cy="-70" r="56" fill="#455a64"/><path d="M-26 -44 L20 -90 M10 -100 A24 24 0 1 0 30 -80" stroke="#fff" stroke-width="12" fill="none" stroke-linecap="round"/>`,
};
export function svgEstrada5(B) {
  const W = B.W, H = B.H, bx = caixas(B);
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" font-family="Roboto,'Segoe UI',Arial,sans-serif">`;
  s += `<rect width="${W}" height="${H}" fill="#eef0e4"/>`;
  // oceano (canto sudeste) e serra do mar
  const mar = [[5200, H + 40], [6400, 4880], [7500, 4800], [8300, 4880], [9000, 4720], [9500, 4300], [9800, 3900], [W + 40, 3700], [W + 40, H + 40]];
  s += `<path d="${pathDe(mar)}Z" fill="#a7d5f5" stroke="#8ec5ec" stroke-width="14"/><text x="8600" y="4930" text-anchor="middle" font-size="70" font-style="italic" fill="#4a8ec4" letter-spacing="10">Oceano Atlântico</text>`;
  // rios
  const rio1 = []; for (let x = -50; x <= 6000; x += 100) rio1.push([x, 2350 + Math.sin(x / 600) * 160 + x * .05]); s += `<path d="${pathDe(rio1)}" fill="none" stroke="#8ec5ec" stroke-width="44" stroke-linecap="round"/><text x="1500" y="2330" font-size="44" font-style="italic" fill="#4a8ec4">Rio Grande</text>`;
  const rio2 = []; for (let x = 6600; x <= 9600; x += 100) rio2.push([x, 3050 - (x - 6600) * .18 + Math.sin(x / 400) * 70]); s += `<path d="${pathDe(rio2)}" fill="none" stroke="#8ec5ec" stroke-width="36" stroke-linecap="round"/><text x="7400" y="2990" font-size="40" font-style="italic" fill="#4a8ec4">Rio Paraíba do Sul</text>`;
  // regiões
  for (const [id, b] of Object.entries(bx)) { const R = B.REGIOES[id] || {}; s += `<rect x="${b.x0 - 360}" y="${b.y0 - 380}" width="${b.x1 - b.x0 + 720}" height="${b.y1 - b.y0 + 760}" rx="200" fill="${R.cor || '#eee'}" opacity=".7"/>`; }
  for (const [id, b] of Object.entries(bx)) { const R = B.REGIOES[id] || {}, seed = id.length * 331 + Math.round(b.x0); s += R.tipo === 'rural' || R.tipo === 'rodovia' ? lavouras(B, b, seed) : blocos(B, b, seed, R.tipo === 'torres' ? .7 : .45); }
  // rodovias secundárias com escudos
  const sec = [[[0, 1900], [W, 1700], 'BR-381'], [[0, 4700], [5200, 4500], 'BR-050'], [[4800, 0], [4600, H], 'BR-116'], [[7600, 0], [7800, 4700], 'BR-040'], [[2200, 0], [2400, H], 'BR-262']];
  for (const [a, b, n] of sec) { s += `<path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#cfc8b6" stroke-width="54"/><path d="M${a[0]} ${a[1]} L${b[0]} ${b[1]}" stroke="#fff" stroke-width="40"/>`; const mx = (a[0] * .3 + b[0] * .7), my = (a[1] * .3 + b[1] * .7);
    s += `<g transform="translate(${mx | 0} ${my | 0})"><path d="M-60 -50 L60 -50 L60 10 Q0 60 -60 10Z" fill="#fff" stroke="#1b5e20" stroke-width="8"/><text y="2" text-anchor="middle" font-size="34" font-weight="800" fill="#1b5e20" ${COND}>${n}</text></g>`; }
  // porto de Santos e aeroporto de Campinas
  s += `<g transform="translate(8500 4760)">${[0, 1, 2].map(k => `<path d="M${-260 + k * 200} 0 L${-260 + k * 200} -220 L${-160 + k * 200} -220" stroke="#f57c00" stroke-width="16" fill="none"/>`).join('')}${[0, 1, 2, 3, 4, 5].map(k => `<rect x="${-300 + k * 90}" y="-60" width="80" height="50" fill="${['#1e88e5', '#e53935', '#43a047', '#fdd835', '#8e24aa', '#00897b'][k]}"/>`).join('')}<text y="70" text-anchor="middle" font-size="44" font-weight="700" fill="#0277bd">⚓ Porto</text></g>`;
  s += `<g transform="translate(6500 2900) rotate(-12)"><rect x="-500" y="-40" width="1000" height="80" rx="10" fill="#9e9e9e"/><line x1="-460" y1="0" x2="460" y2="0" stroke="#fff" stroke-width="8" stroke-dasharray="50 40"/><text y="-60" text-anchor="middle" font-size="44" font-weight="700" fill="#455a64">✈ Aeroporto de cargas</text></g>`;
  // rodovia principal (o tabuleiro)
  let d = ''; for (const sg of B.SEGMENTOS) d += pathDe(B.TRACOS[sg.id]) + ' '; for (const l of ligacoes(B)) d += pathDe(l.pts) + ' ';
  s += `<path d="${d}" fill="none" stroke="#9e9a8f" stroke-width="150" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#4a4f55" stroke-width="128" stroke-linejoin="round" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#fff" stroke-width="112" stroke-linejoin="round" stroke-linecap="round" opacity=".0"/><path d="${d}" fill="none" stroke="#f9c802" stroke-width="7" stroke-dasharray="46 36" stroke-linejoin="round"/>`;
  // CDs e outdoors das marcas, ao lado das casas
  let lado = 1; for (const c of B.CASAS) { if (!c.ref || !B.MARCAS[c.ref] || !['cd', 'contrato'].includes(c.tipo)) continue; const M = B.MARCAS[c.ref]; lado = -lado; const tr = B.TRACOS[c.seg]; const a = tr[Math.max(0, c.fi - 2)], b = tr[Math.min(tr.length - 1, c.fi + 2)]; const dx = b[0] - a[0], dy = b[1] - a[1], n = Math.hypot(dx, dy) || 1;
    const off = c.tipo === 'cd' ? 380 : 250; const x = Math.round(c.x - dy / n * off * lado), y = Math.round(c.y + dx / n * off * lado + (lado * dx / n > 0 ? 200 : 0));
    s += `<line x1="${c.x}" y1="${c.y}" x2="${x}" y2="${y}" stroke="#9e9a8f" stroke-width="22"/><g class="${c.tipo === 'cd' ? 'cd5' : 'out5'}" data-marca="${c.ref}" transform="translate(${x} ${y})">${c.tipo === 'cd' ? cdSVG(M, M.nome) : outdoorSVG(M, M.nome)}</g>`; }
  for (const c of B.CASAS) { const g = GLIFO[c.tipo]; if (!g) continue; s += `<g transform="translate(${c.x + 150} ${c.y - 90}) scale(.8)">${g}</g>`; }
  // cidades (rótulos)
  for (const [id, b] of Object.entries(bx)) { const R = B.REGIOES[id] || {}; s += `<text class="reg5" x="${((b.x0 + b.x1) / 2) | 0}" y="${(b.y0 - 250) | 0}" text-anchor="middle" font-size="76" font-weight="700" fill="#5d4037" letter-spacing="6" stroke="#eef0e4" stroke-width="14" paint-order="stroke" ${COND}>${esc((R.nome || id).toUpperCase())}</text>`; }
  s += placasForks(B, { cor: '#0b8043' }) + marcosCapitulo(B) + pinosCasas(B, 'estrada');
  s += `<g transform="translate(140 220)"><text font-size="120" font-weight="800" fill="#0b8043" ${COND}>VICE LOG</text><text x="470" font-size="120" font-weight="400" fill="#3c4043" ${COND}>· Rodovias do Sudeste</text><text y="64" font-size="42" fill="#5f6368">5 anos de estrada · da garagem de casa à maior transportadora</text></g>`;
  return s + '</svg>';
}
