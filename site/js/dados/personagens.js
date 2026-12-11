// Arquétipos (história pré-gerada), aparelhos fictícios e gerador de identidade + conteúdo do celular.
export function rng(seedStr) { let h = 2166136261; for (const ch of String(seedStr)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
const pick = (r, a) => a[Math.floor(r() * a.length)];

export const APARELHOS = [
 {id:'ifone15',modelo:'iFone 15 Pro',so:'ios',ilha:'dinamica',cor:'#2b2b2f',wall:'linear-gradient(160deg,#1e3a8a,#9333ea 55%,#f472b6)',toque:0},
 {id:'ifone13',modelo:'iFone 13',so:'ios',ilha:'notch',cor:'#e11d48',wall:'linear-gradient(160deg,#0ea5e9,#22d3ee 40%,#a7f3d0)',toque:1},
 {id:'ifone11',modelo:'iFone 11',so:'ios',ilha:'notch',cor:'#111',wall:'linear-gradient(160deg,#111827,#374151 50%,#f59e0b)',toque:2},
 {id:'ifonese',modelo:'iFone SE',so:'ios',ilha:'nenhuma',cor:'#f5f5f5',wall:'linear-gradient(160deg,#fda4af,#fde68a)',toque:3},
 {id:'galaxias23',modelo:'Galáxia S23',so:'oneui',ilha:'furo',cor:'#14532d',wall:'linear-gradient(160deg,#064e3b,#10b981 60%,#d9f99d)',toque:4},
 {id:'galaxiaa15',modelo:'Galáxia A15',so:'oneui',ilha:'gota',cor:'#1e3a8a',wall:'linear-gradient(160deg,#1e40af,#60a5fa 60%,#e0f2fe)',toque:5},
 {id:'motoroca',modelo:'Motoroca G54',so:'stock',ilha:'furo',cor:'#312e81',wall:'linear-gradient(160deg,#312e81,#6366f1 50%,#f0abfc)',toque:6},
 {id:'xiaumi',modelo:'Xiaumi Redmo Note 13',so:'miui',ilha:'furo',cor:'#7c2d12',wall:'linear-gradient(160deg,#7c2d12,#f97316 50%,#fde047)',toque:7},
 {id:'raptor',modelo:'Raptor Phone 7 Gamer',so:'gamer',ilha:'nenhuma',cor:'#000',wall:'linear-gradient(160deg,#000,#16a34a 40%,#000 70%,#ef4444)',toque:8},
 {id:'nokya',modelo:'Nokya C32',so:'stock',ilha:'gota',cor:'#0f766e',wall:'linear-gradient(160deg,#134e4a,#5eead4)',toque:9},
 {id:'positivinho',modelo:'Positivinho S5',so:'stock',ilha:'gota',cor:'#6b7280',wall:'linear-gradient(160deg,#374151,#9ca3af)',toque:10},
];
export const BANCOS = {
 lince:{nome:'Banco Lince',cor:'#7c3aed',cor2:'#a78bfa'}, capivara:{nome:'Capivara Bank',cor:'#ea580c',cor2:'#fdba74'},
 caixinha:{nome:'Caixinha Federal',cor:'#0369a1',cor2:'#7dd3fc'}, verde:{nome:'Banco Ipê',cor:'#15803d',cor2:'#86efac'},
};
// Arquétipos: história coerente com aparelho, saldo, atributos, contatos e apps
export const ARQUETIPOS = [
 {id:'entregador',titulo:'Corre de Entregador',hist:'Faz entregas de moto pelo app Corre Entregas para ajudar a mãe, diarista. A moto ainda está financiada.',aparelhos:['positivinho','xiaumi','motoroca'],saldo:[180,420],attr:{sau:-5,net:5,est:-5},banco:'capivara',apps:['corre'],defeito:.75,bairro:'Vila Operária',sonho:'Ter a própria lanchonete delivery'},
 {id:'influencer',titulo:'Influencer em Ascensão',hist:'Tem 8 mil seguidores no Flashgram e grava conteúdo de rotina. Gasta muito com roupas para os vídeos e tem fatura atrasada.',aparelhos:['ifone15','ifone13'],saldo:[600,1100],attr:{seg:2500,fel:5,est:-3},banco:'lince',apps:['studio'],defeito:.2,bairro:'Jardim Vice',sonho:'Viver de conteúdo e ter uma marca própria'},
 {id:'gamer',titulo:'Técnico Gamer',hist:'Conserta computadores dos vizinhos e joga campeonatos online. Sonha em trabalhar com tecnologia.',aparelhos:['raptor','motoroca','galaxiaa15'],saldo:[300,800],attr:{est:6,net:-3,sau:-3},banco:'lince',apps:['gamehub'],defeito:.4,bairro:'Bairro Industrial',sonho:'Ser desenvolvedor de jogos'},
 {id:'paijovem',titulo:'Pai/Mãe Jovem',hist:'Tem um filho de 2 anos, o Theo. Divide o tempo entre a creche, os estudos e os bicos de fim de semana.',aparelhos:['galaxiaa15','nokya','ifone11'],saldo:[250,600],attr:{fel:3,sau:-4,net:3},banco:'caixinha',apps:['creche'],filhos:1,defeito:.5,bairro:'Vila Operária',sonho:'Dar uma vida melhor para o Theo'},
 {id:'primeiro',titulo:'Primeiro da Família na Faculdade',hist:'Passou no vestibular social com bolsa. A família tem orgulho, mas o dinheiro é curto e o ônibus demora 1h.',aparelhos:['galaxiaa15','motoroca','nokya'],saldo:[200,500],attr:{est:10,fel:2,d:0},banco:'caixinha',apps:['estuda'],defeito:.45,bairro:'Morro do Cafezal',sonho:'Formar e tirar a família do aluguel'},
 {id:'marmita',titulo:'Empreendedor(a) da Marmita',hist:'Vende marmitas fit pelo zapzap desde os 16 anos. Já é MEI e tem clientes fiéis, mas mistura dinheiro da empresa com o pessoal.',aparelhos:['xiaumi','galaxias23','ifone11'],saldo:[700,1400],attr:{net:8,rep:4,est:-2},banco:'verde',apps:['mei'],defeito:.3,bairro:'Vila Café',negocio:'Marmita da Quebrada',sonho:'Ter um restaurante com 10 funcionários'},
 {id:'herdeiro',titulo:'Herdeiro(a) da Padaria',hist:'A família tem a Padaria Pão de Ouro há 30 anos. Os pais querem que você assuma, mas você quer outra carreira.',aparelhos:['ifone15','galaxias23','ifone13'],saldo:[1500,2500],attr:{fel:2,net:4,rep:2},banco:'lince',apps:['padaria'],defeito:.1,bairro:'Centro Financeiro',sonho:'Escolher o próprio caminho'},
 {id:'atleta',titulo:'Atleta que Machucou o Joelho',hist:'Jogava na base do Vice FC até uma lesão. Agora precisa recomeçar e descobrir uma nova profissão.',aparelhos:['ifone11','ifonese','motoroca'],saldo:[300,700],attr:{sau:-6,fel:-4,net:5},banco:'capivara',apps:['fisio'],defeito:.7,bairro:'Praia do Farol',sonho:'Trabalhar com esporte de outro jeito'},
 {id:'estagiario',titulo:'Estagiário(a) de Banco',hist:'Faz estágio no Banco Lince e entende de finanças, mas o salário de estágio mal paga a passagem.',aparelhos:['galaxiaa15','xiaumi','nokya'],saldo:[800,1300],attr:{est:6,rep:3,fel:-2},banco:'lince',apps:['invest'],defeito:.55,bairro:'Bairro Industrial',sonho:'Ser gerente de investimentos'},
 {id:'artista',titulo:'Artista e Tatuador(a)',hist:'Desenha muito bem e faz tatuagens num estúdio emprestado. Ganha bem em alguns meses e nada em outros.',aparelhos:['ifone11','xiaumi','positivinho'],saldo:[200,900],attr:{fel:6,seg:900,est:-2},banco:'capivara',apps:['portfolio'],defeito:.6,bairro:'Morro do Cafezal',sonho:'Abrir o próprio estúdio'},
 {id:'concurseiro',titulo:'Concurseiro(a)',hist:'Estuda 6 horas por dia para concurso público. Os pais pagam as contas, mas a pressão está grande.',aparelhos:['motoroca','nokya','galaxiaa15'],saldo:[400,800],attr:{est:12,fel:-5,net:-4},banco:'caixinha',apps:['estuda'],defeito:.3,bairro:'Jardim Vice',sonho:'Passar no concurso da prefeitura'},
 {id:'cafe',titulo:'Filho(a) de Produtor de Café',hist:'A família tem um sítio de café no Sul de Minas. Ano bom dá dinheiro; ano de geada, aperta. Querem que você estude agronomia.',aparelhos:['ifone13','galaxias23','ifone15'],saldo:[1200,2800],attr:{net:3,sau:4,fel:2},banco:'verde',apps:['clima'],defeito:.25,bairro:'Vila Café',sonho:'Criar uma marca de café especial'},
];
const NOMES_F = ['Maria Aparecida','Ana Cláudia','Rosângela','Márcia','Sandra','Cristiane','Luciana','Eliane','Patrícia','Simone','Vera Lúcia','Adriana','Kátia','Fabiana','Rita de Cássia'];
const NOMES_M = ['José Carlos','Antônio','Paulo Roberto','Marcos','Luiz Fernando','Sérgio','Reginaldo','Edson','Claudinei','Wagner','Juarez','Valdir','Sebastião','Ronaldo','Gilberto'];
const SOBRENOMES = ['Silva','Souza','Oliveira','Pereira','Costa','Rodrigues','Almeida','Nascimento','Lima','Araújo','Fernandes','Carvalho','Gomes','Ribeiro','Martins','Rocha','Barbosa','Moreira','Teixeira','Mendes','Figueiredo','Reis','Prado','Junqueira'];
const AMIGOS = ['Kaique','Ryan','Gabriel','Davi','Pedro Henrique','Enzo','Miguel','Arthur','Kauã','Lucas'];
const AMIGAS = ['Yasmin','Ketlyn','Larissa','Ana Júlia','Isabelly','Manu','Giovanna','Bia','Duda','Lívia'];
const CIDADES = ['Varginha/MG','Três Corações/MG','Elói Mendes/MG','Lavras/MG','Pouso Alegre/MG','Alfenas/MG','Três Pontas/MG','Campanha/MG','Boa Esperança/MG','Poços de Caldas/MG','São Paulo/SP','Belo Horizonte/MG'];
const SANGUE = ['O+','O+','O+','A+','A+','B+','AB+','O-','A-','B-'];

export function cpf(r) { const n = Array.from({length: 9}, () => Math.floor(r() * 10));
  const dv = (a) => { let s = 0; for (let i = 0; i < a.length; i++) s += a[i] * (a.length + 1 - i); const d = 11 - (s % 11); return d > 9 ? 0 : d; };
  n.push(dv(n)); n.push(dv(n)); const s = n.join(''); return `${s.slice(0,3)}.${s.slice(3,6)}.${s.slice(6,9)}-${s.slice(9)}`; }

// Gera identidade + aparelho + arquétipo (servidor chama ao entrar)
export function gerarPersonagem(id, usados = []) {
  const r = rng(id);
  const livres = ARQUETIPOS.filter(a => !usados.includes(a.id));
  const arq = pick(r, livres.length ? livres : ARQUETIPOS);
  const apId = pick(r, arq.aparelhos); const ap = APARELHOS.find(a => a.id === apId);
  const sob = pick(r, SOBRENOMES), sob2 = pick(r, SOBRENOMES);
  const defeitos = [];
  if (r() < arq.defeito) defeitos.push('trinca');
  if (r() < arq.defeito * 0.45) defeitos.push('linhas');
  if (r() < arq.defeito * 0.5) defeitos.push('bateria');
  if (r() < 0.15) defeitos.push('pixel');
  const ano = 2004 + Math.floor(r() * 5), mes = 1 + Math.floor(r() * 12), dia = 1 + Math.floor(r() * 28);
  const saldo = Math.round(arq.saldo[0] + r() * (arq.saldo[1] - arq.saldo[0]));
  const crush = r() < 0.6;
  return {
    arquetipo: arq.id, aparelho: ap.id, defeitos, banco: arq.banco, saldo,
    identidade: {
      mae: `${pick(r, NOMES_F)} ${sob2} ${sob}`, pai: r() < 0.85 ? `${pick(r, NOMES_M)} ${sob}` : 'Não declarado',
      sobrenome: sob, sangue: pick(r, SANGUE), cpf: cpf(r), rg: `MG-${10 + Math.floor(r()*89)}.${100 + Math.floor(r()*899)}.${100 + Math.floor(r()*899)}`,
      nascimento: `${String(dia).padStart(2,'0')}/${String(mes).padStart(2,'0')}/${ano}`, naturalidade: pick(r, CIDADES),
      bairro: arq.bairro, escolaridade: 'Ensino Médio Técnico (cursando)', doador: r() < 0.5 ? 'Sim' : 'Não',
      telefone: `(35) 9${8000 + Math.floor(r()*1999)}-${1000 + Math.floor(r()*8999)}`,
      amigo: pick(r, AMIGOS), amiga: pick(r, AMIGAS), crush: crush ? pick(r, r() < .5 ? AMIGOS : AMIGAS) : null, irmao: pick(r, [...AMIGOS, ...AMIGAS]),
    },
  };
}
export const ATRIB_BASE = { fel: 50, sau: 60, est: 30, rep: 30, net: 25 };
