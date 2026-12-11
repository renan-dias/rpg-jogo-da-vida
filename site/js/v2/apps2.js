// Apps novos da v2 (registrados sobre o celular da v1).
import { S, UI } from '../app/estado.js';
import { brl, esc } from '../app/api.js';
import { som } from '../app/sons.js';
import { cab, registrarApps, renderApp } from '../app/apps.js';
import { LOJAS, PRODUTOS } from './dados/lojas2.js';
import { VAGAS, SISU, PARTICULARES, TECNICOS, MORADIAS, CONCEITOS, RENDA_PC } from './dados/conteudo2.js';
import { CASAS2, BAIRRO, TIPOS2 } from './dados/tabuleiro2.js';
import { patrimonio, dividaTotal, investido, perfilDominante, porques, idade, CATS, parcelaPrice } from './regras.js';
import { montarMapa } from './mapa-ui.js';

const ic = (p) => `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const txtIc = (t, fs = 13) => `<svg viewBox="0 0 32 32"><text x="16" y="${16 + fs * .36}" text-anchor="middle" font-family="Barlow Condensed,Arial" font-weight="800" font-size="${fs}" fill="#fff">${t}</text></svg>`;
const flat = (nome, cor, svg) => ({ nome, c1: cor, c2: cor, svg });
export const ICONES2 = {
  vida: flat('Minha Vida', '#111827', ic('<circle cx="16" cy="11" r="5"/><path d="M6 27c1-6 5-9 10-9s9 3 10 9"/>')),
  mapa: flat('Mapa', '#15803d', ic('<path d="M4 8l8-3 8 3 8-3v19l-8 3-8-3-8 3z"/><path d="M12 5v19M20 8v19"/>')),
  empregos: flat('Vice Empregos', '#1d4ed8', ic('<rect x="5" y="10" width="22" height="15" rx="2"/><path d="M12 10V7h8v3M5 16h22"/>')),
  estudar: flat('Estudar', '#1e3a8a', ic('<path d="M3 12l13-6 13 6-13 6z"/><path d="M9 15v6c4 3 10 3 14 0v-6"/>')),
  imobiliaria: flat('Lar Vice', '#65a30d', ic('<path d="M5 15L16 6l11 9"/><path d="M8 13v13h16V13M14 26v-7h4v7"/>')),
  aprenda: flat('Aprenda', '#ca8a04', ic('<path d="M6 6h8a3 3 0 0 1 3 3v17a3 3 0 0 0-3-3H6zM26 6h-8a3 3 0 0 0-3 3"/><path d="M26 6v17h-8"/>')),
  creator: flat('Creator Studio', '#be185d', ic('<rect x="4" y="8" width="17" height="16" rx="3"/><path d="M21 13l7-4v14l-7-4"/>')),
  shopii: flat('Shopii', '#e8572a', txtIc('S', 20)), aliexpresso: flat('AliExpresso', '#c81e1e', txtIc('AE', 15)), xein: flat('Xein', '#1f1f1f', txtIc('XEIN', 11)),
  mercadolivro: flat('Mercado Livro', '#e5c11b', txtIc('ML', 15)), amazonas: flat('Amazonas', '#22303f', txtIc('a', 22)), ifomi: flat('iFomi', '#d6243a', txtIc('iF', 16)),
  olex: flat('OLÉX', '#6e2bbf', txtIc('OLÉX', 11)), apostou: flat('Apostou!', '#0b0b0b', txtIc('A!', 16)),
};
export const APPS_V2 = ['telefone', 'zap', 'banco', 'camera', 'vida', 'mapa', 'empregos', 'estudar', 'imobiliaria', 'aprenda', 'shopii', 'mercadolivro', 'aliexpresso', 'xein', 'amazonas', 'ifomi', 'olex', 'apostou', 'creator', 'piado', 'flash', 'email', 'sms', 'ctps', 'gov', 'galeria', 'notas', 'jogos', 'ajustes'];
const acao = (d) => UI.acao(d);
const tabs = (lista, atual) => `<div class="abas2">${lista.map(([id, n]) => `<button data-aba="${id}" class="${atual === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const ligarAbas = (r) => r.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { som('clique'); S.sub = b.dataset.aba; renderApp(); });
const linha = (k, v, cls = '') => `<div class="lin2 ${cls}"><span>${k}</span><b>${v}</b></div>`;
const msgOk = (t) => { UI.toast(t, 'rgba(15,23,42,.9)'); som('efeito'); };
function pedirValor(titulo, sugestoes, fn, extra = '') {
  UI.sheet(`<div class="peq">${esc(titulo)}</div><input id="val2" type="number" inputmode="numeric" placeholder="Valor em R$" style="width:100%;font-size:22px;padding:10px;border-radius:12px;border:0;margin:8px 0">${extra}
   <div class="chips2">${sugestoes.map(v => `<button data-v="${v}">${brl(v)}</button>`).join('')}</div><button class="btn bloco" id="okv">Confirmar</button>`, (s) => {
    s.querySelectorAll('[data-v]').forEach(b => b.onclick = () => s.querySelector('#val2').value = b.dataset.v);
    s.querySelector('#okv').onclick = async () => { const v = +s.querySelector('#val2').value; if (!(v > 0)) return; const vals = {}; s.querySelectorAll('select[id],input[id]').forEach(x => vals[x.id] = x.value); UI.fecharSheet(); try { await fn(v, vals); } catch {} };
  });
}
// ---------- Minha Vida ----------
function grafico(hist) {
  if (!hist || hist.length < 2) return '<p class="peq">O gráfico aparece depois das primeiras jogadas.</p>';
  const W = 300, H = 90, xs = hist.map(h => h.m), ys = hist.map(h => h.pl); const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(0, ...ys), y1 = Math.max(1, ...ys);
  const X = (m) => 4 + (m - x0) / Math.max(1, x1 - x0) * (W - 8), Y = (v) => H - 4 - (v - y0) / Math.max(1, y1 - y0) * (H - 8);
  return `<svg viewBox="0 0 ${W} ${H}" class="graf2"><line x1="0" x2="${W}" y1="${Y(0)}" y2="${Y(0)}" stroke="#94a3b8" stroke-dasharray="4 4"/><polyline points="${hist.map(h => `${X(h.m)},${Y(h.pl)}`).join(' ')}" fill="none" stroke="#16a34a" stroke-width="3"/><polyline points="${hist.map(h => `${X(h.m)},${Y(-h.div)}`).join(' ')}" fill="none" stroke="#dc2626" stroke-width="2" opacity=".6"/></svg><div class="peq"><span style="color:#16a34a">━ patrimônio</span> · <span style="color:#dc2626">━ dívidas</span></div>`;
}
export function telaResultado(eu) {
  const pf = perfilDominante(eu); const L = eu.livro || {};
  const ent = Object.entries(L).filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]), sai = Object.entries(L).filter(([, v]) => v < 0).sort((a, b) => a[1] - b[1]);
  return `<div class="cartao2"><div class="peq">RESULTADO · ${idade(eu)} ANOS</div><h2 style="margin:2px 0">${brl(patrimonio(eu))}</h2><div class="peq">patrimônio líquido (dinheiro + investimentos + imóvel + FGTS − dívidas)</div></div>
   <div class="cartao2"><div class="peq">SEU PERFIL</div><h3 style="margin:2px 0">${esc(pf.nome)}${pf.seg ? ` <span class="peq">com traços de ${esc(pf.seg.nome)}</span>` : ''}</h3><p>${esc(pf.txt)}</p></div>
   <div class="cartao2"><div class="peq">POR QUE DEU NISSO</div><ul class="porq">${porques(eu).map(t => `<li>${esc(t)}</li>`).join('')}</ul></div>
   <div class="cartao2"><div class="peq">PARA ONDE FOI O DINHEIRO</div>${sai.slice(0, 7).map(([k, v]) => linha(CATS[k] || k, brl(v), 'neg')).join('')}<div class="peq" style="margin-top:8px">DE ONDE VEIO</div>${ent.slice(0, 5).map(([k, v]) => linha(CATS[k] || k, brl(v), 'pos')).join('')}</div>
   <div class="cartao2"><div class="peq">DECISÕES QUE MAIS MEXERAM NO BOLSO</div>${(eu.decisoes || []).filter(d => d.d).sort((a, b) => Math.abs(b.d) - Math.abs(a.d)).slice(0, 6).map(d => linha(`${esc(d.tit)} · <i>${esc(d.t)}</i>`, brl(d.d), d.d < 0 ? 'neg' : 'pos')).join('') || '<p class="peq">Nenhuma ainda.</p>'}</div>`;
}
function telaVida() {
  const eu = S.eu, e = S.estado; const casa = CASAS2[+eu.pos] || CASAS2[0]; const b = BAIRRO[casa.bairro];
  const fim = eu.chegou || (e && e.modoSala === 'fechada');
  return cab('Minha Vida', '#111827') + `<div class="corpo-app claro2">
   ${fim ? telaResultado(eu) : ''}
   <div class="cartao2"><div class="peq">${idade(eu)} ANOS · MÊS ${eu.mes} · CASA ${casa.n} · ${esc(b.nome.toUpperCase())}</div>
    ${linha('Patrimônio líquido', brl(patrimonio(eu)), patrimonio(eu) < 0 ? 'neg' : 'pos')}${linha('Dinheiro na conta', brl(eu.dinheiro))}${linha('Investido', brl(investido(eu)))}${linha('Dívidas', brl(dividaTotal(eu)), dividaTotal(eu) ? 'neg' : '')}${linha('Score de crédito', `${eu.score}${eu.negativado ? ' · NOME NEGATIVADO' : ''}`, eu.negativado ? 'neg' : '')}${linha('Custo de vida por mês', brl(eu.custoMes || 0))}
    ${grafico(eu.hist)}</div>
   <div class="cartao2"><div class="peq">VIDA</div>
    ${linha('Trabalho', eu.emprego ? `${esc(eu.emprego.cargo)} · ${brl(eu.emprego.salario)}` : 'Sem emprego fixo')}${linha('Estudo', eu.educ.curso ? `${esc(eu.educ.curso.nome)} (${Math.max(0, eu.educ.curso.meses)} meses)` : eu.educ.formado.length ? 'Formado(a): ' + eu.educ.formado.join(', ') : 'Não está estudando')}
    ${linha('Enem', eu.educ.enem ?? '—')}${linha('Moradia', esc((MORADIAS[eu.moradia] || {}).nome || ''))}${linha('Relacionamento', { solteiro: 'Solteiro(a)', namorando: 'Namorando', casado: 'Casado(a)' }[eu.relacao])}${linha('Filhos', eu.filhos || 0)}${eu.negocio ? linha('Negócio', esc(eu.negocio.nome)) : ''}${linha('Seguidores', (eu.seguidores || 0).toLocaleString('pt-BR'))}</div>
   ${!fim ? `<div class="cartao2"><div class="peq">SEU PERFIL ATÉ AGORA</div><b>${esc(perfilDominante(eu).nome)}</b><p class="peq">Ele muda conforme suas decisões. No fim do jogo você vê o porquê de cada resultado.</p></div>` : ''}
   <div class="cartao2"><div class="peq">ÚLTIMAS DECISÕES</div>${(eu.decisoes || []).slice(-6).reverse().map(d => `<div class="dec2"><b>${esc(d.tit)}</b><span>${esc(d.t)}</span>${d.d ? `<i class="${d.d < 0 ? 'neg' : 'pos'}">${brl(d.d)}</i>` : ''}</div>`).join('') || '<p class="peq">Nenhuma ainda.</p>'}</div>
   <button class="btn sec bloco" id="rever-tut">Rever o tutorial</button></div>`;
}
// ---------- Mapa ----------
let mapaObj = null;
function telaMapa() { return cab('Mapa de Vice Varginha', '#15803d') + `<div class="mapa-wrap" id="mapa-app"></div><div class="mapa-info" id="mapa-info">Pinça para zoom, arraste para mover, toque numa casa para ver o que tem lá.</div>`; }
function posMapa(r) {
  const el = r.querySelector('#mapa-app'); const info = r.querySelector('#mapa-info');
  mapaObj = montarMapa(el, { pubs: JSON.parse(JSON.stringify(S.estado.pub)), eu: S.pid, focar: S.eu.pos, onCasa: (c) => { const t = TIPOS2[c.tipo], b = BAIRRO[c.bairro]; const aqui = Object.values(S.estado.pub).filter(p => p.pos === String(c.n) && p.st === 'ok').map(p => p.n.split(' ')[0]);
    info.innerHTML = `<b>Casa ${c.n} · ${esc(t.nome)}</b> — ${esc(b.nome)}. ${esc(b.resumo)}${aqui.length ? `<br>Aqui: ${aqui.map(esc).join(', ')}` : ''}`; } });
}
export const mapaAtual = () => mapaObj;
// ---------- Banco ----------
function telaBanco2() {
  const eu = S.eu, c = eu.cartao, aba = S.sub || 'conta';
  const usado = c.fatura + c.rotativo + c.parcelas.reduce((s, p) => s + p.saldo, 0);
  let h = '';
  if (aba === 'conta') h = `<div class="cartao2 escuro2"><div class="peq">SALDO DISPONÍVEL</div><h2>${brl(eu.dinheiro)}</h2><div class="peq">Score ${eu.score}${eu.negativado ? ' · nome negativado' : ''}${eu.cheque ? ` · cheque especial ${brl(eu.cheque)}` : ''}${eu.atrasado ? ` · contas atrasadas ${brl(eu.atrasado)}` : ''}</div></div>
    <div class="botoes2"><button data-b="pix">Pix</button><button data-b="poup">Guardar</button>${eu.negativado || eu.atrasado || eu.cheque || c.rotativo ? '<button data-b="reneg">Renegociar</button>' : ''}</div>
    <div class="cartao2"><div class="peq">EXTRATO</div>${eu.extrato.slice(0, 40).map(x => `<div class="lin2"><span>${esc(x.desc)}${x.m != null ? ` <i class="peq">mês ${x.m}</i>` : ''}</span><b class="${(x.valor || -1) < 0 ? 'neg' : 'pos'}">${x.cartao ? 'cartão ' + brl(x.cartao) : brl(x.valor)}</b></div>`).join('')}</div>`;
  if (aba === 'cartao') h = c.limite ? `<div class="cartao2 cc2"><div class="peq">CARTÃO DE CRÉDITO</div><h3>Limite ${brl(c.limite)}</h3><div class="barra2"><i style="width:${Math.min(100, usado / c.limite * 100)}%"></i></div><div class="peq">Usado ${brl(usado)} · disponível ${brl(Math.max(0, c.limite - usado))}</div></div>
     <div class="cartao2">${linha('Fatura deste mês', brl(c.fatura))}${linha('Parcelas futuras', brl(c.parcelas.reduce((s, p) => s + p.saldo, 0)))}${linha('Rotativo (14% ao mês)', brl(c.rotativo), c.rotativo ? 'neg' : '')}
      ${c.parcelas.map(p => `<div class="lin2 peq"><span>${esc(p.nome)}</span><b>${p.rest}x ${brl(p.parcela)}</b></div>`).join('')}</div>
     <div class="cartao2"><div class="peq">PAGAMENTO AUTOMÁTICO DA FATURA</div><div class="botoes2"><button data-modo="total" class="${c.modo === 'total' ? 'on' : ''}">Pagar o total</button><button data-modo="minimo" class="${c.modo === 'minimo' ? 'on' : ''}">Pagar só o mínimo</button></div><p class="peq">Pagando só o mínimo (15%), o resto vira rotativo com juros de 14% ao mês.</p>${c.rotativo ? '<button class="btn bloco" data-b="rot">Quitar rotativo agora</button>' : ''}</div>`
    : `<div class="cartao2"><h3>Você ainda não tem cartão</h3><p>O banco analisa score (mínimo 400) e renda.</p><button class="btn bloco" data-b="cartao">Pedir cartão</button></div>`;
  if (aba === 'credito') h = `<div class="cartao2"><div class="peq">EMPRÉSTIMO PESSOAL</div><p class="peq">Taxa conforme seu score: ${(Math.max(2.5, Math.min(9, 3.5 + (700 - eu.score) / 100))).toFixed(1)}% ao mês.</p><button class="btn bloco" data-b="emp">Simular empréstimo</button></div>
    <div class="cartao2"><div class="peq">SUAS DÍVIDAS</div>${eu.dividas.map(d => `<div class="lin2"><span>${esc(d.nome)}<br><i class="peq">${d.rest}x ${brl(d.parcela)} · ${(d.taxa * 100).toFixed(1)}% a.m.</i></span><b><button class="mini2" data-quitar="${d.id}">Quitar ${brl(d.saldo)}</button></b></div>`).join('') || '<p class="peq">Nenhuma. Ótimo.</p>'}</div>`;
  if (aba === 'investir') h = `<div class="cartao2 escuro2"><div class="peq">INVESTIDO</div><h2>${brl(investido(eu))}</h2><div class="peq">Selic ${S.estado.econ.selic}% ao ano · inflação ${S.estado.econ.inflacao}% ao mês</div></div>
    <div class="cartao2">${linha('Poupança (~0,5% ao mês)', brl(eu.inv.poup))}<div class="botoes2"><button data-inv="poup">Depositar</button><button data-res="poup">Resgatar</button></div></div>
    <div class="cartao2">${linha(`CDB / Tesouro Selic (~${(S.estado.econ.selic / 12).toFixed(2)}% ao mês, com IR)`, brl(eu.inv.cdb))}<div class="botoes2"><button data-inv="cdb">Aplicar</button><button data-res="cdb">Resgatar</button></div></div>
    <div class="cartao2"><div class="peq">APORTE AUTOMÁTICO TODO MÊS</div><h3>${eu.inv.aporte ? brl(eu.inv.aporte) + ' por mês' : 'Desligado'}</h3><button class="btn sec bloco" data-b="aporte">Definir aporte</button><p class="peq">"Pague-se primeiro": o banco aplica antes de você gastar.</p></div>`;
  if (aba === 'assin') { const ofertas = [['vicetflix', 'Vicetflix', 39.9], ['spotifai', 'Spotifai', 21.9], ['amazonasmais', 'Amazonas Mais', 19.9], ['saude', 'Plano de saúde Vice Vida', 189], ['segurocel', 'Seguro do celular', 29.9], ['academia2', 'Academia (mensal)', 99]];
    h = `<div class="cartao2"><div class="peq">COBRANÇAS RECORRENTES</div>${eu.assin.map(a => `<div class="lin2"><span>${esc(a.nome)}</span><b>${brl(a.v)}/mês <button class="mini2" data-cancel="${a.id}">Cancelar</button></b></div>`).join('') || '<p class="peq">Nenhuma assinatura.</p>'}<div class="lin2"><span><b>Total por mês</b></span><b>${brl(eu.assin.reduce((s, a) => s + a.v, 0))}</b></div></div>
    <div class="cartao2"><div class="peq">CONTRATAR</div>${ofertas.filter(([id]) => !eu.assin.find(a => a.id === id)).map(([id, n, v]) => `<div class="lin2"><span>${n}</span><b>${brl(v)} <button class="mini2" data-assinar="${id}">Assinar</button></b></div>`).join('')}</div>`; }
  return cab('Banco', '#0f766e') + tabs([['conta', 'Conta'], ['cartao', 'Cartão'], ['credito', 'Crédito'], ['investir', 'Investir'], ['assin', 'Assinaturas']], aba) + `<div class="corpo-app claro2">${h}</div>`;
}
function posBanco2(r) {
  ligarAbas(r); const eu = S.eu;
  const run = async (d, ok) => { try { const x = await acao(d); if (ok) msgOk(typeof ok === 'function' ? ok(x) : ok); } catch {} };
  r.querySelectorAll('[data-b]').forEach(b => b.onclick = () => { som('clique'); const k = b.dataset.b;
    if (k === 'cartao') run({ tipo: 'pedirCartao' }, (x) => `Cartão aprovado: limite ${brl(x.limite)}`);
    if (k === 'reneg') run({ tipo: 'renegociar' }, (x) => (x.msgs || [])[0] || 'Nada para renegociar');
    if (k === 'rot') run({ tipo: 'pagarRotativo' }, 'Rotativo pago');
    if (k === 'poup') pedirValor('Guardar na poupança', [50, 100, 300, 1000], (v) => run({ tipo: 'investir', inv: 'poup', valor: v }, 'Guardado'));
    if (k === 'aporte') pedirValor('Aporte automático por mês (0 desliga)', [0, 100, 200, 500], (v) => run({ tipo: 'aporte', valor: v }, 'Aporte definido'));
    if (k === 'pix') { const outros = Object.entries(S.estado.pub).filter(([id, p]) => id !== S.pid && p.st === 'ok');
      pedirValor('Pix para alguém da turma', [10, 50, 100], (v, vals) => run({ tipo: 'pix', para: vals.para2, valor: v }, 'Pix enviado'), `<select id="para2" style="width:100%;padding:10px;border-radius:10px">${outros.map(([id, p]) => `<option value="${id}">${esc(p.n)}</option>`).join('')}</select>`);
}
    if (k === 'emp') UI.sheet(`<div class="peq">SIMULAR EMPRÉSTIMO</div><input id="ev" type="number" placeholder="Valor" style="width:100%;font-size:22px;padding:10px;border-radius:12px;border:0;margin:6px 0"><select id="en" style="width:100%;padding:10px;border-radius:10px"><option>6</option><option selected>12</option><option>24</option><option>36</option></select><div id="sim" class="cartao2" style="margin-top:8px">Digite o valor.</div><button class="btn bloco" id="contratar" disabled>Contratar</button><p class="peq">Olhe o total pago, não só a parcela.</p>`, (s) => {
      const upd = async () => { const v = +s.querySelector('#ev').value, n = +s.querySelector('#en').value; if (!(v > 0)) return; const x = await acao({ tipo: 'simular', valor: v, n }).catch(() => null); if (!x) return; s.querySelector('#sim').innerHTML = `${linha('Parcela', `${n}x ${brl(x.parcela)}`)}${linha('Taxa', (x.taxa * 100).toFixed(1) + '% ao mês')}${linha('Total pago', brl(x.total))}${linha('Só de juros', brl(x.total - v), 'neg')}`; s.querySelector('#contratar').disabled = false; };
      s.querySelector('#ev').oninput = upd; s.querySelector('#en').onchange = upd;
      s.querySelector('#contratar').onclick = async () => { const v = +s.querySelector('#ev').value, n = +s.querySelector('#en').value; UI.fecharSheet(); run({ tipo: 'emprestimo', valor: v, n }, 'Dinheiro na conta. A primeira parcela vem no próximo mês.'); }; });
  });
  r.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => run({ tipo: 'modoFatura', modo: b.dataset.modo }, b.dataset.modo === 'minimo' ? 'Atenção: o resto vira rotativo' : 'Fatura paga integralmente'));
  r.querySelectorAll('[data-quitar]').forEach(b => b.onclick = () => run({ tipo: 'quitar', id: b.dataset.quitar }, 'Dívida quitada'));
  r.querySelectorAll('[data-inv]').forEach(b => b.onclick = () => pedirValor(b.dataset.inv === 'poup' ? 'Depositar na poupança' : 'Aplicar em CDB / Tesouro Selic', [100, 300, 1000, Math.max(0, Math.floor(eu.dinheiro))], (v) => run({ tipo: 'investir', inv: b.dataset.inv, valor: v }, 'Aplicado')));
  r.querySelectorAll('[data-res]').forEach(b => b.onclick = () => pedirValor('Resgatar', [100, 500, Math.floor(eu.inv[b.dataset.res])], (v) => run({ tipo: 'resgatar', inv: b.dataset.res, valor: v }, 'Resgatado')));
  r.querySelectorAll('[data-cancel]').forEach(b => b.onclick = () => run({ tipo: 'cancelar', id: b.dataset.cancel }, 'Assinatura cancelada'));
  r.querySelectorAll('[data-assinar]').forEach(b => b.onclick = () => run({ tipo: 'assinar', id: b.dataset.assinar }, 'Assinatura contratada'));
}
// ---------- Lojas ----------
function precoVitrine(p, l) { const b = BAIRRO[(CASAS2[+S.eu.pos] || CASAS2[0]).bairro]; const ec = S.estado.econ || {}; const fat = { shopii: .85, aliexpresso: .6, xein: .7, olex: .55 }[l.id] || 1; return p.preco * fat * (b ? b.preco : 1) * (ec.indice || 1) * (1 - (ec.desconto || 0)); }
function telaLoja(id) { const l = LOJAS.find(x => x.id === id);
  if (id === 'apostou') return telaApostou(l);
  const prods = PRODUTOS.filter(p => p.lojas.includes(id)); const black = S.estado.econ && S.estado.econ.cenario === 'blackfriday';
  return `<div class="cab-app loja-cab" style="background:${l.cor}"><button class="voltar" data-voltar>‹</button><h3>${esc(l.nome)}</h3><span class="peq">${esc(l.slogan)}</span></div>
   <div class="corpo-app claro2">${black ? '<div class="faixa-bf">BLACK FRIDAY · descontos em tudo (confira se o preço não subiu antes)</div>' : ''}<p class="peq">${esc(l.desc)}</p>
   <div class="vitrine2">${prods.map(p => { const v = precoVitrine(p, l); return `<button class="prod2" data-p="${p.id}"><div class="foto2" style="--c:${l.cor}">${esc(p.nome.split(' ')[0])}</div><b>${esc(p.nome)}</b><span>${brl(v)}</span>${l.importado ? '<i>+ imposto de importação</i>' : l.juros === 0 && l.id !== 'ifomi' && l.id !== 'olex' ? `<i>ou 10x ${brl(v * 1.08 / 10)} "sem juros"</i>` : ''}${p.txt ? `<small>${esc(p.txt)}</small>` : ''}</button>`; }).join('')}</div></div>`; }
function posLoja(r) { const l = LOJAS.find(x => x.id === S.app); if (l.id === 'apostou') return posApostou(r);
  r.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { som('clique'); checkout(l, PRODUTOS.find(p => p.id === b.dataset.p)); }); }
function checkout(l, p) {
  const pags = l.id === 'olex' ? [['pix', 'Pix direto ao vendedor']] : [['pix', 'Pix (5% off)'], ['debito', 'Débito'], ['cartao', 'Cartão 1x'], ['parcelado', 'Parcelado']];
  UI.sheet(`<div class="peq">${esc(l.nome)} · CHECKOUT</div><h3>${esc(p.nome)}</h3><div class="chips2">${pags.map(([k, n], i) => `<button data-pag="${k}" class="${i ? '' : 'on'}">${n}</button>`).join('')}</div>
   <div id="nparc" style="display:none"><select id="n2" style="width:100%;padding:8px;border-radius:10px">${[2, 3, 6, 10, 12].map(n => `<option ${n === 10 ? 'selected' : ''}>${n}</option>`).join('')}</select></div>
   <div id="orc" class="cartao2">Calculando...</div><button class="btn bloco" id="comprar2">Comprar</button><button class="btn sec bloco" id="esperar">Esperar 24h</button>`, (s) => {
    let pag = pags[0][0];
    const upd = async () => { s.querySelector('#nparc').style.display = pag === 'parcelado' ? 'block' : 'none'; const n = +s.querySelector('#n2').value;
      const o = await acao({ tipo: 'orcamento', p: p.id, l: l.id, pag, n }).catch(() => null); if (!o) return;
      s.querySelector('#orc').innerHTML = `${linha('Produto', brl(o.base))}${linha('Frete e taxas', brl(o.frete))}${o.imposto ? linha('Imposto de importação + ICMS', brl(o.imposto), 'neg') : ''}${linha('Total', brl(o.total))}${o.n > 1 ? linha(`${o.n}x de`, brl(o.parcela) + (o.taxa ? ` (${(o.taxa * 100).toFixed(2)}% a.m.)` : ' "sem juros"')) + linha('Total parcelado', brl(o.parcela * o.n), 'neg') : ''}`; };
    s.querySelectorAll('[data-pag]').forEach(b => b.onclick = () => { s.querySelectorAll('[data-pag]').forEach(x => x.classList.remove('on')); b.classList.add('on'); pag = b.dataset.pag; upd(); });
    s.querySelector('#n2').onchange = upd; upd();
    s.querySelector('#comprar2').onclick = async () => { const n = +s.querySelector('#n2').value; s.querySelector('#comprar2').disabled = true; try { const x = await acao({ tipo: 'comprar', p: p.id, l: l.id, pag, n }); UI.fecharSheet(); msgOk(x.msg); } catch { s.querySelector('#comprar2').disabled = false; } };
    s.querySelector('#esperar').onclick = () => { UI.fecharSheet(); msgOk('Boa. Se amanhã ainda fizer sentido, você compra.'); };
  });
}
function telaApostou(l) { const eu = S.eu; const perdido = -(eu.livro.apostas || 0);
  return `<div class="cab-app" style="background:#0b0b0b"><button class="voltar" data-voltar>‹</button><h3>Apostou!</h3></div><div class="corpo-app aposta2">
   <div class="aviso-ap">Este app existe para você ver como a armadilha funciona. No jogo e na vida real, a casa ganha no longo prazo. Proibido para menores de 18.</div>
   <div class="placar2"><div><small>Vice FC</small><b>2.10</b></div><div><small>Empate</small><b>3.30</b></div><div><small>Café Sul EC</small><b>3.60</b></div></div>
   <p>Seu resultado total aqui: <b class="${perdido > 0 ? 'neg' : 'pos'}">${perdido > 0 ? '−' : '+'}${brl(Math.abs(perdido))}</b></p>
   <div class="chips2">${[10, 50, 100].map(v => `<button data-ap="${v}">Apostar ${brl(v)}</button>`).join('')}</div>
   ${(eu.apostasN || 0) >= 3 ? '<div class="cartao2"><b>Perceba o padrão</b><p class="peq">Ganhar no começo é o que prende. Querer "recuperar" o que perdeu é o sinal de alerta. Precisa de ajuda? CVV 188 e CAPS do seu município.</p></div>' : ''}</div>`; }
function posApostou(r) { r.querySelectorAll('[data-ap]').forEach(b => b.onclick = async () => { try { const x = await acao({ tipo: 'apostar', valor: +b.dataset.ap }); UI.toast(x.ganhou ? `Ganhou ${brl(x.premio)}. É assim que eles prendem você.` : 'Perdeu.', x.ganhou ? 'rgba(22,101,52,.9)' : 'rgba(127,29,29,.9)'); som(x.ganhou ? 'pix' : 'erro'); renderApp(); } catch {} }); }
// ---------- Empregos ----------
function faltaVaga(eu, v) { const r = v.req || {}; if (r.estudando && !eu.educ.curso) return 'exige estar estudando'; if (r.curso === 'superior' && !eu.educ.formado.includes('superior')) return 'exige superior completo'; if (r.curso === 'tecnico' && !eu.educ.formado.length) return 'exige técnico ou superior'; if (r.est && eu.attr.est < r.est) return `exige Estudo ${r.est}`; return null; }
const TIPO_V = { clt: 'CLT', aprendiz: 'Jovem Aprendiz', estagio: 'Estágio', pj: 'PJ', autonomo: 'Autônomo', freela: 'Freela' };
function telaEmpregos() { const eu = S.eu, I = (S.estado.econ || {}).indice || 1;
  return cab('Vice Empregos', '#1d4ed8') + `<div class="corpo-app claro2">
   <div class="cartao2"><div class="peq">AGORA</div>${eu.emprego ? `<h3>${esc(eu.emprego.cargo)}</h3><p>${esc(eu.emprego.empresa)} · ${TIPO_V[eu.emprego.tipo] || ''} · ${brl(eu.emprego.salario)} · ${eu.emprego.meses || 0} meses</p><button class="btn sec bloco" id="demissao">Pedir demissão</button>` : `<h3>Sem emprego fixo</h3><p class="peq">${eu.seguroDesemp ? `Recebendo seguro-desemprego (${eu.seguroDesemp} parcelas).` : 'Você vive de bicos. Candidate-se a uma vaga (uma por trimestre).'}</p>`}
   ${!eu.mei ? '<button class="btn sec bloco" id="mei">Abrir MEI (R$ 81/mês, CNPJ e INSS)</button>' : '<p class="peq">Você é MEI.</p>'}</div>
   ${VAGAS.map(v => { const f = faltaVaga(eu, v); return `<div class="vaga2"><div><b>${esc(v.cargo)}</b><span>${esc(v.emp)} · ${TIPO_V[v.tipo]} · ${esc(BAIRRO[v.bairro].nome)}</span><i>${brl(v.sal * I)}${v.var ? ' (varia)' : ''}</i>${f ? `<small class="neg">${f}</small>` : ''}</div><button class="mini2" data-vaga="${v.id}" ${f || eu.candMes === eu.mes ? 'disabled' : ''}>Candidatar</button></div>`; }).join('')}</div>`; }
function posEmpregos(r) { r.querySelectorAll('[data-vaga]').forEach(b => b.onclick = async () => { try { await acao({ tipo: 'candidatar', vaga: b.dataset.vaga }); UI.voltarHome(); } catch {} });
  const d = r.querySelector('#demissao'); if (d) d.onclick = async () => { if (!confirm('Pedir demissão? Você perde o salário e não tem seguro-desemprego.')) return; const x = await acao({ tipo: 'pedirDemissao' }).catch(() => null); if (x) msgOk(x.msg); };
  const m = r.querySelector('#mei'); if (m) m.onclick = async () => { await acao({ tipo: 'mei' }).catch(() => {}); msgOk('MEI aberto.'); }; }
// ---------- Estudar ----------
function telaEstudar() { const eu = S.eu, ed = eu.educ, I = (S.estado.econ || {}).indice || 1, n = ed.enem; const rpc = RENDA_PC[eu.arquetipo] || 1.5;
  const podeEnem = n == null || eu.mes - ed.enemMes >= 12;
  const bt = (id, via, ok = true) => ed.curso ? '' : `<button class="mini2" data-mat="${id}" data-via="${via}" ${ok ? '' : 'disabled'}>Inscrever</button>`;
  return cab('Estudar', '#1e3a8a') + `<div class="corpo-app claro2">
   ${ed.curso ? `<div class="cartao2"><div class="peq">CURSANDO</div><h3>${esc(ed.curso.nome)}</h3><p>${esc(ed.curso.inst)} · faltam ${Math.max(0, ed.curso.meses)} meses${ed.curso.bolsa ? ` · ProUni ${ed.curso.bolsa}` : ''}${ed.curso.via === 'fies' ? ' · FIES' : ''}</p><button class="btn sec bloco" id="trancar">Trancar curso</button></div>` : ''}
   <div class="cartao2"><div class="peq">ENEM</div><h3>${n != null ? `Sua nota: ${n}` : 'Você ainda não fez o Enem'}</h3><p class="peq">A nota vem do seu Estudo (${eu.attr.est}), de livros e cursinho.</p>${podeEnem ? '<button class="btn bloco" id="enem">Fazer o Enem</button>' : '<p class="peq">Próximo Enem: daqui a um ano de jogo.</p>'}</div>
   <div class="cartao2"><div class="peq">SISU · UNIVERSIDADE PÚBLICA, SEM MENSALIDADE</div>${SISU.map(s => `<div class="lin2"><span>${esc(s.nome)}<br><i class="peq">${esc(s.inst)} · corte ${s.corte}</i></span><b>${bt(s.id, 'sisu', n != null && n >= s.corte)}</b></div>`).join('')}</div>
   <div class="cartao2"><div class="peq">PROUNI · BOLSA EM PARTICULAR</div><p class="peq">Sua renda familiar: ${rpc.toLocaleString('pt-BR')} salário mínimo por pessoa → ${rpc <= 1.5 ? 'bolsa integral' : rpc <= 3 ? 'bolsa parcial (50%)' : 'não tem direito'}. Exige 450 no Enem.</p>${PARTICULARES.filter(p => !p.ead).map(p => `<div class="lin2"><span>${esc(p.nome)}<br><i class="peq">${esc(p.inst)}</i></span><b>${bt(p.id, 'prouni', n != null && n >= 450 && rpc <= 3)}</b></div>`).join('')}</div>
   <div class="cartao2"><div class="peq">FIES · ESTUDA AGORA, PAGA DEPOIS</div><p class="peq">R$ 60 por mês durante o curso; o resto vira parcelas depois de formado(a). Exige 450 no Enem.</p><div class="lin2"><span>${esc(PARTICULARES[2].nome)}<br><i class="peq">${esc(PARTICULARES[2].inst)} · ${brl(PARTICULARES[2].mens * I)}/mês financiados</i></span><b>${bt(PARTICULARES[2].id, 'fies', n != null && n >= 450)}</b></div></div>
   <div class="cartao2"><div class="peq">FACULDADES PARTICULARES</div>${PARTICULARES.map(p => `<div class="lin2"><span>${esc(p.nome)}<br><i class="peq">${esc(p.inst)} · matrícula ${brl(p.matr * I)} · ${brl(p.mens * I)}/mês${p.desc ? ` · ${p.desc * 100}% off só nos ${p.descMeses} primeiros meses` : ''}</i></span><b>${bt(p.id, 'paga')}</b></div>`).join('')}</div>
   <div class="cartao2"><div class="peq">CURSOS TÉCNICOS</div>${TECNICOS.map(t => `<div class="lin2"><span>${esc(t.nome)}<br><i class="peq">${esc(t.inst)} · ${t.meses} meses · ${t.mens ? brl(t.mens * I) + '/mês' : 'gratuito'}</i></span><b>${bt(t.id, 'tecnico')}</b></div>`).join('')}</div></div>`; }
function posEstudar(r) { const e = r.querySelector('#enem'); if (e) e.onclick = async () => { const x = await acao({ tipo: 'enem' }).catch(() => null); if (x) msgOk(`Nota no Enem: ${x.nota}`); };
  const t = r.querySelector('#trancar'); if (t) t.onclick = async () => { if (confirm('Trancar o curso?')) await acao({ tipo: 'trancar' }).catch(() => {}); };
  r.querySelectorAll('[data-mat]').forEach(b => b.onclick = async () => { const x = await acao({ tipo: 'matricular', id: b.dataset.mat, via: b.dataset.via }).catch(() => null); if (x) msgOk(x.msg); }); }
// ---------- Imobiliária ----------
function telaImob() { const eu = S.eu, I = (S.estado.econ || {}).indice || 1, b = BAIRRO[(CASAS2[+eu.pos] || CASAS2[0]).bairro];
  return cab('Lar Vice Imóveis', '#65a30d') + `<div class="corpo-app claro2"><div class="cartao2"><div class="peq">VOCÊ MORA EM</div><h3>${esc(MORADIAS[eu.moradia].nome)}</h3><p class="peq">Preços do bairro onde você está agora: ${esc(b.nome)}. Morar sozinho(a) inclui mercado, luz, internet e transporte.</p></div>
   ${Object.entries(MORADIAS).filter(([id]) => id !== eu.moradia).map(([id, m]) => `<div class="vaga2"><div><b>${esc(m.nome)}</b><span>${esc(m.txt)}</span><i>${id === 'financiado' ? `entrada ${brl(38000 * I)} + parcelas` : id === 'pais' ? 'ajuda em casa' : brl(m.custo * I * b.aluguel) + '/mês + caução'}</i></div><button class="mini2" data-mudar="${id}">Mudar</button></div>`).join('')}</div>`; }
function posImob(r) { r.querySelectorAll('[data-mudar]').forEach(b => b.onclick = async () => { const x = await acao({ tipo: 'mudar', id: b.dataset.mudar }).catch(() => null); if (x) msgOk(x.msg); }); }
// ---------- Aprenda ----------
function telaAprenda() { const vistos = S.eu.conceitos || [];
  return cab('Aprenda', '#ca8a04') + `<div class="corpo-app claro2"><p class="peq">Cada conceito aparece no jogo na hora em que acontece com você. ${vistos.length} de ${Object.keys(CONCEITOS).length} desbloqueados.</p>
   ${Object.entries(CONCEITOS).map(([id, c]) => `<details class="conc2 ${vistos.includes(id) ? 'visto' : ''}"><summary>${esc(c.t)}${vistos.includes(id) ? '' : ' <i class="peq">(ainda não apareceu)</i>'}</summary><p>${esc(c.x)}</p></details>`).join('')}</div>`; }
// ---------- Creator ----------
function telaCreator() { const eu = S.eu;
  return cab('Creator Studio', '#be185d') + `<div class="corpo-app claro2"><div class="cartao2"><div class="peq">SEGUIDORES</div><h2>${(eu.seguidores || 0).toLocaleString('pt-BR')}</h2><p class="peq">${eu.seguidores >= 1000 ? 'Monetização ativa: a renda varia muito de um mês para o outro.' : 'A monetização começa com 1.000 seguidores.'}${eu.itens && eu.itens.creator ? ' · Kit criador ativo.' : ''}</p></div>
   <div class="cartao2"><div class="peq">CRIAR CONTEÚDO (1 POR TRIMESTRE)</div><textarea id="txt2" maxlength="280" placeholder="Sobre o que é o seu vídeo/post?" style="width:100%;min-height:80px;border-radius:12px;padding:10px;border:1px solid #ddd"></textarea>
    <div class="chips2"><button data-app2="flash" class="on">Flashgram</button><button data-app2="piado">Piado</button></div><button class="btn bloco" id="publicar" ${eu.conteudoMes === eu.mes ? 'disabled' : ''}>Publicar</button></div></div>`; }
function posCreator(r) { let app = 'flash'; r.querySelectorAll('[data-app2]').forEach(b => b.onclick = () => { r.querySelectorAll('[data-app2]').forEach(x => x.classList.remove('on')); b.classList.add('on'); app = b.dataset.app2; });
  r.querySelector('#publicar').onclick = async () => { const x = await acao({ tipo: 'conteudo', texto: r.querySelector('#txt2').value, app }).catch(() => null); if (x) msgOk(`+${x.ganho} seguidores`); }; }

export function instalarApps2() {
  const lojas = Object.fromEntries(LOJAS.map(l => [l.id, { tela: () => telaLoja(l.id), pos: posLoja, icone: ICONES2[l.id] }]));
  registrarApps({
    vida: { tela: telaVida, pos: (r) => { const b = r.querySelector('#rever-tut'); if (b) b.onclick = () => UI.tutorial && UI.tutorial(); }, icone: ICONES2.vida },
    mapa: { tela: telaMapa, pos: posMapa, icone: ICONES2.mapa },
    banco: { tela: telaBanco2, pos: posBanco2 },
    empregos: { tela: telaEmpregos, pos: posEmpregos, icone: ICONES2.empregos },
    estudar: { tela: telaEstudar, pos: posEstudar, icone: ICONES2.estudar },
    imobiliaria: { tela: telaImob, pos: posImob, icone: ICONES2.imobiliaria },
    aprenda: { tela: telaAprenda, icone: ICONES2.aprenda },
    creator: { tela: telaCreator, pos: posCreator, icone: ICONES2.creator },
    ...lojas,
  });
  UI.apps = () => APPS_V2;
}
