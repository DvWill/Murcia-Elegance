/**
 * UTILITÁRIO DE IMAGENS DE PRODUTOS
 * Responsável por resolver URLs de imagens para produtos/serviços.
 * Define candidatos de imagem por nome de produto e verifica disponibilidade local ou externa.
 */

const fs = require('fs');
const path = require('path');

// Caminho da pasta pública onde as imagens estão armazenadas.
const publicDir = path.join(__dirname, '..', 'public');

/**
 * Mapa de candidatos de imagem por nome de produto.
 * Para cada produto, existem diferentes formatos disponíveis (jpg, png, webp).
 * Esses candidatos são verificados em ordem de prioridade.
 */
const productImageCandidates = {
  'Convite de Casamento em Acetato': [
    '/images/products-real/convite-acetato.jpg',
    '/images/products-real/convite-acetato.png',
    '/images/products-real/convite-acetato.webp'
  ],
  'Caixa para Padrinhos': [
    '/images/products-real/caixa-padrinhos.jpg',
    '/images/products-real/caixa-padrinhos.png',
    '/images/products-real/caixa-padrinhos.webp'
  ],
  'Manual de Madrinhas': [
    '/images/products-real/manual-madrinhas.jpg',
    '/images/products-real/manual-madrinhas.png',
    '/images/products-real/manual-madrinhas.webp'
  ],
  'Lembrança Personalizada': [
    '/images/products-real/lembranca-personalizada.jpg',
    '/images/products-real/lembranca-personalizada.png',
    '/images/products-real/lembranca-personalizada.webp'
  ],
  'Identidade Visual para Evento': [
    '/images/products-real/identidade-visual-evento.jpg',
    '/images/products-real/identidade-visual-evento.png',
    '/images/products-real/identidade-visual-evento.webp'
  ],
  'Menu de Casamento': [
    '/images/products-real/menu-casamento.jpg',
    '/images/products-real/menu-casamento.png',
    '/images/products-real/menu-casamento.webp'
  ],
  'Tags Personalizadas': [
    '/images/products-real/tags-personalizadas.jpg',
    '/images/products-real/tags-personalizadas.png',
    '/images/products-real/tags-personalizadas.webp'
  ],
  'Papelaria Premium para 15 anos': [
    '/images/products-real/papelaria-15-anos.jpg',
    '/images/products-real/papelaria-15-anos.png',
    '/images/products-real/papelaria-15-anos.webp'
  ]
};

function isExternalUrl(url) {
  // Verifica se uma URL é externa (http:// ou https://).
  return /^https?:\/\//i.test(url || '');
}

/**
 * Verifica se um arquivo existe na pasta pública.
 * Ignora URLs externas e parâmetros de query string.
 * @param {string} url - Caminho local ou URL da imagem.
 * @returns {boolean} - True se o arquivo existe localmente, false caso contrário.
 */
function publicFileExists(url) {
  // Se não houver URL ou se for URL externa, retorna false.
  if (!url || isExternalUrl(url)) {
    return false;
  }

  // Remove parâmetros de query string e barra inicial do caminho.
  const cleanUrl = url.split('?')[0].replace(/^\\/+/, '');
  
  // Verifica se o arquivo existe no sistema de arquivos.
  return fs.existsSync(path.join(publicDir, cleanUrl));
}

/**
 * Resolve a URL final de imagem para um produto.
 * Prioridade de resolução:
 * 1. Imagem candidata do produto que existe localmente
 * 2. Imagem customizada do banco (image_url) se for URL externa
 * 3. Imagem padrão de fallback
 * 
 * @param {Object} item - Objeto do produto com propriedades name, image_url, etc.
 * @returns {string} - URL da imagem resolvida para usar no HTML.
 */
function resolveProductImageUrl(item = {}) {
  const candidates = [
    ...(productImageCandidates[item.name] || []),
    item.image_url
  ].filter(Boolean);

  const localMatch = candidates.find(publicFileExists);

  if (localMatch) {
    return localMatch;
  }

  if (item.image_url && isExternalUrl(item.image_url)) {
    return item.image_url;
  }

  return '/images/products-real/papelaria-15-anos.jpg';
}

module.exports = {
  resolveProductImageUrl,
  productImageCandidates
};
