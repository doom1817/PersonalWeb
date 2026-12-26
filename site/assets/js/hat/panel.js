// 冥想盆对话面板（360×480 悬浮面板 / 手机端全屏抽屉）+ 活点地图（本页章节 + 全站传送门）
// 支持阶段 1 本地零幻觉检索，同时预留阶段 2 AstrBot /api/hat-chat 检索增强 + 链接白名单校验接口
import { loadPensieve, getPensieve, answer, suggestChips, typeLabel } from './pensieve.js';
import { navigateTo } from '../page-transition.js';

function normPath(path) {
  const p = path || window.location.pathname || '/';
  return p.endsWith('/') ? p : p + '/';
}

function escapeHtml(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function highlightSnippet(snippet, hit) {
  const safe = escapeHtml(snippet || '');
  if (!hit || hit.length < 2) return safe;
  const esc = hit.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  try {
    return safe.replace(new RegExp('(' + esc + ')', 'gi'), '<mark>$1</mark>');
  } catch (e) {
    return safe;
  }
}

export function createHatPanel(widgetEl, hooks) {
  const panelEl = widgetEl.querySelector('[data-hat-panel]');
  const logEl = widgetEl.querySelector('[data-hat-log]');
  const chipsEl = widgetEl.querySelector('[data-hat-chips]');
  const formEl = widgetEl.querySelector('[data-hat-form]');
  const inputEl = widgetEl.querySelector('[data-hat-input]');
  const mapBodyEl = widgetEl.querySelector('[data-hat-map-body]');
  const engineBadge = widgetEl.querySelector('[data-hat-engine-badge]');
  const pensieveUrl = widgetEl.getAttribute('data-pensieve-url');

  const askBtn = widgetEl.querySelector('[data-hat-ask]');
  const mapBtn = widgetEl.querySelector('[data-hat-map]');

  let isOpen = false;
  let activeTab = 'ask';
  let initialized = false;
  let remoteEndpoint = widgetEl.getAttribute('data-chat-api') || '';

  function syncButtons() {
    widgetEl.setAttribute('data-panel', isOpen ? activeTab : 'closed');
    if (askBtn) askBtn.setAttribute('aria-pressed', isOpen && activeTab === 'ask' ? 'true' : 'false');
    if (mapBtn) mapBtn.setAttribute('aria-pressed', isOpen && activeTab === 'map' ? 'true' : 'false');

    panelEl.querySelectorAll('[data-hat-tab]').forEach((tabBtn) => {
      tabBtn.setAttribute('aria-selected', tabBtn.getAttribute('data-hat-tab') === activeTab ? 'true' : 'false');
    });
    panelEl.querySelectorAll('[data-hat-view]').forEach((view) => {
      view.hidden = view.getAttribute('data-hat-view') !== activeTab;
    });
  }

  function scrollLogBottom() {
    if (logEl) logEl.scrollTop = logEl.scrollHeight;
  }

  function renderChips(chips) {
    if (!chipsEl) return;
    chipsEl.innerHTML = '';
    (chips || []).slice(0, 5).forEach((label) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'hat-chip';
      btn.textContent = label;
      btn.addEventListener('click', () => {
        submitQuery(label);
      });
      chipsEl.appendChild(btn);
    });
  }

  function appendUserMsg(text) {
    const wrap = document.createElement('div');
    wrap.className = 'hat-msg hat-msg--user';
    const body = document.createElement('div');
    body.className = 'hat-msg__body';
    body.textContent = text;
    wrap.appendChild(body);
    logEl.appendChild(wrap);
    scrollLogBottom();
  }

  function appendBotReply(res) {
    const wrap = document.createElement('div');
    wrap.className = 'hat-msg hat-msg--bot';

    const body = document.createElement('div');
    body.className = 'hat-msg__body';
    wrap.appendChild(body);
    logEl.appendChild(wrap);

    const reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    const full = String(res.text || '');

    if (reduced || !full) {
      body.textContent = full;
    } else {
      body.textContent = '';
      let idx = 0;
      const timer = setInterval(() => {
        idx += 2;
        body.textContent = full.slice(0, idx);
        if (hooks && hooks.onSpeakChar) hooks.onSpeakChar(full[idx - 1] || '');
        scrollLogBottom();
        if (idx >= full.length) {
          clearInterval(timer);
          if (hooks && hooks.onSpeakEnd) hooks.onSpeakEnd();
        }
      }, 22);
    }

    // 渲染结构化档案卡片（严格来自本地冥想盆白名单）
    if (res.cards && res.cards.length) {
      const cardsWrap = document.createElement('div');
      cardsWrap.className = 'hat-cards';
      res.cards.forEach((card) => {
        const a = document.createElement('a');
        a.className = 'hat-card';
        a.href = card.url;

        const top = document.createElement('div');
        top.className = 'hat-card__top';
        top.innerHTML =
          '<span class="hat-card__type">' + escapeHtml(typeLabel(card.type)) + '</span>' +
          '<span>' + escapeHtml(card.date || card.url) + '</span>';

        const title = document.createElement('div');
        title.className = 'hat-card__title';
        title.textContent = card.title;

        a.appendChild(top);
        a.appendChild(title);

        if (card.reason) {
          const reason = document.createElement('div');
          reason.className = 'hat-card__reason';
          reason.textContent = '命中：' + card.reason;
          a.appendChild(reason);
        }

        if (card.snippet) {
          const snip = document.createElement('div');
          snip.className = 'hat-card__snippet';
          snip.innerHTML = highlightSnippet(card.snippet, card.hit);
          a.appendChild(snip);
        }

        a.addEventListener('click', (e) => {
          if (e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          if (window.innerWidth <= 768) close();
          navigateTo(card.url, true);
        });

        cardsWrap.appendChild(a);
      });
      wrap.appendChild(cardsWrap);
    }

    // 渲染外链（如 GitHub / CSDN / Email）
    if (res.links && res.links.length) {
      const extWrap = document.createElement('div');
      extWrap.className = 'hat-ext-links';
      res.links.forEach((lk) => {
        const a = document.createElement('a');
        a.className = 'hat-ext-link';
        a.href = lk.url;
        if (!lk.url.startsWith('mailto:')) {
          a.target = '_blank';
          a.rel = 'noopener noreferrer';
        }
        a.innerHTML =
          '<span>' + escapeHtml(lk.label) + ' ↗</span>' +
          '<span class="hat-ext-link__note">' + escapeHtml(lk.note || '') + '</span>';
        extWrap.appendChild(a);
      });
      wrap.appendChild(extWrap);
    }

    if (res.chips && res.chips.length) {
      renderChips(res.chips);
    }
    scrollLogBottom();
  }

  // 阶段 2 预留：如接入同源 /api/hat-chat，将本地检索出的候选文档发给后端增强总结，并强制做 URL 白名单校验
  function tryRemoteEnhance(query, localRes) {
    if (!remoteEndpoint || !localRes.cards || !localRes.cards.length) {
      return Promise.resolve(localRes);
    }
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timeout = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
    const allowedUrls = new Set(localRes.cards.map((c) => c.url));

    return fetch(remoteEndpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'same-origin',
      signal: ctrl ? ctrl.signal : undefined,
      body: JSON.stringify({
        query,
        path: normPath(),
        candidates: localRes.cards.map((c) => ({
          type: c.type,
          title: c.title,
          url: c.url,
          date: c.date,
          snippet: c.snippet
        }))
      })
    })
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!data || typeof data.text !== 'string' || !data.text.trim()) return localRes;
        // 严格防幻觉：过滤掉不在候选白名单里的任何链接
        const safeCards = Array.isArray(data.urls)
          ? localRes.cards.filter((c) => allowedUrls.has(c.url) && data.urls.includes(c.url))
          : localRes.cards;
        return {
          ...localRes,
          text: data.text.trim().slice(0, 480),
          cards: safeCards.length ? safeCards : localRes.cards
        };
      })
      .catch(() => localRes)
      .finally(() => {
        if (timeout) clearTimeout(timeout);
      });
  }

  function ensureWelcome() {
    if (initialized) return;
    initialized = true;
    const pv = getPensieve();
    const pCount = pv ? pv.docs.filter((d) => d.type === 'Project').length : 0;
    const jCount = pv ? pv.docs.filter((d) => d.type === 'Journal').length : 0;
    const intro = {
      text:
        '我庄严宣誓我不怀好意。这里是「冥想盆」，已索引 ' +
        pCount + ' 个项目、' + jCount + ' 篇日志。直接输入技术关键词或问题，我帮你把相关档案捞出来。',
      chips: suggestChips(normPath())
    };
    appendBotReply(intro);
  }

  function submitQuery(raw) {
    const text = String(raw || '').trim();
    if (!text) return;
    if (hooks && hooks.onActivity) hooks.onActivity();

    loadPensieve(pensieveUrl).then(() => {
      ensureWelcome();
      appendUserMsg(text);
      if (hooks && hooks.onThinking) hooks.onThinking();

      const localRes = answer(text, { path: normPath() });

      if (localRes.intent === 'map') {
        appendBotReply(localRes);
        setTimeout(() => switchTab('map'), 320);
        return;
      }

      tryRemoteEnhance(text, localRes).then((finalRes) => {
        if (hooks && hooks.onReply) hooks.onReply(finalRes);
        appendBotReply(finalRes);
      });
    });
  }

  // 构建活点地图（当前页章节 TOC + 全站档案目录）
  function renderMap() {
    if (!mapBodyEl) return;
    const pv = getPensieve();
    const curPath = normPath();
    mapBodyEl.innerHTML = '';

    const spell = document.createElement('div');
    spell.className = 'hat-map__spell';
    spell.textContent = '“我庄严宣誓我不怀好意” — 点击坐标即可瞬移。';
    mapBodyEl.appendChild(spell);

    // 1. 当前页章节目录
    const main = document.getElementById('main-content');
    const headings = main ? Array.prototype.slice.call(main.querySelectorAll('h2, h3')) : [];
    const usable = headings.filter((h) => (h.textContent || '').trim().length > 0);

    if (usable.length) {
      const secGroup = document.createElement('div');
      const secTitle = document.createElement('div');
      secTitle.className = 'hat-map__group-title';
      secTitle.textContent = '01 / 本页章节坐标（' + usable.length + '）';
      secGroup.appendChild(secTitle);

      const ul = document.createElement('ul');
      ul.className = 'hat-map__list';
      usable.forEach((h, idx) => {
        if (!h.id) h.id = 'map-sec-' + (idx + 1);
        const li = document.createElement('li');
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'hat-map__item' + (h.tagName === 'H3' ? ' hat-map__item--sub' : '');
        btn.innerHTML =
          '<span>' + escapeHtml(h.textContent.trim()) + '</span>' +
          '<span class="hat-map__meta">' + (h.tagName === 'H3' ? 'H3' : String(idx + 1).padStart(2, '0')) + '</span>';
        btn.addEventListener('click', () => {
          h.scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (window.innerWidth <= 768) close();
          if (hooks && hooks.onMapJump) hooks.onMapJump(h.textContent.trim());
        });
        li.appendChild(btn);
        ul.appendChild(li);
      });
      secGroup.appendChild(ul);
      mapBodyEl.appendChild(secGroup);
    }

    // 2. 全站档案导航地图
    const navGroup = document.createElement('div');
    const navTitle = document.createElement('div');
    navTitle.className = 'hat-map__group-title';
    navTitle.textContent = (usable.length ? '02' : '01') + ' / 霍格沃茨全站传送门';
    navGroup.appendChild(navTitle);

    const pCount = pv ? pv.docs.filter((d) => d.type === 'Project').length : 0;
    const jCount = pv ? pv.docs.filter((d) => d.type === 'Journal').length : 0;
    const routes = [
      { label: 'Home · 首页总览', url: '/', meta: '00' },
      { label: 'Projects · 精选项目', url: '/projects/', meta: pCount ? pCount + ' 项' : '01' },
      { label: 'Journal · 成长与学习日志', url: '/journal/', meta: jCount ? jCount + ' 篇' : '02' },
      { label: 'About · 关于与 Now 状态', url: '/about/', meta: '03' },
      { label: 'Archive · 按年编年归档', url: '/archive/', meta: '04' },
      { label: 'Links · 猫头鹰外链', url: '/links/', meta: '05' }
    ];

    const navUl = document.createElement('ul');
    navUl.className = 'hat-map__list';
    routes.forEach((rt) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.className = 'hat-map__item';
      a.href = rt.url;
      if (curPath === rt.url) a.setAttribute('aria-current', 'true');
      a.innerHTML =
        '<span>' + escapeHtml(rt.label) + '</span>' +
        '<span class="hat-map__meta">' + escapeHtml(rt.meta) + '</span>';
      a.addEventListener('click', (e) => {
        if (e.metaKey || e.ctrlKey || e.shiftKey) return;
        e.preventDefault();
        if (window.innerWidth <= 768) close();
        navigateTo(rt.url, true);
      });
      li.appendChild(a);
      navUl.appendChild(li);
    });
    navGroup.appendChild(navUl);
    mapBodyEl.appendChild(navGroup);
  }

  function switchTab(tab) {
    activeTab = tab === 'map' ? 'map' : 'ask';
    syncButtons();
    if (activeTab === 'map') {
      loadPensieve(pensieveUrl).then(renderMap);
    } else {
      loadPensieve(pensieveUrl).then(() => {
        ensureWelcome();
        if (inputEl && window.innerWidth > 768) inputEl.focus();
      });
    }
  }

  function open(tab) {
    isOpen = true;
    panelEl.hidden = false;
    switchTab(tab || activeTab);
    if (hooks && hooks.onOpen) hooks.onOpen(activeTab);
  }

  function close() {
    if (!isOpen) return;
    isOpen = false;
    panelEl.hidden = true;
    syncButtons();
    if (hooks && hooks.onClose) hooks.onClose();
  }

  function toggle(tab) {
    const target = tab || 'ask';
    if (isOpen && activeTab === target) {
      close();
    } else {
      open(target);
    }
  }

  function ask(question) {
    open('ask');
    submitQuery(question);
  }

  function setRemoteEndpoint(url) {
    remoteEndpoint = url || '';
    if (engineBadge) {
      engineBadge.textContent = remoteEndpoint
        ? 'RAG PENSIEVE · AI 增强 + 链接校验'
        : 'LOCAL PENSIEVE · 零幻觉直链';
    }
  }

  // 事件绑定
  if (formEl && inputEl) {
    formEl.addEventListener('submit', (e) => {
      e.preventDefault();
      const val = inputEl.value.trim();
      if (!val) return;
      inputEl.value = '';
      submitQuery(val);
    });
  }

  panelEl.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('[data-hat-tab]');
    if (tabBtn) {
      switchTab(tabBtn.getAttribute('data-hat-tab'));
      return;
    }
    if (e.target.closest('[data-hat-panel-close]')) {
      close();
      return;
    }
    if (e.target.closest('[data-hat-clear]')) {
      logEl.innerHTML = '';
      initialized = false;
      ensureWelcome();
    }
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen) {
      e.preventDefault();
      close();
    }
  });

  syncButtons();

  return {
    open,
    close,
    toggle,
    ask,
    isOpen: () => isOpen,
    refreshMap: () => {
      if (isOpen && activeTab === 'map') renderMap();
    },
    refreshChips: () => {
      if (initialized) renderChips(suggestChips(normPath()));
    },
    setRemoteEndpoint
  };
}
