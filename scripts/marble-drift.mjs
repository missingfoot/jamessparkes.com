// Copies Marble Drift (github.com/missingfoot/ball-game) into the site as the phone avatar's second game,
// with a few changes for living inside the About page. The original game is never edited: rerun this
// after it changes.
//
//   node scripts/marble-drift.mjs ../ball-game/index.html
//
// Writes public/games/marble-drift/index.html. The changes, all here, all small:
// - ?hudTop=N moves the top-right score down N pixels, below the site's Quit button.
// - ?face=URL draws that picture on the ball instead of the marble, like the breaker's avatar ball.
// - The game-over screen's "restart from level 1" link becomes "Quit game", which tells the
//   About page to close the game (a "marble-drift-quit" message).
// Each change checks its anchor text is there, so a changed original fails loudly rather than quietly.

import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const src = process.argv[2];
if (!src) {
    console.error('Usage: node scripts/marble-drift.mjs <path to ball-game/index.html>');
    process.exit(1);
}
const out = resolve(dirname(fileURLToPath(import.meta.url)), '../public/games/marble-drift/index.html');
let html = readFileSync(src, 'utf8');

function swap(find, replace) {
    if (html.split(find).length !== 2) throw new Error('Marble Drift has changed, anchor not found once:\n' + find);
    html = html.replace(find, () => replace);
}

// Settings from the About page
swap(`let W = 0, H = 0, DPR = 1;`, `let W = 0, H = 0, DPR = 1;
// jamessparkes.com: settings from the About page that opens this in a frame
const SITE = new URLSearchParams(location.search);
const HUD_TOP = Math.max(0, +SITE.get('hudTop') || 0);   // room for the site's Quit button, top right
const FACE = (() => {                                      // a picture to draw on the ball
  const url = SITE.get('face');
  if (!url || !url.startsWith('/')) return null;           // same site only
  const img = new Image(); img.src = url; return img;
})();
const quitToSite = () => { try { parent.postMessage('marble-drift-quit', location.origin); } catch (e) {} };`);

// Top-right score, below the Quit button
swap(`    text(best, W - u * 0.8, u * 1.2, u * 0.8, 'right');
    icon('trophy', W - u * 0.8 - bwid - u * 0.7, u * 1.2, u * 0.85, '#fff', false, 2.4);`,
`    text(best, W - u * 0.8, HUD_TOP + u * 1.2, u * 0.8, 'right');
    icon('trophy', W - u * 0.8 - bwid - u * 0.7, HUD_TOP + u * 1.2, u * 0.85, '#fff', false, 2.4);`);
swap(`text('LV ' + (zoneIdx + 1), W - u * 0.8, u * 2.4,`, `text('LV ' + (zoneIdx + 1), W - u * 0.8, HUD_TOP + u * 2.4,`);

// "restart from level 1" becomes "Quit game", always there on the game-over screen
swap(`    if (checkpoint.lvl > 0) add('restart', 'skipBack', 'restart from level 1', H * (isTouch ? 0.9 : 0.86), false, true);`,
`    add('quit', 'x', 'quit game', H * (isTouch ? 0.9 : 0.86), false, true);`);
swap(`  if (steerMode == 'tilt') askTilt();
  pressStart(id == 'restart');`,
`  if (id == 'quit') { quitToSite(); return; }
  if (steerMode == 'tilt') askTilt();
  pressStart(id == 'restart');`);
swap(`  skipBack: [`, `  x: ['M18 6 6 18', 'm6 6 12 12'],
  skipBack: [`);
swap(`if (!isTouch) text(checkpoint.lvl > 0 ? 'SPACE: retry    R: restart    V: view' : 'SPACE: retry    V: view',`,
     `if (!isTouch) text('SPACE: retry    V: view',`);

// The face on the ball: it always faces you and spins as the ball rolls sideways, like the breaker's
// ball, with a soft dark rim and the marble's own gloss on top so it still reads as a sphere
swap(`  // stacked circles: each smaller, brighter, nudged toward the light
  const N = 40;`,
`  if (FACE && FACE.complete && FACE.naturalWidth) {
    ctx.save();
    ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.clip();
    ctx.translate(cx, cy); ctx.rotate(-rollSide);
    ctx.drawImage(FACE, -rad, -rad, rad * 2, rad * 2);
    ctx.restore();
    const rim = ctx.createRadialGradient(cx - rad * 0.3, cy - rad * 0.35, rad * 0.4, cx, cy, rad);
    rim.addColorStop(0, 'rgba(6,20,60,0)'); rim.addColorStop(1, 'rgba(6,20,60,0.55)');
    ctx.fillStyle = rim; ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
  } else {
  // stacked circles: each smaller, brighter, nudged toward the light
  const N = 40;`);
swap(`    ctx.ellipse(sx, sy, pr * rad * face, pr * rad, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();`,
`    ctx.ellipse(sx, sy, pr * rad * face, pr * rad, ang, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  }`);
swap(`  hl.addColorStop(0, 'rgba(255,255,255,0.85)');`,
     `  hl.addColorStop(0, FACE && FACE.naturalWidth ? 'rgba(255,255,255,0.45)' : 'rgba(255,255,255,0.85)');`);

// Keep it out of search results: it only makes sense inside the About page
swap(`<title>Marble Drift</title>`, `<title>Marble Drift</title>
<meta name="robots" content="noindex">`);

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html);
console.log('Wrote ' + out);
