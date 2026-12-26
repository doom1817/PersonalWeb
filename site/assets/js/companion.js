var STORAGE_KEY = 'kdoom-companion-state';
var rootEl = null;
var bubbleEl = null;
var textEl = null;
var tagEl = null;
var statusEl = null;
var coordEl = null;
var eyesEl = null;
var topBtnEl = null;

var typeTimer = null;
var hideTimer = null;
var moodTimer = null;
var pokeCount = 0;
var pokeResetTimer = null;
var lastLineIndex = -1;
var bottomSpokenPath = '';
var rafPending = false;
var pointerX = 0;
var pointerY = 0;

function isReducedMotion() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function isDarkTheme() {
  return document.documentElement.dataset.theme === 'dark';
}

function normPath(path) {
  var p = path || window.location.pathname || '/';
  return p.endsWith('/') ? p : p + '/';
}

function pickRandom(list) {
  if (!list || !list.length) return '';
  if (list.length === 1) return list[0];
  var idx = Math.floor(Math.random() * list.length);
  if (idx === lastLineIndex) idx = (idx + 1) % list.length;
  lastLineIndex = idx;
  return list[idx];
}

function getTimeGreeting() {
  var h = new Date().getHours();
  if (h >= 0 && h < 6) {
    return {
      tag: 'NIGHT',
      mood: 'night',
      text: '凌晨还在翻档案？K-01 已切到夜班模式，顺手可以切暗黑纸张护眼。'
    };
  }
  if (h >= 6 && h < 12) {
    return {
      tag: 'AM',
      mood: 'idle',
      text: '早安，K-01 值班中。按 Ctrl+K 或点 CMD 可随时检索全站档案。'
    };
  }
  if (h >= 12 && h < 18) {
    return {
      tag: 'PM',
      mood: 'idle',
      text: '下午好，欢迎来 Kdoom 的个人档案室。点我脑袋可以换台词。'
    };
  }
  return {
    tag: 'EVE',
    mood: 'idle',
    text: '晚上好，K-01 在线值班。慢慢逛，所有项目和日志都归档好了。'
  };
}

function getRouteLines(pathname) {
  var p = normPath(pathname);
  if (p.indexOf('/projects/reservoir-management-system/') === 0) {
    return {
      tag: 'ROMS',
      mood: 'curious',
      lines: [
        '水库运行管理系统（ROMS）：顶部的架构图可以拖拽缩放，点节点还能直看源码行号。',
        '7 模块 DDD + BigDecimal 防幻觉校验——水利数据容不得模型瞎编数字。',
        '这个项目把领域规则和 Spring / ORM 硬隔离了，算法都能脱离容器纯单测。'
      ]
    };
  }
  if (p.indexOf('/projects/agent-toolkit/') === 0) {
    return {
      tag: 'AGENT',
      mood: 'happy',
      lines: [
        '说到自动化助手，我和 AstrBot 已经是各自独立 Git 仓库的好邻居了。',
        '安全红线牢记在心：公网绝不裸露密钥，所有网页对话走同源 Nginx 反代。'
      ]
    };
  }
  if (p.indexOf('/projects/creative-experiments/') === 0) {
    return {
      tag: 'LAB',
      mood: 'curious',
      lines: [
        '这里是图形与微交互实验槽位，之后会陆续装进更多可玩的 Demo。',
        '其实右下角这台 K-01 监视窗本身，也算一次瑞士红微交互小实验。'
      ]
    };
  }
  if (p === '/projects/') {
    return {
      tag: 'INDEX',
      mood: 'curious',
      lines: [
        '试试上面的分类筛选按钮，网格重排用了浏览器原生的 View Transitions。',
        '点进任意项目卡片，封面和标题会做跨页平滑过渡。'
      ]
    };
  }
  if (p.indexOf('/journal/') === 0) {
    return {
      tag: 'JOURNAL',
      mood: 'idle',
      lines: [
        '这里是安静的窄栏阅读区。在日志列表点 [+] 可以不跳页直接快览摘要。',
        '技术长文留在 CSDN 与 GitHub，这里只沉淀阶段复盘与日常思考。'
      ]
    };
  }
  if (p === '/about/') {
    return {
      tag: 'ABOUT',
      mood: 'idle',
      lines: [
        '想知道 Kdoom 最近在忙什么？看上面的 Now 区块就行。',
        '整站坚持纯文件、零数据库、零外部运行时依赖，随时可一键迁移。'
      ]
    };
  }
  if (p === '/archive/') {
    return {
      tag: 'ARCHIVE',
      mood: 'curious',
      lines: [
        '全站按年归档由 Hugo 构建时自动汇总，写完新日志完全不用手动维护这里。'
      ]
    };
  }
  if (p === '/links/') {
    return {
      tag: 'LINKS',
      mood: 'idle',
      lines: [
        '外部传送门：GitHub 看源码，CSDN 读完整技术长文，欢迎邮件交流。'
      ]
    };
  }
  if (p === '/') {
    return {
      tag: 'HOME',
      mood: 'idle',
      lines: [
        '欢迎来到 KDOOM. 档案室。下面有精选项目、最近日志和当前状态。',
        '试试点顶部切换暗黑模式——光圈会从按钮圆心扩散，我也会换上夜视镜。',
        '按 / 或 Ctrl+K 打开指令台，可以全文检索或随机漫游一篇档案。'
      ]
    };
  }
  return {
    tag: '404',
    mood: 'alert',
    lines: [
      '坐标越界！这一页不在档案目录里，点 CMD 搜搜看，或者回首页吧。'
    ]
  };
}

