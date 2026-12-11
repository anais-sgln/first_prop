/* ==========================================================================
   ALTO — ANIMATIONS (pilotage)
   Styles correspondants : css/animations.css

   1. Apparition au défilement (IntersectionObserver)
        data-reveal          → fondu + léger mouvement vertical
        data-reveal="lines"  → titre révélé ligne par ligne
        data-reveal="image"  → la photo se dévoile du bas vers le haut
        data-reveal="frame"  → le cadre de la photo s'ouvre (grandes photos)
        data-reveal-delay    → décalage imposé en millisecondes (ex. "200")
      Les éléments qui apparaissent ensemble sont décalés automatiquement.
   2. Titres ligne par ligne
   3. Scènes liées au défilement (parallaxe, profondeur, encre, élargissement, fil)
   4. Boutons : texte qui roule au survol
   5. Défilement amorti à la molette
   6. Ouverture de page (classe .is-ready)
   ========================================================================== */

(function () {
  "use strict";

  window.ALTO = window.ALTO || {};

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var CASCADE_STEP = 90;   // ms entre deux éléments qui apparaissent ensemble
  var CASCADE_MAX = 4;     // au-delà, plus de délai supplémentaire

  /* ---------- 2. Titres ligne par ligne ----------
     Chaque mot est placé dans un masque. On repère ensuite la ligne
     sur laquelle il se trouve, pour que toute la ligne se lève ensemble. */
  var SPACES = /([ \t\n\r]+)/; // les espaces insécables restent dans le mot

  function wrapWords(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var fragment = document.createDocumentFragment();
        child.textContent.split(SPACES).forEach(function (part) {
          if (!part) return;
          if (SPACES.test(part)) {
            fragment.appendChild(document.createTextNode(part));
            return;
          }
          var mask = document.createElement("span");
          var word = document.createElement("span");
          mask.className = "line-mask";
          word.className = "line-word";
          word.textContent = part;
          mask.appendChild(word);
          fragment.appendChild(mask);
        });
        node.replaceChild(fragment, child);
      } else if (child.nodeType === 1 && child.tagName !== "BR") {
        wrapWords(child); // ex. <span class="accent">
      }
    });
  }

  function splitLines(el) {
    wrapWords(el);
    var masks = el.querySelectorAll(".line-mask");
    var line = -1;
    var lastTop = null;

    masks.forEach(function (mask) {
      var rect = mask.getBoundingClientRect();
      if (lastTop === null || rect.top - lastTop > rect.height / 2) {
        line++;
        lastTop = rect.top;
      }
      mask.style.setProperty("--line", line);
    });

    el.classList.add("is-split");
    return masks[masks.length - 1];
  }

  // Une fois l'animation terminée, le titre redevient du texte simple
  function unsplit(el) {
    el.querySelectorAll(".line-mask").forEach(function (mask) {
      mask.replaceWith(document.createTextNode(mask.textContent));
    });
    el.normalize();
    el.classList.remove("is-split");
  }

  /* ---------- 1. Apparition au défilement ---------- */
  function reveal(el) {
    if (el.dataset.reveal === "lines" && !reduceMotion && el.textContent.trim()) {
      var lastMask = splitLines(el); // la mesure fixe l'état de départ
      var done = false;
      var finish = function () {
        if (done) return;
        done = true;
        unsplit(el);
      };
      requestAnimationFrame(function () {
        el.classList.add("is-visible");
      });
      if (lastMask) {
        lastMask.firstChild.addEventListener("transitionend", function (event) {
          if (event.propertyName === "transform") finish();
        });
      }
      setTimeout(finish, 4000); // filet de sécurité
      return;
    }
    el.classList.add("is-visible");
  }

  var observer = "IntersectionObserver" in window && !reduceMotion
    ? new IntersectionObserver(function (entries) {
        // Éléments entrés à l'écran en même temps, dans l'ordre de la page
        var batch = entries
          .filter(function (entry) { return entry.isIntersecting; })
          .map(function (entry) { return entry.target; })
          .sort(function (a, b) {
            return a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1;
          });

        batch.forEach(function (el, i) {
          var delay = el.dataset.revealDelay !== undefined
            ? Number(el.dataset.revealDelay)
            : Math.min(i, CASCADE_MAX) * CASCADE_STEP;
          el.style.setProperty("--reveal-delay", delay);
          observer.unobserve(el); // l'animation ne se joue qu'une fois
          reveal(el);
        });
      }, { rootMargin: "0px 0px -6% 0px", threshold: 0.06 })
    : null;

  function observeReveal(scope) {
    (scope || document).querySelectorAll("[data-reveal]:not(.is-visible)").forEach(function (el) {
      if (observer) observer.observe(el);
      else el.classList.add("is-visible");
    });
  }

  // Utilisé par js/projets.js après chaque filtre ou changement de vue
  window.ALTO.observeReveal = observeReveal;
  observeReveal();

  /* ---------- 3. Scènes liées au défilement ----------
     Un seul écouteur de scroll, une seule mise à jour par image,
     et uniquement pour les éléments visibles à l'écran.

     Partout (sauf « réduire les animations ») :
       data-scroll="depth"   → hero : le texte s'éloigne, la photo avance (--scroll-out)
       data-scroll="ink"     → citation qui « s'encre » mot à mot pendant la lecture
       data-scroll="expand"  → la photo s'élargit jusqu'au plein cadre (--expand)
       data-scroll="thread"  → un fil se déroule le long des étapes (--thread)
     Souris uniquement :
       data-parallax="hero"   → la photo d'ouverture descend moins vite que la page
       data-parallax="inside" → la photo glisse de ±4 % dans son cadre
       data-drift="40"        → l'élément glisse de ±40 px (profondeur entre photos) */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var scenes = [];

  function clamp(v) { return Math.max(0, Math.min(1, v)); }

  // Position de l'élément par rapport au centre de l'écran : -0,5 (haut) → 0,5 (bas)
  function centerProgress(rect, vh) {
    var p = (rect.top + rect.height / 2 - vh / 2) / (vh + rect.height);
    return Math.max(-0.5, Math.min(0.5, p));
  }

  function setVar(el, name, value) {
    el.style.setProperty(name, value);
  }

  if (!reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("has-scroll-scenes");

    // Hero : de 0 (en place) à 1 (sorti de l'écran)
    document.querySelectorAll('[data-scroll="depth"]').forEach(function (el) {
      scenes.push({ el: el, update: function (rect) {
        setVar(el, "--scroll-out", clamp(-rect.top / rect.height).toFixed(3));
      } });
    });

    // Photo qui s'élargit : complète quand son haut atteint 20 % de l'écran
    document.querySelectorAll('[data-scroll="expand"]').forEach(function (el) {
      scenes.push({ el: el, update: function (rect, vh) {
        var p = clamp((vh - rect.top) / (vh * 0.8));
        setVar(el, "--expand", (1 - (1 - p) * (1 - p)).toFixed(3)); // ralentit en fin de course
      } });
    });

    // Fil des étapes : se déroule de la première à la dernière étape
    document.querySelectorAll('[data-scroll="thread"]').forEach(function (el) {
      scenes.push({ el: el, update: function (rect, vh) {
        setVar(el, "--thread", clamp((vh * 0.8 - rect.top) / (rect.height * 0.6 + vh * 0.3)).toFixed(3));
      } });
    });

    // Citation : chaque mot s'encre à son tour
    document.querySelectorAll('[data-scroll="ink"]').forEach(function (el) {
      var target = el.querySelector("p") || el;
      wrapInk(target);
      var words = target.querySelectorAll(".ink-word");
      var lit = -1;
      el.classList.add("is-ink");
      scenes.push({ el: el, update: function (rect, vh) {
        var p = clamp((vh * 0.85 - rect.top) / (rect.height + vh * 0.35));
        var count = Math.ceil(p * words.length);
        if (count === lit) return;
        for (var i = 0; i < words.length; i++) words[i].classList.toggle("is-lit", i < count);
        lit = count;
      } });
    });

    if (finePointer) {
      root.classList.add("has-parallax");

      document.querySelectorAll("[data-parallax]").forEach(function (el) {
        scenes.push({ el: el, update: function (rect, vh) {
          var y = el.dataset.parallax === "hero"
            ? Math.max(0, -rect.top) * 0.22
            : -centerProgress(rect, vh) * rect.height * 0.08;
          setVar(el, "--parallax-y", y.toFixed(1) + "px");
        } });
      });

      document.querySelectorAll("[data-drift]").forEach(function (el) {
        var amount = Number(el.dataset.drift) || 30;
        scenes.push({ el: el, update: function (rect, vh) {
          setVar(el, "--drift-y", (centerProgress(rect, vh) * amount * 2).toFixed(1) + "px");
        } });
      });
    }
  }

  if (scenes.length) {
    var visible = [];
    var ticking = false;

    var render = function (list) {
      ticking = false;
      var vh = window.innerHeight;
      list.forEach(function (scene) {
        scene.update(scene.el.getBoundingClientRect(), vh);
      });
    };

    var requestRender = function () {
      if (!ticking && visible.length) {
        ticking = true;
        requestAnimationFrame(function () { render(visible); });
      }
    };

    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        scenes.forEach(function (scene) {
          if (scene.el !== entry.target) return;
          var i = visible.indexOf(scene);
          if (entry.isIntersecting && i === -1) visible.push(scene);
          if (!entry.isIntersecting && i !== -1) {
            visible.splice(i, 1);
            scene.update(entry.target.getBoundingClientRect(), window.innerHeight); // état final propre
          }
        });
      });
      requestRender();
    }, { rootMargin: "10% 0px" });

    scenes.forEach(function (scene) { watcher.observe(scene.el); });
    render(scenes); // état de départ correct, même si la page s'ouvre au milieu
    window.addEventListener("scroll", requestRender, { passive: true });
    window.addEventListener("resize", requestRender);
  }

  // Découpe une citation en mots (simples <span>, la mise en page ne bouge pas)
  function wrapInk(node) {
    Array.prototype.slice.call(node.childNodes).forEach(function (child) {
      if (child.nodeType === 3) {
        var fragment = document.createDocumentFragment();
        child.textContent.split(SPACES).forEach(function (part) {
          if (!part) return;
          if (SPACES.test(part)) {
            fragment.appendChild(document.createTextNode(part));
            return;
          }
          var word = document.createElement("span");
          word.className = "ink-word";
          word.textContent = part;
          fragment.appendChild(word);
        });
        node.replaceChild(fragment, child);
      } else if (child.nodeType === 1 && child.tagName !== "BR") {
        wrapInk(child);
      }
    });
  }

  /* ---------- 4. Boutons : le texte « roule » au survol ----------
     Le libellé monte et laisse place à sa copie, qui arrive par le bas
     (la copie est une ombre du texte : rien n'est dupliqué dans la page).
     Styles : animations.css, rubrique 10 ter. */
  if (finePointer && !reduceMotion) {
    // (le bouton d'envoi du formulaire n'est pas concerné : son texte change pendant l'envoi)
    document.querySelectorAll(".btn-sand, .btn-pill").forEach(function (btn) {
      if (btn.querySelector(".btn-roll") || !btn.textContent.trim()) return;
      var frame = document.createElement("span"); // cadre qui masque
      var text = document.createElement("span");  // ligne qui monte
      frame.className = "btn-roll";
      text.className = "btn-roll__text";
      while (btn.firstChild) text.appendChild(btn.firstChild);
      frame.appendChild(text);
      btn.appendChild(frame);
    });
  }

  /* ---------- 5. Défilement amorti (souris uniquement) ----------
     La molette ne saute plus : la page glisse et se pose en douceur.
     Le clavier, la barre de défilement, le pavé tactile horizontal,
     le zoom (Ctrl + molette) et le menu ouvert gardent leur comportement. */
  if (finePointer && !reduceMotion) {
    var target = window.scrollY;
    var current = target;
    var smoothing = null;
    var lastTime = 0;

    var maxScroll = function () {
      return document.documentElement.scrollHeight - window.innerHeight;
    };

    var step = function (time) {
      var dt = lastTime ? Math.min(time - lastTime, 50) : 16.7;
      lastTime = time;
      // Même rendu quel que soit l'écran (60 ou 120 images par seconde)
      current += (target - current) * (1 - Math.pow(0.9, dt / 16.7));
      if (Math.abs(target - current) < 0.5) current = target;
      window.scrollTo({ top: current, behavior: "instant" });
      if (current !== target) {
        smoothing = requestAnimationFrame(step);
      } else {
        smoothing = null;
        lastTime = 0;
      }
    };

    window.addEventListener("wheel", function (event) {
      if (event.ctrlKey || event.defaultPrevented) return;
      if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
      if (document.body.classList.contains("is-menu-open")) return;
      if (event.target.closest && event.target.closest(".menu, textarea, select, [data-native-scroll]")) return;

      event.preventDefault();
      if (!smoothing) target = current = window.scrollY;
      var unit = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? window.innerHeight : 1;
      target = Math.max(0, Math.min(maxScroll(), target + event.deltaY * unit));
      if (!smoothing) smoothing = requestAnimationFrame(step);
    }, { passive: false });

    // Défilement venu d'ailleurs (clavier, ancre, barre) : on se recale
    window.addEventListener("scroll", function () {
      if (!smoothing) target = current = window.scrollY;
    }, { passive: true });
  }

  /* ---------- 6. Ouverture de page ----------
     Deux images plus tard : l'état de départ est bien affiché avant
     que le header, la photo d'ouverture et ses textes ne s'animent. */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add("is-ready");
    });
  });
})();
