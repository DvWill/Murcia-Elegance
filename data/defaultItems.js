/**
 * Catálogo inicial da loja.
 *
 * Este arquivo centraliza os produtos e serviços demonstrativos usados em dois lugares:
 * - no script `npm run seed`, para popular o banco manualmente;
 * - na inicialização automática do deploy, para que o catálogo público não fique vazio.
 */
const defaultItems = [
  {
    name: 'Convite de Casamento em Acetato',
    type: 'Produto',
    category: 'Convites',
    description: 'Convite elegante com sobreposição em acetato, papel especial e acabamento em dourado suave.',
    price: 32.9,
    image_url: '/images/products-real/convite-acetato.jpg',
    status: 'Ativo'
  },
  {
    name: 'Caixa para Padrinhos',
    type: 'Produto',
    category: 'Presentes',
    description: 'Caixa personalizada para convite de padrinhos com identidade visual do casamento.',
    price: 89.9,
    image_url: '/images/products-real/caixa-padrinhos.jpg',
    status: 'Ativo'
  },
  {
    name: 'Manual de Madrinhas',
    type: 'Produto',
    category: 'Casamento',
    description: 'Manual impresso com paleta, orientações e detalhes especiais para madrinhas.',
    price: 24.9,
    image_url: '/images/products-real/manual-madrinhas.jpg',
    status: 'Ativo'
  },
  {
    name: 'Lembrança Personalizada',
    type: 'Produto',
    category: 'Lembranças',
    description: 'Lembrança sob medida com tag, embalagem e acabamento alinhados ao evento.',
    price: 18.5,
    image_url: '/images/products-real/lembranca-personalizada.jpg',
    status: 'Ativo'
  },
  {
    name: 'Identidade Visual para Evento',
    type: 'Serviço',
    category: 'Design',
    description: 'Criação de monograma, paleta, aplicações e guia visual para eventos especiais.',
    price: 450,
    image_url: '/images/products-real/identidade-visual-evento.jpg',
    status: 'Ativo'
  },
  {
    name: 'Menu de Casamento',
    type: 'Produto',
    category: 'Mesa posta',
    description: 'Menu impresso em papel premium para compor a mesa dos convidados.',
    price: 14.9,
    image_url: '/images/products-real/menu-casamento.jpg',
    status: 'Ativo'
  },
  {
    name: 'Tags Personalizadas',
    type: 'Produto',
    category: 'Acabamentos',
    description: 'Tags para lembranças, caixas e embalagens com impressão de alta qualidade.',
    price: 3.5,
    image_url: '/images/products-real/tags-personalizadas.jpg',
    status: 'Ativo'
  },
  {
    name: 'Papelaria Premium para 15 anos',
    type: 'Serviço',
    category: '15 anos',
    description: 'Projeto completo de papelaria para festa de debutante, da identidade ao kit final.',
    price: 620,
    image_url: '/images/products-real/papelaria-15-anos.jpg',
    status: 'Ativo'
  }
];

module.exports = defaultItems;
