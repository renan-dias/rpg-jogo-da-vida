// Estatísticas extras da v3: carreiras, capítulos, encruzilhadas, interações, rede e epílogos.
import { CARREIRAS, NIVEIS } from './dados/carreiras3.js';
import { CAPITULOS, BIFURCACOES } from './dados/tabuleiro3.js';
const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
export function estat3(jogs, estado = {}) {
  const js = jogs.filter(j => j.status === 'ok' && !j.removido);
  const r = { n: js.length, caps: CAPITULOS.map(() => 0), forks: {}, carreiras: {}, niveis: NIVEIS.map(() => 0), publico: 0, empresas: 0, funcTurma: 0, socios: 0, autonomo: 0, semTrab: 0,
    desempMedio: 0, presentes: 0, presentesN: 0, emprestimos: { n: 0, v: 0, pagos: 0, atraso: 0, juizado: 0 }, coletivos: {}, interacoes: {}, generosos: [], conectados: [], epilogos: [], inssMedio: 0, aposentados: 0, desafios: 0 };
  let ds = 0, dn = 0, inss = 0;
  for (const [f] of Object.entries(BIFURCACOES)) r.forks[f] = [0, 0, 0];
  for (const j of js) {
    r.caps[(j.cap || 1) - 1]++;
    for (const f of Object.keys(BIFURCACOES)) { const v = (j.rota || {})[f]; r.forks[f][v == null ? 2 : v]++; }
    const e = j.emprego;
    if (!e && !j.empresa) r.semTrab++;
    if (e && e.carreira) { r.carreiras[e.carreira] = (r.carreiras[e.carreira] || 0) + 1; r.niveis[e.nivel || 0]++; }
    if (e && e.publico) r.publico++; if (e && !e.carreira && !e.publico) r.autonomo++;
    if (e) { ds += e.desemp ?? 50; dn++; }
    if (j.empresa) { r.empresas++; r.funcTurma += (j.empresa.func || []).length; r.socios += (j.empresa.socios || []).length; }
    r.presentes += (j.pres || {}).dados || 0;
    inss += j.inssMeses || 0; if (j.chegou && (j.inssMeses || 0) >= 180) r.aposentados++;
    if (j.epilogo) r.epilogos.push({ id: j.id, nome: j.nome, tit: j.epilogo.tit, selos: j.epilogo.selos || [] });
  }
  r.desempMedio = dn ? Math.round(ds / dn) : 0; r.inssMedio = js.length ? Math.round(inss / js.length / 12) : 0;
  r.generosos = js.map(j => ({ id: j.id, nome: j.nome, v: (j.pres || {}).dados || 0 })).sort((a, b) => b.v - a.v).slice(0, 5);
  r.conectados = js.map(j => ({ id: j.id, nome: j.nome, v: Object.values(j.rel || {}).filter(x => x >= 20).length })).sort((a, b) => b.v - a.v).slice(0, 5);
  for (const m of estado.emprestimos || []) { r.emprestimos.n++; r.emprestimos.v += m.v; if (m.st === 'pago') r.emprestimos.pagos++; if (m.cobrado || m.st === 'cobrado') r.emprestimos.atraso++; if (m.st === 'juizado') r.emprestimos.juizado++; if (m.st === 'perdoado') r.emprestimos.perdoados = (r.emprestimos.perdoados || 0) + 1; }
  for (const c of estado.coletivos || []) { const k = c.nome; r.coletivos[k] = r.coletivos[k] || { n: 0, total: 0, pres: 0 }; r.coletivos[k].n++; r.coletivos[k].total += c.total || 0; r.coletivos[k].pres += (c.pres || []).filter(p => p.v > 0).length; r.presentesN += (c.pres || []).filter(p => p.v > 0).length; }
  for (const i of estado.interacoes || []) r.interacoes[i.tipo] = (r.interacoes[i.tipo] || 0) + 1;
  r.desafios = (estado.desafios || []).length;
  return r;
}
// grafo da rede de amizades (SVG): nós em círculo, arestas pela relação
export function svgRede(jogs, { w = 640, h = 520, fotoDe = null } = {}) {
  const js = jogs.filter(j => j.status === 'ok' && !j.removido); const n = js.length; if (!n) return '';
  const cx = w / 2, cy = h / 2, R = Math.min(w, h) / 2 - 60; const pos = {};
  js.forEach((j, i) => { const a = -Math.PI / 2 + i / n * Math.PI * 2; pos[j.id] = [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
  let arestas = ''; const vistos = new Set();
  for (const j of js) for (const [o, v0] of Object.entries(j.rel || {})) { if (!pos[o]) continue; const k = [j.id, o].sort().join(); if (vistos.has(k)) continue; vistos.add(k);
    const outro = js.find(x => x.id === o); const v = Math.round((v0 + ((outro.rel || {})[j.id] || 0)) / 2); if (Math.abs(v) < 6) continue;
    const [x1, y1] = pos[j.id], [x2, y2] = pos[o]; arestas += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${v > 0 ? '#15803d' : '#b91c1c'}" stroke-width="${Math.min(10, 1 + Math.abs(v) / 8)}" opacity="${Math.min(.9, .25 + Math.abs(v) / 80)}" stroke-linecap="round"/>`; }
  const nos = js.map(j => { const [x, y] = pos[j.id]; const deg = Object.values(j.rel || {}).filter(v => v >= 20).length; const r = 16 + Math.min(14, deg * 2); const f = fotoDe && fotoDe(j);
    return `<g data-pid="${j.id}" style="cursor:pointer">${f ? `<clipPath id="rc-${j.id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><image href="${esc(f)}" x="${x - r}" y="${y - r}" width="${2 * r}" height="${2 * r}" clip-path="url(#rc-${j.id})" preserveAspectRatio="xMidYMid slice"/>` : `<circle cx="${x}" cy="${y}" r="${r}" fill="${j.cor || '#888'}"/>`}<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#14171c" stroke-width="3"/>
      <text x="${x}" y="${y + r + 16}" text-anchor="middle" font-size="14" font-weight="700" fill="#14171c" font-family="Barlow Condensed,Inter">${esc(String(j.nome || '').split(' ')[0])}</text></g>`; }).join('');
  return `<svg viewBox="0 0 ${w} ${h}" class="rede3" role="img" aria-label="Rede de amizades da turma">${arestas}${nos}</svg>`;
}
export const NOME_INTERACAO = { pedido: 'Pedidos de empréstimo', emprestimo: 'Empréstimos feitos', pagamento: 'Pagamentos entre amigos', presente: 'Presentes e convites respondidos', pix: 'Pix entre amigos', indicou: 'Indicações para vaga', 'convite-socio': 'Convites de sociedade', socio: 'Sociedades fechadas', proposta: 'Propostas de emprego', contrato: 'Contratações entre colegas', desafio: 'Desafios da reserva', casa: 'Divisão de apartamento', cobranca: 'Cobranças de dívida', indicacao: 'Entrevistas por indicação', demissao: 'Demissões entre colegas', encontro: 'Encontros no tabuleiro' };
export { CARREIRAS, NIVEIS };