function getDefaultMood() {
  return isDarkTheme() ? 'night' : 'idle';
}

function setMood(mood, revertMs) {
  if (!rootEl) return;
  if (moodTimer) {
    clearTimeout(moodTimer);
    moodTimer = null;
  }
  var next = mood || getDefaultMood();
  rootEl.setAttribute('data-mood', next);

  if (statusEl) {
    var labels = {
      idle: 'ONLINE',
      happy: 'SYNCED',
      curious: 'SCAN',
      night: 'NIGHT',
      alert: 'ALERT'
    };
    statusEl.textContent = labels[next] || 'ONLINE';
  }

  if (revertMs && revertMs > 0) {
    moodTimer = setTimeout(function () {
      setMood(getDefaultMood(), 0);
    }, revertMs);
  }
}

function hop() {
  if (!rootEl || isReducedMotion()) return;
  rootEl.classList.remove('is-bouncing');
  void rootEl.offsetWidth;
  rootEl.classList.add('is-bouncing');
}

function clearTimers() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}

export function sayCompanion(text, opts) {
  if (!rootEl || !bubbleEl || !textEl) return;
  if (rootEl.getAttribute('data-state') === 'docked') return;
  var options = opts || {};

  clearTimers();
  if (tagEl) tagEl.textContent = options.tag || 'LOG';
  if (options.mood) setMood(options.mood, options.revertMs || 4200);

  bubbleEl.hidden = false;
  var full = String(text || '');

  if (isReducedMotion()) {
    textEl.classList.remove('is-typing');
    textEl.textContent = full;
  } else {
    textEl.textContent = '';
    textEl.classList.add('is-typing');
    var i = 0;
    typeTimer = setInterval(function () {
      i += 1;
      textEl.textContent = full.slice(0, i);
      if (i >= full.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        textEl.classList.remove('is-typing');
      }
    }, 24);
  }

  var hold = options.duration || 6800;
  if (hold > 0) {
    hideTimer = setTimeout(function () {
      bubbleEl.hidden = true;
    }, hold);
  }
}

