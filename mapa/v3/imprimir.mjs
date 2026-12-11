// Gera mapa-impressao.html (9 folhas A4 paisagem, montagem 3x3 com faixa de sobreposição)
import fs from 'fs'; import { svgMapa3 } from '../../site/js/v3/mapa3.js';
const svg = svgMapa3({ impressao: true });
const corpo = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const CW = 2670, CH = 1800, OV = 100, ML = 12, MT = 13; // mm*10
let pags = '';
for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) {
  const n = r * 3 + c + 1, x0 = c * CW, y0 = r * CH;
  const w = CW + (c < 2 ? OV : 0), h = CH + (r < 2 ? OV : 0);
  let extra = '';
  if (c < 2) extra += `<rect x="${x0+CW}" y="${y0}" width="${OV}" height="${h}" fill="url(#hach)"/><text transform="translate(${x0+CW+62},${y0+h/2}) rotate(90)" font-family="Anton" font-size="44" fill="#111" text-anchor="middle">SOBREPOR — FOLHA ${n+1} AQUI</text>`;
  if (r < 2) extra += `<rect x="${x0}" y="${y0+CH}" width="${w}" height="${OV}" fill="url(#hach)"/><text x="${x0+CW/2}" y="${y0+CH+66}" font-family="Anton" font-size="44" fill="#111" text-anchor="middle">SOBREPOR — FOLHA ${n+3} AQUI</text>`;
  // linhas de corte (bordas que serão coladas por cima da vizinha)
  if (c > 0) extra += `<path d="M${x0} ${y0} V${y0+h}" stroke="#111" stroke-width="6" stroke-dasharray="30 18"/>`;
  if (r > 0) extra += `<path d="M${x0} ${y0} H${x0+w}" stroke="#111" stroke-width="6" stroke-dasharray="30 18"/>`;
  // cruzes de registro
  const cruz = (x, y) => `<g stroke="#111" stroke-width="5"><path d="M${x-40} ${y}h80M${x} ${y-40}v80"/><circle cx="${x}" cy="${y}" r="22" fill="none"/></g>`;
  if (c < 2) extra += cruz(x0+CW+OV/2, y0+300) + cruz(x0+CW+OV/2, y0+CH-300);
  if (r < 2) extra += cruz(x0+500, y0+CH+OV/2) + cruz(x0+CW-500, y0+CH+OV/2);
  const loc = Array.from({length: 9}, (_, k) => `<rect x="${(k%3)*9}" y="${Math.floor(k/3)*7}" width="8" height="6" fill="${k===n-1?'#ff2e88':'#ddd'}" stroke="#111" stroke-width=".4"/>`).join('');
  pags += `<section class="pg">
  <svg class="mapa" style="left:${ML}mm;top:${MT}mm;width:${w/10}mm;height:${h/10}mm" viewBox="${x0} ${y0} ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
   <defs><pattern id="hach" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#fff" opacity=".55"/><path d="M0 0v40" stroke="#111" stroke-width="6" opacity=".35"/></pattern></defs>
   <g font-family="'Barlow Condensed','Arial Narrow',Arial">${corpo}</g>${extra}</svg>
  <svg class="marcas" viewBox="0 0 297 210" xmlns="http://www.w3.org/2000/svg">
   <g stroke="#000" stroke-width=".25">
    <path d="M${ML-6} ${MT}h4M${ML} ${MT-6}v4"/><path d="M${ML+CW/10+2} ${MT}h4M${ML+CW/10} ${MT-6}v4"/>
    <path d="M${ML-6} ${MT+CH/10}h4M${ML} ${MT+CH/10+(r<1?OV/10:0)+2}v4"/><path d="M${ML+CW/10+(c<2?OV/10:0)+2} ${MT+CH/10}h4M${ML+CW/10} ${MT+CH/10+(r<1?OV/10:0)+2}v4"/>
   </g>
   <g transform="translate(${ML},1.6)"><g transform="scale(.62)">${loc}</g>
    <text x="20" y="3.6" font-family="Barlow Condensed" font-weight="700" font-size="4.2">FOLHA ${n} DE 9 · LINHA ${r+1}, COLUNA ${c+1} · Vice Varginha v3 — O Jogo da Vida (18 aos 65)</text>
    <text x="20" y="8.2" font-family="Barlow Condensed" font-size="3.4">${c>0||r>0?'Recorte na linha tracejada (borda '+[c>0?'esquerda':'',r>0?'superior':''].filter(Boolean).join(' e ')+') e cole por cima da faixa SOBREPOR da folha vizinha, alinhando as cruzes.':'Folha base: não recorte. As folhas 2 e 4 são coladas por cima das faixas SOBREPOR desta folha.'} Imprima em A4 paisagem, escala 100%.</text>
   </g>
  </svg></section>`;
}
fs.writeFileSync(new URL('./mapa-impressao.html', import.meta.url), `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Mapa Vice Varginha v3 — 9 folhas A4</title>
<style>@font-face{font-family:'Barlow Condensed';src:url(file:///workspace/rpg-jogo-da-vida/site/fonts/BarlowCondensed-SemiBold.ttf);font-weight:600}@font-face{font-family:'Barlow Condensed';src:url(file:///workspace/rpg-jogo-da-vida/site/fonts/BarlowCondensed-Bold.ttf);font-weight:700}@font-face{font-family:'Barlow Condensed';src:url(file:///workspace/rpg-jogo-da-vida/site/fonts/BarlowCondensed-ExtraBold.ttf);font-weight:800}@font-face{font-family:'Anton';src:url(file:///workspace/rpg-jogo-da-vida/site/fonts/Anton-Regular.ttf)}@page{size:A4 landscape;margin:0}html,body{margin:0}.pg{position:relative;width:297mm;height:210mm;overflow:hidden;page-break-after:always;background:#fff}
.mapa{position:absolute}.marcas{position:absolute;left:0;top:0;width:297mm;height:210mm}</style></head><body>${pags}</body></html>`);
console.log('ok');
