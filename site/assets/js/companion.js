// 分院帽档案监视窗总控：整合冥想盆检索、活点地图咒语、弹簧物理动效、页面感知与打字机台词气泡
import { loadPensieve, findDocByUrl } from './hat/pensieve.js';
import {
  drawNextLine,
  resetDeckForPath,
  getTimeGreeting,
  getHoverLine,
  getRoamPick,
  getUnfoldSpell,
  getDockSpell
} from './hat/lines.js';
import { createHatMotion } from './hat/motion.js';
import { createHatPanel } from './hat/panel.js';
import { navigateTo } from './page-transition.js';

const STATE_KEY = 'kdoom-hat-state';

let widgetEl = null;
let bubbleEl = null;
let textEl = null;
let tagEl = null;
let ctaWrap = null;
let ctaBtn = null;
let statusEl = null;

let motion = null;
let panel = null;

let typeTimer = null;
let hideTimer = null;
let moodTimer = null;
let idleActionTimer = null;
let sleepTimer = null;
let pokeResetTimer = null;
let hoverDwellTimer = null;

let pokeCount = 0;
let lastHoverTime = 0;
let lastFastScrollTime = 0;
let lastWakeTalkTime = 0;
let lastSelectionText = '';
let bubbleHovered = false;
let activeCtaAction = null;

let rafPending = false;
let pointerX = 0;
let pointerY = 0;

