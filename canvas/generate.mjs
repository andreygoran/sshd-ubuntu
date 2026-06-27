import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { chromium } from 'playwright';

const FONTDIR = '/root/.claude/skills/canvas-design/canvas-fonts';
const OUT = '/home/user/sshd-ubuntu/canvas';

const b64 = f => fs.readFileSync(path.join(FONTDIR, f)).toString('base64');
const face = (fam, file, weight = 400, style = 'normal') =>
  `@font-face{font-family:'${fam}';font-style:${style};font-weight:${weight};` +
  `src:url(data:font/ttf;base64,${b64(file)}) format('truetype');}`;

// ---- palette ----------------------------------------------------------------
const GROUND = '#EDE7D8';   // warm bone
const INK    = '#191712';   // warm near-black
const ACCENT = '#A8331F';   // oxidized madder, used only twice

// ---- the soul: an OpenSSH fingerprint drives a drunken-bishop walk ----------
const digest = crypto.createHash('sha256')
  .update('order, observed — a single walk through quiet entropy')
  .digest();                                   // 32 bytes
const FPR = 'SHA256:' + digest.toString('base64').replace(/=+$/, '');

// drunken bishop over the canonical 17 x 9 field
const COLS = 17, ROWS = 9;
const grid = Array.from({ length: ROWS }, () => new Array(COLS).fill(0));
let x = (COLS - 1) >> 1, y = (ROWS - 1) >> 1;     // start at centre
const start = [x, y];
for (const byte of digest) {
  let b = byte;
  for (let i = 0; i < 4; i++) {
    const d = b & 0x03;
    x += (d & 0x1) ? 1 : -1;
    y += (d & 0x2) ? 1 : -1;
    x = Math.max(0, Math.min(COLS - 1, x));
    y = Math.max(0, Math.min(ROWS - 1, y));
    grid[y][x] += 1;
    b >>= 2;
  }
}
const end = [x, y];
let maxV = 0;
for (const row of grid) for (const v of row) maxV = Math.max(maxV, v);

// ---- geometry ---------------------------------------------------------------
const W = 1080, H = 1440;
const MX = 132;                       // side margin
const fieldW = W - 2 * MX;            // 816
const cell = fieldW / COLS;           // ~48
const fieldH = cell * ROWS;
const fieldX = MX;
const fieldY = 486;

const cx = (c) => fieldX + (c + 0.5) * cell;
const cy = (r) => fieldY + (r + 0.5) * cell;

// ---- field: topographic accumulation rings ---------------------------------
let marks = '';
const maxR = cell * 0.40;
for (let r = 0; r < ROWS; r++) {
  for (let c = 0; c < COLS; c++) {
    const v = grid[r][c];
    const px = cx(c), py = cy(r);
    const isS = c === start[0] && r === start[1];
    const isE = c === end[0] && r === end[1];
    const col = (isS || isE) ? ACCENT : INK;
    if (v === 0 && !isS && !isE) {
      marks += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="0.9" fill="${INK}" opacity="0.13"/>`;
      continue;
    }
    const n = Math.min(Math.max(v, 1), 6);
    for (let k = 1; k <= n; k++) {
      const rr = (maxR * k) / n;
      const op = (isS || isE) ? 0.9 : 0.30 + 0.5 * (k / n);
      marks += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${rr.toFixed(2)}" ` +
        `fill="none" stroke="${col}" stroke-width="${(isS||isE?1.15:0.9).toFixed(2)}" opacity="${op.toFixed(2)}"/>`;
    }
    const dotR = 1.1 + 0.9 * (v / maxV);
    marks += `<circle cx="${px.toFixed(2)}" cy="${py.toFixed(2)}" r="${dotR.toFixed(2)}" fill="${col}" opacity="${(isS||isE)?1:0.85}"/>`;
  }
}

