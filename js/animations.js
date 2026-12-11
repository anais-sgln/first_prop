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

  /* ---------- 3. Parallaxe ----------
     data-parallax="hero"   → la photo d'ouverture descend moins vite que la page
     data-parallax="inside" → la photo glisse de ±4 % dans son cadre
     Calcul uniquement pour les éléments visibles, une fois par image. */
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var layers = document.querySelectorAll("[data-parallax]");

  if (layers.length && finePointer && !reduceMotion && "IntersectionObserver" in window) {
    root.classList.add("has-parallax");

    var visible = [];
    var ticking = false;

    var updateParallax = function () {
      ticking = false;
      var vh = window.innerHeight;
      visible.forEach(function (el) {
        var rect = el.getBoundingClientRect();
        var y;
        if (el.dataset.parallax === "hero") {
          y = Math.max(0, -rect.top) * 0.22;
        } else {
          var progress = (rect.top + rect.height / 2 - vh / 2) / (vh + rect.height);
          progress = Math.max(-0.5, Math.min(0.5, progress));
          y = -progress * rect.height * 0.08;
        }
        el.style.setProperty("--parallax-y", y.toFixed(1) + "px");
      });
    };

    var requestParallax = function () {
      if (!ticking && visible.length) {
        ticking = true;
        requestAnimationFrame(updateParallax);
      }
    };

    var watcher = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var i = visible.indexOf(entry.target);
        if (entry.isIntersecting && i === -1) visible.push(entry.target);
        if (!entry.isIntersecting && i !== -1) visible.splice(i, 1);
      });
      requestParallax();
    }, { rootMargin: "10% 0px" });

    layers.forEach(function (el) { watcher.observe(el); });
    window.addEventListener("scroll", requestParallax, { passive: true });
    window.addEventListener("resize", requestParallax);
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
