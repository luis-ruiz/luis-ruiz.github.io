// Genera el diagrama dibujado a mano del método.
//
// No es un diagrama de arquitectura: es el recorrido de un problema hasta una
// entrega verificada, en el idioma de los trazos del sitio. Se dibuja con
// roughjs, la misma herramienta de las decoraciones, así que el pulso es el
// mismo y el archivo no depende de ninguna librería en el navegador.
//
//   node scripts/generate-method-diagram.mjs
//
// Salida: src/assets/sketches/method-diagram.svg (sólo formas y flechas)
//         src/assets/sketches/method-diagram.json (anclas para los textos)
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import rough from 'roughjs';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'sketches');
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });


// Convierte un drawable de roughjs en <path>. Se respeta el relleno: el tramado
// de la banda viene como paths con fill, no como un stroke.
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
    // los sets no llevan estilo propio: heredan el del drawable, y sólo lo
    // sobrescriben cuando el relleno es distinto del trazo
    return element.sets.map((set) => ({
      d: d(set.ops),
      stroke: set.stroke ?? element.options.stroke ?? 'none',
      strokeWidth: set.strokeWidth ?? element.options.strokeWidth ?? 1.5,
      fill: set.fill ?? element.options.fill ?? 'none',
    }));
  }
  return [{
    d: d(element.ops),
    stroke: element.options.stroke ?? 'none',
    strokeWidth: element.options.strokeWidth ?? 1.5,
    fill: element.options.fill ?? 'none',
  }];
}

const BOX_W = 148;
const BOX_H = 92;
const GAP = 68;
const PAD = 24;
const TOP = 44;
const NODES = 5;

const gen = rough.generator({
  options: { roughness: 1.3, stroke: '#1A1A18', strokeWidth: 1.5, fill: 'none', seed: 7 },
});

const nodes = Array.from({ length: NODES }, (_, i) => ({
  id: i,
  x: PAD + i * (BOX_W + GAP),
  y: TOP,
  w: BOX_W,
  h: BOX_H,
}));

const shapes = [];
const anchors = { nodes: [], edges: [], feedback: null, band: null };

// Cuatro líneas por caja en vez de un rectángulo: rough.js rellena los
// rectángulos con su trama y no se puede desactivar, y además las esquinas
// dibujadas de a una se leen más a mano alzada.
for (const node of nodes) {
  const { x, y, w, h } = node;
  const over = 2; // las líneas se cruzan un poco en las esquinas
  shapes.push(gen.line(x - over, y, x + w + over, y, { seed: 100 + node.id }));
  shapes.push(gen.line(x + w, y - over, x + w, y + h + over, { seed: 110 + node.id }));
  shapes.push(gen.line(x + w + over, y + h, x - over, y + h, { seed: 120 + node.id }));
  shapes.push(gen.line(x, y + h + over, x, y - over, { seed: 130 + node.id }));
  anchors.nodes.push({
    cx: node.x + node.w / 2,
    titleY: node.y + 40,
    subY: node.y + 60,
  });
}

// flechas entre etapas
for (let i = 0; i < nodes.length - 1; i++) {
  const from = nodes[i].x + nodes[i].w + 5;
  const to = nodes[i + 1].x - 6;
  const y = TOP + BOX_H / 2;
  shapes.push(gen.line(from, y, to, y, { seed: 200 + i, roughness: 1.1 }));
  shapes.push(gen.line(to - 8, y - 5, to, y, { seed: 210 + i, roughness: 0.8 }));
  shapes.push(gen.line(to - 8, y + 5, to, y, { seed: 220 + i, roughness: 0.8 }));
  anchors.edges.push({ cx: (from + to) / 2, y: y - 9 });
}

// vuelta: si la verificación falla, se corrige en la etapa anterior
const last = nodes[NODES - 1];
const prev = nodes[NODES - 2];
const yTop = TOP - 22;
shapes.push(gen.line(last.x + last.w / 2, TOP - 2, last.x + last.w / 2, yTop, { seed: 301, roughness: 1.1 }));
shapes.push(gen.line(last.x + last.w / 2, yTop, prev.x + prev.w / 2, yTop, { seed: 302, roughness: 1.1 }));
shapes.push(gen.line(prev.x + prev.w / 2, yTop, prev.x + prev.w / 2, TOP - 2, { seed: 303, roughness: 1.1 }));
shapes.push(gen.line(prev.x + prev.w / 2 - 5, TOP - 10, prev.x + prev.w / 2, TOP - 2, { seed: 304, roughness: 0.8 }));
shapes.push(gen.line(prev.x + prev.w / 2 + 5, TOP - 10, prev.x + prev.w / 2, TOP - 2, { seed: 305, roughness: 0.8 }));
anchors.feedback = { cx: (last.x + last.w / 2 + prev.x + prev.w / 2) / 2, y: yTop - 4 };

// la banda que contiene todo: límites y permisos
const bandY = TOP + BOX_H + 34;
const bandX = PAD - 10;
const bandW = NODES * BOX_W + (NODES - 1) * GAP + 20;
const bandH = 46;
shapes.push(
  gen.rectangle(bandX, bandY, bandW, bandH, {
    seed: 400,
    stroke: '#64748B',
    fill: '#64748B',
    fillStyle: 'hachure',
    fillWeight: 0.5,
    hachureGap: 9,
    hachureAngle: -41,
    roughness: 1.1,
  }),
);
anchors.band = { cx: bandX + bandW / 2, y: bandY + bandH / 2 + 4 };

// una placa de papel detrás del rótulo: la trama no debe cruzar el texto
const plateW = 168;
const plateH = 26;
shapes.push({
  d: `M ${anchors.band.cx - plateW / 2} ${anchors.band.y - plateH / 2 - 8} h ${plateW} v ${plateH} h ${-plateW} Z`,
  stroke: 'none',
  strokeWidth: 0,
  fill: '#FAFAF8',
});

const width = bandX + bandW + 10;
const height = bandY + bandH + 16;

// Los paths viajan como datos, no como markup: el componente los mapea dentro
// del <svg>, que es el único modo de que el navegador los trate como SVG.
const paths = shapes.flatMap(drawableToRecords);

writeFileSync(
  join(OUT_DIR, 'method-diagram.json'),
  JSON.stringify({ width, height, paths, ...anchors }, null, 0),
);
process.stdout.write(JSON.stringify({ svg: width + 'x' + height, paths: paths.length }) + '\n');
