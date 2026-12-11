// Mapas da v5: escolhe o desenho pelo estilo do tabuleiro (cidade, mundo, estrada). A Vida clássica usa o mapa da v4.
import { svgMapa4 } from '../v4/mapa4.js';
import { svgCidade5 } from './mapa5-cidade.js';
import { svgMundo5 } from './mapa5-mundo.js';
import { svgEstrada5 } from './mapa5-estrada.js';
const cache = {};
export function svgTabuleiro5(B) { if (cache[B.id]) return cache[B.id];
  let s = B.v4 ? svgMapa4() : B.estilo === 'mundo' ? svgMundo5(B) : B.estilo === 'estrada' ? svgEstrada5(B) : svgCidade5(B);
  return (cache[B.id] = s); }
export { tiposPresentes, tempoCasa, direcaoCasa } from './mapa5-comum.js';
