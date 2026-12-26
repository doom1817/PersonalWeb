import { animate, stagger } from './vendor/anime.esm.min.js';

var NAV_ORDER = ['/', '/projects/', '/journal/', '/about/', '/archive/', '/links/'];
var pageCache = new Map();
var currentAnim = null;
var glideAnim = null;
var isNavigating = false;
var reinitCallback = null;
var lastGlide = { left: 0, width: 0, visible: false };

function normPath(urlStr) {
  var u = new URL(urlStr, window.location.origin);
  return u.pathname.endsWith('/') ? u.pathname : u.pathname + '/';
}

function sectionIndex(pathname) {
  for (var i = NAV_ORDER.length - 1; i >= 0; i -= 1) {
    if (i === 0 && pathname === '/') return 0;
    if (i > 0 && pathname.indexOf(NAV_ORDER[i]) === 0) return i;
  }
  return -1;
}

function getActiveNavLink(pathname) {
  var links = Array.prototype.slice.call(document.querySelectorAll('.site-nav__link'));
  var matched = null;
  links.forEach(function (link) {
    var lp = normPath(link.getAttribute('href') || '/');
    var active = lp === '/' ? pathname === '/' : pathname.indexOf(lp) === 0;
    if (active) {
      link.setAttribute('aria-current', 'page');
      matched = link;
    } else {
      link.removeAttribute('aria-current');
    }
  });
  return matched;
}

/* C: Elastic Vernier Nav Glide — stretches across distance, then snaps cleanly to target */
function moveNavGlide(activeLink, immediate) {
  var glide = document.querySelector('.site-nav__glide');
  if (!glide) return;

  if (glideAnim && typeof glideAnim.pause === 'function') {
    glideAnim.pause();
  }

  if (!activeLink || window.innerWidth <= 600) {
    lastGlide.visible = false;
    if (immediate) {
      glide.style.opacity = '0';
      glide.style.width = '0px';
    } else {
      glideAnim = animate(glide, {
        opacity: 0,
        duration: 180,
        ease: 'outQuad'
      });
    }
    return;
  }

  var targetLeft = activeLink.offsetLeft;
  var targetWidth = activeLink.offsetWidth;

  if (immediate || !lastGlide.visible) {
    glide.style.transform = 'translateX(' + targetLeft + 'px)';
    glide.style.width = targetWidth + 'px';
    glide.style.opacity = '1';
    lastGlide = { left: targetLeft, width: targetWidth, visible: true };
    return;
  }

  var startLeft = lastGlide.left;
  var startWidth = lastGlide.width;
  var movingRight = targetLeft >= startLeft;
  var stretchLeft = movingRight ? startLeft + (targetLeft - startLeft) * 0.15 : targetLeft;
  var stretchWidth = Math.min(
    Math.abs(targetLeft - startLeft) + (movingRight ? targetWidth : startWidth) * 0.72,
    Math.max(targetWidth, startWidth) * 2.4
  );

  glideAnim = animate(glide, {
    translateX: [
      { to: stretchLeft, duration: 130, ease: 'outQuad' },
      { to: targetLeft, duration: 260, ease: 'outExpo' }
    ],
    width: [
      { to: stretchWidth, duration: 130, ease: 'outQuad' },
      { to: targetWidth, duration: 260, ease: 'outExpo' }
    ],
    opacity: 1
  });

  lastGlide = { left: targetLeft, width: targetWidth, visible: true };
}

function prefetch(url) {
  var key = normPath(url);
  if (pageCache.has(key)) return pageCache.get(key);
  var p = fetch(url, { credentials: 'same-origin' })
    .then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.text();
    })
    .catch(function () {
      pageCache.delete(key);
      return null;
    });
  pageCache.set(key, p);
  return p;
}

