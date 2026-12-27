/**
 * ============================================================================
 * RASTREAMENTO, UTMs E CONSENTIMENTO LGPD — @cuponsdanina
 * ============================================================================
 * - Captura e preserva UTMs na sessão (sessionStorage) para atribuir cliques e CRM.
 * - Só carrega o Google Tag Manager (que contém GA4, Meta, TikTok e Pinterest) após aceite LGPD.
 * - Dispara eventos padronizados sem jamais bloquear o clique do usuário na Shopee.
 */
(function () {
  "use strict";

  const CONSENT_KEY = "cuponsdanina_consent_v1";
  const UTM_KEY = "cuponsdanina_utms_v1";
  const cfg = (window.NINA_CONFIG && window.NINA_CONFIG.tracking) || {};

  let gtmLoaded = false;
  let pendingView = null;

  function logDebug(label, payload) {
    if (cfg.debug) {
      console.log("[NinaTrack]", label, payload || "");
    }
  }

  /**
   * Captura UTMs e parâmetros de campanha da URL atual e mantém na sessão
   */
  function captureUtms() {
    const params = new URLSearchParams(window.location.search);
    const keys = [
      "utm_source",
      "utm_medium",
      "utm_campaign",
      "utm_content",
      "utm_term",
      "src",
      "vid",
      "p"
    ];

    let saved = {};
    try {
      saved = JSON.parse(sessionStorage.getItem(UTM_KEY) || "{}");
    } catch (_) {
      saved = {};
    }

    let changed = false;
    // Visita nova com outra origem: não mistura com a campanha anterior
    if (params.get("utm_source") || params.get("src")) saved = {};

    keys.forEach((k) => {
      const val = params.get(k);
      if (val && val.trim()) {
        saved[k] = val.trim().slice(0, 120);
        changed = true;
      }
    });

    // Aliases amigáveis (?src=tiktok&vid=regata_v1 -> utm_source / utm_content)
    if (saved.src && !saved.utm_source) saved.utm_source = saved.src;
    if (saved.vid && !saved.utm_content) saved.utm_content = saved.vid;

    // Se veio sem UTM mas com referrer externo, registra a origem básica
    if (!saved.utm_source && document.referrer) {
      try {
        const refHost = new URL(document.referrer).hostname.replace(/^www\./, "");
        if (refHost && refHost !== window.location.hostname) {
          saved.utm_source = refHost;
          saved.utm_medium = saved.utm_medium || "referral";
          changed = true;
        }
      } catch (_) {}
    }

    if (changed) {
      try {
        sessionStorage.setItem(UTM_KEY, JSON.stringify(saved));
      } catch (_) {}
    }

    return saved;
  }

  function getUtms() {
    try {
      return JSON.parse(sessionStorage.getItem(UTM_KEY) || "{}");
    } catch (_) {
      return {};
    }
  }

  function getConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY); // "accepted" | "essential" | null
    } catch (_) {
      return null;
    }
  }

  function setConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (_) {}
  }

  function clearConsent() {
    try {
      localStorage.removeItem(CONSENT_KEY);
    } catch (_) {}
  }

  /**
   * Carrega o Tag Manager (só com aceite). As tags de cada plataforma ficam nele.
   */
  function loadTagManager() {
    const id = (cfg.gtmId || "").trim();
    if (!id || gtmLoaded || getConsent() !== "accepted") return;
    gtmLoaded = true;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtm.js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);
    logDebug("Tag Manager carregado", id);

    // Produto que já estava aberto quando a pessoa aceitou os cookies
    if (pendingView) {
      pushEvent(pendingView);
      pendingView = null;
    }
  }

  /**
   * Envia um evento ao dataLayer. Sem aceite, nada é enviado.
   */
  function pushEvent(payload) {
    logDebug(payload.event, payload);
    if (getConsent() !== "accepted") return false;
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(payload);
    return true;
  }

  /**
   * Apaga os cookies de medição já gravados neste site
   */
  function clearTrackingCookies() {
    const prefixes = ["_ga", "_gid", "_gcl", "_fbp", "_fbc", "_tt", "ttcsid", "_pin", "_derived_epik", "_epik"];
    const host = window.location.hostname;
    const domains = ["", "; domain=" + host, "; domain=." + host];
    const parts = host.split(".");
    if (parts.length > 2) domains.push("; domain=." + parts.slice(1).join("."));

    document.cookie.split(";").forEach((item) => {
      const name = item.split("=")[0].trim();
      if (!prefixes.some((p) => name.indexOf(p) === 0)) return;
      domains.forEach((d) => {
        document.cookie = name + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
      });
    });
  }

  /**
   * Rede de origem da visita: define o link de afiliado e o relatório por rede
   */
  function getNetwork() {
    const src = String(getUtms().utm_source || "").toLowerCase();
    if (src === "ig" || src.includes("instagram")) return "instagram";
    if (src.includes("tiktok")) return "tiktok";
    if (src === "fb" || src.includes("facebook")) return "facebook";
    if (src === "pin" || src.includes("pinterest")) return "pinterest";
    return "outros";
  }

  function parsePriceNumber(priceStr) {
    if (!priceStr) return 0;
    const cleaned = String(priceStr)
      .replace(/[^\d,\.]/g, "")
      .replace(/\.(?=\d{3})/g, "")
      .replace(",", ".");
    const num = parseFloat(cleaned);
    return Number.isFinite(num) ? num : 0;
  }

  /**
   * Eventos padronizados (nomes usados pelos acionadores do Tag Manager)
   * Nunca incluir aqui nome, WhatsApp ou e-mail de quem visita.
   */
  function productPayload(event, product, placement) {
    return {
      event: event,
      product_code: product.codigo,
      product_name: product.titulo,
      product_category: product.categoria,
      product_price: parsePriceNumber(product.preco_ref), // informativo, não é receita
      placement: placement || "catalog",
      network: getNetwork()
    };
  }

  function trackProductView(product) {
    const payload = productPayload("view_item", product, "spotlight");
    if (!pushEvent(payload) && !getConsent()) pendingView = payload;
  }

  function trackProductClick(product, placement) {
    pushEvent(productPayload("shopee_click", product, placement));
  }

  function trackShare(product) {
    pushEvent(productPayload("share", product, "copy_link"));
  }

  function trackVipClick(mode) {
    pushEvent({ event: "vip_click", placement: mode || "direct", network: getNetwork() });
  }

  function trackCrmSubmit(interests) {
    pushEvent({
      event: "generate_lead",
      interests: (interests || []).join(", ") || "Geral",
      product_code: getUtms().p || "",
      placement: "crm_form",
      network: getNetwork()
    });
  }

  function trackSearch(term, count) {
    if (!term || term.length < 2) return;
    // Descarta e-mail ou telefone digitado por engano na busca
    if (term.includes("@") || term.replace(/\D/g, "").length >= 8) return;
    pushEvent({ event: "search", search_term: term.slice(0, 80), results_count: count, network: getNetwork() });
  }

  function trackCategoryFilter(category) {
    pushEvent({ event: "filter_category", filter_category: category, network: getNetwork() });
  }

  /**
   * Controle do Banner LGPD
   */
  function initConsentBanner() {
    const banner = document.getElementById("lgpd-banner");
    const acceptBtn = document.getElementById("lgpd-accept");
    const essentialBtn = document.getElementById("lgpd-essential");
    const reopenBtn = document.getElementById("reopen-cookies");

    function showBanner() {
      if (banner) {
        banner.hidden = false;
        requestAnimationFrame(() => banner.classList.add("is-visible"));
      }
    }

    function hideBanner() {
      if (banner) {
        banner.classList.remove("is-visible");
        setTimeout(() => {
          banner.hidden = true;
        }, 220);
      }
    }

    const current = getConsent();
    if (current === "accepted") {
      loadTagManager();
    } else if (!current) {
      // Pequeno atraso para não atrapalhar a primeira pintura da vitrine
      setTimeout(showBanner, 450);
    }

    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        setConsent("accepted");
        hideBanner();
        loadTagManager();
      });
    }

    if (essentialBtn) {
      essentialBtn.addEventListener("click", function () {
        setConsent("essential");
        pendingView = null;
        hideBanner();
        clearTrackingCookies();
        // Se as tags já estavam ativas, recarrega para desligá-las de fato
        if (gtmLoaded) window.location.reload();
      });
    }

    if (reopenBtn) {
      reopenBtn.addEventListener("click", function (e) {
        e.preventDefault();
        showBanner();
      });
    }
  }

  // Inicializa UTMs imediatamente e banner ao carregar DOM
  captureUtms();

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initConsentBanner);
  } else {
    initConsentBanner();
  }

  window.NinaTrack = {
    getUtms,
    getNetwork,
    getConsent,
    clearConsent,
    trackProductView,
    trackProductClick,
    trackShare,
    trackVipClick,
    trackCrmSubmit,
    trackSearch,
    trackCategoryFilter
  };
})();
