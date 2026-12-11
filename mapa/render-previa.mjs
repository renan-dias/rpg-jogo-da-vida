import fs from 'fs'; import { svgMapa } from './arte.mjs';
fs.writeFileSync('mapa-completo.svg', svgMapa());
