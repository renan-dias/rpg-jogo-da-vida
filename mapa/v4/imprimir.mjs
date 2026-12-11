// Gera mapa-impressao.html do tabuleiro v4: 12 folhas A4 paisagem (4 colunas x 3 linhas) com faixa de sobreposição + folha de legenda
import fs from 'fs'; import { svgMapa4, svgLegenda4 } from '../../site/js/v4/mapa4.js';
const svg = svgMapa4({ impressao: true });
const corpo = svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
const COLS = 4, ROWS = 3, CW = 2770, CH = 1900, OV = 100, ML = 10, MT = 13, S = .094; // S = mm por unidade do mapa
const TOT = COLS * ROWS;
let pags = `<section class="pg">${svgLegenda4().replace('<svg ', '<svg class="leg" ')}</section>`;
for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
  const n = r * COLS + c + 1, x0 = c * CW, y0 = r * CH;
  const w = CW + (c < COLS - 1 ? OV : 0), h = CH + (r < ROWS - 1 ? OV : 0);
  let extra = '';
  if (c < COLS - 1) extra += `<rect x="${x0 + CW}" y="${y0}" width="${OV}" height="${h}" fill="url(#hach)"/><text transform="translate(${x0 + CW + 64},${y0 + h / 2}) rotate(90)" font-family="Roboto,Arial" font-weight="700" font-size="46" fill="#202124" text-anchor="middle">SOBREPOR · FOLHA ${n + 1} AQUI</text>`;
  if (r < ROWS - 1) extra += `<rect x="${x0}" y="${y0 + CH}" width="${w}" height="${OV}" fill="url(#hach)"/><text x="${x0 + CW / 2}" y="${y0 + CH + 66}" font-family="Roboto,Arial" font-weight="700" font-size="46" fill="#202124" text-anchor="middle">SOBREPOR · FOLHA ${n + COLS} AQUI</text>`;
  if (c > 0) extra += `<path d="M${x0} ${y0} V${y0 + h}" stroke="#202124" stroke-width="6" stroke-dasharray="30 18"/>`;
  if (r > 0) extra += `<path d="M${x0} ${y0} H${x0 + w}" stroke="#202124" stroke-width="6" stroke-dasharray="30 18"/>`;
  const cruz = (x, y) => `<g stroke="#202124" stroke-width="5"><path d="M${x - 40} ${y}h80M${x} ${y - 40}v80"/><circle cx="${x}" cy="${y}" r="22" fill="none"/></g>`;
  if (c < COLS - 1) extra += cruz(x0 + CW + OV / 2, y0 + 300) + cruz(x0 + CW + OV / 2, y0 + CH - 300);
  if (r < ROWS - 1) extra += cruz(x0 + 500, y0 + CH + OV / 2) + cruz(x0 + CW - 500, y0 + CH + OV / 2);
  const loc = Array.from({ length: TOT }, (_, k) => `<rect x="${(k % COLS) * 9}" y="${Math.floor(k / COLS) * 7}" width="8" height="6" fill="${k === n - 1 ? '#1a73e8' : '#e8eaed'}" stroke="#202124" stroke-width=".4"/>`).join('');
  const lados = [c > 0 ? 'esquerda' : '', r > 0 ? 'superior' : ''].filter(Boolean).join(' e ');
  pags += `<section class="pg">
  <svg class="mapa" style="left:${ML}mm;top:${MT}mm;width:${(w * S).toFixed(2)}mm;height:${(h * S).toFixed(2)}mm" viewBox="${x0} ${y0} ${w} ${h}" xmlns="http://www.w3.org/2000/svg">
   <defs><pattern id="hach" width="40" height="40" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="40" height="40" fill="#fff" opacity=".55"/><path d="M0 0v40" stroke="#202124" stroke-width="6" opacity=".3"/></pattern></defs>
   <g font-family="Roboto,'Segoe UI',Arial,sans-serif">${corpo}</g>${extra}</svg>
  <svg class="marcas" viewBox="0 0 297 210" xmlns="http://www.w3.org/2000/svg">
   <g transform="translate(${ML},1.8)"><g transform="scale(.6)">${loc}</g>
    <text x="26" y="3.8" font-family="Roboto,Arial" font-weight="700" font-size="4">FOLHA ${n} DE ${TOT} · LINHA ${r + 1}, COLUNA ${c + 1} · Vice Maps · O Jogo da Vida v4 (184 casas, 18 aos 65)</text>
    <text x="26" y="8.3" font-family="Roboto,Arial" font-size="3.1">${lados ? `Recorte na linha tracejada (borda ${lados}) e cole por cima da faixa SOBREPOR da folha vizinha, alinhando as cruzes.` : 'Folha base: não recorte. As folhas 2 e 5 são coladas por cima das faixas SOBREPOR desta folha.'} Imprima em A4 paisagem, escala 100%.</text>
   </g></svg></section>`;
}
fs.writeFileSync(new URL('./mapa-impressao.html', import.meta.url), `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Vice Maps v4 · 12 folhas A4</title>
<style>@page{size:A4 landscape;margin:0}html,body{margin:0}.pg{position:relative;width:297mm;height:210mm;overflow:hidden;page-break-after:always;background:#fff}
.pg:last-child{page-break-after:auto}.leg{width:297mm;height:210mm;display:block}.mapa{position:absolute}.marcas{position:absolute;left:0;top:0;width:297mm;height:210mm}</style></head><body>${pags}</body></html>`);
console.log('ok', TOT, 'folhas');
