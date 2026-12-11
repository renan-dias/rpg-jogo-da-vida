// Redes sociais fictícias: Piado (estilo X) e Flashgram (estilo IG) — tempo real via polling
import { S, UI } from './estado.js';
import { esc, reduzirImagem, fotoUrl } from './api.js';
import { som } from './sons.js';
import { PERFIS, PIADO, FLASH } from '../dados/social.js';

const t0 = Date.now();
const curtidosSim = new Set(JSON.parse(localStorage.getItem('vv-curt') || '[]'));
const salvarCurt = () => localStorage.setItem('vv-curt', JSON.stringify([...curtidosSim]));
const img = (k) => `https://picsum.photos/seed/vice-${k}/600/600`;
const num = (n) => n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace('.', ',') + ' mil' : String(n);
function tempo(ts) { const m = Math.max(0, Math.round((Date.now() - ts) / 60000)); return m < 1 ? 'agora' : m < 60 ? m + ' min' : Math.floor(m / 60) + ' h'; }
function autorInfo(a) {
  if (!a) return { nome: '?', user: '?', cor: '#555', ini: '?' };
  if (a.tipo === 'perfil') { const p = PERFIS[a.perfil] || {}; return { nome: p.nome || a.perfil, user: p.user || a.perfil, cor: p.cor || '#555', ini: p.ini || '?', verif: p.verif }; }
  if (a.tipo === 'jogador') { const p = (S.estado.pub || {})[a.pid] || { n: 'Jogador' }; return { nome: p.n, user: (p.n || '').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 14), cor: p.c || '#555', ini: (p.n || '?').split(' ').map(x => x[0]).slice(0, 2).join(''), foto: p.foto ? fotoUrl(S.c, a.pid, p.foto) : null, pid: a.pid }; }
  return { nome: a.nome || 'Anônimo', user: a.user || 'user', cor: '#0ea5e9', ini: (a.nome || '?')[0] };
}
function posts(app) {
  const reais = [...S.posts.values()].filter(p => p.app === app && !p.apagado).map(p => ({ id: p.id, real: true, au: autorInfo(p.autor), texto: p.texto, imagem: p.imagem, ts: +p.ts, l: (p.curtidas || []).length, r: (p.reposts || []).length, c: (p.comentarios || []).length, curti: (p.curtidas || []).includes(S.pid), repostei: (p.reposts || []).includes(S.pid), coments: p.comentarios || [] }));
  const sims = (app === 'piado' ? PIADO : FLASH).map((p, i) => ({ id: `s-${app}-${i}`, au: { ...autorInfo({ tipo: 'perfil', perfil: p.a }) }, texto: p.t || p.legenda, imagem: p.img ? img(p.img) : null, ts: t0 - p.min * 60000, l: p.l + (curtidosSim.has(`s-${app}-${i}`) ? 1 : 0), r: p.r || 0, c: p.c, curti: curtidosSim.has(`s-${app}-${i}`), fake: p.fake, coments: [] }));
  return [...reais, ...sims].sort((a, b) => b.ts - a.ts);
}
const av = (au, tam = 42) => `<div class="av" style="width:${tam}px;height:${tam}px;background:${au.foto ? `url(${au.foto}) center/cover` : au.cor}">${au.foto ? '' : esc(au.ini)}</div>`;
function botaoSeguir(au) { if (!au.pid || au.pid === S.pid) return ''; const sig = (S.eu.seguindo || []).includes(au.pid); return `<button class="btn ${sig ? 'sec' : ''}" data-seguir="${au.pid}" style="padding:5px 12px;font-size:12px;margin-left:auto">${sig ? 'Seguindo' : 'Seguir'}</button>`; }
function postHTML(p, estilo) {
  const coments = S.abertoComent === p.id ? `<div class="coments">${p.coments.map(c => `<div><b>${esc(c.nome)}</b> ${esc(c.t)}</div>`).join('')}<div style="display:flex;gap:6px;margin-top:6px"><input id="cm-${p.id}" placeholder="Comentar..." style="padding:8px"><button class="btn" data-comentar="${p.id}" style="padding:8px 12px">↑</button></div></div>` : '';
  if (estilo === 'flash') return `<div class="post" style="padding:0 0 10px;border-radius:0"><div class="topo" style="padding:8px 10px">${av(p.au, 34)}<b style="font-size:14px">${esc(p.au.user)}${p.au.verif ? ' ✔️' : ''}</b>${botaoSeguir(p.au)}</div>${p.imagem ? `<img src="${esc(p.imagem)}" loading="lazy" style="border-radius:0">` : `<div style="aspect-ratio:1;display:grid;place-items:center;background:linear-gradient(135deg,${p.au.cor},#000);font-size:22px;padding:30px;text-align:center">${esc(p.texto)}</div>`}
    <div class="acoes-post" style="justify-content:flex-start;gap:14px;padding:6px 10px"><button data-curtir="${p.id}" class="${p.curti ? 'on' : ''}" style="font-size:22px">${p.curti ? '❤️' : '🤍'}</button><button data-coment="${p.id}" style="font-size:22px">💬</button><button style="font-size:22px">📤</button></div>
    <div style="padding:0 12px;font-size:14px"><b>${num(p.l)} curtidas</b><br><b>${esc(p.au.user)}</b> ${esc(p.texto || '')}<div class="peq">${p.c ? `Ver ${p.c} comentários · ` : ''}${tempo(p.ts)}</div>${coments}</div></div>`;
  return `<div class="post vidro"><div class="topo">${av(p.au)}<div style="min-width:0"><b>${esc(p.au.nome)}${p.au.verif ? ' <span style="color:#1d9bf0">✔</span>' : ''}</b><div class="peq">@${esc(p.au.user)} · ${tempo(p.ts)}</div></div>${botaoSeguir(p.au)}</div>
   <div class="txt">${esc(p.texto || '')}${p.fake ? '<span class="fake-tag">⚠️ Leitores adicionaram contexto: informação falsa</span>' : ''}</div>${p.imagem ? `<img src="${esc(p.imagem)}" loading="lazy" style="aspect-ratio:auto;max-height:300px">` : ''}
   <div class="acoes-post"><button data-coment="${p.id}">💬 ${num(p.c)}</button><button data-repost="${p.id}" class="${p.repostei ? 'on' : ''}" style="${p.repostei ? 'color:#22c55e' : ''}">🔁 ${num(p.r)}</button><button data-curtir="${p.id}" class="${p.curti ? 'on' : ''}">${p.curti ? '❤️' : '🤍'} ${num(p.l)}</button><button>📊</button></div>${coments}</div>`;
}
export function renderPiado(cab) {
  if (S.sub === 'novo') return cab('Novo post', '#000c') + `<div class="corpo-app" style="background:#000"><textarea id="txt-post" rows="5" maxlength="280" placeholder="O que está acontecendo em Vice Varginha?"></textarea><div class="peq" style="text-align:right" id="cont">0/280</div><button class="btn bloco" id="publicar" style="background:#1d9bf0;border-radius:30px">Postar</button></div>`;
  const lista = posts('piado');
  return cab('Piado 🐦', '#000c', `<span class="peq">${S.eu.seguidores} seguidores</span>`) + `<div class="corpo-app" style="background:#000"><div class="abas"><button class="on">Para você</button><button>Seguindo</button></div>${lista.map(p => postHTML(p, 'piado')).join('')}</div><button class="btn" id="novo-post" style="position:absolute;right:18px;bottom:${document.querySelector('.navbar.botoes') ? 64 : 34}px;width:60px;height:60px;border-radius:50%;font-size:26px;background:#1d9bf0;z-index:10;padding:0">＋</button>`;
}
function ligarComum(r, app) {
  r.querySelectorAll('[data-curtir]').forEach(b => b.onclick = async () => { const id = b.dataset.curtir; som('clique'); if (id.startsWith('s-')) { curtidosSim.has(id) ? curtidosSim.delete(id) : curtidosSim.add(id); salvarCurt(); UI.render(); return; }
    const p = S.posts.get(+id); if (p) { const arr = p.curtidas || []; p.curtidas = arr.includes(S.pid) ? arr.filter(x => x !== S.pid) : [...arr, S.pid]; UI.render(); } await UI.acao({ tipo: 'curtir', post: +id }).catch(() => {}); });
  r.querySelectorAll('[data-repost]').forEach(b => b.onclick = async () => { const id = b.dataset.repost; if (id.startsWith('s-')) return UI.toast('🔁 Repostado!'); const p = S.posts.get(+id); if (p) { const arr = p.reposts || []; p.reposts = arr.includes(S.pid) ? arr.filter(x => x !== S.pid) : [...arr, S.pid]; UI.render(); } await UI.acao({ tipo: 'repost', post: +id }).catch(() => {}); });
  r.querySelectorAll('[data-coment]').forEach(b => b.onclick = () => { const id = b.dataset.coment; if (id.startsWith('s-')) return UI.toast('Comentários fechados neste post'); S.abertoComent = S.abertoComent === +id ? null : +id; UI.render(); });
  r.querySelectorAll('[data-comentar]').forEach(b => b.onclick = async () => { const id = +b.dataset.comentar; const i = r.querySelector('#cm-' + id); const t = i.value.trim(); if (!t) return; const p = S.posts.get(id); if (p) p.comentarios = [...(p.comentarios || []), { pid: S.pid, nome: S.eu.nome, t }]; i.value = ''; i.blur(); UI.render(); await UI.acao({ tipo: 'comentar', post: id, texto: t }).catch(() => {}); });
  r.querySelectorAll('[data-seguir]').forEach(b => b.onclick = async () => { const pid = b.dataset.seguir; som('clique'); const seg = S.eu.seguindo || (S.eu.seguindo = []); if (seg.includes(pid)) S.eu.seguindo = seg.filter(x => x !== pid); else seg.push(pid); UI.render(); await UI.acao({ tipo: 'seguir', pid }).catch(() => {}); });
}
renderPiado.pos = (r) => {
  ligarComum(r, 'piado');
  const n = r.querySelector('#novo-post'); if (n) n.onclick = () => { S.sub = 'novo'; UI.render(); };
  const t = r.querySelector('#txt-post'); if (t) { t.oninput = () => r.querySelector('#cont').textContent = t.value.length + '/280'; t.focus();
    r.querySelector('#publicar').onclick = async () => { const texto = t.value.trim(); if (!texto) return; r.querySelector('#publicar').disabled = true; try { await UI.acao({ tipo: 'post', app: 'piado', texto }); som('conquista'); UI.toast('🐦 Post publicado!'); S.sub = null; t.blur(); UI.render(); } catch { r.querySelector('#publicar').disabled = false; } }; }
};
export function renderFlash(cab) {
  if (S.sub === 'novo') return cab('Nova publicação', '#000c') + `<div class="corpo-app" style="background:#000"><div style="aspect-ratio:1;border-radius:18px;background:#222 ${S.postarImagem ? `url(${S.postarImagem}) center/cover` : ''};display:grid;place-items:center">${S.postarImagem ? '' : '📷'}</div>
    <div style="display:flex;gap:8px"><label class="btn sec bloco" style="text-align:center">📷 Câmera<input type="file" accept="image/*" capture="environment" id="fl-cam" style="display:none"></label><label class="btn sec bloco" style="text-align:center">🖼️ Galeria<input type="file" accept="image/*" id="fl-gal" style="display:none"></label></div>
    <textarea id="fl-leg" rows="3" maxlength="200" placeholder="Escreva uma legenda..." style="margin-top:10px"></textarea><button class="btn bloco" id="fl-pub" ${S.postarImagem ? '' : 'disabled'}>Compartilhar</button></div>`;
  if (S.sub && S.sub.startsWith('story:')) { const st = stories()[+S.sub.slice(6)]; if (st) return `<div style="position:absolute;inset:0;background:#000"><div style="position:absolute;top:44px;left:10px;right:10px;height:3px;background:#fff4;border-radius:2px;z-index:3"><i style="display:block;height:100%;background:#fff;animation:barraStory 4s linear forwards"></i></div><div style="position:absolute;top:54px;left:12px;display:flex;gap:8px;align-items:center;z-index:3">${av(st.au, 32)}<b>${esc(st.au.user)}</b><span class="peq">${tempo(st.ts || Date.now())}</span></div><img src="${esc(st.img)}" style="width:100%;height:100%;object-fit:cover"><button class="voltar" data-voltar style="position:absolute;top:50px;right:12px;z-index:4">✕</button><style>@keyframes barraStory{from{width:0}to{width:100%}}</style></div>`; }
  const lista = posts('flash'); const sts = stories();
  return cab('<span style="font-family:Pacifico;font-weight:400">Flashgram</span>', '#000c', `<span class="peq">${S.eu.seguidores} seguidores</span>`) + `<div class="corpo-app" style="background:#000;padding:8px 0 90px"><div class="stories" style="padding:0 10px"><button class="story" id="meu-story"><div class="anel" style="background:#555"><div style="background:#333;font-size:26px">＋</div></div>Seu story</button>${sts.map((s, i) => `<button class="story" data-story="${i}"><div class="anel"><div style="background-image:url(${esc(s.au.foto || s.img)})">${''}</div></div>${esc(s.au.user.slice(0, 10))}</button>`).join('')}</div>
   <button class="btn bloco" id="fl-novo" style="margin:0 10px 10px;width:calc(100% - 20px)">📸 Nova publicação</button>${lista.map(p => postHTML(p, 'flash')).join('')}</div>`;
}
function stories() {
  const jog = Object.entries(S.estado.pub || {}).filter(([id, p]) => p.st === 'ok' && p.foto && id !== S.pid).map(([id, p]) => ({ au: autorInfo({ tipo: 'jogador', pid: id }), img: fotoUrl(S.c, id, p.foto) }));
  const fl = [...S.posts.values()].filter(p => p.app === 'flash' && p.imagem && !p.apagado).slice(-5).map(p => ({ au: autorInfo(p.autor), img: p.imagem, ts: +p.ts }));
  return [...fl.reverse(), ...jog, ...FLASH.slice(0, 6).map(p => ({ au: autorInfo({ tipo: 'perfil', perfil: p.a }), img: img(p.img) }))];
}
renderFlash.pos = (r) => {
  ligarComum(r, 'flash');
  const n = r.querySelector('#fl-novo'); if (n) n.onclick = () => { S.sub = 'novo'; UI.render(); };
  const ms = r.querySelector('#meu-story'); if (ms) ms.onclick = () => { S.sub = 'novo'; UI.render(); };
  r.querySelectorAll('[data-story]').forEach(b => b.onclick = () => { S.sub = 'story:' + b.dataset.story; UI.render(); const atual = S.sub; setTimeout(() => { if (S.sub === atual) { const prox = +atual.slice(6) + 1; S.sub = prox < stories().length ? 'story:' + prox : null; UI.render(); } }, 4000); });
  for (const sel of ['#fl-cam', '#fl-gal']) { const i = r.querySelector(sel); if (i) i.onchange = async (e) => { const f = e.target.files[0]; if (!f) return; S.postarImagem = await reduzirImagem(f, 640, .75); S.fotosLocais.unshift(S.postarImagem); UI.render(); }; }
  const pub = r.querySelector('#fl-pub'); if (pub) pub.onclick = async () => { pub.disabled = true; pub.textContent = 'Enviando...'; try { await UI.acao({ tipo: 'post', app: 'flash', texto: r.querySelector('#fl-leg').value.trim(), imagem: S.postarImagem }); som('conquista'); UI.toast('📸 Publicado no Flashgram!'); S.postarImagem = null; S.sub = null; UI.render(); } catch { pub.disabled = false; pub.textContent = 'Compartilhar'; } };
};
