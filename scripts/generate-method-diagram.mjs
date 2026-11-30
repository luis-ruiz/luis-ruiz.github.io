// Genera el diagrama del método en dos orientaciones: horizontal para pantallas
// anchas y vertical para el teléfono, donde un flowchart horizontal sólo se
// puede desplazar o encoger hasta no leerse.
//
// La notación no es adorno: elipse = inicio y fin, rectángulo = etapa, rombo =
// decisión. Y las decisiones son reales: si no me corresponde decidir, vuelve a
// quien corresponde; si la verificación no pasa, el trabajo retrocede.
//
// rough.js rellena rectángulos, polígonos y elipses con su trama y no hay forma
// de apagarlo, así que ninguna forma se cierra: las etapas y los rombos son
// líneas, las elipses son dos arcos abiertos.
//
//   node scripts/generate-method-diagram.mjs
//
// Salida: src/assets/sketches/method-diagram.json
import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import rough from 'roughjs';

const OUT_DIR = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'assets', 'sketches');
if (!existsSync(OUT_DIR)) mkdirSync(OUT_DIR, { recursive: true });

const gen = rough.generator({
  options: { roughness: 1.25, stroke: '#1A1A18', strokeWidth: 1.5, fill: 'none', seed: 7 },
});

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

function build(orientation) {
  const shapes = [];
  const nodes = [];
  const labels = [];
  let band;

  const rect = (x, y, w, h, seed) => {
    shapes.push(gen.line(x - 2, y, x + w + 2, y, { seed }));
    shapes.push(gen.line(x + w, y - 2, x + w, y + h + 2, { seed: seed + 1 }));
    shapes.push(gen.line(x + w + 2, y + h, x - 2, y + h, { seed: seed + 2 }));
    shapes.push(gen.line(x, y + h + 2, x, y - 2, { seed: seed + 3 }));
  };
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
  const link = (x1, y1, x2, y2, seed) => {
    shapes.push(gen.line(x1, y1, x2, y2, { seed, roughness: 1.0 }));
  };

  if (orientation === 'h') {
    const CY = 92;
    const PAD = 30;
    const GAP = 58;
    const spec = [
      { kind: 'start', w: 138, h: 80 },
      { kind: 'step', w: 132, h: 76 },
      { kind: 'decision', w: 146, h: 100 },
      { kind: 'step', w: 132, h: 76 },
      { kind: 'decision', w: 146, h: 100 },
      { kind: 'end', w: 138, h: 80 },
    ];
    let cursor = PAD;
    const placed = spec.map((node, i) => {
      const cx = cursor + node.w / 2;
      cursor += node.w + GAP;
      return { ...node, i, cx };
    });
    placed.forEach((node, i) => {
      const seed = 500 + i * 10;
      if (node.kind === 'start' || node.kind === 'end') ellipse(node.cx, CY, node.w, node.h, seed);
      else if (node.kind === 'decision') diamond(node.cx, CY, node.w, node.h, seed);
      else rect(node.cx - node.w / 2, CY - node.h / 2, node.w, node.h, seed);
      nodes.push({ cx: node.cx, titleY: CY - 2, subY: CY + 18, kind: node.kind });
    });
    for (let i = 0; i < placed.length - 1; i++) {
      const a = placed[i];
      const b = placed[i + 1];
      const x1 = a.cx + a.w / 2 + 4;
      const x2 = b.cx - b.w / 2 - 6;
      arrow(x1, CY, x2, CY, 600 + i * 10);
      labels.push({ cx: (x1 + x2) / 2, y: CY - 10, id: i, anchor: 'middle' });
    }
    // rama de Decidir
    const decidir = placed[2];
    arrow(decidir.cx + 24, CY + decidir.h / 2 + 2, decidir.cx + 74, CY + decidir.h / 2 + 40, 700);
    labels.push({ cx: decidir.cx + 128, y: CY + decidir.h / 2 + 44, id: 'owner', anchor: 'middle' });
    // vuelta de Verificar
    const verificar = placed[4];
    const construir = placed[3];
    const yTop = CY - 62;
    link(verificar.cx, CY - verificar.h / 2 - 2, verificar.cx, yTop, 720);
    link(verificar.cx, yTop, construir.cx, yTop, 721);
    arrow(construir.cx, yTop, construir.cx, CY - construir.h / 2 - 4, 722);
    labels.push({ cx: (verificar.cx + construir.cx) / 2, y: yTop - 8, id: 'retry', anchor: 'middle' });

    const bandY = CY + 112;
    const bandX = PAD - 6;
    const bandW = cursor - GAP - PAD + 12;
    shapes.push(gen.rectangle(bandX, bandY, bandW, 44, {
      seed: 800, stroke: '#64748B', fill: '#64748B', fillStyle: 'hachure',
      fillWeight: 0.5, hachureGap: 9, hachureAngle: -41,
    }));
    band = { cx: bandX + bandW / 2, y: bandY + 27 };
    shapes.push({
      d: `M ${band.cx - 88} ${band.y - 22} h 176 v 26 h -176 Z`,
      stroke: 'none', strokeWidth: 0, fill: '#FAFAF8',
    });
    return { width: cursor - GAP + PAD, height: bandY + 60, shapes, nodes, labels, band };
  }

  // vertical: el mismo relato, leído de arriba hacia abajo
  const CX = 168;
  const PAD = 26;
  const GAP = 52;
  const spec = [
    { kind: 'start', w: 224, h: 84 },
    { kind: 'step', w: 224, h: 82 },
    { kind: 'decision', w: 200, h: 116 },
    { kind: 'step', w: 224, h: 82 },
    { kind: 'decision', w: 200, h: 116 },
    { kind: 'end', w: 224, h: 84 },
  ];
  let cursorY = PAD;
  const placed = spec.map((node, i) => {
    const cy = cursorY + node.h / 2;
    cursorY += node.h + GAP;
    return { ...node, i, cy };
  });
  placed.forEach((node, i) => {
    const seed = 500 + i * 10;
    if (node.kind === 'start' || node.kind === 'end') ellipse(CX, node.cy, node.w, node.h, seed);
    else if (node.kind === 'decision') diamond(CX, node.cy, node.w, node.h, seed);
    else rect(CX - node.w / 2, node.cy - node.h / 2, node.w, node.h, seed);
    nodes.push({ cx: CX, titleY: node.cy - 2, subY: node.cy + 18, kind: node.kind });
  });
  for (let i = 0; i < placed.length - 1; i++) {
    const a = placed[i];
    const b = placed[i + 1];
    const y1 = a.cy + a.h / 2 + 4;
    const y2 = b.cy - b.h / 2 - 6;
    shapes.push(gen.line(CX, y1, CX, y2, { seed: 600 + i * 10, roughness: 1.0 }));
    const len = 8;
    shapes.push(gen.line(CX, y2, CX - len * Math.cos(-1.17), y2 - len * Math.sin(-1.17), { seed: 601 + i * 10, roughness: 0.7 }));
    shapes.push(gen.line(CX, y2, CX + len * Math.cos(-1.17), y2 - len * Math.sin(-1.17), { seed: 602 + i * 10, roughness: 0.7 }));
    labels.push({ cx: CX + 14, y: (y1 + y2) / 2 + 4, id: i, anchor: 'start' });
  }
  // rama de Decidir: sale a la derecha
  const decidir = placed[2];
  arrow(CX + decidir.w / 2 + 2, decidir.cy, CX + decidir.w / 2 + 54, decidir.cy + 26, 700);
  labels.push({ cx: CX + decidir.w / 2 + 10, y: decidir.cy + 46, id: 'owner', anchor: 'start' });
  // vuelta de Verificar a Construir, por la derecha
  const verificar = placed[4];
  const construir = placed[3];
  const lane = CX + verificar.w / 2 + 62;
  link(CX + verificar.w / 2 + 2, verificar.cy, lane, verificar.cy, 720);
  link(lane, verificar.cy, lane, construir.cy, 721);
  arrow(lane, construir.cy, CX + construir.w / 2 + 6, construir.cy, 722);
  labels.push({ cx: lane - 6, y: (verificar.cy + construir.cy) / 2 + 4, id: 'retry', anchor: 'end' });

  const bandY = cursorY - GAP + 8;
  const bandW = 300;
  const bandX = CX - bandW / 2;
  shapes.push(gen.rectangle(bandX, bandY, bandW, 44, {
    seed: 800, stroke: '#64748B', fill: '#64748B', fillStyle: 'hachure',
    fillWeight: 0.5, hachureGap: 9, hachureAngle: -41,
  }));
  band = { cx: CX, y: bandY + 27 };
  shapes.push({
    d: `M ${band.cx - 88} ${band.y - 22} h 176 v 26 h -176 Z`,
    stroke: 'none', strokeWidth: 0, fill: '#FAFAF8',
  });

  const width = Math.max(lane + 30, CX + 106 + 132);
  return { width, height: bandY + 60, shapes, nodes, labels, band };
}

const pack = (layout) => ({
  width: Math.round(layout.width),
  height: Math.round(layout.height),
  paths: layout.shapes.flatMap(drawableToRecords),
  nodes: layout.nodes.map((n) => ({ ...n, cx: Math.round(n.cx) })),
  labels: layout.labels.map((l) => ({ ...l, cx: Math.round(l.cx), y: Math.round(l.y) })),
  band: { cx: Math.round(layout.band.cx), y: Math.round(layout.band.y) },
});

const horizontal = pack(build('h'));
const vertical = pack(build('v'));

writeFileSync(
  join(OUT_DIR, 'method-diagram.json'),
  JSON.stringify({ horizontal, vertical }, null, 0),
);
process.stdout.write(JSON.stringify({
  horizontal: `${horizontal.width}x${horizontal.height} · ${horizontal.paths.length} paths`,
  vertical: `${vertical.width}x${vertical.height} · ${vertical.paths.length} paths`,
}) + '\n');
