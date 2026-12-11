// Arte do mapa "Vice Varginha" (ilustração original). Exporta svgMapa().
import { CASAS, CASA, TIPOS, MAPA_W, MAPA_H, CASA_TAM } from '../site/js/dados/tabuleiro.js';
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
const R = (a, b) => a + rnd() * (b - a);
const esc = s => String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;');

// ---------- ícones (caixa 100x100, traço branco) ----------
const IC = {
 carta:'<rect x="32" y="14" width="36" height="66" rx="7" fill="none" stroke="#fff" stroke-width="7"/><path d="M18 34v26M82 34v26M8 40v14M92 40v14" stroke="#fff" stroke-width="6" stroke-linecap="round"/>',
 dinamica:'<circle cx="35" cy="30" r="12" fill="#fff"/><circle cx="67" cy="30" r="12" fill="#fff"/><path d="M14 78c2-22 40-22 42 0M46 78c2-22 40-22 42 0" fill="#fff"/>',
 ligacao:'<path d="M28 14l14 18-8 10c5 11 13 19 24 24l10-8 18 14-8 14C46 88 12 54 14 22z" fill="#fff"/>',
 salario:'<text x="50" y="72" font-family="Anton" font-size="62" fill="#fff" text-anchor="middle">R$</text>',
 conta:'<path d="M50 12L12 46h12v40h52V46h12z" fill="#fff"/><text x="50" y="76" font-family="Anton" font-size="30" text-anchor="middle" fill="#f97316">$</text>',
 imposto:'<text x="50" y="66" font-family="Anton" font-size="44" fill="#fff" text-anchor="middle">LEÃO</text><path d="M20 76h60" stroke="#fff" stroke-width="6"/>',
 dilema:'<text x="50" y="80" font-family="Anton" font-size="80" fill="#fff" text-anchor="middle">?</text>',
 entrevista:'<path d="M20 34h60v46H20z" fill="#fff"/><path d="M38 34v-10h24v10" fill="none" stroke="#fff" stroke-width="7"/><path d="M20 50h60" stroke="#0ea5e9" stroke-width="5"/>',
 familia:'<path d="M50 84L16 50C4 36 14 14 32 16c8 1 14 7 18 14 4-7 10-13 18-14 18-2 28 20 16 34z" fill="#fff"/>',
 descanso:'<circle cx="70" cy="28" r="14" fill="#ffd400"/><path d="M30 86V44M30 44c-18-4-22 6-24 10M30 44c18-6 24 2 28 8M30 44c-8-14-2-22 6-26M30 44c10-12 20-10 24-6" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M8 88h84" stroke="#fff" stroke-width="6"/>',
 shopping:'<path d="M22 36h56l-6 50H28z" fill="#fff"/><path d="M36 40V28a14 14 0 0 1 28 0v12" stroke="#fff" stroke-width="6" fill="none"/>',
 hospital:'<path d="M38 14h24v24h24v24H62v24H38V62H14V38h24z" fill="#fff"/>',
 prisao:'<rect x="14" y="14" width="72" height="72" rx="6" fill="none" stroke="#fff" stroke-width="6"/><path d="M32 14v72M50 14v72M68 14v72" stroke="#fff" stroke-width="6"/>',
 presidio:'<rect x="14" y="14" width="72" height="72" rx="6" fill="none" stroke="#fff" stroke-width="6"/><path d="M32 14v72M50 14v72M68 14v72" stroke="#fff" stroke-width="6"/>',
 volta:'<path d="M80 70A30 30 0 1 0 30 36" stroke="#fff" stroke-width="9" fill="none"/><path d="M14 22l20 28 14-30z" fill="#fff"/>',
 atalho:'<rect x="22" y="12" width="56" height="60" rx="12" fill="#fff"/><rect x="30" y="22" width="40" height="20" rx="4" fill="#2563eb"/><circle cx="36" cy="58" r="5" fill="#2563eb"/><circle cx="64" cy="58" r="5" fill="#2563eb"/><path d="M30 74l-8 14M70 74l8 14" stroke="#fff" stroke-width="6"/>',
 social:'<path d="M14 18h72v50H42L24 86V68H14z" fill="#fff"/><path d="M50 58l-14-13c-6-6 2-16 9-11l5 4 5-4c7-5 15 5 9 11z" fill="#f43f5e"/>',
 bifurcacao:'<path d="M50 90V54L24 28M50 54l26-26" stroke="#111" stroke-width="9" fill="none"/><path d="M12 16h26L16 38zM88 16H62l22 22z" fill="#111"/>',
 faculdade:'<path d="M50 18L6 38l44 20 44-20z" fill="#fff"/><path d="M24 48v20c14 12 38 12 52 0V48L50 60z" fill="#fff"/><path d="M88 40v26" stroke="#fff" stroke-width="5"/>',
 formatura:'<path d="M50 18L6 38l44 20 44-20z" fill="#ffd400"/><path d="M24 48v20c14 12 38 12 52 0V48L50 60z" fill="#fff"/><path d="M88 40v26" stroke="#ffd400" stroke-width="5"/>',
 empreender:'<path d="M50 8c18 12 22 34 14 58H36C28 42 32 20 50 8z" fill="#fff"/><circle cx="50" cy="34" r="8" fill="#d97706"/><path d="M36 60l-14 18 16-4M64 60l14 18-16-4M44 70l6 20 6-20" fill="#fff"/>',
 lucro:'<path d="M12 86h76M18 70l20-20 16 12 30-34" stroke="#fff" stroke-width="8" fill="none"/><path d="M64 22h24v24z" fill="#fff"/>',
 inicio:'<path d="M50 6l12 30h32L68 56l10 32-28-20-28 20 10-32L6 36h32z" fill="#fff"/>',
 final:'<path d="M22 90V10" stroke="#111" stroke-width="7"/><path d="M26 12h56l-12 18 12 18H26z" fill="#111"/>',
};

