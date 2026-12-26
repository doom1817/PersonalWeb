var scrollBound = false;
var activeObserver = null;
var flipTimer = 0;
var currentLabel = '';
var pendingLabel = '';

function setLabel(next) {
  var coordWrap = document.querySelector('[data-coord]');
  var coordText = coordWrap ? coordWrap.querySelector('.coord__text') : null;
  if (!coordText || !next || next === currentLabel) return;
  currentLabel = next;
  pendingLabel = next;

  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    coordText.textContent = next;
    return;
  }

  if (flipTimer) return;

  coordText.classList.add('is-flipping');
  flipTimer = setTimeout(function () {
    flipTimer = 0;
    coordText.classList.remove('is-flipping');
    coordText.classList.add('is-entering');
    coordText.textContent = pendingLabel;
    void coordText.offsetWidth;
    coordText.classList.remove('is-entering');
  }, 120);
}

function syncActiveSection() {
  var coordWrap = document.querySelector('[data-coord]');
  var defaultLabel = coordWrap ? coordWrap.getAttribute('data-default-label') || '' : '';
  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  if (!sections.length) {
    setLabel(defaultLabel);
    return;
  }
  var doc = document.documentElement;
  if (window.scrollY < 24) {
    setLabel(sections[0].getAttribute('data-section') || defaultLabel);
    return;
  }
  if (window.innerHeight + window.scrollY >= doc.scrollHeight - 24) {
    setLabel(sections[sections.length - 1].getAttribute('data-section') || defaultLabel);
    return;
  }
  var probe = window.innerHeight * 0.38;
  var active = sections[0];
  for (var i = 0; i < sections.length; i += 1) {
    var rect = sections[i].getBoundingClientRect();
    if (rect.top <= probe) {
      active = sections[i];
    }
  }
  setLabel(active.getAttribute('data-section') || defaultLabel);
}

var ticking = false;
function updateOnScroll() {
  ticking = false;
  var barSpan = document.querySelector('.scroll-progress span');
  var doc = document.documentElement;
  var max = doc.scrollHeight - window.innerHeight;
  var ratio = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
  if (barSpan) {
    barSpan.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';
  }
  syncActiveSection();
}

export function initScrollCoord() {
  var coordWrap = document.querySelector('[data-coord]');
  var coordText = coordWrap ? coordWrap.querySelector('.coord__text') : null;
  if (coordText && !currentLabel) {
    currentLabel = coordText.textContent;
  }

  if (!scrollBound) {
    scrollBound = true;
    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(updateOnScroll);
        }
      },
      { passive: true }
    );
  }

  if (activeObserver) {
    activeObserver.disconnect();
    activeObserver = null;
  }

  var sections = Array.prototype.slice.call(document.querySelectorAll('[data-section]'));
  if (sections.length && 'IntersectionObserver' in window) {
    activeObserver = new IntersectionObserver(
      function () {
        syncActiveSection();
      },
      { rootMargin: '-30% 0px -50% 0px', threshold: 0 }
    );
    sections.forEach(function (sec) {
      activeObserver.observe(sec);
    });
  }

  updateOnScroll();
}
