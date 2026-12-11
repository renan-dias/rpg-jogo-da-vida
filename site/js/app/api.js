// Cliente da API + polling
export async function acao(dados) {
  const r = await fetch('/api/acao', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
  const j = await r.json().catch(() => ({ erro: 'Falha de rede' }));
  if (!r.ok) throw new Error(j.erro || 'Erro ' + r.status);
  return j;
}
export function sincronizar({ c, t, intervalo = 2000, aoReceber, aoErro }) {
  // um único laço de sincronização: agora() antecipa o próximo ciclo sem criar laços paralelos
  const st = { v: -1, s: 0, e: 0, ps: 0, parado: false, falhas: 0, rodando: false, pedido: false, timer: null };
  async function ciclo() {
    if (st.parado) return;
    if (st.rodando) { st.pedido = true; return; }
    clearTimeout(st.timer); st.rodando = true;
    try {
      const r = await fetch(`/api/sync?c=${c}&t=${encodeURIComponent(t)}&v=${st.v}&s=${st.s}&e=${st.e}&ps=${st.ps}`, { cache: 'no-store' });
      const d = await r.json();
      if (!r.ok) throw Object.assign(new Error(d.erro || 'Erro'), { status: r.status });
      st.v = d.v; st.s = d.s ?? st.s;
      if (d.ev && d.ev.length) st.e = Math.max(st.e, ...d.ev.map(x => +x.id));
      if (d.posts && d.posts.length) st.ps = Math.max(st.ps, ...d.posts.map(x => +x.seq));
      st.falhas = 0;
      await aoReceber(d);
    } catch (e) { st.falhas++; aoErro && aoErro(e, st.falhas); if (e.status === 403 || e.status === 404) { st.parado = true; st.rodando = false; return; } }
    st.rodando = false;
    if (st.pedido) { st.pedido = false; return ciclo(); }
    const espera = (document.hidden ? intervalo * 2 : intervalo) * (st.falhas > 2 ? Math.min(5, st.falhas - 1) : 1);
    st.timer = setTimeout(ciclo, espera);
  }
  st.agora = () => ciclo();
  st.parar = () => { st.parado = true; clearTimeout(st.timer); };
  ciclo();
  return st;
}
export const brl = (v) => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
export const esc = (s) => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export const fotoUrl = (c, pid, v) => v ? `/api/foto?c=${c}&k=a-${pid}-${v}` : null;
export const ATRIB = { fel: ['Felicidade', '#f472b6'], sau: ['Saúde', '#4ade80'], est: ['Estudo', '#60a5fa'], rep: ['Reputação', '#facc15'], net: ['Network', '#a78bfa'] };
export function difTexto(dif = {}) {
  const p = []; if (dif.d) p.push(`${dif.d > 0 ? '+' : ''}${brl(dif.d)}`);
  for (const k in ATRIB) if (dif[k]) p.push(`${dif[k] > 0 ? '+' : ''}${dif[k]} ${ATRIB[k][0]}`);
  if (dif.seg) p.push(`${dif.seg > 0 ? '+' : ''}${dif.seg} seguidores`);
  return p.join(' · ');
}
export async function reduzirImagem(arquivo, lado = 256, qual = .8) {
  const url = URL.createObjectURL(arquivo); const img = new Image(); img.src = url; await img.decode();
  const k = Math.min(1, lado / Math.max(img.width, img.height)); const cv = document.createElement('canvas');
  const quadrado = lado <= 300; const w = quadrado ? lado : Math.round(img.width * k), h = quadrado ? lado : Math.round(img.height * k);
  cv.width = w; cv.height = h; const g = cv.getContext('2d');
  if (quadrado) { const m = Math.min(img.width, img.height); g.drawImage(img, (img.width - m) / 2, (img.height - m) / 2, m, m, 0, 0, w, h); } else g.drawImage(img, 0, 0, w, h);
  URL.revokeObjectURL(url); return cv.toDataURL('image/jpeg', qual);
}
