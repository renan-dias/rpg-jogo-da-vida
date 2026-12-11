// Regras do jogo (servidor). Todas as ações passam por aqui dentro de comSala().
import crypto from 'crypto';
import { CASA } from '../../js/dados/tabuleiro.js';
import { CARTAS } from '../../js/dados/cartas.js';
import { LIGACOES } from '../../js/dados/ligacoes.js';
import { AUDIOS } from '../../js/dados/audios.js';
import { DINAMICAS, NOTA_EFEITO, ROTEIRO_APRESENTACAO } from '../../js/dados/dinamicas.js';
import { VAGAS, DILEMAS, FAMILIA, SOCIAL, SHOPPING, HOSPITAL, CENARIOS, CONVITE } from '../../js/dados/eventos.js';
import { gerarPersonagem, ARQUETIPOS, ATRIB_BASE } from '../../js/dados/personagens.js';

export const CORES = ['#ff2e88','#22d3ee','#facc15','#4ade80','#a78bfa','#fb923c','#f87171','#2dd4bf','#e879f9','#60a5fa','#bef264','#fda4af','#fde047','#93c5fd','#c4b5fd','#fdba74'];
const rnd = (n) => crypto.randomInt(n);
const token = () => crypto.randomBytes(18).toString('base64url');
const ATR = ['fel','sau','est','rep','net'];
const brl = (v) => 'R$ ' + Math.round(v).toLocaleString('pt-BR');
export const erro = (msg, status = 400) => Object.assign(new Error(msg), { status });

export function novoEstado(codigo) {
  return { codigo, criado: Date.now(), tokenMestre: token(), pin: String(1000 + rnd(9000)), fase: 'lobby', iniciado: false,
    rodada: 0, rodadaAberta: false, rolaram: [], modo: 'simultaneo', vez: null, cenario: 'normal', jogosBloqueados: false,
    apresentacao: null, dinamica: null, fila: [], pub: {}, log: [], chegadas: 0, baralho: [], auto: { cartas: false }, seqFila: 1, ordem: [] };
}
function log(ctx, txt) { ctx.estado.log.unshift({ ts: Date.now(), txt }); ctx.estado.log.length = Math.min(ctx.estado.log.length, 120); ctx.mudou(); }
function extrato(j, desc, valor) { j.extrato.unshift({ ts: Date.now(), desc, valor: Math.round(valor) }); j.extrato.length = Math.min(j.extrato.length, 40); }

// ---------- efeitos ----------
export function aplicar(ctx, j, ef = {}, motivo = '') {
  const dif = {};
  if (ef.d) { j.dinheiro = Math.round(j.dinheiro + ef.d); extrato(j, motivo || (ef.d > 0 ? 'Crédito' : 'Débito'), ef.d); dif.d = ef.d; }
  for (const k of ATR) if (ef[k]) { const a = j.attr[k]; j.attr[k] = Math.max(0, Math.min(100, a + ef[k])); dif[k] = j.attr[k] - a; }
  if (ef.seg) { const a = j.seguidores; j.seguidores = Math.max(0, j.seguidores + ef.seg); dif.seg = j.seguidores - a; }
  ctx.sujo(j);
  return dif;
}
// opção composta (cartas, ligações, dilemas)
export function aplicarOpcao(ctx, j, o, motivo) {
  const msgs = []; let dif = {};
  const cen = CENARIOS[ctx.estado.cenario] || CENARIOS.normal;
  let ef = { ...(o.ef || {}) };
  if (o.custo) { if (o.plano && j.plano) msgs.push('Seu plano de saúde cobriu tudo!'); else ef.d = (ef.d || 0) - o.custo; }
  dif = aplicar(ctx, j, ef, motivo);
  if (o.emprego) { contratar(ctx, j, o.emprego); msgs.push(`Contratado(a): ${o.emprego.cargo} — ${o.emprego.empresa}`); }
  if (o.demitir) { demitir(ctx, j); msgs.push('Você foi desligado(a). Seguro-desemprego liberado.'); }
  if (o.promover && j.emprego) { j.emprego.salario += o.promover; j.ctps[0] && (j.ctps[0].salario = j.emprego.salario); msgs.push(`Novo salário: ${brl(j.emprego.salario)}`); }
  if (o.cortarSalario && j.emprego) j.emprego.salario = Math.round(j.emprego.salario * (1 - o.cortarSalario));
  if (o.divida) j.divida += o.divida;
  if (o.quitar) j.divida = 0;
  if (o.investir) j.investido += o.investir;
  if (o.plano) j.plano = j.plano || (o.ef && o.ef.sau > 0 && !o.custo);
  if (o.seguro) j.seguro = true;
  if (o.faculdade) j.faculdade = j.faculdade === 'formado' ? 'formado' : 'cursando';
  if (o.filho) j.filhos += o.filho;
  if (o.custoVida) j.custoVida += o.custoVida;
  if (o.negocio && !j.negocio) j.negocio = { nome: o.negocio.nome, nivel: 1 };
  if (o.nivelNegocio && j.negocio) j.negocio.nivel += o.nivelNegocio;
  if (o.lucro) { aplicar(ctx, j, { d: o.lucro }, 'Lucro'); }
  if (o.consertar) { j.defeitos = []; ctx.evento(j.id, { tipo: 'consertar' }); }
  if (o.trincar) danificar(ctx, j, 'trinca');
  if (o.preso) prender(ctx, j, o.preso, 'Ignorou a polícia');
  if (o.golpe) { j.golpes.caiu++; log(ctx, `${j.nome} caiu num golpe`); } else if (o.t && /denunciar|bloquear|ignorar|confir|desligo|apagar|excluir|marcar|nunca|oficial|ligo|bom demais|consult|perguntar|fora|tô fora|agência séria/i.test(o.t)) j.golpes.evitou++;
  if (o.sorte) { const ok = Math.random() < o.sorte.chance; const r = ok ? o.sorte.sim : o.sorte.nao; if (r) { aplicarOpcao(ctx, j, r.emprego ? { emprego: r.emprego, ef: r } : { ef: r }, motivo); } msgs.push(ok ? 'Deu certo! 🍀' : 'Não rolou dessa vez...'); }
  if (o.pedirDinamica) ctx.estado.fila.push({ id: ctx.estado.seqFila++, pid: j.id, tipo: 'dinamica', casa: null, txt: `${j.nome} pediu a dinâmica ${o.pedirDinamica}`, sug: o.pedirDinamica, ts: Date.now() });
  if (o.msg) msgs.unshift(o.msg);
  ctx.sujo(j); ctx.mudou();
  return { dif, msgs };
}
function contratar(ctx, j, emp) {
  if (j.emprego) j.ctps[0].saida = dataJogo(ctx);
  j.emprego = { empresa: emp.empresa, cargo: emp.cargo, salario: emp.salario };
  j.ctps.unshift({ empresa: emp.empresa, cargo: emp.cargo, salario: emp.salario, entrada: dataJogo(ctx), saida: null, tipo: /PJ/.test(emp.empresa + emp.cargo) ? 'PJ' : 'CLT' });
  j.desemprego = 0; ctx.sujo(j); log(ctx, `${j.nome} contratado(a): ${emp.cargo} (${emp.empresa})`);
  ctx.evento(j.id, { tipo: 'ctps', txt: `Nova anotação na CTPS Digital: ${emp.cargo} — ${emp.empresa}` });
}
function demitir(ctx, j) {
  if (!j.emprego) return;
  if (j.ctps[0]) j.ctps[0].saida = dataJogo(ctx);
  const clt = !(j.ctps[0] && j.ctps[0].tipo === 'PJ');
  j.emprego = null; j.desemprego = clt ? 3 : 0;
  if (clt) aplicar(ctx, j, { d: 800 }, 'Rescisão + FGTS');
  ctx.sujo(j); log(ctx, `${j.nome} foi demitido(a)`);
}
const dataJogo = (ctx) => `Rodada ${ctx.estado.rodada || 0}`;
function danificar(ctx, j, tipo) { if (tipo === 'trinca' && j.seguro) { ctx.evento(j.id, { tipo: 'push', app: 'Seguro Tela Feliz', titulo: 'Tela trocada', texto: 'O seguro trocou sua tela de graça!' }); return; } if (!j.defeitos.includes(tipo)) j.defeitos.push(tipo); ctx.evento(j.id, { tipo }); ctx.sujo(j); }
function prender(ctx, j, rodadas, motivo) {
  const c = CASA[j.pos]; j.retorno = (c && c.prox[0]) || j.pos; j.pos = 'P'; j.preso = rodadas; j.pendente = null;
  ctx.evento(j.id, { tipo: 'preso', rodadas, motivo, fianca: 500 }); ctx.sujo(j); log(ctx, `${j.nome} foi para o Presídio (${motivo})`);
  postSistema(ctx, 'piado', 'vicenoticias', `🚨 ${j.nome} foi levado(a) ao Presídio Ilha Grande. Motivo: ${motivo}.`);
}
export function postSistema(ctx, app, perfil, texto, imagem) { ctx.posts.push({ app, autor: { tipo: 'perfil', perfil }, texto, imagem }); }

