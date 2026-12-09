/* ==========================================================================
   ALTO — NAVIGATION
   1. Ouverture / fermeture du menu plein écran (souris, clavier, Échap)
   2. Couleur du header selon la section située dessous
      (le header reste toujours transparent)
   3. Langues EN / AR : versions pas encore disponibles
   ========================================================================== */

(function () {
  "use strict";

  var header = document.querySelector(".site-header");
  var toggle = document.querySelector(".menu-toggle");
  var menu = document.getElementById("menu");
  if (!header || !toggle || !menu) return;

  var toggleLabel = toggle.querySelector(".menu-toggle__label");
  var lastFocused = null;

  /* ---------- 1. Menu plein écran ---------- */
  function isOpen() {
    return toggle.getAttribute("aria-expanded") === "true";
  }

  function openMenu() {
    lastFocused = document.activeElement;
    toggle.setAttribute("aria-expanded", "true");
    toggleLabel.textContent = "Fermer";
    menu.classList.add("is-open");
    menu.removeAttribute("inert");
    document.body.classList.add("is-menu-open");
    updateHeaderTheme();
    // Le focus passe sur le premier lien une fois l'animation lancée
    var firstLink = menu.querySelector("a");
    if (firstLink) setTimeout(function () { firstLink.focus({ preventScroll: true }); }, 350);
  }

  function closeMenu(returnFocus) {
    toggle.setAttribute("aria-expanded", "false");
    toggleLabel.textContent = "Menu";
    menu.classList.remove("is-open");
    menu.setAttribute("inert", "");
    document.body.classList.remove("is-menu-open");
    updateHeaderTheme();
    if (returnFocus !== false && lastFocused) lastFocused.focus({ preventScroll: true });
  }

  toggle.addEventListener("click", function () {
    isOpen() ? closeMenu() : openMenu();
  });

  // Échap ferme le menu ; Tab reste piégé entre le header et le menu
  document.addEventListener("keydown", function (event) {
    if (!isOpen()) return;

    if (event.key === "Escape") {
      closeMenu();
      return;
    }

    if (event.key === "Tab") {
      var focusables = Array.prototype.slice.call(
        document.querySelectorAll(".site-header a, .site-header button, #menu a, #menu button")
      ).filter(function (el) { return el.offsetParent !== null; });
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }
  });

  // Cliquer sur un lien ferme le menu (utile pour les ancres sur la même page)
  menu.addEventListener("click", function (event) {
    if (event.target.closest("a")) closeMenu(false);
  });

  /* ---------- 2. Couleur du header ----------
     Les sections sombres portent l'attribut data-header="light".
     Quand l'une d'elles passe sous le header, son texte devient blanc.  */
  var ticking = false;

  function updateHeaderTheme() {
    var probe = header.offsetHeight / 2; // ligne horizontale au milieu du header
    var light = isOpen();

    if (!light) {
      // Recherche à chaque fois : certaines sections sont créées en JavaScript
      var darkSections = document.querySelectorAll('[data-header="light"]');
      for (var i = 0; i < darkSections.length; i++) {
        var rect = darkSections[i].getBoundingClientRect();
        if (rect.top <= probe && rect.bottom >= probe) {
          light = true;
          break;
        }
      }
    }

    header.classList.toggle("is-light", light);
    ticking = false;
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateHeaderTheme);
    }
  }

  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate);
  updateHeaderTheme();

  /* ---------- 3. Langues ----------
     FR, EN et AR sont affichées comme dans la maquette.
     EN et AR ne sont pas encore traduites : un clic indique
     simplement que la version arrive.                                   */
  document.querySelectorAll('[data-lang][aria-disabled="true"]').forEach(function (link) {
    link.addEventListener("click", function (event) {
      event.preventDefault();
    });
  });

  // Ferme le menu si l'écran repasse en desktop pendant qu'il est ouvert
  window.matchMedia("(min-width: 769px)").addEventListener("change", function () {
    if (isOpen()) closeMenu(false);
  });
})();
