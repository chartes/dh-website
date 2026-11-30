/* Surcharge projet de themes/educenter-hugo/assets/js/script.js
   (le thème est un sous-module git : la correction doit vivre ici).

   Le script du thème appelait `$('.hero-slider').slickAnimation()` sans que le
   greffon slick-animation soit chargé : une TypeError était levée à chaque page
   et interrompait l'exécution du reste du fichier. Les blocs qui suivaient
   (venobox, filterizr, compteurs, animations) n'étaient donc jamais enregistrés.
   Aucun de ces composants n'est utilisé par le site, d'où l'absence d'effet
   visible — mais l'erreur restait présente sur les 119 pages, et le moindre
   ajout de code en fin de fichier aurait été silencieusement mort.

   Chaque initialisation de greffon est désormais gardée : on vérifie que la
   cible existe ET que le greffon est disponible. Comportement identique,
   sans exception. */
(function ($) {
  'use strict';

  // Preloader js
  $(window).on('load', function () {
    $('.preloader').fadeOut(100);
  });

  // Sticky Menu
  $(window).scroll(function () {
    var height = $('.top-header').innerHeight();
    if ($('header').offset().top > 10) {
      $('.top-header').addClass('hide');
      $('.navigation').addClass('nav-bg');
      $('.navigation').css('margin-top', '-' + height + 'px');
    } else {
      $('.top-header').removeClass('hide');
      $('.navigation').removeClass('nav-bg');
      $('.navigation').css('margin-top', '-' + 0 + 'px');
    }
  });

  // Background-images
  $('[data-background]').each(function () {
    $(this).css({
      'background-image': 'url(' + $(this).data('background') + ')'
    });
  });

  // Hero Slider
  var $heroSlider = $('.hero-slider');
  if ($heroSlider.length && $.fn.slick) {
    $heroSlider.slick({
      autoplay: true,
      autoplaySpeed: 7500,
      pauseOnFocus: false,
      pauseOnHover: false,
      infinite: true,
      arrows: true,
      fade: true,
      prevArrow: '<button type=\'button\' class=\'prevArrow\' aria-label=\'Diapositive précédente\'><i class=\'ti-angle-left\' aria-hidden=\'true\'></i></button>',
      nextArrow: '<button type=\'button\' class=\'nextArrow\' aria-label=\'Diapositive suivante\'><i class=\'ti-angle-right\' aria-hidden=\'true\'></i></button>',
      dots: true
    });
    if ($.fn.slickAnimation) {
      $heroSlider.slickAnimation();
    }
  }

  // venobox popup
  $(document).ready(function () {
    if ($('.venobox').length && $.fn.venobox) {
      $('.venobox').venobox();
    }
  });

  // filter
  $(document).ready(function () {
    var containerEl = document.querySelector('.filtr-container');
    if (containerEl && $.fn.filterizr) {
      $('.filtr-container').filterizr({});
    }
    // Active changer
    $('.filter-controls li').on('click', function () {
      $('.filter-controls li').removeClass('active');
      $(this).addClass('active');
    });
  });

  //  Count Up
  function counter() {
    var oTop;
    if ($('.count').length !== 0) {
      oTop = $('.count').offset().top - window.innerHeight;
    }
    if ($(window).scrollTop() > oTop) {
      $('.count').each(function () {
        var $this = $(this),
          countTo = $this.attr('data-count');
        $({
          countNum: $this.text()
        }).animate({
          countNum: countTo
        }, {
          duration: 1000,
          easing: 'swing',
          step: function () {
            $this.text(Math.floor(this.countNum));
          },
          complete: function () {
            $this.text(this.countNum);
          }
        });
      });
    }
  }
  $(window).on('scroll', function () {
    counter();
  });

  // Animation
  $(document).ready(function () {
    $('.has-animation').each(function () {
      $(this).delay($(this).data('delay')).queue(function () {
        $(this).addClass('animate-in');
      });
    });
  });

})(jQuery);

// Hand scroll

