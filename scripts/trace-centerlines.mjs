// Deriva los ejes (centerlines) del monograma para poder animar el trazo.
//
// El logo es un dibujo de líneas de ~20 px de grosor. Sus contornos sirven para
// rellenar, pero no para "escribir": para eso hacen falta los ejes. Se adelgaza
// la máscara (Zhang-Suen), se camina el esqueleto en polilíneas y se simplifica
// cada una con Douglas-Peucker.
//
//   node scripts/trace-centerlines.mjs
//
// Salida: design/v3-intro-logo/assets/logo-strokes.json
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';

const BOX = { left: 555, top: 501, width: 908, height: 1019 };
const OUT = 'design/v3-intro-logo/assets/logo-strokes.json';
const STROKE = 20; // grosor medido del trazo original

const { data, info } = await sharp('src/assets/logo.webp').extract(BOX).raw().toBuffer({ resolveWithObject: true });
const W = info.width, H = info.height, C = info.channels;

// 1 = tinta
const ink = new Uint8Array(W * H);
for (let i = 0; i < W * H; i++) {
  const r = data[i * C], g = data[i * C + 1], b = data[i * C + 2];
  ink[i] = r < 150 && g < 150 && b < 170 ? 1 : 0;
}

// copia de la tinta original: el adelgazado reescribe la máscara
const inkMask = ink.slice();
const inkAt = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? inkMask[y * W + x] === 1 : false);

// --- Zhang-Suen -------------------------------------------------------------
const at = (x, y) => (x >= 0 && y >= 0 && x < W && y < H ? ink[y * W + x] : 0);
const neighbours = (x, y) => [at(x, y - 1), at(x + 1, y - 1), at(x + 1, y), at(x + 1, y + 1), at(x, y + 1), at(x - 1, y + 1), at(x - 1, y), at(x - 1, y - 1)];

function thin() {
  const del = [];
  const pass = (step) => {
    del.length = 0;
    for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
      if (!at(x, y)) continue;
      const p = neighbours(x, y);
      const B = p.reduce((a, b) => a + b, 0);
      if (B < 2 || B > 6) continue;
      let A = 0;
      for (let k = 0; k < 8; k++) if (!p[k] && p[(k + 1) % 8]) A++;
      if (A !== 1) continue;
      const [p2, p3, p4, p5, p6, p7, p8] = p;
      if (step === 1 ? (p2 && p4 && p6) || (p4 && p6 && p8) : (p2 && p4 && p8) || (p2 && p6 && p8)) continue;
      void p3; void p5; void p7;
      del.push(y * W + x);
    }
    for (const i of del) ink[i] = 0;
    return del.length;
  };
  let changed = 1;
  while (changed) changed = pass(1) + pass(2);
}
thin();

// --- caminar el esqueleto ---------------------------------------------------
const key = (x, y) => y * W + x;
const skel = new Set();
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (at(x, y)) skel.add(key(x, y));
const nbrs = (id) => {
  const x = id % W, y = (id - x) / W, out = [];
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
    if (!dx && !dy) continue;
    const nx = x + dx, ny = y + dy;
    if (nx < 0 || ny < 0 || nx >= W || ny >= H) continue;
    if (skel.has(key(nx, ny))) out.push(key(nx, ny));
  }
  return out;
};
const degree = new Map();
for (const id of skel) degree.set(id, nbrs(id).length);

const strokes = [];
const usedEdges = new Set();
const edgeKey = (a, b) => (a < b ? `${a}-${b}` : `${b}-${a}`);
const isUsed = (a, b) => usedEdges.has(edgeKey(a, b));
const markUsed = (a, b) => usedEdges.add(edgeKey(a, b));

const xy = (id) => [id % W, Math.floor(id / W)];

// En un cruce el trazo no termina: sigue derecho. Se elige el vecino libre cuya
// dirección se parezca más a la que traía, que es lo que hace un trazador real.
function step(prev, cur, incoming) {
  const cand = nbrs(cur).filter((n) => n !== prev && !isUsed(cur, n));
  if (!cand.length) return null;
  if (cand.length === 1) return cand[0];
  const [cx, cy] = xy(cur);
  let best = null, bestCos = -2;
  for (const n of cand) {
    const [nx, ny] = xy(n);
    const dx = nx - cx, dy = ny - cy;
    const len = Math.hypot(dx, dy) || 1;
    const [ix, iy] = incoming;
    const ilen = Math.hypot(ix, iy) || 1;
    const cos = (dx * ix + dy * iy) / (len * ilen);
    if (cos > bestCos) { bestCos = cos; best = n; }
  }
  return best;
}

function walkFrom(start, first) {
  const path = [start, first];
  markUsed(start, first);
  let prev = start, cur = first;
  for (let guard = 0; guard < 40000; guard++) {
    const [px, py] = xy(prev), [cx, cy] = xy(cur);
    const next = step(prev, cur, [cx - px, cy - py]);
    if (next === null) break;
    markUsed(cur, next);
    path.push(next);
    prev = cur;
    cur = next;
  }
  return path;
}

// primero desde los extremos, después lo que quede suelto (lazos cerrados)
for (const id of skel) {
  if ((degree.get(id) ?? 0) !== 1) continue;
  for (const n of nbrs(id)) {
    if (isUsed(id, n)) continue;
    const path = walkFrom(id, n);
    if (path.length > 6) strokes.push(path.map(xy));
  }
}
for (const id of skel) {
  for (const n of nbrs(id)) {
    if (isUsed(id, n)) continue;
    const path = walkFrom(id, n);
    if (path.length > 6) strokes.push(path.map(xy));
  }
}

