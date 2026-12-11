// Minitarefas do app Trabalho: uma por jogada. Geradas no servidor com números novos a cada vez.
// Cada gerador devolve { t, op: [4 textos], certa }. Acertar sobe o desempenho; errar derruba um pouco.
const R = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const brl = (v) => 'R$ ' + (Math.round(v * 100) / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const embaralhar = (certo, erradas, fmt = (x) => x) => {
  const ops = [certo, ...erradas.filter((e, i, a) => e !== certo && a.indexOf(e) === i)].slice(0, 4);
  for (let k = 1; ops.length < 4 && typeof certo === 'number'; k++) { const x = Math.round(certo * (1 + k * .17) * 100) / 100; if (!ops.includes(x)) ops.push(x); }
  for (let i = ops.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [ops[i], ops[k]] = [ops[k], ops[i]]; }
  return { op: ops.map(fmt), certa: ops.indexOf(certo) };
};
const fixo = (ops) => embaralhar(ops[0], ops.slice(1));
const G = {
  adm: [
    () => { const q = R(3, 9), p = R(40, 180), d = [5, 10, 15][R(0, 2)]; const tot = q * p * (1 - d / 100);
      return { t: `Nota fiscal: ${q} caixas de papel a ${brl(p)} cada, com ${d}% de desconto. Qual o total?`, ...embaralhar(tot, [q * p, q * p * (1 - d / 50), q * p - d], brl) }; },
    () => { const s = R(18, 40) * 100, a = R(2, 6) * 100, b = R(1, 5) * 100, c = R(3, 9) * 100; const fim = s - a - b + c;
      return { t: `Caixa da empresa começou o dia com ${brl(s)}. Pagou ${brl(a)} de luz, ${brl(b)} de frete e recebeu ${brl(c)} de um cliente. Quanto sobrou?`, ...embaralhar(fim, [s - a - b - c, s + a + b + c, s - a + b + c], brl) }; },
    () => { const m = ['março', 'abril', 'maio', 'junho'][R(0, 3)]; return { t: `O boleto do fornecedor vence dia 10 de ${m}. Hoje é dia 12 e ninguém pagou. O que fazer primeiro?`, ...fixo(['Pagar agora com multa e juros e avisar o setor', 'Esperar o próximo mês e pagar junto', 'Jogar o boleto fora', 'Pedir para o estagiário resolver sozinho']) }; },
  ],
  ti: [
    () => { const n = R(3, 7); return { t: `Um laço "para i de 1 até ${n}" soma i a cada volta. Qual o resultado final?`, ...embaralhar(n * (n + 1) / 2, [n * n, n + 1, n * (n - 1) / 2]) }; },
    () => ({ t: 'O cliente diz "o sistema não funciona". Qual a primeira pergunta?', ...fixo(['O que você tentou fazer e qual mensagem apareceu?', 'Você já desligou e ligou de novo?', 'Qual o seu signo?', 'Você comprou o computador onde?']) }),
    () => { const g = R(2, 9) * 50, n = R(3, 8); return { t: `Cada usuário ocupa ${g} MB no servidor. Com ${n} mil usuários, quanto espaço (em GB, 1 GB = 1000 MB)?`, ...embaralhar(g * n, [g * n / 10, g + n, g * n * 10], (x) => x.toLocaleString('pt-BR') + ' GB') }; },
  ],
  saude: [
    () => { const kg = R(40, 90), mg = [2, 5, 10][R(0, 2)]; return { t: `Prescrição: ${mg} mg por kg. A paciente pesa ${kg} kg. Qual a dose total?`, ...embaralhar(kg * mg, [kg + mg, kg * mg / 2, kg * mg * 2], (x) => x + ' mg') }; },
    () => { const h = [6, 8, 12][R(0, 2)]; return { t: `Remédio "de ${h} em ${h} horas". Quantas doses em um dia?`, ...embaralhar(24 / h, [h, 24 / h + 1, 2]) }; },
    () => ({ t: 'Chegam ao mesmo tempo: dor de dente, dor no peito com suor frio, e um corte pequeno no dedo. Quem é atendido primeiro?', ...fixo(['Dor no peito com suor frio', 'Quem chegou primeiro', 'Corte no dedo', 'Dor de dente']) }),
  ],
  industria: [
    () => { const m = R(20, 60), t = [0.5, 1][R(0, 1)]; const ruim = m + t + 0.4; return { t: `A peça deve medir ${m} mm, com tolerância de ±${t} mm. Qual medida reprova?`, ...embaralhar(ruim, [m, m + t - 0.2, m - t + 0.1], (x) => x.toLocaleString('pt-BR') + ' mm') }; },
    () => { const p = R(30, 90), h = 8; return { t: `A linha produz ${p} peças por hora. Num turno de ${h} h com 1 h parada para manutenção, quantas peças?`, ...embaralhar(p * (h - 1), [p * h, p * (h - 2), p + h]) }; },
    () => ({ t: 'Você vai trocar a lâmina da prensa. Qual o primeiro passo?', ...fixo(['Desligar, travar e etiquetar a energia da máquina', 'Pedir para alguém segurar o botão', 'Trocar rápido com ela ligada', 'Usar luva e ir']) }),
  ],
  comercio: [
    () => { const v = R(6, 30) * 50, n = [3, 5, 10][R(0, 2)]; return { t: `Geladeira de ${brl(v)} em ${n}x sem juros. Qual a parcela?`, ...embaralhar(v / n, [v / (n - 1), v * 1.1 / n, v / n + 10], brl) }; },
    () => { const c = R(20, 80), m = [30, 50, 100][R(0, 2)]; return { t: `Produto custa ${brl(c)} para a loja. Com margem de ${m}% sobre o custo, por quanto vender?`, ...embaralhar(c * (1 + m / 100), [c + m, c * m / 100, c * (1 + m / 200)], brl) }; },
    () => ({ t: 'Cliente quer devolver um tênis comprado no site há 5 dias, sem uso. O que diz o Código de Defesa do Consumidor?', ...fixo(['Tem direito de arrependimento em até 7 dias', 'Só troca com defeito', 'Só vale-compra', 'Compra online não tem devolução']) }),
  ],
  educacao: [
    () => { const n = R(28, 40), f = [1 / 4, 1 / 3, 1 / 2][R(0, 2)]; const q = Math.round(n * f); return { t: `Turma de ${n} alunos. ${Math.round(f * 100)}% não entregaram o trabalho. Quantos entregaram?`, ...embaralhar(n - q, [q, n - q + 2, n]) }; },
    () => { const a = R(4, 9), b = R(4, 9), c = R(4, 9); const m = Math.round((a + b + c) / 3 * 10) / 10; return { t: `Notas: ${a}, ${b} e ${c}. Qual a média?`, ...embaralhar(m, [a + b + c, Math.round(m + 1), Math.max(a, b, c)], (x) => String(x).replace('.', ',')) }; },
    () => ({ t: 'Dois alunos brigaram no intervalo por causa de um vídeo. Melhor caminho:', ...fixo(['Separar, ouvir os dois e chamar a coordenação', 'Ignorar, foi no intervalo', 'Postar o vídeo no grupo da escola', 'Dar suspensão na hora']) }),
  ],
  apps: [
    () => { const [a, b, c] = [R(2, 4), R(5, 7), R(8, 11)].sort(() => Math.random() - .5); return { t: `Três entregas: A a ${a} km, B a ${b} km e C a ${c} km. Ganho por km igual. Qual dá mais por minuto se todas levam o mesmo tempo?`, ...embaralhar(['A', 'B', 'C'][[a, b, c].indexOf(Math.max(a, b, c))], ['A', 'B', 'C', 'Tanto faz']) }; },
    () => { const f = R(18, 30) * 10, g = R(6, 9) * 10; return { t: `Faturou ${brl(f)} hoje. Gastou ${brl(g)} de combustível e R$ 15 de lanche. Quanto sobrou de verdade?`, ...embaralhar(f - g - 15, [f, f - g, f - 15], brl) }; },
    () => ({ t: 'O app mudou a tarifa e você ganha menos por corrida. O que ajuda mais?', ...fixo(['Anotar ganhos e custos por hora e escolher horários melhores', 'Rodar 16 horas por dia', 'Aceitar todas as corridas', 'Desligar o app para sempre']) }),
  ],
  creator: [
    () => { const s = R(5, 40) * 1000, t = [2, 3, 5][R(0, 2)]; return { t: `Você tem ${s.toLocaleString('pt-BR')} seguidores e ${t}% interagem. Quantas pessoas interagem?`, ...embaralhar(s * t / 100, [s / t, s * t / 10, t * 100], (x) => Math.round(x).toLocaleString('pt-BR')) }; },
    () => ({ t: 'Uma marca de bet te oferece R$ 3 mil por um vídeo. Seu público tem muito menor de idade.', ...fixo(['Recuso: não é certo e pode dar problema legal', 'Aceito sem avisar que é publi', 'Aceito e posto só nos stories', 'Aceito e peço o dobro']) }),
  ],
  empresa: [
    () => { const f = R(30, 90) * 1000, c = R(40, 70); return { t: `Sua empresa faturou ${brl(f)} no mês e os custos foram ${c}% disso. Qual o lucro?`, ...embaralhar(f * (1 - c / 100), [f * c / 100, f - c, f * (1 - c / 200)], brl) }; },
    () => ({ t: 'Funcionário pediu para trabalhar sem carteira e receber "por fora". O que você responde?', ...fixo(['Não: registro em carteira protege ele e a empresa', 'Pode, é mais barato', 'Pode, mas só no primeiro ano', 'Pago metade por fora']) }),
  ],
};
export const AREAS_TAREFA = Object.keys(G);
export function gerarTarefa(area) { const g = G[area] || G.adm; const t = g[Math.floor(Math.random() * g.length)](); return { ...t, area, op: t.op.map(String) }; }