// ---------- envio de conteúdo ----------
function sortearCarta(ctx, j) {
  const est = ctx.estado;
  if (!est.baralho.length) est.baralho = CARTAS.map(c => c.id).sort(() => Math.random() - .5);
  for (let k = 0; k < est.baralho.length; k++) { const c = CARTAS.find(x => x.id === est.baralho[k]); if (!c.requer || (c.requer === 'emprego' && j.emprego)) { est.baralho.splice(k, 1); ctx.mudou(); return c; } }
  return CARTAS[rnd(CARTAS.length)];
}
export function enviarCarta(ctx, j, carta) {
  const ev = { tipo: carta.canal === 'cobranca' ? 'cobranca' : carta.canal, carta: carta.id, cat: carta.cat, de: carta.de, nome: carta.nome, app: carta.app, titulo: carta.titulo, texto: carta.texto, txt: carta.texto, spam: !!carta.spam, op: carta.op || null };
  if (carta.ef) { const d = aplicarOpcao(ctx, j, carta, carta.titulo || 'Celular vibrou'); ev.dif = d.dif; ev.msgs = d.msgs; }
  if (carta.trincar) danificar(ctx, j, 'trinca');
  if (carta.linhas) danificar(ctx, j, 'linhas');
  if (carta.custoVida) j.custoVida += carta.custoVida;
  if (carta.cortarSalario && j.emprego) j.emprego.salario = Math.round(j.emprego.salario * (1 - carta.cortarSalario));
  ctx.evento(j.id, ev); ctx.sujo(j);
  log(ctx, `Carta ${carta.id} (${carta.cat}) → ${j.nome}`);
  return ev;
}
export function enviarLigacao(ctx, alvo, lig) { ctx.evento(alvo, { tipo: 'ligacao', lig: lig.id, quem: lig.quem, num: lig.num, texto: lig.texto, op: lig.escolha ? lig.escolha.o : null, pergunta: lig.escolha ? lig.escolha.p : null, temEfeito: !!(lig.ef || lig.emprego || lig.demitir) }); }
function enviarEscolha(ctx, j, titulo, p, op, extra = {}) { ctx.evento(j.id, { tipo: 'escolha', titulo, pergunta: p, op, ...extra }); }

