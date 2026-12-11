// Prancheta de desenho compartilhada: trampos de arte do Vice Jobs (1º ano) e logo da empresa no Criador (Logística).
// Traços vetoriais (desfazer e redesenho), paleta, 3 espessuras, borracha. Fundo "papel" ou "caixa" de papelão.
const PALETA = ['#202124', '#ffffff', '#d93025', '#f29900', '#fbbc04', '#188038', '#1a73e8', '#8430ce', '#e91e63', '#795548', '#00acc1', '#9aa0a6'];
export function montarDesenho(el, { fundo = 'papel', lado = 320, cores = PALETA, onMudar = null } = {}) {
  el.classList.add('pranch5', 'f-' + fundo);
  el.innerHTML = `<div class="pr-area"><canvas class="pr-cv" width="${lado * 2}" height="${lado * 2}"></canvas></div>
    <div class="pr-paleta">${cores.map((c, i) => `<button data-c="${c}" class="${i === 0 ? 'on' : ''}" style="--c:${c}" aria-label="cor ${c}"></button>`).join('')}</div>
    <div class="pr-ferr"><button data-w="6" aria-label="fino"><i style="width:6px;height:6px"></i></button><button data-w="14" class="on" aria-label="médio"><i style="width:12px;height:12px"></i></button><button data-w="30" aria-label="grosso"><i style="width:20px;height:20px"></i></button>
    <button data-borr aria-label="borracha">⌫ Borracha</button><button data-desf aria-label="desfazer">↶</button><button data-limpar aria-label="limpar">🗑</button></div>`;
  const cv = el.querySelector('.pr-cv'), g = cv.getContext('2d'); const N = cv.width;
  const tracos = []; let atual = null, cor = cores[0], larg = 14, borr = false; const t0 = Date.now(); let usadas = new Set();
  const pt = (e) => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * N, (e.clientY - r.top) / r.height * N]; };
  const desenharTraco = (t) => { g.save(); g.globalCompositeOperation = t.borr ? 'destination-out' : 'source-over'; g.strokeStyle = t.cor; g.fillStyle = t.cor; g.lineWidth = t.w * 2; g.lineCap = 'round'; g.lineJoin = 'round';
    const p = t.p; if (p.length === 1) { g.beginPath(); g.arc(p[0][0], p[0][1], t.w, 0, 7); g.fill(); g.restore(); return; }
    g.beginPath(); g.moveTo(p[0][0], p[0][1]); for (let i = 1; i < p.length - 1; i++) { const m = [(p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2]; g.quadraticCurveTo(p[i][0], p[i][1], m[0], m[1]); } g.lineTo(p[p.length - 1][0], p[p.length - 1][1]); g.stroke(); g.restore(); };
  const redesenhar = () => { g.clearRect(0, 0, N, N); for (const t of tracos) desenharTraco(t); };
  cv.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); cv.setPointerCapture(e.pointerId); atual = { cor, w: larg, borr, p: [pt(e)] }; tracos.push(atual); if (!borr) usadas.add(cor); desenharTraco(atual); });
  cv.addEventListener('pointermove', (e) => { if (!atual) return; e.preventDefault(); const p = pt(e), u = atual.p[atual.p.length - 1]; if (Math.hypot(p[0] - u[0], p[1] - u[1]) < 3) return; atual.p.push(p); redesenharUlt(); });
  const redesenharUlt = () => { // redesenha só o traço atual por cima (rápido); borracha precisa redesenhar tudo
    if (atual.borr) return redesenhar(); const p = atual.p; const n = p.length; if (n < 2) return; g.save(); g.strokeStyle = atual.cor; g.lineWidth = atual.w * 2; g.lineCap = 'round'; g.beginPath(); g.moveTo(p[n - 2][0], p[n - 2][1]); g.lineTo(p[n - 1][0], p[n - 1][1]); g.stroke(); g.restore(); };
  const soltar = () => { if (atual) { atual = null; redesenhar(); onMudar && onMudar(api.meta()); } };
  cv.addEventListener('pointerup', soltar); cv.addEventListener('pointercancel', soltar); cv.addEventListener('touchmove', (e) => e.preventDefault(), { passive: false });
  el.querySelectorAll('[data-c]').forEach(b => b.onclick = () => { cor = b.dataset.c; borr = false; el.querySelectorAll('[data-c],[data-borr]').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  el.querySelectorAll('[data-w]').forEach(b => b.onclick = () => { larg = +b.dataset.w; el.querySelectorAll('[data-w]').forEach(x => x.classList.remove('on')); b.classList.add('on'); });
  el.querySelector('[data-borr]').onclick = (e) => { borr = true; el.querySelectorAll('[data-c]').forEach(x => x.classList.remove('on')); e.currentTarget.classList.add('on'); };
  el.querySelector('[data-desf]').onclick = () => { tracos.pop(); redesenhar(); onMudar && onMudar(api.meta()); };
  el.querySelector('[data-limpar]').onclick = () => { if (tracos.length && !confirm('Apagar o desenho todo?')) return; tracos.length = 0; usadas = new Set(); redesenhar(); onMudar && onMudar(api.meta()); };
  const api = {
    vazio: () => !tracos.some(t => !t.borr),
    meta: () => ({ tracos: tracos.filter(t => !t.borr).length, cores: usadas.size, seg: Math.round((Date.now() - t0) / 1000) }),
    // exporta: 'jpeg' com fundo branco (obras) ou 'png' transparente (logo)
    exportar: (tipo = 'jpeg', tam = 512) => { const o = document.createElement('canvas'); o.width = o.height = tam; const c = o.getContext('2d'); if (tipo === 'jpeg') { c.fillStyle = '#fff'; c.fillRect(0, 0, tam, tam); } c.drawImage(cv, 0, 0, tam, tam); return tipo === 'png' ? o.toDataURL('image/png') : o.toDataURL('image/jpeg', .85); },
    tracos,
  };
  return api;
}
// envia uma imagem (dataURL) como obra/logo e devolve a chave
export async function enviarImagem(S, dados, tipo = 'obra') {
  const r = await fetch('/api/foto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ c: S.c, t: S.t, dados, tipo }) });
  const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(j.erro || 'Falha ao enviar a imagem'); return j.chave; }
export const imgUrl = (c, chave) => chave ? `/api/foto?c=${c}&k=${encodeURIComponent(chave)}` : null;
// câmera ao vivo (getUserMedia) com alternativa de enviar arquivo; devolve dataURL (JPEG) via onFoto
export function montarCamera(el, { onFoto, lado = 720 } = {}) {
  el.classList.add('cam5');
  el.innerHTML = `<div class="cam-vista"><video playsinline muted autoplay></video><img alt="" hidden><div class="cam-msg">Toque em “Abrir câmera”.</div></div>
    <div class="cam-bts"><button class="btn" data-abrir>📷 Abrir câmera</button><button class="btn" data-clicar hidden>● Tirar foto</button><button class="btn sec" data-refazer hidden>↺ Refazer</button><label class="btn sec">🖼 Enviar arquivo<input type="file" accept="image/*" capture="environment" hidden></label></div>`;
  const v = el.querySelector('video'), img = el.querySelector('img'), msg = el.querySelector('.cam-msg'); let stream = null;
  const parar = () => { if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; };
  const mostrar = (dados) => { img.src = dados; img.hidden = false; v.hidden = true; msg.hidden = true; el.querySelector('[data-clicar]').hidden = true; el.querySelector('[data-refazer]').hidden = false; onFoto && onFoto(dados); };
  const reduzir = (src) => new Promise((ok, falha) => { const im = new Image(); im.onload = () => { const k = Math.min(1, lado / Math.max(im.width, im.height)); const c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); ok(c.toDataURL('image/jpeg', .8)); }; im.onerror = falha; im.src = src; });
  el.querySelector('[data-abrir]').onclick = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { msg.textContent = 'Câmera ao vivo indisponível aqui. Use “Enviar arquivo”.'; return; }
    try { stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment', width: { ideal: 1280 } }, audio: false }); v.srcObject = stream; v.hidden = false; img.hidden = true; msg.hidden = true; el.querySelector('[data-clicar]').hidden = false; el.querySelector('[data-abrir]').hidden = true; }
    catch { msg.textContent = 'Sem permissão para a câmera. Use “Enviar arquivo”.'; } };
  el.querySelector('[data-clicar]').onclick = async () => { const c = document.createElement('canvas'); const k = Math.min(1, lado / Math.max(v.videoWidth, v.videoHeight)); c.width = Math.round(v.videoWidth * k) || 640; c.height = Math.round(v.videoHeight * k) || 480; c.getContext('2d').drawImage(v, 0, 0, c.width, c.height); parar(); mostrar(c.toDataURL('image/jpeg', .8)); };
  el.querySelector('[data-refazer]').onclick = () => { img.hidden = true; el.querySelector('[data-refazer]').hidden = true; el.querySelector('[data-abrir]').hidden = false; el.querySelector('[data-abrir]').click(); };
  el.querySelector('input[type=file]').onchange = async (e) => { const f = e.target.files[0]; if (!f) return; parar(); const u = URL.createObjectURL(f); try { mostrar(await reduzir(u)); } finally { URL.revokeObjectURL(u); } };
  return { parar };
}
