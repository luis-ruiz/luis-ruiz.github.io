import sharp from 'sharp';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { existsSync } from 'node:fs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const INPUT = join(__dirname, '..', 'public', 'og-image-base.jpg');
const OUTPUT = join(__dirname, '..', 'public', 'og-image.jpg');

if (!existsSync(INPUT)) {
  console.error('❌ Missing public/og-image-base.jpg — place the raw Artlist image there.');
  process.exit(1);
}

// Text overlay via SVG composited onto the image
const width = 1200;
const height = 630;

// Name and title text as SVG overlay
const textSvg = `
<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
  <!-- Semi-transparent left panel for readability -->
  <rect x="0" y="0" width="520" height="${height}" fill="rgba(250,250,248,0.82)" />

  <!-- Vertical accent line -->
  <rect x="500" y="60" width="2" height="510" fill="#2B3A52" opacity="0.3" />

  <!-- Name -->
  <text
    x="60"
    y="240"
    font-family="Georgia, serif"
    font-size="62"
    font-weight="600"
    fill="#1A1A18"
    letter-spacing="-1"
  >Luis Ruiz</text>

  <!-- Title line 1 -->
  <text
    x="60"
    y="300"
    font-family="Arial, sans-serif"
    font-size="22"
    font-weight="400"
    fill="#64748B"
    letter-spacing="0.5"
  >Software Development Manager</text>

  <!-- Title line 2 -->
  <text
    x="60"
    y="330"
    font-family="Arial, sans-serif"
    font-size="22"
    font-weight="400"
    fill="#64748B"
    letter-spacing="0.5"
  >&amp; IT Enthusiast</text>

  <!-- Sketch underline below name -->
  <path
    d="M 60 258 Q 180 262 300 257 Q 380 254 440 259"
    stroke="#2B3A52"
    stroke-width="1.5"
    fill="none"
    opacity="0.6"
  />

  <!-- Domain -->
  <text
    x="60"
    y="420"
    font-family="Arial, sans-serif"
    font-size="18"
    font-weight="400"
    fill="#2B3A52"
    letter-spacing="1"
  >lruiz.mx</text>
</svg>
`;

const svgBuffer = Buffer.from(textSvg);

const image = await sharp(INPUT)
  .resize(width, height, { fit: 'cover', position: 'center' })
  .composite([{ input: svgBuffer, top: 0, left: 0 }])
  .jpeg({ quality: 82, mozjpeg: true })
  .toFile(OUTPUT);

console.log(`✅ OG image generated → public/og-image.jpg (${Math.round(image.size / 1024)}KB)`);
