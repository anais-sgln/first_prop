/* ==========================================================================
   ALTO — ANIMATIONS AU DÉFILEMENT
   Les éléments portant [data-reveal] apparaissent en douceur quand ils
   entrent à l'écran (classe .is-visible ajoutée par IntersectionObserver).
     data-reveal          → fondu + léger mouvement vertical
     data-reveal="image"  → l'image se dévoile du bas vers le haut
     data-reveal-delay    → décalage en millisecondes (ex. "120")
   Les éléments voisins sans délai sont automatiquement décalés.
   ========================================================================== */

(function () {
  "use strict";

  window.ALTO = window.ALTO || {};

  var supported = "IntersectionObserver" in window;
  var observer = supported
    ? new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target); // l'animation ne se joue qu'une fois
          }
        });
      }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 })
    : null;

  function observeReveal(root) {
    var elements = (root || document).querySelectorAll("[data-reveal]:not(.is-visible)");

    elements.forEach(function (el, i) {
      var delay = el.dataset.revealDelay;
      // Cartes et lignes générées : petit décalage en cascade (max 300 ms)
      if (!delay && root) delay = Math.min((i % 6) * 60, 300);
      if (delay) el.style.setProperty("--reveal-delay", delay);

      if (observer) observer.observe(el);
      else el.classList.add("is-visible");
    });
  }

  window.ALTO.observeReveal = observeReveal;
  observeReveal();

  // Le hero et le visuel de chargement apparaissent dès l'ouverture de la page
  requestAnimationFrame(function () {
    document.documentElement.classList.add("is-ready");
  });
})();
