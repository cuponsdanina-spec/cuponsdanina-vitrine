/**
 * ============================================================================
 * CONFIGURAÇÃO CENTRAL — @cuponsdanina
 * ============================================================================
 * Cole aqui os seus IDs de rastreamento, link do Grupo/Canal VIP no WhatsApp
 * e os links das redes sociais. Campos vazios ("") são ignorados com segurança.
 */
window.NINA_CONFIG = {
  brand: {
    name: "Cupons da Nina",
    handle: "@cuponsdanina",
    bio: "Testo os achadinhos mais bem avaliados da Shopee ✨ Moda fitness, básicos e looks reais com cupom.",
    avatar: "assets/img/nina-avatar.webp"
  },

  // Canal VIP no WhatsApp (sem spam — só looks testados e cupons reais)
  // Enquanto "url" estiver vazio (""), o banner leva suavemente ao formulário VIP abaixo.
  // Assim que criar o Canal no WhatsApp, cole o link de convite em "url".
  whatsappVip: {
    enabled: true,
    url: "", // Ex.: "https://whatsapp.com/channel/SEU_CODIGO"
    title: "Canal VIP da Nina no WhatsApp",
    subtitle: "Sem spam: só looks testados, reposições e cupons reais da semana",
    ctaDirect: "Seguir canal",
    ctaWaitlist: "Quero avisos"
  },

  // Links das redes sociais (deixe "" para ocultar alguma rede)
  socials: {
    instagram: "https://www.instagram.com/cuponsdanina/",
    tiktok: "https://www.tiktok.com/@cuponsdanina",
    pinterest: "https://www.pinterest.com/cuponsdanina/",
    facebook: "https://www.facebook.com/cuponsdanina",
    shopee: "" // Cole aqui o link da sua Vitrine / Perfil Shopee Vídeos quando quiser exibir
  },

  // IDs de Rastreamento e Públicos (carregados apenas após consentimento LGPD)
  tracking: {
    ga4Id: "",           // Ex.: "G-XXXXXXXXXX"
    metaPixelId: "",     // Ex.: "123456789012345"
    tiktokPixelId: "",   // Ex.: "CXXXXXXXXXXXXXXXXX"
    pinterestTagId: "",  // Ex.: "261XXXXXXXXXX"
    debug: false         // Mude para true para ver todos os eventos no Console (F12)
  },

  // Integração extra opcional de CRM (Fase 2 — ex.: Google Apps Script / Brevo / Webhook)
  // Na V1, o Netlify Forms já salva automaticamente todos os leads sem precisar configurar nada aqui.
  crm: {
    webhookUrl: ""
  }
};
