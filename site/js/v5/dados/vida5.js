// Vida clássica na v5: o mesmo tabuleiro da v4 (184 casas), embrulhado no formato dos tabuleiros da v5.
import { CASAS4, SEGMENTOS, TRACOS, TIPOS4, CAPITULOS, BIFURCACOES, REGIOES, MAPA_W, MAPA_H, CASA_TAM } from '../../v4/dados/tabuleiro4.js';
import { montarObjeto } from './construir5.js';
const CASAS = CASAS4.map(c => { const tr = TRACOS[c.seg] || []; let fi = 0, md = 1e18; tr.forEach((p, k) => { const d = (p[0] - c.x) ** 2 + (p[1] - c.y) ** 2; if (d < md) { md = d; fi = k; } }); return { ...c, fi }; });
export const TAB_VIDA = montarObjeto({ id: 'vida', nome: 'Vida clássica', estilo: 'cidade', W: MAPA_W, H: MAPA_H, CASA_TAM, TIPOS: TIPOS4, CAPITULOS, BIFURCACOES, REGIOES, CASAS, TRACOS, SEGMENTOS, v4: true });
