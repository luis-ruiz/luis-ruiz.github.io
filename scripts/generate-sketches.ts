import { writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import rough from 'roughjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = join(__dirname, '..', 'src', 'assets', 'sketches');

if (!existsSync(OUT_DIR)) {
  mkdirSync(OUT_DIR, { recursive: true });
}

const generator = rough.generator({
  options: {
    roughness: 2.5,
    stroke: '#1A1A18',
    strokeWidth: 1.5,
    fill: 'none',
  },
});

interface SketchDef {
  name: string;
  width: number;
  height: number;
  generate: () => rough.Drawable[];
}

const sketches: SketchDef[] = [
  {
    name: 'hero-decoration',
    width: 200,
    height: 80,
    generate: () => [
      generator.rectangle(5, 5, 190, 70, { seed: 1 }),
      generator.rectangle(15, 15, 170, 50, { seed: 2 }),
    ],
  },
  {
    name: 'skills-underline',
    width: 300,
    height: 20,
    generate: () => [
      generator.line(0, 10, 300, 5, { seed: 3 }),
      generator.line(0, 10, 300, 10, { seed: 4 }),
      generator.line(0, 5, 300, 15, { seed: 5 }),
    ],
  },
  {
    name: 'about-decoration',
    width: 80,
    height: 80,
    generate: () => [
      generator.circle(40, 40, 35, { seed: 6 }),
      generator.circle(25, 25, 10, { seed: 7 }),
      generator.circle(55, 55, 8, { seed: 8 }),
      generator.circle(30, 55, 6, { seed: 9 }),
    ],
  },
];

function drawableToSvg(element: rough.Drawable): string {
  if ('sets' in element) {
    return element.sets
      .map((set) => {
        const d = set.ops
          .map((op) => {
            switch (op.op) {
              case 'move':
                return `M ${op.data[0]} ${op.data[1]}`;
              case 'bcurveTo':
                return `C ${op.data[0]} ${op.data[1]} ${op.data[2]} ${op.data[3]} ${op.data[4]} ${op.data[5]}`;
              case 'lineTo':
                return `L ${op.data[0]} ${op.data[1]}`;
              default:
                return '';
            }
          })
          .join(' ');
        return `<path d="${d}" stroke="${set.stroke ?? '#1A1A18'}" stroke-width="${set.strokeWidth ?? 1.5}" fill="none" stroke-linecap="round" stroke-linejoin="round" />`;
      })
      .join('\n  ');
  }

  const opString = element.ops
    .map((op) => {
      switch (op.op) {
        case 'move':
          return `M ${op.data[0]} ${op.data[1]}`;
        case 'bcurveTo':
          return `C ${op.data[0]} ${op.data[1]} ${op.data[2]} ${op.data[3]} ${op.data[4]} ${op.data[5]}`;
        case 'lineTo':
          return `L ${op.data[0]} ${op.data[1]}`;
        default:
          return '';
      }
    })
    .join(' ');

  return `<path d="${opString}" stroke="${element.options.stroke}" stroke-width="${element.options.strokeWidth}" fill="none" stroke-linecap="round" stroke-linejoin="round" />`;
}

function buildSvg(width: number, height: number, content: string): string {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">
  ${content}
</svg>\n`;
}

for (const sketch of sketches) {
  const elements = sketch.generate();
  const paths = elements.map(drawableToSvg).join('\n  ');
  const svg = buildSvg(sketch.width, sketch.height, paths);
  const filePath = join(OUT_DIR, `${sketch.name}.svg`);
  writeFileSync(filePath, svg, 'utf-8');
  console.log(`Generated ${filePath}`);
}

console.log(`\n✅ All ${sketches.length} sketches generated in ${OUT_DIR}`);