// faint trajectory of the walk (re-run to collect ordered points)
let tx = (COLS - 1) >> 1, ty = (ROWS - 1) >> 1;
let pts = [[tx, ty]];
for (const byte of digest) {
  let b = byte;
  for (let i = 0; i < 4; i++) {
    const d = b & 0x03;
    tx += (d & 0x1) ? 1 : -1; ty += (d & 0x2) ? 1 : -1;
    tx = Math.max(0, Math.min(COLS - 1, tx)); ty = Math.max(0, Math.min(ROWS - 1, ty));
    pts.push([tx, ty]); b >>= 2;
  }
}
const pathD = pts.map((p, i) => `${i ? 'L' : 'M'}${cx(p[0]).toFixed(1)} ${cy(p[1]).toFixed(1)}`).join(' ');

// ---- cartouche (authentic randomart border, rendered fine) -----------------
const bPad = cell * 0.55;
const bx = fieldX - bPad, by = fieldY - bPad;
const bw = fieldW + 2 * bPad, bh = fieldH + 2 * bPad;

// corner tick registration marks
const tick = 11;
const corner = (px, py, sx, sy) =>
  `<path d="M${px} ${py + sy*tick} L${px} ${py} L${px + sx*tick} ${py}" stroke="${INK}" stroke-width="1" fill="none"/>`;
const corners =
  corner(bx, by, 1, 1) + corner(bx + bw, by, -1, 1) +
  corner(bx, by + bh, 1, -1) + corner(bx + bw, by + bh, -1, -1);

// edge coordinate ticks (clinical)
let edgeTicks = '';
for (let c = 0; c <= COLS; c++) {
  const px = fieldX + c * cell;
  edgeTicks += `<line x1="${px.toFixed(1)}" y1="${(by).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(by-5).toFixed(1)}" stroke="${INK}" stroke-width="0.6" opacity="0.55"/>`;
  edgeTicks += `<line x1="${px.toFixed(1)}" y1="${(by+bh).toFixed(1)}" x2="${px.toFixed(1)}" y2="${(by+bh+5).toFixed(1)}" stroke="${INK}" stroke-width="0.6" opacity="0.55"/>`;
}
for (let r = 0; r <= ROWS; r++) {
  const py = fieldY + r * cell;
  edgeTicks += `<line x1="${(bx).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(bx-5).toFixed(1)}" y2="${py.toFixed(1)}" stroke="${INK}" stroke-width="0.6" opacity="0.55"/>`;
  edgeTicks += `<line x1="${(bx+bw).toFixed(1)}" y1="${py.toFixed(1)}" x2="${(bx+bw+5).toFixed(1)}" y2="${py.toFixed(1)}" stroke="${INK}" stroke-width="0.6" opacity="0.55"/>`;
}

// labels set into the top & bottom edges of the cartouche (randomart style)
const topLabel = 'ED25519 · 256';
const botLabel = 'SHA256';
const labelBox = (text, midx, midy) => {
  const w = text.length * 8.6 + 20;
  return `<rect x="${(midx - w/2).toFixed(1)}" y="${(midy - 11).toFixed(1)}" width="${w.toFixed(1)}" height="22" fill="${GROUND}"/>` +
    `<text x="${midx.toFixed(1)}" y="${(midy+4).toFixed(1)}" text-anchor="middle" font-family="DMMono" font-size="11.5" letter-spacing="2.5" fill="${INK}">${text}</text>`;
};

// ---- helpers for text -------------------------------------------------------
const T = (x, y, s, { f='DMMono', size=12, ls=0, anchor='start', fill=INK, op=1, weight=400 } = {}) =>
  `<text x="${x}" y="${y}" font-family="${f}" font-weight="${weight}" font-size="${size}" letter-spacing="${ls}" text-anchor="${anchor}" fill="${fill}" opacity="${op}">${s}</text>`;

// fingerprint split for elegant setting
const fpr = FPR;

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><style>
${face('Italiana','Italiana-Regular.ttf')}
${face('DMMono','DMMono-Regular.ttf')}
${face('JetMono','JetBrainsMono-Regular.ttf')}
${face('Jura','Jura-Light.ttf',300)}
text{ -webkit-font-smoothing:antialiased; }
</style></defs>

<rect width="${W}" height="${H}" fill="${GROUND}"/>

<!-- ===== top matter ===== -->
<line x1="${MX}" y1="150" x2="${W-MX}" y2="150" stroke="${INK}" stroke-width="1"/>
${T(MX, 142, 'ATLAS OF INVISIBLE THINGS', {f:'DMMono', size:11, ls:3.5, op:0.7})}
${T(W-MX, 142, 'PL. 01', {f:'DMMono', size:11, ls:3.5, op:0.7, anchor:'end'})}

