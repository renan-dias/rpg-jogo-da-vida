// Gestos que NÃO saem do jogo: botão/gesto "voltar" do Android e iOS, pull-to-refresh, swipe-back e fechar aba.
// voltar(): função do app que fecha o que estiver aberto (folha, app, mapa). Devolve true se tratou.
export function protegerNavegacao({ voltar, home }) {
  // 1) pilha de histórico: sempre mantém uma entrada "extra" para capturar o voltar
  const marcar = () => { try { history.pushState({ vv: Date.now() }, '', location.href); } catch {} };
  if (!history.state || !history.state.vv) { try { history.replaceState({ vvBase: 1 }, '', location.href); } catch {} marcar(); }
  window.addEventListener('popstate', () => { marcar(); const tratou = voltar(); if (!tratou && home) home(); });
  // 2) confirmação ao fechar/recarregar a aba (no meio do jogo)
  window.addEventListener('beforeunload', (e) => { if (window.__vvSemConfirmar) return; e.preventDefault(); e.returnValue = ''; return ''; });
  // 3) bloqueia pull-to-refresh e "puxar" a página (iOS antigo ignora overscroll-behavior)
  let y0 = 0, x0 = 0;
  document.addEventListener('touchstart', (e) => { if (e.touches.length === 1) { y0 = e.touches[0].clientY; x0 = e.touches[0].clientX; } }, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length > 1) return; // pinça no mapa fica com o mapa
    const t = e.target.closest('[data-rola], .corpo-app, .msgs, .painel, .lista-rola, .rola, textarea, .mapa-vp');
    if (t && t.classList.contains('mapa-vp')) return;
    if (!e.touches[0]) return; const dy = e.touches[0].clientY - y0;
    if (!t) { if (e.cancelable) e.preventDefault(); return; }
    if (t.scrollTop <= 0 && dy > 0 && e.cancelable) e.preventDefault(); // topo + puxando pra baixo = refresh
  }, { passive: false });
  // 4) gestos internos: borda esquerda → voltar; de baixo pra cima na barra → início
  let gx = null, gy = null, borda = false, baixo = false;
  document.addEventListener('touchstart', (e) => { const t = e.touches[0]; if (!t) return; gx = t.clientX; gy = t.clientY; borda = gx < 22; baixo = gy > window.innerHeight - 34; }, { passive: true });
  document.addEventListener('touchend', (e) => { if (gx === null) return; const t = e.changedTouches && e.changedTouches[0]; if (!t) { gx = null; return; } const dx = t.clientX - gx, dy = t.clientY - gy;
    if (borda && dx > 70 && Math.abs(dy) < 60) voltar(); else if (baixo && dy < -50) home && home(); gx = null; }, { passive: true });
  // 5) gesto de pinça na página inteira (zoom do navegador) fica bloqueado fora do mapa
  document.addEventListener('gesturestart', (e) => { if (!e.target.closest('.mapa-vp')) e.preventDefault(); });
  document.addEventListener('dblclick', (e) => { if (!e.target.closest('.mapa-vp')) e.preventDefault(); }, { passive: false });
}
