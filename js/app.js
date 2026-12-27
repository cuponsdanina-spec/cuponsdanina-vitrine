/**
 * ============================================================================
 * LÓGICA DA VITRINE — @cuponsdanina
 * ============================================================================
 * - Carrega data/produtos.json e renderiza vitrine mobile-first
 * - Suporta deep link por produto (?p=02, #02 ou /02) com destaque no topo
 * - Busca instantânea sem acentos (#código, nome, categoria ou tags)
 * - Filtros dinâmicos de categoria + contagem
 * - Formulário CRM conectado ao Netlify Forms (+ UTMs ocultas)
 */
(function () {
  "use strict";

  const config = window.NINA_CONFIG || {};
  const track = window.NinaTrack || {
    getUtms: () => ({}),
    getNetwork: () => "outros",
    trackProductView: () => {},
    trackShare: () => {},
    trackProductClick: () => {},
    trackVipClick: () => {},
    trackCrmSubmit: () => {},
    trackSearch: () => {},
    trackCategoryFilter: () => {}
  };

  let allProducts = [];
  let activeCategory = "Todos";
  let searchQuery = "";
  let spotlightCode = null;
  let searchDebounce = null;
  let toastTimer = null;

  const SOCIAL_ICONS = {
    instagram: {
      label: "Instagram",
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.2c3.2 0 3.6 0 4.9.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1.1.4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.9c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1.1.4-2.2.4-1.3.1-1.6.1-4.9.1s-3.6 0-4.9-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1.1-.4-2.2-.1-1.3-.1-1.6-.1-4.9s0-3.6.1-4.9c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1.1-.4 2.2-.4 1.3-.1 1.6-.1 4.9-.1zm0-2.2C8.7 0 8.3 0 7.1.1 5.8.1 4.9.3 4.1.6c-.8.3-1.5.7-2.2 1.4C1.2 2.7.8 3.4.5 4.2.2 5 .1 5.9 0 7.1 0 8.3 0 8.7 0 12s0 3.7.1 4.9c.1 1.2.2 2.1.5 2.9.3.8.7 1.5 1.4 2.2.7.7 1.4 1.1 2.2 1.4.8.3 1.7.5 2.9.5 1.2.1 1.6.1 4.9.1s3.7 0 4.9-.1c1.2-.1 2.1-.2 2.9-.5.8-.3 1.5-.7 2.2-1.4.7-.7 1.1-1.4 1.4-2.2.3-.8.5-1.7.5-2.9.1-1.2.1-1.6.1-4.9s0-3.7-.1-4.9c-.1-1.2-.2-2.1-.5-2.9-.3-.8-.7-1.5-1.4-2.2-.7-.7-1.4-1.1-2.2-1.4-.8-.3-1.7-.5-2.9-.5C15.7 0 15.3 0 12 0zm0 5.8a6.2 6.2 0 1 0 0 12.4 6.2 6.2 0 0 0 0-12.4zm0 10.2a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.4-11.8a1.44 1.44 0 1 0 0 2.88 1.44 1.44 0 0 0 0-2.88z"/></svg>'
    },
    tiktok: {
      label: "TikTok",
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/></svg>'
    },
    pinterest: {
      label: "Pinterest",
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z"/></svg>'
    },
    facebook: {
      label: "Facebook",
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>'
    },
    shopee: {
      label: "Shopee Vídeos",
      svg: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 6V5a4 4 0 0 0-8 0v1H4a1 1 0 0 0-1 1.1l1.4 13A2 2 0 0 0 6.39 22h11.22a2 2 0 0 0 1.99-1.9L21 7.1A1 1 0 0 0 20 6h-4zm-6-1a2 2 0 0 1 4 0v1h-4V5zm2 5c2.2 0 3.7 1.2 3.7 2.8 0 1.3-.8 2.2-2.6 2.7l-1.4.4c-.9.2-1.3.5-1.3 1 0 .6.6 1 1.6 1 1 0 1.9-.4 2.5-.9l1 1.5c-.9.8-2.1 1.2-3.6 1.2-2.2 0-3.7-1.1-3.7-2.8 0-1.4.9-2.2 2.7-2.7l1.3-.4c.9-.2 1.3-.5 1.3-1 0-.6-.6-1-1.5-1-.9 0-1.7.3-2.4.8l-.9-1.5c.9-.7 2.1-1.1 3.4-1.1z"/></svg>'
    }
  };

  function normalizeText(str) {
    return String(str || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  }

  function normalizeCode(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return null;
    return digits.padStart(2, "0");
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = message;
    el.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("is-visible"), 2600);
  }

  /**
   * Detecta deep link (?p=02, /02 ou #02)
   */
  function detectSpotlightCode() {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get("p") || params.get("produto") || params.get("code");
    if (fromQuery) return normalizeCode(fromQuery);

    const pathMatch = window.location.pathname.match(/^\/(\d{1,3})\/?$/);
    if (pathMatch) return normalizeCode(pathMatch[1]);

    if (window.location.hash) {
      const fromHash = normalizeCode(window.location.hash);
      if (fromHash) return fromHash;
    }
    return null;
  }

  /**
   * Inicializa cabeçalho, ícones sociais e banner VIP
   */
  function hydrateBrandAndLinks() {
    const socialsEl = document.getElementById("social-links");
    if (socialsEl && config.socials) {
      const items = Object.keys(SOCIAL_ICONS)
        .filter((key) => config.socials[key] && config.socials[key].trim())
        .map((key) => {
          const meta = SOCIAL_ICONS[key];
          return `
            <a class="social-pill" href="${escapeHtml(config.socials[key])}" target="_blank" rel="noopener noreferrer" aria-label="${meta.label} @cuponsdanina" title="${meta.label}">
              ${meta.svg}
              <span>${meta.label}</span>
            </a>
          `;
        });
      socialsEl.innerHTML = items.join("");
    }

    const vipCard = document.getElementById("vip-card");
    const vipCfg = config.whatsappVip;
    if (!vipCard) return;

    if (!vipCfg || !vipCfg.enabled) {
      vipCard.hidden = true;
      return;
    }

    const hasDirectUrl = Boolean(vipCfg.url && vipCfg.url.trim());
    const titleEl = vipCard.querySelector(".vip-title");
    const subEl = vipCard.querySelector(".vip-subtitle");
    const ctaEl = vipCard.querySelector(".vip-cta");

    if (titleEl && vipCfg.title) titleEl.textContent = vipCfg.title;
    if (subEl && vipCfg.subtitle) subEl.textContent = vipCfg.subtitle;
    if (ctaEl) ctaEl.textContent = hasDirectUrl ? vipCfg.ctaDirect || "Entrar grátis" : vipCfg.ctaWaitlist || "Quero entrar";

    if (hasDirectUrl) {
      vipCard.href = vipCfg.url;
      vipCard.target = "_blank";
      vipCard.rel = "noopener noreferrer";
      vipCard.addEventListener("click", () => track.trackVipClick("direct"));
    } else {
      vipCard.href = "#crm-section";
      vipCard.removeAttribute("target");
      vipCard.addEventListener("click", (e) => {
        e.preventDefault();
        track.trackVipClick("waitlist_scroll");
        const crm = document.getElementById("crm-section");
        if (crm) {
          crm.scrollIntoView({ behavior: "smooth", block: "center" });
          const firstInput = crm.querySelector('input[name="nome"]');
          if (firstInput) setTimeout(() => firstInput.focus(), 420);
        }
      });
    }
  }

  /**
   * Link de afiliado da rede de onde a pessoa veio (cada um tem seu sub_id na Shopee)
   */
  function affiliateLink(product) {
    const links = product.links || {};
    return String(links[track.getNetwork()] || links.outros || product.link_afiliado || "").trim();
  }

  /**
   * Gera HTML de um card de produto (normal ou spotlight)
   */
  function buildProductCard(product, isSpotlight) {
    const placement = isSpotlight ? "spotlight" : "catalog";
    const link = affiliateLink(product);
    const safeLink = escapeHtml(link);
    const hasLink = Boolean(link);
    const badgeHtml = product.badge
      ? `<span class="badge-highlight">${escapeHtml(product.badge)}</span>`
      : "";

    return `
      <article class="product-card ${isSpotlight ? "product-card--spotlight" : ""}" data-code="${escapeHtml(product.codigo)}">
        <div class="product-media">
          <img
            src="${escapeHtml(product.imagem)}"
            alt="${escapeHtml(product.titulo)} — usado pela Nina"
            width="640"
            height="800"
            loading="${isSpotlight ? "eager" : "lazy"}"
            decoding="async"
          />
          <span class="badge-code">#${escapeHtml(product.codigo)}</span>
          ${badgeHtml}
        </div>

        <div class="product-body">
          <div class="product-meta">
            <span class="meta-category">${escapeHtml(product.categoria)}</span>
            <span class="meta-rating" aria-label="Nota ${escapeHtml(product.nota)} e ${escapeHtml(product.vendas)}">
              ★ ${escapeHtml(product.nota)} · ${escapeHtml(product.vendas)}
            </span>
          </div>

          <h3 class="product-title">${escapeHtml(product.titulo)}</h3>

          <div class="product-price-row">
            <span class="product-price">~${escapeHtml(product.preco_ref)}</span>
            <span class="product-price-note">c/ cupom na Shopee*</span>
          </div>

          <p class="product-tip">
            <strong>Dica da Nina:</strong> ${escapeHtml(product.dica_nina)}
          </p>

          <div class="product-actions">
            ${
              hasLink
                ? `<a
                    class="btn-shopee"
                    href="${safeLink}"
                    target="_blank"
                    rel="noopener noreferrer sponsored"
                    data-product-code="${escapeHtml(product.codigo)}"
                    data-placement="${placement}"
                  >
                    <span>Ver na Shopee com cupom</span>
                    <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M11 3h6v6h-2V6.41l-7.29 7.3-1.42-1.42L13.59 5H11V3zM5 5h4v2H7v6h6v-2h2v4a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5z"/></svg>
                  </a>`
                : `<button class="btn-shopee btn-shopee--disabled" type="button" disabled>Em breve na Shopee</button>`
            }
            <button
              class="btn-share-icon"
              type="button"
              data-share-code="${escapeHtml(product.codigo)}"
              aria-label="Copiar link do achadinho #${escapeHtml(product.codigo)}"
              title="Copiar link deste achadinho"
            >
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M16 1H4a2 2 0 0 0-2 2v14h2V3h12V1zm3 4H8a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h11a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2zm0 16H8V7h11v14z"/></svg>
            </button>
          </div>
        </div>
      </article>
    `;
  }

  /**
   * Renderiza bloco de destaque quando a URL vier com ?p=01 ou #02
   */
  function renderSpotlight() {
    const wrap = document.getElementById("spotlight-section");
    const slot = document.getElementById("spotlight-slot");
    if (!wrap || !slot) return;

    if (!spotlightCode) {
      wrap.hidden = true;
      return;
    }

    const found = allProducts.find((p) => p.codigo === spotlightCode);
    if (!found) {
      wrap.hidden = true;
      return;
    }

    slot.innerHTML = buildProductCard(found, true);
    wrap.hidden = false;
    track.trackProductView(found);
  }

  /**
   * Renderiza filtros de categoria dinamicamente
   */
  function renderCategories() {
    const container = document.getElementById("category-filters");
    if (!container) return;

    const counts = { Todos: allProducts.length };
    allProducts.forEach((p) => {
      counts[p.categoria] = (counts[p.categoria] || 0) + 1;
    });

    const categories = Object.keys(counts);
    container.innerHTML = categories
      .map((cat) => {
        const active = cat === activeCategory;
        return `
          <button
            type="button"
            class="filter-chip ${active ? "is-active" : ""}"
            data-category="${escapeHtml(cat)}"
            aria-pressed="${active ? "true" : "false"}"
          >
            ${escapeHtml(cat)} <span class="chip-count">${counts[cat]}</span>
          </button>
        `;
      })
      .join("");
  }

  /**
   * Filtra e renderiza o catálogo principal
   */
  function renderCatalog() {
    const grid = document.getElementById("products-grid");
    const emptyState = document.getElementById("empty-state");
    const countLabel = document.getElementById("catalog-count");
    if (!grid) return;

    const q = normalizeText(searchQuery);
    const qDigits = normalizeCode(searchQuery);

    const filtered = allProducts.filter((p) => {
      const catMatch = activeCategory === "Todos" || p.categoria === activeCategory;
      if (!catMatch) return false;

      if (!q) return true;

      const haystack = normalizeText(
        [p.codigo, "#" + p.codigo, p.titulo, p.categoria, p.dica_nina, (p.tags || []).join(" ")].join(" ")
      );
      if (haystack.includes(q)) return true;
      if (qDigits && p.codigo === qDigits) return true;
      return false;
    });

    if (countLabel) {
      countLabel.textContent =
        filtered.length === 1 ? "1 achadinho disponível" : `${filtered.length} achadinhos disponíveis`;
    }

    if (filtered.length === 0) {
      grid.innerHTML = "";
      if (emptyState) emptyState.hidden = false;
      return;
    }

    if (emptyState) emptyState.hidden = true;
    grid.innerHTML = filtered.map((p) => buildProductCard(p, false)).join("");
  }

  /**
   * Delegação de eventos para cliques em produtos e copiar link
   */
  function bindProductInteractions() {
    document.addEventListener("click", function (e) {
      const link = e.target.closest("a.btn-shopee[data-product-code]");
      if (link) {
        const code = link.getAttribute("data-product-code");
        const placement = link.getAttribute("data-placement") || "catalog";
        const product = allProducts.find((p) => p.codigo === code);
        if (product) {
          track.trackProductClick(product, placement);
        }
        return;
      }

      const shareBtn = e.target.closest("button[data-share-code]");
      if (shareBtn) {
        const code = shareBtn.getAttribute("data-share-code");
        const shared = allProducts.find((p) => p.codigo === code);
        if (shared) track.trackShare(shared);
        const baseUrl = window.location.origin + window.location.pathname.replace(/index\.html$/, "");
        const shareUrl = `${baseUrl}?p=${code}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard
            .writeText(shareUrl)
            .then(() => showToast(`Link do achadinho #${code} copiado!`))
            .catch(() => showToast(`Código #${code}: use ${shareUrl}`));
        } else {
          showToast(`Achadinho #${code} selecionado!`);
        }
      }
    });
  }

  /**
   * Busca e filtros
   */
  function bindSearchAndFilters() {
    const searchInput = document.getElementById("product-search");
    const clearBtn = document.getElementById("search-clear");
    const filtersEl = document.getElementById("category-filters");
    const resetEmptyBtn = document.getElementById("reset-filters");
    const dismissSpotlightBtn = document.getElementById("dismiss-spotlight");

    if (searchInput) {
      searchInput.addEventListener("input", function () {
        searchQuery = searchInput.value;
        if (clearBtn) clearBtn.hidden = !searchQuery;
        renderCatalog();

        clearTimeout(searchDebounce);
        searchDebounce = setTimeout(() => {
          const cards = document.querySelectorAll("#products-grid .product-card").length;
          track.trackSearch(searchQuery.trim(), cards);
        }, 700);
      });
    }

    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", function () {
        searchInput.value = "";
        searchQuery = "";
        clearBtn.hidden = true;
        renderCatalog();
        searchInput.focus();
      });
    }

    if (filtersEl) {
      filtersEl.addEventListener("click", function (e) {
        const btn = e.target.closest(".filter-chip[data-category]");
        if (!btn) return;
        activeCategory = btn.getAttribute("data-category");
        renderCategories();
        renderCatalog();
        track.trackCategoryFilter(activeCategory);
      });
    }

    if (resetEmptyBtn && searchInput) {
      resetEmptyBtn.addEventListener("click", function () {
        searchInput.value = "";
        searchQuery = "";
        activeCategory = "Todos";
        if (clearBtn) clearBtn.hidden = true;
        renderCategories();
        renderCatalog();
      });
    }

    if (dismissSpotlightBtn) {
      dismissSpotlightBtn.addEventListener("click", function () {
        spotlightCode = null;
        renderSpotlight();
      });
    }
  }

  /**
   * Preenche UTMs ocultas e gerencia envio do Formulário CRM (Netlify Forms)
   */
  function initCrmForm() {
    const form = document.getElementById("crm-form");
    if (!form) return;

    const statusEl = document.getElementById("crm-status");
    const submitBtn = document.getElementById("crm-submit");
    const utms = track.getUtms();

    // Popula campos ocultos para aparecerem no CSV do Netlify Forms
    const hiddenMap = {
      utm_source: utms.utm_source || "direct",
      utm_medium: utms.utm_medium || "",
      utm_campaign: utms.utm_campaign || "",
      utm_content: utms.utm_content || "",
      produto_origem: spotlightCode || utms.p || "",
      pagina_url: window.location.href
    };

    Object.keys(hiddenMap).forEach((name) => {
      const input = form.querySelector(`input[name="${name}"]`);
      if (input) input.value = hiddenMap[name];
    });

    form.addEventListener("submit", async function (e) {
      e.preventDefault();

      const contato = (form.querySelector('input[name="contato"]')?.value || "").trim();
      const lgpdChecked = form.querySelector('input[name="lgpd_aceite"]')?.checked;

      if (!contato || contato.length < 5) {
        setStatus("Informe um WhatsApp ou e-mail válido para receber os cupons.", "error");
        return;
      }
      if (!lgpdChecked) {
        setStatus("Marque a caixinha de consentimento LGPD para continuar.", "error");
        return;
      }

      const checkedInterests = Array.from(form.querySelectorAll('input[name="interesses_chk"]:checked')).map(
        (el) => el.value
      );
      const interessesHidden = form.querySelector('input[name="interesses"]');
      if (interessesHidden) {
        interessesHidden.value = checkedInterests.length ? checkedInterests.join(", ") : "Geral";
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = "Enviando...";
      }

      const formData = new FormData(form);
      formData.delete("interesses_chk");
      const encoded = new URLSearchParams(formData).toString();

      try {
        const isLocal =
          window.location.hostname === "localhost" ||
          window.location.hostname === "127.0.0.1" ||
          window.location.protocol === "file:";

        if (!isLocal) {
          const resp = await fetch("/", {
            method: "POST",
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
            body: encoded
          });
          if (!resp.ok) throw new Error("Falha no envio");

          // Webhook opcional V2 (ex.: Google Sheets / Brevo)
          if (config.crm && config.crm.webhookUrl) {
            fetch(config.crm.webhookUrl, {
              method: "POST",
              mode: "no-cors",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(Object.fromEntries(formData.entries()))
            }).catch(() => {});
          }
        }

        track.trackCrmSubmit(checkedInterests);
        form.reset();
        setStatus(
          isLocal
            ? "Cadastro validado em modo local! No Netlify, esse lead será salvo automaticamente no seu painel CRM."
            : "Pronto! Você entrou pra lista VIP da Nina ✨ Fique de olho nos próximos cupons!",
          "success"
        );
        showToast("Cadastro confirmado! ✨");
      } catch (_) {
        setStatus("Ops, não foi possível enviar agora. Tente novamente em instantes.", "error");
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = "Quero receber cupons ✨";
        }
      }
    });

    function setStatus(msg, type) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.className = "crm-status is-" + type;
      statusEl.hidden = false;
    }
  }

  /**
   * Carrega catálogo JSON e inicializa a página
   */
  async function init() {
    spotlightCode = detectSpotlightCode();
    hydrateBrandAndLinks();
    bindProductInteractions();
    bindSearchAndFilters();
    initCrmForm();

    try {
      const resp = await fetch("data/produtos.json", { cache: "no-cache" });
      if (!resp.ok) throw new Error("HTTP " + resp.status);
      const data = await resp.json();
      allProducts = (Array.isArray(data) ? data : []).filter((p) => p && p.ativo !== false);
    } catch (err) {
      console.error("Erro ao carregar produtos.json:", err);
      allProducts = [];
    }

    renderSpotlight();
    renderCategories();
    renderCatalog();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
