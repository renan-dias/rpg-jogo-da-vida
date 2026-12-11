import { LIGACOES } from '../site/js/dados/ligacoes.js';
import { AUDIOS } from '../site/js/dados/audios.js';
import fs from 'fs';
fs.writeFileSync('lista.json', JSON.stringify([
  ...LIGACOES.map(l => ({ id: l.id, voz: l.voz, txt: l.texto, tipo: 'lig' })),
  ...AUDIOS.map(a => ({ id: a.id, voz: a.voz, txt: a.txt, tipo: 'zap' })),
], null, 1));