function isSoftLink(link, e) {
  if (!link) return false;
  if (e && (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0)) return false;
  if (link.target && link.target !== '_self') return false;
  if (link.hasAttribute('download')) return false;
  var href = link.getAttribute('href');
  if (!href || href.charAt(0) === '#' || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return false;
  var u = new URL(href, window.location.origin);
  if (u.origin !== window.location.origin) return false;
  if (/\.(xml|json|pdf|zip|png|jpg|jpeg|webp|svg|html)$/i.test(u.pathname)) return false;
  return true;
}

/* A + C Fused Entrance: Typographic Baseline Mask + Steel-Ruler 1px Draw + Dual-Track Parallax */
function animateNewContent(main, dir) {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  main.style.opacity = '';
  main.style.transform = '';
  if (reduced) return;

  // 1. A: Typographic baseline mask reveal for primary headline
  var h1 = main.querySelector('.page-header h1, .project-detail__header h1, .home-hero__title');
  if (h1 && !h1.querySelector('.vt-mask')) {
    var inner = document.createElement('span');
    inner.className = 'vt-mask__inner';
    while (h1.firstChild) inner.appendChild(h1.firstChild);
    var mask = document.createElement('span');
    mask.className = 'vt-mask';
    mask.appendChild(inner);
    h1.appendChild(mask);

    animate(inner, {
      translateY: ['105%', '0%'],
      duration: 440,
      ease: 'outExpo',
      onComplete: function () {
        inner.style.transform = '';
        mask.style.overflow = 'visible';
      }
    });
  }

  // 2. A: Steel-ruler 1px divider line draw across page-body / first page-section
  var ruledSections = Array.prototype.slice.call(main.querySelectorAll('.page-body, .page-section')).slice(0, 2);
  ruledSections.forEach(function (sec, idx) {
    sec.classList.add('is-drawing-rule');
    var ruleState = { s: 0 };
    animate(ruleState, {
      s: [0, 1],
      duration: 440,
      delay: 60 + idx * 70,
      ease: 'outExpo',
      onUpdate: function () {
        sec.style.setProperty('--rule-scale', ruleState.s.toFixed(4));
      },
      onComplete: function () {
        sec.classList.remove('is-drawing-rule');
        sec.style.removeProperty('--rule-scale');
      }
    });
  });

  // 3. C: Dual-track parallax — fast crisp header metadata, slightly trailed staggered body items
  var trackFast = main.querySelectorAll('.page-header__lead, .project-detail__summary, .home-hero__subtitle, .home-hero__actions');
  if (trackFast.length) {
    animate(trackFast, {
      opacity: [0, 1],
      translateX: [dir * 14, 0],
      translateY: [dir === 0 ? 10 : 4, 0],
      duration: 360,
      delay: stagger(35, { start: 30 }),
      ease: 'outExpo',
      onComplete: function () {
        trackFast.forEach(function (el) {
          el.style.opacity = '';
          el.style.transform = '';
        });
      }
    });
  }

  var trackBody = main.querySelectorAll(
    '.project-card, .journal-row, .archive-group, .link-group, .project-spec-board, .hero-panel, .filter-bar'
  );
  if (trackBody.length && trackBody.length <= 24) {
    animate(trackBody, {
      opacity: [0, 1],
      translateX: [dir * 22, 0],
      translateY: [12, 0],
      duration: 440,
      delay: stagger(32, { start: 85 }),
      ease: 'outExpo',
      onComplete: function () {
        trackBody.forEach(function (el) {
          el.style.opacity = '';
          el.style.transform = '';
        });
      }
    });
  }
}

export function navigateTo(url, pushHistory) {
  var targetPath = normPath(url);
  var currentPath = normPath(window.location.href);
  if (targetPath === currentPath) return;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var main = document.getElementById('main-content');
  if (!main) {
    window.location.href = url;
    return;
  }

  var fromIdx = sectionIndex(currentPath);
  var toIdx = sectionIndex(targetPath);
  var dir = 0;
  if (fromIdx >= 0 && toIdx >= 0 && fromIdx !== toIdx) {
    dir = toIdx > fromIdx ? 1 : -1;
  }

  var nextActive = getActiveNavLink(targetPath);
  moveNavGlide(nextActive, reduced);

  if (isNavigating && currentAnim && typeof currentAnim.pause === 'function') {
    currentAnim.pause();
  }
  isNavigating = true;

  var htmlPromise = prefetch(url);
  var outPromise = reduced
    ? Promise.resolve()
    : new Promise(function (resolve) {
        currentAnim = animate(main, {
          opacity: [1, 0],
          translateX: [0, dir !== 0 ? -dir * 14 : 0],
          translateY: [0, dir === 0 ? -6 : 0],
          duration: 120,
          ease: 'inQuad',
          onComplete: resolve
        });
      });

  Promise.all([htmlPromise, outPromise]).then(function (results) {
    var html = results[0];
    if (!html) {
      isNavigating = false;
      window.location.href = url;
      return;
    }

    var parser = new DOMParser();
    var nextDoc = parser.parseFromString(html, 'text/html');
    var nextMain = nextDoc.getElementById('main-content');
    if (!nextMain) {
      isNavigating = false;
      window.location.href = url;
      return;
    }

    document.title = nextDoc.title || document.title;
    main.innerHTML = nextMain.innerHTML;

    if (pushHistory !== false) {
      history.pushState({ path: targetPath }, '', url);
    }

    window.scrollTo({ top: 0, behavior: 'instant' });
    document.documentElement.classList.add('is-revealed');

    if (typeof reinitCallback === 'function') {
      reinitCallback();
    }

    animateNewContent(main, dir);
    isNavigating = false;
  });
}

export function initPageTransition(onAfterSwap) {
  reinitCallback = onAfterSwap || null;

  var activeLink = getActiveNavLink(normPath(window.location.href));
  requestAnimationFrame(function () {
    moveNavGlide(activeLink, true);
  });

  window.addEventListener('resize', function () {
    var cur = document.querySelector('.site-nav__link[aria-current="page"]');
    moveNavGlide(cur, true);
  });

  document.addEventListener('pointerenter', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (isSoftLink(link)) prefetch(link.href);
  }, true);

  document.addEventListener('focusin', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (isSoftLink(link)) prefetch(link.href);
  });

  document.addEventListener('click', function (e) {
    var link = e.target && e.target.closest ? e.target.closest('a[href]') : null;
    if (!isSoftLink(link, e)) return;
    e.preventDefault();
    navigateTo(link.href, true);
  });

  window.addEventListener('popstate', function () {
    navigateTo(window.location.href, false);
  });
}