// ---------- movimento ----------
async function andar(ctx, j, passos) {
  let cur = j.pos;
  while (passos > 0) {
    const c = CASA[cur];
    if (!c || !c.prox.length) break;
    let prox;
    if (c.prox.length > 1) {
      if (j.forkEscolha && j.forkEscolha[cur] !== undefined) prox = c.prox[j.forkEscolha[cur]];
      else { j.pos = cur; j.pendente = { passos }; enviarEscolha(ctx, j, c.nome, c.pergunta, c.opcoes.map((t, i) => ({ t, caminho: i })), { caminho: true }); ctx.sujo(j); return { parou: 'bifurcacao' }; }
    } else prox = c.prox[0];
    cur = prox; passos--;
    if (passos > 0 && CASA[cur].tipo === 'salario') pagarSalario(ctx, j, true);
  }
  j.pos = cur; j.pendente = null; ctx.sujo(j);
  return await aterrissar(ctx, j, CASA[cur]);
}
function filaAdd(ctx, j, casa, txt, sug) { ctx.estado.fila.push({ id: ctx.estado.seqFila++, pid: j.id, tipo: casa.tipo, casa: casa.id, txt, sug, ts: Date.now() }); ctx.mudou(); }
export function pagarSalario(ctx, j, passando = false) {
  const cen = CENARIOS[ctx.estado.cenario] || CENARIOS.normal; const partes = [];
  if (j.emprego) { const bruto = Math.round(j.emprego.salario * cen.sal); const pj = j.ctps[0] && j.ctps[0].tipo === 'PJ'; const liq = pj ? bruto : Math.round(bruto * 0.92);
    aplicar(ctx, j, { d: liq }, `Salário ${j.emprego.empresa}${pj ? ' (PJ)' : ' (líquido, INSS 8%)'}`); partes.push(`Salário ${brl(liq)}`); }
  else if (j.desemprego > 0) { aplicar(ctx, j, { d: 1300 }, 'Seguro-desemprego'); j.desemprego--; partes.push(`Seguro-desemprego ${brl(1300)} (restam ${j.desemprego})`); }
  if (j.negocio) { const l = Math.round((j.negocio.nivel * 450 + rnd(600) - 200) * cen.sal); aplicar(ctx, j, { d: l }, `Lucro ${j.negocio.nome}`); partes.push(`${j.negocio.nome}: ${brl(l)}`); }
  if (j.investido > 0) { const r = Math.round(j.investido * 0.03); aplicar(ctx, j, { d: r }, 'Rendimento investimentos'); partes.push(`Rendimento ${brl(r)}`); }
  if (j.divida > 0) { const juros = Math.round(j.divida * 0.06); j.divida += juros; partes.push(`Juros da dívida +${brl(juros)}`); }
  if (!partes.length) partes.push('Sem renda este mês. Arrume um emprego ou um bico!');
  ctx.evento(j.id, { tipo: 'push', app: 'Banco', titulo: passando ? 'Dia do pagamento (passou pela casa)' : 'Dia do pagamento', texto: partes.join(' · '), som: 'pix' });
  if (!j.emprego && !j.negocio && j.desemprego <= 0 && !passando) enviarEscolha(ctx, j, 'Sem renda', 'Fazer um bico neste fim de semana?', [{ t: 'Fazer bico (+R$ 200, -saúde)', ef: { d: 200, sau: -4 } }, { t: 'Procurar vagas (+network)', ef: { net: 3 } }]);
  ctx.sujo(j);
}
async function aterrissar(ctx, j, casa) {
  const cen = CENARIOS[ctx.estado.cenario] || CENARIOS.normal;
  const r = { casa: casa.id, tipo: casa.tipo, nome: casa.nome };
  switch (casa.tipo) {
    case 'salario': pagarSalario(ctx, j); break;
    case 'conta': { const v = Math.round((casa.valor + j.custoVida + 300 * j.filhos) * cen.custo); aplicar(ctx, j, { d: -v }, casa.nome); ctx.evento(j.id, { tipo: 'cobranca', de: 'Débito automático', titulo: casa.nome, texto: `${casa.nome}: ${brl(v)} debitados (aluguel/contas + custo de vida + filhos).`, pago: true }); break; }
    case 'imposto': { let v = 0; const det = []; if (j.emprego) { v += Math.round(j.emprego.salario * 0.08); det.push('IR sobre salário'); } if (j.negocio) { v += 75; det.push('DAS do MEI'); } if (j.dinheiro > 8000) { v += Math.round(j.dinheiro * 0.03); det.push('IR sobre rendimentos'); }
      if (v) aplicar(ctx, j, { d: -v }, 'Leão: ' + det.join(' + ')); ctx.evento(j.id, { tipo: 'push', app: 'Receita do Vice', titulo: 'O Leão chegou 🦁', texto: v ? `Você pagou ${brl(v)} (${det.join(', ')}).` : 'Sem renda declarada: isento(a) desta vez.', som: 'cobranca' }); break; }
    case 'carta': if (ctx.estado.auto.cartas) enviarCarta(ctx, j, sortearCarta(ctx, j)); else filaAdd(ctx, j, casa, `${j.nome} caiu em CARTA (casa ${casa.rot})`, 'carta'); ctx.evento(j.id, { tipo: 'toast', txt: '📳 Casa de carta! Fique de olho no celular...' }); break;
    case 'ligacao': filaAdd(ctx, j, casa, `${j.nome} caiu em LIGAÇÃO (casa ${casa.rot})`, 'ligacao'); ctx.evento(j.id, { tipo: 'toast', txt: '📞 Seu telefone vai tocar...' }); break;
    case 'dinamica': filaAdd(ctx, j, casa, `${j.nome} caiu em DINÂMICA (casa ${casa.rot}${casa.nome !== 'Dinâmica' ? ': ' + casa.nome : ''})`, 'dinamica'); ctx.evento(j.id, { tipo: 'toast', txt: '🎤 Dinâmica real! O mestre vai te chamar.' }); break;
    case 'dilema': { const d = DILEMAS[casa.nome]; if (d) enviarEscolha(ctx, j, casa.nome, d.p, d.o); break; }
    case 'entrevista': enviarEscolha(ctx, j, casa.nome, 'Para qual vaga você vai se candidatar? (requisitos de Estudo/Reputação)', VAGAS.map(v => ({ t: `${v.cargo} — ${v.empresa} (${brl(v.salario)})${v.req.est || v.req.rep ? ` · req. ${v.req.est ? 'Est ' + v.req.est : ''}${v.req.rep ? ' Rep ' + v.req.rep : ''}` : ''}`, vaga: v.id })).concat([{ t: 'Não quero trocar agora', ef: {} }]), { vagas: true });
      filaAdd(ctx, j, casa, `${j.nome} está numa ENTREVISTA (casa ${casa.rot}) — opcional: dinâmica D02/D03/D20`, 'entrevista'); break;
    case 'familia': { const f = FAMILIA[rnd(FAMILIA.length)];
      if (f.op) enviarEscolha(ctx, j, f.t, f.texto, f.op); else { const d = aplicarOpcao(ctx, j, f, f.t); ctx.evento(j.id, { tipo: 'push', app: 'Família', titulo: f.t, texto: f.texto, dif: d.dif }); }
      if (f.pixDeTodos) for (const o of await ctx.todos()) if (o.id !== j.id && o.status === 'ok') ctx.evento(o.id, { tipo: 'zap', de: 'desconhecido', nome: j.nome, txt: `Geeente vou casar!!! 💍🥹 Quem quiser mandar um presentinho no Pix, vou amar!`, op: [{ t: `Mandar Pix de R$ ${f.pixDeTodos}`, pixPara: j.id, valor: f.pixDeTodos }, { t: 'Só parabenizar ❤️', ef: { net: 1 } }] });
      break; }
    case 'social': { const s = SOCIAL[rnd(SOCIAL.length)]; const d = aplicar(ctx, j, s.ef, s.t); ctx.evento(j.id, { tipo: 'push', app: 'Piado', titulo: s.t, texto: `Seguidores: ${d.seg > 0 ? '+' : ''}${d.seg || 0}`, dif: d }); postSistema(ctx, 'piado', 'memes', s.ef.seg > 0 ? `todo mundo falando do vídeo de ${j.nome} 😂🔥` : `o print de ${j.nome} tá rodando os grupos 💀`); break; }
    case 'shopping': enviarEscolha(ctx, j, casa.nome, SHOPPING.p, SHOPPING.o); break;
    case 'hospital': enviarEscolha(ctx, j, casa.nome, HOSPITAL.p, HOSPITAL.o); break;
    case 'descanso': { const d = aplicar(ctx, j, { sau: 8, fel: 6 }, casa.nome); ctx.evento(j.id, { tipo: 'push', app: 'Vice Turismo', titulo: casa.nome, texto: 'Dia de descanso! +Saúde +Felicidade 🌴', dif: d }); break; }
    case 'volta': { let k = casa.volta, cur = casa.id; const ant = (id) => { const n = parseInt(id); return isNaN(n) ? id : String(Math.max(0, n - 1)); }; while (k-- > 0) cur = ant(cur); j.pos = cur; ctx.evento(j.id, { tipo: 'push', app: 'Vice Trânsito', titulo: casa.nome, texto: `Volte ${casa.volta} casas. Você está na casa ${cur}.` }); r.casa = cur; break; }
    case 'atalho': j.pos = casa.destino; ctx.evento(j.id, { tipo: 'push', app: 'Metrô Linha ET', titulo: 'Atalho!', texto: `Você pegou o metrô e foi para a casa ${casa.destino}.` }); r.casa = casa.destino; await aterrissar(ctx, j, CASA[casa.destino]); break;
    case 'prisao': prender(ctx, j, 2, casa.nome.split('!')[0]); r.casa = 'P'; break;
    case 'faculdade': { const d = aplicarOpcao(ctx, j, { ef: { d: -casa.valor, est: 8 }, faculdade: true }, 'Matrícula Faculdade Vice Tech'); ctx.evento(j.id, { tipo: 'email', de: 'Faculdade Vice Tech <secretaria@vicetech.edu.vc>', titulo: 'Matrícula confirmada 🎓', texto: `Olá, ${j.nome}!\n\nSua matrícula foi confirmada. Taxa de ${brl(casa.valor)} debitada.\n\nBons estudos!`, dif: d.dif }); break; }
    case 'formatura': { j.faculdade = 'formado'; const d = aplicar(ctx, j, { est: 15, rep: 5, fel: 8 }, 'Formatura'); ctx.evento(j.id, { tipo: 'push', app: 'Faculdade Vice Tech', titulo: 'FORMATURA! 🎓', texto: 'Diploma na mão! Estudo +15', dif: d, som: 'conquista' }); postSistema(ctx, 'flash', 'horizontetech', `Parabéns ${j.nome} pela formatura na Faculdade Vice Tech! 🎓`, 'graduation'); break; }
    case 'empreender': { if (!j.negocio) { const arq = ARQUETIPOS.find(a => a.id === j.arquetipo); j.negocio = { nome: (arq && arq.negocio) || `${j.nome.split(' ')[0]} Soluções`, nivel: 1 }; } const d = aplicar(ctx, j, { d: -casa.valor, net: 3 }, 'Abertura MEI'); ctx.evento(j.id, { tipo: 'email', de: 'Portal do Empreendedor <mei@gov.vc>', titulo: 'CNPJ MEI emitido ✅', texto: `Parabéns! Seu MEI "${j.negocio.nome}" foi aberto. Lembre de pagar o DAS todo mês.`, dif: d }); break; }
    case 'lucro': { const v = 1500 * ((j.negocio && j.negocio.nivel) || 1); const d = aplicar(ctx, j, { d: v, rep: 5, fel: 5 }, 'Negócio decolou'); ctx.evento(j.id, { tipo: 'push', app: 'Banco', titulo: 'Seu negócio decolou! 🚀', texto: `Lucro extra de ${brl(v)}`, dif: d, som: 'conquista' }); break; }
    case 'final': { if (!j.chegou) { j.chegou = true; j.ordemChegada = ++ctx.estado.chegadas; const bonus = Math.max(500, 3000 - (j.ordemChegada - 1) * 500); aplicar(ctx, j, { d: bonus, fel: 10 }, `Chegou na Ilha da Liberdade (${j.ordemChegada}º)`); ctx.evento(j.id, { tipo: 'chegou', ordem: j.ordemChegada, bonus }); log(ctx, `🏁 ${j.nome} chegou em ${j.ordemChegada}º!`); postSistema(ctx, 'piado', 'vicenoticias', `🏝️ ${j.nome} chegou à Ilha da Liberdade em ${j.ordemChegada}º lugar!`); } break; }
  }
  ctx.sujo(j);
  return r;
}