function isReduced() {
  return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

function isDark() {
  return document.documentElement.dataset.theme === 'dark';
}

function getDefaultMood() {
  return isDark() ? 'night' : 'idle';
}

function setMood(mood, revertMs) {
  if (!widgetEl) return;
  if (moodTimer) {
    clearTimeout(moodTimer);
    moodTimer = null;
  }
  const next = mood || getDefaultMood();
  widgetEl.setAttribute('data-mood', next);

  if (statusEl) {
    const labels = {
      idle: 'ONLINE',
      happy: 'SORTED',
      curious: 'THINK',
      night: 'NIGHT',
      sleep: 'DOZE',
      alert: 'ALERT'
    };
    statusEl.textContent = labels[next] || 'ONLINE';
  }

  if (revertMs && revertMs > 0) {
    moodTimer = setTimeout(() => {
      if (motion && motion.isSleeping()) return;
      setMood(getDefaultMood(), 0);
    }, revertMs);
  }
}

function clearBubbleTimers() {
  if (typeTimer) {
    clearInterval(typeTimer);
    typeTimer = null;
  }
  if (hideTimer) {
    clearTimeout(hideTimer);
    hideTimer = null;
  }
}

function scheduleBubbleHide(ms) {
  if (hideTimer) clearTimeout(hideTimer);
  if (!ms || ms <= 0) return;
  hideTimer = setTimeout(() => {
    if (bubbleHovered) {
      scheduleBubbleHide(2200);
      return;
    }
    if (bubbleEl) bubbleEl.hidden = true;
  }, ms);
}

export function sayHat(text, opts) {
  if (!widgetEl || !bubbleEl || !textEl) return;
  const options = opts || {};
  if (!options.force && widgetEl.getAttribute('data-state') === 'docked') return;
  if (!options.force && panel && panel.isOpen()) return;

  clearBubbleTimers();
  if (tagEl) tagEl.textContent = options.tag || 'SORTING HAT';
  if (options.mood) setMood(options.mood, options.revertMs != null ? options.revertMs : 4200);

  // 可选气泡内快捷动作按钮（例如“前往阅读 →” / “搜一下 →”）
  activeCtaAction = null;
  if (ctaWrap && ctaBtn) {
    if (options.cta && options.cta.label) {
      ctaBtn.textContent = options.cta.label;
      activeCtaAction = options.cta;
      ctaWrap.hidden = false;
    } else {
      ctaWrap.hidden = true;
    }
  }

  bubbleEl.hidden = false;
  const full = String(text || '');

  if (isReduced()) {
    textEl.classList.remove('is-typing');
    textEl.textContent = full;
  } else {
    textEl.textContent = '';
    textEl.classList.add('is-typing');
    let i = 0;
    typeTimer = setInterval(() => {
      i += 1;
      textEl.textContent = full.slice(0, i);
      if (motion) motion.pulseSpeechChar(full[i - 1]);
      if (i >= full.length) {
        clearInterval(typeTimer);
        typeTimer = null;
        textEl.classList.remove('is-typing');
        if (motion) motion.stopSpeech();
      }
    }, 26);
  }

  scheduleBubbleHide(options.duration != null ? options.duration : 7000);
}

function setState(state, persist) {
  if (!widgetEl) return;
  const next = state === 'docked' ? 'docked' : 'open';
  widgetEl.setAttribute('data-state', next);

  const toggleBtn = widgetEl.querySelector('[data-hat-toggle]');
  const dockBtn = widgetEl.querySelector('[data-hat-dock]');
  if (toggleBtn) toggleBtn.setAttribute('aria-expanded', next === 'open' ? 'true' : 'false');
  if (dockBtn) dockBtn.setAttribute('aria-expanded', next === 'open' ? 'true' : 'false');

  if (next === 'docked') {
    if (panel) panel.close();
    clearBubbleTimers();
    if (bubbleEl) bubbleEl.hidden = true;
    if (motion) motion.stopSpeech();
  }

  if (persist) {
    try {
      localStorage.setItem(STATE_KEY, next);
    } catch (e) {}
  }
}

// 活动心跳：重置 30 秒打瞌睡定时器；如果刚睡醒，触发惊醒弹簧动效
function bumpActivity(silentWake) {
  if (!widgetEl || widgetEl.getAttribute('data-state') === 'docked') return;

  if (motion && motion.wakeUp()) {
    setMood('alert', 1600);
    const now = Date.now();
    if (!silentWake && now - lastWakeTalkTime > 45000 && (!panel || !panel.isOpen())) {
      lastWakeTalkTime = now;
      sayHat('唔……我没睡着！我只是闭眼在冥想盆里整理线索。', {
        tag: 'AWAKE',
        mood: 'alert',
        revertMs: 2400,
        duration: 4600
      });
    }
  }

  if (sleepTimer) clearTimeout(sleepTimer);
  sleepTimer = setTimeout(() => {
    if (!widgetEl || widgetEl.getAttribute('data-state') === 'docked') return;
    if (panel && panel.isOpen()) {
      bumpActivity(true);
      return;
    }
    if (motion) motion.enterSleep();
    setMood('sleep', 0);
  }, 30000);
}

function handlePoke() {
  bumpActivity(true);
  if (motion) motion.springHop(1.1);
  pokeCount += 1;
  if (pokeResetTimer) clearTimeout(pokeResetTimer);
  pokeResetTimer = setTimeout(() => {
    pokeCount = 0;
  }, 6000);

  if (pokeCount >= 4) {
    pokeCount = 0;
    if (motion) motion.springWobble();
    sayHat('哎呀别再戳帽尖啦！再戳我就把你分去深夜写文档学院！', {
      tag: 'PROTEST',
      mood: 'alert',
      revertMs: 3600,
      duration: 5400
    });
    return;
  }

  const line = drawNextLine(window.location.pathname);
  sayHat(line.text, {
    tag: line.tag,
    mood: pokeCount === 1 ? 'happy' : (line.mood || 'curious'),
    cta: line.cta,
    revertMs: 3600,
    duration: 7200
  });
}

function handleRoam() {
  bumpActivity(true);
  if (panel && panel.isOpen()) panel.close();
  if (motion) motion.springWobble();
  const pick = getRoamPick(window.location.pathname);
  if (!pick) {
    sayHat('冥想盆还在加载中，稍等一秒再试试 ROAM。', { tag: 'ROAM', mood: 'curious' });
    return;
  }
  sayHat(pick.text, {
    tag: pick.tag,
    mood: pick.mood,
    cta: pick.cta,
    revertMs: 4200,
    duration: 9000
  });
}

function setupPageAwareness() {
  // 1. 悬停项目卡片 / 日志行感知（停留 420ms 后触发，4.5s 冷却）
  document.addEventListener('pointerover', (e) => {
    if (!widgetEl || widgetEl.getAttribute('data-state') === 'docked' || (panel && panel.isOpen())) return;
    const card = e.target && e.target.closest ? e.target.closest('.project-card, .journal-row') : null;
    if (!card) return;
    const link = card.querySelector('a[href]');
    if (!link) return;

    if (hoverDwellTimer) clearTimeout(hoverDwellTimer);
    const rect = card.getBoundingClientRect();
    hoverDwellTimer = setTimeout(() => {
      const now = Date.now();
      if (now - lastHoverTime < 4500) return;
      const doc = findDocByUrl(link.getAttribute('href'));
      if (!doc) return;
      lastHoverTime = now;
      bumpActivity(true);
      if (motion) motion.lookAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, true);
      const hoverInfo = getHoverLine(doc);
      if (hoverInfo) {
        sayHat(hoverInfo.text, {
          tag: hoverInfo.tag,
          mood: hoverInfo.mood,
          cta: { label: '直接打开 →', url: doc.url },
          revertMs: 3400,
          duration: 6000
        });
      }
    }, 420);
  });

  document.addEventListener('pointerout', (e) => {
    const card = e.target && e.target.closest ? e.target.closest('.project-card, .journal-row') : null;
    if (card && hoverDwellTimer) {
      clearTimeout(hoverDwellTimer);
      hoverDwellTimer = null;
    }
  });

  // 2. 划选正文文字感知：主动询问是否用冥想盆搜索相关档案
  document.addEventListener('mouseup', (e) => {
    if (!widgetEl || widgetEl.getAttribute('data-state') === 'docked') return;
    if (e.target && e.target.closest && e.target.closest('#kdoom-companion')) return;
    const main = document.getElementById('main-content');
    if (!main || !e.target || !main.contains(e.target)) return;

    setTimeout(() => {
      const sel = window.getSelection ? String(window.getSelection().toString() || '').trim() : '';
      if (sel.length < 2 || sel.length > 36 || sel === lastSelectionText) return;
      lastSelectionText = sel;
      bumpActivity(true);
      if (motion) motion.springHop(0.75);
      const clipped = sel.length > 16 ? sel.slice(0, 15) + '…' : sel;
      sayHat('选中了「' + clipped + '」——要我往冥想盆里帮你找相关档案吗？', {
        tag: 'SELECT',
        mood: 'curious',
        cta: { label: '冥想盆搜一下 →', query: sel },
        revertMs: 4200,
        duration: 8500
      });
    }, 60);
  });

  // 3. 极速滚屏感知
  let lastY = window.scrollY;
  let lastT = performance.now();
  window.addEventListener('scroll', () => {
    bumpActivity(true);
    const now = performance.now();
    const dy = Math.abs(window.scrollY - lastY);
    const dt = Math.max(16, now - lastT);
    const speed = (dy / dt) * 1000;
    lastY = window.scrollY;
    lastT = now;

    if (
      speed > 3200 &&
      dy > 260 &&
      Date.now() - lastFastScrollTime > 26000 &&
      widgetEl &&
      widgetEl.getAttribute('data-state') === 'open' &&
      (!panel || !panel.isOpen())
    ) {
      lastFastScrollTime = Date.now();
      if (motion) motion.springWobble();
      sayHat('慢点慢点，冥想盆里的羊皮纸都要被翻出火星子了！', {
        tag: 'SPEED',
        mood: 'alert',
        revertMs: 2800,
        duration: 4600
      });
    }
  }, { passive: true });
}

