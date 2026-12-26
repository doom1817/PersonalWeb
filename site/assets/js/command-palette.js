import { toggleTheme } from './theme.js';

export function initCommandPalette() {
  var dialog = document.getElementById('cmdk-dialog');
  if (!dialog || typeof dialog.showModal !== 'function') return;

  var input = dialog.querySelector('.cmdk__input');
  var list = dialog.querySelector('#cmdk-list');
  var emptyEl = dialog.querySelector('.cmdk__empty');
  var indexUrl = dialog.getAttribute('data-index-url');

  var indexItems = null;
  var loadingIndex = false;
  var lastTrigger = null;
  var activeIndex = 0;
  var currentRows = [];

  var staticActions = [
    {
      type: 'Action',
      title: '切换明暗主题',
      date: 'Theme',
      summary: 'toggle theme light dark',
      run: function () {
        toggleTheme(document.querySelector('[data-theme-toggle]'));
      }
    },
    {
      type: 'Action',
      title: '随机漫游一篇档案',
      date: 'Random',
      summary: 'random roam project journal',
      run: function () {
        var pool = (indexItems || []).filter(function (i) {
          return i.type === 'Project' || i.type === 'Journal';
        });
        if (pool.length) {
          var pick = pool[Math.floor(Math.random() * pool.length)];
          window.location.href = pick.url;
        }
      }
    },
    {
      type: 'Jump',
      title: '跳转：中小型山地水库运行管理系统',
      date: 'Featured',
      summary: 'reservoir management system 水库',
      run: function () {
        var match = (indexItems || []).find(function (i) {
          return i.url && i.url.indexOf('reservoir-management-system') !== -1;
        });
        requestAnimationFrame(function () {
          window.location.href = match ? match.url : '/projects/reservoir-management-system/';
        });
      }
    },
    { type: 'Nav', title: 'Projects — 全部项目', date: '/projects/', url: '/projects/', summary: 'projects' },
    { type: 'Nav', title: 'Journal — 日记与学习记录', date: '/journal/', url: '/journal/', summary: 'journal' },
    { type: 'Nav', title: 'About — 关于 Kdoom', date: '/about/', url: '/about/', summary: 'about' },
    { type: 'Nav', title: 'Archive — 全站归档', date: '/archive/', url: '/archive/', summary: 'archive' },
    { type: 'Nav', title: 'Links — 精选外链', date: '/links/', url: '/links/', summary: 'links' }
  ];

  function fetchIndex() {
    if (indexItems || loadingIndex || !indexUrl) return Promise.resolve();
    loadingIndex = true;
    return fetch(indexUrl)
      .then(function (r) {
        return r.json();
      })
      .then(function (data) {
        indexItems = Array.isArray(data) ? data : [];
      })
      .catch(function () {
        indexItems = [];
      })
      .finally(function () {
        loadingIndex = false;
        if (dialog.open) render(input.value);
      });
  }

  function render(query) {
    var q = (query || '').trim().toLowerCase();
    var all = staticActions.concat(indexItems || []);
    var filtered = all.filter(function (item) {
      if (!q) return true;
      var hay = ((item.title || '') + ' ' + (item.type || '') + ' ' + (item.summary || '')).toLowerCase();
      return hay.indexOf(q) !== -1;
    });

    currentRows = filtered.slice(0, 18);
    list.innerHTML = '';

    if (!currentRows.length) {
      emptyEl.hidden = false;
      activeIndex = -1;
      return;
    }

    emptyEl.hidden = true;
    if (activeIndex < 0 || activeIndex >= currentRows.length) activeIndex = 0;

    currentRows.forEach(function (item, idx) {
      var li = document.createElement('li');
      li.className = 'cmdk__item';
      li.setAttribute('role', 'option');
      li.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
      li.dataset.idx = String(idx);

      var typeSpan = document.createElement('span');
      typeSpan.className = 'cmdk__item-type';
      typeSpan.textContent = item.type || 'Item';

      var titleSpan = document.createElement('span');
      titleSpan.className = 'cmdk__item-title';
      titleSpan.textContent = item.title || '';

      var dateSpan = document.createElement('span');
      dateSpan.className = 'cmdk__item-date';
      dateSpan.textContent = item.date || '';

      li.appendChild(typeSpan);
      li.appendChild(titleSpan);
      li.appendChild(dateSpan);
      list.appendChild(li);
    });
  }

  function updateSelection(nextIdx) {
    if (!currentRows.length) return;
    activeIndex = (nextIdx + currentRows.length) % currentRows.length;
    var items = list.querySelectorAll('.cmdk__item');
    items.forEach(function (el, idx) {
      el.setAttribute('aria-selected', idx === activeIndex ? 'true' : 'false');
    });
    if (items[activeIndex]) {
      items[activeIndex].scrollIntoView({ block: 'nearest' });
    }
  }

  function activate(idx) {
    var item = currentRows[idx];
    if (!item) return;
    dialog.close();
    if (typeof item.run === 'function') {
      item.run();
    } else if (item.url) {
      requestAnimationFrame(function () {
        window.location.href = item.url;
      });
    }
  }

  function openPalette(trigger) {
    lastTrigger = trigger || document.activeElement;
    activeIndex = 0;
    input.value = '';
    render('');
    dialog.showModal();
    input.focus();
    fetchIndex();
  }

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-cmdk-open]');
    if (btn) {
      openPalette(btn);
      return;
    }
    if (e.target === dialog) {
      dialog.close();
    }
  });

  list.addEventListener('click', function (e) {
    var row = e.target.closest('.cmdk__item');
    if (!row) return;
    activate(Number(row.dataset.idx));
  });

  input.addEventListener('input', function () {
    activeIndex = 0;
    render(input.value);
  });

  input.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      updateSelection(activeIndex + 1);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      updateSelection(activeIndex - 1);
    } else if (e.key === 'Enter') {
      if (activeIndex >= 0 && currentRows[activeIndex]) {
        e.preventDefault();
        activate(activeIndex);
      }
    }
  });

  dialog.addEventListener('close', function () {
    if (lastTrigger && typeof lastTrigger.focus === 'function') {
      lastTrigger.focus();
    }
  });

  window.addEventListener('keydown', function (e) {
    if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) {
      e.preventDefault();
      if (dialog.open) {
        dialog.close();
      } else {
        openPalette(document.querySelector('[data-cmdk-open]'));
      }
      return;
    }
    if (e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var target = e.target;
      var tag = target && target.tagName ? target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || (target && target.isContentEditable) || dialog.open) return;
      e.preventDefault();
      openPalette(document.querySelector('[data-cmdk-open]'));
    }
  });
}
