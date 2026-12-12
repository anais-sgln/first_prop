/* ==========================================================================
   ALTO — CARROUSEL DES PROJETS (accueil)
   Construit les diapositives à partir des projets « enAvant: true »
   de js/data/projets-data.js.
   Navigation : flèches, clavier (← →) et glissement du doigt sur mobile.
   Pas de défilement automatique : le visiteur garde la main.
   ========================================================================== */

(function () {
  "use strict";

  if (typeof PROJETS === "undefined") return;

  /* ---------- Raccourcis Tous / Intérieur / Extérieur (au-dessus du carrousel) ----------
     Même compteurs que les filtres de « Nos projets ».                  */
  document.querySelectorAll(".filters--links [data-count]").forEach(function (el) {
    var cat = el.dataset.count;
    el.textContent = PROJETS.filter(function (p) {
      return cat === "tous" || p.categorie === cat;
    }).length;
  });

  var carousel = document.querySelector("[data-carousel]");
  if (!carousel) return;

  var track = carousel.querySelector(".carousel__track");
  var prevBtn = carousel.querySelector(".carousel__arrow--prev");
  var nextBtn = carousel.querySelector(".carousel__arrow--next");
  var status = carousel.querySelector("[data-carousel-status]");

  var projets = PROJETS.filter(function (p) { return p.enAvant; });
  if (!projets.length) return;

  var current = 0;

  /* ---------- Création des diapositives ---------- */
  projets.forEach(function (projet, index) {
    var slide = document.createElement("a");
    slide.className = "carousel__slide" + (index === 0 ? " is-active" : "");
    slide.href = "projet-detail.html?id=" + encodeURIComponent(projet.id);
    slide.setAttribute("aria-roledescription", "diapositive");
    slide.setAttribute("aria-label", (index + 1) + " sur " + projets.length + " : " + projet.titre);
    if (index !== 0) slide.tabIndex = -1;

    slide.innerHTML =
      '<span class="media"><img alt="" ' + (index === 0 ? "" : 'loading="lazy" ') + 'data-sizes="100vw"></span>' +
      '<span class="carousel__caption">' +
        '<span class="carousel__name h2">' + projet.titre + "</span>" +
        '<span class="carousel__meta label">' + CATEGORIES[projet.categorie] + " · " + projet.lieu + "</span>" +
      "</span>";

    var img = slide.querySelector("img");
    img.alt = projet.alt || projet.titre;
    window.ALTO.setImage(img, projet.images.couverture);

    track.appendChild(slide);
  });

  var slides = track.querySelectorAll(".carousel__slide");

  // Les photos suivantes se chargent dès que la page est prête :
  // le panneau coulissant ne dévoile jamais un cadre vide
  window.addEventListener("load", function () {
    slides.forEach(function (slide) { slide.querySelector("img").loading = "eager"; });
  });

  /* ---------- Changement de diapositive ----------
     Effet « panneau coulissant » (css/animations.css) : la nouvelle photo
     glisse sous un masque pendant que l'ancienne est légèrement poussée. */
  var WIPE = 1150;      // durée du panneau (ms)
  var LOCK = 900;       // pas de nouveau changement avant la fin du geste
  var locked = false;
  var cleanup = null;

  function goTo(index) {
    var next = (index + slides.length) % slides.length;
    if (next === current || locked) return;

    locked = true;
    setTimeout(function () { locked = false; }, LOCK);

    carousel.dataset.direction = index > current ? "next" : "prev";
    slides.forEach(function (s) { s.classList.remove("is-entering", "is-leaving"); });
    slides[current].classList.add("is-leaving");
    slides[next].classList.add("is-entering");
    clearTimeout(cleanup);
    cleanup = setTimeout(function () {
      slides.forEach(function (s) { s.classList.remove("is-entering", "is-leaving"); });
    }, WIPE + 50);

    slides[current].classList.remove("is-active");
    slides[current].tabIndex = -1;
    slides[next].classList.add("is-active");
    slides[next].tabIndex = 0;
    current = next;

    // Annonce discrète pour les lecteurs d'écran
    status.textContent = projets[current].titre + ", " + projets[current].lieu;
  }

  prevBtn.addEventListener("click", function () { goTo(current - 1); });
  nextBtn.addEventListener("click", function () { goTo(current + 1); });

  // Flèches du clavier quand le carrousel a le focus
  carousel.addEventListener("keydown", function (event) {
    if (event.key === "ArrowLeft") { event.preventDefault(); goTo(current - 1); }
    if (event.key === "ArrowRight") { event.preventDefault(); goTo(current + 1); }
  });

  /* ---------- Glissement tactile ---------- */
  var startX = 0;
  var startY = 0;
  var swiped = false;

  track.addEventListener("touchstart", function (event) {
    startX = event.touches[0].clientX;
    startY = event.touches[0].clientY;
    swiped = false;
  }, { passive: true });

  track.addEventListener("touchend", function (event) {
    var dx = event.changedTouches[0].clientX - startX;
    var dy = event.changedTouches[0].clientY - startY;
    // Geste horizontal franc uniquement (le défilement vertical reste libre)
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      swiped = true;
      goTo(dx < 0 ? current + 1 : current - 1);
    }
  });

  // Un glissement ne doit pas ouvrir le projet
  track.addEventListener("click", function (event) {
    if (swiped) {
      event.preventDefault();
      swiped = false;
    }
  });
})();
