// Vice Jobs (modo 1º ano): dezenas de empresas e trampos curtos de arte (desenho), mídia (foto) e programação
// (quiz de lógica e programação por blocos). O pagamento depende do desempenho na tarefa.
// [id, nome, ramo, cor, ícone]
const E = [
  ['paodeouro', 'Padaria Pão de Ouro', 'alimentação', '#f9a825', '🥐'], ['cafe3p', 'Café Três Pontas', 'café', '#6d4c41', '☕'], ['pizzaria', 'Pizzaria do Bairro', 'alimentação', '#e53935', '🍕'],
  ['acaiet', 'Açaí do ET', 'alimentação', '#7b1fa2', '🍧'], ['sorvete', 'Sorveteria Gelado Mineiro', 'alimentação', '#4fc3f7', '🍦'], ['hamburguer', 'Burguer da Praça', 'alimentação', '#ff7043', '🍔'],
  ['petshop', 'PetVice', 'pets', '#26a69a', '🐾'], ['academia', 'Academia Força Total', 'esporte', '#212121', '💪'], ['futsal', 'Futsal Industrial FC', 'esporte', '#1e88e5', '⚽'],
  ['brecho', 'Brechó Segunda Chance', 'moda', '#ad1457', '👕'], ['tenis', 'Tênis & Cia', 'moda', '#5e35b1', '👟'], ['salao', 'Salão Bela Vice', 'beleza', '#ec407a', '💇'],
  ['mercadinho', 'Mercadinho do Zé', 'varejo', '#43a047', '🛒'], ['papelaria', 'Papelaria Lápis de Cor', 'varejo', '#fdd835', '✏'], ['floricultura', 'Floricultura Jardim', 'varejo', '#66bb6a', '🌷'],
  ['oficinamoto', 'Moto Peças Rápido', 'veículos', '#546e7a', '🏍'], ['lavajato', 'Lava-Jato Brilho', 'veículos', '#29b6f6', '🚿'], ['autoescola', 'Autoescola Sinal Verde', 'veículos', '#2e7d32', '🚦'],
  ['radio', 'Rádio Vice FM', 'mídia', '#d84315', '📻'], ['jornal', 'Jornal Correio do Sul', 'mídia', '#37474f', '📰'], ['streamer', 'Canal GameVice', 'mídia', '#8e24aa', '🎮'],
  ['eventos', 'Festas & Eventos Ipê', 'eventos', '#ff8f00', '🎉'], ['casamentos', 'Studio Sim, Aceito', 'eventos', '#f48fb1', '💍'], ['banda', 'Banda Os Três Acordes', 'música', '#3949ab', '🎸'],
  ['ong', 'ONG Mãos Dadas', 'social', '#00897b', '🤝'], ['biblioteca', 'Biblioteca Municipal', 'cultura', '#795548', '📚'], ['museu', 'Memorial do ET', 'turismo', '#00acc1', '👽'],
  ['prefeitura', 'Prefeitura de Vice', 'governo', '#1565c0', '🏛'], ['ubs', 'Posto de Saúde Central', 'saúde', '#e53935', '➕'], ['escola', 'E. E. Industrial', 'educação', '#0d47a1', '🏫'],
  ['startupapp', 'AppVice (startup)', 'tecnologia', '#00bfa5', '📱'], ['lojagames', 'Loja Pixel Games', 'tecnologia', '#7c4dff', '🕹'], ['provedor', 'NetVice Fibra', 'tecnologia', '#0288d1', '📶'],
  ['robotica', 'Clube de Robótica', 'tecnologia', '#455a64', '🤖'], ['agencia', 'Agência Criativa Ipê', 'publicidade', '#f4511e', '★'], ['imobiliaria', 'Imobiliária Chave Certa', 'imóveis', '#2e7d32', '🔑'],
  ['cooperativa', 'Cooperativa Café Sul', 'agro', '#5d4037', '🌱'], ['hortifruti', 'Hortifruti Fresquinho', 'agro', '#7cb342', '🥕'], ['transportes', 'Vice Log Entregas', 'logística', '#0b8043', '🚚'],
];
export const EMPRESAS_JOBS = Object.fromEntries(E.map(([id, nome, ramo, cor, ic]) => [id, { id, nome, ramo, cor, ic }]));

