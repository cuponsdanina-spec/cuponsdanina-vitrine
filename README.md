# Vitrine Própria `@cuponsdanina` (GitHub + Netlify)

Vitrine mobile-first em HTML, CSS e JavaScript puro para substituir o Linktree, com busca por código (`#01`, `#02`), filtros por categoria, destaque automático por deep link (`/02` ou `/?p=02`), estrutura pronta para **GA4 + Meta Pixel + TikTok Pixel + Pinterest Tag** (respeitando LGPD) e captura de leads CRM via **Netlify Forms**.

---

## Como atualizar no dia a dia

### 1. Adicionar um novo produto
1. Salve a foto da peça em `assets/img/` (ideal: `.webp` proporção `4:5`, `640×800`).
2. Abra `data/produtos.json` e adicione um novo objeto com `codigo`, `titulo`, `categoria`, `preco_ref`, `dica_nina` e o link curto oficial `s.shopee.com.br/...` gerado no Painel de Afiliado Shopee.
3. Faça commit/push no GitHub — o Netlify atualiza o site automaticamente em ~15 segundos.

### 2. Ativar Grupo VIP WhatsApp e Pixels de Rastreamento
Abra `js/config.js` e cole:
- `whatsappVip.url`: link de convite do Grupo ou Canal VIP no WhatsApp.
- `tracking.ga4Id`, `metaPixelId`, `tiktokPixelId`, `pinterestTagId`: seus IDs conforme for criando cada conta. Campos vazios são ignorados automaticamente.

### 3. Exportar leads do CRM (Netlify Forms)
No painel do Netlify: **Site → Forms → `crm-cuponsdanina` → Download as CSV**.
O CSV já vem com nome, contato, interesses e as colunas ocultas `utm_source`, `utm_campaign`, `utm_content` e `produto_origem`.

---

## Rotas curtas e links com UTM prontos
- **Bio TikTok:** `https://cuponsdanina.netlify.app/?utm_source=tiktok&utm_medium=bio&utm_campaign=perfil`
- **Bio Instagram:** `https://cuponsdanina.netlify.app/?utm_source=instagram&utm_medium=bio&utm_campaign=perfil`
- **Link direto destaque Regata (`#02`):** `https://cuponsdanina.netlify.app/02?utm_source=facebook&utm_medium=reels&utm_campaign=regata_bojo`
- **Link direto destaque Calça Flare (`#01`):** `https://cuponsdanina.netlify.app/01?utm_source=pinterest&utm_medium=pin&utm_campaign=calca_flare`
