// Diretor de eventos da v3. Cartas individuais com condição (quando) e faixa de capítulo (cap).
// Opção: t, r, d (R$, corrigido pela inflação), ef (atributos), p (perfil), x (efeitos da v2), x3 (efeitos da v3), c (conceito).
// Nomes: {amigo} {amiga} {crush} {irmao} {mae} {chefe} {colega} {empresa} {outro} {filho}.
const emp = (j) => !!j.emprego, clt = (j) => j.emprego && j.emprego.tipo === 'clt', temFilho = (j) => j.filhos > 0, casal = (j) => j.relacao !== 'solteiro';
const aluga = (j) => ['kitnet', 'apto', 'republica'].includes(j.moradia), temCarro = (j) => !!(j.itens && (j.itens.carro || j.itens.moto));
export const EVENTOS = [
  // ---- vida e amigos
  { id: 'v-churras', cat: 'vida', cap: [1, 3], tit: 'Churrasco na laje do {amigo}', txt: 'Rateio de R$ 60 por cabeça. Vai a galera toda do ensino médio.', op: [
    { t: 'Vou e levo o refri', r: 'Riram até de madrugada. Valeu cada real.', d: -75, ef: { fel: 6, net: 4 } }, { t: 'Tô sem grana, fico em casa', r: 'Viu tudo pelos stories.', ef: { fel: -3 } }] },
  { id: 'v-mudanca-amigo', cat: 'vida', tit: '{amiga} vai embora da cidade', txt: 'Passou num concurso em outro estado. Vai ter despedida na sexta.', op: [
    { t: 'Vou e dou um presente', r: 'Ela chorou com o porta-retrato.', d: -90, ef: { fel: 3, net: 3 } }, { t: 'Mando mensagem só', r: '"Saudade já", ela respondeu.', ef: { net: -1 } }] },
  { id: 'v-ex', cat: 'vida', cap: [2, 4], quando: (j) => j.relacao === 'solteiro', tit: 'Mensagem às 2h da manhã', txt: '{crush}: "oi sumido(a)… tá acordado(a)?"', op: [
    { t: 'Respondo', r: 'Conversaram até o sol nascer. Vai saber no que dá.', ef: { fel: 4, sau: -2 }, x: { relacao: 'namorando' } }, { t: 'Deixo no visto', r: 'Dormiu tranquilo(a).', ef: { sau: 2 } }] },
  { id: 'v-reencontro', cat: 'vida', cap: [4, 6], tit: 'Reencontro da turma do Industrial', txt: '20 anos de formatura. Alguém montou um grupo e marcou churrasco no clube.', op: [
    { t: 'Vou! (R$ 120)', r: 'Metade da turma está careca, a outra metade virou coach.', d: -120, ef: { fel: 7, net: 6 } }, { t: 'Não tenho paciência', r: 'Viu as fotos depois.', ef: { fel: -1 } }] },
  { id: 'v-pet', cat: 'vida', cap: [2, 6], tit: 'Um vira-lata te seguiu até em casa', txt: 'Magro, rabo abanando. Vacina, ração e castração custam uns R$ 600 no começo e R$ 120 por mês.', op: [
    { t: 'Adoto. Nome: Pipoca', r: 'Pipoca agora dorme no seu pé.', d: -600, ef: { fel: 10, sau: 2 }, x: { assinatura: { id: 'pet', nome: 'Ração e veterinário (Pipoca)', v: 120 } } }, { t: 'Levo para a ONG do bairro', r: 'Ele foi adotado na semana seguinte.', ef: { fel: 2, rep: 1 } }] },
  { id: 'v-padrinho', cat: 'familia', cap: [3, 5], tit: 'Convite para padrinho(a)', txt: '{irmao} quer você de padrinho(a) do bebê. Padrinho dá presente todo aniversário, viu?', op: [
    { t: 'Aceito com orgulho', r: 'Agora tem afilhado(a). E uma conta a mais no calendário.', d: -250, ef: { fel: 6, net: 3 } }, { t: 'Agradeço, mas não posso', r: 'Ficou um clima no almoço de domingo.', ef: { fel: -4 } }] },
  // ---- saúde
  { id: 's-dente', cat: 'saude', tit: 'Dor de dente de madrugada', txt: 'Canal particular: R$ 900. No posto de saúde: fila de 2 meses.', op: [
    { t: 'Particular, não aguento', r: 'Resolveu em dois dias.', d: -900, ef: { sau: 4 }, x: { coberturaPlano: 1 } }, { t: 'Fila do SUS', r: 'Dois meses de anti-inflamatório. Mas resolveu, de graça.', ef: { sau: -4, fel: -3 }, p: { pou: 1 } }] },
  { id: 's-coluna', cat: 'saude', cap: [3, 6], quando: emp, tit: 'A coluna travou', txt: 'Muitas horas na mesma posição. O médico pediu fisioterapia: 10 sessões de R$ 90.', op: [
    { t: 'Faço a fisioterapia', r: 'Voltou a dormir de lado.', d: -900, ef: { sau: 8 }, x: { coberturaPlano: 1 } }, { t: 'Tomo remédio e sigo', r: 'Doeu menos. Por enquanto.', d: -60, ef: { sau: -5 } }] },
  { id: 's-ansiedade', cat: 'saude', tit: 'Coração acelerado no ônibus', txt: 'Não era infarto: crise de ansiedade. Psicólogo particular sai R$ 150 a sessão. O CAPS atende de graça.', op: [
    { t: 'Começo terapia particular', r: 'Toda quinta, uma hora só sua.', ef: { sau: 6, fel: 4 }, x: { assinatura: { id: 'terapia', nome: 'Terapia (4 sessões)', v: 600 } } }, { t: 'Procuro o CAPS', r: 'Atendimento em grupo. Ajudou mais do que esperava.', ef: { sau: 5, fel: 3 }, p: { pla: 1 } }, { t: 'Isso passa', r: 'Passou. Voltou mês que vem.', ef: { sau: -6, fel: -4 } }] },
  { id: 's-academia', cat: 'saude', cap: [2, 5], tit: 'Promoção da academia do bairro', txt: 'Plano anual por R$ 79 por mês. "Agora vai."', op: [
    { t: 'Assino o anual', r: 'Foi 3 meses seguidos. Depois, só o boleto.', ef: { sau: 4 }, x: { assinatura: { id: 'academia3', nome: 'Academia (plano anual)', v: 79 } } }, { t: 'Corro na pista do parque', r: 'De graça e com vista.', ef: { sau: 5 }, p: { pou: 1 } }] },
  { id: 's-exame', cat: 'saude', cap: [5, 6], tit: 'Check-up dos 50', txt: 'O médico pediu uma bateria de exames. Colesterol e pressão para olhar.', op: [
    { t: 'Faço tudo e mudo a dieta', r: 'Menos torresmo, mais caminhada. A pressão agradeceu.', d: -300, ef: { sau: 8, fel: -1 }, x: { coberturaPlano: 1 } }, { t: 'Depois eu vejo', r: '"Depois" é a palavra favorita do infarto.', ef: { sau: -7 } }] },
  // ---- família
  { id: 'f-mae-ajuda', cat: 'familia', tit: '{mae} pediu ajuda com o remédio', txt: 'A farmácia popular não tem o da pressão este mês. Custa R$ 180.', op: [
    { t: 'Compro para ela', r: '"Deus te abençoe, meu filho(a)."', d: -180, ef: { fel: 4 } }, { t: 'Procuro na farmácia de outro bairro', r: 'Achou pela Farmácia Popular a 3 km. Grátis.', ef: { sau: -1, fel: 2 }, p: { pla: 1 } }] },
  { id: 'f-reforma-mae', cat: 'familia', cap: [3, 6], tit: 'O telhado da casa da {mae} cedeu', txt: 'Choveu dentro do quarto. O pedreiro cobrou R$ 3.500.', op: [
    { t: 'Pago tudo', r: 'Ela fez questão de contar para a vizinhança inteira.', d: -3500, ef: { fel: 5, rep: 2 } }, { t: 'Divido com {irmao}', r: 'Metade cada um. Teve briga, mas saiu.', d: -1750, ef: { fel: 2 } }, { t: 'Parcelo no cartão', r: 'Telhado novo, fatura nova.', x: { parcelar: { v: 3500, n: 10 } }, ef: { fel: 4 } }] },
  { id: 'f-filho-escola', cat: 'familia', quando: temFilho, tit: 'Lista de material escolar', txt: 'A lista de {filho} veio com 3 páginas. Tem até "1 pacote de papel A4 marca X".', op: [
    { t: 'Compro tudo da lista', r: 'R$ 640 depois...', d: -640 }, { t: 'Reaproveito e pesquiso', r: 'Saiu por R$ 260. Ninguém notou a diferença.', d: -260, p: { pla: 2 }, c: 'orcamento' }] },
  { id: 'f-filho-doente', cat: 'familia', quando: temFilho, tit: 'Febre de 39 graus', txt: '{filho} acordou ardendo em febre. Você tem reunião às 8h.', op: [
    { t: 'Falto e levo no pronto-socorro', r: 'Virose. Três dias em casa juntos.', ef: { fel: 2, rep: -2, sau: -1 } }, { t: 'Chamo a {mae} para ficar', r: 'A avó resolveu tudo com chá e canja.', ef: { fel: 1 } }] },
  { id: 'f-heranca', cat: 'familia', cap: [4, 6], tit: 'Tio distante deixou uma herança', txt: 'Um terreno no interior, avaliado em R$ 40 mil. Mas tem R$ 6 mil de IPTU atrasado e mais 4 herdeiros.', op: [
    { t: 'Vendo e divido', r: 'Depois de cartório e advogado, sobrou sua parte.', d: 5200, ef: { fel: 3 } }, { t: 'Deixo para lá', r: 'Ninguém fala no assunto até hoje.', ef: {} }] },
  { id: 'f-pais-idosos', cat: 'familia', cap: [5, 6], tit: '{mae} não pode mais morar sozinha', txt: 'Caiu duas vezes este mês. Cuidadora custa R$ 2.200 por mês.', op: [
    { t: 'Ela vem morar comigo', r: 'Casa cheia, coração também. Menos privacidade.', ef: { fel: 2, sau: -3 }, d: -800 }, { t: 'Contrato cuidadora e divido com {irmao}', r: 'R$ 1.100 por mês cada um.', x: { renda: { nome: 'Cuidadora da mãe (metade)', v: -1100, meses: 12 } }, ef: { fel: 3 } }] },
  // ---- economia e dinheiro
  { id: 'e-luz', cat: 'economia', quando: (j) => j.moradia !== 'pais', tit: 'Bandeira vermelha na conta de luz', txt: 'A conta veio R$ 140 mais cara. O chuveiro é o vilão.', op: [
    { t: 'Banho de 5 minutos e lâmpada de LED', r: 'A próxima já veio menor.', d: -140, p: { pla: 1 }, x: { renda: { nome: 'Economia na conta de luz', v: 40, meses: 6 } } }, { t: 'Pago e sigo a vida', r: 'Paga a bandeira todo mês agora.', d: -140 }] },
  { id: 'e-aumento-aluguel', cat: 'economia', quando: aluga, tit: 'Reajuste do aluguel pelo IGP-M', txt: 'O proprietário mandou mensagem: aluguel sobe 9% no mês que vem.', op: [
    { t: 'Negocio com o dono', r: 'Fechou em 4%. Inquilino bom paga em dia e negocia.', ef: { fel: 1 }, p: { pla: 1 }, c: 'aluguel' }, { t: 'Aceito', r: 'O aluguel subiu.', ef: { fel: -2 } }] },
  { id: 'e-black', cat: 'economia', tit: '"Black Friday" do Magazine Vice', txt: 'Air fryer de R$ 499 por R$ 449. Mas mês passado estava R$ 399...', op: [
    { t: 'Compro em 10x', r: 'Ganhou uma air fryer e dez boletos.', x: { parcelar: { v: 449, n: 10 } }, ef: { fel: 3 }, p: { imp: 2 } }, { t: 'Pesquiso o histórico de preço', r: 'Descobriu a "metade do dobro". Não comprou.', p: { pla: 2 }, c: 'consumo' }] },
  { id: 'e-13-antecipado', cat: 'economia', quando: clt, tit: 'Antecipação do 13º', txt: 'O banco oferece antecipar seu 13º agora, "com taxinha de 3,2% ao mês".', op: [
    { t: 'Antecipo', r: 'Dinheiro hoje, menos dinheiro em dezembro.', d: 1200, x: { divida: { nome: 'Antecipação do 13º', v: 1800, n: 6 } }, p: { imp: 1 } }, { t: 'Espero dezembro', r: 'Dezembro chegou inteiro.', p: { pla: 1 } }] },
  { id: 'e-cashback', cat: 'sorte', tit: 'Nota Fiscal Vice', txt: 'Você colocou CPF na nota o ano inteiro. Saiu o crédito.', op: [{ t: 'Resgatar', r: 'Caiu um dinheiro que você nem lembrava.', d: 230 }] },
  { id: 'e-consorcio', cat: 'economia', cap: [3, 5], tit: 'Vendedor de consórcio no portão', txt: '"Sem juros! Só taxa de administração de 18%." Carta de R$ 60 mil em 80 meses.', op: [
    { t: 'Entro no consórcio', r: 'Parcela de R$ 885. Contemplado(a)? Só Deus sabe quando.', x: { renda: { nome: 'Consórcio (parcela)', v: -885, meses: 18 } }, p: { ris: 1 } }, { t: 'Prefiro juntar no CDB', r: 'Sem taxa, com rendimento.', p: { pla: 2 }, c: 'cdb' }] },
  { id: 'e-pix-errado', cat: 'sorte', tit: 'Caiu um Pix de R$ 800 por engano', txt: 'Uma tal de Rosângela mandou mensagem chorando: "por favor devolve, era do aluguel".', op: [
    { t: 'Devolvo pelo próprio app (Devolver Pix)', r: 'Ela mandou um áudio de 3 minutos agradecendo.', ef: { rep: 3, fel: 3 } }, { t: 'Fico quietinho(a)', r: 'Uma semana depois, o banco estornou com aviso. Ficar com Pix errado é apropriação indébita.', ef: { rep: -5 } }] },
  // ---- golpes
  { id: 'g-falso-filho', cat: 'golpe', cap: [3, 6], tit: '"Mãe/pai, troquei de número"', txt: 'Foto de perfil igualzinha. "Preciso pagar um boleto urgente, te devolvo amanhã, manda R$ 1.900."', op: [
    { t: 'Ligo para o número antigo antes', r: 'Era golpe. Bloqueou e avisou a família.', ef: { rep: 2 }, x: { evitou: 1 }, c: 'golpe' }, { t: 'Mando, é urgente', r: 'O número antigo atendeu: "que Pix?".', d: -1900, x: { golpe: 1 }, c: 'golpe' }] },
  { id: 'g-falsa-central', cat: 'golpe', tit: 'Ligação da "central do banco"', txt: '"Detectamos uma compra suspeita de R$ 2.300. Para cancelar, confirme o código que chegou por SMS."', op: [
    { t: 'Desligo e ligo no número do cartão', r: 'O banco confirmou: não tinha compra nenhuma.', x: { evitou: 1 }, c: 'golpe' }, { t: 'Passo o código', r: 'Limparam a conta em 4 minutos.', d: -1600, x: { golpe: 1 }, c: 'golpe' }] },
  { id: 'g-piramide', cat: 'golpe', cap: [2, 5], tit: 'Convite do {colega}', txt: '"Você entra com R$ 3 mil e chama 3 pessoas. Rende 15% ao mês, garantido. Eu já tirei 8 mil."', op: [
    { t: 'Entro', r: 'Três meses depois, o site saiu do ar.', d: -3000, x: { golpe: 1 }, c: 'golpe' }, { t: 'Rendimento garantido alto assim é pirâmide', r: 'Ele perdeu tudo. Você, nada.', x: { evitou: 1 }, p: { cau: 2 }, c: 'golpe' }] },
  { id: 'g-emprego-falso', cat: 'golpe', quando: (j) => !j.emprego, tit: 'Vaga "home office R$ 4 mil"', txt: 'Só pagar R$ 180 do "kit de treinamento" e começar segunda.', op: [
    { t: 'Pago o kit', r: 'O kit nunca chegou. A empresa nunca existiu.', d: -180, x: { golpe: 1 }, c: 'golpe' }, { t: 'Empresa séria não cobra para contratar', r: 'Denunciou o anúncio.', x: { evitou: 1 }, ef: { rep: 1 } }] },
  { id: 'g-aposentado', cat: 'golpe', cap: [6, 6], tit: '"Revisão da aposentadoria garantida"', txt: 'Um escritório liga oferecendo aumentar seu benefício. "Só assinar aqui e pagar R$ 2.500 adiantado."', op: [
    { t: 'Consulto o Meu INSS primeiro', r: 'Não tinha revisão nenhuma.', x: { evitou: 1 }, p: { cau: 1 } }, { t: 'Assino', r: 'O escritório mudou de endereço.', d: -2500, x: { golpe: 1 } }] },
  // ---- sorte e oportunidade
  { id: 'o-curso-senai', cat: 'oportunidade', tit: 'Curso gratuito à noite', txt: 'A Escola Técnica abriu turma de qualificação: Excel, elétrica ou atendimento. 3 meses.', op: [
    { t: 'Me inscrevo', r: 'Certificado na mão e um contato novo no celular.', ef: { est: 7, net: 3, sau: -1 }, x3: { portfolio: 1 } }, { t: 'Não tenho tempo', r: 'Fica para a próxima.', ef: { fel: 1 } }] },
  { id: 'o-freela', cat: 'oportunidade', tit: 'Um conhecido precisa de ajuda', txt: 'O tio do {amigo} quer alguém para organizar o estoque da loja no fim de semana. Paga R$ 400.', op: [
    { t: 'Topo', r: 'Fim de semana cansativo e R$ 400 no bolso.', d: 400, ef: { sau: -2, net: 2 }, x3: { portfolio: 1 } }, { t: 'Passo', r: 'Descansou.', ef: { sau: 2 } }] },
  { id: 'o-bolsa', cat: 'oportunidade', cap: [1, 3], quando: (j) => j.educ && j.educ.curso, tit: 'Bolsa de iniciação científica', txt: 'A professora te chamou para a pesquisa. R$ 700 por mês, 12 meses.', op: [
    { t: 'Aceito', r: 'Menos festa, mais laboratório. E um currículo bonito.', ef: { est: 6, rep: 3 }, x: { renda: { nome: 'Bolsa de iniciação científica', v: 700, meses: 12 } }, x3: { portfolio: 2 } }, { t: 'Prefiro trabalhar', r: 'Ok.', ef: {} }] },
  { id: 'o-mentor', cat: 'oportunidade', cap: [2, 4], tit: 'Dona Cida quer conversar', txt: 'A antiga professora do Industrial te encontrou na padaria. "Passa lá em casa que eu te apresento umas pessoas."', op: [
    { t: 'Vou com certeza', r: 'Saiu de lá com três contatos e um pote de doce de leite.', ef: { net: 8, est: 2 }, x3: { memo: 'mentora' } }, { t: 'Fico de ir', r: 'Nunca foi.', ef: {} }] },
  { id: 's-premio', cat: 'sorte', tit: 'Sorteio do mercado', txt: 'Você colocou o cupom na urna do Bom Preço e esqueceu. Ligaram!', op: [{ t: 'Buscar o prêmio', r: 'Vale-compras de R$ 600. O carrinho nunca foi tão feliz.', d: 600, ef: { fel: 5 } }] },
  { id: 's-restituicao', cat: 'sorte', quando: clt, tit: 'Lote da restituição', txt: 'A Receita liberou o lote. Seu nome está lá.', op: [{ t: 'Ver o valor', r: 'Caiu na conta.', d: 780, c: 'imposto' }] },
  { id: 's-show', cat: 'sorte', tit: 'Ganhou ingresso para o show', txt: 'Rádio Vice FM sorteou seu nome. Dois ingressos.', op: [
    { t: 'Levo o {crush}', r: 'Noite boa. Muito boa.', ef: { fel: 8 } }, { t: 'Vendo os ingressos', r: 'R$ 350 na mão.', d: 350 }] },
  // ---- revés
  { id: 'r-celular', cat: 'reves', tit: 'O celular caiu no vaso', txt: 'Não liga mais. Conserto: R$ 450. Novo: R$ 1.300.', op: [
    { t: 'Conserto', r: 'Voltou meio estranho, mas voltou.', d: -450, x: { defeito: 'linhas' } }, { t: 'Compro um novo em 12x', r: 'Celular novo, 12 parcelas.', x: { parcelar: { v: 1300, n: 12 }, conserto: 1 }, p: { imp: 1 } }] },
  { id: 'r-carro', cat: 'reves', cap: [3, 6], quando: temCarro, tit: 'Bateram no seu carro parado', txt: 'O motorista fugiu. Funilaria: R$ 2.100.', op: [
    { t: 'Aciono o seguro (franquia R$ 1.200)', r: 'Pagou a franquia.', d: -1200 }, { t: 'Pago tudo', r: 'Ficou novo.', d: -2100 }] },
  { id: 'r-furto', cat: 'reves', tit: 'Levaram sua bicicleta', txt: 'Estava presa no poste da padaria. Cinco minutos.', op: [
    { t: 'Faço B.O. e compro outra usada', r: 'R$ 380 na bike usada.', d: -380 }, { t: 'Vou a pé um tempo', r: 'Um mês de canela doendo.', ef: { sau: 2, fel: -3 } }] },
  { id: 'r-geladeira', cat: 'reves', quando: (j) => j.moradia !== 'pais', tit: 'A geladeira parou', txt: 'Tudo estragou. Conserto do compressor: R$ 700. Nova: R$ 2.400.', op: [
    { t: 'Conserto', r: 'Voltou a gelar.', d: -700 }, { t: 'Nova em 10x', r: 'Geladeira nova, conta nova.', x: { parcelar: { v: 2400, n: 10 } }, ef: { fel: 2 } }, { t: 'Uso a reserva', r: 'Foi para isso que você guardou.', d: -700, p: { pla: 1 }, c: 'reserva' }] },
  // ---- crises (casa CRISE)
  { id: 'cr-corte', cat: 'crise', quando: clt, tit: 'A empresa abriu PDV', txt: 'Programa de Demissão Voluntária: quem sair agora leva 6 salários extras, FGTS e multa. Quem ficar, arrisca a próxima lista.', op: [
    { t: 'Aceito o PDV', r: 'Saiu com dinheiro na mão e sem crachá.', x3: { pdv: 6 }, ef: { fel: -2 } }, { t: 'Fico e trabalho dobrado', r: 'Você ficou. Metade da sua equipe, não.', ef: { sau: -4 }, x3: { desempenho: 5 } }] },
  { id: 'cr-doenca', cat: 'crise', cap: [3, 6], tit: 'Diagnóstico inesperado', txt: 'Uma cirurgia de vesícula. Pelo SUS: 6 meses de espera. Particular: R$ 14 mil.', op: [
    { t: 'Espero o SUS com acompanhamento', r: 'Seis meses de dieta e paciência. A cirurgia foi ótima.', ef: { sau: -6, fel: -4 } }, { t: 'Particular com empréstimo', r: 'Operou em uma semana. A parcela vai durar mais.', x: { emprestimo: 14000 }, d: -14000, ef: { sau: 4 }, x3: { vaquinhaOferta: 1 } }, { t: 'Peço ajuda à turma (vaquinha)', r: 'A vaquinha foi aberta no grupo.', x3: { vaquinha: 14000 }, ef: { sau: -2 } }] },
  { id: 'cr-divorcio', cat: 'crise', cap: [4, 6], quando: (j) => j.relacao === 'casado', tit: 'O casamento acabou', txt: 'Ninguém traiu ninguém. Só acabou. Agora é dividir os bens e as contas.', op: [
    { t: 'Acordo amigável com mediação', r: 'Doeu, mas saiu em paz. Mediação custou R$ 1.800.', d: -1800, ef: { fel: -8 }, x: { relacao: 'solteiro' }, x3: { divorcio: 1 } }, { t: 'Briga na justiça', r: 'Dois anos de advogado e nenhum vencedor.', d: -9000, ef: { fel: -14, sau: -5 }, x: { relacao: 'solteiro' }, x3: { divorcio: 1 } }] },
  { id: 'cr-negocio', cat: 'crise', quando: (j) => j.empresa, tit: 'O maior cliente quebrou', txt: 'Ele devia R$ 18 mil para sua empresa. Pediu recuperação judicial.', op: [
    { t: 'Corto custos e renegocio com fornecedores', r: 'A empresa sobreviveu magra.', x3: { empresaCaixa: -9000 }, ef: { sau: -4 } }, { t: 'Pego capital de giro no banco', r: 'Dinheiro hoje, juros por 2 anos.', x: { emprestimo: 18000 }, ef: { fel: -2 } }] },
  { id: 'cr-desemprego', cat: 'crise', quando: (j) => !j.emprego && !j.empresa, tit: 'Seis meses procurando', txt: 'Currículo em 40 lugares, duas entrevistas, nenhum retorno. O dinheiro está acabando.', op: [
    { t: 'Viro motorista de app enquanto procuro', r: 'Ganha o do mês e procura de noite.', x3: { avulso: 'motorista' } }, { t: 'Faço um curso rápido para mudar de área', r: 'Três meses de curso e um portfólio novo.', ef: { est: 8 }, x3: { portfolio: 2 } }, { t: 'Peço dinheiro emprestado para alguém da turma', r: 'Abra o app Amigos para pedir.', ef: { fel: -2 } }] },
  { id: 'cr-cheia', cat: 'crise', tit: 'O dinheiro acabou antes do mês', txt: 'Dia 18 e a conta zerou. Faltam aluguel, mercado e a luz.', quando: (j) => j.dinheiro < 300, op: [
    { t: 'Corto tudo que não é essencial e faço um orçamento', r: 'Planilha pregada na geladeira. O mês fechou no limite.', p: { pla: 2 }, c: 'orcamento', ef: { fel: -2 } }, { t: 'Cheque especial', r: 'Resolveu hoje. Amanhã tem 8% ao mês.', d: -200, c: 'juros' }, { t: 'Agiota do bairro (Seu Lauro)', r: '"Sem consulta ao SPC." Mas com 20% ao mês.', d: 1500, x: { divida: { nome: 'Seu Lauro (agiota)', v: 4200, n: 8 } }, x3: { memo: 'agiota' } }] },
  // ---- trabalho
  { id: 't-chefe-sabado', cat: 'trabalho', quando: emp, tit: '{chefe} pediu um sábado', txt: '"Preciso de você amanhã. Te devo uma." Não falou de hora extra.', op: [
    { t: 'Vou e peço o registro da hora extra', r: 'Recebeu 50% a mais no holerite.', d: 280, ef: { sau: -3, rep: 2 }, x3: { desempenho: 6 }, c: 'clt' }, { t: 'Vou sem falar nada', r: 'Ficou "devendo uma" até hoje.', ef: { sau: -3, rep: 1 }, x3: { desempenho: 4 } }, { t: 'Não posso', r: '{chefe} fez cara feia.', x3: { desempenho: -5 }, ef: { sau: 2 } }] },
  { id: 't-colega-credito', cat: 'trabalho', quando: emp, tit: '{colega} apresentou sua ideia como dele', txt: 'Na reunião, na frente de todo mundo. {chefe} adorou "a ideia do {colega}".', op: [
    { t: 'Converso com {chefe} depois, com os e-mails', r: '{chefe} entendeu. {colega} ficou sem graça.', x3: { desempenho: 8 }, ef: { rep: 2 } }, { t: 'Brigo ali na reunião', r: 'Climão. Ninguém ganhou.', x3: { desempenho: -6 }, ef: { rep: -3 } }, { t: 'Deixo quieto', r: 'Ficou engasgado(a).', ef: { fel: -5 } }] },
  { id: 't-curso-empresa', cat: 'trabalho', quando: emp, tit: 'A empresa paga uma pós', txt: 'Mas tem cláusula: se sair antes de 2 anos, devolve R$ 12 mil.', op: [
    { t: 'Aceito', r: 'Aulas sábado de manhã. Cansa, mas abre porta.', ef: { est: 10, sau: -2 }, x3: { desempenho: 5, portfolio: 2 } }, { t: 'Não quero ficar preso(a)', r: 'Liberdade tem preço também.', ef: {} }] },
  { id: 't-assedio', cat: 'trabalho', quando: emp, tit: 'Um comentário que não foi piada', txt: 'Um supervisor fez um comentário sobre a roupa de uma colega na frente de todos.', op: [
    { t: 'Apoio a colega e vamos ao canal de denúncia', r: 'Abriu-se uma apuração. Ela agradeceu.', ef: { rep: 4, fel: 2 } }, { t: 'Finjo que não vi', r: 'Ela pediu demissão no mês seguinte.', ef: { rep: -2, fel: -3 } }] },
  { id: 't-home', cat: 'trabalho', cap: [3, 5], quando: (j) => j.emprego && ['adm', 'ti'].includes(j.emprego.carreira), tit: 'Home office dois dias por semana', txt: 'Economiza R$ 200 de transporte, mas a conta de luz sobe.', op: [
    { t: 'Topo', r: 'Mais tempo com a família, menos trânsito.', ef: { fel: 5, sau: 2 }, x: { renda: { nome: 'Economia de transporte (home office)', v: 120, meses: 12 } } }, { t: 'Prefiro o escritório', r: 'Gosta do café da firma.', ef: { net: 2 } }] },
  // ---- cidade e clima (individuais)
  { id: 'c-enchente', cat: 'clima', quando: (j) => j.moradia !== 'pais', tit: 'A rua alagou', txt: 'Chuva de 2 horas e a água entrou na casa. Perdeu o sofá.', op: [
    { t: 'Compro outro usado', r: 'R$ 450 no sofá da OLX… quer dizer, Olex.', d: -450, ef: { fel: -3 } }, { t: 'Seguro residencial cobre?', r: 'Você não tinha. Agora sabe para que serve.', ef: { fel: -5, est: 2 }, c: 'reserva' }] },
  { id: 'c-geada', cat: 'clima', tit: 'Geada no Sul de Minas', txt: 'O café queimou nos pés. O preço do cafezinho na padaria foi para R$ 6.', op: [{ t: 'Que fase', r: 'Inflação de alimentos é assim: começa na roça e chega na sua xícara.', d: -60, c: 'inflacao' }] },
  { id: 'c-buraco', cat: 'cidade', quando: temCarro, tit: 'Buraco na Avenida Rio Branco', txt: 'Estourou o pneu e entortou a roda. R$ 650.', op: [
    { t: 'Pago e peço ressarcimento à Prefeitura', r: 'Depois de 8 meses, devolveram R$ 400.', d: -250, p: { pla: 1 } }, { t: 'Pago e reclamo no Piado', r: 'Seu post viralizou. O buraco continua.', d: -650, ef: { rep: 2 }, x: { seguidores: 300 } }] },
  { id: 'c-voluntario', cat: 'cidade', tit: 'Mutirão no bairro', txt: 'A associação vai pintar a creche no sábado. Precisam de mão de obra.', op: [
    { t: 'Vou com a família', r: 'Tinta na roupa e gente nova no seu contato.', ef: { net: 6, rep: 4, fel: 3 } }, { t: 'Doo R$ 50 para a tinta', r: 'Ajudou de longe.', d: -50, ef: { rep: 1 } }] },
  // ---- notícias que pesam no bolso
  { id: 'n-ia', cat: 'noticia', cap: [3, 6], quando: emp, tit: 'A empresa vai usar inteligência artificial', txt: 'Comunicado: "algumas funções serão automatizadas". Ninguém sabe quais.', op: [
    { t: 'Faço um curso e aprendo a usar', r: 'Virou a pessoa que ensina os outros.', d: -300, ef: { est: 6 }, x3: { desempenho: 8, portfolio: 1 } }, { t: 'Torço para não ser comigo', r: 'Dessa vez não foi.', ef: { fel: -3 } }] },
  { id: 'n-gasolina', cat: 'noticia', quando: temCarro, tit: 'Gasolina passou de R$ 7', txt: 'O tanque cheio agora custa quase R$ 350.', op: [
    { t: 'Vou de ônibus 3 dias por semana', r: 'Economizou R$ 180 no mês.', p: { pla: 1 }, x: { renda: { nome: 'Economia de combustível', v: 90, meses: 6 } } }, { t: 'Pago e reclamo', r: 'Pagou.', d: -200 }] },
];

