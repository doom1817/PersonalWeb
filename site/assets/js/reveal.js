import { animate } from './vendor/anime.esm.min.js';

function runCounters() {
  var els = document.querySelectorAll('[data-count-to]');
  if (!els.length) return;

  els.forEach(function (el) {
    var target = Number(el.getAttribute('data-count-to'));
    var from = Number(el.getAttribute('data-count-from') || '0');
    var pad = Number(el.getAttribute('data-count-pad') || '0');
    if (Number.isNaN(target)) return;

    var state = { val: from };
    animate(state, {
      val: target,
      duration: 680,
      delay: 160,
      ease: 'outExpo',
      onUpdate: function () {
        var n = String(Math.round(state.val));
        el.textContent = pad > 0 ? n.padStart(pad, '0') : n;
      }
    });
  });
}

export function initReveal() {
  var root = document.documentElement;
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show() {
    root.classList.add('is-revealed');
    if (!reduced) runCounters();
  }

  if (reduced) {
    show();
    return;
  }

  if (root.classList.contains('intro-active')) {
    document.addEventListener('kdoom:intro-done', show, { once: true });
  } else {
    requestAnimationFrame(show);
  }
}
