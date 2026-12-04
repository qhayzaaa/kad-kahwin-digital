const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');

// Run the complete page script, so an early startup error cannot hide behind
// a passing test of the click handler in isolation.
for (const reduced of [false, true]) for (const blocked of [false, true]) {
  test(`page startup and music (reduced motion: ${reduced}, autoplay blocked: ${blocked})`, async () => {
    function element(id = '') {
      const values = new Set();
      return {
        id, children: [], dataset: {}, listeners: {}, attributes: {},
        classList: { add: x => values.add(x), remove: x => values.delete(x), contains: x => values.has(x), toggle: (x, on) => on ? values.add(x) : values.delete(x) },
        style: { setProperty() {} },
        setAttribute(k, v) { this.attributes[k] = v; },
        addEventListener(k, fn) { this.listeners[k] = fn; },
        append(...items) { this.children.push(...items); },
        prepend(item) { this.children.unshift(item); },
        replaceChildren(...items) { this.children = items; },
        scrollIntoView() { this.scrolled = true; },
        focus() { this.focused = true; },
      };
    }
    const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
    const nodes = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m => [m[1], element(m[1])]));
    const pages = ['invitation', 'names', 'details', 'rsvp', 'wishes', 'thanks'].map(id => nodes[id]);
    const dataNodes = [...html.matchAll(/data-k="([^"]+)"/g)].map(m => Object.assign(element(), {dataset: {k: m[1]}}));
    const countdown = ['d','h','m','s'].map(cd => Object.assign(element(), {dataset: {cd}}));
    const particles = element();
    const fittedContent = element();
    fittedContent.parentElement = nodes.details;
    fittedContent.offsetHeight = 900;
    nodes.details.clientHeight = 700;
    const fitFrames = [];
    const sampleReveal = element();
    const observers = [];
    const body = element();
    const document = {
      body, createElement: () => element(), getElementById: id => nodes[id],
      querySelector(selector) { return selector === '#names .particles' ? particles : this.querySelectorAll(selector)[0] || null; },
      querySelectorAll(selector) {
        if (selector === '.page') return pages;
        if (selector === '.page-content') return [fittedContent];
        if (selector === '[data-k]') return dataNodes;
        if (selector === '[data-cd]') return countdown;
        if (selector === '.reveal') return [sampleReveal];
        if (selector.startsWith('#')) return nodes[selector.slice(1)] ? [nodes[selector.slice(1)]] : [];
        return [];
      },
    };
    const timers = []; const errors = []; const windowEvents = {};
    const context = vm.createContext({
      document, window: {addEventListener(type, callback) { windowEvents[type] = callback; }, removeEventListener() {}}, URLSearchParams, Intl,
      getComputedStyle: () => ({paddingTop: "20px", paddingBottom: "100px"}),
      requestAnimationFrame: fn => { fitFrames.push(fn); return fitFrames.length; }, cancelAnimationFrame() {},
      location: {href: 'file:///index.html', search: ''},
      matchMedia: () => ({matches: reduced}),
      IntersectionObserver: class { constructor(callback) { this.callback = callback; observers.push(this); } observe() {} unobserve() {} },
      localStorage: {getItem: () => null},
      setTimeout: (fn, delay) => timers.push({fn, delay}), setInterval: () => 1, clearInterval() {}, clearTimeout() {},
      console: {info() {}, error: error => errors.push(error)},
    });
    vm.runInContext(fs.readFileSync(path.join(root, 'js/config.js'), 'utf8'), context);
    let playCalls = 0;
    nodes.bgm.play = () => {
      playCalls++;
      return blocked && playCalls === 1
        ? Promise.reject(Object.assign(new Error('Gesture required'), {name: 'NotAllowedError'}))
        : Promise.resolve();
    };
    vm.runInContext(fs.readFileSync(path.join(root, 'js/main.js'), 'utf8'), context);
    assert.equal(playCalls, 0, 'Wait for BUKA before playing the song');
    assert.equal(nodes.bgm.autoplay, false);
    nodes.introOpen.listeners.click();
    timers.find(timer => timer.delay === (reduced ? 0 : 1200)).fn();
    assert.equal(nodes.intro.hidden, true);
    assert.equal(nodes.cardContent.inert, false);
    await Promise.resolve();
    await Promise.resolve();
    assert.equal(errors.length, 0);
    assert.equal(playCalls, 1);
    assert.equal(nodes.bgm.autoplay, true);
    assert.equal(nodes.bgm.preload, "auto");
    assert.equal(nodes.bgm.muted, false);
    assert.equal(nodes.bgm.volume, 1);
    assert.match(html, /<audio[^>]+src="assets\/music\.mp3"/);
    assert.equal(nodes.musicPrompt.hidden, !blocked);
    if (blocked) {
      nodes.bgm.paused = true;
      nodes.bgm.listeners.loadeddata();
      await Promise.resolve();
      await Promise.resolve();
      assert.equal(playCalls, 2);
      assert.equal(nodes.musicPrompt.hidden, true);
      assert.equal(nodes.musicBtn.attributes['aria-pressed'], 'true');
      windowEvents.click({});
      windowEvents.pageshow({persisted: true});
      nodes.bgm.listeners.loadeddata();
      assert.equal(playCalls, 2);
    }
    fitFrames.at(-1)();
    assert(Math.abs(Number(fittedContent.style.zoom) - 580 / 900) < .001);
    const revealObserver = observers[0];
    revealObserver.callback([{target: sampleReveal, isIntersecting: true, intersectionRatio: .5}]);
    assert.equal(sampleReveal.classList.contains('in'), true);
    revealObserver.callback([{target: sampleReveal, isIntersecting: false, intersectionRatio: 0}]);
    assert.equal(sampleReveal.classList.contains('in'), true);
    revealObserver.callback([{target: sampleReveal, isIntersecting: true, intersectionRatio: .5}]);
    assert.equal(sampleReveal.classList.contains('in'), true);
    const scenery = observers[1];
    scenery.callback([{target: nodes.invitation, isIntersecting: true}]);
    assert.equal(nodes.invitation.classList.contains('text-entered'), true);
    scenery.callback([{target: nodes.invitation, isIntersecting: false}]);
    assert.equal(nodes.invitation.classList.contains('text-entered'), true);
    assert.equal(nodes.invitation.classList.contains('in-view'), false);
    assert.equal(nodes.envelope, undefined);
    assert.equal(nodes.cover, undefined);
    assert(document.title.includes(context.window.WEDDING.groom));
    assert(dataNodes.some(n => n.dataset.k === 'dateLong' && n.textContent));
    assert(nodes.names.children.some(n => n.className === 'floral-scene'));
    assert.equal(body.classList.contains('locked'), false);
    assert.equal(timers.length, 1, 'Only the intro completion timer is scheduled');
    assert.equal(body.classList.contains('navigation-visible'), false);
    windowEvents.scroll();
    assert.equal(body.classList.contains('navigation-visible'), true);
    assert.equal(timers.at(-1).delay, 2200);
    timers.at(-1).fn();
    assert.equal(body.classList.contains('navigation-visible'), false);
    for (const page of pages) {
      assert(!page.children.some(child => String(child.className).startsWith('bird ')));
    }
  });
}

