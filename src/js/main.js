/* ============================================================
   URIMOR — entry point

   One family: Archivo, with Golos Text behind it so Mongolian
   Cyrillic has a matched face. Self-hosted, no third-party CDN.
   ============================================================ */

import '@fontsource-variable/archivo/wght.css';
/* Golos Text is here only to cover Mongolian Cyrillic, so only the
   Cyrillic subsets load; Archivo covers the Latin text. */
import '@fontsource/golos-text/cyrillic-400.css';
import '@fontsource/golos-text/cyrillic-600.css';
import '@fontsource/golos-text/cyrillic-800.css';
import '@fontsource/golos-text/cyrillic-ext-400.css';

import '../styles/main.css';

import { ScrollTrigger, reduced, splitLines, initReveals, initCounters, initRun, gsap } from './modules/motion.js';
import { initMenu, initYear, initAnchors } from './modules/ui.js';
import { initSiteScene } from './modules/sitescene.js';
import { initOpenerField } from './modules/openerfield.js';
import { initShowcaseVideo } from './modules/video.js';

document.documentElement.classList.remove('no-js');
document.documentElement.classList.add('js');

/* The opening headline rises line by line, once. */
function initHero() {
  const title = document.querySelector('[data-hero-title]');
  const fades = document.querySelectorAll('[data-hero-fade]');

  if (reduced) {
    gsap.set(fades, { autoAlpha: 1, y: 0 });
    return;
  }

  const tl = gsap.timeline({ defaults: { ease: 'expo.out' } });
  const lines = title ? splitLines(title) : [];

  if (lines.length) {
    gsap.set(lines, { yPercent: 110 });
    tl.to(lines, { yPercent: 0, duration: 1.1, stagger: 0.08 }, 0.05);
  }

  if (fades.length) {
    tl.fromTo(fades, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.9, stagger: 0.08 }, 0.35);
  }
}

function boot() {
  initMenu();
  initYear();
  initAnchors(reduced);
  initReveals();
  initCounters();
  initRun();
  initSiteScene();
  initOpenerField();
  initShowcaseVideo();
  initHero();

  // Re-measure once the webfonts land, so split lines and pins sit right.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot, { once: true });
} else {
  boot();
}
