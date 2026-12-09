/* ==========================================================================
   ALTO — FORMULAIRE « DÉCRIRE MON PROJET »
   1. Règles de validation de chaque champ
   2. Affichage des erreurs (au départ du champ, puis en direct)
   3. Envoi SIMULÉ : aucune donnée ne quitte le navigateur
   4. Message de confirmation

   ► Pour la future phase Back-End, seule la fonction envoyerDemande()
     sera à modifier (voir le commentaire à l'intérieur).
   ========================================================================== */

(function () {
  "use strict";

  var form = document.getElementById("project-form");
  if (!form) return;

  var success = document.getElementById("form-success");
  var submitBtn = form.querySelector(".form__submit");
  var submitLabel = submitBtn.querySelector(".form__submit-label");
  var moreBtn = form.querySelector(".choices__more");

  /* ---------- 1. Règles de validation ----------
     Chaque règle renvoie un message d'erreur, ou "" si tout va bien.   */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^\+?[0-9\s.\-()]{10,20}$/;

  var rules = {
    nom: function (v) {
      if (!v) return "Indiquez votre prénom et votre nom.";
      if (v.length < 2) return "Ce nom semble trop court.";
      return "";
    },
    email: function (v) {
      if (!v) return "Indiquez votre adresse e-mail.";
      if (v.indexOf("@") === -1) return "Adresse incomplète : il manque le « @ ».";
      if (/@$/.test(v) || !/@.+\..+/.test(v)) return "Adresse incomplète : ajoutez le domaine (ex. @gmail.com).";
      if (!EMAIL.test(v)) return "Cette adresse e-mail n’est pas valide.";
      return "";
    },
    telephone: function (v) {
      if (v && !PHONE.test(v)) return "Numéro invalide (ex. 06 12 34 56 78 ou +33 6 12 34 56 78).";
      return "";
    },
    type: function () {
      return form.querySelector('input[name="type"]:checked') ? "" : "Choisissez au moins un type de projet.";
    },
    localisation: function (v) {
      return v ? "" : "Indiquez la ville ou le code postal du lieu.";
    },
    surface: function (v) {
      if (v && !/^\d+([.,]\d+)?\s*(m²|m2|m)?$/i.test(v)) return "Indiquez une surface en chiffres (ex. 180).";
      return "";
    },
    consentement: function () {
      return form.consentement.checked ? "" : "Votre accord est nécessaire pour que nous puissions vous recontacter.";
    },
  };

  /* ---------- 2. Affichage des erreurs ---------- */
  function wrapperOf(name) {
    var el = name === "type" ? form.querySelector("#f-type") : form.elements[name];
    if (el && el.length && !el.tagName) el = el[0]; // groupe de cases à cocher
    return el ? el.closest("[data-field-wrap]") : null;
  }

  function validateField(name) {
    var field = form.elements[name];
    var value = field && field.value !== undefined ? field.value.trim() : "";
    var message = rules[name](value);
    var wrap = wrapperOf(name);
    var errorEl = document.getElementById("e-" + name);

    if (wrap) {
      wrap.classList.toggle("has-error", !!message);
      // Trait chocolat discret sur un champ rempli et correct
      wrap.classList.toggle("is-valid", !message && !!value && name !== "type" && name !== "consentement");
    }
    if (errorEl) errorEl.textContent = message;

    var input = name === "type" ? null : form.elements[name];
    if (input && input.setAttribute) input.setAttribute("aria-invalid", message ? "true" : "false");

    return !message;
  }

  // Validation au départ du champ, puis en direct une fois une erreur affichée
  Object.keys(rules).forEach(function (name) {
    var targets = name === "type"
      ? form.querySelectorAll('input[name="type"]')
      : [form.elements[name]];

    Array.prototype.forEach.call(targets, function (input) {
      var touched = false;
      var blurEvent = input.type === "checkbox" ? "change" : "blur";

      input.addEventListener(blurEvent, function (event) {
        // Si l'on quitte le champ en cliquant sur « Envoyer », on laisse l'envoi
        // tout valider : un message apparu ici décalerait le bouton sous la souris.
        if (event.relatedTarget === submitBtn) return;
        // Un champ facultatif laissé vide n'affiche rien
        if (input.type !== "checkbox" && !input.value.trim() && !input.required) return;
        touched = true;
        validateField(name);
      });

      input.addEventListener("input", function () {
        var wrap = wrapperOf(name);
        if (touched || (wrap && wrap.classList.contains("has-error"))) validateField(name);
      });
    });
  });

  /* ---------- Types de projet supplémentaires (chevron) ---------- */
  if (moreBtn) {
    moreBtn.addEventListener("click", function () {
      var open = moreBtn.getAttribute("aria-expanded") === "true";
      moreBtn.setAttribute("aria-expanded", !open);
      moreBtn.setAttribute("aria-label", open ? "Afficher d’autres types de projet" : "Masquer les autres types de projet");
      form.querySelectorAll(".choice--more").forEach(function (choice) {
        // On ne masque jamais un choix déjà coché
        choice.hidden = open && !choice.querySelector("input").checked;
      });
    });
  }

  /* ---------- 3. Envoi simulé ----------
     Renvoie une promesse, comme le ferait un vrai appel réseau.
     Plus tard, remplacer le contenu par :
       return fetch("/api/demandes", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(donnees),
       }).then(function (r) { if (!r.ok) throw new Error(); });          */
  function envoyerDemande(donnees) {
    return new Promise(function (resolve) {
      console.info("[ALTO] Envoi simulé — aucune donnée transmise :", donnees);
      setTimeout(resolve, 1200);
    });
  }

  // Rassemble les réponses dans un objet simple
  function collecter() {
    var data = new FormData(form);
    return {
      nom: data.get("nom").trim(),
      email: data.get("email").trim(),
      telephone: data.get("telephone").trim(),
      types: data.getAll("type"),
      localisation: data.get("localisation").trim(),
      surface: data.get("surface").trim(),
      budget: data.get("budget"),
      delai: data.get("delai"),
      message: data.get("message").trim(),
      consentement: data.get("consentement") === "on",
    };
  }

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    // Valide tous les champs et place le focus sur la première erreur
    var firstError = null;
    Object.keys(rules).forEach(function (name) {
      if (!validateField(name) && !firstError) firstError = name;
    });

    if (firstError) {
      var target = firstError === "type"
        ? form.querySelector('input[name="type"]')
        : form.elements[firstError];
      target.focus();
      target.closest("[data-field-wrap]").scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    // Retour visuel pendant l'envoi
    var donnees = collecter();
    submitBtn.disabled = true;
    submitBtn.classList.add("is-loading");
    submitLabel.textContent = "Envoi en cours";

    envoyerDemande(donnees)
      .then(function () {
        showSuccess(donnees.nom);
      })
      .catch(function () {
        submitLabel.textContent = "Réessayer l’envoi";
        alertError();
      })
      .finally(function () {
        submitBtn.disabled = false;
        submitBtn.classList.remove("is-loading");
      });
  });

  function alertError() {
    var err = document.getElementById("e-consentement");
    err.closest("[data-field-wrap]").classList.add("has-error");
    err.textContent = "L’envoi n’a pas abouti. Vérifiez votre connexion puis réessayez.";
  }

  /* ---------- 4. Confirmation ---------- */
  function showSuccess(nom) {
    var prenom = nom.split(/\s+/)[0];
    success.querySelector("[data-success-name]").textContent = prenom ? ", " + prenom : "";
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // « Envoyer une autre demande » : formulaire vierge
  success.querySelector("[data-form-reset]").addEventListener("click", function () {
    form.reset();
    form.querySelectorAll("[data-field-wrap]").forEach(function (w) {
      w.classList.remove("has-error", "is-valid");
    });
    form.querySelectorAll(".field__error").forEach(function (e) { e.textContent = ""; });
    submitLabel.textContent = "Envoyer ma demande";
    success.hidden = true;
    form.hidden = false;
    form.elements.nom.focus();
  });
})();
