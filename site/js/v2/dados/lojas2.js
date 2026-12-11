// Lojas e sites fictícios dentro do celular. Nenhuma marca real.
// frete: valor fixo; gratisAcima: frete grátis acima de; importado: aplica imposto de importação + ICMS; prazo em meses de jogo.
// juros: juros ao mês no parcelado (0 = "sem juros", com preço já embutido +8%).
export const LOJAS = [
  { id: 'shopii', nome: 'Shopii', cor: '#e8572a', slogan: 'Tudo baratinho, todo dia', frete: 12.9, gratisAcima: 79, juros: .0349, risco: .06, tipo: 'marketplace',
    desc: 'Marketplace com milhares de vendedores. Preço baixo, qualidade variável, e às vezes um vendedor que some.' },
  { id: 'aliexpresso', nome: 'AliExpresso', cor: '#c81e1e', slogan: 'Direto da fábrica', frete: 0, importado: true, prazo: 2, juros: .0399, risco: .04, tipo: 'importado',
    desc: 'Compra internacional. Preço de vitrine baixo, mas com imposto de importação e ICMS chega bem mais caro, e demora.' },
  { id: 'xein', nome: 'Xein', cor: '#1f1f1f', slogan: 'Moda nova toda hora', frete: 9.9, importado: true, prazo: 1, juros: .0399, risco: .02, tipo: 'moda',
    desc: 'Roupa barata e lançamento toda semana. A peça dura pouco e a vontade de comprar outra volta rápido.' },
  { id: 'mercadolivro', nome: 'Mercado Livro', cor: '#e5c11b', slogan: 'Compre e receba amanhã', frete: 19.9, gratisAcima: 79, juros: 0, risco: .01, tipo: 'marketplace',
    desc: 'Entrega rápida e parcelamento "sem juros" em até 10x. O preço parcelado costuma ser maior que o do Pix.' },
  { id: 'amazonas', nome: 'Amazonas', cor: '#22303f', slogan: 'Tudo, para ontem', frete: 14.9, gratisAcima: 99, juros: 0, risco: 0, tipo: 'varejo', assinatura: { nome: 'Amazonas Mais', v: 19.9 },
    desc: 'Loja grande e confiável. Oferece assinatura com frete grátis e streaming por R$ 19,90 por mês.' },
  { id: 'ifomi', nome: 'iFomi', cor: '#d6243a', slogan: 'Fome de quê?', frete: 7.99, taxa: 2.99, juros: 0, risco: 0, tipo: 'delivery',
    desc: 'Delivery de comida. Taxa de entrega, taxa de serviço, e o hábito de pedir toda noite.' },
  { id: 'olex', nome: 'OLÉX', cor: '#6e2bbf', slogan: 'Desapega, Vice!', frete: 0, juros: 0, risco: .15, tipo: 'usados',
    desc: 'Usados de pessoa para pessoa. Dá para economizar muito, mas nunca pague fora da plataforma nem mande sinal por Pix.' },
  { id: 'apostou', nome: 'Apostou!', cor: '#0b0b0b', slogan: '', tipo: 'aposta',
    desc: 'Casa de apostas. Está aqui para você ver como funciona a armadilha, não para ganhar dinheiro.' },
];
// produtos: preço base (R$), loja, efeitos ao comprar (ef), utilidade (u) que muda algo no jogo
export const PRODUTOS = [
  { id: 'fone', nome: 'Fone bluetooth', preco: 89, lojas: ['shopii', 'aliexpresso', 'mercadolivro'], ef: { fel: 2 } },
  { id: 'tenis', nome: 'Tênis de corrida', preco: 349, lojas: ['mercadolivro', 'amazonas', 'shopii'], ef: { fel: 3, sau: 1 } },
  { id: 'look', nome: 'Look completo (3 peças)', preco: 159, lojas: ['xein', 'shopii'], ef: { fel: 3 }, imp: 2 },
  { id: 'vestido', nome: 'Vestido de festa', preco: 119, lojas: ['xein'], ef: { fel: 2 }, imp: 2 },
  { id: 'notebook', nome: 'Notebook básico', preco: 2799, lojas: ['mercadolivro', 'amazonas'], ef: { est: 6 }, u: 'notebook', txt: 'Libera freelas e acelera os estudos.' },
  { id: 'celular-novo', nome: 'Celular intermediário novo', preco: 1799, lojas: ['mercadolivro', 'amazonas', 'shopii'], ef: { fel: 5 }, u: 'celular', txt: 'Conserta tela trincada e bateria ruim.' },
  { id: 'bike', nome: 'Bicicleta aro 29', preco: 1190, lojas: ['mercadolivro', 'amazonas', 'olex'], ef: { sau: 4 }, u: 'bike', txt: 'Corta R$ 150 por mês de passagem.' },
  { id: 'airfryer', nome: 'Fritadeira sem óleo', preco: 389, lojas: ['mercadolivro', 'amazonas', 'shopii'], ef: { sau: 2 }, u: 'cozinha', txt: 'Corta R$ 60 por mês de delivery.' },
  { id: 'ringlight', nome: 'Kit criador (ring light + microfone)', preco: 239, lojas: ['aliexpresso', 'shopii'], ef: {}, u: 'creator', txt: 'Seus posts ganham mais alcance.' },
  { id: 'console', nome: 'Videogame', preco: 3899, lojas: ['amazonas', 'mercadolivro', 'olex'], ef: { fel: 8, est: -3 }, imp: 2 },
  { id: 'perfume', nome: 'Perfume importado', preco: 420, lojas: ['mercadolivro', 'aliexpresso'], ef: { fel: 2, rep: 1 }, imp: 1 },
  { id: 'livros', nome: 'Kit de livros para o Enem', preco: 180, lojas: ['amazonas', 'mercadolivro', 'olex'], ef: { est: 7 }, u: 'enem', txt: '+ nota no Enem.' },
  { id: 'smartwatch', nome: 'Relógio inteligente', preco: 299, lojas: ['aliexpresso', 'shopii'], ef: { fel: 2 }, imp: 1 },
  { id: 'cafeteira', nome: 'Cafeteira de cápsula', preco: 459, lojas: ['amazonas', 'mercadolivro'], ef: { fel: 2 }, imp: 1, assin: { nome: 'Cápsulas de café', v: 60 } },
  // delivery
  { id: 'burguer', nome: 'Combo hambúrguer', preco: 46, lojas: ['ifomi'], ef: { fel: 2, sau: -1 }, imp: 1 },
  { id: 'pizza', nome: 'Pizza grande', preco: 62, lojas: ['ifomi'], ef: { fel: 3, sau: -1 }, imp: 1 },
  { id: 'acai', nome: 'Açaí 500 ml', preco: 28, lojas: ['ifomi'], ef: { fel: 2 }, imp: 1 },
  { id: 'marmita', nome: 'Marmita do dia', preco: 22, lojas: ['ifomi'], ef: { sau: 1 } },
];
export const IMPOSTO_IMPORTACAO = { limite: 50 * 5.6, aliqBaixa: .2, aliqAlta: .6, icms: .17 }; // simplificado