// ---------- ações ----------
export async function acaoMestre(ctx, a) {
  const est = ctx.estado;
  const alvosDe = async (al) => al === 'todos' ? (await ctx.todos()).filter(j => j.status === 'ok') : await Promise.all((Array.isArray(al) ? al : [al]).map(id => ctx.jog(id)));
  switch (a.tipo) {
    case 'fase': est.fase = a.fase; ctx.mudou(); ctx.evento('todos', { tipo: 'fase', fase: a.fase }); log(ctx, `Fase: ${a.fase}`); return {};
    case 'iniciar': est.iniciado = true; if (est.fase === 'lobby') est.fase = 'apresentacao'; ctx.mudou(); ctx.evento('todos', { tipo: 'boot' }); log(ctx, 'Jogo iniciado: celulares ligando'); return {};
    case 'apresentar': est.apresentacao = a.pid ? { pid: a.pid, inicio: Date.now(), seg: a.seg || 60 } : null; ctx.mudou();
      if (a.pid) { const j = await ctx.jog(a.pid); ctx.evento(a.pid, { tipo: 'apresentacao', seg: a.seg || 60, roteiro: ROTEIRO_APRESENTACAO }); ctx.evento('todos', { tipo: 'toast', txt: `🎤 Agora: ${j.nome} se apresenta` }); log(ctx, `Apresentação: ${j.nome}`); } return {};
    case 'atributos': { for (const j of await alvosDe(a.alvo)) { const d = aplicar(ctx, j, a.ef, a.motivo || 'Ajuste do mestre'); ctx.evento(j.id, { tipo: 'efeito', dif: d, motivo: a.motivo || 'O mestre ajustou seus atributos' }); } log(ctx, `Atributos ${JSON.stringify(a.ef)} → ${a.alvo === 'todos' ? 'todos' : a.alvo}`); return {}; }
    case 'definir': { const j = await ctx.jog(a.pid); if (ATR.includes(a.campo)) j.attr[a.campo] = Math.max(0, Math.min(100, +a.valor)); else if (a.campo === 'dinheiro') { extrato(j, 'Ajuste do mestre', +a.valor - j.dinheiro); j.dinheiro = +a.valor; } else if (a.campo === 'seguidores') j.seguidores = Math.max(0, +a.valor); else if (a.campo === 'divida') j.divida = Math.max(0, +a.valor); ctx.sujo(j); ctx.evento(j.id, { tipo: 'efeito', dif: {}, motivo: 'O mestre ajustou seus atributos', silencioso: true }); return {}; }
    case 'rodada': est.rodada++; est.rodadaAberta = true; est.rolaram = []; ctx.mudou(); ctx.evento('todos', { tipo: 'rodada', n: est.rodada }); log(ctx, `Rodada ${est.rodada} aberta`);
      for (const j of (await ctx.todos()).filter(j => j.preso > 0)) { j.preso--; if (j.preso <= 0) { j.pos = j.retorno || j.pos; ctx.evento(j.id, { tipo: 'solto' }); log(ctx, `${j.nome} saiu do presídio`); } else ctx.evento(j.id, { tipo: 'toast', txt: `🔒 Ainda preso(a): ${j.preso} rodada(s). Pague a fiança no banco para sair.` }); ctx.sujo(j); }
      return {};
    case 'fecharRodada': est.rodadaAberta = false; ctx.mudou(); return {};
    case 'modo': est.modo = a.modo; ctx.mudou(); return {};
    case 'vez': est.vez = a.pid; est.rodadaAberta = true; est.rolaram = est.rolaram.filter(x => x !== a.pid); ctx.mudou(); ctx.evento(a.pid, { tipo: 'suaVez' }); return {};
    case 'mover': { const j = await ctx.jog(a.pid); if (a.passos) return await andar(ctx, j, +a.passos); if (!CASA[a.casa]) throw erro('Casa inválida'); j.pos = a.casa; j.pendente = null; if (a.efeito) return await aterrissar(ctx, j, CASA[a.casa]); ctx.sujo(j); return {}; }
    case 'carta': { const j = await ctx.jog(a.pid); const c = a.id ? CARTAS.find(x => x.id === a.id) : sortearCarta(ctx, j); return { carta: enviarCarta(ctx, j, c) }; }
    case 'ligar': { const lig = a.id ? LIGACOES.find(l => l.id === a.id) : LIGACOES[rnd(LIGACOES.length)]; for (const j of await alvosDe(a.alvo)) enviarLigacao(ctx, j.id, lig); log(ctx, `Ligação ${lig.id} (${lig.quem}) → ${a.alvo === 'todos' ? 'todos' : (await ctx.jog(a.alvo)).nome}`); return { lig: lig.id }; }
    case 'audio': { const au = AUDIOS.find(x => x.id === a.id); for (const j of await alvosDe(a.alvo)) ctx.evento(j.id, { tipo: 'zap', de: a.de || au.papel, audio: au.id }); log(ctx, `Áudio ${au.id} → ${a.alvo}`); return {}; }
    case 'mensagem': { for (const j of await alvosDe(a.alvo)) ctx.evento(j.id, { tipo: a.canal, de: a.de, nome: a.nome, app: a.app, titulo: a.titulo, texto: (a.texto || '').replace(/\{nome\}/g, j.nome), txt: (a.texto || '').replace(/\{nome\}/g, j.nome), spam: !!a.spam, op: a.op || null, cat: a.cat }); log(ctx, `Mensagem (${a.canal}) → ${a.alvo === 'todos' ? 'todos' : a.alvo}`); return {}; }
    case 'convite': { const js = await alvosDe(a.alvo || 'todos'); const cont = { inbox: 0, spam: 0, zap: 0 };
      for (const j of js) { const x = Math.random(); const nome = j.nome.split(' ')[0];
        if (x < .45) { cont.inbox++; ctx.evento(j.id, { tipo: 'email', de: CONVITE.email.de, titulo: CONVITE.email.titulo, texto: CONVITE.email.texto.replace('{nome}', nome), op: CONVITE.email.op, convite: true }); }
        else if (x < .7) { cont.spam++; ctx.evento(j.id, { tipo: 'email', spam: true, de: CONVITE.email.de, titulo: CONVITE.email.titulo, texto: CONVITE.email.texto.replace('{nome}', nome), op: CONVITE.email.op, convite: true }); }
        else { cont.zap++; ctx.evento(j.id, { tipo: 'zap', de: 'rh', nome: 'Mariana · RH Horizonte', txt: CONVITE.zap.replace('{nome}', nome), op: [{ t: 'Confirmo! 🙌', ef: { rep: 3 } }, { t: 'Visualizar e não responder', ef: { rep: -2 } }] }); } }
      est.fase = 'convite'; ctx.mudou(); log(ctx, `Convite enviado: ${cont.inbox} e-mail, ${cont.spam} spam, ${cont.zap} zapzap`); postSistema(ctx, 'piado', 'horizontetech', 'Processo Seletivo Jovem Talento 2026: convites enviados! Confira seu e-mail (e a caixa de spam 👀) e o zapzap. #JovemTalento2026');
      return { cont }; }
    case 'dinamica': { const din = DINAMICAS.find(d => d.id === a.id); const js = await alvosDe(a.alvo); est.dinamica = { id: din.id, alvos: js.map(j => j.id), inicio: Date.now(), seg: a.seg || din.seg }; est.jogosBloqueados = true; ctx.mudou();
      for (const j of js) ctx.evento(j.id, { tipo: 'dinamica', id: din.id, nome: din.nome, instr: din.instr, dica: din.dica, seg: a.seg || din.seg, formato: din.formato });
      log(ctx, `Dinâmica ${din.nome} → ${js.map(j => j.nome).join(', ')}`); return {}; }
    case 'fimDinamica': est.dinamica = null; est.jogosBloqueados = !!a.manterBloqueio; ctx.mudou(); ctx.evento('todos', { tipo: 'fimDinamica' }); return {};
    case 'avaliar': { const j = await ctx.jog(a.pid); const ef = NOTA_EFEITO[a.nota]; const d = aplicar(ctx, j, ef, `Avaliação: ${a.dinamica || 'dinâmica'} (nota ${a.nota})`); j.notas.push({ din: a.dinamica || null, nota: +a.nota, ts: Date.now() }); ctx.evento(j.id, { tipo: 'avaliacao', nota: +a.nota, dif: d, dinamica: a.dinamica }); log(ctx, `${j.nome}: nota ${a.nota} (${a.dinamica || 'dinâmica'})`); return {}; }
    case 'filaOk': est.fila = est.fila.filter(f => f.id !== a.id); ctx.mudou(); return {};
    case 'cenario': est.cenario = a.id; ctx.mudou(); const cen = CENARIOS[a.id]; ctx.evento('todos', { tipo: 'cenario', id: a.id, nome: cen.nome, texto: cen.texto }); postSistema(ctx, 'piado', 'vicenoticias', `📰 ${cen.nome.toUpperCase()}: ${cen.texto}`); log(ctx, `Cenário: ${cen.nome}`); return {};
    case 'jogos': est.jogosBloqueados = !!a.bloqueado; ctx.mudou(); ctx.evento('todos', { tipo: 'jogos', bloqueado: est.jogosBloqueados }); return {};
    case 'auto': est.auto = { ...est.auto, ...a.auto }; ctx.mudou(); return {};
    case 'salarioTodos': for (const j of await alvosDe('todos')) pagarSalario(ctx, j); log(ctx, 'Dia do pagamento geral'); return {};
    case 'impostoTodos': for (const j of await alvosDe('todos')) await aterrissar(ctx, j, { tipo: 'imposto', id: j.pos, nome: 'Leão' }); log(ctx, 'Imposto geral'); return {};
    case 'contasTodos': for (const j of await alvosDe('todos')) await aterrissar(ctx, j, { tipo: 'conta', id: j.pos, nome: 'Contas do mês', valor: 400 }); log(ctx, 'Contas do mês geral'); return {};
    case 'emprego': { const j = await ctx.jog(a.pid); const v = a.vaga ? VAGAS.find(x => x.id === a.vaga) : a.emp; contratar(ctx, j, v); ctx.evento(j.id, { tipo: 'email', de: `${v.empresa} <rh@${v.empresa.toLowerCase().replace(/[^a-z]/g, '')}.com.vc>`, titulo: 'Bem-vindo(a) ao time! Proposta de contratação', texto: `Olá, ${j.nome}!\n\nTemos a satisfação de comunicar sua contratação para o cargo de ${v.cargo}, com salário de ${brl(v.salario)}.\n\nSua CTPS Digital já foi atualizada.\n\nAtenciosamente,\nGestão de Pessoas — ${v.empresa}`, som: 'conquista' }); return {}; }
    case 'demitir': { const j = await ctx.jog(a.pid); demitir(ctx, j); ctx.evento(j.id, { tipo: 'email', de: 'Gestão de Pessoas <rh@empresa.com.vc>', titulo: 'Comunicado de desligamento', texto: `Prezado(a) ${j.nome},\n\nComunicamos o seu desligamento sem justa causa. A rescisão e o FGTS foram depositados. Você tem direito a 3 parcelas de seguro-desemprego.\n\nDesejamos sucesso.` }); return {}; }
    case 'prender': { const j = await ctx.jog(a.pid); prender(ctx, j, a.rodadas || 2, a.motivo || 'Decisão do mestre'); return {}; }
    case 'soltar': { const j = await ctx.jog(a.pid); j.preso = 0; j.pos = j.retorno || '0'; ctx.evento(j.id, { tipo: 'solto' }); ctx.sujo(j); log(ctx, `${j.nome} foi solto(a)`); return {}; }
    case 'danificar': { const j = await ctx.jog(a.pid); if (a.dano === 'consertar') { j.defeitos = []; ctx.evento(j.id, { tipo: 'consertar' }); } else danificar(ctx, j, a.dano); ctx.sujo(j); return {}; }
    case 'pix': { const de = a.de ? await ctx.jog(a.de) : null; const para = await ctx.jog(a.para); const v = Math.round(+a.valor); if (de) aplicar(ctx, de, { d: -v }, `Pix para ${para.nome}${a.desc ? ' — ' + a.desc : ''}`); aplicar(ctx, para, { d: v }, `Pix de ${de ? de.nome : 'Mestre'}${a.desc ? ' — ' + a.desc : ''}`); ctx.evento(para.id, { tipo: 'pix', de: de ? de.nome : (a.nomeDe || 'Vice Pagamentos'), valor: v, desc: a.desc }); if (de) ctx.evento(de.id, { tipo: 'push', app: 'Banco', titulo: 'Pix enviado', texto: `${brl(v)} para ${para.nome}${a.desc ? ' — ' + a.desc : ''}` }); log(ctx, `Pix ${brl(v)}: ${de ? de.nome : 'mestre'} → ${para.nome}`); return {}; }
    case 'postar': ctx.posts.push({ app: a.app, autor: a.perfil ? { tipo: 'perfil', perfil: a.perfil } : { tipo: 'custom', nome: a.nome || 'Mestre', user: a.user || 'mestre' }, texto: a.texto, imagem: a.imagem }); return {};
    case 'apagarPost': await ctx.cli.query("UPDATE posts SET apagado=true, seq=nextval('seqg') WHERE sala=$1 AND id=$2", [ctx.codigo, a.id]); return {};
    case 'comentario': { const j = await ctx.jog(a.pid); j.comentario = a.texto; ctx.sujo(j); return {}; }
    case 'remover': { const j = await ctx.jog(a.pid); j.removido = true; ctx.sujo(j); return {}; }
    case 'encerrar': est.fase = 'final'; est.rodadaAberta = false; est.fim = Date.now(); ctx.mudou(); ctx.evento('todos', { tipo: 'fim' }); log(ctx, 'Partida encerrada'); return {};
    case 'salvar': est.salvoEm = Date.now(); ctx.mudou(); log(ctx, 'Sala salva'); return { salvo: est.salvoEm };
    default: throw erro('Ação desconhecida: ' + a.tipo);
  }
}

