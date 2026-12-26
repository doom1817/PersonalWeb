export function initFilters() {
  var bar = document.querySelector('[data-project-filters]');
  if (!bar || bar.dataset.filtersBound) return;
  bar.dataset.filtersBound = '1';

  var buttons = Array.prototype.slice.call(bar.querySelectorAll('[data-filter]'));
  var cards = Array.prototype.slice.call(document.querySelectorAll('[data-project-type]'));
  var countEl = document.querySelector('[data-project-count]');
  var emptyEl = document.querySelector('[data-project-empty]');

  function applyFilter(type) {
    var visible = 0;
    cards.forEach(function (card) {
      var match = type === 'all' || card.getAttribute('data-project-type') === type;
      card.hidden = !match;
      if (match) visible += 1;
    });
    if (countEl) countEl.textContent = String(visible).padStart(2, '0');
    if (emptyEl) emptyEl.hidden = visible > 0;
  }

  bar.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-filter]');
    if (!btn) return;
    var type = btn.getAttribute('data-filter');

    buttons.forEach(function (b) {
      b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
    });

    if (typeof document.startViewTransition === 'function') {
      document.startViewTransition(function () {
        applyFilter(type);
      });
    } else {
      applyFilter(type);
    }
  });
}
