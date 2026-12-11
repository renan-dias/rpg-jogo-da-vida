// Narrativa da v3: cenas de abertura de capítulo, recados dos personagens fixos e o epílogo "aos 65".
// Personagens fixos: mãe, melhor amigo(a), crush, chefe, Seu Lauro (agiota), Dona Cida (mentora).
const pri = (s) => String(s || '').split(' ')[0];
const brl = (v) => (v < 0 ? '-' : '') + 'R$ ' + Math.abs(Math.round(v)).toLocaleString('pt-BR');
const PLANO = { estudo: 'estudar e trabalhar', grana: 'ganhar dinheiro logo', aberto: 'descobrir no caminho' };

// cena que abre cada capítulo (n = 1..6). Recebe o jogador e devolve uma carta.
export function cenaCapitulo(n, j) {
  const id = j.identidade || {}, m = j.memo || {}, mae = pri(id.mae) || 'Sua mãe', amigo = id.amigo || 'seu amigo', crush = id.crush || 'alguém especial';
  const rota = j.rota || {};
  switch (n) {
    case 1: return { tit: 'Capítulo 1 · Dezoito', txt: `Sábado de manhã. ${mae} bate na porta do quarto com um boleto na mão: a conta de luz veio no seu nome pela primeira vez.\n\n"Dezoito anos. E agora, vai fazer o quê da vida?"`,
      op: [{ t: 'Estudar e trabalhar, nem que seja de bico', r: `${mae} sorriu e deixou o boleto na mesa.`, x3: { memo: 'plano=estudo' }, p: { pla: 1 } },
           { t: 'Ganhar dinheiro logo, o resto eu vejo', r: '"Dinheiro rápido costuma ir embora rápido", ela disse, e foi fazer café.', x3: { memo: 'plano=grana' }, p: { emp: 1 } },
           { t: 'Não sei ainda. E tudo bem', r: '"Tudo bem mesmo. Mas a conta de luz vence dia 10."', x3: { memo: 'plano=aberto' }, p: { cau: 1 } }] };
    case 2: return rota.f1 === 0
      ? { tit: 'Capítulo 2 · Primeiros passos', txt: `Primeira semana de aula. O ônibus até o campus leva 50 minutos e você já decorou a cara de todo mundo que dorme encostado na janela.\n\n${amigo} mandou foto do crachá novo do supermercado: "olha eu de CLT kkkk". Por um segundo, você pensa se fez a escolha certa.`,
          op: [{ t: 'Faço a faculdade valer: grupo de estudo e estágio', r: 'Dois meses depois, já tinha uma turma e uma rotina.', ef: { est: 4, net: 2 }, x3: { memo: 'foco=estudo' } }, { t: 'Arrumo um bico no fim de semana', r: 'Cansa. Mas o lanche da cantina agora é por sua conta.', ef: { sau: -2 }, d: 300, x3: { memo: 'foco=bico' } }] }
      : { tit: 'Capítulo 2 · Primeiros passos', txt: `Primeiro crachá. Seu nome escrito errado, mas é seu. O primeiro holerite tem uma palavra que você nunca tinha prestado atenção: "descontos".\n\n${amigo} entrou na faculdade e posta foto da biblioteca. Você posta foto do almoço no refeitório.`,
          op: [{ t: 'Separo uma parte do salário todo mês', r: 'Pouco, mas todo mês. O hábito vale mais que o valor.', x: { aporte: 100 }, x3: { memo: 'foco=guardar' }, c: 'reserva' }, { t: 'Primeiro salário é para curtir', r: 'Tênis novo, rodízio de pizza, e a conta zerou dia 20.', ef: { fel: 6 }, d: -400, x3: { memo: 'foco=curtir' } }] };
    case 3: return { tit: 'Capítulo 3 · Gente grande', txt: `Vinte e dois anos. A fatura do cartão chega com seu nome completo e você lê até o fim pela primeira vez.\n\n${mae} liga no domingo: "Lembra que aos 18 você disse que ia ${PLANO[m.plano] || 'se virar'}? Como está indo?"`,
      op: [{ t: 'Conto a verdade, inclusive o que deu errado', r: '"Ninguém acerta tudo. O importante é não mentir para si mesmo."', ef: { fel: 3 }, x3: { memo: 'sincero=1' } }, { t: 'Digo que está tudo ótimo', r: 'Ela acreditou. Ou fingiu.', ef: { fel: -1 } }] };
    case 4: return { tit: 'Capítulo 4 · Coração e conta bancária', txt: `${rota.f2 === 0 ? 'A cidade grande ensinou a andar rápido e a desconfiar de ligação de número desconhecido.' : 'O interior ensinou que todo mundo sabe da sua vida, mas também que sempre tem alguém para ajudar.'} Trinta e três anos.\n\n${j.relacao === 'solteiro' ? `${crush} curtiu uma foto sua de 2019. Coincidência?` : 'Em casa, a conversa da semana é: "e se a gente tivesse um filho?"'}\n\nA estrada vai se dividir de novo logo ali.`,
      op: [{ t: 'Quero construir família', r: 'Você já sabe qual caminho quer pegar.', x3: { memo: 'quer=familia' }, ef: { fel: 2 } }, { t: 'Quero liberdade para viajar e arriscar', r: 'O mundo é grande e o boleto também.', x3: { memo: 'quer=solo' }, ef: { fel: 2 } }] };
    case 5: return { tit: 'Capítulo 5 · Meio do caminho', txt: `Quarenta e dois anos. O joelho estala na escada e o médico fala "na sua idade" pela primeira vez.\n\n${m.mentora ? 'Dona Cida, a antiga professora, mandou um áudio: "Tá na hora de você ser o mentor de alguém."' : m.agiota ? 'Você passa em frente ao bar do Seu Lauro e ele acena: "sumiu, hein? Precisando, já sabe."' : `${amigo} manda mensagem: "cara, metade da vida já foi. Tá feliz?"`}`,
      op: [{ t: 'Paro e faço as contas da aposentadoria', r: 'Pela primeira vez você abriu o extrato do INSS. Assustou um pouco.', ef: { est: 3 }, x3: { memo: 'olhouINSS=1' }, c: 'inss' }, { t: 'Vivo um dia de cada vez', r: 'Funciona até o dia em que não funciona.', ef: { fel: 2 } }] };
    case 6: return { tit: 'Capítulo 6 · A reta final', txt: `Cinquenta e quatro anos. ${j.filhos ? `${(j.filhosNomes || [])[0] || 'Seu filho'} já paga as próprias contas (às vezes).` : 'A casa é silenciosa e só sua.'} No trabalho, os mais novos te chamam de "senhor(a)".\n\nVocê tem ${Math.round((j.inssMeses || 0) / 12)} anos de contribuição no INSS. Para aposentar por idade são 15 anos para mulheres e 20 para homens (regra simplificada do jogo: 15).`,
      op: [{ t: 'Pago o INSS como autônomo para completar', r: 'Carnê do INSS todo mês: 11% do salário mínimo.', x3: { inssVoluntario: 1 }, c: 'inss' }, { t: 'Aposto tudo nos meus investimentos', r: 'Sem INSS, a renda de velhice depende só do que você guardou.', p: { ris: 1 } }, { t: 'Vou trabalhar enquanto aguentar', r: 'Muita gente faz isso. Nem todo mundo consegue.', ef: { sau: -2 } }] };
  }
  return null;
}
// recados soltos dos personagens fixos (o diretor manda às vezes, de acordo com o que o jogador viveu)
export function recadoNPC(j) {
  const id = j.identidade || {}, m = j.memo || {}, cap = j.cap || 1, ops = [];
  ops.push(['mae', id.mae, cap <= 3 ? 'já comeu hoje? come direito, viu' : 'domingo tem almoço aqui, traz um refrigerante']);
  ops.push(['amigo', id.amigo, cap <= 2 ? 'bora jogar bola sexta? só não chama o Thiago' : 'lembra da gente no Industrial? que saudade daquele tempo']);
  if (id.crush && j.relacao === 'solteiro' && cap <= 4) ops.push(['crush', id.crush, 'vi uma música hoje e lembrei de vc']);
  if (m.agiota) ops.push(['agiota', 'Seu Lauro', j.dividas && j.dividas.some(d => /Lauro/.test(d.nome)) ? 'a parcela vence sexta. não me faz ir aí.' : 'tô com dinheiro parado aqui, se precisar...']);
  if (m.mentora) ops.push(['mentora', 'Dona Cida', cap <= 3 ? 'li sobre um curso gratuito de gestão, te mandei o link' : 'tenho orgulho de você, sabia?']);
  if (j.emprego && j.emprego.chefe) ops.push(['chefe', j.emprego.chefe, (j.emprego.desemp || 50) >= 60 ? 'bom trabalho essa semana' : 'precisamos conversar sobre as entregas']);
  if (j.filhos) ops.push(['filho', (j.filhosNomes || [])[0] || 'Filho(a)', cap >= 5 ? 'pai/mãe, me empresta o carro sábado?' : 'tirei 9 em matemática!!!']);
  const [papel, nome, txt] = ops[Math.floor(Math.random() * ops.length)];
  return { papel, nome: nome || 'Contato', txt };
}
// epílogo: onde você estava aos 65
export function epilogo(j, extra = {}) {
  const P = extra.patrimonio || 0, apos = extra.aposentadoria || 0, nome = pri(j.nome), par = [], selos = [];
  const anosInss = Math.round((j.inssMeses || 0) / 12);
  const melhor = extra.melhorAmigo, carreira = extra.carreira;
  let tit;
  if (P >= 400000 && (j.relacao !== 'solteiro' || j.filhos)) tit = 'Casa cheia e conta tranquila';
  else if (P >= 400000) tit = 'Tranquilidade com silêncio';
  else if (P >= 80000) tit = 'Chegou inteiro(a)';
  else if (P >= 0) tit = 'Ainda na luta';
  else tit = 'Os boletos chegaram junto';
  par.push(`${j.nome}, 65 anos. ${j.moradia === 'financiado' ? 'Mora no apartamento que levou anos para quitar' : j.moradia === 'pais' ? 'Mora na casa que era da família' : 'Mora de aluguel'}${j.rota && j.rota.f2 === 1 ? ', no interior, onde todo mundo cumprimenta na rua' : j.rota && j.rota.f2 === 0 ? ', na parte da cidade que nunca dorme' : ''}.`);
  if (carreira) par.push(`Na carreira, chegou a ${carreira}.${j.empresaFoi ? ` Teve a própria empresa, ${j.empresaFoi}.` : ''}${j.concursado ? ' Passou num concurso e teve estabilidade.' : ''}`);
  if (apos > 0) par.push(`Contribuiu ${anosInss} anos para o INSS e se aposenta com cerca de ${brl(apos)} por mês.`);
  else par.push(`Contribuiu só ${anosInss} anos para o INSS: não tem aposentadoria por idade. A renda agora depende do que guardou (${brl(Math.max(0, P))} de patrimônio) e de continuar trabalhando.`);
  if (j.filhos) par.push(`${j.filhos === 1 ? 'Um filho' : j.filhos + ' filhos'}${(j.filhosNomes || []).length ? ` (${j.filhosNomes.join(', ')})` : ''}.${j.relacao === 'casado' ? ' Casamento de longa data.' : ''}`);
  else if (j.relacao === 'casado') par.push('Casou e escolheu não ter filhos.');
  if (melhor) par.push(`Da turma do Industrial, quem ficou por perto foi ${melhor.n}. ${melhor.rel >= 40 ? 'Ainda se falam toda semana.' : 'Se falam nos aniversários.'}`);
  if ((extra.presentesDados || 0) > 0) par.push(`Ao longo da vida deu ${brl(extra.presentesDados)} em presentes para a turma e recebeu ${brl(extra.presentesRecebidos || 0)}.`);
  if (j.golpes && j.golpes.caiu) par.push(`Caiu em ${j.golpes.caiu} golpe(s). ${j.golpes.evitou ? `Mas evitou outros ${j.golpes.evitou}.` : ''}`); else if (j.golpes && j.golpes.evitou) { par.push(`Nunca caiu em golpe: desconfiou ${j.golpes.evitou} vez(es) e acertou.`); selos.push('Desconfiado(a) profissional'); }
  if (j.negativado) par.push('Chegou aos 65 com o nome sujo. Dá para limpar, mas custa caro.');
  if (P >= 400000) selos.push('Patrimônio sólido'); if (apos > 0) selos.push('Aposentado(a) pelo INSS'); if (j.filhos >= 2) selos.push('Família grande'); if ((extra.presentesDados || 0) >= 1000) selos.push('Mão aberta');
  if (melhor && melhor.rel >= 50) selos.push('Amizade de uma vida'); if (j.empresaFoi) selos.push('Empreendedor(a)'); if ((j.decisoes || []).length > 40) selos.push('Viveu de tudo');
  const frase = P < 0 ? `${nome} olha para trás e sabe exatamente quais escolhas mudaria.` : j.attr && j.attr.fel >= 60 ? `${nome} olha para trás e sorri. Não foi perfeito, mas foi do seu jeito.` : `${nome} olha para trás e pensa: dava para ter vivido mais leve.`;
  par.push(frase);
  return { tit, par, selos, P: Math.round(P), apos: Math.round(apos), anosInss };
}
