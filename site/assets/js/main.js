import { initIntro } from './intro.js';
import { initReveal } from './reveal.js';
import { initTheme } from './theme.js';
import { initScrollCoord } from './scroll-coord.js';
import { initCommandPalette } from './command-palette.js';
import { initPeek } from './peek.js';
import { initNav } from './nav.js';
import { initLightbox } from './lightbox.js';
import { initSvgDraw } from './svg-draw.js';
import { initSpringMicro } from './spring-micro.js';
import { initScrollReveal } from './scroll-reveal.js';
import { initArchifyEmbed } from './archify-embed.js';
import { initFilters } from './filters.js';
import { initPageTransition } from './page-transition.js';
import { initCompanion, notifyCompanionRoute } from './companion.js';

function runSafe(list) {
  list.forEach(function (fn) {
    try {
      fn();
    } catch (e) {}
  });
}

function initPageContent() {
  runSafe([
    initScrollCoord,
    initPeek,
    initLightbox,
    initFilters,
    initArchifyEmbed,
    initSvgDraw,
    initSpringMicro,
    initScrollReveal
  ]);
}

runSafe([
  initIntro,
  initReveal,
  initTheme,
  initCommandPalette,
  initNav,
  initCompanion
]);

initPageContent();

try {
  initPageTransition(function () {
    initPageContent();
    try {
      initReveal();
      notifyCompanionRoute();
    } catch (e) {}
  });
} catch (e) {}
