// Eventos coletivos: um jogador vive o momento e a turma inteira é convidada.
// Cada opção: v (R$ que sai de quem dá e entra para quem recebe), rel (relação entre os dois), rep (reputação de quem dá), fel.
export const COLETIVOS = {
  filho: { nome: 'Chá de bebê', icone: '🍼', convite: '{autor} vai ter um bebê! O chá é sábado, no salão da igreja. Tem lista de presentes.', post: 'Chá de bebê confirmado! Quem vem? 🍼',
    op: [{ id: 'caro', t: 'Carrinho de bebê', v: 650, rel: 14, rep: 2, fel: 2 }, { id: 'simples', t: 'Fraldas + um body', v: 150, rel: 8, rep: 1 }, { id: 'pix', t: 'Pix pro bebê', v: 50, rel: 4 }, { id: 'nao', t: 'Não vou', v: 0, rel: -8, fel: 1 }] },
  casamento: { nome: 'Casamento', icone: '💍', convite: '{autor} vai casar! Lista de presentes na Magazine Vice e cotas da lua de mel por Pix.', post: 'Vamos casar!! Convite no grupo 💍',
    op: [{ id: 'caro', t: 'Jogo de panelas da lista', v: 480, rel: 12, rep: 2, fel: 3 }, { id: 'simples', t: 'Cota da lua de mel', v: 200, rel: 8, rep: 1, fel: 2 }, { id: 'pix', t: 'Pix simbólico + abraço', v: 60, rel: 4, fel: 2 }, { id: 'nao', t: 'Não vou', v: 0, rel: -10 }] },
  aniversario: { nome: 'Aniversário', icone: '🎂', convite: '{autor} faz aniversário e chamou todo mundo. Churrasco no quintal, cada um leva alguma coisa.', post: 'Hoje é meu dia! Churrasco aqui em casa 🎂',
    op: [{ id: 'caro', t: 'Perfume importado', v: 260, rel: 10, rep: 1, fel: 3 }, { id: 'simples', t: 'Levo a carne e um presente simples', v: 90, rel: 7, fel: 4 }, { id: 'pix', t: 'Só o rateio', v: 30, rel: 3, fel: 3 }, { id: 'nao', t: 'Parabéns pelo grupo e só', v: 0, rel: -3 }] },
  formatura: { nome: 'Formatura', icone: '🎓', convite: '{autor} se formou! Colação no sábado e festa depois.', post: 'FORMADO(A)!!! 🎓 Obrigado a quem acreditou.',
    op: [{ id: 'caro', t: 'Relógio de presente', v: 300, rel: 10, rep: 2, fel: 2 }, { id: 'simples', t: 'Livro + cartão escrito à mão', v: 70, rel: 9, fel: 2 }, { id: 'pix', t: 'Vou só na colação', v: 0, rel: 4, fel: 1 }, { id: 'nao', t: 'Não vou', v: 0, rel: -5 }] },
  vaquinha: { nome: 'Vaquinha', icone: '🤝', convite: '{autor} está passando por um momento difícil e abriu uma vaquinha.', post: 'Gente, nunca pensei que fosse pedir isso. Qualquer ajuda conta.',
    op: [{ id: 'caro', t: 'Doo R$ 300', v: 300, rel: 16, rep: 3, fel: 3 }, { id: 'simples', t: 'Doo R$ 50', v: 50, rel: 8, rep: 1, fel: 2 }, { id: 'pix', t: 'Compartilho a vaquinha', v: 0, rel: 3, rep: 1 }, { id: 'nao', t: 'Não ajudo', v: 0, rel: -6 }] },
  inauguracao: { nome: 'Inauguração', icone: '🎉', convite: '{autor} abriu uma empresa! Inauguração com desconto para os amigos.', post: 'Abrimos!! Passa aqui, primeiro café é por minha conta 🎉',
    op: [{ id: 'caro', t: 'Compro e indico para todo mundo', v: 150, rel: 10, rep: 1, fel: 2 }, { id: 'simples', t: 'Vou e tiro foto para os stories', v: 30, rel: 6, fel: 2 }, { id: 'pix', t: 'Curto o post', v: 0, rel: 2 }, { id: 'nao', t: 'Ignoro', v: 0, rel: -4 }] },
  aposentadoria: { nome: 'Festa de aposentadoria', icone: '🏖️', convite: '{autor} se aposentou e vai dar uma festa. "Agora o despertador é decoração."', post: 'Último dia de trabalho. Obrigado(a), turma.',
    op: [{ id: 'caro', t: 'Vara de pescar profissional', v: 400, rel: 10, rep: 1, fel: 3 }, { id: 'simples', t: 'Cartão + bolo', v: 60, rel: 7, fel: 3 }, { id: 'pix', t: 'Mensagem no grupo', v: 0, rel: 2 }, { id: 'nao', t: 'Não vou', v: 0, rel: -4 }] },
};
// v4: casa nova e carro novo também viram festa
COLETIVOS.casanova = { nome: 'Chá de casa nova', icone: '🏠', convite: '{autor} comprou a casa própria! Chá de casa nova no sábado, cada um leva alguma coisa para a cozinha.', post: 'CASA PRÓPRIA!! 🏠🔑 Chá de casa nova sábado, todo mundo convidado.',
  op: [{ id: 'caro', t: 'Jogo de panelas', v: 350, rel: 12, rep: 2, fel: 3 }, { id: 'simples', t: 'Kit de toalhas', v: 90, rel: 8, rep: 1, fel: 2 }, { id: 'pix', t: 'Pix de R$ 30 e um abraço', v: 30, rel: 4 }, { id: 'nao', t: 'Não vou poder ir', v: 0, rel: -3 }] };
