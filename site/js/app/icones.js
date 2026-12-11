// Ícones originais (SVG) dos apps fictícios
const s = (p) => `<svg viewBox="0 0 32 32" fill="none" stroke="#fff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">${p}</svg>`;
export const APPS = {
 zap:{nome:'Zapzap',c1:'#25d366',c2:'#128c7e',svg:s('<path d="M6 26l1.6-5A11 11 0 1 1 12 25z"/><path d="M12 11c0 5 4 9 9 9l1.5-2.5-3-1.5-1.5 1.5c-1.5-.7-3-2.2-3.7-3.7L16 12.3l-1.5-3z" fill="#fff" stroke="none"/>')},
 telefone:{nome:'Telefone',c1:'#4ade80',c2:'#16a34a',svg:s('<path d="M9 5l4 5-2 3c1.5 3 4 5.5 7 7l3-2 5 4-2 4C14 26 6 18 5 8z" fill="#fff" stroke="none"/>')},
 banco:{nome:'Banco',c1:'#a78bfa',c2:'#6d28d9',svg:s('<path d="M4 12L16 5l12 7M6 13v10M12 13v10M20 13v10M26 13v10M4 26h24"/>')},
 email:{nome:'Correio',c1:'#60a5fa',c2:'#1d4ed8',svg:s('<rect x="4" y="8" width="24" height="17" rx="3"/><path d="M4 10l12 8 12-8"/>')},
 sms:{nome:'Mensagens',c1:'#86efac',c2:'#22c55e',svg:s('<path d="M5 7h22v15H13l-6 5v-5H5z" fill="#fff" stroke="none"/>')},
 galeria:{nome:'Galeria',c1:'#fde68a',c2:'#f97316',svg:s('<rect x="5" y="6" width="22" height="20" rx="4"/><circle cx="12" cy="13" r="2.5"/><path d="M6 24l7-7 5 5 3-3 6 6"/>')},
 notas:{nome:'Notas',c1:'#fef08a',c2:'#eab308',svg:s('<rect x="7" y="4" width="18" height="24" rx="3"/><path d="M11 11h10M11 16h10M11 21h6"/>')},
 ctps:{nome:'CTPS Digital',c1:'#38bdf8',c2:'#0e7490',svg:s('<rect x="6" y="4" width="20" height="24" rx="3"/><circle cx="16" cy="13" r="4"/><path d="M10 24c1-4 11-4 12 0"/>')},
 gov:{nome:'gov.vc',c1:'#3b82f6',c2:'#1351b4',svg:s('<rect x="4" y="8" width="24" height="16" rx="3"/><circle cx="11" cy="15" r="3"/><path d="M17 13h7M17 17h5M7 21h8"/>')},
 piado:{nome:'Piado',c1:'#1f2937',c2:'#000000',svg:s('<path d="M7 22c8 2 15-3 15-12l3-3-3 .5C19 4 13 7 14 12 10 12 7 10 5 8c-1 4 1 7 4 8-1 1-3 1-4 0 1 3 3 4 5 4-1 1-2 2-3 2z" fill="#fff" stroke="none"/>')},
 flash:{nome:'Flashgram',c1:'#f59e0b',c2:'#d946ef',svg:s('<rect x="5" y="5" width="22" height="22" rx="7"/><circle cx="16" cy="16" r="5"/><circle cx="22.5" cy="9.5" r="1" fill="#fff"/>')},
 jogos:{nome:'Jogos',c1:'#f472b6',c2:'#7c3aed',svg:s('<rect x="3" y="10" width="26" height="14" rx="7"/><path d="M9 14v6M6 17h6"/><circle cx="21" cy="15" r="1.3" fill="#fff"/><circle cx="24" cy="19" r="1.3" fill="#fff"/>')},
 vice:{nome:'Vice Varginha',c1:'#ff2e88',c2:'#7c3aed',svg:s('<rect x="7" y="7" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="1.6" fill="#fff"/><circle cx="20" cy="20" r="1.6" fill="#fff"/><circle cx="16" cy="16" r="1.6" fill="#fff"/>')},
 ajustes:{nome:'Ajustes',c1:'#9ca3af',c2:'#4b5563',svg:s('<circle cx="16" cy="16" r="4"/><path d="M16 4v4M16 24v4M4 16h4M24 16h4M7.5 7.5l3 3M21.5 21.5l3 3M7.5 24.5l3-3M21.5 10.5l3-3"/>')},
 camera:{nome:'Câmera',c1:'#6b7280',c2:'#111827',svg:s('<rect x="4" y="9" width="24" height="17" rx="4"/><circle cx="16" cy="17" r="5"/><path d="M11 9l2-3h6l2 3"/>')},
 extra:{nome:'App',c1:'#f97316',c2:'#b45309',svg:s('<path d="M16 5l3 7 7 .5-5.5 4.5 2 7L16 20l-6.5 4 2-7L6 12.5l7-.5z" fill="#fff" stroke="none"/>')},
};
export const EXTRAS = {
 corre:{nome:'Corre Entregas',c1:'#ef4444',c2:'#991b1b',info:'Ganhos da semana: R$ 412,60\nTaxa da plataforma: R$ 61,90\nCorridas: 38 · Avaliação 4,8 ⭐\n\nDica: entregador de app não tem carteira assinada. Contribua para o INSS como MEI!'},
 studio:{nome:'Creator Studio',c1:'#ec4899',c2:'#9d174d',info:'Alcance (30 dias): 182 mil\nPublis fechadas: 2 (R$ 650)\nSeguidores novos: +1.240\n\nDica: renda de influencer varia muito. Tenha reserva!'},
 gamehub:{nome:'GameHub',c1:'#22c55e',c2:'#14532d',info:'Ranking: Diamante II\nTorneio Vice Cup: sábado 14h\nPrêmio: R$ 500\n\nConsertos agendados: 2 PCs (R$ 100)'},
 creche:{nome:'Agenda Creche',c1:'#facc15',c2:'#ca8a04',info:'Theo · 2 anos\nHoje: comeu tudo, dormiu 2h, brincou de massinha 🧸\nMensalidade: R$ 280 (vence dia 10)\nVacina: em dia ✅'},
 estuda:{nome:'Estuda+',c1:'#6366f1',c2:'#3730a3',info:'Plano de estudos: 6h/dia\nSimulado: 68% de acertos\nPróxima prova: em 45 dias\n\nMeta: Português, Raciocínio Lógico, Informática'},
 mei:{nome:'MEI Fácil',c1:'#f59e0b',c2:'#b45309',info:'CNPJ: 52.814.330/0001-07\nFaturamento do ano: R$ 31.400 (limite R$ 81.000)\nDAS de novembro: R$ 75,90 — pendente ⚠️\n\nDica: separe a conta da empresa da pessoal!'},
 padaria:{nome:'Pão de Ouro Gestão',c1:'#d97706',c2:'#78350f',info:'Vendas hoje: R$ 2.340\nFuncionários: 6\nFornecedor de farinha: pagar sexta (R$ 1.900)\n\nSeu pai quer saber se você vai assumir o caixa amanhã.'},
 fisio:{nome:'FisioApp',c1:'#14b8a6',c2:'#0f766e',info:'Joelho direito: 70% recuperado\nExercícios hoje: 2 de 3 ✅\nSessão: sexta 15h\n\nVolta aos treinos leves em 2 meses.'},
 invest:{nome:'Lince Invest',c1:'#8b5cf6',c2:'#4c1d95',info:'Carteira simulada: R$ 1.000\nCDB 110% CDI: +0,92% no mês\nTesouro Selic: +0,88%\n\nVocê sabe a diferença entre renda fixa e variável!'},
 portfolio:{nome:'Portfólio Tattoo',c1:'#111827',c2:'#000000',info:'Trabalhos: 47 tattoos\nAgendados: 3 (R$ 780)\nMaterial a comprar: R$ 320\n\nSonho: estúdio próprio na Vila Café.'},
 clima:{nome:'Clima Café',c1:'#0ea5e9',c2:'#075985',info:'Sítio Boa Vista · Sul de Minas\nAlerta de geada: 60% na próxima semana ❄️\nPreço da saca: R$ 1.420\nColheita: 80% concluída'},
};
