/* Navegación: menú móvil y sección activa */
(() => {
  const menuToggle = document.querySelector(".menu-toggle");
  const navigation = document.querySelector("#primary-navigation");
  const links = navigation ? [...navigation.querySelectorAll("a")] : [];

  // Menú móvil
  const setMenu = (open) => {
    if (!menuToggle || !navigation) return;
    menuToggle.setAttribute("aria-expanded", String(open));
    menuToggle.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    navigation.classList.toggle("is-open", open);
  };

  menuToggle?.addEventListener("click", () => setMenu(menuToggle.getAttribute("aria-expanded") !== "true"));
  links.forEach((link) => link.addEventListener("click", () => setMenu(false)));

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || !navigation?.classList.contains("is-open")) return;
    setMenu(false);
    menuToggle.focus();
  });

  document.addEventListener("click", (e) => {
    if (!navigation?.classList.contains("is-open")) return;
    if (!e.target.closest(".bar")) setMenu(false);
  });

  // Si se agranda la ventana con el menú abierto, se cierra para no dejar el estado colgado
  matchMedia("(min-width: 901px)").addEventListener("change", (e) => { if (e.matches) setMenu(false); });

  // Sección activa (también expuesta a lectores de pantalla con aria-current)
  const sections = links.map((a) => document.querySelector(a.getAttribute("href"))).filter(Boolean);
  if (!("IntersectionObserver" in window) || !sections.length) return;

  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((a) => {
        const on = a.getAttribute("href") === "#" + entry.target.id;
        a.classList.toggle("is-current", on);
        if (on) a.setAttribute("aria-current", "location");
        else a.removeAttribute("aria-current");
      });
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach((s) => io.observe(s));
})();
