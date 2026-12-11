// ======================= V5: modos de jogo, sala autônoma, telão por modo =======================
function usarModoM(m) { TBm = TABS5[m] || TABS5.vida; TIPOS3 = TBm.TIPOS; CAPITULOS = TBm.CAPITULOS; BIFURCACOES = TBm.BIFURCACOES; FINAL = TBm.FINAL; document.body.dataset.modo = m || 'vida'; }
const modoM = () => (M.estado && M.estado.modo) || 'vida';
const logoM = (id) => { const p = (M.estado && M.estado.pub[id]) || {}; return p.lg ? `/api/foto?c=${M.c}&k=${encodeURIComponent(p.lg)}` : null; };
const obraUrl = (k) => `/api/foto?c=${M.c}&k=${encodeURIComponent(k)}`;
function garantirMapa5() { if (!M.estado) return; const m = modoM(); if (M.mapa && M.mapaModo === m) return; M.mapaModo = m; usarModoM(m); assinM3 = '';
  M.mapa = M.criarMapa(); const f = document.createElement('div'); f.className = 'fila4'; f.id = 'fila4'; $('#mapa').appendChild(f); const t = document.createElement('div'); t.id = 'telao5'; t.className = 'telao5'; $('#mapa').appendChild(t); }
// ---------- criação da sala: modo, série, autônoma ----------
function blocoCriar5() { return `<label>Modo de jogo</label><div class="modos5">${Object.entries(MODOS_JOGO).map(([id, m], i) => `<label class="modo5" style="--mc:${m.cor}"><input type="radio" name="modo5" value="${id}" ${i === 0 ? 'checked' : ''}><b>${m.ic} ${esc(m.nome)}</b><small>${esc(m.sub)}</small></label>`).join('')}</div>
  <div class="g2"><div><label>Série (ajusta textos e dificuldade)</label><select id="serie5"><option value="1">1º ano</option><option value="2" selected>2º ano</option><option value="3">3º ano</option></select></div>
  <div><label>Professor na sala?</label><select id="auto5"><option value="">Com professor (eu conduzo)</option><option value="aula">Autônoma em aula (anda sozinha)</option><option value="livre">Autônoma livre (cada um no seu ritmo)</option></select></div></div>
  <p class="peq">Sala autônoma: começa sozinha quando entrarem 2 alunos, fecha o D20 em 40 s, passa a vez de quem demorar e solta eventos de mercado a cada 5 minutos.</p>`; }
// ---------- aba do modo ----------
const MODO_ABA = { primeiro: 'Galeria e Jobs', dev: 'Dev Life', log: 'Logística', vida: 'Sala' };
function rankingDevM(n = 10) { const ps = Object.entries((M.estado || {}).pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm);
  return { md: [...ps].sort((a, b) => (b[1].sc || 0) - (a[1].sc || 0)).slice(0, n), bt: [...ps].filter(([, p]) => p.val > 0).sort((a, b) => b[1].val - a[1].val).slice(0, n) }; }
