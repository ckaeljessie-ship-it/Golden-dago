// Espace administrateur : connexion, produits, coordonnées.
const PRODUCT_FIELDS = { formProductName: "name", formProductCategory: "category", formProductPrice: "price",
  formProductWeight: "weight", formProductBadge: "badge", formProductImage: "image", formProductDesc: "description" };
const SETTING_FIELDS = { settingWhatsApp: "whatsapp", settingPhone: "phone", settingFacebook: "facebook",
  settingAddress: "address", settingSeller: "seller", settingAnnouncement: "announcement" };
const ADMIN_TABS = { tabProductsBtn: "tabProductsContent", tabSettingsBtn: "tabSettingsContent", tabBackupBtn: "tabBackupContent" };

function renderAdminTable() {
  $("adminProductsTableBody").innerHTML = products.map(p => {
    const id = escapeHtml(p.id);
    return `
      <tr class="hover:bg-stone-50 transition">
        <td class="p-3"><div class="flex items-center gap-2">
          <img src="${escapeHtml(safeUrl(p.image, FALLBACK_IMG))}" alt="" class="w-8 h-8 object-contain rounded bg-[#FAF8F5] p-0.5">
          <div><p class="font-bold text-stone-900">${escapeHtml(p.name)}</p><p class="text-[10px] text-stone-500">${escapeHtml(p.weight)}</p></div>
        </div></td>
        <td class="p-3 text-stone-500">${escapeHtml(p.category)}</td>
        <td class="p-3 font-bold text-amber-700">${formatAriary(p.price)}</td>
        <td class="p-3"><button data-id="${id}" data-action="stock" class="text-[10px] font-bold px-2 py-1 rounded-full ${p.inStock ? "bg-emerald-50 text-[#1B4332] border border-emerald-200" : "bg-red-50 text-red-600 border border-red-200"}">${p.inStock ? "✓ En Stock" : "✗ Rupture"}</button></td>
        <td class="p-3 text-right space-x-2">
          <button data-id="${id}" data-action="edit" class="text-amber-700 hover:text-amber-800 font-semibold">Modifier</button>
          <button data-id="${id}" data-action="delete" class="text-red-600 hover:text-red-700 font-semibold">Supprimer</button>
        </td>
      </tr>`;
  }).join("");
}

function refreshCatalogue() {
  renderAdminTable();
  renderCategoryTabs();
  renderProducts();
}

function openProductForm(product) {
  $("formProductId").value = product ? product.id : "";
  Object.entries(PRODUCT_FIELDS).forEach(([field, key]) => { $(field).value = product ? product[key] : ""; });
  $("formProductInStock").checked = product ? product.inStock : true;
  $("productFormTitle").textContent = product ? "Modifier la référence : " + product.name : "Ajouter une croquette";
  $("productFormContainer").classList.remove("hidden");
  $("productFormContainer").scrollIntoView({ behavior: "smooth" });
}

const closeProductForm = () => $("productFormContainer").classList.add("hidden");

async function saveProduct() {
  const data = {};
  Object.entries(PRODUCT_FIELDS).forEach(([field, key]) => { data[key] = $(field).value.trim(); });
  data.price = parseInt(data.price, 10);
  data.inStock = $("formProductInStock").checked;
  if (!data.name || !data.category) return showToast("Saisissez un nom et une catégorie.");
  if (!(data.price > 0)) return showToast("Saisissez un prix valide.");
  data.image = safeUrl(data.image, FALLBACK_IMG);

  const editId = $("formProductId").value;
  const existing = products.find(p => p.id === editId);
  const product = existing
    ? Object.assign(existing, data)
    : { id: "prod-" + Date.now(), sort: Math.min(0, ...products.map(p => p.sort || 0)) - 1, ...data };
  if (!existing) products.unshift(product);
  closeProductForm();
  refreshCatalogue();
  await dbWrite(() => sb.from("products").upsert(productToRow(product)), existing ? "Produit modifié avec succès !" : "Nouveau produit ajouté !");
}

