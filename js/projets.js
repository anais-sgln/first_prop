/* ==========================================================================
   ALTO — PAGE « NOS PROJETS »
   1. Génère les cartes à partir de js/data/projets-data.js
   2. Filtres Tous / Intérieur / Extérieur
   3. Bascule Grille / Liste
   4. (Préparé, inactif) Filtre par style
   Le filtre et l'affichage choisis sont gardés dans l'adresse de la page
   (ex. projets.html?filtre=interieur&vue=liste) : un lien partagé ou un
   retour arrière retrouve le même état. L'accueil et le menu pointent
   directement vers projets.html?filtre=interieur / ?filtre=exterieur.

   Filtre par style (piste du rapport UX, non validée) : il suffit
   d'ajouter `style: "contemporain"` (par ex.) aux projets dans
   js/data/projets-data.js et le libellé dans STYLES. Les pastilles
   apparaissent alors automatiquement sous les filtres, avec ?style=…
   dans l'adresse. Tant qu'aucun projet n'a de style, rien ne s'affiche.
   ========================================================================== */

(function () {
  "use strict";

  var list = document.getElementById("projects-list");
  if (!list || typeof PROJETS === "undefined") return;

  var filterButtons = document.querySelectorAll("[data-filter]");
  var viewButtons = document.querySelectorAll("[data-view]");
  var visibleCount = document.querySelector("[data-visible]");
  var totalCount = document.querySelector("[data-total]");

  var styleGroup = document.querySelector("[data-style-filters]");
  var STYLE_LABELS = typeof STYLES !== "undefined" ? STYLES : {};

  // Styles réellement présents dans les données (vide pour l'instant)
  var stylesDisponibles = PROJETS.reduce(function (acc, p) {
    if (p.style && acc.indexOf(p.style) === -1) acc.push(p.style);
    return acc;
  }, []);

  var params = new URLSearchParams(window.location.search);
  var state = {
    filtre: ["tous", "interieur", "exterieur"].indexOf(params.get("filtre")) !== -1 ? params.get("filtre") : "tous",
    style: stylesDisponibles.indexOf(params.get("style")) !== -1 ? params.get("style") : "",
    vue: params.get("vue") === "liste" ? "liste" : "grille",
  };

  var ARROW = '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 11.5l7-7M5.5 4.5h6v6" fill="none" stroke="currentColor" stroke-width="1.2"/></svg>';

  // Nombres affichés en deux chiffres : 8 → "08"
  function pad(n) {
    return n < 10 ? "0" + n : String(n);
  }

  function url(projet) {
    return "projet-detail.html?id=" + encodeURIComponent(projet.id);
  }

  function meta(projet) {
    return CATEGORIES[projet.categorie] + " · " + projet.lieu;
  }

  /* ---------- Gabarits HTML ---------- */

  // Carte de la grille. Rythme de la maquette : 2 cartes, puis 1 pleine largeur.
  function cardTemplate(projet, index) {
    var full = index % 3 === 2;
    return (
      '<a class="card' + (full ? " card--full" : "") + '" href="' + url(projet) + '" data-header="light" data-reveal="image">' +
        '<span class="media"><img alt="" loading="lazy" data-sizes="' + (full ? "100vw" : "(min-width: 769px) 50vw, 100vw") + '"></span>' +
        '<span class="card__info">' +
          "<span>" +
            '<span class="card__meta label">' + meta(projet) + "</span>" +
            '<h2 class="card__title">' + projet.titre + "</h2>" +
          "</span>" +
          '<span class="card__aside"><span>' + projet.annee + "</span>" + ARROW + "</span>" +
        "</span>" +
      "</a>"
    );
  }

  // Ligne de la vue liste
  function rowTemplate(projet, index) {
    return (
      '<a class="row" href="' + url(projet) + '" data-reveal>' +
        '<span class="row__index">' + pad(index + 1) + "</span>" +
        '<h2 class="row__title">' + projet.titre + "</h2>" +
        '<span class="row__meta">' + meta(projet) + "</span>" +
        '<span class="row__year">' + projet.annee + "</span>" +
        ARROW +
        '<span class="row__thumb media" aria-hidden="true"><img alt="" loading="lazy" data-sizes="256px"></span>' +
      "</a>"
    );
  }

  /* ---------- Affichage ---------- */
  function getVisible() {
    return PROJETS.filter(function (p) {
      var okCategorie = state.filtre === "tous" || p.categorie === state.filtre;
      var okStyle = !state.style || p.style === state.style;
      return okCategorie && okStyle;
    });
  }

  function render() {
    var projets = getVisible();
    var isGrid = state.vue === "grille";

    list.className = "projects__list " + (isGrid ? "is-grid" : "is-list");
    list.innerHTML = projets.length
      ? projets.map(isGrid ? cardTemplate : rowTemplate).join("")
      : '<p class="projects__empty">Aucun projet dans cette catégorie pour le moment.</p>';

    // Images
    list.querySelectorAll("img").forEach(function (img, i) {
      window.ALTO.setImage(img, projets[i].images.couverture);
      img.alt = isGrid ? projets[i].alt || projets[i].titre : "";
    });

    // Compteur « 08 / 08 projets »
    visibleCount.textContent = pad(projets.length);
    totalCount.textContent = pad(PROJETS.length);

    // Apparition progressive des nouvelles cartes
    if (window.ALTO.observeReveal) window.ALTO.observeReveal(list);
  }

  // Met à jour les boutons (état visuel + accessibilité) et l'adresse
  function syncControls() {
    filterButtons.forEach(function (btn) {
      var on = btn.dataset.filter === state.filtre;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on);
    });
    viewButtons.forEach(function (btn) {
      var on = btn.dataset.view === state.vue;
      btn.classList.toggle("is-active", on);
      btn.setAttribute("aria-pressed", on);
    });
    if (styleGroup) {
      styleGroup.querySelectorAll("[data-style]").forEach(function (btn) {
        var on = btn.dataset.style === state.style;
        btn.classList.toggle("is-active", on);
        btn.setAttribute("aria-pressed", on);
      });
    }

    var query = new URLSearchParams();
    if (state.filtre !== "tous") query.set("filtre", state.filtre);
    if (state.style) query.set("style", state.style);
    if (state.vue !== "grille") query.set("vue", state.vue);
    var qs = query.toString();
    history.replaceState(null, "", window.location.pathname + (qs ? "?" + qs : ""));
  }

  // Changement avec un court fondu
  function update(changes) {
    Object.keys(changes).forEach(function (k) { state[k] = changes[k]; });
    syncControls();

    var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce) { render(); return; }

    list.classList.add("is-changing");
    setTimeout(function () {
      render();
      list.classList.remove("is-changing");
    }, 250);
  }

  /* ---------- Événements ---------- */
  filterButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.filter !== state.filtre) update({ filtre: btn.dataset.filter });
    });
  });

  viewButtons.forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (btn.dataset.view !== state.vue) update({ vue: btn.dataset.view });
    });
  });

  /* ---------- 4. Filtre par style (préparé) ----------
     Construit les pastilles seulement si des styles existent dans les données.
     Un second clic sur le style actif le désélectionne.                  */
  if (styleGroup && stylesDisponibles.length) {
    styleGroup.innerHTML = stylesDisponibles.map(function (st) {
      return '<button class="chip" type="button" data-style="' + st + '" aria-pressed="false">' +
        (STYLE_LABELS[st] || st) + "</button>";
    }).join("");
    styleGroup.hidden = false;
    styleGroup.querySelectorAll("[data-style]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        update({ style: btn.dataset.style === state.style ? "" : btn.dataset.style });
      });
    });
  }

  // Nombre de projets par catégorie dans les filtres (« TOUS 8 »)
  document.querySelectorAll("[data-count]").forEach(function (el) {
    var cat = el.dataset.count;
    el.textContent = PROJETS.filter(function (p) {
      return cat === "tous" || p.categorie === cat;
    }).length;
  });

  syncControls();
  render();
})();
