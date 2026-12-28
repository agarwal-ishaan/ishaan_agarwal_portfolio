// Each shape is a list of x, y, z points, roughly between -1 and 1
const rand = (n = 1) => (Math.random() - 0.5) * 2 * n;
const bell = () => (Math.random() + Math.random() + Math.random() + Math.random() - 2) / 2;

function fill(count, make) {
  const out = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) out.set(make(i), i * 3);
  return out;
}

// Draw something flat, then scatter the points over the ink
function drawn(count, w, h, paint, depth = 0.05) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.fillStyle = g.strokeStyle = '#000'; g.lineCap = g.lineJoin = 'round';
  paint(g, w, h);
  const { data } = g.getImageData(0, 0, w, h);
  const ink = [];
  for (let i = 3; i < data.length; i += 4) if (data[i] > 120) ink.push((i - 3) / 4);
  const s = 2 / h;
  return fill(count, () => {
    const at = ink[Math.floor(Math.random() * ink.length)] ?? 0;
    return [((at % w) + Math.random() - w / 2) * s, -(Math.floor(at / w) + Math.random() - h / 2) * s, rand(depth)];
  });
}

const face = (px) => `800 ${px}px "Bricolage Grotesque", system-ui, sans-serif`;

export const shapes = {
  scatter: (n) => fill(n, () => [rand(3), rand(2), rand(1.5)]),

  name: (n, narrow) => narrow
    ? drawn(n, 900, 460, (g) => { g.font = face(235); g.textAlign = 'center'; g.fillText('Ishaan', 450, 190); g.fillText('Agarwal', 450, 400); })
    : drawn(n, 1900, 340, (g) => { g.font = face(275); g.textAlign = 'center'; g.fillText('Ishaan Agarwal', 950, 240); }),

  // One line when there is room, one word per line when there is not
  greeting: (n, narrow, { greeting }) => {
    const words = greeting.split(' ');
    const lines = !narrow ? [greeting] : words.length < 4 ? words : [words[0], words.slice(1, 3).join(' '), words.slice(3).join(' ')];
    const g = document.createElement('canvas').getContext('2d');
    g.font = face(275);
    const w = Math.ceil(Math.max(...lines.map((line) => g.measureText(line).width))) + 40, h = lines.length * 245 + 95;
    const out = drawn(n, w, h, (pen) => { pen.font = face(275); pen.textAlign = 'center'; lines.forEach((line, i) => pen.fillText(line, w / 2, 240 + i * 245)); });
    out.box = [w / h, lines.length];
    return out;
  },

  // An app window
  runtime: (n) => drawn(n, 800, 620, (g) => {
    g.lineWidth = 13; g.beginPath(); g.roundRect(20, 20, 760, 580, 44); g.stroke();
    g.beginPath(); g.moveTo(20, 112); g.lineTo(780, 112); g.stroke();
    for (const x of [72, 116, 160]) { g.beginPath(); g.arc(x, 66, 15, 0, 7); g.fill(); }
    for (const [y, w] of [[165, 170], [212, 130], [259, 155], [306, 110]]) { g.beginPath(); g.roundRect(62, y, w, 20, 10); g.fill(); }
    [120, 190, 150, 265, 330].forEach((h, i) => { g.beginPath(); g.roundRect(310 + i * 88, 545 - h, 56, h, 12); g.fill(); });
    g.beginPath(); g.roundRect(62, 478, 172, 66, 33); g.fill();
  }, 0.09),

  // A graph of things that know about each other
  ubs: (n) => {
    const nodes = Array.from({ length: 34 }, (_, i) => {
      const y = 1 - (i / 33) * 2, r = Math.sqrt(1 - y * y), a = i * 2.399963, k = i % 4 ? 0.95 : 0.55;
      return [Math.cos(a) * r * k, y * k, Math.sin(a) * r * k];
    });
    const gap = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
    const pairs = new Set();
    nodes.forEach((a, i) => nodes.map((b, j) => [gap(a, b), j]).sort((p, q) => p[0] - q[0]).slice(1, 4)
      .forEach(([, j]) => pairs.add(Math.min(i, j) * 100 + Math.max(i, j))));
    const edges = [...pairs].map((k) => [Math.floor(k / 100), k % 100]);
    // Which link each point sits on, and how far along it
    const on = new Float32Array(n * 3);
    const out = fill(n, (i) => {
      if (i % 5 < 2) {
        const k = Math.floor(Math.random() * 34), size = k % 4 ? 0.05 : 0.1;
        const v = [bell(), bell(), bell()], l = Math.hypot(...v) || 1;
        on.set([k, k, 0], i * 3);
        return nodes[k].map((c, q) => c + (v[q] / l) * size);
      }
      const [a, b] = edges[i % edges.length], t = Math.random();
      on.set([a, b, t], i * 3);
      return nodes[a].map((c, k) => c + (nodes[b][k] - c) * t + rand(0.005));
    });
    out.graph = { nodes, edges, on };
    return out;
  },

  // Checked
  agent: (n) => drawn(n, 640, 640, (g) => {
    g.lineWidth = 26; g.beginPath(); g.arc(320, 320, 285, 0, 7); g.stroke();
    g.lineWidth = 78; g.beginPath(); g.moveTo(180, 335); g.lineTo(280, 432); g.lineTo(465, 222); g.stroke();
  }, 0.1),

  // Embeddings: close together means alike
  research: (n) => {
    const homes = [[-0.65, 0.35, 0.2], [0.55, 0.55, -0.35], [0.1, -0.1, 0.55], [-0.4, -0.6, -0.35], [0.7, -0.45, 0.15], [-0.1, 0.75, 0.1]];
    return fill(n, (i) => {
      const home = homes[i % 6], wide = 0.2 + (i % 6) * 0.025;
      return i % 14 === 0 ? [rand(1.1), rand(1), rand(1)] : home.map((c) => c + bell() * wide * 1.6);
    });
  },

  // XR glasses, with arms that go back into the screen
  studio: (n) => {
    const front = drawn(n, 1000, 440, (g) => {
      g.lineWidth = 34;
      for (const x of [30, 545]) { g.beginPath(); g.roundRect(x, 70, 425, 300, [70, 70, 130, 130]); g.stroke(); }
      g.beginPath(); g.moveTo(455, 165); g.quadraticCurveTo(500, 125, 545, 165); g.stroke();
      g.globalAlpha = 1; for (let k = 0; k < 9; k++) { g.lineWidth = 5; for (const x of [80, 595]) { g.beginPath(); g.moveTo(x + k * 36, 310); g.lineTo(x + 40 + k * 36, 130); g.stroke(); } }
    }, 0.04);
    for (let i = 0; i < n; i++) {
      if (i % 5) { front[i * 3] *= 0.5; front[i * 3 + 1] *= 0.5; front[i * 3 + 2] += 0.45; continue; }
      const side = i % 2 ? 1 : -1, t = Math.random();
      front.set([side * (1.09 - t * 0.06), 0.17 - (t > 0.75 ? (t - 0.75) * 1.1 : 0) + rand(0.03), 0.45 - t * 1.5], i * 3);
    }
    return front;
  },

  patents: (n) => drawn(n, 480, 640, (g) => { g.font = face(780); g.textAlign = 'center'; g.fillText('2', 240, 600); }, 0.14),
};
