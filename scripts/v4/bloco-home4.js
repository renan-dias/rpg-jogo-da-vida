// ======================= V4: Vice Maps (o mapa é a tela principal) =======================
const TV = () => (S.estado && S.estado.turno) || { fase: 'lobby', ordem: [], d20: {}, empate: [] };
const turnoVez = () => !!S.estado && S.estado.modoSala === 'aula' && ((S.estado.cfg || {}).turnos !== 'livre');
const nomePid = (pid) => pri(((S.estado && S.estado.pub[pid]) || {}).n || 'alguém');
const tipoDado = () => (S.eu && S.eu.dadoTipo === 'd6') ? 'd6' : 'bin';
function podeRolar() {
  const e = S.estado, eu = S.eu; if (!e || !eu) return [false, ''];
  if (e.modoSala === 'fechada') return [false, 'Sala encerrada. Veja sua história.'];
  if (e.modoSala === 'lobby') return [false, 'Aguardando o professor iniciar.'];
  if (e.modoSala === 'pausada') return [false, 'Jogo pausado pelo professor.'];
  if (eu.chegou) return [false, 'Você chegou aos 65. Veja seu epílogo.'];
  if (eu.pendente) return [false, 'Resolva a decisão pendente.'];
  if (turnoVez()) { const t = TV();
    if (t.fase !== 'jogo') return [false, t.fase === 'ordem' ? 'Primeiro o D20: quem tirar mais começa.' : 'Aguardando o professor.'];
    const k = t.ordem.indexOf(S.pid); if (k < 0) return [false, 'Gire o D20 para entrar na fila.'];
    const atual = t.ordem[t.vez]; if (atual !== S.pid) { const f = (k - t.vez + t.ordem.length) % t.ordem.length; return [false, `Vez de ${nomePid(atual)} · ${f === 1 ? 'você é o próximo' : `faltam ${f} até você`}`]; }
    if (t.jogou) return [false, 'Você já jogou. Resolva as cartas para passar a vez.'];
    return [true, 'Sua vez! Jogue o dado.']; }
  if (eu.preso > 0) return [true, `Blitz: ${eu.preso} jogada(s) parado(a).`];
  if (e.modoSala === 'aula') return [true, 'Jogo livre: jogue no seu ritmo.'];
  const us = eu.energia && eu.energia.dia === hojeSP() ? eu.energia.usadas : 0; const tot = e.cfg.energiaDia;
  return us >= tot ? [false, `Energia de hoje acabou (${tot} jogadas). Volte amanhã.`] : [true, `Energia: ${tot - us} de ${tot} jogadas hoje.`];
}
// ---------- mapa de fundo ----------
let MB = null; const posAnt = {}; let assinMapa = '';
const fotoDe = (id, p) => p && p.foto ? fotoUrl(S.c, id, p.foto) : null;
const clonePub = () => { const p = JSON.parse(JSON.stringify((S.estado && S.estado.pub) || {})); const t = TV(); if (turnoVez() && t.fase === 'jogo' && p[t.ordem[t.vez]]) p[t.ordem[t.vez]].vez = 1; return p; };
function mapaBase() {
  const el = $('#mapa-base'); if (!el || !S.estado || !S.eu) return null;
  if (!MB) { const pubs = clonePub(); for (const [id, p] of Object.entries(pubs)) posAnt[id] = p.pos;
    MB = montarMapa4(el, { pubs, eu: S.pid, focar: +S.eu.pos, fotos: fotoDe, kInicial: .34,
      onCasa: (c) => { som('clique'); MB.bolha(c.n, infoCasa4(c), { cor: (TIPOS3[c.tipo] || {}).cor || '#202124', ms: 4500, cls: 'grande' }); },
      onCarro: (pid) => { som('clique'); cartaoJogador(pid); } });
    assinMapa = assinatura(pubs); }
  return MB;
}
const assinatura = (pubs) => Object.entries(pubs).map(([id, p]) => [id, p.pos, p.st, p.n, p.c, p.foto, p.fi, p.rel, p.rm, p.cm, p.vez].join('|')).join(';');
function caminhoAte(de, para, rota = {}) { const cam = []; let n = +de; for (let k = 0; k < 24; k++) { const p = proxima(n, rota); if (p == null) break; n = p; cam.push(n); if (n === +para) return cam; } return [+para]; }
function atualizarMapa() {
  const mb = mapaBase(); if (!mb || S.rolando) return;
  const pubs = clonePub(); const a = assinatura(pubs); if (a === assinMapa) return; assinMapa = a;
  const movem = [];
  for (const [id, p] of Object.entries(pubs)) { if (posAnt[id] != null && posAnt[id] !== p.pos && p.st === 'ok' && id !== S.pid) { movem.push([id, posAnt[id], p.pos, p.rota]); p.pos = posAnt[id]; } }
  for (const [id, p] of Object.entries(S.estado.pub)) posAnt[id] = p.pos;
  if (pubs[S.pid]) posAnt[S.pid] = pubs[S.pid].pos;
  mb.desenhar(pubs);
  for (const [id, de, para, rota] of movem) { const cam = caminhoAte(de, para, rota || {}); mb.andar(cam, id, { seguir: false, passo: 260 }).then(() => { const q = S.estado.pub[id]; const c = CASAS3[+para]; if (q && c) mb.bolha(+para, `<b>${esc(pri(q.n))}</b> ${esc((TIPOS3[c.tipo] || {}).nome || '')}`, { cor: q.c || '#202124', ms: 2600 }); }); }
  rotaAzul();
}
function bolhaPid(pid, html, op) { const mb = mapaBase(); const p = S.estado && S.estado.pub[pid]; if (mb && p) mb.bolha(+p.pos, html, op); }
function rotaAzul() { const mb = MB; if (!mb || !S.eu) return; const b = ateBifurcacao(+S.eu.pos, S.eu.rota || {});
  if (b && b.passos > 0 && b.passos <= 40) { const cam = [+S.eu.pos, ...adiante(+S.eu.pos, S.eu.rota || {}, b.passos)]; mb.desenharRota(cam, { fim: BIFURCACOES[b.fork].tit }); }
  else { const cam = [+S.eu.pos, ...adiante(+S.eu.pos, S.eu.rota || {}, 8)]; mb.desenharRota(cam.length > 1 ? cam : null, { fim: null }); } }
