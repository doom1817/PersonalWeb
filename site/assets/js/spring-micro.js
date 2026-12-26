import { animate, spring } from './vendor/anime.esm.min.js';

export function initSpringMicro() {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  var mark = document.querySelector('.swiss-mark');
  if (mark) {
    var solid = mark.querySelector('.swiss-mark__solid');
    var ring = mark.querySelector('.swiss-mark__ring');
    var zone = mark.closest('.home-split__about') || mark;

    if (solid && ring && zone) {
      var settleSpring = spring({ stiffness: 260, damping: 24, mass: 1 });

      zone.addEventListener('pointermove', function (e) {
        var rect = mark.getBoundingClientRect();
        var cx = rect.left + rect.width / 2;
        var cy = rect.top + rect.height / 2;
        var dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 140));
        var dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 140));

        animate(solid, {
          x: dx * 9,
          y: dy * 9,
          duration: 220,
          ease: 'outQuad'
        });
        animate(ring, {
          x: -dx * 6,
          y: -dy * 6,
          duration: 240,
          ease: 'outQuad'
        });
      });

      zone.addEventListener('pointerleave', function () {
        animate(solid, { x: 0, y: 0, ease: settleSpring });
        animate(ring, { x: 0, y: 0, ease: settleSpring });
      });
    }
  }
}
