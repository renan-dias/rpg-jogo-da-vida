// GERADO por scripts/v5/gerar-relatorio5.py a partir de js/v4/relatorio4.js. Não edite à mão.
// Apresentação dos resultados da turma v4 (com bens): números, trajetórias, carreiras, rede da turma e epílogos. Usa a sessão do painel do professor.
import { esc, fotoUrl } from '../app/api.js';
import { svgRede, NOME_INTERACAO } from '../v3/estat3.js';
import { estat4 as estat3, NOME_MODO, NOME_MORADA } from '../v4/estat4.js';
import { CAPITULOS, BIFURCACOES } from '../v4/dados/tabuleiro4.js';
import { MODOS as MODOS_JOGO } from './dados/tabs5.js';
import { CARREIRAS, NIVEIS } from '../v3/dados/carreiras3.js';
import { estatisticas, porquesDe, CATS, PERFIS, brl, TIPO_EMPREGO, VIA } from '../v2/estat2.js';
import { perfilDominante, patrimonio } from '../v2/regras.js';

const $ = (s) => document.querySelector(s);
const ses = JSON.parse(localStorage.getItem('vv5-mestre') || 'null');
const pc = (new URLSearchParams(location.search).get('c') || '').toUpperCase();
const barra = (rot, val, max, txt, cls = '') => `<div class="barra"><span>${esc(rot)}</span><span class="t"><i class="${cls}" style="width:${max ? Math.max(1, Math.abs(val) / max * 100) : 0}%"></i></span><span class="v">${txt ?? val}</span></div>`;

async function carregar() {
  if (!ses || (pc && ses.c !== pc)) { $('#app').innerHTML = `<div class="slide on capa"><h1>Abra pelo painel do professor</h1><p>Esta apresentação usa a sessão do painel. Entre em <a style="color:#fff" href="/mestre">/mestre</a>, retome a sala e clique em “Apresentar resultados”.</p></div>`; return; }
  const r = await fetch(`/api/sync?c=${ses.c}&t=${encodeURIComponent(ses.t)}&v=-1&s=0&e=0&ps=0`, { cache: 'no-store' }); const d = await r.json();
  if (!r.ok) { $('#app').innerHTML = `<div class="slide on capa"><h1>Não consegui abrir a sala</h1><p>${esc(d.erro || '')}</p></div>`; return; }
  montar(d.estado, d.jogadores || []);
}

