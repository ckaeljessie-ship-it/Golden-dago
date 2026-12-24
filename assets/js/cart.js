// Panier et commande par WhatsApp.
const cartLines = () => Object.entries(cart)
  .map(([id, qty]) => ({ product: products.find(p => p.id === id), qty }))
  .filter(line => line.product);

function updateCartBadge() {
  $("cartCountBadge").textContent = Object.values(cart).reduce((a, b) => a + b, 0);
}

function setQuantity(id, qty) {
  if (qty > 0) cart[id] = qty; else delete cart[id];
  saveCart();
  updateCartBadge();
}

function addToCart(id, qty) {
  setQuantity(id, (cart[id] || 0) + qty);
  const p = products.find(x => x.id === id);
  showToast(`${qty} × ${p ? p.name : "Produit"} ajouté au panier !`);
}

function cartLine({ product, qty }) {
  const id = escapeHtml(product.id);
  return `
    <div class="flex items-center justify-between p-3 rounded-xl bg-[#FAF8F5] border border-stone-200/80 text-xs">
      <div class="flex items-center gap-3 flex-1 min-w-0 pr-2">
        <img src="${escapeHtml(safeUrl(product.image, FALLBACK_IMG))}" alt="" class="w-10 h-10 object-contain rounded bg-white p-1 flex-shrink-0">
        <div class="min-w-0">
          <p class="font-bold text-stone-900 truncate">${escapeHtml(product.name)}</p>
          <p class="text-stone-500 text-[11px]">${escapeHtml(product.weight)} · ${formatAriary(product.price)} / unité</p>
        </div>
      </div>
      <div class="flex items-center gap-2">
        <div class="flex items-center border border-stone-200/80 rounded-lg overflow-hidden bg-white">
          <button data-id="${id}" data-action="decrease" aria-label="Diminuer" class="px-2 py-1 text-stone-700 hover:bg-stone-100">-</button>
          <input type="number" inputmode="numeric" min="1" step="1" value="${qty}" data-id="${id}" aria-label="Quantité" class="cart-qty w-14 text-center py-1 num font-bold text-stone-900 bg-white focus:outline-none">
          <button data-id="${id}" data-action="increase" aria-label="Augmenter" class="px-2 py-1 text-stone-700 hover:bg-stone-100">+</button>
        </div>
        <button data-id="${id}" data-action="remove" aria-label="Retirer" class="text-red-600 hover:text-red-700 p-1">✕</button>
      </div>
    </div>`;
}

function renderCart() {
  const lines = cartLines();
  $("cartItemsList").innerHTML = lines.length
    ? lines.map(cartLine).join("")
    : '<p class="text-center py-12 text-xs text-stone-500">Votre panier est actuellement vide.</p>';
  $("cartTotalPrice").textContent = formatAriary(lines.reduce((t, l) => t + l.product.price * l.qty, 0));
}

function checkout() {
  const lines = cartLines();
  if (!lines.length) return showToast("Votre panier est vide !");
  const name = $("orderClientName").value.trim() || "Client";
  const address = $("orderClientAddress").value.trim() || "Antananarivo";
  const items = lines.map(({ product: p, qty }) => `• ${qty}x ${p.name} (${p.weight}) : ${formatAriary(p.price * qty)}`);
  const total = lines.reduce((t, l) => t + l.product.price * l.qty, 0);
  window.open(whatsappUrl([
    "*COMMANDE GOLDEN DAGO - FRANCE CROQUETTES*", "",
    `👤 Client : ${name}`, `📍 Lieu de livraison : ${address}`, "",
    "*Articles commandés :*", ...items, "",
    `*TOTAL : ${formatAriary(total)}*`, "",
    "Merci de me confirmer la disponibilité et les modalités de livraison à Madagascar."
  ].join("\n")), "_blank", "noopener");
}

function initCart() {
  const modal = $("cartModal");
  const close = () => modal.classList.add("hidden");
  $("openCartBtn").addEventListener("click", () => { renderCart(); modal.classList.remove("hidden"); });
  $("closeCartBtn").addEventListener("click", close);
  $("closeCartBackdrop").addEventListener("click", close);
  $("checkoutWhatsAppBtn").addEventListener("click", checkout);
  $("cartItemsList").addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (!btn) return;
    const { id, action } = btn.dataset;
    setQuantity(id, action === "remove" ? 0 : (cart[id] || 0) + (action === "increase" ? 1 : -1));
    renderCart();
  });
  $("cartItemsList").addEventListener("change", e => {
    if (!e.target.matches(".cart-qty")) return;
    setQuantity(e.target.dataset.id, Math.max(1, parseInt(e.target.value, 10) || 1));
    renderCart();
  });
}
