// Editor de programação por blocos (1º ano e Dev Life): paleta, programa com "repetir" aninhado, teste local animado.
// A correção oficial é no servidor (mesma função executar), aqui só mostramos o robô andando.
import { executar, contarBlocos } from './dados/blocos5.js';
const NOMES = { frente: '⬆ andar', esquerda: '↺ virar esq.', direita: '↻ virar dir.', pegar: '✋ pegar', repetir: '🔁 repetir', se_livre: '❓ se livre' };
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
export function montarBlocos(el, fase, { seLivre = false, tema = 'claro' } = {}) {
  el.classList.add('blk5', 'tema-' + tema); const prog = []; let alvo = prog; let pilha = [];
  const pal = ['frente', 'esquerda', 'direita', ...(fase.caixa ? ['pegar'] : []), 'repetir', ...(seLivre ? ['se_livre'] : [])];
  el.innerHTML = `<div class="blk-fase"><b>${esc(fase.nome)}</b><span>Chegue na bandeira${fase.caixa ? ' com a caixa' : ''}. Meta: até ${fase.max} blocos.</span>${fase.dica ? `<em>Dica: ${esc(fase.dica)}</em>` : ''}</div>
    <div class="blk-grade"></div><div class="blk-pal">${pal.map(t => `<button data-b="${t}">${NOMES[t]}</button>`).join('')}</div>
    <div class="blk-cab"><span>Programa · <b class="blk-n">0</b> blocos</span><button class="blk-sair" hidden>⤴ sair do repetir</button></div><div class="blk-prog"></div>
    <div class="blk-acoes"><button class="btn sec" data-testar>▶ Testar</button><button class="btn sec" data-limpar>Limpar</button></div><div class="blk-res"></div>`;
  const grade = el.querySelector('.blk-grade'), lista = el.querySelector('.blk-prog'), res = el.querySelector('.blk-res');
  const M = fase.mapa; const H = M.length, W = M[0].length, T = 36;
  const robo = (x, y, d, caixa) => `<g class="blk-robo" style="transform:translate(${x * T + T / 2}px,${y * T + T / 2}px) rotate(${d * 90}deg)"><circle r="13" fill="#1a73e8" stroke="#fff" stroke-width="3"/><path d="M4 -7 L13 0 L4 7Z" fill="#fff"/>${caixa ? '<rect x="-7" y="-7" width="10" height="10" fill="#b5651d" stroke="#fff" stroke-width="1.5"/>' : ''}</g>`;
  const desenharGrade = (pos = null) => { let s = `<svg viewBox="0 0 ${W * T} ${H * T}" width="100%" style="max-height:220px">`; let ini = null;
    M.forEach((l, y) => l.split('').forEach((c, x) => { const f = c === '#' ? '#455a64' : c === 'A' ? '#4fc3f7' : '#eceff1'; s += `<rect x="${x * T + 1}" y="${y * T + 1}" width="${T - 2}" height="${T - 2}" rx="5" fill="${f}"/>`;
      if (c === 'F') s += `<text x="${x * T + T / 2}" y="${y * T + T * .72}" text-anchor="middle" font-size="22">🏁</text>`; if (c === 'C') s += `<rect class="blk-cx" x="${x * T + 9}" y="${y * T + 9}" width="${T - 18}" height="${T - 18}" rx="3" fill="#b5651d"/>`; if (c === 'S') ini = [x, y, 0]; }));
    const p = pos || ini; s += robo(p[0], p[1], p[2], p[3]); grade.innerHTML = s + '</svg>'; };
  const pintar = () => { const item = (b, i, pai) => `<div class="blk-b t-${b.t} ${b.c === alvo ? 'alvo' : ''}" data-i="${i}">${b.t === 'repetir' ? `<div class="blk-l"><button class="blk-ent" data-ent>🔁 repetir</button><span class="blk-num"><button data-menos>−</button><b>${b.n}</b><button data-mais>+</button>×</span><button class="blk-x" data-x>×</button></div><div class="blk-filhos">${b.c.map((f, k) => item(f, k, b)).join('') || '<i class="blk-vazio">toque em 🔁 e depois nos blocos</i>'}</div>` : b.t === 'se_livre' ? `<div class="blk-l"><button class="blk-ent" data-ent>❓ se o caminho está livre</button><button class="blk-x" data-x>×</button></div><div class="blk-filhos">${b.c.map((f, k) => item(f, k, b)).join('') || '<i class="blk-vazio">toque para colocar blocos aqui</i>'}</div>` : `<div class="blk-l"><span>${NOMES[b.t]}</span><button class="blk-x" data-x>×</button></div>`}</div>`;
    lista.innerHTML = prog.map((b, i) => item(b, i)).join('') || '<p class="blk-vazio">Toque nos blocos acima para montar o programa.</p>'; el.querySelector('.blk-n').textContent = contarBlocos(prog); el.querySelector('.blk-sair').hidden = alvo === prog;
    // ligar botões (resolve o bloco pelo caminho de índices)
    const blocoDe = (node) => { const cam = []; let n = node; while (n && n !== lista) { if (n.classList && n.classList.contains('blk-b')) cam.unshift(+n.dataset.i); n = n.parentElement; } let arr = prog, b = null, pai = prog; for (const i of cam) { b = arr[i]; pai = arr; arr = b.c || []; } return [b, pai]; };
    lista.querySelectorAll('[data-x]').forEach(x => x.onclick = (e) => { e.stopPropagation(); const [b, pai] = blocoDe(x); pai.splice(pai.indexOf(b), 1); if (b.c === alvo || contem(b, alvo)) { alvo = prog; pilha = []; } pintar(); });
    lista.querySelectorAll('[data-ent]').forEach(x => x.onclick = (e) => { e.stopPropagation(); const [b] = blocoDe(x); pilha.push(alvo); alvo = b.c; pintar(); });
    lista.querySelectorAll('[data-mais],[data-menos]').forEach(x => x.onclick = (e) => { e.stopPropagation(); const [b] = blocoDe(x); b.n = Math.max(2, Math.min(9, b.n + (x.dataset.mais != null ? 1 : -1))); pintar(); }); };
  const contem = (b, a) => !!(b.c && (b.c === a || b.c.some(f => contem(f, a))));
  el.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { const t = b.dataset.b; const nb = t === 'repetir' ? { t, n: 3, c: [] } : t === 'se_livre' ? { t, c: [] } : { t }; alvo.push(nb); if (nb.c) { pilha.push(alvo); alvo = nb.c; } pintar(); res.textContent = ''; });
  el.querySelector('.blk-sair').onclick = () => { alvo = pilha.pop() || prog; pintar(); };
  el.querySelector('[data-limpar]').onclick = () => { prog.length = 0; alvo = prog; pilha = []; pintar(); desenharGrade(); res.textContent = ''; };
  el.querySelector('[data-testar]').onclick = async () => { const r = executar(fase, prog); let k = 0; let caixa = false;
    for (const p of r.rastro) { const [x, y] = p; if (M[y] && M[y][x] === 'C') caixa = true; desenharGrade([x, y, p[2], caixa]); k++; await new Promise(ok => setTimeout(ok, 260)); }
    res.className = 'blk-res ' + (r.ok ? 'ok' : 'erro'); res.textContent = r.ok ? `Funcionou! ${contarBlocos(prog)} blocos (meta ${fase.max}).` : (r.erro || 'Não chegou na bandeira.'); };
  desenharGrade(); pintar();
  return { prog: () => JSON.parse(JSON.stringify(prog)), blocos: () => contarBlocos(prog) };
}
