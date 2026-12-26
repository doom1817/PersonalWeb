import { animate, stagger } from './vendor/anime.esm.min.js';

export function initScrollReveal() {
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) return;

  var groups = Array.prototype.slice.call(
    document.querySelectorAll('.project-grid, .journal-list')
  );
  if (!groups.length) return;

  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var group = entry.target;
        observer.unobserve(group);

        var items = group.querySelectorAll('.project-card, .journal-row');
        if (!items.length) return;

        animate(items, {
          opacity: [0, 1],
          translateY: [10, 0],
          duration: 460,
          delay: stagger(55),
          ease: 'outExpo',
          onComplete: function () {
            items.forEach(function (el) {
              el.style.opacity = '';
              el.style.transform = '';
            });
          }
        });
      });
    },
    { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
  );

  groups.forEach(function (group) {
    var rect = group.getBoundingClientRect();
    // Only pre-hide groups that start below the initial fold
    if (rect.top > window.innerHeight * 0.92) {
      group.querySelectorAll('.project-card, .journal-row').forEach(function (el) {
        el.style.opacity = '0';
      });
      observer.observe(group);
    }
  });
}