function montar(est, lista) {
  const S = estatisticas(lista); const sl = []; const modo = est.modo || 'vida'; const vida = modo === 'vida';
  const data = new Date().toLocaleDateString('pt-BR', { day: '2-digit', month: 'long', year: 'numeric' });
  sl.push(`<div class="slide capa"><div class="marca">Vice<br>Varginha</div><h2 style="margin-top:4vh;font-size:5vh">O que a turma ${esc(est.turma || '')} fez com a própria vida</h2><p style="font-size:3vh;margin:0">${MODOS_JOGO[modo].ic} ${esc(MODOS_JOGO[modo].nome)}</p><p style="color:#cbd5e1">${S.n} jogadores · ${data} · Prática Profissional Empreendedora</p></div>`);
  if (!S.n) { sl.push(`<div class="slide"><h1>Ninguém jogou ainda</h1></div>`); return render(sl); }
  sl.push(`<div class="slide"><h1>A turma em números</h1><div class="num-grande" style="grid-template-columns:repeat(4,1fr);gap:2vh">
    <div><b>${S.n}</b><span>jogadores · ${S.chegaram} chegaram ao fim</span></div><div><b>${brl(S.pl.mediana)}</b><span>patrimônio da pessoa do meio</span></div><div><b>${brl(S.pl.max)}</b><span>maior patrimônio</span></div><div><b class="neg">${brl(S.pl.min)}</b><span>menor patrimônio</span></div>
    <div><b class="neg">${brl(S.juros)}</b><span>pagos em juros</span></div><div><b class="pos">${brl(S.rend)}</b><span>ganhos com investimentos</span></div><div><b>${S.negativados}</b><span>com nome negativado</span></div><div><b>${S.comReserva}</b><span>com reserva de 3 meses</span></div></div>
    <p style="margin-top:4vh">Mesma cidade, mesmos preços, mesmos dados. A diferença veio das escolhas, e de um pouco de sorte.</p></div>`);
  const maxP = Math.max(...Object.values(S.perfis), 1);
  sl.push(`<div class="slide"><h1>Como a turma decide</h1><div class="duas"><div>${Object.entries(S.perfis).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra((PERFIS[k] || {}).nome || k, n, maxP, n)).join('')}</div>
    <div>${Object.entries(S.perfis).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([k]) => `<p><b>${esc((PERFIS[k] || {}).nome || k)}</b>: ${esc((PERFIS[k] || {}).txt || '')}</p>`).join('')}</div></div></div>`);
  const ent = Object.entries(S.livro).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]).slice(0, 6); const sai = Object.entries(S.livro).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]).slice(0, 9);
  const maxL = Math.max(...[...ent, ...sai].map(([, v]) => Math.abs(v)), 1);
  sl.push(`<div class="slide"><h1>Para onde foi o dinheiro</h1><div class="duas"><div><h2 class="pos">Entrou</h2>${ent.map(([k, v]) => barra(CATS[k] || k, v, maxL, brl(v), 'pos')).join('')}</div><div><h2 class="neg">Saiu</h2>${sai.map(([k, v]) => barra(CATS[k] || k, v, maxL, brl(v), 'neg')).join('')}</div></div></div>`);
  sl.push(`<div class="slide"><h1>Juros: contra ou a favor</h1><div class="duas"><div><div class="num-grande" style="grid-template-columns:1fr"><div><b class="neg">${brl(S.juros)}</b><span>a turma pagou de juros (cartão, cheque especial, empréstimo, contas atrasadas)</span></div><div><b class="pos">${brl(S.rend)}</b><span>a turma recebeu de rendimentos (poupança, CDB, Tesouro)</span></div></div></div>
    <div><p>Juros compostos funcionam igual nos dois sentidos: quem deve paga juros sobre juros; quem investe recebe juros sobre juros.</p><p>No jogo, o rotativo do cartão cobra 14% ao mês (mais de 300% ao ano). O CDB que acompanha a Selic rendeu perto de ${String((est.econ || {}).selic || 14.25).replace('.', ',')}% ao ano.</p>
    <p><b>${S.comDivida}</b> terminaram devendo. <b>${S.comReserva}</b> terminaram com reserva de emergência.</p></div></div></div>`);
  sl.push(`<div class="slide"><h1>Golpes e apostas</h1><div class="num-grande" style="grid-template-columns:repeat(3,1fr);gap:2vh"><div><b>${S.golpes.caiu}</b><span>golpes que funcionaram</span></div><div><b>${S.golpes.evitou}</b><span>golpes que a turma percebeu</span></div><div><b class="neg">${brl(S.golpes.valor)}</b><span>perdidos em golpes</span></div>
    <div><b>${S.apostas.apostadores}</b><span>apostaram no Apostou!</span></div><div><b class="${S.apostas.saldo < 0 ? 'neg' : 'pos'}">${brl(S.apostas.saldo)}</b><span>saldo das apostas da turma</span></div><div><b>${brl(S.compras)}</b><span>em compras e delivery</span></div></div>
    <p style="margin-top:3vh">Banco não pede senha por mensagem. Vaga de emprego não cobra taxa. Promessa de dobrar dinheiro em 30 dias é golpe. E na aposta, a casa sempre ganha no longo prazo.</p></div>`);
  sl.push(`<div class="slide"><h1>Estudo e trabalho</h1><div class="duas"><div><h2>Estudo</h2><p>${S.educ.fizeramEnem} fizeram o Enem · média ${S.educ.enemMedia || '—'} · ${S.educ.formados} se formaram</p>${Object.entries(S.educ.vias).map(([k, n]) => barra(VIA[k] || k, n, S.n, n)).join('')}
    <p style="font-size:2vh">SiSU usa a nota do Enem para vagas em universidades públicas. ProUni dá bolsa em particular para quem tem renda baixa. FIES financia a mensalidade: vira dívida depois de formado.</p></div>
    <div><h2>Trabalho no fim</h2>${Object.entries(S.emprego).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(TIPO_EMPREGO[k] || k, n, S.n, n)).join('')}</div></div></div>`);
  sl.push(`<div class="slide"><h1>A vida aconteceu</h1><div class="duas"><div><h2>Onde moram</h2>${Object.entries(S.moradia).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, S.n, n)).join('')}</div>
    <div><h2>Relacionamento</h2>${Object.entries(S.relacao).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, S.n, n)).join('')}<p>${S.filhos} filho(s) na turma. Um filho custa por volta de R$ 950 por mês no jogo.</p></div></div></div>`);
  { const B = estat3(lista, est).bens; const mx = (o) => Math.max(1, ...Object.values(o));
    sl.push(`<div class="slide"><h1>Carro, celular e casa</h1><div class="num-grande" style="grid-template-columns:repeat(4,1fr);gap:2vh"><div><b>${B.n - B.semCarro}</b><span>compraram veículo · ${B.cnh} tiraram CNH</span></div><div><b>${B.morada.propria || 0}</b><span>moram em casa própria · ${B.morada.aluguel || 0} no aluguel</span></div><div><b>${B.imoveis}</b><span>imóveis comprados · ${B.alugando} alugados para alguém</span></div><div><b class="neg">${brl(B.jurosAFrente)}</b><span>de juros contratados em financiamento, consórcio e crediário</span></div></div>
      <div class="duas" style="margin-top:3vh"><div><h2>Como pagaram o carro</h2>${Object.entries(B.modos).map(([k, n]) => barra(NOME_MODO[k] || k, n, B.n, n)).join('') || '<p>Ninguém comprou carro.</p>'}<h2>Veículos</h2>${Object.entries(B.carros).sort((a, b) => b[1] - a[1]).slice(0, 5).map(([k, n]) => barra(k, n, mx(B.carros), n)).join('')}</div>
      <div><h2>Celulares no fim</h2>${Object.entries(B.celFaixa).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(B.celFaixa), n)).join('')}</div></div></div>`);
    const top = B.lista.filter(b => b.jurosAFrente > 0).slice(0, 8); const mxJ = Math.max(1, ...top.map(b => b.jurosAFrente));
    sl.push(`<div class="slide"><h1>O preço do parcelado</h1><div class="duas"><div>${top.map(b => barra(b.nome, b.jurosAFrente, mxJ, brl(b.jurosAFrente), 'neg')).join('') || '<p>Ninguém financiou nada. Turma à vista!</p>'}</div>
      <div><p>Carro financiado a 1,89% ao mês em 48 vezes sai quase 50% mais caro. Crediário de loja a 4,9% ao mês dobra o preço do celular em pouco mais de um ano. Financiamento de casa em 30 anos: os juros passam do valor do imóvel.</p><p>SAC começa com parcela alta e vai caindo; Price é fixa, mas paga mais juros no total.</p><p class="pergunta">Quando vale a pena financiar? E quando é melhor esperar e juntar?</p></div></div></div>`); }
  for (const d of S.decisoes.slice(0, 3)) { const mx = Math.max(...Object.values(d.ops));
    sl.push(`<div class="slide"><h1>Decisão que dividiu a turma</h1><h2>${esc(d.tit)}</h2>${Object.entries(d.ops).sort((a, b) => b[1] - a[1]).map(([t, n]) => barra(t, n, mx, n)).join('')}<p class="pergunta">Quem escolheu diferente: por quê?</p></div>`); }
  const qs = S.perguntas.filter(q => q.tot).slice(0, 4);
  if (qs.length) sl.push(`<div class="slide"><h1>O que vocês responderam</h1><div class="duas">${qs.map(q => { const mx = Math.max(...q.op.map(o => o.n), 1); return `<div><h2 style="font-size:2.8vh">${esc(q.t)}</h2>${q.op.map(o => barra(o.t, o.n, mx, o.n)).join('')}</div>`; }).join('')}</div></div>`);
  const rk = S.ranking.slice(0, 10); const mxR = Math.max(...rk.map(r => Math.abs(r.pl)), 1);
  sl.push(`<div class="slide"><h1>Patrimônio no fim</h1>${rk.map((r, i) => barra(`${i + 1}. ${r.nome} · ${r.perfil}`, r.pl, mxR, brl(r.pl), r.pl < 0 ? 'neg' : 'pos')).join('')}<p>Patrimônio = o que você tem (conta, investimentos, imóvel, FGTS) menos o que você deve.</p></div>`);
  const be = S.bemEstar.slice(0, 5);
  sl.push(`<div class="slide"><h1>Dinheiro não é tudo</h1><p>Mais felizes e saudáveis no fim do jogo:</p>${be.map(r => barra(r.nome, (r.attr.fel || 0) + (r.attr.sau || 0), 200, `${r.attr.fel || 0} + ${r.attr.sau || 0}`)).join('')}<p class="pergunta">Quem está nas duas listas? Dá para ter as duas coisas?</p></div>`);
  // fichas individuais, 6 por slide
  const js = lista.filter(j => j.status === 'ok' && !j.removido && (j.v === 5 || j.v5)).sort((a, b) => a.nome.localeCompare(b.nome));
  for (let i = 0; i < js.length; i += 6) sl.push(`<div class="slide"><h1>Por que deu nisso?</h1><div class="cards">${js.slice(i, i + 6).map(j => { const p = perfilDominante(j); return `<div class="card"><b class="n">${esc(j.nome)}</b><span class="peq">${esc(p.nome)} · ${brl(patrimonio(j))}</span><ul>${porquesDe(j).slice(0, 4).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>`; }).join('')}</div></div>`);
  const X = estat3(lista, est);
  if (vida) sl.push(`<div class="slide"><h1>Trajetórias</h1><div class="duas"><div><h2>Onde cada um parou</h2>${CAPITULOS.map((C, i) => barra(`${C.n}. ${C.nome}`, X.caps[i], Math.max(1, ...X.caps), X.caps[i])).join('')}</div>
    <div><h2>Encruzilhadas</h2>${Object.entries(BIFURCACOES).map(([f, b]) => `<p style="margin:1.2vh 0 .4vh"><b>${esc(b.tit)}</b></p>${barra(b.op[0], X.forks[f][0], X.n, X.forks[f][0])}${barra(b.op[1], X.forks[f][1], X.n, X.forks[f][1])}`).join('')}</div></div></div>`);
  const mxC = Math.max(1, ...Object.values(X.carreiras));
  sl.push(`<div class="slide"><h1>Carreiras</h1><div class="duas"><div><h2>Área</h2>${Object.entries(X.carreiras).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(CARREIRAS[k] ? CARREIRAS[k].nome : k, n, mxC, n)).join('') || '<p>Ninguém em carreira com trilha.</p>'}
    ${barra('Servidores públicos (concurso)', X.publico, X.n, X.publico)}${barra('Apps, bicos e autônomos', X.autonomo, X.n, X.autonomo)}${barra('Donos de empresa', X.empresas, X.n, X.empresas)}${barra('Sem trabalho fixo', X.semTrab, X.n, X.semTrab)}</div>
    <div><h2>Nível</h2>${NIVEIS.map((n, i) => barra(n, X.niveis[i], Math.max(1, ...X.niveis), X.niveis[i])).join('')}<p>Desempenho médio: <b>${X.desempMedio}</b>/100 · INSS médio: <b>${X.inssMedio} anos</b> de contribuição</p><p class="pergunta">O que fez alguém subir mais rápido: diploma, tarefa bem feita ou indicação?</p></div></div></div>`);
  const ints = Object.entries(X.interacoes).sort((a, b) => b[1] - a[1]).slice(0, 9); const mxI = Math.max(1, ...ints.map(x => x[1]));
  sl.push(`<div class="slide"><h1>A turma jogou junta</h1><div class="duas"><div>${svgRede(lista, { w: 620, h: 520, fotoDe: (j) => j.fotoV ? fotoUrl(ses.c, j.id, j.fotoV) : null })}</div>
    <div>${ints.map(([k, n]) => barra(NOME_INTERACAO[k] || k, n, mxI, n)).join('') || '<p>Pouca interação entre colegas.</p>'}<p>${X.emprestimos.n} empréstimos entre colegas (${brl(X.emprestimos.v)}): ${X.emprestimos.pagos} pagos, ${X.emprestimos.juizado} no juizado.</p></div></div></div>`);
  const cols = Object.entries(X.coletivos).sort((a, b) => b[1].n - a[1].n);
  sl.push(`<div class="slide"><h1>Festas, presentes e vaquinhas</h1><div class="duas"><div>${cols.map(([k, c]) => `<p><b>${esc(k)}</b>: ${c.n} vez(es) · ${c.pres} presentes · ${brl(c.total)}</p>`).join('') || '<p>Nenhum evento coletivo.</p>'}<div class="num-grande" style="grid-template-columns:1fr"><div><b>${brl(X.presentes)}</b><span>a turma gastou em presentes</span></div></div></div>
    <div><h2>Mais generosos</h2>${X.generosos.filter(g => g.v > 0).map(g => barra(g.nome, g.v, Math.max(1, X.generosos[0].v), brl(g.v))).join('') || '<p>—</p>'}<h2>Mais amizades</h2>${X.conectados.filter(g => g.v > 0).map(g => barra(g.nome, g.v, Math.max(1, X.conectados[0].v), g.v)).join('') || '<p>—</p>'}<p class="pergunta">Presente caro para manter a amizade ou Pix simples e conta em dia?</p></div></div></div>`);
  if (X.epilogos.length) for (let i = 0; i < X.epilogos.length; i += 8) sl.push(`<div class="slide"><h1>Aos 65</h1><div class="cards">${X.epilogos.slice(i, i + 8).map(e => `<div class="card"><b class="n">${esc(e.nome)}</b><p>${esc(e.tit)}</p><span class="peq">${e.selos.map(esc).join(' · ')}</span></div>`).join('')}</div></div>`);
  // ---------- slides de cada modo (v5) ----------
  { const P = Object.entries(est.pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm); const foto = (k) => `/api/foto?c=${ses.c}&k=${encodeURIComponent(k)}`;
    if (modo === 'dev') { const md = [...P].sort((a, b) => (b[1].sc || 0) - (a[1].sc || 0)).slice(0, 10); const bt = P.filter(([, p]) => p.val > 0).sort((a, b) => b[1].val - a[1].val).slice(0, 10);
      const NV = ['Estagiário(a)', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'];
      sl.push(`<div class="slide"><h1>Dois jeitos de vencer</h1><div class="duas"><div><h2>🏆 Melhor Dev</h2>${md.map(([, p], i) => barra(`${i + 1}. ${p.n} · ${NV[p.nv || 0]}`, p.sc || 0, Math.max(1, md[0][1].sc || 1), p.sc || 0, 'pos')).join('')}</div>
        <div><h2>🚀 Big Tech</h2>${bt.map(([, p], i) => barra(`${i + 1}. ${p.su} (${p.n})`, p.val, bt[0][1].val, brl(p.val), 'pos')).join('') || '<p>Ninguém abriu startup.</p>'}<p>Carreira estável ou risco de fundar: qual dos dois deixa você dormir em paz?</p></div></div></div>`); }
    if (modo === 'log') { const rk = P.filter(([, p]) => p.en).sort((a, b) => (b[1].val || 0) - (a[1].val || 0)); const mx = Math.max(1, ...rk.map(([, p]) => Math.abs(p.val || 0)));
      sl.push(`<div class="slide"><h1>As transportadoras</h1><div class="cards" style="grid-template-columns:repeat(4,1fr)">${rk.slice(0, 12).map(([, p], i) => `<div class="card"><b class="n">${i + 1}. ${esc(p.en)}</b>${p.lg ? `<img src="${foto(p.lg)}" alt="" style="width:9vh;height:9vh;border-radius:8px;float:right;background:${p.lcor}">` : ''}<span>${esc(p.n)}</span><br>${brl(p.val || 0)} · ${p.fr} veículos · ${p.ct} contratos · reputação ${p.rp}</div>`).join('')}</div></div>`);
      sl.push(`<div class="slide"><h1>Valor de mercado</h1>${rk.map(([, p], i) => barra(`${i + 1}. ${p.en}`, p.val || 0, mx, brl(p.val || 0), (p.val || 0) < 0 ? 'neg' : 'pos')).join('')}<p>Frota grande não é lucro: diesel, manutenção, parcela e prazo (SLA) comem a margem.</p></div>`); }
    const g = (est.galeria || []).slice().sort((a, b) => (b.est || 0) - (a.est || 0) || (b.likes || []).length - (a.likes || []).length).slice(0, 8);
    if (g.length) sl.push(`<div class="slide"><h1>Galeria do Vice Jobs</h1><div class="cards" style="grid-template-columns:repeat(4,1fr)">${g.map(x => `<div class="card" style="text-align:center"><img src="${foto(x.chave)}" alt="" style="width:100%;height:24vh;object-fit:contain"><b>${esc(x.n)}</b><br>${esc(x.tit)} · ${'★'.repeat(x.est || 0)} ♥${(x.likes || []).length}</div>`).join('')}</div></div>`); }
  sl.push(`<div class="slide"><h1>Para conversar</h1><p class="pergunta">Qual decisão do jogo você tomaria diferente na vida real?</p><p class="pergunta">O que pesou mais no seu resultado: escolha ou sorte?</p><p class="pergunta">Se você tivesse que montar uma reserva de emergência a partir do mês que vem, de onde sairia o dinheiro?</p></div>`);
  render(sl);
}
let atual = 0, total = 0;
function render(sl) { $('#app').innerHTML = sl.join(''); total = sl.length; ir(0); }
function ir(n) { const s = document.querySelectorAll('.slide'); atual = Math.max(0, Math.min(s.length - 1, n)); s.forEach((x, i) => x.classList.toggle('on', i === atual)); $('#pag').textContent = `${atual + 1} / ${total}`; }
document.addEventListener('keydown', (e) => { if (['ArrowRight', 'PageDown', ' '].includes(e.key)) ir(atual + 1); if (['ArrowLeft', 'PageUp'].includes(e.key)) ir(atual - 1); if (e.key === 'f' || e.key === 'F') document.documentElement.requestFullscreen?.(); });
$('#ant').onclick = () => ir(atual - 1); $('#prox').onclick = () => ir(atual + 1); $('#tela').onclick = () => document.documentElement.requestFullscreen?.();
carregar();
