// 分院帽物理动效引擎：anime.js 弹簧物理、说话帽檐口型、眼动追踪、空闲小动作、打瞌睡与边缘吸附拖拽
import { animate, spring } from '../vendor/anime.esm.min.js';

const POS_KEY = 'kdoom-hat-pos';

const SPRING_BOUNCY = spring({ stiffness: 320, damping: 14, mass: 1 });
const SPRING_SOFT = spring({ stiffness: 220, damping: 20, mass: 1 });
const SPRING_SNAP = spring({ stiffness: 280, damping: 24, mass: 1 });

export function createHatMotion(widgetEl) {
  const rootG = widgetEl.querySelector('[data-hat-svg-root]');
  const tipG = widgetEl.querySelector('[data-hat-svg-tip]');
  const brimG = widgetEl.querySelector('[data-hat-brim]');
  const eyesG = widgetEl.querySelector('[data-hat-eyes]');
  const mouthCavity = widgetEl.querySelector('[data-hat-mouth-cavity]');
  const mouthAccent = widgetEl.querySelector('[data-hat-mouth-accent]');
  const lipTop = widgetEl.querySelector('[data-hat-lip-top]');
  const coordEl = widgetEl.querySelector('[data-hat-coord]');

  let idleBreatheTimer = null;
  let speaking = false;
  let sleeping = false;
  let currentMouth = 0;

  function reduced() {
    return !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  }

  // 根据开口程度 0..1 实时重绘分院帽标志性的帽檐裂口嘴型
  function setMouth(openAmt) {
    const a = Math.max(0, Math.min(1, openAmt));
    currentMouth = a;
    if (!mouthCavity || !lipTop || !brimG) return;

    const topY = (95 - a * 3.8).toFixed(1);
    const topCtrlY = (90 - a * 5.2).toFixed(1);
    const botY = (96 + a * 8.6).toFixed(1);
    const botCtrlY = (96 + a * 12.2).toFixed(1);

    lipTop.setAttribute('d', `M54 ${topY} Q90 ${topCtrlY} 126 ${topY}`);
    mouthCavity.setAttribute('d', `M56 ${topY} Q90 ${topCtrlY} 124 ${topY} Q90 ${botCtrlY} 56 ${topY} Z`);

    if (mouthAccent) {
      const h = (a * 3.8).toFixed(1);
      mouthAccent.setAttribute('y', (95.5 + a * 1.4).toFixed(1));
      mouthAccent.setAttribute('height', h);
    }

    brimG.style.transform = `translateY(${(a * 4.2).toFixed(1)}px)`;
    if (tipG && speaking && !reduced()) {
      tipG.style.transform = `rotate(${(a * 5.5 - 2).toFixed(1)}deg)`;
    }
  }

  function pulseSpeechChar(ch) {
    speaking = true;
    if (reduced()) return;
    if (!ch || /[\s，。！？、；：,.!?;:—…]/.test(ch)) {
      setMouth(0.12);
    } else {
      setMouth(0.45 + Math.random() * 0.55);
    }
  }

  function stopSpeech() {
    speaking = false;
    setMouth(0);
    if (tipG && !reduced()) {
      // 说完后轻轻歪一下帽尖再回弹，增强活人感
      animate(tipG, {
        rotate: [7, -4, 0],
        ease: SPRING_BOUNCY
      });
    }
  }

  function springHop(strength) {
    if (!rootG || reduced()) return;
    const s = strength || 1;
    animate(rootG, {
      y: [0, -10 * s, 0],
      scaleY: [1, 1.06, 0.96, 1],
      scaleX: [1, 0.96, 1.03, 1],
      rotate: [0, (Math.random() > 0.5 ? 1 : -1) * 4.5 * s, 0],
      ease: SPRING_BOUNCY
    });
    if (tipG) {
      animate(tipG, {
        rotate: [0, -12 * s, 6 * s, 0],
        ease: SPRING_BOUNCY
      });
    }
  }

  function springWobble() {
    if (!rootG || reduced()) return;
    animate(rootG, {
      rotate: [0, -9, 8, -4, 0],
      y: [0, -5, 0],
      ease: SPRING_BOUNCY
    });
    if (tipG) {
      animate(tipG, {
        rotate: [0, 16, -12, 5, 0],
        ease: SPRING_BOUNCY
      });
    }
  }

  function tipLean(deg) {
    if (!tipG || reduced()) return;
    animate(tipG, {
      rotate: deg,
      ease: SPRING_SOFT
    });
  }

  function lookAtPoint(clientX, clientY, intense) {
    if (!eyesG || sleeping || reduced()) return;
    const rect = widgetEl.getBoundingClientRect();
    const cx = rect.left + rect.width * 0.5;
    const cy = rect.top + rect.height * 0.52;
    const dx = clientX - cx;
    const dy = clientY - cy;
    const dist = Math.hypot(dx, dy) || 1;
    const maxShift = intense ? 5.2 : 4.2;
    const ratio = Math.min(dist / 260, 1);
    const tx = (dx / dist) * maxShift * ratio;
    const ty = (dy / dist) * (maxShift * 0.58) * ratio;

    eyesG.style.transform = `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px)`;

    if (intense && tipG && !speaking) {
      const lean = Math.max(-10, Math.min(10, (dx / 300) * 9));
      tipG.style.transform = `rotate(${lean.toFixed(1)}deg)`;
    }

    if (coordEl && !sleeping) {
      const px = Math.min(99, Math.max(0, Math.round((clientX / Math.max(window.innerWidth, 1)) * 99)));
      const py = Math.min(99, Math.max(0, Math.round((clientY / Math.max(window.innerHeight, 1)) * 99)));
      coordEl.textContent = `X:${String(px).padStart(2, '0')} Y:${String(py).padStart(2, '0')}`;
    }
  }

  function doIdleMicroAction() {
    if (sleeping || speaking || reduced() || widgetEl.getAttribute('data-state') === 'docked') return;
    const roll = Math.random();
    if (roll < 0.48 && eyesG) {
      // 东张西望
      const dir = Math.random() > 0.5 ? 1 : -1;
      eyesG.style.transform = `translate(${(dir * 4.2).toFixed(1)}px, -1px)`;
      tipLean(dir * 7);
      setTimeout(() => {
        if (!sleeping && eyesG) {
          eyesG.style.transform = `translate(${(-dir * 3.2).toFixed(1)}px, 0.5px)`;
          tipLean(-dir * 5);
        }
      }, 650);
      setTimeout(() => {
        if (!sleeping && eyesG) {
          eyesG.style.transform = 'translate(0px, 0px)';
          tipLean(0);
        }
      }, 1450);
    } else if (rootG) {
      // 轻伸懒腰（弹簧舒展）
      animate(rootG, {
        scaleY: [1, 1.07, 0.97, 1],
        y: [0, -4, 0],
        ease: SPRING_SOFT
      });
      tipLean(-10);
      setTimeout(() => {
        if (!sleeping) tipLean(0);
      }, 900);
    }
  }

  function enterSleep() {
    sleeping = true;
    setMouth(0);
    if (eyesG) eyesG.style.transform = 'translate(0px, 1px)';
    if (coordEl) coordEl.textContent = 'ZZZ...';
    if (!reduced()) {
      if (rootG) animate(rootG, { y: 4, scaleY: 0.95, rotate: -3, ease: SPRING_SOFT });
      if (tipG) animate(tipG, { rotate: 16, y: 3, ease: SPRING_SOFT });
    }
  }

  function wakeUp() {
    if (!sleeping) return false;
    sleeping = false;
    if (coordEl) coordEl.textContent = 'PENSIEVE';
    if (!reduced()) {
      if (rootG) {
        animate(rootG, {
          y: [4, -12, 0],
          scaleY: [0.95, 1.08, 1],
          rotate: [-3, 6, 0],
          ease: SPRING_BOUNCY
        });
      }
      if (tipG) {
        animate(tipG, { rotate: [16, -14, 0], y: 0, ease: SPRING_BOUNCY });
      }
    }
    return true;
  }

  // 轻柔呼吸律动
  function startBreathing() {
    if (reduced() || !rootG) return;
    let phase = 0;
    idleBreatheTimer = setInterval(() => {
      if (sleeping || speaking || widgetEl.getAttribute('data-state') === 'docked') return;
      phase = (phase + 1) % 2;
      animate(rootG, {
        y: phase ? -2.2 : 0,
        duration: 1800,
        ease: 'inOutSine'
      });
    }, 1900);
  }

  // 拖拽并弹性吸附到左/右屏幕边缘
  function initDrag(handleEl, callbacks) {
    if (!handleEl) return;
    const cb = callbacks || {};

    function applySavedPos() {
      if (window.innerWidth <= 768) {
        widgetEl.style.left = '';
        widgetEl.style.right = '';
        widgetEl.style.bottom = '';
        widgetEl.style.top = '';
        widgetEl.setAttribute('data-side', 'right');
        return;
      }
      let saved = null;
      try {
        saved = JSON.parse(localStorage.getItem(POS_KEY) || 'null');
      } catch (e) {}
      if (!saved) return;
      const side = saved.side === 'left' ? 'left' : 'right';
      const maxBottom = Math.max(24, window.innerHeight - 240);
      const bottom = Math.min(maxBottom, Math.max(16, Number(saved.bottom) || 24));
      widgetEl.setAttribute('data-side', side);
      widgetEl.style.top = 'auto';
      widgetEl.style.bottom = bottom + 'px';
      if (side === 'left') {
        widgetEl.style.left = '24px';
        widgetEl.style.right = 'auto';
      } else {
        widgetEl.style.right = '24px';
        widgetEl.style.left = 'auto';
      }
    }

    applySavedPos();
    window.addEventListener('resize', applySavedPos);

    let dragging = false;
    let pointerId = null;
    let startX = 0;
    let startY = 0;
    let originLeft = 0;
    let originTop = 0;
    let curLeft = 0;
    let curTop = 0;

    handleEl.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || e.target.closest('button') || window.innerWidth <= 768) return;
      dragging = true;
      pointerId = e.pointerId;
      handleEl.setPointerCapture(pointerId);
      const rect = widgetEl.getBoundingClientRect();
      startX = e.clientX;
      startY = e.clientY;
      originLeft = rect.left;
      originTop = rect.top;
      curLeft = originLeft;
      curTop = originTop;

      widgetEl.classList.add('is-dragging');
      widgetEl.style.left = originLeft + 'px';
      widgetEl.style.top = originTop + 'px';
      widgetEl.style.right = 'auto';
      widgetEl.style.bottom = 'auto';
      if (cb.onDragStart) cb.onDragStart();
    });

    handleEl.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const rect = widgetEl.getBoundingClientRect();
      const pad = 12;
      const maxL = Math.max(pad, window.innerWidth - rect.width - pad);
      const maxT = Math.max(pad, window.innerHeight - rect.height - pad);
      curLeft = Math.min(maxL, Math.max(pad, originLeft + (e.clientX - startX)));
      curTop = Math.min(maxT, Math.max(pad, originTop + (e.clientY - startY)));
      widgetEl.style.left = curLeft + 'px';
      widgetEl.style.top = curTop + 'px';
    });

    function endDrag(e) {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      dragging = false;
      try {
        handleEl.releasePointerCapture(pointerId);
      } catch (err) {}
      widgetEl.classList.remove('is-dragging');

      const rect = widgetEl.getBoundingClientRect();
      const midX = rect.left + rect.width / 2;
      const snapSide = midX < window.innerWidth / 2 ? 'left' : 'right';
      const targetLeft = snapSide === 'left' ? 24 : Math.max(24, window.innerWidth - rect.width - 24);
      const bottom = Math.max(16, Math.min(window.innerHeight - 240, Math.round(window.innerHeight - rect.bottom)));
      widgetEl.setAttribute('data-side', snapSide);

      const finalize = () => {
        widgetEl.setAttribute('data-side', snapSide);
        widgetEl.style.top = 'auto';
        widgetEl.style.bottom = bottom + 'px';
        if (snapSide === 'left') {
          widgetEl.style.left = '24px';
          widgetEl.style.right = 'auto';
        } else {
          widgetEl.style.right = '24px';
          widgetEl.style.left = 'auto';
        }
        try {
          localStorage.setItem(POS_KEY, JSON.stringify({ side: snapSide, bottom }));
        } catch (err) {}
        springHop(0.75);
        if (cb.onDragEnd) cb.onDragEnd(snapSide);
      };

      if (reduced()) {
        finalize();
      } else {
        const state = { left: curLeft };
        animate(state, {
          left: targetLeft,
          ease: SPRING_SNAP,
          onUpdate: () => {
            widgetEl.style.left = state.left.toFixed(1) + 'px';
          },
          onComplete: finalize
        });
      }
    }

    handleEl.addEventListener('pointerup', endDrag);
    handleEl.addEventListener('pointercancel', endDrag);
  }

  startBreathing();

  return {
    pulseSpeechChar,
    stopSpeech,
    springHop,
    springWobble,
    tipLean,
    lookAtPoint,
    doIdleMicroAction,
    enterSleep,
    wakeUp,
    initDrag,
    isSleeping: () => sleeping
  };
}
