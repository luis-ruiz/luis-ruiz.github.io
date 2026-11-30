// Genera el diagrama del método con notación de flowchart, dibujado a mano.
//
// La notación no es adorno: elipse = inicio y fin, rectángulo = etapa, rombo =
// decisión. Y las decisiones son reales: si no me corresponde decidir, vuelve a
// quien corresponde; si la verificación no pasa, el trabajo retrocede.
//
//   node scripts/generate-method-diagram.mjs
//
// Salida: src/assets/sketches/method-diagram.json (paths + anclas de texto)
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import rough from 'roughjs';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'sketches');
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const gen = rough.generator({
  options: { roughness: 1.25, stroke: '#1A1A18', strokeWidth: 1.5, fill: 'none', seed: 7 },
});

// Convierte un drawable en registros. Los sets heredan el estilo del drawable;
// rough no permite apagar el relleno de un rectángulo, por eso las etapas se
// dibujan con cuatro líneas y acá sólo se usan elipses y polígonos.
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

const shapes = [];
const anchors = { nodes: [], labels: [], band: null };

const CY = 92;          // eje de la fila
const PAD = 30;
const rect = (x, y, w, h, seed) => {
  shapes.push(gen.line(x - 2, y, x + w + 2, y, { seed }));
  shapes.push(gen.line(x + w, y - 2, x + w, y + h + 2, { seed: seed + 1 }));
  shapes.push(gen.line(x + w + 2, y + h, x - 2, y + h, { seed: seed + 2 }));
  shapes.push(gen.line(x, y + h + 2, x, y - 2, { seed: seed + 3 }));
};
// rough rellena polígonos y elipses con su trama y no hay forma de apagarlo,
// así que el rombo son cuatro líneas y la elipse dos arcos abiertos.
const diamond = (cx, cy, w, h, seed) => {
  const top = [cx, cy - h / 2];
  const right = [cx + w / 2, cy];
  const bottom = [cx, cy + h / 2];
  const left = [cx - w / 2, cy];
  shapes.push(gen.line(...top, ...right, { seed, roughness: 1.1 }));
  shapes.push(gen.line(...right, ...bottom, { seed: seed + 1, roughness: 1.1 }));
  shapes.push(gen.line(...bottom, ...left, { seed: seed + 2, roughness: 1.1 }));
  shapes.push(gen.line(...left, ...top, { seed: seed + 3, roughness: 1.1 }));
};
const ellipse = (cx, cy, w, h, seed) => {
  const rx = w / 2;
  const ry = h / 2;
  const k = 0.5523;
  // dos mitades abiertas: sin cierre no hay relleno
  shapes.push(gen.path(
    `M ${cx - rx} ${cy} C ${cx - rx} ${cy - ry * k} ${cx - rx * k} ${cy - ry} ${cx} ${cy - ry} ` +
    `C ${cx + rx * k} ${cy - ry} ${cx + rx} ${cy - ry * k} ${cx + rx} ${cy}`,
    { seed, roughness: 1.1 },
  ));
  shapes.push(gen.path(
    `M ${cx + rx} ${cy} C ${cx + rx} ${cy + ry * k} ${cx + rx * k} ${cy + ry} ${cx} ${cy + ry} ` +
    `C ${cx - rx * k} ${cy + ry} ${cx - rx} ${cy + ry * k} ${cx - rx} ${cy}`,
    { seed: seed + 1, roughness: 1.1 },
  ));
};
const arrow = (x1, y1, x2, y2, seed) => {
  shapes.push(gen.line(x1, y1, x2, y2, { seed, roughness: 1.0 }));
  const a = Math.atan2(y2 - y1, x2 - x1);
  const len = 8;
  shapes.push(gen.line(x2, y2, x2 - len * Math.cos(a - 0.4), y2 - len * Math.sin(a - 0.4), { seed: seed + 1, roughness: 0.7 }));
  shapes.push(gen.line(x2, y2, x2 - len * Math.cos(a + 0.4), y2 - len * Math.sin(a + 0.4), { seed: seed + 2, roughness: 0.7 }));
};

