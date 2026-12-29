// Small maths helpers: seeded random numbers, easing, colour mixing, off-screen canvases.
(() => {
  const clamp = (v, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v)), lerp = (a, b, u) => a + (b - a) * u;
  // Park-Miller generator: the same seed always gives the same sequence, so every frame can be redrawn exactly
  const rng = (seed = 1) => {
    let s = (Math.abs(Math.floor(seed * 7919)) + 12345) % 2147483647 || 1;
    const next = () => (s = s * 48271 % 2147483647) / 2147483647; next(); next();
    next.int = (lo, hi) => lo + Math.floor(next() * (hi - lo + 1));
    next.gauss = () => (next() + next() + next() + next() + next() + next() - 3) * 1.42;
    return next;
  };
  const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
  window.H = {
    clamp, lerp, rng,
    smooth: (a, b, t) => { const u = clamp((t - a) / (b - a)); return u * u * (3 - 2 * u); },
    ease: { out: (u) => 1 - (1 - u) ** 3, inOut: (u) => u * u * u * (u * (6 * u - 15) + 10), back: (u) => 1 + 2.4 * (u - 1) ** 3 + 1.4 * (u - 1) ** 2 },
    // smooth wobble in -1..1 along x; k picks an independent line
    wave: (x, k = 0) => (Math.sin(x * 1.31 + k * 2.17) + Math.sin(x * 2.73 + k * 5.03) * .55 + Math.sin(x * 5.91 + k * 1.37) * .3) / 1.85,
    mix: (a, b, u) => { const p = hex(a), q = hex(b); return p.map((v, i) => Math.round(lerp(v, q[i], clamp(u)))); },
    rgba: (c, a = 1) => `rgba(${c.join(',')},${a})`,
    layer: (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; },
  };
})();
