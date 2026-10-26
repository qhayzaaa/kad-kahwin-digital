const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.join(__dirname, '..');

// Run the complete page script, so an early startup error cannot hide behind
// a passing test of the click handler in isolation.
for (const reduced of [false, true]) {
  test(`page startup and open letter (reduced motion: ${reduced})`, async () => {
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
    const pages = ['cover', 'names', 'invitation', 'details', 'rsvp', 'wishes', 'thanks'].map(id => nodes[id]);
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
    const body = element(); body.classList.add('locked');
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
    const timers = []; const errors = [];
    const context = vm.createContext({
      document, window: {addEventListener() {}}, URLSearchParams, Intl,
      getComputedStyle: () => ({paddingTop: "20px", paddingBottom: "100px"}),
      requestAnimationFrame: fn => { fitFrames.push(fn); return fitFrames.length; }, cancelAnimationFrame() {},
      location: {href: 'file:///index.html', search: ''},
      matchMedia: () => ({matches: reduced}),
      IntersectionObserver: class { constructor(callback) { this.callback = callback; observers.push(this); } observe() {} unobserve() {} },
      localStorage: {getItem: () => null},
      setTimeout: (fn, delay) => timers.push({fn, delay}), setInterval: () => 1, clearInterval() {},
      console: {info() {}, error: error => errors.push(error)},
    });
    vm.runInContext(fs.readFileSync(path.join(root, 'js/config.js'), 'utf8'), context);
    nodes.bgm.play = () => Promise.resolve();
    vm.runInContext(fs.readFileSync(path.join(root, 'js/main.js'), 'utf8'), context);
    await Promise.resolve();
    assert.equal(errors.length, 0);
    fitFrames.at(-1)();
    assert(Math.abs(Number(fittedContent.style.zoom) - 580 / 900) < .001);
    const revealObserver = observers[0];
    revealObserver.callback([{target: sampleReveal, isIntersecting: true, intersectionRatio: .5}]);
    assert.equal(sampleReveal.classList.contains('in'), true);
    revealObserver.callback([{target: sampleReveal, isIntersecting: false, intersectionRatio: 0}]);
    assert.equal(sampleReveal.classList.contains('in'), reduced);
    revealObserver.callback([{target: sampleReveal, isIntersecting: true, intersectionRatio: .5}]);
    assert.equal(sampleReveal.classList.contains('in'), true);
    assert.equal(typeof nodes.envelope.listeners.click, 'function');
    assert(dataNodes.some(n => n.textContent === context.window.WEDDING.groom));
    assert(nodes.names.children.some(n => n.className === 'floral-scene'));
    nodes.envelope.listeners.click(); nodes.envelope.listeners.click();
    assert.equal(body.classList.contains('opening'), true);
    assert.equal(nodes.names.scrolled, true);
    assert.equal(nodes.names.classList.contains('letter-arrived'), true);
    assert.equal(timers.length, 1);
    assert.equal(timers[0].delay, reduced ? 50 : 1500);
    assert.equal(nodes.envelope.attributes['aria-expanded'], 'true');
    timers[0].fn();
    assert.equal(nodes.cover.hidden, true);
    assert.equal(body.classList.contains('opening'), false);
    assert.equal(body.classList.contains('locked'), false);
    assert.equal(nodes.names.scrolled, true);
    assert.equal(nodes.invitationTitle.focused, true);
  });
}

test('family invitation is third and there is no intermediate still card', () => {
  const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
  const pageIds = [...html.matchAll(/<section[^>]*id="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(pageIds.slice(0, 4), ['cover', 'names', 'invitation', 'details']);
  assert(!html.includes('class="letter-peek"'));
  assert(html.includes('id="familyInvitationTitle"'));
  assert(html.includes('For the wedding of'));
  assert(html.includes('formal invitation to follow'));
  assert(fs.existsSync(path.join(root, 'assets/letter-enter.jpg')));
});
