/**
 * DADOS DA LOJA
 *
 * Mantém nome, contato e links oficiais em um único lugar para que layouts,
 * páginas públicas e mensagens de WhatsApp usem sempre a mesma informação.
 */
const whatsappNumber = process.env.STORE_WHATSAPP_NUMBER || '5561995478540';

const storeInfo = {
  name: 'Manvielle Elegance', // Nome da loja.
  phone: '(61) 99547-8540', // Telefone de contato.
  whatsappNumber, // Número do WhatsApp usado em links de contato.
  whatsapp: `https://wa.me/${whatsappNumber}`, // URL pública do WhatsApp.
  email: 'atendimento@manvielleelegance.com.br', // Email de contato.
  address: 'Cidade Ocidental-GO', // Endereço da loja.
  instagram: 'https://instagram.com/manvielleelegance' // Perfil do Instagram.
};

module.exports = storeInfo;
