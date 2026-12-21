// Coordonnées, filtres et grille des produits.
let activeCategory = "Tous";
let filterInStockOnly = false;
let searchQuery = "";

const WA_ICON = '<svg class="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24"><path d="M12.031 6.172c-3.181 0-5.767 2.586-5.768 5.766-.001 1.298.38 2.27 1.019 3.287l-.711 2.598 2.664-.698c.969.585 1.761.88 2.796.88 3.183 0 5.769-2.587 5.77-5.767.001-3.181-2.586-5.766-5.77-5.766zm9.969 5.768c0 5.518-4.482 10-10 10-1.748 0-3.385-.45-4.819-1.242l-5.181 1.355 1.378-5.038c-.895-1.488-1.378-3.187-1.378-5.075 0-5.518 4.482-10 10-10s10 4.482 10 10z"/></svg>';

function updateSettingsDOM() {
  const waUrl = whatsappUrl("Bonjour Golden Dago, je souhaite des informations sur vos croquettes en stock.");
  ["navWhatsAppBtn", "heroWhatsAppBtn", "footerWhatsAppBtn"].forEach(id => { $(id).href = waUrl; });
  $("navPhoneBtn").href = "tel:" + (settings.phone || "").replace(/[^0-9+]/g, "");
  $("navPhoneText").textContent = settings.phone || "Appeler";
  $("contactPhoneDisplay").textContent = settings.phone;
  $("footerFacebookBtn").href = safeUrl(settings.facebook, "#");
  $("contactAddress").textContent = settings.address;
  $("topAnnouncement").textContent = settings.announcement;
  $("contactSellerDisplay").textContent = settings.seller;
  $("contactSellerCall").href = "tel:" + (settings.seller || "").replace(/[^0-9+]/g, "");
}

function renderCategoryTabs() {
  const categories = [...new Set(products.map(p => p.category).filter(Boolean))];
  $("categoryList").innerHTML = categories.map(c => `<option value="${escapeHtml(c)}">`).join("");
  const tabs = ["Tous", ...categories];
  if (!tabs.includes(activeCategory)) activeCategory = "Tous";
  $("categoryTabsContainer").innerHTML = tabs.map(cat => `
    <button data-cat="${escapeHtml(cat)}" aria-pressed="${cat === activeCategory}" class="category-tab-btn px-4 py-2 rounded-xl border whitespace-nowrap transition ${
      cat === activeCategory
        ? "bg-[#1B4332] text-white border-[#1B4332] font-semibold shadow-soft"
        : "bg-white text-stone-700 border-stone-200/80 hover:bg-stone-100"
    }">${escapeHtml(cat)}</button>`).join("");
}

function filteredProducts() {
  const q = searchQuery.toLowerCase().trim();
  return products.filter(p =>
    (activeCategory === "Tous" || p.category === activeCategory) &&
    (!filterInStockOnly || p.inStock) &&
    (!q || [p.name, p.badge, p.description].some(t => (t || "").toLowerCase().includes(q))));
}

function orderMessage(p, qty) {
  return `Bonjour Golden Dago, je souhaite commander : ${qty} × ${p.name} (${p.weight} - ${formatAriary(p.price)} l'unité, total ${formatAriary(p.price * qty)}). Avez-vous ce produit en stock à Tanà ?`;
}