test('white floral intro opens the existing invitation and family welcome', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const pageIds = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(pageIds, ['invitation', 'names', 'details', 'rsvp', 'wishes', 'thanks']);
  assert(!html.includes('class="letter-peek"'));
  assert(html.includes('<body class="ivory-invitation intro-pending">'));
  assert(html.includes('id="introOpen"'));
  assert(html.includes('css/intro.css'));
  assert(html.includes('css/ivory-embossed.css'));
  assert(!html.includes('id="cover"'));
  assert(!html.includes('id="envelope"'));
  assert(html.indexOf('class="visual-filters"') > html.indexOf('<body'));
  assert(!html.includes('$1'));
  assert(html.includes('id="familyInvitationTitle"'));
  assert(html.includes('>IJAB &amp; QABUL</p>'));
  assert(html.includes('data-cover-value="dan">dan</p>'));
  assert(html.includes('video-cover-alia'));
  assert(html.includes('video-cover-nasser'));
  assert(html.includes('video-cover-date'));




  assert(html.includes('css/video-cover-fonts.css'));
  assert(html.includes('css/video-family-fonts.css'));
  assert(html.includes(">Rabia'tul Adawiyah</h1>"));
  assert(html.includes('>Mohamad Azim</p>'));
  assert(html.includes('Khairul Azwan Mokhthar<br>&amp;<br>Rawiyah Rettuwey'));
  assert(!html.includes('video-family-venue'));
  assert(!html.includes('video-family-qr'));
  assert(html.includes('css/family-clear-fonts.css'));
  assert(html.includes('css/video-prayer-fonts.css'));
  assert(html.includes('dan zuriat yang soleh dan solehah.'));
  assert(html.includes('Ya Rabbal ‘Alamin'));
  assert(!html.includes('CONTACT (XXXXXXX)'));

  assert(fs.existsSync(path.join(root, 'assets/letter-enter.jpg')));
});
