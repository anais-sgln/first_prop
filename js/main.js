/* ==========================================================================
   ALTO — SCRIPT PRINCIPAL (chargé sur toutes les pages)
   1. Outils d'images partagés (adresse, tailles adaptées à l'écran)
   2. Remplit les images [data-img] à partir de js/data/images.js
   3. Met à jour l'année du footer
   ========================================================================== */

window.ALTO = window.ALTO || {};

(function () {
  "use strict";

  var WIDTHS = [640, 960, 1280, 1600, 2200];

  /* ---------- 1. Outils d'images ----------
     setImage(img, url) : affiche une image et, si elle vient d'Unsplash,
     propose plusieurs tailles au navigateur (srcset) pour qu'il charge
     la plus légère adaptée à l'écran.                                    */
  function setImage(img, url) {
    if (!url) {
      img.hidden = true; // pas d'image : le cadre garde son fond sable
      return;
    }
    img.hidden = false;

    if (url.indexOf("images.unsplash.com") !== -1) {
      img.srcset = WIDTHS.map(function (w) {
        return url.replace(/([?&])w=\d+/, "$1w=" + w) + " " + w + "w";
      }).join(", ");
      if (!img.sizes) img.sizes = img.dataset.sizes || "100vw";
    }
    img.src = url;

    // Classe ajoutée une fois l'image chargée (transition d'apparition)
    function done() { img.classList.add("is-loaded"); }
    if (img.complete && img.naturalWidth) done();
    else {
      img.addEventListener("load", done, { once: true });
      img.addEventListener("error", function () { img.hidden = true; }, { once: true });
    }
  }

  // "accueil.hero" → IMAGES.accueil.hero
  function getImageUrl(path) {
    if (typeof IMAGES === "undefined") return "";
    return path.split(".").reduce(function (obj, key) {
      return obj && obj[key] !== undefined ? obj[key] : "";
    }, IMAGES);
  }

  /* ---------- 2. Images centralisées ---------- */
  function loadImages(root) {
    (root || document).querySelectorAll("img[data-img]").forEach(function (img) {
      setImage(img, getImageUrl(img.dataset.img));
    });
  }

  /* ---------- 3. Année du footer ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Outils accessibles aux autres scripts (cartes projets, fiche, carrousel…)
  window.ALTO.setImage = setImage;
  window.ALTO.loadImages = loadImages;

  loadImages();
})();
