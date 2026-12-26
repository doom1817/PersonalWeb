var observerBound = false;

function applyEmbedClean(iframe) {
  try {
    var doc = iframe.contentDocument;
    if (!doc || !doc.head) return;

    if (!doc.getElementById('kdoom-embed-style')) {
      var style = doc.createElement('style');
      style.id = 'kdoom-embed-style';
      style.textContent = [
        'html, body { margin: 0 !important; padding: 0 !important; height: 100% !important; overflow: hidden !important; }',
        '.toolbar, .header, #reader-rail, .rail-reveal { display: none !important; }',
        '.container { max-width: none !important; width: 100% !important; height: 100% !important; margin: 0 !important; padding: 0 !important; display: flex !important; flex-direction: column !important; }',
        '.diagram-container { flex: 1 1 auto !important; height: 100% !important; margin: 0 !important; border: 0 !important; border-radius: 0 !important; }'
      ].join('\n');
      doc.head.appendChild(style);
    }

    var isDark = document.documentElement.dataset.theme === 'dark';
    doc.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
  } catch (e) {}
}

export function initArchifyEmbed() {
  var iframes = document.querySelectorAll('.archify-embed iframe');
  iframes.forEach(function (iframe) {
    if (iframe.dataset.embedBound) return;
    iframe.dataset.embedBound = '1';
    iframe.addEventListener('load', function () {
      applyEmbedClean(iframe);
    });
    if (iframe.contentDocument && iframe.contentDocument.readyState === 'complete') {
      applyEmbedClean(iframe);
    }
  });

  if (!observerBound && 'MutationObserver' in window) {
    observerBound = true;
    var mo = new MutationObserver(function () {
      document.querySelectorAll('.archify-embed iframe').forEach(applyEmbedClean);
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }
}
