var bound = false;

export function initPeek() {
  var buttons = document.querySelectorAll('.journal-row__peek');
  buttons.forEach(function (btn) {
    btn.hidden = false;
  });

  if (bound) return;
  bound = true;

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('.journal-row__peek');
    if (!btn) return;

    var panelId = btn.getAttribute('aria-controls');
    var panel = panelId ? document.getElementById(panelId) : null;
    if (!panel) return;

    var expanded = btn.getAttribute('aria-expanded') === 'true';
    var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (!expanded) {
      btn.setAttribute('aria-expanded', 'true');
      panel.hidden = false;
      if (reduced) {
        panel.classList.add('is-open');
      } else {
        requestAnimationFrame(function () {
          panel.classList.add('is-open');
        });
      }
    } else {
      btn.setAttribute('aria-expanded', 'false');
      panel.classList.remove('is-open');
      if (reduced) {
        panel.hidden = true;
      } else {
        panel.addEventListener('transitionend', function onEnd(ev) {
          if (ev.target !== panel) return;
          panel.removeEventListener('transitionend', onEnd);
          if (btn.getAttribute('aria-expanded') === 'false') {
            panel.hidden = true;
          }
        });
        setTimeout(function () {
          if (btn.getAttribute('aria-expanded') === 'false') {
            panel.hidden = true;
          }
        }, 260);
      }
    }
  });
}
