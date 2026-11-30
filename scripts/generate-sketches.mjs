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
    roughness: 1.5,
    stroke: '#1A1A18',
    strokeWidth: 1.5,
    fill: 'none',
  },
});

const sketches = [
  {
    // Corner bracket marks — technical drawing style, top-left + bottom-right
    name: 'hero-decoration',
    width: 280,
    height: 100,
    generate: () => [
      // top-left corner bracket
      generator.line(8, 30, 8, 8, { seed: 10, roughness: 1.2, strokeWidth: 1.8 }),
      generator.line(8, 8, 38, 8, { seed: 11, roughness: 1.2, strokeWidth: 1.8 }),
      // bottom-right corner bracket
      generator.line(242, 92, 272, 92, { seed: 12, roughness: 1.2, strokeWidth: 1.8 }),
      generator.line(272, 92, 272, 62, { seed: 13, roughness: 1.2, strokeWidth: 1.8 }),
      // subtle diagonal accent line
      generator.line(60, 85, 160, 85, { seed: 14, roughness: 2.0, strokeWidth: 1.0 }),
    ],
  },
  {
    // Caja de construcción del lightbox: el rectángulo que contiene la foto, sus
    // ejes y sus marcas de medida. Se traza antes de que la foto aparezca.
    name: 'lightbox-box',
    width: 640,
    height: 460,
    generate: () => [
      generator.line(18, 18, 622, 18, { seed: 900, roughness: 1.1 }),
      generator.line(622, 18, 622, 442, { seed: 901, roughness: 1.1 }),
      generator.line(622, 442, 18, 442, { seed: 902, roughness: 1.1 }),
      generator.line(18, 442, 18, 18, { seed: 903, roughness: 1.1 }),
      // ejes
      generator.line(320, 18, 320, 442, { seed: 904, roughness: 1.4, strokeWidth: 0.9 }),
      generator.line(18, 230, 622, 230, { seed: 905, roughness: 1.4, strokeWidth: 0.9 }),
      // marcas de medida sobre el eje horizontal
      generator.line(169, 221, 169, 239, { seed: 906, roughness: 0.8, strokeWidth: 0.9 }),
      generator.line(471, 221, 471, 239, { seed: 907, roughness: 0.8, strokeWidth: 0.9 }),
    ],
  },
  {
    // Single expressive underline — one confident stroke
    name: 'skills-underline',
    width: 320,
    height: 18,
    generate: () => [
      generator.line(0, 12, 320, 9, { seed: 20, roughness: 1.8, strokeWidth: 1.6 }),
    ],
  },
  {
    // Mountain silhouette — references landscape photography hobby
    name: 'about-decoration',
    width: 160,
    height: 70,
    generate: () => [
      // main peak
      generator.linearPath([[10, 65], [60, 15], [95, 42], [130, 8], [155, 65]], {
        seed: 30, roughness: 1.4, strokeWidth: 1.6,
      }),
      // horizon base line
      generator.line(5, 65, 155, 65, { seed: 31, roughness: 1.0, strokeWidth: 1.0 }),
    ],
  },
];

/**
 * @param {import('roughjs').Drawable} element
 * @returns {string}
 */
function drawableToSvg(element) {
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

function buildSvg(width, height, content) {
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
