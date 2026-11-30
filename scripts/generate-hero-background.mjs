// Genera el fondo del hero como dibujo vectorial.
//
// Antes era un WebP de 2752×1536 tapado por un velo de papel al 90%. Ahora es un
// SVG trazado con roughjs, en el mismo idioma que el resto: marcas de esquina,
// una onda, la caja de construcción del monograma y una cordillera.
//
// La red de nodos que había se reemplaza por la caja: el rectángulo que
// contendría la marca, sus ejes y sus marcas de medida. Es el método del dibujo
// técnico, no un motivo.
//
//   node scripts/generate-hero-background.mjs
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import rough from 'roughjs';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'sketches');
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const W = 1376;
const H = 768;
const STROKE = '#64748B';

const gen = rough.generator({
  options: { roughness: 1.2, stroke: STROKE, strokeWidth: 1.4, fill: 'none', seed: 21 },
});

const shapes = [];
const line = (x1, y1, x2, y2, extra = {}) =>
  shapes.push(gen.line(x1, y1, x2, y2, { roughness: 1.1, ...extra }));
const curve = (d, extra = {}) =>
  shapes.push(gen.path(d, { roughness: 1.2, ...extra }));

// 1 · marcas de esquina, arriba a la izquierda y abajo a la derecha
line(40, 96, 40, 42); line(40, 42, 96, 42);
line(W - 96, H - 42, W - 40, H - 42); line(W - 40, H - 42, W - 40, H - 96);

// 2 · la onda, del lado izquierdo
curve('M 96 128 C 150 96, 196 160, 248 128 S 340 96, 392 124');

// 3 · la caja de construcción: el rectángulo que contendría la marca
// la caja va detrás del titular: el nombre, medido
const bx = 232;
const by = 286;
const bw = 372;
const bh = 288;
line(bx, by, bx + bw, by);
line(bx + bw, by, bx + bw, by + bh);
line(bx + bw, by + bh, bx, by + bh);
line(bx, by + bh, bx, by);
// ejes
line(bx + bw / 2, by, bx + bw / 2, by + bh, { strokeWidth: 0.9, roughness: 1.4 });
line(bx, by + bh / 2, bx + bw, by + bh / 2, { strokeWidth: 0.9, roughness: 1.4 });
// diagonales de construcción
line(bx, by, bx + bw, by + bh, { strokeWidth: 0.8, roughness: 1.6 });
line(bx + bw, by, bx, by + bh, { strokeWidth: 0.8, roughness: 1.6 });
// marcas de medida sobre el eje horizontal
for (const t of [0.25, 0.5, 0.75]) {
  line(bx + bw * t, by + bh / 2 - 9, bx + bw * t, by + bh / 2 + 9, { strokeWidth: 0.9 });
}
// la marca, apenas insinuada dentro de la caja
line(bx + 92, by + 74, bx + 92, by + 214);
line(bx + 92, by + 214, bx + 186, by + 214);
line(bx + 92, by + 74, bx + 190, by + 74);
line(bx + 190, by + 74, bx + 190, by + 140);
line(bx + 190, by + 140, bx + 132, by + 140);
line(bx + 150, by + 150, bx + 250, by + 214);

// la cordillera no va acá: vive en la sección de fotografía, y repetirla
// la convertía en un motivo.

function drawableToRecords(element) {
  if (element.d) return [element];
  const d = (ops) =>
    ops
      .map((op) => {
        switch (op.op) {
          case 'move': return `M ${op.data[0]} ${op.data[1]}`;
          case 'bcurveTo': return `C ${op.data[0]} ${op.data[1]} ${op.data[2]} ${op.data[3]} ${op.data[4]} ${op.data[5]}`;
          case 'lineTo': return `L ${op.data[0]} ${op.data[1]}`;
          default: return '';
        }
      })
      .join(' ');
  if ('sets' in element) {
    return element.sets.map((set) => ({
      d: d(set.ops),
      stroke: set.stroke ?? element.options.stroke ?? 'none',
      strokeWidth: set.strokeWidth ?? element.options.strokeWidth ?? 1.4,
      fill: set.fill ?? element.options.fill ?? 'none',
    }));
  }
  return [{
    d: d(element.ops),
    stroke: element.options.stroke ?? 'none',
    strokeWidth: element.options.strokeWidth ?? 1.4,
    fill: element.options.fill ?? 'none',
  }];
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" fill="none">
${shapes
  .flatMap(drawableToRecords)
  .map(
    (p, i) =>
      `<path id="h${i}" d="${p.d}" stroke="${p.stroke}" stroke-width="${p.strokeWidth}" fill="${p.fill}" stroke-linecap="round" stroke-linejoin="round"/>`,
  )
  .join('\n')}
</svg>
`;

writeFileSync(join(OUT_DIR, 'hero-background.svg'), svg);
process.stdout.write(JSON.stringify({ kh: Math.round(Buffer.byteLength(svg) / 1024), paths: shapes.flatMap(drawableToRecords).length }) + '\n');