async function handleProductAction({ id, action }) {
  const product = products.find(p => p.id === id);
  if (!product) return;
  if (action === "edit") return openProductForm(product);
  if (action === "stock") {
    product.inStock = !product.inStock;
    refreshCatalogue();
    return dbWrite(() => sb.from("products").upsert(productToRow(product)), `Disponibilité mise à jour pour ${product.name}`);
  }
  if (!confirm(`Supprimer définitivement « ${product.name} » (${product.weight}) ?`)) return;
  products = products.filter(p => p !== product);
  refreshCatalogue();
  await dbWrite(() => sb.from("products").delete().eq("id", id), `Produit « ${product.name} » supprimé !`);
}

async function saveSettings() {
  Object.entries(SETTING_FIELDS).forEach(([field, key]) => { settings[key] = $(field).value.trim(); });
  updateSettingsDOM();
  renderProducts();
  const rows = SETTING_KEYS.map(k => ({ key: k, value: String(settings[k] ?? "") }));
  await dbWrite(() => sb.from("settings").upsert(rows), "Coordonnées de contact mises à jour !");
}

function selectAdminTab(buttonId) {
  Object.entries(ADMIN_TABS).forEach(([btn, content]) => {
    const active = btn === buttonId;
    $(content).classList.toggle("hidden", !active);
    ["border-[#D97706]", "text-amber-700"].forEach(c => $(btn).classList.toggle(c, active));
    ["border-transparent", "text-stone-500"].forEach(c => $(btn).classList.toggle(c, !active));
  });
}

function openAdmin() {
  Object.entries(SETTING_FIELDS).forEach(([field, key]) => { $(field).value = settings[key] || ""; });
  renderAdminTable();
  $("adminModal").classList.remove("hidden");
}

function toggleLogin(show) {
  $("loginModal").classList.toggle("hidden", !show);
  $("loginModal").classList.toggle("flex", show);
  $("loginErr").classList.add("hidden");
  if (show) $("loginEmail").focus();
}

async function requestAdmin() {
  if (productsLoading) return showToast("Chargement en cours, réessayez dans un instant.");
  if (!catalogueOnline) return showToast("Base de données injoignable : administration indisponible.");
  const { data } = await sb.auth.getSession();
  if (data.session) openAdmin(); else toggleLogin(true);
}

async function login(event) {
  event.preventDefault();
  $("loginSubmit").disabled = true;
  const { error } = await sb.auth.signInWithPassword({ email: $("loginEmail").value.trim(), password: $("loginPwd").value });
  $("loginSubmit").disabled = false;
  if (error) {
    $("loginErr").textContent = error.status === 400 ? "Email ou mot de passe incorrect." : "Connexion impossible, réessayez.";
    return $("loginErr").classList.remove("hidden");
  }
  $("loginPwd").value = "";
  toggleLogin(false);
  openAdmin();
}

function initAdmin() {
  const close = () => $("adminModal").classList.add("hidden");
  $("openAdminBtn").addEventListener("click", requestAdmin);
  $("closeAdminBtn").addEventListener("click", close);
  $("closeAdminBackdrop").addEventListener("click", close);
  $("loginForm").addEventListener("submit", login);
  $("loginCancel").addEventListener("click", () => toggleLogin(false));
  $("adminLogoutBtn").addEventListener("click", async () => {
    await sb.auth.signOut();
    close();
    showToast("Vous êtes déconnecté.");
  });
  Object.keys(ADMIN_TABS).forEach(btn => $(btn).addEventListener("click", () => selectAdminTab(btn)));
  $("toggleAddProductFormBtn").addEventListener("click", () => openProductForm(null));
  $("cancelProductFormBtn").addEventListener("click", closeProductForm);
  $("saveProductFormBtn").addEventListener("click", saveProduct);
  $("saveSettingsBtn").addEventListener("click", saveSettings);
  $("adminProductsTableBody").addEventListener("click", e => {
    const btn = e.target.closest("[data-action]");
    if (btn) handleProductAction(btn.dataset);
  });
}
