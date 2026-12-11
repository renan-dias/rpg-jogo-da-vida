import { writeFileSync } from 'fs';
import { svgMapa2 } from '../../site/js/v2/mapa2.js';
writeFileSync(new URL('./mapa-v2.svg', import.meta.url), svgMapa2({ impressao: true }));
writeFileSync(new URL('../../site/img/mapa-v2.svg', import.meta.url), svgMapa2());
console.log('ok');
