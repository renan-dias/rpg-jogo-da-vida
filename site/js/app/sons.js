// Sons sintetizados com WebAudio (originais, sem direitos autorais) + vibração
let ctx = null, mestreGain = null;
export const cfg = { volume: +(localStorage.getItem('vol') ?? .8), silencioso: localStorage.getItem('sil') === '1', vibrar: localStorage.getItem('vib') !== '0' };
export function desbloquear() {
  if (!ctx) { ctx = new (window.AudioContext || window.webkitAudioContext)(); mestreGain = ctx.createGain(); mestreGain.connect(ctx.destination); }
  if (ctx.state === 'suspended') ctx.resume();
  aplicarVolume(); return ctx;
}
export function aplicarVolume() { if (mestreGain) mestreGain.gain.value = cfg.silencioso ? 0 : cfg.volume; localStorage.setItem('vol', cfg.volume); localStorage.setItem('sil', cfg.silencioso ? '1' : '0'); localStorage.setItem('vib', cfg.vibrar ? '1' : '0'); }
function nota(f, t0, dur, tipo = 'sine', vol = .3, alvo) {
  const o = ctx.createOscillator(), g = ctx.createGain(); o.type = tipo; o.frequency.setValueAtTime(f, t0);
  g.gain.setValueAtTime(0, t0); g.gain.linearRampToValueAtTime(vol, t0 + .01); g.gain.exponentialRampToValueAtTime(.0008, t0 + dur);
  o.connect(g); g.connect(alvo || mestreGain); o.start(t0); o.stop(t0 + dur + .05); return o;
}
function ruido(t0, dur, vol = .3, freq = 3000, q = 1, tipo = 'bandpass') {
  const b = ctx.createBuffer(1, ctx.sampleRate * dur, ctx.sampleRate), d = b.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / d.length, 2);
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); s.buffer = b; f.type = tipo; f.frequency.value = freq; f.Q.value = q; g.gain.value = vol;
  s.connect(f); f.connect(g); g.connect(mestreGain); s.start(t0);
}
const N = (n) => 440 * Math.pow(2, (n - 69) / 12);
// 11 toques diferentes (um por modelo de aparelho)
const TOQUES = [
 [[76,.15],[79,.15],[84,.3],[79,.15],[84,.45]], [[72,.12],[76,.12],[79,.12],[84,.12],[79,.12],[76,.3]], [[64,.2],[67,.2],[71,.2],[74,.4],[71,.2]],
 [[81,.1],[81,.1],[0,.1],[81,.1],[81,.1],[0,.3]], [[67,.18],[72,.18],[76,.18],[74,.36],[72,.18],[67,.36]], [[60,.15],[64,.15],[67,.15],[72,.3],[67,.15],[72,.45]],
 [[71,.14],[74,.14],[78,.14],[83,.28],[78,.14],[74,.28]], [[69,.12],[73,.12],[76,.12],[81,.12],[76,.12],[73,.12],[69,.3]], [[52,.1],[64,.1],[52,.1],[67,.1],[52,.1],[71,.2],[70,.3]],
 [[76,.25],[74,.25],[66,.5],[68,.5],[73,.25],[71,.25],[62,.5]], [[84,.3],[0,.15],[84,.3],[0,.6]] ];