(function () {
  'use strict';

  var panel = document.querySelector('[data-hand-scroll]');
  var toggle = document.querySelector('[data-hand-scroll-toggle]');
  var video = document.querySelector('[data-hand-scroll-video]');
  var status = document.querySelector('[data-hand-scroll-status]');
  var cursor = document.querySelector('[data-hand-scroll-cursor]');
  var trail = document.querySelector('[data-hand-scroll-trail]');
  var trailContext = trail && trail.getContext('2d');
  var trailPoints = [];
  var reopen = document.querySelector('[data-hand-scroll-reopen]');
  var close = document.querySelector('[data-hand-scroll-close]');
  var help = document.querySelector('[data-hand-scroll-help]');
  var helpClose = document.querySelector('[data-hand-scroll-help-close]');
  var helpOpen = document.querySelector('[data-hand-scroll-help-open]');
  var stream;
  var handLandmarker;
  var animationFrame;
  var lastScrollAt = 0;
  var lastIndexGesture;
  var pinchStartedAt;
  var pinchTarget;
  var pinchClicked = false;
  var lastClickAt = 0;
  var panelPreferenceKey = 'dh-website-hand-scroll-panel-open';
  var cameraPreferenceKey = 'dh-website-hand-scroll-camera-enabled';
  var helpSeenKey = 'dh-website-hand-scroll-help-seen';
  var startAfterHelp = false;

  if (!panel || !toggle || !video || !status || !cursor || !trail || !trailContext || !reopen || !close || !help || !helpClose || !helpOpen) {
    return;
  }

  function setCollapsed(collapsed) {
    panel.dataset.collapsed = collapsed ? 'true' : 'false';
    reopen.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    localStorage.setItem(panelPreferenceKey, collapsed ? 'false' : 'true');
  }

  function setStatus(message) {
    status.textContent = message;
  }

  function withTimeout(promise, message, delay) {
    var timeout = new Promise(function (_, reject) {
      window.setTimeout(function () {
        reject(new Error(message));
      }, delay);
    });
    return Promise.race([promise, timeout]);
  }

  if (localStorage.getItem(panelPreferenceKey) === 'true') {
    setCollapsed(false);
  }

  function stopHandScroll(clearPreference) {
    if (animationFrame) {
      window.cancelAnimationFrame(animationFrame);
    }
    if (stream) {
      stream.getTracks().forEach(function (track) {
        track.stop();
      });
    }
    stream = null;
    video.srcObject = null;
    lastIndexGesture = undefined;
    pinchStartedAt = undefined;
    pinchTarget = undefined;
    pinchClicked = false;
    cursor.classList.remove('is-pinching');
    cursor.style.display = 'none';
    trailPoints = [];
    trailContext.clearRect(0, 0, trail.width, trail.height);
    panel.dataset.active = 'false';
    setCollapsed(true);
    toggle.textContent = 'Activer la caméra';
    toggle.disabled = false;
    setStatus('La caméra est désactivée.');
    if (clearPreference) {
      localStorage.removeItem(cameraPreferenceKey);
    }
  }

  function distance(first, second) {
    return Math.hypot(first.x - second.x, first.y - second.y, first.z - second.z);
  }

  function isFingerCurled(landmarks, tipIndex, pipIndex) {
    var wrist = landmarks[0];
    return distance(landmarks[tipIndex], wrist) < distance(landmarks[pipIndex], wrist) * 1.05;
  }

  function angleBetween(first, second, third) {
    var firstVector = { x: first.x - second.x, y: first.y - second.y, z: first.z - second.z };
    var secondVector = { x: third.x - second.x, y: third.y - second.y, z: third.z - second.z };
    var dotProduct = firstVector.x * secondVector.x + firstVector.y * secondVector.y + firstVector.z * secondVector.z;
    var firstLength = distance(first, second);
    var secondLength = distance(third, second);
    var cosine = dotProduct / (firstLength * secondLength);
    return Math.acos(Math.max(-1, Math.min(1, cosine))) * 180 / Math.PI;
  }

  function getInteractiveTarget(x, y) {
    var element = document.elementFromPoint(x, y);
    return element && element.closest('a, button, input, select, textarea, [role="button"], [tabindex]:not([tabindex="-1"])');
  }

  function resizeTrail() {
    var scale = window.devicePixelRatio || 1;
    trail.width = window.innerWidth * scale;
    trail.height = window.innerHeight * scale;
    trailContext.setTransform(scale, 0, 0, scale, 0, 0);
  }

  function drawTrail(isPinching) {
    trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (trailPoints.length < 2) {
      return;
    }
    trailContext.lineCap = 'round';
    trailContext.lineJoin = 'round';
    trailPoints.slice(1).forEach(function (point, index) {
      var previous = trailPoints[index];
      var progress = (index + 1) / (trailPoints.length - 1);
      trailContext.beginPath();
      trailContext.moveTo(previous.x, previous.y);
      trailContext.lineTo(point.x, point.y);
      trailContext.strokeStyle = isPinching ?
        'rgba(21, 148, 71, ' + (0.25 + progress * 0.7) + ')' :
        'rgba(155, 231, 180, ' + (0.12 + progress * 0.66) + ')';
      trailContext.lineWidth = isPinching ? 1.5 + progress * 5 : 1 + progress * 3;
      trailContext.stroke();
    });
  }

  function addTrailPoint(x, y) {
    var previous = trailPoints[trailPoints.length - 1];
    if (previous) {
      var deltaX = x - previous.x;
      var deltaY = y - previous.y;
      var distanceBetweenPoints = Math.hypot(deltaX, deltaY);
      var interpolationSteps = Math.min(8, Math.max(1, Math.ceil(distanceBetweenPoints / 12)));
      for (var step = 1; step <= interpolationSteps; step += 1) {
        trailPoints.push({
          x: previous.x + deltaX * step / interpolationSteps,
          y: previous.y + deltaY * step / interpolationSteps
        });
      }
    } else {
      trailPoints.push({ x: x, y: y });
    }
    if (trailPoints.length > 36) {
      trailPoints.splice(0, trailPoints.length - 36);
    }
  }

  function updatePinch(indexTip, thumbTip, cursorX, cursorY, now) {
    var pinchDistance = distance(indexTip, thumbTip);
    var isPinching = pinchDistance < 0.06;

    if (!isPinching) {
      pinchStartedAt = undefined;
      pinchTarget = undefined;
      pinchClicked = false;
      cursor.classList.remove('is-pinching');
      return false;
    }

    var target = getInteractiveTarget(cursorX, cursorY);
    cursor.classList.add('is-pinching');
    if (!target) {
      setStatus('Pincement détecté : aucun élément interactif ici.');
      return true;
    }
    if (target !== pinchTarget) {
      pinchTarget = target;
      pinchStartedAt = now;
      pinchClicked = false;
    }
    if (!pinchStartedAt) {
      pinchStartedAt = now;
    }
    if (!pinchClicked && now - pinchStartedAt >= 300 && now - lastClickAt >= 700) {
      target.click();
      pinchClicked = true;
      lastClickAt = now;
      setStatus('Clic déclenché. Relâche puis pince à nouveau pour cliquer.');
    } else if (!pinchClicked) {
      setStatus('Maintiens le pincement pour cliquer.');
    }
    return true;
  }

  function trackHand(timestamp) {
    if (!handLandmarker || video.readyState < 2) {
      animationFrame = window.requestAnimationFrame(trackHand);
      return;
    }

    var result = handLandmarker.detectForVideo(video, timestamp);
    var hand = result.landmarks && result.landmarks[0];
    var indexTip = hand && hand[8];
    var indexPip = hand && hand[6];
    var thumbTip = hand && hand[4];
    var thumbIp = hand && hand[3];
    var thumbMcp = hand && hand[2];

    if (indexTip) {
      var cursorX = (1 - indexTip.x) * window.innerWidth;
      var cursorY = indexTip.y * window.innerHeight;
      cursor.style.left = cursorX + 'px';
      cursor.style.top = cursorY + 'px';
      cursor.style.display = 'block';
      addTrailPoint(cursorX, cursorY);
    } else {
      cursor.style.display = 'none';
      trailPoints = [];
    }

    var now = performance.now();
    var pinchActive = indexTip && thumbTip && updatePinch(
      indexTip,
      thumbTip,
      (1 - indexTip.x) * window.innerWidth,
      indexTip.y * window.innerHeight,
      now
    );
    drawTrail(Boolean(pinchActive));
    if (!indexTip || !thumbTip) {
      pinchStartedAt = undefined;
      pinchTarget = undefined;
      pinchClicked = false;
      cursor.classList.remove('is-pinching');
    }

    if (!pinchActive && indexTip && indexPip && thumbTip && thumbIp && thumbMcp) {
      var indexExtended = distance(indexTip, hand[0]) > distance(indexPip, hand[0]) * 1.1;
      var thumbExtended = distance(thumbTip, hand[0]) > distance(thumbIp, hand[0]) * 1.15;
      var curledFingers = [
        isFingerCurled(hand, 12, 10),
        isFingerCurled(hand, 16, 14),
        isFingerCurled(hand, 20, 18)
      ].filter(Boolean).length;
      var thumbAngle = angleBetween(indexTip, hand[0], thumbTip);
      var indexGesture = '';
      if (indexExtended && thumbExtended && curledFingers >= 2 && thumbAngle >= 20) {
        if (indexTip.y < indexPip.y - 0.05) {
          indexGesture = 'up';
        } else if (indexTip.y > indexPip.y + 0.05) {
          indexGesture = 'down';
        }
      }

      if (indexGesture) {
        cursor.style.display = 'none';
        trailContext.clearRect(0, 0, window.innerWidth, window.innerHeight);
        if (indexGesture !== lastIndexGesture || now - lastScrollAt > 700) {
          window.scrollBy({
            top: indexGesture === 'up' ? -180 : 180,
            behavior: 'smooth'
          });
          lastScrollAt = now;
        }
        lastIndexGesture = indexGesture;
        setStatus(indexGesture === 'up' ?
          '👆 Défilement vers le haut.' :
          '👇 Défilement vers le bas.');
      } else {
        lastIndexGesture = undefined;
        if (indexTip) {
          cursor.style.display = 'block';
        }
        setStatus(indexTip ? 'Fais 👆, 👇 ou 🤏' : 'Aucune main détectée.');
      }
    } else {
      lastIndexGesture = undefined;
      setStatus(indexTip ? 'Index détecté.' : 'Aucune main détectée.');
    }

    animationFrame = window.requestAnimationFrame(trackHand);
  }

  async function startHandScroll() {
    toggle.disabled = true;
    setStatus('Chargement...');

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('camera-unavailable');
      }

      var visionModule = await withTimeout(
        import('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/vision_bundle.mjs'),
        'media-pipe-module-timeout',
        15000
      );
      var vision = await withTimeout(visionModule.FilesetResolver.forVisionTasks(
        'https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.3/wasm'
      ), 'media-pipe-wasm-timeout', 15000);
      handLandmarker = await withTimeout(visionModule.HandLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: 'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task',
          delegate: 'GPU'
        },
        runningMode: 'VIDEO',
        numHands: 1
      }), 'media-pipe-model-timeout', 15000);
      stream = await withTimeout(navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } },
        audio: false
      }), 'camera-timeout', 15000);
      video.srcObject = stream;
      await video.play();
      panel.dataset.active = 'true';
      setCollapsed(false);
      toggle.textContent = 'Désactiver la caméra';
      toggle.disabled = false;
      localStorage.setItem(cameraPreferenceKey, 'true');
      setStatus('Aucune main détectée.');
      animationFrame = window.requestAnimationFrame(trackHand);
    } catch (error) {
      console.error('Hand scroll could not start:', error);
      stopHandScroll(false);
      localStorage.removeItem(cameraPreferenceKey);
      if (error.name === 'NotAllowedError') {
        setStatus('Accès à la caméra refusé.');
      } else if (error.message === 'media-pipe-module-timeout') {
        setStatus('Le chargement de MediaPipe a expiré. Vérifie ta connexion ou les bloqueurs de contenu.');
      } else if (error.message === 'media-pipe-wasm-timeout') {
        setStatus('Le module MediaPipe est bloqué par le navigateur.');
      } else if (error.message === 'media-pipe-model-timeout') {
        setStatus('Le modèle MediaPipe est bloqué par le navigateur.');
      } else if (error.message === 'camera-timeout') {
        setStatus('La caméra n’a pas répondu à temps.');
      } else {
        setStatus('La détection de main est indisponible.');
      }
    }
  }

  function openHelp(startCameraAfterClose) {
    startAfterHelp = startCameraAfterClose;
    help.hidden = false;
    helpClose.focus();
  }

  function closeHelp() {
    help.hidden = true;
    if (startAfterHelp) {
      startAfterHelp = false;
      startHandScroll();
    }
  }

  toggle.addEventListener('click', function () {
    if (stream) {
      stopHandScroll(true);
    } else {
      if (sessionStorage.getItem(helpSeenKey) === 'true') {
        startHandScroll();
      } else {
        sessionStorage.setItem(helpSeenKey, 'true');
        openHelp(true);
      }
    }
  });

  resizeTrail();
  window.addEventListener('resize', resizeTrail);

  reopen.addEventListener('click', function () {
    setCollapsed(false);
  });

  close.addEventListener('click', function () {
    setCollapsed(true);
  });

  helpClose.addEventListener('click', closeHelp);
  helpOpen.addEventListener('click', function () {
    openHelp(false);
  });

  if (localStorage.getItem(cameraPreferenceKey) === 'true') {
    startHandScroll();
  }
})();

