/* ============================================================
   STAGE SEQUENCE — the five stages of a site, read sideways.

   The section pins and the track moves across as it is scrolled
   through. The rail counts the stages off and each drawing draws
   itself in once, as it reaches the middle.

   Behind the drawings runs the particle field (field.js), ported
   from Orano's innovation experience. The camera travels down its
   corridor as the stages advance, so moving through the five
   stages is also moving through space.

   With no JS the viewport is an ordinary horizontal scroller with
   snap points. With reduced motion on, that is what it stays: no
   pinning, no scrubbing, every drawing already complete, and no
   field at all.
   ============================================================ */

/* Orano spaces its scenes 60 apart down the corridor. The same spacing is
   used here, so the five stages sit 60 apart and the travel over the whole
   sequence is four gaps. */
const STAGE_GAP = 60;

import { gsap, ScrollTrigger, reduced } from './motion.js';
import { createField } from './field.js';

export function initStageSeq() {
  const root = document.querySelector('[data-stageseq]');
  if (!root) return;

  const viewport = root.querySelector('[data-seq-viewport]');
  const track = root.querySelector('[data-seq-track]');
  const slides = [...root.querySelectorAll('[data-seq-slide]')];
  const fill = root.querySelector('[data-seq-fill]');
  const nows = [...root.querySelectorAll('[data-seq-now]')];
  const names = [...root.querySelectorAll('[data-seq-name]')];
  if (!viewport || !track || slides.length < 2) return;

  const pad = (n) => String(n).padStart(2, '0');

  /* The field is atmosphere behind the artwork, never a stand-in for it:
     the system's drawings sit in front, untouched. It is left out entirely
     when reduced motion is asked for, and when WebGL is unavailable
     createField returns null and everything below simply skips it. */
  const stage = root.querySelector('[data-seq-stage]');
  const field = reduced ? null : createField(stage, {
    airColor: 0xffffff,
    coreColor: 0x0057ff,
    airAlpha: 0.42,
    coreAlpha: 0.8,
  });
  if (field) {
    root.classList.add('has-field');
    field.fade(1);
  }

  const travelTo = (p) => {
    if (field) field.travel(p * STAGE_GAP * (slides.length - 1));
  };

  /* The circled arrow. Orano advances its slider with one, and it is the
     only way to move the sequence without a wheel or a swipe, so it is a
     real button and it is reachable from the keyboard. `advance` is set by
     whichever mode is running; until then the button does nothing. */
  const next = root.querySelector('[data-seq-next]');
  let advance = null;
  if (next) {
    next.addEventListener('click', () => { if (advance) advance(); });
  }
  const setNextState = (i) => {
    if (next) next.disabled = i >= slides.length - 1;
  };

  /* The chromatic offset opens up while the track is moving and closes
     again once it settles, which is how Orano's own offset behaves. */
  let moveTimer = 0;
  const marking = !reduced;
  const markMoving = () => {
    if (!marking) return;
    root.classList.add('is-moving');
    clearTimeout(moveTimer);
    moveTimer = setTimeout(() => root.classList.remove('is-moving'), 180);
  };

  let active = -1;
  const setActive = (i) => {
    if (i === active) return;
    active = i;
    nows.forEach((el) => { el.textContent = pad(i + 1); });
    names.forEach((el, n) => el.classList.toggle('is-active', n === i));
    if (typeof setNextState === 'function') setNextState(i);
  };

  /* The wipe is driven by what is on screen, not by which slide the rail
     calls active. In the pinned track two slides are visible at once, so
     tying the reveal to the active index alone left the neighbour sitting
     there fully clipped, which reads as a missing drawing. */
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('is-drawn'); io.unobserve(e.target); }
      });
    }, { threshold: 0.5 });
    slides.forEach((s) => io.observe(s));
  } else {
    slides.forEach((s) => s.classList.add('is-drawn'));
  }

  if (reduced) {
    // Native scroller. Mark everything drawn and follow it with the rail.
    slides.forEach((s) => s.classList.add('is-drawn'));
    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const p = max > 0 ? viewport.scrollLeft / max : 0;
      if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
      setActive(Math.round(p * (slides.length - 1)));
    };
    advance = () => {
      const w = viewport.clientWidth;
      viewport.scrollTo({ left: viewport.scrollLeft + w, behavior: 'auto' });
    };
    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return;
  }

  const mm = gsap.matchMedia();

  mm.add('(min-width: 901px)', () => {
    const distance = () => Math.max(0, track.scrollWidth - viewport.clientWidth);

    const tween = gsap.to(track, {
      x: () => -distance(),
      ease: 'none',
    });

    const st = ScrollTrigger.create({
      animation: tween,
      trigger: root,
      start: 'top top',
      end: () => '+=' + (distance() + window.innerHeight * 0.6),
      pin: root.querySelector('[data-seq-pin]'),
      scrub: 0.4,
      invalidateOnRefresh: true,
      anticipatePin: 1,
      onUpdate: (self) => {
        const p = self.progress;
        if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
        setActive(Math.min(slides.length - 1, Math.floor(p * slides.length * 0.999)));
        travelTo(p);
        markMoving();
      },
    });

    // The first drawing should be in place before anyone scrolls.
    setActive(0);
    setNextState(0);

    /* One press moves one stage along the pinned range. */
    advance = () => {
      const span = st.end - st.start;
      const step = span / (slides.length - 1);
      const to = Math.min(st.end, st.start + Math.round((window.scrollY - st.start) / step + 1) * step);
      window.scrollTo({ top: to, behavior: 'smooth' });
    };

    return () => {
      advance = null;
      st.kill(); tween.kill(); gsap.set(track, { clearProps: 'x' });
    };
  });

  mm.add('(max-width: 900px)', () => {
    // Narrow screens keep the native scroller; pinning a short viewport
    // and stealing the scroll is worse than a swipe.
    viewport.style.overflowX = 'auto';
    viewport.style.scrollSnapType = 'x mandatory';

    const onScroll = () => {
      const max = viewport.scrollWidth - viewport.clientWidth;
      const p = max > 0 ? viewport.scrollLeft / max : 0;
      if (fill) fill.style.width = (p * 100).toFixed(2) + '%';
      setActive(Math.round(p * (slides.length - 1)));
      travelTo(p);
      markMoving();
    };

    advance = () => {
      const w = viewport.clientWidth;
      viewport.scrollTo({ left: viewport.scrollLeft + w, behavior: 'smooth' });
    };

    viewport.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      advance = null;
      viewport.removeEventListener('scroll', onScroll);
      viewport.style.overflowX = '';
      viewport.style.scrollSnapType = '';
    };
  });
}