function casaSVG(c) {
  const t = TIPOS[c.tipo], s = CASA_TAM, h = s / 2;
  const escuro = ['bifurcacao','final'].includes(c.tipo);
  const tc = escuro ? '#111' : '#fff';
  const big = ['inicio','final','presidio'].includes(c.tipo) ? 1.35 : 1;
  const S = s * big, H = S / 2;
  return `<g transform="translate(${c.x},${c.y})">
  <rect x="${-H+10}" y="${-H+14}" width="${S}" height="${S}" rx="38" fill="#000" opacity=".35"/>
  <rect x="${-H}" y="${-H}" width="${S}" height="${S}" rx="38" fill="${t.cor}" stroke="#fff" stroke-width="12"/>
  <rect x="${-H+12}" y="${-H+12}" width="${S-24}" height="${S*0.42}" rx="28" fill="#fff" opacity=".16"/>
  <g transform="translate(${-S*0.2},${-S*0.34}) scale(${S*0.004})">${IC[c.tipo] || ''}</g>
  <circle cx="${-H+34}" cy="${-H+34}" r="40" fill="#111" stroke="#fff" stroke-width="6"/>
  <text x="${-H+34}" y="${-H+48}" font-family="Anton" font-size="${c.rot.length>1?36:44}" fill="#fff" text-anchor="middle">${c.rot}</text>
  ${rotulo(c.nome, S, H, tc)}
  </g>`;
}
function rotulo(nome, S, H, cor) {
  const pal = nome.split(' '); let l1 = nome, l2 = '';
  if (nome.length > 12 && pal.length > 1) { let k = 1; while (k < pal.length && pal.slice(0,k+1).join(' ').length <= 12) k++; l1 = pal.slice(0,k).join(' '); l2 = pal.slice(k).join(' '); }
  const fs = 40, y = l2 ? H - 62 : H - 30;
  return `<text x="0" y="${y}" font-family="Barlow Condensed" font-weight="800" font-size="${fs}" fill="${cor}" text-anchor="middle">${esc(l1.toUpperCase())}</text>` +
    (l2 ? `<text x="0" y="${y+38}" font-family="Barlow Condensed" font-weight="800" font-size="${fs}" fill="${cor}" text-anchor="middle">${esc(l2.toUpperCase())}</text>` : '');
}

