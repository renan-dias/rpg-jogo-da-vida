// Carreiras da v3: trilha júnior → pleno → sênior → gestão. Salários em R$ de 2026 (corrigidos pelo índice da sala).
// req por nível: null | 'tecnico' | 'superior'. area liga às minitarefas do app Trabalho.
export const NIVEIS = ['Júnior', 'Pleno', 'Sênior', 'Gestão'];
export const CARREIRAS = {
  adm: { nome: 'Administração', area: 'adm', emp: 'Cooperativa Café Sul', chefe: 'Dona Márcia (gerente)', colega: 'Juninho do financeiro', tipo: 'clt',
    cargos: ['Assistente administrativo', 'Analista administrativo', 'Analista sênior', 'Gerente administrativo'], sal: [2100, 3700, 6100, 10200], req: [null, 'tecnico', 'superior', 'superior'],
    q: { t: 'A planilha do mês fechou com R$ 3 mil de diferença. O que você faz?', op: [['Confiro lançamento por lançamento antes de avisar', 2], ['Aviso a gerente na hora, mesmo sem saber o motivo', 1], ['Ajusto o número para bater', -2]] } },
  ti: { nome: 'Tecnologia', area: 'ti', emp: 'ValeSoft Sistemas', chefe: 'Rafa (líder técnico)', colega: 'Bia do suporte', tipo: 'clt',
    cargos: ['Suporte técnico', 'Desenvolvedor(a) júnior', 'Desenvolvedor(a) pleno', 'Líder técnico(a)'], sal: [1950, 3600, 6600, 12000], req: [null, 'tecnico', 'tecnico', 'superior'],
    q: { t: 'Você subiu um código e o sistema do cliente caiu numa sexta à noite.', op: [['Volto a versão anterior e aviso o time com o que aconteceu', 2], ['Tento consertar direto no servidor', 0], ['Desligo o celular e vejo na segunda', -2]] } },
  saude: { nome: 'Saúde', area: 'saude', emp: 'Hospital Regional Vice', chefe: 'Enfermeira Lúcia (supervisora)', colega: 'Tião da farmácia', tipo: 'clt',
    cargos: ['Técnico(a) de enfermagem', 'Enfermeiro(a)', 'Enfermeiro(a) chefe', 'Coordenação de enfermagem'], sal: [2700, 4700, 7000, 9600], req: ['tecnico', 'superior', 'superior', 'superior'],
    q: { t: 'Plantão lotado e chega uma senhora dizendo que está esperando há 4 horas.', op: [['Explico a classificação de risco e confiro se ela piorou', 2], ['Digo que todo mundo está esperando', 0], ['Passo ela na frente para não ter confusão', -1]] } },
  industria: { nome: 'Indústria', area: 'industria', emp: 'Metalúrgica Vale Vice', chefe: 'Seu Valdir (supervisor)', colega: 'Neném da solda', tipo: 'clt',
    cargos: ['Operador(a) de produção', 'Técnico(a) de manutenção', 'Supervisor(a) de turno', 'Gerente de planta'], sal: [2200, 3600, 5800, 11000], req: [null, 'tecnico', 'tecnico', 'superior'],
    q: { t: 'A máquina travou e a produção está atrasada. O supervisor some.', op: [['Bloqueio a máquina e sigo o procedimento de segurança', 2], ['Mexo com ela ligada mesmo', -2], ['Espero alguém resolver', 0]] } },
  comercio: { nome: 'Comércio', area: 'comercio', emp: 'Magazine Vice', chefe: 'Cláudio (gerente da loja)', colega: 'Tati do crediário', tipo: 'clt', var: .25,
    cargos: ['Vendedor(a)', 'Vendedor(a) sênior', 'Supervisor(a) de loja', 'Gerente regional'], sal: [1750, 2900, 4400, 8300], req: [null, null, 'tecnico', 'superior'],
    q: { t: 'A loja quer que você empurre o seguro junto com a geladeira.', op: [['Explico o seguro e deixo o cliente decidir', 2], ['Coloco o seguro sem avisar', -2], ['Nem ofereço', 0]] } },
  educacao: { nome: 'Educação', area: 'educacao', emp: 'Rede Estadual Vice', chefe: 'Diretora Sônia', colega: 'Prof. Edson de matemática', tipo: 'clt',
    cargos: ['Monitor(a) de escola', 'Professor(a)', 'Coordenador(a) pedagógico(a)', 'Diretor(a) de escola'], sal: [1650, 3900, 5400, 7600], req: [null, 'superior', 'superior', 'superior'],
    q: { t: 'Um aluno não entrega nada há um mês. O que você faz?', op: [['Converso com ele e chamo a família', 2], ['Dou zero e sigo', 0], ['Deixo passar, não é problema meu', -1]] } },
};
// trabalhos sem trilha (apps e autônomos)
export const AVULSOS = {
  entregas: { nome: 'Entregador(a) por app', emp: 'Corre Entregas', tipo: 'autonomo', sal: 2100, var: .45, area: 'apps', txt: 'Faz o horário que quiser. Sem férias, sem 13º, sem INSS se não pagar por conta.' },
  motorista: { nome: 'Motorista por app', emp: 'VaiJá', tipo: 'autonomo', sal: 3100, var: .4, area: 'apps', custo: 900, txt: 'Fatura mais, mas o carro come uma parte: combustível, manutenção, aluguel do carro.' },
  creator: { nome: 'Criador(a) de conteúdo', emp: 'Flashgram e Tiquetaque', tipo: 'freela', sal: 600, var: .9, area: 'creator', txt: 'Renda depende de seguidores e publis. Mês bom, mês ruim.' },
  freela: { nome: 'Freelancer', emp: 'Clientes variados', tipo: 'freela', sal: 1500, var: .7, area: 'adm', txt: 'Projeto aqui, projeto ali. Sem carteira.' },
};
export const CONCURSOS = [
  { id: 'pref', nome: 'Agente administrativo', org: 'Prefeitura de Vice Varginha', sal: 3300, req: null, corte: 62 },
  { id: 'tj', nome: 'Técnico judiciário', org: 'Tribunal de Justiça de Minas (fictício)', sal: 6800, req: 'superior', corte: 74 },
  { id: 'ifsul', nome: 'Professor(a) do Instituto Federal', org: 'IF Sul de Minas', sal: 8900, req: 'superior', corte: 78 },
];
// empresas que o jogador pode abrir
export const RAMOS = [
  { id: 'cafe', nome: 'Cafeteria', inv: 28000, base: 4200, risco: .18, txt: 'Movimento bom de manhã. Aluguel no Centro pesa.' },
  { id: 'oficina', nome: 'Oficina mecânica', inv: 35000, base: 5200, risco: .12, txt: 'Sempre tem carro quebrado. Precisa de gente que entende.' },
  { id: 'agencia', nome: 'Agência digital', inv: 12000, base: 3800, risco: .25, txt: 'Pouco investimento, muito cliente que atrasa pagamento.' },
  { id: 'marmita', nome: 'Restaurante de marmitas', inv: 18000, base: 4000, risco: .15, txt: 'Margem pequena, giro alto. Acorda às 5h.' },
  { id: 'roupas', nome: 'Loja de roupas', inv: 30000, base: 4600, risco: .22, txt: 'Estoque parado é dinheiro parado.' },
];
export const salCarreira = (id, nivel) => { const c = CARREIRAS[id]; return c ? c.sal[Math.max(0, Math.min(3, nivel))] : 0; };