// Page TOC — sommaire flottant et repliable des titres de la page, à un ou
// plusieurs niveaux (attribut data-page-toc-levels du partial
// layouts/partials/page-toc.html ; style dans assets/scss/_toc.scss).
// Le composant n'existe que sur les pages qui incluent le partial ; sur les
// autres, le module s'arrête immédiatement.
(function () {
  'use strict';

  var toc = document.querySelector('[data-page-toc]');
  if (!toc) {
    return;
  }

  var toggle = toc.querySelector('[data-page-toc-toggle]');
  var list = toc.querySelector('[data-page-toc-list]');
  var main = document.querySelector('main');
  if (!toggle || !list || !main) {
    return;
  }

  // Niveaux de titres indexés, du niveau 1 au dernier (défaut : « h2 » seul).
  // Ex. page alumni : « h2,h3.actus-year » ajoute les promotions en niveau 2.
  var selectors = (toc.getAttribute('data-page-toc-levels') || 'h2')
    .split(',')
    .map(function (s) { return s.trim(); })
    .filter(Boolean);

  function levelOf(el) {
    for (var i = 0; i < selectors.length; i += 1) {
      if (el.matches(selectors[i])) {
        return i + 1;
      }
    }
    return selectors.length;
  }

  var nodes = Array.prototype.slice.call(main.querySelectorAll(selectors.join(',')));
  // Un sommaire n'a de sens qu'avec au moins deux entrées : sinon le composant
  // reste masqué (hidden posé dans le partial — aucun bouton mort sans JS).
  if (nodes.length < 2) {
    return;
  }
  toc.hidden = false;

  // Slugification façon Hugo : accents retirés, non-alphanumérique → « - ».
  function slugify(text) {
    var slug = String(text)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '') // accents combinants (U+0300–U+036F)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    return slug || 'section';
  }

  var entries = [];
  var usedIds = {};

  // Liste imbriquée construite avec une pile : chaque sommet est le dernier
  // <li> ouvert à son niveau. Le sous-<ul> n'est créé que lorsqu'un titre de
  // niveau inférieur se présente (pas de <ul> vide sous une section sans
  // sous-niveau, ex. « Témoignages » sur la page alumni).
  var stack = [{ level: 0, ul: list, li: null, entry: null }];

  nodes.forEach(function (heading) {
    if (!heading.id) {
      var base = slugify(heading.textContent);
      var id = base;
      var n = 2;
      while (usedIds[id] || document.getElementById(id)) {
        id = base + '-' + n;
        n += 1;
      }
      heading.id = id;
    }
    usedIds[heading.id] = true;
    // Cible focusable par script uniquement (hors tabulation) : après un clic
    // du sommaire, le focus est déplacé sur le titre pour que les lecteurs
    // d'écran annoncent le changement de contexte.
    heading.setAttribute('tabindex', '-1');

    var rawLevel = levelOf(heading);
    while (stack.length > 1 && stack[stack.length - 1].level >= rawLevel) {
      stack.pop();
    }
    var parent = stack[stack.length - 1];
    var level = Math.min(rawLevel, parent.level + 1);

    var item = document.createElement('li');
    item.className = 'page-toc__item';
    var link = document.createElement('a');
    link.className = 'page-toc__link page-toc__link--level' + level;
    link.href = '#' + heading.id;
    link.textContent = heading.textContent.replace(/\s+/g, ' ').trim();
    link.setAttribute('data-page-toc-link', heading.id);
    item.appendChild(link);

    if (!parent.ul) {
      parent.ul = document.createElement('ul');
      parent.ul.className = 'page-toc__sublist';
      parent.li.appendChild(parent.ul);
    }
    parent.ul.appendChild(item);

    var entry = { heading: heading, link: link, level: level, parent: parent.entry };
    entries.push(entry);
    stack.push({ level: level, ul: null, li: item, entry: entry });
  });

  var reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  var preferenceKey = 'dh-website-page-toc-pinned';

  function readStored() {
    try {
      return window.localStorage.getItem(preferenceKey);
    } catch (error) {
      return null;
    }
  }

  function writeStored(value) {
    try {
      window.localStorage.setItem(preferenceKey, value);
    } catch (error) {
      // Stockage indisponible (navigation privée…) : on garde l'état en mémoire.
    }
  }

  function setCollapsed(collapsed) {
    toc.dataset.collapsed = collapsed ? 'true' : 'false';
    toggle.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
  }

  // Le panneau est replié par défaut et se déplie :
  // · au survol du composant (hovering) ;
  // · quand le focus clavier entre dans le composant (focusInside) ;
  // · s'il est épinglé ouvert par un clic sur le bouton (pinned, persisté).
  // Échap (dismissed) referme sans déplacer le pointeur — RGAA 7.1 — jusqu'à
  // ce que le pointeur ou le focus quitte le composant.
  var pinned = readStored() === 'true';
  var hovering = false;
  var focusInside = false;
  var dismissed = false;
  var leaveTimer = null;
  // Le focus programmatique posé par Échap ne doit pas réinitialiser dismissed.
  var suppressFocusReset = false;

  function render() {
    var open = !dismissed && (pinned || hovering || focusInside);
    setCollapsed(!open);
  }

  toc.addEventListener('mouseenter', function () {
    hovering = true;
    dismissed = false;
    if (leaveTimer) {
      window.clearTimeout(leaveTimer);
      leaveTimer = null;
    }
    render();
  });

  // Petit délai avant de refermer : le temps de traverser l'espace entre le
  // bouton et le panneau sans perdre le survol.
  toc.addEventListener('mouseleave', function () {
    hovering = false;
    if (leaveTimer) {
      window.clearTimeout(leaveTimer);
    }
    leaveTimer = window.setTimeout(function () {
      leaveTimer = null;
      // Tant que le focus clavier est dans le composant, on ne réarme pas :
      // après Échap, le panneau reste fermé même si la souris sort.
      if (!focusInside) {
        dismissed = false;
      }
      render();
    }, 150);
  });

  toc.addEventListener('focusin', function () {
    focusInside = true;
    if (!suppressFocusReset) {
      dismissed = false;
    }
    render();
  });

  toc.addEventListener('focusout', function (event) {
    if (!toc.contains(event.relatedTarget)) {
      focusInside = false;
      render();
    }
  });

  // Clic sur le bouton : épingle / désépingle le panneau (persisté), pour les
  // usages sans survol (tactile) et pour garder le panneau ouvert au clavier.
  toggle.addEventListener('click', function () {
    pinned = !pinned;
    dismissed = false;
    writeStored(pinned ? 'true' : 'false');
    render();
  });

  // Clic sur une entrée : défilement (désactivé si prefers-reduced-motion),
  // mise à jour de l'URL, puis focus sur la cible.
  list.addEventListener('click', function (event) {
    var target = event.target;
    var link = target && target.closest ? target.closest('a[data-page-toc-link]') : null;
    if (!link) {
      return;
    }
    var heading = document.getElementById(link.getAttribute('data-page-toc-link'));
    if (!heading) {
      return;
    }
    event.preventDefault();
    heading.scrollIntoView({ behavior: reducedQuery.matches ? 'auto' : 'smooth', block: 'start' });
    try {
      window.history.pushState(null, '', link.getAttribute('href'));
    } catch (error) {
      // pushState indisponible : le défilement a déjà eu lieu.
    }
    heading.focus({ preventScroll: true });
    updateActive();
  });

  // Échap referme le panneau sans déplacer le pointeur (RGAA 7.1) et rend le
  // focus au bouton. Le focusin déclenché par ce focus() programmatique est
  // ignoré (suppressFocusReset) pour ne pas rouvrir immédiatement.
  toc.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && toc.dataset.collapsed !== 'true') {
      dismissed = true;
      render();
      suppressFocusReset = true;
      toggle.focus();
      suppressFocusReset = false;
    }
  });

  render();

  // Scrollspy : l'entrée active est le dernier titre (quel que soit son niveau)
  // dont le haut a dépassé la limite sous le header fixe.
  var header = document.querySelector('header');
  var ticking = false;

  function updateActive() {
    ticking = false;
    var limit = (header ? header.offsetHeight : 98) + 24;
    var current = null;
    for (var i = 0; i < entries.length; i += 1) {
      if (entries[i].heading.getBoundingClientRect().top <= limit) {
        current = entries[i];
      } else {
        break;
      }
    }
    entries.forEach(function (entry) {
      if (entry === current) {
        entry.link.setAttribute('aria-current', 'true');
      } else {
        entry.link.removeAttribute('aria-current');
      }
      // Si l'entrée active est un sous-niveau, on le signale aussi sur le
      // lien de son parent (classe visuelle ; aria-current reste unique).
      entry.link.classList.toggle('page-toc__link--ancestor', !!current && entry === current.parent);
    });
  }

  function requestUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(updateActive);
    }
  }

  window.addEventListener('scroll', requestUpdate, { passive: true });
  window.addEventListener('resize', requestUpdate);
  updateActive();
})();