function predios(x0, y0, x1, y1, n, pal, hMin, hMax) {
  let s = '';
  for (let i = 0; i < n; i++) {
    const w = R(70, 150), h = R(hMin, hMax), x = R(x0, x1 - w), y = R(y0 + h, y1);
    const cor = pal[Math.floor(rnd()*pal.length)];
    s += `<rect x="${x+14}" y="${y-h+16}" width="${w}" height="${h}" fill="#000" opacity=".25"/><rect x="${x}" y="${y-h}" width="${w}" height="${h}" fill="${cor}" stroke="#1e1b4b" stroke-width="5"/>`;
    for (let jy = y - h + 18; jy < y - 20; jy += 34) for (let jx = x + 14; jx < x + w - 20; jx += 30) if (rnd() > .35) s += `<rect x="${jx}" y="${jy}" width="14" height="18" fill="${rnd()>.5?'#fde68a':'#93c5fd'}"/>`;
  }
  return s;
}
function casinhas(x0, y0, x1, y1, n) {
  const pal = ['#f87171','#fb923c','#facc15','#4ade80','#38bdf8','#c084fc','#f472b6','#fef3c7'];
  let s = '';
  for (let i = 0; i < n; i++) { const w = R(40, 70), h = R(34, 56), x = R(x0, x1), y = R(y0, y1);
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${pal[i%pal.length]}" stroke="#7c2d12" stroke-width="4"/><rect x="${x+w*.35}" y="${y+h*.45}" width="${w*.25}" height="${h*.55}" fill="#78350f"/>`; }
  return s;
}
function palmeira(x, y, k = 1) {
  return `<g transform="translate(${x},${y}) scale(${k})"><path d="M0 0 C6 -40 4 -80 12 -110" stroke="#92400e" stroke-width="12" fill="none"/>
  <path d="M12 -110 c-40 -10 -70 10 -80 30 M12 -110 c40 -12 70 6 80 28 M12 -110 c-20 -30 -50 -36 -70 -30 M12 -110 c24 -30 54 -32 72 -24 M12 -110 c0 -30 6 -50 20 -60" stroke="#15803d" stroke-width="14" fill="none" stroke-linecap="round"/></g>`;
}
function rotuloBairro(x, y, txt, k = 1, cor = '#fff') {
  return `<text x="${x}" y="${y}" font-family="Anton" font-size="${70*k}" fill="${cor}" stroke="#1e1b4b" stroke-width="${14*k}" paint-order="stroke" text-anchor="middle" letter-spacing="${4*k}">${esc(txt)}</text>`;
}

export function svgMapa({ fontesCSS = '' } = {}) {
  seed = 7;
  const W = MAPA_W, H = MAPA_H;
  let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}">
<defs>${fontesCSS ? `<style>${fontesCSS}</style>` : ''}
<linearGradient id="mar" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#22d3ee"/><stop offset="1" stop-color="#0e7490"/></linearGradient>
<linearGradient id="terra" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#bef264"/><stop offset=".5" stop-color="#86efac"/><stop offset="1" stop-color="#a3e635"/></linearGradient>
<linearGradient id="neon" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff2e88"/><stop offset="1" stop-color="#ff9f1c"/></linearGradient>
<pattern id="ondas" width="120" height="60" patternUnits="userSpaceOnUse"><path d="M0 30 q30 -20 60 0 t60 0" stroke="#fff" stroke-opacity=".35" stroke-width="5" fill="none"/></pattern>
<pattern id="mangue" width="60" height="60" patternUnits="userSpaceOnUse"><circle cx="15" cy="15" r="9" fill="#166534" opacity=".5"/><circle cx="45" cy="42" r="11" fill="#14532d" opacity=".45"/></pattern>
<pattern id="cafe" width="50" height="40" patternUnits="userSpaceOnUse"><circle cx="25" cy="20" r="12" fill="#15803d"/><circle cx="22" cy="17" r="3" fill="#dc2626"/></pattern>
</defs>
<rect width="${W}" height="${H}" fill="url(#mar)"/><rect width="${W}" height="${H}" fill="url(#ondas)"/>`;
  // terra (costa leste e sul recortadas)
  s += `<path d="M0 0 H7000 C7080 300 6930 520 7040 820 C7140 1100 6960 1350 7060 1650 C7150 1950 6950 2200 7020 2500 C7080 2800 6900 3050 6950 3330 C6500 3420 6000 3330 5500 3400 C5000 3460 4400 3350 3800 3410 C3200 3460 2600 3340 2000 3420 C1400 3480 800 3380 0 3440 Z" fill="#fde68a"/>`;
  s += `<path d="M0 0 H6900 C6980 300 6830 520 6940 820 C7040 1100 6860 1350 6960 1650 C7050 1950 6850 2200 6920 2500 C6980 2800 6800 3050 6850 3260 C6500 3330 6000 3250 5500 3320 C5000 3380 4400 3270 3800 3330 C3200 3380 2600 3260 2000 3340 C1400 3400 800 3300 0 3360 Z" fill="url(#terra)"/>`;
  // ilhas: presídio e ilha do farol
  s += `<ellipse cx="7420" cy="2640" rx="430" ry="330" fill="#fde68a"/><ellipse cx="7420" cy="2640" rx="380" ry="280" fill="#a8a29e"/>
  <path d="M6900 2560 L7060 2600" stroke="#57534e" stroke-width="30"/>
  <ellipse cx="7720" cy="420" rx="170" ry="120" fill="#a8a29e"/><path d="M7690 420 l14 -220 h32 l14 220z" fill="#fff" stroke="#b91c1c" stroke-width="10"/><path d="M7700 340h60M7704 280h52" stroke="#b91c1c" stroke-width="22"/><circle cx="7720" cy="190" r="22" fill="#fde047"/><path d="M7720 190 l-260 -90 v180z" fill="#fde047" opacity=".35"/>`;
  s += rotuloBairro(7420, 3040, 'ILHA GRANDE', .7);
  // lagoa do ET
  s += `<path d="M900 2050 C1150 1900 1450 2000 1460 2250 C1480 2550 1300 2850 1050 2820 C820 2790 760 2400 900 2050Z" fill="#38bdf8" stroke="#fef9c3" stroke-width="18"/><path d="M930 2400 h400" stroke="#fff" stroke-opacity=".4" stroke-width="8"/>`;
  s += rotuloBairro(1120, 2470, 'LAGOA DO ET', .55);
  // mangue
  s += `<rect x="760" y="2860" width="840" height="200" rx="80" fill="url(#mangue)"/>`;
  // aeroporto
  s += `<g><rect x="800" y="600" width="1500" height="760" rx="40" fill="#d6d3d1" opacity=".75"/>
  <path d="M880 1180 L2220 760" stroke="#44403c" stroke-width="110"/><path d="M880 1180 L2220 760" stroke="#fff" stroke-width="10" stroke-dasharray="60 50"/>
  <path d="M900 760 L2200 1000" stroke="#44403c" stroke-width="90"/><path d="M900 760 L2200 1000" stroke="#fff" stroke-width="8" stroke-dasharray="50 50"/>
  <rect x="1250" y="1220" width="520" height="110" rx="20" fill="#e0f2fe" stroke="#1e1b4b" stroke-width="8"/>
  <path d="M1560 880 l120 -20 l60 -60 l20 10 l-30 60 l90 -10 l20 -30 l16 6 l-14 40 l10 40 l-16 4 l-20 -30 l-90 10 l20 70 l-20 6 l-50 -70 l-120 10z" fill="#fff" stroke="#1e1b4b" stroke-width="6"/></g>`;
  s += rotuloBairro(1550, 700, 'AEROPORTO INTERNACIONAL ET', .6);
  // campus Vice Tech
  s += `<rect x="2600" y="900" width="900" height="520" rx="30" fill="#e0e7ff" stroke="#4338ca" stroke-width="10"/>` + predios(2650, 960, 3450, 1400, 6, ['#a5b4fc','#c7d2fe','#818cf8'], 160, 300);
  s += rotuloBairro(3050, 1490, 'FACULDADE VICE TECH', .55);
  // centro financeiro + praça do ET
  s += `<rect x="3700" y="620" width="1550" height="980" rx="30" fill="#cbd5e1" opacity=".7"/>` + predios(3720, 640, 5230, 1500, 26, ['#f0abfc','#a78bfa','#67e8f9','#f9a8d4','#c4b5fd','#e2e8f0'], 200, 600);
  s += `<g transform="translate(4500,1560)"><circle r="120" fill="#fde68a" stroke="#1e1b4b" stroke-width="8"/>
  <ellipse cx="0" cy="-70" rx="46" ry="60" fill="#a3e635" stroke="#1e1b4b" stroke-width="7"/><ellipse cx="-18" cy="-74" rx="13" ry="18" fill="#7f1d1d"/><ellipse cx="18" cy="-74" rx="13" ry="18" fill="#7f1d1d"/><path d="M-16 -16 h32 v70 h-32z" fill="#a3e635" stroke="#1e1b4b" stroke-width="7"/></g>`;
  s += rotuloBairro(4480, 800, 'CENTRO FINANCEIRO', .8);
  s += rotuloBairro(4290, 1410, 'PRAÇA DO ET', .45, '#fde047');
  // Horizonte Tech (início)
  s += `<g transform="translate(70,2580)"><rect x="0" y="0" width="330" height="560" fill="#0f172a" stroke="#ff2e88" stroke-width="14"/>` +
    Array.from({length: 9}, (_, i) => `<rect x="30" y="${40+i*55}" width="270" height="22" fill="${i%2?'#22d3ee':'#ff2e88'}" opacity=".85"/>`).join('') +
    `<text x="165" y="-24" font-family="Anton" font-size="62" fill="#ff2e88" stroke="#fff" stroke-width="10" paint-order="stroke" text-anchor="middle">HORIZONTE</text>
    <text x="165" y="-90" font-family="Anton" font-size="44" fill="#22d3ee" stroke="#0f172a" stroke-width="10" paint-order="stroke" text-anchor="middle">TECH</text></g>`;
  // morro do cafezal (favela/periferia)
  s += `<path d="M5350 1700 C5450 1100 5800 650 6150 600 C6450 560 6500 900 6520 1700 Z" fill="#a16207" opacity=".55"/>` + casinhas(5450, 700, 6400, 1550, 120);
  s += rotuloBairro(5950, 1600, 'MORRO DO CAFEZAL', .6);
  // distrito empreendedor / vila café (dentro do laço E)
  s += `<rect x="5480" y="1950" width="1050" height="1000" rx="40" fill="url(#cafe)" opacity=".9"/>` + predios(5500, 2000, 6500, 2400, 8, ['#fed7aa','#fdba74','#fcd34d'], 120, 220);
  s += rotuloBairro(6000, 2880, 'VILA CAFÉ', .65);
  s += rotuloBairro(6000, 2510, 'DISTRITO EMPREENDEDOR', .45, '#fde047');
  // vice mall, hospital e bairros do sul
  s += `<rect x="3700" y="1950" width="1450" height="560" rx="30" fill="#e9d5ff" opacity=".8"/>` + predios(3720, 1980, 5100, 2480, 12, ['#f5d0fe','#ddd6fe','#fbcfe8'], 120, 260);
  s += rotuloBairro(4420, 2585, 'JARDIM VICE', .55);
  s += `<rect x="1900" y="2550" width="1650" height="430" rx="30" fill="#fecaca" opacity=".7"/>` + casinhas(1950, 2600, 3450, 2900, 70);
  s += rotuloBairro(2700, 2530, 'VILA OPERÁRIA', .55);
  s += `<rect x="1700" y="1650" width="1700" height="560" rx="30" fill="#bae6fd" opacity=".6"/>` + predios(1720, 1700, 3380, 2180, 14, ['#bfdbfe','#a5f3fc','#e0f2fe'], 120, 300);
  s += rotuloBairro(2550, 1620, 'BAIRRO INDUSTRIAL', .55);
  // porto (costa sul)
  s += `<g><rect x="3000" y="3240" width="900" height="120" fill="#78716c"/>` +
    Array.from({length: 10}, (_, i) => `<rect x="${3020+i*85}" y="${3180-(i%3)*40}" width="80" height="50" fill="${['#ef4444','#3b82f6','#f59e0b','#10b981'][i%4]}" stroke="#1e1b4b" stroke-width="5"/>`).join('') +
    `<path d="M3920 3260 v-260 h180 M3940 3000 l60 80" stroke="#f59e0b" stroke-width="22" fill="none"/></g>`;
  s += rotuloBairro(3450, 3520, 'PORTO DE VICE', .5);
  // praia leste: palmeiras e calçadão
  for (let y = 300; y < 3200; y += 330) s += palmeira(6860 + (y % 2 ? 30 : -10), y + 100, .9);
  s += rotuloBairro(6830, 2230, 'PRAIA DO FAROL', .5, '#fff');
  // fazendas de café no topo (fora do anel)
  s += `<rect x="900" y="80" width="5600" height="230" rx="60" fill="url(#cafe)" opacity=".8"/>`;
  s += `<path d="M5700 3380 c200 -40 500 -40 700 0" stroke="#fff" stroke-width="10" fill="none" opacity=".6"/>`;
  // ---------- estradas (o caminho) ----------
  let est = '';
  for (const c of CASAS) for (const p of c.prox) { const d = CASA[p]; est += `M${c.x} ${c.y} L${d.x} ${d.y} `; }
  const pres = CASA.P;
  s += `<path d="${est}" stroke="#1e1b4b" stroke-width="150" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="${est}" stroke="#475569" stroke-width="120" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
  <path d="${est}" stroke="#fde047" stroke-width="10" stroke-dasharray="40 40" fill="none"/>`;
  // setas de direção nas bifurcações e atalhos
  const seta = (a, b, cor, txt) => { const A = CASA[a], B = CASA[b];
    return `<path d="M${A.x} ${A.y} Q ${(A.x+B.x)/2} ${Math.min(A.y,B.y)-500} ${B.x} ${B.y}" stroke="${cor}" stroke-width="22" stroke-dasharray="50 30" fill="none" opacity=".9"/>
    <text x="${(A.x+B.x)/2}" y="${Math.min(A.y,B.y)-280}" font-family="Anton" font-size="56" fill="${cor}" stroke="#fff" stroke-width="12" paint-order="stroke" text-anchor="middle">${txt}</text>`; };
  { const A = CASA['23'], B = CASA['31'];
    s += `<path d="M${A.x} ${A.y} C ${A.x+200} 1300, ${B.x-1200} ${B.y}, ${B.x} ${B.y}" stroke="#2563eb" stroke-width="26" stroke-dasharray="60 30" fill="none" opacity=".9"/>` + rotuloBairro(5250, 1900, 'METRÔ LINHA ET: 23 → 31', .5, '#93c5fd'); }
  s += `<path d="M${CASA['18'].x} ${CASA['18'].y} C 4200 -200, 7600 800, ${pres.x} ${pres.y-280}" stroke="#111827" stroke-width="16" stroke-dasharray="20 30" fill="none" opacity=".55"/>`;
  s += `<path d="M${CASA['42'].x} ${CASA['42'].y} C 4600 3700, 7000 3500, ${pres.x-250} ${pres.y+120}" stroke="#111827" stroke-width="16" stroke-dasharray="20 30" fill="none" opacity=".55"/>`;
  // casas
  for (const c of CASAS) s += casaSVG(c);
  // título
  s += `<g transform="translate(7480,950)">
    <rect x="-470" y="-300" width="940" height="980" rx="50" fill="#0f172a" opacity=".88" stroke="url(#neon)" stroke-width="18"/>
    <text x="0" y="-120" font-family="Pacifico" font-size="170" fill="#ff2e88" stroke="#fff" stroke-width="8" paint-order="stroke" text-anchor="middle">Vice</text>
    <text x="0" y="60" font-family="Pacifico" font-size="150" fill="#ff9f1c" stroke="#fff" stroke-width="8" paint-order="stroke" text-anchor="middle">Varginha</text>
    <text x="0" y="200" font-family="Anton" font-size="96" fill="#22d3ee" text-anchor="middle" letter-spacing="6">O JOGO DA VIDA</text>
    <text x="0" y="300" font-family="Barlow Condensed" font-weight="700" font-size="54" fill="#fff" text-anchor="middle">Prática Profissional Empreendedora</text>
    <text x="0" y="370" font-family="Barlow Condensed" font-weight="600" font-size="46" fill="#cbd5e1" text-anchor="middle">E. E. Dep. Domingos de Figueiredo</text>
    <text x="0" y="480" font-family="Barlow Condensed" font-weight="700" font-size="50" fill="#fde047" text-anchor="middle">Saia da Horizonte Tech (0)</text>
    <text x="0" y="540" font-family="Barlow Condensed" font-weight="700" font-size="50" fill="#fde047" text-anchor="middle">e chegue à Ilha da Liberdade (59)</text>
  </g>`;
  // legenda (mar do sul)
  const tiposLeg = ['carta','dinamica','ligacao','salario','conta','imposto','dilema','entrevista','familia','social','prisao','volta','atalho','faculdade','empreender'];
  s += `<g transform="translate(4200,3420)"><rect x="-30" y="-60" width="${tiposLeg.length*250+40}" height="200" rx="30" fill="#0f172a" opacity=".85"/>`;
  tiposLeg.forEach((t, i) => { s += `<g transform="translate(${i*250},0)"><rect x="0" y="-40" width="80" height="80" rx="14" fill="${TIPOS[t].cor}" stroke="#fff" stroke-width="5"/><g transform="translate(8,-32) scale(.64)">${IC[t]}</g>
    <text x="40" y="100" font-family="Barlow Condensed" font-weight="700" font-size="38" fill="#fff" text-anchor="middle">${esc(TIPOS[t].rotulo.split(':')[0].split(' (')[0])}</text></g>`; });
  s += `</g>`;
  // rosa dos ventos
  s += `<g transform="translate(260,350)"><circle r="150" fill="#0f172a" opacity=".8"/><path d="M0 -130 L30 0 L0 130 L-30 0Z" fill="#ff2e88"/><path d="M-130 0 L0 30 L130 0 L0 -30Z" fill="#fff" opacity=".8"/><text y="-150" font-family="Anton" font-size="60" fill="#fff" text-anchor="middle">N</text></g>`;
  s += `</svg>`;
  return s;
}
