/* TRAI Portal Sound 1.0 — original procedural sound, no network or storage. */
(function (root) {
  "use strict";
  const recipes = {
    latch: [
      0.235,
      [
        [0.004, 0.14, 360, 0.07, 0.55],
        [0.052, 0.065, 522, 0.087, 0.35],
      ],
    ],
    departure: [
      0.345,
      [
        [0.004, 0.16, 283, 0.085, 0.65],
        [0.073, 0.09, 425, 0.115, 0.4],
        [0.118, 0.041, 567, 0.095, 0.19],
      ],
    ],
    arrival: [
      0.395,
      [
        [0.005, 0.14, 230, 0.064, 0.8],
        [0.052, 0.09, 346, 0.122, 0.38],
        [0.092, 0.064, 517, 0.125, 0.24],
      ],
    ],
  };
  function render(name, sampleRate) {
    if (!Object.hasOwn(recipes, name)) return null;
    const [length, voices] = recipes[name];
    const samples = new Float32Array(Math.ceil(length * sampleRate));
    let state = 109273,
      wood = 0,
      air = 0;
    for (let i = 0; i < samples.length; i++) {
      const t = i / sampleRate;
      state = (Math.imul(state, 1664525) + 1013904223) >>> 0;
      const noise = state / 2147483648 - 1;
      wood += (noise - wood) * 0.085;
      air += (noise - air) * 0.29;
      let mix = 0;
      for (const [offset, weight, pitch, life, grit] of voices) {
        const dt = t - offset;
        if (dt < 0) continue;
        const attack = Math.min(1, dt / 0.006);
        const env = attack * attack * Math.exp((-5 * dt) / life);
        const grain =
          (0.46 * wood + 0.24 * (air - wood)) * grit * Math.exp(-34 * dt);
        const phase =
          2 * Math.PI * (pitch * dt + (7.8 * (1 - Math.exp(-52 * dt))) / 52);
        mix +=
          weight *
          (env *
            (0.63 * Math.sin(phase) +
              0.23 * Math.sin(phase * 1.47) +
              0.1 * Math.sin(phase * 2.16)) +
            attack * grain);
      }
      samples[i] = mix * Math.min(1, (length - t) / 0.022) * 0.86;
    }
    return samples;
  }
  if (typeof module === "object" && module.exports) {
    module.exports = { render };
    return;
  }
  let context,
    enabled = false,
    gain,
    lastEvent = new WeakSet(),
    source,
    requested = -Infinity,
    generation = 0;
  const trusted = e =>
    e instanceof root.Event &&
    e.isTrusted &&
    e.eventPhase !== 0 &&
    e.type === "click" &&
    e.button === 0 &&
    (root.navigator.userActivation?.isActive ?? true);
  const seen = e => lastEvent.has(e);
  const active = () => enabled && context?.state === "running";
  function hush() {
    if (source) {
      try {
        source.stop();
      } catch {}
      source = null;
    }
  }
  function mute() {
    enabled = false;
    generation++;
    hush();
  }
  async function enable(e) {
    if (!trusted(e) || seen(e)) return false;
    lastEvent.add(e);
    const version = ++generation;
    const Audio = root.AudioContext || root.webkitAudioContext;
    if (!Audio || root.document.visibilityState === "hidden") return false;
    try {
      if (!context || context.state === "closed") {
        context = new Audio();
        gain = context.createGain();
        gain.gain.value = 0.52;
        gain.connect(context.destination);
      }
      if (context.state !== "running") await context.resume();
      if (version !== generation || root.document.visibilityState === "hidden")
        return false;
      return (enabled = context.state === "running");
    } catch {
      return false;
    }
  }
  function play(e, name) {
    if (
      !active() ||
      !trusted(e) ||
      seen(e) ||
      root.document.visibilityState === "hidden" ||
      !Object.hasOwn(recipes, name)
    )
      return false;
    if (root.performance.now() - requested < 450) return false;
    lastEvent.add(e);
    try {
      const data = render(name, context.sampleRate);
      const buffer = context.createBuffer(1, data.length, context.sampleRate);
      buffer.copyToChannel(data, 0);
      hush();
      source = context.createBufferSource();
      source.buffer = buffer;
      source.connect(gain);
      source.onended = () => {
        if (source?.buffer === buffer) source = null;
      };
      source.start();
      requested = root.performance.now();
      return true;
    } catch {
      return false;
    }
  }
  root.addEventListener("pagehide", mute);
  root.document.addEventListener("visibilitychange", () => {
    if (root.document.visibilityState === "hidden") hush();
  });
  root.TRAIPortalSFX = Object.freeze({ enable, play, mute, isEnabled: active });
})(typeof window === "undefined" ? globalThis : window);
