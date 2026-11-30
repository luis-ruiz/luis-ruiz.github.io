// Genera el tablero del trazo (design/v3-intro-logo/04-stroke.html) a partir de
// los ejes derivados por scripts/trace-centerlines.mjs.
//
// El tablero es un artefacto de los datos: si cambian los ejes, se regenera.
//
//   node scripts/build-stroke-board.mjs
import { readFileSync, writeFileSync } from 'node:fs';

const data = JSON.parse(readFileSync('design/v3-intro-logo/assets/logo-strokes.json', 'utf8'));
const [W, H] = data.viewBox;
const SW = data.stroke;
const OUT = 'design/v3-intro-logo/04-stroke.html';

const paths = data.strokes.map((s, i) => {
  const d = s.map(([x, y], j) => `${j ? 'L' : 'M'}${x} ${y}`).join('');
  return `          <path${data.accent[i] ? ' class="a"' : ''} d="${d}"/>`;
}).join('\n');

const dot = '          <circle class="a-dot" cx="422" cy="706" r="17"/>';
const svgAttrs = `viewBox="0 0 ${W} ${H}" stroke="var(--ink)" stroke-width="${SW}" fill="none" stroke-linecap="round" stroke-linejoin="round"`;

const html = `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>El trazo escribiéndose — ejes del monograma</title>
<style>
  :root {
    --paper: #fafaf8; --ink: #1a1a18; --slate: #64748b; --accent: #2b3a52; --mark: #b3261e;
    --serif: 'Lora', Georgia, serif; --sans: 'Inter', system-ui, sans-serif;
    --mono: ui-monospace, 'SF Mono', Menlo, Consolas, monospace;
  }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--paper); color: var(--ink); font-family: var(--sans); -webkit-font-smoothing: antialiased; }
  .board { max-width: 1080px; margin: 0 auto; padding: 72px 32px 110px; }
  .lede { display: grid; grid-template-columns: 1fr 330px; gap: 46px; align-items: end; border-bottom: 1px solid rgb(26 26 24 / .12); padding-bottom: 28px; }
  h1 { font-family: var(--serif); font-size: 50px; line-height: 1.05; letter-spacing: -.015em; margin: 0; text-wrap: balance; }
  .lede p { margin: 0; color: var(--slate); font-size: 15px; line-height: 1.6; }
  .stage { display: grid; grid-template-columns: 1fr 300px; gap: 40px; align-items: center; margin: 44px 0 8px; }
  .live { position: relative; max-width: 380px; background: var(--paper); border: 1px solid rgb(26 26 24 / .14); }
  .live .exact { display: block; width: 100%; height: auto; opacity: 0; }
  .live svg { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
  .a { stroke: var(--mark); }
  .a-dot { fill: var(--mark); stroke: none; opacity: 0; }
  .controls { display: flex; gap: 10px; align-items: center; margin-top: 18px; flex-wrap: wrap; }
  button { font-family: var(--mono); font-size: 11px; letter-spacing: .1em; text-transform: uppercase; background: transparent; color: var(--ink); border: 1px solid rgb(26 26 24 / .25); padding: 9px 14px; border-radius: 2px; cursor: pointer; }
  button:hover { border-color: var(--accent); color: var(--accent); }
  button:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .stamp { font-family: var(--mono); font-size: 11px; color: var(--slate); }
  .compare { display: grid; grid-template-columns: 1fr 1fr; gap: 36px; margin-top: 52px; padding-top: 34px; border-top: 1px solid rgb(26 26 24 / .12); }
  .compare figure { margin: 0; }
  .compare figcaption { font-family: var(--mono); font-size: 11px; color: var(--slate); margin-top: 10px; line-height: 1.6; }
  .compare img { width: 100%; height: auto; display: block; }
  .compare svg { position: static; width: 100%; height: auto; }
  .frames { display: flex; gap: 14px; margin-top: 40px; flex-wrap: wrap; }
  .frames figure { margin: 0; width: 150px; }
  .frames .box { background: var(--paper); border: 1px solid rgb(26 26 24 / .14); }
  .frames .box svg { position: static; width: 100%; height: auto; }
  .frames figcaption { font-family: var(--mono); font-size: 10px; color: var(--slate); margin-top: 7px; }
  .notes { margin-top: 44px; font-family: var(--mono); font-size: 11.5px; color: var(--slate); line-height: 1.75; }
  @media (max-width: 900px) { .lede, .stage, .compare { grid-template-columns: 1fr; } h1 { font-size: 34px; } }
</style>
</head>
<body>
<div class="board">
  <div class="lede">
    <h1>El trazo escribiéndose</h1>
    <p>${data.strokes.length} ejes derivados del dibujo real, ${data.lengths.reduce((a, b) => a + b, 0)} px de trazo. Cada uno se dibuja con <code>stroke-dashoffset</code>, en orden de largo: la marca se escribe de lo grande a lo pequeño y el acento, en rojo, al final.</p>
  </div>

  <div class="stage">
    <div>
      <div class="live" id="live">
        <img class="exact" src="assets/logo-rojo.svg" alt="Monograma LR">
        <svg class="strokes" ${svgAttrs} aria-label="Monograma LR escribiéndose">
${paths}
${dot}
        </svg>
      </div>
      <div class="controls">
        <button id="replay" type="button">Escribir de nuevo</button>
        <span class="stamp" id="stamp">listo</span>
      </div>
    </div>
    <div>
      <p style="font-size:14px;line-height:1.65;margin:0 0 12px"><strong>Lo que hay que mirar:</strong> las líneas dobles se dibujan <em>a la vez</em>, porque son dos trazos distintos que empiezan juntos. No se lee como duplicado: se lee como una pluma de doble punta, que es lo que la marca es.</p>
      <p style="font-size:13.5px;line-height:1.6;color:var(--slate);margin:0">Al terminar, el último cuadro cambia al vector exacto en un solo frame, sin superposición: los ejes son una aproximación del esqueleto.</p>
    </div>
  </div>

  <div class="compare">
    <figure>
      <img src="assets/logo-rojo.svg" alt="Monograma vectorizado">
      <figcaption>El archivo vectorizado — relleno, es el que usa el sitio.</figcaption>
    </figure>
    <figure>
      <svg ${svgAttrs} aria-label="Monograma LR reconstruido con ejes">
${paths}
${dot}
      </svg>
      <figcaption>El mismo logo reconstruido sólo con los ejes — es lo que se anima.</figcaption>
    </figure>
  </div>

  <div class="frames" id="frames"></div>

  <p class="notes">
    Los ejes se derivan del raster: adelgazado del trazo, caminado del esqueleto siguiendo derecho en los cruces, limpieza de remates y simplificación Douglas-Peucker a 2,2 px.<br>
    Reproducible con <code>node scripts/trace-centerlines.mjs &amp;&amp; node scripts/build-stroke-board.mjs</code>.<br>
    Con <code>prefers-reduced-motion</code> el tablero muestra el logo terminado y no anima.
  </p>
</div>
<script>
  const box = document.getElementById('live');
  const svg = box.querySelector('svg.strokes');
  const paths = [...svg.querySelectorAll('path')];
  const lengths = paths.map((p) => p.getTotalLength());
  const total = lengths.reduce((a, b) => a + b, 0);
  const DURATION = 2600;
  let raf = 0;

  const accentIdx = paths.findIndex((p) => p.classList.contains('a'));
  const accentStart = accentIdx < 0 ? 1 : lengths.slice(0, accentIdx).reduce((a, b) => a + b, 0) / total;
  const dot = svg.querySelector('.a-dot');
  const exact = box.querySelector('.exact');
  const stamp = document.getElementById('stamp');

  function reset() {
    cancelAnimationFrame(raf);
    svg.style.opacity = '1';
    exact.style.opacity = '0';
    dot.style.opacity = '0';
    paths.forEach((p, i) => {
      p.style.strokeDasharray = lengths[i];
      p.style.strokeDashoffset = lengths[i];
    });
  }

  function play() {
    reset();
    const t0 = performance.now();
    stamp.textContent = 'escribiendo…';
    const tick = (now) => {
      const t = Math.min(1, (now - t0) / DURATION);
      let acc = 0;
      for (let i = 0; i < paths.length; i++) {
        const start = acc / total;
        const end = (acc + lengths[i]) / total;
        acc += lengths[i];
        const local = Math.min(1, Math.max(0, (t - start) / (end - start || 1)));
        const eased = 1 - Math.pow(1 - local, 3);
        paths[i].style.strokeDashoffset = lengths[i] * (1 - eased);
      }
      dot.style.opacity = t >= accentStart ? '1' : '0';
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else {
        svg.style.opacity = '0';
        exact.style.opacity = '1';
        stamp.textContent = 'listo · ' + Math.round(total) + ' px';
      }
    };
    raf = requestAnimationFrame(tick);
  }

  const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced) {
    paths.forEach((p) => { p.style.strokeDashoffset = 0; });
    dot.style.opacity = '1';
    svg.style.opacity = '0';
    exact.style.opacity = '1';
    stamp.textContent = 'reduced-motion';
  } else {
    document.getElementById('replay').addEventListener('click', play);
    play();
  }

  const frames = document.getElementById('frames');
  for (const pct of [25, 50, 75, 100]) {
    const fig = document.createElement('figure');
    const wrap = document.createElement('div');
    wrap.className = 'box';
    const clone = svg.cloneNode(true);
    clone.removeAttribute('aria-label');
    wrap.append(clone);
    const ps = [...clone.querySelectorAll('path')];
    ps.forEach((p) => p.removeAttribute('style'));
    let acc = 0;
    for (const p of ps) {
      const L = p.getTotalLength();
      const s = acc / total;
      const e = (acc + L) / total;
      acc += L;
      const local = Math.min(1, Math.max(0, (pct / 100 - s) / (e - s || 1)));
      p.style.strokeDasharray = L;
      p.style.strokeDashoffset = L * (1 - local);
    }
    const d0 = clone.querySelector('.a-dot');
    if (d0) d0.style.opacity = pct / 100 >= accentStart ? '1' : '0';
    const cap = document.createElement('figcaption');
    cap.textContent = pct + '% · ' + ((pct / 100) * DURATION / 1000).toFixed(1) + ' s';
    fig.append(wrap, cap);
    frames.append(fig);
  }
</script>
</body>
</html>
`;

writeFileSync(OUT, html);
process.stdout.write(JSON.stringify({ file: OUT, kb: +(Buffer.byteLength(html) / 1024).toFixed(1), ejes: data.strokes.length }) + '\n');
