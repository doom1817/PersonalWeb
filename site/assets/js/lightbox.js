var bound = false;

export function initLightbox() {
  var dialog = document.getElementById('img-lightbox');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var targets = document.querySelectorAll('img[data-lightbox]');
  targets.forEach(function (img) {
    img.tabIndex = 0;
    img.setAttribute('role', 'button');
    if (!img.getAttribute('aria-label')) {
      img.setAttribute('aria-label', '放大查看图片：' + (img.alt || '图片'));
    }
  });

  if (bound) return;
  bound = true;

  var imgEl = dialog.querySelector('[data-lightbox-img]');
  var captionEl = dialog.querySelector('[data-lightbox-caption]');
  var closeBtn = dialog.querySelector('[data-lightbox-close]');
  var lastTrigger = null;

  function open(img) {
    lastTrigger = img;
    imgEl.src = img.currentSrc || img.src;
    imgEl.alt = img.alt || '';
    var fig = img.closest('figure');
    var cap = fig ? fig.querySelector('figcaption') : null;
    captionEl.textContent = (cap && cap.textContent.trim()) || img.alt || 'IMAGE PREVIEW';
    dialog.showModal();
    if (closeBtn) closeBtn.focus();
  }

  document.addEventListener('click', function (e) {
    var img = e.target.closest('img[data-lightbox]');
    if (img) {
      open(img);
      return;
    }
    if (e.target.closest('[data-lightbox-close]') || e.target === dialog) {
      dialog.close();
    }
  });

  document.addEventListener('keydown', function (e) {
    if ((e.key === 'Enter' || e.key === ' ') && e.target && e.target.matches && e.target.matches('img[data-lightbox]')) {
      e.preventDefault();
      open(e.target);
    }
  });

  dialog.addEventListener('close', function () {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });
}