export function notifyCompanionRoute() {
  if (!widgetEl) return;
  resetDeckForPath(window.location.pathname);
  if (panel) {
    panel.refreshMap();
    panel.refreshChips();
  }
  if (widgetEl.getAttribute('data-state') === 'docked') return;
  if (panel && panel.isOpen()) return;
  bumpActivity(true);
  if (motion) motion.springHop(0.7);
  const line = drawNextLine(window.location.pathname);
  sayHat(line.text, {
    tag: line.tag,
    mood: line.mood || 'curious',
    cta: line.cta,
    revertMs: 3600,
    duration: 6800
  });
}

export function initCompanion() {
  widgetEl = document.getElementById('kdoom-companion');
  if (!widgetEl) return;

  bubbleEl = widgetEl.querySelector('[data-hat-bubble]');
  textEl = widgetEl.querySelector('[data-hat-text]');
  tagEl = widgetEl.querySelector('[data-hat-tag]');
  ctaWrap = widgetEl.querySelector('[data-hat-cta]');
  ctaBtn = widgetEl.querySelector('[data-hat-cta-btn]');
  statusEl = widgetEl.querySelector('[data-hat-status]');

  const pensieveUrl = widgetEl.getAttribute('data-pensieve-url');
  motion = createHatMotion(widgetEl);
  panel = createHatPanel(widgetEl, {
    onActivity: () => bumpActivity(true),
    onOpen: (tab) => {
      clearBubbleTimers();
      if (bubbleEl) bubbleEl.hidden = true;
      setMood(tab === 'map' ? 'curious' : 'idle', 0);
      if (statusEl) statusEl.textContent = tab === 'map' ? 'MAP' : 'PENSIEVE';
      if (motion) motion.springHop(0.7);
    },
    onClose: () => {
      setMood(getDefaultMood(), 0);
    },
    onThinking: () => {
      setMood('curious', 0);
      if (motion) motion.tipLean(-10);
    },
    onReply: (res) => {
      const m = res.intent === 'miss' ? 'curious' : 'happy';
      setMood(m, 3000);
      if (motion) motion.springHop(0.8);
    },
    onSpeakChar: (ch) => {
      if (motion) motion.pulseSpeechChar(ch);
    },
    onSpeakEnd: () => {
      if (motion) motion.stopSpeech();
    },
    onMapJump: (title) => {
      if (motion) motion.springHop(0.65);
      if (window.innerWidth <= 768) {
        sayHat('已传送至章节「' + title + '」。', { tag: 'MAP', mood: 'happy', duration: 3600 });
      }
    }
  });

  // 拖拽吸附初始化
  motion.initDrag(widgetEl.querySelector('[data-hat-drag]'), {
    onDragStart: () => {
      bumpActivity(true);
      if (statusEl) statusEl.textContent = 'DRAG';
      setMood('alert', 0);
    },
    onDragEnd: (side) => {
      setMood('happy', 2200);
      sayHat('已稳稳吸附到屏幕' + (side === 'left' ? '左侧' : '右侧') + '边缘！', {
        tag: 'SNAP',
        mood: 'happy',
        revertMs: 2200,
        duration: 3800
      });
    }
  });

  // 恢复展开/收起状态（移动端默认折叠）
  let saved = null;
  try {
    saved = localStorage.getItem(STATE_KEY);
  } catch (e) {}
  const defaultDocked = window.innerWidth <= 900;
  const initialState = saved ? saved : (defaultDocked ? 'docked' : 'open');
  setState(initialState, false);
  setMood(getDefaultMood(), 0);

  // 鼠标悬停气泡时暂停自动隐藏
  if (bubbleEl) {
    bubbleEl.addEventListener('pointerenter', () => { bubbleHovered = true; });
    bubbleEl.addEventListener('pointerleave', () => { bubbleHovered = false; });
  }

  // 主事件委托
  widgetEl.addEventListener('click', (e) => {
    if (e.target.closest('[data-hat-toggle]')) {
      // 活点地图收起彩蛋：“恶作剧完毕”
      if (panel) panel.close();
      const spell = getDockSpell();
      if (motion) motion.springHop(0.6);
      sayHat(spell.text, { tag: spell.tag, mood: 'happy', duration: 900, force: true });
      setTimeout(() => {
        setState('docked', true);
      }, 650);
      return;
    }

    if (e.target.closest('[data-hat-dock]')) {
      // 活点地图展开彩蛋：“我庄严宣誓我不怀好意”
      setState('open', true);
      bumpActivity(true);
      if (motion) motion.springHop(1);
      const spell = getUnfoldSpell();
      sayHat(spell.text, { tag: spell.tag, mood: spell.mood, revertMs: 3000, duration: 5200 });
      return;
    }

    if (e.target.closest('[data-hat-poke]')) {
      handlePoke();
      return;
    }

    if (e.target.closest('[data-hat-text]')) {
      handlePoke();
      return;
    }

    if (e.target.closest('[data-hat-bubble-close]')) {
      clearBubbleTimers();
      if (motion) motion.stopSpeech();
      if (bubbleEl) bubbleEl.hidden = true;
      return;
    }

    if (e.target.closest('[data-hat-cta-btn]')) {
      const act = activeCtaAction;
      if (!act) return;
      clearBubbleTimers();
      if (bubbleEl) bubbleEl.hidden = true;
      if (act.url) {
        navigateTo(act.url, true);
      } else if (act.query) {
        panel.ask(act.query);
      }
      return;
    }

    if (e.target.closest('[data-hat-ask]')) {
      bumpActivity(true);
      panel.toggle('ask');
      return;
    }

    if (e.target.closest('[data-hat-roam]')) {
      handleRoam();
      return;
    }

    if (e.target.closest('[data-hat-map]')) {
      bumpActivity(true);
      panel.toggle('map');
    }
  });

  // 指针跟随眼动 + 活动心跳
  window.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    pointerX = e.clientX;
    pointerY = e.clientY;
    bumpActivity(false);
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(() => {
        rafPending = false;
        if (widgetEl && widgetEl.getAttribute('data-state') === 'open') {
          motion.lookAtPoint(pointerX, pointerY, false);
        }
      });
    }
  }, { passive: true });

  window.addEventListener('keydown', () => bumpActivity(true), { passive: true });

  // 空闲小动作循环（每 ~11.5 秒东张西望或轻伸懒腰）
  idleActionTimer = setInterval(() => {
    if (motion && widgetEl && widgetEl.getAttribute('data-state') === 'open' && (!panel || !panel.isOpen())) {
      motion.doIdleMicroAction();
    }
  }, 11500);

  // 监听亮/暗主题切换
  let lastDark = isDark();
  if (typeof MutationObserver === 'function') {
    const obs = new MutationObserver(() => {
      const nowDark = isDark();
      if (nowDark === lastDark) return;
      lastDark = nowDark;
      bumpActivity(true);
      if (motion) motion.springHop(0.85);
      if (nowDark) {
        sayHat('暗夜纸张色已开启，天文塔观测视野就绪。', {
          tag: 'DARK',
          mood: 'night',
          revertMs: 0,
          duration: 5000
        });
      } else {
        sayHat('恢复暖纸白底，回到瑞士档案室的日光视野。', {
          tag: 'LIGHT',
          mood: 'happy',
          revertMs: 2800,
          duration: 4800
        });
      }
    });
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  }

  setupPageAwareness();

  // 暴露公共接口（方便后续无缝挂载 AstrBot /api/hat-chat）
  const api = {
    say: sayHat,
    ask: (q) => {
      if (widgetEl.getAttribute('data-state') === 'docked') setState('open', true);
      panel.ask(q);
    },
    openPanel: (tab) => {
      if (widgetEl.getAttribute('data-state') === 'docked') setState('open', true);
      panel.open(tab);
    },
    closePanel: () => panel.close(),
    setMood,
    setRemoteEndpoint: (url) => panel.setRemoteEndpoint(url)
  };
  window.KDOOM_HAT = api;
  window.KDOOM_COMPANION = api;

  // 预加载冥想盆索引，并在开场动画结束后送出首句问候
  loadPensieve(pensieveUrl).then(() => {
    resetDeckForPath(window.location.pathname);
    if (initialState === 'open') {
      bumpActivity(true);
      setTimeout(() => {
        if (widgetEl.getAttribute('data-state') !== 'open' || panel.isOpen()) return;
        const g = getTimeGreeting();
        sayHat(g.text, {
          tag: g.tag,
          mood: isDark() ? 'night' : g.mood,
          revertMs: isDark() ? 0 : 4200,
          duration: 7200
        });
      }, 1500);
    }
  });
}
