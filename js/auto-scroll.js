(() => {
  'use strict';
  // One guided pass; any guest interaction takes over immediately.
  window.createWeddingAutoScroll = ({ pages, onMove = () => {}, reducedMotion, disabled = false }) => {
    const sections = Array.from(pages).filter(page => !page.hidden);
    const readingTime = { invitation: 10000, names: 18000, details: 20000, rsvp: 30000 };
    let started = false, running = false, paused = false, phase = 'idle';
    let sectionIndex = 0, sectionOffset = 0, timer = 0, frame = 0, deadline = 0, remaining = 0, anchorY = 0;
    const now = () => performance.now();
    const usableHeight = () => Math.max(180, window.innerHeight - 96);
    const maximumScroll = () => Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    const page = () => sections[sectionIndex];
    const maximumOffset = section => Math.max(0, section.getBoundingClientRect().height - usableHeight());
    const targetY = () => Math.min(maximumScroll(), Math.max(0,
      page().getBoundingClientRect().top + window.scrollY + Math.min(sectionOffset, maximumOffset(page()))));
    const readingDelay = () => {
      const parts = 1 + Math.ceil(maximumOffset(page()) / (usableHeight() * .8));
      return Math.max(6000, (readingTime[page().id] || 12000) / parts);
    };
    const clearWork = () => { clearTimeout(timer); cancelAnimationFrame(frame); timer = frame = 0; };
    const stop = () => { running = false; paused = false; phase = 'idle'; clearWork(); };
    const hasInteractiveFocus = () => document.activeElement?.closest('input,select,textarea,button,a,[contenteditable="true"]') || document.querySelector('#rsvpPopup:not([hidden])');
    const wait = (delay = readingDelay()) => {
      clearWork(); phase = 'waiting'; anchorY = window.scrollY; remaining = delay;
      if (document.hidden) { paused = true; return; }
      deadline = now() + delay; timer = setTimeout(advance, delay);
    };
    const move = () => {
      clearWork(); phase = 'moving';
      if (document.hidden) { paused = true; return; }
      const from = window.scrollY, distance = targetY() - from;
      if (Math.abs(distance) < 1) {
        if (window.scrollY >= maximumScroll() - 2 || sectionIndex === sections.length - 1) stop();
        else wait();
        return;
      }
      const duration = Math.min(1800, Math.max(1100, Math.abs(distance) * 2)), begun = now();
      onMove();
      const tick = timestamp => {
        if (!running || paused) return;
        const progress = Math.min(1, Math.max(0, (timestamp - begun) / duration));
        const ease = progress < .5 ? 4 * progress ** 3 : 1 - (-2 * progress + 2) ** 3 / 2;
        window.scrollTo({ top: from + (targetY() - from) * ease, behavior: 'instant' });
        if (progress < 1) frame = requestAnimationFrame(tick);
        else {
          anchorY = window.scrollY; onMove();
          if (sectionIndex === sections.length - 1 || window.scrollY >= maximumScroll() - 2) stop();
          else wait();
        }
      };
      frame = requestAnimationFrame(tick);
    };
    function advance() {
      if (!running || paused) return;
      if (document.hidden) { pause(); return; }
      if (hasInteractiveFocus() || reducedMotion.matches) { stop(); return; }
      const lastOffset = maximumOffset(page());
      if (lastOffset - sectionOffset > 2) sectionOffset = Math.min(lastOffset, sectionOffset + usableHeight() * .8);
      else if (sectionIndex < sections.length - 1) { sectionIndex += 1; sectionOffset = 0; }
      else { stop(); return; }
      move();
    }
    function pause() {
      if (!running || paused) return;
      if (phase === 'waiting') remaining = Math.max(0, deadline - now());
      paused = true; clearWork();
    }
    const resume = () => {
      if (!running || !paused || document.hidden) return;
      paused = false;
      if (phase === 'moving') move();
      else if (phase === 'waiting') wait(Math.max(3000, remaining));
    };
    const start = () => {
      if (started || disabled || reducedMotion.matches || sections.length < 2 || maximumScroll() < 1) return;
      started = running = true; phase = 'preparing';
      (document.fonts?.ready || Promise.resolve()).then(() => { if (running) wait(); });
    };
    ['pointerdown', 'touchstart', 'wheel'].forEach(type => window.addEventListener(type, stop, { capture: true, passive: true }));
    document.addEventListener('click', stop, true);
    document.addEventListener('keydown', event => { if (!['Shift', 'Control', 'Alt', 'Meta', 'CapsLock'].includes(event.key)) stop(); }, true);
    document.addEventListener('focusin', event => { if (event.target.closest('input,select,textarea,button,a,[contenteditable="true"]')) stop(); }, true);
    document.addEventListener('input', stop, true);
    document.addEventListener('change', stop, true);
    window.addEventListener('hashchange', stop);
    window.addEventListener('scroll', () => {
      if (running && !paused && phase === 'waiting' && Math.abs(window.scrollY - anchorY) > 3) stop();
    }, { passive: true });
    document.addEventListener('visibilitychange', () => document.hidden ? pause() : resume());
    window.addEventListener('pagehide', pause);
    window.addEventListener('pageshow', resume);
    reducedMotion.addEventListener?.('change', event => { if (event.matches) stop(); });
    return { start, stop };
  };
})();