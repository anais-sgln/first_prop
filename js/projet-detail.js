/* ==========================================================================
   ALTO — FICHE PROJET
   Une seule page HTML pour tous les projets : le projet affiché est choisi
   par l'adresse, ex. projet-detail.html?id=villa-pinede
   Les contenus viennent de js/data/projets-data.js.
   ========================================================================== */

(function () {
  "use strict";

  if (typeof PROJETS === "undefined" || !PROJETS.length) return;

  // Projet demandé (le premier si l'identifiant est absent ou inconnu)
  var id = new URLSearchParams(window.location.search).get("id");
  var index = PROJETS.findIndex(function (p) { return p.id === id; });
  if (index === -1) index = 0;
  var projet = PROJETS[index];

  /* ---------- Textes ---------- */
  document.title = projet.titre + " — ALTO";
  var description = document.querySelector('meta[name="description"]');
  if (description) {
    description.content = projet.titre + ", " + projet.lieu + " (" + projet.annee + ") : " +
      projet.mission.toLowerCase() + " par le studio ALTO.";
  }

  // Les éléments [data-field="xxx"] reçoivent la valeur projet.xxx
  document.querySelectorAll("[data-field]").forEach(function (el) {
    var key = el.dataset.field;
    if (key === "couverture") return;
    if (key === "titreIntro") {
      el.innerHTML = projet.titreIntro; // contient le <span class="accent">
    } else if (projet[key] !== undefined) {
      el.textContent = projet[key];
    }
  });

  /* ---------- Images ---------- */
  var cover = document.querySelector('[data-field="couverture"]');
  cover.alt = projet.alt || projet.titre;
  window.ALTO.setImage(cover, projet.images.couverture);

  document.querySelectorAll("[data-gallery]").forEach(function (img) {
    var i = Number(img.dataset.gallery);
    img.alt = projet.titre + ", photographie " + (i + 1);
    window.ALTO.setImage(img, projet.images.galerie[i]);
  });

  /* ---------- Projet précédent / suivant (en boucle) ---------- */
  var voisins = {
    prev: PROJETS[(index - 1 + PROJETS.length) % PROJETS.length],
    next: PROJETS[(index + 1) % PROJETS.length],
  };

  // Liens [data-nav] : grandes vignettes en bas de page + raccourci sous la photo
  document.querySelectorAll("[data-nav]").forEach(function (link) {
    var p = voisins[link.dataset.nav];
    link.href = "projet-detail.html?id=" + encodeURIComponent(p.id);
    link.querySelector(".project-nav__name").textContent = p.titre;
    link.setAttribute("aria-label", (link.dataset.nav === "next" ? "Projet suivant : " : "Projet précédent : ") + p.titre);
    var img = link.querySelector("img");
    if (img) window.ALTO.setImage(img, p.images.couverture);
  });

  /* ---------- « Tous les projets » ----------
     Si l'on vient de « Nos projets » avec un filtre (ex. ?filtre=exterieur),
     le retour conserve ce filtre.                                          */
  var back = document.querySelector("[data-back]");
  if (back && document.referrer) {
    try {
      var ref = new URL(document.referrer);
      if (ref.origin === window.location.origin && /projets\.html$/.test(ref.pathname)) {
        back.href = "projets.html" + ref.search;
      }
    } catch (e) { /* adresse illisible : lien par défaut */ }
  }
})();