// [id, empresa, cargo, modo, briefing, paga base]
const J = [
  // ARTE (desenho no canvas)
  ['logo-pao', 'paodeouro', 'Designer de logo', 'desenho', 'Desenhe o novo logo da padaria: um pão dourado e o nome "Pão de Ouro". Use no máximo 3 cores.', 160],
  ['mascote-acai', 'acaiet', 'Ilustrador(a) de mascote', 'desenho', 'Crie um mascote ET para o Açaí do ET: simpático, com uma tigela de açaí na mão.', 180],
  ['cartaz-futsal', 'futsal', 'Cartaz do campeonato', 'desenho', 'Cartaz da final do campeonato de futsal: bola, data "sábado 15h" e o nome do time.', 150],
  ['estampa-brecho', 'brecho', 'Estampa de camiseta', 'desenho', 'Estampa para camiseta do brechó com o tema "roupa boa não morre". Pense em algo simples de serigrafar.', 170],
  ['icone-app', 'startupapp', 'Ícone de aplicativo', 'desenho', 'Ícone quadrado para um app de caronas da escola. Tem que ser legível bem pequeno.', 200],
  ['tirinha-ong', 'ong', 'Tirinha de 3 quadros', 'desenho', 'Tirinha em 3 quadros sobre doar alimentos na campanha de inverno.', 190],
  ['mapa-museu', 'museu', 'Mapa ilustrado', 'desenho', 'Mapa ilustrado do Memorial do ET: entrada, nave, lanchonete e banheiros.', 210],
  ['capa-banda', 'banda', 'Capa do single', 'desenho', 'Capa do novo single "Estrada de Terra". Clima de fim de tarde no Sul de Minas.', 180],
  ['cardapio-pizza', 'pizzaria', 'Ilustração do cardápio', 'desenho', 'Desenhe a pizza da casa (calabresa com cebola) para o topo do cardápio.', 140],
  ['placa-pet', 'petshop', 'Placa da fachada', 'desenho', 'Placa da fachada do PetVice com um cachorro e um gato. Tem que dar para ler da rua.', 170],
  ['convite-festa', 'eventos', 'Convite de festa junina', 'desenho', 'Convite da festa junina da escola: bandeirinhas, fogueira e a data.', 140],
  ['adesivo-escola', 'escola', 'Adesivo da escola', 'desenho', 'Adesivo redondo para o Industrial com engrenagem e livro.', 150],
  ['emoji-radio', 'radio', 'Figurinhas do Zap', 'desenho', 'Duas figurinhas para o grupo da rádio: "bom dia!" e "tô no ar".', 160],
  ['logo-hortifruti', 'hortifruti', 'Logo de hortifruti', 'desenho', 'Logo com uma cenoura sorridente para o Hortifruti Fresquinho.', 150],
  // MÍDIA (foto pela câmera do celular)
  ['foto-pao', 'paodeouro', 'Fotógrafo(a) de produto', 'foto', 'Foto de um alimento como se fosse para o Instagram da padaria: fundo limpo, boa luz, alimento no centro.', 170],
  ['foto-cafe', 'cafe3p', 'Foto para o feed', 'foto', 'Foto de uma xícara, copo ou garrafa com a luz vindo de lado (janela). Nada de flash.', 160],
  ['foto-tenis', 'tenis', 'Foto de calçado', 'foto', 'Foto de um tênis ou sapato bem de perto, mostrando a textura. Pode ser o seu.', 170],
  ['foto-flatlay', 'papelaria', 'Flat lay de material escolar', 'foto', 'Arrume 4 a 6 objetos de escola numa mesa e fotografe de cima, tudo alinhado.', 180],
  ['foto-retrato', 'salao', 'Retrato com autorização', 'foto', 'Retrato de um colega (com autorização dele) com fundo desfocado ou limpo. Ou um autorretrato.', 190],
  ['foto-arquitetura', 'imobiliaria', 'Foto de ambiente', 'foto', 'Foto de um ambiente (sala, corredor, pátio) na horizontal, com linhas retas e bem iluminado.', 180],
  ['foto-natureza', 'floricultura', 'Detalhe da natureza', 'foto', 'Foto de uma planta, folha ou flor bem de perto. Procure um detalhe bonito.', 160],
  ['foto-esporte', 'academia', 'Foto de movimento', 'foto', 'Foto que passe a ideia de movimento: alguém pulando, uma bola no ar, algo girando.', 190],
  ['foto-carro', 'lavajato', 'Antes e depois', 'foto', 'Foto de algo limpo e brilhando (carro, bicicleta, tênis, mesa). Mostre o brilho.', 160],
  ['foto-jornal', 'jornal', 'Fotojornalismo', 'foto', 'Foto de algo acontecendo na escola agora: uma aula, o intervalo, uma fila. Sem expor rostos sem autorização.', 200],
  ['foto-cores', 'agencia', 'Paleta de cores', 'foto', 'Foto onde uma só cor domina a imagem (tudo azul, tudo vermelho...).', 170],
  ['foto-produto-ong', 'ong', 'Campanha de doação', 'foto', 'Foto de uma lata, pacote ou roupa como se fosse para a campanha de doação.', 150],
  ['foto-pet', 'petshop', 'Foto de pet (ou bicho de pelúcia)', 'foto', 'Foto de um animal ou bicho de pelúcia na altura dos olhos dele.', 160],
  // PROGRAMAÇÃO: quiz de lógica
  ['quiz-caixa', 'mercadinho', 'Auxiliar de sistemas do caixa', 'quiz', 'O sistema do caixa trava em promoções "leve 3 pague 2". Responda o quiz de lógica para ajudar a corrigir.', 190],
  ['quiz-provedor', 'provedor', 'Suporte técnico júnior', 'quiz', 'Clientes sem internet. Resolva as questões de lógica do suporte.', 200],
  ['quiz-prefeitura', 'prefeitura', 'Estágio em TI', 'quiz', 'A planilha de matrículas tem erros de lógica. Ajude no teste.', 210],
  ['quiz-ubs', 'ubs', 'Agendamento online', 'quiz', 'O sistema de senhas do posto precisa de regras claras. Quiz de lógica.', 190],
  ['quiz-games', 'lojagames', 'Testador(a) de jogos', 'quiz', 'Teste a lógica das fases do jogo da loja.', 180],
  ['quiz-biblioteca', 'biblioteca', 'Sistema de empréstimos', 'quiz', 'Regras de multa e devolução. Responda o quiz.', 170],
  ['quiz-coop', 'cooperativa', 'Controle de sacas', 'quiz', 'Contas e condições do controle de sacas de café.', 200],
  // PROGRAMAÇÃO: blocos
  ['blocos-robo', 'robotica', 'Programador(a) de robô', 'blocos', 'Programe o robô do clube com blocos para chegar até a bandeira.', 220],
  ['blocos-entrega', 'transportes', 'Rota do entregador', 'blocos', 'Monte o programa da moto de entrega: pegue a caixa e chegue no cliente.', 210],
  ['blocos-app', 'startupapp', 'Estágio na startup', 'blocos', 'O personagem do app tem que chegar ao objetivo. Use repetição para economizar blocos.', 230],
  ['blocos-game', 'streamer', 'Fase de jogo', 'blocos', 'Crie a solução da fase para o vídeo do canal.', 200],
  ['blocos-autoescola', 'autoescola', 'Simulador de baliza', 'blocos', 'Programe o carrinho do simulador até a vaga.', 210],
  ['blocos-sorvete', 'sorvete', 'Máquina de sorvete', 'blocos', 'Programe o braço da máquina até a casquinha.', 190],
  ['blocos-casamento', 'casamentos', 'Drone de filmagem', 'blocos', 'Leve o drone até o altar sem bater nas árvores.', 220],
];
export const JOBS = J.map(([id, emp, cargo, modo, brief, paga]) => ({ id, emp, cargo, modo, area: modo === 'desenho' ? 'arte' : modo === 'foto' ? 'midia' : 'prog', brief, paga }));
export const AREAS_JOBS = { arte: { nome: 'Arte', ic: '🎨', cor: '#e8710a' }, midia: { nome: 'Mídia', ic: '📷', cor: '#d01884' }, prog: { nome: 'Programação', ic: '</>', cor: '#1a73e8' } };
