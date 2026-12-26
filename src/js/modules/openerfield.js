/* The same particle field, behind the rise on the inner-page openers.

   No travel here: the openers are short and there is nothing to scrub, so
   the corridor only drifts. It is quieter than the one on the stage
   sequence, because here it sits under running text. */

import { createField } from './field.js';
import { reduced } from './motion.js';

export function initOpenerField() {
  if (reduced) return;

  const hero = document.querySelector('.hero--inner');
  /* The page with the site scene already has its own dust. */
  if (!hero || hero.querySelector('[data-site-scene]')) return;

  const host = document.createElement('div');
  host.className = 'hero__field';
  host.setAttribute('aria-hidden', 'true');
  hero.insertBefore(host, hero.firstChild);

  const field = createField(host, {
    airColor: 0xffffff,
    coreColor: 0x0057ff,
    airAlpha: 0.55,
    coreAlpha: 0.45,
  });

  if (!field) { host.remove(); return; }

  hero.classList.add('has-field');
  field.fade(1);

  /* A slow drift down the corridor, so the opener is not quite still.
     Nothing loops back on itself: the corridor wraps, so this can simply
     keep counting up. */
  let z = 0, last = performance.now(), frame = 0;
  const step = (t) => {
    const dt = Math.min(64, t - last);
    last = t;
    z += dt * 0.0045;
    field.travel(z);
    frame = requestAnimationFrame(step);
  };
  frame = requestAnimationFrame(step);

  window.addEventListener('pagehide', () => {
    if (frame) cancelAnimationFrame(frame);
    field.destroy();
  }, { once: true });
}
