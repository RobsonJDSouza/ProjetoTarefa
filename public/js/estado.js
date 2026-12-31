// ========================================
// CATEGORIAS
// ========================================
export const categories = [
    ['hd',       'Mensagens respondidas – HD'],
    ['slack',    'Mensagens respondidas – Slack'],
    ['cancel',   'Cancelamentos'],
    ['similar',  'Oferta de similares'],
    ['email',    'Envios/respostas por e-mail'],
    ['warranty', 'Garantias']
];

// ========================================
// DATAS
// ========================================
export const localDate = d =>
    `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const today = localDate(new Date());

// ========================================
// ESTADO DO SISTEMA
// ========================================
export const state = {
    data: {},
    uid: null,
    name: '',
    admin: false,
    scope: null,
    users: {}
};