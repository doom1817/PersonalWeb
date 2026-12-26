import { animate, stagger, svg } from './vendor/anime.esm.min.js';

export function initSvgDraw() {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) return;

  var containers = Array.prototype.slice.call(document.querySelectorAll('[data-svg-draw]'));
  if (!containers.length) return;

  function playContainer(box) {
    if (box.dataset.svgDrawn === '1') return;
    box.dataset.svgDrawn = '1';

    var shapes = box.querySelectorAll('svg path, svg line');
    if (!shapes.length) return;

    var drawables = svg.createDrawable(shapes);
    animate(drawables, {
      draw: ['0 0', '0 1'],
      duration: 920,
      delay: stagger(70),
      ease: 'outExpo'
    });

    var card = box.closest('.project-card');
    if (card) {
      var accentPaths = box.querySelectorAll('svg path[stroke="#D93632"], svg rect[stroke="#D93632"]');
      if (accentPaths.length) {
        var busy = false;
        card.addEventListener('mouseenter', function () {
          if (busy) return;
          busy = true;
          var accentDraw = svg.createDrawable(accentPaths);
          animate(accentDraw, {
            draw: ['0 0', '0 1'],
            duration: 620,
            ease: 'outExpo',
            onComplete: function () {
              busy = false;
            }
          });
        });
      }
    }
  }

  if (!('IntersectionObserver' in window)) {
    containers.forEach(playContainer);
    return;
  }

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          observer.unobserve(entry.target);
          playContainer(entry.target);
        }
      });
    },
    { threshold: 0.18 }
  );

  containers.forEach(function (box) {
    observer.observe(box);
  });
}
