// Apps da v3 (registrados sobre os da v2): Trabalho, Turma (grupo, pessoas, dívidas, festas), Família, Empresa, Minha História.
import { S, UI } from '../app/estado.js';
import { brl, esc, fotoUrl } from '../app/api.js';
import { som, vibrar } from '../app/sons.js';
import { registrarApps, renderApp, cab } from '../app/apps.js';
import { ICONES2, telaResultado } from '../v2/apps2.js';
import { MORADIAS } from '../v2/dados/conteudo2.js';
import { patrimonio, dividaTotal, investido, idade, CATS } from '../v2/regras.js';
import { CARREIRAS, NIVEIS, RAMOS } from './dados/carreiras3.js';
import { CASAS3, TIPOS3, CAPITULOS, BIFURCACOES } from './dados/tabuleiro3.js';
import { montarMapa3 } from './mapa3-ui.js';

const ic = (p) => `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
const flat = (nome, cor, svg) => ({ nome, c1: cor, c2: cor, svg });
export const ICONES3 = {
  trabalho: flat('Trabalho', '#1d4ed8', ic('<rect x="5" y="10" width="22" height="15" rx="2"/><path d="M12 10V7h8v3M5 16h22"/>')),
  turma: flat('Turma', '#16a34a', ic('<circle cx="11" cy="12" r="4"/><circle cx="22" cy="12" r="4"/><path d="M3 26c1-5 4-7 8-7s7 2 8 7M15 26c1-5 4-7 7-7s6 2 7 7"/>')),
  familia: flat('Família', '#db2777', ic('<circle cx="10" cy="10" r="3.5"/><circle cx="22" cy="10" r="3.5"/><circle cx="16" cy="18" r="2.6"/><path d="M4 26c0-5 3-8 6-8M28 26c0-5-3-8-6-8M12 27c0-3 2-5 4-5s4 2 4 5"/>')),
  empresa: flat('Minha Empresa', '#a16207', ic('<path d="M4 27V13l8-5v19M12 27V5l16 6v16M4 27h24M17 15h2M22 15h2M17 20h2M22 20h2"/>')),
  historia: flat('Minha História', '#7c3aed', ic('<path d="M7 5h14l4 4v18H7z"/><path d="M11 12h10M11 17h10M11 22h6"/>')),
};
const acao = (d) => UI.acao(d);
const tabs = (lista, atual) => `<div class="abas2">${lista.map(([id, n]) => `<button data-aba="${id}" class="${atual === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const ligarAbas = (r) => r.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { som('clique'); S.sub = b.dataset.aba; renderApp(); });
const linha = (k, v, cls = '') => `<div class="lin2 ${cls}"><span>${k}</span><b>${v}</b></div>`;
const msgOk = (t) => { UI.toast(t, 'rgba(15,23,42,.9)'); som('efeito'); };
const pri = (s) => String(s || '').split(' ')[0];
const ini = (n) => String(n || '?').trim().split(/\s+/).map(x => x[0]).slice(0, 2).join('').toUpperCase();
const avatar = (pid, p, tam = 40) => { const f = p && p.foto ? fotoUrl(S.c, pid, p.foto) : null; return `<span class="av3" style="width:${tam}px;height:${tam}px;background:${p ? p.c : '#888'}">${f ? `<img src="${f}" alt="">` : esc(ini(p && p.n))}</span>`; };
const outros = () => Object.entries((S.estado && S.estado.pub) || {}).filter(([id, p]) => id !== S.pid && p.st === 'ok' && !p.rm);
const relCom = (pid) => ((S.eu.rel || {})[pid] || 0);
const relTxt = (v) => v >= 50 ? 'melhores amigos' : v >= 20 ? 'amizade' : v >= 5 ? 'conhecidos' : v <= -20 ? 'estremecidos' : v < 0 ? 'clima estranho' : 'colegas de turma';
const relCor = (v) => v >= 20 ? '#16a34a' : v < 0 ? '#dc2626' : '#64748b';
function pedir(titulo, campos, fn) {
  UI.sheet(`<div class="peq">${esc(titulo)}</div>${campos.map(c => c.tipo === 'sel' ? `<label class="campo3">${esc(c.rot)}<select id="${c.id}">${c.op.map(([v, t]) => `<option value="${v}">${esc(t)}</option>`).join('')}</select></label>` : `<label class="campo3">${esc(c.rot)}<input id="${c.id}" type="${c.tipo || 'text'}" ${c.tipo === 'number' ? 'inputmode="numeric"' : ''} value="${esc(c.v ?? '')}" placeholder="${esc(c.ph || '')}" maxlength="${c.max || 140}"></label>`).join('')}<button class="btn bloco" id="okp">Enviar</button><button class="btn sec bloco" id="cancp">Cancelar</button>`, (s) => {
    s.querySelector('#cancp').onclick = () => UI.fecharSheet();
    s.querySelector('#okp').onclick = async () => { const v = {}; for (const c of campos) v[c.id] = s.querySelector('#' + c.id).value; UI.fecharSheet(); try { await fn(v); } catch {} };
  });
}

// ---------- Trabalho ----------
function telaTrabalho() {
  const eu = S.eu, e = eu.emprego, aba = S.sub || 'hoje';
  let h = tabs([['hoje', 'Hoje'], ['carreira', 'Carreira'], ['vagas', 'Vagas'], ['cv', 'Currículo']], aba);
  if (aba === 'hoje') {
    if (!e && !eu.empresa) h += `<div class="cartao2 escuro2"><div class="peq">SEM TRABALHO FIXO</div><h3>${eu.seguroDesemp ? `Seguro-desemprego: ${eu.seguroDesemp} parcela(s)` : 'Bicos e diárias pagam as contas por enquanto'}</h3><p class="peq">Procure vagas, faça um curso ou preste um concurso.</p><div class="botoes2"><button data-t="vagas">Ver vagas</button><button data-t="concurso">Concurso</button></div></div>`;
    else if (e) { const d = Math.round(e.desemp ?? 50); const c = e.carreira ? CARREIRAS[e.carreira] : null;
      h += `<div class="cartao2 cracha3" style="--cor:${c ? '#1d4ed8' : '#475569'}"><div class="peq">${esc(e.empresa.toUpperCase())}</div><h3>${esc(e.cargo)}</h3><div class="peq">${c ? `Nível ${NIVEIS[e.nivel]} · ` : ''}${e.publico ? 'Servidor(a) público(a) · ' : ''}${esc({ clt: 'CLT', pj: 'PJ', autonomo: 'Autônomo', freela: 'Freela', estagio: 'Estágio', aprendiz: 'Aprendiz' }[e.tipo] || e.tipo)} · ${brl(e.salario)}/mês</div>
        <div class="desemp3"><span>Desempenho</span><i><b style="width:${d}%;background:${d >= 70 ? '#16a34a' : d >= 45 ? '#eab308' : '#dc2626'}"></b></i><span>${d}</span></div>
        ${e.chefe ? `<div class="peq">Chefe: ${esc(e.chefe)}${e.colega ? ` · colega: ${esc(e.colega)}` : ''}</div>` : ''}</div>
       <div class="cartao2" id="tarefa3"><div class="peq">TAREFA DESTA JOGADA</div>${eu.tarefaJog === eu.jogadas ? '<p>Feita. Jogue o dado para a próxima.</p>' : '<p>Resolver a tarefa do dia aumenta o desempenho. Errar derruba um pouco.</p><button class="btn bloco" data-t="tarefa">Abrir tarefa</button>'}</div>
       <div class="cartao2"><div class="botoes2">${e.tipo === 'clt' ? `<button data-t="extra" ${eu.extraJog === eu.jogadas ? 'disabled' : ''}>Hora extra</button><button data-t="ferias" ${(e.mesesFerias || 0) < 12 ? 'disabled' : ''}>Férias ${(e.mesesFerias || 0) < 12 ? `(${12 - (e.mesesFerias || 0)} meses)` : '(liberadas)'}</button>` : ''}${e.carreira ? '<button data-t="aumento">Pedir aumento</button>' : ''}<button data-t="demissao" class="perigo3">Pedir demissão</button></div>
        <p class="peq">${e.tipo === 'clt' ? 'CLT: 13º em dezembro, férias com 1/3 a mais, FGTS de 8% e INSS. Hora extra paga 50% a mais.' : 'Sem carteira: sem 13º, sem férias pagas e sem FGTS. Pague o INSS por conta (app Trabalho › Carreira).'}</p></div>`; }
    if (eu.empresa) h += `<div class="cartao2"><div class="peq">SUA EMPRESA</div><h3>${esc(eu.empresa.nome)}</h3>${!e ? (eu.tarefaJog === eu.jogadas ? '<p class="peq">Tarefa da empresa feita nesta jogada.</p>' : '<button class="btn bloco" data-t="tarefa">Tarefa do dono(a)</button>') : ''}<button class="btn sec bloco" data-app3="empresa">Abrir Minha Empresa</button></div>`;
  }
  if (aba === 'carreira') {
    const c = e && e.carreira ? CARREIRAS[e.carreira] : null;
    h += c ? `<div class="cartao2"><div class="peq">TRILHA DE ${esc(c.nome.toUpperCase())}</div>${c.cargos.map((cg, i) => `<div class="trilha3 ${i < e.nivel ? 'ok' : i === e.nivel ? 'aqui' : ''}"><b>${NIVEIS[i]}</b><span>${esc(cg)}</span><i>${brl(c.sal[i])}${c.req[i] ? ` · exige ${c.req[i] === 'superior' ? 'superior' : 'técnico'}` : ''}</i></div>`).join('')}
      <p class="peq">Promoção: desempenho 70+ e pelo menos 18 meses no nível. Com diploma, sobe mais.</p></div>` : '<div class="cartao2"><p>Você não está numa carreira com trilha. Empregos CLT de Administração, Tecnologia, Saúde, Indústria, Comércio e Educação têm níveis júnior → gestão.</p></div>';
    h += `<div class="cartao2"><div class="peq">APOSENTADORIA (INSS)</div>${linha('Tempo de contribuição', `${Math.floor((eu.inssMeses || 0) / 12)} anos e ${(eu.inssMeses || 0) % 12} meses`)}${linha('Mínimo para aposentar (regra do jogo)', '15 anos')}
      <p class="peq">CLT, PJ e MEI contam. Autônomo só conta se pagar o carnê (11% do salário mínimo por mês).</p><button class="btn ${eu.inssVol ? 'sec' : ''} bloco" data-t="inss">${eu.inssVol ? 'Parar de pagar o carnê' : 'Pagar o carnê do INSS todo mês'}</button></div>`;
  }
  if (aba === 'vagas') h += `<div class="cartao2"><p>O Vice Empregos manda 3 vagas que combinam com seu currículo. Uma busca por jogada.</p><button class="btn bloco" data-t="vagas">Buscar vagas agora</button></div>
    <div class="cartao2"><div class="peq">CONCURSO PÚBLICO</div><p>Estabilidade e aposentadoria. Prova difícil: estudo conta muito.</p><button class="btn sec bloco" data-t="concurso">Ver editais</button></div>
    ${(eu.cap || 1) >= 3 && !eu.empresa ? '<div class="cartao2"><div class="peq">EMPREENDER</div><p>Abrir uma empresa com CNPJ, funcionários da turma e sócios.</p><button class="btn sec bloco" data-t="abrir">Abrir empresa</button></div>' : ''}`;
  if (aba === 'cv') h += `<div class="cartao2"><div class="peq">CURRÍCULO</div>${linha('Formação', eu.educ.formado.length ? eu.educ.formado.join(', ') : (eu.educ.curso ? 'Cursando ' + esc(eu.educ.curso.nome) : 'Ensino médio'))}${linha('Portfólio (cursos, projetos, bicos)', eu.portfolio || 0)}${linha('Estudo · Reputação · Rede', `${eu.attr.est} · ${eu.attr.rep} · ${eu.attr.net}`)}${linha('Tarefas certas', `${eu.tarefasCertas || 0} de ${eu.tarefasFeitas || 0}`)}</div>
    <div class="cartao2"><div class="peq">CARTEIRA DE TRABALHO</div>${(eu.ctps || []).slice(0, 12).map(c => `<div class="lin2"><span>${esc(c.cargo)}<br><i class="peq">${esc(c.empresa)} · ${esc(c.tipo || '')} · desde ${esc(c.entrada)}${c.saida ? ' até ' + esc(c.saida) : ''}</i></span><b>${brl(c.salario)}</b></div>`).join('') || '<p class="peq">Nenhum registro ainda.</p>'}</div>`;
  return cab('Trabalho', '#1d4ed8') + `<div class="corpo-app claro2">${h}</div>`;
}
function posTrabalho(r) {
  ligarAbas(r);
  r.querySelectorAll('[data-app3]').forEach(b => b.onclick = () => { S.app = b.dataset.app3; S.sub = null; renderApp(); });
  r.querySelectorAll('[data-t]').forEach(b => b.onclick = async () => { som('clique'); const t = b.dataset.t;
    try {
      if (t === 'tarefa') { const x = await acao({ tipo: 'tarefa' }); abrirTarefa(x.tarefa); }
      if (t === 'extra') { const x = await acao({ tipo: 'horaExtra' }); msgOk(`Hora extra: +${brl(x.v)}. Cansou.`); vibrar([30]); }
      if (t === 'ferias') { const x = await acao({ tipo: 'ferias' }); msgOk(`Férias! +${brl(x.v)} de 1/3 constitucional.`); }
      if (t === 'aumento') { const x = await acao({ tipo: 'pedirAumento' }); UI.toast(x.msg, x.ok ? 'rgba(22,163,74,.9)' : 'rgba(30,30,40,.9)'); som(x.ok ? 'conquista' : 'efeito'); }
      if (t === 'demissao') { if (!confirm('Pedir demissão? Você perde o salário e não recebe multa do FGTS nem seguro-desemprego.')) return; const x = await acao({ tipo: 'pedirDemissao' }); msgOk(x.msg); }
      if (t === 'vagas') { await acao({ tipo: 'vagas' }); S.app = null; UI.render(); }
      if (t === 'concurso') { await acao({ tipo: 'concurso' }); S.app = null; UI.render(); }
      if (t === 'abrir') { await acao({ tipo: 'abrirEmpresa' }); S.app = null; UI.render(); }
      if (t === 'inss') { await acao({ tipo: 'inss', on: !S.eu.inssVol }); msgOk(S.eu.inssVol ? 'Carnê desligado.' : 'Carnê do INSS ligado: 11% do salário mínimo por mês.'); }
      renderApp();
    } catch {} });
}
function abrirTarefa(t) {
  UI.sheet(`<div class="carta2-tag" style="background:#1d4ed8">TAREFA DO TRABALHO</div><h3 class="carta2-tit">${esc(t.t)}</h3><div id="opt3">${t.op.map((o, i) => `<button class="opcao" data-i="${i}">${esc(o)}</button>`).join('')}</div>`, (s) => {
    s.dataset.obrigatorio = '1';
    s.querySelectorAll('[data-i]').forEach(b => b.onclick = async () => { s.querySelectorAll('[data-i]').forEach(x => x.disabled = true);
      try { const r = await acao({ tipo: 'responderTarefa', op: +b.dataset.i }); b.classList.add(r.ok ? 'certa3' : 'errada3'); som(r.ok ? 'conquista' : 'erro'); vibrar(r.ok ? [30, 40, 30] : [200]);
        s.querySelector('#opt3').insertAdjacentHTML('beforeend', `<div class="res2"><p><b>${r.ok ? 'Mandou bem.' : 'Não era essa.'}</b> ${r.ok ? '' : 'Resposta certa: ' + esc(r.certa)}</p>${r.desemp != null ? `<p class="peq">Desempenho agora: ${r.desemp}/100</p>` : ''}</div><button class="btn bloco" id="okt">Voltar ao trabalho</button>`);
        s.querySelector('#okt').onclick = () => { UI.fecharSheet(); renderApp(); };
      } catch { UI.fecharSheet(); } });
  });
}
// ---------- Turma ----------
function postsGrupo() { return [...S.posts.values()].filter(p => p.app === 'grupo' && !p.apagado).sort((a, b) => a.id - b.id).slice(-80); }
function telaTurma() {
  const e = S.estado, eu = S.eu, aba = S.sub || 'grupo'; let h = tabs([['grupo', 'Grupo'], ['pessoas', 'Pessoas'], ['dividas', 'Dívidas'], ['festas', 'Festas']], aba);
  if (aba === 'grupo') { const ps = postsGrupo(); S.grupoVisto = ps.length ? ps[ps.length - 1].id : 0; localStorage.setItem('vv3-grupo:' + S.c + S.pid, S.grupoVisto);
    h += `<div class="grupo3 msgs">${ps.map(p => { const meu = p.autor.tipo === 'jogador' && p.autor.pid === S.pid; const q = p.autor.tipo === 'jogador' ? e.pub[p.autor.pid] : null;
      return `<div class="bal3 ${meu ? 'meu' : ''} ${p.autor.tipo !== 'jogador' ? 'sis' : ''}">${!meu && q ? `<b style="color:${q.c}">${esc(pri(q.n))}</b>` : ''}${esc(p.texto)}<i>${new Date(+p.ts).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</i></div>`; }).join('') || '<p class="peq" style="text-align:center">Grupo da turma. Festas, vaquinhas e promoções aparecem aqui.</p>'}</div>
     <div class="enviar3"><input id="zap3" maxlength="240" placeholder="Mensagem para a turma"><button id="env3">➤</button></div>`; }
  if (aba === 'pessoas') h += `<div class="corpo3">${outros().sort((a, b) => relCom(b[0]) - relCom(a[0])).map(([id, p]) => { const v = relCom(id); return `<button class="pessoa3" data-p="${id}">${avatar(id, p)}<span><b>${esc(p.n)}</b><i>${p.cap ? `Cap. ${p.cap} · ` : ''}${esc(p.car || 'sem trabalho fixo')}</i></span><em style="color:${relCor(v)}">${esc(relTxt(v))}<br>${v > 0 ? '+' : ''}${v}</em></button>`; }).join('') || '<p class="peq">Ninguém mais na sala ainda.</p>'}</div>
    <p class="peq" style="padding:0 14px">Rede (amizades acima de 20): <b>${Object.values(eu.rel || {}).filter(v => v >= 20).length}</b>. Presentes, Pix, empréstimos pagos, curtidas e encontros aumentam a relação.</p>`;
  if (aba === 'dividas') { const ems = (e.emprestimos || []).filter(m => m.dev === S.pid || m.cred === S.pid);
    h += `<div class="cartao2"><div class="peq">EU DEVO</div>${ems.filter(m => m.dev === S.pid).map(m => `<div class="lin2"><span>${esc(pri(m.cn))} · ${brl(m.v)}${m.juros ? ` a ${(m.juros * 100).toFixed(0)}% a.m.` : ''}<br><i class="peq">${m.saldo > 0 ? `falta ${brl(m.saldo)} · vence aos ${Math.floor(18 + m.vence / 12)} anos` : m.st}</i></span><b>${m.saldo > 0 ? `<button class="mini2" data-pagar="${m.id}">Pagar</button>` : '✓'}</b></div>`).join('') || '<p class="peq">Nada.</p>'}</div>
     <div class="cartao2"><div class="peq">ME DEVEM</div>${ems.filter(m => m.cred === S.pid).map(m => `<div class="lin2"><span>${esc(pri(m.dn))} · ${brl(m.v)}<br><i class="peq">${m.saldo > 0 ? `falta ${brl(m.saldo)}` : m.st}</i></span><b>${m.st}</b></div>`).join('') || '<p class="peq">Ninguém.</p>'}<p class="peq">Se vencer e não pagarem, você decide: cobrar, perdoar ou ir ao Juizado de Pequenas Causas.</p></div>
     <div class="cartao2"><div class="peq">DESAFIOS DA RESERVA</div>${(e.desafios || []).filter(d => d.a === S.pid || d.b === S.pid).map(d => linha(`${esc(pri(d.an))} × ${esc(pri(d.bn))}`, d.fim ? (d.venc ? (d.venc === S.pid ? 'Você ganhou' : 'Perdeu') : 'Empate') : 'Em andamento')).join('') || '<p class="peq">Desafie alguém pelo perfil da pessoa.</p>'}</div>`; }
  if (aba === 'festas') h += `<div class="corpo3">${(e.coletivos || []).slice(0, 25).map(c => { const meu = c.pres.find(p => p.pid === S.pid); return `<div class="cartao2 festa3"><div class="peq">${esc(c.ic)} ${esc(c.nome.toUpperCase())}</div><b>${esc(c.n)}</b><div class="peq">${c.pres.filter(p => p.v > 0).length} presente(s) · ${brl(c.total)}${c.autor === S.pid ? ' · era a sua festa' : meu ? ` · você: ${meu.v ? brl(meu.v) : meu.tipo === 'nao' ? 'não foi' : 'foi'}` : ''}</div></div>`; }).join('') || '<p class="peq">Nenhuma festa ainda. Quando alguém casar, tiver bebê ou fizer aniversário, a turma toda é convidada.</p>'}</div>`;
  return cab('Turma', '#16a34a', `<span class="peq">${outros().length + 1} pessoas</span>`) + `<div class="corpo-app claro2">${h}</div>`;
}
function posTurma(r) {
  ligarAbas(r);
  const env = r.querySelector('#env3'); if (env) { const ir = async () => { const i = r.querySelector('#zap3'); const t = i.value.trim(); if (!t) return; i.value = ''; try { await acao({ tipo: 'zapGrupo', texto: t }); som('zap'); } catch {} }; env.onclick = ir; r.querySelector('#zap3').onkeydown = (e) => { if (e.key === 'Enter') ir(); }; const m = r.querySelector('.grupo3'); if (m) m.scrollTop = m.scrollHeight; }
  r.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { som('clique'); perfilPessoa(b.dataset.p); });
  r.querySelectorAll('[data-pagar]').forEach(b => b.onclick = async () => { try { const x = await acao({ tipo: 'pagarAmigo', id: b.dataset.pagar }); msgOk(x.saldo > 0 ? `Pago. Falta ${brl(x.saldo)}.` : 'Dívida quitada! A amizade agradece.'); renderApp(); } catch {} });
}
function perfilPessoa(pid) {
  const p = S.estado.pub[pid]; if (!p) return; const v = relCom(pid), eu = S.eu;
  const minhaCarreira = eu.emprego && eu.emprego.carreira;
  UI.sheet(`<div class="perfil3">${avatar(pid, p, 72)}<h3>${esc(p.n)}</h3><div class="peq">${p.cap ? `Capítulo ${p.cap} · ` : ''}${esc(p.car || 'sem trabalho fixo')}${p.fi ? ` · ${p.fi} filho(s)` : ''}</div><div class="rel3" style="--v:${(v + 100) / 2}%;--c:${relCor(v)}"><i></i><span>${esc(relTxt(v))} (${v > 0 ? '+' : ''}${v})</span></div></div>
    <div class="acoes3">
      <button data-a="pix">💸 Mandar Pix</button><button data-a="emprestimo">🤝 Pedir emprestado</button>
      ${minhaCarreira ? '<button data-a="indicar">📄 Indicar para vaga</button>' : ''}<button data-a="desafio">🏆 Desafio da reserva</button>
      ${eu.empresa ? '<button data-a="contratar">🏢 Oferecer emprego</button><button data-a="socio">🤲 Convidar para sócio</button>' : ''}
      ${!eu.divideCom ? '<button data-a="casa">🏠 Dividir apartamento</button>' : ''}
    </div><button class="btn sec bloco" id="fech3">Fechar</button>`, (s) => {
    s.querySelector('#fech3').onclick = () => UI.fecharSheet();
    s.querySelectorAll('[data-a]').forEach(b => b.onclick = () => { const a = b.dataset.a; UI.fecharSheet(); som('clique');
      const ok = (t) => () => { msgOk(t); renderApp(); };
      setTimeout(() => {
        if (a === 'pix') pedir(`Pix para ${pri(p.n)}`, [{ id: 'valor', rot: 'Valor (R$)', tipo: 'number', v: 50 }, { id: 'msg', rot: 'Mensagem', ph: 'parabéns! / tamo junto' }], (x) => acao({ tipo: 'presentear', pid, valor: +x.valor, msg: x.msg }).then(ok('Pix enviado.')));
        if (a === 'emprestimo') pedir(`Pedir dinheiro para ${pri(p.n)}`, [{ id: 'valor', rot: 'Quanto (R$)', tipo: 'number', v: 500 }, { id: 'meses', rot: 'Pago em', tipo: 'sel', op: [[3, '3 meses'], [6, '6 meses'], [12, '12 meses']] }, { id: 'juros', rot: 'Ofereço juros de', tipo: 'sel', op: [[0, 'sem juros'], [0.01, '1% ao mês'], [0.02, '2% ao mês']] }, { id: 'msg', rot: 'Por quê?', ph: 'o carro quebrou...' }], (x) => acao({ tipo: 'pedirEmprestimo', pid, valor: +x.valor, meses: +x.meses, juros: +x.juros, msg: x.msg }).then(ok('Pedido enviado. Agora é esperar a resposta.')));
        if (a === 'indicar') acao({ tipo: 'indicar', pid }).then(ok(`Indicação enviada para ${pri(p.n)}.`)).catch(() => {});
        if (a === 'desafio') pedir(`Desafio da reserva com ${pri(p.n)}`, [{ id: 'valor', rot: 'Aposta de cada um (R$)', tipo: 'number', v: 100 }], (x) => acao({ tipo: 'desafio', pid, valor: +x.valor }).then(ok('Desafio enviado.')));
        if (a === 'contratar') pedir(`Contratar ${pri(p.n)} na ${eu.empresa.nome}`, [{ id: 'cargo', rot: 'Cargo', v: 'Atendente' }, { id: 'salario', rot: 'Salário (R$, CLT)', tipo: 'number', v: 2200 }], (x) => acao({ tipo: 'contratarJogador', pid, cargo: x.cargo, salario: +x.salario }).then(ok('Proposta enviada.')));
        if (a === 'socio') pedir(`Sociedade com ${pri(p.n)}`, [{ id: 'valor', rot: 'Aporte que a pessoa coloca (R$)', tipo: 'number', v: 5000 }, { id: 'pct', rot: 'Parte do lucro', tipo: 'sel', op: [[0.1, '10%'], [0.2, '20%'], [0.3, '30%'], [0.4, '40%']] }], (x) => acao({ tipo: 'convidarSocio', pid, valor: +x.valor, pct: +x.pct }).then(ok('Convite enviado.')));
        if (a === 'casa') acao({ tipo: 'dividirCasa', pid }).then(ok('Proposta enviada.')).catch(() => {});
      }, 320); });
  });
}
// ---------- Família ----------
function telaFamilia() {
  const eu = S.eu, nomes = eu.filhosNomes || [];
  return cab('Família', '#db2777') + `<div class="corpo-app claro2"><div class="cartao2"><div class="peq">${esc({ solteiro: 'SOLTEIRO(A)', namorando: 'NAMORANDO', casado: 'CASADO(A)' }[eu.relacao] || '')}</div>
   ${eu.relacao !== 'solteiro' ? `<h3>${esc(eu.identidade.crush || 'Sua pessoa')}</h3>` : '<h3>Só você (e a família de origem)</h3>'}${linha('Mãe', esc(eu.identidade.mae))}${linha('Irmão(ã)', esc(eu.identidade.irmao))}</div>
   <div class="cartao2"><div class="peq">FILHOS</div>${nomes.length ? nomes.map((n, i) => `<div class="bebe3"><span>${['👶', '🧒', '👧', '👦'][i % 4]}</span><b>${esc(n)}</b></div>`).join('') : '<p class="peq">Nenhum filho.</p>'}
    ${eu.filhos ? `${linha('Custo mensal com filhos', brl(950 * (eu.filhos || 0)))}<p class="peq">Fralda, creche, roupa, remédio, escola. Planejar antes ajuda: muitos pais montam uma reserva no primeiro ano.</p>` : ''}</div>
   <div class="cartao2"><div class="peq">PRESENTES</div>${linha('Você já deu', brl((eu.pres || {}).dados || 0))}${linha('Você já recebeu', brl((eu.pres || {}).recebidos || 0))}</div></div>`;
}
// ---------- Empresa ----------
function telaEmpresa() {
  const eu = S.eu, em = eu.empresa;
  if (!em) return cab('Minha Empresa', '#a16207') + `<div class="corpo-app claro2"><div class="cartao2"><p>${(eu.cap || 1) >= 3 ? 'Você ainda não tem empresa.' : 'Abrir empresa libera a partir dos 22 anos (capítulo 3). Até lá, dá para ser MEI no app Banco.'}</p>${(eu.cap || 1) >= 3 ? '<button class="btn bloco" data-e="abrir">Abrir empresa</button>' : ''}<div class="peq">${RAMOS.map(r => `${esc(r.nome)}: investimento ${brl(r.inv)}`).join(' · ')}</div></div></div>`;
  return cab('Minha Empresa', '#a16207') + `<div class="corpo-app claro2"><div class="cartao2 escuro2"><div class="peq">CNPJ ATIVO · ${Math.floor((em.meses || 0) / 12)} ANO(S)</div><h3>${esc(em.nome)}</h3><div class="peq">Lucro esperado: ${brl((eu.negocio || {}).renda || 0)} por mês (varia com a economia)</div></div>
   <div class="cartao2"><div class="peq">FUNCIONÁRIOS DA TURMA</div>${(em.func || []).map(f => `<div class="lin2"><span>${esc(f.n)}<br><i class="peq">${brl(f.sal)} + 35% de encargos</i></span><b><button class="mini2" data-dem="${f.pid}">Demitir</button></b></div>`).join('') || '<p class="peq">Ninguém ainda. Abra o perfil de alguém no app Turma e ofereça emprego: cada pessoa aumenta o faturamento em 35%.</p>'}</div>
   <div class="cartao2"><div class="peq">SÓCIOS</div>${(em.socios || []).map(s => linha(esc(s.n), `${Math.round(s.pct * 100)}% do lucro · aportou ${brl(s.v)}`)).join('') || '<p class="peq">Sem sócios.</p>'}</div>
   <button class="btn sec bloco perigo3" data-e="fechar">Fechar a empresa</button></div>`;
}
function posEmpresa(r) { r.querySelectorAll('[data-e]').forEach(b => b.onclick = async () => { try { if (b.dataset.e === 'abrir') { await acao({ tipo: 'abrirEmpresa' }); S.app = null; UI.render(); } if (b.dataset.e === 'fechar' && confirm('Fechar a empresa? Funcionários serão desligados.')) { const x = await acao({ tipo: 'fecharEmpresa' }); msgOk(x.msg); renderApp(); } } catch {} });
  r.querySelectorAll('[data-dem]').forEach(b => b.onclick = async () => { if (!confirm('Demitir essa pessoa?')) return; try { await acao({ tipo: 'demitirJogador', pid: b.dataset.dem }); msgOk('Desligamento feito.'); renderApp(); } catch {} }); }
// ---------- Minha História / Minha Vida ----------
function epilogoHTML(ep) { if (!ep) return ''; return `<div class="epi3"><div class="peq">ONDE VOCÊ ESTAVA AOS 65</div><h2>${esc(ep.tit)}</h2>${ep.par.map(p => `<p>${esc(p)}</p>`).join('')}<div class="selos3">${(ep.selos || []).map(s => `<span>${esc(s)}</span>`).join('')}</div></div>`; }
export { epilogoHTML };
function telaHistoria() {
  const eu = S.eu, cap = eu.cap || 1, rota = eu.rota || {};
  const forks = Object.entries(BIFURCACOES).filter(([f]) => rota[f] != null).map(([f, b]) => `<div class="fork3"><b>${esc(b.tit)}</b><span>${esc(b.op[rota[f]])}</span></div>`).join('');
  const decs = (eu.decisoes || []).slice().reverse();
  return cab('Minha História', '#7c3aed') + `<div class="corpo-app claro2">${epilogoHTML(eu.epilogo)}
   <div class="cartao2"><div class="peq">CAPÍTULOS</div>${CAPITULOS.map(C => `<div class="cap3 ${C.n < cap ? 'ok' : C.n === cap ? 'aqui' : ''}" style="--cor:${C.cor}"><b>${C.n}</b><span>${esc(C.nome)}<i>${esc(C.sub)}</i></span></div>`).join('')}</div>
   ${forks ? `<div class="cartao2"><div class="peq">CAMINHOS QUE VOCÊ ESCOLHEU</div>${forks}</div>` : ''}
   <div class="cartao2"><div class="peq">LINHA DO TEMPO</div>${decs.slice(0, 30).map(d => `<div class="dec2"><b>${esc(d.tit)}</b><span>${esc(d.t)}</span>${d.d ? `<i class="${d.d < 0 ? 'neg' : 'pos'}">${brl(d.d)}</i>` : ''}<em class="peq">${Math.floor(18 + (d.m || 0) / 12)} anos</em></div>`).join('') || '<p class="peq">Sua história começa no primeiro dado.</p>'}</div></div>`;
}
function telaVida3() {
  const eu = S.eu, e = S.estado; const casa = CASAS3[+eu.pos] || CASAS3[0], C = CAPITULOS[casa.cap - 1];
  const fim = eu.chegou || (e && e.modoSala === 'fechada');
  return cab('Minha Vida', '#111827') + `<div class="corpo-app claro2">${fim ? epilogoHTML(eu.epilogo) + telaResultado(eu) : ''}
   <div class="cartao2"><div class="peq">${idade(eu)} ANOS · CAPÍTULO ${C.n} · ${esc(C.nome.toUpperCase())}</div>
    ${linha('Patrimônio líquido', brl(patrimonio(eu)), patrimonio(eu) < 0 ? 'neg' : 'pos')}${linha('Dinheiro na conta', brl(eu.dinheiro))}${linha('Investido', brl(investido(eu)))}${linha('Dívidas', brl(dividaTotal(eu)), dividaTotal(eu) ? 'neg' : '')}${linha('Score', eu.score + (eu.negativado ? ' · negativado' : ''))}${linha('Moradia', esc((MORADIAS[eu.moradia] || {}).nome || ''))}${linha('INSS', `${Math.floor((eu.inssMeses || 0) / 12)} anos de contribuição`)}</div>
   <p class="peq" style="padding:0 14px">Valores em reais de hoje: a inflação já está descontada dos rendimentos.</p>
   <button class="btn sec bloco" id="rever-tut">Rever o tutorial</button></div>`;
}
let mapaObj = null;
function telaMapa3() { return cab('Tabuleiro', '#15803d') + `<div class="mapa-wrap" id="mapa-app"></div><div class="mapa-info" id="mapa-info">Pinça para zoom, arraste para mover, toque numa casa.</div>`; }
function posMapa3(r) { const el = r.querySelector('#mapa-app'), info = r.querySelector('#mapa-info');
  mapaObj = montarMapa3(el, { pubs: JSON.parse(JSON.stringify(S.estado.pub)), eu: S.pid, focar: S.eu.pos, fotos: (id, p) => p.foto ? fotoUrl(S.c, id, p.foto) : null, onCasa: (c) => infoCasa(c, info) }); }
export function infoCasa(c, info) { const t = TIPOS3[c.tipo], C = CAPITULOS[c.cap - 1]; const aqui = Object.values(S.estado.pub).filter(p => p.pos === String(c.n) && p.st === 'ok').map(p => pri(p.n));
  const html = `<b>Casa ${c.n} · ${esc(t.nome)}</b> · ${Math.floor(c.idade)} anos · Cap. ${C.n} ${esc(C.nome)}${c.fork ? ` · <b>encruzilhada</b>: ${esc(BIFURCACOES[c.fork].tit)}` : ''}${aqui.length ? `<br>Aqui: ${aqui.map(esc).join(', ')}` : ''}`; if (info) info.innerHTML = html; return html; }
export const mapaApp3 = () => mapaObj;
// apps que mudam com a vida
export function appsDaVida() {
  const eu = S.eu || {}; const l = ['telefone', 'zap', 'banco', 'camera', 'trabalho', 'turma', 'historia', 'vida', 'mapa', 'estudar', 'imobiliaria'];
  if (eu.filhos || eu.relacao !== 'solteiro') l.push('familia'); if (eu.empresa || (eu.cap || 1) >= 3) l.push('empresa');
  l.push('aprenda', 'shopii', 'mercadolivro', 'aliexpresso', 'ifomi', 'olex', 'apostou', 'creator', 'piado', 'flash', 'email', 'sms', 'ctps', 'gov', 'galeria', 'notas', 'ajustes');
  return l;
}
export function instalarApps3() {
  registrarApps({
    trabalho: { tela: telaTrabalho, pos: posTrabalho, icone: ICONES3.trabalho },
    turma: { tela: telaTurma, pos: posTurma, icone: ICONES3.turma },
    familia: { tela: telaFamilia, pos: () => {}, icone: ICONES3.familia },
    empresa: { tela: telaEmpresa, pos: posEmpresa, icone: ICONES3.empresa },
    historia: { tela: telaHistoria, pos: () => {}, icone: ICONES3.historia },
    vida: { tela: telaVida3, pos: (r) => { const b = r.querySelector('#rever-tut'); if (b) b.onclick = () => UI.tutorial && UI.tutorial(); }, icone: ICONES2.vida },
    mapa: { tela: telaMapa3, pos: posMapa3, icone: ICONES2.mapa },
    empregos: { tela: telaTrabalho, pos: posTrabalho, icone: ICONES3.trabalho },
  });
  UI.apps = appsDaVida;
}
void CATS;