// ---------- cartão de um jogador (toque no carro) ----------
function cartaoJogador(pid) {
  const p = S.estado.pub[pid]; if (!p) return; const c = CASAS3[+p.pos] || CASAS3[0], t = TIPOS3[c.tipo] || {}, C = CAPITULOS[(p.cap || c.cap || 1) - 1] || CAPITULOS[0];
  const carro = p.cm && CARROS[p.cm]; const pas = []; if (p.rel === 'casado') pas.push('cônjuge'); else if (p.rel === 'namorando') pas.push('namorado(a)'); if (p.fi) pas.push(`${p.fi} filho${p.fi > 1 ? 's' : ''}`);
  const tt = TV(); const k = tt.ordem ? tt.ordem.indexOf(pid) : -1; const foto = fotoDe(pid, p);
  sheet(`<div class="jog4"><span class="av4" style="background:${p.c || '#888'}">${foto ? `<img src="${foto}" alt="">` : esc(pri(p.n)[0] || '?')}</span><div><h3>${esc(p.n)}${pid === S.pid ? ' (você)' : ''}</h3><div class="peq">${Math.floor(c.idade)} anos · casa ${c.n} · ${esc(t.nome || '')}</div></div></div>
    <div class="cartao4 claro4">${[['Veículo', carro ? `${esc(carro.nome)} · ${carro.cap} lugar${carro.cap > 1 ? 'es' : ''}` : 'a pé / ônibus'], ['No carro', pas.length ? pas.join(' + ') : 'só o motorista'], ['Capítulo', `${C.n} · ${esc(C.nome)}`], ['Trabalho', esc(p.car || 'sem emprego fixo')], ['Imóveis', p.im ? `${p.im}` : 'nenhum'], ['D20', p.d20 ? `${p.d20}${k >= 0 ? ` · ${k + 1}º na fila` : ''}` : '—'], ['Dado', p.dt === 'd6' ? 'D6' : '0 ou 1']].map(([a, b]) => `<div class="lin2"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    <button class="btn bloco" id="cent4">Mostrar no mapa</button>${pid !== S.pid ? '<button class="btn sec bloco" id="turma4">Abrir na Turma</button>' : ''}`, (s) => {
    s.querySelector('#cent4').onclick = () => { fecharSheet(); MB && MB.centrar(+p.pos, .5, true, folhaAlt() / 2); };
    const tb = s.querySelector('#turma4'); if (tb) tb.onclick = () => { fecharSheet(); S.cel = true; S.app = 'turma'; S.sub = null; render(); }; });
}
// ---------- papel de parede por capítulo ----------
__MANTER__
// ---------- dados: moeda 0/1, D6 e D20 ----------
const PIPS = { 1: [5], 2: [1, 9], 3: [1, 5, 9], 4: [1, 3, 7, 9], 5: [1, 3, 5, 7, 9], 6: [1, 3, 4, 6, 7, 9] };
const FACE = { 1: 'rotateX(-12deg) rotateY(12deg)', 2: 'rotateX(-12deg) rotateY(-78deg)', 3: 'rotateX(-102deg) rotateY(0deg)', 4: 'rotateX(78deg) rotateY(0deg)', 5: 'rotateX(-12deg) rotateY(102deg)', 6: 'rotateX(-12deg) rotateY(192deg)' };
const cubo = (v) => `<div class="cubo3" id="cubo" style="transform:${FACE[v] || FACE[5]}">${[1, 2, 3, 4, 5, 6].map(f => `<i class="f${f}">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<b class="${PIPS[f].includes(k) ? 'on' : ''}"></b>`).join('')}</i>`).join('')}</div>`;
const moeda = (v) => `<div class="moeda4" id="cubo" style="transform:rotateY(${v === 0 ? 180 : 0}deg)"><i class="m1">1</i><i class="m0">0</i></div>`;
const D20_TRI = (() => { const R = 46, h = []; for (let k = 0; k < 6; k++) { const a = Math.PI / 6 + k * Math.PI / 3; h.push([50 + R * Math.cos(a), 50 + R * Math.sin(a)]); } return h; })();
function d20SVG(v, cor = '#1a73e8') { const H = D20_TRI, P = (p) => p.map(x => x.map(n => n.toFixed(1)).join(',')).join(' '); const tri = [[50, 22], [74, 64], [26, 64]];
  return `<svg viewBox="0 0 100 100" class="d20svg"><polygon points="${P(H)}" fill="${cor}"/>${H.map((p, i) => `<polygon points="${P([p, H[(i + 1) % 6], tri[[2, 0, 0, 1, 1, 2][i]]])}" fill="#fff" opacity="${[.10, .22, .06, .16, .28, .12][i]}"/>`).join('')}
    <polygon points="${P(tri)}" fill="#fff" opacity=".22" stroke="#fff" stroke-width="1.6"/>${H.map(p => `<line x1="${p[0]}" y1="${p[1]}" x2="${tri[0][0]}" y2="${tri[0][1]}" stroke="#ffffff55"/>`).slice(0, 0).join('')}
    <text x="50" y="57" text-anchor="middle" font-size="${v >= 10 ? 21 : 24}" font-weight="800" fill="#fff" font-family="Roboto,Arial" class="d20n">${v ?? '?'}</text></svg>`; }
async function rolar() {
  const [ok, m] = podeRolar(); if (!ok) { som('erro'); vibrar([120]); banner({ ic: '—', cor: '#5f6368', titulo: 'Ainda não', texto: m }); return; }
  if (S.rolando) return; S.rolando = true; const cb = $('#cubo'); const tipo = tipoDado();
  if (cb) cb.classList.add('rolando'); som('dado'); vibrar([20, 30, 20, 30, 20]);
  let r; try { r = await acaoJogador({ tipo: 'dado' }); } catch { if (cb) cb.classList.remove('rolando'); S.rolando = false; return; }
  await espera(tipo === 'bin' ? 1100 : 650); if (cb) { cb.classList.remove('rolando'); cb.style.transform = tipo === 'bin' ? `rotateY(${r.dado === 0 ? 180 : 0}deg)` : (FACE[r.dado] || FACE[1]); }
  S.ultimoDado = r.dado; vibrar([50]); som('efeito');
  const g = document.createElement('div'); g.className = 'dado-grande3 dado-grande4' + (r.dado === 0 ? ' zero' : ''); g.innerHTML = r.dado === 0 ? '0<small>ficou parado(a)</small>' : r.dado; tela.appendChild(g); setTimeout(() => g.remove(), 1500);
  await espera(900);
  const mb = mapaBase();
  if (mb && r.cam && r.cam.length) { document.body.classList.add('andando4');
    await mb.andar(r.cam, S.pid, { seguir: true, passo: tipo === 'bin' ? 700 : 430, onPasso: (n) => { som('passo'); vibrar([8]); const c = CASAS3[n]; if (c.tipo === 'pagamento' && n !== r.para) mb.bolha(n, '💰 Dia do pagamento', { cor: '#188038', ms: 1500 }); } });
    document.body.classList.remove('andando4'); }
  posAnt[S.pid] = String(r.para);
  const c = CASAS3[r.para]; if (mb && c) { const t = TIPOS3[c.tipo] || {}; mb.bolha(r.para, `<b>${esc(t.nome || '')}</b><span>${r.idade} anos${tipo === 'bin' && TEXTO_CASA[c.tipo] ? ' · ' + esc(TEXTO_CASA[c.tipo]) : ''}</span>`, { cor: t.cor || '#202124', ms: tipo === 'bin' ? 5200 : 3200, cls: 'grande' }); vibrar([30, 30, 60]); }
  await espera(tipo === 'bin' ? 1100 : 500);
  await sheetTrimestre(r);
  S.rolando = false; assinMapa = ''; atualizarMapa(); ultimoHome2 = ''; render(); setTimeout(() => { proximaFila(); verificarPendente(); }, 300);
}
// na fase lenta (dado 0/1) cada casa vem explicada
const TEXTO_CASA = { pagamento: 'o salário cai e as contas saem', imprevisto: 'algo inesperado vai custar dinheiro', sorte: 'um golpe de sorte', compras: 'tentação de gastar', moradia: 'onde você vai morar?', estudos: 'estudar abre portas', vaga: 'uma vaga de emprego', pergunta: 'uma pergunta sobre você', cnh: 'tirar a carteira de motorista', concessionaria: 'carro: à vista, financiado ou consórcio', lojacel: 'trocar de celular?', imobiliaria: 'alugar ou comprar casa', presente: 'cada colega te dá um presente', pedagio: 'pagar para passar', festa: 'festa com a turma', redes: 'o que você posta conta', golpe: 'cuidado: pode ser golpe', enem: 'a prova do Enem', sisu: 'bolsas e financiamento estudantil', formatura: 'formatura', familia: 'a família pede ajuda' };
// cena "a vida acelerou" (moeda vira D6)
function cenaAcelerou() { return new Promise((ok) => { const o = document.createElement('div'); o.className = 'acelerou4';
  o.innerHTML = `<div class="linhas4">${Array.from({ length: 18 }, (_, k) => `<i style="top:${(k * 5.6 + Math.random() * 4).toFixed(1)}%;animation-delay:${(Math.random() * .8).toFixed(2)}s;width:${30 + Math.random() * 50}%"></i>`).join('')}</div>
    <div class="troca4"><div class="moeda4 gira">${'<i class="m1">1</i><i class="m0">0</i>'}</div><div class="seta4">→</div><div class="dado3 mini4">${cubo(6)}</div></div>
    <h1>A VIDA ACELEROU</h1><p>Acabou o começo devagar. Agora o dado é de 6 lados: os meses passam mais rápido e as escolhas pesam mais.</p><button class="btn bloco" id="bora4">Bora</button>`;
  tela.appendChild(o); som('capitulo'); vibrar([60, 40, 60, 40, 200]);
  const sair = () => { if (!o.isConnected) return; o.classList.add('sai'); setTimeout(() => { o.remove(); ultimoHome2 = ''; render(); ok(); }, 400); };
  o.querySelector('#bora4').onclick = () => { som('clique'); sair(); }; setTimeout(sair, 9000); }); }
// ---------- D20: ordem dos jogadores ----------
function precisaD20() { const t = TV(); if (!turnoVez() || !S.eu || S.eu.status !== 'ok') return false;
  if (t.fase === 'ordem') return !t.d20[S.pid] || (t.empate || []).includes(S.pid);
  if (t.fase === 'jogo') return !t.ordem.includes(S.pid);
  return false; }
let d20Fechando = false;
function telaD20() {
  const t = TV(); let o = $('#d20-4');
  const ativo = turnoVez() && S.eu && S.eu.status === 'ok' && (t.fase === 'ordem' || (t.fase === 'jogo' && !t.ordem.includes(S.pid)));
  const mostrarOrdem = o && t.fase === 'jogo' && t.ordem.includes(S.pid) && !['ordem', 'fim'].includes(o.dataset.estado);
  if (!o && !ativo) return; if (S.tela !== 'home') return;
  if (!o) { o = document.createElement('div'); o.id = 'd20-4'; o.className = 'd20tela4'; tela.appendChild(o); }
  const pubs = S.estado.pub; const jogs = Object.entries(pubs).filter(([, p]) => p.st === 'ok' && !p.rm);
  const lista = jogs.map(([id, p]) => [id, p, t.d20[id]]).sort((a, b) => ((b[2] || [0])[0] - (a[2] || [0])[0]));
  if (mostrarOrdem || o.dataset.estado === 'ordem') {
    if (o.dataset.estado !== 'ordem') { o.dataset.estado = 'ordem'; som('conquista'); vibrar([40, 40, 120]);
      const k = t.ordem.indexOf(S.pid);
      o.innerHTML = `<div class="peq">ORDEM DEFINIDA</div><h2>${k === 0 ? 'Você começa!' : `Você é o ${k + 1}º`}</h2><ol class="ordem4">${t.ordem.map((id, i) => `<li class="${id === S.pid ? 'eu' : ''}" style="animation-delay:${i * 90}ms"><b>${i + 1}</b><span class="av4 mini" style="background:${(pubs[id] || {}).c}">${esc(pri((pubs[id] || {}).n)[0] || '?')}</span>${esc(pri((pubs[id] || {}).n))}<em>${(t.d20[id] || []).map(x => typeof x === 'number' && x >= 1 ? Math.floor(x) : '').filter(Boolean).join(' · ')}</em></li>`).join('')}</ol><button class="btn bloco azul4" id="fecha20">Ver o mapa</button>`;
      const f = () => { if (!o.isConnected) return; o.dataset.estado = 'fim'; o.classList.add('sai'); setTimeout(() => { o.remove(); render(); verificarPendente(); }, 350); };
      o.querySelector('#fecha20').onclick = f; setTimeout(f, 6500); }
    return; }
  if (!ativo) { if (o.dataset.estado !== 'fim') o.remove(); return; }
  const precisa = precisaD20();
  const meu = t.d20[S.pid], empate = (t.empate || []).includes(S.pid), faltam = jogs.filter(([id]) => !t.d20[id]).length;
  const estado = precisa ? (empate ? 'empate' : 'girar') : 'girou'; const assin = estado + JSON.stringify(t.d20) + (t.empate || []).join();
  if (o.dataset.assin === assin) return; o.dataset.assin = assin; o.dataset.estado = estado;
  o.innerHTML = `<div class="peq">${t.fase === 'jogo' ? 'VOCÊ CHEGOU DEPOIS: ENTRE NA FILA' : 'QUEM COMEÇA?'}</div><h2>${empate ? 'Empate! Gire de novo' : precisa ? 'Gire o D20' : 'Aguardando a turma'}</h2>
    <div class="d20cx4 ${precisa ? 'pode' : ''}" id="d20b">${d20SVG(meu ? Math.floor(meu[meu.length - 1]) : null, empate ? '#d93025' : '#1a73e8')}</div>
    ${precisa ? `<button class="btn bloco azul4" id="girar20">${empate ? 'Girar de novo' : 'Girar o D20'}</button><p class="peq">Maior número joga primeiro. Empate: quem empatou gira de novo.</p>` : `<p>Você tirou <b>${Math.floor(meu[meu.length - 1])}</b>. ${faltam ? `Faltam ${faltam} colega${faltam > 1 ? 's' : ''}.` : (t.empate || []).length ? 'Esperando o desempate.' : ''}</p>`}
    <div class="lista20">${lista.map(([id, p, v]) => `<span class="${id === S.pid ? 'eu' : ''} ${(t.empate || []).includes(id) ? 'emp' : ''}"><i style="background:${p.c}"></i>${esc(pri(p.n))}<b>${v ? v.filter(x => x >= 1).map(Math.floor).join('→') : '…'}</b></span>`).join('')}</div>`;
  const b = o.querySelector('#girar20'); if (b) b.onclick = girarD20;
}
async function girarD20() {
  const b = $('#girar20'); if (b) b.disabled = true; const cx = $('#d20b'); cx.classList.add('rolando'); som('dado'); vibrar([20, 30, 20, 30, 20, 30, 20]);
  const n = cx.querySelector('.d20n'); const it = setInterval(() => { if (n) n.textContent = 1 + Math.floor(Math.random() * 20); }, 70);
  let r; try { r = await acaoJogador({ tipo: 'd20' }); } catch { clearInterval(it); cx.classList.remove('rolando'); if (b) b.disabled = false; return; }
  await espera(1300); clearInterval(it); cx.classList.remove('rolando'); cx.classList.add('caiu'); if (n) n.textContent = r.d20; som(r.d20 >= 15 ? 'conquista' : 'efeito'); vibrar([60]);
  const g = document.createElement('div'); g.className = 'dado-grande3 dado-grande4 d20g'; g.textContent = r.d20; tela.appendChild(g); setTimeout(() => g.remove(), 1400);
  await espera(1200); const o = $('#d20-4'); if (o) delete o.dataset.assin; S.sinc && S.sinc.agora();
}
// ---------- HUD do Vice Maps ----------
let tRod = null; let folhaAberta = false;
const naoLidasZap = () => Object.values(S.chats).reduce((a, c) => a + (c.naoLidas || 0), 0) + S.emails.filter(e => !e.lido && e.pasta === 'entrada' && e.ev).length;
const naoLidasGrupo = () => { const v = +(localStorage.getItem('vv3-grupo:' + S.c + S.pid) || 0); return [...S.posts.values()].filter(p => p.app === 'grupo' && p.id > v && !(p.autor.tipo === 'jogador' && p.autor.pid === S.pid)).length; };
const folhaAlt = () => { const f = $('.folha4'); return f ? f.getBoundingClientRect().height : 0; };
function filaHTML(t, pubs) {
  if (!turnoVez() || t.fase !== 'jogo' || !t.ordem.length) return '';
  const n = t.ordem.length, out = []; for (let i = 0; i < Math.min(n, 7); i++) out.push(t.ordem[(t.vez + i) % n]);
  return `<div class="fila4">${out.map((id, i) => { const p = pubs[id] || {}; const f = fotoDe(id, p); return `<span class="${i === 0 ? 'agora' : ''} ${id === S.pid ? 'eu' : ''}" data-pid="${id}"><i style="background:${p.c || '#888'}">${f ? `<img src="${f}" alt="">` : esc(pri(p.n)[0] || '?')}</i>${i === 0 ? `<b>${esc(id === S.pid ? 'Você' : pri(p.n))}</b>` : ''}</span>`; }).join('')}${n > 7 ? `<em>+${n - 7}</em>` : ''}</div>`;
}
function renderHome(soAtualizar = false) {
  statusbar(); const eu = S.eu, e = S.estado; if (!eu || !e) return; papelParede(); mapaBase();
  const c = CASAS3[+eu.pos] || CASAS3[0], t = TIPOS3[c.tipo] || { nome: c.tipo }, C = CAPITULOS[c.cap - 1] || CAPITULOS[0];
  const [pode, msg] = podeRolar(); const fim = eu.chegou || e.modoSala === 'fechada';
  const foto = UI.avatar(S.pid); const nz = naoLidasZap(), ng = naoLidasGrupo(); const tt = TV(); const tipo = tipoDado();
  const minhaVez = turnoVez() && tt.fase === 'jogo' && tt.ordem[tt.vez] === S.pid;
  const prox = adiante(+eu.pos, eu.rota || {}, 6); const bif = ateBifurcacao(+eu.pos, eu.rota || {});
  const reg = (REGIOES[c.regiao] || {}).nome || '';
  const pubs = e.pub; const naEstrada = Object.entries(pubs).filter(([id, p]) => p.st === 'ok' && !p.rm).sort((a, b) => (+b[1].pos) - (+a[1].pos));
  const lim = (e.cfg || {}).timeoutVez || 0;
  const html = `<div class="hud4 ${minhaVez ? 'minhavez' : ''}">
   <div class="topo4"><div class="busca4" id="busca4"><span class="pin4">${ICONES4.maps.svg}</span><span class="txt4">Casa ${c.n} · ${esc(t.nome)}</span><button class="av4" data-app="vida" style="background:${(pubs[S.pid] || {}).c || '#5f6368'}">${foto ? `<img src="${foto}" alt="">` : esc(pri(eu.nome)[0] || '?')}</button></div>
    <div class="chips4"><button data-app="banco" class="chip4 ${eu.dinheiro < 0 ? 'neg' : ''}">💰 ${S.ocultarSaldo ? 'R$ •••' : brl(eu.dinheiro)}</button><button data-app="garagem" class="chip4">🚗 ${eu.carro ? esc(eu.carro.nome.split(' ').slice(0, 2).join(' ')) : 'Garagem'}</button><button data-app="imoveis" class="chip4">🏠 ${eu.morada ? (eu.morada.tipo === 'propria' ? 'Casa própria' : 'Aluguel') : 'Imóveis'}</button><button data-app="vicestore" class="chip4">📱 Vice Store</button><button data-app="turma" class="chip4">👥 Turma${ng ? ` <b>${ng}</b>` : ''}</button></div>
    ${turnoVez() && tt.fase === 'jogo' ? `<div class="vez4 ${minhaVez ? 'minha' : ''}" id="vez4"><div class="vez4-t">${minhaVez ? '<b>SUA VEZ</b>' : `<b>Vez de ${esc(nomePid(tt.ordem[tt.vez]))}</b>`}<span>Rodada ${tt.rodada || 1}${lim ? ' · <span id="tempo-vez"></span>' : ''}</span></div>${filaHTML(tt, pubs)}</div>` : ''}
    ${cidTicker(e)}
   </div>
   ${eu.pendente ? `<button class="pend4" id="pend"><b>Decisão pendente</b><span>${esc(eu.pendente.tit)}</span></button>` : ''}
   ${fim ? '<button class="pend4 ouro" data-app="historia"><b>Sua história aos 65</b><span>Epílogo, patrimônio e as escolhas que contaram</span></button>' : ''}
   <div class="folha4 ${folhaAberta ? 'aberta' : ''}" id="folha4"><div class="alca4" id="alca4"><i></i></div>
    <div class="f4-cab"><span class="f4-cor" style="background:${t.cor || '#5f6368'}">${c.n}</span><div><h3>${esc(t.nome)}</h3><span>${Math.floor(c.idade)} anos · ${esc(reg)} · Cap. ${C.n} ${esc(C.nome)}</span></div></div>
    <div class="f4-acoes"><button class="dado4 ${pode ? 'pulsa' : 'off'} ${tipo}" id="dado" aria-label="Jogar o dado"><span class="dcx">${tipo === 'bin' ? moeda(S.ultimoDado) : cubo(S.ultimoDado)}</span><span class="dtx"><b>${tipo === 'bin' ? 'Dado 0 ou 1' : 'Jogar D6'}</b><small>${pode ? (minhaVez ? 'sua vez' : 'toque para jogar') : 'aguarde'}</small></span></button>
     <button class="f4-bt" id="abrir-cel" aria-label="Abrir o celular"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2"><rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/></svg>${nz ? `<em>${nz}</em>` : ''}<small>Celular</small></button>
     <button class="f4-bt" id="rota4" aria-label="Rota"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="m21.7 11.3-9-9a1 1 0 0 0-1.4 0l-9 9a1 1 0 0 0 0 1.4l9 9a1 1 0 0 0 1.4 0l9-9a1 1 0 0 0 0-1.4ZM14 14.5V12h-4v3H8v-4a1 1 0 0 1 1-1h5V7.5l3.5 3.5Z"/></svg><small>Rota</small></button></div>
    <div class="st4 ${pode ? 'ok' : ''}" id="st2">${esc(fim ? 'Fim de jogo.' : msg)}</div>
    <div class="f4-mais">
     <h4>Próximas casas</h4><div class="prox4">${prox.map(n => { const k = CASAS3[n], tk = TIPOS3[k.tipo] || {}; return `<button data-casa="${n}"><i style="background:${tk.cor}">${n}</i><span>${esc(tk.rot || tk.nome || '')}</span></button>`; }).join('') || '<p class="peq">Fim da estrada.</p>'}</div>
     ${bif && bif.passos > 0 ? `<div class="rota4"><b>${bif.passos} casa${bif.passos > 1 ? 's' : ''} até a encruzilhada</b><span>${esc(BIFURCACOES[bif.fork].tit)}</span></div>` : ''}
     <h4>Na estrada (${naEstrada.length})</h4><div class="estrada4">${naEstrada.map(([id, p]) => { const ck = CASAS3[+p.pos] || CASAS3[0]; const car = p.cm && CARROS[p.cm]; return `<button data-pid="${id}" class="${id === S.pid ? 'eu' : ''}"><i style="background:${p.c}">${esc(pri(p.n)[0] || '?')}</i><span><b>${esc(pri(p.n))}${id === S.pid ? ' (você)' : ''}</b><small>${car ? esc(car.nome) : 'a pé'}${p.rel === 'casado' ? ' · casado(a)' : ''}${p.fi ? ` · ${p.fi} filho${p.fi > 1 ? 's' : ''}` : ''}</small></span><em>casa ${ck.n}<small>${Math.floor(ck.idade)} anos</small></em></button>`; }).join('')}</div>
    </div></div></div>`;
  if (soAtualizar && html === ultimoHome2) { posFolha(); return; } ultimoHome2 = html;
  conteudo.innerHTML = html;
  conteudo.querySelectorAll('[data-app]').forEach(x => x.onclick = () => { som('clique'); S.cel = true; abrirApp(x.dataset.app); });
  $('#abrir-cel').onclick = () => { som('clique'); vibrar([10]); abrirCel(); };
  const p = $('#pend'); if (p) p.onclick = () => { S.pendAberto = null; verificarPendente(); };
  $('#dado').onclick = rolar;
  $('#rota4').onclick = () => { som('clique'); rotaAzul(); const b = ateBifurcacao(+eu.pos, eu.rota || {}); if (MB) { if (b && b.passos) MB.centrar(b.casa, .22, true, folhaAlt() / 2); else MB.centrar(+eu.pos, .34, true, folhaAlt() / 2); } };
  $('#busca4').onclick = (ev) => { if (ev.target.closest('[data-app]')) return; som('clique'); buscar(); };
  const al = $('#alca4'); const f4 = $('#folha4'); al.onclick = () => { folhaAberta = !folhaAberta; f4.classList.toggle('aberta', folhaAberta); som('clique'); setTimeout(posFolha, 320); };
  let y0 = null; f4.addEventListener('touchstart', (ev) => { if (f4.querySelector('.f4-mais').scrollTop > 0 && folhaAberta) return; y0 = ev.touches[0].clientY; }, { passive: true });
  f4.addEventListener('touchend', (ev) => { if (y0 == null) return; const dy = ev.changedTouches[0].clientY - y0; y0 = null; if (dy < -40 && !folhaAberta) { folhaAberta = true; f4.classList.add('aberta'); setTimeout(posFolha, 320); } else if (dy > 50 && folhaAberta) { folhaAberta = false; f4.classList.remove('aberta'); setTimeout(posFolha, 320); } });
  conteudo.querySelectorAll('[data-casa]').forEach(b => b.onclick = () => { som('clique'); const n = +b.dataset.casa; MB && MB.centrar(n, .45, true, folhaAlt() / 2); MB && MB.bolha(n, infoCasa4(CASAS3[n]), { cor: (TIPOS3[CASAS3[n].tipo] || {}).cor, ms: 4000, cls: 'grande' }); });
  conteudo.querySelectorAll('.estrada4 [data-pid], .fila4 [data-pid]').forEach(b => b.onclick = (ev) => { ev.stopPropagation(); som('clique'); cartaoJogador(b.dataset.pid); });
  posFolha();
  clearInterval(tRod); if ($('#tempo-vez')) { const tick = () => { const el = $('#tempo-vez'); if (!el) return clearInterval(tRod); const T2 = TV(); const lm = ((S.estado.cfg || {}).timeoutVez || 0) * (T2.jogou ? 2 : 1); const rest = Math.max(0, Math.ceil(((T2.desde || 0) + lm * 1000 - agora()) / 1000)); el.textContent = rest ? `${Math.floor(rest / 60)}:${String(rest % 60).padStart(2, '0')}` : 'tempo esgotado'; el.classList.toggle('fim', rest <= 15); }; tick(); tRod = setInterval(tick, 1000); }
}
function cidTicker(e) { const cid = (e.cidade || [])[0]; return cid ? `<div class="ticker4"><span>📰 ${esc(cid.tit)}: ${esc(cid.txt)}</span></div>` : ''; }
function posFolha() { const mb = $('#mapa-base'); const h = folhaAlt(); if (mb) mb.style.setProperty('--folha', h + 'px'); const tp = $('.topo4'); const vz = $(".vez4"); const th = Math.max(tp ? tp.getBoundingClientRect().bottom : 0, vz ? vz.getBoundingClientRect().bottom : 0) - (tp ? tela.getBoundingClientRect().top : 0); if (MB) MB.dyEu = (h - th) / 2; }
function buscar() {
  const pubs = S.estado.pub; const lst = Object.entries(pubs).filter(([, p]) => p.st === 'ok' && !p.rm);
  sheet(`<div class="busca4-sheet"><input id="q4" placeholder="Número da casa ou nome do colega" autocomplete="off"><div id="res4"></div></div>`, (s) => {
    const q = s.querySelector('#q4'), res = s.querySelector('#res4');
    const pinta = () => { const v = q.value.trim().toLowerCase(); const n = /^\d+$/.test(v) ? +v : null; let h = '';
      if (n != null && CASAS3[n]) { const k = CASAS3[n], tk = TIPOS3[k.tipo] || {}; h += `<button data-c="${n}"><i style="background:${tk.cor}">${n}</i><span><b>Casa ${n} · ${esc(tk.nome)}</b><small>${Math.floor(k.idade)} anos · ${esc((REGIOES[k.regiao] || {}).nome || '')}</small></span></button>`; }
      for (const [id, p] of lst.filter(([, p]) => !v || n != null || p.n.toLowerCase().includes(v)).slice(0, 12)) { const k = CASAS3[+p.pos] || CASAS3[0]; h += `<button data-p="${id}"><i style="background:${p.c}">${esc(pri(p.n)[0])}</i><span><b>${esc(p.n)}</b><small>casa ${k.n} · ${Math.floor(k.idade)} anos</small></span></button>`; }
      for (const [rid, R] of Object.entries(REGIOES).filter(([, R]) => v && n == null && R.nome.toLowerCase().includes(v))) { const k = CASAS3.find(x => x.regiao === rid); if (k) h += `<button data-c="${k.n}"><i style="background:#5f6368">📍</i><span><b>${esc(R.nome)}</b><small>a partir da casa ${k.n}</small></span></button>`; }
      res.innerHTML = h || '<p class="peq">Nada encontrado.</p>';
      res.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { fecharSheet(); const n2 = +b.dataset.c; MB && MB.centrar(n2, .45, true, folhaAlt() / 2); MB && MB.bolha(n2, infoCasa4(CASAS3[n2]), { cor: (TIPOS3[CASAS3[n2].tipo] || {}).cor, ms: 4500, cls: 'grande' }); });
      res.querySelectorAll('[data-p]').forEach(b => b.onclick = () => { fecharSheet(); const p = pubs[b.dataset.p]; MB && MB.centrar(+p.pos, .5, true, folhaAlt() / 2); setTimeout(() => cartaoJogador(b.dataset.p), 600); }); };
    q.oninput = pinta; pinta(); setTimeout(() => q.focus(), 200); });
}
function flashVez() { if (S.tela !== 'home' || $('#d20-4')) return; const o = document.createElement('div'); o.className = 'flashvez4'; o.innerHTML = `<b>SUA VEZ</b><span>${tipoDado() === 'bin' ? 'Dado 0 ou 1' : 'Jogue o D6'}</span>`; tela.appendChild(o); setTimeout(() => o.remove(), 1900);
  if (S.cel || S.app) banner({ ic: '🎲', cor: '#1a73e8', titulo: 'Sua vez!', texto: 'Toque para voltar ao mapa e jogar.', onClick: () => { S.app = null; S.sub = null; fecharCel(); } });
  else if (MB && S.eu) MB.centrar(+S.eu.pos, Math.max(MB.estado.k, .34), true, folhaAlt() / 2); }
