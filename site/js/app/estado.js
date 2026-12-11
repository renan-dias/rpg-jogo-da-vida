// Estado compartilhado do celular
export const S = {
  c: null, pid: null, t: null, estado: null, eu: null, sinc: null, offset: 0,
  cont: null, // conteúdo pré-gerado
  chats: {}, ordemChats: [], emails: [], sms: [], notifs: [], recentes: [], posts: new Map(), fotosLocais: [],
  visto: 0, tela: 'entrada', app: null, sub: null, chamadas: [], emChamada: null, fila: [], sheetAberto: false,
  booted: false, desbloqueado: false,
};
export const UI = {};
export const agora = () => Date.now() + S.offset;