const TIMBRE = ['sine','triangle','sine','square','triangle','sine','triangle','sine','sawtooth','square','sine'];
let tocando = null;
export function tocarToque(i = 0) {
  if (!ctx) return; pararToque(); const seq = TOQUES[i % TOQUES.length]; const tipo = TIMBRE[i % TIMBRE.length];
  const loop = () => { let t = ctx.currentTime + .05; for (const [n, d] of seq) { if (n) nota(N(n), t, d * .95, tipo, tipo === 'square' || tipo === 'sawtooth' ? .09 : .25); t += d; } return (t - ctx.currentTime) * 1000 + 700; };
  const passo = () => { const ms = loop(); vibrar([400, 200, 400]); tocando = setTimeout(passo, ms); }; passo();
}
export function pararToque() { clearTimeout(tocando); tocando = null; if (navigator.vibrate) navigator.vibrate(0); }
export const VIB = { zap: [60, 60, 60], email: [120], sms: [80, 40, 80], pix: [40, 40, 40, 40, 200], cobranca: [300, 100, 300], push: [70], trinca: [30, 20, 400], preso: [500, 100, 500, 100, 500], conquista: [50, 50, 50, 50, 50, 50, 300], dado: [20, 30, 20, 30, 20, 30, 80], golpe: [200, 100, 200, 100, 200], boot: [200], ligacao: [400, 200, 400] };
export function vibrar(p) {
  if (!cfg.vibrar) return;
  if (navigator.vibrate && /Android/i.test(navigator.userAgent)) { navigator.vibrate(p); return; }
  const el = document.querySelector('.tela'); if (el) { el.classList.remove('tremor'); void el.offsetWidth; el.classList.add('tremor'); setTimeout(() => el.classList.remove('tremor'), 600); }
}
export function som(tipo) {
  if (!ctx) return; const t = ctx.currentTime + .02;
  switch (tipo) {
    case 'passo': nota(N(76), t, .045, 'triangle', .1); break;
    case 'festa': [72, 76, 79, 84].forEach((m, i) => nota(N(m), t + i * .08, .2, 'triangle', .2)); break;
    case 'capitulo': [60, 64, 67].forEach(m => nota(N(m), t, 1.1, 'sine', .12)); nota(N(72), t + .4, 1, 'sine', .14); break;
    case 'zap': nota(N(88), t, .09, 'sine', .3); nota(N(93), t + .1, .14, 'sine', .3); break;
    case 'email': ruido(t, .25, .15, 1800, .7); nota(N(84), t + .2, .35, 'triangle', .25); break;
    case 'sms': nota(N(81), t, .1, 'square', .08); nota(N(81), t + .15, .1, 'square', .08); nota(N(88), t + .3, .2, 'square', .08); break;
    case 'push': nota(N(79), t, .12, 'sine', .25); nota(N(86), t + .1, .25, 'sine', .2); break;
    case 'pix': ruido(t, .08, .25, 6000, 2); nota(N(96), t + .05, .5, 'triangle', .25); nota(N(100), t + .12, .6, 'sine', .2); nota(N(103), t + .2, .7, 'sine', .15); break;
    case 'cobranca': nota(110, t, .25, 'sawtooth', .18); nota(98, t + .3, .35, 'sawtooth', .18); break;
    case 'golpe': for (let k = 0; k < 4; k++) { nota(880, t + k * .25, .12, 'square', .1); nota(660, t + k * .25 + .12, .12, 'square', .1); } break;
    case 'trinca': ruido(t, .05, .6, 5000, 3, 'highpass'); ruido(t + .06, .12, .5, 3500, 2); ruido(t + .2, .35, .35, 2500, 1); nota(1800, t, .08, 'square', .06); break;
    case 'boot': [48, 55, 60, 64, 67].forEach((n, k) => nota(N(n), t + k * .12, 1.6 - k * .1, 'sine', .14)); nota(N(72), t + .7, 1.2, 'triangle', .12); break;
    case 'formatar': nota(N(84), t, .06, 'square', .05); break;
    case 'dado': for (let k = 0; k < 7; k++) ruido(t + k * .07 + Math.random() * .03, .05, .5, 1200 + Math.random() * 1500, 4); nota(N(76), t + .6, .2, 'triangle', .2); break;
    case 'preso': nota(55, t, .8, 'sawtooth', .25); ruido(t, .4, .5, 400, 1, 'lowpass'); nota(82, t + .05, .6, 'square', .1); break;
    case 'conquista': [60, 64, 67, 72, 76, 79, 84].forEach((n, k) => nota(N(n), t + k * .07, .5, 'triangle', .2)); break;
    case 'erro': nota(200, t, .15, 'square', .1); nota(150, t + .15, .25, 'square', .1); break;
    case 'clique': nota(N(100), t, .03, 'sine', .08); break;
    case 'digitando': nota(N(96), t, .03, 'sine', .04); break;
    case 'efeito': nota(N(84), t, .1, 'sine', .15); nota(N(91), t + .08, .2, 'sine', .12); break;
    case 'tictac': nota(N(90), t, .03, 'square', .05); break;
    case 'alarme': for (let k = 0; k < 3; k++) nota(N(93), t + k * .2, .12, 'square', .12); break;
    case 'desliga': nota(N(72), t, .12, 'sine', .2); nota(N(67), t + .14, .12, 'sine', .2); nota(N(60), t + .28, .2, 'sine', .2); break;
  }
  if (VIB[tipo]) vibrar(VIB[tipo]);
}
