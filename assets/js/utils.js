// Petites fonctions partagées.
const $ = id => document.getElementById(id);

// Toujours échapper un texte venant de la base avant de l'insérer dans la page.
const escapeHtml = v => String(v ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// N'accepte que les adresses web (https, http ou fichier local du site).
const safeUrl = (url, fallback) => /^(https?:\/\/|assets\/)/i.test(url || "") ? url : fallback;

const formatAriary = amount => new Intl.NumberFormat("fr-MG").format(amount) + " Ar";

function whatsappUrl(message) {
  const number = (settings.whatsapp || "").replace(/[^0-9]/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}

let toastTimer;
function showToast(message) {
  const toast = $("toastNotification");
  $("toastMessage").textContent = message;
  toast.classList.remove("translate-y-20", "opacity-0");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("translate-y-20", "opacity-0"), 3000);
}
