
// ======================= V4: Vice Maps no telão, turnos (D20 → fila), bens =======================
const TURNO = () => (M.estado && M.estado.turno) || { fase: 'lobby', ordem: [], d20: {}, empate: [] };
const CFG4 = () => (M.estado && M.estado.cfg) || {};
const pri4 = (n) => String(n || '?').split(' ')[0];
const brl4 = (v) => brl(Math.round(v || 0));
const NOME_FASE = { lobby: 'Esperando a aula começar', ordem: 'D20: decidindo a ordem', jogo: 'Um de cada vez' };
const ICONE_CASA_BEM = { concessionaria: '🚗 Concessionária', lojacel: '📱 Loja de celular', imobiliaria: '🏠 Imobiliária', oficina: '🔧 Oficina', cnh: '🪪 Autoescola' };
function d20SVG4(v = '', cls = '') {
  return `<svg class="d20m ${cls}" viewBox="-60 -60 120 120"><defs><linearGradient id="d20g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4f8ff7"/><stop offset="1" stop-color="#1a4fb8"/></linearGradient></defs>
   <polygon points="0,-56 48.5,-28 48.5,28 0,56 -48.5,28 -48.5,-28" fill="url(#d20g)" stroke="#0b2a66" stroke-width="3"/>
   <polygon points="0,-30 26,15 -26,15" fill="#ffffff22" stroke="#cfe0ff" stroke-width="2"/>
   <path d="M0,-56 L0,-30 M48.5,-28 L0,-30 M48.5,-28 L26,15 M48.5,28 L26,15 M0,56 L26,15 M0,56 L-26,15 M-48.5,28 L-26,15 M-48.5,-28 L-26,15 M-48.5,-28 L0,-30" stroke="#cfe0ff88" stroke-width="2" fill="none"/>
   <text y="10" text-anchor="middle" font-family="Roboto,Arial" font-weight="900" font-size="${String(v).length > 1 ? 30 : 34}" fill="#fff">${v}</text></svg>`;
}
// fila e vez em cima do mapa (painel e telão)
function renderFila4() {
  const el = $('#fila4'); if (!el || !M.estado) return; const T = TURNO(); const e = M.estado;
  if (e.modoSala !== 'aula' || (CFG4().turnos === 'livre')) { el.innerHTML = e.modoSala === 'aula' ? '<div class="f4-tit">Jogo livre: cada um joga no seu ritmo</div>' : ''; el.classList.toggle('on', e.modoSala === 'aula'); return; }
  el.classList.add('on');
  if (T.fase === 'ordem') { const giraram = Object.keys(T.d20 || {}).length; const at = ativos();
    el.innerHTML = `<div class="f4-tit">🎲 D20 para decidir a ordem · ${giraram}/${at.length} giraram${(T.empate || []).length ? ` · <b class="emp">empate: ${T.empate.map(nomeDe).map(pri4).join(', ')} giram de novo</b>` : ''}</div>
     <div class="f4-av">${at.map(j => { const v = (T.d20 || {})[j.id]; const ult = v ? v[v.length - 1] : null; return `<span class="f4-p ${ult ? 'ok' : ''}">${avatar(j, 40)}<i>${ult ?? '…'}</i><small>${esc(pri4(j.nome))}</small></span>`; }).join('')}</div>`; return; }
  if (T.fase !== 'jogo') { el.innerHTML = ''; return; }
  const atual = T.ordem[T.vez]; const lim = CFG4().timeoutVez || 0; const s = lim ? Math.max(0, Math.round((T.desde + lim * 1000 * (T.jogou ? 2 : 1) - agora()) / 1000)) : null;
  const ord = T.ordem.map((pid, i) => [pid, i]).filter(([pid]) => M.jog[pid]); const k = ord.findIndex(([, i]) => i === T.vez); const rot = k < 0 ? ord : [...ord.slice(k), ...ord.slice(0, k)];
  el.innerHTML = `<div class="f4-tit">Rodada <b>${T.rodada || 1}</b> · vez de <b class="vz">${esc(nomeDe(atual))}</b> ${T.jogou ? '· resolvendo a casa' : '· jogando o dado'}${s != null ? ` · <b class="${s < 15 ? 'emp' : ''}">${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}</b>` : ''}</div>
   <div class="f4-av">${rot.slice(0, 14).map(([pid], i) => { const j = M.jog[pid]; return `<span class="f4-p ${i === 0 ? 'vez' : ''}">${avatar(j, i === 0 ? 52 : 38)}<i>${j.dadoTipo === 'd6' ? 'D6' : '0/1'}</i><small>${i === 0 ? 'agora' : i === 1 ? 'próximo' : esc(pri4(j.nome))}</small></span>`; }).join('')}${rot.length > 14 ? `<span class="f4-mais">+${rot.length - 14}</span>` : ''}</div>`;
}
// D20 grande no telão
let filaD20 = Promise.resolve();
function d20Telao(pid, v, desempate) {
  filaD20 = filaD20.then(() => new Promise(res => { const box = $('#mapa'); if (!box) return res(); const d = document.createElement('div'); d.className = 'd20-telao';
    d.innerHTML = `<div class="d20-3d">${d20SVG4('', 'gira')}</div><div class="d20-nome">${esc(nomeDe(pid))}${desempate ? ' · desempate' : ''}</div>`; box.appendChild(d); som('dado');
    let t = 0; const it = setInterval(() => { const n = 1 + Math.floor(Math.random() * 20); d.querySelector('.d20-3d').innerHTML = d20SVG4(n, 'gira'); if (++t > 9) { clearInterval(it); d.querySelector('.d20-3d').innerHTML = d20SVG4(v, 'parou'); d.classList.add('fim'); setTimeout(() => { d.classList.add('sai'); setTimeout(() => { d.remove(); res(); }, 400); }, 1500); } }, 90); }));
}
function eventoNoMapa4(x, novo) {
  if (!novo) return;
  if (x.tipo === 'd20') { d20Telao(x.pid, x.v, x.desempate); tickerAdd(`${nomeDe(x.pid)} tirou ${x.v} no D20${x.desempate ? ' (desempate)' : ''}`); }
  if (x.tipo === 'empateD20') { tickerAdd(`Empate no D20: ${x.pids.map(nomeDe).join(', ')} giram de novo`); som('erro'); }
  if (x.tipo === 'ordemD20') { tickerAdd(`Ordem definida: ${x.ordem.map(nomeDe).map(pri4).join(' → ')}`); som('push'); }
  if (x.tipo === 'vez') { const j = M.jog[x.pid]; if (j && M.mapa) { M.mapa.bolha(+j.pos, `<b>Vez de ${esc(pri4(j.nome))}</b>`, { cor: '#1a73e8', ms: 3500, cls: 'grande' }); if (document.body.classList.contains('projetor') && !M.mapaMexeu) M.mapa.centrar(+j.pos, Math.max(M.mapa.estado.k, .2), true); } }
}
// aba Turnos
function telaTurnos() {
  const T = TURNO(), c = CFG4(), e = M.estado; const at = ativos();
  const linhaD20 = (j) => { const v = (T.d20 || {})[j.id] || []; return v.length ? v.join(' → ') : '—'; };
  const ordem = (T.ordem || []).filter(pid => M.jog[pid]);
  return `<div class="cx"><h3>Como se joga a vez</h3><div class="g2">
    <label>Modo na aula<select id="tmodo"><option value="vez" ${c.turnos !== 'livre' ? 'selected' : ''}>Um de cada vez (D20 decide a ordem)</option><option value="livre" ${c.turnos === 'livre' ? 'selected' : ''}>Livre: todos jogam ao mesmo tempo</option></select></label>
    <label>Dado vira D6 a partir do capítulo<select id="tcap">${[1, 2, 3, 4, 5, 6, 7].map(n => `<option value="${n}" ${+c.d6Cap === n ? 'selected' : ''}>${n === 7 ? 'nunca (só quando eu liberar)' : `${n}${n === 1 ? ' (já começa no D6)' : ''}`}</option>`).join('')}</select></label>
    <label>Tempo da vez (segundos, 0 = sem limite)<input id="tto" type="number" min="0" max="900" value="${c.timeoutVez ?? 120}"></label>
    <div style="align-self:end"><button class="b p" id="tok">Salvar</button></div></div>
    <p class="peq">No começo o dado é binário: 0 fica parado e pensa na casa, 1 anda uma casa. É lento de propósito: as primeiras escolhas pesam. Quando o aluno chega ao capítulo escolhido, o dado vira D6 e a vida acelera. Se o tempo da vez acabar, a vez passa sozinha.</p></div>
   <div class="cx"><h3>${NOME_FASE[T.fase] || T.fase} ${T.fase === 'jogo' ? `· rodada ${T.rodada || 1}` : ''}</h3>
    <div class="lin" style="margin-bottom:8px">${T.fase === 'ordem' ? '<button class="b p" id="tfecha">Fechar a ordem agora (quem não girou vai para o fim)</button>' : ''}${T.fase === 'jogo' ? '<button class="b" id="tpula">Pular a vez</button>' : ''}<button class="b" id="trefaz">Girar o D20 de novo</button><button class="b" id="tevo">Liberar D6 para todos</button></div>
    ${T.fase === 'jogo' ? `<table><thead><tr><th>#</th><th>Aluno</th><th>D20</th><th>Dado</th><th>Casa</th><th></th></tr></thead><tbody>${ordem.map((pid, i) => { const j = M.jog[pid]; const vez = T.ordem[T.vez] === pid; return `<tr class="${vez ? 'vez4' : ''}"><td>${i + 1}</td><td>${vez ? '▶ ' : ''}${esc(j.nome)}</td><td>${linhaD20(j)}</td><td>${j.dadoTipo === 'd6' ? 'D6' : '0 ou 1'}</td><td>${j.pos}</td>
      <td class="lin"><button class="b peq" data-vez="${pid}">Passar a vez para ele(a)</button><button class="b peq" data-mf="${pid}" data-d="-1">↑</button><button class="b peq" data-mf="${pid}" data-d="1">↓</button>${j.dadoTipo === 'd6' ? '' : `<button class="b peq" data-evo="${pid}">D6</button>`}</td></tr>`; }).join('')}</tbody></table>`
    : `<table><thead><tr><th>Aluno</th><th>D20</th></tr></thead><tbody>${at.map(j => `<tr><td>${esc(j.nome)}</td><td>${linhaD20(j)}</td></tr>`).join('')}</tbody></table>`}
    ${e.modoSala !== 'aula' ? '<p class="peq">A fila só vale na aula ao vivo. No modo livre cada um joga no seu tempo, com a energia do dia, e o dado evolui do mesmo jeito.</p>' : ''}</div>`;
}
function posTurnos(el) {
  el.querySelector('#tok').onclick = () => A({ tipo: 'turnoCfg', turnos: el.querySelector('#tmodo').value, d6Cap: +el.querySelector('#tcap').value, timeoutVez: +el.querySelector('#tto').value }, 'Turnos salvos');
  const f = el.querySelector('#tfecha'); if (f) f.onclick = () => A({ tipo: 'fecharOrdem' }, 'Ordem fechada');
  const p = el.querySelector('#tpula'); if (p) p.onclick = () => A({ tipo: 'pularVez' }, 'Vez pulada');
  el.querySelector('#trefaz').onclick = () => confirm('Todo mundo gira o D20 de novo e a fila recomeça. Continuar?') && A({ tipo: 'refazerOrdem' }, 'Novo D20 pedido');
  el.querySelector('#tevo').onclick = () => confirm('Liberar o D6 para toda a turma agora?') && A({ tipo: 'evoluirDado' }, 'D6 liberado');
  el.querySelectorAll('[data-vez]').forEach(b => b.onclick = () => A({ tipo: 'vezDe', pid: b.dataset.vez }, 'Vez passada'));
  el.querySelectorAll('[data-mf]').forEach(b => b.onclick = () => A({ tipo: 'moverNaFila', pid: b.dataset.mf, d: +b.dataset.d }));
  el.querySelectorAll('[data-evo]').forEach(b => b.onclick = () => A({ tipo: 'evoluirDado', pid: b.dataset.evo }, 'D6 liberado'));
}
// aba Bens
function telaBens() {
  const X = estat4(Object.values(M.jog), M.estado).bens; if (!X.n) return '<div class="cx"><p>Ainda não há alunos jogando.</p></div>';
  const mx = (o) => Math.max(1, ...Object.values(o));
  return `<div class="num-grande" style="margin-bottom:12px"><div><b>${X.n - X.semCarro}</b><span>têm carro ou moto · ${X.cnh} com CNH</span></div><div><b>${X.morada.propria || 0}</b><span>casa própria · ${X.morada.aluguel || 0} no aluguel</span></div><div><b>${X.imoveis}</b><span>imóveis (${brl4(X.imoveisValor)}) · ${X.alugando} alugados</span></div><div><b class="neg">${brl4(X.jurosAFrente)}</b><span>de juros já contratados em carro, celular e casa</span></div></div>
   <div class="cx"><div class="g2"><div><h4>Veículos</h4>${Object.entries(X.carros).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(X.carros), n)).join('')}${barra('Sem veículo', X.semCarro, X.n, X.semCarro)}<h4>Como pagaram</h4>${Object.entries(X.modos).map(([k, n]) => barra(NOME_MODO[k] || k, n, X.n, n)).join('') || '<p class="peq">Ninguém comprou ainda.</p>'}${X.consorcios ? `<p class="peq">${X.consorcios} esperando a contemplação do consórcio.</p>` : ''}</div>
    <div><h4>Celulares</h4>${Object.entries(X.celFaixa).sort((a, b) => b[1] - a[1]).map(([k, n]) => barra(k, n, mx(X.celFaixa), n)).join('')}<h4>Onde moram</h4>${Object.entries(X.morada).map(([k, n]) => barra(NOME_MORADA[k] || k, n, X.n, n)).join('')}</div></div></div>
   <div class="cx"><h3>Cartas de compra</h3><p class="peq">Manda a casa direto para o celular, com o simulador de juros na hora.</p><div class="lin">${selAlvo('balvo')}${Object.entries(ICONE_CASA_BEM).map(([k, n]) => `<button class="b peq" data-cb="${k}">${n}</button>`).join('')}</div></div>
   <div class="cx"><h3>Bens de cada um</h3><table><thead><tr><th>Aluno</th><th>Veículo</th><th>Celular</th><th>Moradia</th><th>Imóveis</th><th>Parcelas/mês</th><th>Juros a pagar</th></tr></thead><tbody>
    ${X.lista.map(b => `<tr class="j" data-pid="${b.id}"><td>${esc(b.nome)}</td><td>${b.carro ? `${esc(b.carro.nome)} <span class="peq">(${NOME_MODO[b.carro.modo] || ''}, ${b.carro.cap} lug.)</span>` : b.consorcio ? `<span class="peq">consórcio: ${esc(b.consorcio)}</span>` : '—'}</td><td>${b.celular ? esc(b.celular.faixa) : '—'}${b.defeitos ? ` <span class="peq neg">${b.defeitos} defeito(s)</span>` : ''}</td><td>${esc(NOME_MORADA[b.morada] || b.morada)}</td><td class="num">${b.imoveis ? `${b.imoveis} · ${brl4(b.imoveisValor)}` : '—'}</td><td class="num">${b.parcelas ? brl4(b.parcelas) : '—'}</td><td class="num ${b.jurosAFrente ? 'neg' : ''}">${b.jurosAFrente ? brl4(b.jurosAFrente) : '—'}</td></tr>`).join('')}</tbody></table></div>`;
}
function posBens(el) { ligaAlvo(el, 'balvo'); el.querySelectorAll('[data-cb]').forEach(b => b.onclick = () => A({ tipo: 'cartaBem', alvo: el.querySelector('#balvo').value, casa: b.dataset.cb }, 'Carta enviada'));
  el.querySelectorAll('tr.j').forEach(tr => tr.onclick = () => abrirJogador(tr.dataset.pid)); }
// bloco de bens na ficha do aluno
function blocoBens4(j) { const b = bensDe(j); const T = TURNO(); const k = (T.ordem || []).indexOf(j.id);
  return `<h4>Bens e dado</h4><div class="kv"><div>Veículo <b>${b.carro ? `${esc(b.carro.nome)} · ${b.carro.cap} lugares` : 'nenhum'}</b></div><div>Celular <b>${b.celular ? esc(b.celular.faixa) : '—'}${b.defeitos ? ` · ${b.defeitos} defeito(s)` : ''}</b></div><div>Moradia <b>${esc(b.moradaNome)}</b></div><div>Imóveis <b>${b.imoveis ? `${b.imoveis} · ${brl4(b.imoveisValor)}` : 'nenhum'}</b></div>
    <div>Juros a pagar <b class="${b.jurosAFrente ? 'neg' : ''}">${brl4(b.jurosAFrente)}</b></div><div>CNH <b>${b.cnh ? 'sim' : 'não'}</b></div><div>Dado <b>${b.dado}</b></div><div>D20 / fila <b>${b.d20 ?? '—'}${k >= 0 ? ` · ${k + 1}º` : ''}</b></div></div>
   <div class="lin" style="margin-top:6px"><button class="b peq" id="gcnh">Dar CNH</button><select id="gcar">${Object.entries(CARROS).map(([m, c]) => `<option value="${m}">${esc(c.nome)} (${c.cap} lug.)</option>`).join('')}</select><button class="b peq" id="gdcar">Dar veículo</button>
    <select id="gcel">${CELULARES.map(c => `<option value="${c.ap}">${esc(c.faixa)} · ${brl4(c.preco)}</option>`).join('')}</select><button class="b peq" id="gdcel">Dar celular</button>${j.dadoTipo === 'd6' ? '' : '<button class="b peq" id="gevo">Liberar D6</button>'}${k >= 0 ? '<button class="b peq" id="gvez">Passar a vez para ele(a)</button>' : ''}</div>`; }
function posBens4(g, j) {
  g.querySelector('#gcnh').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'cnh' }, 'CNH liberada');
  g.querySelector('#gdcar').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'carro', m: g.querySelector('#gcar').value }, 'Veículo entregue');
  g.querySelector('#gdcel').onclick = () => A({ tipo: 'darBem', pid: j.id, bem: 'celular', ap: g.querySelector('#gcel').value }, 'Celular entregue');
  const ev = g.querySelector('#gevo'); if (ev) ev.onclick = () => A({ tipo: 'evoluirDado', pid: j.id }, 'D6 liberado');
  const vz = g.querySelector('#gvez'); if (vz) vz.onclick = () => A({ tipo: 'vezDe', pid: j.id }, 'Vez passada');
}
