// Paste into the game's Web Inspector console at Home, BEFORE the first tap.
// Read local evidence with ferryAudioReview.sample(). Remove with .remove() or reload.
// This file is deliberately outside the player bundle. No sound is started or recorded.
(() => {
  if (window.ferryAudioReview) return;
  const undos = [], events = [], gains = new WeakMap(), seen = new Set();
  let context, output, attempts = 0;
  const log = (event, data = {}) => {
    events.push({ ms: Math.round(performance.now()), event, ...data });
    if (events.length > 200) events.shift();
  };
  const observeContext = (ctx) => {
    if (seen.has(ctx)) return;
    seen.add(ctx);
    context = ctx;
    const note = () => log('context', { state: ctx.state, time: ctx.currentTime });
    note();
    ctx.addEventListener('statechange', note);
    undos.push(() => ctx.removeEventListener('statechange', note));
  };
  const hook = (prototype, key, wrap) => {
    if (!prototype || typeof prototype[key] !== 'function') return;
    const original = prototype[key], descriptor = Object.getOwnPropertyDescriptor(prototype, key);
    const wrapper = wrap(original);
    Object.defineProperty(prototype, key, { configurable: true, writable: true, value: wrapper });
    undos.push(() => {
      if (prototype[key] !== wrapper) return;
      if (descriptor) Object.defineProperty(prototype, key, descriptor);
      else delete prototype[key];
    });
  };
  hook(window.AudioNode?.prototype, 'connect', (original) => function (...args) {
    const result = original.apply(this, args), target = args[0];
    if (window.AnalyserNode && target instanceof AnalyserNode && this.gain) gains.set(target, this);
    if (window.AnalyserNode && this instanceof AnalyserNode && target === this.context.destination) {
      output = this;
      observeContext(this.context);
    }
    return result;
  });
  hook(window.AudioContext?.prototype, 'resume', (original) => function (...args) {
    observeContext(this);
    const attempt = ++attempts;
    log('resume requested', { attempt, state: this.state });
    try {
      const result = original.apply(this, args);
      result.then(() => log('resume fulfilled', { attempt, state: this.state }),
        (e) => log('resume rejected', { attempt, error: e?.name }));
      return result;
    } catch (e) {
      log('resume threw', { attempt, error: e?.name });
      throw e;
    }
  });
  hook(window.AudioBufferSourceNode?.prototype, 'start', (original) => function (...args) {
    const result = original.apply(this, args);
    if (this.buffer && !this.loop) log('one-shot buffer', { duration: this.buffer.duration, time: this.context.currentTime });
    return result;
  });
  const visible = () => log('document', { visibility: document.visibilityState });
  document.addEventListener('visibilitychange', visible);
  undos.push(() => document.removeEventListener('visibilitychange', visible));
  function snapshot() {
    let preference = 'unreadable', session = null;
    try { preference = localStorage.getItem('last-ferry-muted'); } catch {}
    try {
      const s = navigator.audioSession;
      if (s) session = { type: s.type, state: s.state };
    } catch { session = { inaccessible: true }; }
    return { preference, document: document.visibilityState, webAudio: typeof window.AudioContext,
      prefixedWebAudio: typeof window.webkitAudioContext, audioSession: session,
      contextState: context?.state ?? 'unobserved', contextTime: context?.currentTime ?? null,
      contextsObserved: seen.size, gainBeforeDestinationAnalyser: gains.get(output)?.gain.value ?? null,
      resumeAttempts: attempts, events: events.slice() };
  }
  async function sample(ms = 1000) {
    const before = snapshot(), deadline = performance.now() + Math.max(100, Math.min(5000, ms));
    let frames = 0, peak = 0, squares = 0, samples = 0;
    const buffer = new Float32Array(output?.fftSize ?? 1024);
    do {
      if (output && context.state === 'running') {
        output.getFloatTimeDomainData(buffer);
        for (const n of buffer) { squares += n * n; peak = Math.max(peak, Math.abs(n)); }
        samples += buffer.length;
        frames++;
      }
      await new Promise(resolve => setTimeout(resolve, 50));
    } while (performance.now() < deadline);
    return { before, after: snapshot(), masterWindows: frames, peak: samples ? peak : null,
      rms: samples ? Math.sqrt(squares / samples) : null };
  }
  window.ferryAudioReview = { snapshot, sample, remove() {
    for (const undo of undos.reverse()) undo();
    delete window.ferryAudioReview;
  } };
})();
