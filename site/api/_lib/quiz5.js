// Banco de questões de lógica e lógica de programação (gabarito fica só no servidor).
// nivel 0 = 1º ano / estágio, 1 = júnior, 2 = pleno+, 3 = sênior.
export const QUIZ = [
  { id: 'q1', n: 0, q: 'Na promoção "leve 3, pague 2", quanto custam 7 iogurtes de R$ 3?', op: ['R$ 15', 'R$ 21', 'R$ 14', 'R$ 18'], r: 0 },
  { id: 'q2', n: 0, q: 'Se TODA moto da Vice Log é vermelha e a Tita é uma moto da Vice Log, então:', op: ['A Tita é vermelha', 'A Tita pode ser azul', 'Toda vermelha é da Vice Log', 'Nada se conclui'], r: 0 },
  { id: 'q3', n: 0, q: 'Qual o próximo número: 2, 4, 8, 16, ...', op: ['18', '24', '32', '20'], r: 2 },
  { id: 'q4', n: 0, q: 'Ana chegou antes de Bia. Caio chegou depois de Bia. Quem chegou por último?', op: ['Ana', 'Bia', 'Caio', 'Empate'], r: 2 },
  { id: 'q5', n: 0, q: 'Um robô anda 2 casas para frente, vira à direita, anda 2, vira à direita, anda 2, vira à direita, anda 2. Onde ele termina?', op: ['No ponto de partida', '2 casas à frente', '4 casas à direita', 'Não dá para saber'], r: 0 },
  { id: 'q6', n: 0, q: 'A senha do posto é chamada em ordem. Saiu a 47. Você tem a 52. Quantas pessoas ainda faltam antes de você?', op: ['5', '4', '6', '3'], r: 1 },
  { id: 'q7', n: 0, q: 'Quantos minutos tem 2 horas e meia?', op: ['130', '150', '250', '120'], r: 1 },
  { id: 'q8', n: 0, q: 'Uma regra diz: "SE chover ENTÃO o jogo é no ginásio". Hoje o jogo foi na quadra aberta. Então:', op: ['Choveu', 'Não choveu', 'Pode ter chovido', 'O jogo foi cancelado'], r: 1 },
  { id: 'q9', n: 0, q: 'Na fila, Davi está em 5º lugar contando da frente e em 3º contando de trás. Quantas pessoas há na fila?', op: ['8', '7', '6', '9'], r: 1 },
  { id: 'q10', n: 0, q: 'Livro devolvido com atraso paga R$ 0,50 por dia. Quem atrasou 1 semana e meia (10 dias) paga:', op: ['R$ 3,50', 'R$ 5,00', 'R$ 10,00', 'R$ 0,50'], r: 1 },
  { id: 'q11', n: 0, q: 'Qual figura completa a sequência: ▲ ■ ● ▲ ■ ● ▲ ■ ...', op: ['▲', '■', '●', '◆'], r: 2 },
  { id: 'q12', n: 0, q: 'Um programa faz: x = 5; x = x + 3; x = x * 2. Quanto vale x no fim?', op: ['16', '13', '11', '10'], r: 0 },
  { id: 'q13', n: 1, q: 'Quantas vezes o laço roda?  para i de 1 até 10 de 3 em 3', op: ['3', '4', '10', '9'], r: 1 },
  { id: 'q14', n: 1, q: 'Qual expressão é VERDADEIRA quando idade = 17?', op: ['idade >= 18', 'idade > 16 E idade < 18', 'idade == 18', 'NÃO (idade < 18)'], r: 1 },
  { id: 'q15', n: 1, q: 'lista = [4, 8, 15, 16, 23, 42]. Qual é lista[2] (contando do zero)?', op: ['8', '15', '16', '4'], r: 1 },
  { id: 'q16', n: 1, q: 'O que imprime?  s = 0; para n em [1,2,3,4]: se n % 2 == 0: s = s + n; imprime s', op: ['10', '6', '4', '2'], r: 1 },
  { id: 'q17', n: 1, q: 'Em binário, quanto é 1011?', op: ['11', '13', '9', '1011'], r: 0 },
  { id: 'q18', n: 1, q: 'Uma função chamada 3 vezes leva 2 s em cada. Rodando as 3 em paralelo (sem esperar uma pela outra), o tempo total fica perto de:', op: ['6 s', '2 s', '3 s', '1 s'], r: 1 },
  { id: 'q19', n: 1, q: 'Qual estrutura é melhor para "o primeiro a chegar é o primeiro a ser atendido"?', op: ['Pilha', 'Fila', 'Árvore', 'Conjunto'], r: 1 },
  { id: 'q20', n: 1, q: 'HTTP 404 significa:', op: ['Servidor caiu', 'Recurso não encontrado', 'Sem permissão', 'Tudo certo'], r: 1 },
  { id: 'q21', n: 2, q: 'Busca binária numa lista ORDENADA de 1.000.000 itens faz, no pior caso, cerca de:', op: ['1.000.000 comparações', '500.000', '20', '1.000'], r: 2 },
  { id: 'q22', n: 2, q: 'Um índice no banco de dados geralmente:', op: ['Deixa leituras mais rápidas e escritas um pouco mais lentas', 'Deixa tudo mais lento', 'Apaga duplicados', 'Criptografa a tabela'], r: 0 },
  { id: 'q23', n: 2, q: 'Qual é o problema?  SELECT * FROM usuarios WHERE nome = \'" + entrada + "\'', op: ['Nenhum', 'Injeção de SQL', 'Falta ORDER BY', 'Usa aspas simples'], r: 1 },
  { id: 'q24', n: 2, q: 'Dois serviços disputam o mesmo registro e cada um espera o outro liberar. Isso é:', op: ['Deadlock', 'Cache miss', 'Overflow', 'Debounce'], r: 0 },
  { id: 'q25', n: 2, q: 'Complexidade de dois laços aninhados percorrendo a mesma lista de n itens:', op: ['O(n)', 'O(log n)', 'O(n²)', 'O(1)'], r: 2 },
  { id: 'q26', n: 2, q: 'Seu código gerado por IA passou nos testes, mas você não entendeu uma parte. O mais profissional é:', op: ['Subir direto', 'Entender, revisar e testar o caso estranho antes do merge', 'Apagar os testes', 'Pedir outra IA'], r: 1 },
  { id: 'q27', n: 3, q: 'Em sistemas distribuídos, o teorema CAP diz que, numa partição de rede, você escolhe entre:', op: ['Custo e performance', 'Consistência e disponibilidade', 'Cache e banco', 'CPU e memória'], r: 1 },
  { id: 'q28', n: 3, q: 'Idempotência numa API de pagamento serve para:', op: ['Cobrar mais rápido', 'Repetir a mesma requisição sem cobrar duas vezes', 'Esconder o cartão', 'Aceitar Pix'], r: 1 },
  { id: 'q29', n: 3, q: 'Uma métrica p99 de latência = 900 ms quer dizer:', op: ['A média é 900 ms', '99% das requisições levam até 900 ms', '1% falha', '99 requisições por segundo'], r: 1 },
  { id: 'q30', n: 3, q: 'Feature flag serve principalmente para:', op: ['Ligar/desligar funcionalidade sem novo deploy', 'Trocar a bandeira do país', 'Testar a CPU', 'Comprimir imagens'], r: 0 },
  { id: 'q31', n: 0, q: 'Três amigos dividem uma pizza de R$ 48 e um refri de R$ 12. Quanto cada um paga?', op: ['R$ 20', 'R$ 16', 'R$ 18', 'R$ 24'], r: 0 },
  { id: 'q32', n: 0, q: 'Se hoje é segunda, que dia será daqui a 10 dias?', op: ['Quarta', 'Quinta', 'Sexta', 'Terça'], r: 1 },
];
// sorteia n questões até o nível dado (sem gabarito para o cliente)
export function sortearQuiz(nivel, n = 4, semente = Math.random) {
  const pool = QUIZ.filter(q => q.n <= nivel && q.n >= Math.max(0, nivel - 1)); const out = [];
  const lst = pool.length >= n ? pool : QUIZ.filter(q => q.n <= nivel);
  const cp = [...lst]; while (out.length < n && cp.length) out.push(cp.splice(Math.floor(semente() * cp.length), 1)[0]);
  return out;
}
export const publico = (q) => ({ id: q.id, q: q.q, op: q.op });
export function corrigir(ids, resp) { let ok = 0; const gab = {}; ids.forEach((id, i) => { const q = QUIZ.find(x => x.id === id); if (!q) return; gab[id] = q.r; if (+resp[i] === q.r) ok++; }); return { ok, tot: ids.length, gab }; }
