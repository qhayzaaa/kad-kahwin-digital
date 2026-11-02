/* Reveal each original video line independently without changing the font or layout. */
(() => {
  'use strict';
  const groups = [{"name":"opening","slices":[{"top":0,"bottom":66.7901,"delay":800},{"top":33.2099,"bottom":37.9321,"delay":1350},{"top":62.0679,"bottom":0,"delay":1900}]},{"name":"marriage","slices":[{"top":0,"bottom":79.0923,"delay":2800},{"top":20.9077,"bottom":64.4196,"delay":3350},{"top":35.5804,"bottom":50.7589,"delay":3900},{"top":49.2411,"bottom":36.3393,"delay":4450},{"top":63.6607,"bottom":22.4256,"delay":5000},{"top":77.5744,"bottom":0,"delay":5550}]},{"name":"hope","slices":[{"top":0,"bottom":49.1827,"delay":6600},{"top":50.8173,"bottom":0,"delay":7150}]},{"name":"ending","slices":[{"top":0,"bottom":50.9444,"delay":8200},{"top":49.0556,"bottom":0,"delay":8750}]}];
  groups.forEach(({name, slices}) => {
    const paragraph = document.querySelector('#thanks .video-prayer-' + name);
    if (!paragraph) return;
    slices.forEach(slice => {
      const line = document.createElement('span');
      line.className = 'prayer-reveal-line';
      line.setAttribute('aria-hidden', 'true');
      line.style.setProperty('--line-clip-top', slice.top + '%');
      line.style.setProperty('--line-clip-bottom', slice.bottom + '%');
      line.style.setProperty('--line-delay', slice.delay + 'ms');
      paragraph.append(line);
    });
    paragraph.setAttribute('data-prayer-lines', String(slices.length));
  });
})();
