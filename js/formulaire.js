/* ==========================================================================
   ALTO — FORMULAIRES
   Un seul script pour les deux formulaires du site :
   - « Décrire mon projet » (particuliers)        contact.html        #project-form
   - « Proposer une collaboration » (pros)       professionnels.html #pro-form

   1. Règles de validation (une règle ne s'applique que si le champ
      existe dans le formulaire)
   2. Affichage des erreurs (au départ du champ, puis en direct)
   3. Envoi SIMULÉ : aucune donnée ne quitte le navigateur
   4. Message de confirmation

   Chaque formulaire porte :
     data-form="projet" | "collaboration"   type de demande
     data-success="id"                      bloc de confirmation à afficher

   ► Pour la future phase Back-End, seule la fonction envoyerDemande()
     sera à modifier (voir le commentaire à l'intérieur).
   ========================================================================== */

(function () {
  "use strict";

  /* ---------- 1. Règles de validation ----------
     Chaque règle reçoit la valeur (texte nettoyé) et le formulaire,
     et renvoie un message d'erreur, ou "" si tout va bien.
     group: true → groupe de cases à cocher (au moins une attendue).   */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  var PHONE = /^\+?[0-9\s.\-()]{10,20}$/;
  var MESSAGE_MIN = 20;

  function anyChecked(form, name) {
    return !!form.querySelector('input[name="' + name + '"]:checked');
  }

  var RULES = {
    nom: function (v) {
      if (!v) return "Indiquez votre prénom et votre nom.";
      if (v.length < 2) return "Ce nom semble trop court.";
      return "";
    },
    societe: function (v) {
      return v ? "" : "Indiquez le nom de votre société ou de votre agence.";
    },
    fonction: function (v) {
      return v ? "" : "Précisez votre activité.";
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
    type: {
      group: true,
      test: function (v, form) {
        return anyChecked(form, "type") ? "" : "Choisissez au moins un type de projet.";
      },
    },
    collaboration: {
      group: true,
      test: function (v, form) {
        return anyChecked(form, "collaboration") ? "" : "Choisissez au moins un type de collaboration.";
      },
    },
    localisation: function (v) {
      return v ? "" : "Indiquez la ville ou le code postal du lieu.";
    },
    surface: function (v) {
      if (v && !/^\d+([.,]\d+)?\s*(m²|m2|m)?$/i.test(v)) return "Indiquez une surface en chiffres (ex. 180).";
      return "";
    },
    // Facultatif chez les particuliers, obligatoire chez les professionnels
    message: function (v, form) {
      if (!form.elements.message.required) return "";
      if (!v) return "Présentez votre proposition en quelques mots.";
      if (v.length < MESSAGE_MIN) return "Quelques mots de plus nous aideront à vous répondre (" + MESSAGE_MIN + " caractères minimum).";
      return "";
    },
    consentement: function (v, form) {
      return form.elements.consentement.checked ? "" : "Votre accord est nécessaire pour que nous puissions vous recontacter.";
    },
  };

  /* Pointeur enfoncé : la validation au départ d'un champ attend que le
     clic soit terminé. Sinon, un message d'erreur qui apparaît pendant
     le clic décale la mise en page et le clic tombe à côté (case à
     cocher, bouton « Envoyer »…).                                      */
  var pointerDown = false;
  var pending = [];
  document.addEventListener("pointerdown", function () { pointerDown = true; }, true);
  document.addEventListener("pointerup", flushLater, true);
  document.addEventListener("pointercancel", flushLater, true);
  function flushLater() {
    pointerDown = false;
    setTimeout(function () {
      var jobs = pending; pending = [];
      jobs.forEach(function (job) { job(); });
    }, 0);
  }
  function whenPointerFree(job) {
    if (pointerDown) pending.push(job);
    else job();
  }

  function ruleOf(name) {
    var r = RULES[name];
    return typeof r === "function" ? { group: false, test: r } : r;
  }

  /* ---------- 3. Envoi simulé ----------
     Renvoie une promesse, comme le ferait un vrai appel réseau.
     Plus tard, remplacer le contenu par (une adresse par type de demande) :
       var url = type === "collaboration" ? "/api/collaborations" : "/api/demandes";
       return fetch(url, {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify(donnees),
       }).then(function (r) { if (!r.ok) throw new Error(); });          */
  function envoyerDemande(type, donnees) {
    return new Promise(function (resolve) {
      console.info("[ALTO] Envoi simulé (" + type + ") — aucune donnée transmise :", donnees);
      setTimeout(resolve, 1200);
    });
  }

  /* ---------- Mise en place d'un formulaire ---------- */
  function initForm(form) {
    var type = form.dataset.form || "projet";
    var success = document.getElementById(form.dataset.success);
    var submitBtn = form.querySelector(".form__submit");
    var submitLabel = submitBtn.querySelector(".form__submit-label");
    var defaultLabel = submitLabel.textContent;
    var moreBtn = form.querySelector(".choices__more");

    // Champs de ce formulaire qui ont une règle
    var names = Object.keys(RULES).filter(function (name) {
      return !!form.querySelector('[name="' + name + '"]');
    });

    function inputsOf(name) {
      return form.querySelectorAll('[name="' + name + '"]');
    }

    function wrapperOf(name) {
      var first = inputsOf(name)[0];
      return first ? first.closest("[data-field-wrap]") : null;
    }

    /* ---------- 2. Affichage des erreurs ---------- */
    function validateField(name) {
      var rule = ruleOf(name);
      var field = rule.group ? null : form.elements[name];
      var value = field && field.value !== undefined ? field.value.trim() : "";
      var message = rule.test(value, form);
      var wrap = wrapperOf(name);
      var errorEl = wrap ? wrap.querySelector(".field__error") : null;

      if (wrap) {
        wrap.classList.toggle("has-error", !!message);
        // Trait chocolat discret sur un champ rempli et correct
        wrap.classList.toggle("is-valid", !message && !!value && !rule.group && name !== "consentement");
      }
      if (errorEl) errorEl.textContent = message;
      if (field && field.setAttribute) field.setAttribute("aria-invalid", message ? "true" : "false");

      return !message;
    }

    // Validation au départ du champ, puis en direct une fois une erreur affichée
    names.forEach(function (name) {
      Array.prototype.forEach.call(inputsOf(name), function (input) {
        var touched = false;
        var isBox = input.type === "checkbox" || input.type === "radio";
        var blurEvent = isBox || input.tagName === "SELECT" ? "change" : "blur";

        input.addEventListener(blurEvent, function (event) {
          // Si l'on quitte le champ en cliquant sur « Envoyer », on laisse l'envoi
          // tout valider : un message apparu ici décalerait le bouton sous la souris.
          if (event.relatedTarget === submitBtn) return;
          // Un champ facultatif laissé vide n'affiche rien
          if (!isBox && !input.value.trim() && !input.required) return;
          touched = true;
          whenPointerFree(function () { validateField(name); });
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

    // Rassemble les réponses dans un objet simple (groupes → listes)
    function collecter() {
      var data = new FormData(form);
      var out = {};
      data.forEach(function (value, key) {
        var v = typeof value === "string" ? value.trim() : value;
        var rule = RULES[key] && ruleOf(key);
        if (rule && rule.group) (out[key] = out[key] || []).push(v);
        else out[key] = v;
      });
      out.consentement = out.consentement === "on";
      return out;
    }

    form.addEventListener("submit", function (event) {
      event.preventDefault();

      // Valide tous les champs et place le focus sur la première erreur
      var firstError = null;
      names.forEach(function (name) {
        if (!validateField(name) && !firstError) firstError = name;
      });

      if (firstError) {
        var target = inputsOf(firstError)[0];
        target.focus();
        target.closest("[data-field-wrap]").scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      // Retour visuel pendant l'envoi
      var donnees = collecter();
      submitBtn.disabled = true;
      submitBtn.classList.add("is-loading");
      submitBtn.setAttribute("aria-busy", "true");
      submitLabel.textContent = "Envoi en cours";

      envoyerDemande(type, donnees)
        .then(function () {
          showSuccess(donnees.nom || "");
        })
        .catch(function () {
          submitLabel.textContent = "Réessayer l’envoi";
          alertError();
        })
        .finally(function () {
          submitBtn.disabled = false;
          submitBtn.classList.remove("is-loading");
          submitBtn.removeAttribute("aria-busy");
        });
    });

    function alertError() {
      var wrap = wrapperOf("consentement");
      var err = wrap && wrap.querySelector(".field__error");
      if (!err) return;
      wrap.classList.add("has-error");
      err.textContent = "L’envoi n’a pas abouti. Vérifiez votre connexion puis réessayez.";
    }

    /* ---------- 4. Confirmation ---------- */
    function showSuccess(nom) {
      var prenom = nom.split(/\s+/)[0];
      var nameSlot = success.querySelector("[data-success-name]");
      if (nameSlot) nameSlot.textContent = prenom ? ", " + prenom : "";
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      success.scrollIntoView({ behavior: "smooth", block: "center" });
    }

    // « Décrire un autre projet » / « Envoyer une autre proposition » : formulaire vierge
    var resetBtn = success.querySelector("[data-form-reset]");
    if (resetBtn) {
      resetBtn.addEventListener("click", function () {
        form.reset();
        form.querySelectorAll("[data-field-wrap]").forEach(function (w) {
          w.classList.remove("has-error", "is-valid");
        });
        form.querySelectorAll(".field__error").forEach(function (e) { e.textContent = ""; });
        form.querySelectorAll("[aria-invalid]").forEach(function (e) { e.removeAttribute("aria-invalid"); });
        submitLabel.textContent = defaultLabel;
        success.hidden = true;
        form.hidden = false;
        form.elements.nom.focus();
      });
    }
  }

  document.querySelectorAll("form[data-form]").forEach(initForm);
})();