function rankingLogM(n = 12) { return Object.entries((M.estado || {}).pub || {}).filter(([, p]) => p.st === 'ok' && !p.rm && p.en).sort((a, b) => (b[1].val || 0) - (a[1].val || 0)).slice(0, n); }
const NIV = ['Estagiário(a)', 'Júnior', 'Pleno', 'Sênior', 'Staff', 'Principal'];
function telaModo5() { const e = M.estado, m = modoM(), cfg = e.cfg || {}; const mk = e.mercado || {};
  let h = `<div class="cx"><h3>${MODOS_JOGO[m].ic} ${esc(MODOS_JOGO[m].nome)} · série ${e.serie || 2}</h3><p class="peq">${esc(MODOS_JOGO[m].sub)}</p>
    <div class="lin"><span>Sala autônoma:</span><select id="auto5m"><option value="" ${!cfg.auto ? 'selected' : ''}>desligada (professor conduz)</option><option value="aula" ${cfg.auto === 'aula' ? 'selected' : ''}>em aula</option><option value="livre" ${cfg.auto === 'livre' ? 'selected' : ''}>livre</option></select></div></div>`;
  if (m === 'primeiro') { const g = e.galeria || [];
    h += `<div class="cx"><h3>Galeria (${g.length})</h3><p class="peq">Dê estrelas: cada estrela vira bônus para o aluno. A galeria aparece no telão.</p><div class="galm5">${g.map(x => `<div class="gm"><img src="${obraUrl(x.chave)}" alt="" loading="lazy"><b>${esc(pri4(x.n))}</b><small>${esc(x.tit)} · nota ${x.nota} · ♥ ${(x.likes || []).length}</small><span>${[1, 2, 3, 4, 5].map(k => `<button class="est5 ${(x.est || 0) >= k ? 'on' : ''}" data-gid="${x.gid}" data-est="${k}">★</button>`).join('')}</span></div>`).join('') || '<p class="peq">Ainda vazia.</p>'}</div></div>`;
    h += `<div class="cx"><h3>Vice Jobs</h3><table class="t5"><tr><th>Aluno</th><th>Trampos</th><th>Ganhos</th></tr>${ativos().map(j => { const p = e.pub[j.id] || {}; return `<tr><td>${esc(j.nome)}</td><td>${p.jf || 0}</td><td>${brl4(p.jg || 0)}</td></tr>`; }).join('')}</table><button class="b" data-dar="2">+2 créditos de trampo para todos</button></div>`; }
  else if (m === 'dev') { const { md, bt } = rankingDevM();
    h += `<div class="cx"><h3>Mercado tech</h3><div class="lin"><span>Hype da IA: <b>${mk.hype ?? 45}</b></span><input type="range" min="0" max="100" value="${mk.hype ?? 45}" id="hype5"></div><p class="peq">Hype alto infla valuations; bolha pode estourar.</p><button class="b" data-ev5>Soltar evento de mercado agora</button> <button class="b" data-carta5>Dilema para todos</button></div>
      <div class="cx"><h3>🏆 Melhor Dev</h3>${md.map(([id, p], i) => `<div class="lin"><b>${i + 1}.</b> ${esc(p.n)} <span class="peq">${NIV[p.nv || 0]} · ${p.xp || 0} XP · rep ${p.rp || 0} · ★${p.os || 0}</span><b style="margin-left:auto">${p.sc || 0}</b></div>`).join('')}</div>
      <div class="cx"><h3>🚀 Big Tech</h3>${bt.map(([id, p], i) => `<div class="lin"><b>${i + 1}.</b> ${esc(p.n)} <span class="peq">${esc(p.su || '')}</span><b style="margin-left:auto">${brl4(p.val)}</b></div>`).join('') || '<p class="peq">Nenhuma startup ainda.</p>'}</div>`; }
  else if (m === 'log') { const r = rankingLogM(40);
    h += `<div class="cx"><h3>Mercado de frete</h3><div class="lin"><span>Diesel: <b>${(mk.diesel || 1).toFixed(2)}×</b></span><input type="range" min="50" max="200" value="${Math.round((mk.diesel || 1) * 100)}" id="diesel5"></div><div class="lin"><span>Demanda: <b>${(mk.demanda || 1).toFixed(2)}×</b></span><input type="range" min="50" max="200" value="${Math.round((mk.demanda || 1) * 100)}" id="dem5"></div><button class="b" data-ev5>Soltar evento de mercado</button> <button class="b" data-carta5>Carta da estrada para todos</button></div>
      <div class="cx"><h3>Ranking das transportadoras</h3>${r.map(([id, p], i) => `<div class="lin rkm5"><b>${i + 1}.</b><i class="lgm5" style="background:${p.lcor}">${logoM(id) ? `<img src="${logoM(id)}" alt="">` : ''}</i><span><b>${esc(p.en)}</b><br><small>${esc(p.n)} · ${p.fr} veíc. · ${p.ct} contratos · ${'★'.repeat(Math.round((p.rp || 0) / 20))}</small></span><b style="margin-left:auto">${brl4(p.val)}</b></div>`).join('') || '<p class="peq">Ninguém criou a empresa ainda.</p>'}</div>`; }
  return h; }
