/**
 * ============================================================================
 * RASTREAMENTO, UTMs E CONSENTIMENTO LGPD — @cuponsdanina
 * ============================================================================
 * - Captura e preserva UTMs na sessão (sessionStorage) para atribuir cliques e CRM.
 * - Só carrega scripts de rastreamento (GA4, Meta, TikTok, Pinterest) após aceite LGPD.
 * - Dispara eventos padronizados sem jamais bloquear o clique do usuário na Shopee.
 */
(function () {
  "use strict";

  const CONSENT_KEY = "cuponsdanina_consent_v1";
  const UTM_KEY = "cuponsdanina_utms_v1";
  const cfg = (window.NINA_CONFIG && window.NINA_CONFIG.tracking) || {};

  let loaded = {
    ga4: false,
    meta: false,
    tiktok: false,
    pinterest: false
  };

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
   * Injeta scripts dinamicamente apenas para os IDs preenchidos em config.js
   */
  function injectGA4(id) {
    if (!id || loaded.ga4) return;
    loaded.ga4 = true;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(id);
    document.head.appendChild(s);

    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };
    window.gtag("js", new Date());
    window.gtag("config", id, { anonymize_ip: true });
    logDebug("GA4 loaded", id);
  }

  function injectMetaPixel(id) {
    if (!id || loaded.meta) return;
    loaded.meta = true;
    !(function (f, b, e, v, n, t, s) {
      if (f.fbq) return;
      n = f.fbq = function () {
        n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments);
      };
      if (!f._fbq) f._fbq = n;
      n.push = n;
      n.loaded = true;
      n.version = "2.0";
      n.queue = [];
      t = b.createElement(e);
      t.async = true;
      t.src = v;
      s = b.getElementsByTagName(e)[0];
      s.parentNode.insertBefore(t, s);
    })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");

    window.fbq("init", id);
    window.fbq("track", "PageView");
    logDebug("Meta Pixel loaded", id);
  }

  function injectTikTokPixel(id) {
    if (!id || loaded.tiktok) return;
    loaded.tiktok = true;
    !(function (w, d, t) {
      w.TiktokAnalyticsObject = t;
      var ttq = (w[t] = w[t] || []);
      ttq.methods = [
        "page",
        "track",
        "identify",
        "instances",
        "debug",
        "on",
        "off",
        "once",
        "ready",
        "alias",
        "group",
        "enableCookie",
        "disableCookie"
      ];
      ttq.setAndDefer = function (target, method) {
        target[method] = function () {
          target.push([method].concat(Array.prototype.slice.call(arguments, 0)));
        };
      };
      for (var i = 0; i < ttq.methods.length; i++) {
        ttq.setAndDefer(ttq, ttq.methods[i]);
      }
      ttq.instance = function (name) {
        var inst = ttq._i[name] || [];
        for (var n = 0; n < ttq.methods.length; n++) {
          ttq.setAndDefer(inst, ttq.methods[n]);
        }
        return inst;
      };
      ttq.load = function (pixelId, opts) {
        var url = "https://analytics.tiktok.com/i18n/pixel/events.js";
        ttq._i = ttq._i || {};
        ttq._i[pixelId] = [];
        ttq._i[pixelId]._u = url;
        ttq._t = ttq._t || {};
        ttq._t[pixelId] = +new Date();
        ttq._o = ttq._o || {};
        ttq._o[pixelId] = opts || {};
        var script = d.createElement("script");
        script.type = "text/javascript";
        script.async = true;
        script.src = url + "?sdkid=" + encodeURIComponent(pixelId) + "&lib=" + t;
        var first = d.getElementsByTagName("script")[0];
        first.parentNode.insertBefore(script, first);
      };
      ttq.load(id);
      ttq.page();
    })(window, document, "ttq");
    logDebug("TikTok Pixel loaded", id);
  }

  function injectPinterestTag(id) {
    if (!id || loaded.pinterest) return;
    loaded.pinterest = true;
    !(function (e) {
      if (!window.pintrk) {
        window.pintrk = function () {
          window.pintrk.queue.push(Array.prototype.slice.call(arguments));
        };
        var n = window.pintrk;
        n.queue = [];
        n.version = "3.0";
        var t = document.createElement("script");
        t.async = true;
        t.src = e;
        var r = document.getElementsByTagName("script")[0];
        r.parentNode.insertBefore(t, r);
      }
    })("https://s.pinimg.com/ct/core.js");

    window.pintrk("load", id);
    window.pintrk("page");
    logDebug("Pinterest Tag loaded", id);
  }

  function loadAllConfiguredPixels() {
    if (getConsent() !== "accepted") return;
    injectGA4((cfg.ga4Id || "").trim());
    injectMetaPixel((cfg.metaPixelId || "").trim());
    injectTikTokPixel((cfg.tiktokPixelId || "").trim());
    injectPinterestTag((cfg.pinterestTagId || "").trim());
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
   * Eventos padronizados
   */
  function trackProductClick(product, placement) {
    const utms = getUtms();
    const value = parsePriceNumber(product.preco_ref);
    const payload = {
      codigo: product.codigo,
      slug: product.slug,
      titulo: product.titulo,
      categoria: product.categoria,
      preco_ref: value,
      placement: placement || "grid",
      utm_source: utms.utm_source || "direct",
      utm_campaign: utms.utm_campaign || "",
      utm_content: utms.utm_content || ""
    };

    logDebug("trackProductClick", payload);
    if (getConsent() !== "accepted") return;

    if (typeof window.gtag === "function") {
      window.gtag("event", "select_item", {
        item_list_name: payload.placement,
        items: [
          {
            item_id: product.codigo,
            item_name: product.titulo,
            item_category: product.categoria,
            price: value
          }
        ],
        utm_source: payload.utm_source
      });
    }

    if (typeof window.fbq === "function") {
      window.fbq("track", "ViewContent", {
        content_ids: [product.slug],
        content_name: product.titulo,
        content_category: product.categoria,
        content_type: "product",
        value: value,
        currency: "BRL"
      });
      window.fbq("trackCustom", "CliqueProduto", payload);
    }

    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("ViewContent", {
        content_id: product.slug,
        content_name: product.titulo,
        content_category: product.categoria,
        value: value,
        currency: "BRL"
      });
      window.ttq.track("ClickButton", {
        content_id: product.slug,
        content_name: product.titulo
      });
    }

    if (typeof window.pintrk === "function") {
      window.pintrk("track", "lead", {
        lead_type: "product_click_" + product.categoria.toLowerCase(),
        product_id: product.codigo,
        product_name: product.titulo,
        value: value,
        currency: "BRL"
      });
    }
  }

  function trackVipClick(mode) {
    const utms = getUtms();
    const payload = {
      canal: "whatsapp_vip",
      mode: mode || "direct",
      utm_source: utms.utm_source || "direct"
    };
    logDebug("trackVipClick", payload);
    if (getConsent() !== "accepted") return;

    if (typeof window.gtag === "function") {
      window.gtag("event", "join_group", {
        group_id: "whatsapp_vip",
        method: payload.mode
      });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "Lead", { content_name: "Grupo VIP WhatsApp", content_category: "CRM" });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("ClickButton", { content_name: "Grupo VIP WhatsApp" });
    }
    if (typeof window.pintrk === "function") {
      window.pintrk("track", "lead", { lead_type: "whatsapp_vip" });
    }
  }

  function trackCrmSubmit(interests) {
    const utms = getUtms();
    const payload = {
      interesses: interests || [],
      utm_source: utms.utm_source || "direct",
      produto_origem: utms.p || ""
    };
    logDebug("trackCrmSubmit", payload);
    if (getConsent() !== "accepted") return;

    if (typeof window.gtag === "function") {
      window.gtag("event", "generate_lead", {
        lead_source: payload.utm_source,
        interests: (interests || []).join(", ")
      });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "CompleteRegistration", {
        content_name: "CRM Cupons da Nina",
        status: true
      });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("CompleteRegistration", { content_name: "CRM Cupons da Nina" });
    }
    if (typeof window.pintrk === "function") {
      window.pintrk("track", "signup", { lead_type: "crm_form" });
    }
  }

  function trackSearch(term, count) {
    if (!term || term.length < 2) return;
    logDebug("trackSearch", { term, count });
    if (getConsent() !== "accepted") return;

    if (typeof window.gtag === "function") {
      window.gtag("event", "search", { search_term: term, results_count: count });
    }
    if (typeof window.fbq === "function") {
      window.fbq("track", "Search", { search_string: term });
    }
    if (window.ttq && typeof window.ttq.track === "function") {
      window.ttq.track("Search", { query: term });
    }
    if (typeof window.pintrk === "function") {
      window.pintrk("track", "search", { search_query: term });
    }
  }

  function trackCategoryFilter(category) {
    logDebug("trackCategoryFilter", { category });
    if (getConsent() !== "accepted") return;

    if (typeof window.gtag === "function") {
      window.gtag("event", "filter_category", { category: category });
    }
    if (typeof window.fbq === "function") {
      window.fbq("trackCustom", "FiltroCategoria", { categoria: category });
    }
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
      loadAllConfiguredPixels();
    } else if (!current) {
      // Pequeno atraso para não atrapalhar a primeira pintura da vitrine
      setTimeout(showBanner, 450);
    }

    if (acceptBtn) {
      acceptBtn.addEventListener("click", function () {
        setConsent("accepted");
        hideBanner();
        loadAllConfiguredPixels();
      });
    }

    if (essentialBtn) {
      essentialBtn.addEventListener("click", function () {
        setConsent("essential");
        hideBanner();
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
    getConsent,
    clearConsent,
    trackProductClick,
    trackVipClick,
    trackCrmSubmit,
    trackSearch,
    trackCategoryFilter
  };
})();
