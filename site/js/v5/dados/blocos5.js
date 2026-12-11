// Fases de programação por blocos (grade com robô). Usado no 1º ano (Vice Jobs) e no Dev Life (cyberdeck).
// Mapa: '#' parede, '.' livre, 'S' início (olhando para a direita), 'F' objetivo, 'C' caixa para pegar (opcional), 'A' água/buraco.
// Blocos: frente, esquerda, direita, pegar, repetir N { ... }, se_livre { ... } (só no Dev Life a partir do nível 2).
export const FASES = [
  { id: 'b1', nome: 'Primeiros passos', max: 4, mapa: ['#####', '#S.F#', '#####'] },
  { id: 'b2', nome: 'Virar a esquina', max: 5, mapa: ['#####', '#S..#', '###.#', '###F#', '#####'] },
  { id: 'b3', nome: 'Repetir é preguiça boa', max: 4, mapa: ['########', '#S.....F#', '########'], dica: 'Use o bloco repetir.' },
  { id: 'b4', nome: 'Escada', max: 6, mapa: ['#######', '#S.####', '##..###', '###..##', '####.F#', '#######'], dica: 'Ande uma vez e repita o degrau: direita, frente, esquerda, frente.' },
  { id: 'b5', nome: 'Pegue a caixa', max: 8, mapa: ['#######', '#S.C..#', '#####.#', '#####F#', '#######'], caixa: true },
  { id: 'b6', nome: 'Volta no quarteirão', max: 8, mapa: ['#######', '#S...##', '#.##.##', '#F...##', '#######'], dica: 'Vire duas vezes para o mesmo lado.' },
  { id: 'b7', nome: 'Zigue-zague', max: 16, mapa: ['#########', '#S.#...##', '##.#.#.##', '##...#.F#', '#########'] },
  { id: 'b8', nome: 'Espiral', max: 9, mapa: ['#######', '#S....#', '####..#', '#F...##', '#######'] },
];
const DIR = [[1, 0], [0, 1], [-1, 0], [0, -1]]; // direita, baixo, esquerda, cima
// executa um programa (lista de blocos) numa fase; devolve { ok, passos, rastro, erro }
export function executar(fase, prog, limite = 200) {
  const M = fase.mapa.map(l => l.split('')); let x = 0, y = 0, d = 0, caixa = false, passos = 0; const rastro = [];
  M.forEach((l, yy) => l.forEach((c, xx) => { if (c === 'S') { x = xx; y = yy; } }));
  rastro.push([x, y, d]);
  const livre = (xx, yy) => M[yy] && M[yy][xx] && M[yy][xx] !== '#' && M[yy][xx] !== 'A';
  let erro = null, fim = false;
  const run = (lst) => { for (const b of lst || []) { if (erro || fim) return; if (++passos > limite) { erro = 'Programa longo demais (laço infinito?)'; return; }
    if (b.t === 'frente') { const nx = x + DIR[d][0], ny = y + DIR[d][1]; if (!livre(nx, ny)) { erro = 'Bateu na parede'; return; } x = nx; y = ny; }
    else if (b.t === 'esquerda') d = (d + 3) % 4; else if (b.t === 'direita') d = (d + 1) % 4;
    else if (b.t === 'pegar') { if (M[y][x] === 'C') { caixa = true; M[y][x] = '.'; } else { erro = 'Não tem caixa aqui'; return; } }
    else if (b.t === 'repetir') { for (let k = 0; k < Math.min(20, +b.n || 0); k++) run(b.c); }
    else if (b.t === 'se_livre') { const nx = x + DIR[d][0], ny = y + DIR[d][1]; if (livre(nx, ny)) run(b.c); }
    rastro.push([x, y, d]); if (M[y][x] === 'F' && (!fase.caixa || caixa)) { fim = true; return; } } };
  run(prog);
  const ok = !erro && M[y][x] === 'F' && (!fase.caixa || caixa);
  return { ok, passos, rastro, erro: ok ? null : erro || (fase.caixa && !caixa ? 'Faltou pegar a caixa' : 'Não chegou no objetivo') };
}
export const contarBlocos = (prog) => (prog || []).reduce((s, b) => s + 1 + (b.c ? contarBlocos(b.c) : 0), 0);