function posModo5(el) {
  const au = el.querySelector('#auto5m'); if (au) au.onchange = () => A({ tipo: 'autonomo', modo: au.value || null });
  el.querySelectorAll('[data-est]').forEach(b => b.onclick = () => A({ tipo: 'avaliarObra', gid: b.dataset.gid, estrelas: +b.dataset.est }));
  el.querySelectorAll('[data-dar]').forEach(b => b.onclick = async () => { for (const j of ativos()) await A({ tipo: 'dar', pid: j.id, creditos: +b.dataset.dar }); toast('Créditos entregues.'); });
  const hy = el.querySelector('#hype5'); if (hy) hy.onchange = () => A({ tipo: 'mercado', hype: +hy.value });
  const di = el.querySelector('#diesel5'); if (di) di.onchange = () => A({ tipo: 'mercado', diesel: +di.value / 100 });
  const de = el.querySelector('#dem5'); if (de) de.onchange = () => A({ tipo: 'mercado', demanda: +de.value / 100 });
  const ev = el.querySelector('[data-ev5]'); if (ev) ev.onclick = () => A({ tipo: 'eventoMundo' });
  const ca = el.querySelector('[data-carta5]'); if (ca) ca.onclick = () => A({ tipo: 'cartaModo', alvo: 'todos' }); }
// ---------- telão por modo (aparece por cima do mapa quando projetando) ----------
let assinTelao = '';
function renderTelao5() { const el = $('#telao5'); if (!el || !M.estado) return; const m = modoM(), e = M.estado; let h = '';
  if (m === 'dev') { const { md, bt } = rankingDevM(5); h = `<div class="tl5 neon"><h4>🏆 MELHOR DEV</h4>${md.map(([id, p], i) => `<p><b>${i + 1}</b> ${esc(pri4(p.n))}<em>${NIV[p.nv || 0]}</em><span>${p.sc || 0}</span></p>`).join('')}<h4>🚀 BIG TECH</h4>${bt.map(([id, p], i) => `<p><b>${i + 1}</b> ${esc(pri4(p.n))}<em>${esc(p.su || '')}</em><span>${brl4(p.val)}</span></p>`).join('') || '<p><em>sem startups</em></p>'}<div class="hype5">hype IA ${(e.mercado || {}).hype ?? 45}</div></div>`; }
  else if (m === 'log') h = `<div class="tl5"><h4>🚚 RANKING</h4>${rankingLogM(6).map(([id, p], i) => `<p><b>${i + 1}</b><i class="lgm5" style="background:${p.lcor}">${logoM(id) ? `<img src="${logoM(id)}" alt="">` : ''}</i>${esc(p.en)}<span>${brl4(p.val)}</span></p>`).join('') || '<p><em>criando empresas…</em></p>'}<div class="hype5">diesel ${((e.mercado || {}).diesel || 1).toFixed(2)}× · demanda ${((e.mercado || {}).demanda || 1).toFixed(2)}×</div></div>`;
  else if (m === 'primeiro') { const g = (e.galeria || []).slice(0, 6); h = g.length ? `<div class="tl5 gal"><h4>🖼 GALERIA</h4><div>${g.map(x => `<figure><img src="${obraUrl(x.chave)}" alt=""><figcaption>${esc(pri4(x.n))}${x.est ? ' ' + '★'.repeat(x.est) : ''}</figcaption></figure>`).join('')}</div></div>` : ''; }
  if (h !== assinTelao) { assinTelao = h; el.innerHTML = h; } }
// tempo no tabuleiro: idade na vida; "ano X · mês Y" na Logística; anos de carreira nos outros
function idadeM(x) { if (modoM() === 'vida') return `${x.idade} anos`; const c = TBm.CASAS[+x.para]; return c ? tempoCasa(TBm, c) : `${x.idade} anos`; }