export async function acaoJogador(ctx, j, a) {
  const est = ctx.estado;
  switch (a.tipo) {
    case 'perfil': { j.nome = String(a.nome || '').trim().slice(0, 28) || 'Sem Nome'; j.status = 'ok'; if (a.foto) j.fotoV = (j.fotoV || 0) + 1; ctx.sujo(j); log(ctx, `${j.nome} criou o personagem`); return {}; }
    case 'dado': {
      if (est.fase === 'final') throw erro('A partida acabou.');
      if (!est.rodadaAberta) throw erro('Aguarde o mestre abrir a rodada.');
      if (est.modo === 'vez' && est.vez !== j.id) throw erro('Não é a sua vez.');
      if (est.rolaram.includes(j.id)) throw erro('Você já jogou nesta rodada.');
      if (j.pendente) throw erro('Escolha o caminho primeiro.');
      if (j.chegou) throw erro('Você já chegou à Ilha da Liberdade!');
      est.rolaram.push(j.id); ctx.mudou();
      const v = 1 + rnd(6);
      if (j.preso > 0) { ctx.evento('mestre', { tipo: 'dado', pid: j.id, valor: v, preso: true }); return { valor: v, preso: true }; }
      const de = j.pos; const r = await andar(ctx, j, v);
      ctx.evento('mestre', { tipo: 'dado', pid: j.id, valor: v, de, para: j.pos });
      log(ctx, `🎲 ${j.nome} tirou ${v}: ${de} → ${j.pos}${r.nome ? ' (' + r.nome + ')' : ''}`);
      if (est.modo === 'vez') est.vez = null;
      return { valor: v, ...r };
    }
    case 'responder': {
      const r = await ctx.cli.query('SELECT dados, alvo FROM eventos WHERE sala=$1 AND id=$2', [ctx.codigo, a.evento]);
      if (!r.rows.length || (r.rows[0].alvo !== j.id && r.rows[0].alvo !== 'todos')) throw erro('Evento inválido');
      if (j.resp[a.evento] !== undefined) throw erro('Você já respondeu.');
      const ev = r.rows[0].dados; j.resp[a.evento] = a.opcao; ctx.sujo(j);
      let titulo = ev.titulo || ev.quem || ev.nome || ev.de || ev.tipo, out = { msgs: [] };
      if (ev.tipo === 'ligacao') {
        const lig = LIGACOES.find(l => l.id === ev.lig);
        if (a.opcao === 'recusar') { out.msgs.push('Ligação recusada.'); }
        else { if (a.opcao === 'atendeu' || a.opcao === -1) { if (lig.ef || lig.emprego || lig.demitir) out = aplicarOpcao(ctx, j, { ef: lig.ef, emprego: lig.emprego, demitir: lig.demitir }, lig.quem); }
          else out = aplicarOpcao(ctx, j, lig.escolha.o[a.opcao], lig.quem); }
        ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: `Ligação: ${lig.quem}`, resposta: a.opcao === 'recusar' ? 'Recusou a ligação' : a.opcao === 'atendeu' ? 'Atendeu' : lig.escolha.o[a.opcao].t });
        return out;
      }
      const o = ev.op && ev.op[a.opcao]; if (!o) throw erro('Opção inválida');
      if (o.caminho !== undefined) { const c = CASA[j.pos]; j.forkEscolha = { ...(j.forkEscolha || {}), [j.pos]: o.caminho }; const passos = (j.pendente && j.pendente.passos) || 1; j.pendente = null; const res = await andar(ctx, j, passos); ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: c.nome, resposta: o.t }); log(ctx, `${j.nome} escolheu: ${o.t} → casa ${j.pos}`); return { msgs: [`Você seguiu: ${o.t}`], ...res }; }
      if (o.vaga) { const v = VAGAS.find(x => x.id === o.vaga); const ok = (!v.req.est || j.attr.est >= v.req.est) && (!v.req.rep || j.attr.rep >= v.req.rep);
        if (ok) { contratar(ctx, j, v); out = { msgs: [`APROVADO(A)! ${v.cargo} — ${v.empresa}`], ok: true }; ctx.evento(j.id, { tipo: 'email', de: `${v.empresa} <rh@talentos.com.vc>`, titulo: 'Resultado do processo seletivo: APROVADO(A) ✅', texto: `Olá, ${j.nome}!\n\nParabéns! Você foi aprovado(a) para ${v.cargo}. Salário: ${brl(v.salario)}.\n\nSua CTPS Digital foi atualizada.`, som: 'conquista' }); }
        else { aplicar(ctx, j, { fel: -4, est: 1 }, 'Reprovação'); out = { msgs: [`Não foi dessa vez: a vaga exige ${v.req.est ? 'Estudo ' + v.req.est : ''} ${v.req.rep ? 'Reputação ' + v.req.rep : ''}.`] }; ctx.evento(j.id, { tipo: 'email', de: `${v.empresa} <naoresponda@talentos.com.vc>`, titulo: 'Retorno do processo seletivo', texto: `Olá, ${j.nome}.\n\nAgradecemos sua participação. Neste momento seguiremos com outros candidatos cujo perfil está mais alinhado aos requisitos da vaga.\n\nSeu currículo ficará em nosso banco de talentos.\n\nAtenciosamente.` }); }
        ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Entrevista', resposta: `${v.cargo}: ${ok ? 'APROVADO' : 'reprovado'}` }); return out; }
      if (o.pixPara) { const para = await ctx.jog(o.pixPara); const v = o.valor; if (j.dinheiro < v) throw erro('Saldo insuficiente'); aplicar(ctx, j, { d: -v, net: 1 }, `Pix para ${para.nome}`); aplicar(ctx, para, { d: v }, `Pix de ${j.nome}`); ctx.evento(para.id, { tipo: 'pix', de: j.nome, valor: v, desc: 'Presente' }); return { msgs: ['Pix enviado! 💸'] }; }
      out = aplicarOpcao(ctx, j, o, titulo);
      ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo, resposta: o.t, golpe: !!o.golpe });
      return out;
    }
    case 'pix': { const v = Math.round(+a.valor); if (!(v > 0)) throw erro('Valor inválido'); if (j.dinheiro < v) throw erro('Saldo insuficiente'); const para = await ctx.jog(a.para); if (para.id === j.id) throw erro('Não pode mandar para você mesmo');
      aplicar(ctx, j, { d: -v }, `Pix para ${para.nome}${a.desc ? ' — ' + a.desc : ''}`); aplicar(ctx, para, { d: v }, `Pix de ${j.nome}${a.desc ? ' — ' + a.desc : ''}`);
      ctx.evento(para.id, { tipo: 'pix', de: j.nome, valor: v, desc: a.desc || '' }); ctx.evento('mestre', { tipo: 'resposta', pid: j.id, titulo: 'Pix', resposta: `${brl(v)} para ${para.nome}${a.desc ? ' (' + a.desc + ')' : ''}` }); log(ctx, `💸 Pix ${brl(v)}: ${j.nome} → ${para.nome}`); return { ok: true }; }
    case 'fianca': { if (!(j.preso > 0)) throw erro('Você não está preso(a).'); if (j.dinheiro < 500) throw erro('Saldo insuficiente para a fiança (R$ 500).'); aplicar(ctx, j, { d: -500, rep: -3 }, 'Fiança'); j.preso = 0; j.pos = j.retorno || '0'; ctx.evento(j.id, { tipo: 'solto' }); log(ctx, `${j.nome} pagou fiança`); return { ok: true }; }
    case 'quitar': { const v = Math.min(j.divida, Math.round(+a.valor || j.divida)); if (j.dinheiro < v) throw erro('Saldo insuficiente'); aplicar(ctx, j, { d: -v, est: v >= 500 ? 2 : 0 }, 'Pagamento de dívida'); j.divida -= v; return { ok: true }; }
    case 'investir': { const v = Math.round(+a.valor); if (!(v > 0) || j.dinheiro < v) throw erro('Saldo insuficiente'); aplicar(ctx, j, { d: -v }, 'Aplicação Caixinha'); j.investido += v; return { ok: true }; }
    case 'resgatar': { const v = Math.min(j.investido, Math.round(+a.valor)); j.investido -= v; aplicar(ctx, j, { d: v }, 'Resgate Caixinha'); return { ok: true }; }
    case 'minigame': { if (est.jogosBloqueados) throw erro('Jogos bloqueados pelo mestre.'); const ganho = Math.max(0, Math.min(60, Math.round(+a.moedas || 0))); const g = Math.min(ganho, Math.max(0, 300 - (j.moedasJogos || 0))); if (g > 0) { j.moedasJogos = (j.moedasJogos || 0) + g; aplicar(ctx, j, { d: g }, `Prêmio ${a.jogo}`); } return { ganho: g }; }
    case 'post': { const texto = String(a.texto || '').slice(0, 280); if (!texto && !a.imagem) throw erro('Post vazio'); ctx.posts.push({ app: a.app === 'flash' ? 'flash' : 'piado', autor: { tipo: 'jogador', pid: j.id }, texto, imagem: a.imagem || null }); j.posts = (j.posts || 0) + 1; aplicar(ctx, j, { seg: 5 + rnd(20) }, ''); return { ok: true }; }
    case 'curtir': case 'repost': case 'comentar': {
      const col = a.tipo === 'curtir' ? 'curtidas' : a.tipo === 'repost' ? 'reposts' : 'comentarios';
      const r = await ctx.cli.query('SELECT id, autor, curtidas, reposts, comentarios FROM posts WHERE sala=$1 AND id=$2', [ctx.codigo, a.post]); if (!r.rows.length) throw erro('Post não encontrado');
      const p = r.rows[0]; let arr = p[col] || [];
      if (a.tipo === 'comentar') arr.push({ pid: j.id, nome: j.nome, t: String(a.texto || '').slice(0, 200), ts: Date.now() });
      else arr = arr.includes(j.id) ? arr.filter(x => x !== j.id) : [...arr, j.id];
      await ctx.cli.query(`UPDATE posts SET ${col}=$3, seq=nextval('seqg') WHERE sala=$1 AND id=$2`, [ctx.codigo, a.post, JSON.stringify(arr)]);
      if (p.autor.tipo === 'jogador' && p.autor.pid !== j.id) { const au = await ctx.jog(p.autor.pid); const ganho = a.tipo === 'curtir' ? 3 : a.tipo === 'repost' ? 8 : 4; if (arr.includes(j.id) || a.tipo === 'comentar') { aplicar(ctx, au, { seg: ganho }, ''); if (a.tipo !== 'curtir' || rnd(3) === 0) ctx.evento(au.id, { tipo: 'push', app: 'Piado', titulo: j.nome, texto: a.tipo === 'curtir' ? 'curtiu seu post ❤️' : a.tipo === 'repost' ? 'repostou seu post 🔁' : `comentou: ${String(a.texto || '').slice(0, 60)}`, silencioso: true }); } }
      return { ok: true }; }
    case 'seguir': { if (a.pid === j.id) throw erro('Não dá para seguir você mesmo'); const o = await ctx.jog(a.pid); j.seguindo = j.seguindo || []; if (j.seguindo.includes(o.id)) { j.seguindo = j.seguindo.filter(x => x !== o.id); aplicar(ctx, o, { seg: -1 }, ''); } else { j.seguindo.push(o.id); aplicar(ctx, o, { seg: 1, net: 1 }, ''); ctx.evento(o.id, { tipo: 'push', app: 'Flashgram', titulo: j.nome, texto: 'começou a seguir você', silencioso: true }); } ctx.sujo(j); return { ok: true }; }
    default: throw erro('Ação desconhecida');
  }
}

