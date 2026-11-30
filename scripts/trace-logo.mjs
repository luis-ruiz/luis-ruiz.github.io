// Vectoriza el logo raster (src/assets/logo.webp) a SVG.
//
// El logo se generó con IA y es una R dibujada a mano: líneas dobles conectadas
// con travesaños, con irregularidad real. Reproducirla con paths geométricos
// aplana justo lo que le da carácter, así que se vectoriza el contorno con
// potrace y se conserva el trazo tal como está.
//
// Dos capas: la tinta negra y el tick gris azulado bajo el pie.
//
//   node scripts/trace-logo.mjs
//
// Salida: design/v3-intro-logo/assets/logo.svg
import { writeFileSync } from 'node:fs';
import sharp from 'sharp';
import potrace from 'potrace';

// Caja de tinta medida sobre el original de 2048x2048.
const BOX = { left: 555, top: 501, width: 908, height: 1019 };
const OUT = 'design/v3-intro-logo/assets/logo.svg';

const raw = await sharp('src/assets/logo.webp').extract(BOX).raw().toBuffer({ resolveWithObject: true });
const { width: W, height: H, channels: C } = raw.info;
const px = (i) => raw.data.slice(i * C, i * C + 3);

// El punto del encuentro y la línea que baja son una sola pieza, en gris pizarra.
// Se separan de la tinta con una región geométrica para que el acento pueda
// cambiar de color sin tocar el resto del monograma.
const DOT = { x: 422, y: 706, r: 21 };
const LINE = { x: 422, half: 13, y0: 726, y1: 1019 };
const inAccent = (x, y) =>
  (x - DOT.x) ** 2 + (y - DOT.y) ** 2 <= DOT.r ** 2 ||
  (Math.abs(x - LINE.x) <= LINE.half && y >= LINE.y0 && y <= LINE.y1);

// dos máscaras en blanco y negro, que es lo que potrace entiende
const inkMask = Buffer.alloc(W * H);
const accentMask = Buffer.alloc(W * H);
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  const i = y * W + x;
  const [r, g, b] = px(i);
  const dark = r < 150 && g < 150 && b < 170;
  if (!dark) { inkMask[i] = 255; accentMask[i] = 255; continue; }
  const isAccent = inAccent(x, y);
  inkMask[i] = isAccent ? 255 : 0;
  accentMask[i] = isAccent ? 0 : 255;
}

async function trace(mask, color, turdSize) {
  const png = await sharp(mask, { raw: { width: W, height: H, channels: 1 } }).png().toBuffer();
  const svg = await new Promise((resolve, reject) => {
    potrace.trace(png, { threshold: 128, turdSize, optCurve: true, optTolerance: 0.2, color, background: 'transparent' },
      (err, out) => (err ? reject(err) : resolve(out)));
  });
  return svg.replace(/^[\s\S]*?<g[^>]*>/, '').replace(/<\/g>[\s\S]*$/, '').trim();
}

const inkPaths = await trace(inkMask, '#1a1a18', 14);
const accentPaths = await trace(accentMask, '#64748b', 6);

// Las dos capas llevan variables propias (--lr-ink y --lr-accent): se recolorea
// desde afuera con dos declaraciones, sin tocar el archivo ni regenerarlo.
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="img" aria-label="Monograma LR">
<style>.lr-ink{fill:var(--lr-ink,#1a1a18)}.lr-accent{fill:var(--lr-accent,#64748b)}</style>
<g class="lr-ink" fill-rule="evenodd">${inkPaths}</g>
<g class="lr-accent" fill-rule="evenodd">${accentPaths}</g>
</svg>
`;
writeFileSync(OUT, svg);

// fidelidad: cuánto del original está cubierto y cuánta tinta de más dibuja
const orig = await sharp('src/assets/logo.webp').extract(BOX).greyscale().raw().toBuffer();
const mine = await sharp(Buffer.from(svg)).flatten({ background: '#ffffff' }).greyscale().raw().toBuffer();
const at = (b, x, y) => x >= 0 && y >= 0 && x < W && y < H && b[y * W + x] < 128;
const near = (b, x, y, r) => {
  for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) if (at(b, x + dx, y + dy)) return true;
  return false;
};
let ha = 0, ta = 0, hb = 0, tb = 0;
for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
  if (at(orig, x, y)) { ta++; if (near(mine, x, y, 1)) ha++; }
  if (at(mine, x, y)) { tb++; if (near(orig, x, y, 1)) hb++; }
}

process.stdout.write(JSON.stringify({
  file: OUT,
  kb: +(Buffer.byteLength(svg) / 1024).toFixed(1),
  cobertura: +(ha / ta).toFixed(3),
  precision: +(hb / tb).toFixed(3),
}) + '\n');