${T(W/2, 252, 'Quiet Entropy', {f:'Italiana', size:78, anchor:'middle', ls:1})}
${T(W/2, 300, 'O R D E R ,   O B S E R V E D', {f:'DMMono', size:13, ls:6, anchor:'middle', op:0.78})}
${T(W/2, 332, 'the precipitation of structure from noise', {f:'Jura', size:15, ls:1.5, anchor:'middle', op:0.6, weight:300})}

<!-- ===== specimen field ===== -->
<rect x="${bx.toFixed(1)}" y="${by.toFixed(1)}" width="${bw.toFixed(1)}" height="${bh.toFixed(1)}" fill="none" stroke="${INK}" stroke-width="1"/>
${corners}
${edgeTicks}
<path d="${pathD}" fill="none" stroke="${INK}" stroke-width="0.7" opacity="0.11" stroke-linejoin="round" stroke-linecap="round"/>
${marks}
${labelBox(topLabel, bx + bw/2, by)}
${labelBox(botLabel, bx + bw/2, by + bh)}

<!-- start / end micro glyphs -->
${T(cx(start[0]) + cell*0.40, cy(start[1]) - cell*0.34, 'S', {f:'DMMono', size:10.5, fill:ACCENT, ls:0, anchor:'middle'})}
${T(cx(end[0]) + cell*0.40, cy(end[1]) - cell*0.34, 'E', {f:'DMMono', size:10.5, fill:ACCENT, ls:0, anchor:'middle'})}

<!-- ===== lower matter ===== -->
${T(W/2, fieldY + fieldH + 132, 'FIG. I — FIELD OF A SINGLE WALK', {f:'DMMono', size:12.5, ls:4, anchor:'middle', op:0.82})}
${T(W/2, fieldY + fieldH + 160, 'seventeen by nine · eight strata · one origin, one terminus', {f:'Jura', size:14, ls:1, anchor:'middle', op:0.58, weight:300})}

<line x1="${W/2-46}" y1="${fieldY+fieldH+196}" x2="${W/2+46}" y2="${fieldY+fieldH+196}" stroke="${ACCENT}" stroke-width="1.2"/>

${T(W/2, fieldY + fieldH + 248, fpr, {f:'JetMono', size:14.5, ls:0.5, anchor:'middle', op:0.9})}
${T(W/2, fieldY + fieldH + 272, 'F I N G E R P R I N T', {f:'DMMono', size:9.5, ls:5, anchor:'middle', op:0.45})}

<!-- ===== colophon ===== -->
<line x1="${MX}" y1="${H-118}" x2="${W-MX}" y2="${H-118}" stroke="${INK}" stroke-width="0.7" opacity="0.6"/>
${T(MX, H-94, 'QUIET ENTROPY', {f:'DMMono', size:10, ls:3, op:0.72})}
${T(W/2, H-94, 'ATLAS OF INVISIBLE THINGS', {f:'DMMono', size:10, ls:3, anchor:'middle', op:0.55})}
${T(W-MX, H-94, 'No. 01 / I', {f:'DMMono', size:10, ls:3, anchor:'end', op:0.72})}
</svg>`;

const svg2 = svg;
fs.writeFileSync(path.join(OUT, 'quiet-entropy.svg'), svg2);

const html = `<!doctype html><html><head><meta charset="utf-8"><style>
html,body{margin:0;padding:0;background:${GROUND}} svg{display:block}
</style></head><body>${svg2}</body></html>`;
fs.writeFileSync(path.join(OUT, '_preview.html'), html);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 3 });
await page.goto('file://' + path.join(OUT, '_preview.html'));
await page.waitForTimeout(400);
await page.locator('svg').screenshot({ path: path.join(OUT, 'quiet-entropy.png') });
await page.pdf({ path: path.join(OUT, 'quiet-entropy.pdf'), width: `${W}px`, height: `${H}px`, printBackground: true });
await browser.close();
console.log('FPR =', FPR, '| maxV =', maxV, '| start', start, 'end', end);
console.log('done');