function setState(state, persist) {
  if (!rootEl) return;
  var next = state === 'docked' ? 'docked' : 'open';
  rootEl.setAttribute('data-state', next);

  var toggleBtn = rootEl.querySelector('[data-companion-toggle]');
  var dockBtn = rootEl.querySelector('[data-companion-dock]');
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', next === 'open' ? 'true' : 'false');
  if (dockBtn) dockBtn.setAttribute('aria-expanded', next === 'open' ? 'true' : 'false');

  if (next === 'docked') {
    clearTimers();
    if (bubbleEl) bubbleEl.hidden = true;
  }

  if (persist) {
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {}
  }
}

function handlePoke() {
  hop();
  pokeCount += 1;
  if (pokeResetTimer) clearTimeout(pokeResetTimer);
  pokeResetTimer = setTimeout(function () {
    pokeCount = 0;
  }, 5500);

  if (pokeCount >= 4) {
    pokeCount = 0;
    sayCompanion('别再狂戳天线啦，K-01 要进入过载警报了！', {
      tag: 'WARN',
      mood: 'alert',
      revertMs: 3600,
      duration: 5000
    });
    return;
  }

  var pokeLines = [
    '信号确认，K-01 档案监视窗运行正常。',
    '天线校准完成——需要检索的话直接点下面的 CMD。',
    '嘀！状态良好，继续探索这份数字档案吧。'
  ];
  var route = getRouteLines();
  var pool = pokeCount === 2 ? route.lines : pokeLines;
  sayCompanion(pickRandom(pool), {
    tag: pokeCount === 2 ? route.tag : 'PING',
    mood: 'happy',
    revertMs: 2800,
    duration: 5600
  });
}

function speakNextLine() {
  hop();
  var route = getRouteLines();
  sayCompanion(pickRandom(route.lines), {
    tag: route.tag,
    mood: route.mood,
    revertMs: 3600,
    duration: 6400
  });
}

function updateEyes() {
  rafPending = false;
  if (!rootEl || !eyesEl || rootEl.getAttribute('data-state') === 'docked' || isReducedMotion()) return;

  var rect = rootEl.getBoundingClientRect();
  var cx = rect.left + rect.width * 0.5;
  var cy = rect.top + rect.height * 0.45;
  var dx = pointerX - cx;
  var dy = pointerY - cy;
  var dist = Math.hypot(dx, dy) || 1;
  var maxShift = 4.2;
  var ratio = Math.min(dist / 260, 1);
  var tx = (dx / dist) * maxShift * ratio;
  var ty = (dy / dist) * (maxShift * 0.65) * ratio;

  eyesEl.style.transform = 'translate(' + tx.toFixed(2) + 'px, ' + ty.toFixed(2) + 'px)';

  if (coordEl) {
    var px = Math.min(99, Math.max(0, Math.round((pointerX / Math.max(window.innerWidth, 1)) * 99)));
    var py = Math.min(99, Math.max(0, Math.round((pointerY / Math.max(window.innerHeight, 1)) * 99)));
    coordEl.textContent = 'X:' + String(px).padStart(2, '0') + ' Y:' + String(py).padStart(2, '0');
  }
}

function syncTopButton() {
  if (!topBtnEl) return;
  var nearTop = window.scrollY < 160;
  topBtnEl.textContent = nearTop ? 'THEME' : 'TOP';
  topBtnEl.dataset.mode = nearTop ? 'theme' : 'top';
}

export function notifyCompanionRoute() {
  if (!rootEl || rootEl.getAttribute('data-state') === 'docked') return;
  bottomSpokenPath = '';
  syncTopButton();
  var route = getRouteLines();
  sayCompanion(pickRandom(route.lines), {
    tag: route.tag,
    mood: route.mood,
    revertMs: 3400,
    duration: 6200
  });
}

