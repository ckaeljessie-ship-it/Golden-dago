// Démarrage (les scripts sont chargés avec "defer" : la page est déjà prête).
$("currentYear").textContent = new Date().getFullYear();
loadCart();
updateSettingsDOM();
initCatalogue();
initCart();
initAdmin();
updateCartBadge();
initSupabase();
loadStore();
