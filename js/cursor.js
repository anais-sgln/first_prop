/* ==========================================================================
   ALTO — CURSEUR « EXPLORER »
   Au survol d'un élément [data-cursor="Explorer"], un disque translucide
   portant ce texte suit la souris (comme dans les maquettes).
   Uniquement avec une souris : rien ne change sur écran tactile.
   ========================================================================== */

(function () {
  "use strict";

  // Pas de souris précise, ou préférence « réduire les animations » : on s'arrête
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var cursor = document.createElement("div");
  cursor.className = "cursor";
  cursor.setAttribute("aria-hidden", "true");
  document.body.appendChild(cursor);
  document.documentElement.classList.add("has-custom-cursor");

  var mouseX = -200, mouseY = -200;   // position réelle de la souris
  var posX = -200, posY = -200;       // position affichée (légèrement retardée)
  var active = null;
  var running = false;

  function render() {
    // Interpolation douce : le disque rattrape la souris
    var ease = reduceMotion ? 1 : 0.2;
    posX += (mouseX - posX) * ease;
    posY += (mouseY - posY) * ease;
    cursor.style.transform = "translate3d(" + posX + "px," + posY + "px,0)";

    if (Math.abs(mouseX - posX) > 0.1 || Math.abs(mouseY - posY) > 0.1) {
      requestAnimationFrame(render);
    } else {
      running = false;
    }
  }

  function start() {
    if (!running) {
      running = true;
      requestAnimationFrame(render);
    }
  }

  document.addEventListener("mousemove", function (event) {
    mouseX = event.clientX;
    mouseY = event.clientY;

    var target = event.target.closest("[data-cursor]");
    // Le disque se cache au-dessus des boutons (flèches du carrousel…)
    var overButton = event.target.closest("button");

    if (target && !overButton) {
      if (active !== target) {
        active = target;
        cursor.textContent = target.dataset.cursor;
        if (!cursor.classList.contains("is-visible")) {
          posX = mouseX;
          posY = mouseY;
        }
      }
      cursor.classList.add("is-visible");
    } else {
      active = null;
      cursor.classList.remove("is-visible");
    }
    start();
  }, { passive: true });

  document.addEventListener("mouseleave", function () {
    cursor.classList.remove("is-visible");
  });

  // Au défilement, le disque disparaît s'il ne survole plus rien
  window.addEventListener("scroll", function () {
    var el = document.elementFromPoint(mouseX, mouseY);
    if (!el || !el.closest("[data-cursor]")) cursor.classList.remove("is-visible");
  }, { passive: true });
})();
