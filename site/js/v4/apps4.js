// Apps da v4: Vice Maps (volta ao mapa), Garagem (carros, CNH, financiamento x consórcio), Vice Store (celulares, conserto)
// e Imóveis (alugar, comprar à vista/SAC/Price, vender, alugar para terceiros). Juros e custo total sempre à vista.
import { S, UI } from '../app/estado.js';
import { brl, esc } from '../app/api.js';
import { som, vibrar } from '../app/sons.js';
import { registrarApps, renderApp, cab } from '../app/apps.js';
import { appsDaVida } from '../v3/apps3.js';
import { APARELHOS } from '../dados/personagens.js';
import { CARROS, TAXA_CDC, TAXA_ADM_CONSORCIO, CNH, CELULARES, TAXA_CREDIARIO, CONSERTO, IMOVEIS, TAXA_IMOB, IPTU_ANO, CORRETAGEM, ADM_ALUGUEL, simular } from './dados/bens4.js';
import { CASAS4, TIPOS4, CAPITULOS, BIFURCACOES, REGIOES } from './dados/tabuleiro4.js';
import { carroSVG4, passageiros } from './mapa4-ui.js';

const ic = (p) => `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const ICONES4 = {
  maps: { nome: 'Vice Maps', c1: '#fff', c2: '#fff', svg: `<svg viewBox="0 0 32 32"><path d="M16 3c-5.5 0-10 4.3-10 9.7C6 20 16 29 16 29s10-9 10-16.3C26 7.3 21.5 3 16 3Z" fill="#ea4335"/><path d="M16 3c-5.5 0-10 4.3-10 9.7 0 1.6.4 3.2 1.1 4.8L16 9Z" fill="#4285f4"/><path d="M7.1 17.5C9.3 22.4 16 29 16 29l3.5-4.2L16 9Z" fill="#34a853" opacity=".9"/><path d="M26 12.7c0-1.7-.4-3.3-1.2-4.7L16 9l3.5 15.8C22.3 21.3 26 16.6 26 12.7Z" fill="#fbbc04"/><circle cx="16" cy="12.5" r="3.6" fill="#fff"/></svg>` },
  garagem: { nome: 'Garagem', c1: '#f9ab00', c2: '#e37400', svg: ic('<path d="M5 21v-5l3-6h16l3 6v5zM5 21v3h4v-3M23 21v3h4v-3"/><circle cx="10" cy="17.5" r="1.6"/><circle cx="22" cy="17.5" r="1.6"/>') },
  vicestore: { nome: 'Vice Store', c1: '#202124', c2: '#3c4043', svg: ic('<rect x="10" y="4" width="12" height="24" rx="3"/><path d="M14 24h4"/>') },
  imoveis: { nome: 'Imóveis', c1: '#188038', c2: '#0d652d', svg: ic('<path d="M4 15 16 5l12 10M8 13v13h16V13"/><path d="M13 26v-7h6v7"/>') },
};
const acao = (d) => UI.acao(d);
const I = () => ((S.estado && S.estado.econ) || {}).indice || 1;
const renda = () => { const j = S.eu; return (j.emprego ? j.emprego.salario : 0) + (j.negocio ? j.negocio.renda : 0) + (j.relacao === 'casado' ? 1900 : 0); };
const pct = (x) => (x * 100).toLocaleString('pt-BR', { maximumFractionDigits: 2 }) + '%';
const tabs = (lista, atual) => `<div class="abas2 abas4">${lista.map(([id, n]) => `<button data-aba="${id}" class="${atual === id ? 'on' : ''}">${n}</button>`).join('')}</div>`;
const ligarAbas = (r) => r.querySelectorAll('[data-aba]').forEach(b => b.onclick = () => { som('clique'); S.sub = b.dataset.aba; renderApp(); });
const linha = (k, v, cls = '') => `<div class="lin2 ${cls}"><span>${k}</span><b>${v}</b></div>`;
const pri = (s) => String(s || '').split(' ')[0];
const divida = (id) => (S.eu.dividas || []).find(d => d.id === id);
const resultado = (r) => { const m = (r && r.msgs) || []; UI.sheet(`<div class="peq">FEITO</div>${m.map(x => `<p style="font-size:15px;line-height:1.45">${esc(x)}</p>`).join('')}<button class="btn bloco" id="okr">Ok</button>`, (s) => s.querySelector('#okr').onclick = () => UI.fecharSheet()); som('conquista'); vibrar([40, 40, 80]); };
async function fazer(d) { try { const r = await acao(d); UI.fecharSheet(); setTimeout(() => resultado(r), 320); renderApp(); return r; } catch { return null; } }
const nomeAp = (ap) => (APARELHOS.find(a => a.id === ap) || {}).modelo || ap;

// ---------- Garagem ----------
const custoMes = (c, seguro) => Math.round((c.manut + c.comb + (seguro ? c.preco * c.seguro / 12 : 0) + c.preco * c.ipva / 12) * I());
function previaCarro(m, tam = 150) { const q = { ...(S.estado.pub[S.pid] || {}), cm: m, vez: 0 }; return `<svg viewBox="-150 -110 300 220" width="${tam}" height="${tam * .73}" class="prev-carro">${carroSVG4(q, 'prev' + m, { E: 1, ang: 0 }).replace(/<g transform="translate\(0 -?\d+(\.\d+)?\)"><rect x="-60"[\s\S]*?<\/g>/, '')}</svg>`; }
function familia() { return passageiros(S.eu ? { rel: S.eu.relacao, fi: S.eu.filhos } : {}).length + 1; }
function telaGaragem() {
  const eu = S.eu, aba = S.sub || (eu.carro ? 'meu' : 'loja'); let h = tabs([['meu', 'Meu veículo'], ['loja', 'Concessionária'], ['cnh', 'CNH']], aba);
  if (aba === 'meu') {
    if (eu.carro) { const c = eu.carro, m = CARROS[c.m], d = c.fin && divida(c.fin), cap = m.cap, fam = familia();
      h += `<div class="cartao4 centro4">${previaCarro(c.m, 210)}<h3>${esc(c.nome)}</h3><div class="peq">${esc(m.cat)} · ${cap} lugar${cap > 1 ? 'es' : ''}</div></div>
       <div class="cartao4">${linha('Vale hoje (tabela)', brl(c.valor))}${linha('Você pagou', brl(c.compra))}${linha('Perdeu de valor', `<span class="neg">${brl(c.valor - c.compra)}</span>`)}${linha('Seguro', c.seguro ? 'sim' : '<span class="neg">não</span>')}${linha('Custo por mês (IPVA, seguro, combustível, manutenção)', brl(custoMes(m, c.seguro)))}
        ${d ? linha('Financiamento: falta pagar', `${brl(d.saldo)} · ${d.rest}x de ${brl(d.parcela)}`) : ''}</div>
       <div class="cartao4 ${fam > cap ? 'alerta4' : ''}"><div class="peq">QUEM VAI NO CARRO</div><p>${fam} pessoa${fam > 1 ? 's' : ''} na família para ${cap} lugar${cap > 1 ? 'es' : ''}. ${fam > cap ? 'Não cabe todo mundo: alguém vai de ônibus. Um 7 lugares resolve, mas custa mais.' : 'Cabe todo mundo.'}</p></div>
       <button class="btn sec bloco" data-g="vender">Vender (${brl(Math.round(c.valor * .92) - (d ? d.saldo : 0))} na mão)</button>`; }
    else h += `<div class="cartao4 centro4"><div style="font-size:54px">🚶</div><h3>Sem veículo</h3><p class="peq">Você anda de ônibus (cerca de ${brl(200 * I())} por mês). No mapa, você aparece a pé.</p><button class="btn bloco" data-aba="loja">Ver a concessionária</button></div>`;
    if (eu.consorcio) { const k = eu.consorcio, d = divida(k.div); h += `<div class="cartao4"><div class="peq">CONSÓRCIO</div><h3>${esc(k.nome)}</h3>${linha('Situação', k.contemplado ? '<span class="pos">contemplado</span>' : 'aguardando sorteio')}${d ? linha('Faltam', `${d.rest}x de ${brl(d.parcela)}`) : ''}${linha('Total do consórcio', brl(k.total))}</div>`; }
  }
  if (aba === 'loja') {
    h += `<div class="cartao4 info4"><b>Antes de comprar:</b> o preço é só o começo. Todo mês tem IPVA (4% ao ano), seguro, combustível e manutenção. Carro 0 km perde ~12% ao sair da loja. ${eu.cnh ? '' : '<br><b class="neg">Sem CNH:</b> só bicicleta. Tire a carteira na aba CNH.'}</div>`;
    for (const [id, c] of Object.entries(CARROS)) { const P = Math.round(c.preco * I()), dis = c.cnh && !eu.cnh;
      h += `<button class="item4 ${dis ? 'off' : ''}" data-carro="${id}">${previaCarro(id, 96)}<span><b>${esc(c.nome)}</b><i>${esc(c.cat)} · ${c.cap} lugar${c.cap > 1 ? 'es' : ''}</i><i>+ ${brl(custoMes(c, true))}/mês para manter</i></span><em>${brl(P)}</em></button>`; }
  }
  if (aba === 'cnh') { const v = Math.round(CNH.paga * I()), soc = renda() <= 2 * 1518 * I();
    h += eu.cnh ? `<div class="cartao4 centro4"><div style="font-size:48px">🪪</div><h3>CNH categoria A/B</h3><p class="peq">Habilitado(a) para carro e moto. Muitas vagas pedem CNH.</p></div>`
      : `<div class="cartao4"><div class="peq">AUTOESCOLA VICE</div><h3>Tirar a CNH</h3><p class="peq">${esc(CNH.txt)}</p>${linha('À vista', brl(v))}${linha('No cartão', `10x de ${brl(v / 10)} sem juros`)}</div>
       <button class="btn bloco" data-g="cnh-paga">Pagar à vista (${brl(v)})</button><button class="btn sec bloco" data-g="cnh-cartao">Cartão 10x</button>
       <button class="btn sec bloco" data-g="cnh-social" ${soc && eu.cnhSocialTentou !== eu.cap ? '' : 'disabled'}>CNH Social (sorteio 40%)${soc ? (eu.cnhSocialTentou === eu.cap ? ' · já tentou neste capítulo' : '') : ' · renda até 2 salários'}</button>`; }
  return cab('Garagem', '#e37400') + `<div class="corpo-app claro2 app4">${h}</div>`;
}
function simuladorCarro(id) {
  const c = CARROS[id], eu = S.eu, P = Math.round(c.preco * I());
  const d0 = eu.carro && eu.carro.fin && divida(eu.carro.fin); const troca = eu.carro ? Math.max(0, Math.round(eu.carro.valor * .92) - (d0 ? d0.saldo : 0)) : 0;
  const st = { modo: eu.dinheiro + troca >= P ? 'vista' : 'fin', ent: .2, n: 48, seg: c.seguro > 0 };
  const pinta = (s) => {
    let corpo = ''; const mensal = custoMes(c, st.seg);
    if (st.modo === 'vista') { const falta = P - troca; corpo = `${linha('Preço', brl(P))}${troca ? linha('Seu carro na troca', '−' + brl(troca)) : ''}${linha('Sai do seu bolso agora', brl(Math.max(0, falta)))}${linha('Juros', '<span class="pos">R$ 0</span>')}${linha('Custo total', `<b>${brl(P)}</b>`)}${eu.dinheiro < falta ? `<p class="neg">Faltam ${brl(falta - Math.max(0, eu.dinheiro))}.</p>` : ''}`; }
    if (st.modo === 'fin') { const ent = Math.round(P * st.ent), fin = P - Math.max(ent, troca), sim = simular(fin, TAXA_CDC, st.n), ok = renda() >= sim.p1 / .3;
      corpo = `<label class="campo4">Entrada: <b>${Math.round(st.ent * 100)}%</b> (${brl(ent)})<input type="range" min="20" max="90" step="5" value="${st.ent * 100}" id="ent"></label>
        <label class="campo4">Prazo <select id="n">${[12, 24, 36, 48, 60].map(n => `<option ${n === st.n ? 'selected' : ''}>${n}</option>`).join('')}</select> meses</label>
        ${linha('Financiado', brl(fin))}${linha(`Parcela (${pct(TAXA_CDC)} ao mês)`, `${st.n}x de ${brl(sim.p1)}`)}${linha('Juros no total', `<span class="neg">${brl(sim.juros)}</span>`)}${linha('Custo total do carro', `<b>${brl(P - fin + sim.total)}</b>`)}
        <div class="barra4"><i style="width:${(P / (P + sim.juros) * 100).toFixed(1)}%"></i><span>carro ${brl(P)}</span><span class="neg">juros ${brl(sim.juros)}</span></div>
        ${ok ? '' : `<p class="neg">O banco nega: a parcela passa de 30% da sua renda (${brl(renda())}).</p>`}${eu.negativado ? '<p class="neg">Nome negativado: financiamento negado.</p>' : ''}`; }
    if (st.modo === 'consorcio') { const total = Math.round(P * (1 + TAXA_ADM_CONSORCIO)), parc = total / 60;
      corpo = `${linha('Parcela', `60x de ${brl(parc)}`)}${linha(`Taxa de administração (${Math.round(TAXA_ADM_CONSORCIO * 100)}%)`, `<span class="neg">${brl(total - P)}</span>`)}${linha('Juros', 'R$ 0')}${linha('Custo total', `<b>${brl(total)}</b>`)}
        <p class="peq">O carro só vem quando você for <b>contemplado(a) por sorteio</b>. Pode ser mês que vem, pode ser só no fim. Bom para quem não tem pressa.</p>${renda() < parc / .3 ? `<p class="neg">A parcela passa de 30% da sua renda.</p>` : ''}`; }
    s.querySelector('#sim4').innerHTML = `${corpo}${c.seguro ? `<label class="chk4"><input type="checkbox" id="seg" ${st.seg ? 'checked' : ''}> Fazer seguro (${brl(c.preco * c.seguro / 12 * I())}/mês)</label>` : ''}${linha('Para manter por mês', brl(mensal))}`;
    s.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('on', b.dataset.modo === st.modo));
    const e = s.querySelector('#ent'); if (e) e.oninput = () => { st.ent = +e.value / 100; pinta(s); };
    const n = s.querySelector('#n'); if (n) n.onchange = () => { st.n = +n.value; pinta(s); };
    const g = s.querySelector('#seg'); if (g) g.onchange = () => { st.seg = g.checked; pinta(s); };
  };
  UI.sheet(`<div class="centro4">${previaCarro(id, 170)}</div><div class="peq">${esc(c.cat.toUpperCase())} · ${c.cap} LUGAR${c.cap > 1 ? 'ES' : ''}</div><h3>${esc(c.nome)} · ${brl(P)}</h3><p class="peq">${esc(c.txt)}</p>
    <div class="seg4"><button data-modo="vista">À vista</button>${id === 'bike' ? '' : '<button data-modo="fin">Financiado</button><button data-modo="consorcio">Consórcio</button>'}</div><div id="sim4"></div>
    <button class="btn bloco" id="comprar4">Comprar</button><button class="btn sec bloco" id="canc4">Agora não</button>`, (s) => {
    s.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { st.modo = b.dataset.modo; som('clique'); pinta(s); });
    s.querySelector('#canc4').onclick = () => UI.fecharSheet();
    s.querySelector('#comprar4').onclick = () => fazer({ tipo: 'comprarCarro', m: id, modo: st.modo, n: st.n, entrada: st.ent, seguro: st.seg });
    pinta(s); });
}
function posGaragem(r) { ligarAbas(r);
  r.querySelectorAll('[data-carro]').forEach(b => b.onclick = () => { som('clique'); const c = CARROS[b.dataset.carro]; if (c.cnh && !S.eu.cnh) { UI.toast('Precisa de CNH. Veja a aba CNH.'); return; } simuladorCarro(b.dataset.carro); });
  r.querySelectorAll('[data-g]').forEach(b => b.onclick = async () => { som('clique'); const g = b.dataset.g;
    if (g === 'vender') { if (!confirm('Vender o veículo? A loja paga 92% da tabela.')) return; return fazer({ tipo: 'venderCarro' }); }
    if (g.startsWith('cnh-')) return fazer({ tipo: 'cnh', modo: g.slice(4) }); }); }

// ---------- Vice Store ----------
const barras = (n) => `<span class="barras4">${[1, 2, 3, 4, 5].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>`;
const specAtual = () => CELULARES.find(c => c.ap === S.eu.aparelho) || { des: 1, cam: 1, preco: 600, faixa: 'Entrada' };
function telaStore() {
  const eu = S.eu, aba = S.sub || 'meu', at = specAtual(); let h = tabs([['meu', 'Meu celular'], ['loja', 'Loja'], ['assist', 'Assistência']], aba);
  const def = eu.defeitos || []; const conserto = Math.round(def.reduce((s, x) => s + (CONSERTO[x === 'trinca' ? 'tela' : x] || 300), 0) * I());
  if (aba === 'meu') h += `<div class="cartao4 centro4"><div class="cel4-mini" style="--c:${(APARELHOS.find(a => a.id === eu.aparelho) || {}).cor || '#333'}"></div><h3>${esc(nomeAp(eu.aparelho))}</h3><div class="peq">${esc(at.faixa)}</div></div>
    <div class="cartao4">${linha('Desempenho', barras(at.des))}${linha('Câmera', barras(at.cam))}${linha('Estado', def.length ? `<span class="neg">${def.map(x => ({ trinca: 'tela trincada', bateria: 'bateria viciada', linhas: 'linhas na tela', pixel: 'pixel morto' }[x] || x)).join(', ')}</span>` : '<span class="pos">inteiro</span>')}${linha('Vale usado', brl(at.preco * I() * (def.length ? .08 : .2)))}</div>
    <p class="peq" style="padding:0 6px">Celular fraco trava os apps e a câmera sai borrada. Celular top custa caro e perde valor rápido.</p>`;
  if (aba === 'loja') for (const c of CELULARES) { const P = Math.round(c.preco * I()), meu = c.ap === eu.aparelho; const ap = APARELHOS.find(a => a.id === c.ap) || {};
    h += `<button class="item4 ${meu ? 'off' : ''}" data-cel="${c.ap}"><div class="cel4-mini peq4" style="--c:${ap.cor || '#333'}"></div><span><b>${esc(nomeAp(c.ap))}</b><i>${esc(c.faixa)} · desempenho ${barras(c.des)}</i><i>câmera ${barras(c.cam)}</i></span><em>${meu ? 'o seu' : brl(P)}</em></button>`; }
  if (aba === 'assist') h += def.length ? `<div class="cartao4"><div class="peq">ASSISTÊNCIA TÉCNICA DO SEU ZÉ</div><h3>Orçamento: ${brl(conserto)}</h3>${def.map(x => linha({ trinca: 'Troca de tela', bateria: 'Bateria nova', linhas: 'Display (linhas)', pixel: 'Display (pixel)' }[x] || x, brl((CONSERTO[x === 'trinca' ? 'tela' : x] || 300) * I()))).join('')}<p class="peq">Compare: um aparelho novo de entrada custa ${brl(649 * I())}.</p></div><button class="btn bloco" data-s="consertar">Consertar (${brl(conserto)})</button>`
    : `<div class="cartao4 centro4"><div style="font-size:48px">🛠️</div><h3>Nada para consertar</h3><p class="peq">Seu celular está inteiro. Capinha e película ajudam a manter assim.</p></div>`;
  return cab('Vice Store', '#202124') + `<div class="corpo-app claro2 app4">${h}</div>`;
}
function sheetCelular(ap) {
  const c = CELULARES.find(x => x.ap === ap), P = Math.round(c.preco * I()), at = specAtual(), usado = Math.round(at.preco * I() * ((S.eu.defeitos || []).length ? .08 : .2)), cred = simular(P, TAXA_CREDIARIO, 12);
  const st = { modo: 'pix' };
  UI.sheet(`<div class="peq">${esc(c.faixa.toUpperCase())}</div><h3>${esc(nomeAp(ap))}</h3>${linha('Desempenho', barras(c.des))}${linha('Câmera', barras(c.cam))}${linha('Seu antigo entra por', brl(usado))}
    <div class="op4" data-m="pix"><b>Pix à vista · 5% off</b><span>${brl(P * .95)}</span><i>Juros: R$ 0</i></div>
    <div class="op4" data-m="cartao"><b>Cartão em 10x sem juros</b><span>10x de ${brl(P / 10)}</span><i>Total ${brl(P)} · compromete 10 faturas</i></div>
    <div class="op4" data-m="crediario"><b>Crediário da loja · 12x</b><span>12x de ${brl(cred.p1)}</span><i class="neg">Total ${brl(cred.total)} · juros ${brl(cred.juros)} (${pct(TAXA_CREDIARIO)} ao mês)</i></div>
    <button class="btn bloco" id="comprar4">Comprar</button><button class="btn sec bloco" id="canc4">Agora não</button>`, (s) => {
    const marca = () => s.querySelectorAll('.op4').forEach(o => o.classList.toggle('on', o.dataset.m === st.modo)); marca();
    s.querySelectorAll('.op4').forEach(o => o.onclick = () => { st.modo = o.dataset.m; som('clique'); marca(); });
    s.querySelector('#canc4').onclick = () => UI.fecharSheet();
    s.querySelector('#comprar4').onclick = () => fazer({ tipo: 'trocarCelular', ap, modo: st.modo }); });
}
function posStore(r) { ligarAbas(r);
  r.querySelectorAll('[data-cel]').forEach(b => b.onclick = () => { if (b.classList.contains('off')) return; som('clique'); sheetCelular(b.dataset.cel); });
  r.querySelectorAll('[data-s]').forEach(b => b.onclick = () => { som('clique'); fazer({ tipo: 'consertarCelular' }); }); }

// ---------- Imóveis ----------
const nomeReg = (r) => (REGIOES[r] || {}).nome || r;
function telaImoveis() {
  const eu = S.eu, aba = S.sub || 'moro'; let h = tabs([['moro', 'Onde moro'], ['alugar', 'Alugar'], ['comprar', 'Comprar'], ['meus', 'Meus imóveis']], aba);
  const mo = eu.morada;
  if (aba === 'moro') h += mo ? `<div class="cartao4"><div class="peq">${mo.tipo === 'propria' ? 'CASA PRÓPRIA' : 'ALUGUEL'} · ${esc(nomeReg(mo.regiao)).toUpperCase()}</div><h3>${esc(mo.nome)}</h3>
      ${mo.tipo === 'aluguel' ? `${linha('Aluguel', brl(mo.aluguel))}${linha('Condomínio', brl(mo.cond || 0))}${mo.caucao ? linha('Caução (volta quando sair)', brl(mo.caucao)) : ''}${linha('Por ano', brl((mo.aluguel + (mo.cond || 0)) * 12))}<p class="peq">Aluguel não vira patrimônio, mas te deixa livre para mudar e não prende uma entrada grande.</p>` : '<p class="peq">Sem aluguel. Ainda tem IPTU, condomínio (se houver) e manutenção.</p>'}</div>`
    : `<div class="cartao4"><div class="peq">CASA DOS PAIS</div><h3>Você mora com a família</h3><p class="peq">Sem aluguel, mas sem a sua chave. Quando quiser sair, veja Alugar ou Comprar.</p></div>`;
  if (aba === 'alugar') { h += `<div class="cartao4 info4">A imobiliária pede renda de <b>3x o aluguel + condomínio</b> ou uma caução de 3 aluguéis. Sua renda: <b>${brl(renda())}</b>.</div>`;
    for (const im of IMOVEIS) { const al = Math.round(im.aluguel * I()), co = Math.round(im.cond * I()), ok = renda() >= (al + co) * 3;
      h += `<button class="item4" data-alugar="${im.id}"><span class="casa4ic">🏠</span><span><b>${esc(im.nome)}</b><i>${esc(nomeReg(im.regiao))} · ${im.quartos ? im.quartos + ' quarto(s)' : 'kitnet'}</i><i class="${ok ? 'pos' : 'neg'}">${ok ? 'renda aprovada' : `sem renda: caução ${brl(al * 3)}`}</i></span><em>${brl(al)}<small>+ ${brl(co)} cond.</small></em></button>`; } }
  if (aba === 'comprar') { h += `<div class="cartao4 info4">Financiamento a <b>${pct(TAXA_IMOB)} ao mês</b>, entrada mínima de 20% + 4% de ITBI e cartório. FGTS pode entrar na entrada (você tem ${brl(eu.fgts || 0)}).</div>`;
    for (const im of IMOVEIS) { const P = Math.round(im.preco * I()), tem = (eu.imoveis || []).some(x => x.id === im.id);
      h += `<button class="item4 ${tem ? 'off' : ''}" data-comprar="${im.id}"><span class="casa4ic">🔑</span><span><b>${esc(im.nome)}</b><i>${esc(nomeReg(im.regiao))} · ${esc(im.txt)}</i><i>IPTU ${brl(P * IPTU_ANO / 12)}/mês · cond. ${brl(im.cond * I())}</i></span><em>${tem ? 'é seu' : brl(P)}</em></button>`; } }
  if (aba === 'meus') { const l = eu.imoveis || []; h += l.length ? l.map(x => { const d = x.fin && divida(x.fin);
      return `<div class="cartao4"><div class="peq">${esc(nomeReg(x.regiao)).toUpperCase()} · ${x.mora ? 'VOCÊ MORA AQUI' : x.alugado ? 'ALUGADO PARA TERCEIROS' : 'VAZIO'}</div><h3>${esc(x.nome)}</h3>${linha('Vale hoje', brl(x.valor))}${linha('Comprou por', brl(x.compra))}${d ? linha('Financiamento: falta', `${brl(d.saldo)} · ${d.rest}x · parcela ${brl(d.parcela)}`) : ''}${x.alugado ? linha('Aluguel recebido (menos 10%)', brl(x.aluguel * (1 - ADM_ALUGUEL))) : ''}
        <div class="botoes2">${x.mora ? '' : `<button data-im="morar" data-iid="${x.iid}">Morar aqui</button><button data-im="${x.alugado ? 'desalugar' : 'alugar'}" data-iid="${x.iid}">${x.alugado ? 'Tirar do aluguel' : `Alugar por ${brl(x.aluguel)}`}</button>`}<button data-im="vender" data-iid="${x.iid}" class="perigo3">Vender (−6%)</button></div></div>`; }).join('')
    : `<div class="cartao4 centro4"><div style="font-size:48px">🔑</div><h3>Nenhum imóvel ainda</h3><p class="peq">Imóvel é patrimônio: valoriza um pouco por ano e pode virar renda de aluguel.</p></div>`; }
  return cab('Imóveis', '#188038') + `<div class="corpo-app claro2 app4">${h}</div>`;
}
function simuladorImovel(id) {
  const im = IMOVEIS.find(x => x.id === id), eu = S.eu, P = Math.round(im.preco * I()), itbi = Math.round(P * .04);
  const st = { modo: eu.dinheiro >= P + itbi ? 'vista' : 'sac', ent: .2, n: 360, fgts: (eu.fgts || 0) > 0, morar: true };
  const pinta = (s) => { const fg = st.fgts ? Math.min(eu.fgts || 0, P) : 0; let corpo = '';
    if (st.modo === 'vista') { const falta = P + itbi - fg; corpo = `${linha('Preço', brl(P))}${linha('ITBI e cartório (4%)', brl(itbi))}${fg ? linha('FGTS', '−' + brl(fg)) : ''}${linha('Sai do bolso', `<b>${brl(falta)}</b>`)}${linha('Juros', '<span class="pos">R$ 0</span>')}${eu.dinheiro < falta ? `<p class="neg">Faltam ${brl(falta - Math.max(0, eu.dinheiro))}. Quase ninguém compra imóvel à vista.</p>` : ''}`; }
    else { const ent = Math.round(P * st.ent), fin = P - ent, sac = simular(fin, TAXA_IMOB, st.n, 'sac'), pr = simular(fin, TAXA_IMOB, st.n, 'price'), x = st.modo === 'sac' ? sac : pr, ok = renda() >= x.p1 / .3, bolso = Math.max(0, ent - fg) + itbi;
      corpo = `<label class="campo4">Entrada: <b>${Math.round(st.ent * 100)}%</b> (${brl(ent)})<input type="range" min="20" max="90" step="5" value="${st.ent * 100}" id="ent"></label>
        <label class="campo4">Prazo <select id="n">${[120, 240, 360, 420].map(n => `<option value="${n}" ${n === st.n ? 'selected' : ''}>${n} meses (${n / 12} anos)</option>`).join('')}</select></label>
        ${linha('Sai do bolso agora (entrada + ITBI' + (fg ? ' − FGTS' : '') + ')', brl(bolso))}
        <table class="tab4"><tr><th></th><th class="${st.modo === 'sac' ? 'on' : ''}">SAC</th><th class="${st.modo === 'price' ? 'on' : ''}">Price</th></tr>
         <tr><td>1ª parcela</td><td>${brl(sac.p1)}</td><td>${brl(pr.p1)}</td></tr><tr><td>Última</td><td>${brl(sac.pn)}</td><td>${brl(pr.pn)}</td></tr>
         <tr><td>Juros no total</td><td class="neg">${brl(sac.juros)}</td><td class="neg">${brl(pr.juros)}</td></tr><tr><td>Custo total</td><td><b>${brl(ent + sac.total)}</b></td><td><b>${brl(ent + pr.total)}</b></td></tr></table>
        <p class="peq">SAC começa mais alta e vai caindo; paga menos juros. Price é fixa; cabe mais fácil no começo, mas custa mais no fim.</p>
        ${ok ? '' : `<p class="neg">O banco nega: a 1ª parcela passa de 30% da sua renda (${brl(renda())}).</p>`}${eu.dinheiro < bolso ? `<p class="neg">Faltam ${brl(bolso - Math.max(0, eu.dinheiro))} para a entrada.</p>` : ''}`; }
    s.querySelector('#sim4').innerHTML = `${corpo}${(eu.fgts || 0) > 0 ? `<label class="chk4"><input type="checkbox" id="fg" ${st.fgts ? 'checked' : ''}> Usar FGTS (${brl(eu.fgts)})</label>` : ''}<label class="chk4"><input type="checkbox" id="mo" ${st.morar ? 'checked' : ''}> Vou morar nele</label>${linha('Todo mês: IPTU + condomínio', brl(P * IPTU_ANO / 12 + im.cond * I()))}`;
    s.querySelectorAll('[data-modo]').forEach(b => b.classList.toggle('on', b.dataset.modo === st.modo));
    const e = s.querySelector('#ent'); if (e) e.oninput = () => { st.ent = +e.value / 100; pinta(s); };
    const n = s.querySelector('#n'); if (n) n.onchange = () => { st.n = +n.value; pinta(s); };
    s.querySelector('#mo').onchange = (ev) => { st.morar = ev.target.checked; }; const f = s.querySelector('#fg'); if (f) f.onchange = () => { st.fgts = f.checked; pinta(s); }; };
  UI.sheet(`<div class="peq">${esc(nomeReg(im.regiao).toUpperCase())}</div><h3>${esc(im.nome)} · ${brl(P)}</h3><p class="peq">${esc(im.txt)}</p>
    <div class="seg4"><button data-modo="vista">À vista</button><button data-modo="sac">SAC</button><button data-modo="price">Price</button></div><div id="sim4"></div>
    <button class="btn bloco" id="comprar4">Comprar</button><button class="btn sec bloco" id="canc4">Agora não</button>`, (s) => {
    s.querySelectorAll('[data-modo]').forEach(b => b.onclick = () => { st.modo = b.dataset.modo; som('clique'); pinta(s); });
    s.querySelector('#canc4').onclick = () => UI.fecharSheet();
    s.querySelector('#comprar4').onclick = () => fazer({ tipo: 'comprarImovel', id, modo: st.modo, n: st.n, entrada: st.ent, fgts: st.fgts, morar: st.morar });
    pinta(s); });
}
function posImoveis(r) { ligarAbas(r);
  r.querySelectorAll('[data-alugar]').forEach(b => b.onclick = () => { som('clique'); const im = IMOVEIS.find(x => x.id === b.dataset.alugar); const al = Math.round(im.aluguel * I()), co = Math.round(im.cond * I());
    UI.sheet(`<div class="peq">ALUGUEL · ${esc(nomeReg(im.regiao)).toUpperCase()}</div><h3>${esc(im.nome)}</h3><p class="peq">${esc(im.txt)}</p>${linha('Aluguel', brl(al))}${linha('Condomínio', brl(co))}${linha('Por ano', brl((al + co) * 12))}${linha('Reajuste', 'todo ano pela inflação')}
      <button class="btn bloco" id="ok4">Assinar contrato</button><button class="btn sec bloco" id="canc4">Agora não</button>`, (s) => { s.querySelector('#canc4').onclick = () => UI.fecharSheet(); s.querySelector('#ok4').onclick = () => fazer({ tipo: 'alugarImovel', id: im.id }); }); });
  r.querySelectorAll('[data-comprar]').forEach(b => b.onclick = () => { if (b.classList.contains('off')) return; som('clique'); simuladorImovel(b.dataset.comprar); });
  r.querySelectorAll('[data-im]').forEach(b => b.onclick = () => { som('clique'); const t = b.dataset.im, iid = b.dataset.iid;
    if (t === 'vender') { if (!confirm(`Vender? A imobiliária fica com ${Math.round(CORRETAGEM * 100)}%.`)) return; return fazer({ tipo: 'venderImovel', iid }); }
    if (t === 'morar') return fazer({ tipo: 'morarEm', iid });
    return fazer({ tipo: 'alugarMeu', iid, on: t === 'alugar' }); }); }

// ---------- informação de uma casa do mapa ----------
export function infoCasa4(c) { const t = TIPOS4[c.tipo] || { nome: c.tipo }, C = CAPITULOS[c.cap - 1] || CAPITULOS[0]; const aqui = Object.values(S.estado.pub).filter(p => p.pos === String(c.n) && p.st === 'ok').map(p => pri(p.n));
  return `<b>Casa ${c.n} · ${esc(t.nome)}</b><span>${Math.floor(c.idade)} anos · ${esc(nomeReg(c.regiao))} · Cap. ${C.n}${c.fork ? ` · encruzilhada: ${esc(BIFURCACOES[c.fork].tit)}` : ''}${aqui.length ? ` · aqui: ${aqui.map(esc).join(', ')}` : ''}</span>`; }

export function appsDaVida4() { const l = appsDaVida().filter(a => a !== 'mapa' && a !== 'imobiliaria'); return ['maps', 'garagem', 'imoveis', 'vicestore', ...l]; }
export function instalarApps4() {
  registrarApps({
    maps: { tela: () => '<div></div>', pos: () => { S.app = null; S.sub = null; UI.fecharCel && UI.fecharCel(); }, icone: ICONES4.maps },
    garagem: { tela: telaGaragem, pos: posGaragem, icone: ICONES4.garagem },
    vicestore: { tela: telaStore, pos: posStore, icone: ICONES4.vicestore },
    imoveis: { tela: telaImoveis, pos: posImoveis, icone: ICONES4.imoveis },
  });
  UI.apps = appsDaVida4;
}
void CASAS4;