// --- Douglas-Peucker --------------------------------------------------------
const rdp = (pts, eps) => {
  if (pts.length < 3) return pts;
  const [ax, ay] = pts[0], [bx, by] = pts[pts.length - 1];
  const dx = bx - ax, dy = by - ay, len = Math.hypot(dx, dy) || 1;
  let maxD = -1, idx = 0;
  for (let i = 1; i < pts.length - 1; i++) {
    const d = Math.abs(dy * (pts[i][0] - ax) - dx * (pts[i][1] - ay)) / len;
    if (d > maxD) { maxD = d; idx = i; }
  }
  if (maxD <= eps) return [pts[0], pts[pts.length - 1]];
  return [...rdp(pts.slice(0, idx + 1), eps).slice(0, -1), ...rdp(pts.slice(idx), eps)];
};

// ¿el eje pertenece al acento (punto + línea)? Se decide por geometría, con
// tolerancia: el trazo del acento arranca pegado al punto.
const inAccent = (x, y) =>
  (x - 422) ** 2 + (y - 706) ** 2 <= 27 ** 2 ||
  (Math.abs(x - 422) <= 18 && y >= 688 && y <= 1019);

// Limpieza de extremos: el caminado a veces dobla el trazo sobre sí mismo al
// encontrarse con otro (la pata de la R terminaba con un gancho). Se quitan los
// puntos finales que vuelven atrás en ángulo cerrado y los espolones cortos.
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
function cleanEnds(pts) {
  const out = pts.filter((p, i) => i === 0 || dist(p, pts[i - 1]) > 1.5);
  let guard = 0;
  let trimmed = 0;
  while (out.length > 3 && guard++ < 50) {
    const [a, b, c] = [out[out.length - 3], out[out.length - 2], out[out.length - 1]];
    const v1 = [b[0] - a[0], b[1] - a[1]];
    const v2 = [c[0] - b[0], c[1] - b[1]];
    const n1 = Math.hypot(...v1) || 1;
    const n2 = Math.hypot(...v2) || 1;
    const cos = (v1[0] * v2[0] + v1[1] * v2[1]) / (n1 * n2);
    const axis = (v) => Math.abs(v[0]) < 1.5 || Math.abs(v[1]) < 1.5;
    const spur = n2 < 20 && axis(v2) && !axis(v1);
    // un remate corto que gira más de 15° es la línea doblándose al chocar con
    // otro trazo: se recorta, y esa longitud se devuelve después enderezada
    const bend = n2 < 25 && cos < 0.966;
    if ((cos < -0.5 && n2 < 22) || n2 < 6 || spur || bend) {
      trimmed += n2;
      out.pop();
    } else break;
  }
  // devolver lo recortado en la dirección que quedó: el trazo llega igual de
  // lejos, pero derecho
  if (trimmed > 0 && out.length >= 2) {
    const a = out[out.length - 2];
    const b = out[out.length - 1];
    const v = [b[0] - a[0], b[1] - a[1]];
    const n = Math.hypot(...v) || 1;
    const u = [v[0] / n, v[1] / n];
    let ext = trimmed;
    // el remate no puede terminar fuera de la tinta: si la compensación lo
    // empuja afuera, se retrae hasta que vuelve a entrar
    // se comprueba con el radio del remate redondeado por delante, para que no
    // sea el punto final el que entra sino el borde pintado del trazo
    const RADIUS = Math.round(STROKE / 2);
    while (ext > 0) {
      const px = b[0] + u[0] * (ext + RADIUS);
      const py = b[1] + u[1] * (ext + RADIUS);
      if (inkAt(Math.round(px), Math.round(py))) break;
      ext -= 1;
    }
    out[out.length - 1] = [Math.round(b[0] + u[0] * ext), Math.round(b[1] + u[1] * ext)];
  }
  return out;
}

const simplified = strokes
  .map((s) => rdp(s, 2.2))
  .map(cleanEnds)
  .filter((s) => s.length >= 2)
  .filter((s) => s.reduce((acc, p, i) => (i ? acc + dist(p, s[i - 1]) : 0), 0) >= 25)
  .sort((a, b) => {
    const la = a.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - a[i - 1][0], p[1] - a[i - 1][1]) : 0), 0);
    const lb = b.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - b[i - 1][0], p[1] - b[i - 1][1]) : 0), 0);
    return lb - la;
  });

const d = simplified.map((s) => s.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join('')).join(' ');
const lengths = simplified.map((s) => Math.round(s.reduce((t, p, i) => (i ? t + Math.hypot(p[0] - s[i - 1][0], p[1] - s[i - 1][1]) : 0), 0)));

const accent = simplified.map((s) => s.every(([x, y]) => inAccent(x, y)));
writeFileSync(OUT, JSON.stringify({ viewBox: [W, H], stroke: STROKE, strokes: simplified, lengths, accent }, null, 0));
process.stdout.write(JSON.stringify({ ejes: simplified.length, puntos: simplified.reduce((t, s) => t + s.length, 0), total_px: lengths.reduce((a, b) => a + b, 0), kb: +(Buffer.byteLength(d) / 1024).toFixed(1) }) + '\n');
