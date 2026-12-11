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
   3. Parallaxe discrète [data-parallax] (souris uniquement)
   4. Ouverture de page (classe .is-ready)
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

  /* ---------- 4. Ouverture de page ----------
     Deux images plus tard : l'état de départ est bien affiché avant
     que le header, la photo d'ouverture et ses textes ne s'animent. */
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      root.classList.add("is-ready");
    });
  });
})();