// Eventos da cidade: o diretor dispara para a sala inteira (todos recebem notícia; alguns recebem carta)
export const CIDADE = [
  { id: 'cid-greve-onibus', tit: 'Greve de ônibus em Vice Varginha', txt: 'Três dias sem transporte. Quem não tem carro gastou com app ou faltou.', efeito: { todos: { d: -90, ef: { fel: -2 } } }, cat: 'cidade' },
  { id: 'cid-feira-emprego', tit: 'Feirão de empregos no ginásio', txt: 'Mais de 800 vagas. Fila dobrando o quarteirão às 5h da manhã.', efeito: { semEmprego: 'vagas' }, cat: 'cidade' },
  { id: 'cid-granizo', tit: 'Chuva de granizo no Jardim', txt: 'Telhas quebradas, carros amassados. A Defesa Civil está distribuindo lona.', efeito: { moradores: { d: -400, ef: { fel: -3 } } }, cat: 'clima' },
  { id: 'cid-calor', tit: 'Onda de calor: 38 graus', txt: 'Ventilador esgotou nas lojas. Conta de luz vai subir.', efeito: { todos: { d: -60, ef: { sau: -2 } } }, cat: 'clima' },
  { id: 'cid-festa-cidade', tit: 'Aniversário da cidade: show grátis no Parque', txt: 'Festa no Parque Novo Horizonte com dupla sertaneja famosa. De graça.', efeito: { todos: { ef: { fel: 4, net: 2 } } }, cat: 'cidade' },
  { id: 'cid-fabrica', tit: 'Nova fábrica de autopeças anunciada', txt: '1.200 vagas nos próximos dois anos. O aluguel no Industrial já subiu.', efeito: { econ: { cenario: 'boom' } }, cat: 'noticia' },
  { id: 'cid-fechou', tit: 'Fábrica de laticínios fecha as portas', txt: '600 demissões. O comércio do bairro sentiu no mesmo mês.', efeito: { econ: { cenario: 'crise' }, layoff: .2 }, cat: 'noticia' },
  { id: 'cid-selic', tit: 'Banco Central corta os juros', txt: 'Selic cai 0,5 ponto. Financiamento fica mais barato; a renda fixa rende um pouco menos.', efeito: { econ: { selic: -0.5 } }, cat: 'noticia' },
  { id: 'cid-inflacao', tit: 'Preço do arroz e do feijão dispara', txt: 'Seca no Centro-Oeste. A cesta básica subiu 12% em dois meses.', efeito: { econ: { inflacao: 0.3 } }, cat: 'noticia' },
  { id: 'cid-golpe-onda', tit: 'Onda de golpes do falso boleto', txt: 'A polícia alerta: boletos com código de barras adulterado estão circulando por e-mail.', efeito: { carta: 'g-falsa-central', chance: .4 }, cat: 'golpe' },
  { id: 'cid-vacina', tit: 'Campanha de vacinação no posto', txt: 'Gripe e covid, de graça, sábado e domingo.', efeito: { todos: { ef: { sau: 3 } } }, cat: 'saude' },
  { id: 'cid-black', tit: 'Black Friday chegou', txt: 'Todas as lojas com "até 70% off". Fique de olho no histórico de preço.', efeito: { econ: { desconto: 0.15 } }, cat: 'economia' },
  { id: 'cid-enchente', tit: 'Rio Verde transbordou', txt: 'Bairros da beira do rio alagados. Vaquinha da turma para quem perdeu tudo?', efeito: { coletivoSorteado: 'vaquinha' }, cat: 'clima' },
  { id: 'cid-eleicao', tit: 'Eleição para prefeito', txt: 'Os candidatos prometem asfalto, creche e emprego. Você pesquisou as propostas?', efeito: { todos: { ef: { est: 1 } } }, cat: 'noticia' },
];
