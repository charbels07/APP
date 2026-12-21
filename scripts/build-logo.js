/**
 * The app's icons, drawn from the logo's source (assets/brand/dalt-aac-logo.svg, the "Dālt AAC"
 * page of the owner's logo file, letters already turned into shapes).
 * Run: npm run build:logo
 */
const fs = require('fs');
const path = require('path');
const sharp = require('sharp');

const root = path.join(__dirname, '..');
const source = fs.readFileSync(path.join(root, 'assets/brand/dalt-aac-logo.svg'), 'utf8');
const NAVY = '#32344B';

/** The logo seen through `box` ("x y width height" of the 1500 × 1500 page). */
function drawing({ box = '0 0 1500 1500', background = true, word = true, white = false, round = 0 }) {
  const [x, y, w, h] = box.split(' ').map(Number);
  let svg = source.replace(/width="1500" height="[\d.]+" viewBox="[^"]+"/, `viewBox="${box}"`);
  if (!word) svg = svg.replace(/<g id="word">[\s\S]*<\/g>\n<\/svg>/, '</svg>');
  if (white) svg = svg.replace(/fill="rgb\([^"]+\)"/g, 'fill="#FFFFFF"');
  if (background) {
    const r = round * w;
    svg = svg.replace(/(<svg[^>]*>)/, `$1<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${NAVY}"/>`);
  }
  return Buffer.from(svg);
}

async function png(file, size, options, flat = false) {
  let img = sharp(drawing(options), { density: 300 }).resize(size, size);
  if (flat) img = img.flatten({ background: NAVY }).removeAlpha();
  await img.png({ compressionLevel: 9 }).toFile(path.join(root, file));
  console.log(file, size);
}

// Bird and name, with room around them: Android cuts its icons to a circle or a rounded square.
const ADAPTIVE = '-350 -369 2200 2200';
// The bird alone, for the small sizes where the name could not be read.
const BIRD = '150 30 1200 1200';

(async () => {
  await png('assets/icon.png', 1024, {}, true);
  await png('assets/splash-icon.png', 1024, {}, true);
  await png('public/icon-512.png', 512, {}, true);
  await png('public/icon-192.png', 192, {}, true);
  await png('assets/favicon.png', 48, { box: BIRD, word: false, round: 0.2 });
  await png('assets/android-icon-foreground.png', 512, { box: ADAPTIVE, background: false });
  await png('assets/android-icon-monochrome.png', 432, { box: ADAPTIVE, background: false, white: true });
  await sharp({ create: { width: 512, height: 512, channels: 4, background: NAVY } })
    .png()
    .toFile(path.join(root, 'assets/android-icon-background.png'));
})();
