import { createTimeline, stagger } from './vendor/anime.esm.min.js';

export function initIntro() {
  var root = document.documentElement;
  var el = document.querySelector('.intro');
  if (!el) return;

  if (!root.classList.contains('intro-active')) {
    el.remove();
    return;
  }

  var countEl = el.querySelector('.intro__count');
  var barSpan = el.querySelector('.intro__bar span');
  var cols = el.querySelectorAll('.intro__col');
  var mark = el.querySelector('.intro__mark');
  var chars = el.querySelectorAll('.intro__char');
  var leaving = false;
  var tl = null;

  function finish() {
    if (!el.parentNode) return;
    el.remove();
    root.classList.remove('intro-active');
    try {
      sessionStorage.setItem('kdoom-intro', '1');
    } catch (e) {}
    document.dispatchEvent(new Event('kdoom:intro-done'));
  }

  function leave() {
    if (leaving) return;
    leaving = true;
    if (tl && typeof tl.pause === 'function') tl.pause();
    window.removeEventListener('keydown', onSkip);
    el.removeEventListener('click', onSkip);
    if (countEl) countEl.textContent = '100';
    if (barSpan) barSpan.style.transform = 'scaleX(1)';
    el.classList.add('intro--leave');
    el.addEventListener('animationend', finish, { once: true });
    setTimeout(finish, 520);
  }

  function onSkip() {
    leave();
  }

  el.addEventListener('click', onSkip);
  window.addEventListener('keydown', onSkip, { once: true });

  var counter = { val: 0 };
  tl = createTimeline({
    onComplete: function () {
      setTimeout(leave, 140);
    }
  });

  if (cols.length) {
    tl.add(
      cols,
      {
        scaleY: [0, 1],
        duration: 480,
        delay: stagger(28),
        ease: 'outExpo'
      },
      0
    );
  }

  if (mark) {
    tl.add(
      mark,
      {
        scale: [0, 1],
        duration: 320,
        ease: 'outExpo'
      },
      240
    );
  }

  if (chars.length) {
    tl.add(
      chars,
      {
        translateY: ['110%', '0%'],
        duration: 460,
        delay: stagger(55),
        ease: 'outExpo'
      },
      320
    );
  }

  tl.add(
    counter,
    {
      val: 100,
      duration: 1080,
      ease: 'outCubic',
      onUpdate: function () {
        var v = Math.round(counter.val);
        if (countEl) countEl.textContent = String(v).padStart(3, '0');
        if (barSpan) barSpan.style.transform = 'scaleX(' + (counter.val / 100).toFixed(4) + ')';
      }
    },
    180
  );
}
