/* Temas: panel de 4 modos, saludo según el modo y persistencia.
   El tema inicial lo aplica el script en línea de index.html para evitar parpadeo. */
(() => {
  // pair: tema del modo opuesto que se usa en el atajo del panel
  const themes = {
    "theme-phosphor": { mode: "dark", pair: "theme-bruma", color: "#0a0f0b" },
    "theme-neon": { mode: "dark", pair: "theme-arena", color: "#150a20" },
    "theme-arena": { mode: "light", pair: "theme-neon", color: "#e9dfd0" },
    "theme-bruma": { mode: "light", pair: "theme-phosphor", color: "#dbe1e2" }
  };
  const greetings = { dark: "Buenas noches", light: "Buenos días" };
  const names = Object.keys(themes);
  const fallback = "theme-phosphor";
  const storageKey = "miltong-theme";

  const body = document.body;
  const button = document.querySelector(".theme-button");
  const panel = document.querySelector("#theme-panel");
  const greeting = document.querySelector("[data-theme-greeting]");
  const quick = document.querySelector("[data-theme-quick]");
  const quickLabel = document.querySelector("[data-theme-quick-label]");
  const radios = [...document.querySelectorAll('input[name="theme"]')];
  const metaColor = document.querySelector('meta[name="theme-color"]');
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)");

  const current = () => names.find((n) => body.classList.contains(n)) || fallback;

  const paint = (theme) => {
    const { mode, pair, color } = themes[theme];
    body.classList.remove(...names);
    body.classList.add(theme);
    radios.forEach((r) => { r.checked = r.value === theme; });
    if (metaColor) metaColor.content = color;
    if (greeting) greeting.textContent = greetings[mode];
    if (quickLabel) quickLabel.textContent = themes[pair].mode === "light" ? "Cambiar a modo claro" : "Cambiar a modo oscuro";
  };

  // Cambio suave con View Transitions; sin soporte o con movimiento reducido, cambia al instante
  const apply = (theme, persist = true) => {
    const next = themes[theme] ? theme : fallback;
    if (persist && next === current()) return;
    if (persist && document.startViewTransition && !reduceMotion.matches) {
      document.startViewTransition(() => paint(next));
    } else {
      paint(next);
    }
    if (!persist) return;
    try { localStorage.setItem(storageKey, next); } catch (e) { /* almacenamiento bloqueado: vale solo para esta visita :( */ }
  };

  apply(current(), false);

  // Los radios dan navegación con flechas de forma nativa
  radios.forEach((r) => r.addEventListener("change", () => { if (r.checked) apply(r.value); }));
  quick?.addEventListener("click", () => apply(themes[current()].pair));

  // Panel
  const setPanel = (open, returnFocus = false) => {
    if (!panel || !button) return;
    panel.hidden = !open;
    button.setAttribute("aria-expanded", String(open));
    if (open) (radios.find((r) => r.checked) || radios[0])?.focus();
    else if (returnFocus) button.focus();
  };

  button?.addEventListener("click", () => setPanel(panel.hidden));

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && panel && !panel.hidden) setPanel(false, true);
  });

  document.addEventListener("click", (e) => {
    if (panel && !panel.hidden && !e.target.closest(".theme-picker")) setPanel(false);
  });

  // Al salir del panel con Tab se cierra (los clics fuera ya los cubre el listener de arriba)
  panel?.addEventListener("focusout", (e) => {
    const to = e.relatedTarget;
    if (to && !panel.contains(to) && to !== button) setPanel(false);
  });
})();