function productCard(p) {
  const id = escapeHtml(p.id);
  const name = escapeHtml(p.name);
  const stock = p.inStock
    ? '<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B4332] bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200"><span class="w-1.5 h-1.5 rounded-full bg-[#2D6A4F]"></span> En stock</span>'
    : '<span class="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200"><span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span> Sur commande</span>';
  return `
    <article class="bg-white border border-stone-200/80 shadow-soft card-hover hover:-translate-y-0.5 rounded-2xl p-5 flex flex-col justify-between group relative transition-all duration-300">
      <div class="flex items-center justify-between mb-3">
        <span class="text-[10px] font-bold px-2.5 py-1 rounded-md bg-amber-100 text-amber-800 border border-amber-200">${escapeHtml(p.badge || p.category)}</span>
        ${stock}
      </div>
      <div class="w-full h-56 flex items-center justify-center p-3 rounded-xl bg-gradient-to-b from-amber-50 to-orange-100/50 border border-amber-100 mb-4 overflow-hidden">
        <img src="${escapeHtml(safeUrl(p.image, FALLBACK_IMG))}" alt="${name}" loading="lazy" decoding="async" class="product-img max-h-full max-w-full object-contain group-hover:scale-105 transition duration-500">
      </div>
      <div class="space-y-2 flex-1">
        <div class="flex items-start justify-between gap-2">
          <h3 class="text-base font-display font-semibold text-stone-900 group-hover:text-[#1B4332] transition line-clamp-2">${name}</h3>
          <span class="text-xs text-stone-500 font-medium whitespace-nowrap">${escapeHtml(p.weight)}</span>
        </div>
        <p class="text-xs text-stone-500 line-clamp-2 leading-relaxed font-light">${escapeHtml(p.description)}</p>
      </div>
      <div class="mt-5 pt-4 border-t border-stone-200/80 space-y-3">
        <div class="flex items-end justify-between gap-2">
          <div>
            <span class="text-[10px] uppercase tracking-wider text-stone-500 block">Prix Local</span>
            <span class="num text-lg font-semibold text-[#1B4332]">${formatAriary(p.price)}</span>
          </div>
          <label class="flex flex-col items-end text-[10px] uppercase tracking-wider text-stone-500">Quantité
            <input type="number" inputmode="numeric" min="1" step="1" value="1" aria-label="Quantité pour ${name}" class="qty-input mt-1 w-20 text-center num text-sm font-semibold text-stone-900 bg-white border border-stone-200 rounded-lg px-2 py-1.5 focus:outline-none focus:border-[#1B4332]">
          </label>
        </div>
        <div class="flex items-center gap-2">
          <button data-id="${id}" class="add-to-cart-btn flex-1 px-3 py-2.5 rounded-xl bg-[#D97706] hover:bg-[#B45309] text-white text-xs font-bold transition">+ Ajouter</button>
          <a href="${escapeHtml(whatsappUrl(orderMessage(p, 1)))}" data-id="${id}" target="_blank" rel="noopener" class="wa-order-btn flex-1 px-3 py-2.5 rounded-xl bg-[#1B4332] hover:bg-[#14301f] text-white text-xs font-bold transition flex items-center justify-center gap-1.5">${WA_ICON}<span>Commander</span></a>
        </div>
      </div>
    </article>`;
}

function renderProducts() {
  const grid = $("productsGrid");
  const list = productsLoading ? [] : filteredProducts();
  $("emptyState").classList.toggle("hidden", productsLoading || list.length > 0);
  grid.innerHTML = productsLoading
    ? '<p class="col-span-full text-center text-sm text-stone-500 py-16">Chargement des produits…</p>'
    : list.map(productCard).join("");
  grid.querySelectorAll(".product-img").forEach(img =>
    img.addEventListener("error", () => { img.src = FALLBACK_IMG; }, { once: true }));
}

function setStockFilter(active) {
  filterInStockOnly = active;
  const btn = $("toggleInStockOnly");
  ["bg-emerald-50", "border-[#1B4332]", "text-[#1B4332]"].forEach(c => btn.classList.toggle(c, active));
  btn.setAttribute("aria-pressed", active);
  $("stockFilterText").textContent = active ? "Afficher tout le stock" : "En stock uniquement";
}

function initCatalogue() {
  $("searchInput").addEventListener("input", e => { searchQuery = e.target.value; renderProducts(); });
  $("toggleInStockOnly").addEventListener("click", () => { setStockFilter(!filterInStockOnly); renderProducts(); });
  $("resetFiltersBtn").addEventListener("click", () => {
    activeCategory = "Tous";
    searchQuery = $("searchInput").value = "";
    setStockFilter(false);
    renderCategoryTabs();
    renderProducts();
  });
  $("categoryTabsContainer").addEventListener("click", e => {
    const btn = e.target.closest("[data-cat]");
    if (!btn) return;
    activeCategory = btn.dataset.cat;
    renderCategoryTabs();
    renderProducts();
  });
  $("productsGrid").addEventListener("click", e => {
    const target = e.target.closest(".add-to-cart-btn, .wa-order-btn");
    if (!target) return;
    const product = products.find(p => p.id === target.dataset.id);
    if (!product) return;
    const input = target.closest("article").querySelector(".qty-input");
    const qty = input.value = Math.max(1, parseInt(input.value, 10) || 1);
    if (target.classList.contains("add-to-cart-btn")) addToCart(product.id, +qty);
    else target.href = whatsappUrl(orderMessage(product, +qty));
  });
}
