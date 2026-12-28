import { shapes } from './shapes';

const vert = `
attribute vec3 a, b; attribute vec4 r; attribute float far;
uniform float mixed, time, aspect, unit, calm, burst, turned, push, lit, wave;
uniform vec4 pa, pb; uniform vec2 mouse, hit, lean; uniform float spinA, spinB;
uniform vec3 c0, c1, c2, back, hot; varying vec3 tint;
vec3 turn(vec3 p, float y, float x) {
  p.xz = mat2(cos(y), -sin(y), sin(y), cos(y)) * p.xz;
  p.yz = mat2(cos(x), -sin(x), sin(x), cos(x)) * p.yz; return p;
}
vec3 place(vec3 p, vec4 at, float spin) {
  float sway = calm > .5 ? .25 * step(.9, at.w) : sin(time * .55) * .16 + lean.x * .3 + spin * turned;
  p = turn(p, spin > 0. ? sway : sway * at.w, calm > .5 ? 0. : -lean.y * .2 * at.w);
  float near = 1. / (1.25 - p.z * .3 * at.w);
  return vec3(p.xy * at.z * near * 1.25 + at.xy, near);
}
void main() {
  float e = smoothstep(r.x * .5, r.x * .5 + .5, mixed);
  vec3 p = mix(place(a, pa, spinA), place(b, pb, spinB), e);
  float loose = sin(e * 3.14159);
  p.xy += loose * (r.yz - .5) * 1.1 + loose * .12 * vec2(sin(time + r.w * 40.), cos(time * 1.2 + r.w * 30.));
  if (calm < .5) p.xy += .004 * vec2(sin(time * 1.7 + r.w * 60.), cos(time * 1.4 + r.z * 60.));
  vec2 d = p.xy - mouse * vec2(aspect, 1.); float l = length(d) + .0001;
  p.xy += d / l * smoothstep(.34, 0., l) * .16 * push;
  vec2 h = p.xy - hit; float k = length(h) + .0001;
  p.xy += h / k * exp(-pow((k - burst * 2.2) * 5., 2.)) * .3 * (1. - burst) * push;
  gl_Position = vec4(p.x / aspect, p.y, 0., 1.);
  gl_PointSize = unit * (1.5 + r.w * 2.1) * p.z * 1.25;
  tint = r.y < .62 ? c0 : r.y < .84 ? c1 : c2;
  // A question spreading through the graph: a pulse runs out, the closest links stay lit
  float glow = max(smoothstep(1.15, 1., far) * step(far, wave), exp(-pow((far - wave) * 2.6, 2.)));
  tint = mix(tint, mix(mix(tint, back, .72), hot, glow), lit);
  gl_PointSize *= 1. + glow * lit * .55;
}`;
const frag = `precision mediump float; varying vec3 tint;
void main() { vec2 q = gl_PointCoord - .5; float d = dot(q, q); if (d > .25) discard; gl_FragColor = vec4(tint, 1.); }`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255);
const blend = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
const ease = (t) => t * t * (3 - 2 * t);