export function initCompanion() {
  rootEl = document.getElementById('kdoom-companion');
  if (!rootEl) return;

  bubbleEl = rootEl.querySelector('[data-companion-bubble]');
  textEl = rootEl.querySelector('[data-companion-text]');
  tagEl = rootEl.querySelector('[data-companion-tag]');
  statusEl = rootEl.querySelector('[data-companion-status]');
  coordEl = rootEl.querySelector('[data-companion-coord]');
  eyesEl = rootEl.querySelector('[data-companion-eyes]');
  topBtnEl = rootEl.querySelector('[data-companion-top]');

  var saved = null;
  try {
    saved = localStorage.getItem(STORAGE_KEY);
  } catch (e) {}

  var defaultDocked = window.innerWidth <= 900;
  var initialState = saved ? saved : (defaultDocked ? 'docked' : 'open');
  setState(initialState, false);
  setMood(getDefaultMood(), 0);
  syncTopButton();

  // Wire controls
  rootEl.addEventListener('click', function (e) {
    if (e.target.closest('[data-companion-toggle]')) {
      setState('docked', true);
      return;
    }
    if (e.target.closest('[data-companion-dock]')) {
      setState('open', true);
      hop();
      var route = getRouteLines();
      sayCompanion(pickRandom(route.lines), {
        tag: route.tag,
        mood: 'happy',
        revertMs: 2800,
        duration: 6000
      });
      return;
    }
    if (e.target.closest('[data-companion-poke]')) {
      handlePoke();
      return;
    }
    if (e.target.closest('[data-companion-next]') || e.target.closest('[data-companion-text]')) {
      speakNextLine();
      return;
    }
    if (e.target.closest('[data-companion-bubble-close]')) {
      clearTimers();
      if (bubbleEl) bubbleEl.hidden = true;
      return;
    }
    if (e.target.closest('[data-companion-top]')) {
      if (topBtnEl && topBtnEl.dataset.mode === 'theme') {
        var themeBtn = document.querySelector('[data-theme-toggle]');
        if (themeBtn) themeBtn.click();
      } else {
        window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' });
        hop();
      }
    }
  });

  // Mouse eye-tracking (desktop pointer only)
  window.addEventListener('pointermove', function (e) {
    if (e.pointerType === 'touch') return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(updateEyes);
    }
  }, { passive: true });

  // Scroll sync + bottom-of-page gentle note
  window.addEventListener('scroll', function () {
    syncTopButton();
    if (!rootEl || rootEl.getAttribute('data-state') === 'docked') return;
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (maxScroll < 500) return;
    var p = normPath();
    if (bottomSpokenPath !== p && window.scrollY / maxScroll > 0.94) {
      bottomSpokenPath = p;
      sayCompanion('已经翻到页面底部了，点 TOP 可以一键回顶。', {
        tag: 'EOF',
        mood: 'happy',
        revertMs: 3200,
        duration: 5200
      });
    }
  }, { passive: true });

  // React to theme changes (Observer on <html data-theme>)
  var lastDark = isDarkTheme();
  if (typeof MutationObserver === 'function') {
    var obs = new MutationObserver(function () {
      var nowDark = isDarkTheme();
      if (nowDark === lastDark) return;
      lastDark = nowDark;
      hop();
      if (nowDark) {
        sayCompanion('已切入暗夜纸张色，K-01 夜视护目镜就绪。', {
          tag: 'DARK',
          mood: 'night',
          revertMs: 0,
          duration: 5400
        });
      } else {
        sayCompanion('恢复暖纸白底，回到经典瑞士红档案视野。', {
          tag: 'LIGHT',
          mood: 'happy',
          revertMs: 2800,
          duration: 5200
        });
      }
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  // Expose lightweight hook for future AstrBot / drawer extension
  window.KDOOM_COMPANION = {
    say: sayCompanion,
    open: function () { setState('open', true); },
    dock: function () { setState('docked', true); },
    setMood: setMood
  };

  // Delayed initial greeting (after intro finishes)
  if (initialState === 'open') {
    setTimeout(function () {
      if (rootEl.getAttribute('data-state') !== 'open') return;
      var g = getTimeGreeting();
      sayCompanion(g.text, {
        tag: g.tag,
        mood: isDarkTheme() ? 'night' : g.mood,
        revertMs: isDarkTheme() ? 0 : 4000,
        duration: 6800
      });
    }, 1400);
  }
}