export function novoJogador(estado) {
  const id = crypto.randomBytes(5).toString('hex');
  const usados = Object.values(estado.pub).map(p => p.arq);
  const g = gerarPersonagem(id, usados.length >= ARQUETIPOS.length ? [] : usados);
  const arq = ARQUETIPOS.find(a => a.id === g.arquetipo);
  const attr = { ...ATRIB_BASE }; for (const k of ATR) attr[k] = Math.max(5, Math.min(95, attr[k] + (arq.attr[k] || 0) + Math.floor(Math.random() * 11) - 5));
  return { id, token: token(), _novo: true, nome: '', status: 'criando', cor: CORES[Object.keys(estado.pub).length % CORES.length], ...g, attr,
    dinheiro: g.saldo, seguidores: (arq.attr.seg || 0) + 40 + Math.floor(Math.random() * 200), extrato: [{ ts: Date.now(), desc: 'Saldo inicial', valor: g.saldo }],
    ctps: [], emprego: null, desemprego: 0, divida: arq.id === 'influencer' ? 900 : arq.id === 'entregador' ? 1800 : 0, investido: 0, plano: false, seguro: false,
    faculdade: arq.id === 'primeiro' ? 'cursando' : 'nao', filhos: arq.filhos || 0, custoVida: 0, negocio: arq.negocio ? { nome: arq.negocio, nivel: 1 } : null,
    pos: '0', preso: 0, retorno: null, pendente: null, forkEscolha: {}, chegou: false, ordemChegada: 0, resp: {}, golpes: { caiu: 0, evitou: 0 }, notas: [], comentario: '', posts: 0, seguindo: [], moedasJogos: 0, fotoV: 0 };
}