// scenes(): [{ shape, colors: [background, three point colours], top }] in page order, top in pixels
// greeting: words to show before the first shape
export function startPoints(canvas, stage, scenes, { greeting = '' } = {}) {
  const gl = canvas.getContext('webgl', { antialias: false, alpha: true });
  if (!gl) return null;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vert], [gl.FRAGMENT_SHADER, frag]]) {
    const s = gl.createShader(type);
    gl.shaderSource(s, code); gl.compileShader(s); gl.attachShader(program, s);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const small = window.innerWidth < 700;
  const count = small ? 12000 : 26000;
  const u = new Proxy({}, { get: (all, name) => (name in all ? all[name] : (all[name] = gl.getUniformLocation(program, name))) });
  const made = {}, extra = {}, boxes = {};
  const buffer = (name) => {
    const key = (name === 'name' || name === 'greeting') && canvas.clientWidth < canvas.clientHeight ? `${name}-narrow` : name;
    if (!made[key]) {
      made[key] = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, made[key]);
      const shape = shapes[name](count, key !== name, { greeting });
      gl.bufferData(gl.ARRAY_BUFFER, shape, gl.STATIC_DRAW);
      if (shape.graph) extra[name] = shape.graph;
      if (shape.box) boxes[key] = shape.box;
    }
    if (boxes[key]) extra[name] = boxes[key];
    return made[key];
  };
  const attribute = (name, data, size) => {
    const at = gl.getAttribLocation(program, name);
    gl.bindBuffer(gl.ARRAY_BUFFER, data);
    gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, size, gl.FLOAT, false, 0, 0);
  };
  const dice = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, dice);
  gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from({ length: count * 4 }, Math.random), gl.STATIC_DRAW);
  attribute('r', dice, 4);
  const distance = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, distance);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(count), gl.DYNAMIC_DRAW);
  attribute('far', distance, 1);

  // UBS: which dot is lit, and how far everything else is from it
  let picked = -1, pickedAt = 0, touchedAt = -9999, lit = 0, turned = 0, before = 0;
  const pick = (graph, node, now) => {
    if (node === picked) return;
    picked = node; pickedAt = now;
    const { nodes, edges, on } = graph;
    const steps = nodes.map(() => 99);
    steps[node] = 0;
    for (let line = [node]; line.length;) {
      const next = [];
      for (const [a, b] of edges) for (const [p, q] of [[a, b], [b, a]]) if (line.includes(p) && steps[q] === 99) { steps[q] = steps[p] + 1; next.push(q); }
      line = next;
    }
    const far = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const a = steps[on[i * 3]], b = steps[on[i * 3 + 1]], t = on[i * 3 + 2];
      far[i] = a === b && t ? a + 0.5 : a + (b - a) * t;
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, distance);
    gl.bufferData(gl.ARRAY_BUFFER, far, gl.DYNAMIC_DRAW);
  };

  // Where a shape sits: x, y, size, how much it turns
  const spot = (shape) => {
    const wide = canvas.clientWidth / canvas.clientHeight, tall = wide < 1;
    if (shape === 'scatter') return [0, 0, 1, 1];
    if (shape === 'greeting') { const [long, lines] = extra.greeting; return [0, tall ? 0.42 : 0.3, Math.min(tall ? 0.13 * lines : 0.36, (wide * 0.92) / long), 0.5]; }
    if (shape === 'name') return tall ? [0, 0.42, wide * 0.5, 0.5] : [0, 0.3, Math.min(0.32, wide * 0.17), 0.5];
    const size = { patents: 0.62, agent: 0.6, studio: 0.6, runtime: 0.62 }[shape] ?? 0.66;
    if (tall && shape === 'runtime') return [0, 0.45, Math.min(0.36, wide * 0.68), 1];
    return tall ? [0, 0.42, Math.min(size * 0.62, wide * 0.72), 1] : [wide * 0.47, 0, Math.min(size, wide * 0.4), 1];
  };
  const spins = { ubs: 1, research: 1 };

  const mouse = [9, 9], aim = [9, 9];
  let tap = null, hit = [0, 0], hitAt = -9, frame = 0, visible = false, born = 0;
  const point = (e) => {
    const box = canvas.getBoundingClientRect();
    return [((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2];
  };
  const onMove = (e) => { if (e.pointerType !== 'touch') { const p = point(e); if (aim[0] === 9) mouse.splice(0, 2, ...p); aim.splice(0, 2, ...p); } };
  const onDown = (e) => { const p = point(e); hit = [p[0] * (canvas.clientWidth / canvas.clientHeight), p[1]]; hitAt = performance.now(); if (e.pointerType === 'touch') tap = p; };

  const draw = (now) => {
    born ||= now;
    const w = canvas.clientWidth, h = canvas.clientHeight, dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) { canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr); gl.viewport(0, 0, canvas.width, canvas.height); }
    const all = scenes(), y = window.scrollY;
    let i = 0;
    while (i < all.length - 1 && y >= all[i + 1].top) i++;
    const here = all[i], next = all[i + 1] ?? here;
    const along = next === here ? 0 : (y - here.top) / (next.top - here.top);
    let t = Math.min(1, Math.max(0, (along - 0.22) / 0.62)), from = here.shape, to = next.shape;
    if (calm) t = Math.round(t);
    const intro = calm ? 1 : Math.min(1, (now - born) / 2200);
    const mood = ease(t);
    if (greeting && !calm && i === 0 && t === 0 && now - born < 5500) {
      // Hello first, then the name. Scrolling cuts the hello short
      if (y > h * 0.04 && now - born > 2200 && now - born < 3900) born = now - 3900;
      const age = now - born;
      if (age < 2200) { from = 'scatter'; to = 'greeting'; t = 1 - (1 - intro) ** 2; }
      else { from = 'greeting'; to = here.shape; t = Math.max(0, (age - 3900) / 1600); }
    } else if (i === 0 && t === 0 && intro < 1) { from = 'scatter'; to = here.shape; t = 1 - (1 - intro) ** 2; }

    // Whichever scene has fully arrived is the one that can be played with
    const settled = t === 0 ? here.shape : t === 1 ? next.shape : '';

    const colors = here.colors.map((c, k) => blend(rgb(c), rgb(next.colors[k]), mood));
    stage.style.backgroundColor = `rgb(${colors[0].map((v) => Math.round(v * 255)).join()})`;
    if (aim[0] !== 9) for (const k of [0, 1]) mouse[k] += (aim[k] - mouse[k]) * 0.12;

    attribute('a', buffer(from), 3); attribute('b', buffer(to), 3);
    const gone = Math.min(50, now - (before || now)) / 1000;
    before = now;
    const lean = mouse[0] === 9 ? [0, 0] : mouse, graph = settled === 'ubs' && extra.ubs;
    let byHand = false;
    if (graph) {
      // The same turn and depth as place() in the shader, to know where each dot is on screen
      const at = spot('ubs'), wide = w / h, aimAt = tap ?? (aim[0] === 9 ? null : aim);
      const s = calm ? 0.25 : Math.sin(((now - born) / 1000) * 0.55) * 0.16 + lean[0] * 0.3 + turned, v = calm ? 0 : -lean[1] * 0.2;
      const where = graph.nodes.map(([x, y, z]) => {
        const x1 = Math.cos(s) * x + Math.sin(s) * z, z1 = -Math.sin(s) * x + Math.cos(s) * z;
        const near = 1.25 / (1.25 - (-Math.sin(v) * y + Math.cos(v) * z1) * 0.3);
        return [x1 * at[2] * near + at[0], (Math.cos(v) * y + Math.sin(v) * z1) * at[2] * near + at[1], near];
      });
      if (aimAt) {
        const [best, gap] = where.reduce((b, [x, y, near], k) => { const d = Math.hypot(x - aimAt[0] * wide, y - aimAt[1]) - near * 0.02; return d < b[1] ? [k, d] : b; }, [-1, 9]);
        if (gap < (tap ? 0.14 : 0.1)) { pick(graph, best, now); touchedAt = now; }
        byHand = !tap && gap < 0.1;
        tap = null;
      }
      // Left alone, it asks its own question every few seconds
      if (!calm && now - touchedAt > 3500 && now - pickedAt > 3500) pick(graph, (Math.max(0, picked) + 13) % 34, now);
    } else tap = null;
    lit += ((graph && picked >= 0 ? 1 : 0) - lit) * (calm ? 1 : 0.14);
    turned += gone * (byHand ? 0.03 : 0.28);
    gl.uniform1f(u.turned, turned); gl.uniform1f(u.push, calm || graph ? 0 : 1);
    gl.uniform1f(u.lit, lit); gl.uniform1f(u.wave, calm ? 99 : (now - pickedAt) / 260);
    gl.uniform3fv(u.back, colors[0]); gl.uniform3fv(u.hot, rgb('#e23d12'));
    gl.uniform1f(u.mixed, t); gl.uniform1f(u.time, calm ? 0 : (now - born) / 1000);
    gl.uniform1f(u.aspect, w / h); gl.uniform1f(u.unit, dpr * Math.max(0.85, Math.min(1.5, h / 850)));
    gl.uniform1f(u.calm, calm ? 1 : 0); gl.uniform1f(u.burst, calm ? 1 : Math.min(1, (now - hitAt) / 1100));
    gl.uniform4fv(u.pa, spot(from)); gl.uniform4fv(u.pb, spot(to));
    gl.uniform1f(u.spinA, spins[from] ?? 0); gl.uniform1f(u.spinB, spins[to] ?? 0);
    gl.uniform2fv(u.mouse, mouse); gl.uniform2fv(u.lean, lean); gl.uniform2fv(u.hit, hit);
    gl.uniform3fv(u.c0, colors[1]); gl.uniform3fv(u.c1, colors[2]); gl.uniform3fv(u.c2, colors[3]);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.POINTS, 0, count);
    if (visible) frame = requestAnimationFrame(draw);
  };

  const watch = new IntersectionObserver(([e]) => {
    cancelAnimationFrame(frame);
    visible = e.isIntersecting;
    if (visible) frame = requestAnimationFrame(draw);
  });
  watch.observe(canvas);
  window.addEventListener('pointermove', onMove, { passive: true });
  const parent = stage.parentElement;
  parent.addEventListener('pointerdown', onDown, { passive: true });
  return () => {
    watch.disconnect(); cancelAnimationFrame(frame);
    window.removeEventListener('pointermove', onMove);
    parent.removeEventListener('pointerdown', onDown);
  };
}
