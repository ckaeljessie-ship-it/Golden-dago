// État du site et accès à Supabase.
let products = [];
let settings = { ...DEFAULT_SETTINGS };
let cart = {};               // { idProduit: quantité }
let productsLoading = true;
let catalogueOnline = false; // false = catalogue de secours : aucune écriture dans la base
let sb = null;

const SETTING_KEYS = ["whatsapp", "phone", "facebook", "address", "seller", "announcement"];
const LOAD_TIMEOUT_MS = 8000;

const rowToProduct = r => ({
  id: r.id, name: r.name || "", category: r.category || "Autres", price: r.price || 0,
  weight: r.weight || "", badge: r.badge || "", inStock: r.in_stock !== false,
  image: r.image || "", description: r.description || "", sort: r.sort_order || 0
});

const productToRow = p => ({
  id: p.id, name: p.name, category: p.category, price: p.price, weight: p.weight || "",
  badge: p.badge || "", in_stock: !!p.inStock, image: p.image || "",
  description: p.description || "", sort_order: p.sort || 0
});

function loadCart() {
  try {
    const saved = JSON.parse(localStorage.getItem("goldendago_cart")) || {};
    cart = Object.fromEntries(Object.entries(saved).filter(([, q]) => Number.isInteger(q) && q > 0));
  } catch (e) { cart = {}; }
}

function saveCart() {
  try { localStorage.setItem("goldendago_cart", JSON.stringify(cart)); }
  catch (e) { console.error("Panier non enregistré :", e); }
}

function initSupabase() {
  if (!window.supabase || !SUPABASE_URL || !SUPABASE_ANON_KEY) return;
  try { sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY); }
  catch (e) { console.error(e); }
}

async function fetchStore() {
  const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Délai dépassé")), LOAD_TIMEOUT_MS));
  const [p, s] = await Promise.race([timeout, Promise.all([
    sb.from("products").select("*").order("sort_order", { ascending: true }).order("created_at", { ascending: false }),
    sb.from("settings").select("*")
  ])]);
  if (p.error) throw p.error;
  if (s.error) throw s.error;
  return { rows: p.data, config: s.data };
}

// Charge la base ; en cas d'échec, affiche le catalogue de secours.
async function loadStore() {
  productsLoading = true;
  renderProducts();
  try {
    if (!sb) throw new Error("Supabase indisponible");
    const { rows, config } = await fetchStore();
    config.forEach(r => { if (SETTING_KEYS.includes(r.key) && r.value) settings[r.key] = r.value; });
    products = rows.map(rowToProduct);
    catalogueOnline = true;
  } catch (e) {
    console.error("Base de données indisponible, catalogue de secours utilisé.", e);
    products = DEFAULT_PRODUCTS.map(p => ({ ...p }));
    catalogueOnline = false;
  }
  Object.keys(cart).forEach(id => { if (!products.some(p => p.id === id)) delete cart[id]; });
  productsLoading = false;
  $("offlineNotice").classList.toggle("hidden", catalogueOnline);
  updateSettingsDOM();
  renderCategoryTabs();
  renderProducts();
  updateCartBadge();
}

// Exécute une écriture admin. En cas d'échec, recharge l'état réel de la base.
async function dbWrite(request, successMessage) {
  const { error } = await request();
  if (error) {
    console.error(error);
    showToast("Erreur : enregistrement refusé. Reconnectez-vous.");
    await loadStore();
    renderAdminTable();
    return false;
  }
  showToast(successMessage);
  return true;
}
