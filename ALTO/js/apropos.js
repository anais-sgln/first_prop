/* ==========================================================================
   ALTO — PAGE « À PROPOS »
   1. Onglets de la section « Approche » (Écoute · Détail · Matière)
      Utilisables à la souris et au clavier (← → Début Fin).
   2. Chiffres clés qui défilent jusqu'à leur valeur à l'apparition.
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. Onglets ---------- */
  var tabsRoot = document.querySelector("[data-tabs]");
  if (tabsRoot) {
    var tabs = Array.prototype.slice.call(tabsRoot.querySelectorAll('[role="tab"]'));
    var images = tabsRoot.querySelectorAll(".approche__media img");

    function select(tab, moveFocus) {
      tabs.forEach(function (t) {
        var on = t === tab;
        t.setAttribute("aria-selected", on);
        t.tabIndex = on ? 0 : -1;
        document.getElementById(t.getAttribute("aria-controls")).hidden = !on;
      });

      var key = tab.id.replace("tab-", "");
      images.forEach(function (img) {
        img.classList.toggle("is-active", img.dataset.panel === key);
      });

      if (moveFocus) tab.focus();
    }

    tabs.forEach(function (tab, i) {
      tab.addEventListener("click", function () { select(tab, false); });

      tab.addEventListener("keydown", function (event) {
        var next = null;
        if (event.key === "ArrowRight") next = tabs[(i + 1) % tabs.length];
        if (event.key === "ArrowLeft") next = tabs[(i - 1 + tabs.length) % tabs.length];
        if (event.key === "Home") next = tabs[0];
        if (event.key === "End") next = tabs[tabs.length - 1];
        if (next) {
          event.preventDefault();
          select(next, true);
        }
      });
    });
  }

  /* ---------- 2. Chiffres clés ---------- */
  var counters = document.querySelectorAll("[data-count-to]");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!counters.length || reduce || !("IntersectionObserver" in window)) return;

  function animate(el) {
    var target = Number(el.dataset.countTo);
    var duration = 1400;
    var start = null;

    function step(time) {
      if (start === null) start = time;
      var progress = Math.min((time - start) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3); // ralentit en fin de course
      el.textContent = Math.round(target * eased);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        animate(entry.target);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.6 });

  counters.forEach(function (el) {
    el.textContent = "0";
    observer.observe(el);
  });
})();