// seis nodos en una fila
const NODES = [
  { kind: 'start', label: 'Pedido', w: 138, h: 80 },
  { kind: 'step', label: 'Explorar', w: 132, h: 76 },
  { kind: 'decision', label: 'Decidir', w: 146, h: 100 },
  { kind: 'step', label: 'Construir', w: 132, h: 76 },
  { kind: 'decision', label: 'Verificar', w: 146, h: 100 },
  { kind: 'end', label: 'Entrega', w: 138, h: 80 },
];

const GAP = 58;
let cursor = PAD;
const placed = NODES.map((node, i) => {
  const cx = cursor + node.w / 2;
  cursor += node.w + GAP;
  return { ...node, i, cx };
});

placed.forEach((node, i) => {
  if (node.kind === 'start' || node.kind === 'end') ellipse(node.cx, CY, node.w, node.h, 500 + i * 10);
  else if (node.kind === 'decision') diamond(node.cx, CY, node.w, node.h, 500 + i * 10);
  else rect(node.cx - node.w / 2, CY - node.h / 2, node.w, node.h, 500 + i * 10);
  anchors.nodes.push({ cx: node.cx, titleY: CY + 4, subY: CY + 22, kind: node.kind });
});

// flechas entre nodos, con la operación encima
for (let i = 0; i < placed.length - 1; i++) {
  const a = placed[i];
  const b = placed[i + 1];
  const x1 = a.cx + a.w / 2 + 4;
  const x2 = b.cx - b.w / 2 - 6;
  arrow(x1, CY, x2, CY, 600 + i * 10);
  anchors.labels.push({ cx: (x1 + x2) / 2, y: CY - 8, id: i });
}

// rama de Decidir: si no me corresponde, vuelve al dueño
const decidir = placed[2];
arrow(decidir.cx + 24, CY + decidir.h / 2 + 2, decidir.cx + 74, CY + decidir.h / 2 + 40, 700);
anchors.labels.push({ cx: decidir.cx + 128, y: CY + decidir.h / 2 + 44, id: 'owner' });

// rama de Verificar: si no pasa, vuelve a construir
const verificar = placed[4];
const construir = placed[3];
const yTop = 30;
shapes.push(gen.line(verificar.cx, CY - verificar.h / 2 - 2, verificar.cx, yTop, { seed: 720 }));
shapes.push(gen.line(verificar.cx, yTop, construir.cx, yTop, { seed: 721 }));
arrow(construir.cx, yTop, construir.cx, CY - construir.h / 2 - 4, 722);
anchors.labels.push({ cx: (verificar.cx + construir.cx) / 2, y: yTop - 8, id: 'retry' });

// la banda que contiene todo
const bandX = 24;
const bandY = CY + 112;
const bandW = cursor - GAP - 48;
const bandH = 44;
shapes.push(
  gen.rectangle(bandX, bandY, bandW, bandH, {
    seed: 800,
    stroke: '#64748B',
    fill: '#64748B',
    fillStyle: 'hachure',
    fillWeight: 0.5,
    hachureGap: 9,
    hachureAngle: -41,
  }),
);
anchors.band = { cx: bandX + bandW / 2, y: bandY + bandH / 2 + 5 };

// placa de papel detrás del rótulo
const plateW = 176;
const plateH = 26;
shapes.push({
  d: `M ${anchors.band.cx - plateW / 2} ${anchors.band.y - plateH / 2 - 9} h ${plateW} v ${plateH} h ${-plateW} Z`,
  stroke: 'none',
  strokeWidth: 0,
  fill: '#FAFAF8',
});

const width = cursor - GAP + PAD;
const height = bandY + bandH + 16;

writeFileSync(
  join(OUT_DIR, 'method-diagram.json'),
  JSON.stringify({ width, height, paths: shapes.flatMap(drawableToRecords), ...anchors }, null, 0),
);
process.stdout.write(JSON.stringify({ svg: `${width}x${height}`, paths: shapes.flatMap(drawableToRecords).length }) + '\n');
