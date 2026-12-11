// Conteúdo pré-gerado do celular, coerente com o arquétipo (roda no navegador do aluno).
import { rng, ARQUETIPOS } from './personagens.js';
const FIG = ['😂','🥹','🙏','😎','🤡','💀','🫠','😭','🐸','🔥','👀','🤑','🥳','😤','🫶'];
export function conteudoCelular(j) {
  const r = rng(j.id + 'cel'); const id = j.identidade; const arq = ARQUETIPOS.find(a => a.id === j.arquetipo);
  const nome = (j.nome || 'Você').split(' ')[0];
  const mae = id.mae.split(' ')[0] + (id.mae.split(' ')[1] && id.mae.split(' ')[1].length < 8 ? ' ' + id.mae.split(' ')[1] : '');
  const pai = id.pai === 'Não declarado' ? null : id.pai.split(' ')[0];
  const fig = () => ({ sticker: FIG[Math.floor(r() * FIG.length)] });
  const h = (base) => { const m = Math.floor(r() * 59); return `${String(base).padStart(2,'0')}:${String(m).padStart(2,'0')}`; };
  const T = (de, txt, hora, extra = {}) => ({ de, txt, hora, ...extra });
  const A = (de, audio, hora) => ({ de, audio, hora });
  const S = (de, hora) => ({ de, ...fig(), hora });
  const chats = [];
  // Mãe
  const maeMsgs = [
    T('ela', `${nome}, vc vai almoçar em casa?`, 'ontem 11:42'), T('eu', 'vou sim mãe', 'ontem 11:50'), T('ela', 'fiz feijão tropeiro 😋', 'ontem 11:51'),
    A('ela', 'A01', 'ontem 12:05'), T('eu', 'kkkk ja to chegando', 'ontem 12:07'),
    A('ela', j.arquetipo === 'marmita' ? 'A47' : 'A03', h(7)), T('ela', 'Deus abençoe seu dia meu amor ❤️🙏', h(7)),
  ];
  if (j.arquetipo === 'entregador') maeMsgs.push(T('ela', 'filho cuidado com essa moto na chuva viu', h(8)), T('eu', 'pode deixar mãe, to de capa', h(8)));
  if (j.arquetipo === 'paijovem') maeMsgs.push(T('ela', 'o Theo comeu tudo e dormiu 😍 pode ir tranquilo(a)', h(8)), S('eu', h(8)));
  chats.push({ id: 'mae', nome: 'Mãe ❤️', papel: 'mae', fixado: true, msgs: maeMsgs });
  if (pai) chats.push({ id: 'pai', nome: `Pai`, papel: 'pai', msgs: [
    T('ele', 'Bom dia', 'ontem 06:02'), T('ele', '👍', 'ontem 06:02'), A('ele', pick(r, ['A06','A08','A48']), h(6)),
    T('eu', 'valeu pai 👊', h(7)), A('ele', 'A07', h(7)), T('eu', 'kkkkkkk', h(7)) ] });
  // Grupo da família
  chats.push({ id: 'familia', nome: `Família ${id.sobrenome} 🏠`, papel: 'familia', grupo: true, membros: ['Vó Lurdinha','Tia Neide','Tio Zé', mae, id.irmao], msgs: [
    A('Vó Lurdinha', 'A36', 'ontem 05:48'), T('Tia Neide', 'Bom diaaa família abençoada 🌻🌻🌻', 'ontem 06:15'),
    T('Tio Zé', '*URGENTE* compartilhem!!! a partir de segunda o pix vai ser taxado em 10% 😡😡 repassem', 'ontem 09:31', { encaminhada: true }),
    A(id.irmao, 'A39', 'ontem 09:40'), T('Tio Zé', 'ué eu recebi de um amigo', 'ontem 09:44'), S('Tia Neide', 'ontem 09:45'),
    A('Vó Lurdinha', pick(r, ['A10','A55','A11']), h(8)), A(mae, 'A38', h(9)), T(mae, `${nome} não esquece do domingo hein`, h(9)) ] });
  // Melhor amigo(a)
  const ami = r() < .5 ? id.amigo : id.amiga;
  chats.push({ id: 'amigo', nome: ami, papel: id.amigo === ami ? 'amigo' : 'amiga', msgs: [
    T('ele', 'mn', 'ontem 22:10'), T('ele', 'vc viu o q aconteceu no intervalo hj?? 😭😭', 'ontem 22:10'), T('eu', 'nao?? fala', 'ontem 22:12'),
    T('ele', 'pera q é mt longo, vou mandar audio', 'ontem 22:12'), A('ele', id.amigo === ami ? pick(r, ['A14','A15','A17']) : pick(r, ['A18','A20','A21']), 'ontem 22:13'),
    T('eu', 'KKKKKKKKKKK mentiraaa', 'ontem 22:15'), S('eu', 'ontem 22:15'), S('ele', 'ontem 22:16'),
    T('ele', 'e aí, nervoso(a) pra entrevista na Horizonte?', h(7)), T('eu', 'demais 😬', h(7)), T('ele', 'vai dar bom, confia 🙏🔥', h(7)) ] });
  // Turma
  chats.push({ id: 'turma', nome: '3º Técnico 💻 Industrial', papel: 'turma', grupo: true, membros: ['Prof. Renan', id.amigo, id.amiga, 'Lucas', 'Ketlyn', 'Davi'], msgs: [
    T('Ketlyn', 'gente alguém fez o relatório de PPE?', 'ontem 19:02'), T('Davi', 'q relatório 💀', 'ontem 19:03'), S('Lucas', 'ontem 19:03'),
    A('Prof. Renan', 'A45', 'ontem 19:30'), T(id.amiga, 'prof é pra entregar impresso?', 'ontem 19:31'),
    T('Prof. Renan', 'Pode ser impresso ou no Moodle. Capricha que vale ponto na entrevista de amanhã 😉', 'ontem 19:40'),
    T('Lucas', 'entrevista de verdade?? 😳', 'ontem 19:41'), T('Davi', 'tô fora kkkkk', 'ontem 19:41') ] });
  if (id.crush) chats.push({ id: 'crush', nome: id.crush + ' 👀', papel: 'crush', msgs: [
    T('ele', 'oii', 'ontem 21:03'), T('eu', 'oii td bem?', 'ontem 21:20'), T('ele', 'tudo e vc?', 'ontem 21:20'),
    A('ele', pick(r, ['A22','A23','A53']), 'ontem 21:25'), T('eu', 'simmm bora 😅', 'ontem 21:31'), S('ele', 'ontem 21:31') ] });
  // Específicos do arquétipo
  const ESP = {
    entregador: { id:'corre', nome:'Corre Entregas · Suporte', msgs:[T('ele','Olá! Seu repasse semanal de R$ 412,60 foi processado. Taxa da plataforma: R$ 61,90.','ontem 08:00'),T('eu','pq a taxa aumentou??','ontem 08:12'),T('ele','Olá! Sou o assistente virtual 🤖 Escolha uma opção: 1-Repasses 2-Cadastro 3-Falar com atendente','ontem 08:12'),T('eu','3','ontem 08:13'),T('ele','Todos os atendentes estão ocupados. Tente mais tarde.','ontem 08:13'),S('eu','ontem 08:14')] },
    influencer: { id:'bela', nome:'Bela Vice ✨ (collab)', msgs:[T('ele','amg bora fazer collab? 💅 vc posta no seu e eu no meu','ontem 15:10'),A('ele','A24','ontem 15:11'),T('eu','bora!! qual dia?','ontem 15:30'),T('ele','sábado na Praia do Farol 🏖️ leva o ring light','ontem 15:31')] },
    gamer: { id:'clã', nome:'Clã Vice Esports 🎮', grupo:true, membros:['xX_Davi_Xx','Ryan','Kauã'], msgs:[T('Ryan','treino hj 21h quem n vier é banido 😤','ontem 18:00'),T('xX_Davi_Xx','meu pc ta esquentando dms, conserta pra mim?','ontem 18:05'),T('eu','cobro 50 e limpo tudo','ontem 18:06'),T('xX_Davi_Xx','fechou 🤝','ontem 18:06'),A('Kauã','A14','ontem 18:20')] },
    paijovem: { id:'creche', nome:'Creche Pingo de Gente 🧸', msgs:[T('ele','Bom dia, família! Lembrando que amanhã é dia do brinquedo 🧸 e a mensalidade vence dia 10 (R$ 280).','ontem 07:30'),T('eu','Bom dia, obrigado(a)! O Theo vai levar o dinossauro 🦖','ontem 07:45'),T('ele','😍 Ele ama esse dinossauro!','ontem 07:46')] },
    primeiro: { id:'bolsa', nome:'Faculdade Vice Tech · Bolsas', msgs:[T('ele','Prezado(a) aluno(a), sua bolsa de 70% foi renovada. Lembre-se: frequência mínima de 75%.','ontem 10:00'),T('eu','Obrigado(a)!! 🙏🙏','ontem 10:05')] },
    marmita: { id:'clientes', nome:'Clientes Marmita 🍱', grupo:true, membros:['Dona Lourdes','Rafa Academia','Seu Tadeu'], msgs:[T('eu','*CARDÁPIO DE SEGUNDA* 🍱\nFrango grelhado + arroz integral + legumes — R$ 22\nEscondidinho fit — R$ 25\nPeça até 10h!','ontem 07:00'),A('Dona Lourdes','A33','ontem 07:22'),T('Rafa Academia','me vê 5 de frango 💪','ontem 07:40'),A('Seu Tadeu','A34','ontem 08:01'),T('eu','anotado!! ✅','ontem 08:05')] },
    herdeiro: { id:'padaria', nome:'Padaria Pão de Ouro 🥖', grupo:true, membros:[pai || 'Pai','Seu Geraldo (padeiro)'], msgs:[T(pai || 'Pai','Filho(a), amanhã preciso de você no caixa às 6h','ontem 20:00'),T('eu','pai amanhã tenho a entrevista 😬','ontem 20:10'),T(pai || 'Pai','Entrevista? Pra quê, se a padaria vai ser sua?','ontem 20:11'),T('eu','...','ontem 20:30')] },
    atleta: { id:'fisio', nome:'Dra. Carla Fisio', msgs:[T('ele','Oi! Como está o joelho? Não esquece dos exercícios 3x ao dia.','ontem 09:00'),T('eu','tá melhorando 🙏 mas ainda dói na escada','ontem 09:30'),T('ele','Normal. Sessão sexta 15h, ok?','ontem 09:31')] },
    estagiario: { id:'banco', nome:'Equipe Agência 0423 🏦', grupo:true, membros:['Gerente Cláudia','Pedro (estagiário)'], msgs:[T('Gerente Cláudia','Pessoal, meta de abertura de contas: faltam 12 pro fim do mês!','ontem 17:00'),T('Pedro (estagiário)','bora 💪','ontem 17:01'),A('Gerente Cláudia','A25','ontem 17:05')] },
    artista: { id:'tattoo', nome:'Clientes Tattoo 🖋️', grupo:false, msgs:[T('ele','oi vi seu trampo no flash, quanto fica uma rosa fineline no braço?','ontem 14:00'),T('eu','oi! a partir de 250, me manda a referência 🌹','ontem 14:10'),T('ele','fechou, sábado pode?','ontem 14:11')] },
    concurseiro: { id:'grupoestudo', nome:'Rumo à Prefeitura 📚', grupo:true, membros:['Ana','Paulo','Juliana'], msgs:[T('Ana','saiu o edital!!! 🚨🚨','ontem 13:00'),T('Paulo','taxa de 75 reais 💸','ontem 13:02'),T('eu','bora estudar juntos sábado?','ontem 13:10'),S('Juliana','ontem 13:11')] },
    cafe: { id:'sitio', nome:'Sítio Boa Vista ☕', grupo:true, membros:[pai || 'Pai','Seu Zé (meeiro)'], msgs:[T(pai || 'Pai','Previsão de geada pra semana que vem. Reza aí.','ontem 18:00'),A(pai || 'Pai','A09','ontem 18:02'),T('eu','pai, já pensou em vender café especial online?','ontem 18:30'),T(pai || 'Pai','Isso é coisa de internet. Vem colher que é melhor.','ontem 18:40')] },
  };
  if (ESP[j.arquetipo]) chats.splice(1, 0, { papel: 'trabalho', ...ESP[j.arquetipo] });
  // Notas
  const notas = [
    { t: 'Metas 2026 ✨', c: `1. Passar na entrevista da Horizonte\n2. Juntar R$ 1.000 de reserva\n3. ${arq.sonho}\n4. Ler 1 livro por mês (kkk)` },
    { t: 'Lista mercado', c: 'arroz\nfeijão\nóleo\nmiojo (muitos)\npão\ncafé ☕\nsabão' },
    { t: 'Gastos do mês', c: `Saldo: R$ ${j.saldo ?? ''}\nCelular: 49,90\nÔnibus: 120,00\nLanche: 80,00 (diminuir!!)\nNetflox: 29,90` },
    { t: 'Perguntas de entrevista', c: '- Fale sobre você\n- Por que quer trabalhar aqui?\n- Qual seu ponto fraco?\n- Onde se vê em 5 anos?\n- Pretensão salarial?' },
  ];
  // E-mails iniciais
  const emails = [
    { pasta: 'entrada', de: 'gov.vc <naoresponda@gov.vc>', titulo: 'Sua conta gov.vc foi criada — nível Prata', texto: `Olá, ${j.nome}!\n\nSua conta gov.vc foi criada com sucesso. Com ela você acessa a Carteira Digital, a CTPS Digital e serviços públicos.\n\nNunca compartilhe sua senha.\n\nEquipe gov.vc`, hora: 'ontem' },
    { pasta: 'entrada', de: 'Faculdade Vice Tech <contato@vicetech.edu.vc>', titulo: 'Vestibular Social: inscrições até sexta', texto: 'Bolsas de até 100% para estudantes de escola pública. Inscreva-se!', hora: 'ontem' },
    { pasta: 'spam', de: 'GANHE DINHEIRO 💰 <promo@ganhe-ja.click>', titulo: 'Você foi selecionado para ganhar R$ 5.000!!!', texto: 'Clique aqui para resgatar seu prêmio agora mesmo!!! Oferta válida por 10 minutos!!!', hora: 'ontem', golpeAntigo: true },
    { pasta: 'spam', de: 'Loja Vice Outlet <ofertas@viceoutlet.com.vc>', titulo: '70% OFF em tênis só hoje 🔥', texto: 'Aproveite as ofertas da semana.', hora: '2 dias' },
  ];
  const sms = [
    { de: 'Tchau Telecom', texto: 'TCHAU: Sua recarga de R$ 20,00 foi realizada. Saldo válido por 30 dias.', hora: 'ontem' },
    { de: '28555', texto: `${j.banco === 'lince' ? 'LINCE' : 'BANCO'}: Compra aprovada R$ 18,50 PADARIA PAO DE OURO. Se nao reconhece, ligue no numero do verso do cartao.`, hora: 'ontem' },
    { de: '29144', texto: 'Seu codigo de verificacao gov.vc e 482 913. Nao compartilhe com ninguem.', hora: '2 dias' },
  ];
  const galeria = Array.from({ length: 15 }, (_, i) => `https://picsum.photos/seed/${j.id}-${i}/300/300`);
  const recentes = [
    { nome: 'Mãe ❤️', tipo: 'recebida', hora: 'ontem' }, { nome: '(11) 4002-8922', tipo: 'perdida', hora: 'ontem' },
    { nome: ami, tipo: 'feita', hora: '2 dias' }, { nome: 'Tchau Telecom', tipo: 'perdida', hora: '3 dias' },
  ];
  return { chats, notas, emails, sms, galeria, recentes };
}
function pick(r, a) { return a[Math.floor(r() * a.length)]; }
