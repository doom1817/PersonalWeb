var btnRef = null;

function isDark() {
  return document.documentElement.dataset.theme === 'dark';
}

function syncButtons() {
  var dark = isDark();
  var btns = document.querySelectorAll('[data-theme-toggle]');
  btns.forEach(function (btn) {
    btn.setAttribute('aria-pressed', dark ? 'true' : 'false');
  });
}

function applyTheme(next) {
  if (next === 'dark') {
    document.documentElement.dataset.theme = 'dark';
  } else {
    delete document.documentElement.dataset.theme;
  }
  try {
    localStorage.setItem('kdoom-theme', next);
  } catch (e) {}
  syncButtons();
}

export function toggleTheme(sourceEl) {
  var next = isDark() ? 'light' : 'dark';
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var target = sourceEl || btnRef;

  if (!document.startViewTransition || reduced || !target) {
    applyTheme(next);
    return;
  }

  var rect = target.getBoundingClientRect();
  var x = rect.left + rect.width / 2;
  var y = rect.top + rect.height / 2;
  var endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  var root = document.documentElement;
  root.classList.add('vt-theme');

  var transition = document.startViewTransition(function () {
    applyTheme(next);
  });

  transition.ready
    .then(function () {
      root.animate(
        {
          clipPath: [
            'circle(0px at ' + x + 'px ' + y + 'px)',
            'circle(' + endRadius + 'px at ' + x + 'px ' + y + 'px)'
          ]
        },
        {
          duration: 520,
          easing: 'cubic-bezier(0.2, 0, 0, 1)',
          pseudoElement: '::view-transition-new(root)'
        }
      );
    })
    .catch(function () {});

  transition.finished
    .finally(function () {
      root.classList.remove('vt-theme');
    });
}

export function initTheme() {
  btnRef = document.querySelector('[data-theme-toggle]');
  syncButtons();

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-theme-toggle]');
    if (!btn) return;
    toggleTheme(btn);
  });
}
