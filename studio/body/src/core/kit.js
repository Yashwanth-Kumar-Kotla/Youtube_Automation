// Inside Out engine: the COMPONENT ZOO. Every reusable thing on screen lives here.
// All functions draw immediately with the shared ctx, in 1080x1920 canvas pixels unless a scale is given.
import { ctx, C, W, H, TAU, lerp, clamp, rnd, rr, circle, ell, line, fillAll, bigText } from './lib.js';

// ═════════════════════════ PROPS ═════════════════════════
/** a piece of gum (pill shape). s = scale (1 = 80x52 px) */
export function gum(x, y, s, rot = 0, sx = 1, sy = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s * sy);
  rr(-40, -26, 80, 52, 24); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  ell(-14, -11, 14, 6, C.white, -0.3);
  circle(14, 8, 4, '#E2DCD0'); circle(24, -4, 3, '#E2DCD0'); circle(-4, 10, 3, '#E2DCD0');
  ctx.restore();
}


/** the J-shaped stomach (flat, pink, highlight). s = scale; pulse 0..1 swells it */
function stomachPath() {
  ctx.beginPath(); ctx.moveTo(-30, -110);
  ctx.bezierCurveTo(-30, -40, -120, -20, -100, 50);
  ctx.bezierCurveTo(-80, 120, 40, 120, 90, 60);
  ctx.bezierCurveTo(120, 25, 110, -10, 95, -20);
}

export function stomach(x, y, s, pulse = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stomachPath(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92 + pulse * 14; ctx.stroke();
  stomachPath(); ctx.strokeStyle = C.pink; ctx.lineWidth = 80 + pulse * 14; ctx.stroke();
  ctx.save(); ctx.translate(-8, -8); stomachPath(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.7; ctx.lineWidth = 22; ctx.stroke(); ctx.restore();
  ctx.restore();
}

/** the stomach's top opening in local units (where the esophagus joins), for a stomach drawn at (x, y, s) */
export const stomachTop = (x, y, s) => [x - 30 * s, y - 110 * s];


/** flat heart icon. beat 0..1 scales it up */
export function heart(x, y, s, beat = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + beat * 0.12), s * (1 + beat * 0.12));
  const p = () => { ctx.beginPath(); ctx.moveTo(0, 70); ctx.bezierCurveTo(-150, -20, -90, -130, 0, -60); ctx.bezierCurveTo(90, -130, 150, -20, 0, 70); };
  p(); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.save(); ctx.translate(-6, -6); ctx.scale(0.92, 0.92); p(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  ell(-48, -52, 22, 12, C.pinkLight, -0.6);
  ctx.restore();
}


/** stopwatch. ang = hand angle in radians */
export function stopwatch(x, y, s, ang) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -226, 12, i % 3 === 0 ? 44 : 26, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.rotate(ang); rr(-9, -200, 18, 220, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.watch);
  ctx.restore();
}


/** tear-off calendar card: big number + word under it. Card is 600x680 at s = 1 */
export function calendar(x, y, s, big, small, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-300, -340, 600, 680, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-300, -340, 600, 170, [46, 46, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 10; ctx.stroke();
  for (const bx of [-150, 150]) { rr(bx - 18, -390, 36, 100, 18); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'alphabetic';
  ctx.font = '900 330px Inter'; { const bw = ctx.measureText(big).width; if (bw > 530) ctx.font = `900 ${Math.floor(330 * 530 / bw)}px Inter`; } ctx.fillText(big, 0, big.length > 3 && small ? 130 : 170);   // long text (a year) shrinks to fit
  ctx.font = '900 92px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(small, 0, 285); ctx.letterSpacing = '0px';
  ctx.restore();
}


// ═════════════════════════ GRAPHICS ═════════════════════════
/** dark rounded label ("GUM BASE"). sc animates the pop */
export function pill(text, x, y, size, bg = C.ink, fg = C.white, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.6;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** label with a pointer line down to a target point */
export function tag(text, x, y, tx, ty, size = 60, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(sc); line([[x, y], [tx, ty]], C.ink, 8); ctx.restore();
  pill(text, x, y, size, C.ink, C.white, sc);
}

/** the danger X (red, ink outline). a = alpha, thin = stroke width multiplier (0.5 = thinner X, shows what's under it) */
export function redX(x, y, s, a = 1, thin = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = a; ctx.lineCap = 'round';
  for (const [w, c] of [[96 * thin, C.ink], [72 * thin, C.red]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(-230, -230); ctx.lineTo(230, 230); ctx.moveTo(230, -230); ctx.lineTo(-230, 230); ctx.stroke(); }
  ctx.restore();
}

/** flat red arrow pointing along ang (radians). len in px */
export function arrow(x, y, len, ang = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = a;
  ctx.beginPath(); ctx.moveTo(-len / 2, -28); ctx.lineTo(len / 2 - 110, -28); ctx.lineTo(len / 2 - 110, -80); ctx.lineTo(len / 2, 0);
  ctx.lineTo(len / 2 - 110, 80); ctx.lineTo(len / 2 - 110, 28); ctx.lineTo(-len / 2, 28); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** red warning triangle with "!" */
export function warning(x, y, s) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(0, -130); ctx.lineTo(140, 110); ctx.lineTo(-140, 110); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 40; ctx.strokeStyle = C.red; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  rr(-14, -60, 28, 110, 14); ctx.fillStyle = C.white; ctx.fill(); circle(0, 82, 17, C.white);
  ctx.restore();
}

/** "enzyme" chomper: pink pac-man. open = mouth angle (rad), flip = face left */
export function chomper(x, y, r, open, flip) {
  ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, open, TAU - open); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.lineWidth = 6; ctx.strokeStyle = C.pinkDark; ctx.stroke(); circle(r * 0.15, -r * 0.5, r * 0.13, C.ink);
  ctx.restore();
}

/** impact burst (yellow rays) */
export function burst(x, y, s, a) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = a; ctx.strokeStyle = C.yellow; ctx.lineCap = 'round'; ctx.lineWidth = 12;
  for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.beginPath(); ctx.moveTo(Math.cos(an) * 30 * s, Math.sin(an) * 30 * s); ctx.lineTo(Math.cos(an) * 80 * s, Math.sin(an) * 80 * s); ctx.stroke(); }
  ctx.restore();
}

/** horizontal speed lines trailing left of (x, y) */
export function speedLines(x, y, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; for (let i = 0; i < 5; i++) line([[x - 80 - i * 20, y - 60 + i * 30], [x - 260 - i * 40, y - 60 + i * 30]], C.ink, 10); ctx.restore();
}

/** three "shock" strokes around a point (head reaction) */
export function shockLines(x, y, r, a) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a;
  for (const an of [-2.4, -Math.PI / 2, -0.75]) line([[x + Math.cos(an) * r, y + Math.sin(an) * r], [x + Math.cos(an) * (r + 70), y + Math.sin(an) * (r + 70)]], C.ink, 14);
  ctx.restore();
}


// ═════════════════════════ BACKGROUNDS ═════════════════════════
/** (A) real world: a simple room with a window, framed picture, plant and floor */
export function room() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1560, W + 600, 700);
  rr(600, 230, 360, 440, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(720, 360, 70, 30, C.white); ell(770, 345, 50, 34, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
  rr(110, 330, 200, 150, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(124, 344, 172, 122, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(124, 466); ctx.lineTo(190, 390); ctx.lineTo(240, 440); ctx.lineTo(270, 410); ctx.lineTo(296, 466); ctx.fillStyle = '#E0956B'; ctx.fill();
  for (const [x, y, r] of [[130, 1170, -0.5], [170, 1140, 0], [210, 1170, 0.5], [150, 1110, -0.2], [195, 1105, 0.25]]) ell(x, y, 26, 62, C.leaf, r);
  rr(110, 1200, 120, 130, 14); ctx.fillStyle = C.pot; ctx.fill();
}

/** (B) x-ray: navy film with a cyan grid and a sweeping scan line */
export function xray(t) {
  fillAll(C.navy);
  ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.07; ctx.lineWidth = 2;
  for (let x = 0; x <= W; x += 90) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
  for (let y = 0; y <= H; y += 90) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  const sy = ((t * 700) % (H + 400)) - 200;
  ctx.globalAlpha = 0.1; ctx.fillStyle = C.cyan; ctx.fillRect(-300, sy, W + 600, 70);
  ctx.globalAlpha = 0.25; ctx.fillRect(-300, sy + 66, W + 600, 6); ctx.globalAlpha = 1;
}

/** (C) inside the stomach: wobbling pink wall, folds, acid pool (acid = 0..1 strength), rising bubbles */
export function insideStomach(t, acid = 1) {
  fillAll(C.stomachBg);
  for (let i = 0; i < 7; i++) circle(rnd(i) * W + Math.sin(t + i) * 20, rnd(i + 9) * H + Math.cos(t * 0.8 + i) * 20, 120 + rnd(i + 3) * 140, C.stomachBgDark);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.05) {
    const r = 1 + 0.035 * Math.sin(3 * a + t * 2) + 0.02 * Math.sin(5 * a - t * 3);
    const x = 540 + 480 * r * Math.cos(a), y = 880 + 660 * r * Math.sin(a); a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = C.stomachFold; ctx.lineWidth = 20; ctx.lineCap = 'round';
  for (let i = 0; i < 5; i++) { const y0 = 360 + i * 120; ctx.beginPath(); for (let x = 80; x <= 1000; x += 20) { const y = y0 + Math.sin(x * 0.012 + t * 1.5 + i) * 26; x === 80 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  if (acid > 0) {
    ctx.beginPath(); ctx.moveTo(0, H); for (let x = 0; x <= W; x += 20) ctx.lineTo(x, 1180 + Math.sin(x * 0.015 + t * 3) * 18); ctx.lineTo(W, H); ctx.closePath();
    ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.55 * acid; ctx.fill(); ctx.globalAlpha = 1;
    for (let i = 0; i < 16; i++) {
      const ph = (t * 0.6 + rnd(i)) % 1; ctx.globalAlpha = 0.85 * (1 - ph) * acid;
      ctx.beginPath(); ctx.arc(120 + rnd(i + 20) * 840 + Math.sin(t * 3 + i) * 12, 1400 - ph * 700, 10 + rnd(i + 5) * 18, 0, TAU);
      ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.stroke();
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}


// ═════════════════════════ INTESTINE ═════════════════════════
/** serpentine gut path (5 rows) filling the upper screen; returns { pts, at(u) -> [x, y, angle], draw() } */
export function makeGut({ L = 210, R = 870, r = 100, y0 = 320, rows = 5 } = {}) {
  const pts = [];
  for (let y = y0 - 260; y < y0; y += 8) pts.push([L, y]);
  for (let row = 0; row < rows; row++) {
    const y = y0 + row * 2 * r, ltr = row % 2 === 0;
    for (let i = 0; i <= 60; i++) pts.push([ltr ? lerp(L, R, i / 60) : lerp(R, L, i / 60), y]);
    if (row < rows - 1) { const cy = y + r; for (let i = 1; i <= 24; i++) { const k = i / 24, a = ltr ? -Math.PI / 2 + k * Math.PI : -Math.PI / 2 - k * Math.PI; pts.push([(ltr ? R : L) + r * Math.cos(a), cy + r * Math.sin(a)]); } }
  }
  const last = pts[pts.length - 1]; for (let x = last[0]; x < 1250; x += 10) pts.push([x, last[1]]);
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  const draw = ({ ghost = 0 } = {}) => {
    const path = () => { ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]); for (const q of pts) ctx.lineTo(q[0], q[1]); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    if (ghost > 0) {      // x-ray film version: faint cyan tube only (soft tissue on a film)
      ctx.save(); ctx.globalAlpha = 0.22 * ghost; path(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 92; ctx.stroke();
      ctx.globalAlpha = 0.5 * ghost; path(); ctx.strokeStyle = C.xnavy; ctx.lineWidth = 60; ctx.stroke(); ctx.restore(); return;
    }
    path(); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.25; ctx.lineWidth = 112; ctx.stroke(); ctx.globalAlpha = 1;
    path(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 92; ctx.stroke();
    path(); ctx.strokeStyle = C.pink; ctx.lineWidth = 76; ctx.stroke();
    path(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.6; ctx.lineWidth = 22; ctx.stroke(); ctx.globalAlpha = 1;
  };
  return { pts, at, draw };
}

/** a straight gut segment across the screen at y (close-up). Returns nothing; draw blockages on top */
export function gutTube(y, t = 0, width = 300) {
  const tube = () => { ctx.beginPath(); for (let x = -150; x <= 1230; x += 20) { const yy = y + Math.sin(x * 0.006 + t * 0.5) * 20; x === -150 ? ctx.moveTo(x, yy) : ctx.lineTo(x, yy); } };
  ctx.lineCap = 'round';
  tube(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = width + 30; ctx.stroke();
  tube(); ctx.strokeStyle = C.pink; ctx.lineWidth = width; ctx.stroke();
  tube(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.5; ctx.lineWidth = width * 0.2; ctx.stroke(); ctx.globalAlpha = 1;
}


// ═════════════════════════ CHARACTER ═════════════════════════
// One hero: flat man, blue tee, navy pants. Origin = chest centre; at s = 1 he is ~950 px tall (head top -480, feet +620).
// Arm poses are elbow/hand points for the RIGHT arm (the left mirrors). Blend them with armPose(a, b, t).
export const ARM = {
  down: { e: [172, 0], h: [176, 138] },
  mouth: { e: [220, -50], h: [58, -262] },     // hand at the mouth (eating, gasp)
  point: { e: [240, -90], h: [205, -300] },    // index finger up (pass finger: angle)
  wave: { e: [250, -120], h: [300, -330] },
  hip: { e: [250, 20], h: [150, 110] },
};

export const armPose = (a, b, t) => ({ e: [lerp(a.e[0], b.e[0], t), lerp(a.e[1], b.e[1], t)], h: [lerp(a.h[0], b.h[0], t), lerp(a.h[1], b.h[1], t)] });

/** mouth position in the man's local coords (for things going in / out of the mouth) */
export const MOUTH = [0, -272];

/** points along the food path in local coords: mouth -> throat -> stomach top -> inside stomach */
export const FOOD_PATH = [[0, -262], [0, -200], [-4, -80], [-12, 58]];


function arm(side, pose, finger, xr) {
  const sx = side, sh = [140 * sx, -170], e = [pose.e[0] * sx, pose.e[1]], h = [pose.h[0] * sx, pose.h[1]];
  const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
  if (xr) {
    line([sh, e], C.cyan, 58); line([e, h], C.cyan, 52);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 38, 32, C.cyan); ctx.restore();
    if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-15, -90, 30, 88, 15); ctx.fillStyle = C.cyan; ctx.fill(); rr(-10, -85, 20, 78, 10); ctx.fillStyle = C.xnavy; ctx.fill(); line([[0, -76], [0, -10]], C.cyan, 6); ctx.restore(); }
    line([sh, e], C.xnavy, 48); line([e, h], C.xnavy, 42);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 33, 27, C.xnavy); for (const k of [-12, 0, 12]) line([[-10, k * 0.8], [28, k]], C.cyan, 6); ctx.restore();
    line([sh, e], C.cyan, 13); circle(e[0], e[1], 11, C.cyan);
    const nx = -(h[1] - e[1]), ny = h[0] - e[0], nl = Math.hypot(nx, ny) || 1, ox = nx / nl * 7, oy = ny / nl * 7;
    line([[e[0] + ox, e[1] + oy], [h[0] + ox, h[1] + oy]], C.cyan, 7); line([[e[0] - ox, e[1] - oy], [h[0] - ox, h[1] - oy]], C.cyan, 7);
    return;
  }
  line([sh, e], _sk, 50); line([e, h], _sk, 44);
  if (_coat) { const wr = [lerp(e[0], h[0], 0.7), lerp(e[1], h[1], 0.7)]; line([sh, e, wr], COAT_D, 70); line([sh, e, wr], C.white, 60); }   // long lab-coat sleeve
  else line([sh, [lerp(sh[0], e[0], 0.55), lerp(sh[1], e[1], 0.55)]], _shirt[0], 72);       // short sleeve
  if (finger != null) { ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(finger); rr(-11, -86, 22, 80, 11); ctx.fillStyle = _sk; ctx.fill(); ctx.restore(); }
  ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 34, 28, _sk); ell(-2, -sx * 22, 15, 10, _sk, -0.5 * sx); ctx.restore();
}

function torsoPath() {
  ctx.beginPath(); ctx.moveTo(-50, -214);
  ctx.bezierCurveTo(-130, -214, -162, -196, -164, -120); ctx.lineTo(-140, 192); ctx.quadraticCurveTo(-138, 210, -120, 210);
  ctx.lineTo(120, 210); ctx.quadraticCurveTo(138, 210, 140, 192); ctx.lineTo(164, -120); ctx.bezierCurveTo(162, -196, 130, -214, 50, -214); ctx.closePath();
}

function skeletonTorso(pulse, lungSq = null, dia = null) {
  ctx.save(); torsoPath(); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-170, -220, 340, 440);
  if (lungSq != null) lungs(0, -40, 1, lungSq);
  if (dia != null) diaphragm(0, 0, 1, dia, _diaHi);
  for (let y = -192; y < 200; y += 32) { rr(-14, y, 28, 24, 7); ctx.fillStyle = C.cyan; ctx.globalAlpha = 0.9; ctx.fill(); }
  ctx.globalAlpha = 1; ctx.strokeStyle = C.cyan; ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    ctx.lineWidth = 13; ctx.beginPath(); ctx.moveTo(sd * 22, -186); ctx.quadraticCurveTo(sd * 80, -202, sd * 146, -180); ctx.stroke();
    for (let i = 0; i < 6; i++) { const y = -150 + i * 37; ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(sd * 18, y); ctx.quadraticCurveTo(sd * 152, y - 26, sd * 116, y + 56); ctx.stroke(); }
    ctx.lineWidth = 12; ctx.beginPath(); ctx.ellipse(sd * 72, 232, 74, 46, 0, Math.PI, TAU); ctx.stroke();
  }
  if (lungSq == null) { line([[0, -205], [-4, -80]], C.pink, 22); stomach(20, 10, 0.8, pulse); }
  ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.8; torsoPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
}

function head(o) {
  ctx.save(); ctx.translate(0, -350);
  const HC = o.hairCol || C.hair;
  ell(0, -34, 116, 94, HC);
  for (const sd of [-1, 1]) { ell(sd * 104, 14, 22, 28, _sk); ell(sd * 106, 14, 10, 15, C.skinShade); }
  ell(0, 12, 102, 112, _sk);
  if (o.green > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(0, 12, 102, 112, 0, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.55 * clamp(o.green); ell(0, 78, 120, 78, QUEASY_G); ctx.restore(); }   // queasy green tinge (lower face)
  if (o.blush > 0) { ctx.save(); ctx.globalAlpha = 0.13 * clamp(o.blush); ell(0, 34, 92, 86, C.red); ctx.restore(); }   // faint all-over flush
  // fringe with side part
  ctx.beginPath(); ctx.moveTo(-104, -6); ctx.quadraticCurveTo(-118, -112, -14, -124); ctx.quadraticCurveTo(96, -132, 112, -26);
  ctx.quadraticCurveTo(92, -70, 40, -74); ctx.quadraticCurveTo(-20, -76, -58, -50); ctx.quadraticCurveTo(-86, -34, -104, -6); ctx.closePath();
  ctx.fillStyle = HC; ctx.fill(); rr(-106, -40, 18, 46, 8); ctx.fill(); rr(88, -40, 18, 46, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-60, -98); ctx.quadraticCurveTo(0, -118, 62, -96); ctx.strokeStyle = o.hairCol ? C.white + '88' : C.hairHi; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke();
  // brows: brow 0..1 raises them; smirk tilts
  const br = (o.brow || 0) * 16, tl = o.smirk ? 1 : 0, fr = o.frown ? 1 : 0, sa = clamp(o.sad || 0);   // sad: inner brow ends up
  ctx.strokeStyle = o.browCol || (o.hairCol ? '#8E877B' : C.hair); ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-66, -26 - br - fr * 6 + sa * 8); ctx.quadraticCurveTo(-44, -40 - br - tl * 4 - sa * 2, -20, -32 - br + tl * 6 + fr * 12 - sa * 14); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, -32 - br - tl * 8 + fr * 12 - sa * 14); ctx.quadraticCurveTo(44, -42 - br - tl * 10 - sa * 2, 66, -28 - br - tl * 6 - fr * 6 + sa * 8); ctx.stroke();
  // eyes: 'n' | 'wide' | 'closed' | 'squeeze' (squeezed shut > <, scrunched nose: mid-sneeze)
  if (o.eyes === 'wide') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 40, 6, 24, 27, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(sd * 40, 8, 12, C.ink); circle(sd * 40 + 4, 3, 4, C.white); }
  } else if (o.eyes === 'squeeze') {   // squeezed shut: > <
    ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 40 + sd * 16, -8); ctx.lineTo(sd * 40 - sd * 10, 4); ctx.lineTo(sd * 40 + sd * 16, 16); ctx.stroke(); }
    ctx.strokeStyle = C.skinShade; ctx.lineWidth = 5; for (const dy of [8, 18]) { ctx.beginPath(); ctx.moveTo(-6, dy); ctx.lineTo(6, dy); ctx.stroke(); }
  } else if (o.eyes === 'wink') {   // left eye open (dot), right eye closed arc: the wink to camera
    ell(-40, 6, 11, 14, C.ink); circle(-36, 1, 4, C.white);
    ctx.beginPath(); ctx.arc(40, 10, 15, 1.1 * Math.PI, 1.9 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  } else if (o.eyes === 'spiral') {   // dizzy: white discs with ink spirals turning (o.spin = film time)
    for (const sd of [-1, 1]) {
      circle(sd * 40, 6, 27, C.ink); circle(sd * 40, 6, 23, C.white);
      ctx.beginPath(); for (let k = 0; k <= 36; k++) { const an = k * 0.5 + (o.spin || 0) * 7 * sd, r = 1 + k * 0.55; const px = sd * 40 + Math.cos(an) * r * sd, py = 6 + Math.sin(an) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    }
  } else if (o.eyes === 'closed') {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 40, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  } else {
    const look = o.look || 0;
    const ly = (o.lookY || 0) * 7;   // lookY 0..1: eyes down (reading a phone)
    for (const sd of [-1, 1]) { ell(sd * 40 + look * 6, 6 + ly, 11, 14, C.ink); circle(sd * 40 + 4 + look * 6, 1 + ly, 4, C.white); }
  }
  // tired 0..1: heavy lids + eye bags (sleep loss)
  if (o.tired > 0) {
    const td = clamp(o.tired);
    for (const sd of [-1, 1]) {
      ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * td; ctx.lineCap = 'round'; ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7;
      ctx.beginPath(); ctx.arc(sd * 40, 12, 20, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
      if (td > 0.5) { ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(sd * 40, 16, 24, 0.28 * Math.PI, 0.72 * Math.PI); ctx.stroke(); }
      ctx.restore();
      if (o.eyes !== 'closed') {
        const top = o.eyes === 'wide' ? -24 : -12, h = (o.eyes === 'wide' ? 12 : 6) + td * (o.eyes === 'wide' ? 16 : 10);
        rr(sd * 40 - 28, top - 6, 56, h + 6, 6); ctx.fillStyle = _sk; ctx.fill();
        line([[sd * 40 - 20, top + h], [sd * 40 + 20, top + h]], C.ink, 6);
      }
    }
  }
  if (o.glasses) { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 40, 6, 28, 0, TAU); ctx.stroke(); } line([[-12, 2], [12, 2]], C.ink, 6); }
  ctx.beginPath(); ctx.moveTo(4, 26); ctx.quadraticCurveTo(16, 44, 0, 48); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * 62, 46, 20, 12, C.pink); ctx.globalAlpha = 1;
  if (o.blush > 0) {   // blushing set (2026-11-14 "blush"): red cheeks + white hatch glints, blush 0..1
    const bl = clamp(o.blush), k = 0.75 + 0.25 * bl;
    ctx.save(); ctx.globalAlpha = 0.68 * bl; for (const sd of [-1, 1]) ell(sd * 60, 46, 36 * k, 22 * k, C.red); ctx.restore();
    ctx.save(); ctx.globalAlpha = bl; for (const sd of [-1, 1]) for (const q of [-1, 0, 1]) line([[sd * 60 + q * 15 - 5, 36], [sd * 60 + q * 15 + 5, 54]], C.white, 5); ctx.restore();
  }
  if (o.sweat > 0) drop(112, -14, 0.5, 0.25, clamp(o.sweat));   // awkward sweat drop at the temple
  if (o.sweats > 0) {   // cold sweat: drops at both temples + one rolling down the cheek (o.ct = film time)
    const sw = clamp(o.sweats), u = ((o.ct || 0) * 0.7) % 1;
    drop(-118, -8, 0.5 * sw, -0.25, sw); drop(120, 22, 0.44 * sw, 0.25, sw);
    drop(-92, 44 + u * 46, 0.36 * sw, -0.1, sw * Math.min(1, u * 5, (1 - u) * 5));
  }
  if (o.twitch > 0) {   // lower-eyelid twitch on the screen-right eye (2026-11-16 gum → eyelid tease): twitch 0..1, o.ct = film time
    const tw = clamp(o.twitch), j = tw * (0.35 + 0.65 * Math.abs(Math.sin((o.ct || 0) * 31) * Math.sin((o.ct || 0) * 13 + 1)));
    const ly = 42 - 16 * j;   // lid patch centre: its top edge rises from below the eye (j = 0) over the lower third (j = 1)
    ctx.save(); ctx.beginPath(); ctx.ellipse(40, 6, 30, 33, 0, 0, TAU); ctx.clip();
    ell(40, ly, 36, 20, _sk); ctx.restore();
    ctx.save(); ctx.beginPath(); ctx.ellipse(40, 6, 26, 29, 0, 0, TAU); ctx.clip();
    ctx.beginPath(); ctx.ellipse(40, ly, 36, 20, 0, Math.PI, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(40, ly + 8, 22, 12, 0, 1.2 * Math.PI, 1.8 * Math.PI); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke();
    ctx.save(); ctx.globalAlpha = tw; for (const [dx, dy, a] of [[74, 18, 0.3], [70, 36, 0.9]]) line([[dx, dy], [dx + Math.cos(a) * 14, dy + Math.sin(a) * 14]], C.ink, 5); ctx.restore();
  }
  if (o.stuffy > 0) { ctx.save(); ctx.globalAlpha = 0.75 * clamp(o.stuffy); ell(8, 40, 22, 17, C.pink); ctx.restore(); ell(2, 34, 7, 5, SKIN_HI_H); }   // rosy stuffy nose
  if (o.stache) for (const sd of [-1, 1]) ell(sd * 22, 56, 26, 11, HC, sd * 0.25);
  if (o.cap) { ell(0, -106, 118, 48, CAP); rr(-118, -102, 236, 30, 12); ctx.fillStyle = CAP; ctx.fill(); ell(24, -74, 100, 16, CAP_D, -0.04); ell(-34, -128, 44, 12, '#9A7A58', -0.2); }
  // mouth: 'smile' | 'smirk' | 'chew' | 'o' | 'flat' | 'grin' | 'yawn'
  const m = o.mouth || 'smile'; ctx.lineCap = 'round'; ctx.strokeStyle = C.mouth; ctx.lineWidth = 8;
  if (m === 'smile') { ctx.beginPath(); ctx.moveTo(-24, 70); ctx.quadraticCurveTo(0, 90, 24, 70); ctx.stroke(); }
  if (m === 'smirk') { ctx.beginPath(); ctx.moveTo(-22, 74); ctx.quadraticCurveTo(8, 88, 32, 64); ctx.stroke(); }
  if (m === 'flat') { ctx.beginPath(); ctx.moveTo(-20, 76); ctx.lineTo(20, 76); ctx.stroke(); }
  if (m === 'chew') ell(0, 76, 18, 4 + 8 * (o.chew || 0), C.mouth);
  if (m === 'o') { ell(0, 80, 20, 27, C.mouth); ell(0, 96, 13, 8, C.pink); }
  if (m === 'yawn') { ell(0, 82, 26, 36, C.mouth); ell(0, 104, 16, 10, C.pink); }   // big tall yawn
  if (m === 'wide') thWideMouth(o);   // brushing set (2026-11-25 "skip brushing"): mouth wide open, teeth showing (o.plaque 0..1 tints them)
  if (m === 'sad') { ctx.beginPath(); ctx.moveTo(-26, 86); ctx.quadraticCurveTo(0, 64, 26, 86); ctx.stroke(); }   // down-turned
  if (m === 'bawl') { ctx.beginPath(); ctx.moveTo(-32, 92); ctx.quadraticCurveTo(0, 50, 32, 92); ctx.quadraticCurveTo(0, 104, -32, 92); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); ell(0, 92, 14, 6, C.pink); }   // open wail
  if (o.cry > 0 || o.gush > 0) headTears(o);
  if (m === 'wavy') { ctx.beginPath(); for (let k = 0; k <= 10; k++) { const px = -34 + k * 6.8, py = 76 + Math.sin(k * 1.5) * 7; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }   // queasy
  if (o.drool > 0) { const dl = clamp(o.drool); drop(30, 92 + 26 * dl, 0.42 * (0.5 + 0.5 * dl), 0, dl); }   // mouth watering: saliva drop at the corner
  if (m === 'grin') { ctx.beginPath(); ctx.moveTo(-34, 66); ctx.quadraticCurveTo(0, 112, 34, 66); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); rr(-26, 66, 52, 12, 4); ctx.fillStyle = C.white; ctx.fill(); }
  if (m === 'puff') {   // breath-hold (2026-11-16 "hold your breath"): cheeks puffed round past the face edge, lips pressed. o.puff 0..1
    const pf = clamp(o.puff ?? 1);
    for (const sd of [-1, 1]) { ell(sd * (66 + 22 * pf), 52, 32 + 18 * pf, 34 + 14 * pf, _sk); ell(sd * (70 + 24 * pf), 36, 13, 7, SKIN_HI_H, sd * 0.5); }
    ctx.save(); ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * (70 + 20 * pf), 62, 22, 13, C.pink); ctx.restore();
    ell(0, 78, 14, 9, C.mouth); ell(0, 75, 8, 3.5, C.pink);
  }
  if (o.gumBubble > 0) gumBubble(0, 80, o.gumBubble);   // pink bubble-gum bubble blown from the lips (radius px, head units)
  if (o.gumPop > 0 && o.gumPop < 1) {   // popped bubble: pink scraps flying off the lips, fading (o.gumPop 0..1)
    const p = clamp(o.gumPop);
    ctx.save(); ctx.globalAlpha = 1 - p;
    for (let k = 0; k < 6; k++) { const an = -Math.PI + k * Math.PI / 5, d = 20 + 70 * p; ell(Math.cos(an) * d, 80 + Math.sin(an) * d * 0.7, 14, 8, C.pinkLight, an); }
    ctx.restore(); ell(0, 80, 26, 8, C.pinkLight);
  }
  ctx.restore();
}

// ── tears on the hero's face (crying set, 2026-11-14 "crying") ──
const TEAR_D = '#7EC3E0', SKIN_HI_H = '#F2CDB5';

/** head-local tears: o.cry 0..1 = pale-blue pools on the lower lids + streams down the cheeks with drops rolling (o.ct = film
 *  time); o.gush 0..1 = playful cartoon fountains arcing out sideways from both eyes, o.gushTo = [dx, dy] arc end (head units) */
function headTears(o) {
  const c = clamp(o.cry || 0), g = clamp(o.gush || 0), t = o.ct || 0, [gx, gy] = o.gushTo || [190, 260];
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) {
    if (c > 0) {
      const sx = sd * 46, len = 96 * c;
      line([[sx, 24], [sx + sd * 6, 24 + len]], TEAR_D, 20); line([[sx, 24], [sx + sd * 6, 24 + len]], C.sky, 12);
      ell(sd * 40, 22, 26 * c + 2, 9 * c + 2, TEAR_D); ell(sd * 40, 21, 24 * c, 7 * c, C.sky);
      const u = (t * 0.8 + (sd > 0 ? 0.45 : 0)) % 1;
      drop(sx + sd * 6 * u, 34 + len * u, 0.32 * c, 0, Math.min(1, u * 5, (1 - u) * 5));
    }
    if (g > 0) {
      const P = (u) => [sd * (50 + gx * u), 2 - 120 * u + (120 + gy) * u * u], N = 18, pts = [];
      for (let i = 0; i <= N * g; i++) pts.push(P(i / N));
      if (pts.length > 1) { line(pts, TEAR_D, 30); line(pts, C.sky, 20); line(pts.slice(0, Math.max(2, pts.length >> 1)), C.white, 5); }
      for (let k = 0; k < 4; k++) { const u = (t * 1.6 + k / 4) % 1; if (u > g) continue; const [px, py] = P(u); drop(px, py + 16, 0.42, 0, Math.min(1, (g - u) * 6)); }
      const [ex, ey] = P(g); drop(ex, ey + 22, 0.5, 0, 1);
    }
  }
  ctx.restore();
}

/**
 * The hero. o = { x, y, s, arm (pose), finger (rad or null), eyes, mouth, chew, brow, smirk, frown, look (-1..1),
 *   xray (bool: whole body becomes x-ray, head stays normal), pulse (stomach swell 0..1),
 *   lungs (x-ray only: number 0..1 = show the lungs + windpipe instead of the stomach, 1 = squeezed empty: the sneeze blast),
 *   holding: [drawFn(x, y)] drawn at the right hand, inside: [x, y, rot] a gum drawn inside the body (local coords),
 *   crying set: sad 0..1 (inner brows up), mouth 'sad' | 'bawl', cry 0..1 + ct (film time) tear streams, gush 0..1 + gushTo
 *   [dx, dy] cartoon tear fountains, stuffy 0..1 rosy nose,
 *   motion-sickness set: eyes 'spiral' (+ spin = film time), lookY 0..1 (eyes down at a phone), green 0..1 (queasy tinge),
 *   mouth 'wavy', sweats 0..1 (cold sweat drops, + ct), drool 0..1 (saliva drop at the mouth corner),
 *   burn 0..1 (sunburn set: face, neck, arms and hands turn sunburn pink-red) }
 */
let _coat = false, _shirt = [C.shirt, C.shirtShade], _diaHi = 0, _sk = C.skin;

const BURN_SK = "#E8836F";

const BOOT = '#5A4030', CAP = '#7A5A3A', CAP_D = '#5A4030';

/** denim overalls bib + straps over the shirt (the farmer look), in torso coords */
function overallsBib() {
  rr(-96, -96, 192, 306, [26, 26, 0, 0]); ctx.fillStyle = C.pants; ctx.fill(); rr(40, -96, 56, 306, [0, 26, 0, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  rr(-50, -40, 100, 60, 10); ctx.fillStyle = C.pantsShade; ctx.fill();
  for (const sd of [-1, 1]) { line([[sd * 76, -90], [sd * 112, -206]], C.pants, 30); circle(sd * 72, -78, 11, C.yellow); }
}

const COAT_D = '#DCD6CB';

const QUEASY_G = '#9FD39A';

export function man(o) {
  const s = o.s || 1, XR = !!o.xray; _coat = !!o.coat && !XR; _sk = o.burn > 0 ? mixHex(C.skin, BURN_SK, o.burn) : C.skin;   // burn 0..1: sunburnt skin (face, neck, arms) _shirt = o.shirtCol ? [o.shirtCol, o.shirtShade || o.shirtCol] : [C.shirt, C.shirtShade];
  const LEG = o.sit ? 170 : 440; _diaHi = o.diaHi || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s);
  if (XR) {
    for (const x of [-128, 6]) {
      rr(x, 180, 122, 440, 40); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
      const cx = x + 61; line([[cx, 200], [cx, 380]], C.cyan, 16); circle(cx, 400, 20, C.cyan); line([[cx - 9, 420], [cx - 9, 600]], C.cyan, 8); line([[cx + 9, 420], [cx + 9, 600]], C.cyan, 8);
    }
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = C.xnavy; ctx.fill();
    for (let y = -246; y < -200; y += 22) { rr(-13, y, 26, 16, 6); ctx.fillStyle = C.cyan; ctx.fill(); }
  } else {
    if (o.cross) crossLegs();
    else {
      if (o.sit) for (const sd of [-1, 1]) ell(sd * 92, 360, 70, 34, BOOT);
      if (o.step) for (const sd of [-1, 1]) {   // step (rad): legs splayed mid-stride (walking pose), feet get little shoes
        ctx.save(); ctx.translate(sd * 67, 200); ctx.rotate(-sd * o.step * (sd > 0 ? 1 : 0.8));
        ell(sd * 10, LEG - 22, 74, 34, BOOT);
        rr(-61, -20, 122, LEG, 40); ctx.fillStyle = C.pants; ctx.fill();
        if (sd > 0) { rr(-61, -20, 40, LEG, [40, 0, 0, 30]); ctx.fillStyle = C.pantsShade; ctx.fill(); }
        ctx.restore();
      } else {
      rr(-128, 180, 122, LEG, 40); ctx.fillStyle = C.pants; ctx.fill(); rr(6, 180, 122, LEG, 40); ctx.fill();
      rr(6, 180, 40, LEG, [0, 0, 0, 30]); ctx.fillStyle = C.pantsShade; ctx.fill();
      }
    }
    rr(-36, -250, 72, 60, 20); ctx.fillStyle = _sk; ctx.fill();
  }
  arm(-1, o.armL || ARM.down, null, XR);
  if (XR) skeletonTorso(o.pulse || 0, o.lungs ?? (o.dia != null ? 0 : null), o.dia ?? null);
  else {
    torsoPath(); ctx.fillStyle = _shirt[0]; ctx.fill();
    ctx.save(); torsoPath(); ctx.clip(); ctx.beginPath(); ctx.moveTo(95, -220); ctx.quadraticCurveTo(70, 0, 100, 220); ctx.lineTo(200, 220); ctx.lineTo(200, -220); ctx.closePath(); ctx.fillStyle = _shirt[1]; ctx.fill(); ctx.restore();
    ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = _sk; ctx.fill(); ctx.strokeStyle = _shirt[1]; ctx.lineWidth = 12; ctx.stroke();
    if (_coat) labCoat();
    if (o.overalls) overallsBib();
  }
  head(o);
  const ra = o.arm || ARM.down;
  arm(1, ra, o.finger ?? null, XR);
  if (o.holding) o.holding(ra.h[0] - 34, ra.h[1] - 14);
  if (o.inside) gum(o.inside[0], o.inside[1], 0.5, o.inside[2] || 0);
  ctx.restore(); _coat = false; _shirt = [C.shirt, C.shirtShade]; _sk = C.skin;
}

/** white lab coat over the torso (open V showing the blue tee), lapels, pocket + pen, ink stethoscope */
function labCoat() {
  ctx.save(); torsoPath(); ctx.clip();
  torsoPath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(105, -220); ctx.quadraticCurveTo(80, 0, 110, 220); ctx.lineTo(200, 220); ctx.lineTo(200, -220); ctx.closePath(); ctx.fillStyle = COAT_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-58, -220); ctx.lineTo(0, -40); ctx.lineTo(58, -220); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, -214, 46, 26, 0, 0, Math.PI); ctx.fillStyle = C.skin; ctx.fill();
  line([[-58, -214], [-8, -50], [-14, 210]], COAT_D, 9); line([[58, -214], [8, -50]], COAT_D, 9);
  for (const by of [-10, 70, 150]) circle(14, by, 8, COAT_D);
  rr(-130, -90, 74, 16, 6); ctx.fillStyle = COAT_D; ctx.fill(); rr(-112, -126, 12, 44, 6); ctx.fillStyle = C.red; ctx.fill();
  ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-50, -205); ctx.quadraticCurveTo(-78, -90, -38, -60); ctx.moveTo(50, -205); ctx.quadraticCurveTo(78, -90, 38, -60); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-38, -60); ctx.quadraticCurveTo(0, -30, 38, -60); ctx.moveTo(38, -60); ctx.quadraticCurveTo(60, 10, 40, 50); ctx.stroke();
  circle(40, 62, 20, C.ink); circle(40, 62, 13, C.gumEdge);
}

/** the doctor of the knuckle story: a man() in a white lab coat with grey hair + round glasses (not the hero) */
export function doctor(o) { man({ hairCol: '#B9B2A6', glasses: true, ...o, coat: true }); }

/** follow FOOD_PATH: u 0..1 → [x, y] in the man's local coords */
export function foodAt(u) {
  const P = FOOD_PATH, n = P.length - 1, k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i;
  return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)];
}


// ═════════════════════════ HAND (knuckle video) ═════════════════════════
// Back of a RIGHT hand, fingers up, pinky on the right. Origin = palm centre; at s = 1 the hand is ~620 px tall.
const FINGERS = [ // [knuckle x, knuckle y, length, wrist x]  index → pinky
  [-105, -100, 270, -58], [-35, -112, 300, -20], [35, -104, 280, 20], [105, -80, 215, 58]];

const WRIST_Y = 200;

const fingerPts = (f) => { const [kx, ky, len] = f; return [[kx, ky], [kx * 1.06, ky - len * 0.45], [kx * 1.1, ky - len * 0.75], [kx * 1.12, ky - len]]; };

/** knuckle (metacarpal head) position of finger i (0 index .. 3 pinky) in the hand's local coords */
export const knuckleAt = (i) => [FINGERS[i][0], FINGERS[i][1]];


/** flat skin hand. puff 0..1 swells it (balloon), bruise 0..1 reddens it, splint 0..1 slides a splint on (pinky side) */
export function handSkin(x, y, s, { puff = 0, bruise = 0, splint = 0, rot = 0, sleeve = C.shirt } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 + puff * 0.18), s * (1 + puff * 0.08));
  const fw = 64 + puff * 26;
  const tone = bruise > 0 ? C.pinkLight : C.skin;
  ctx.lineCap = 'round';
  // wrist + sleeve
  line([[0, 160], [0, 420]], C.skin, 210); rr(-125, 330, 250, 200, 30); ctx.fillStyle = sleeve; ctx.fill();
  if (sleeve !== C.shirt) { rr(75, 330, 50, 200, [0, 30, 30, 0]); ctx.fillStyle = sleeve === C.white ? COAT_D : C.shirtShade; ctx.fill(); }
  // thumb
  line([[-120, 150], [-205, 30], [-245, -60]], C.skin, fw + 8);
  // palm
  rr(-155 - puff * 30, -125, 310 + puff * 60, 330, 90 + puff * 30); ctx.fillStyle = C.skin; ctx.fill();
  for (const f of FINGERS) { const p = fingerPts(f); line([p[0], p[3]], C.skin, fw); }
  // shade strip on the pinky side + finger creases
  ctx.save(); ctx.globalAlpha = 0.9; line([[150 + puff * 26, -60], [150 + puff * 26, 180]], C.skinShade, 26); ctx.restore();
  for (const f of FINGERS) { const p = fingerPts(f); line([[p[1][0] - 16, p[1][1]], [p[1][0] + 16, p[1][1]]], C.skinShade, 6); line([[p[2][0] - 13, p[2][1]], [p[2][0] + 13, p[2][1]]], C.skinShade, 6); }
  // bruise: soft red patches around the pinky knuckle
  if (bruise > 0) { ctx.save(); ctx.globalAlpha = 0.55 * bruise; ell(95, -40, 110 + puff * 40, 120 + puff * 30, C.pinkDark); ctx.globalAlpha = 0.45 * bruise; ell(70, 40, 80, 70, C.pink); ctx.restore(); }
  // knuckle highlights
  for (const f of FINGERS) ell(f[0], f[1] + 10, 22, 12, C.white + '55');
  // splint: a white board strapped along the ring + pinky side
  if (splint > 0) {
    ctx.save(); ctx.globalAlpha = clamp(splint * 3); const sy = lerp(260, 0, splint);
    rr(40, -330 + sy, 150, 560, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gumEdge; ctx.stroke();
    for (const yy of [-220, -40, 140]) { rr(-170, yy + sy, 380, 44, 14); ctx.fillStyle = C.shirt; ctx.fill(); rr(-170, yy + sy + 30, 380, 14, 7); ctx.fillStyle = C.shirtShade; ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
}


/** x-ray hand bones (cyan on navy). glow 0..1 lights the knuckles yellow, crack 0..1 draws the pinky break,
 *  heal 0..1 grows new bone (callus) over the crack, hot 0..1 pulses a red ring on the pinky knuckle */
export function handBones(x, y, s, { glow = 0, crack = 0, heal = 0, hot = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  // faint flesh outline
  ctx.save(); ctx.globalAlpha = 0.18; rr(-170, -140, 340, 360, 100); ctx.fillStyle = C.cyan; ctx.fill();
  for (const f of FINGERS) { const p = fingerPts(f); line([p[0], p[3]], C.cyan, 84); } line([[-120, 150], [-205, 30], [-245, -60]], C.cyan, 86); ctx.restore();
  const bone = (a, b, w) => { line([a, b], C.cyan, w); line([a, b], C.xnavy, w * 0.42); circle(a[0], a[1], w * 0.62, C.cyan); circle(b[0], b[1], w * 0.62, C.cyan); };
  // carpals
  for (let i = 0; i < 6; i++) circle(-70 + (i % 3) * 70, WRIST_Y + 20 + Math.floor(i / 3) * 50, 30, C.cyan);
  // thumb
  bone([-95, 175], [-185, 45], 30); bone([-195, 25], [-230, -40], 26); bone([-238, -58], [-252, -110], 22);
  FINGERS.forEach((f, i) => {
    const [kx, ky, , wx] = f, p = fingerPts(f);
    bone([wx, WRIST_Y - 10], [kx, ky + 20], 32);                       // metacarpal (the knuckle is its top end)
    bone([p[0][0], p[0][1] - 30], [p[1][0], p[1][1]], 26); bone([p[1][0], p[1][1] - 18], [p[2][0], p[2][1]], 22); bone([p[2][0], p[2][1] - 16], [p[3][0], p[3][1] + 10], 19);
    if (glow > 0) { ctx.save(); ctx.globalAlpha = glow; circle(kx, ky + 20, 30, C.yellow); ctx.restore(); }
  });
  // pinky metacarpal neck = boxer's fracture
  const [kx, ky, , wx] = FINGERS[3], cx = lerp(wx, kx, 0.72), cy = lerp(WRIST_Y, ky, 0.72);
  if (hot > 0) { ctx.save(); ctx.globalAlpha = 0.35 + 0.5 * hot; ctx.beginPath(); ctx.arc(cx, cy, 70 + hot * 14, 0, TAU); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  if (crack > 0) {
    const pts = [[cx - 30, cy - 8], [cx - 12, cy + 8], [cx + 2, cy - 10], [cx + 18, cy + 6], [cx + 32, cy - 6]];
    const n = Math.max(2, Math.round(pts.length * clamp(crack)));
    line(pts.slice(0, n), C.red, 10);
  }
  if (heal > 0) {
    ctx.save(); ctx.globalAlpha = clamp(heal * 1.4);
    ell(cx, cy, 34 + heal * 14, 26 + heal * 6, C.white); ell(cx, cy, 24 + heal * 10, 16 + heal * 4, C.cyan);
    ctx.restore();
    for (let i = 0; i < 10; i++) {               // bone-building specks flying in
      const ph = (t * 0.9 + rnd(i)) % 1, an = rnd(i + 3) * TAU, d = (1 - ph) * 140;
      ctx.save(); ctx.globalAlpha = clamp(heal * 2) * (1 - ph) * (heal < 1 ? 1 : 0); circle(cx + Math.cos(an) * d, cy + Math.sin(an) * d, 7, C.white); ctx.restore();
    }
  }
  ctx.restore();
}

/** where the boxer's fracture sits, in canvas coords, for a handBones drawn at (x, y, s) */
export const fractureAt = (x, y, s) => { const [kx, ky, , wx] = FINGERS[3]; return [x + lerp(wx, kx, 0.72) * s, y + lerp(WRIST_Y, ky, 0.72) * s]; };


/** a fist seen from the knuckle side: four knuckle bumps on top. sink 0..1 drops the pinky knuckle out of sight.
 *  rot rotates the whole fist (e.g. -PI/2 = knuckles facing right, for a punch) */
export function fistSide(x, y, s, { sink = 0, rot = 0, squash = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * (1 - squash * 0.12), s * (1 + squash * 0.1));
  const kx = [-195, -65, 65, 195];
  kx.forEach((k, i) => { const dy = i === 3 ? sink * 80 : 0, r = i === 3 ? 66 - sink * 18 : 66; circle(k, -40 + dy, r, C.skinShade); circle(k, -48 + dy, r - 6, C.skin); });
  rr(-265, -40, 530, 270, 90); ctx.fillStyle = C.skin; ctx.fill();
  rr(150, -40, 115, 270, [0, 90, 90, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
  for (const k of [-130, 0, 130]) line([[k, 10], [k, 90]], C.skinShade, 8);       // finger gaps
  line([[-240, 150], [200, 150]], C.skinShade, 8);                               // fold
  kx.forEach((k, i) => { if (i < 3 || sink < 0.5) ell(k - 14, -78 + (i === 3 ? sink * 80 : 0), 20, 10, C.white + '66'); });
  ctx.restore();
}


/** brick wall (flat). face 0..1 fades in a smug little face */
export function brickWall(x, y, w, h, face = 0) {
  ctx.save(); ctx.beginPath(); ctx.rect(x, y, w, h); ctx.clip();
  ctx.fillStyle = C.floor; ctx.fillRect(x, y, w, h);
  const bw = 200, bh = 90;
  for (let r = 0; r * bh < h + bh; r++) for (let c = -1; c * bw < w + bw; c++) {
    const bx = x + c * bw + (r % 2 ? bw / 2 : 0), by = y + r * bh;
    rr(bx + 8, by + 8, bw - 16, bh - 16, 10); ctx.fillStyle = (r + c) % 3 ? C.pot : '#B5653F'; ctx.fill();
  }
  ctx.restore();
  if (face > 0) {
    ctx.save(); ctx.globalAlpha = clamp(face); const fx = x + Math.min(w / 2, Math.max(140, (1080 - x) / 2)), fy = y + h * 0.42;
    for (const sd of [-1, 1]) { ell(fx + sd * 60, fy, 30, 34, C.white); circle(fx + sd * 60 - 10, fy + 6, 14, C.ink); }
    ctx.beginPath(); ctx.moveTo(fx - 50, fy + 100); ctx.quadraticCurveTo(fx + 10, fy + 135, fx + 70, fy + 85); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();
    ctx.restore();
  }
}
/** extra arm pose for the hero: straight punch to the right */
ARM.punch = { e: [300, -150], h: [470, -160] };


// ═════════════════════════ SLEEP SET (2026-11-08 "11 days without sleep") ═════════════════════════
const WOOD = '#B5653F', WOOD_D = '#9A5333', BLANKET = '#BFE3F2', BLANKET_D = '#9DCBE0', RED_D = '#A81E2D', SMOKE = '#C9C2B5';


/** just the hero's head (same drawing as man()), face centre at (x, y). rot tilts it (-PI/2 = lying, top to the left).
 *  o = the man() face options: eyes, mouth, brow, smirk, frown, look, tired */
export function heroHead(x, y, s, o = {}, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.translate(0, 338); head(o); ctx.restore();
}


/** side-view bed: headboard on the left, pillow, blanket. Origin = mattress top centre, ~800 px wide at s = 1.
 *  sleeper: face options for the hero lying in it (null = empty bed). breathe 0..1 lifts the blanket */
export function bed(x, y, s, { sleeper = null, breathe = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-380, 350]) { rr(lx, 60, 30, 130, 8); ctx.fillStyle = WOOD_D; ctx.fill(); }
  rr(-420, -300, 60, 490, 22); ctx.fillStyle = WOOD; ctx.fill(); rr(-420, -300, 22, 490, [22, 0, 0, 22]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(370, -90, 40, 280, 16); ctx.fillStyle = WOOD; ctx.fill();
  rr(-370, -10, 760, 100, 24); ctx.fillStyle = C.white; ctx.fill(); rr(-370, 60, 760, 30, [0, 0, 24, 24]); ctx.fillStyle = C.gumEdge; ctx.fill();
  rr(-355, -95, 200, 90, 40); ctx.fillStyle = C.white; ctx.fill(); ell(-280, -70, 60, 16, C.gum);
  if (sleeper) heroHead(-215, -95, 0.62, sleeper, -Math.PI / 2 + 0.12);
  const b = breathe * 14;
  ctx.beginPath(); ctx.moveTo(-170, 40); ctx.lineTo(-170, -40); ctx.bezierCurveTo(-120, -120 - b, 120, -120 - b, 200, -60); ctx.bezierCurveTo(300, -50, 370, -40, 395, -20); ctx.lineTo(395, 60); ctx.closePath();
  ctx.fillStyle = BLANKET; ctx.fill();
  rr(-170, -48, 60, 108, [20, 0, 0, 20]); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-110, 60); ctx.lineTo(395, 60); ctx.lineTo(395, 30); ctx.lineTo(-110, 30); ctx.closePath(); ctx.fillStyle = BLANKET_D; ctx.fill();
  ctx.restore();
}


/** floating "Z z z" (sleep). a = alpha, t = film time */
export function zzz(x, y, t, a = 1, size = 90) {
  if (a <= 0) return;
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.7 + i / 3) % 1;
    ctx.save(); ctx.globalAlpha = a * Math.sin(ph * Math.PI);
    ctx.font = `900 ${size * (0.55 + ph * 0.5)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
    ctx.lineWidth = size * 0.14; ctx.strokeStyle = C.ink; ctx.strokeText('Z', x + ph * 90, y - ph * 200); ctx.fillStyle = C.white; ctx.fillText('Z', x + ph * 90, y - ph * 200);
    ctx.restore();
  }
}


/** night version of room(): dimmed walls, dark window with a moon */
export function nightRoom() {
  room();
  ctx.save(); ctx.globalAlpha = 0.55; fillAll(C.navy); ctx.restore();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.navy; ctx.fill();
  circle(860, 340, 44, C.gum); circle(880, 326, 40, C.navy);
  for (const [sx, sy] of [[680, 300], [720, 560], [880, 520], [660, 470]]) circle(sx, sy, 5, C.gum);
  ctx.fillStyle = '#6E7A86'; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
}


/** flat side-view brain (pink, darker rim, folds, highlight). wob 0..1 = jiggle, t = film time */
export function brain(x, y, s, { t = 0, wob = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * (1 + Math.sin(t * 9) * 0.02 * wob), s * (1 - Math.sin(t * 9) * 0.02 * wob));
  rr(20, 70, 56, 170, 26); ctx.fillStyle = C.pinkDark; ctx.fill();
  ell(150, 120, 90, 58, C.pinkDark); ell(146, 112, 80, 48, C.pink);
  const B = [[-170, -10, 110], [-90, -110, 120], [40, -130, 125], [160, -50, 115], [120, 50, 105], [0, 40, 120], [-130, 60, 100]];
  for (const [bx, by, r] of B) circle(bx, by, r + 12, C.pinkDark);
  for (const [bx, by, r] of B) circle(bx, by, r, C.pink);
  ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 11; ctx.lineCap = 'round';
  const sq = (pts) => { ctx.beginPath(); ctx.moveTo(pts[0], pts[1]); for (let i = 2; i < pts.length; i += 4) ctx.quadraticCurveTo(pts[i], pts[i + 1], pts[i + 2], pts[i + 3]); ctx.stroke(); };
  sq([-200, -20, -170, -70, -120, -40, -80, -10, -40, -60]);
  sq([-90, -170, -60, -120, -20, -150, 20, -180, 60, -130]);
  sq([60, -70, 110, -40, 150, -90, 190, -130, 220, -60]);
  sq([-150, 60, -110, 20, -60, 70, -20, 110, 30, 60]);
  sq([60, 20, 100, 60, 150, 20, 180, 0, 200, 40]);
  for (let k = 0; k < 3; k++) line([[125 + k * 18, 92], [125 + k * 18, 145]], C.pinkDark, 6);
  ell(-90, -150, 50, 22, C.pinkLight, -0.3); ell(30, -190, 34, 14, C.pinkLight, -0.1);
  ctx.restore();
}


/** fuel gauge dial (graphic: white face, ink rim). level 0 (E, red zone) .. 1 (F) */
export function fuelGauge(x, y, s, level) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.arc(0, 0, 170, Math.PI, TAU); ctx.lineTo(170, 40); ctx.lineTo(-170, 40); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 145, Math.PI, TAU); ctx.lineTo(145, 20); ctx.lineTo(-145, 20); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 118, Math.PI, Math.PI * 1.28); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.lineCap = 'butt'; ctx.stroke();
  for (let i = 0; i <= 4; i++) { const a = Math.PI + i * Math.PI / 4; line([[Math.cos(a) * 100, Math.sin(a) * 100], [Math.cos(a) * 132, Math.sin(a) * 132]], C.ink, 9); }
  ctx.fillStyle = C.ink; ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('E', -60, -36); ctx.fillText('F', 60, -36);   // inside the ticks, clear of the needle
  ctx.save(); ctx.rotate(Math.PI + clamp(level) * Math.PI); rr(-8, -9, 125, 18, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 20, C.ink);
  ctx.restore();
}


/** grey fume puffs rising from (x, y). a = alpha */
export function fumes(x, y, t, a = 1) {
  if (a <= 0) return;
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.55 + i / 6) % 1;
    ctx.save(); ctx.globalAlpha = a * (1 - ph) * 0.9;
    circle(x + Math.sin(ph * 5 + i) * 40 + (rnd(i) - 0.5) * 120, y - ph * 320, 26 + ph * 50, SMOKE);
    ctx.restore();
  }
}


/** battery (graphic). level 0..1: cells fill yellow, red when low */
export function battery(x, y, s, level) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-170, -90, 340, 180, 30); ctx.fillStyle = C.ink; ctx.fill(); rr(170, -40, 34, 80, [0, 14, 14, 0]); ctx.fill();
  rr(-148, -68, 296, 136, 16); ctx.fillStyle = C.white; ctx.fill();
  const lv = clamp(level), col = lv < 0.26 ? C.red : C.yellow;
  for (let i = 0; i < 4; i++) { const f = clamp(lv * 4 - i); if (f > 0) { rr(-134 + i * 69, -54, 60 * f, 108, 10); ctx.fillStyle = col; ctx.fill(); } }
  ctx.restore();
}


/** faint hallucination "ghost": wobbly white blob with dot eyes. a = alpha (keep it faint, 0.3-0.6) */
export function ghost(x, y, s, a, t = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 2.4 + x) * 14); ctx.scale(s, s); ctx.rotate(Math.sin(t * 1.7 + y) * 0.08);
  const path = () => { ctx.beginPath(); ctx.arc(0, -40, 90, Math.PI, TAU); ctx.lineTo(90, 90);
    for (let i = 0; i < 4; i++) { const x0 = 90 - i * 45; ctx.quadraticCurveTo(x0 - 22, 90 + 26 * Math.sin(t * 6 + i * 1.7), x0 - 45, 90); } ctx.closePath(); };
  ctx.globalAlpha = a * 0.75; path(); ctx.fillStyle = C.white; ctx.fill();
  ctx.globalAlpha = a; ctx.setLineDash([18, 16]); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; path(); ctx.stroke(); ctx.setLineDash([]);
  ell(-30, -40, 12, 18, C.ink); ell(30, -40, 12, 18, C.ink); ell(0, 10, 14, 18, C.ink);
  ctx.restore();
}


/** white speech bubble (graphic), tail toward (tx, ty) */
export function bubble(x, y, w, h, tx, ty, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const shape = () => { rr(-w / 2, -h / 2, w, h, 60); };
  const tail = () => { ctx.beginPath(); ctx.moveTo(-50, h / 2 - 10); ctx.lineTo((tx - x) / sc, (ty - y) / sc); ctx.lineTo(30, h / 2 - 10); ctx.closePath(); };
  ctx.lineJoin = 'round'; ctx.lineWidth = 20; ctx.strokeStyle = C.ink; shape(); ctx.stroke(); tail(); ctx.stroke();
  ctx.fillStyle = C.white; shape(); ctx.fill(); tail(); ctx.fill();
  ctx.restore();
}

/** tangled scribble (a "tongue twister" knot). p 0..1 = how much of it is drawn */
export function tangle(x, y, s, p, col = C.ink) {
  if (p <= 0) return;
  const pts = [], n = 120;
  for (let i = 0; i <= n * clamp(p); i++) { const u = i / n; pts.push([x + s * (lerp(-170, 170, u) + 55 * Math.cos(u * TAU * 4.5)), y + s * (48 * Math.sin(u * TAU * 4.5) + 18 * Math.sin(u * TAU * 1.3))]); }
  if (pts.length > 1) line(pts, col, 13 * s);
}


/** horseshoe magnet (red, darker shade, silver tips). Opening points up at rot = 0 */
export function magnet(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'butt';
  const U = () => { ctx.beginPath(); ctx.moveTo(-110, -110); ctx.lineTo(-110, 0); ctx.arc(0, 0, 110, Math.PI, 0, true); ctx.lineTo(110, -110); };
  U(); ctx.strokeStyle = RED_D; ctx.lineWidth = 104; ctx.stroke();
  U(); ctx.strokeStyle = C.red; ctx.lineWidth = 84; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 128, Math.PI * 0.62, Math.PI * 0.9); ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();
  for (const sd of [-1, 1]) { rr(sd * 110 - 52, -210, 104, 96, 8); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(sd * 110 - 52, -210, 104, 30, [8, 8, 0, 0]); ctx.fillStyle = C.white; ctx.fill(); }
  ctx.restore();
}


/** series end-card badge: ink pill with a yellow folder icon + text (series name only: "BODY FILES") */
export function filesBadge(text, x, y, size, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(text).width, ic = size * 1.1, w = tw + ic + size * 1.6, h = size * 1.7;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill();
  const fx = -w / 2 + size * 0.6, fy = -ic * 0.38;
  rr(fx, fy - ic * 0.16, ic * 0.45, ic * 0.3, 6); ctx.fillStyle = C.yellow; ctx.fill();
  rr(fx, fy, ic, ic * 0.76, 8); ctx.fill();
  ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, fx + ic + size * 0.4, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** small pulsing red "+ FOLLOW" pill. sc = pop-in, t = film time */
export function followPill(x, y, sc, t, size = 46) {
  if (sc <= 0) return;
  pill('+ FOLLOW', x, y, size, C.red, C.white, sc * (1 + 0.06 * Math.max(0, Math.sin(t * 7))));
}

// ═════════════════════════ MAGNET SET (2026-11-08 "swallow a magnet") ═════════════════════════
/** hand on the belly (rubbing a sore tummy), for the RIGHT arm */
ARM.belly = { e: [205, 30], h: [70, 95] };


/** small bar magnet: red N half + silver S half, ink-free flat look. ~140x60 px at s = 1.
 *  face: { look (-1..1), mad (bool) } adds dot eyes on the red half (the "hunting" magnets). xr = x-ray film look (white).
 *  flip: S|N instead of N|S (letters stay upright). Stack a flipped one under a normal one so opposite poles touch. */
export function barMagnet(x, y, s, rot = 0, { face = null, xr = false, flip = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (flip) ctx.scale(-1, 1);
  if (xr) { ctx.globalAlpha = 0.35; rr(-80, -40, 160, 80, 26); ctx.fillStyle = C.cyan; ctx.fill(); ctx.globalAlpha = 1; rr(-70, -30, 140, 60, 18); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); return; }
  rr(-70, -30, 140, 60, 18); ctx.fillStyle = '#A81E2D'; ctx.fill();
  rr(-70, -30, 70, 54, [18, 0, 0, 18]); ctx.fillStyle = C.red; ctx.fill();
  rr(0, -30, 70, 60, [0, 18, 18, 0]); ctx.fillStyle = C.gumEdge; ctx.fill();
  rr(0, -30, 70, 52, [0, 18, 18, 0]); ctx.fillStyle = C.gum; ctx.fill();
  ell(-40, -16, 18, 6, C.pinkLight, -0.15); ell(30, -16, 18, 6, C.white, -0.15);
  if (face) {
    const lk = (face.look || 0) * 4;
    for (const ex of [-52, -22]) { circle(ex, -2, 10, C.white); circle(ex + lk, -1, 6, C.ink); }
    if (face.mad) { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-62, -20); ctx.lineTo(-44, -14); ctx.moveTo(-12, -20); ctx.lineTo(-30, -14); ctx.stroke(); }
  } else {
    if (flip) ctx.scale(-1, 1);     // letters stay readable; positions mirror with the halves
    const k = flip ? -1 : 1;
    ctx.fillStyle = C.white; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('N', -35 * k, 0);
    ctx.fillStyle = C.gumEdge; ctx.fillText('S', 35 * k, 0);
  }
  ctx.restore();
}


/** close-up of two neighbouring gut loops (horizontal tubes at yA, yB, width w). pull 0..1 drags both walls toward
 *  each other around x = cx until they touch in the middle (the magnet pinch). Returns { a(x), b(x) } = tube centre ys. */
export function gutPair(yA, yB, t, pull = 0, { cx = 540, w = 250 } = {}) {
  const meet = (yA + yB) / 2, need = (yB - yA) / 2 - w / 2 - 15;
  const off = (x) => pull * need * Math.exp(-Math.pow((x - cx) / 190, 2));
  const a = (x) => yA + Math.sin(x * 0.006 + t * 0.5) * 14 * (1 - pull) + off(x);
  const b = (x) => yB + Math.sin(x * 0.006 + t * 0.5 + 2) * 14 * (1 - pull) - off(x);
  for (const f of [a, b]) {
    const tube = () => { ctx.beginPath(); for (let x = -200; x <= 1280; x += 16) x === -200 ? ctx.moveTo(x, f(x)) : ctx.lineTo(x, f(x)); };
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    tube(); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = w + 30; ctx.stroke();
    tube(); ctx.strokeStyle = C.pink; ctx.lineWidth = w; ctx.stroke();
    ctx.save(); ctx.translate(0, -w * 0.22); tube(); ctx.strokeStyle = C.pinkLight; ctx.globalAlpha = 0.5; ctx.lineWidth = w * 0.16; ctx.stroke(); ctx.restore();
  }
  return { a, b, meet };
}


/** red "pinch" ring at a point (flat outline, pulses with p 0..1). Danger marker, no gore */
export function pinchRing(x, y, rx, ry, p, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, rx * (1 + p * 0.1), ry * (1 + p * 0.1), 0, 0, TAU);
  ctx.setLineDash([34, 20]); ctx.lineDashOffset = -p * 60; ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.stroke(); ctx.setLineDash([]); ctx.restore();
}


/** belly-ache swirls (three little ink spirals around a point). a = alpha, t = film time */
export function ache(x, y, t, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round';
  for (const [dx, dy, k] of [[-150, -40, 0], [150, -70, 1], [130, 90, 2]]) {
    ctx.beginPath();
    for (let i = 0; i <= 30; i++) { const an = i / 30 * TAU * 1.6 + t * 5 + k, r = 4 + i * 1.2; const px = x + dx + Math.cos(an) * r, py = y + dy + Math.sin(an) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.stroke();
  }
  ctx.restore();
}


/** doctor's clipboard with a red medical cross. Board ~420x560 at s = 1. p 0..1 writes the lines */
export function clipboard(x, y, s, p = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-210, -280, 420, 560, 30); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(-210, -280, 404, 552, 30); ctx.fillStyle = '#B5653F'; ctx.fill();
  rr(-170, -220, 340, 460, 14); ctx.fillStyle = C.white; ctx.fill();
  rr(-80, -310, 160, 70, 18); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-80, -310, 160, 26, [18, 18, 0, 0]); ctx.fillStyle = C.gum; ctx.fill();
  rr(-30, -170, 60, 150, 10); ctx.fillStyle = C.red; ctx.fill(); rr(-75, -125, 150, 60, 10); ctx.fill();
  for (let i = 0; i < 4; i++) { const f = clamp(p * 4 - i); if (f > 0) { rr(-120, 30 + i * 52, 240 * f * (i === 3 ? 0.6 : 1), 16, 8); ctx.fillStyle = C.gumEdge; ctx.fill(); } }
  ctx.restore();
}


/** lightbox with an x-ray film: ink frame, navy film clipped inside; inner(t) draws the film contents */
export function lightbox(x, y, w, h, t, inner) {
  rr(x, y, w, h, 40); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(x + 28, y + 28, w - 56, h - 56, 24); ctx.clip(); xray(t); if (inner) inner(); ctx.restore();
}


/** cartoon bladder balloon: pink balloon with two thin tubes (ureters) on top, a short neck below, yellow fill inside.
 *  fill 0..1 = how full (it also grows), wob = jiggle 0..1, t = film time. ~360 px tall at fill 0.5, s = 1 */
export function bladder(x, y, s, fill = 0.5, { t = 0, wob = 0 } = {}) {
  const g = lerp(0.7, 1.25, clamp(fill)), j = Math.sin(t * 14) * 0.04 * wob;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 70 * g, -120 * g); ctx.bezierCurveTo(sd * 120 * g, -220 * g, sd * 200, -260, sd * 220, -360); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 34; ctx.stroke(); ctx.strokeStyle = C.pink; ctx.lineWidth = 22; ctx.stroke(); }
  ctx.save(); ctx.scale(g * (1 + j), g * (1 - j));
  const B = () => { ctx.beginPath(); ctx.moveTo(0, 170); ctx.bezierCurveTo(-60, 150, -190, 90, -180, -30); ctx.bezierCurveTo(-170, -150, -60, -180, 0, -175); ctx.bezierCurveTo(60, -180, 170, -150, 180, -30); ctx.bezierCurveTo(190, 90, 60, 150, 0, 170); ctx.closePath(); };
  rr(-30, 150, 60, 80, 20); ctx.fillStyle = C.pinkDark; ctx.fill();
  B(); ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.save(); ctx.scale(0.92, 0.92); ctx.translate(-4, -6); B(); ctx.fillStyle = C.pink; ctx.fill();
  B(); ctx.clip(); const lv = lerp(150, -150, clamp(fill));
  ctx.beginPath(); ctx.moveTo(-220, 220); for (let xx = -220; xx <= 220; xx += 20) ctx.lineTo(xx, lv + Math.sin(xx * 0.03 + t * 4) * 8); ctx.lineTo(220, 220); ctx.closePath();
  ctx.globalAlpha = 0.75; ctx.fillStyle = C.yellow; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ell(-90, -95, 44, 22, C.pinkLight, -0.6); ell(-128, -40, 12, 18, C.pinkLight, -0.3);
  ctx.restore();
  ctx.restore();
}


// ═════════════════════════ BLADDER SET (2026-11-09 "hold your pee too long") ═════════════════════════
const MUSCLE_D = '#A8445A', GERM = C.leaf, GERM_D = '#468F55', GERM_L = '#8ED19A', STORM = '#6E7A86', STORM_D = '#5A6573';


/** glass measuring cup (front view, handle on the right, pour spout top-left, red scale marks + "1 CUP" line).
 *  Pale water inside up to fill 0..1 (liq = liquid colour). ~300x320 px at s = 1 */
export function measuringCup(x, y, s, fill = 1, t = 0, liq = C.sky) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(112, -10, 72, -Math.PI / 2, Math.PI / 2); ctx.strokeStyle = C.gumEdge; ctx.lineWidth = 34; ctx.stroke();
  const body = () => { ctx.beginPath(); ctx.moveTo(-160, -170); ctx.lineTo(-120, -150); ctx.lineTo(130, -150); ctx.lineTo(104, 140); ctx.quadraticCurveTo(102, 160, 82, 160); ctx.lineTo(-82, 160); ctx.quadraticCurveTo(-102, 160, -104, 140); ctx.lineTo(-124, -120); ctx.closePath(); };
  body(); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.save(); ctx.scale(0.9, 0.92); body(); ctx.fillStyle = C.white; ctx.fill(); body(); ctx.clip();
  if (fill > 0) {
    const lv = lerp(170, -110, clamp(fill));
    ctx.beginPath(); ctx.moveTo(-180, 200); for (let xx = -180; xx <= 150; xx += 15) ctx.lineTo(xx, lv + Math.sin(xx * 0.04 + t * 4) * 6); ctx.lineTo(150, 200); ctx.closePath();
    ctx.fillStyle = liq; ctx.fill();
  }
  rr(-100, -110, 20, 220, 10); ctx.fillStyle = C.white; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  for (let i = 0; i < 4; i++) line([[20, -100 + i * 60], [i % 2 ? 50 : 70, -100 + i * 60]], C.red, 8);
  ctx.fillStyle = C.red; ctx.font = '900 40px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('1 CUP', -60, -100 + 40);
  ctx.restore();
}


/** the room() window turned stormy: grey sky, a storm cloud and (bolt 0..1 alpha) a small lightning bolt, all OUTSIDE
 *  behind the glass. Call right after room(). t = film time */
export function stormWindow(t, bolt = 0, flash = 0) {
  ctx.save(); rr(622, 252, 316, 396, 12); ctx.clip();
  ctx.fillStyle = flash > 0 ? '#5A6678' : '#34405A'; ctx.fillRect(622, 252, 316, 396);
  ctx.fillStyle = '#26314A'; ctx.fillRect(622, 570, 316, 78);
  stormCloud(780, 330, 0.5, t);
  lightningBolt(770, 370, 0.4, bolt);
  ctx.restore();
  ctx.fillStyle = C.white; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
}


/** "pause" badge (white disc, ink ring, two ink bars). sc = pop-in */
export function pauseIcon(x, y, s, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 130, C.ink); circle(0, 0, 112, C.white);
  rr(-52, -60, 34, 120, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(18, -60, 34, 120, 10); ctx.fill();
  ctx.restore();
}


/** a nerve: pink cord along pts (canvas coords), with a yellow signal blip at p 0..1 (p outside 0..1 = no blip).
 *  draw = how much of the cord is drawn 0..1 */
export function nerve(pts, p = -1, drawn = 1) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; };
  if (drawn <= 0) return at;
  const part = []; const n = 60; for (let i = 0; i <= n * clamp(drawn); i++) part.push(at(i / n));
  if (part.length > 1) { line(part, C.pinkDark, 22); line(part, C.pinkLight, 9); }
  if (p >= 0 && p <= 1) {
    for (let k = 3; k >= 1; k--) { const q = at(clamp(p - k * 0.035)); ctx.save(); ctx.globalAlpha = 0.25 * (4 - k); circle(q[0], q[1], 14 + (3 - k) * 4, C.yellow); ctx.restore(); }
    const q = at(p); circle(q[0], q[1], 30, C.ink); circle(q[0], q[1], 23, C.yellow);
  }
  return at;
}


// ═════════════════════════ FUNNY BONE SET (2026-11-24 "hit your funny bone") ═════════════════════════
const FB_TRIM = '#FFFFFF', FB_TRIM_D = '#DCD6CB', FB_ROOM2 = '#E4DCCB', FB_ROOM2_D = '#D6CCB8', FB_BONE = '#F7F4EE', FB_BONE_D = '#E3DBCB',
  FB_WOOD = '#B5653F', FB_WOOD_D = '#9A5333', FB_EDGE = '#B9B09F';

/** a door casing seen face-on in a close-up: white casing (2 moulding grooves) from canvas top to bottom with its left edge at x,
 *  shaded jamb depth, and the next room beyond. side -1 mirrors it (opening to the LEFT of x). shake = px jolt (the hit) */
export function fbJamb(x, { shake = 0, side = 1, top = -300, bot = 2300 } = {}) {
  ctx.save(); ctx.translate(x + shake, 0); ctx.scale(side, 1);
  ctx.fillStyle = FB_ROOM2; ctx.fillRect(110, top, 1600, bot - top);
  ctx.fillStyle = FB_TRIM_D; ctx.fillRect(84, top, 50, bot - top);
  ctx.fillStyle = FB_TRIM; ctx.fillRect(0, top, 96, bot - top);
  ctx.fillStyle = FB_TRIM_D; ctx.fillRect(16, top, 8, bot - top); ctx.fillRect(70, top, 8, bot - top);
  ctx.restore();
}

/** a whole doorway on a wall (real world): white casing, the next room through it (floor strip), a wood door hinged on the
 *  right edge and swung open (open 0..1). glow 0..1 = yellow outline around the opening (the tease). Origin = floor centre,
 *  opening 420x920 px at s = 1. Returns { left, right, top } edges of the opening (canvas px) */
export function fbDoorway(x, y, s = 1, { open = 0.7, sc = 1, glow = 0 } = {}) {
  const k = s * sc, out = { left: x - 210 * k, right: x + 210 * k, top: y - 920 * k };
  if (k <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const w = 420, h = 920;
  rr(-w / 2 - 70, -h - 70, w + 140, h + 70, [14, 14, 0, 0]); ctx.fillStyle = FB_TRIM; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = FB_EDGE; ctx.stroke();
  ctx.fillStyle = FB_TRIM_D; ctx.fillRect(-w / 2 - 52, -h - 52, 8, h + 52); ctx.fillRect(w / 2 + 44, -h - 52, 8, h + 52); ctx.fillRect(-w / 2 - 52, -h - 52, w + 104, 8);
  ctx.fillStyle = FB_ROOM2; ctx.fillRect(-w / 2, -h, w, h);
  ctx.fillStyle = FB_ROOM2_D; ctx.fillRect(-w / 2, -150, w, 150);
  ctx.fillStyle = FB_TRIM_D; ctx.fillRect(-w / 2, -h, 26, h); ctx.fillRect(-w / 2, -h, w, 22);
  const dw = w * (1 - 0.78 * clamp(open)), sk = 46 * clamp(open);
  ctx.beginPath(); ctx.moveTo(w / 2, -h); ctx.lineTo(w / 2 - dw, -h + sk); ctx.lineTo(w / 2 - dw, -sk); ctx.lineTo(w / 2, 0); ctx.closePath(); ctx.fillStyle = FB_WOOD; ctx.fill();
  ctx.beginPath(); ctx.moveTo(w / 2 - dw * 0.18, -h + sk * 1.0 + 60); ctx.lineTo(w / 2 - dw * 0.82, -h + sk + 80); ctx.lineTo(w / 2 - dw * 0.82, -h * 0.55); ctx.lineTo(w / 2 - dw * 0.18, -h * 0.55 + 10); ctx.closePath(); ctx.fillStyle = FB_WOOD_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(w / 2 - dw * 0.18, -h * 0.45); ctx.lineTo(w / 2 - dw * 0.82, -h * 0.45); ctx.lineTo(w / 2 - dw * 0.82, -sk - 70); ctx.lineTo(w / 2 - dw * 0.18, -sk * 0.5 - 60); ctx.closePath(); ctx.fill();
  circle(w / 2 - dw + 34, -h * 0.5, 17, C.yellow);
  if (glow > 0) { ctx.save(); ctx.globalAlpha = clamp(glow); rr(-w / 2 - 22, -h - 22, w + 44, h + 22, 10); ctx.lineWidth = 34; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 18; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  return out;
}

/** thought cloud (graphic): white puffs with an ink rim, two trailing dots toward (tx, ty), a big yellow "?" inside.
 *  ~300x220 px at s = 1, origin = centre. sc = pop-in, t = film time (the ? bobs) */
export function fbThought(x, y, s = 1, { sc = 1, t = 0, tx = null, ty = null, text = '?' } = {}) {
  const k = s * sc; if (k <= 0) return;
  const P = [[-90, 10, 70], [-30, -40, 80], [50, -36, 74], [100, 14, 64], [30, 50, 70], [-50, 52, 62]];
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  if (tx != null) { const dx = (tx - x) / k, dy = (ty - y) / k; for (const [u, r] of [[0.55, 26], [0.8, 16]]) { circle(dx * u, dy * u, r + 8, C.ink); circle(dx * u, dy * u, r, C.white); } }
  for (const [px, py, r] of P) circle(px, py, r + 9, C.ink);
  for (const [px, py, r] of P) circle(px, py, r, C.white);
  ctx.restore();
  bigText(text, x, y + (6 + Math.sin(t * 5) * 6) * k, 150 * k, C.yellow);
}

/** cartoon bone (graphic: the "funny BONE" joke): off-white bone with an ink rim and a light shade. ~330x130 px at s = 1 */
export function fbBone(x, y, s = 1, rot = 0, sc = 1) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  const shape = (g, col) => { for (const sx of [-1, 1]) for (const sy of [-1, 1]) circle(sx * 125, sy * 30, 40 + g, col); rr(-125, -28 - g, 250, 56 + 2 * g, 8); ctx.fillStyle = col; ctx.fill(); };
  shape(9, C.ink); shape(0, FB_BONE);
  rr(-120, 6, 240, 18, 8); ctx.fillStyle = FB_BONE_D; ctx.fill(); for (const sx of [-1, 1]) circle(sx * 132, 38, 22, FB_BONE_D);
  ell(-60, -14, 50, 7, C.white);
  ctx.restore();
}

// hand-local nerve (handBones coords, pinky on +x): wrist → pinky side of the palm, then the two branches
const FB_HAND_N = [[64, 236], [80, 120], [96, -20]];
const FB_PINKY_N = [[96, -20], [112, -120], [118, -200], [122, -290]];
const FB_RING_N = [[96, -20], [62, -110], [54, -230], [56, -362]];

/** x-ray arm close-up (inside view: navy limb, cyan bones, head of the hero stays normal elsewhere).
 *  S, E, Wr = shoulder / elbow / wrist (canvas px), w = limb width, hs = hand scale (handBones, 1 = 620 px tall).
 *  The hand sits past the wrist, fingers pointing away from the elbow, PINKY on the elbow-knob side (the ulnar side).
 *  nerve: signal position 0..1 along the pink ulnar nerve (shoulder → behind the elbow knob → forearm → pinky), <0 = none.
 *  lit 0..1 = whole nerve glows yellow · zone 0..1 = the pinky (+ palm edge) lights up yellow, zoneR 0..1 (default = zone) =
 *  the pinky half of the ring finger (dashed midline on the ring finger) · halfT / halfP 0..1 = coarse yellow wash over the thumb half / pinky half (the guess) ·
 *  knobRing 0..1 = yellow ring on the elbow knob · fingers: per-finger jitter px (buzz). Returns { knob, palm, toHand(lx, ly),
 *  thumbTip, pinkyTip, ringTip, nerveAt(u) } */
export function fbArm({ S, E, Wr, w = 84, hs = 0.5, nerve: np = -1, lit = 0, zone = 0, zoneR = null, halfT = 0, halfP = 0, knobRing = 0, buzz = 0, t = 0, drawn = 1 }) {
  if (zoneR == null) zoneR = zone;
  const n2 = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dx / l, dy / l]; };
  const u1 = n2(S, E), d = n2(E, Wr);
  let out = [u1[0] - d[0], u1[1] - d[1]]; { const l = Math.hypot(out[0], out[1]) || 1; out = [out[0] / l, out[1] / l]; }
  const knob = [E[0] + out[0] * w * 0.3, E[1] + out[1] * w * 0.3], kr = w * 0.32;
  const rot = Math.atan2(d[1], d[0]) + Math.PI / 2, px = [Math.cos(rot), Math.sin(rot)];
  const flip = px[0] * out[0] + px[1] * out[1] < 0 ? -1 : 1;
  const palm = [Wr[0] + d[0] * 200 * hs, Wr[1] + d[1] * 200 * hs];
  const toHand = (lx, ly) => { const X = lx * flip * hs, Y = ly * hs; return [palm[0] + X * Math.cos(rot) - Y * Math.sin(rot), palm[1] + X * Math.sin(rot) + Y * Math.cos(rot)]; };
  // perpendicular toward the knob side, for the nerve lanes
  const side = (v) => { const p = [-v[1], v[0]]; return p[0] * out[0] + p[1] * out[1] < 0 ? [-p[0], -p[1]] : p; };
  const pu = side(u1), pd = side(d);
  const NP = [
    [S[0] + pu[0] * w * 0.22, S[1] + pu[1] * w * 0.22],
    [lerp(S[0], E[0], 0.7) + pu[0] * w * 0.28, lerp(S[1], E[1], 0.7) + pu[1] * w * 0.28],
    [knob[0] - u1[0] * kr * 0.6 + out[0] * kr * 0.9, knob[1] - u1[1] * kr * 0.6 + out[1] * kr * 0.9],
    [knob[0] + d[0] * kr * 0.6 + out[0] * kr * 0.9, knob[1] + d[1] * kr * 0.6 + out[1] * kr * 0.9],
    [lerp(E[0], Wr[0], 0.35) + pd[0] * w * 0.3, lerp(E[1], Wr[1], 0.35) + pd[1] * w * 0.3],
    [lerp(E[0], Wr[0], 0.85) + pd[0] * w * 0.26, lerp(E[1], Wr[1], 0.85) + pd[1] * w * 0.26],
    ...FB_HAND_N.map(([a, b]) => toHand(a, b)), ...FB_PINKY_N.slice(1).map(([a, b]) => toHand(a, b))];
  const RING = FB_RING_N.map(([a, b]) => toHand(a, b));
  const cum = [0]; for (let i = 1; i < NP.length; i++) cum.push(cum[i - 1] + Math.hypot(NP[i][0] - NP[i - 1][0], NP[i][1] - NP[i - 1][1]));
  const L = cum[cum.length - 1];
  const nerveAt = (u) => { const dd = clamp(u) * L; let i = 1; while (i < cum.length - 1 && cum[i] < dd) i++; const a = NP[i - 1], b = NP[i], f = (dd - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f)]; };
  const res = { knob, palm, toHand, nerveAt, thumbTip: toHand(-252, -110), pinkyTip: toHand(124, -300), ringTip: toHand(39, -384), out };
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // limb + hand flesh (navy, cyan rim)
  const handFlesh = (g, col) => {
    ctx.save(); ctx.translate(palm[0], palm[1]); ctx.rotate(rot); ctx.scale(flip * hs, hs);
    rr(-170 - g, -140 - g, 340 + 2 * g, 360 + 2 * g, 100 + g); ctx.fillStyle = col; ctx.fill();
    for (const f of FINGERS) { const p = fingerPts(f); line([p[0], p[3]], col, 84 + 2 * g); }
    line([[-120, 150], [-205, 30], [-245, -60]], col, 86 + 2 * g);
    ctx.restore();
  };
  line([S, E, Wr], C.cyan, w + 14); handFlesh(14 / hs * 0.5, C.cyan);
  line([S, E, Wr], C.xnavy, w); handFlesh(0, C.xnavy);
  // coarse guess washes (thumb half / pinky half of the hand)
  for (const [a, sg] of [[halfT, -1], [halfP, 1]]) {
    if (a <= 0) continue;
    ctx.save(); ctx.translate(palm[0], palm[1]); ctx.rotate(rot); ctx.scale(flip * hs, hs);
    ctx.beginPath(); ctx.rect(sg < 0 ? -420 : 0, -520, 420, 760); ctx.clip(); ctx.globalAlpha = 0.72 * clamp(a);
    rr(-170, -140, 340, 360, 100); ctx.fillStyle = C.yellow; ctx.fill();
    for (const f of FINGERS) { const p = fingerPts(f); line([p[0], p[3]], C.yellow, 84); }
    line([[-120, 150], [-205, 30], [-245, -60]], C.yellow, 86);
    ctx.restore();
  }
  // bones: humerus, radius + ulna, elbow knob (medial epicondyle)
  const bone = (a, b, bw) => { line([a, b], C.cyan, bw); line([a, b], C.xnavy, bw * 0.42); circle(a[0], a[1], bw * 0.62, C.cyan); circle(b[0], b[1], bw * 0.62, C.cyan); };
  bone([S[0] + u1[0] * w * 0.2, S[1] + u1[1] * w * 0.2], [E[0] - u1[0] * w * 0.15, E[1] - u1[1] * w * 0.15], w * 0.36);
  for (const o of [-0.17, 0.17]) bone([E[0] + d[0] * w * 0.2 + pd[0] * w * o, E[1] + d[1] * w * 0.2 + pd[1] * w * o], [Wr[0] - d[0] * w * 0.1 + pd[0] * w * o, Wr[1] - d[1] * w * 0.1 + pd[1] * w * o], w * 0.15);
  circle(knob[0], knob[1], kr, C.cyan); circle(knob[0] - out[0] * 4, knob[1] - out[1] * 4, kr * 0.55, C.xnavy);
  // the hand bones (+ buzz jitter)
  ctx.save(); ctx.translate(palm[0], palm[1]); ctx.rotate(rot); ctx.scale(flip, 1);
  if (buzz > 0) ctx.translate(Math.sin(t * 70) * 5 * buzz, Math.cos(t * 63) * 4 * buzz);
  handBones(0, 0, hs, { t });
  ctx.restore();
  // ulnar zone: pinky + the pinky half of the ring finger
  if (zone > 0 || zoneR > 0) {
    ctx.save(); ctx.translate(palm[0], palm[1]); ctx.rotate(rot); ctx.scale(flip * hs, hs);
    ctx.save(); ctx.beginPath(); ctx.rect(37, -520, 400, 900); ctx.clip();
    ctx.globalAlpha = 0.8 * clamp(zone); { const p = fingerPts(FINGERS[3]); line([p[0], p[3]], C.yellow, 84); } rr(80, -150, 90, 300, [0, 100, 60, 0]); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.globalAlpha = 0.8 * clamp(zoneR); { const p = fingerPts(FINGERS[2]); line([p[0], p[3]], C.yellow, 84); } rr(37, -150, 43, 300, 0); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore();
    ctx.globalAlpha = clamp(zoneR); ctx.setLineDash([22, 16]); line([[37, -110], [39, -400]], C.white, 8); ctx.setLineDash([]);
    ctx.restore();
  }
  // the ulnar nerve
  const part = []; for (let i = 0; i <= 80 * clamp(drawn); i++) part.push(nerveAt(i / 80));
  const ringOn = drawn >= 0.92 ? clamp((drawn - 0.92) / 0.08) : 0;
  if (part.length > 1) { line(part, C.pinkDark, w * 0.2); line(part, C.pink, w * 0.12); }
  if (ringOn > 0) { line(RING, C.pinkDark, w * 0.17); line(RING, C.pink, w * 0.1); }
  if (lit > 0) { ctx.save(); ctx.globalAlpha = clamp(lit); if (part.length > 1) line(part, C.yellow, w * 0.11); line(RING, C.yellow, w * 0.08); ctx.restore(); }
  if (np >= 0 && np <= 1) {
    for (let k = 3; k >= 1; k--) { const q = nerveAt(clamp(np - k * 0.03)); ctx.save(); ctx.globalAlpha = 0.25 * (4 - k); circle(q[0], q[1], w * (0.14 + (3 - k) * 0.04), C.yellow); ctx.restore(); }
    const q = nerveAt(np); circle(q[0], q[1], w * 0.3, C.ink); circle(q[0], q[1], w * 0.23, C.yellow); circle(q[0], q[1], w * 0.1, C.white);
  }
  if (knobRing > 0) { ctx.save(); ctx.globalAlpha = clamp(knobRing); ctx.beginPath(); ctx.arc(knob[0], knob[1], kr + w * 0.35, 0, TAU); ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 9; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  return res;
}

/** elbow cross-section (cutaway graphic, macro): a curved skin band on top, a thin pink tissue layer, the ulnar nerve (pink
 *  cross-section with fascicles) lying right on the dome of the bony bump. Away from the middle the tissue gets thick.
 *  edge 0..1 brings a wood door-frame edge down from above until it touches the skin; press 0..1 dents the skin and squashes the
 *  nerve flat against the bone; zap 0..1 = yellow shock rays + ring around the nerve. ~1100 px wide at s = 1, origin = the
 *  top of the bone dome (nerve centre ~96 px above it, skin top ~310 px above it at s = 1). Returns { nerve, skin, bone, gap,
 *  tissue, top } points (canvas px) */
export function fbElbowCut(x, y, s = 1, { edge = 0, press = 0, zap = 0, t = 0, sc = 1 } = {}) {
  const k = s * sc, NR = 96, sq = clamp(press), ry = NR * (1 - 0.45 * sq), rx = NR * (1 + 0.38 * sq), GAP = 26, SK = 44;
  const yb = (u) => 430 * (u / 540) ** 2, dent = (u) => sq * NR * 0.9 * Math.exp(-((u / 190) ** 2));
  const ys = (u) => -2 * NR - GAP - SK + 210 * (u / 540) ** 2 + dent(u);
  const P = (u, v) => [x + u * k, y + v * k];
  const out = { nerve: P(0, -ry), skin: P(-250, ys(-250) + SK / 2), bone: P(330, yb(330) + 80), gap: P(0, ys(0) + SK), tissue: P(-420, (ys(-420) + yb(-420)) / 2 + 20), top: P(0, ys(0)) };
  if (k <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  const band = (top, bot) => { ctx.beginPath(); for (let u = -640; u <= 640; u += 16) ctx.lineTo(u, top(u)); for (let u = 640; u >= -640; u -= 16) ctx.lineTo(u, bot(u)); ctx.closePath(); };
  band((u) => ys(u) + SK - 2, (u) => yb(u) + 2); ctx.fillStyle = C.pinkLight; ctx.fill();               // tissue: thin over the bump, thick at the sides
  ctx.save(); band((u) => ys(u) + SK, (u) => yb(u)); ctx.clip();
  for (const sd of [-1, 1]) for (let i = 0; i < 5; i++) { const u0 = sd * (250 + i * 70); line([[u0, ys(u0) + 80], [u0 + sd * 50, yb(u0) - 30]], C.pink, 9); }
  ctx.restore();
  band((u) => yb(u), () => 1500); ctx.fillStyle = FB_BONE; ctx.fill();                                // the bony bump
  band((u) => yb(u) + 170, () => 1500); ctx.fillStyle = FB_BONE_D; ctx.fill();
  band((u) => yb(u) + 14, (u) => yb(u) + 30); ctx.fillStyle = C.white; ctx.fill();
  band((u) => ys(u), (u) => ys(u) + SK); ctx.fillStyle = C.skin; ctx.fill();                          // skin
  band((u) => ys(u) + SK - 10, (u) => ys(u) + SK); ctx.fillStyle = C.skinShade; ctx.fill();
  // the nerve cross-section (bundles inside)
  ell(0, -ry, rx + 12, ry + 12, C.pinkDark); ell(0, -ry, rx, ry, C.pink);
  for (const [fx, fy, fr] of [[-40, -26, 22], [30, -34, 20], [0, 22, 24], [-46, 30, 17], [46, 24, 18], [4, -58, 14]]) ell(fx * rx / NR, -ry + fy * ry / NR, fr * rx / NR, fr * ry / NR, C.pinkLight);
  ell(-30 * rx / NR, -ry - 60 * ry / NR, 26, 8, C.white + '66', -0.3);
  if (zap > 0) {
    ctx.save(); ctx.globalAlpha = clamp(zap); ctx.beginPath(); ctx.ellipse(0, -ry, rx + 32, ry + 32, 0, 0, TAU); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke();
    for (const sd of [-1, 1]) for (const a of [-0.45, 0, 0.45]) { const an = (sd > 0 ? 0 : Math.PI) + a * sd, r0 = 1.0, w0 = 60 + 18 * Math.sin(t * 30 + a * 7);
      const cx = Math.cos(an), cy = Math.sin(an); line([[cx * (rx + 50), -ry + cy * (ry + 50)], [cx * (rx + 50 + w0 * r0 + 30), -ry + cy * (ry + 50 + w0 * r0 + 30)]], C.ink, 22); line([[cx * (rx + 50), -ry + cy * (ry + 50)], [cx * (rx + 50 + w0 * r0 + 30), -ry + cy * (ry + 50 + w0 * r0 + 30)]], C.yellow, 12); }
    ctx.restore();
  }
  // the door-frame edge coming down (wood, rounded corner)
  if (edge > 0) {
    const bot = lerp(-1300, ys(0) - dent(0), eoFB(clamp(edge))) + dent(0);
    rr(-260, bot - 1600, 520, 1600, [0, 0, 40, 40]); ctx.fillStyle = FB_WOOD; ctx.fill();
    rr(150, bot - 1600, 110, 1600, [0, 0, 40, 0]); ctx.fillStyle = FB_WOOD_D; ctx.fill();
    rr(-210, bot - 1600, 36, 1560, 14); ctx.fillStyle = '#C97A52'; ctx.fill();
  }
  ctx.restore();
  return out;
}
const eoFB = (t) => 1 - Math.pow(1 - t, 3);

/** "next" doorway badge (graphic for the end card): white disc, ink ring, a small doorway + a thought "?". ~300 px at s = 1 */
export function fbDoorBadge(x, y, s = 1, sc = 1, t = 0) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circle(0, 0, 150, C.ink); circle(0, 0, 136, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 136, 0, TAU); ctx.clip(); ctx.fillStyle = C.bg; ctx.fillRect(-140, -140, 280, 280);
  fbDoorway(-20, 120, 0.22, { open: 0.7 });
  ctx.restore();
  ctx.restore();
  fbThought(x + 62 * k, y - 62 * k, 0.32 * k, { t });
}


/** bladder neck close-up: a pink tube going DOWN from (x, y), len px, with two sphincter ring muscles.
 *  sq 0..1 = the rings clamp the tube shut; a = ring alpha (pop them in); flow 0..1 = yellow pee in the channel */
export function sphincters(x, y, s, sq = 0, { a = 1, len = 600, flow = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const RY = [len * 0.33, len * 0.66];
  const half = (yy) => { let w = 78; for (const ry of RY) w -= 52 * sq * Math.exp(-Math.pow((yy - ry) / 60, 2)); return w; };
  const tube = (k) => { ctx.beginPath(); for (let yy = 0; yy <= len; yy += 10) ctx.lineTo(-half(yy) * k, yy); for (let yy = len; yy >= 0; yy -= 10) ctx.lineTo(half(yy) * k, yy); ctx.closePath(); };
  tube(1.25); ctx.fillStyle = C.pinkDark; ctx.fill(); tube(1.05); ctx.fillStyle = C.pink; ctx.fill();
  if (flow > 0) {
    ctx.save(); tube(0.42); ctx.clip(); const stop = lerp(len, RY[0] - 40, clamp(sq * 1.2));
    ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.8 * flow; ctx.fillRect(-100, -10, 200, stop + 10); ctx.restore();
  }
  ctx.beginPath(); for (let yy = 10; yy <= len - 10; yy += 10) ctx.lineTo(-half(yy) * 0.72, yy); ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
  if (a > 0) {
    ctx.save(); ctx.globalAlpha = clamp(a);
    for (const ry of RY) {
      const hw = half(ry) * 1.25 + 40, sc = clamp(a) < 1 ? lerp(1.4, 1, clamp(a)) : 1;
      ctx.save(); ctx.translate(0, ry); ctx.scale(sc, sc);
      rr(-hw, -46, hw * 2, 92, 40); ctx.fillStyle = MUSCLE_D; ctx.fill();
      rr(-hw + 6, -46, hw * 2 - 12, 80, 36); ctx.fillStyle = C.pinkDark; ctx.fill();
      for (const k of [-18, 8]) line([[-hw + 26, k], [hw - 26, k]], MUSCLE_D, 7);
      ell(-hw * 0.45, -30, hw * 0.3, 7, C.pinkLight);
      ctx.restore();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** canvas y of sphincter ring i (0 upper, 1 lower) for sphincters drawn at (y, s, len) */
export const sphincterY = (y, s, i, len = 600) => y + len * (i ? 0.66 : 0.33) * s;


/** a friendly-mischievous bacterium: green capsule, wiggly tails, dot eyes, grin. ~130x60 px at s = 1 */
export function bacterium(x, y, s, rot = 0, t = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.strokeStyle = GERM_D; ctx.lineWidth = 6; ctx.lineCap = 'round';
  for (const k of [-16, 0, 16]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const px = -64 - i * 6, py = k * (1 + i * 0.06) + Math.sin(i * 0.9 - t * 12 + k) * 7; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  rr(-66, -32, 132, 64, 32); ctx.fillStyle = GERM_D; ctx.fill();
  rr(-62, -32, 124, 58, 29); ctx.fillStyle = GERM; ctx.fill();
  ell(-30, -18, 22, 7, GERM_L, -0.1);
  for (const ex of [18, 42]) { circle(ex, -4, 9, C.white); circle(ex + 2, -3, 5.5, C.ink); }
  ctx.beginPath(); ctx.moveTo(18, 12); ctx.quadraticCurveTo(32, 22, 48, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
}


/** (D) inside the bladder: deep pink, a wobbling lighter wall, soft wall folds, a yellow pee pool from y = level */
export function insideBladder(t, level = 1100) {
  fillAll(C.stomachBg);
  for (let i = 0; i < 6; i++) circle(rnd(i + 40) * W, rnd(i + 50) * H, 120 + rnd(i + 60) * 140, C.stomachBgDark);
  ctx.beginPath();
  for (let a = 0; a <= TAU + 0.01; a += 0.05) {
    const r = 1 + 0.03 * Math.sin(3 * a + t * 1.6) + 0.015 * Math.sin(6 * a - t * 2);
    const x = 540 + 500 * r * Math.cos(a), y = 820 + 640 * r * Math.sin(a); a === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
  }
  ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); ctx.clip();
  ctx.strokeStyle = C.stomachFold; ctx.lineWidth = 16; ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) { const y0 = 330 + i * 150; ctx.beginPath(); for (let x = 100; x <= 980; x += 20) { const y = y0 + Math.sin(x * 0.01 + t * 1.2 + i * 2) * 22; x === 100 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, level + Math.sin(x * 0.012 + t * 2.2) * 14); ctx.lineTo(W + 300, H + 300); ctx.closePath();
  ctx.fillStyle = C.yellow; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); for (let x = 60; x <= 1020; x += 20) ctx.lineTo(x, level + 26 + Math.sin(x * 0.012 + t * 2.2) * 14); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.35; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
}


/** white toilet, front view (tank, seat, bowl, base). Origin = seat centre; ~420 px tall at s = 1 */
export function toilet(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-80, 110, 160, 110, 20); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-80, 110, 120, 104, 20); ctx.fillStyle = C.gum; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-175, -20); ctx.bezierCurveTo(-170, 110, -80, 150, 0, 150); ctx.bezierCurveTo(80, 150, 170, 110, 175, -20); ctx.closePath(); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-175, -20); ctx.bezierCurveTo(-170, 100, -80, 136, 0, 136); ctx.bezierCurveTo(60, 136, 110, 110, 130, 60); ctx.lineTo(130, -20); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  rr(-150, -290, 300, 200, 26); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-150, -290, 260, 192, 26); ctx.fillStyle = C.white; ctx.fill();
  rr(-170, -312, 340, 40, 16); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-170, -312, 340, 30, 16); ctx.fillStyle = C.white; ctx.fill();
  rr(70, -250, 54, 18, 9); ctx.fillStyle = C.gumEdge; ctx.fill();
  ell(0, -30, 190, 52, C.gumEdge); ell(0, -36, 184, 46, C.white); ell(0, -30, 130, 28, C.sky);
  ell(-60, -200, 50, 12, C.gum, -0.1);
  ctx.restore();
}


/** flat storm cloud (grey, darker belly). ~520x260 px at s = 1 */
export function stormCloud(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x + Math.sin(t * 1.3) * 8, y); ctx.scale(s, s);
  const B = [[-170, 30, 95], [-60, -40, 125], [70, -20, 110], [175, 35, 90], [0, 50, 110]];
  for (const [bx, by, r] of B) circle(bx, by + 14, r, STORM_D);
  for (const [bx, by, r] of B) circle(bx, by, r, STORM);
  rr(-250, 40, 500, 90, 45); ctx.fillStyle = STORM_D; ctx.fill(); rr(-250, 30, 500, 84, 42); ctx.fillStyle = STORM; ctx.fill();
  ell(-80, -110, 60, 18, '#8A95A0', -0.15);
  ctx.restore();
}


/** yellow lightning bolt with an ink outline (graphic). Top at (x, y), ~520 px long at s = 1. a = alpha */
export function lightningBolt(x, y, s, a = 1, rot = 0) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha = a;
  const P = () => { ctx.beginPath(); ctx.moveTo(40, 0); ctx.lineTo(-70, 230); ctx.lineTo(10, 230); ctx.lineTo(-60, 520); ctx.lineTo(110, 180); ctx.lineTo(25, 180); ctx.lineTo(110, 0); ctx.closePath(); };
  ctx.lineJoin = 'round'; P(); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); P(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.beginPath(); ctx.moveTo(50, 20); ctx.lineTo(-30, 200); ctx.strokeStyle = C.white; ctx.globalAlpha = a * 0.7; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}


/** round skin patch (magnifier view) with a branching fern-like Lichtenberg pattern drawn in pink. p 0..1 grows it.
 *  r = patch radius. Not a burn, not a wound: a soft pink pattern on skin */
export function fernPatch(x, y, r, p = 1) {
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r + 18, C.ink); circle(0, 0, r, C.skin);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ell(r * 0.5, r * 0.55, r * 0.7, r * 0.5, C.skinShade);
  ctx.lineCap = 'round';
  const br = (bx, by, ang, len, w, depth, seed, t0) => {
    const k = clamp((p - t0) / 0.3); if (k <= 0 || depth > 3 || len < 8) return;
    const ex = bx + Math.cos(ang) * len * k, ey = by + Math.sin(ang) * len * k;
    line([[bx, by], [ex, ey]], C.pinkDark, w); if (w > 6) line([[bx, by], [ex, ey]], C.pink, w * 0.5);
    if (k < 1) return;
    const n = 3;
    for (let i = 1; i <= n; i++) {
      const u = i / (n + 1), px = bx + Math.cos(ang) * len * u, py = by + Math.sin(ang) * len * u;
      for (const sd of [-1, 1]) br(px, py, ang + sd * (0.75 + rnd(seed + i * 7 + sd) * 0.35), len * (0.42 - u * 0.12), w * 0.6, depth + 1, seed * 3 + i * 11 + sd, t0 + 0.12);
    }
    br(ex, ey, ang + (rnd(seed) - 0.5) * 0.4, len * 0.55, w * 0.75, depth + 1, seed + 5, t0 + 0.1);
  };
  br(-r * 0.9, r * 0.75, -0.75, r * 0.95, 20, 0, 1, 0);
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r - 14, Math.PI * 1.1, Math.PI * 1.45); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.6; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
}


// ═════════════════════════ LIGHTNING SET (2026-11-09 "struck by lightning") ═════════════════════════
const SKY = '#34405A', SKY_D = '#26314A', SLATE = '#2B3A55', SLATE_L = '#3D4F6E', SUN_D = '#F2B807', GLASS = '#DCEFF7';


/** THE room for every real-world shot of the channel: room() with the plant and the picture painted out (they sat
 *  behind the hero). Window stays at x 600-960, y 230-670. Add stormWindow(t, ...) after it for bad weather */
export function home() {
  room(); ctx.fillStyle = C.bg; ctx.fillRect(80, 1040, 200, 320); ctx.fillRect(90, 310, 240, 190);
}


/** (E) outdoor storm: slate sky, darker ground from y = ground. flash 0..1 lightens it (the strike) */
export function skyBg(t, flash = 0, ground = 1160) {
  fillAll(SKY);
  ctx.fillStyle = SKY_D; ctx.beginPath(); ctx.moveTo(-300, H + 300); ctx.lineTo(-300, ground + 30);
  ctx.quadraticCurveTo(540, ground - 50, W + 300, ground + 30); ctx.lineTo(W + 300, H + 300); ctx.closePath(); ctx.fill();
  if (flash > 0) { ctx.save(); ctx.globalAlpha = 0.45 * clamp(flash); fillAll(C.white); ctx.restore(); }
}


/** wavy heat rings around a point (the air heating up). p 0..1 = how far they spread, t = film time */
export function heatRings(x, y, p, t, a = 1) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const k = clamp(p * 1.4 - i * 0.2), r = 90 + k * (150 + i * 90);
    if (k <= 0) continue;
    ctx.globalAlpha = a * (0.95 - i * 0.22); ctx.beginPath();
    for (let an = 0; an <= TAU + 0.01; an += 0.08) { const rr2 = r + Math.sin(an * 9 + t * 8 + i) * 10; const px = x + Math.cos(an) * rr2 * 0.8, py = y + Math.sin(an) * rr2 * 1.25; an ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.strokeStyle = i === 1 ? C.red : C.yellow; ctx.lineWidth = 12; ctx.stroke();
  }
  ctx.restore();
}


/** flat sun (yellow disc, darker ring, rotating rays). ~300 px wide at s = 1 */
export function sun(x, y, s, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(t * 0.6);
  for (let i = 0; i < 10; i++) { ctx.save(); ctx.rotate(i * TAU / 10); ctx.beginPath(); ctx.moveTo(-22, -120); ctx.lineTo(0, -160); ctx.lineTo(22, -120); ctx.closePath(); ctx.fillStyle = SUN_D; ctx.fill(); ctx.restore(); }
  ctx.rotate(-t * 0.6);
  circle(0, 0, 110, SUN_D); circle(-4, -4, 98, C.yellow); ell(-40, -44, 30, 14, C.white + '99', -0.6);
  ctx.restore();
}


/** big thermometer (graphic: white tube, ink outline, red bulb + mercury). level 0..1. ~880 px tall at s = 1 */
export function thermometer(x, y, s, level = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 400, 102, C.ink); rr(-62, -432, 124, 800, 62); ctx.fill();
  rr(-50, -420, 100, 780, 50); ctx.fillStyle = C.white; ctx.fill(); circle(0, 400, 90, C.red);
  const top = lerp(340, -400, clamp(level));
  rr(-26, top, 52, 400 - top, 26); ctx.fillStyle = C.red; ctx.fill();
  for (let i = 0; i < 9; i++) line([[60, 300 - i * 80], [i % 2 ? 90 : 110, 300 - i * 80]], C.ink, 8);
  ell(-24, 370, 22, 30, C.pinkLight, -0.4); rr(-36, -390, 14, 200, 7); ctx.fillStyle = C.gum; ctx.fill();
  ctx.restore();
}

/** canvas y of a thermometer level, for a thermometer drawn at (y, s) */
export const thermoY = (y, s, level) => y + lerp(340, -400, clamp(level)) * s;


/** gift box (blue, yellow ribbon + bow). open 0..1 lifts and tips the lid off. ~340x330 px at s = 1. wob jiggles */
export function giftBox(x, y, s, open = 0, t = 0, wob = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(Math.sin(t * 22) * 0.06 * wob);
  rr(-150, -40, 300, 220, 18); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-150, -40, 250, 220, [18, 0, 0, 18]); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-24, -40, 48, 220, 4); ctx.fillStyle = C.yellow; ctx.fill(); rr(10, -40, 14, 220, 4); ctx.fillStyle = SUN_D; ctx.fill();
  ctx.save(); const o = clamp(open); ctx.translate(-170 * o * 0.4, -o * 150); ctx.rotate(-o * 0.55);
  rr(-170, -110, 340, 80, 16); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-170, -110, 340, 64, 16); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-24, -110, 48, 80, 4); ctx.fillStyle = C.yellow; ctx.fill();
  for (const sd of [-1, 1]) { ell(sd * 52, -140, 56, 34, SUN_D, sd * 0.5); ell(sd * 50, -144, 44, 24, C.yellow, sd * 0.5); }
  circle(0, -130, 24, SUN_D);
  ctx.restore();
  ctx.restore();
}


/** simple person icon (head + rounded body), ~110x240 px at s = 1. col = body/head fill */
export function personIcon(x, y, s, col = C.shirt, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, -80, 46, col); rr(-58, -20, 116, 140, [52, 52, 14, 14]); ctx.fillStyle = col; ctx.fill();
  ell(-16, -98, 14, 8, C.white + '55', -0.5);
  ctx.restore();
}


/** heartbeat trace across width w centred at (x, y). flat 0..1 flattens it; col = line colour; t = film time */
export function ecg(x, y, w, t, flat = 0, col = C.cyan) {
  const pts = [], amp = 1 - clamp(flat), per = 300;
  for (let i = 0; i <= w; i += 6) {
    const ph = ((i + t * 360) % per) / per;
    let v = 0;
    if (ph > 0.40 && ph < 0.46) v = -lerp(0, 1, (ph - 0.40) / 0.06);
    else if (ph >= 0.46 && ph < 0.52) v = lerp(-1, 0.55, (ph - 0.46) / 0.06);
    else if (ph >= 0.52 && ph < 0.56) v = lerp(0.55, 0, (ph - 0.52) / 0.04);
    else if (ph > 0.7 && ph < 0.82) v = -0.18 * Math.sin((ph - 0.7) / 0.12 * Math.PI);
    pts.push([x - w / 2 + i, y + v * 120 * amp]);
  }
  line(pts, C.ink, 22); line(pts, col, 12);
}


// flat person SILHOUETTE (a generic "someone", not the hero), A-pose. Origin = chest centre; head top -470, feet +640.
// right-side SKIN contour, ~10 px outside the shape: head arc → neck → shoulder → outside of the arm → round the hand →
// inside of the arm → armpit → hip → outside of the leg → foot (mirrored for the left side)
const SIL_L = (() => { const P = []; for (let a = -90; a <= 55; a += 12) P.push([108 * Math.cos(a * Math.PI / 180), -380 + 102 * Math.sin(a * Math.PI / 180)]);
  P.push([50, -262], [110, -250], [179, -224], [254, -14], [277, 144]);
  for (let a = 10; a <= 190; a += 30) P.push([238 + 46 * Math.cos(a * Math.PI / 180), 165 + 46 * Math.sin(a * Math.PI / 180)]);
  P.push([195, 156], [176, 14], [160, -30], [160, 190], [138, 215], [138, 612], [124, 648], [100, 650]); return P; })();

/** silhouette. trace 0..1 runs a glowing current over the SKIN outline from the head to the feet (both sides),
 *  glow 0..1 keeps the whole outline lit. Shoulder point for a helping hand: silShoulder() */
export function silhouette(x, y, s, { trace = 0, glow = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) { line([[sd * 140, -210], [sd * 215, 0], [sd * 236, 150]], SLATE, 62); circle(sd * 238, 165, 36, SLATE); }
  rr(-128, 170, 116, 470, 40); ctx.fillStyle = SLATE; ctx.fill(); rr(12, 170, 116, 470, 40); ctx.fill();
  rr(-150, -240, 300, 440, [90, 90, 30, 30]); ctx.fill();
  rr(-40, -320, 80, 100, 20); ctx.fill(); ell(0, -380, 98, 92, SLATE);
  ell(-36, -420, 30, 16, SLATE_L, -0.5); rr(-120, -200, 40, 160, 20); ctx.fillStyle = SLATE_L; ctx.fill();
  const k = Math.max(clamp(trace), clamp(glow));
  if (k > 0) {
    const cum = [0]; for (let i = 1; i < SIL_L.length; i++) cum.push(cum[i - 1] + Math.hypot(SIL_L[i][0] - SIL_L[i - 1][0], SIL_L[i][1] - SIL_L[i - 1][1]));
    const len = cum[cum.length - 1], dd = k * len, part = [SIL_L[0]];
    for (let i = 1; i < SIL_L.length; i++) { if (cum[i] <= dd) part.push(SIL_L[i]); else { const f = (dd - cum[i - 1]) / (cum[i] - cum[i - 1]); part.push([lerp(SIL_L[i - 1][0], SIL_L[i][0], f), lerp(SIL_L[i - 1][1], SIL_L[i][1], f)]); break; } }
    for (const sd of [-1, 1]) {
      const P = part.map(([px, py]) => [px * sd, py]);
      line(P, C.ink, 30); line(P, C.yellow, 18); line(P, C.white, 6);
      if (trace > 0 && trace < 1) { const [hx, hy] = P[P.length - 1]; circle(hx, hy, 30 + Math.sin(t * 40) * 6, C.ink); circle(hx, hy, 23, C.yellow); circle(hx, hy, 10, C.white); }
    }
  }
  ctx.restore();
}

/** canvas point of the silhouette's right shoulder (screen right), for silhouette(x, y, s) */
export const silShoulder = (x, y, s) => [x + 150 * s, y - 225 * s];


/** a fern-like Lichtenberg branch pattern (soft red lines, NOT a burn) from (x0, y0) along ang, len px. p 0..1 grows */
export function fernTree(x0, y0, ang, len, w, p = 1, seed = 1) {
  ctx.save(); ctx.lineCap = 'round';
  const br = (bx, by, a, l, ww, depth, sd0, t0) => {
    const k = clamp((p - t0) / 0.3); if (k <= 0 || depth > 3 || l < 8) return;
    const ex = bx + Math.cos(a) * l * k, ey = by + Math.sin(a) * l * k;
    line([[bx, by], [ex, ey]], C.pinkDark, ww); if (ww > 6) line([[bx, by], [ex, ey]], C.red, ww * 0.45);
    if (k < 1) return;
    for (let i = 1; i <= 3; i++) {
      const u = i / 4, px = bx + Math.cos(a) * l * u, py = by + Math.sin(a) * l * u;
      for (const sd of [-1, 1]) br(px, py, a + sd * (0.75 + rnd(sd0 + i * 7 + sd) * 0.35), l * (0.42 - u * 0.12), ww * 0.6, depth + 1, sd0 * 3 + i * 11 + sd, t0 + 0.12);
    }
    br(ex, ey, a + (rnd(sd0) - 0.5) * 0.4, l * 0.55, ww * 0.75, depth + 1, sd0 + 5, t0 + 0.1);
  };
  br(x0, y0, ang, len, w, 0, seed, 0);
  ctx.restore();
}


/** a bare forearm reaching right (sleeve at the left, hand at the right), skin with a soft underside shade.
 *  fern 0..1 grows a red Lichtenberg fern on the skin, fade 0..1 fades it away. Hand fingertips at x + 600 s */
export function forearm(x, y, s, { fern = 0, fade = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const arm = () => { ctx.beginPath(); ctx.moveTo(-700, -125); ctx.quadraticCurveTo(0, -140, 330, -85); ctx.lineTo(330, 85); ctx.quadraticCurveTo(0, 130, -700, 125); ctx.closePath(); };
  arm(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); arm(); ctx.clip(); ell(-180, 140, 620, 70, C.skinShade);
  if (fern > 0 && fade < 1) { ctx.globalAlpha = 1 - clamp(fade); fernTree(-330, 50, -0.12, 370, 16, fern, 3); fernTree(-120, 70, -0.55, 200, 10, clamp(fern * 1.3 - 0.3), 9); }
  ctx.restore();
  for (const [fy, fl] of [[-62, 230], [-20, 260], [22, 250], [62, 210]]) line([[360, fy], [360 + fl, fy * 1.15]], C.skin, 46);
  for (const [fy, fl] of [[-62, 230], [-20, 260], [22, 250], [62, 210]]) line([[360 + fl * 0.55, fy * 1.1 - 18], [360 + fl * 0.55, fy * 1.1 + 18]], C.skinShade, 5);
  ell(390, 0, 130, 110, C.skin); line([[340, -80], [420, -150], [500, -160]], C.skin, 50);
  ell(380, 70, 90, 30, C.skinShade);
  rr(-760, -165, 220, 330, 30); ctx.fillStyle = C.shirt; ctx.fill(); rr(-560, -165, 20, 330, 10); ctx.fillStyle = C.shirtShade; ctx.fill();
  ell(-200, -95, 160, 14, C.white + '55', -0.02);
  ctx.restore();
}


/** a helping arm reaching in from (fromX, fromY) to the hand point (hx, hy): blue sleeve + skin forearm + hand */
export function reachArm(fromX, fromY, hx, hy, s = 1) {
  const mx = lerp(fromX, hx, 0.45), my = lerp(fromY, hy, 0.45);
  line([[fromX, fromY], [hx, hy]], C.skin, 60 * s); line([[fromX, fromY], [mx, my]], C.shirt, 84 * s);
  ell(hx, hy, 46 * s, 34 * s, C.skin, Math.atan2(hy - fromY, hx - fromX)); ell(hx + 6 * s, hy + 16 * s, 26 * s, 10 * s, C.skinShade, 0.2);
}


/** smartphone (ink body, white screen, big number, green call button). text = shown digits, ring 0..1 wiggles + rings */
export function phone(x, y, s, text = '911', ring = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 38) * 0.07 * ring); ctx.scale(s, s);
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill();
  rr(-126, -240, 252, 460, 26); ctx.fillStyle = C.white; ctx.fill(); rr(-40, -262, 80, 12, 6); ctx.fillStyle = '#3A3A42'; ctx.fill();
  ctx.fillStyle = C.ink; ctx.font = '900 112px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -80);
  circle(0, 110, 62, C.leaf);
  ctx.save(); ctx.translate(0, 110); ctx.rotate(-0.7); rr(-32, -11, 64, 22, 11); ctx.fillStyle = C.white; ctx.fill(); rr(-36, -11, 18, 34, 8); ctx.fill(); rr(18, -11, 18, 34, 8); ctx.fill(); ctx.restore();
  ctx.restore();
  if (ring > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ring); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (const r of [200, 250]) { ctx.beginPath(); ctx.arc(x, y - 120 * s, r * s, sd < 0 ? Math.PI * 1.05 : -Math.PI * 0.35, sd < 0 ? Math.PI * 1.35 : -Math.PI * 0.05); ctx.stroke(); }
    ctx.restore();
  }
}


/** CPR icon: a heart with two stacked hands pressing on it. press 0..1 pushes the hands down and squashes the heart */
export function cprIcon(x, y, s, press = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const p = clamp(press);
  ctx.save(); ctx.translate(0, 60); ctx.scale(1 + p * 0.08, 1 - p * 0.12); heart(0, 0, 1.25); ctx.restore();
  const dy = p * 26;
  for (const sd of [-1, 1]) { line([[sd * 230, -330 + dy], [sd * 40, -80 + dy]], C.skin, 56); line([[sd * 300, -420 + dy], [sd * 190, -276 + dy]], C.shirt, 80); }
  ell(0, -40 + dy, 110, 44, C.skinShade); ell(0, -50 + dy, 104, 40, C.skin);
  ell(0, -96 + dy, 96, 40, C.skinShade); ell(0, -104 + dy, 92, 36, C.skin);
  line([[-60, -104 + dy], [60, -104 + dy]], C.skinShade, 6);
  for (const sd of [-1, 1]) K_arrowDown(sd * 190, -40 + dy * 0.5, p);
  ctx.restore();
}

function K_arrowDown(x, y, a) {
  ctx.save(); ctx.globalAlpha = 0.35 + 0.65 * a; ctx.translate(x, y);
  ctx.beginPath(); ctx.moveTo(-18, -60); ctx.lineTo(18, -60); ctx.lineTo(18, 0); ctx.lineTo(42, 0); ctx.lineTo(0, 50); ctx.lineTo(-42, 0); ctx.lineTo(-18, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}


/** tall glass water jug / pitcher (handle right, spout top-left), pale blue water up to fill 0..1. ~330x400 px at s = 1.
 *  Origin = jug centre. Next-episode tease prop: nobody drinks from it on screen */
export function waterJug(x, y, s, fill = 0.8, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(110, -130); ctx.bezierCurveTo(230, -130, 230, 90, 110, 100); ctx.strokeStyle = C.gumEdge; ctx.lineWidth = 36; ctx.stroke();
  const body = () => { ctx.beginPath(); ctx.moveTo(-170, -200); ctx.lineTo(-120, -175); ctx.lineTo(120, -175); ctx.quadraticCurveTo(140, -120, 135, 160); ctx.quadraticCurveTo(132, 200, 95, 200); ctx.lineTo(-95, 200); ctx.quadraticCurveTo(-132, 200, -135, 160); ctx.quadraticCurveTo(-140, -80, -128, -150); ctx.closePath(); };
  body(); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.save(); ctx.scale(0.92, 0.94); body(); ctx.fillStyle = GLASS; ctx.fill(); body(); ctx.clip();
  if (fill > 0) {
    const lv = lerp(210, -150, clamp(fill));
    ctx.beginPath(); ctx.moveTo(-200, 260); for (let xx = -200; xx <= 160; xx += 15) ctx.lineTo(xx, lv + Math.sin(xx * 0.04 + t * 4) * 7); ctx.lineTo(160, 260); ctx.closePath();
    ctx.fillStyle = C.sky; ctx.fill();
    ctx.beginPath(); for (let xx = -200; xx <= 160; xx += 15) ctx.lineTo(xx, lv + 10 + Math.sin(xx * 0.04 + t * 4) * 7); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.6; ctx.lineWidth = 8; ctx.stroke(); ctx.globalAlpha = 1;
  }
  rr(-104, -120, 24, 270, 12); ctx.fillStyle = C.white; ctx.globalAlpha = 0.85; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();
}


// ═════════════════════════ WATER SET (2026-11-09 "drink too much water") ═════════════════════════
const BLOOD = '#B83A55', BLOOD_D = '#A3304A', RBC = '#D62839', RBC_D = '#A81E2D', WATER_D = '#7EC3E0', BONE = '#F7F4EE', BONE_D = '#DCD3C3';


/** plain drinking glass (tumbler, no text), pale blue water up to fill 0..1. Origin = glass centre, ~170x230 px at s = 1.
 *  rot tilts it (drinking). Safe to put in the hero's hand with man({ holding }) */
export function glass(x, y, s, fill = 0.7, t = 0, rot = 0, liq = C.sky) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const body = () => { ctx.beginPath(); ctx.moveTo(-85, -115); ctx.lineTo(85, -115); ctx.lineTo(68, 105); ctx.quadraticCurveTo(66, 118, 52, 118); ctx.lineTo(-52, 118); ctx.quadraticCurveTo(-66, 118, -68, 105); ctx.closePath(); };
  body(); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.save(); ctx.scale(0.88, 0.92); body(); ctx.fillStyle = GLASS; ctx.fill(); body(); ctx.clip();
  if (fill > 0) {
    ctx.rotate(-rot);                                        // the water surface stays level when the glass tips
    const lv = lerp(130, -110, clamp(fill));
    ctx.beginPath(); ctx.moveTo(-200, 260); for (let xx = -200; xx <= 200; xx += 16) ctx.lineTo(xx, lv + Math.sin(xx * 0.05 + t * 4) * 5); ctx.lineTo(200, 260); ctx.closePath();
    ctx.fillStyle = liq; ctx.fill();
    ctx.rotate(rot);
  }
  rr(-58, -90, 18, 180, 9); ctx.fillStyle = C.white; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();
}


/** salt shaker (white body, grey shade, silver cap with holes). Origin = body centre, ~200x330 px at s = 1. rot tilts it.
 *  sil = a colour draws it as a flat silhouette instead (mystery beat before the reveal) */
export function saltShaker(x, y, s, rot = 0, sil = null) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (sil) {                                                 // flat one-colour silhouette (the "what is it?" beat)
    rr(-90, -90, 180, 250, 50); ctx.fillStyle = sil; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-80, -90); ctx.quadraticCurveTo(-80, -170, 0, -170); ctx.quadraticCurveTo(80, -170, 80, -90); ctx.closePath(); ctx.fill();
    rr(-90, -100, 180, 26, 12); ctx.fill(); ctx.restore(); return;
  }
  rr(-90, -90, 180, 250, 50); ctx.fillStyle = BONE_D; ctx.fill(); rr(-90, -90, 160, 250, 50); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-80, -90); ctx.quadraticCurveTo(-80, -170, 0, -170); ctx.quadraticCurveTo(80, -170, 80, -90); ctx.closePath(); ctx.fillStyle = C.gumEdge; ctx.fill();
  rr(-90, -100, 180, 26, 12); ctx.fillStyle = '#B3AA9A'; ctx.fill();
  for (const [hx, hy] of [[-30, -135], [0, -148], [30, -135], [-14, -118], [16, -118]]) circle(hx, hy, 7, C.ink);
  ell(-52, -20, 12, 40, C.gum, 0); ctx.restore();
}


/** one salt (sodium) grain: little white cube with a shaded side. ~30 px at s = 1. a = alpha */
export function saltGrain(x, y, s = 1, rot = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-15, -15, 30, 30, 6); ctx.fillStyle = BONE_D; ctx.fill(); rr(-15, -15, 24, 24, 6); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}


/** water drop (pale blue teardrop, darker edge, white glint). ~50x70 px at s = 1, tip points along rot (0 = up) */
export function drop(x, y, s = 1, rot = 0, a = 1, cols = null) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = (k) => { ctx.beginPath(); ctx.moveTo(0, -40 * k); ctx.bezierCurveTo(14 * k, -18 * k, 26 * k, 0, 26 * k, 14 * k); ctx.arc(0, 14 * k, 26 * k, 0, Math.PI); ctx.bezierCurveTo(-26 * k, 0, -14 * k, -18 * k, 0, -40 * k); };
  p(1.12); ctx.fillStyle = cols ? cols[0] : WATER_D; ctx.fill(); p(1); ctx.fillStyle = cols ? cols[1] : C.sky; ctx.fill();   // cols = [edge, fill] (a red drop: [RED_D, C.red])
  ell(-9, 12, 6, 10, C.white, 0.3);
  ctx.restore();
}


/** slim flat arrow in any colour (water flow = C.sky, pressure = C.red). len px, w = shaft width */
export function flowArrow(x, y, len, ang = 0, a = 1, col = C.sky, w = 22, edge = null) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.globalAlpha = clamp(a);
  const hl = w * 2.2, hw = w * 1.7;
  const p = () => { ctx.beginPath(); ctx.moveTo(-len / 2, -w / 2); ctx.lineTo(len / 2 - hl, -w / 2); ctx.lineTo(len / 2 - hl, -hw); ctx.lineTo(len / 2, 0); ctx.lineTo(len / 2 - hl, hw); ctx.lineTo(len / 2 - hl, w / 2); ctx.lineTo(-len / 2, w / 2); ctx.closePath(); };
  ctx.lineJoin = 'round'; p(); ctx.lineWidth = 10; ctx.strokeStyle = edge || (col === C.sky ? WATER_D : RBC_D); ctx.stroke(); ctx.fillStyle = col; ctx.fill();
  ctx.restore();
}


/** (F) inside a blood vessel, macro: deep pink-red with soft darker blobs and drifting red blood cells. t = film time */
export function insideBlood(t) {
  fillAll(BLOOD);
  for (let i = 0; i < 7; i++) circle(rnd(i + 40) * W + Math.sin(t * 0.7 + i) * 24, rnd(i + 50) * H + Math.cos(t * 0.6 + i) * 24, 130 + rnd(i + 60) * 120, BLOOD_D);
  for (let i = 0; i < 9; i++) {
    const x = ((rnd(i + 70) * (W + 300) + t * (30 + rnd(i) * 30)) % (W + 300)) - 150, y = rnd(i + 80) * H;
    ctx.save(); ctx.translate(x, y); ctx.rotate(rnd(i + 90) * 3); ctx.globalAlpha = 0.55;
    ell(0, 0, 54, 40, RBC); ell(0, 0, 26, 18, RBC_D); ctx.restore();
  }
}


/** a round body cell (soft pink, light rim, nucleus, glint). r = radius px. swell 0..1 puffs it up (+45%), stretches the
 *  rim and shows blue water inside. Returns the drawn radius */
export function cell(x, y, r, { swell = 0, t = 0, wob = 0 } = {}) {
  const R = r * (1 + 0.45 * clamp(swell)), j = Math.sin(t * 12) * 0.03 * wob;
  ctx.save(); ctx.translate(x, y); ctx.scale(1 + j, 1 - j);
  circle(0, 0, R + 16, C.gum); circle(0, 0, R, C.pinkLight);
  if (swell > 0) { ctx.save(); ctx.globalAlpha = 0.55 * clamp(swell); circle(0, R * 0.12, R * 0.82, C.sky); ctx.restore(); }
  circle(R * 0.12, R * 0.1, r * 0.3 + 10, C.pinkDark); circle(R * 0.12, R * 0.1, r * 0.3, C.pink);
  ell(-R * 0.45, -R * 0.5, R * 0.2, R * 0.09, C.white, -0.7);
  if (swell > 0.6) { ctx.save(); ctx.globalAlpha = (swell - 0.6) / 0.4; ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const an of [0.3, 1.9, 3.6, 5.0]) { ctx.beginPath(); ctx.arc(0, 0, R + 34, an, an + 0.35); ctx.stroke(); } ctx.restore(); }
  ctx.restore();
  return R;
}


/** balance scale (ink graphic): post, beam, two pans. Left pan holds salt grains, right pan a water drop.
 *  tilt in rad (+ = right side down). ~520x420 px at s = 1, origin = beam pivot */
export function balance(x, y, s, tilt = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  rr(-14, 0, 28, 300, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(-110, 290, 220, 34, 16); ctx.fill();
  ctx.save(); ctx.rotate(tilt); line([[-230, 0], [230, 0]], C.ink, 18); ctx.restore();
  circle(0, 0, 24, C.yellow);
  for (const sd of [-1, 1]) {
    const px = Math.cos(tilt) * 230 * sd, py = Math.sin(tilt) * 230 * sd;
    line([[px, py], [px - 80, py + 140]], C.ink, 6); line([[px, py], [px + 80, py + 140]], C.ink, 6);
    ctx.beginPath(); ctx.moveTo(px - 110, py + 140); ctx.quadraticCurveTo(px, py + 210, px + 110, py + 140); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    if (sd < 0) { for (const [gx, gy] of [[-40, 118], [0, 112], [40, 118], [-20, 92], [20, 92], [0, 70]]) saltGrain(px + gx, py + gy, 1.1, gx * 0.01); }
    else drop(px, py + 90, 1.2);
  }
  ctx.restore();
}


/** kidney (deep red bean, darker rim, pink highlight, ureter leaving the inner notch). flip = mirror (notch on the left).
 *  ~260x380 px at s = 1. kidneyHilum gives the notch point in canvas coords */
export function kidney(x, y, s, flip = false) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s);
  const B = () => { ctx.beginPath(); ctx.moveTo(60, -40); ctx.bezierCurveTo(130, -100, 120, -200, 10, -190); ctx.bezierCurveTo(-140, -180, -150, 180, 10, 190);
    ctx.bezierCurveTo(120, 200, 130, 100, 60, 40); ctx.quadraticCurveTo(40, 0, 60, -40); ctx.closePath(); };
  B(); ctx.lineWidth = 22; ctx.strokeStyle = RBC_D; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = BLOOD; ctx.fill();
  ctx.save(); ctx.translate(-10, -8); ctx.scale(0.86, 0.88); ctx.globalAlpha = 0.6; B(); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.restore();
  ell(-50, -110, 34, 16, C.pinkLight, -0.9);
  ctx.restore();
}

export const kidneyHilum = (x, y, s, flip = false) => [x + (flip ? -1 : 1) * 52 * s, y];


/** speed gauge (graphic, no numbers): ink dial, green → yellow → red arc, red needle. level 0..1 (1 = red end). */
export function speedGauge(x, y, s, level = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.arc(0, 0, 180, Math.PI, TAU); ctx.lineTo(180, 50); ctx.lineTo(-180, 50); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 154, Math.PI, TAU); ctx.lineTo(154, 30); ctx.lineTo(-154, 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  const band = (a0, a1, col) => { ctx.beginPath(); ctx.arc(0, 0, 122, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 30; ctx.lineCap = 'butt'; ctx.stroke(); };
  band(0, 0.5, C.leaf); band(0.5, 0.75, C.yellow); band(0.75, 1, C.red);
  ctx.save(); ctx.rotate(Math.PI + clamp(level) * Math.PI); rr(-10, -11, 135, 22, 11); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.ink);
  ctx.restore();
}


/** side-view skull outline for the x-ray film (cyan outline on dark film, face on the LEFT to match brain()).
 *  Holds brain(x, y, s * 0.92) with room to swell. ~760x700 px at s = 1 */
export function skull(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const P = () => { ctx.beginPath(); ctx.moveTo(-300, 140);
    ctx.bezierCurveTo(-400, -60, -280, -330, 0, -330); ctx.bezierCurveTo(260, -330, 380, -160, 360, 40);
    ctx.bezierCurveTo(350, 170, 300, 240, 200, 270); ctx.lineTo(120, 280); ctx.lineTo(80, 380); ctx.lineTo(-220, 380);
    ctx.quadraticCurveTo(-270, 380, -280, 340); ctx.lineTo(-330, 300); ctx.lineTo(-320, 250); ctx.lineTo(-360, 230); ctx.quadraticCurveTo(-340, 180, -300, 140); ctx.closePath(); };
  P(); ctx.fillStyle = C.xnavy; ctx.fill();
  P(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 26; ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.45; ctx.beginPath(); ctx.ellipse(-250, 140, 52, 46, 0, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.stroke();
  for (let i = 0; i < 6; i++) rr(-250 + i * 34, 330, 22, 40, 8), ctx.fillStyle = C.cyan, ctx.fill();
  ctx.restore();
  ctx.restore();
}


/** red pressure arrows pushing OUT from inside an ellipse (rx, ry) toward its rim. p 0..1 = strength (alpha + push), t pulses */
export function pressureArrows(x, y, rx, ry, p, t = 0, angs = [-2.6, -1.57, -0.55, 0.25, -3.4]) {
  if (p <= 0) return;
  const k = 0.5 + 0.5 * Math.sin(t * 10);
  for (const an of angs) {
    const d = 0.62 + 0.1 * p * k;
    flowArrow(x + Math.cos(an) * rx * d, y + Math.sin(an) * ry * d, 120, an, clamp(p * 1.4), C.red, 20);
  }
}


/** symptom badge: white disc with an ink ring and a simple icon. kind 'head' (red ache zigzags) | 'sick' (green queasy face)
 *  | 'confused' (swirl + ?) | 'seizure' (brain with yellow spark lines). ~300 px wide at s = 1. sc = pop-in */
export function symptom(kind, x, y, s, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const face = (col, eyes = 'n') => { circle(0, 6, 82, col); if (eyes === 'n') { ell(-28, -4, 9, 12, C.ink); ell(28, -4, 9, 12, C.ink); } };
  if (kind === 'head') {
    face(C.skin); line([[-26, 40], [26, 40]], C.mouth, 8);
    line([[-24, -34], [-6, -26]], C.hair, 8); line([[24, -34], [6, -26]], C.hair, 8);
    for (const sd of [-1, 1]) { const w = Math.sin(t * 14) * 4; line([[sd * 60, -88 + w], [sd * 78, -104], [sd * 70, -118], [sd * 92, -130 + w]], C.red, 10); }
  } else if (kind === 'sick') {
    face('#A8D8A0'); ctx.beginPath(); for (let i = 0; i <= 8; i++) ctx.lineTo(-30 + i * 7.5, 42 + (i % 2 ? -7 : 7)); ctx.strokeStyle = '#2F6B3A'; ctx.lineWidth = 7; ctx.stroke();
    ell(-30, 34, 12, 7, C.leaf); ell(30, 34, 12, 7, C.leaf);
  } else if (kind === 'confused') {
    face(C.skin, 'x');
    for (const sd of [-1, 1]) { ctx.beginPath(); for (let i = 0; i <= 24; i++) { const an = i / 24 * TAU * 1.5 + t * 6 * sd, r = 2 + i * 0.6; ctx.lineTo(sd * 30 + Math.cos(an) * r, -4 + Math.sin(an) * r); } ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(-20, 44); ctx.quadraticCurveTo(0, 34, 20, 46); ctx.strokeStyle = C.mouth; ctx.lineWidth = 7; ctx.stroke();
    ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.strokeText('?', 78, -84); ctx.fillStyle = C.yellow; ctx.fillText('?', 78, -84);
  } else if (kind === 'seizure') {
    brain(0, 14, 0.36, { t, wob: 1 });
    for (const [dx, dy, r] of [[-96, -70, -0.6], [96, -70, 0.6], [0, -112, 0]]) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(r); line([[-8, 18], [8, 2], [-6, -6], [8, -22]], C.yellow, 9); ctx.restore(); }
  }
  ctx.restore();
}


/** endurance athlete icon: personIcon with a red headband and a white race bib (no number). sc = pop-in */
export function athleteIcon(x, y, s, sc = 1, col = C.shirt) {
  if (sc <= 0) return;
  personIcon(x, y, s, col, sc);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-48, -104, 96, 18, 9); ctx.fillStyle = C.red; ctx.fill();
  rr(-36, 14, 72, 58, 10); ctx.fillStyle = C.white; ctx.fill(); rr(-26, 30, 52, 10, 5); ctx.fillStyle = C.red; ctx.fill(); rr(-26, 48, 34, 8, 4); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.restore();
}


/** knuckle joint magnifier (graphic): ink lens ring + handle, inside two rounded bone ends with a pale fluid gap and a gas
 *  bubble forming. bubble 0..1 grows it, pop 0..1 bursts it. r = lens radius. sc = pop-in */
export function jointLens(x, y, r, { bubble = 0, pop = 0, t = 0 } = {}, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.save(); ctx.rotate(0.75); rr(r - 10, -26, r * 0.75, 52, 24); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  circle(0, 0, r + 22, C.ink); circle(0, 0, r, C.pinkLight);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ell(0, 0, r * 0.95, r * 0.36, '#F7E7A8');                               // joint fluid
  rr(-r * 0.5, -r * 1.3, r, r * 1.05, r * 0.5); ctx.fillStyle = BONE_D; ctx.fill(); rr(-r * 0.5, -r * 1.3, r * 0.86, r * 1.03, r * 0.45); ctx.fillStyle = BONE; ctx.fill();
  rr(-r * 0.5, r * 0.25, r, r * 1.05, r * 0.5); ctx.fillStyle = BONE_D; ctx.fill(); rr(-r * 0.5, r * 0.25, r * 0.86, r * 1.03, r * 0.45); ctx.fillStyle = BONE; ctx.fill();
  if (bubble > 0 && pop < 1) {
    const br = Math.max(0, r * 0.2 * clamp(bubble) * (1 + pop * 0.6) + Math.sin(t * 8) * 2);
    if (br > 0.5) { ctx.save(); ctx.globalAlpha = 1 - pop; circle(r * 0.12, 0, br + 6, WATER_D); circle(r * 0.12, 0, br, C.white); ell(r * 0.12 - br * 0.35, -br * 0.35, br * 0.25, br * 0.15, C.sky, -0.6); ctx.restore(); }
  }
  ctx.restore();
  ell(-r * 0.5, -r * 0.55, r * 0.18, r * 0.08, C.white + '88', -0.7);
  ctx.restore();
}


// ═════════════════════════ KNUCKLE SET (2026-11-09 "crack your knuckles every day") ═════════════════════════
const FLUID = '#F7E7A8', FLUID_D = '#E9D488', CYAN_D = '#3BB2CA', GLASS_G = '#5BAE6A', GLASS_GD = '#468F55', CORK = '#C8734A', CORK_D = '#A85E3A';


/** clean knuckle-joint cutaway for the x-ray film, lying SIDEWAYS: hand bone (round head) from the left, finger bone
 *  (shallow cup) from the right, white cartilage caps, a pink capsule full of pale joint fluid.
 *  gap 0..1 pulls the bones apart (0 → 130 px at s = 1), gas 0..1 shows tiny dissolved gas dots in the fluid,
 *  gather 0..1 drifts those dots into the gap, bubble 0..1 grows one gas cavity in the gap, pop 0..1 bursts it,
 *  shine 0..1 slides white "slippery" glints through the fluid. Width ~890 px at gap 1, height ~470 px. Origin = joint centre */
export function jointCutaway(x, y, s, { gap = 0, gas = 0, gather = 0, bubble = 0, pop = 0, shine = 0, t = 0 } = {}) {
  const g = 130 * clamp(gap), hg = g / 2, LEN = 330;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // capsule + fluid
  const cap = () => rr(-hg - 215, -230, 430 + g, 460, 150);
  cap(); ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.save(); ctx.translate(0, 0); rr(-hg - 199, -214, 398 + g, 428, 136); ctx.fillStyle = C.pink; ctx.fill(); ctx.restore();
  rr(-hg - 181, -196, 362 + g, 392, 120); ctx.fillStyle = FLUID; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.5; ell(0, 150, 150 + hg, 26, FLUID_D); ctx.restore();
  if (shine > 0) {
    ctx.save(); ctx.globalAlpha = 0.85 * clamp(shine); ctx.strokeStyle = C.white; ctx.lineWidth = 10;
    for (const [yy, k] of [[-160, 0], [165, 0.5]]) { const sx = lerp(-150, 150, (t * 0.7 + k) % 1); ctx.beginPath(); ctx.moveTo(sx - 40, yy + 4); ctx.quadraticCurveTo(sx, yy - 6, sx + 40, yy + 4); ctx.stroke(); }
    ctx.restore();
  }
  // bones: the hand bone (left, round head) and the finger bone (right, cup)
  const boneL = () => { ctx.beginPath(); ctx.moveTo(-hg - LEN - 40, -70); ctx.lineTo(-hg - 120, -78); ctx.bezierCurveTo(-hg - 60, -140, -hg + 4, -90, -hg + 4, 0);
    ctx.bezierCurveTo(-hg + 4, 90, -hg - 60, 140, -hg - 120, 78); ctx.lineTo(-hg - LEN - 40, 70); ctx.closePath(); };
  const boneR = () => { ctx.beginPath(); ctx.moveTo(hg + 8, -112); ctx.quadraticCurveTo(hg + 56, 0, hg + 8, 112); ctx.lineTo(hg + 70, 104); ctx.lineTo(hg + 140, 66);
    ctx.lineTo(hg + LEN + 40, 60); ctx.lineTo(hg + LEN + 40, -60); ctx.lineTo(hg + 140, -66); ctx.lineTo(hg + 70, -104); ctx.closePath(); };
  for (const [B, kx] of [[boneL, -1], [boneR, 1]]) {
    B(); ctx.fillStyle = CYAN_D; ctx.fill();
    ctx.save(); ctx.translate(0, -8); B(); ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore();
    const ex = kx * (hg + LEN + 40);                                       // the far end: a rounded knob
    ell(ex, 0, 64, 92, CYAN_D); ell(ex, -6, 60, 86, C.cyan);
    ell(kx * (hg + LEN * 0.55), -40, 80, 10, C.white + '77');
  }
  // cartilage caps (white) on the two joint faces
  ctx.strokeStyle = C.white; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.moveTo(-hg - 44, -110); ctx.bezierCurveTo(-hg - 6, -84, -hg - 6, 84, -hg - 44, 110); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hg + 16, -100); ctx.quadraticCurveTo(hg + 62, 0, hg + 16, 100); ctx.stroke();
  // dissolved gas dots: in the fluid pockets above/below the bones, drifting to the gap with gather
  const GD = [[-120, -165, 9], [-40, -175, 7], [60, -168, 10], [140, -160, 7], [-90, 168, 8], [10, 175, 10], [110, 165, 8], [-160, 150, 6], [170, -140, 6], [180, 150, 7]];
  if (gas > 0) {
    GD.forEach(([gx, gy, r], i) => {
      const k = eioK(clamp(gather * 1.2 - i * 0.02)), px = lerp(gx + Math.sin(t * 2 + i) * 6, 0, k), py = lerp(gy + Math.cos(t * 1.7 + i) * 4, 0, k);
      ctx.save(); ctx.globalAlpha = clamp(gas) * (1 - k * 0.9); circle(px, py, r + 3, WATER_D_K); circle(px, py, r, C.white); ctx.restore();
    });
  }
  // the gas cavity in the gap, and its burst
  if (bubble > 0 && pop < 1) {
    const br = Math.max(0, 52 * clamp(bubble) * (1 + 0.5 * clamp(pop)) + Math.sin(t * 7) * 2);
    if (br > 0.5) { ctx.save(); ctx.globalAlpha = 1 - clamp(pop); ell(0, 0, br * 1.25 + 6, br + 6, WATER_D_K); ell(0, 0, br * 1.25, br, C.white); ell(-br * 0.4, -br * 0.4, br * 0.3, br * 0.16, C.sky, -0.5); ctx.restore(); }
  }
  if (pop > 0 && pop < 1) {
    ctx.save(); ctx.globalAlpha = 1 - pop; ctx.strokeStyle = C.white; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.ellipse(0, 0, Math.max(0, 70 + pop * 120), Math.max(0, 56 + pop * 100), 0, 0, TAU); ctx.stroke();
    for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.3, d = 60 + pop * 140; circle(Math.cos(an) * d, Math.sin(an) * d * 0.8, Math.max(0, 9 * (1 - pop)), C.white); }
    ctx.restore();
  }
  ctx.restore();
}

const WATER_D_K = '#7EC3E0';

const eioK = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/** canvas half-width of the jointCutaway at (s, gap): handy to keep the bone ends inside the frame */
export const jointHalfW = (s, gap = 0) => (65 * clamp(gap) + 330 + 40 + 64) * s;


/** green bottle with a cork (flat, darker shade, white glint). pop 0..1 shoots the cork up-right, spinning.
 *  corkA 0..1 = cork alpha (fade it out while it is still flying so it never hangs mid-air).
 *  Origin = body centre; ~150x520 px at s = 1 (cork top at -370) */
export function bottle(x, y, s, pop = 0, corkA = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = () => { ctx.beginPath(); ctx.moveTo(-34, -300); ctx.lineTo(34, -300); ctx.lineTo(34, -190); ctx.bezierCurveTo(34, -150, 95, -150, 95, -90);
    ctx.lineTo(95, 150); ctx.quadraticCurveTo(95, 170, 75, 170); ctx.lineTo(-75, 170); ctx.quadraticCurveTo(-95, 170, -95, 150); ctx.lineTo(-95, -90); ctx.bezierCurveTo(-95, -150, -34, -150, -34, -190); ctx.closePath(); };
  body(); ctx.fillStyle = GLASS_GD; ctx.fill();
  ctx.save(); ctx.translate(-8, 0); ctx.scale(0.9, 1); body(); ctx.fillStyle = GLASS_G; ctx.fill(); ctx.restore();
  rr(-95, -40, 190, 120, 6); ctx.fillStyle = C.white; ctx.fill(); rr(-95, -40, 190, 18, 4); ctx.fillStyle = C.gumEdge; ctx.fill();
  rr(-64, -110, 16, 60, 8); ctx.fillStyle = C.white + '99'; ctx.fill();
  rr(-40, -312, 80, 22, 10); ctx.fillStyle = GLASS_GD; ctx.fill();
  const p = clamp(pop);
  ctx.save(); ctx.globalAlpha = clamp(corkA); ctx.translate(p * 260, -330 - p * 300 + p * p * 120); ctx.rotate(p * 4.2);
  rr(-30, -40, 60, 80, 12); ctx.fillStyle = CORK_D; ctx.fill(); rr(-30, -40, 48, 80, [12, 0, 0, 12]); ctx.fillStyle = CORK; ctx.fill();
  circle(-10, -14, 5, CORK_D); circle(6, 14, 4, CORK_D);
  ctx.restore();
  if (p > 0 && p < 1) { ctx.save(); ctx.globalAlpha = 1 - p; for (let i = 0; i < 5; i++) circle(-30 + i * 15 + Math.sin(i * 2) * 10, -330 - p * 90 - (i % 2) * 24, Math.max(0, 14 + p * 16 - i * 2), C.white); ctx.restore(); }
  ctx.restore();
}

/** where the cork is (canvas) for bottle(x, y, s, pop) */
export const corkAt = (x, y, s, pop = 0) => { const p = clamp(pop); return [x + p * 260 * s, y + (-330 - p * 300 + p * p * 120) * s]; };


/** green check badge (ink ring, green disc, white tick). sc = pop-in. ~120 px wide at s = 1 */
export function checkMark(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 60, C.ink); circle(0, 0, 50, GLASS_G); ell(-18, -24, 16, 8, C.white + '66', -0.6);
  line([[-24, 2], [-6, 22], [26, -18]], C.white, 14);
  ctx.restore();
}


/** a stack of three fanned study clipboards (bigger studies). p 0..1 deals them in one by one */
export function studyStack(x, y, s, p = 1) {
  [[-0.16, -70, 20], [0.12, 70, 10], [0, 0, 0]].forEach(([rot, dx, dy], i) => {
    const k = clamp(p * 3 - i); if (k <= 0) return;
    clipboard(x + dx * s, y + dy * s + (1 - eoK(k)) * -260 * s, s, 1, rot);
  });
}

const eoK = (t) => 1 - Math.pow(1 - t, 3);


/** "see a doctor" badge: white disc, ink ring, a person icon with a white coat collar and a red cross. sc = pop-in */
export function doctorBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  personIcon(0, 30, 0.9, C.shirt);
  ctx.beginPath(); ctx.moveTo(-52, 20); ctx.lineTo(0, 70); ctx.lineTo(52, 20); ctx.lineTo(52, 100); ctx.lineTo(-52, 100); ctx.closePath(); ctx.fillStyle = C.white; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
  rr(-10, 46, 20, 50, 4); ctx.fillStyle = C.red; ctx.fill(); rr(-25, 61, 50, 20, 4); ctx.fill();
  ctx.restore();
}


/** next-episode tease: a cartoon face mid-sneeze in a white badge. Eyes stay squeezed SHUT (the reflex).
 *  p 0..1: 0 = "ah-" (head back, mouth open), 1 = "-choo" (head forward, soft white puffs out to the right). sc = pop-in */
export function sneezeBadge(x, y, s = 1, p = 0, t = 0, sc = 1) {
  if (sc <= 0) return;
  const k = clamp(p);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ctx.save(); ctx.translate(-14, 10); ctx.rotate(lerp(-0.18, 0.14, k));
  ell(0, -46, 92, 66, C.hair); ell(0, 6, 84, 92, C.skin); ell(-86, 8, 16, 22, C.skin);
  ctx.beginPath(); ctx.moveTo(-84, -20); ctx.quadraticCurveTo(-70, -96, 10, -96); ctx.quadraticCurveTo(80, -98, 90, -30); ctx.quadraticCurveTo(50, -64, -10, -58); ctx.quadraticCurveTo(-56, -50, -84, -20); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 30 - 16, -18); ctx.lineTo(sd * 30 + sd * 6, -8); ctx.lineTo(sd * 30 - 16, 2); ctx.stroke(); }   // > < squeezed shut
  ctx.strokeStyle = C.hair; ctx.lineWidth = 8;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 48, -40); ctx.quadraticCurveTo(sd * 30, -48 + k * 6, sd * 12, -36 + k * 6); ctx.stroke(); }
  ctx.strokeStyle = C.skinShade; ctx.lineWidth = 5; for (const dy of [-2, 8]) { ctx.beginPath(); ctx.moveTo(-6, dy); ctx.lineTo(6, dy); ctx.stroke(); }   // scrunched nose
  ell(0, 20, 12, 10, C.skinShade);
  ell(0, 58, lerp(18, 28, k), lerp(20, 14, k), C.mouth);
  ctx.globalAlpha = 0.35; for (const sd of [-1, 1]) ell(sd * 56, 34, 16, 10, C.pink); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();
  if (k > 0) {
    for (let i = 0; i < 5; i++) {
      const ph = clamp(k * 1.6 - i * 0.12), an = -0.5 + i * 0.25, d = 80 + ph * 110;
      if (ph <= 0) continue;
      ctx.save(); ctx.globalAlpha = 0.9 * (1 - ph * 0.5); circle(30 + Math.cos(an) * d, 64 + Math.sin(an) * d * 0.6, Math.max(0, 16 - i * 2), C.sky); ctx.restore();
    }
    ctx.save(); ctx.globalAlpha = clamp(k * 2); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round';
    for (const an of [-0.5, 0, 0.5]) line([[150 * Math.cos(an) + 14, 60 + 120 * Math.sin(an)], [190 * Math.cos(an) + 14, 60 + 150 * Math.sin(an)]], C.ink, 8);
    ctx.restore();
  }
  ctx.restore();
}


// ═════════════════════════ SNEEZE SET (2026-11-10 "sneeze with your eyes open") ═════════════════════════
const PAPER = '#EFE6CF', PAPER_D = '#DDD0AF', PAPER_L = '#F8F2E2', PAPER_INK = '#8C8270', DUST = '#9C8F7A', DUST_D = '#7E7260',
  SPACE = '#26314A', VISOR = '#34405A', HELMET_D = '#DCD6CB';

/** extra arm poses for the hero: fists at the chest (keeps the hands high in close-ups), finger on the chin (thinking) */
ARM.chest = { e: [200, 20], h: [70, -70] };
ARM.chin = { e: [215, -30], h: [52, -205] };


/** pink lungs + windpipe (flat, darker rim, light highlight), in the hero's torso coords. Origin = between the lungs.
 *  sq 0..1 squeezes them (the sneeze blast pushes the air out). ~290x300 px at s = 1. Used by man({ xray, lungs }) */
export function lungs(x, y, s, sq = 0) {
  const k = clamp(sq);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  line([[0, -180], [0, -96]], C.pinkDark, 34); line([[0, -96], [-44, -70]], C.pinkDark, 28); line([[0, -96], [44, -70]], C.pinkDark, 28);
  ctx.save(); ctx.scale(1 - 0.16 * k, 1 - 0.1 * k);
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 18, -105);
    ctx.bezierCurveTo(sd * 30, -150, sd * 80, -162, sd * 102, -112); ctx.bezierCurveTo(sd * 136, -50, sd * 142, 40, sd * 128, 95);
    ctx.quadraticCurveTo(sd * 80, 122, sd * 22, 92); ctx.quadraticCurveTo(sd * 42, 0, sd * 18, -105); ctx.closePath();
    ctx.lineWidth = 12; ctx.strokeStyle = C.pinkDark; ctx.stroke(); ctx.fillStyle = C.pink; ctx.fill();
    ell(sd * 98, -62, 13, 36, C.pinkLight, -sd * 0.25);
  }
  ctx.restore();
  line([[0, -178], [0, -98]], C.pinkLight, 20); line([[0, -98], [-40, -74]], C.pinkLight, 16); line([[0, -98], [40, -74]], C.pinkLight, 16);
  for (let yy = -168; yy < -104; yy += 16) line([[-9, yy], [9, yy]], C.pinkDark, 5);
  ctx.restore();
}


/** soft sneeze spray: pale blue puffs flying out from (x, y) along dir (1 = right, -1 = left). p 0..1: they fly, grow and
 *  fade out completely by p = 1 (nothing hangs mid-air). d0 = start distance, reach = travel (px at s = 1), ang rotates the lane */
export function sneezeSpray(x, y, s, p, dir = 1, { d0 = 60, reach = 300, ang = 0 } = {}) {
  if (p <= 0 || p >= 1) return;
  for (let i = 0; i < 8; i++) {
    const ph = clamp(p * 1.5 - i * 0.07); if (ph <= 0 || ph >= 1) continue;
    const an = (rnd(i + 40) - 0.5) * 0.8, d = (d0 + ph * reach) * s, r = Math.max(0, (12 + (i % 3) * 6) * s * (0.6 + ph * 0.7));
    const ux = dir * Math.cos(an), uy = Math.sin(an) * 0.7, ca = Math.cos(ang), sa = Math.sin(ang);
    const px = x + (ux * ca - uy * sa) * d, py = y + (ux * sa + uy * ca) * d;
    ctx.save(); ctx.globalAlpha = 0.9 * (1 - ph); circle(px, py, r, C.sky); circle(px - r * 0.3, py - r * 0.3, r * 0.35, C.white); ctx.restore();
  }
}


// ═════════════════════════ HELD-IN SNEEZE SET (2026-11-24 "hold in a sneeze") ═════════════════════════
/** points on sneezeXray (local units, origin = middle of the face, s = 1): nose cavity, mouth, ears (eardrums), the back of the
 *  throat (where the tear goes), the neck low point and the neck base */
export const SX = { nose: [0, 30], mouth: [0, 132], earL: [-162, 10], earR: [162, 10], throat: [0, 280], neck: [0, 340], base: [0, 420] };
export const sxPt = (x, y, s, k) => [x + SX[k][0] * s, y + SX[k][1] * s];
const SX_HAIR = '#16304D';
const SX_BOUNCE = ['nose', 'earR', 'throat', 'earL', 'mouth'];

/** where the trapped blast is at bounce phase u (loops nose → right ear → throat → left ear → mouth), local units */
export function sxBlastAt(u) {
  const n = SX_BOUNCE.length, f = ((u % n) + n) % n, i = Math.floor(f), k = f - i;
  const a = SX[SX_BOUNCE[i]], b = SX[SX_BOUNCE[(i + 1) % n]], e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
  return [lerp(a[0], b[0], e), lerp(a[1], b[1], e)];
}

/** the trapped sneeze blast (graphic): a flat yellow spiky burst with an ink rim, a small white core and three trail dots
 *  behind it (trail = [[x, y], ...] older positions). r = radius px. a = alpha */
export function sneezeBlast(x, y, r, { t = 0, a = 1, trail = [] } = {}) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  trail.forEach(([tx, ty], i) => { const rr2 = r * (0.42 - i * 0.1); if (rr2 > 2) { circle(tx, ty, rr2 + 4, C.ink); circle(tx, ty, rr2, C.yellow); } });
  const star = (R, k) => { ctx.beginPath(); for (let i = 0; i < 20; i++) { const an = i * Math.PI / 10 + t * 2.4, rad = (i % 2 ? 0.62 : 1) * R * (1 + 0.06 * Math.sin(t * 19 + i)); const px = x + Math.cos(an) * rad, py = y + Math.sin(an) * rad; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); ctx.fillStyle = k; ctx.fill(); };
  star(r + 7, C.ink); star(r, C.yellow);
  circle(x, y, r * 0.42, C.white); circle(x - r * 0.12, y - r * 0.12, r * 0.14, C.yellow);
  ctx.restore();
}

/** small round air bubbles (white, cyan rim) filling a soft area from the top down: centre (x, y), half-size (w, h) px.
 *  p 0..1 = how far down they have spread (bubbles appear top-first), crackle 0..1 = tiny yellow sparks flicker between them.
 *  stopY = hard floor (canvas px): no bubble below it (e.g. the ribcage). n bubbles, seed varies the layout */
export function airPocket(x, y, w, h, { p = 1, t = 0, crackle = 0, n = 26, seed = 0, stopY = Infinity, r0 = 14, a = 1 } = {}) {
  if (p <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < n; i++) {
    const v = rnd(i * 3 + seed + 1), bx = x + (rnd(i * 7 + seed + 2) * 2 - 1) * w, by = y - h + v * 2 * h;
    if (by > stopY) continue;
    const show = clamp((p - v * 0.9) * 8); if (show <= 0) continue;
    const r = r0 * (0.6 + rnd(i * 11 + seed) * 0.8) * show, wob = Math.sin(t * 5 + i) * 3;
    circle(bx + wob, by, r + 4, C.cyan); circle(bx + wob, by, r, C.white); circle(bx + wob - r * 0.3, by - r * 0.3, r * 0.28, C.sky);
    if (crackle > 0 && Math.sin(t * 23 + i * 2.1) > 0.55) {
      ctx.save(); ctx.globalAlpha = clamp(crackle) * clamp(a); ctx.lineCap = 'round';
      for (let k = 0; k < 3; k++) { const an = i + k * 2.1; line([[bx + Math.cos(an) * (r + 8), by + Math.sin(an) * (r + 8)], [bx + Math.cos(an) * (r + 20), by + Math.sin(an) * (r + 20)]], C.yellow, 6); }
      ctx.restore();
    }
  }
  ctx.restore();
}

/** the HELD-IN SNEEZE x-ray bust: the hero's head + neck + shoulders, front view, all x-ray (navy, cyan rim + skull, his
 *  side-part hair as a darker navy cap) with the airway inside in organ pink: nose cavity, mouth, the throat tube down the
 *  neck, both ear canals + eardrums and the thin tubes linking ears and throat. Face in white line art, frozen mid "ah-":
 *  eyes squeezed > <, brows up, lips pressed, cheeks puffed (puff 0..1). ~760 px wide, head top -270 / shirt edge +560 at s = 1.
 *  o = { t, blast 0..1 (the trapped yellow blast bouncing, phase from t * speed, or blastAt [x, y] local), speed, blastR,
 *  press 0..1 (white pressure ticks round the head + tiny shake), block [nose, mouth] 0..1 (red stop bars over the exits),
 *  ears 0..1 / throat 0..1 (yellow rings), tear 0..1 (small cyan crack on the back of the throat), heal 0..1 (the crack
 *  closes, fresh pink patch), leak 0..1 (air bubbles from the tear into the neck), eyes 'squeeze' | 'closed' | 'n' | 'wide' } */
export function sneezeXray(x, y, s, o = {}) {
  const t = o.t || 0, puff = clamp(o.puff ?? 1), press = clamp(o.press || 0);
  const shake = press * Math.sin(t * 61) * 4;
  ctx.save(); ctx.translate(x + shake, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // shoulders (run off the bottom), neck
  const shoulders = () => { ctx.beginPath(); ctx.moveTo(-420, 1000); ctx.lineTo(-400, 560); ctx.bezierCurveTo(-390, 470, -260, 440, -110, 410); ctx.lineTo(110, 410); ctx.bezierCurveTo(260, 440, 390, 470, 400, 560); ctx.lineTo(420, 1000); ctx.closePath(); };
  shoulders(); ctx.lineWidth = 14; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.fillStyle = C.xnavy; ctx.fill();
  ctx.save(); shoulders(); ctx.clip();
  for (const sd of [-1, 1]) {
    line([[sd * 40, 452], [sd * 150, 436], [sd * 290, 468]], C.cyan, 14);                               // collarbones
    for (let i = 0; i < 3; i++) { const yy = 540 + i * 62; ctx.beginPath(); ctx.moveTo(sd * 22, yy); ctx.quadraticCurveTo(sd * 200, yy - 40, sd * 250, yy + 60); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.8; ctx.lineWidth = 12; ctx.stroke(); ctx.globalAlpha = 1; }
  }
  for (let yy = 430; yy < 1000; yy += 40) { rr(-16, yy, 32, 28, 7); ctx.fillStyle = C.cyan; ctx.fill(); }
  ctx.restore();
  rr(-108, 140, 216, 300, 30); ctx.fillStyle = C.xnavy; ctx.fill();
  line([[-108, 170], [-108, 420]], C.cyan, 7); line([[108, 170], [108, 420]], C.cyan, 7);
  ctx.save(); ctx.globalAlpha = 0.55; for (let yy = 196; yy < 430; yy += 40) { rr(-42, yy, 84, 28, 9); ctx.fillStyle = C.cyan; ctx.fill(); } ctx.restore();
  // outer ears (behind the head)
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 212, 14, 36, 62, sd * 0.12, 0, TAU); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  // head + puffed cheeks: union outline (thick cyan strokes first, then the navy fills cover the inner halves)
  const headP = () => { ctx.beginPath(); ctx.moveTo(-205, -10); ctx.bezierCurveTo(-210, -200, -110, -262, 0, -262); ctx.bezierCurveTo(110, -262, 210, -200, 205, -10);
    ctx.bezierCurveTo(200, 90, 150, 170, 80, 214); ctx.quadraticCurveTo(0, 252, -80, 214); ctx.bezierCurveTo(-150, 170, -200, 90, -205, -10); ctx.closePath(); };
  const cheek = (sd) => { ctx.beginPath(); ctx.ellipse(sd * (128 + 34 * puff), 112, 66 + 16 * puff, 62 + 10 * puff, 0, 0, TAU); };
  ctx.lineWidth = 16; ctx.strokeStyle = C.cyan; headP(); ctx.stroke(); if (puff > 0) for (const sd of [-1, 1]) { cheek(sd); ctx.stroke(); }
  ctx.fillStyle = C.xnavy; headP(); ctx.fill(); if (puff > 0) for (const sd of [-1, 1]) { cheek(sd); ctx.fill(); }
  // hair cap with the hero's side part
  ctx.save(); headP(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-215, -20); ctx.quadraticCurveTo(-230, -240, -20, -258); ctx.quadraticCurveTo(200, -268, 222, -60);
  ctx.quadraticCurveTo(190, -150, 90, -158); ctx.quadraticCurveTo(-30, -160, -110, -118); ctx.quadraticCurveTo(-170, -84, -215, -20); ctx.closePath(); ctx.fillStyle = SX_HAIR; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-110, -118); ctx.quadraticCurveTo(-30, -160, 90, -158); ctx.quadraticCurveTo(190, -150, 222, -60); ctx.strokeStyle = C.cyan; ctx.globalAlpha = 0.5; ctx.lineWidth = 6; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  // skull: cranium arc, eye sockets, cheekbones, nasal opening, jaw + teeth
  ctx.save(); ctx.globalAlpha = 0.9; ctx.strokeStyle = C.cyan; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(-178, 10); ctx.bezierCurveTo(-190, -170, -100, -228, 0, -228); ctx.bezierCurveTo(100, -228, 190, -170, 178, 10); ctx.stroke();
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.ellipse(sd * 74, -26, 46, 40, 0, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.moveTo(sd * 30, 40); ctx.quadraticCurveTo(sd * 110, 30, sd * 170, 20); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-160, 50); ctx.quadraticCurveTo(-150, 190, 0, 212); ctx.quadraticCurveTo(150, 190, 160, 50); ctx.stroke();
  ctx.restore();
  // airway (organ pink): eardrum tubes, nose cavity → throat tube, mouth, ear canals + eardrums
  const thr = clamp(o.throat || 0), ears = clamp(o.ears || 0);
  for (const sd of [-1, 1]) { line([[sd * 150, 14], [sd * 80, 46], [sd * 22, 78]], C.pinkDark, 18); line([[sd * 150, 14], [sd * 80, 46], [sd * 22, 78]], C.pink, 10); }
  ctx.save(); ctx.globalAlpha = 0.55; line([[0, 40], [0, 236]], C.pinkDark, 34); line([[0, 40], [0, 236]], C.pink, 24); ctx.restore();   // behind the jaw: faint
  const TH = [[0, 236], [0, 440]];
  line(TH, C.pinkDark, 64); line(TH, C.pink, 50); line([[-12, 262], [-12, 430]], C.pinkLight, 8);
  ctx.beginPath(); ctx.moveTo(0, -22); ctx.bezierCurveTo(42, 10, 48, 66, 0, 74); ctx.bezierCurveTo(-48, 66, -42, 10, 0, -22); ctx.closePath(); ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -10); ctx.bezierCurveTo(32, 14, 36, 58, 0, 64); ctx.bezierCurveTo(-36, 58, -32, 14, 0, -10); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ell(0, 132, 78, 20, C.pinkDark); ell(0, 132, 68, 12, C.pink);
  for (let i = -3; i <= 3; i++) { rr(i * 19 - 8, 104, 16, 20, 4); ctx.fillStyle = C.cyan; ctx.fill(); rr(i * 19 - 8, 142, 16, 18, 4); ctx.fill(); }
  for (const sd of [-1, 1]) { line([[sd * 214, 12], [sd * 172, 10]], C.mouth, 16); circle(sd * 162, 10, 17, C.pinkDark); circle(sd * 162, 10, 11, C.pink); }
  // the tear on the back of the throat (small cyan crack), healing
  const tear = clamp(o.tear || 0), heal = clamp(o.heal || 0);
  if (heal > 0) { ctx.save(); ctx.globalAlpha = heal; ell(SX.throat[0], SX.throat[1], 22, 52, C.pinkLight); ctx.restore(); }
  if (tear > 0 && heal < 1) {
    const P = [[-10, 246], [8, 262], [-8, 278], [10, 296], [-4, 314]].slice(0, 2 + Math.round(3 * tear));
    ctx.save(); ctx.globalAlpha = 1 - heal; line(P, C.ink, 13); line(P, C.cyan, 7); ctx.restore();
  }
  // face in white line art: squeezed eyes, raised brows, scrunched nose lines, pressed lips
  const ey = o.eyes || 'squeeze';
  ctx.strokeStyle = C.white; ctx.lineWidth = 10;
  for (const sd of [-1, 1]) {
    ctx.beginPath();
    if (ey === 'squeeze') { ctx.moveTo(sd * 96, -42); ctx.lineTo(sd * 60, -26); ctx.lineTo(sd * 96, -10); }
    else if (ey === 'closed') { ctx.arc(sd * 74, -30, 18, 0.15 * Math.PI, 0.85 * Math.PI); }
    else if (ey === 'wide') { ctx.arc(sd * 74, -26, 22, 0, TAU); }
    else { ctx.arc(sd * 74, -26, 10, 0, TAU); }
    ctx.stroke();
    ctx.beginPath(); ctx.moveTo(sd * 40, -98); ctx.quadraticCurveTo(sd * 74, -118, sd * 110, -100); ctx.stroke();
  }
  ctx.lineWidth = 6; for (const dy of [0, 14]) { ctx.beginPath(); ctx.moveTo(-14, 6 + dy); ctx.lineTo(14, 6 + dy); ctx.stroke(); }
  ctx.lineWidth = 11; ctx.beginPath(); ctx.moveTo(-58, 136); ctx.quadraticCurveTo(0, 124, 58, 136); ctx.stroke();   // lips pressed shut
  // rings: ears / throat
  if (ears > 0) for (const sd of [-1, 1]) { ctx.save(); ctx.globalAlpha = ears; ctx.beginPath(); ctx.arc(sd * 186, 12, 62, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  if (thr > 0) { ctx.save(); ctx.globalAlpha = thr; ctx.beginPath(); ctx.ellipse(0, 286, 86, 112, 0, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  // red stop bars over the two exits (nostrils / lips): schematic, no hands
  const blk = o.block || [0, 0];
  [[0, 84, blk[0]], [0, 132, blk[1]]].forEach(([bx, by, k]) => {
    if (k <= 0) return; ctx.save(); ctx.translate(bx, by); ctx.rotate(-0.08); ctx.scale(k, k);
    rr(-74, -17, 148, 34, 17); ctx.fillStyle = C.ink; ctx.fill(); rr(-66, -10, 132, 20, 10); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  });
  // leaked air bubbles in the neck (from the tear)
  if (o.leak > 0) airPocket(0, 350, 90, 90, { p: o.leak, t, n: 14, seed: 5, r0: 13 });
  // pressure ticks round the head
  if (press > 0) {
    ctx.save(); ctx.globalAlpha = press; ctx.lineCap = 'round';
    for (let i = 0; i < 10; i++) { const an = -Math.PI * 0.95 + i * Math.PI * 0.21, j = 1 + 0.05 * Math.sin(t * 17 + i); const r1 = 290 * j, r2 = 336 * j;
      line([[Math.cos(an) * r1 * 0.95, -20 + Math.sin(an) * r1], [Math.cos(an) * r2 * 0.95, -20 + Math.sin(an) * r2]], C.white, 12); }
    ctx.restore();
  }
  // the trapped blast
  const bA = clamp(o.blast || 0);
  if (bA > 0) {
    const sp = o.speed ?? 2.2, ph = t * sp;
    const P0 = o.blastAt || sxBlastAt(ph), trail = o.blastAt ? [] : [sxBlastAt(ph - 0.12), sxBlastAt(ph - 0.24), sxBlastAt(ph - 0.36)];
    sneezeBlast(P0[0], P0[1], o.blastR || 50, { t, a: bA, trail });
  }
  ctx.restore();
}

/** hospital ID wristband (graphic): a white band loop seen flat, ink rim, a red-cross tab on the left, big text (e.g. "7 DAYS")
 *  and a fine-print line under it (e.g. "BMJ Case Reports 2018"). ~620x170 px at s = 1. rot/sc = drop-in */
export function wristband(x, y, s = 1, big = '7 DAYS', fine = '', { rot = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-330, -48, 660, 96, 48); ctx.fillStyle = C.ink; ctx.fill(); rr(-322, -40, 644, 80, 40); ctx.fillStyle = '#E9E4DA'; ctx.fill();
  for (let i = 0; i < 5; i++) circle(260 - i * 26, 0, 7, C.gumEdge);
  rr(-250, -86, 430, 172, 22); ctx.fillStyle = C.ink; ctx.fill(); rr(-242, -78, 414, 156, 16); ctx.fillStyle = C.white; ctx.fill();
  rr(-230, -66, 96, 132, 12); ctx.fillStyle = C.red; ctx.fill(); rr(-194, -44, 24, 88, 4); ctx.fillStyle = C.white; ctx.fill(); rr(-226, -12, 88, 24, 4); ctx.fill();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = '900 70px Inter'; ctx.fillText(big, 20, fine ? -14 : 0);
  if (fine) { ctx.font = '700 22px Inter'; ctx.fillStyle = '#5B5B66'; ctx.fillText(fine, 20, 46); }
  ctx.restore();
}

/** (A) calm hospital room background: pale wall, floor, a window with sky, a red-cross sign and an IV stand (bag + line that
 *  runs down out of frame, no needle) on the right */
export function hospitalRoom() {
  fillAll('#EEF3F2');
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1260, W + 600, 900);
  ctx.fillStyle = '#DCE6E4'; ctx.fillRect(-300, 820, W + 600, 22);
  rr(110, 170, 330, 300, 18); ctx.fillStyle = C.white; ctx.fill(); rr(130, 190, 290, 260, 8); ctx.fillStyle = C.sky; ctx.fill(); line([[275, 190], [275, 450]], C.white, 12);
  circle(760, 270, 76, C.white); rr(740, 214, 40, 112, 6); ctx.fillStyle = C.red; ctx.fill(); rr(704, 250, 112, 40, 6); ctx.fill();
  line([[930, 300], [930, 1250]], '#9AA3A8', 12); line([[880, 1250], [980, 1250]], '#9AA3A8', 12); line([[890, 300], [970, 300]], '#9AA3A8', 10);
  rr(898, 312, 64, 100, 18); ctx.fillStyle = '#D6EEF5'; ctx.fill(); rr(898, 360, 64, 52, [0, 0, 18, 18]); ctx.fillStyle = C.sky; ctx.fill();
  line([[930, 412], [930, 470], [905, 560], [900, 700]], '#B9C3C7', 6);
}

/** next-episode tease badge (stand up too fast): white disc, ink ring, a little person icon popping up out of a chair with an
 *  up arrow, spiral eyes and a ghost double (blurred vision). t = film time. ~300 px at s = 1 */
export function standUpBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  rr(-96, 30, 110, 26, 10); ctx.fillStyle = C.pot; ctx.fill(); rr(-96, -40, 26, 120, 10); ctx.fill(); rr(-60, 56, 16, 40, 6); ctx.fill(); rr(-6, 56, 16, 40, 6); ctx.fill();
  const g = Math.sin(t * 6) * 10;
  ctx.save(); ctx.globalAlpha = 0.35; circle(30 + 14 + g, -54, 34, C.shirt); rr(-4 + 14 + g, -14, 68, 92, [30, 30, 10, 10]); ctx.fillStyle = C.shirt; ctx.fill(); ctx.restore();
  circle(30, -54, 34, C.skin); rr(-4, -14, 68, 92, [30, 30, 10, 10]); ctx.fillStyle = C.shirt; ctx.fill();
  for (const sd of [-1, 1]) { ctx.beginPath(); for (let k = 0; k <= 14; k++) { const an = k * 0.6 + t * 8 * sd, r = 1 + k * 0.6; const px = 30 + sd * 12 + Math.cos(an) * r, py = -56 + Math.sin(an) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.stroke(); }
  line([[100, 40], [100, -70]], C.ink, 18); line([[100, 40], [100, -70]], C.yellow, 10);
  ctx.beginPath(); ctx.moveTo(72, -56); ctx.lineTo(100, -96); ctx.lineTo(128, -56); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(82, -60); ctx.lineTo(100, -86); ctx.lineTo(118, -60); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.restore();
}

/** sneeze-into-your-elbow arm pose (RIGHT arm): the elbow crosses in front of the mouth and nose, hand out past the left cheek */
ARM.elbow = { e: [0, -282], h: [-190, -330] };

/** an old 1882 newspaper (cream paper, masthead, date line, headline, a picture box + text columns). ~680x880 at s = 1.
 *  rot/sc: spin-in. head 0..1 pops the headline in (placeholder grey bars before it). year 0..1 marks "1882" in yellow.
 *  lady 0..1 = the engraving of a lady on a street car sneezing (0 = still, 0.3+ = sneeze puffs; eyes always shut) */
export function newspaper(x, y, s, { rot = 0, sc = 1, head = 1, year = 0, lady = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-326, -426, 680, 880, 10); ctx.fillStyle = PAPER_D; ctx.fill();
  rr(-340, -440, 680, 880, 10); ctx.fillStyle = PAPER; ctx.fill();
  ctx.fillStyle = PAPER_D; ctx.fillRect(-4, -440, 8, 880);
  const txt = (t, tx, ty, size, col, align = 'center', maxW = 620) => {
    ctx.font = `900 ${size}px Inter`; ctx.textAlign = align; ctx.textBaseline = 'middle';
    const w = ctx.measureText(t).width, k = Math.min(1, maxW / w);
    ctx.save(); ctx.translate(tx, ty); ctx.scale(k, 1); ctx.fillStyle = col; ctx.fillText(t, 0, 0); ctx.restore();
  };
  txt('THE DAILY GAZETTE', 0, -372, 58, C.ink);
  line([[-310, -326], [310, -326]], C.ink, 6); line([[-310, -312], [310, -312]], C.ink, 3);
  if (year > 0) { ctx.save(); ctx.globalAlpha = clamp(year); rr(186, -310, 126, 44, 8); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  txt('VOL. XXXI', -310, -288, 30, PAPER_INK, 'left'); txt('APRIL', 160, -288, 30, PAPER_INK, 'right'); txt('1882', 196, -288, 34, C.ink, 'left');
  line([[-310, -264], [310, -264]], C.ink, 3);
  const hk = clamp(head);
  if (hk < 1) { ctx.save(); ctx.globalAlpha = 1 - hk; for (const [yy, w] of [[-200, 560], [-120, 440]]) { rr(-w / 2, yy - 24, w, 48, 10); ctx.fillStyle = PAPER_D; ctx.fill(); } ctx.restore(); }
  if (head > 0) {
    ctx.save(); ctx.translate(0, -168); ctx.scale(head, head);
    txt('SNEEZE BURSTS', 0, -48, 72, C.ink); txt("WOMAN'S EYE!", 0, 46, 72, C.ink);
    ctx.restore();
  }
  line([[-310, -72], [310, -72]], C.ink, 3);
  // picture box: a lady on a street car (engraving look: paper ink lines)
  rr(-310, -46, 330, 300, 6); ctx.fillStyle = PAPER_L; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.save(); rr(-310, -46, 330, 300, 6); ctx.clip();
  ctx.strokeStyle = PAPER_INK; ctx.lineWidth = 6;
  ctx.strokeRect(-290, -20, 120, 110); ctx.strokeRect(-140, -20, 120, 110);
  line([[-310, 190], [20, 190]], PAPER_INK, 6); line([[-310, 120], [20, 120]], PAPER_INK, 4);
  const sn = clamp((lady - 0.3) / 0.7), lean = lady > 0.3 ? Math.sin(sn * Math.PI) * 0.25 : -0.12 * clamp(lady / 0.3);
  ctx.save(); ctx.translate(-150, 240); ctx.rotate(lean);
  ctx.beginPath(); ctx.moveTo(-60, 0); ctx.lineTo(-34, -120); ctx.lineTo(34, -120); ctx.lineTo(60, 0); ctx.closePath(); ctx.fillStyle = PAPER_INK; ctx.fill();
  circle(0, -160, 36, PAPER_L); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(0, -160, 36, 0, TAU); ctx.stroke();
  ell(0, -190, 56, 12, C.ink); ell(0, -206, 32, 22, C.ink);
  line([[-20, -164], [-8, -160]], C.ink, 5); line([[8, -160], [20, -164]], C.ink, 5);   // eyes shut
  ell(0, -140, 8, 6, C.ink);
  ctx.restore();
  if (lady > 0.3) for (let i = 0; i < 4; i++) {
    const ph = clamp(sn * 1.4 - i * 0.12); if (ph <= 0 || ph >= 1) continue;
    ctx.save(); ctx.globalAlpha = 1 - ph; ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.arc(-100 + ph * 120, 92 - i * 12 + ph * 10, Math.max(0, 8 + ph * 10), 0, TAU); ctx.stroke(); ctx.restore();
  }
  ctx.restore();
  for (let yy = -40; yy < 420; yy += 34) { const w = 230 - (yy % 3 === 0 ? 40 : 0); rr(60, yy, w, 14, 7); ctx.fillStyle = PAPER_D; ctx.fill(); }
  for (let yy = 284; yy < 420; yy += 34) { rr(-310, yy, 300 - (yy % 2) * 30, 14, 7); ctx.fillStyle = PAPER_D; ctx.fill(); }
  ctx.restore();
}


/** simple front-view eye diagram in a round skin window (ink ring): brow, white eye, blue iris, upper lid.
 *  lid 0 (open) .. 1 (shut, lashes down). look -1..1 moves the iris. Disc radius 330 px at s = 1 */
export function eyeFront(x, y, s, { lid = 0, look = 0 } = {}) {
  const L = clamp(lid);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.clip();
  circle(0, 0, 340, C.skin); ell(0, 250, 330, 120, C.skinShade);
  ctx.beginPath(); ctx.moveTo(-230, -190); ctx.quadraticCurveTo(0, -280, 230, -180); ctx.strokeStyle = C.hair; ctx.lineWidth = 38; ctx.stroke();
  const almond = () => { ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, -230, 250, 10); ctx.quadraticCurveTo(0, 230, -250, 10); ctx.closePath(); };
  ctx.beginPath(); ctx.moveTo(-230, -30); ctx.quadraticCurveTo(0, -270, 230, -30); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke();
  ctx.save(); almond(); ctx.clip(); ctx.fillStyle = C.white; ctx.fill();
  const ix = look * 60;
  circle(ix, 10, 100, C.shirt); ctx.beginPath(); ctx.arc(ix, 10, 94, 0, TAU); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
  circle(ix, 10, 46, C.ink); circle(ix + 30, -18, 16, C.white);
  const cy = lerp(-230, 230, L);
  ctx.beginPath(); ctx.moveTo(-260, 10); ctx.quadraticCurveTo(0, cy, 260, 10); ctx.lineTo(260, -300); ctx.lineTo(-260, -300); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-260, 10); ctx.quadraticCurveTo(0, cy - 40, 260, 10); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 14; ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, cy, 250, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
  if (L > 0.9) for (const u of [0.25, 0.42, 0.58, 0.75]) {
    const bx = lerp(-250, 250, u), by = 10 + 2 * u * (1 - u) * (cy - 10) * 1;
    line([[bx, by], [bx + (u - 0.5) * 30, by + 34]], C.ink, 8);
  }
  ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, 230, 250, 10); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
}

/** canvas y of the eyeFront lid edge at its middle (where things bounce off a shut lid) */
export const eyeLidY = (y, s, lid = 1) => y + s * (10 + (lerp(-230, 230, clamp(lid)) - 10) / 2);


/** an irritant dust speck (grey-brown fluffy clump). ~50 px at s = 1. a = alpha */
export function dust(x, y, s = 1, rot = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ell(0, 0, 24, 19, DUST_D); ell(-10, -6, 15, 12, DUST); ell(11, -4, 12, 10, DUST); circle(3, 8, 8, DUST);
  line([[18, 8], [32, 16]], DUST_D, 4); line([[-20, 10], [-30, 22]], DUST_D, 4);
  ctx.restore();
}


/** clean side-view eyeball diagram: white eyeball (cornea + blue iris on the LEFT), off-white optic nerve to the back
 *  (right), six pink eye muscles from the ball to the back anchor (4 straight + 2 oblique, one through a pulley).
 *  n 0..6 grows the muscles in one by one. tug 0..1 makes them flex (holding the ball still). The ball never moves.
 *  ~700x620 px at s = 1, origin = eyeball centre (ball radius 170) */
export function eyeMuscles(x, y, s, { n = 6, tug = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const flex = tug * (3 + 3 * Math.sin(t * 22));
  const band = (pts, w, p) => {
    if (p <= 0) return;
    const P = [pts[0]]; const segs = pts.length - 1, k = clamp(p) * segs;
    for (let i = 1; i <= segs; i++) { const f = clamp(k - (i - 1)); if (f <= 0) break; P.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); }
    if (P.length < 2) return;
    line(P, C.pinkDark, w + 12 + flex); line(P, C.pink, w + flex);
    line(P.map(([a, b]) => [a, b - w * 0.18]), C.pinkLight, Math.max(2, w * 0.18));
    line([P[0], [lerp(P[0][0], P[1][0], 0.12), lerp(P[0][1], P[1][1], 0.12)]], C.gum, w * 0.8);   // tendon end on the ball
  };
  const M = [
    [[[-10, -168], [150, -150], [470, -46]], 52],     // superior rectus
    [[[-10, 168], [150, 150], [470, 46]], 52],        // inferior rectus
    [[[-50, -6], [470, -6]], 48],                     // lateral rectus (near side, over the ball)
    [[[120, 40], [470, 16]], 44],                     // medial rectus (far side, behind)
    [[[60, -158], [-40, -300], [470, -96]], 28],      // superior oblique (through the pulley)
    [[[90, 150], [-60, 282]], 34],                    // inferior oblique
  ];
  const p = (i) => clamp(n - i);
  // behind the ball: medial rectus + optic nerve
  band(M[3][0], M[3][1], p(3));
  line([[140, 0], [520, 0]], C.gumEdge, 84); line([[140, 0], [520, 0]], C.gum, 68); line([[160, -20], [500, -20]], C.white, 10);
  circle(500, 0, 54, C.pinkDark); circle(500, 0, 36, C.pink);
  // the eyeball
  circle(0, 0, 176, C.gumEdge); circle(0, 0, 170, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 170, 0, TAU); ctx.clip(); circle(70, 60, 170, C.gum); circle(-10, -10, 168, C.white); ctx.restore();
  ell(-168, 0, 26, 96, C.sky); ell(-160, 0, 16, 80, C.shirt); ell(-164, 0, 9, 34, C.ink);
  ell(-60, -96, 40, 18, C.gum, -0.5);
  band(M[0][0], M[0][1], p(0)); band(M[1][0], M[1][1], p(1)); band(M[2][0], M[2][1], p(2));
  if (p(4) > 0) { ctx.save(); ctx.globalAlpha = clamp(p(4) * 3); ctx.beginPath(); ctx.arc(-40, -300, 26, 0, TAU); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.gumEdge; ctx.stroke(); ctx.restore(); }
  band(M[4][0], M[4][1], p(4)); band(M[5][0], M[5][1], p(5));
  if (p(5) >= 1) { circle(-60, 282, 22, C.gumEdge); circle(-60, 282, 15, C.gum); }
  ctx.restore();
}


/** rubber stamp (graphic): coloured double border + text, slightly rotated. text may hold "\n". sc = slam-in scale */
export function stamp(text, x, y, size, rot = -0.12, sc = 1, col = C.red) {
  if (sc <= 0) return;
  const rows = text.split('\n');
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.max(...rows.map((r) => ctx.measureText(r).width)) + size * 1.1, h = rows.length * size * 1.1 + size * 0.7;
  rr(-w / 2, -h / 2, w, h, size * 0.25); ctx.fillStyle = C.white; ctx.globalAlpha = 0.9; ctx.fill(); ctx.globalAlpha = 1;
  ctx.lineWidth = size * 0.13; ctx.strokeStyle = col; ctx.stroke();
  rr(-w / 2 + size * 0.2, -h / 2 + size * 0.2, w - size * 0.4, h - size * 0.4, size * 0.15); ctx.lineWidth = size * 0.05; ctx.stroke();
  ctx.fillStyle = col; rows.forEach((r, i) => ctx.fillText(r, 0, (i - (rows.length - 1) / 2) * size * 1.1 + size * 0.05));
  ctx.letterSpacing = '0px'; ctx.restore();
}


/** "staying put" badge: white disc, ink ring, an open eye + a yellow padlock. lock 0..1 drops the shackle shut. ~300 px at s = 1 */
export function lockBadge(x, y, s = 1, sc = 1, lock = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.translate(-14, -30);
  const al = () => { ctx.beginPath(); ctx.moveTo(-92, 0); ctx.quadraticCurveTo(0, -84, 92, 0); ctx.quadraticCurveTo(0, 84, -92, 0); ctx.closePath(); };
  al(); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); al(); ctx.clip(); circle(0, 0, 34, C.shirt); circle(0, 0, 16, C.ink); circle(11, -10, 6, C.white); ctx.restore();
  al(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
  ctx.save(); ctx.translate(62, 62);
  const up = (1 - clamp(lock)) * 26;
  ctx.beginPath(); ctx.moveTo(-26, -20 - up); ctx.lineTo(-26, -44 - up); ctx.arc(0, -44 - up, 26, Math.PI, 0); ctx.lineTo(26, -20 - (lock < 1 ? up + 10 : 0));
  ctx.strokeStyle = C.ink; ctx.lineWidth = 13; ctx.stroke();
  rr(-46, -26, 92, 72, 14); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 7; ctx.stroke();
  circle(0, 4, 9, C.ink); rr(-4, 4, 8, 20, 3); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
  ctx.restore();
}


/** next-episode tease (space without a suit): dark space disc with stars, ink ring, a white space helmet with a navy
 *  visor; boil 0..1 shows a small water droplet beside it with bubbles rising and popping in a loop (t = film time).
 *  Nobody is in it and nothing is in danger. ~300 px at s = 1. sc = pop-in */
export function helmetBadge(x, y, s = 1, sc = 1, t = 0, boil = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, SPACE);
  for (let i = 0; i < 9; i++) { const a = rnd(i + 70) * TAU, r = 40 + rnd(i + 90) * 84; circle(Math.cos(a) * r, Math.sin(a) * r, 3 + (i % 3), C.white); }
  ctx.save(); ctx.translate(-14, -8);
  rr(-74, 58, 148, 34, 16); ctx.fillStyle = HELMET_D; ctx.fill(); rr(-62, 64, 124, 10, 5); ctx.fillStyle = C.white; ctx.fill();
  circle(0, -8, 84, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -8, 84, 0, TAU); ctx.clip(); circle(34, 20, 84, HELMET_D); circle(-6, -14, 80, C.white); ctx.restore();
  rr(-58, -40, 116, 72, 34); ctx.fillStyle = VISOR; ctx.fill();
  ell(-26, -20, 18, 8, C.white, -0.4); ell(4, -26, 6, 4, C.white);
  rr(-12, -96, 24, 10, 5); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
  if (boil > 0) {
    const k = clamp(boil);
    drop(78, 40, 1.2 * k, 0, 1);
    for (let i = 0; i < 4; i++) {
      const ph = (t * 1.3 + i / 4) % 1, bx = 78 + Math.sin((t + i) * 5) * 10 + (i - 1.5) * 10, by = -10 - ph * 66;
      ctx.save(); ctx.globalAlpha = k * (1 - ph); ctx.beginPath(); ctx.arc(bx, by, Math.max(0, 8 + ph * 10), 0, TAU);
      ctx.lineWidth = 6; ctx.strokeStyle = C.sky; ctx.stroke(); ctx.restore();
    }
  }
  ctx.restore();
}


// ═════════════════════════ SPACE SET (2026-11-10 "your body in space without a suit") ═════════════════════════
const NIGHT = '#141E33', STEEL = '#C3C8CF', STEEL_D = '#A7AEB8', STEEL_L = '#DDE1E6', WALL = '#D9DCE0', HOSE = '#5A6573', HOSE_L = '#8A95A0',
  BREAD = '#F7D88A', CRUST = '#C8734A', SUIT_D = '#DCD6CB';


/** (G) deep space: night navy, twinkling stars, a blue planet low in the frame (behind the caption). planet 0 hides it */
export function spaceBg(t, { planet = 1 } = {}) {
  fillAll(NIGHT);
  for (let i = 0; i < 48; i++) {
    const x = rnd(i + 200) * (W + 400) - 200, y = rnd(i + 300) * (H + 400) - 200, r = 2 + rnd(i + 400) * 4;
    ctx.save(); ctx.globalAlpha = 0.45 + 0.45 * Math.sin(t * (1.5 + rnd(i) * 2) + i); circle(x, y, r, C.white); ctx.restore();
  }
  if (planet > 0) {
    circle(980, 2000, 560, C.shirtShade); circle(966, 1990, 544, C.shirt);
    ctx.save(); ctx.beginPath(); ctx.arc(966, 1990, 544, 0, TAU); ctx.clip();
    ell(760, 1520, 150, 70, C.leaf, -0.3); ell(1060, 1560, 110, 170, C.leaf, 0.4); ell(560, 1700, 70, 110, C.leaf, 0.2);
    ell(820, 1480, 120, 18, C.white + '99', -0.2); ell(980, 1640, 160, 20, C.white + '77', -0.1);
    ctx.restore();
  }
}


/** tiny friendly bubbles rising from (x, y) and popping, in a loop (fizz / boiling). s = scale, a = alpha, t = film time.
 *  spread = start width, rise = how high they go (px at s = 1). Nothing hangs: each bubble fades out at the top */
export function fizz(x, y, s, t, a = 1, { n = 6, spread = 40, rise = 120, seed = 0 } = {}) {
  if (a <= 0 || s <= 0) return;
  for (let i = 0; i < n; i++) {
    const ph = (t * 1.4 + rnd(i + seed)) % 1;
    const bx = x + ((rnd(i + seed + 30) - 0.5) * spread + Math.sin(t * 6 + i) * 5) * s, by = y - ph * rise * s;
    const r = Math.max(0, (5 + rnd(i + seed + 60) * 7) * s * (0.6 + ph * 0.6));
    ctx.save(); ctx.globalAlpha = clamp(a) * Math.sin(ph * Math.PI);
    ctx.beginPath(); ctx.arc(bx, by, r, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = Math.max(1.5, 3.5 * s); ctx.strokeStyle = WATER_D; ctx.stroke();
    ctx.restore();
  }
}


/** THE TEST FIGURE (never the hero): a friendly off-white mannequin with a yellow/ink crash-test target on the chest.
 *  Origin = chest centre, ~1140 px tall at s = 1 (head top -507, feet +640), like man().
 *  o = { x, y, s, rot, t, spread 0..1 (arms float out: 0 = low, 1 = straight out), eyes 'n'|'wide'|'sleepy'|'closed',
 *  mouth 'smile'|'o'|'flat'|'tongue', brow 0..1, look -1..1, puff 0..1 (gentle balloon swell + white swell marks, never
 *  bursts), glow 0..1 (calm light-blue outline: "skin is tough"), fizzEyes 0..1, fizzTongue 0..1 (tiny bubbles) } */
export function dummy(o) {
  const s = o.s || 1, pf = clamp(o.puff || 0), t = o.t || 0, a = lerp(0.3, 1.45, clamp(o.spread ?? 0.4));
  ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const sw = 1 + pf * 0.3, tw = 1 + pf * 0.14, hw = 1 + pf * 0.08;
  const arms = (sd) => { const e = [sd * (125 + 160 * Math.sin(a)), -165 + 160 * Math.cos(a)]; return [e, [e[0] + sd * 150 * Math.sin(a + 0.3), e[1] + 150 * Math.cos(a + 0.3)]]; };
  const parts = (col, ex) => {
    for (const sd of [-1, 1]) { line([[sd * 58, 170], [sd * 62, 590]], col, 104 * sw + ex * 2); ell(sd * 74, 612, 70 * sw + ex, 34 + ex, col); }
    for (const sd of [-1, 1]) { const [e, h] = arms(sd); line([[sd * 125, -165], e, h], col, 66 * sw + ex * 2); circle(h[0], h[1], 42 * sw + ex, col); }
    line([[0, -220], [0, -290]], col, 70 + ex * 2);
    rr(-150 * tw - ex, -225 - ex, 300 * tw + 2 * ex, 430 + 2 * ex, 110 + ex); ctx.fillStyle = col; ctx.fill();
    ell(0, -385, 112 * hw + ex, 122 * hw + ex, col);
  };
  if (o.glow > 0) { ctx.save(); ctx.globalAlpha = clamp(o.glow) * (0.75 + 0.25 * Math.sin(t * 5)); parts(C.sky, 22); ctx.restore(); }
  parts(C.gumEdge, 5); parts(C.gum, 0);
  // flat shading: right side of torso + head, joints, hip line
  ctx.save(); rr(-150 * tw, -225, 300 * tw, 430, 110); ctx.clip(); ctx.fillStyle = C.gumEdge; ctx.fillRect(95 * tw, -240, 120, 460); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -385, 112 * hw, 122 * hw, 0, 0, TAU); ctx.clip(); ell(70 * hw, -370, 70, 140, '#E9E4DA'); ctx.restore();
  for (const sd of [-1, 1]) { const [e] = arms(sd); circle(e[0], e[1], 22 * sw, C.gumEdge); circle(sd * 60, 380, 24 * sw, C.gumEdge); }
  line([[-120 * tw, 150], [120 * tw, 150]], C.gumEdge, 8);
  // crash-test target on the chest
  ctx.save(); ctx.translate(-62, -90); circle(0, 0, 44, C.ink);
  for (let q = 0; q < 4; q++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 36, q * Math.PI / 2, (q + 1) * Math.PI / 2); ctx.closePath(); ctx.fillStyle = q % 2 ? C.ink : C.yellow; ctx.fill(); }
  ctx.restore();
  // swell marks (white arcs beside the body) while puffed
  if (pf > 0.3) {
    ctx.save(); ctx.globalAlpha = clamp((pf - 0.3) / 0.4); ctx.strokeStyle = C.white; ctx.lineWidth = 12;
    for (const sd of [-1, 1]) for (const [yy, r] of [[-60, 210], [40, 200]]) { ctx.beginPath(); ctx.arc(0, yy, r * tw, sd > 0 ? -0.35 : Math.PI - 0.35, sd > 0 ? 0.35 : Math.PI + 0.35); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, -385, 160 * hw, -2.2, -0.95); ctx.stroke();
    ctx.restore();
  }
  // face (head centre 0, -385)
  ctx.save(); ctx.translate(0, -385);
  const br = (o.brow || 0) * 14, lk = (o.look || 0) * 7;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 62, -44 - br); ctx.quadraticCurveTo(sd * 42, -56 - br, sd * 22, -46 - br); ctx.stroke(); }
  const E = o.eyes || 'n';
  for (const sd of [-1, 1]) {
    const ex = sd * 42;
    if (E === 'wide') { ell(ex, -8, 22, 25, C.white); ctx.lineWidth = 4; ctx.beginPath(); ctx.ellipse(ex, -8, 22, 25, 0, 0, TAU); ctx.strokeStyle = C.ink; ctx.stroke(); circle(ex + lk, -6, 11, C.ink); circle(ex + lk + 4, -11, 4, C.white); }
    else if (E === 'closed') { ctx.beginPath(); ctx.arc(ex, -12, 14, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
    else if (E === 'sleepy') { ell(ex + lk, -4, 11, 8, C.ink); line([[ex - 18, -10], [ex + 18, -10]], C.ink, 7); }
    else { ell(ex + lk, -8, 11, 14, C.ink); circle(ex + lk + 4, -13, 4, C.white); }
  }
  ctx.globalAlpha = 0.35; for (const sd of [-1, 1]) ell(sd * 64, 30, 18, 11, C.pink); ctx.globalAlpha = 1;
  const M = o.mouth || 'smile'; ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.lineCap = 'round';
  if (M === 'smile') { ctx.beginPath(); ctx.moveTo(-26, 52); ctx.quadraticCurveTo(0, 74, 26, 52); ctx.stroke(); }
  if (M === 'flat') { ctx.beginPath(); ctx.moveTo(-20, 60); ctx.lineTo(20, 60); ctx.stroke(); }
  if (M === 'o') { ell(0, 62, 18, 24, C.mouth); }
  if (M === 'tongue') { ell(0, 58, 26, 20, C.mouth); rr(-17, 58, 34, 36, 16); ctx.fillStyle = C.pink; ctx.fill(); line([[0, 64], [0, 82]], C.pinkDark, 4); }
  if (o.fizzEyes > 0) for (const sd of [-1, 1]) fizz(sd * 42, -24, 1.1, t, o.fizzEyes, { n: 5, spread: 34, rise: 120, seed: sd * 7 });
  if (o.fizzTongue > 0) fizz(0, 70, 1.1, t, o.fizzTongue, { n: 6, spread: 34, rise: 110, seed: 21 });
  ctx.restore();
  ctx.restore();
}

/** canvas point of the dummy's mouth / face centre (rot = 0) */
export const dummyMouth = (x, y, s) => [x, y - 323 * s];

export const dummyFace = (x, y, s) => [x, y - 385 * s];


/** cartoon explosion (graphic): yellow spiky star with an ink outline, red inner star, "BOOM" in white. ~520 px at s = 1 */
export function boom(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3) * 0.03); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const star = (R, r, n, k) => { ctx.beginPath(); for (let i = 0; i < n * 2; i++) { const an = i * Math.PI / n - Math.PI / 2, rad = i % 2 ? r : R * (0.86 + 0.14 * rnd(i + k)); ctx.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } ctx.closePath(); };
  star(260, 165, 12, 3); ctx.lineWidth = 20; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.yellow; ctx.fill();
  star(180, 118, 10, 9); ctx.fillStyle = C.red; ctx.fill();
  ctx.font = '900 86px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink;
  ctx.strokeText('BOOM', 0, 6); ctx.fillStyle = C.white; ctx.fillText('BOOM', 0, 6);
  ctx.restore();
}


/** "tough skin" shield (graphic): ink outline, green shield, light highlight, white tick. ~300x330 px at s = 1. sc = pop-in */
export function shieldBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const P = (k) => { ctx.beginPath(); ctx.moveTo(0, -150 * k); ctx.quadraticCurveTo(70 * k, -100 * k, 135 * k, -110 * k); ctx.lineTo(135 * k, -10 * k);
    ctx.bezierCurveTo(135 * k, 90 * k, 60 * k, 140 * k, 0, 165 * k); ctx.bezierCurveTo(-60 * k, 140 * k, -135 * k, 90 * k, -135 * k, -10 * k); ctx.lineTo(-135 * k, -110 * k); ctx.quadraticCurveTo(-70 * k, -100 * k, 0, -150 * k); ctx.closePath(); };
  P(1); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = GLASS_GD; ctx.fill();
  ctx.save(); ctx.translate(-8, -6); P(0.9); ctx.fillStyle = GLASS_G; ctx.fill(); ctx.restore();
  ell(-62, -78, 26, 12, C.white + '66', -0.5);
  line([[-56, 6], [-14, 50], [62, -42]], C.white, 30);
  ctx.restore();
}


/** pressure dial (graphic): ink rim, white face, ticks, a red zone at the low end with a "0", ink needle.
 *  level 1 = normal air pressure (needle up-right), 0 = vacuum (needle on 0). ~340 px at s = 1. sc = pop-in */
export function pressureGauge(x, y, s = 1, level = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const A0 = Math.PI * 0.75, A1 = Math.PI * 2.25;
  circle(0, 0, 170, C.ink); circle(0, 0, 148, C.white);
  ctx.beginPath(); ctx.arc(0, 0, 116, A0, A0 + 0.6); ctx.strokeStyle = C.red; ctx.lineWidth = 28; ctx.lineCap = 'butt'; ctx.stroke();
  for (let i = 0; i <= 8; i++) { const an = lerp(A0, A1, i / 8); line([[Math.cos(an) * 100, Math.sin(an) * 100], [Math.cos(an) * 132, Math.sin(an) * 132]], C.ink, i % 4 ? 6 : 10); }
  ctx.fillStyle = C.ink; ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('0', Math.cos(A0) * 66 + 6, Math.sin(A0) * 66 - 4);
  ctx.save(); ctx.rotate(lerp(A0, A0 + (A1 - A0) * 0.72, clamp(level))); rr(-10, -10, 126, 20, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  circle(0, 0, 24, C.ink); circle(0, 0, 10, C.gumEdge);
  ctx.restore();
}


/** countdown timer (stopwatch look): red wedge = time left (frac 0..1, empties clockwise), big number + unit ("SEC" / "MIN") in the middle
 *  (size = number font px: use ~84 for a range like "10–15").
 *  ~560 px wide at s = 1 (crown top -330). sc = pop-in */
export function countdown(x, y, s = 1, frac = 1, text = '12', sc = 1, unit = 'SEC', size = 150) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  const f = clamp(frac);
  if (f > 0.002) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 226, -Math.PI / 2 + TAU * (1 - f), -Math.PI / 2 + TAU); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); }
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -232, 12, i % 3 === 0 ? 40 : 24, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  circle(0, 0, 138, C.watch); circle(0, 0, 126, C.white);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = `900 ${size}px Inter`; ctx.fillText(text, 0, -14); ctx.font = '900 44px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(unit, 4, 78); ctx.letterSpacing = '0px';
  ctx.restore();
}


/** an "O2" oxygen bubble (pale blue disc, darker rim, ink O + small 2). ~120 px at s = 1. a = alpha */
export function o2Bubble(x, y, s = 1, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 62, WATER_D); circle(0, 0, 54, C.sky); ell(-22, -26, 14, 8, C.white, -0.6);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '900 56px Inter'; ctx.fillText('O', -8, 2); ctx.font = '900 30px Inter'; ctx.fillText('2', 24, 20);
  ctx.restore();
}


/** (H) inside the vacuum chamber: riveted steel panels, a porthole up top, a pressure gauge (left) and the suit-hose port
 *  (left wall, chamberPort). level = the wall gauge (1 normal, 0 vacuum). t = film time */
export const chamberPort = [120, 800];

export function chamberRoom(t = 0, level = 1) {
  fillAll(WALL);
  for (let i = -1; i < 7; i++) { rr(i * 180 - 30, 110, 164, 1260, 22); ctx.fillStyle = STEEL_L; ctx.fill(); for (const yy of [150, 1330]) for (const k of [24, 140]) circle(i * 180 - 30 + k, yy, 7, STEEL_D); }
  ctx.fillStyle = STEEL_D; ctx.fillRect(-300, 1360, W + 600, 700); ctx.fillStyle = STEEL; for (let x = -300; x < W + 300; x += 90) ctx.fillRect(x, 1380, 50, 700);
  ctx.fillStyle = STEEL_D; ctx.fillRect(-300, 60, W + 600, 50);
  circle(540, 290, 128, STEEL_D); circle(540, 290, 104, '#DCE8EC');
  for (let i = 0; i < 6; i++) circle(540 + Math.cos(i * 1.05) * 116, 290 + Math.sin(i * 1.05) * 116, 7, C.gumEdge);
  ell(500, 250, 30, 12, C.white + '55', -0.6);
  pressureGauge(200, 330, 0.5, level);
  rr(chamberPort[0] - 70, chamberPort[1] - 70, 110, 140, 18); ctx.fillStyle = STEEL_D; ctx.fill(); rr(chamberPort[0] - 70, chamberPort[1] - 70, 96, 128, 16); ctx.fillStyle = STEEL; ctx.fill();
  circle(chamberPort[0], chamberPort[1], 30, HOSE);
}


/** the 1966 suit tester (not the hero): white pressure suit with knee/elbow rings, a chest control box (no logos), boots,
 *  gloves, and a round helmet with a clear visor showing his face (ginger hair). Origin = chest centre, ~1170 px tall at s = 1.
 *  o = man() face options (eyes, mouth, brow, look) + arm/armL (ARM poses) + port [x, y] (canvas: hose runs from there to the
 *  chest), loose 0..1 (hose pops off the chest and droops, a white air puff), hoseHi 0..1 (yellow highlight on the hose), t */
export function suitTester(o) {
  const s = o.s || 1, t = o.t || 0;
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const lx of [-140, 12]) {
    rr(lx, 170, 128, 420, 54); ctx.fillStyle = SUIT_D; ctx.fill(); rr(lx, 170, 110, 420, 54); ctx.fillStyle = C.white; ctx.fill();
    rr(lx - 4, 360, 136, 30, 14); ctx.fillStyle = SUIT_D; ctx.fill();
    rr(lx - 8, 560, 144, 80, 30); ctx.fillStyle = HOSE; ctx.fill();
  }
  const arm = (sd, pose) => {
    const sh = [sd * 160, -165], e = [pose.e[0] * 1.08 * sd, pose.e[1]], h = [pose.h[0] * 1.08 * sd, pose.h[1]];
    line([sh, e, h], SUIT_D, 96); line([sh, e, h], C.white, 84);
    circle(e[0], e[1], 30, SUIT_D); circle(h[0], h[1], 52, HOSE); circle(h[0] - 8, h[1] - 8, 44, HOSE_L);
  };
  arm(-1, o.armL || ARM.down);
  rr(-180, -235, 360, 440, 120); ctx.fillStyle = SUIT_D; ctx.fill(); rr(-180, -235, 330, 440, 120); ctx.fillStyle = C.white; ctx.fill();
  rr(-170, 150, 340, 40, 16); ctx.fillStyle = SUIT_D; ctx.fill();
  rr(-80, -130, 150, 110, 18); ctx.fillStyle = STEEL_D; ctx.fill(); rr(-72, -122, 134, 94, 14); ctx.fillStyle = STEEL; ctx.fill();
  circle(-36, -90, 14, C.red); circle(4, -90, 14, C.yellow); circle(-36, -52, 10, C.sky); rr(-6, -60, 50, 16, 8); ctx.fillStyle = HOSE; ctx.fill();
  circle(-120, -150, 34, C.shirt); circle(-120, -150, 14, C.white);
  circle(96, -36, 34, STEEL_D); circle(96, -36, 22, HOSE);
  arm(1, o.arm || ARM.down);
  rr(-130, -280, 260, 64, 30); ctx.fillStyle = STEEL_D; ctx.fill(); rr(-130, -280, 260, 30, 14); ctx.fillStyle = STEEL; ctx.fill();
  circle(0, -372, 174, SUIT_D); circle(-4, -376, 166, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -372, 146, 0, TAU); ctx.clip();
  circle(0, -372, 150, GLASS); ctx.translate(0, -14); head({ hairCol: '#C8734A', browCol: '#9A5333', ...o }); ctx.translate(0, 14);
  ctx.globalAlpha = 0.5; ctx.beginPath(); ctx.arc(0, -372, 128, Math.PI * 1.08, Math.PI * 1.42); ctx.strokeStyle = C.white; ctx.lineWidth = 18; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, -372, 146, 0, TAU); ctx.strokeStyle = SUIT_D; ctx.lineWidth = 10; ctx.stroke();
  rr(-30, -556, 60, 24, 10); ctx.fillStyle = STEEL_D; ctx.fill();
  ctx.restore();
  if (o.port) {
    const cx = o.x + 96 * s, cy = o.y - 36 * s, [px, py] = o.port, L = clamp(o.loose || 0);
    const k = 1 - Math.pow(1 - L, 3), wig = L > 0 && L < 1 ? Math.sin(t * 30) * 30 * (1 - L) * s : 0;
    const ex = lerp(cx, lerp(px, cx, 0.55), k) + wig, ey = lerp(cy, py + 330 * s, k);
    const midx = (px + ex) / 2, midy = Math.max(py, ey) + lerp(160, 60, k) * s;
    const hose = (col, w) => { ctx.beginPath(); ctx.moveTo(px, py); ctx.quadraticCurveTo(midx, midy, ex, ey); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.stroke(); };
    if (o.hoseHi > 0) { ctx.save(); ctx.globalAlpha = clamp(o.hoseHi); hose(C.yellow, 70 * s); ctx.restore(); }
    hose(HOSE, 46 * s); hose(HOSE_L, 14 * s);
    circle(ex, ey, 30 * s, STEEL_D); circle(ex, ey, 16 * s, HOSE);
    if (L > 0 && L < 1) for (let i = 0; i < 6; i++) {   // the air puff where the hose popped off: fades out by L = 1
      const ph = clamp(L * 1.3 - i * 0.05), an = -1.2 + i * 0.45, d = (40 + ph * 160) * s;
      ctx.save(); ctx.globalAlpha = 0.85 * (1 - ph); circle(cx + Math.cos(an) * d, cy + Math.sin(an) * d * 0.8, Math.max(0, (18 + ph * 22) * s), C.white); ctx.restore();
    }
  }
}

/** canvas centre of the suit tester's face (in the helmet) */
export const testerFace = (x, y, s) => [x, y - 364 * s];


/** the vacuum chamber seen from outside: a tall steel tank on legs, riveted bands, a big porthole (inside() draws what you
 *  see through it, in the chamber's local coords: origin = tank centre, porthole centre (0, -90), radius 200), a pump pipe
 *  leaving to the right, and a pressure gauge on the tank (level). ~660x1000 px at s = 1 */
export function chamber(x, y, s, { level = 1, inside = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const lx of [-230, 190]) { rr(lx, 420, 40, 90, 10); ctx.fillStyle = STEEL_D; ctx.fill(); }
  rr(330, -380, 400, 64, 26); ctx.fillStyle = STEEL_D; ctx.fill(); rr(330, -380, 400, 26, 13); ctx.fillStyle = STEEL; ctx.fill();
  rr(-330, -470, 660, 920, 210); ctx.fillStyle = STEEL_D; ctx.fill(); rr(-330, -470, 610, 920, 210); ctx.fillStyle = STEEL; ctx.fill();
  rr(-270, -440, 60, 860, 30); ctx.fillStyle = STEEL_L; ctx.fill();
  for (const by of [-300, 300]) { rr(-334, by - 18, 668, 36, 14); ctx.fillStyle = STEEL_D; ctx.fill(); for (let i = -4; i <= 4; i++) circle(i * 70, by, 6, C.gumEdge); }
  circle(0, -90, 236, STEEL_D); circle(0, -90, 214, HOSE);
  ctx.save(); ctx.beginPath(); ctx.arc(0, -90, 200, 0, TAU); ctx.clip(); ctx.fillStyle = WALL; ctx.fillRect(-220, -310, 440, 440); if (inside) inside(); ctx.restore();
  ctx.save(); ctx.globalAlpha = 0.35; ctx.beginPath(); ctx.arc(0, -90, 176, Math.PI * 1.1, Math.PI * 1.4); ctx.strokeStyle = C.white; ctx.lineWidth = 20; ctx.stroke(); ctx.restore();
  for (let i = 0; i < 10; i++) circle(Math.cos(i * TAU / 10) * 224, -90 + Math.sin(i * TAU / 10) * 224, 8, C.gumEdge);
  pressureGauge(170, 260, 0.42, level);
  ctx.restore();
}

/** canvas point of the chamber pipe's open end (right side), for chamber(x, y, s) */
export const chamberPipe = (x, y, s) => [x + 730 * s, y - 348 * s];


/** red lunchbox (graphic): open 0..1 tips the lid back and lifts a sandwich out (bread, lettuce, tomato). ~400x330 px at s = 1 */
export function lunchbox(x, y, s = 1, open = 0, sc = 1) {
  if (sc <= 0) return;
  const k = clamp(open);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  rr(-200, -60, 400, 60, 10); ctx.fillStyle = RED_D; ctx.fill();
  ctx.save(); ctx.translate(0, lerp(60, -40, k)); ctx.rotate(-0.08);
  ctx.beginPath(); ctx.moveTo(-130, 40); ctx.lineTo(130, 40); ctx.lineTo(0, -120); ctx.closePath(); ctx.lineWidth = 26; ctx.strokeStyle = CRUST; ctx.stroke(); ctx.fillStyle = BREAD; ctx.fill();
  ctx.beginPath(); for (let i = 0; i <= 10; i++) ctx.lineTo(-120 + i * 24, 48 + (i % 2 ? 10 : 0)); ctx.strokeStyle = C.leaf; ctx.lineWidth = 16; ctx.stroke();
  ell(-40, 64, 34, 12, C.red); ell(40, 64, 34, 12, C.red);
  ctx.restore();
  rr(-200, -40, 400, 200, 26); ctx.fillStyle = RED_D; ctx.fill(); rr(-200, -40, 370, 194, 26); ctx.fillStyle = C.red; ctx.fill();
  rr(-30, -10, 60, 30, 8); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.save(); ctx.translate(-200, -40); ctx.rotate(-k * 1.25);
  rr(0, -60, 400, 60, [26, 26, 6, 6]); ctx.fillStyle = C.red; ctx.fill(); rr(370, -60, 30, 60, [0, 26, 6, 0]); ctx.fillStyle = RED_D; ctx.fill();
  ctx.beginPath(); ctx.arc(200, -60, 60, Math.PI, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
  ctx.restore();
}


/** "home" badge: white disc, ink ring, a little house (red roof, blue walls, yellow door). ~300 px at s = 1. sc = pop-in */
export function homeBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  rr(-74, -14, 148, 112, 8); ctx.fillStyle = C.shirt; ctx.fill(); rr(30, -14, 44, 112, [0, 8, 8, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-104, -6); ctx.lineTo(0, -96); ctx.lineTo(104, -6); ctx.closePath(); ctx.lineWidth = 14; ctx.strokeStyle = RED_D; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  rr(-22, 30, 44, 68, [20, 20, 0, 0]); ctx.fillStyle = C.yellow; ctx.fill(); rr(-60, 10, 34, 30, 4); ctx.fillStyle = C.sky; ctx.fill();
  ctx.restore();
}


/** red map pin (graphic): teardrop with a darker rim and a white dot; tip at (x, y). ~150x200 px at s = 1. sc = pop-in */
export function mapPin(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const P = () => { ctx.beginPath(); ctx.moveTo(0, 0); ctx.bezierCurveTo(-30, -50, -70, -80, -70, -125); ctx.arc(0, -125, 70, Math.PI, 0); ctx.bezierCurveTo(70, -80, 30, -50, 0, 0); ctx.closePath(); };
  P(); ctx.lineWidth = 14; ctx.strokeStyle = RED_D; ctx.lineJoin = 'round'; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  circle(0, -125, 28, C.white); ell(-34, -150, 12, 20, C.pinkLight, 0.5);
  ctx.restore();
}


/** next-episode tease (hiccups): white disc, ink ring, pink lungs over a dome-shaped diaphragm muscle.
 *  jolt 0..1 snaps the diaphragm down (the hiccup spasm). ~300 px at s = 1. sc = pop-in */
export function hiccupBadge(x, y, s = 1, sc = 1, jolt = 0) {
  if (sc <= 0) return;
  const j = clamp(jolt);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  lungs(0, -42, 0.5, j * 0.3);
  const dome = (col, w, dy = 0) => { ctx.beginPath(); ctx.moveTo(-118, 74 + dy); ctx.quadraticCurveTo(0, lerp(-46, 34, j) + dy, 118, 74 + dy); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  dome(C.pinkDark, 40); dome(C.pink, 28); dome(C.pinkLight, 8, -6);
  ctx.restore();
  ctx.restore();
}

/** "HIC!" bubble (graphic): white disc with an ink ring and ink text. ~200 px at s = 1. sc = pop-in, a = alpha */
export function hicBubble(x, y, s = 1, sc = 1, a = 1, rot = 0) {
  if (sc <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  circle(0, 0, 100, C.ink); circle(0, 0, 88, C.white);
  ctx.fillStyle = C.ink; ctx.font = '900 70px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('HIC!', 0, 4);
  ctx.restore();
}


// ═════════════════════════ HICCUP SET (2026-11-10 "hiccups that won't stop") ═════════════════════════
const PIG = '#F29AA7', PIG_D = '#E57A8A', PIG_S = '#F7B8C2', BARN = '#B5653F', BARN_D = '#9A5333', ROOF = '#7E3F28',
  GRASS = '#7CC487', GRASS_D = '#5BAE6A', GOLD_D = '#F2B807', SLUSH = '#BFE3F2', SLUSH_D = '#9DCBE0';


/** the diaphragm: thick pink dome muscle under the lungs, in the hero's torso coords (origin = chest centre).
 *  j 0..1 = the spasm (dome snaps down and flattens). hi 0..1 = yellow glow behind it (the "this one" highlight).
 *  Used by man({ xray: true, dia: j, diaHi }) which also shows the lungs. */
export function diaphragm(x, y, s, j = 0, hi = 0) {
  const k = clamp(j);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const dome = (col, w, dy = 0) => { ctx.beginPath(); ctx.moveTo(-158, 150 + dy); ctx.quadraticCurveTo(0, lerp(16, 118, k) + dy, 158, 150 + dy); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke(); };
  if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); dome(C.yellow, 58); ctx.restore(); }
  dome(C.pinkDark, 36); dome(C.pink, 26); dome(C.pinkLight, 7, -6);
  ctx.restore();
}


/** the vocal cords seen from above (macro view, flat): pink throat ring, two pale folds in a V, dark gap between them.
 *  close 0..1 snaps the folds shut (the "hic"). ~520x600 px at s = 1. Origin = centre of the gap */
export function vocalCords(x, y, s, close = 0) {
  const k = clamp(close), sp = lerp(120, 0, k);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  ell(0, 0, 260, 300, C.pinkDark); ell(0, -6, 240, 280, C.pink);
  ell(-120, -170, 50, 26, C.pinkLight, -0.5);
  if (sp > 1) { ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(-sp, 200); ctx.quadraticCurveTo(0, 230, sp, 200); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); }
  for (const sd of [-1, 1]) {
    const bx = sd * sp;
    ctx.beginPath(); ctx.moveTo(0, -214); ctx.lineTo(bx, 204); ctx.lineTo(bx + sd * 62, 196); ctx.lineTo(sd * 46, -196); ctx.closePath();
    ctx.fillStyle = C.gumEdge; ctx.fill();
    ctx.beginPath(); ctx.moveTo(0, -206); ctx.lineTo(bx + sd * 6, 196); ctx.lineTo(bx + sd * 34, 192); ctx.lineTo(sd * 22, -196); ctx.closePath();
    ctx.fillStyle = C.gum; ctx.fill();
    ell(bx + sd * 40, 222, 46, 30, C.pinkLight);
  }
  ctx.restore();
}


/** cartoon farm hog (side view, faces right): pink body, darker shade, snout, curly tail. ~420x270 px at s = 1.
 *  Origin = body centre. o = { rot, kick (0..1 leg wiggle), t, happy (smile), wide (surprised eye) } */
export function hog(x, y, s, { rot = 0, kick = 0, t = 0, happy = 1, wide = false } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round';
  [-100, -50, 50, 100].forEach((lx, i) => {
    ctx.save(); ctx.translate(lx, 60); ctx.rotate(Math.sin(t * 22 + i * 1.7) * 0.35 * kick);
    rr(-17, 0, 34, 80, 14); ctx.fillStyle = PIG_D; ctx.fill(); rr(-17, 62, 34, 18, [0, 0, 12, 12]); ctx.fillStyle = C.pinkDark; ctx.fill(); ctx.restore();
  });
  ctx.beginPath(); ctx.moveTo(-148, -20); ctx.bezierCurveTo(-200, -40, -200, -90, -170, -86); ctx.bezierCurveTo(-140, -82, -160, -48, -186, -56);
  ctx.strokeStyle = PIG_D; ctx.lineWidth = 12; ctx.stroke();
  ell(0, 6, 152, 100, PIG_D); ell(-4, -2, 146, 92, PIG); ell(-60, -54, 50, 16, PIG_S, -0.15);
  for (const [ex, er] of [[104, -0.5], [168, 0.35]]) { ctx.save(); ctx.translate(ex, -104); ctx.rotate(er); ctx.beginPath(); ctx.moveTo(-24, 14); ctx.lineTo(0, -38); ctx.lineTo(24, 14); ctx.closePath(); ctx.fillStyle = PIG_D; ctx.fill(); ctx.restore(); }
  circle(140, -40, 80, PIG_D); circle(136, -44, 76, PIG);
  ell(212, -30, 34, 30, PIG_D); ell(210, -32, 30, 26, PIG_S);
  ell(202, -32, 6, 10, C.pinkDark); ell(222, -32, 6, 10, C.pinkDark);
  if (wide) { circle(150, -64, 16, C.white); circle(152, -62, 9, C.ink); } else { circle(152, -64, 10, C.ink); circle(155, -67, 3.5, C.white); }
  ctx.beginPath(); if (happy) { ctx.moveTo(150, 4); ctx.quadraticCurveTo(170, 18, 190, 6); } else ell(170, 10, 9, 12, C.mouth);
  ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();
}


/** (I) a simple old-timey farm (Nebraska, 1922): pale sky, two clouds, a wooden barn on the right, a fence, green field
 *  from y ≈ ground. Keep people/hogs standing on y ≈ ground + 40 */
export function farmBg(t = 0, ground = 1080) {
  fillAll(C.sky);
  for (const [cx, cy, k] of [[230, 300, 1], [640, 210, 0.8]]) { const dx = Math.sin(t * 0.3 + cx) * 12; ell(cx + dx, cy, 90 * k, 34 * k, C.white); ell(cx + dx + 50 * k, cy - 22 * k, 60 * k, 38 * k, C.white); }
  // barn
  rr(700, 640, 330, ground - 620, 6); ctx.fillStyle = BARN; ctx.fill(); rr(960, 640, 70, ground - 620, [0, 6, 0, 0]); ctx.fillStyle = BARN_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(670, 660); ctx.lineTo(730, 520); ctx.lineTo(865, 450); ctx.lineTo(1000, 520); ctx.lineTo(1060, 660); ctx.closePath(); ctx.fillStyle = ROOF; ctx.fill();
  rr(800, 820, 130, ground - 800, 4); ctx.fillStyle = BARN_D; ctx.fill();
  line([[808, 828], [922, ground - 8]], C.gum, 10); line([[922, 828], [808, ground - 8]], C.gum, 10);
  rr(830, 600, 70, 60, 6); ctx.fillStyle = C.gum; ctx.fill(); rr(842, 612, 46, 36, 4); ctx.fillStyle = ROOF; ctx.fill();
  // field
  ctx.fillStyle = GRASS; ctx.beginPath(); ctx.moveTo(-300, ground - 40); ctx.quadraticCurveTo(540, ground - 90, W + 300, ground - 30); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  ctx.fillStyle = GRASS_D; ctx.fillRect(-300, ground + 160, W + 600, 900);
  // fence (left)
  for (let fx = -60; fx <= 600; fx += 110) { rr(fx - 13, ground - 210, 26, 190, 8); ctx.fillStyle = BARN_D; ctx.fill(); }
  for (const fy of [ground - 180, ground - 100]) { rr(-300, fy, 900, 22, 8); ctx.fillStyle = BARN; ctx.fill(); }
}


/** Charles Osborne (the true story): the man() figure as a 1920s farmer: rust shirt, denim overalls, flat cap, mustache.
 *  old: true = grey hair + mustache (1990). sit: true = sitting on the ground (after the fall). Same options as man() */
export function farmer(o) {
  man({ shirtCol: C.pot, shirtShade: BARN_D, overalls: true, cap: true, stache: true, ...(o.old ? { hairCol: '#B9B2A6' } : {}), ...o });
}
/** both hands in front of the chest at belly height (carrying something big): use for arm + armL */
ARM.carry = { e: [200, 10], h: [96, -10] };


/** two interlocked gold wedding rings (flat yellow, darker rim, a tiny white gem). ~330x220 px at s = 1. sc = pop-in */
export function weddingRings(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const ring = (cx, cy, a0 = 0, a1 = TAU) => { for (const [w, c] of [[34, GOLD_D], [22, C.yellow]]) { ctx.beginPath(); ctx.arc(cx, cy, 82, a0, a1); ctx.strokeStyle = c; ctx.lineWidth = w; ctx.stroke(); } };
  ring(-58, 10); ring(58, 10); ring(-58, 10, -0.5, 0.5);
  ctx.beginPath(); ctx.moveTo(-58, -100); ctx.lineTo(-34, -124); ctx.lineTo(-58, -146); ctx.lineTo(-82, -124); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = SLUSH_D; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); ctx.arc(-58, 10, 92, 3.6, 4.2); ctx.strokeStyle = C.white; ctx.globalAlpha = 0.7; ctx.lineWidth = 7; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.restore();
}


/** hiccup-rate dial (stopwatch look): big text in the middle, a small unit word under it, a red dot running round the rim
 *  at angle ang (rad). ~560 px wide at s = 1 (crown top -330). text/unit can be '' (shown on their spoken word). sc = pop-in */
export function hicMeter(x, y, s = 1, text = '', unit = '', sc = 1, ang = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-40, -330, 80, 60, 14); ctx.fillStyle = C.watch; ctx.fill();
  ctx.save(); ctx.rotate(0.75); rr(-22, -300, 44, 46, 10); ctx.fill(); ctx.restore();
  circle(0, 0, 280, C.watch); circle(0, 0, 240, C.white);
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * Math.PI / 6); rr(-6, -232, 12, i % 3 === 0 ? 40 : 24, 6); ctx.fillStyle = C.watch; ctx.fill(); ctx.restore(); }
  circle(Math.sin(ang) * 196, -Math.cos(ang) * 196, 20, C.red);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (text) { ctx.font = '900 130px Inter'; const tw = ctx.measureText(text).width; if (tw > 330) ctx.font = `900 ${Math.floor(130 * 330 / tw)}px Inter`; ctx.fillText(text, 0, unit ? -24 : 0); }
  if (unit) { ctx.font = '900 54px Inter'; ctx.letterSpacing = '4px'; ctx.fillText(unit, 4, 76); ctx.letterSpacing = '0px'; }
  ctx.restore();
}


/** a six-armed snowflake (flat strokes). r = arm length */
export function snowflake(x, y, r, col = C.white, w = 10, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.lineCap = 'round';
  for (let i = 0; i < 6; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 3); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, -r);
    for (const k of [0.45, 0.72]) { ctx.moveTo(0, -r * k); ctx.lineTo(-r * 0.24, -r * k - r * 0.2); ctx.moveTo(0, -r * k); ctx.lineTo(r * 0.24, -r * k - r * 0.2); }
    ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** "frost" badge: white disc, ink ring, a pale-blue snowflake turning slowly. ~200 px at s = 1. sc = pop-in */
export function frostBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 100, C.ink); circle(0, 0, 88, C.white);
  snowflake(0, 0, 62, SLUSH_D, 14, t * 0.4); snowflake(0, 0, 62, C.sky, 7, t * 0.4);
  ctx.restore();
}

/** next-episode tease (brain freeze): the flat brain() with a snowy cap and icicles. frost 0..1 grows the snow,
 *  melt 0..1 shrinks it and lets drops fall (the "thaw"); t = film time. ~540x560 px at s = 1 */
export function frostBrain(x, y, s, { t = 0, frost = 1, melt = 0 } = {}) {
  brain(x, y, s, { t });
  const f = clamp(frost) * (1 - 0.75 * clamp(melt));
  if (f <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const [cx, cy, rx, ry] of [[-170, -96, 70, 26], [-92, -216, 82, 30], [40, -242, 86, 30], [160, -150, 74, 28]]) ell(cx, cy, Math.max(0, rx * f), Math.max(0, ry * f), C.white);
  for (const [ix, iy, l] of [[-150, -74, 50], [-70, -192, 60], [60, -218, 54], [176, -128, 46]]) {
    ctx.beginPath(); ctx.moveTo(ix - 18 * f, iy); ctx.lineTo(ix, iy + l * f); ctx.lineTo(ix + 18 * f, iy); ctx.closePath(); ctx.fillStyle = SLUSH; ctx.fill();
  }
  ctx.restore();
  if (melt > 0) for (let i = 0; i < 3; i++) {
    const ph = (melt * 1.8 + i / 3) % 1, a = Math.sin(ph * Math.PI) * clamp(melt * 4);
    drop(x + [-70, 60, 176][i] * s, y + ([-192, -218, -128][i] + 60 + ph * 140) * s, 0.9, 0, a);
  }
}

/** slushie cup: white cup with red stripes, a pale-blue slush dome with ice chunks and a red straw. ~340x620 px at s = 1
 *  (straw top ≈ -380, cup bottom +250). sc = pop-in, t = film time (sparkles) */
export function slushCup(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  line([[30, -120], [96, -380]], RED_D, 30); line([[30, -120], [96, -380]], C.red, 20);
  ell(0, -130, 176, 108, SLUSH_D); ell(-6, -138, 168, 98, SLUSH);
  for (const [cx, cy, r] of [[-80, -170, 26], [10, -200, 22], [80, -150, 24], [-20, -130, 18]]) { rr(cx - r, cy - r * 0.8, r * 2, r * 1.6, 8); ctx.fillStyle = C.white; ctx.fill(); }
  const cup = () => { ctx.beginPath(); ctx.moveTo(-160, -110); ctx.lineTo(160, -110); ctx.lineTo(118, 250); ctx.quadraticCurveTo(0, 268, -118, 250); ctx.closePath(); };
  cup(); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); cup(); ctx.clip();
  for (const sx of [-120, -20, 80]) { ctx.beginPath(); ctx.moveTo(sx, -120); ctx.lineTo(sx + 40, -120); ctx.lineTo(sx + 10, 280); ctx.lineTo(sx - 30, 280); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); }
  ctx.fillStyle = C.gumEdge; ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(100, -120); ctx.lineTo(200, -120); ctx.lineTo(200, 280); ctx.lineTo(70, 280); ctx.closePath(); ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  rr(-172, -124, 344, 30, 15); ctx.fillStyle = C.gumEdge; ctx.fill();
  for (let i = 0; i < 3; i++) { const ph = (t * 0.9 + i / 3) % 1; ctx.save(); ctx.globalAlpha = Math.sin(ph * Math.PI); snowflake([-190, 190, -150][i], [-260, -60, 40][i] - ph * 40, 22, SLUSH_D, 7); ctx.restore(); }
  ctx.restore();
}


// ═════════════════════════ BRAIN FREEZE SET (2026-11-10 "brain freeze") ═════════════════════════
const CONE = '#E3A857', CONE_D = '#C98B3F', CAT = '#E0956B', CAT_D = '#C8734A', CREAM = '#F7F4EE', SKIN_HI = '#F2CDB5';


/** ice-cream cone (waffle cone + one pink scoop). Origin = the GRIP point on the cone (so it sits in a hand);
 *  scoop centre at (0, -120), cone tip at (0, +120). rot turns it round the grip. bite 0..1 takes a round bite out of the scoop.
 *  ~150x330 px at s = 1 */
export function iceCone(x, y, s = 1, rot = 0, bite = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-62, -70); ctx.lineTo(62, -70); ctx.lineTo(6, 120); ctx.quadraticCurveTo(0, 130, -6, 120); ctx.closePath(); ctx.fillStyle = CONE; ctx.fill();
  ctx.save(); ctx.clip(); ctx.strokeStyle = CONE_D; ctx.lineWidth = 7;
  for (let k = -3; k <= 3; k++) { ctx.beginPath(); ctx.moveTo(-90 + k * 40, -80); ctx.lineTo(60 + k * 40, 140); ctx.moveTo(90 + k * 40, -80); ctx.lineTo(-60 + k * 40, 140); ctx.stroke(); }
  ctx.restore();
  ctx.save();
  if (bite > 0) { ctx.beginPath(); ctx.rect(-200, -300, 400, 400); ctx.arc(-40, -170, Math.max(0, 46 * clamp(bite)), 0, TAU, true); ctx.clip('evenodd'); }
  circle(0, -120, 74, C.pinkDark); circle(-4, -126, 68, C.pinkLight);
  for (const [dx, r] of [[-52, 22], [-14, 26], [26, 22], [56, 18]]) circle(dx, -72, r, C.pinkLight);
  ell(16, -60, 9, 18, C.pinkLight); ell(-34, -152, 20, 11, C.white + 'AA', -0.5);
  ctx.restore();
  rr(-68, -82, 136, 24, 12); ctx.fillStyle = CONE_D; ctx.fill();
  ctx.restore();
}


/** a spoon (side view) holding a pink scoop: bowl at the origin, handle off to the right. a = scoop alpha (0 = empty spoon) */
export function scoopSpoon(x, y, s = 1, scoop = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[40, 4], [420, -30]], C.gumEdge, 26); line([[40, 0], [420, -34]], C.gum, 16);
  ell(0, 10, 62, 26, C.gumEdge); ell(0, 6, 56, 20, C.gum);
  if (scoop > 0) { ctx.globalAlpha = clamp(scoop); circle(0, -22, 46, C.pinkDark); circle(-3, -26, 41, C.pinkLight); ell(-16, -42, 12, 7, C.white + 'AA', -0.5); }
  ctx.restore();
}


/** SIDE CUTAWAY of the hero's head (facing right): skin profile, hair, a cut through the skull showing the brain,
 *  the open mouth with the palate (roof of the mouth, pink band), tongue and throat. Origin ≈ middle of the face/jaw.
 *  ~670x830 px at s = 1 (head top ≈ -400, the shirt runs off the bottom). Points: HC.* (local) / hcPt(x, y, s, key).
 *  o = { chill 0..1 (palate turns icy blue + icicles), tongue 0..1 (tongue rises and presses the palate),
 *        eyes 'n' | 'squeeze' | 'closed' | 'wide', brow 0..1, brainHi 0..1 (yellow ring round the brain), scoop [x, y, a]
 *        (ice cream lump in the mouth, local coords), t } */
export const HC = { palate: [175, 8], forehead: [246, -205], brain: [-20, -205], lips: [292, 58], tongue: [180, 80], neck: [10, 330],
  nerve: [[248, -40], [180, -58], [110, -78], [44, -100], [8, -118]], nerveF: [[238, -200], [160, -165], [80, -132], [8, -118]] };

export const hcPt = (x, y, s, k) => [x + HC[k][0] * s, y + HC[k][1] * s];

export const hcPath = (x, y, s, k) => HC[k].map(([px, py]) => [x + px * s, y + py * s]);

function headCutPath() {
  ctx.beginPath(); ctx.moveTo(-110, 440); ctx.lineTo(-125, 210);
  ctx.bezierCurveTo(-300, 150, -330, -110, -255, -260); ctx.bezierCurveTo(-170, -420, 130, -440, 225, -300);
  ctx.bezierCurveTo(268, -235, 272, -175, 262, -130); ctx.quadraticCurveTo(268, -100, 280, -80); ctx.lineTo(335, -10);
  ctx.quadraticCurveTo(330, 8, 284, 8); ctx.quadraticCurveTo(302, 20, 298, 38); ctx.lineTo(286, 42); ctx.lineTo(288, 74);
  ctx.quadraticCurveTo(304, 84, 292, 104); ctx.quadraticCurveTo(306, 170, 270, 196); ctx.quadraticCurveTo(170, 222, 95, 232);
  ctx.lineTo(80, 440); ctx.closePath();
}

export function headCut(x, y, s, o = {}) {
  const chill = clamp(o.chill || 0), up = clamp(o.tongue || 0), t = o.t || 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // shirt + shoulders (run off the bottom of the frame)
  ctx.beginPath(); ctx.ellipse(-20, 520, 300, 120, 0, Math.PI, TAU); ctx.lineTo(280, 1100); ctx.lineTo(-320, 1100); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.beginPath(); ctx.ellipse(-20, 520, 300, 120, 0, Math.PI * 1.55, TAU); ctx.lineTo(280, 1100); ctx.lineTo(160, 1100); ctx.closePath(); ctx.fillStyle = C.shirtShade; ctx.fill();
  headCutPath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); headCutPath(); ctx.clip();
  ell(-110, -290, 300, 170, C.hair, -0.25); ell(-280, -60, 80, 190, C.hair, 0.1);
  ctx.beginPath(); ctx.moveTo(-150, -380); ctx.quadraticCurveTo(-20, -420, 120, -380); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 12; ctx.stroke();
  ctx.restore();
  // the cut: skull bone rim + cavity, brain inside
  ell(-15, -212, 240, 165, C.gum); ell(-15, -212, 224, 150, C.skinShade);
  brain(-20, -205, 0.56, { t });
  if (o.brainHi > 0) { ctx.save(); ctx.globalAlpha = clamp(o.brainHi); ctx.beginPath(); ctx.ellipse(-15, -212, 250, 175, 0, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  // mouth cavity + throat
  ctx.beginPath(); ctx.moveTo(287, 40); ctx.lineTo(250, 30); ctx.quadraticCurveTo(140, 16, 80, 30); ctx.quadraticCurveTo(52, 50, 58, 110);
  ctx.lineTo(62, 440); ctx.lineTo(112, 440); ctx.lineTo(116, 160); ctx.quadraticCurveTo(160, 128, 250, 112); ctx.lineTo(289, 76); ctx.closePath();
  ctx.fillStyle = C.mouth; ctx.fill();
  rr(244, 22, 22, 24, 6); ctx.fillStyle = C.white; ctx.fill(); rr(242, 92, 22, 22, 6); ctx.fill();
  // tongue (rises with up; at 1 it presses the palate)
  const top = lerp(84, 30, up);
  ctx.beginPath(); ctx.moveTo(108, 156); ctx.quadraticCurveTo(104, top + 14, 172, top); ctx.quadraticCurveTo(236, top + 4, 268, lerp(98, 70, up));
  ctx.lineTo(262, 116); ctx.quadraticCurveTo(180, 134, 108, 156); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(140, top + 18); ctx.quadraticCurveTo(180, top + 8, 222, top + 14); ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 9; ctx.stroke();
  if (o.scoop && o.scoop[2] > 0) { ctx.save(); ctx.globalAlpha = clamp(o.scoop[2]); circle(o.scoop[0], o.scoop[1], 34, C.pinkDark); circle(o.scoop[0] - 2, o.scoop[1] - 3, 30, C.pinkLight); ctx.restore(); }
  // palate: pink band, icy blue overlay with chill, icicles
  const PAL = [[262, 22], [205, 8], [140, 4], [88, 16]];
  line(PAL, C.pinkDark, 38); line(PAL, C.pink, 28);
  if (chill > 0) {
    ctx.save(); ctx.globalAlpha = chill; line(PAL, SLUSH_D, 38); line(PAL, C.sky, 28); ctx.restore();
    for (const [ix, iy, l] of [[232, 26, 30], [190, 20, 38], [148, 18, 30], [110, 24, 26]]) {
      const L2 = l * chill * (1 - up * 0.6);
      if (L2 <= 1) continue;
      ctx.beginPath(); ctx.moveTo(ix - 10, iy); ctx.lineTo(ix, iy + L2); ctx.lineTo(ix + 10, iy); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
    }
  }
  // face: profile eye, brow, cheek
  ctx.globalAlpha = 0.3; ell(222, -40, 26, 16, C.pink); ctx.globalAlpha = 1;
  const br = (o.brow || 0) * 14, ey = o.eyes || 'n';
  if (ey === 'squeeze') { ctx.beginPath(); ctx.moveTo(240, -136); ctx.lineTo(214, -122); ctx.lineTo(240, -108); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); }
  else if (ey === 'closed') { ctx.beginPath(); ctx.arc(226, -126, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  else if (ey === 'wide') { ell(226, -122, 18, 22, C.white); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(232, -120, 10, C.ink); circle(235, -125, 3.5, C.white); }
  else { ell(228, -122, 11, 14, C.ink); circle(232, -127, 4, C.white); }
  ctx.beginPath(); ctx.moveTo(200, -158 - br + (ey === 'squeeze' ? 8 : 0)); ctx.quadraticCurveTo(226, -170 - br, 250, -162 - br); ctx.strokeStyle = C.hair; ctx.lineWidth = 11; ctx.stroke();
  ctx.restore();
}


/** blood vessel close-up: a horizontal tube right across the frame (no visible ends) at height y, inner radius r.
 *  Red blood cells drift along it (flow = speed, 0 = still). warm 0..1 tints the wall lighter */
export function vessel(y, r, t = 0, flow = 1) {
  const R = Math.max(10, r);
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, y - R - 30, W + 600, 2 * R + 60);
  ctx.fillStyle = C.pink; ctx.fillRect(-300, y - R - 18, W + 600, 2 * R + 36);
  ctx.fillStyle = BLOOD; ctx.fillRect(-300, y - R, W + 600, 2 * R);
  ctx.save(); ctx.beginPath(); ctx.rect(-300, y - R, W + 600, 2 * R); ctx.clip();
  const k = Math.min(1, R / 120);
  for (let i = 0; i < 14; i++) {
    const cx = ((rnd(i + 3) * (W + 400) + t * flow * (180 + rnd(i) * 80)) % (W + 400)) - 200, cy = y + (rnd(i + 20) - 0.5) * 1.5 * R;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(rnd(i + 40) * 2 - 1); ell(0, 0, 50 * k, 34 * k, RBC_D); ell(0, 0, 44 * k, 28 * k, RBC); ell(0, 0, 20 * k, 12 * k, RBC_D); ctx.restore();
  }
  ctx.restore();
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-300, y - R - 16, W + 600, 8);
}


/** cartoon brain character: brain() with big eyes, a smirk and a little pink arm that points along ang (radians).
 *  point 0..1 = arm reach. ~560 px wide at s = 1. look -1..1 moves the pupils */
export function brainBuddy(x, y, s, { t = 0, point = 0, ang = Math.PI, look = -1, mouth = 'smirk', eyes = 'n', wob = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  if (point > 0) {
    const p0 = [Math.cos(ang) * 150, -20 + Math.sin(ang) * 150], L2 = 90 + 170 * clamp(point);
    const p1 = [p0[0] + Math.cos(ang) * L2, p0[1] + Math.sin(ang) * L2];
    line([p0, p1], C.pinkDark, 34); line([p0, p1], C.pink, 22);
    ctx.save(); ctx.translate(p1[0], p1[1]); ctx.rotate(ang); circle(0, 0, 32, C.pinkDark); circle(0, 0, 25, C.pink);
    rr(10, -12, 70, 24, 12); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(14, -7, 62, 14, 7); ctx.fillStyle = C.pink; ctx.fill(); ctx.restore();
  }
  brain(0, 0, 1, { t, wob });
  for (const ex of [-80, 40]) {
    ell(ex, -40, 40, 46, C.ink); ell(ex, -40, 33, 39, C.white);
    if (eyes === 'spiral') { ctx.beginPath(); for (let k = 0; k <= 36; k++) { const an = k * 0.5 + t * 7, r = 1 + k * 0.75; const px = ex + Math.cos(an) * r, py = -40 + Math.sin(an) * r; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
    else { circle(ex + look * 12, -36, 17, C.ink); circle(ex + look * 12 + 6, -43, 6, C.white); }
  }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 12;
  ctx.beginPath(); ctx.moveTo(-118, -104); ctx.quadraticCurveTo(-82, -122, -48, -106); ctx.moveTo(10, -112); ctx.quadraticCurveTo(46, -128, 80, -100); ctx.stroke();
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 11; ctx.beginPath();
  if (mouth === 'smirk') { ctx.moveTo(-60, 42); ctx.quadraticCurveTo(-10, 66, 30, 30); }
  else if (mouth === 'wavy') { for (let k = 0; k <= 10; k++) { const px = -62 + k * 9, py = 46 + Math.sin(k * 1.5 + t * 8) * 8; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }   // confused
  else { ctx.moveTo(-50, 36); ctx.quadraticCurveTo(-10, 70, 30, 36); }
  ctx.stroke();
  ctx.restore();
}


/** pain zap: short red zigzag strokes (ink edged) radiating from a point, flickering. sc = pop-in, t = film time */
export function painZap(x, y, s = 1, sc = 1, t = 0, angs = [-2.5, -1.57, -0.64, 0.3, 2.85]) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  angs.forEach((an, i) => {
    const w = 1 + 0.12 * Math.sin(t * 22 + i * 2);
    ctx.save(); ctx.rotate(an + Math.PI / 2); ctx.scale(w, w);
    const P = [[0, -40], [-14, -62], [12, -82], [-6, -104]];
    line(P, C.ink, 20); line(P, C.red, 11); ctx.restore();
  });
  circle(0, 0, 20, C.ink); circle(0, 0, 13, C.red);
  ctx.restore();
}


/** round skin patch close-up (lens): ink ring, skin, little hairs. bumps 0..1 raises goosebumps and stands the hairs up
 *  (stand 0..1, if given, stands the hairs on its own clock).
 *  r = lens radius px, sc = pop-in, t = film time (a slight shiver while raised) */
export function skinPatch(x, y, r, { bumps = 0, stand = null, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  const b = clamp(bumps), sd0 = stand == null ? null : clamp(stand);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 16, C.ink); circle(0, 0, r, C.skin);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  const g = r / 3.1, k = r / 200;
  for (let row = -4; row <= 4; row++) for (let col = -4; col <= 4; col++) {
    const px = (col + (row % 2 ? 0.5 : 0)) * g, py = row * g * 0.88;
    if (Math.hypot(px, py) > r + 20) continue;
    const jit = Math.sin(t * 30 + row * 3 + col) * 1.5 * b, bb = clamp(b * 1.3 - rnd(row * 9 + col + 50) * 0.3);
    if (bb > 0) { circle(px + 3, py + 5, 22 * k * bb + 4 * k, C.skinShade); circle(px, py, 20 * k * bb + 2 * k, C.skin); ctx.save(); ctx.globalAlpha = 0.6; ell(px - 7 * k, py - 8 * k, 8 * k * bb, 5 * k * bb, SKIN_HI, -0.5); ctx.restore(); }
    const hs = sd0 == null ? bb : clamp(sd0 * 1.3 - rnd(row * 9 + col + 50) * 0.3);
    const an = lerp(1.15, 0.15, hs) * (rnd(row * 5 + col) > 0.5 ? 1 : -1), len = lerp(30, 46, hs) * k;
    line([[px + jit, py], [px + jit + Math.sin(an) * len, py - Math.cos(an) * len]], C.hair, 6 * k);
  }
  ctx.restore();
  ctx.restore();
}


/** cute cartoon cat sitting (front view, orange). puff 0..1 = fur puffs up (spiky outline, bushy tail, big eyes, tiny "o"
 *  hiss mouth). ~320x420 px at s = 1, origin = body centre (paws at +160, ear tips at -265). sc = pop-in, t = film time */
export function cat(x, y, s = 1, { puff = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  const p = clamp(puff);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const spiky = (cx, cy, rx, ry, n, d, col) => {
    ctx.beginPath();
    for (let i = 0; i <= n * 2; i++) { const an = i / (n * 2) * TAU, k = i % 2 ? 1 : 1 + d / Math.max(rx, 1); const px = cx + Math.cos(an) * rx * k, py = cy + Math.sin(an) * ry * k; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  };
  // tail (bushy when puffed)
  const TL = [[90, 120], [170, 80], [190, -10], [160, -90]];
  if (p > 0) for (let i = 0; i < 14; i++) { const u = i / 13, a = TL[Math.min(3, Math.floor(u * 3))], b2 = TL[Math.min(3, Math.floor(u * 3) + 1)], f = u * 3 - Math.floor(u * 3);
    const px = lerp(a[0], b2[0], f), py = lerp(a[1], b2[1], f); spiky(px, py, 14 + 26 * p, 14 + 26 * p, 6, 14 * p, CAT_D); }
  line(TL, CAT_D, 40 + 26 * p); line(TL, CAT, 28 + 20 * p);
  // body
  if (p > 0) spiky(0, 40, 118 + 22 * p, 128 + 20 * p, 16, 30 * p, CAT_D);
  ell(0, 40, 114 + 8 * p, 124 + 6 * p, CAT); ell(0, 74, 62, 82, CREAM);
  for (const sd of [-1, 1]) { ell(sd * 46, 160, 36, 20, CREAM); ell(sd * 46, 164, 36, 14, C.gumEdge); ell(sd * 46, 158, 34, 16, CREAM); }
  // head
  if (p > 0) spiky(0, -122, 104 + 10 * p, 96 + 10 * p, 14, 22 * p, CAT_D);
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * 30, -196); ctx.lineTo(sd * (86 + 8 * p), -262 - 6 * p); ctx.lineTo(sd * 96, -150); ctx.closePath(); ctx.fillStyle = CAT; ctx.fill();
    ctx.beginPath(); ctx.moveTo(sd * 48, -192); ctx.lineTo(sd * (82 + 6 * p), -238 - 6 * p); ctx.lineTo(sd * 86, -164); ctx.closePath(); ctx.fillStyle = C.pinkLight; ctx.fill();
  }
  ell(0, -122, 100, 92, CAT);
  for (const dx of [-26, 0, 26]) line([[dx, -206], [dx, -180]], CAT_D, 10);
  ell(0, -86, 52, 34, CREAM);
  // eyes (bigger + rounder when puffed)
  const er = 22 + 8 * p;
  for (const sd of [-1, 1]) { ell(sd * 40, -132, er, er * 1.1, C.ink); ell(sd * 40, -132, er - 5, er * 1.1 - 5, C.white); circle(sd * 40, -128, (er - 5) * 0.62, C.ink); circle(sd * 40 + 6, -138, 5, C.white); }
  ctx.beginPath(); ctx.moveTo(-10, -100); ctx.lineTo(10, -100); ctx.lineTo(0, -88); ctx.closePath(); ctx.fillStyle = C.pinkDark; ctx.fill();
  if (p > 0.3) { ell(0, -68, 13, 15 * p, C.mouth); rr(-9, -80, 6, 9, 3); ctx.fillStyle = C.white; ctx.fill(); rr(3, -80, 6, 9, 3); ctx.fill(); }
  else { ctx.beginPath(); ctx.moveTo(-18, -78); ctx.quadraticCurveTo(-9, -68, 0, -80); ctx.quadraticCurveTo(9, -68, 18, -78); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  for (const sd of [-1, 1]) for (const dy of [-8, 6]) { ctx.beginPath(); ctx.moveTo(sd * 50, -90 + dy); ctx.lineTo(sd * (110 + 14 * p), -96 + dy * 2); ctx.stroke(); }
  ctx.restore();
}

// ═════════════════════════ GOOSEBUMPS SET (2026-11-10-body-5) ═════════════════════════
/** right forearm held up across the chest (looking at your own arm) */
ARM.look = { e: [205, 30], h: [30, -60] };

const MOUSE = '#F2EFE8', MOUSE_D = '#D6D0C4', BEDDING = '#E9D9A8', BEDDING_D = '#D2BD82', AIR = '#DCEFF7', DERMIS = '#F2CDB5';


/** cartoon toggle switch (the fight-or-flight switch): white plate, ink edge, ON/OFF labels, a lever with a red knob.
 *  on 0..1 flips the lever from OFF (down) to ON (up), ON label turns red. ~340x500 px at s = 1. sc = pop-in */
export function toggleSwitch(x, y, s = 1, { on = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  const o = clamp(on);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-170, -250, 340, 500, 60); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(96, -238, 62, 476, [0, 50, 50, 0]); ctx.fillStyle = C.gum; ctx.fill();
  for (const [sx, sy] of [[-118, -198], [118, 198]]) { circle(sx, sy, 14, STEEL_D); line([[sx - 8, sy], [sx + 8, sy]], C.white, 4); }
  ctx.font = '900 54px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.letterSpacing = '2px';
  ctx.fillStyle = o > 0.5 ? C.red : C.ink; ctx.globalAlpha = o > 0.5 ? 1 : 0.45; ctx.fillText('ON', 0, -196);
  ctx.fillStyle = C.ink; ctx.globalAlpha = o > 0.5 ? 0.45 : 1; ctx.fillText('OFF', 0, 200); ctx.globalAlpha = 1; ctx.letterSpacing = '0px';
  rr(-46, -132, 92, 264, 46); ctx.fillStyle = C.ink; ctx.fill();
  ell(0, 0, 44, 20, STEEL_D);
  const ty = 112 * Math.cos(Math.PI * o), kr = 50 + 16 * Math.sin(Math.PI * o);
  line([[0, 0], [0, ty]], C.ink, 40); line([[0, 0], [0, ty]], STEEL, 26);
  circle(0, ty, kr + 8, C.ink); circle(0, ty, kr, C.red); ell(-kr * 0.3, ty - kr * 0.35, kr * 0.32, kr * 0.18, C.pinkLight, -0.5);
  ctx.restore();
}


/** spooky-but-cute "BOO!" sign: wooden board on a stick with a little white ghost peeking over it. ~360x420 px at s = 1,
 *  origin = board centre. sc = pop-in, t = film time (gentle wobble) */
export function booSign(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.rotate(Math.sin(t * 3) * 0.05);
  // ghost behind the board (top right)
  ctx.save(); ctx.translate(110, -120); ctx.rotate(0.15 + Math.sin(t * 4) * 0.06);
  ctx.beginPath(); ctx.arc(0, -10, 64, Math.PI, TAU); ctx.lineTo(64, 70); ctx.lineTo(-64, 70); ctx.closePath();
  ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.white; ctx.fill();
  ell(-22, -14, 9, 13, C.ink); ell(22, -14, 9, 13, C.ink); ell(0, 18, 10, 13, C.ink);
  ctx.globalAlpha = 0.35; ell(-38, 6, 10, 6, C.pink); ell(38, 6, 10, 6, C.pink); ctx.restore();
  rr(-16, 60, 32, 220, 10); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-180, -95, 360, 180, 26); ctx.fillStyle = WOOD; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-170, 45, 340, 30, [0, 0, 20, 20]); ctx.fillStyle = WOOD_D; ctx.fill();
  ctx.font = '900 112px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  ctx.lineWidth = 20; ctx.strokeStyle = C.ink; ctx.strokeText('BOO!', 0, -4); ctx.fillStyle = C.white; ctx.fillText('BOO!', 0, -4);
  ctx.restore();
}


/** skin cutaway lens with ONE hair in its follicle and the tiny muscle at its base (arrector pili), side view.
 *  r = lens radius px. o = { pull 0..1 (muscle squeezes: hair stands up, a bump rises), t, sc (pop-in),
 *  cells 0..1 (stem cells at the bulge fade in), awake 0..1 (they open their eyes), newHair 0..1 (a new hair grows up
 *  out of the bulb), nerve 0..1 (a nerve draws in from the lower right to the bulge), blip (-1 or 0..1 signal along it),
 *  hi 0..1 (yellow ring round the muscle) }. Returns key points in screen px (for tags): open, tip, muscle, cells, newTip, bulb */
export function follicleLens(x, y, r, o = {}) {
  const { pull = 0, t = 0, sc = 1, cells = 0, awake = 0, newHair = 0, nerve: nv = 0, blip = -1, hi = 0 } = o;
  const k = r / 400, p = clamp(pull);
  const a = lerp(0.62, 0.12, p), ah = lerp(1.05, 0.1, p), y0 = -150, P0 = [-40, y0 - 44 * p];
  const d = [-Math.sin(a), Math.cos(a)], n = [Math.cos(a), Math.sin(a)], FL = 330;
  const along = (u, w = 0) => [P0[0] + d[0] * u + n[0] * w, P0[1] + d[1] * u + n[1] * w];
  const shiv = p > 0.5 ? Math.sin(t * 34) * 0.02 * p : 0, uh = [Math.sin(ah + shiv), -Math.cos(ah + shiv)];
  const tip = [P0[0] + uh[0] * 250, P0[1] + uh[1] * 250];
  const A = along(190, 30), B = [210, y0 + 80], M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
  const CELLS = [along(222, 84), along(305, 80), along(262, -84)];
  const E = along(268, 140);
  const NP = [[460, 250], [300, 230], [190, 175], [E[0] + 40, E[1] + 10], E];
  const G = ([px, py]) => [x + px * k, y + py * k];
  const pts = { open: G(P0), tip: G(tip), muscle: G(M), cells: CELLS.map(G), bulb: G(along(FL)), newTip: G(along(FL - clamp(newHair) * (FL + 150), 26)) };
  if (sc <= 0) return pts;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 16, C.ink);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.scale(k, k);
  ctx.fillStyle = AIR; ctx.fillRect(-450, -450, 900, 900);
  const surf = (dy) => { ctx.beginPath(); ctx.moveTo(-440, 460);
    for (let sx = -440; sx <= 440; sx += 10) ctx.lineTo(sx, y0 + dy - 44 * p * Math.exp(-Math.pow((sx - P0[0]) / 120, 2)));
    ctx.lineTo(440, 460); ctx.closePath(); };
  surf(0); ctx.fillStyle = C.skin; ctx.fill();
  surf(56); ctx.fillStyle = DERMIS; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.6; line([[-440, 300], [-200, 320], [60, 300], [440, 330]], C.pinkLight, 26); ctx.restore();
  // the tiny muscle: a striped band from inside the follicle (hidden under the sheath) up to under the skin top
  const A0 = along(190, 0), ang = Math.atan2(B[1] - A0[1], B[0] - A0[0]), len = Math.hypot(B[0] - A0[0], B[1] - A0[1]), th = lerp(26, 50, p);
  line([A0, B], MUSCLE_D, th + 10); line([A0, B], C.pink, th);
  ctx.save(); ctx.translate(A0[0], A0[1]); ctx.rotate(ang); ctx.strokeStyle = MUSCLE_D; ctx.lineWidth = 4;
  for (const u of [0.4, 0.55, 0.7, 0.85]) { ctx.beginPath(); ctx.moveTo(len * u - 6, -th * 0.35); ctx.lineTo(len * u + 6, th * 0.35); ctx.stroke(); }
  ctx.restore();
  // follicle sheath + bulb
  line([P0, along(FL)], C.skinShade, 74); line([along(6), along(FL)], C.skin, 50);
  const bp = along(FL + 8); circle(bp[0], bp[1], 56, C.skinShade); circle(bp[0], bp[1], 40, C.pink);
  // the hair (inside + out)
  line([along(FL - 10), P0, tip], C.hair, 16); line([P0, [lerp(P0[0], tip[0], 0.7), lerp(P0[1], tip[1], 0.7)]], C.hairHi, 5);
  if (newHair > 0) { const nt = along(FL - clamp(newHair) * (FL + 150), 26); line([along(FL - 4, 22), nt], C.hair, 12); circle(nt[0], nt[1], 9, C.hairHi); }
  // stem cells at the bulge
  if (cells > 0) {
    ctx.save(); ctx.globalAlpha = clamp(cells);
    CELLS.forEach(([cx, cy], i) => {
      circle(cx, cy, 44, C.pinkDark); circle(cx, cy, 37, C.pinkLight); ell(cx - 16, cy - 20, 9, 5, C.white, -0.6);
      const aw = clamp(awake * 1.6 - i * 0.3);
      if (aw > 0.5) { for (const sd of [-1, 1]) { ell(cx + sd * 13, cy - 5, 7, 9, C.ink); circle(cx + sd * 13 + 2, cy - 9, 3, C.white); } }
      else { ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(cx + sd * 13, cy - 7, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } }
      ctx.beginPath(); ctx.arc(cx, cy + 10, aw > 0.5 ? 11 : 5, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = C.mouth; ctx.lineWidth = 5; ctx.stroke();
    });
    ctx.restore();
  }
  // the nerve (from the lower right to the bulge)
  if (nv > 0) nerve(NP, blip, nv);
  if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); ctx.beginPath(); ctx.ellipse((A[0] + B[0]) / 2 + 20, (A[1] + B[1]) / 2, Math.max(0, len / 2 + 30), Math.max(0, th / 2 + 45), ang, 0, TAU);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 20; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 11; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  ctx.restore();
  return pts;
}


/** side-view skin lens with a row of hairs: stand 0..1 raises the hairs, bumps 0..1 pops goosebumps round them,
 *  heat 0..1 shows little warm shimmer strokes between the hairs, trap 0..1 tints that warm layer.
 *  r = lens radius px, sc = pop-in, t = film time. Returns { surfY, tipY } in screen px */
export function skinSideLens(x, y, r, { stand = 0, bumps = 0, heat = 0, trap = 0, t = 0, sc = 1 } = {}) {
  const k = r / 400, y0 = 70, HX = [-300, -200, -100, 0, 100, 200, 300];
  const out = { surfY: y + y0 * k, tipY: y + (y0 - 175) * k };
  if (sc <= 0) return out;
  const si = (i) => clamp(stand * 1.35 - rnd(i + 11) * 0.35), bi = (i) => clamp(bumps * 1.35 - rnd(i + 23) * 0.35);
  const sy = (sx) => y0 - HX.reduce((acc, hx, i) => acc + 40 * bi(i) * Math.exp(-Math.pow((sx - hx) / 42, 2)), 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 16, C.ink);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.scale(k, k);
  ctx.fillStyle = AIR; ctx.fillRect(-450, -450, 900, 900);
  if (trap > 0) { ctx.save(); ctx.globalAlpha = 0.28 * clamp(trap); ctx.beginPath(); ctx.moveTo(-440, y0 + 10);
    for (let sx = -440; sx <= 440; sx += 20) ctx.lineTo(sx, y0 - 160 + Math.sin(sx * 0.03 + t * 3) * 8); ctx.lineTo(440, y0 + 10); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  const surf = (dy) => { ctx.beginPath(); ctx.moveTo(-440, 460); for (let sx = -440; sx <= 440; sx += 8) ctx.lineTo(sx, sy(sx) + dy); ctx.lineTo(440, 460); ctx.closePath(); };
  surf(0); ctx.fillStyle = C.skin; ctx.fill(); surf(56); ctx.fillStyle = DERMIS; ctx.fill();
  HX.forEach((hx, i) => {
    const s1 = si(i), an = lerp(1.2, 0.1, s1) + Math.sin(t * 30 + i * 2) * 0.03 * s1, root = [hx, sy(hx)];
    const fa = an * 0.6, fol = [hx - Math.sin(fa) * 130, root[1] + Math.cos(fa) * 130];
    line([root, fol], C.skinShade, 30); circle(fol[0], fol[1], 20, C.skinShade);
    const tip = [hx + Math.sin(an) * 170, root[1] - Math.cos(an) * 170];
    line([fol, root, tip], C.hair, 12);
  });
  if (heat > 0) {
    for (let i = 0; i < 6; i++) {
      const cx = -250 + i * 100, cy = y0 - 70 - (i % 2) * 45 + Math.sin(t * 3 + i) * 6, w = 34;
      ctx.save(); ctx.globalAlpha = clamp(heat * 1.4 - i * 0.08); ctx.beginPath();
      for (let u = 0; u <= 1.001; u += 0.1) { const px = cx - w + u * 2 * w, py = cy + Math.sin(u * TAU * 1.5 + t * 6 + i) * 9; u ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 17; ctx.stroke(); ctx.strokeStyle = i % 2 ? C.red : C.yellow; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
    }
  }
  ctx.restore();
  ctx.restore();
  return out;
}


/** clear lab box (cage) with a steel grid lid and soft bedding. ~640x480 px at s = 1, origin = centre.
 *  frost 0..1 = frosty corners + icicles, snow 0..1 = flakes falling inside, inner(x0) draws the occupant (in screen px,
 *  before the front glass), t = film time */
export function coldBox(x, y, s = 1, { t = 0, frost = 0, snow = 0, inner = null } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-320, -200, 640, 440, 30); ctx.fillStyle = AIR; ctx.fill();
  ctx.save(); rr(-320, -200, 640, 440, 30); ctx.clip();
  ctx.fillStyle = BEDDING; ctx.beginPath(); ctx.moveTo(-330, 250); ctx.lineTo(-330, 160);
  for (let bx = -330; bx <= 330; bx += 40) ctx.quadraticCurveTo(bx + 20, 140 + (bx % 80 ? 6 : -6), bx + 40, 160); ctx.lineTo(330, 250); ctx.closePath(); ctx.fill();
  for (let i = 0; i < 14; i++) ell(-290 + rnd(i + 3) * 580, 180 + rnd(i + 7) * 45, 18, 6, BEDDING_D, rnd(i) * 3);
  ctx.restore();
  ctx.restore();
  if (inner) inner();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.save(); rr(-320, -200, 640, 440, 30); ctx.clip();
  if (snow > 0) for (let i = 0; i < 8; i++) {
    const ph = (t * 0.35 + rnd(i + 31)) % 1, fx = -260 + (i / 7) * 520 + Math.sin(t * 2 + i) * 16, fy = -170 + ph * 340;
    ctx.save(); ctx.globalAlpha = clamp(snow) * Math.sin(ph * Math.PI); snowflake(fx, fy, 18, SLUSH_D, 9, t + i); snowflake(fx, fy, 18, C.white, 4, t + i); ctx.restore();
  }
  ctx.globalAlpha = 0.55; line([[-250, -120], [-170, -170]], C.white, 16); line([[-260, -60], [-130, -160]], C.white, 10); ctx.globalAlpha = 1;
  if (frost > 0) { ctx.save(); ctx.globalAlpha = clamp(frost);
    for (const [fx, fy] of [[-320, -200], [320, -200], [-320, 240], [320, 240]]) { circle(fx, fy, 70, C.white); circle(fx + Math.sign(-fx) * 50, fy, 36, C.white); circle(fx, fy + Math.sign(-fy) * 50, 36, C.white); }
    ctx.restore(); }
  ctx.restore();
  rr(-320, -200, 640, 440, 30); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-340, -236, 680, 56, 20); ctx.fillStyle = STEEL; ctx.fill(); ctx.lineWidth = 10; ctx.stroke();
  for (let gx = -300; gx <= 300; gx += 50) line([[gx, -226], [gx, -190]], STEEL_D, 6);
  if (frost > 0) { ctx.save(); ctx.globalAlpha = clamp(frost);
    for (let i = 0; i < 6; i++) { const ix = -270 + i * 108, L2 = 26 + rnd(i + 5) * 26; ctx.beginPath(); ctx.moveTo(ix - 12, -182); ctx.lineTo(ix + 12, -182); ctx.lineTo(ix, -182 + L2); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = SLUSH_D; ctx.lineWidth = 4; ctx.stroke(); }
    rr(-330, -246, 660, 22, 11); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
  ctx.restore();
}


/** cute white lab mouse sitting, side view, facing right. ~340x230 px at s = 1, origin = body centre (feet at +88).
 *  o = { t, shiver 0..1, eyes 'n' | 'closed' | 'wide', smile (bool), sc (pop-in), flip (face left) } */
export function labMouse(x, y, s = 1, { t = 0, shiver = 0, eyes = 'n', smile = true, sc = 1, flip = false } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x + Math.sin(t * 48) * 4 * shiver, y); ctx.scale(s * sc * (flip ? -1 : 1), s * sc); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-110, 60); ctx.bezierCurveTo(-210, 90, -230, -10, -170, -20); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 9; ctx.stroke();
  ell(0, 10, 128, 92, MOUSE_D); ell(-4, 4, 120, 86, MOUSE);
  for (const fx of [-50, 50]) ell(fx, 88, 26, 12, C.pinkLight);
  circle(88, -66, 66, MOUSE_D); circle(86, -70, 60, MOUSE);
  circle(48, -128, 44, MOUSE_D); circle(48, -128, 30, C.pinkLight);
  ell(150, -56, 34, 28, MOUSE); circle(180, -60, 13, C.pink);
  if (eyes === 'closed') { ctx.beginPath(); ctx.arc(112, -82, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
  else { const er = eyes === 'wide' ? 15 : 11; ell(112, -82, er, er * 1.2, C.ink); circle(115, -88, 4, C.white); }
  ctx.globalAlpha = 0.4; ell(122, -44, 14, 8, C.pink); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 5; ctx.beginPath();
  if (smile) { ctx.moveTo(150, -36); ctx.quadraticCurveTo(162, -26, 172, -38); } else { ctx.moveTo(152, -32); ctx.lineTo(170, -34); } ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 3; for (const dy of [-8, 6]) { ctx.beginPath(); ctx.moveTo(176, -56 + dy); ctx.lineTo(236, -64 + dy * 2); ctx.stroke(); }
  ell(70, 40, 24, 16, MOUSE_D); ell(110, 52, 14, 9, C.pinkLight);
  ctx.restore();
}


/** cartoon bare foot (side view, toes right) under a navy trouser cuff, with a sleepy little face. wake 0..1 opens its eyes.
 *  pale 0..1 = numb (skin goes grey-lilac), wide = big round awake eyes, mouth null (smile) | 'o' | 'wavy' (tingly grimace).
 *  ~400x420 px at s = 1, origin = middle of the foot (sole at +84, cuff top at -260). sc = pop-in, t = film time */
export function sleepyFoot(x, y, s = 1, { t = 0, sc = 1, wake = 0, pale = 0, mouth = null, wide = false } = {}) {
  if (sc <= 0) return;
  const SKN = pale > 0 ? mixHex(C.skin, NUMB, pale) : C.skin, SKS = pale > 0 ? mixHex(C.skinShade, NUMB_D, pale) : C.skinShade;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.rotate(Math.sin(t * 1.6) * 0.02); ctx.lineCap = 'round';
  rr(-80, -190, 150, 170, 50); ctx.fillStyle = SKN; ctx.fill();
  rr(-120, -40, 360, 124, 62); ctx.fill(); circle(-62, 12, 74, SKN);
  ctx.beginPath(); ctx.moveTo(-110, 70); ctx.quadraticCurveTo(60, 96, 210, 72); ctx.strokeStyle = SKS; ctx.lineWidth = 14; ctx.stroke();
  for (const [tx, ty, tr] of [[214, -6, 40], [180, -34, 26]]) { circle(tx, ty, tr, SKN); }
  ell(232, -20, 16, 11, SKIN_HI, -0.4);
  circle(-30, -70, 18, SKS); circle(-30, -70, 12, SKN);
  rr(-110, -260, 210, 100, 34); ctx.fillStyle = C.pants; ctx.fill(); rr(40, -260, 60, 100, [0, 34, 34, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  const w = clamp(wake), ex = [70, 125];
  if (w > 0.5 && wide) for (const e of ex) { ell(e, 4, 17, 20, C.white); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(e, 4, 17, 20, 0, 0, TAU); ctx.stroke(); circle(e, 6, 9, C.ink); circle(e + 3, 2, 3.5, C.white); }
  else if (w > 0.5) for (const e of ex) { ell(e, 6, 10, 13, C.ink); circle(e + 3, 1, 4, C.white); }
  else { ctx.strokeStyle = C.ink; ctx.lineWidth = 7; for (const e of ex) { ctx.beginPath(); ctx.arc(e, 2, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); } }
  ctx.globalAlpha = 0.35; ell(50, 34, 16, 9, C.pink); ell(150, 34, 16, 9, C.pink); ctx.globalAlpha = 1;
  if (mouth === 'o') { ell(98, 42, 10, 13, C.mouth); }
  else if (mouth === 'wavy') { ctx.beginPath(); for (let i = 0; i <= 6; i++) ctx.lineTo(80 + i * 6, 40 + (i % 2 ? -5 : 5)); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.stroke(); }
  else { ctx.beginPath(); ctx.arc(98, 34, w > 0.5 ? 14 : 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();
}


/** three still "Z z z" letters stepping up-right, gently bobbing (sleep), for tight layouts (zzz() floats far). a = alpha */
export function zzzStill(x, y, t, a = 1, size = 70) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  for (let i = 0; i < 3; i++) {
    const sz = size * (1 - i * 0.22), px = x + i * size * 0.62, py = y - i * size * 0.7 + Math.sin(t * 3 + i * 1.3) * 7;
    ctx.font = `900 ${sz}px Inter`; ctx.lineWidth = sz * 0.16; ctx.strokeStyle = C.ink; ctx.strokeText('Z', px, py); ctx.fillStyle = C.white; ctx.fillText('Z', px, py);
  }
  ctx.restore();
}


/** yellow 4-point sparkle with an ink edge. r = radius px, sc = scale */
export function sparkle4(x, y, r, sc = 1, rot = 0) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.beginPath(); for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4 - Math.PI / 2, rr2 = i % 2 ? r * 0.36 : r; i ? ctx.lineTo(Math.cos(an) * rr2, Math.sin(an) * rr2) : ctx.moveTo(Math.cos(an) * rr2, Math.sin(an) * rr2); }
  ctx.closePath(); ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.restore();
}

/** a sewing pin icon (yellow round head, steel shaft pointing down at rot = 0, ~50x120 px at s = 1). sc = pop-in */
export function pinIcon(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  line([[0, 0], [0, 92]], C.ink, 16); line([[0, 4], [0, 88]], STEEL, 8); circle(0, 0, 25, C.ink); circle(0, 0, 18, C.yellow); circle(-6, -6, 5, C.white);
  ctx.restore();
}

/** a sewing needle icon (steel, eye at the top, point down at rot = 0, ~20x160 px at s = 1, origin = middle). sc = pop-in */
export function needleIcon(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-9, -70); ctx.lineTo(9, -70); ctx.lineTo(4, 70); ctx.lineTo(0, 90); ctx.lineTo(-4, 70); ctx.closePath(); ctx.lineJoin = 'round';
  ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = STEEL; ctx.fill(); ell(0, -50, 3.5, 11, C.ink);
  ctx.restore();
}

/** "pins and needles" icons: items = [[x, y, 'pin' | 'needle' | 'spark', rot, sc]] in screen px; they jiggle (tingle) with t.
 *  Purely symbolic icons floating beside the body part: nothing touches anything */
export function tingles(items, t, s = 1) {
  items.forEach(([x, y, kind, rot = 0, sc = 1], i) => {
    if (sc <= 0) return;
    const j = Math.sin(t * 10 + i * 1.9) * 0.1;
    if (kind === 'pin') pinIcon(x, y, s, rot + j, sc);
    else if (kind === 'needle') needleIcon(x, y, s, rot + j, sc);
    else sparkle4(x, y, 34 * s, sc * (0.8 + 0.2 * Math.sin(t * 8 + i)), t * 0.8 + i);
  });
}


// ═════════════════════════ FOOT-ASLEEP SET (2026-11-10 "foot falls asleep") ═════════════════════════
const NUMB = '#C9C3D3', NUMB_D = '#AFA8BC', SOFA = '#C8734A', SOFA_D = '#A85E3A', SOFA_L = '#D98C63';

/** hex colour mix a -> b by k (flat tone between two palette colours) */
function mixHex(a, b, k) {
  const pa = [1, 3, 5].map((i) => parseInt(a.slice(i, i + 2), 16)), pb = [1, 3, 5].map((i) => parseInt(b.slice(i, i + 2), 16));
  return '#' + pa.map((v, i) => Math.round(lerp(v, pb[i], clamp(k))).toString(16).padStart(2, '0')).join('');
}
/** hands resting on the knees (cross-legged sitting), RIGHT arm */
ARM.knee = { e: [215, 40], h: [238, 236] };

/** cross-legged legs for man({ cross: true }) (front view, sitting, local coords): thighs out to the knees, shins crossing,
 *  bare feet poking out sideways. The screen-right foot's shin lies UNDER the other one.
 *  CROSS.pinch = where the top shin presses on it, CROSS.foot = that foot (the one that falls asleep), CROSS.seat = bottom of the legs */
export const CROSS = { pinch: [0, 366], foot: [232, 392], seat: 440 };

function bareFoot(x, y, dir) {
  ctx.save(); ctx.translate(x, y); ctx.scale(dir, 1);
  ell(18, 8, 66, 36, C.skin); circle(74, -2, 26, C.skin); circle(56, -22, 16, C.skin);
  ctx.beginPath(); ctx.moveTo(-30, 36); ctx.quadraticCurveTo(30, 48, 80, 30); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  ell(84, -12, 8, 6, SKIN_HI, -0.4);
  ctx.restore();
}

function crossLegs() {
  line([[-62, 220], [-250, 330]], C.pants, 124); line([[62, 220], [250, 330]], C.pants, 124);
  line([[-250, 340], [150, 392]], C.pantsShade, 108);                 // back shin (left knee -> right ankle)
  bareFoot(214, 396, 1);
  bareFoot(-214, 396, -1);
  line([[250, 340], [-150, 392]], C.pants, 108);                      // front shin on top: the weight
  line([[230, 312], [-120, 360]], '#2A3656', 14);                    // flat light edge
}

/** flat sofa (terracotta). y = seat top, x = centre, ~860 px wide at s = 1. Draw BEFORE the sitter; nothing in front */
export function sofa(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const lx of [-370, 340]) { rr(lx, 190, 30, 70, 8); ctx.fillStyle = SOFA_D; ctx.fill(); }
  rr(-380, -330, 760, 380, 56); ctx.fillStyle = SOFA_D; ctx.fill();
  rr(-360, -312, 720, 340, 46); ctx.fillStyle = SOFA; ctx.fill();
  ell(-180, -270, 120, 16, SOFA_L); ell(170, -270, 110, 16, SOFA_L);
  for (const sd of [-1, 1]) { rr(sd * 400 - 70, -170, 140, 370, 46); ctx.fillStyle = SOFA_D; ctx.fill(); rr(sd * 400 - 60, -160, 120, 50, 26); ctx.fillStyle = SOFA_L; ctx.fill(); }
  rr(-340, -10, 680, 100, 32); ctx.fillStyle = SOFA_L; ctx.fill();
  rr(-350, 70, 700, 130, 24); ctx.fillStyle = SOFA; ctx.fill(); rr(-350, 160, 700, 40, [0, 0, 24, 24]); ctx.fillStyle = SOFA_D; ctx.fill();
  ctx.restore();
}

// ═════════════════════════ HEAD RUSH SET (2026-11-24 "stand up too fast") ═════════════════════════
const HR_BLOOD_D = '#A81E2D', HR_BLOOD_L = '#F0707C', HR_WOOD = '#C8734A', HR_WOOD_D = '#A85E3A', HR_WOOD_L = '#D98C63';

/** sub-polyline of P between fractions a..b of its length (a < b, both 0..1) */
function hrSub(P, a, b) {
  const seg = [], L = [0]; for (let i = 1; i < P.length; i++) L.push(L[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const tot = L[L.length - 1], at = (u) => { const d = clamp(u) * tot; let i = 1; while (i < P.length - 1 && L[i] < d) i++; const k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(P[i - 1][0], P[i][0], k), lerp(P[i - 1][1], P[i][1], k)]; };
  if (b <= a) return null;
  seg.push(at(a)); for (let i = 1; i < P.length - 1; i++) { const u = L[i] / tot; if (u > a && u < b) seg.push(P[i]); } seg.push(at(b));
  return seg;
}

/** the hero getting up off a couch, FRONT view, anchored to the floor: (x, floor) = between his feet on the floor.
 *  rise 0..1: 0 = seated (short foreshortened legs, knees apart), 1 = standing (same size as man()). xray: whole body
 *  x-ray (head normal) + the BLOOD ROUTE inside: a vessel from the neck down past the heart, splitting into both legs.
 *  slug = where a red 1-liter blood mass sits on the route (0 = neck, 0.5 = the hips, 1 = the feet; null = none),
 *  pool 0..1 = blood filled up the leg veins from the feet (pooled), veins swell with it. beat 0..1 = heart pulse.
 *  bend = knee splay px at rise 0 (default 64), lean 0..1 = torso tipped forward toward the camera (squashed ~10%, vessels follow).
 *  Arms must keep their hands above the hips (the body is clipped at hip level). Other man() options pass through.
 *  Returns screen points { chest, neck, heart, slug, knee, foot, s } */
export function hrRiser(x, floor, s, o = {}) {
  const rise = clamp(o.rise ?? 1), L = lerp(250, 440, rise), cy = floor - (180 + L) * s, XR = !!o.xray;
  const sp = (o.bend ?? 64) * (1 - rise), lean = clamp(o.lean || 0);
  const legPts = (sd) => [[sd * 67, 196], [sd * (67 + sp), 180 + L * 0.42], [sd * 67, 180 + L - 26]];
  ctx.save(); ctx.translate(x, cy); ctx.scale(s, s);
  // legs (behind the torso)
  for (const sd of [-1, 1]) {
    const P = legPts(sd);
    if (XR) {
      line(P, C.cyan, 136); line(P, C.xnavy, 122);
      line([P[0], P[1]], C.cyan, 16); circle(P[1][0], P[1][1], 20, C.cyan);
      const d = 9; line([[P[1][0] - d, P[1][1] + 20], [P[2][0] - d, P[2][1]]], C.cyan, 8); line([[P[1][0] + d, P[1][1] + 20], [P[2][0] + d, P[2][1]]], C.cyan, 8);
      ell(P[2][0] + sd * 10, P[2][1] + 14, 70, 30, C.cyan); ell(P[2][0] + sd * 10, P[2][1] + 14, 60, 22, C.xnavy);
    } else {
      ell(P[2][0] + sd * 14, P[2][1] + 16, 74, 34, '#5A4030');
      line(P, C.pants, 122); if (sd > 0) line(P.map(([px, py]) => [px + 38, py]), C.pantsShade, 40);
    }
  }
  // the body above the hips (man(), clipped so its own standing legs never show)
  ctx.save(); ctx.beginPath(); ctx.rect(-1200, -2000, 2400, 2000 + 205); ctx.clip();
  const mo = { ...o }; delete mo.rise; delete mo.slug; delete mo.pool; delete mo.beat; delete mo.bend; delete mo.lean;
  ctx.translate(0, 200); ctx.scale(1, 1 - 0.1 * lean); ctx.translate(0, -200);   // lean 0..1: torso tipped toward the camera (foreshortened, head lower)
  man({ ...mo, x: 0, y: 0, s: 1, xray: XR });
  ctx.restore();
  const lk = 1 - 0.1 * lean, LY = (yy) => (yy < 200 ? 200 + (yy - 200) * lk : yy);
  const out = { chest: [x, cy + (LY(0)) * s], s, neck: [x, cy + LY(-228) * s], heart: [x - 34 * s, cy + LY(-70) * s], foot: [x + 67 * s, floor - 26 * s], knee: [x + (67 + sp) * s, cy + (180 + L * 0.5) * s], slug: null };
  if (XR) {
    const trunk = [[0, -226], [0, -150], [-14, -70], [-4, 40], [0, 168]].map(([px, py]) => [px, LY(py)]);
    const legR = (sd) => [[0, 168], [sd * 50, 210], ...legPts(sd).slice(1).map(([px, py]) => [px, py - 6])];
    const tube = (P) => { line(P, C.pinkDark, 30); line(P, C.xnavy, 16); };
    tube(trunk); tube(legR(-1)); tube(legR(1));
    heart(-34, LY(-70), 0.42, o.beat || 0);
    const blood = (P, w = 20) => { if (!P) return; line(P, HR_BLOOD_D, w + 8); line(P, C.red, w); line(P, HR_BLOOD_L, 6); };
    const pool = clamp(o.pool || 0);
    if (pool > 0) for (const sd of [-1, 1]) blood(hrSub(legR(sd), 1 - pool, 1), 20 + 16 * pool);
    if (o.slug != null) {
      const u = o.slug, a = u - 0.1, b = u + 0.1;
      const ta = clamp(a / 0.5), tb = clamp(b / 0.5), la = clamp((a - 0.5) / 0.5), lb = clamp((b - 0.5) / 0.5);
      if (tb > ta) blood(hrSub(trunk, ta, tb), 34);
      if (lb > la) for (const sd of [-1, 1]) blood(hrSub(legR(sd), la, lb), 30);
      const c = u <= 0.5 ? hrSub(trunk, 0, Math.max(0.001, clamp(u / 0.5))).pop() : hrSub(legR(1), 0, Math.max(0.001, clamp((u - 0.5) / 0.5))).pop();
      out.slug = [x + c[0] * s, cy + c[1] * s];
    }
  }
  ctx.restore();
  return out;
}

/** blurry-vision edges, flat: three wobbly whitish bands creeping in from the frame edges (no real blur). a 0..1 = how far
 *  they reach, t = film time (they wobble). Draw last in the shot (over everything, under the caption) */
export function hrFog(a, t = 0) {
  if (a <= 0) return;
  ctx.save();
  [[150, 0.42], [90, 0.4], [40, 0.45]].forEach(([inset, al], k) => {
    const d = inset * clamp(a) * 1.4 + 10, N = 28;
    ctx.beginPath(); ctx.rect(-400, -400, W + 800, H + 800);
    const pts = [];
    for (let i = 0; i < N; i++) pts.push([lerp(0, W, i / N), 0]); for (let i = 0; i < N * 1.7; i++) pts.push([W, lerp(0, H, i / (N * 1.7))]);
    for (let i = 0; i < N; i++) pts.push([lerp(W, 0, i / N), H]); for (let i = 0; i < N * 1.7; i++) pts.push([0, lerp(H, 0, i / (N * 1.7))]);
    pts.forEach(([px, py], i) => {
      const w = d + 26 * Math.sin(i * 0.9 + t * 3 + k * 2) * clamp(a);
      const qx = clamp(px, w, W - w), qy = clamp(py, w, H - w);
      i ? ctx.lineTo(qx, qy) : ctx.moveTo(qx, qy);
    });
    ctx.closePath(); ctx.fillStyle = k === 2 ? '#FFFFFF' : '#E9E4DA'; ctx.globalAlpha = al * clamp(a * 1.5); ctx.fill('evenodd');
  });
  ctx.restore();
}

/** arrow pill: ink pill with white text and a yellow arrow (dir -1 = up, 1 = down) on its left. sc = pop-in */
export function hrArrowPill(text, x, y, size, dir = -1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(text).width, h = size * 1.7, aw = size * 1.0, w = tw + aw + size * 1.4;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill();
  const ax = -w / 2 + size * 0.55 + aw / 2;
  ctx.save(); ctx.translate(ax, 0); ctx.scale(1, -dir);
  ctx.beginPath(); ctx.moveTo(0, -size * 0.62); ctx.lineTo(size * 0.5, -size * 0.02); ctx.lineTo(size * 0.18, -size * 0.02); ctx.lineTo(size * 0.18, size * 0.58);
  ctx.lineTo(-size * 0.18, size * 0.58); ctx.lineTo(-size * 0.18, -size * 0.02); ctx.lineTo(-size * 0.5, -size * 0.02); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.restore();
  ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, ax + aw / 2 + size * 0.3, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** living room for the couch shots: cream wall, floor from y = floor, a framed picture + a floor lamp (nothing in the middle) */
export function hrLounge(floor = 1250) {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H);
  rr(-300, floor - 14, W + 600, 14, 0); ctx.fillStyle = '#D8CFBC'; ctx.fill();
  rr(380, 170, 320, 210, 14); ctx.fillStyle = C.ink; ctx.fill(); rr(396, 186, 288, 178, 6); ctx.fillStyle = C.sky; ctx.fill();
  ctx.beginPath(); ctx.moveTo(396, 364); ctx.lineTo(480, 270); ctx.lineTo(540, 330); ctx.lineTo(590, 290); ctx.lineTo(684, 364); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
  circle(620, 230, 26, C.yellow);
  line([[985, floor - 10], [985, 420]], C.ink, 14); ell(985, floor - 6, 70, 16, C.ink);
  ctx.beginPath(); ctx.moveTo(905, 420); ctx.lineTo(1065, 420); ctx.lineTo(1030, 300); ctx.lineTo(940, 300); ctx.closePath(); ctx.fillStyle = '#F7D88A'; ctx.fill();
}

/** front door (wood, two panels, yellow knob) on the wall with a doorbell plate to its LEFT. Origin = bottom centre of the
 *  door, ~380x900 px at s = 1. ring 0..1 = the bell rings (yellow button lit + ink ring arcs pulsing out), t = film time.
 *  Returns the bell's screen point */
export function hrDoor(x, y, s = 1, { ring = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-230, -940, 460, 940, [20, 20, 0, 0]); ctx.fillStyle = C.white; ctx.fill();
  rr(-190, -900, 380, 900, [12, 12, 0, 0]); ctx.fillStyle = HR_WOOD; ctx.fill();
  rr(110, -900, 80, 900, [0, 12, 0, 0]); ctx.fillStyle = HR_WOOD_D; ctx.fill();
  for (const [py, ph] of [[-840, 330], [-450, 380]]) { rr(-140, py, 280, ph, 12); ctx.fillStyle = HR_WOOD_D; ctx.fill(); rr(-128, py + 12, 256, ph - 24, 8); ctx.fillStyle = HR_WOOD_L; ctx.fill(); }
  circle(140, -470, 26, '#C99A1E'); circle(136, -474, 20, C.yellow);
  // bell plate
  const bx = -300, by = -500;
  rr(bx - 34, by - 50, 68, 100, 14); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  circle(bx, by, 22, ring > 0 ? C.yellow : C.gumEdge);
  if (ring > 0) {
    ctx.lineCap = 'round';
    for (let k = 0; k < 3; k++) {
      const u = (t * 2.2 + k / 3) % 1, r = 50 + u * 120;
      ctx.globalAlpha = clamp(ring) * (1 - u); ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(bx, by, r, sd > 0 ? -0.6 : Math.PI - 0.6, sd > 0 ? 0.6 : Math.PI + 0.6); ctx.stroke(); }
    }
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  return [x + bx * s, y + by * s];
}

/** neck-artery close-up for a lens() (x-ray look, local coords, r = 300 units): cyan neck outline + spine on the right, the
 *  red carotid artery coming up from the bottom and forking, with the round sinus bulb at the fork carrying 4 sensors
 *  (baroreceptors). flow 0..1 = speed of the blood dots, drop 0..1 = pressure drop (artery narrows, dots thin out),
 *  flash 0..1 = sensors light up yellow + pulse rings + a yellow signal runs up the nerve. t = film time.
 *  Returns the bulb centre (local units) */
export function hrNeckArtery({ flow = 1, drop = 0, flash = 0, t = 0 } = {}) {
  fillAll(C.xnavy);
  ctx.save();
  ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.globalAlpha = 0.9;
  ctx.beginPath(); ctx.moveTo(-210, 320); ctx.lineTo(-190, -80); ctx.quadraticCurveTo(-180, -240, -60, -320); ctx.stroke();
  ctx.globalAlpha = 1;
  for (let y = -300; y < 320; y += 74) { rr(150, y, 90, 58, 14); ctx.fillStyle = C.cyan; ctx.fill(); }
  const w = lerp(64, 44, clamp(drop)), F = [-40, -10];
  const main = [[-40, 330], [-40, F[1]]], b1 = [[-40, F[1]], [-120, -170], [-130, -330]], b2 = [[-40, F[1]], [20, -170], [30, -330]];
  for (const P of [main, b1, b2]) line(P, HR_BLOOD_D, w + 14);
  ell(F[0], F[1] + 20, w * 0.95, w * 1.15, HR_BLOOD_D);
  for (const P of [main, b1, b2]) line(P, C.red, w);
  ell(F[0], F[1] + 20, w * 0.95 - 7, w * 1.15 - 7, C.red);
  // blood dots moving up
  const n = Math.round(lerp(9, 4, clamp(drop)));
  for (let k = 0; k < n; k++) {
    const u = (t * lerp(0.15, 0.6, clamp(flow)) + k / n) % 1;
    const P = u < 0.5 ? hrSub(main, 0, Math.max(0.001, u * 2)).pop() : hrSub(k % 2 ? b1 : b2, 0, Math.max(0.001, (u - 0.5) * 2)).pop();
    ell(P[0], P[1], 13, 9, HR_BLOOD_L);
  }
  // nerve from the bulb up to the brain
  const nv = [[F[0] + 50, F[1] + 20], [90, -120], [100, -330]];
  line(nv, C.yellow + '66', 10);
  if (flash > 0) { const p = hrSub(nv, 0, Math.max(0.001, clamp(flash * 1.4))); line(p, C.yellow, 12); }
  // sensors
  const S = [[-82, 0], [2, 0], [-70, 54], [-10, 56]];
  S.forEach(([sx, sy], i) => {
    const on = clamp(flash) * (0.6 + 0.4 * Math.abs(Math.sin(t * 9 + i)));
    circle(F[0] + sx + 40, F[1] + sy - 8, 17, C.ink); circle(F[0] + sx + 40, F[1] + sy - 8, 11, on > 0.05 ? C.yellow : C.gumEdge);
    if (on > 0.05) { ctx.globalAlpha = on * (1 - ((t * 2 + i * 0.25) % 1)); ctx.strokeStyle = C.yellow; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(F[0] + sx + 40, F[1] + sy - 8, 20 + 30 * ((t * 2 + i * 0.25) % 1), 0, TAU); ctx.stroke(); ctx.globalAlpha = 1; }
  });
  ctx.restore();
  return [F[0], F[1] + 20];
}

/** simple white bone icon (two knobbly ends), ink outline. ~300x110 px at s = 1 */
export function hrBone(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  const shape = (k) => { for (const sd of [-1, 1]) for (const dy of [-1, 1]) circle(sd * 120, dy * 26, 36 + k, ctx.fillStyle); rr(-120, -24 - k, 240, 48 + 2 * k, 10); ctx.fill(); };
  ctx.fillStyle = C.ink; shape(9); ctx.fillStyle = C.white; shape(0);
  rr(-90, -14, 120, 10, 5); ctx.fillStyle = C.gum; ctx.fill();
  ctx.restore();
}

/** next-episode tease ("funny bone"): white disc badge, ink ring, a bent arm (blue sleeve, skin forearm) with the elbow
 *  bottom-left and a yellow nerve running along the arm and round the elbow, zap marks at the elbow. ~320 px at s = 1.
 *  zap 0..1 lights the zaps, sc = pop-in, t = film time */
export function hrElbowBadge(x, y, s = 1, { zap = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 160, C.ink); circle(0, 0, 144, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 144, 0, TAU); ctx.clip();
  const sh = [190, 60], el = [-60, 70], hd = [-10, -100];
  line([sh, el], C.ink, 96); line([el, hd], C.ink, 82); circle(hd[0], hd[1] - 10, 52, C.ink);
  line([sh, el], C.skin, 80); line([el, hd], C.skin, 66); circle(hd[0], hd[1] - 10, 44, C.skin);
  line([[sh[0], sh[1] + 18], [el[0] + 30, el[1] + 22]], C.skinShade, 18);
  for (const k of [-24, -4, 16]) line([[hd[0] - 30, hd[1] - 30 + k], [hd[0] + 20, hd[1] - 30 + k]], C.skinShade, 6);
  rr(70, 6, 200, 108, 30); ctx.fillStyle = C.shirt; ctx.fill(); rr(70, 70, 200, 44, [0, 0, 30, 30]); ctx.fillStyle = C.shirtShade; ctx.fill();
  line([[80, 92], [-40, 100], [-88, 78], [-74, 30], [-40, -40]], C.ink, 20); line([[80, 92], [-40, 100], [-88, 78], [-74, 30], [-40, -40]], C.yellow, 11);
  ctx.restore();
  if (zap > 0) painZap(-92, 88, 0.8, clamp(zap), t, [2.2, 2.9, 3.6]);
  ctx.restore();
}

/** pinch icon: two chunky red arrowheads (ink edge) squeezing toward (x, y) from above and below. p 0..1 squeezes them in */
export function pinchIcon(x, y, s = 1, p = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const g = lerp(95, 45, clamp(p));
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(0, sd * g); ctx.lineTo(-48, sd * (g + 52)); ctx.lineTo(-18, sd * (g + 52)); ctx.lineTo(-18, sd * (g + 110));
    ctx.lineTo(18, sd * (g + 110)); ctx.lineTo(18, sd * (g + 52)); ctx.lineTo(48, sd * (g + 52)); ctx.closePath();
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  }
  ctx.restore();
}

/** cutaway lens of the lower leg (side view): ink ring, skin, a pink nerve running left (toward the brain) to right
 *  (toward the foot). The other leg's shin (navy) presses down from the top: squash 0..1 flattens the nerve under it.
 *  flow = film-time phase of the yellow signal blips (-1 = none); block 0..1 = blips stop and fizzle at the pinch.
 *  glow 0..1 = the nerve lights up (waking). sc = pop-in. Returns { pinch: [x, y] } (screen px) */
export function nerveLens(x, y, r, { squash = 0, flow = -1, block = 0, glow = 0, sc = 1, t = 0 } = {}) {
  const out = { pinch: [x, y + 10 * r / 300] };
  if (sc <= 0 || r <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * r / 300, sc * r / 300);
  circle(0, 0, 318, C.ink);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.clip();
  ctx.fillStyle = C.bg; ctx.fillRect(-320, -320, 640, 640);
  ctx.fillStyle = C.skinShade; ctx.fillRect(-320, -150, 640, 470);
  ctx.fillStyle = C.skin; ctx.fillRect(-320, -130, 640, 450);
  ell(-150, 190, 110, 40, SKIN_HI, 0.1);
  const q = clamp(squash), bump = (px) => Math.exp(-((px / 120) ** 2));
  const th = (px) => 66 * (1 - 0.72 * q * bump(px)), cy = (px) => 30 + 16 * q * bump(px);
  const edge = (sgn, k) => { for (let px = -320; px <= 320; px += 10) { const yy = cy(px) + sgn * th(px) / 2 * k; px === -320 ? ctx.moveTo(px, yy) : ctx.lineTo(px, yy); } };
  const tube = (k, col) => { ctx.beginPath(); edge(-1, k); for (let px = 320; px >= -320; px -= 10) ctx.lineTo(px, cy(px) + th(px) / 2 * k); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  if (glow > 0) { ctx.save(); ctx.globalAlpha = 0.45 * clamp(glow); tube(2.0, C.yellow); ctx.restore(); }
  tube(1.25, C.pinkDark); tube(1, C.pink);
  ctx.save(); ctx.globalAlpha = 0.7; ctx.beginPath(); for (let px = -320; px <= 320; px += 10) { const yy = cy(px) - th(px) * 0.22; px === -320 ? ctx.moveTo(px, yy) : ctx.lineTo(px, yy); }
  ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 10 * (1 - 0.5 * q); ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  if (flow >= 0) for (let k = 0; k < 3; k++) {
    let u = (flow * 0.9 + k / 3) % 1, px = lerp(-330, 330, u), a = 1, rr2 = 22;
    if (block > 0 && px > -150) { const f = clamp((px + 150) / 60); a = 1 - f * clamp(block); rr2 = 22 * (1 + 0.6 * f * block); px = lerp(px, -150, clamp(block)); }
    if (a <= 0.02) continue;
    ctx.save(); ctx.globalAlpha = a; circle(px, cy(px), rr2 + 7, C.ink); circle(px, cy(px), rr2, C.yellow); ctx.restore();
  }
  const pd = lerp(-190, -38 - 14 * q, q);             // the other leg's shin pressing down
  rr(-190, -420, 380, pd + 420, [0, 0, 90, 90]); ctx.fillStyle = C.pants; ctx.fill();
  rr(80, -420, 110, pd + 420, [0, 0, 90, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, 300, 0, TAU); ctx.lineWidth = 20; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
  return out;
}

/** feeling badge: white disc with an ink ring and an icon. kind 'tingle' (yellow sparkles + buzz strokes) | 'prickle' (pins)
 *  | 'burn' (a flat flame symbol: red + yellow, no skin, no injury). ~300 px wide at s = 1. sc = pop-in, t = film time */
export function feelBadge(kind, x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  if (kind === 'tingle') {
    sparkle4(-30, -20, 52, 1 + 0.12 * Math.sin(t * 9), t * 0.6); sparkle4(52, 40, 34, 1 + 0.12 * Math.sin(t * 9 + 2), -t * 0.6); sparkle4(-48, 62, 24, 1 + 0.15 * Math.sin(t * 9 + 4));
    for (const [dx, dy, an] of [[70, -60, -0.6], [-95, 10, 3.2]]) { ctx.save(); ctx.translate(dx, dy); ctx.rotate(an); line([[-16, 0], [-6, -10], [6, 10], [16, 0]], C.ink, 7); ctx.restore(); }
  } else if (kind === 'prickle') {
    const j = Math.sin(t * 12) * 0.08;
    pinIcon(-40, -60, 1.0, -0.35 + j); pinIcon(40, -70, 1.0, 0.3 - j); pinIcon(0, -30, 0.9, 0.02 + j);
  } else {
    const f = 1 + 0.06 * Math.sin(t * 14), fl = (k) => { ctx.beginPath(); ctx.moveTo(0, 80 * k); ctx.bezierCurveTo(-80 * k, 70 * k, -86 * k, -10 * k, -34 * k, -60 * k); ctx.quadraticCurveTo(-30 * k, -20 * k, -10 * k, -30 * k); ctx.quadraticCurveTo(-20 * k, -80 * k, 10 * k, -110 * k * f); ctx.bezierCurveTo(30 * k, -60 * k, 86 * k, -30 * k, 70 * k, 20 * k); ctx.bezierCurveTo(62 * k, 60 * k, 30 * k, 80 * k, 0, 80 * k); ctx.closePath(); };
    ctx.save(); ctx.translate(0, 10); fl(1.08); ctx.fillStyle = C.ink; ctx.fill(); fl(1); ctx.fillStyle = C.red; ctx.fill(); ctx.translate(0, 26); fl(0.5); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
  }
  ctx.restore();
}

/** cartoon tooth (molar, two roots) with a happy face: white, gumEdge outline, dot eyes + smile. NO blood, never in a mouth.
 *  ~260x320 px at s = 1, origin = crown centre. wink = closes the right eye; sc = pop-in, t = film time (gentle bob) */
export function tooth(x, y, s = 1, { t = 0, sc = 1, wink = false } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 5); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const P = toothPath;
  P(); ctx.lineWidth = 16; ctx.strokeStyle = C.gumEdge; ctx.stroke(); ctx.fillStyle = C.white; ctx.fill();
  ell(-62, -96, 22, 12, C.gum, -0.5);
  ell(-36, -40, 11, 14, C.ink); circle(-32, -45, 4, C.white);
  if (wink) { ctx.beginPath(); ctx.arc(36, -36, 13, 1.1 * Math.PI, 1.9 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); }
  else { ell(36, -40, 11, 14, C.ink); circle(40, -45, 4, C.white); }
  ctx.globalAlpha = 0.35; ell(-62, -6, 16, 9, C.pink); ell(62, -6, 16, 9, C.pink); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(-24, -8); ctx.quadraticCurveTo(0, 14, 24, -8); ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

/** glass of milk: glass() filled with white milk. ~170x230 px at s = 1 */
export function milkGlass(x, y, s = 1, fill = 0.75, t = 0) { glass(x, y, s, fill, t, 0, C.white); }


// ═════════════════════════ TOOTH SET (2026-11-10 "knock out a tooth") ═════════════════════════
// The cartoon molar shape (crown on top, two roots) shared by tooth(), toothX(), gumBed() and dentistBadge().
// Local coords: crown centre at the origin, crown top ≈ -150, crown/root line (gum line) ≈ +30, root tips ≈ +160.
const ROOT = '#EFE6CF', ROOT_D = '#DDD0AF', SOCKET = '#A8445A', SPIT = '#F3EFE6', MILKY = '#F7F4EE';

function toothPath() {
  ctx.beginPath(); ctx.moveTo(-110, -90); ctx.bezierCurveTo(-110, -150, -50, -150, -30, -128); ctx.quadraticCurveTo(0, -110, 30, -128);
  ctx.bezierCurveTo(50, -150, 110, -150, 110, -90); ctx.bezierCurveTo(112, -10, 90, 40, 80, 90); ctx.bezierCurveTo(70, 170, 30, 170, 24, 110);
  ctx.quadraticCurveTo(16, 60, 0, 60); ctx.quadraticCurveTo(-16, 60, -24, 110); ctx.bezierCurveTo(-30, 170, -70, 170, -80, 90); ctx.bezierCurveTo(-90, 40, -112, -10, -110, -90); ctx.closePath();
}

const bez3 = (p, u) => { const v = 1 - u; return [0, 1].map((k) => v * v * v * p[0][k] + 3 * v * v * u * p[1][k] + 3 * v * u * u * p[2][k] + u * u * u * p[3][k]); };

/** anchor points + outward normals along the root surface (both roots), for the fiber strands */
const ROOT_PTS = (() => {
  const out = [];
  for (const sd of [-1, 1]) {
    const A = [[110, -90], [112, -10], [90, 40], [80, 90]].map(([a, b]) => [a * sd, b]);
    const B = [[80, 90], [70, 170], [30, 170], [24, 110]].map(([a, b]) => [a * sd, b]);
    for (let u = 0.62; u <= 1.001; u += 0.095) out.push(bez3(A, u));
    for (let u = 0.12; u <= 0.95; u += 0.115) out.push(bez3(B, u));
  }
  return out.map(([px, py], i) => { const cx = Math.sign(px) * 52, cy = 108, dx = px - cx, dy = py - cy, l = Math.hypot(dx, dy) || 1; return [px, py, dx / l, dy / l, i]; });
})();

function toothFace(face) {
  if (!face) return;
  if (face === 'wow') {
    for (const sd of [-1, 1]) { ell(sd * 38, -44, 20, 24, C.white); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); circle(sd * 38, -40, 10, C.ink); circle(sd * 38 + 3, -44, 3.5, C.white); }
    ell(0, 4, 16, 20, C.mouth);
  } else {
    ell(-36, -40, 11, 14, C.ink); circle(-32, -45, 4, C.white);
    if (face === 'wink') { ctx.beginPath(); ctx.arc(36, -36, 13, 1.1 * Math.PI, 1.9 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke(); }
    else { ell(36, -40, 11, 14, C.ink); circle(40, -45, 4, C.white); }
    ctx.beginPath(); ctx.moveTo(-24, -8); ctx.quadraticCurveTo(0, 14, 24, -8); ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.globalAlpha = 0.35; ell(-64, -6, 16, 9, C.pink); ell(64, -6, 16, 9, C.pink); ctx.globalAlpha = 1;
}

/** the knocked-out tooth, all options (no blood ever). Same molar as tooth(): white crown, cream root (below the gum line).
 *  o = { face: 'smile' | 'wow' | 'wink' | null, cut 0..1 (cutaway: pink pulp chamber + root canals), fibers 0..1 (fine pink
 *  fiber strands grow out of the root surface: the periodontal ligament), glow 0..1 (flat yellow halo under the fibers),
 *  hiRoot 0..1 (yellow ring round the root), rot, sc (pop-in), t (fibers sway), bob (px of gentle bobbing) }.
 *  ~260x330 px at s = 1 (+40 px of fibers round the root) */
export function toothX(x, y, s = 1, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0 || s <= 0) return;
  const t = o.t || 0, fib = clamp(o.fibers || 0), gl = clamp(o.glow || 0);
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * (o.bob || 0)); ctx.rotate(o.rot || 0); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const strands = (w, col, k) => {
    ctx.strokeStyle = col; ctx.lineWidth = w;
    for (const [px, py, nx, ny, i] of ROOT_PTS) {
      const L = (24 + 16 * rnd(i + 7)) * k, sway = Math.sin(t * 5 + i) * 5 * k, ex = px + nx * L, ey = py + ny * L;
      ctx.beginPath(); ctx.moveTo(px - nx * 6, py - ny * 6); ctx.quadraticCurveTo(px + nx * L * 0.5 - ny * (6 + sway), py + ny * L * 0.5 + nx * (6 + sway), ex, ey); ctx.stroke();
    }
  };
  if (gl > 0) { ctx.save(); ctx.globalAlpha = gl; strands(22, C.yellow, Math.max(fib, 0.6) * 1.15); ctx.restore(); }
  if (fib > 0) strands(6, C.pinkDark, fib);
  if (o.hiRoot > 0) {
    ctx.save(); ctx.globalAlpha = clamp(o.hiRoot); ctx.beginPath(); ctx.ellipse(0, 150, 220, 125, 0, 0, TAU); ctx.clip();
    toothPath(); ctx.lineWidth = 40; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 26; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore();
  }
  toothPath(); ctx.lineWidth = 16; ctx.strokeStyle = C.gumEdge; ctx.stroke(); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); toothPath(); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-140, 40); ctx.quadraticCurveTo(0, 18, 140, 40); ctx.lineTo(140, 200); ctx.lineTo(-140, 200); ctx.closePath(); ctx.fillStyle = ROOT; ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, 40); ctx.quadraticCurveTo(95, 100, 60, 180); ctx.lineTo(140, 200); ctx.lineTo(140, 40); ctx.closePath(); ctx.fillStyle = ROOT_D; ctx.fill();
  const cut = clamp(o.cut || 0);
  if (cut > 0) {
    ctx.globalAlpha = cut;
    for (const [w, col] of [[30, C.pinkDark], [18, C.pink]]) { ctx.strokeStyle = col; ctx.lineWidth = w; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 26, -10); ctx.quadraticCurveTo(sd * 52, 60, sd * 50, 138); ctx.stroke(); } }
    ell(0, -22, 58, 44, C.pinkDark); ell(0, -22, 48, 35, C.pink); ell(-18, -36, 14, 7, C.pinkLight, -0.4);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ell(-62, -100, 22, 11, C.gum, -0.5);
  toothFace(o.face);
  ctx.restore();
}

/** gum cross-section diagram (no blood): a pink gum band with two neighbour teeth (roots showing, cutaway) and an empty
 *  dark-pink socket in the middle. inner() draws the main tooth in the bed's local coords (toothX(0, -lift, 1, ...): lift 0
 *  = seated). ~860x420 px at s = 1; origin = the seated tooth's crown centre, gum from y +20 to +270 */
export function gumBed(x, y, s = 1, { inner = null, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-430, 22, 860, 250, 80); ctx.fillStyle = C.pinkDark; ctx.fill();
  rr(-430, 22, 860, 222, 80); ctx.fillStyle = C.pink; ctx.fill();
  for (const bx of [-375, -125, 125, 375]) ell(bx, 34, 62, 30, C.pink);
  for (const bx of [-375, -125, 125, 375]) ell(bx - 10, 22, 26, 8, C.pinkLight, -0.15);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 150, 215, 128, 0, 0, TAU); ctx.clip();
  ctx.translate(0, 2); ctx.scale(1.13, 1.08); toothPath(); ctx.fillStyle = SOCKET; ctx.fill(); ctx.restore();
  for (const sd of [-1, 1]) toothX(sd * 250, 0, 1, { face: null });
  if (inner) inner();
  ctx.restore();
}

/** canvas point of a gumBed's socket centre (where the main tooth's crown centre sits when seated) */
export const socketAt = (x, y, s = 1, lift = 0) => [x, y - lift * s];

/** a cartoon hand pinching something between thumb and index finger (back of the hand, flat skin, blue sleeve). The
 *  fingertips meet round (x, y) with `gap` px between them (local, before s); the arm runs off along `rot` (default -PI/2 =
 *  straight up, fingers pointing down, index on the left, thumb on the right). The arm is 2000 px long so it always leaves
 *  the frame. ~330 px wide at s = 1, gap 200 */
export function pinchHand(x, y, s = 1, { rot = -Math.PI / 2, gap = 200 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fw = 50, g = gap / 2 + fw / 2 - 6;
  line([[300, 0], [2200, 0]], C.skinShade, 132); line([[300, 0], [2200, 0]], C.skin, 120);
  line([[460, 0], [2200, 0]], C.shirtShade, 168); line([[460, -10], [2200, -10]], C.shirt, 148);
  const fing = (pts, w) => { line(pts, C.skinShade, w + 12); line(pts, C.skin, w); };
  fing([[150, -96], [70, -g - 6], [8, -g]], fw);                         // index
  ell(218, 0, 128, 122, C.skinShade); ell(214, -4, 120, 114, C.skin);   // back of the hand
  for (const [kx, ky] of [[118, -60], [104, -14], [116, 32]]) { circle(kx, ky, 34, C.skinShade); circle(kx + 3, ky - 2, 29, C.skin); }   // curled fingers
  fing([[180, 90], [92, g + 8], [8, g]], fw + 6);                        // thumb
  for (const sd of [-1, 1]) ell(20, sd * g, 13, 18, SKIN_HI, 0);         // nails
  ell(250, -50, 46, 20, SKIN_HI, -0.4);
  ctx.restore();
}

/** scrubbing brush (wooden block, cream bristles pointing down at rot = 0). ~300x150 px at s = 1 */
export function scrubBrush(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  for (let i = 0; i < 12; i++) { rr(-128 + i * 22, 6, 13, 70, 6); ctx.fillStyle = i % 2 ? BEDDING_D : BEDDING; ctx.fill(); }
  rr(-150, -70, 300, 92, 34); ctx.fillStyle = WOOD_D; ctx.fill(); rr(-150, -70, 300, 74, 34); ctx.fillStyle = WOOD; ctx.fill();
  ell(-80, -50, 46, 9, '#D98C63', -0.05);
  ctx.restore();
}

/** kitchen tap (flat steel), seen from the side: wall plate on the left, spout curving down to its mouth at (x, y).
 *  flow 0..1 = water stream length (len px at 1), t = film time (wobble). ~330x260 px at s = 1 */
export function tap(x, y, s = 1, flow = 0, t = 0, len = 320) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (flow > 0) {
    const L = len * clamp(flow), wob = (k) => Math.sin(t * 18 + k * 0.05) * 3;
    ctx.beginPath(); ctx.moveTo(-20, 0); for (let k = 0; k <= L; k += 20) ctx.lineTo(-20 + wob(k) - k * 0.02, k); ctx.lineTo(18 + wob(L) - L * 0.02, L);
    for (let k = L; k >= 0; k -= 20) ctx.lineTo(18 + wob(k) - k * 0.02, k); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = WATER_D; ctx.stroke();
    line([[-6, 10], [-8, L * 0.8]], C.white, 6);
  }
  rr(-300, -230, 60, 170, 20); ctx.fillStyle = STEEL_D; ctx.fill();
  line([[-250, -150], [-60, -150], [0, -110], [0, -16]], STEEL_D, 62); line([[-250, -156], [-60, -156], [-6, -116], [-6, -16]], STEEL, 48);
  line([[-220, -168], [-80, -168]], STEEL_L, 10);
  rr(-36, -24, 72, 26, 10); ctx.fillStyle = STEEL_D; ctx.fill();
  rr(-176, -232, 22, 60, 8); ctx.fillStyle = STEEL_D; ctx.fill(); rr(-220, -252, 110, 34, 16); ctx.fillStyle = C.shirt; ctx.fill(); rr(-214, -250, 60, 12, 6); ctx.fillStyle = '#7FB0EA'; ctx.fill();
  ctx.restore();
}

/** round magnifier lens (graphic): ink ring, light inside, clipped; inner() draws in the lens' local coords (origin = centre,
 *  1 unit = 1 px at sc = 1). bg = inside colour */
export function lens(x, y, r, sc = 1, inner = null, bg = C.white) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 16, C.ink);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.fillStyle = bg; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
  if (inner) inner(); ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, TAU); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** compact fridge (white, light-grey side shade, freezer door on top). open 0..1 swings the main door open (hinge on the
 *  left), showing a pale blue inside with shelves (shelf tops at local y, default [150]); inner() draws the contents in local coords.
 *  ~420x760 px at s = 1, origin = centre */
export function fridge(x, y, s = 1, open = 0, inner = null, shelves = [150]) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  rr(-210, -380, 420, 760, 40); ctx.fillStyle = COAT_D; ctx.fill(); rr(-210, -380, 396, 760, 40); ctx.fillStyle = C.white; ctx.fill();
  rr(-196, -366, 380, 190, 30); ctx.fillStyle = C.gum; ctx.fill(); rr(120, -330, 22, 110, 11); ctx.fillStyle = STEEL_D; ctx.fill();
  const k = clamp(open), a = k * Math.PI / 2 * 0.96, w = 380 * Math.cos(a), sd = 150 * Math.sin(a);
  rr(-196, -160, 380, 526, 30); ctx.fillStyle = '#DCEFF7'; ctx.fill();
  if (k > 0) {
    ell(-6, -110, 150, 22, C.white);
    for (const sy of shelves) { rr(-186, sy, 360, 16, 8); ctx.fillStyle = C.white; ctx.fill(); rr(-186, sy + 12, 360, 6, 3); ctx.fillStyle = '#BFD9E6'; ctx.fill(); }
    if (inner) { ctx.save(); rr(-196, -160, 380, 526, 30); ctx.clip(); inner(); ctx.restore(); }
  }
  if (w > 6) { rr(-196, -160, w, 526, 30); ctx.fillStyle = C.white; ctx.fill(); rr(-196 + w - 24, -160, 24, 526, [0, 30, 30, 0]); ctx.fillStyle = C.gum; ctx.fill(); rr(-196 + w - 70, -120, 22, 170, 11); ctx.fillStyle = STEEL_D; ctx.fill(); }
  if (sd > 6) { rr(-196 - sd, -170, sd + 14, 546, 26); ctx.fillStyle = COAT_D; ctx.fill(); rr(-196 - sd + 12, -150, sd - 10, 506, 18); ctx.fillStyle = C.gum; ctx.fill();
    for (const sy of [-60, 120]) { rr(-196 - sd + 16, sy, sd - 18, 22, 8); ctx.fillStyle = COAT_D; ctx.fill(); }
    rr(-200, -160, 16, 526, 6); ctx.fillStyle = C.white; ctx.fill();                       // fridge side wall
    for (const hy of [-130, 320]) { rr(-206, hy, 22, 34, 6); ctx.fillStyle = STEEL_D; ctx.fill(); } }   // hinges
  ctx.restore();
}

/** milk carton (white, blue gable top, "MILK" in blue). ~160x330 px at s = 1, origin = centre */
export function milkCarton(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-74, -170, 148, 26, 6); ctx.fillStyle = C.shirtShade; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-80, -70); ctx.lineTo(-60, -148); ctx.lineTo(60, -148); ctx.lineTo(80, -70); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-80, -72, 160, 240, 12); ctx.fillStyle = C.white; ctx.fill(); rr(44, -72, 36, 240, [0, 12, 12, 0]); ctx.fillStyle = C.gum; ctx.fill();
  rr(-80, -72, 160, 40, [12, 12, 0, 0]); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.fillStyle = C.shirt; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('MILK', -4, 40);
  ell(-4, 112, 40, 22, C.sky);
  ctx.restore();
}

/** a glass of milk with something IN it: neutral glass (no blue), opaque milk, inner() draws the submerged thing in the glass' local coords
 *  (origin = glass centre, ~150x210 px inner space at s = 1), then the milk goes over it, semi-opaque, with a white surface.
 *  fill 0..1 = milk level, milk 0..1 = how opaque the milk looks over the thing (0.45 default) */
export function milkDunk(x, y, s = 1, fill = 0.8, t = 0, inner = null, milk = 0.45) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const body = () => { ctx.beginPath(); ctx.moveTo(-85, -115); ctx.lineTo(85, -115); ctx.lineTo(68, 105); ctx.quadraticCurveTo(66, 118, 52, 118); ctx.lineTo(-52, 118); ctx.quadraticCurveTo(-66, 118, -68, 105); ctx.closePath(); };
  body(); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.save(); ctx.scale(0.88, 0.92); body(); ctx.fillStyle = '#EEEAE2'; ctx.fill(); body(); ctx.clip(); ctx.scale(1 / 0.88, 1 / 0.92);
  const lv = lerp(110, -100, clamp(fill)), surf = (xx) => lv + Math.sin(xx * 0.05 + t * 4) * 4;
  const milkPath = () => { ctx.beginPath(); ctx.moveTo(-120, 240); for (let xx = -120; xx <= 120; xx += 12) ctx.lineTo(xx, surf(xx)); ctx.lineTo(120, 240); ctx.closePath(); };
  milkPath(); ctx.fillStyle = MILKY; ctx.fill();                       // opaque milk base (blue = water in this channel)
  if (inner) inner();
  ctx.save(); ctx.globalAlpha = milk; milkPath(); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  ctx.beginPath(); for (let xx = -120; xx <= 120; xx += 12) xx === -120 ? ctx.moveTo(xx, surf(xx)) : ctx.lineTo(xx, surf(xx)); ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.stroke();
  rr(-62, -84, 14, 168, 7); ctx.fillStyle = C.white; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  ctx.restore();
}

/** small paper cup (white, pink band) with a frothy off-white liquid (saliva) + little bubbles at the top. inner() draws what sits in it
 *  (local coords, origin = cup centre; the rim is at y = -85), drawn between the back rim and the cup front so it pokes out
 *  of the top. ~190x190 px at s = 1. sc = pop-in */
export function smallCup(x, y, s = 1, sc = 1, inner = null) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ell(0, -85, 92, 20, C.gumEdge); ell(0, -82, 80, 14, SPIT);
  if (inner) inner();
  for (const [bx, by, br] of [[-52, -84, 9], [-30, -78, 6], [44, -82, 8], [62, -88, 5]]) { circle(bx, by, br + 3, C.gumEdge); circle(bx, by, br, C.white); }
  ctx.beginPath(); ctx.moveTo(-92, -85); ctx.lineTo(-66, 90); ctx.quadraticCurveTo(0, 100, 66, 90); ctx.lineTo(92, -85); ctx.quadraticCurveTo(0, -60, -92, -85); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(52, -72); ctx.lineTo(92, -85); ctx.lineTo(66, 90); ctx.quadraticCurveTo(52, 93, 40, 95); ctx.closePath(); ctx.fillStyle = C.gum; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-84, -30); ctx.quadraticCurveTo(0, -12, 84, -30); ctx.lineTo(79, 4); ctx.quadraticCurveTo(0, 22, -79, 4); ctx.closePath(); ctx.fillStyle = C.pinkLight; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-92, -85); ctx.quadraticCurveTo(0, -60, 92, -85); ctx.strokeStyle = C.gumEdge; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
}

/** "see a dentist" badge: white disc, ink ring, a smiling cartoon tooth + a red medical cross (no person, no tools).
 *  ~300 px at s = 1. sc = pop-in */
export function dentistBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  toothX(-14, 16, 0.6, { face: 'smile' });
  ctx.save(); ctx.translate(74, -62); circle(0, 0, 40, C.white); rr(-12, -32, 24, 64, 5); ctx.fillStyle = C.red; ctx.fill(); rr(-32, -12, 64, 24, 5); ctx.fill(); ctx.restore();
  ctx.restore();
}

/** comic "POP!" star (graphic): yellow spiky star, ink outline, ink text. ~380 px at s = 1. sc = pop-in */
export function popStar(x, y, s = 1, sc = 1, t = 0, text = 'POP!') {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(-0.12 + Math.sin(t * 3) * 0.03); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  ctx.beginPath(); for (let i = 0; i < 22; i++) { const an = i * Math.PI / 11 - Math.PI / 2, rad = i % 2 ? 120 : 190 * (0.85 + 0.15 * rnd(i + 5)); ctx.lineTo(Math.cos(an) * rad, Math.sin(an) * rad); } ctx.closePath();
  ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.font = '900 92px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(text, 0, 6);
  ctx.restore();
}

/** flat airliner icon (graphic), side view facing right: white body + ink outline, blue tail and wing, sky-blue windows.
 *  ~420x200 px at s = 1. rot tilts it (negative = climbing). sc = pop-in */
export function airplane(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineWidth = 9; ctx.strokeStyle = C.ink;
  const poly = (P, col) => { ctx.beginPath(); P.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke(); };
  poly([[-150, -20], [-200, -112], [-150, -112], [-90, -24]], C.shirt);
  poly([[-40, -8], [40, -8], [-70, -70], [-104, -70]], C.shirtShade);
  ctx.beginPath(); ctx.moveTo(-200, -30); ctx.lineTo(150, -34); ctx.quadraticCurveTo(212, -30, 214, 4); ctx.quadraticCurveTo(206, 34, 150, 36); ctx.lineTo(-170, 30); ctx.quadraticCurveTo(-210, 26, -210, -2); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
  for (let wx = -130; wx <= 100; wx += 38) circle(wx, -6, 9, C.sky);
  ctx.beginPath(); ctx.moveTo(158, -24); ctx.quadraticCurveTo(190, -22, 198, -6); ctx.lineTo(160, -6); ctx.closePath(); ctx.fillStyle = C.shirtShade; ctx.fill();
  poly([[-30, 12], [50, 12], [-20, 96], [-64, 96]], C.shirt);
  ctx.restore();
}

/** next-episode tease (ears pop): a round lens with a side-view head (facing right) cut open to show the ear, the throat
 *  and the thin tube linking them (eustachian tube). tube 0..1 = flat yellow glow along the tube; flow = film-time phase of
 *  air bubbles running along it (-1 = none); ear / throat 0..1 = yellow rings on them. r = lens radius. sc = pop-in */
export const EAR = { ear: [-70, -20], mid: [-16, -6], naso: [96, 22], throat: [70, 200] };

export function earCut(x, y, r, { tube = 0, flow = -1, ear = 0, throat = 0, sc = 1, t = 0 } = {}) {
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#DCEFF7'; ctx.fillRect(-320, -320, 640, 640);
    const head = () => { ctx.beginPath(); ctx.moveTo(-80, 340); ctx.lineTo(-96, 150); ctx.bezierCurveTo(-250, 90, -260, -250, -40, -280); ctx.bezierCurveTo(110, -296, 190, -200, 186, -110);
      ctx.quadraticCurveTo(196, -70, 228, -14); ctx.quadraticCurveTo(232, 6, 192, 12); ctx.quadraticCurveTo(204, 40, 192, 60); ctx.quadraticCurveTo(206, 80, 190, 100);
      ctx.quadraticCurveTo(188, 150, 130, 160); ctx.lineTo(120, 340); ctx.closePath(); };
    ctx.beginPath(); ctx.ellipse(10, 400, 260, 110, 0, Math.PI, TAU); ctx.fillStyle = C.shirt; ctx.fill();
    head(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.save(); head(); ctx.clip(); ell(-80, -200, 220, 130, C.hair, -0.2); ell(-200, -60, 70, 150, C.hair, 0.1); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-120, -250); ctx.quadraticCurveTo(-30, -280, 60, -262); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 12; ctx.stroke();
    // inside: nose cavity + throat (pink), ear canal + middle ear, the tube
    const TH = [[150, 0], [EAR.naso[0], EAR.naso[1]], [72, 90], [64, 200], [60, 340]], TB = [[EAR.mid[0], EAR.mid[1]], [36, 4], [EAR.naso[0], EAR.naso[1]]];
    if (throat > 0) { ctx.save(); ctx.globalAlpha = clamp(throat); line(TH.slice(1), C.ink, 92); line(TH.slice(1), C.yellow, 80); ctx.restore(); }
    line(TH, C.pinkDark, 56); line(TH, C.pink, 42); line([[140, -6], [100, 14], [80, 80]], C.pinkLight, 10);
    if (tube > 0) { ctx.save(); ctx.globalAlpha = clamp(tube); line(TB, C.ink, 52); line(TB, C.yellow, 42); ctx.restore(); }
    line(TB, C.pinkDark, 24); line(TB, C.pink, 14);
    line([[EAR.ear[0], EAR.ear[1]], [EAR.mid[0] - 14, EAR.mid[1] - 4]], C.mouth, 18);
    circle(EAR.mid[0], EAR.mid[1], 20, C.pinkDark); circle(EAR.mid[0], EAR.mid[1], 13, C.pink);
    if (flow >= 0) for (let k = 0; k < 3; k++) {
      const u = (flow * 0.8 + k / 3) % 1, P = u < 0.5 ? [lerp(TB[0][0], TB[1][0], u * 2), lerp(TB[0][1], TB[1][1], u * 2)] : [lerp(TB[1][0], TB[2][0], u * 2 - 1), lerp(TB[1][1], TB[2][1], u * 2 - 1)];
      circle(P[0], P[1], 10, C.ink); circle(P[0], P[1], 7, C.white);
    }
    // outer ear (on top: the side of the head) with a cut notch so the canal shows
    if (ear > 0) { ctx.save(); ctx.globalAlpha = clamp(ear); ctx.beginPath(); ctx.ellipse(EAR.ear[0] - 22, EAR.ear[1] + 6, 70, 92, 0.15, 0, TAU); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
    ctx.beginPath(); ctx.ellipse(EAR.ear[0] - 22, EAR.ear[1] + 6, 44, 66, 0.15, 0.5 * Math.PI, 1.5 * Math.PI + 0.9); ctx.lineWidth = 26; ctx.strokeStyle = C.skinShade; ctx.stroke();
    ctx.beginPath(); ctx.ellipse(EAR.ear[0] - 22, EAR.ear[1] + 6, 44, 66, 0.15, 0.5 * Math.PI, 1.5 * Math.PI + 0.9); ctx.lineWidth = 14; ctx.strokeStyle = C.skin; ctx.stroke();
    // face: eye, brow, cheek, smile (profile)
    ell(120, -100, 12, 15, C.ink); circle(124, -105, 4, C.white);
    ctx.beginPath(); ctx.moveTo(96, -138); ctx.quadraticCurveTo(122, -150, 150, -142); ctx.strokeStyle = C.hair; ctx.lineWidth = 11; ctx.stroke();
    ctx.globalAlpha = 0.3; ell(130, -30, 28, 16, C.pink); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(160, 64); ctx.quadraticCurveTo(178, 74, 190, 64); ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
  }, '#DCEFF7');
}

// ═════════════════════════ EARS POP SET (2026-11-10-body-8 "ears pop") ═════════════════════════
/** hand cupped at the ear (right arm): "what was that?" / listening / a sore ear */
ARM.ear = { e: [250, -150], h: [150, -330] };
/** both arms stretched up beside the head (a big yawn / stretch). Use for arm and armL */
ARM.stretch = { e: [230, -250], h: [200, -470] };
/** arm held out level, hand to the side (pass finger: Math.PI / 2 to point sideways) */
ARM.side = { e: [250, -60], h: [330, -60] };

const MUF = '#A79E90';

const EZ = { drum: -150, pocket: [-15, -20, 140, 135], tube: [[70, 95], [120, 160], [160, 205], [215, 240]], throatX: 260 };

const polyAt = (P, u) => {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
  let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = clamp(d / L[i]); return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } d -= L[i]; }
  return P[P.length - 1];
};

/** sound waves (graphic): three arcs travelling out from (x, y) along ang, fading in and out (never pop).
 *  muffle 0..1 turns them grey, wobbly and fainter (muffled hearing). size scales the reach (~220 px at 1). t = film time */
export function soundWaves(x, y, ang, t, a = 1, muffle = 0, size = 1) {
  if (a <= 0) return;
  const m = clamp(muffle);
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang); ctx.lineCap = 'round';
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.9 + i / 3) % 1, R = lerp(40, 220, u) * size;
    ctx.globalAlpha = clamp(a) * Math.min(1, u * 5) * (1 - u) * lerp(1, 0.6, m);
    ctx.beginPath();
    for (let j = 0; j <= 28; j++) { const th = lerp(-0.6, 0.6, j / 28), rad = R + Math.sin(th * 34 + t * 9 + i) * 11 * m * size; const px = Math.cos(th) * rad, py = Math.sin(th) * rad; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = m > 0.5 ? MUF : C.ink; ctx.lineWidth = 13 * size; ctx.stroke();
  }
  ctx.restore();
}

/** little wooden speaker (prop): box with a darker side, two ink cones that thump with beat 0..1. ~200x280 px at s = 1. sc = pop-in */
export function speaker(x, y, s = 1, sc = 1, beat = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-100, -140, 200, 280, 26); ctx.fillStyle = WOOD_D; ctx.fill(); rr(-100, -140, 176, 280, 26); ctx.fillStyle = WOOD; ctx.fill();
  circle(-12, -62, 40, C.ink); circle(-12, -62, 16 + 4 * beat, '#3A3A42');
  circle(-12, 50, 62 + 3 * beat, C.ink); circle(-12, 50, 26 + 6 * beat, '#3A3A42'); ell(-30, 30, 10, 6, C.white + '55', -0.6);
  ctx.restore();
}

/** middle-ear close-up lens (side cut, outside on the LEFT): the ear canal (outside air, pale blue) ends at the eardrum
 *  (pink membrane); behind it the middle-ear pocket of air (pale blue) with the tiny ear bones; from the pocket's lower
 *  right the tube (eustachian) runs down to the throat (pink passage, right). Air is always pale blue.
 *  o = { bow -1..1 (eardrum bent: + = pushed inward), drum / pocket / tube / throat 0..1 (yellow highlight rings),
 *  open 0..1 (tube opens: a blue air channel through it; 0 = shut, a closed seam), flow (film-time phase of air bubbles
 *  running UP the tube from the throat into the pocket, -1 = none), air 0..1 (bubble alpha), press 0..1 (red pressure arrows
 *  in the canal pushing on the eardrum), even 0..1 (two equal blue arrows, one each side of the eardrum: pressure evened out),
 *  wave (-1 or film time: sound waves in the canal), muffle 0..1, sc (pop-in), t }.
 *  Returns screen points (at sc = 1): drum, pocket, tube (its middle), throat, canal */
export function earZoom(x, y, r, o = {}) {
  const { bow = 0, drum = 0, pocket = 0, tube = 0, open = 0, throat = 0, flow = -1, air = 1, press = 0, even = 0, wave = -1, muffle = 0, sc = 1, t = 0 } = o;
  const k = r / 400, P = (px, py) => [x + px * k, y + py * k];
  const out = { drum: P(EZ.drum + bow * 45, 0), pocket: P(EZ.pocket[0], EZ.pocket[1]), tube: P(...polyAt(EZ.tube, 0.5)), throat: P(EZ.throatX, 150), canal: P(-300, 0) };
  if (sc <= 0 || r <= 0) return out;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = C.skin; ctx.fillRect(-420, -420, 840, 840);
    ell(-230, -270, 190, 80, SKIN_HI, -0.35); ell(60, 340, 120, 50, C.skinShade, -0.3);
    // ear canal (outside air)
    rr(-440, -80, 300, 160, 34); ctx.fillStyle = C.skinShade; ctx.fill(); rr(-440, -66, 292, 132, 26); ctx.fillStyle = AIR; ctx.fill();
    // throat passage
    const TH = [[EZ.throatX, -460], [EZ.throatX, 460]];
    if (throat > 0) { ctx.save(); ctx.globalAlpha = clamp(throat); line(TH, C.ink, 196); line(TH, C.yellow, 180); ctx.restore(); }
    line(TH, C.pinkDark, 150); line(TH, C.pink, 130); line(TH, AIR, 66); line([[EZ.throatX + 50, -440], [EZ.throatX + 50, 440]], C.pinkLight, 8);
    // the tube
    const TB = EZ.tube, op = clamp(open);
    if (tube > 0) { ctx.save(); ctx.globalAlpha = clamp(tube); line(TB, C.ink, 106); line(TB, C.yellow, 92); ctx.restore(); }
    line(TB, C.pinkDark, 66); line(TB, C.pink, 50);
    if (op < 1) { ctx.save(); ctx.globalAlpha = 1 - op; line(TB, C.pinkDark, 7); ctx.restore(); }
    // middle-ear pocket (air)
    const [px, py, prx, pry] = EZ.pocket;
    ell(px, py, prx + 14, pry + 14, C.pinkDark); ell(px, py, prx, pry, AIR);
    if (op > 0.02) line([[40, 60], ...TB, [EZ.throatX, 250]], AIR, 32 * op);
    if (pocket > 0) { ctx.save(); ctx.globalAlpha = clamp(pocket); ctx.beginPath(); ctx.ellipse(px, py, prx + 40, pry + 40, 0, 0, TAU); ctx.lineWidth = 30; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 18; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
    // tiny ear bones on the eardrum
    const dx = EZ.drum + bow * 45, OS = [[dx, 0], [-92, -48], [-36, -64], [6, -30]];
    line(OS, BONE_D, 26); line(OS, BONE, 15); circle(-92, -48, 18, BONE_D); circle(-92, -48, 12, BONE); circle(6, -30, 16, BONE_D); circle(6, -30, 10, BONE);
    // eardrum
    const drumPath = () => { ctx.beginPath(); ctx.moveTo(EZ.drum, -128); ctx.quadraticCurveTo(EZ.drum + bow * 90, 0, EZ.drum, 128); };
    if (drum > 0) { ctx.save(); ctx.globalAlpha = clamp(drum); drumPath(); ctx.lineWidth = 58; ctx.strokeStyle = C.ink; ctx.stroke(); drumPath(); ctx.lineWidth = 44; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
    drumPath(); ctx.lineWidth = 24; ctx.strokeStyle = C.pinkDark; ctx.stroke(); drumPath(); ctx.lineWidth = 12; ctx.strokeStyle = C.pinkLight; ctx.stroke();
    // air bubbles up the tube (throat -> pocket)
    if (flow >= 0 && air > 0) for (let i = 0; i < 3; i++) {
      const u = (flow * 0.9 + i / 3) % 1, [bx, by] = polyAt([[EZ.throatX, 250], ...TB.slice().reverse(), [40, 60]], u);
      ctx.save(); ctx.globalAlpha = clamp(air) * Math.min(1, u * 6, (1 - u) * 6); circle(bx, by, 17, C.ink); circle(bx, by, 12, C.white); ctx.restore();
    }
    if (wave >= 0) soundWaves(-430, 0, 0, wave, 1, muffle, 1.2);
    if (press > 0) for (const dy of [-34, 34]) flowArrow(-300 + 16 * Math.sin(t * 10) * press, dy, 150, 0, press, C.red, 20);
    if (even > 0) { flowArrow(-250, 0, 130, 0, even, C.sky, 22); flowArrow(-50, 62, 130, Math.PI, even, C.sky, 22); }
    ctx.restore();
  }, C.skin);
  return out;
}

/** light sky background (flat): pale blue with flat white clouds drifting left (t = film time) */
export function planeSky(t) {
  fillAll(C.sky);
  for (let i = 0; i < 6; i++) {
    const cx = ((rnd(i + 70) * 1500 - t * (60 + 50 * rnd(i + 80))) % 1500 + 1500) % 1500 - 210, cy = 200 + rnd(i + 90) * 1050, s = 0.7 + 0.6 * rnd(i + 99);
    ell(cx, cy, 120 * s, 46 * s, C.white); ell(cx - 50 * s, cy - 26 * s, 60 * s, 44 * s, C.white); ell(cx + 40 * s, cy - 34 * s, 70 * s, 52 * s, C.white);
  }
}


// ═════════════════════════ CALF CRAMP SET (tease for "charley horse") ═════════════════════════
/** lower-leg cutaway lens (side view, foot pointing right): rolled-up trouser at the top, shin, and the calf muscle
 *  (pink, on the back of the leg) with its tendon to the heel. clench 0..1: the muscle bunches up short and fat, its
 *  stripes squeeze together and the foot points down (a cramp; no injury, no face). ring 0..1 = yellow ring round the
 *  muscle. Returns { muscle: [x, y] } (screen px at sc = 1) */
export function calfLens(x, y, r, { clench = 0, ring = 0, sc = 1, t = 0 } = {}) {
  const k = r / 300, c = clamp(clench), my = lerp(-30, -70, c), out = { muscle: [x + (30 - 58 * 1.12) * k, y + (my * 1.12 - 10) * k] };
  if (sc <= 0 || r <= 0) return out;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.translate(30, -10); ctx.scale(1.12, 1.12); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const j = c > 0.5 ? Math.sin(t * 40) * 2 * c : 0;
    // foot (rotates down at the ankle)
    ctx.save(); ctx.translate(10, 196); ctx.rotate(0.38 * c);
    ctx.beginPath(); ctx.moveTo(-76, -40); ctx.lineTo(60, -34); ctx.quadraticCurveTo(196, -8, 214, 34); ctx.quadraticCurveTo(220, 66, 182, 70);
    ctx.lineTo(-60, 70); ctx.quadraticCurveTo(-98, 60, -90, 0); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
    rr(-60, 54, 242, 16, 8); ctx.fillStyle = C.skinShade; ctx.fill();
    ctx.restore();
    // leg
    const legPath = () => { ctx.beginPath(); ctx.moveTo(-100, -340); ctx.bezierCurveTo(-196 - 22 * c, -170, -176 - 10 * c, 40, -66, 170); ctx.lineTo(-62, 215);
      ctx.lineTo(84, 215); ctx.lineTo(84, 160); ctx.bezierCurveTo(98, 0, 104, -200, 108, -340); ctx.closePath(); };
    legPath(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.save(); legPath(); ctx.clip(); ell(80, -60, 46, 320, C.skinShade); ctx.restore();
    // calf muscle + tendon
    const rx = lerp(72, 98, c), ry = lerp(165, 118, c), mx = -58 + j;
    line([[mx + 8, my + ry - 20], [-44, 200]], C.skinShade, 22); line([[mx + 8, my + ry - 20], [-44, 200]], BONE_D, 12);
    if (ring > 0) { ctx.save(); ctx.globalAlpha = clamp(ring); ctx.beginPath(); ctx.ellipse(mx, my, rx + 34, ry + 34, 0.1, 0, TAU); ctx.lineWidth = 28; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 16; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
    ell(mx, my, rx + 10, ry + 10, MUSCLE_D, 0.1); ell(mx, my, rx, ry, C.pink, 0.1);
    ctx.save(); ctx.translate(mx, my); ctx.rotate(0.1);
    for (let i = -2; i <= 2; i++) { const xx = i * rx * 0.34, h = ry * Math.sqrt(Math.max(0, 1 - (xx / rx) ** 2)) * 0.82, b = lerp(0, 22, c) * (i % 2 ? 1 : -1);
      ctx.beginPath(); ctx.moveTo(xx, -h); ctx.quadraticCurveTo(xx + b, 0, xx, h); ctx.strokeStyle = MUSCLE_D; ctx.lineWidth = 7; ctx.stroke(); }
    ell(-rx * 0.45, -ry * 0.45, 14, ry * 0.28, C.pinkLight, 0.1);
    ctx.restore();
    // rolled-up trouser at the knee
    rr(-150, -400, 300, 150, [0, 0, 36, 36]); ctx.fillStyle = C.pants; ctx.fill(); rr(-156, -290, 312, 46, 20); ctx.fillStyle = C.pantsShade; ctx.fill();
    ctx.restore();
  }, C.bg);
  return out;
}

/** knot icon (graphic): a red rope tied in a loop, ink edge, with little squeeze strokes. tight 0..1 cinches the loop
 *  smaller and the strokes grow. ~340x200 px at s = 1. sc = pop-in */
export function knotIcon(x, y, s = 1, tight = 0, sc = 1) {
  if (sc <= 0) return;
  const q = clamp(tight), R = lerp(52, 34, q);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const A = () => { ctx.beginPath(); ctx.moveTo(-170, 40); ctx.bezierCurveTo(-60, 40, R, 10, R, -50); };
  const B = () => { ctx.beginPath(); ctx.moveTo(R, -50); ctx.arc(0, -50, R, 0, Math.PI, true); ctx.bezierCurveTo(-R, 10, 60, 40, 170, 40); };
  for (const [w, col] of [[46, C.ink], [30, C.red]]) { B(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
  for (const [w, col] of [[46, C.ink], [30, C.red]]) { A(); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); }
  if (q > 0) for (const an of [-2.4, -1.57, -0.74]) { const r0 = R + 50, r1 = r0 + 40 * q; line([[Math.cos(an) * r0, -50 + Math.sin(an) * r0], [Math.cos(an) * r1, -50 + Math.sin(an) * r1]], C.ink, 12); }
  ctx.restore();
}


// ═════════════════════════ CHARLEY HORSE SET (2026-11-14 "charley horse") ═════════════════════════
/** night version of home() (THE channel room, same layout): dimmed walls, dark window with a crescent moon + stars.
 *  MOON = the moon's centre (screen px) */
export const MOON = [860, 340];

export function nightHome() {
  home();
  ctx.save(); ctx.globalAlpha = 0.55; fillAll(C.navy); ctx.restore();
  rr(622, 252, 316, 396, 12); ctx.fillStyle = C.navy; ctx.fill();
  circle(MOON[0], MOON[1], 44, C.gum); circle(MOON[0] + 20, MOON[1] - 14, 40, C.navy);
  for (const [sx, sy] of [[680, 300], [720, 560], [880, 520], [660, 470]]) circle(sx, sy, 5, C.gum);
  ctx.fillStyle = '#6E7A86'; ctx.fillRect(772, 252, 14, 396); ctx.fillRect(622, 442, 316, 14);
}


/** big side view of the hero's lower leg from OUTSIDE (skin, no cutaway): rolled-up trouser at the top, foot pointing right,
 *  the calf bulging on the LEFT (back of the leg). flex 0..1 pulls the toes up toward the shin (the calf stretch);
 *  clench 0..1 bunches the calf up and points the foot down (a cramp, slight shiver). ~400x1000 px at s = 1, origin = mid-shin
 *  (trouser top -620, sole ≈ +380). Returns { calf: [x, y], toes: [x, y] } in screen px (for hands, knots, rings) */
export function legClose(x, y, s, { flex = 0, clench = 0, t = 0 } = {}) {
  const c = clamp(clench), f = clamp(flex), j = c > 0.5 ? Math.sin(t * 40) * 3 * c : 0, fa = 0.38 * c - 0.42 * f;
  const AX = 10, AY = 290, TX = 236, TY = 14;
  const out = { calf: [x + (-150 + j) * s, y + (-170 - 40 * c) * s],
    toes: [x + (AX + TX * Math.cos(fa) - TY * Math.sin(fa) + j) * s, y + (AY + TX * Math.sin(fa) + TY * Math.cos(fa)) * s] };
  ctx.save(); ctx.translate(x + j, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // foot (rotates at the ankle)
  ctx.save(); ctx.translate(AX, AY); ctx.rotate(fa); ctx.scale(1.15, 1.15);
  ctx.beginPath(); ctx.moveTo(-76, -40); ctx.lineTo(60, -34); ctx.quadraticCurveTo(196, -8, 214, 34); ctx.quadraticCurveTo(220, 66, 182, 70);
  ctx.lineTo(-60, 70); ctx.quadraticCurveTo(-98, 60, -90, 0); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  rr(-60, 54, 242, 16, 8); ctx.fillStyle = C.skinShade; ctx.fill();
  ell(188, 8, 16, 10, SKIN_HI, -0.4);
  ctx.restore();
  // leg
  const legPath = () => { ctx.beginPath(); ctx.moveTo(-120, -480); ctx.bezierCurveTo(-236 - 30 * c, -330 - 50 * c, -214 - 10 * c, 40, -80, 220); ctx.lineTo(-76, 320);
    ctx.lineTo(96, 320); ctx.lineTo(96, 240); ctx.bezierCurveTo(112, 40, 120, -240, 124, -480); ctx.closePath(); };
  legPath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); legPath(); ctx.clip(); ell(104, -80, 46, 380, C.skinShade); ctx.restore();
  ell(-150, -200 - 40 * c, 20, 90, SKIN_HI, 0.12);
  circle(66, 268, 20, C.skinShade); circle(66, 268, 13, C.skin);                 // ankle bone
  // rolled-up trouser at the knee
  rr(-190, -620, 380, 180, [0, 0, 40, 40]); ctx.fillStyle = C.pants; ctx.fill(); rr(-196, -470, 392, 56, 24); ctx.fillStyle = C.pantsShade; ctx.fill();
  ctx.restore();
  return out;
}


/** muscle close-up (graphic, side view): a pink bundle of 5 fibres with darker cross-stripes, white tendons out to two bone
 *  anchors at x ± w/2. sq 0..1 = the squeeze: the bundle gets shorter and fatter, its stripes bunch up and the tendons pull
 *  long (slight shiver above 0.5). ~w x 400 px. Returns the bundle's half-length in px */
export function fiberBundle(x, y, w, sq = 0, t = 0) {
  const q = clamp(sq), hl = lerp(w * 0.34, w * 0.24, q), hh = lerp(118, 158, q), j = q > 0.5 ? Math.sin(t * 38) * 2.5 * q : 0;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round';
  for (const sd of [-1, 1]) { rr(sd * w / 2 - 44, -200, 88, 400, 44); ctx.fillStyle = BONE_D; ctx.fill(); rr(sd * w / 2 - 34, -190, 68, 380, 34); ctx.fillStyle = BONE; ctx.fill(); }
  ctx.translate(j, 0);
  for (const sd of [-1, 1]) { line([[sd * (w / 2 - 30), 0], [sd * (hl - 20), 0]], BONE_D, 50); line([[sd * (w / 2 - 30), 0], [sd * (hl - 20), 0]], BONE, 36); }
  ell(0, 0, hl + 14, hh + 14, MUSCLE_D);
  const sp = lerp(48, 24, q), fh = hh * 0.42;
  for (let i = 0; i < 5; i++) {
    const fy = lerp(-hh * 0.7, hh * 0.7, i / 4), fl = Math.max(fh, hl * Math.sqrt(Math.max(0, 1 - (fy / (hh + 8)) ** 2)));
    ctx.save(); rr(-fl, fy - fh / 2, 2 * fl, fh, fh / 2); ctx.fillStyle = C.pink; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = MUSCLE_D; ctx.stroke(); ctx.clip();
    for (let xx = -fl + sp * 0.6 + (i % 2) * sp * 0.5; xx < fl; xx += sp) line([[xx, fy - fh], [xx, fy + fh]], MUSCLE_D, 6);
    ctx.restore();
  }
  ell(-hl * 0.35, -hh * 0.72, hl * 0.32, 12, C.pinkLight);
  ctx.restore();
  return hl;
}


/** little vertical lower-leg icon (skin, foot pointing right, navy cuff) for badges, in local px at s = 1 (~180x240).
 *  puff 0..1 = swollen calf, col = skin colour, dashed = ink dashed outline (numb) */
function legIcon(puff = 0, col = C.skin, dashed = false) {
  const p = clamp(puff);
  const leg = () => { ctx.beginPath(); ctx.moveTo(-46 - p * 14, -100); ctx.bezierCurveTo(-92 - p * 46, -50, -84 - p * 30, 20, -40, 46); ctx.lineTo(-38, 80);
    ctx.lineTo(70, 80); ctx.quadraticCurveTo(88, 60, 62, 48); ctx.lineTo(22, 40); ctx.bezierCurveTo(24, 0, 28, -60, 32 + p * 10, -100); ctx.closePath(); };
  leg(); ctx.fillStyle = col; ctx.fill();
  if (dashed) { ctx.setLineDash([16, 12]); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; leg(); ctx.stroke(); ctx.setLineDash([]); }
  rr(-66 - p * 16, -124, 118 + p * 26, 40, 12); ctx.fillStyle = C.pants; ctx.fill();
}

/** "when to see a doctor" symptom badges (white disc, ink ring, like symptom()): 'often' = a red knot inside a circular
 *  repeat arrow (frequent cramps), 'swell' = a puffy lower leg with small red out-arrows, 'numb' = a pale lower leg with a
 *  dashed outline. ~300 px at s = 1, sc = pop-in, t = film time */
export function crampBadge(kind, x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  if (kind === 'often') {
    ctx.save(); ctx.rotate(t * 1.2);
    ctx.beginPath(); ctx.arc(0, 0, 100, -0.2 * Math.PI, 1.35 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.stroke();
    const an = 1.35 * Math.PI, ex = Math.cos(an) * 100, ey = Math.sin(an) * 100, tx = -Math.sin(an), ty = Math.cos(an);
    ctx.beginPath(); ctx.moveTo(ex + tx * 34, ey + ty * 34); ctx.lineTo(ex - ty * 26, ey + tx * 26); ctx.lineTo(ex + ty * 26, ey - tx * 26); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    ctx.restore();
    knotIcon(0, 22, 0.36, 0.8);
  } else if (kind === 'swell') {
    const p = 0.85 + 0.15 * Math.sin(t * 6);
    ctx.save(); ctx.translate(14, 16); legIcon(p); ctx.restore();
    for (const [ax, ay, an] of [[-112, -30, Math.PI], [-96, 46, Math.PI * 0.85]]) {
      ctx.save(); ctx.translate(ax + Math.cos(an) * 4 * Math.sin(t * 6), ay); ctx.rotate(an);
      ctx.beginPath(); ctx.moveTo(26, 0); ctx.lineTo(0, -16); ctx.lineTo(0, 16); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); line([[-14, 0], [4, 0]], C.red, 10);
      ctx.restore();
    }
  } else {
    ctx.save(); ctx.translate(10, 16); legIcon(0, NUMB, true); ctx.restore();
  }
  ctx.restore();
}


/** next-episode tease (crying): round lens on a face close-up, front view: the hero's eye (upper left: blue iris, brow), a nose
 *  (lower right) and the tear duct, a thin pink tube from the eye's inner corner down beside the nose into the nostril.
 *  tear 0..1 = a pale-blue tear wells on the lower lid (0..0.5) and rolls down the cheek (0.5..1); flow = film-time phase of
 *  tear drops running down the duct into the nose (-1 = none); nose 0..1 = yellow ring round the nose; sc = pop-in */
const seg01 = (v, a, b) => clamp((v - a) / (b - a));

export function tearLens(x, y, r, { tear = 0, flow = -1, nose = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || r <= 0) return;
  const k = r / 300, E = [-118, -96];
  const DUCT = [[E[0] + 112, E[1] + 2], [16, -40], [30, 40], [44, 120], [60, 172]];
  const at = (u) => { const n = DUCT.length - 1, f = clamp(u) * n, i = Math.min(n - 1, Math.floor(f)), v = f - i; return [lerp(DUCT[i][0], DUCT[i + 1][0], v), lerp(DUCT[i][1], DUCT[i + 1][1], v)]; };
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = C.skin; ctx.fillRect(-320, -320, 640, 640);
    ctx.save(); ctx.globalAlpha = 0.3; ell(-140, 110, 70, 34, C.pink); ctx.restore();
    // brow
    ctx.beginPath(); ctx.moveTo(-226, -196); ctx.quadraticCurveTo(-130, -250, -20, -206); ctx.strokeStyle = C.hair; ctx.lineWidth = 28; ctx.stroke();
    // eye
    const almond = () => { ctx.beginPath(); ctx.moveTo(E[0] - 112, E[1]); ctx.quadraticCurveTo(E[0], E[1] - 112, E[0] + 112, E[1]); ctx.quadraticCurveTo(E[0], E[1] + 84, E[0] - 112, E[1]); ctx.closePath(); };
    ctx.save(); almond(); ctx.fillStyle = C.white; ctx.fill(); ctx.clip();
    circle(E[0] + 10, E[1] - 4, 46, C.shirt); circle(E[0] + 10, E[1] - 4, 22, C.ink); circle(E[0] + 24, E[1] - 18, 9, C.white);
    if (tear > 0) { ctx.globalAlpha = clamp(tear * 2) * 0.85; ell(E[0], E[1] + 36, 100, 14, C.sky); ctx.globalAlpha = 1; }
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(E[0] - 112, E[1]); ctx.quadraticCurveTo(E[0], E[1] - 112, E[0] + 112, E[1]); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(E[0] - 104, E[1] + 4); ctx.quadraticCurveTo(E[0], E[1] + 84, E[0] + 104, E[1] + 4); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 8; ctx.stroke();
    circle(E[0] + 100, E[1] + 2, 9, C.pinkLight);
    // nose (front view): side shade, wings, round tip, nostrils
    ctx.beginPath(); ctx.moveTo(56, -150); ctx.quadraticCurveTo(52, 40, 34, 130); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 12; ctx.stroke();
    for (const nx of [36, 148]) { circle(nx, 160, 38, C.skinShade); circle(nx, 155, 31, C.skin); }
    ell(92, 142, 64, 56, C.skinShade); ell(92, 136, 60, 52, C.skin); ell(104, 116, 20, 12, SKIN_HI, -0.3);
    ell(60, 184, 18, 9, C.mouth); ell(124, 184, 18, 9, C.mouth);
    // tear duct
    line(DUCT, MUSCLE_D, 26); line(DUCT, C.pinkLight, 15);
    if (flow >= 0) for (let i = 0; i < 3; i++) { const u = (flow * 0.9 + i / 3) % 1, [px, py] = at(u); ctx.save(); ctx.globalAlpha = Math.min(1, u * 6, (1 - u) * 6); circle(px, py, 13, WATER_D); circle(px, py, 9, C.sky); ctx.restore(); }
    // the tear on the cheek
    if (tear > 0) { const g = clamp(tear * 2), v = eoK(clamp(tear * 2 - 1)); drop(E[0] - 10, E[1] + 66 + v * 190, 0.45 + 0.35 * g, 0, 1 - seg01(tear, 0.9, 1)); }
    if (nose > 0) { ctx.save(); ctx.globalAlpha = clamp(nose); ctx.beginPath(); ctx.ellipse(92, 150, 122, 92, 0, 0, TAU); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
    ctx.restore();
  }, C.skin);
}

// ═════════════════════════ CRYING SET (2026-11-14 "what happens when you cry") ═════════════════════════
/** hand holding something at chest height (a tissue) / up at the nose (dabbing it). RIGHT arm */
ARM.chest = { e: [210, 40], h: [70, -60] };
ARM.nose = { e: [215, -60], h: [50, -222] };   // tissue just under the nose

/** yellow highlight ring (ink edge) round a point. a = alpha / pop */
export function hiRing(x, y, rx, ry, a = 1, rot = 0) {
  if (a <= 0 || rx <= 0 || ry <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.ellipse(x, y, Math.max(0, rx), Math.max(0, ry), rot, 0, TAU);
  ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore();
}

/** tear gland: a pink lobed cluster (~240x150 px at s = 1). dashed = ink dashed outline (it sits BEHIND the skin) */
export function glandIcon(x, y, s = 1, rot = 0, a = 1, dashed = true) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const LB = [[-62, 6, 36], [-24, -14, 42], [22, -10, 44], [62, 8, 34], [-20, 24, 36], [24, 24, 36]];
  for (const [lx, ly, r] of LB) circle(lx, ly, r + 7, C.pinkDark);
  for (const [lx, ly, r] of LB) circle(lx, ly, r, C.pink);
  for (const [lx, ly, r] of LB) ell(lx - r * 0.3, ly - r * 0.35, r * 0.32, r * 0.2, C.pinkLight, -0.4);
  if (dashed) { ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.beginPath(); ctx.ellipse(0, 6, 122, 74, 0, 0, TAU); ctx.stroke(); ctx.setLineDash([]); }
  ctx.restore();
}

/** big front-view diagram of ONE eye (the hero's left eye: nose bridge on the LEFT = inner corner, temple on the RIGHT =
 *  outer corner) in a round skin window (ink ring, radius 330 at s = 1). The tear gland sits behind the UPPER OUTSIDE corner
 *  (gland 0..1, dashed = behind the skin), tiny ducts drip onto the eye. flow = film-time phase of tear drops running from the
 *  gland across the eye to the drain hole at the inner corner (-1 = none); ring 0..1 = yellow ring on the gland; punct 0..1 =
 *  yellow ring on the drain hole; lid 0..1 blink; look -1..1 iris. GLAND_EYE = local points (scale by s) */
export const GLAND_EYE = { gland: [168, -150], punct: [-206, 74] };

const GE_FLOW = [[176, -84], [180, 6], [130, 70], [0, 122], [-130, 112], [-206, 74]];

export function glandEye(x, y, s, { gland = 1, ring = 0, flow = -1, lid = 0, punct = 0, look = 0, n = 4, t = 0 } = {}) {
  const Lc = clamp(lid), G = GLAND_EYE.gland, PU = GLAND_EYE.punct;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.clip();
  circle(0, 0, 340, C.skin);
  ctx.beginPath(); ctx.moveTo(-340, -140); ctx.quadraticCurveTo(-262, 80, -296, 340); ctx.lineTo(-360, 340); ctx.lineTo(-360, -140); ctx.closePath(); ctx.fillStyle = C.skinShade; ctx.fill();
  ell(30, 310, 330, 90, C.skinShade);
  ctx.save(); ctx.globalAlpha = 0.3; ell(160, 236, 80, 34, C.pink); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-230, -220); ctx.quadraticCurveTo(0, -330, 260, -230); ctx.strokeStyle = C.hair; ctx.lineWidth = 40; ctx.stroke();
  // crease above the lid
  ctx.beginPath(); ctx.moveTo(-220, 0); ctx.quadraticCurveTo(0, -200, 220, 0); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke();
  // the gland behind the upper outside corner + its tiny ducts down to the lid
  if (gland > 0) {
    ctx.save(); ctx.globalAlpha = clamp(gland);
    for (const [ax, bx] of [[130, 150], [170, 178], [208, 204]]) line([[ax, -100], [bx, -20]], C.pinkDark, 9);
    ctx.restore();
    glandIcon(G[0], G[1], 0.82, 0.22, gland);
  }
  const almond = () => { ctx.beginPath(); ctx.moveTo(-240, 50); ctx.quadraticCurveTo(0, -150, 240, 50); ctx.quadraticCurveTo(0, 250, -240, 50); ctx.closePath(); };
  ctx.save(); almond(); ctx.fillStyle = C.white; ctx.fill(); ctx.clip();
  const ix = look * 50;
  circle(ix, 52, 92, C.shirt); ctx.beginPath(); ctx.arc(ix, 52, 86, 0, TAU); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
  circle(ix, 52, 42, C.ink); circle(ix + 28, 26, 15, C.white);
  line([[-200, 112], [-80, 142], [80, 142], [200, 112]], C.sky, 12);   // the tear film along the lower lid
  const cy = lerp(-150, 250, Lc);
  ctx.beginPath(); ctx.moveTo(-260, 50); ctx.quadraticCurveTo(0, cy, 260, 50); ctx.lineTo(260, -300); ctx.lineTo(-260, -300); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.restore();
  ctx.beginPath(); ctx.moveTo(-240, 50); ctx.quadraticCurveTo(0, cy, 240, 50); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
  if (Lc > 0.85) for (const u of [0.25, 0.42, 0.58, 0.75]) { const bx = lerp(-240, 240, u), by = 50 + 2 * u * (1 - u) * (cy - 50); line([[bx, by], [bx + (u - 0.5) * 30, by + 32]], C.ink, 8); }
  ctx.beginPath(); ctx.moveTo(-236, 54); ctx.quadraticCurveTo(0, 250, 236, 54); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 9; ctx.stroke();
  ell(-226, 54, 16, 13, C.pinkLight);                          // inner corner
  circle(PU[0], PU[1], 9, C.mouth);                             // the drain hole (into the tear duct)
  if (flow >= 0) for (let i = 0; i < n; i++) {
    const u = (flow * 0.45 + i / n) % 1, [px, py] = polyAt(GE_FLOW, u);
    drop(px, py, 0.5, 0, Math.min(1, u * 8, (1 - u) * 8) * clamp(gland + 0.6));
  }
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 322, 0, TAU); ctx.clip(); hiRing(G[0] - 30, G[1] + 4, 128, 88, ring, 0.22); ctx.restore();   // stays inside the rim
  hiRing(PU[0], PU[1], 48, 40, punct);
  ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke();
  ctx.restore();
}


/** side-view head cutaway (facing right) in a round lens of radius r: the eye, the TEAR DUCT (pink tube) running from the eye
 *  down into the nose, the nose cavity and, at the back of the nose, the throat going down. Tear drops travel the path
 *  eye → duct → nose → back of nose → throat (TC_U marks: ductEnd, back, throat). flow = film-time phase (-1 = none),
 *  n drops, speed, from..reach = the stretch of path they run (0..1). duct / back / throat 0..1 = yellow highlights.
 *  lid 0..1 = blink, cry 0..1 = crying (eye shut, tear on the cheek, sad mouth). gland 0..1 = small gland above the eye.
 *  tcPt(x, y, r, [lx, ly]) / tcAt(x, y, r, u) give screen points (sc = 1) */
export const TC = { eye: [128, -98], duct: [154, -50], nose: [150, -6], back: [70, 12], throat: [62, 200] };

const TC_PATH = [[150, -86], [160, -44], [164, -6], [120, 6], [72, 14], [66, 90], [62, 200], [60, 330]];

export const TC_U = { ductEnd: 0.165, back: 0.357, throat: 0.736 };

export const tcPt = (x, y, r, p) => [x + p[0] * r / 300, y + p[1] * r / 300];

export const tcAt = (x, y, r, u) => tcPt(x, y, r, polyAt(TC_PATH, u));

export function tearCut(x, y, r, { duct = 0, back = 0, throat = 0, flow = -1, n = 3, speed = 1, from = 0, reach = TC_U.back, lid = 0, cry = 0, gland = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || r <= 0) return;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#DCEFF7'; ctx.fillRect(-320, -320, 640, 640);
    const head = () => { ctx.beginPath(); ctx.moveTo(-80, 340); ctx.lineTo(-96, 150); ctx.bezierCurveTo(-250, 90, -260, -250, -40, -280); ctx.bezierCurveTo(110, -296, 190, -200, 186, -110);
      ctx.quadraticCurveTo(196, -70, 228, -14); ctx.quadraticCurveTo(232, 6, 192, 12); ctx.quadraticCurveTo(204, 40, 192, 60); ctx.quadraticCurveTo(206, 80, 190, 100);
      ctx.quadraticCurveTo(188, 150, 130, 160); ctx.lineTo(120, 340); ctx.closePath(); };
    ctx.beginPath(); ctx.ellipse(10, 400, 260, 110, 0, Math.PI, TAU); ctx.fillStyle = C.shirt; ctx.fill();
    head(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.save(); head(); ctx.clip(); ell(-80, -200, 220, 130, C.hair, -0.2); ell(-200, -60, 70, 150, C.hair, 0.1); ctx.restore();
    ctx.beginPath(); ctx.moveTo(-120, -250); ctx.quadraticCurveTo(-30, -280, 60, -262); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 12; ctx.stroke();
    // outer ear
    ctx.beginPath(); ctx.ellipse(-92, -14, 44, 66, 0.15, 0, TAU); ctx.fillStyle = C.skinShade; ctx.fill(); ell(-88, -14, 30, 50, C.skin, 0.15);
    // highlights under the tubes
    const NOSE = [[204, -2], [150, -6], [110, 4], [70, 14]], THR = [[70, 14], [66, 90], [62, 200], [60, 340]];
    if (throat > 0) { ctx.save(); ctx.globalAlpha = clamp(throat); line(THR, C.ink, 86); line(THR, C.yellow, 74); ctx.restore(); }
    if (duct > 0) { ctx.save(); ctx.globalAlpha = clamp(duct); line(TC_PATH.slice(0, 3), C.ink, 48); line(TC_PATH.slice(0, 3), C.yellow, 38); ctx.restore(); }
    // nose cavity → back of the nose → throat (pink), the duct (thin pink) from the eye down into the nose
    line(NOSE, C.pinkDark, 62); line(THR, C.pinkDark, 54); line(NOSE, C.pink, 48); line(THR, C.pink, 40);
    line([[190, -14], [130, -10], [96, 4]], C.pinkLight, 10); line([[58, 40], [56, 160]], C.pinkLight, 8);
    line(TC_PATH.slice(0, 3), MUSCLE_D, 24); line(TC_PATH.slice(0, 3), C.pinkLight, 13);
    if (gland > 0) glandIcon(104, -150, 0.3, 0.3, gland, false);
    // tear drops along the path
    if (flow >= 0) for (let i = 0; i < n; i++) {
      const v = (flow * 0.7 * speed + i / n) % 1, u = lerp(from, reach, v), [px, py] = polyAt(TC_PATH, u);
      ctx.save(); ctx.globalAlpha = Math.min(1, v * 7, (1 - v) * 7); circle(px, py, 14, TEAR_D); circle(px, py, 10, C.sky); ctx.restore();
    }
    hiRing(TC.back[0] - 4, TC.back[1] + 2, 58, 48, back);
    // face: eye (blink / crying), brow, cheek, mouth
    const shut = Math.max(clamp(lid), clamp(cry));
    if (shut > 0.5) { ctx.beginPath(); ctx.arc(130, -104, 15, 0.2 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); }
    else { ell(132, -100, 13, 16, C.ink); circle(136, -105, 4, C.white); }
    ctx.beginPath(); ctx.moveTo(100, -140 + cry * 6); ctx.quadraticCurveTo(124, -150 - cry * 4, 152, -144 - cry * 8); ctx.strokeStyle = C.hair; ctx.lineWidth = 11; ctx.stroke();
    ctx.save(); ctx.globalAlpha = 0.3; ell(134, -34, 28, 16, C.pink); ctx.restore();
    if (cry > 0) { const u = (t * 0.7) % 1; line([[140, -86], [146, -4]], TEAR_D, 14); line([[140, -86], [146, -4]], C.sky, 8); drop(140 + 6 * u, -78 + 80 * u, 0.42, 0, clamp(cry) * Math.min(1, u * 6, (1 - u) * 6)); }
    ctx.beginPath(); if (cry > 0.5) { ctx.moveTo(162, 72); ctx.quadraticCurveTo(176, 60, 190, 70); } else { ctx.moveTo(160, 64); ctx.quadraticCurveTo(178, 74, 190, 64); }
    ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.stroke();
    ctx.restore();
  }, '#DCEFF7');
}


/** tiny molecule icon for what's IN an emotional tear (graphic, ink edge, ~150 px at s = 1). kind 'stress' = red hexagon
 *  ring with jittery zig-zags; 'calm' = two leaf-green linked hexagon rings (natural painkiller). sc = pop-in */
export function tearMolecule(kind, x, y, s = 1, sc = 1, rot = 0, t = 0) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const hex = (cx, cy, r) => { ctx.beginPath(); for (let i = 0; i < 6; i++) { const a = i * Math.PI / 3 + Math.PI / 6, px = cx + Math.cos(a) * r, py = cy + Math.sin(a) * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  const ring = (cx, cy, r, col) => { hex(cx, cy, r); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = col; ctx.stroke(); };
  if (kind === 'stress') {
    const j = Math.sin(t * 40) * 3;
    for (const a of [-2.3, -0.8, 0.8, 2.3]) { ctx.save(); ctx.rotate(a); const Z = [[58 + j, 0], [72, -12], [84, 10], [98 + j, -4]]; line(Z, C.ink, 16); line(Z, C.red, 8); ctx.restore(); }
    ring(0, 0, 46, C.red); circle(0, 0, 10, C.red);
  } else {
    line([[-32, 0], [32, 0]], C.ink, 22); line([[-32, 0], [32, 0]], C.leaf, 10);
    ring(-46, 0, 38, C.leaf); ring(46, 0, 38, C.leaf);
    ctx.save(); ctx.translate(46, -58); ctx.rotate(0.5); ell(0, 0, 13, 24, GERM_D); ell(0, 0, 9, 19, C.leaf); ctx.restore();
  }
  ctx.restore();
}


/** a white paper tissue (soft wavy top, grey fold lines), ~150x150 px at s = 1 */
export function tissue(x, y, s = 1, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const p = (k) => { ctx.beginPath(); ctx.moveTo(-70 * k, -58 * k); ctx.quadraticCurveTo(-36 * k, -86 * k, 0, -62 * k); ctx.quadraticCurveTo(36 * k, -40 * k, 72 * k, -66 * k);
    ctx.lineTo(64 * k, 62 * k); ctx.quadraticCurveTo(0, 80 * k, -64 * k, 62 * k); ctx.closePath(); };
  p(1.1); ctx.fillStyle = C.gumEdge; ctx.fill(); p(1); ctx.fillStyle = C.white; ctx.fill();
  line([[-30, -52], [-22, 58]], C.gumEdge, 6); line([[26, -48], [22, 60]], C.gumEdge, 6);
  ctx.restore();
}


/** next-episode tease (blushing): round lens with a cartoon face (NOT the hero: brown bob, green tee), neck and upper chest
 *  (scoop neckline). blush 0..1 = rosy cheeks; spread 0..1 = flat red bands fill down the neck (0..0.6) then the upper chest
 *  (0.6..1), lighter as they go down. t = film time (gentle pulse). sc = pop-in */
export function blushLens(x, y, r, { blush = 0, spread = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || r <= 0) return;
  const HB = '#7A5A3A', HB_D = '#5A4030', TEE_D = '#4E9A5C';
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#DCEFF7'; ctx.fillRect(-320, -320, 640, 640);
    rr(-150, -150, 300, 270, 120); ctx.fillStyle = HB_D; ctx.fill();                       // hair behind
    rr(-54, 20, 108, 200, 30); ctx.fillStyle = C.skin; ctx.fill(); ell(0, 230, 170, 110, C.skin);   // neck + upper chest
    const pu = 0.9 + 0.1 * Math.sin(t * 5), sp = clamp(spread);
    const band = (y0, y1, a, p) => { if (p <= 0) return; ctx.save(); ctx.globalAlpha = a * clamp(p) * pu; ctx.fillStyle = C.red; ctx.fillRect(-180, y0, 360, y1 - y0); ctx.restore(); };
    ctx.save(); ctx.beginPath(); ctx.rect(-56, 20, 112, 200); ctx.ellipse(0, 230, 170, 110, 0, 0, TAU); ctx.clip();
    band(40, 110, 0.5, seg01(sp, 0, 0.3)); band(110, 170, 0.42, seg01(sp, 0.3, 0.6)); band(170, 340, 0.34, seg01(sp, 0.6, 1));
    ctx.restore();
    ctx.beginPath(); ctx.moveTo(-300, 340); ctx.lineTo(-300, 220); ctx.quadraticCurveTo(-270, 166, -160, 160); ctx.lineTo(-104, 160); ctx.quadraticCurveTo(0, 360, 104, 160);
    ctx.lineTo(160, 160); ctx.quadraticCurveTo(270, 166, 300, 220); ctx.lineTo(300, 340); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
    ctx.beginPath(); ctx.moveTo(150, 340); ctx.lineTo(170, 200); ctx.quadraticCurveTo(260, 180, 300, 230); ctx.lineTo(300, 340); ctx.closePath(); ctx.fillStyle = TEE_D; ctx.fill();
    for (const sd of [-1, 1]) ell(sd * 128, -66, 22, 30, C.skinShade);
    ell(0, -80, 128, 136, C.skin);
    ctx.beginPath(); ctx.moveTo(-132, -60); ctx.quadraticCurveTo(-140, -220, 0, -222); ctx.quadraticCurveTo(140, -220, 132, -60); ctx.quadraticCurveTo(110, -150, 30, -150);
    ctx.quadraticCurveTo(-60, -150, -100, -110); ctx.quadraticCurveTo(-120, -90, -132, -60); ctx.closePath(); ctx.fillStyle = HB; ctx.fill();
    // face: shy smile, eyes glancing aside, raised brows
    for (const sd of [-1, 1]) { ell(sd * 46 - 6, -78, 12, 16, C.ink); circle(sd * 46 - 2, -84, 4, C.white); }
    ctx.strokeStyle = HB_D; ctx.lineWidth = 9; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 24, -118); ctx.quadraticCurveTo(sd * 46, -132, sd * 68, -120); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(4, -50); ctx.quadraticCurveTo(14, -34, 0, -30); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, 4); ctx.quadraticCurveTo(0, 18, 20, 4); ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.stroke();
    const b = clamp(blush);
    if (b > 0) { ctx.save(); ctx.globalAlpha = 0.6 * b * pu; for (const sd of [-1, 1]) ell(sd * 78, -24, 40 * (0.7 + 0.3 * b), 24 * (0.7 + 0.3 * b), C.red); ctx.restore();
      ctx.save(); ctx.globalAlpha = b; for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) line([[sd * 78 + k * 16 - 5, -32], [sd * 78 + k * 16 + 5, -16]], C.white, 5); ctx.restore(); }
    ctx.restore();
  }, '#DCEFF7');
}


// ═════════════════════════ BLUSHING SET (2026-11-14 "blush") ═════════════════════════
// hero face option: man({ blush 0..1 }) = red cheeks + white hatch glints + faint all-over flush; sweat 0..1 = awkward drop at the temple
const BB_HAIR = '#7A5A3A', BB_HAIR_D = '#5A4030', BB_TEE_D = '#4E9A5C', BB_COLLAR = '#86C892';

/** BUST points (local, scale by s): screen-right cheek, neck middle, upper chest (inside the open collar) */
export const BUST = { cheek: [78, -204], neck: [0, -60], chest: [0, 92] };

/** front-view bust of the "diagram person" (NOT the hero: brown bob, green button-up shirt with a collar), same look as
 *  blushLens. Origin = neck base, head top ≈ -405, shirt runs down past +1400 (let it leave the frame). cheek / neck / chest 0..1 =
 *  flat red flush on each place (gently pulsing). peek 0..1 = the collar opens a little wider (tasteful V, collarbone level) to
 *  show the upper chest. look -1..1 eyes, mouth 'smile' | 'flat' | 'o'. sc = pop-in */
export function blushBust(x, y, s = 1, { cheek = 0, neck = 0, chest = 0, peek = 0, look = 0, mouth = 'smile', t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pu = 0.9 + 0.1 * Math.sin(t * 5), pk = clamp(peek), vw = lerp(58, 92, pk), vd = lerp(66, 178, pk);
  rr(-160, -410, 320, 300, 130); ctx.fillStyle = BB_HAIR_D; ctx.fill();
  rr(-58, -140, 116, 180, 30); ctx.fillStyle = C.skin; ctx.fill(); ell(0, 120, 190, 120, C.skin);
  ctx.save(); ctx.beginPath(); ctx.rect(-58, -140, 116, 180); ctx.ellipse(0, 120, 190, 120, 0, 0, TAU); ctx.clip();
  if (neck > 0) { ctx.save(); ctx.globalAlpha = 0.5 * clamp(neck) * pu; ctx.fillStyle = C.red; ctx.fillRect(-80, -120, 160, 130); ctx.restore(); }
  if (chest > 0) { ctx.save(); ctx.globalAlpha = 0.42 * clamp(chest) * pu; ell(0, 70, 190, 130, C.red); ctx.restore(); }
  ctx.restore();
  // shirt with a V opening at the neck
  const shirt = () => { ctx.beginPath(); ctx.moveTo(-340, 1500); ctx.lineTo(-340, 150); ctx.quadraticCurveTo(-330, 20, -190, 6); ctx.lineTo(-vw, 0); ctx.lineTo(0, vd);
    ctx.lineTo(vw, 0); ctx.lineTo(190, 6); ctx.quadraticCurveTo(330, 20, 340, 150); ctx.lineTo(340, 1500); ctx.closePath(); };
  shirt(); ctx.fillStyle = C.leaf; ctx.fill();
  ctx.save(); shirt(); ctx.clip(); ctx.beginPath(); ctx.moveTo(230, 0); ctx.quadraticCurveTo(200, 400, 230, 1500); ctx.lineTo(400, 1500); ctx.lineTo(400, 0); ctx.closePath(); ctx.fillStyle = BB_TEE_D; ctx.fill(); ctx.restore();
  line([[0, vd], [0, 1500]], BB_TEE_D, 8);
  for (let by = vd + 60; by < 1400; by += 110) { circle(0, by, 13, BB_TEE_D); circle(0, by, 8, C.white); }
  // collar flaps (splay open with peek)
  for (const sd of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(sd * (vw + 16), -10); ctx.lineTo(sd * lerp(12, 46, pk), lerp(62, 118, pk)); ctx.lineTo(sd * (vw + lerp(70, 96, pk)), lerp(44, 58, pk)); ctx.closePath();
    ctx.fillStyle = BB_COLLAR; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = BB_TEE_D; ctx.stroke();
  }
  // head (same face as blushLens, moved up 180)
  ctx.save(); ctx.translate(0, -180);
  for (const sd of [-1, 1]) ell(sd * 128, -66, 22, 30, C.skinShade);
  ell(0, -80, 128, 136, C.skin);
  ctx.beginPath(); ctx.moveTo(-132, -60); ctx.quadraticCurveTo(-140, -220, 0, -222); ctx.quadraticCurveTo(140, -220, 132, -60); ctx.quadraticCurveTo(110, -150, 30, -150);
  ctx.quadraticCurveTo(-60, -150, -100, -110); ctx.quadraticCurveTo(-120, -90, -132, -60); ctx.closePath(); ctx.fillStyle = BB_HAIR; ctx.fill();
  for (const sd of [-1, 1]) { ell(sd * 46 + look * 8, -78, 12, 16, C.ink); circle(sd * 46 + 4 + look * 8, -84, 4, C.white); }
  ctx.strokeStyle = BB_HAIR_D; ctx.lineWidth = 9; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 24, -118); ctx.quadraticCurveTo(sd * 46, -132, sd * 68, -120); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(4, -50); ctx.quadraticCurveTo(14, -34, 0, -30); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 7; ctx.stroke();
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.beginPath();
  if (mouth === 'o') { ctx.stroke(); ell(0, 8, 14, 18, C.mouth); }
  else { if (mouth === 'flat') { ctx.moveTo(-18, 8); ctx.lineTo(18, 8); } else { ctx.moveTo(-20, 4); ctx.quadraticCurveTo(0, 18, 20, 4); } ctx.stroke(); }
  const b = clamp(cheek);
  if (b > 0) { ctx.save(); ctx.globalAlpha = 0.62 * b * pu; for (const sd of [-1, 1]) ell(sd * 78, -24, 40 * (0.7 + 0.3 * b), 24 * (0.7 + 0.3 * b), C.red); ctx.restore();
    ctx.save(); ctx.globalAlpha = b; for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) line([[sd * 78 + k * 16 - 5, -32], [sd * 78 + k * 16 + 5, -16]], C.white, 5); ctx.restore(); }
  ctx.restore();
  ctx.restore();
}


/** a face in a round lens (radius r) for skin-tone comparisons. tone 'light' (palette skin, short brown hair, blue tee) or
 *  'deep' (deep brown skin, short black curls, yellow-ochre tee). flush 0..1 = the blush on the cheeks: light skin turns red,
 *  deep skin turns a deeper, darker shade (not red). Shy smile; look -1..1. bg = lens colour; sc = pop-in */
const TF = { light: { skin: C.skin, shade: C.skinShade, hair: C.hair, flush: C.red, fa: 0.62, tee: C.shirt, teeD: C.shirtShade },
  deep: { skin: '#8D5A3C', shade: '#704328', hair: '#1E1612', flush: '#4A1F1A', fa: 0.6, tee: '#E0A53A', teeD: '#C68C28' } };

export function toneFace(x, y, r, { tone = 'light', flush = 0, look = 0, t = 0, sc = 1, bg = '#FFF1B8' } = {}) {
  if (sc <= 0 || r <= 0) return;
  const P = TF[tone] || TF.light;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.ellipse(0, 400, 280, 150, 0, Math.PI, TAU); ctx.fillStyle = P.tee; ctx.fill();
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 400, 280, 150, 0, Math.PI, TAU); ctx.clip(); ell(240, 330, 90, 160, P.teeD); ctx.restore();
    rr(-56, 120, 112, 150, 30); ctx.fillStyle = P.skin; ctx.fill();
    ctx.beginPath(); ctx.ellipse(0, 258, 58, 26, 0, 0, Math.PI); ctx.fillStyle = P.skin; ctx.fill();
    for (const sd of [-1, 1]) { ell(sd * 132, 0, 24, 32, P.shade); }
    ell(0, -10, 130, 142, P.skin);
    if (tone === 'deep') { for (const [cx, cy, cr] of [[-110, -100, 44], [-60, -140, 48], [0, -152, 50], [60, -140, 48], [110, -100, 44], [-128, -50, 30], [128, -50, 30]]) circle(cx, cy, cr, P.hair); }
    else { ctx.beginPath(); ctx.moveTo(-134, -20); ctx.quadraticCurveTo(-146, -160, 0, -158); ctx.quadraticCurveTo(140, -160, 134, -20); ctx.quadraticCurveTo(110, -96, 20, -92);
      ctx.quadraticCurveTo(-70, -90, -134, -20); ctx.closePath(); ctx.fillStyle = P.hair; ctx.fill(); }
    const pu = 0.92 + 0.08 * Math.sin(t * 5), f = clamp(flush);
    if (f > 0) { ctx.save(); ctx.globalAlpha = 0.12 * f; ell(0, 20, 118, 112, P.flush); ctx.restore();
      ctx.save(); ctx.globalAlpha = P.fa * f * pu; for (const sd of [-1, 1]) ell(sd * 72, 46, 40 * (0.7 + 0.3 * f), 25 * (0.7 + 0.3 * f), P.flush); ctx.restore(); }
    for (const sd of [-1, 1]) { ell(sd * 44 + look * 8, -4, 12, 16, C.ink); circle(sd * 44 + 4 + look * 8, -10, 4, C.white); }
    ctx.strokeStyle = tone === 'deep' ? P.hair : C.hair; ctx.lineWidth = 9; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 22, -42); ctx.quadraticCurveTo(sd * 44, -56, sd * 66, -44); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(4, 24); ctx.quadraticCurveTo(14, 40, 0, 44); ctx.strokeStyle = P.shade; ctx.lineWidth = 7; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-22, 76); ctx.quadraticCurveTo(0, 92, 22, 76); ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.stroke();
    if (f > 0) { ctx.save(); ctx.globalAlpha = f * (tone === 'deep' ? 0.7 : 1); for (const sd of [-1, 1]) for (const k of [-1, 0, 1]) line([[sd * 72 + k * 16 - 5, 36], [sd * 72 + k * 16 + 5, 54]], C.white, 5); ctx.restore(); }
    ctx.restore();
  }, bg);
}

/** flat love heart graphic (red, ink outline, light glint), ~220 px wide at s = 1. beat 0..1 swells it. sc = pop-in */
export function loveHeart(x, y, s = 1, sc = 1, beat = 0, rot = 0) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); const k = s * sc * (1 + 0.1 * beat); ctx.scale(k, k);
  const p = () => { ctx.beginPath(); ctx.moveTo(0, 90); ctx.bezierCurveTo(-170, -10, -110, -150, 0, -70); ctx.bezierCurveTo(110, -150, 170, -10, 0, 90); ctx.closePath(); };
  ctx.lineJoin = 'round'; p(); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  ell(-58, -62, 24, 13, C.pinkLight, -0.6);
  ctx.restore();
}


// ═════════════════════════ MOTION SICKNESS TEASE (2026-11-14 "blush" → next) ═════════════════════════
/** small boat icon on rolling waves (graphic, ink outline): red hull, white cabin with sky windows, yellow flag. Rocks + bobs
 *  with film time t. ~380x300 px at s = 1, origin = waterline centre. sc = pop-in */
export function seaBoat(x, y, s = 1, { t = 0, sc = 1, rock = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.translate(0, Math.sin(t * 2.6) * 10 * rock); ctx.rotate(Math.sin(t * 2.2) * 0.16 * rock);
  ctx.lineWidth = 9; ctx.strokeStyle = C.ink;
  line([[10, -60], [10, -200]], C.ink, 9);
  ctx.beginPath(); ctx.moveTo(14, -196); ctx.lineTo(80, -176); ctx.lineTo(14, -152); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.stroke();
  rr(-90, -110, 150, 80, 14); ctx.fillStyle = C.white; ctx.fill(); ctx.stroke();
  for (const wx of [-60, -16, 28]) { rr(wx - 14, -94, 28, 26, 8); ctx.fillStyle = C.sky; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-180, -34); ctx.lineTo(180, -34); ctx.quadraticCurveTo(150, 30, 100, 36); ctx.lineTo(-110, 36); ctx.quadraticCurveTo(-160, 30, -180, -34); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  line([[-150, -8], [150, -8]], C.white, 10);
  ctx.restore();
  for (let row = 0; row < 2; row++) {
    const pts = [], yy = 20 + row * 46, ph = t * (row ? -3 : 3);
    for (let px = -220; px <= 220; px += 10) pts.push([px, yy + Math.sin(px / 34 + ph) * 13]);
    line(pts, C.ink, 22); line(pts, row ? C.sky : C.shirt, 12);
  }
  ctx.restore();
}

/** queasy cartoon face badge (NOT the hero): round face in an ink ring, pale green tinge on the lower face, woozy wavy eyes,
 *  worried brows, wobbly mouth, and a drop of saliva at the mouth corner (drool 0..1 grows it and lets it slide a little).
 *  Little wobble marks either side. Nothing gross. ~320 px at s = 1. sc = pop-in, t = film time */
export function queasyFace(x, y, s = 1, { t = 0, drool = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 2.2) * 0.06); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 160, C.ink); circle(0, 0, 148, C.skin);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 148, 0, TAU); ctx.clip(); ctx.globalAlpha = 0.45; ell(0, 70, 150, 90, '#9FD39A'); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-120, -80); ctx.quadraticCurveTo(-40, -170, 60, -140); ctx.quadraticCurveTo(130, -120, 130, -70); ctx.quadraticCurveTo(60, -110, -120, -80); ctx.closePath(); ctx.fillStyle = BB_HAIR; ctx.fill();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
  for (const sd of [-1, 1]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const px = sd * 50 - 26 + k * 6.5, py = -14 + Math.sin(k * 1.4 + t * 6) * 5; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  ctx.lineWidth = 8; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 24, -50 + 2); ctx.quadraticCurveTo(sd * 46, -66, sd * 70, -56); ctx.stroke(); }
  ctx.strokeStyle = C.mouth; ctx.beginPath(); for (let k = 0; k <= 10; k++) { const px = -36 + k * 7.2, py = 62 + Math.sin(k * 1.3) * 7; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke();
  const dl = clamp(drool);
  if (dl > 0) drop(40, 84 + 34 * dl, 0.75 * (0.5 + 0.5 * dl), 0, dl);
  ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 205, -20); const W2 = [[0, -50], [sd * 14, -25], [0, 0], [sd * 14, 25], [0, 50]]; line(W2, C.ink, 10); ctx.restore(); }
  ctx.restore();
}


// ═════════════════════════ MOTION SICKNESS SET (2026-11-14-body-4 "motion sickness") ═════════════════════════
const CAR = '#E0956B', CAR_D = '#C8734A', CAR_DK = '#A85E3A', SEAT = '#5A4A44', SEAT_D = '#4A3A34', TYRE = '#2A2A30', HUB = '#C9C2B5', ARCH = '#3A3A42';

const FIELD = '#D5E6B5', HILL = '#A9D08E', ROAD = '#8A8A92', ROAD_D = '#74747C', LEAF_D = '#4E9A5C', MS_SKIN_HI = '#F2CDB5';

/** (G) road trip outside, full frame: sky, drifting clouds, rolling hills on the horizon, a field with roadside trees and a
 *  road with dashes, all scrolling to the RIGHT (the car drives left). horizon / road = canvas y. speed scales the scroll.
 *  beforeTrees() draws after the field, before the trees (a sun on the horizon); dashes: false drops the lane dashes;
 *  treeDrop (px) sets the trees lower so their crowns stay under something sitting on the horizon */
export function roadScene(t, { horizon = 700, road = 1500, speed = 1, beforeTrees = null, dashes = true, treeDrop = 0 } = {}) {
  fillAll(C.sky);
  for (let i = 0; i < 4; i++) {
    const x = ((rnd(i + 1) * 1500 + t * 30 * speed) % 1500) - 210, y = horizon - 150 - rnd(i + 7) * Math.max(60, Math.min(500, horizon - 300));
    ell(x, y, 90, 32, C.white); ell(x + 46, y - 20, 58, 34, C.white);
  }
  const off = t * 40 * speed;
  ctx.fillStyle = HILL; ctx.beginPath(); ctx.moveTo(-300, horizon + 4);
  for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, horizon - 40 - 30 * Math.sin((x - off) / 150) - 14 * Math.sin((x - off) / 63));
  ctx.lineTo(W + 300, horizon + 4); ctx.closePath(); ctx.fill();
  ctx.fillStyle = FIELD; ctx.fillRect(-300, horizon, W + 600, H + 600 - horizon);
  if (beforeTrees) beforeTrees();   // e.g. a sun on the horizon (behind the trees)
  for (let i = 0; i < 6; i++) {
    const x = ((i * 250 + t * 520 * speed) % 1500) - 210, ty = Math.min(road - 30, horizon + 110 + treeDrop + (i % 2) * 50);
    rr(x - 13, ty - 90, 26, 90, 8); ctx.fillStyle = C.pot; ctx.fill();
    circle(x, ty - 150, 74, LEAF_D); circle(x - 8, ty - 158, 66, C.leaf); ell(x - 30, ty - 186, 20, 12, '#7CC489', -0.5);
  }
  ctx.fillStyle = ROAD; ctx.fillRect(-300, road, W + 600, 260); ctx.fillStyle = ROAD_D; ctx.fillRect(-300, road, W + 600, 18);
  if (dashes) for (let i = 0; i < 7; i++) { const x = ((i * 240 + t * 900 * speed) % 1680) - 300; rr(x, road + 110, 130, 16, 8); ctx.fillStyle = C.white; ctx.fill(); }
}

/** where a passenger sits in the car (local units): man({ ...carSeat(x, y, s, 'back' | 'front'), sit: true }) */
export const CAR_SEAT = { back: [190, -215], front: [-170, -215] };

export const carSeat = (x, y, s, k) => ({ x: x + CAR_SEAT[k][0] * s, y: y + CAR_SEAT[k][1] * s, s: 0.45 * s });

/** the car's seats (draw BEFORE the passengers, then carBody over them). Side cutaway, car faces LEFT. origin = door sill
 *  line under the B-pillar; ~1070 px wide, roof at -495, windows -460..-225 (sill), wheel centres at y +40 (r 98) at s = 1 */
export function carInside(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(60, -420, 270, 440, 50); ctx.fillStyle = SEAT; ctx.fill(); rr(60, -420, 60, 440, [50, 0, 0, 50]); ctx.fillStyle = SEAT_D; ctx.fill();
  rr(-290, -410, 220, 430, 50); ctx.fillStyle = SEAT; ctx.fill(); rr(-290, -410, 60, 430, [50, 0, 0, 50]); ctx.fillStyle = SEAT_D; ctx.fill();
  ctx.restore();
}

const CAR_WF = [[-360, -225], [-226, -460], [-20, -460], [-20, -225]], CAR_WB = [[20, -225], [20, -460], [228, -460], [362, -225]];

/** the car body (side cutaway, faces LEFT) with open window holes so the seats + passengers show. glassF / glassB 0..1 =
 *  how far the front / back window glass is up (0 = rolled all the way down). t = film time (wheels turn).
 *  handles: false hides the door handles (close-ups where they'd sit in the caption zone) */
export function carBody(x, y, s, { t = 0, glassF = 1, glassB = 1, spin = 1, handles = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const outer = () => { ctx.moveTo(-525, 40); ctx.lineTo(-535, -110); ctx.quadraticCurveTo(-530, -192, -450, -205); ctx.lineTo(-385, -215); ctx.lineTo(-242, -472);
    ctx.quadraticCurveTo(-230, -495, -200, -495); ctx.lineTo(220, -495); ctx.quadraticCurveTo(245, -495, 258, -472); ctx.lineTo(400, -232); ctx.lineTo(495, -215);
    ctx.quadraticCurveTo(535, -205, 535, -150); ctx.lineTo(530, 40); ctx.closePath(); };
  const poly = (P) => { ctx.moveTo(P[0][0], P[0][1]); for (const p of P.slice(1)) ctx.lineTo(p[0], p[1]); ctx.closePath(); };
  ell(0, 140, 580, 24, '#00000022');
  ctx.beginPath(); outer(); poly(CAR_WF); poly(CAR_WB); ctx.fillStyle = CAR; ctx.fill('evenodd');
  ctx.save(); ctx.beginPath(); outer(); ctx.clip(); ctx.fillStyle = CAR_D; ctx.fillRect(-560, -30, 1120, 90);
  ctx.beginPath(); ctx.moveTo(-226, -486); ctx.lineTo(230, -486); ctx.strokeStyle = '#ECAE8A'; ctx.lineWidth = 10; ctx.stroke(); ctx.restore();
  // glass: faint tint + two shine stripes, its top edge slides down as it opens
  for (const [P, g, sx] of [[CAR_WF, glassF, -300], [CAR_WB, glassB, 300]]) {
    if (g <= 0.01) continue;
    const top = lerp(-225, -460, clamp(g));
    ctx.save(); ctx.beginPath(); poly(P); ctx.clip();
    ctx.globalAlpha = 0.14; ctx.fillStyle = C.white; ctx.fillRect(-560, top, 1120, -225 - top);
    ctx.globalAlpha = 0.5; for (const [dx, w] of [[0, 26], [46, 12]]) { ctx.beginPath(); ctx.moveTo(sx + dx, top); ctx.lineTo(sx + dx + w, top); ctx.lineTo(sx + dx + w - 120, top + 260); ctx.lineTo(sx + dx - 120, top + 260); ctx.closePath(); ctx.fill(); }
    ctx.globalAlpha = 0.8; ctx.fillRect(-560, top, 1120, 7);
    ctx.restore();
  }
  for (const P of [CAR_WF, CAR_WB]) { ctx.beginPath(); poly(P); ctx.strokeStyle = CAR_DK; ctx.lineWidth = 12; ctx.stroke(); }
  for (const sx of [0, -385, 372]) line([[sx, sx ? -205 : -225], [sx, 30]], CAR_DK, 6);
  if (handles) for (const hx of [-120, 250]) { rr(hx, -182, 76, 20, 10); ctx.fillStyle = CAR_DK; ctx.fill(); }
  ell(-512, -140, 20, 34, C.yellow); rr(512, -176, 22, 74, 8); ctx.fillStyle = C.red; ctx.fill();
  rr(-560, -16, 96, 48, 22); ctx.fillStyle = HUB; ctx.fill(); rr(470, -16, 90, 48, 22); ctx.fill();
  for (const wx of [-330, 330]) {
    ctx.beginPath(); ctx.arc(wx, 40, 120, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = ARCH; ctx.fill();
    circle(wx, 40, 98, TYRE); circle(wx, 40, 54, HUB);
    for (let k = 0; k < 5; k++) { const an = -t * 9 * spin + k * TAU / 5; line([[wx + Math.cos(an) * 16, 40 + Math.sin(an) * 16], [wx + Math.cos(an) * 46, 40 + Math.sin(an) * 46]], '#9A9488', 10); }
    circle(wx, 40, 16, TYRE);
  }
  ctx.restore();
}

/** small phone with the screen to camera (a red play button on it: watching a video). ~300x560 at s = 1 */
export function phoneSmall(x, y, s = 1, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill(); rr(-124, -244, 248, 488, 24); ctx.fillStyle = C.sky; ctx.fill();
  circle(0, -10, 74, C.red); ctx.beginPath(); ctx.moveTo(-24, -46); ctx.lineTo(40, -10); ctx.lineTo(-24, 26); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  rr(-90, 120, 180, 20, 10); ctx.fillStyle = C.white; ctx.fill(); rr(-90, 120, 80, 20, 10); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** a sense as a little cartoon character (graphic, ink outlined): kind 'eye' (eyeball, blue iris) | 'ear' (skin ear with a
 *  face) | 'mouth' (pink lips, floating eyes above). Stubby ink legs + arms. ~280 px wide at s = 1, origin = body centre.
 *  o = { talk 0..1 (mouth open, animate it), mood 'n' | 'mad' | 'smug' | 'shock' | 'calm', look -1..1, arm 0..1 (right
 *  hand rises: an oath / a point), drool 0..1 (mouth only), shake 0..1, sc pop-in, t } */
export function senseBuddy(kind, x, y, s = 1, { t = 0, talk = 0, mood = 'n', look = 0, arm = 0, drool = 0, shake = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const R = kind === 'ear' ? [108, 150] : kind === 'mouth' ? [150, 90] : [134, 134];
  ctx.save(); ctx.translate(x + Math.sin(t * 42) * 7 * shake, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) { line([[sd * 40, R[1] - 16], [sd * 46, R[1] + 34]], C.ink, 13); ell(sd * 58, R[1] + 40, 32, 15, C.ink); }
  const limb = (sd, up) => { const sx = sd * (R[0] - 6), sy = kind === 'mouth' ? 0 : 20; const an = sd > 0 ? lerp(1.2, -0.8, up) : Math.PI - 1.2, len = lerp(86, 120, up);
    const hx = sx + Math.cos(an) * len, hy = sy + Math.sin(an) * len;
    if (up > 0) line([[sx, sy], [hx, hy]], C.white, 25);   // white halo so a raised arm reads on dark backgrounds
    line([[sx, sy], [hx, hy]], C.ink, 13);
    if (up > 0.3) { ctx.save(); ctx.globalAlpha = clamp((up - 0.3) / 0.4); ctx.translate(hx, hy); ctx.rotate(an + Math.PI / 2); rr(-13, -54, 26, 50, 13); ctx.fillStyle = C.ink; ctx.fill(); rr(-7, -48, 14, 40, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.restore(); }
    circle(hx, hy, 21, C.ink); circle(hx, hy, 13, C.white); };   // white cartoon gloves   // raised: open hand, fingers up
  limb(-1, 0); const raised = clamp(arm); if (raised <= 0) limb(1, 0);
  const brows = (y0, dx) => {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 13; ctx.beginPath();
    if (mood === 'mad') { ctx.moveTo(-dx - 34, y0 - 18); ctx.lineTo(-dx + 26, y0 + 4); ctx.moveTo(dx - 26, y0 + 4); ctx.lineTo(dx + 34, y0 - 18); }
    else if (mood === 'shock') { ctx.moveTo(-dx - 30, y0 - 14); ctx.quadraticCurveTo(-dx, y0 - 34, -dx + 30, y0 - 14); ctx.moveTo(dx - 30, y0 - 14); ctx.quadraticCurveTo(dx, y0 - 34, dx + 30, y0 - 14); }
    else if (mood === 'smug' || mood === 'calm') { ctx.moveTo(-dx - 30, y0 - 4); ctx.lineTo(-dx + 28, y0 - 8); ctx.moveTo(dx - 28, y0 - 8); ctx.lineTo(dx + 30, y0 - 4); }
    else { ctx.moveTo(-dx - 30, y0); ctx.quadraticCurveTo(-dx, y0 - 14, -dx + 30, y0); ctx.moveTo(dx - 30, y0); ctx.quadraticCurveTo(dx, y0 - 14, dx + 30, y0); }
    ctx.stroke();
  };
  const mouthAt = (mx, my, w) => {
    ctx.strokeStyle = C.mouth; ctx.lineWidth = 10;
    if (talk > 0) { ell(mx, my, w * 0.5, 7 + 18 * clamp(talk), C.mouth); return; }
    ctx.beginPath();
    if (mood === 'shock') { ell(mx, my + 4, w * 0.3, w * 0.38, C.mouth); return; }
    if (mood === 'mad') { ctx.moveTo(mx - w / 2, my + 8); ctx.quadraticCurveTo(mx, my - 8, mx + w / 2, my + 8); }
    else if (mood === 'smug') { ctx.moveTo(mx - w / 2, my); ctx.quadraticCurveTo(mx + 6, my + 18, mx + w / 2, my - 10); }
    else { ctx.moveTo(mx - w / 2, my); ctx.quadraticCurveTo(mx, my + 20, mx + w / 2, my); }
    ctx.stroke();
  };
  const dotEyes = (ey, dx, r = 1, closed = false) => {
    for (const sd of [-1, 1]) {
      if (closed) { ctx.beginPath(); ctx.arc(sd * dx, ey - 4, 15 * r, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.stroke(); continue; }
      ell(sd * dx + look * 6, ey, 13 * r, 17 * r, C.ink); circle(sd * dx + look * 6 + 5 * r, ey - 6 * r, 5 * r, C.white);
    }
  };
  if (kind === 'eye') {
    circle(0, 0, 144, C.ink); circle(0, 0, 132, C.white); ell(-62, -74, 26, 12, '#EEF5F8', -0.7);
    const ix = look * 44;
    circle(ix, -20, 62, C.shirtShade); circle(ix, -20, 54, C.shirt); circle(ix, -20, 27, C.ink); circle(ix + 20, -40, 11, C.white);
    brows(-176, 54); mouthAt(0, 78, 70);
  } else if (kind === 'ear') {
    const earP = () => { ctx.beginPath(); ctx.moveTo(-70, -128); ctx.bezierCurveTo(-24, -178, 116, -172, 120, -60); ctx.bezierCurveTo(124, 20, 78, 48, 66, 96);
      ctx.bezierCurveTo(54, 150, -6, 176, -42, 142); ctx.bezierCurveTo(-74, 108, -52, 62, -78, 22); ctx.bezierCurveTo(-110, -30, -108, -98, -70, -128); ctx.closePath(); };
    earP(); ctx.lineWidth = 24; ctx.strokeStyle = C.ink; ctx.stroke(); earP(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-58, -110); ctx.bezierCurveTo(-14, -148, 92, -140, 92, -62); ctx.bezierCurveTo(92, 0, 52, 26, 40, 78); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 20; ctx.stroke();
    ell(36, -126, 30, 11, MS_SKIN_HI, 0.3);
    ctx.save(); ctx.translate(14, 0); brows(-82, 26); ctx.restore();
    ctx.save(); ctx.translate(14, 0); dotEyes(-44, 26, 0.9, mood === 'calm'); ctx.restore(); mouthAt(24, 92, 48);
  } else {
    ell(0, 0, R[0] + 10, R[1] + 10, C.ink); ell(0, 0, R[0], R[1], C.pink); ell(-64, -54, 34, 11, C.pinkLight, -0.15);
    const op = talk > 0 ? 18 + 26 * clamp(talk) : mood === 'shock' ? 46 : 20;
    ell(0, 8, 112, op, C.mouth); if (op > 28) { ell(0, 8 + op * 0.45, 58, op * 0.42, C.pinkLight); rr(-62, 8 - op + 2, 124, 16, 6); ctx.fillStyle = C.white; ctx.fill(); }
    for (const sd of [-1, 1]) { ell(sd * 52, -150, 34, 38, C.ink); ell(sd * 52, -150, 27, 31, C.white); circle(sd * 52 + look * 9, -146, 13, C.ink); circle(sd * 52 + look * 9 + 5, -152, 5, C.white); }
    brows(-206, 52);
    const dl = clamp(drool); if (dl > 0) drop(120, 54 + 40 * dl, 0.7 * (0.5 + 0.5 * dl), 0, dl);
  }
  if (raised > 0) limb(1, raised);   // a raised arm goes in front of the body so it always reads
  ctx.restore();
}

/** speech bubble with a word (or text '#scribble' = an angry ink scribble + red "!"). Tail points at (tx, ty). sc = pop-in */
export function textBubble(text, x, y, w, h, tx, ty, sc = 1, size = 84, col = C.ink) {
  if (sc <= 0) return;
  bubble(x, y, w, h, tx, ty, sc);
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  if (text === '#scribble') { tangle(-36, 2, (w - 140) / 450, 1, C.ink); bigText('!', w / 2 - 54, 0, 92, C.red, 0.1); }
  else { ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px'; ctx.fillStyle = col; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.06); ctx.letterSpacing = '0px'; }
  ctx.restore();
}

/** tall level tube (graphic): white tube, ink rim, pale-blue liquid at level 0..1 with a wavy top + rising bubbles, a dashed
 *  ink mark line at mark 0..1. ~200x640 px at s = 1. Returns the mark's canvas y */
export function levelTube(x, y, s = 1, { level = 0.3, mark = 0.3, t = 0, sc = 1 } = {}) {
  const my = y + lerp(300, -300, mark) * s * sc;
  if (sc <= 0) return my;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-100, -320, 200, 640, 92); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-86, -306, 172, 612, 80); ctx.fillStyle = C.white; ctx.fill(); ctx.clip();
  const lv = lerp(300, -300, clamp(level));
  ctx.beginPath(); ctx.moveTo(-100, 330); for (let xx = -100; xx <= 100; xx += 10) ctx.lineTo(xx, lv + Math.sin(xx * 0.05 + t * 7) * 7); ctx.lineTo(100, 330); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
  for (let i = 0; i < 4; i++) { const u = (t * 0.5 + i / 4) % 1, by = lerp(300, lv + 20, u); if (by > lv + 14) { circle(-30 + i * 22, by, 9, WATER_D); circle(-30 + i * 22, by, 6, C.white); } }
  rr(-62, -270, 24, 520, 12); ctx.globalAlpha = 0.75; ctx.fillStyle = C.white; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
  const mk = lerp(300, -300, mark); ctx.setLineDash([24, 16]); line([[-120, mk], [120, mk]], C.ink, 9); ctx.setLineDash([]);
  ctx.restore();
  return my;
}

/** age icon (graphic person, NOT the hero): origin = between the feet. kid: big head, short body (~560 px tall), orange tee;
 *  adult: ~800 px tall, slate shirt. queasy 0..1 = green tinge, wavy eyes + mouth and a wobble. sc = pop-in */
export function ageIcon(x, y, s = 1, { kid = false, queasy = 0, t = 0, sc = 1, shirt = null } = {}) {
  if (sc <= 0 || s <= 0) return;
  const q = clamp(queasy);
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 3.2) * 0.05 * q); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  let [legH, bodyT, bodyW, hy, hr, col, colD] = kid ? [120, -330, 190, -440, 108, '#E0956B', '#C8734A'] : [270, -580, 240, -700, 98, '#5A6B8C', '#4A5A78'];
  if (shirt) [col, colD] = shirt;
  for (const lx of [-1, 1]) { rr(lx < 0 ? -bodyW * 0.38 : 6, -legH - 10, bodyW * 0.32, legH + 10, 24); ctx.fillStyle = C.pants; ctx.fill(); ell(lx * bodyW * 0.24, -4, bodyW * 0.2, 14, C.ink); }
  for (const sd of [-1, 1]) { rr(sd * (bodyW / 2 + 8) - 22, bodyT + 20, 44, (kid ? 170 : 250), 22); ctx.fillStyle = C.skin; ctx.fill(); rr(sd * (bodyW / 2 + 8) - 26, bodyT + 16, 52, 70, 22); ctx.fillStyle = col; ctx.fill(); }
  rr(-bodyW / 2, bodyT, bodyW, -legH - bodyT, [bodyW * 0.35, bodyW * 0.35, 16, 16]); ctx.fillStyle = col; ctx.fill();
  rr(bodyW * 0.18, bodyT + 20, bodyW * 0.32, -legH - bodyT - 30, [0, bodyW * 0.3, 16, 0]); ctx.fillStyle = colD; ctx.fill();
  ell(0, hy - hr * 0.3, hr * 1.06, hr * 0.86, C.hair); ell(0, hy + 6, hr * 0.98, hr * 0.94, C.skin);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, hy + 6, hr * 0.98, hr * 0.94, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-hr, hy - hr * 0.2); ctx.quadraticCurveTo(-hr * 0.2, hy - hr * 1.0, hr, hy - hr * 0.3); ctx.lineTo(hr, hy - hr); ctx.lineTo(-hr, hy - hr); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  if (q > 0) { ctx.globalAlpha = 0.55 * q; ell(0, hy + hr * 0.6, hr * 1.1, hr * 0.6, QUEASY_G); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * hr * 0.58, hy + hr * 0.38, hr * 0.2, hr * 0.12, C.pink); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
  for (const sd of [-1, 1]) {
    if (q > 0.5) { ctx.beginPath(); for (let k = 0; k <= 6; k++) { const px = sd * hr * 0.38 - 18 + k * 6, py = hy + 2 + Math.sin(k * 1.6 + t * 6) * 5; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    else { ell(sd * hr * 0.38, hy + 4, 10, 13, C.ink); circle(sd * hr * 0.38 + 4, hy - 1, 4, C.white); }
  }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.beginPath();
  if (q > 0.5) { for (let k = 0; k <= 8; k++) { const px = -26 + k * 6.5, py = hy + hr * 0.5 + Math.sin(k * 1.5) * 6; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
  else { ctx.moveTo(-24, hy + hr * 0.46); ctx.quadraticCurveTo(0, hy + hr * 0.62, 24, hy + hr * 0.46); }
  ctx.stroke();
  ctx.restore();
}

/** top of an ageIcon's head (canvas y) */
export const ageIconTop = (y, s, kid = false) => y + (kid ? -440 - 108 * 1.16 : -700 - 98 * 1.16) * s;

/** one tip card (graphic): white rounded card, ink rim, an icon: 'phone' (phone + arrow down: put away) | 'front' (little car,
 *  a head in the front window) | 'horizon' (sun on the horizon line) | 'window' (window, glass half down, wind lines).
 *  done 0..1 pops a green check on its corner. ~200 px at s = 1. sc = pop-in */
export function fixCard(kind, x, y, s = 1, { done = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(-100, -100, 200, 200, 36); ctx.fillStyle = C.ink; ctx.fill(); rr(-90, -90, 180, 180, 28); ctx.fillStyle = C.white; ctx.fill();
  if (kind === 'phone') {
    phoneSmall(-26, -6, 0.2);
    line([[44, -40], [44, 30]], C.ink, 12); ctx.beginPath(); ctx.moveTo(22, 22); ctx.lineTo(44, 52); ctx.lineTo(66, 22); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
  } else if (kind === 'front') {
    ctx.save(); ctx.scale(0.15, 0.15); carInside(0, 120, 1);
    ell(-170, -385, 54, 46, C.hair); ell(-170, -366, 50, 50, C.skin);
    carBody(0, 120, 1, { t: 0 }); ctx.restore();
  } else if (kind === 'horizon') {
    ctx.save(); rr(-90, -90, 180, 180, 28); ctx.clip();
    ctx.fillStyle = C.sky; ctx.fillRect(-90, -90, 180, 120); ctx.fillStyle = FIELD; ctx.fillRect(-90, 30, 180, 60);
    ctx.beginPath(); ctx.arc(0, 30, 44, Math.PI, TAU); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore(); line([[-80, 30], [80, 30]], C.ink, 9);
  } else {
    rr(-62, -66, 124, 132, 14); ctx.fillStyle = CAR; ctx.fill(); rr(-48, -52, 96, 104, 8); ctx.fillStyle = C.sky; ctx.fill();
    rr(-48, 10, 96, 42, 6); ctx.fillStyle = '#DDF0F8'; ctx.fill(); line([[-48, 10], [48, 10]], C.white, 6);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 7;
    for (const wy of [-34, -12]) { ctx.beginPath(); for (let k = 0; k <= 8; k++) { const px = -78 + k * 13, py = wy + Math.sin(k * 1.3 + t * 9) * 5; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
  }
  ctx.restore();
  if (done > 0) checkMark(x + 82 * s * sc, y + 82 * s * sc, 0.6 * s * sc, clamp(done) <= 0 ? 0 : done);
}

/** cartoon stomach with a face (graphic, the next-episode tease): K.stomach + eyes and a grumbly mouth on its big curve;
 *  growl 0..1 = it shakes and swells + rumble lines either side. ~330 px at s = 1. sc = pop-in, t = film time */
export function growlStomach(x, y, s = 1, { t = 0, growl = 0, sc = 1, mood = 'n', squeeze = 0, rings = true } = {}) {
  if (sc <= 0 || s <= 0) return;
  const g = clamp(growl), j = Math.sin(t * 44) * 5 * g, q = clamp(squeeze) * (0.5 + 0.5 * Math.sin(t * 9));
  ctx.save(); ctx.translate(x + j, y); ctx.scale(s * sc * (1 - 0.1 * q), s * sc * (1 + 0.06 * q)); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  stomach(0, 0, 1.25, 0.25 * g * (0.5 + 0.5 * Math.sin(t * 18)));
  // mood: 'n' (default, the grumpy growler) | 'happy' (raised brows, closed smile: content) | 'hungry' (sad brows, wavy mouth)
  const happy = mood === 'happy', hungry = mood === 'hungry';
  for (const [ex, ey] of [[-74, 72], [-10, 98]]) { ell(ex, ey, 15, 19, C.ink); circle(ex + 5, ey - 7, 6, C.white); }
  ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.beginPath();
  if (happy) { ctx.moveTo(-94, 42); ctx.quadraticCurveTo(-76, 30, -58, 40); ctx.moveTo(-28, 70); ctx.quadraticCurveTo(-10, 60, 8, 70); }
  else if (hungry) { ctx.moveTo(-96, 54); ctx.lineTo(-60, 42); ctx.moveTo(-28, 64); ctx.lineTo(6, 76); }
  else { ctx.moveTo(-96, 40); ctx.lineTo(-58, 52); ctx.moveTo(-28, 72); ctx.lineTo(6, 70); }
  ctx.stroke();
  if (happy && g < 0.5) { ctx.save(); ctx.translate(48, 104); ctx.rotate(-0.35); ctx.beginPath(); ctx.moveTo(-24, -6); ctx.quadraticCurveTo(0, 16, 24, -6); ctx.strokeStyle = C.mouth; ctx.lineWidth = 9; ctx.stroke(); ctx.restore(); }
  else if (hungry && g < 0.5) { ctx.save(); ctx.translate(48, 104); ctx.rotate(-0.35); ctx.beginPath(); for (let k = 0; k <= 8; k++) { const px = -24 + k * 6, py = Math.sin(k * 1.6) * 5; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
  else { ctx.save(); ctx.translate(52, 100); ctx.rotate(-0.35); ell(0, 0, 22, 8 + 10 * g * (0.5 + 0.5 * Math.sin(t * 22)), C.mouth); ctx.restore(); }
  ctx.restore();
  if (!rings) return;
  if (g > 0) {
    ctx.save(); ctx.globalAlpha = g; ctx.strokeStyle = C.ink; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
      const r = (190 + k * 44) * s * sc, a0 = sd > 0 ? -0.5 : Math.PI - 0.5, w = Math.sin(t * 20 + k) * 0.06;
      ctx.lineWidth = 12 * s * sc; ctx.beginPath(); ctx.arc(x + 10 * s, y + 30 * s, r, a0 + w, a0 + 1 + w); ctx.stroke();
    }
    ctx.restore();
  }
}


// ═════════════════════════ GROWL SET (2026-11-15 "stomach growls") ═════════════════════════
const PLATE = '#F7F4EE', PLATE_D = '#C9C2B5', BUN = '#E0A45E', BUN_D = '#C8834A', PATTY = '#7A4A32', LETTUCE = '#5BAE6A',
  CAN = '#E0956B', CAN_D = '#C8734A', TIN = '#DCD6CB', TIN_D = '#B3AA9A', HORM = '#E0956B', HORM_D = '#C8734A',
  COLON = '#D4637C', COLON_D = '#A3304A', LUMEN = '#B83A55', FOODB = '#C8834A', FOODB_D = '#9A5333', HEAT = '#E0956B';


/** a pale-blue gas bubble (white disc, blue edge, glint). r px. a = alpha */
export function gasBubble(x, y, r, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  circle(x, y, Math.max(0, r + 4), WATER_D); circle(x, y, Math.max(0, r), C.white); ell(x - r * 0.35, y - r * 0.35, Math.max(0, r * 0.28), Math.max(0, r * 0.16), C.sky, -0.6);
  ctx.restore();
}


/** round wall clock (white face, ink rim with a darker shade, 12 ticks, ink hands). hour = time in hours (float: 1.5 =
 *  half past one; the minute hand follows). from (hours) = a pale-blue wedge from `from` to `hour` (time passed), -1 = none.
 *  ~2r+40 px wide. sc = pop-in */
export function wallClock(x, y, r, { hour = 0, from = -1, sc = 1 } = {}) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 22, C.ink); circle(0, 0, r + 6, C.watch); circle(0, 0, r, C.white);
  if (from >= 0 && hour > from) {
    const a0 = from / 12 * TAU - Math.PI / 2, a1 = hour / 12 * TAU - Math.PI / 2;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, Math.max(0, r * 0.86), a0, a1); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
  }
  for (let i = 0; i < 12; i++) { ctx.save(); ctx.rotate(i * TAU / 12); rr(-6, -r + 14, 12, i % 3 === 0 ? r * 0.2 : r * 0.12, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  const ha = hour / 12 * TAU, ma = (hour % 1) * TAU;
  ctx.save(); ctx.rotate(ha); rr(-12, -r * 0.52, 24, r * 0.6, 12); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  ctx.save(); ctx.rotate(ma); rr(-8, -r * 0.78, 16, r * 0.86, 8); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  circle(0, 0, r * 0.09, C.ink); circle(0, 0, r * 0.04, C.white);
  ell(-r * 0.45, -r * 0.55, r * 0.18, r * 0.07, C.sky, -0.7);
  ctx.restore();
}


/** plate with a burger on it, side view (white oval plate, grey rim). eaten 0..1 bites the burger away from the right in
 *  scalloped bites until only crumbs are left. ~460x300 px at s = 1, origin = plate centre. sc = pop-in */
export function mealPlate(x, y, s = 1, { eaten = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const e = clamp(eaten);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ell(0, 34, 230, 52, PLATE_D); ell(0, 22, 230, 50, PLATE); ell(0, 22, 150, 28, '#EEE9E0');
  for (const [cx, cy, r] of [[-40, 30, 9], [30, 38, 7], [80, 26, 8], [-90, 22, 6], [0, 16, 6]]) if (e > 0.5) circle(cx, cy, r * clamp((e - 0.5) * 3), BUN_D);
  if (e < 1) {
    const cut = lerp(170, -170, e);
    ctx.save(); ctx.beginPath(); ctx.moveTo(-400, -400); ctx.lineTo(cut, -400); ctx.lineTo(cut, -250);
    for (let k = 0; k < 4; k++) { const y0 = -250 + k * 75; ctx.quadraticCurveTo(cut - 70, y0 + 37, cut, y0 + 75); }
    ctx.lineTo(cut, 400); ctx.lineTo(-400, 400); ctx.closePath(); ctx.clip();
    ell(0, 8, 150, 26, BUN_D); rr(-150, -22, 300, 34, 16); ctx.fillStyle = BUN; ctx.fill();          // bottom bun
    rr(-160, -52, 320, 36, 18); ctx.fillStyle = PATTY; ctx.fill();                                    // patty
    ctx.beginPath(); ctx.moveTo(-170, -56); for (let k = 0; k <= 10; k++) ctx.quadraticCurveTo(-170 + k * 34 - 17, -40, -170 + k * 34, -60); ctx.lineTo(170, -70); ctx.lineTo(-170, -70); ctx.closePath(); ctx.fillStyle = LETTUCE; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-160, -64); ctx.quadraticCurveTo(-160, -190, 0, -190); ctx.quadraticCurveTo(160, -190, 160, -64); ctx.closePath(); ctx.fillStyle = BUN_D; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-150, -70); ctx.quadraticCurveTo(-150, -184, 0, -184); ctx.quadraticCurveTo(140, -184, 146, -76); ctx.closePath(); ctx.fillStyle = BUN; ctx.fill();
    for (const [sx, sy] of [[-70, -140], [-20, -160], [40, -150], [90, -120], [-100, -105], [10, -118]]) ell(sx, sy, 9, 5, C.white, 0.3);
    ell(-80, -160, 34, 12, '#F2C489', -0.4);
    ctx.restore();
  }
  ctx.restore();
}


/** fizzy drink can (orange, darker side, white wave band, silver top + ring pull), no brand. fizz 0..1 = bubbles rising out of
 *  the open top (loops, t = film time). ~180x330 px at s = 1, origin = can centre. sc = pop-in */
export function sodaCan(x, y, s = 1, { t = 0, fizz: fz = 0, sc = 1, rot = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-90, -140, 180, 290, 26); ctx.fillStyle = CAN_D; ctx.fill(); rr(-90, -140, 140, 290, [26, 0, 0, 26]); ctx.fillStyle = CAN; ctx.fill();
  ctx.save(); rr(-90, -140, 180, 290, 26); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-100, 10); for (let k = 0; k <= 8; k++) ctx.quadraticCurveTo(-100 + k * 25 - 12, k % 2 ? -18 : 38, -100 + k * 25, 10); ctx.lineTo(100, 60); for (let k = 8; k >= 0; k--) ctx.quadraticCurveTo(-100 + k * 25 + 12, k % 2 ? 46 : 92, -100 + k * 25, 60); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
  rr(-62, -100, 18, 200, 9); ctx.fillStyle = '#F2B48F'; ctx.fill();
  ell(0, -146, 84, 22, TIN_D); ell(0, -152, 78, 18, TIN); rr(-82, -150, 164, 18, 8); ctx.fillStyle = TIN_D; ctx.fill(); ell(0, -158, 74, 16, TIN);
  ell(18, -160, 26, 8, C.ink); rr(-28, -168, 40, 14, 7); ctx.fillStyle = TIN_D; ctx.fill();
  rr(-82, 140, 164, 16, 8); ctx.fillStyle = TIN_D; ctx.fill();
  ctx.restore();
  if (fz > 0) fizz(x + 18 * s * sc, y - 170 * s * sc, 1.6 * s * sc, t, fz, { n: 9, spread: 70, rise: 110 });
}


/** the hunger messenger: a little round orange buddy with dot eyes + smile carrying a white envelope (a hormone, no jargon).
 *  ~150 px wide at s = 1. sc = pop-in, t = film time (bob) */
export function messenger(x, y, s = 1, { t = 0, sc = 1, flip = false } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 10) * 6 * s); ctx.scale(s * sc * (flip ? -1 : 1), s * sc);
  circle(0, 0, 62, HORM_D); circle(-4, -4, 56, HORM); ell(-24, -28, 16, 9, '#F2B48F', -0.6);
  for (const ex of [-18, 16]) { ell(ex, -10, 8, 11, C.ink); circle(ex + 3, -14, 3, C.white); }
  ctx.beginPath(); ctx.moveTo(-14, 14); ctx.quadraticCurveTo(0, 26, 14, 14); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke();
  ctx.save(); ctx.translate(58, 22); ctx.rotate(-0.15);
  rr(-40, -28, 80, 56, 8); ctx.fillStyle = C.ink; ctx.fill(); rr(-34, -22, 68, 44, 5); ctx.fillStyle = C.white; ctx.fill();
  line([[-32, -20], [0, 4], [32, -20]], C.ink, 5);
  ctx.restore();
  line([[30, 20], [44, 26]], HORM_D, 16);
  ctx.restore();
}


// path helper: polyline → { at(u) [x, y, ang], pts }
function pathOf(pts) {
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const len = cum[cum.length - 1];
  const at = (u) => { const d = clamp(u) * len; let i = 1; while (i < cum.length - 1 && cum[i] < d) i++; const a = pts[i - 1], b = pts[i], k = (d - cum[i - 1]) / ((cum[i] - cum[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  return { pts, at, len };
}

const smooth = (P, n = 10) => {   // Catmull-Rom through P
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) { const t = k / n, t2 = t * t, t3 = t2 * t;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * t3))); }
  }
  out.push(P[P.length - 1]); return out;
};

const GUT_SI = pathOf(smooth([[150, -60], [170, 30], [120, 90], [-120, 90], [-150, 150], [-110, 200], [110, 200], [150, 255], [110, 305], [-110, 305], [-150, 350], [-80, 390], [160, 380], [215, 340]]));

const GUT_LI = pathOf(smooth([[215, 340], [250, 220], [245, 30], [200, -2], [0, 6], [-200, -2], [-245, 30], [-250, 220], [-230, 400], [-110, 440], [-20, 470], [-5, 520]]));

/** the gut map: esophagus + stomach (top) + small intestine coil inside the large-intestine frame. ~620x1000 px at s = 1,
 *  origin = centre of the coil area (stomach above it). t = film time. squeeze 0..1 = muscle squeeze bands travelling along
 *  both tubes + the stomach pulsing; bubbles 0..1 = gas bubbles riding along; food 0..1 = little brown food bits riding the
 *  intestines; shakeLow 0..1 = the intestines rumble (jitter). Returns canvas points { stomach, low } (centres, for rings). */
export const GUT_MAP = { stomach: [0, -300], low: [0, 220] };

export function bellyGut(x, y, s = 1, { t = 0, squeeze = 0, bubbles = 0, food = 0, shakeLow = 0, sc = 1 } = {}) {
  const out = { stomach: [x + GUT_MAP.stomach[0] * s, y + GUT_MAP.stomach[1] * s], low: [x + GUT_MAP.low[0] * s, y + GUT_MAP.low[1] * s] };
  if (sc <= 0 || s <= 0) return out;
  const q = clamp(squeeze), b = clamp(bubbles), f = clamp(food);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  line([[-60, -600], [-58, -480]], C.pinkDark, 50); line([[-60, -600], [-58, -480]], C.pink, 36);
  stomach(-10, -330, 1.35, q * 0.5 * (0.5 + 0.5 * Math.sin(t * 8)));
  const sj = clamp(shakeLow); ctx.save(); ctx.translate(Math.sin(t * 46) * 6 * sj, Math.cos(t * 39) * 3 * sj);
  const tube = (P, w, edge, fill, hi) => {
    const pth = () => { ctx.beginPath(); P.pts.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); };
    pth(); ctx.strokeStyle = edge; ctx.lineWidth = w + 14; ctx.stroke(); pth(); ctx.strokeStyle = fill; ctx.lineWidth = w; ctx.stroke();
    ctx.save(); ctx.translate(-w * 0.15, -w * 0.18); pth(); ctx.strokeStyle = hi; ctx.globalAlpha = 0.55; ctx.lineWidth = w * 0.22; ctx.stroke(); ctx.restore();
  };
  tube(GUT_LI, 86, COLON_D, COLON, C.pinkLight);
  tube(GUT_SI, 54, C.pinkDark, C.pink, C.pinkLight);
  const bands = (P, w, n, sp, col) => { if (q <= 0) return; ctx.save(); ctx.globalAlpha = q; for (let k = 0; k < n; k++) { const [px, py, a] = P.at(((t * sp + k / n) % 1 + 1) % 1), nx = -Math.sin(a), ny = Math.cos(a);
    for (const o of [-7, 7]) line([[px + nx * (w / 2 + 6) + Math.cos(a) * o, py + ny * (w / 2 + 6) + Math.sin(a) * o], [px - nx * (w / 2 + 6) + Math.cos(a) * o, py - ny * (w / 2 + 6) + Math.sin(a) * o]], col, 9); } ctx.restore(); };
  bands(GUT_SI, 54, 5, 0.12, C.pinkDark); bands(GUT_LI, 86, 4, 0.08, COLON_D);
  const ride = (P, n, sp, fn) => { for (let k = 0; k < n; k++) { const u = ((t * sp + k / n + 0.04) % 1 + 1) % 1; const [px, py] = P.at(u); fn(px, py, k, Math.min(1, u * 12, (1 - u) * 12)); } };
  if (b > 0) { ride(GUT_SI, 6, 0.12, (px, py, k, e) => gasBubble(px, py, 13, b * e)); ride(GUT_LI, 5, 0.08, (px, py, k, e) => gasBubble(px, py, 19, b * e)); }
  if (f > 0) { const bit = (px, py, k, e, r) => { ctx.save(); ctx.globalAlpha = f * e; ell(px, py, r + 3, r * 0.8 + 3, FOODB_D, k); ell(px - 1, py - 2, r, r * 0.8, FOODB, k); ctx.restore(); };
    ride(GUT_SI, 6, 0.12, (px, py, k, e) => bit(px, py, k, e, 13)); ride(GUT_LI, 5, 0.08, (px, py, k, e) => bit(px, py, k, e, 20)); }
  ctx.restore();
  ctx.restore();
  return out;
}


/** gut close-up, cutaway: a horizontal tube across the screen at y (pink wall, darker channel inside). Squeeze waves travel
 *  left → right (the wall pinches the channel shut where the muscle squeezes), pushing what's inside along: gas 0..1 = round
 *  bubbles, fluid 0..1 = pale-blue fluid along the floor, food 0..1 = brown food bits. w = tube height, t = film time,
 *  speed = how fast the waves travel (px/s = 260 * speed). Pure function of t */
export function gutCut(y, t, { w = 360, squeeze = 1, gas = 0, fluid = 0, food = 0, speed = 1, a = 1 } = {}) {
  const q = clamp(squeeze), span = 1700, gap = 560, X0 = -320;
  const wavesX = []; for (let k = 0; k < 4; k++) wavesX.push(X0 + (((t * 260 * speed + k * gap) % (gap * 3)) + gap * 3) % (gap * 3) - 100);
  const pinch = (x) => { let m = 0; for (const wx of wavesX) m = Math.max(m, Math.exp(-Math.pow((x - wx) / 95, 2))); return m * q; };
  const wob = (x) => Math.sin(x * 0.006 + t * 0.8) * 10;
  const H2 = w / 2, L = w * 0.29;
  const edge = (sgn, hh) => { const pts = []; for (let x = -320; x <= 1400; x += 14) pts.push([x, y + wob(x) + sgn * hh(x)]); return pts; };
  const outer = (x) => H2 * (1 - 0.16 * pinch(x)), inner = (x) => L * (1 - 0.86 * pinch(x));
  const band = (hh, col) => { const top = edge(-1, hh), bot = edge(1, hh).reverse(); ctx.beginPath(); top.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); bot.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  ctx.save(); ctx.globalAlpha = clamp(a);
  band((x) => outer(x) + 14, C.pinkDark); band(outer, C.pink);
  band((x) => inner(x) + 12, C.pinkDark);
  band(inner, LUMEN);
  ctx.save(); const top = edge(-1, inner), bot = edge(1, inner).reverse(); ctx.beginPath(); top.forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); bot.forEach((p) => ctx.lineTo(p[0], p[1])); ctx.closePath(); ctx.clip();
  if (fluid > 0) { ctx.globalAlpha = clamp(a) * clamp(fluid); ctx.beginPath(); ctx.moveTo(-320, y + L + 40);
    for (let x = -320; x <= 1400; x += 14) ctx.lineTo(x, y + wob(x) + L * 0.25 + Math.sin(x * 0.03 - t * 6) * 8); ctx.lineTo(1400, y + L + 40); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
    ctx.beginPath(); for (let x = -320; x <= 1400; x += 14) { const py = y + wob(x) + L * 0.25 + Math.sin(x * 0.03 - t * 6) * 8; x === -320 ? ctx.moveTo(x, py) : ctx.lineTo(x, py); } ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.globalAlpha *= 0.7; ctx.stroke(); ctx.globalAlpha = clamp(a); }
  wavesX.forEach((wx, k) => {                       // the contents ride just ahead of each squeeze
    const base = wx + 150;
    if (gas > 0) for (let i = 0; i < 3; i++) { const bx = base + i * 70 + Math.sin(t * 5 + i + k) * 6, by = y + wob(bx) - L * 0.3 + (i % 2) * 34; gasBubble(bx, by, (i === 1 ? 30 : 22) * 0.9, clamp(gas) * clamp(a)); }
    if (food > 0) for (let i = 0; i < 2; i++) { const fx = base + 40 + i * 90, fy = y + wob(fx) + 6 - i * 22; ctx.save(); ctx.globalAlpha = clamp(a) * clamp(food); ell(fx, fy, 34, 26, FOODB_D, k + i); ell(fx - 2, fy - 3, 30, 22, FOODB, k + i); ell(fx - 10, fy - 10, 9, 5, '#E0A45E', -0.5); ctx.restore(); }
  });
  ctx.restore();
  for (const wx of wavesX) { const p = pinch(wx); if (p < 0.05) continue; ctx.save(); ctx.globalAlpha = clamp(a) * p;      // muscle ring marks at each squeeze
    for (const o of [-26, 0, 26]) for (const sg of [-1, 1]) line([[wx + o, y + wob(wx) + sg * (inner(wx) + 22)], [wx + o, y + wob(wx) + sg * (outer(wx) - 18)]], C.pinkDark, 8);
    ctx.restore(); }
  ctx.restore();
  return { wavesX, inner: (x) => [y + wob(x) - inner(x), y + wob(x) + inner(x)] };
}


/** front cartoon nose (skin, darker side shade, round tip, nostril wings, two nostrils). bleed 0..1 = one small clean red
 *  drop grows under the left nostril (no gore). squeeze 0..1 presses the wings in (pinch). ~220x260 px at s = 1, origin = tip centre. sc = pop-in */
export function cartoonNose(x, y, s = 1, { bleed = 0, sc = 1, t = 0, squeeze = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-30, -220); ctx.quadraticCurveTo(-46, -80, -70, -20); ctx.lineTo(70, -20); ctx.quadraticCurveTo(46, -80, 30, -220); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -220); ctx.quadraticCurveTo(30, -90, 56, -30); ctx.lineTo(70, -20); ctx.quadraticCurveTo(46, -80, 30, -220); ctx.closePath(); ctx.fillStyle = C.skinShade; ctx.fill();
  const q = clamp(squeeze), wx = 1 - 0.25 * q, ww = 1 - 0.3 * q;   // squeeze 0..1: wings pressed in (a pinch), nostrils narrow
  for (const sd of [-1, 1]) { ell(sd * 78 * wx, 30, 54 * ww, 46, C.skinShade); ell(sd * 74 * wx, 26, 48 * ww, 40, C.skin); }
  ell(0, 6, 76, 70, C.skinShade); ell(-4, 0, 70, 64, C.skin); ell(-26, -26, 22, 12, '#F2CDB5', -0.5);
  for (const sd of [-1, 1]) ell(sd * 40 * (1 - 0.2 * q), 58, 20 * (1 - 0.45 * q), 11, C.mouth, sd * 0.35);
  if (bleed > 0) { const bl = clamp(bleed); drop(-40, 92 + 34 * bl, 0.62 * (0.4 + 0.6 * bl), 0, Math.min(1, bl * 3), [RED_D, C.red]); }
  ctx.restore();
}


/** little radiator heater (white fins, grey shade, feet) with wavy orange warm-air lines rising (dry indoor air). heat 0..1,
 *  t = film time. ~200x170 px at s = 1, origin = radiator centre. sc = pop-in */
export function heater(x, y, s = 1, { heat = 0, t = 0, sc = 1, edge = false } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  if (edge) {   // ink outline so the pale fins read on the cream wall / a light lens (edge: true)
    ctx.fillStyle = C.ink; rr(-108, -18, 216, 36, 16); ctx.fill();
    for (let i = 0; i < 5; i++) { rr(-104 + i * 40, -88, 42, 176, 21); ctx.fill(); }
    for (const sd of [-1, 1]) { rr(sd * 70 - 18, 70, 36, 34, 10); ctx.fill(); }
  }
  rr(-100, -10, 200, 20, 10); ctx.fillStyle = PLATE_D; ctx.fill();
  for (let i = 0; i < 5; i++) { const fx = -96 + i * 40; rr(fx, -80, 34, 160, 17); ctx.fillStyle = PLATE_D; ctx.fill(); rr(fx, -80, 26, 160, 13); ctx.fillStyle = PLATE; ctx.fill(); }
  for (const sd of [-1, 1]) { rr(sd * 70 - 12, 76, 24, 22, 6); ctx.fillStyle = TIN_D; ctx.fill(); }
  const h = clamp(heat);
  if (h > 0) for (let k = 0; k < 3; k++) {
    const u = (t * 0.8 + k / 3) % 1, x0 = -60 + k * 60, y0 = -100 - u * 120;
    ctx.save(); ctx.globalAlpha = h * Math.sin(u * Math.PI); ctx.beginPath();
    for (let j = 0; j <= 12; j++) { const py = y0 - j * 8, px = x0 + Math.sin(j * 0.9 + t * 7 + k) * 12; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = HEAT; ctx.lineWidth = 12; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}


// ═════════════════════════ NOSEBLEED SET (2026-11-15-body-2 "nosebleed") ═════════════════════════
const NB_AIR = '#EAF5FA', NB_CRUST = '#E2B98C', NB_CRUST_D = '#C4946A', NB_DEEP = '#D4637C', NB_CAV = '#F7C9D0';

/** draw the first p (0..1) of a polyline (by point count, smooth enough for short curves) */
function partLine(P, p, col, w) {
  const q = clamp(p); if (q <= 0) return;
  const n = (P.length - 1) * q, i = Math.floor(n), f = n - i, pts = P.slice(0, i + 1);
  if (i < P.length - 1) pts.push([lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]);
  if (pts.length > 1) line(pts, col, w);
}

// cavity outline (lens units, r = 300) + the vessel lines that run just inside its lining, and the front patch
const NS_CAV = [[-150, -120], [-60, -150], [10, -120], [70, -40], [120, 40], [128, 92], [80, 108], [-20, 112], [-150, 104]];

const NS_VES = [
  [[-140, -100], [-60, -128], [4, -100], [56, -36], [100, 30]],
  [[-140, 88], [-60, 92], [10, 94], [70, 92], [104, 76]],
  [[-60, -128], [-50, -96], [-70, -70]], [[4, -100], [-6, -70], [14, -52]], [[56, -36], [36, -20], [50, 4]],
  [[-60, 92], [-50, 66], [-70, 50]], [[10, 94], [20, 68], [0, 56]],
];

const NS_FRONT = [[[78, 30], [96, 48], [86, 70], [104, 84]], [[66, 56], [84, 62], [92, 86]], [[100, 40], [112, 60], [106, 80]], [[70, 80], [88, 76], [96, 96]]];

export const NOSE_FRONT = [92, 64];   // front patch centre (lens units, r = 300)

/** SIDE VIEW lens of the nose (profile facing right, big nose) cut open: the pink nasal cavity with fine red blood vessels
 *  running just inside its lining. vessels 0..1 draws them in; front 0..1 = yellow ring round the front patch (dense
 *  vessels just inside the nostril: where most nosebleeds start); r = lens radius; sc = pop-in. Point: NOSE_FRONT * r / 300 */
export function noseSideLens(x, y, r, { vessels = 1, front = 0, sc = 1, t = 0, bg = '#FFF1E0' } = {}) {
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const face = () => { ctx.beginPath(); ctx.moveTo(-340, -340); ctx.lineTo(-80, -340); ctx.quadraticCurveTo(-20, -280, -40, -190);
      ctx.bezierCurveTo(10, -120, 120, -20, 172, 56); ctx.quadraticCurveTo(200, 104, 158, 128); ctx.quadraticCurveTo(110, 142, 70, 134);
      ctx.quadraticCurveTo(40, 150, 36, 180); ctx.lineTo(50, 236); ctx.quadraticCurveTo(70, 262, 52, 290); ctx.lineTo(46, 340); ctx.lineTo(-340, 340); ctx.closePath(); };
    face(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.save(); face(); ctx.clip(); ell(-260, -330, 220, 90, C.hair, 0.1); ctx.restore();
    // nose wing + nostril
    ctx.beginPath(); ctx.arc(70, 92, 52, -0.2 * Math.PI, 0.75 * Math.PI); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 12; ctx.stroke();
    ell(112, 132, 30, 8, C.mouth, -0.1);
    // eye, brow, cheek, smile
    ell(-120, -150, 13, 17, C.ink); circle(-115, -156, 5, C.white);
    ctx.beginPath(); ctx.moveTo(-160, -200); ctx.quadraticCurveTo(-125, -214, -88, -204); ctx.strokeStyle = C.hair; ctx.lineWidth = 12; ctx.stroke();
    ctx.globalAlpha = 0.3; ell(-60, 30, 40, 22, C.pink); ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.moveTo(10, 266); ctx.quadraticCurveTo(30, 278, 44, 268); ctx.strokeStyle = C.mouth; ctx.lineWidth = 9; ctx.stroke();
    // the cut: cavity (pale pink) inside a pink lining band
    const cav = () => { ctx.beginPath(); NS_CAV.forEach(([px, py], i) => (i ? ctx.lineTo(px, py) : ctx.moveTo(px, py))); ctx.closePath(); };
    cav(); ctx.lineWidth = 34; ctx.strokeStyle = C.pinkDark; ctx.stroke(); ctx.lineWidth = 22; ctx.strokeStyle = C.pink; ctx.stroke(); ctx.fillStyle = NB_CAV; ctx.fill();
    for (const [cx, cy, rx, ry] of [[-70, -40, 70, 18], [-60, 30, 80, 18]]) { ell(cx, cy, rx, ry, C.pink, -0.08); ell(cx, cy - 4, rx - 14, ry - 8, C.pinkLight, -0.08); }   // soft folds inside
    const v = clamp(vessels), pulse = 1 + 0.12 * Math.sin(t * 6);
    NS_VES.forEach((P, i) => partLine(P, v * 1.6 - (i > 1 ? 0.5 : 0), C.red, (i > 1 ? 5 : 7) * pulse));
    NS_FRONT.forEach((P, i) => partLine(P, v * 1.8 - 0.6 - i * 0.08, C.red, 5 * pulse));
    if (front > 0) hiRing(NOSE_FRONT[0], NOSE_FRONT[1], 64, 56, front);
    ctx.restore();
  }, bg);
}


/** CROSS-SECTION lens of the nose lining: air on top, the thin moist surface (pale pink, white shine) over pink tissue,
 *  red blood vessels running just under the surface with tiny branches up to it (cells drift along: t). dry 0..1 turns
 *  the surface tan and crusty (flakes, no shine); crack 0..1 opens three little cracks; bleed 0..1 = one small clean red
 *  drop beads up out of the middle crack. r = lens radius, sc = pop-in. NB_SURF(xu) = surface height (lens units, r = 300) */
export const NB_SURF = (xu) => -40 + Math.sin(xu * 0.025) * 8;

const NB_CRACKS = [-160, 10, 170];

export function liningLens(x, y, r, { dry = 0, crack = 0, bleed = 0, sc = 1, t = 0 } = {}) {
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const d = clamp(dry), k = clamp(crack);
    ctx.fillStyle = NB_AIR; ctx.fillRect(-320, -320, 640, 640);
    const surf = (off = 0) => { ctx.beginPath(); ctx.moveTo(-320, 330); for (let xu = -320; xu <= 320; xu += 10) ctx.lineTo(xu, NB_SURF(xu) + off); ctx.lineTo(320, 330); ctx.closePath(); };
    surf(); ctx.fillStyle = C.pink; ctx.fill();
    surf(150); ctx.fillStyle = NB_DEEP; ctx.fill();
    // vessels just under the surface + branches up to it
    const VY = [22, 64, 118], cell = '#A81E2D';
    VY.forEach((vy, i) => {
      const P = []; for (let xu = -330; xu <= 330; xu += 15) P.push([xu, vy + Math.sin(xu * 0.02 + i * 2) * 10]);
      line(P, cell, i === 2 ? 30 : 24); line(P, C.red, i === 2 ? 22 : 16);
      for (let j = 0; j < 6; j++) { const u = (t * 0.25 + j / 6 + i * 0.13) % 1, xu = -330 + u * 660; ell(xu, vy + Math.sin(xu * 0.02 + i * 2) * 10, 8, 5, cell); }
    });
    for (const bx of [-230, -100, 90, 230]) line([[bx, 22 + Math.sin(bx * 0.02) * 10], [bx + 14, 0], [bx + 6, NB_SURF(bx) + 18]], C.red, 6);
    // the surface layer: moist pale pink → dry tan crust
    ctx.beginPath(); for (let xu = -320; xu <= 320; xu += 10) { const yy = NB_SURF(xu); xu === -320 ? ctx.moveTo(xu, yy) : ctx.lineTo(xu, yy); }
    const band = () => { ctx.lineWidth = 30; ctx.stroke(); };
    ctx.strokeStyle = C.pinkLight; band();
    if (d > 0) { ctx.save(); ctx.globalAlpha = d; ctx.strokeStyle = NB_CRUST; band(); ctx.restore(); }
    if (d < 1) { ctx.save(); ctx.globalAlpha = 1 - d; for (const sx of [-220, -40, 140]) line([[sx, NB_SURF(sx) - 6], [sx + 50, NB_SURF(sx + 50) - 6]], C.white, 7); ctx.restore(); }
    if (d > 0) for (let i = 0; i < 9; i++) {   // crusty flakes curling up off the surface
      const fx = -280 + i * 70 + rnd(i + 3) * 20, fy = NB_SURF(fx) - 14, a = d * clamp(d * 3 - i * 0.15);
      if (a <= 0) continue; ctx.save(); ctx.globalAlpha = a; ctx.translate(fx, fy); ctx.rotate((rnd(i) - 0.5) * 0.8);
      ctx.beginPath(); ctx.moveTo(-18, 6); ctx.lineTo(-8, -10); ctx.lineTo(14, -8); ctx.lineTo(20, 6); ctx.closePath(); ctx.fillStyle = NB_CRUST_D; ctx.fill(); ctx.restore();
    }
    if (k > 0) for (const cx of NB_CRACKS) {   // little cracks: dark V notches into the dry surface
      const sy = NB_SURF(cx) - 16, dep = 46 * k, w = 20 * k;
      ctx.beginPath(); ctx.moveTo(cx - w, sy); ctx.lineTo(cx - 4, sy + dep * 0.6); ctx.lineTo(cx + 2, sy + dep); ctx.lineTo(cx + 6, sy + dep * 0.5); ctx.lineTo(cx + w, sy); ctx.closePath();
      ctx.fillStyle = C.mouth; ctx.fill();
    }
    const b = clamp(bleed);
    if (b > 0) drop(NB_CRACKS[1], NB_SURF(NB_CRACKS[1]) - 40 - 26 * b, 0.55 + 0.45 * b, 0, Math.min(1, b * 3), [RED_D, C.red]);
    ctx.restore();
  }, NB_AIR);
}


/** "what sets it off" icon: light-blue disc, ink ring, a small front nose + the action. kind 'pick' (index finger pushing up
 *  at a nostril) | 'rub' (finger rubbing sideways under the nose, little double arrow) | 'blow' (tissue under the nose,
 *  puff lines). act 0..1 animates the action (loop it with t), sc = pop-in. ~280 px wide at s = 1 */
export function causeIcon(kind, x, y, s = 1, { act = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 140, C.ink); circle(0, 0, 126, '#DCEFF7');
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 126, 0, TAU); ctx.clip();
  cartoonNose(0, -6, 0.46, {});
  const a = clamp(act);
  if (kind === 'pick') {
    const ty = 24 + (1 - a) * 40;
    rr(-38, ty, 30, 200, 15); ctx.fillStyle = C.skinShade; ctx.fill(); rr(-36, ty, 26, 200, 13); ctx.fillStyle = C.skin; ctx.fill();
    ell(-23, ty + 16, 9, 11, SKIN_HI);
    ell(-24, ty + 120, 44, 40, C.skinShade); ell(-26, ty + 116, 40, 36, C.skin);
  } else if (kind === 'rub') {
    const dx = Math.sin(t * 14) * 22 * a;
    rr(-40 + dx, 40, 220, 30, 15); ctx.fillStyle = C.skinShade; ctx.fill(); rr(-40 + dx, 42, 220, 26, 13); ctx.fillStyle = C.skin; ctx.fill();
    ell(-24 + dx, 55, 11, 8, SKIN_HI);
    ell(150 + dx, 62, 50, 40, C.skinShade); ell(146 + dx, 58, 46, 36, C.skin);
    ctx.save(); ctx.globalAlpha = a; line([[-60, 100], [40, 100]], C.ink, 9);
    for (const [px, sd] of [[-60, -1], [40, 1]]) line([[px - sd * 16, 88], [px, 100], [px - sd * 16, 112]], C.ink, 9); ctx.restore();
  } else {   // blow: tissue under the nose, puff lines out to the sides
    tissue(0, 86, 0.62, 0);
    ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.ink; ctx.lineWidth = 8;
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { const r0 = 64 + k * 26 + ((t * 2) % 1) * 10; ctx.beginPath(); ctx.arc(0, 50, r0, sd > 0 ? -0.55 : Math.PI + 0.15, sd > 0 ? -0.15 : Math.PI + 0.55); ctx.stroke(); }
    ctx.restore();
  }
  ctx.restore(); ctx.restore();
}


/** SIDE VIEW of the hero sitting on a wooden chair, facing right (first-aid posture). Origin = hip on the seat; head top
 *  ≈ -575, feet ≈ +330 at s = 1. lean (rad, + = forward) tips the upper body forward from the hip (head follows a bit more);
 *  pinch 0..1 brings his right hand up to pinch the soft part of his nose; drop 0..1 = one small clean red drop under the
 *  nose. eyes 'n' | 'wide' | 'closed', mouth 'flat' | 'smile' | 'o' | 'sad', brow 0..1 */
const NB_WOOD = '#B5653F', NB_WOOD_D = '#9A5333', NB_BOOT = '#5A4030';

export function sideSitter(x, y, s = 1, { lean = 0, pinch = 0, drop: dr = 0, eyes = 'n', mouth = 'flat', brow = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // chair: back post, seat, two legs
  rr(-150, -300, 30, 600, 14); ctx.fillStyle = NB_WOOD_D; ctx.fill();
  rr(-150, -300, 30, 120, 14); ctx.fillStyle = NB_WOOD; ctx.fill();
  for (const lx of [-140, 100]) { rr(lx, 50, 26, 280, 10); ctx.fillStyle = NB_WOOD_D; ctx.fill(); }
  rr(-160, 26, 300, 36, 14); ctx.fillStyle = NB_WOOD; ctx.fill(); rr(-160, 50, 300, 12, [0, 0, 14, 14]); ctx.fillStyle = NB_WOOD_D; ctx.fill();
  // legs: thigh forward, shin down, shoe
  line([[-20, -30], [200, -30]], C.pantsShade, 124); line([[-20, -36], [200, -36]], C.pants, 112);
  line([[200, -30], [214, 296]], C.pantsShade, 108); line([[194, -30], [208, 296]], C.pants, 96);
  ell(252, 312, 72, 30, NB_BOOT);
  // upper body, tipped forward round the hip
  ctx.save(); ctx.translate(0, -40); ctx.rotate(lean);
  const p = clamp(pinch);
  const SH = [6, -300], H0 = [150, -30], H1 = [124, -420], E0 = [40, -150], E1 = [118, -230];
  const E = [lerp(E0[0], E1[0], p), lerp(E0[1], E1[1], p)], Hd = [lerp(H0[0], H1[0], p), lerp(H0[1], H1[1], p)];
  rr(-82, -340, 164, 350, [64, 64, 30, 30]); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-82, -340, 54, 350, [64, 0, 0, 30]); ctx.fillStyle = C.shirtShade; ctx.fill();
  rr(-26, -390, 52, 70, 16); ctx.fillStyle = C.skin; ctx.fill();
  // head (tilts a little more than the body)
  ctx.save(); ctx.translate(4, -380); ctx.rotate(lean * 0.35); ctx.translate(0, -100);
  ell(0, 0, 98, 104, C.skin);
  ctx.beginPath(); ctx.ellipse(-8, -24, 104, 86, 0, Math.PI * 0.82, Math.PI * 2.04); ctx.quadraticCurveTo(40, -60, -30, -40); ctx.quadraticCurveTo(-70, -10, -98, 30); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-50, -98); ctx.quadraticCurveTo(10, -116, 60, -90); ctx.strokeStyle = C.hairHi; ctx.lineWidth = 9; ctx.stroke();
  ell(-26, 12, 20, 27, C.skin); ell(-24, 12, 9, 14, C.skinShade);
  ctx.beginPath(); ctx.moveTo(92, -6); ctx.quadraticCurveTo(128, 30, 120, 40); ctx.quadraticCurveTo(110, 50, 94, 44); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();   // nose
  ell(104, 44, 8, 4, C.skinShade);
  const br = brow * 12;
  if (eyes === 'wide') { ell(58, -14, 15, 19, C.white); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(63, -12, 9, C.ink); circle(66, -16, 3.5, C.white); }
  else if (eyes === 'closed') { ctx.beginPath(); ctx.arc(58, -14, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  else { ell(60, -12, 10, 13, C.ink); circle(63, -16, 3.5, C.white); }
  ctx.beginPath(); ctx.moveTo(36, -42 - br); ctx.quadraticCurveTo(58, -54 - br, 80, -46 - br); ctx.strokeStyle = C.hair; ctx.lineWidth = 11; ctx.stroke();
  ctx.globalAlpha = 0.3; ell(46, 28, 22, 13, C.pink); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.beginPath();
  if (mouth === 'smile') { ctx.moveTo(66, 70); ctx.quadraticCurveTo(84, 80, 96, 66); ctx.stroke(); }
  else if (mouth === 'o') { ctx.closePath(); ell(84, 74, 12, 16, C.mouth); }
  else if (mouth === 'sad') { ctx.moveTo(66, 78); ctx.quadraticCurveTo(82, 66, 96, 76); ctx.stroke(); }
  else { ctx.moveTo(70, 74); ctx.lineTo(96, 72); ctx.stroke(); }
  if (dr > 0) drop(128, 62 + 18 * clamp(dr), 0.34 * (0.5 + 0.5 * clamp(dr)), 0, Math.min(1, dr * 3), [RED_D, C.red]);
  ctx.restore();
  // right arm (near side, drawn over the face when pinching)
  line([SH, E], C.skin, 46); line([SH, [lerp(SH[0], E[0], 0.5), lerp(SH[1], E[1], 0.5)]], C.shirtShade, 74); line([SH, [lerp(SH[0], E[0], 0.45), lerp(SH[1], E[1], 0.45)]], C.shirt, 66);
  line([E, Hd], C.skin, 42);
  const ang = Math.atan2(Hd[1] - E[1], Hd[0] - E[0]);
  ctx.save(); ctx.translate(Hd[0], Hd[1]); ctx.rotate(ang); ell(4, 0, 34, 28, C.skinShade); ell(2, -2, 31, 25, C.skin);
  if (p > 0.6) { ctx.globalAlpha = clamp((p - 0.6) * 3); rr(10, -40, 52, 22, 11); ctx.fillStyle = C.skin; ctx.fill(); rr(10, 18, 44, 22, 11); ctx.fill(); ell(54, -29, 8, 6, SKIN_HI); ctx.globalAlpha = 1; }   // index over the nose, thumb below
  ctx.restore();
  ctx.restore();
  ctx.restore();
}


/** emergency beacon light (graphic): ink base, red dome with a light shine, red rays blinking when on (0..1, t = film time).
 *  ~240 px wide at s = 1, origin = base centre. sc = pop-in */
export function siren(x, y, s = 1, { on = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const o = clamp(on), blink = o * (0.55 + 0.45 * Math.sin(t * 16));
  if (blink > 0) { ctx.save(); ctx.globalAlpha = blink; for (const an of [-2.6, -2.1, -1.57, -1.04, -0.54]) line([[Math.cos(an) * 150, -80 + Math.sin(an) * 150], [Math.cos(an) * 200, -80 + Math.sin(an) * 200]], C.red, 18); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-100, 0); ctx.lineTo(-100, -80); ctx.arc(0, -80, 100, Math.PI, TAU); ctx.lineTo(100, 0); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-86, 0); ctx.lineTo(-86, -80); ctx.arc(0, -80, 86, Math.PI, TAU); ctx.lineTo(86, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  rr(-60, -150, 26, 110, 13); ctx.fillStyle = '#F29AA7'; ctx.fill();
  rr(-130, -6, 260, 50, 16); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}


/** a cartoon figure (NOT the hero: ginger hair) bundled under a pale-blue blanket, only the face out, hands holding the
 *  blanket shut; chattering teeth. shiver 0..1 shakes it with ink shake lines either side (t = film time). Origin = bottom
 *  centre of the blanket, ~330x470 px at s = 1. sc = pop-in */
const NBB_HAIR = '#C8734A', NBB_HAIR_D = '#A85E3A', NBB_BLK = '#BFE3F2', NBB_BLK_D = '#8FC0D8';

export function blanketBuddy(x, y, s = 1, { shiver = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const sh = clamp(shiver), dx = Math.sin(t * 46) * 6 * sh;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (sh > 0) { ctx.save(); ctx.globalAlpha = sh; for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const ph = (Math.sin(t * 20 + k) + 1) / 2;
    line([[sd * (190 + k * 4), -330 + k * 90], [sd * (222 + k * 4 + ph * 10), -300 + k * 90]], C.ink, 12); } ctx.restore(); }
  ctx.translate(dx, 0);
  // blanket mound with a hood round the face
  ctx.beginPath(); ctx.moveTo(-165, 0); ctx.quadraticCurveTo(-180, -240, -120, -330); ctx.quadraticCurveTo(0, -470, 120, -330); ctx.quadraticCurveTo(180, -240, 165, 0); ctx.closePath();
  ctx.fillStyle = NBB_BLK_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-150, 0); ctx.quadraticCurveTo(-166, -236, -110, -322); ctx.quadraticCurveTo(0, -452, 110, -322); ctx.quadraticCurveTo(166, -236, 150, 0); ctx.closePath();
  ctx.fillStyle = NBB_BLK; ctx.fill();
  line([[-60, -150], [-70, -10]], NBB_BLK_D, 8); line([[70, -160], [80, -10]], NBB_BLK_D, 8);
  // face in the hood
  ell(0, -300, 84, 82, NBB_BLK_D);
  ell(0, -296, 74, 74, C.skin);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, -296, 74, 74, 0, 0, TAU); ctx.clip(); ell(0, -372, 90, 40, NBB_HAIR); ell(30, -366, 40, 22, NBB_HAIR_D); ctx.restore();
  for (const sd of [-1, 1]) { ell(sd * 26, -300, 8, 11, C.ink); circle(sd * 26 + 3, -304, 3, C.white); }
  ctx.strokeStyle = NBB_HAIR_D; ctx.lineWidth = 8;
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 12, -324); ctx.lineTo(sd * 40, -318); ctx.stroke(); }   // worried brows (inner ends up)
  ctx.globalAlpha = 0.35; for (const sd of [-1, 1]) ell(sd * 44, -270, 14, 8, C.pink); ctx.globalAlpha = 1;
  rr(-24, -264, 48, 22, 6); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.mouth; ctx.stroke();   // chattering teeth
  ctx.beginPath(); ctx.moveTo(-24, -253); for (let i = 1; i <= 6; i++) ctx.lineTo(-24 + i * 8, -253 + (i % 2 ? -5 : 5)); ctx.stroke();
  // hands holding the blanket shut under the chin
  for (const sd of [-1, 1]) { ell(sd * 22, -196, 26, 22, C.skinShade); ell(sd * 22, -198, 23, 19, C.skin); }
  ctx.restore();
}


/** pinch close-up fingers (front view, for a big cartoonNose): ONLY an index finger (from the lower left) and a thumb (from
 *  the lower right) reaching in diagonally; the rest of the hand is off-frame (use inside a lens). Pads meet round (x, y)
 *  with `gap` px between their inner edges; the space under the nostrils stays clear. s = scale (finger ~70 px wide at 1) */
export function pinchFingers(x, y, s = 1, { gap = 400, reach = 700 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const sd of [-1, 1]) {
    const w = sd < 0 ? 66 : 76, tx = sd * (gap / 2 / s + w / 2), a = sd < 0 ? 0.95 : 0.85;   // index lower-left, thumb lower-right
    const B = [tx + sd * Math.cos(a) * reach, Math.sin(a) * reach];
    line([[tx, 0], B], C.skinShade, w + 12); line([[tx, 0], B], C.skin, w);
    ell(tx + sd * 6, -4, w * 0.24, w * 0.3, SKIN_HI, sd * 0.6);   // nail
    const k = [tx + sd * Math.cos(a) * 150, Math.sin(a) * 150];
    line([[k[0] - sd * 18, k[1] + 14], [k[0] + sd * 10, k[1] - 16]], C.skinShade, 6);   // knuckle crease
  }
  ctx.restore();
}


// ═════════════════════════ FEVER SET (2026-11-15-body-3 "fever") ═════════════════════════
const FV_COLD = '#7EC3E0', FV_COLD_D = '#5AA8CC', FV_FLAKE = '#F8E6DA', FV_FLAKE_D = '#E2C2AE', FV_BURN = '#EE8E8E';

/** the HERO wrapped in a light-blue blanket (shoulders to knees, hands holding it shut under the chin). o = man() options
 *  (face: eyes, brow, sad, sweats, look...; arms are hidden under the blanket). shiver 0..1 shakes him with ink shake lines
 *  either side; chatter 0..1 swaps the mouth for chattering teeth. t = film time. Same origin/scale as man() */
export function blanketHero(o, { shiver = 0, chatter = 0, t = 0 } = {}) {
  const s = o.s || 1, sh = clamp(shiver), dx = Math.sin(t * 46) * 7 * sh * s;
  if (sh > 0) { ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.globalAlpha = sh;
    for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const ph = (Math.sin(t * 20 + k * 1.7) + 1) / 2;
      line([[sd * (250 + k * 6), -200 + k * 150], [sd * (300 + k * 6 + ph * 16), -170 + k * 150]], C.ink, 14); }
    ctx.restore(); }
  const ch = clamp(chatter);
  man({ ...o, x: o.x + dx, arm: ARM.down, armL: ARM.down, mouth: ch > 0.5 ? 'none' : o.mouth });
  ctx.save(); ctx.translate(o.x + dx, o.y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const P = (k) => { ctx.beginPath(); ctx.moveTo(-70 * k, -228); ctx.quadraticCurveTo(-200 * k, -215, -212 * k, -120); ctx.lineTo(-228 * k, 380);
    ctx.quadraticCurveTo(0, 450, 228 * k, 380); ctx.lineTo(212 * k, -120); ctx.quadraticCurveTo(200 * k, -215, 70 * k, -228); ctx.quadraticCurveTo(0, -196, -70 * k, -228); ctx.closePath(); };
  P(1.04); ctx.fillStyle = BLANKET_D; ctx.fill();
  P(1); ctx.fillStyle = BLANKET; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-30, -204); ctx.quadraticCurveTo(-10, 100, 26, 420); ctx.strokeStyle = BLANKET_D; ctx.lineWidth = 12; ctx.stroke();   // front flap edge
  for (const [x0, y0, x1, y1] of [[-150, -40, -160, 330], [130, 0, 150, 340]]) line([[x0, y0], [x1, y1]], BLANKET_D, 9);   // folds
  for (const sd of [-1, 1]) { ell(sd * 30, -186, 32, 27, C.skinShade); ell(sd * 30, -189, 28, 23, C.skin); }   // hands holding it shut
  if (ch > 0.5) {   // chattering teeth (head-local mouth at y -274)
    const j = Math.sin(t * 40) * 3;
    rr(-28, -290 + j, 56, 26, 7); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.mouth; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-28, -277 + j); for (let i = 1; i <= 7; i++) ctx.lineTo(-28 + i * 8, -277 + j + (i % 2 ? -5 : 5)); ctx.stroke();
  }
  ctx.restore();
}

/** angle (rad) on a thermostatDial for a level 0..1 (0 = coldest, bottom-left; 1 = hottest, bottom-right) */
export const dialAng = (level) => lerp(Math.PI * 0.75, Math.PI * 2.25, clamp(level));

/** the brain's thermostat (graphic): white dial face, ink rim, a cold-to-hot track (blue, pink, red), ticks, a big grip
 *  knob with an ink pointer at `level` 0..1. ~2*(r+24) px at s = 1 (r = 190). sc = pop-in */
export function thermostatDial(x, y, s = 1, { level = 0.4, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'butt';
  circle(0, 0, 214, C.ink); circle(0, 0, 196, C.white);
  const segs = [[0, 0.45, FV_COLD], [0.45, 0.62, C.pinkLight], [0.62, 1, C.red]];
  for (const [a, b, col] of segs) { ctx.beginPath(); ctx.arc(0, 0, 160, dialAng(a), dialAng(b)); ctx.strokeStyle = col; ctx.lineWidth = 36; ctx.stroke(); }
  for (let i = 0; i <= 10; i++) { const an = dialAng(i / 10); line([[Math.cos(an) * 186, Math.sin(an) * 186], [Math.cos(an) * (i % 5 ? 178 : 170), Math.sin(an) * (i % 5 ? 178 : 170)]], C.ink, 6); }
  ell(-70, -120, 40, 14, C.sky, -0.6);
  circle(0, 0, 118, C.ink); circle(0, 0, 106, PLATE_D); circle(-4, -4, 98, PLATE);
  for (let i = 0; i < 16; i++) { const an = i * TAU / 16; line([[Math.cos(an) * 88, Math.sin(an) * 88], [Math.cos(an) * 100, Math.sin(an) * 100]], PLATE_D, 8); }
  const an = dialAng(level);
  ctx.save(); ctx.rotate(an); rr(-4, -16, 92, 32, 16); ctx.fillStyle = C.ink; ctx.fill(); circle(70, 0, 9, C.red); ctx.restore();
  circle(0, 0, 22, C.ink);
  ctx.restore();
}

/** dashed ink line across a thermometer() tube at `level` (the "line" doctors draw). p 0..1 draws it left to right */
export function thermoMark(x, y, s, level, p = 1) {
  const q = clamp(p); if (q <= 0) return;
  const yy = thermoY(y, s, level), x0 = x - 120 * s, x1 = lerp(x0, x + 140 * s, q);
  ctx.save(); ctx.setLineDash([26 * s, 16 * s]); ctx.lineCap = 'butt';
  line([[x0, yy], [x1, yy]], C.ink, 14 * s); ctx.restore();
}

/** shake lines: three short flickering ink ticks on each side of a box centred at (x, y), half-size rx x ry. a = alpha */
export function shakeLines(x, y, rx, ry, t, a = 1, w = 12) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (const sd of [-1, 1]) for (let k = -1; k <= 1; k++) { const ph = (Math.sin(t * 20 + k * 1.9 + sd) + 1) / 2;
    line([[x + sd * rx, y + k * ry * 0.7 - 14], [x + sd * (rx + 34 + ph * 14), y + k * ry * 0.7 + 14]], C.ink, w); }
  ctx.restore();
}

/** warm air: wavy orange lines (dark edge) rising from a base span centred at (x, y), w px wide. a = alpha, t = film time */
export function warmWaves(x, y, w, t, a = 1, { n = 4, h = 220, s = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < n; k++) {
    const u = (t * 0.9 + k / n * 0.6 + (k % 2) * 0.3) % 1, x0 = x - w / 2 + (k + 0.5) * w / n, y0 = y - u * h * 0.6;
    ctx.globalAlpha = clamp(a) * Math.sin(u * Math.PI);
    ctx.beginPath(); for (let j = 0; j <= 12; j++) { const py = y0 - j * h / 26, px = x0 + Math.sin(j * 0.9 + t * 7 + k) * 14 * s; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = CAN_D; ctx.lineWidth = 20 * s; ctx.stroke(); ctx.strokeStyle = HEAT; ctx.lineWidth = 12 * s; ctx.stroke();
  }
  ctx.restore();
}

/** small wooden bedside table, origin = top centre, ~220x260 px at s = 1 */
export function nightstand(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  for (const sd of [-1, 1]) { rr(sd * 86 - 14, 20, 28, 240, 8); ctx.fillStyle = WOOD_D; ctx.fill(); }
  rr(-100, 40, 200, 110, 12); ctx.fillStyle = WOOD; ctx.fill(); rr(-30, 84, 60, 16, 8); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-120, 0, 240, 40, 14); ctx.fillStyle = WOOD; ctx.fill(); rr(-120, 26, 240, 14, [0, 0, 14, 14]); ctx.fillStyle = WOOD_D; ctx.fill();
  ctx.restore();
}

/** glass() with an ink outline so the pale glass reads on the cream wall. Same args as glass() (rot not supported) */
export function outlinedGlass(x, y, s, fill = 0.7, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-96, -126); ctx.lineTo(96, -126); ctx.lineTo(78, 112); ctx.quadraticCurveTo(76, 128, 58, 128); ctx.lineTo(-58, 128); ctx.quadraticCurveTo(-76, 128, -78, 112); ctx.closePath();
  ctx.fillStyle = C.ink; ctx.lineJoin = 'round'; ctx.fill(); ctx.restore();
  glass(x, y, s, fill, t);
}

/** next-episode tease lens (sunburn): sky with a sun top-left over a patch of skin (lower part, rounded top like a shoulder).
 *  sun 0..1 pops the sun in; burn 0..1 tints the skin pink; peel 0..1 lifts a few clean pale cartoon flakes that curl up
 *  (the last two drift off). r = lens radius, sc = pop-in, t = film time. Draw it with lens()-style framing (ink rim) */
export function sunSkinLens(x, y, r, { sun: sn = 1, burn = 0, peel = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || r <= 0) return;
  lens(x, y, r, sc, () => {
    const k = r / 220;
    ctx.fillStyle = C.sky; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
    if (sn > 0) { ctx.save(); ctx.translate(-70 * k, -105 * k); ctx.scale(sn, sn); sun(0, 0, 0.44 * k, t); ctx.restore(); }
    const top = (xx) => 10 * k + (xx / (r + 20)) ** 2 * 70 * k;
    const skin = () => { ctx.beginPath(); ctx.moveTo(-r - 20, top(-r - 20)); for (let xx = -r - 20; xx <= r + 20; xx += 10) ctx.lineTo(xx, top(xx)); ctx.lineTo(r + 20, r + 20); ctx.lineTo(-r - 20, r + 20); ctx.closePath(); };
    skin(); ctx.fillStyle = C.skinShade; ctx.fill();
    ctx.save(); ctx.translate(0, 12 * k); skin(); ctx.restore(); ctx.fillStyle = C.skin; ctx.fill();
    const b = clamp(burn);
    if (b > 0) { ctx.save(); ctx.globalAlpha = 0.85 * b; ctx.translate(0, 12 * k); skin(); ctx.fillStyle = FV_BURN; ctx.fill(); ctx.restore(); }
    ell(-60 * k, 52 * k, 50 * k, 12 * k, SKIN_HI_H, -0.1);
    const pl = clamp(peel);
    if (pl > 0) {
      const F = [[-120, 78, -0.2, 0], [0, 128, 0.15, 0.1], [105, 92, 0.25, 0.2], [20, 52, -0.1, 0.32], [-90, 160, 0.1, 0.42]];
      F.forEach(([fx, fy, rot, d], i) => {
        const q = clamp((pl - d) / 0.5); if (q <= 0) return;
        const drift = i >= 3 ? eoK(clamp((pl - d - 0.3) / 0.4)) : 0;
        const px = (fx + drift * 30 + Math.sin(t * 3 + i) * 4 * drift) * k, py = (fy - drift * 120) * k;
        ctx.save(); ctx.translate(px, py); ctx.rotate(rot + drift * 0.6); ctx.scale(1.6, 1.6);
        ctx.globalAlpha = 1 - clamp(drift * 1.4 - 0.4);
        ell(0, 6 * k, 30 * k, 9 * k, C.skinShade);                                   // little gap under the lifted flake
        ctx.save(); ctx.scale(1, lerp(1, 0.55, q)); ctx.rotate(-0.35 * q);
        ctx.beginPath(); ctx.moveTo(-32 * k, 0); ctx.quadraticCurveTo(-6 * k, -22 * k - 16 * q * k, 30 * k, -6 * k - 20 * q * k); ctx.quadraticCurveTo(12 * k, 6 * k, -32 * k, 0); ctx.closePath();
        ctx.fillStyle = FV_FLAKE_D; ctx.fill(); ctx.lineWidth = 3 * k; ctx.strokeStyle = FV_FLAKE_D; ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-28 * k, -2 * k); ctx.quadraticCurveTo(-6 * k, -20 * k - 16 * q * k, 26 * k, -8 * k - 20 * q * k); ctx.quadraticCurveTo(8 * k, -2 * k, -28 * k, -2 * k); ctx.closePath();
        ctx.fillStyle = FV_FLAKE; ctx.fill();
        ctx.restore(); ctx.restore();
      });
    }
  }, C.sky);
}


// ═════════════════════════ SUNBURN SET (2026-11-15-body-4 "sunburn") ═════════════════════════
const SB_AIR = '#DDF0F8', SB_DERM = '#F3C7B3', SB_FRESH = '#F9D9C6', SB_POT_D = '#A85E3A';

/** UV ray: a wavy ink-edged orange ray from (x0, y0) toward (x1, y1) with an arrow tip riding its front. p 0..1 = how far
 *  the front has travelled, t = film time (the wave ripples along), a = alpha, w = core width */
export function uvRay(x0, y0, x1, y1, p, t = 0, a = 1, w = 14) {
  const q = clamp(p); if (q <= 0 || a <= 0) return;
  const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, nx = -uy, ny = ux, Lq = L * q;
  const n = Math.max(2, Math.round(Lq / 8)), pts = [];
  for (let i = 0; i <= n; i++) { const d = Lq * i / n, amp = 15 * clamp(d / 40) * clamp((Lq - d - 20) / 50), wv = Math.sin(d * 0.075 - t * 14) * amp; pts.push([x0 + ux * d + nx * wv, y0 + uy * d + ny * wv]); }
  const ex = x0 + ux * Lq, ey = y0 + uy * Lq;
  ctx.save(); ctx.globalAlpha = clamp(a);
  line(pts, C.ink, w + 12); line(pts, HEAT, w);
  ctx.translate(ex, ey); ctx.rotate(Math.atan2(uy, ux)); ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(-30, -22); ctx.lineTo(-30, 22); ctx.closePath(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = HEAT; ctx.fill();
  ctx.restore();
}

/** skin cutaway lens (side view), lens units r = 300: pale air on top, the skin surface at y -120, a thin top layer (the
 *  one that dies and peels), the living layer with rounded cells, the pale-pink dermis with one blood vessel across at y 170.
 *  o = { burn 0..1 reddens the skin, swell 0..1 bulges the surface up, widen 0..1 widens the vessel, flow = blood speed,
 *  dead 0..1 turns the top layer pale (dead skin), fresh 0..1 grows a fresh new layer under it, peel 0..1 lifts the top layer
 *  in 4 clean flakes that curl up at their free edge (flake 1 then drifts off and fades), settle 0..1 eases the remaining
 *  flakes back down onto the skin, sc pop-in, t film time }.
 *  skinCutAt(x, y, r, key, dx) = a canvas point on a layer (key: top | fresh | cells | vessel; dx in lens units) */
export const SKC = { top: -103, fresh: -64, cells: -40, vessel: 170 };

export const skinCutAt = (x, y, r, k, dx = 0) => [x + dx * r / 300, y + SKC[k] * r / 300];

export function skinCutLens(x, y, r, { burn = 0, swell = 0, widen = 0, flow = 1, dead = 0, fresh = 0, peel = 0, settle = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || r <= 0) return;
  lens(x, y, r, sc, () => {
    const u = r / 300; ctx.save(); ctx.scale(u, u); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const b = clamp(burn), sw = clamp(swell), ys = (xx) => -120 - sw * 46 * Math.max(0, 1 - (xx / 300) ** 2);
    ctx.fillStyle = SB_AIR; ctx.fillRect(-330, -330, 660, 660);
    const band = (f0, f1, xa = -330, xb = 330) => { ctx.beginPath(); ctx.moveTo(xa, f0(xa)); for (let xx = xa; xx < xb; xx += 15) ctx.lineTo(xx, f0(xx)); ctx.lineTo(xb, f0(xb)); ctx.lineTo(xb, f1(xb)); for (let xx = xb; xx > xa; xx -= 15) ctx.lineTo(xx, f1(xx)); ctx.lineTo(xa, f1(xa)); ctx.closePath(); };
    // dermis + the blood vessel
    band((xx) => ys(xx) + 110, () => 340); ctx.fillStyle = mixHex(SB_DERM, C.pinkLight, b * 0.7); ctx.fill();
    const vr = lerp(30, 56, clamp(widen)), vy = SKC.vessel;
    ctx.fillStyle = C.pinkDark; ctx.fillRect(-330, vy - vr - 16, 660, 2 * vr + 32);
    ctx.fillStyle = C.pink; ctx.fillRect(-330, vy - vr - 9, 660, 2 * vr + 18);
    ctx.fillStyle = BLOOD; ctx.fillRect(-330, vy - vr, 660, 2 * vr);
    ctx.save(); ctx.beginPath(); ctx.rect(-330, vy - vr, 660, 2 * vr); ctx.clip();
    const k = vr / 56;
    for (let i = 0; i < 8; i++) {
      const cx = ((rnd(i + 3) * 800 + t * flow * (150 + rnd(i) * 60)) % 800) - 400, cy = vy + (rnd(i + 20) - 0.5) * vr * 1.1;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rnd(i + 40) - 0.5); ell(0, 0, 30 * k, 20 * k, RBC_D); ell(0, 0, 26 * k, 16 * k, RBC); ell(0, 0, 11 * k, 6 * k, RBC_D); ctx.restore();
    }
    ctx.restore();
    ctx.fillStyle = C.pinkLight; ctx.fillRect(-330, vy - vr - 8, 660, 5);
    // living layer with cells
    const skinCol = mixHex(C.skin, BURN_SK, b), cellCol = mixHex(C.skinShade, C.pinkDark, b * 0.6);
    band((xx) => ys(xx) + 34, (xx) => ys(xx) + 110); ctx.fillStyle = skinCol; ctx.fill();
    ctx.strokeStyle = cellCol; ctx.lineWidth = 5;
    for (let row = 0; row < 2; row++) for (let xx = -330 + (row ? 32 : 0); xx <= 330; xx += 64) {
      const cy = ys(xx) + (row ? 94 : 58); ctx.beginPath(); ctx.ellipse(xx, cy, 27, 15, 0, 0, TAU); ctx.stroke(); circle(xx + 3, cy, 5, cellCol);
    }
    ctx.beginPath(); for (let xx = -330; xx <= 330; xx += 15) { const yy = ys(xx) + 110 + Math.sin(xx * 0.035) * 5; xx > -330 ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = cellCol; ctx.lineWidth = 6; ctx.stroke();
    // fresh new layer growing under the top layer
    const fr = clamp(fresh);
    if (fr > 0) {
      band((xx) => ys(xx) + 34, (xx) => ys(xx) + 34 + 44 * fr); ctx.fillStyle = SB_FRESH; ctx.fill();
      ctx.beginPath(); for (let xx = -330; xx <= 330; xx += 15) { const yy = ys(xx) + 34 + 44 * fr; xx > -330 ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = SKIN_HI; ctx.lineWidth = 4; ctx.stroke();
    }
    // the top layer: 4 flakes (pivot at the outer end, the free edge lifts)
    const topCol = mixHex(skinCol, FV_FLAKE, clamp(dead)), edgeCol = mixHex(C.skinShade, FV_FLAKE_D, clamp(dead));
    const X = [-330, -150, 0, 150, 330], pl = clamp(peel), gap = 5 * clamp(pl * 6);
    for (let i = 0; i < 4; i++) {
      const xa = X[i] + (i ? gap : 0), xb = X[i + 1] - (i < 3 ? gap : 0), dir = i < 2 ? 1 : -1;
      const lift = clamp(pl * 1.7 - [0.05, 0.2, 0.35, 0.5][i]) * (i !== 1 ? 1 - 0.75 * clamp(settle) : 1), drift = i === 1 ? clamp((pl - 0.5) / 0.5) : 0;
      const px = dir > 0 ? xa : xb, py = ys(px) + 17;
      ctx.save();
      if (lift > 0) {
        const fx = dir > 0 ? xb : xa;   // shadow under the lifted free edge
        ctx.save(); ctx.globalAlpha = 0.5 * lift * (1 - drift); ell(fx - dir * 40, ys(fx) + 36, 50, 8, edgeCol); ctx.restore();
      }
      ctx.translate(px + dir * drift * 40, py - drift * 190); ctx.rotate(-dir * (lift * 0.09 + drift * 0.5)); ctx.translate(-px, -py);
      ctx.globalAlpha = 1 - clamp((drift - 0.55) / 0.45);
      band((xx) => ys(xx) - 10 * lift * (Math.abs(xx - px) / 180) ** 2, (xx) => ys(xx) + 34 - 6 * lift * (Math.abs(xx - px) / 180) ** 2, xa, xb);
      ctx.fillStyle = topCol; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = edgeCol; ctx.stroke();
      ctx.restore();
    }
    ctx.restore();
  }, SB_AIR);
}

/** cartoon DNA ladder (vertical double helix, flat): two blue ink-edged strands twisting round each other, rungs in pink
 *  and green. ~240x600 px at s = 1, origin = centre. brk 0..1 snaps the middle rung: its two halves droop apart with a small
 *  red nick mark between them. t = film time (slow sway). Returns the break point [x, y] in canvas px */
export function dnaLadder(x, y, s = 1, { brk = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return [x, y];
  const S = s * sc, A = 110, f = 0.0105, bk = clamp(brk);
  ctx.save(); ctx.translate(x, y); ctx.scale(S, S); ctx.rotate(Math.sin(t * 1.2) * 0.03); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const pts = (sg) => { const P = []; for (let yy = -300; yy <= 300; yy += 10) P.push([sg * A * Math.cos(yy * f), yy]); return P; };
  line(pts(-1), C.ink, 34); line(pts(-1), C.shirtShade, 22);
  for (let kk = -6; kk <= 6; kk++) {
    const yy = kk * 45, xa = A * Math.cos(yy * f);
    if (Math.abs(xa) < 16) continue;
    const col = kk % 2 ? C.leaf : C.pink;
    if (kk === 0 && bk > 0) {
      const g = 22 * bk;
      for (const sd of [-1, 1]) {
        ctx.save(); ctx.translate(sd * xa, yy); ctx.rotate(sd * -0.32 * bk);
        line([[0, 0], [-sd * (xa - g), 0]], C.ink, 28); line([[0, 0], [-sd * (xa - g), 0]], col, 16); ctx.restore();
      }
      ctx.save(); ctx.globalAlpha = bk;
      for (const [an, l] of [[-1.25, 34], [-1.9, 30], [-0.6, 28]]) { const P = [[Math.cos(an) * 22, 4 + Math.sin(an) * 22], [Math.cos(an) * (22 + l), 4 + Math.sin(an) * (22 + l)]]; line(P, C.ink, 16); line(P, C.red, 8); }
      ctx.restore();
    } else { line([[xa, yy], [-xa, yy]], C.ink, 28); line([[xa, yy], [-xa, yy]], col, 16); }
  }
  line(pts(1), C.ink, 34); line(pts(1), C.shirt, 22);
  ctx.globalAlpha = 0.5; line(pts(1).filter((p, i) => i % 1 === 0).map(([px, py]) => [px - 5, py]).slice(4, 20), C.white, 5); ctx.globalAlpha = 1;
  ctx.restore();
  return [x, y];
}

/** shower head (graphic, light grey with an ink outline): a pipe from the upper left into a round head facing down, cool
 *  pale-blue drops falling from it (flow 0..1, they fall `fall` px). ~400x260 px at s = 1, origin = centre of the head's face.
 *  sc pop-in, t film time */
export function showerHead(x, y, s = 1, { flow = 0, t = 0, sc = 1, fall = 300 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const fl = clamp(flow);
  if (fl > 0) for (let kk = 0; kk < 11; kk++) {
    const uu = (t * 1.5 + rnd(kk + 7)) % 1, dx = -90 + kk * 18;
    drop(dx * (1 + uu * 0.35), 40 + uu * fall, 0.34, 0, fl * Math.min(1, (1 - uu) * 4, uu * 10));
  }
  const P = [[-250, -220], [-60, -220], [0, -130]];
  line(P, C.ink, 50); line(P, TIN, 34);
  ctx.beginPath(); ctx.moveTo(-120, 0); ctx.quadraticCurveTo(-110, -120, 0, -122); ctx.quadraticCurveTo(110, -120, 120, 0); ctx.closePath();
  ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = TIN; ctx.fill();
  ell(-46, -72, 30, 12, C.white, -0.5);
  rr(-132, -8, 264, 34, 17); ctx.lineWidth = 10; ctx.stroke(); ctx.fillStyle = TIN_D; ctx.fill();
  for (let kk = 0; kk < 7; kk++) circle(-84 + kk * 28, 10, 5, C.ink);
  ctx.restore();
}

/** potted aloe vera (graphic): terracotta pot, fat pointed green leaves fanning up with pale teeth dots. ~330x460 px at s = 1,
 *  origin = pot rim centre (leaves above, pot below to +170). sc pop-in, t film time (gentle sway) */
export function aloePlant(x, y, s = 1, { sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const L = [[-0.95, 210], [0.95, 210], [-0.55, 280], [0.55, 280], [-0.18, 320], [0.2, 300]];
  L.forEach(([an, len], i) => {
    ctx.save(); ctx.translate(an * 30, -6); ctx.rotate(an * 0.75 + Math.sin(t * 1.5 + i) * 0.02);
    const leaf = (w, l) => { ctx.beginPath(); ctx.moveTo(-w, 0); ctx.quadraticCurveTo(-w * 0.9, -l * 0.6, 0, -l); ctx.quadraticCurveTo(w * 0.9, -l * 0.6, w, 0); ctx.closePath(); };
    leaf(36, len); ctx.fillStyle = LEAF_D; ctx.fill(); leaf(26, len - 14); ctx.fillStyle = C.leaf; ctx.fill();
    for (let d = 0.25; d < 0.8; d += 0.18) for (const sd of [-1, 1]) circle(sd * 30 * (1 - d * 0.9), -len * d, 4, '#DDF0D8');
    ctx.restore();
  });
  ctx.beginPath(); ctx.moveTo(-125, 20); ctx.lineTo(125, 20); ctx.lineTo(95, 170); ctx.quadraticCurveTo(92, 180, 80, 180); ctx.lineTo(-80, 180); ctx.quadraticCurveTo(-92, 180, -95, 170); ctx.closePath();
  ctx.fillStyle = C.pot; ctx.fill();
  ctx.beginPath(); ctx.moveTo(60, 20); ctx.lineTo(125, 20); ctx.lineTo(95, 170); ctx.quadraticCurveTo(92, 180, 80, 180); ctx.lineTo(40, 180); ctx.closePath(); ctx.fillStyle = SB_POT_D; ctx.fill();
  rr(-145, -14, 290, 48, 16); ctx.fillStyle = SB_POT_D; ctx.fill(); rr(-145, -14, 250, 40, 16); ctx.fillStyle = C.pot; ctx.fill();
  ctx.restore();
}

/** "blisters" badge (clean, no gore): white disc, ink ring, a sunburnt skin strip across the lower half with two small
 *  clear domed blisters (pale, ink edge, white glint). ~300 px at s = 1. sc pop-in */
export function blisterBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-150, 40); for (let xx = -150; xx <= 150; xx += 10) ctx.lineTo(xx, 40 + Math.sin(xx * 0.02) * 6); ctx.lineTo(150, 160); ctx.lineTo(-150, 160); ctx.closePath();
  ctx.fillStyle = mixHex(C.skin, BURN_SK, 0.85); ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.skinShade; ctx.stroke();
  ctx.restore();
  const dome = (cx, cy, rx, ry) => { ctx.beginPath(); ctx.ellipse(cx, cy, rx, ry, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = '#FBF3EC'; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ell(cx - rx * 0.4, cy - ry * 0.55, rx * 0.22, ry * 0.15, C.white, -0.4); };
  dome(-24, 46, 66, 58); dome(68, 50, 32, 28);
  ctx.restore();
}

/** pain-over-time chart (graphic card): white rounded card, ink axes with arrow ends, a red ink-edged curve that climbs to a
 *  peak 70 % across, then eases down. p 0..1 draws it left to right (the peak is reached at p = 0.7). w x h px, origin =
 *  card centre. Returns the peak point [x, y] in canvas px */
export function painChart(x, y, w, h, { p = 1, sc = 1 } = {}) {
  const ox = -w / 2 + 80, oy = h / 2 - 70, xm = w / 2 - 70, ytop = -h / 2 + 120;
  const pt = (uu) => { const g = uu < 0.7 ? Math.sin(uu / 0.7 * Math.PI / 2) ** 1.6 : 1 - 0.38 * ((uu - 0.7) / 0.3) ** 1.3; return [ox + 20 + uu * (xm - ox - 70), oy - 20 - g * (oy - 20 - ytop)]; };
  const pk = pt(0.7);
  if (sc <= 0) return [x + pk[0], y + pk[1]];
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(-w / 2, -h / 2, w, h, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  line([[ox, -h / 2 + 50], [ox, oy], [xm, oy]], C.ink, 10);
  for (const [ax, ay, an] of [[ox, -h / 2 + 46, -Math.PI / 2], [xm + 4, oy, 0]]) { ctx.save(); ctx.translate(ax, ay); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(10, 0); ctx.lineTo(-18, -16); ctx.lineTo(-18, 16); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  const q = clamp(p);
  if (q > 0) {
    const P = []; for (let i = 0; i <= 60 * q; i++) P.push(pt(i / 60)); P.push(pt(q));
    line(P, C.ink, 28); line(P, C.red, 16);
    const e = pt(q); circle(e[0], e[1], 20, C.ink); circle(e[0], e[1], 12, C.red);
  }
  ctx.restore();
  return [x + pk[0] * sc, y + pk[1] * sc];
}

/** next-episode tease lens (losing your voice): front view of the lower face + neck on a pale background with a cutaway
 *  window in the neck: the windpipe (pink tube, pale rings) and the voice box on top (darker pink, two pale vocal folds in a
 *  V). whisper 0..1 purses the mouth small; strain 0..1 pinches the folds together, jitters the voice box and adds small red
 *  strain zig-zags either side. shout 0..1 (> 0.5) = wide open shouting mouth. Returns the mouth point [x, y] in canvas px */
export function throatLens(x, y, r, { whisper = 0, strain = 0, shout = 0, sc = 1, t = 0, bg = '#FFF1E0' } = {}) {
  const u = r / 300;
  if (sc <= 0 || r <= 0) return [x, y - 150 * u];
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(u, u); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ell(0, 330, 330, 120, C.shirt); ctx.beginPath(); ctx.moveTo(-80, 214); ctx.quadraticCurveTo(0, 290, 80, 214); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
    rr(-105, -120, 210, 360, 50); ctx.fillStyle = C.skin; ctx.fill(); rr(55, -120, 50, 360, [0, 50, 50, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
    ell(0, -175, 200, 150, C.skin);
    ctx.beginPath(); ctx.moveTo(-120, -60); ctx.quadraticCurveTo(0, -10, 120, -60); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 8; ctx.stroke();
    const w = clamp(whisper);
    ctx.beginPath(); ctx.moveTo(-26, -262); ctx.quadraticCurveTo(0, -244, 26, -262); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 9; ctx.stroke();   // nose tip
    ctx.globalAlpha = 0.3; for (const sd of [-1, 1]) ell(sd * 120, -200, 34, 20, C.pink); ctx.globalAlpha = 1;
    if (w > 0.5) { ell(0, -150, 30, 24, C.pinkDark); ell(0, -150, 13, 10, C.mouth); }   // pursed whisper lips
    else if (shout > 0.5) { ell(0, -146, 58, 46, C.mouth); ell(0, -122, 34, 15, C.pink); rr(-38, -186, 76, 14, 6); ctx.fillStyle = C.white; ctx.fill(); }   // wide open shout (2026-11-16)
    else { ctx.beginPath(); ctx.moveTo(-48, -160); ctx.quadraticCurveTo(0, -132, 48, -160); ctx.strokeStyle = C.mouth; ctx.lineWidth = 11; ctx.stroke(); }
    const st = clamp(strain), jx = Math.sin(t * 46) * 4 * st;
    rr(-78, 0, 156, 230, 40); ctx.fillStyle = C.mouth; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.pinkDark; ctx.stroke();
    ctx.save(); rr(-78, 0, 156, 230, 40); ctx.clip();
    rr(-36, 100, 72, 160, 18); ctx.fillStyle = C.pink; ctx.fill();
    for (let yy = 116; yy < 240; yy += 26) line([[-30, yy], [30, yy]], C.pinkLight, 8);
    ctx.translate(jx, 0);
    rr(-60, 22, 120, 92, 28); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(-52, 28, 104, 80, 24); ctx.fillStyle = C.pink; ctx.fill();
    const sp = lerp(26, 6, st);
    ctx.beginPath(); ctx.moveTo(-4, 38); ctx.lineTo(-sp - 6, 100); ctx.lineTo(sp + 6, 100); ctx.lineTo(4, 38); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill();
    for (const sd of [-1, 1]) line([[sd * 6, 38], [sd * (sp + 8), 98]], C.gum, 12);
    ctx.restore();
    if (st > 0) {
      ctx.save(); ctx.globalAlpha = st;
      for (const sd of [-1, 1]) for (const dy of [-22, 22]) { const P = [[sd * 92, 66 + dy], [sd * 108, 56 + dy], [sd * 118, 72 + dy], [sd * 134, 60 + dy]]; line(P, C.ink, 14); line(P, C.red, 7); }
      ctx.restore();
    }
    ctx.restore();
  }, bg);
  return [x, y - 150 * u * sc];
}

// ═════════════════════════ VOICE SET (2026-11-16 "lose your voice") ═════════════════════════
/** hand clutching the front of the throat (hoarse, mid-croak), RIGHT arm */
ARM.throat = { e: [215, -40], h: [34, -214] };

const FOLD_SW = '#F6C3C6', FOLD_SW_D = '#D98A96', CAN_E = '#1E2A44', CAN_E_D = '#151E33', CAN_E_HI = '#33456B';


/** the vocal cords from above (macro, flat): pink throat ring, two pale folds in a V, the dark gap between them.
 *  o = { gap 0..1 (1 = open breathing V, 0 = shut together), swell 0..1 (folds puff up fat and pink, gap narrows),
 *  buzz 0..1 (fold edges flutter fast + small white motion ticks), rough 0..1 (the flutter goes uneven: left and right out of
 *  step, jerky), t = film time }. ~520x600 px at s = 1. Origin = centre of the gap. Returns nothing */
export function cordsView(x, y, s, { gap = 1, swell = 0, buzz = 0, rough = 0, t = 0 } = {}) {
  if (s <= 0) return;
  const sw = clamp(swell), bz = clamp(buzz), rg = clamp(rough);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ell(0, 0, 260, 300, C.pinkDark); ell(0, -6, 240, 280, mixHex(C.pink, C.red, sw * 0.22));
  ell(-120, -170, 50, 26, C.pinkLight, -0.5);
  const fl = (sd) => {   // per-side flutter, -1..1
    if (bz <= 0) return 0;
    const ph = sd > 0 ? rg * 2.3 : 0, jerk = 1 - rg * 0.6 * (0.5 + 0.5 * Math.sin(t * 17 + sd));
    return bz * Math.sin(t * 88 + ph) * jerk;
  };
  const base = lerp(8, 118, clamp(gap)) * (1 - 0.4 * sw);
  const spL = Math.max(0, base + 26 * fl(-1)), spR = Math.max(0, base + 26 * fl(1));
  // dark airway gap
  if (spL + spR > 2) { ctx.beginPath(); ctx.moveTo(0, -200); ctx.lineTo(-spL, 200); ctx.quadraticCurveTo(0, 228, spR, 200); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill(); }
  const fw = 62 + 46 * sw, bulge = 34 * sw;
  for (const sd of [-1, 1]) {
    const sp = sd < 0 ? spL : spR, bx = sd * sp;
    const fold = (inset, w) => {
      ctx.beginPath(); ctx.moveTo(sd * inset * 0.3, -212 + inset);
      ctx.quadraticCurveTo(lerp(0, bx, 0.5) - sd * bulge, 0, bx + sd * inset * 0.2, 202 - inset);
      ctx.lineTo(bx + sd * (w - inset), 196 - inset);
      ctx.quadraticCurveTo(lerp(sd * 40, bx + sd * w, 0.5) + sd * bulge * 0.8, 0, sd * (46 + 20 * sw - inset), -196 + inset); ctx.closePath();
    };
    fold(0, fw); ctx.fillStyle = mixHex(C.gumEdge, FOLD_SW_D, sw); ctx.fill();
    fold(6, fw * 0.6); ctx.fillStyle = mixHex(C.gum, FOLD_SW, sw); ctx.fill();
    ell(bx + sd * fw * 0.62, 220, 46 + 10 * sw, 30, C.pinkLight);
    if (bz > 0) {   // white flutter ticks beside each fold
      ctx.save(); ctx.globalAlpha = bz * 0.85;
      for (const yy of [-90, 10, 110]) { const xx = lerp(0, bx, (yy + 212) / 414) + sd * (fw + 30); line([[xx, yy - 26], [xx + sd * 14, yy], [xx, yy + 26]], C.white, 7); }
      ctx.restore();
    }
  }
  ctx.restore();
}


/** x-ray magnifier lens on the vocal cords: ink rim + cyan ring, x-ray navy inside with a faint cyan grid, cordsView inside.
 *  o = cordsView options + { sc (pop-in), label 0..1 = the tiny cyan "HUNDREDS OF BUZZES/SEC" label under the lens with a
 *  hairline to the left fold (the rewatch detail, Cleveland Clinic) }. Returns the lens bottom-left rim point [x, y] (sc = 1) */
export function cordsLens(x, y, r, o = {}) {
  const { sc = 1, label = 0 } = o;
  if (sc <= 0 || r <= 0) return [x - r * 0.7, y + r * 0.7];
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 22, C.ink); circle(0, 0, r + 12, C.cyan);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
  ctx.globalAlpha = 0.12; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
  for (let k = -r; k <= r; k += 60) { ctx.beginPath(); ctx.moveTo(k, -r); ctx.lineTo(k, r); ctx.moveTo(-r, k); ctx.lineTo(r, k); ctx.stroke(); }
  ctx.globalAlpha = 1;
  cordsView(0, -r * 0.04, r / 330, o);
  ctx.restore();
  if (label > 0) {
    const ly = r + 58, k = r / 330;
    ctx.save(); ctx.globalAlpha = clamp(label); line([[-40 * k, 120 * k], [-r * 0.32, r + 10]], C.cyan, 4); ctx.restore();
    pill('HUNDREDS OF BUZZES/SEC', 0, ly, 24, C.cyan, C.xnavy, clamp(label));
  }
  ctx.restore();
  return [x - r * 0.7, y + r * 0.7];
}


/** guess option pill: yellow letter disc + white pill with ink text (letter "A", text "WHISPER"). o = { sc (pop-in), check 0..1
 *  (green check badge pops on the right end), dim 0..1 (fades it back: the wrong option), hi 0..1 (yellow rim flash + small
 *  bounce, the moment it is spoken) }. The check sits just right of the pill (allow ~size*1.4 px). Origin = pill centre. Returns the pill width */
export function abPill(letter, text, x, y, size, { sc = 1, check = 0, dim = 0, hi = 0 } = {}) {
  if (sc <= 0) return 0;
  ctx.save(); ctx.translate(x, y); const k = sc * (1 + 0.08 * clamp(hi)); ctx.scale(k, k);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(text).width, h = size * 1.7, w = h + tw + size * 0.9;
  ctx.globalAlpha = 1 - 0.55 * clamp(dim);
  if (hi > 0) { rr(-w / 2 - 16, -h / 2 - 16, w + 32, h + 32, h / 2 + 16); ctx.fillStyle = C.yellow; ctx.fill(); }
  rr(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, h / 2 + 7); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.white; ctx.fill();
  circle(-w / 2 + h / 2, 0, h / 2 - 7, C.yellow);
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, -w / 2 + h / 2, size * 0.05);
  ctx.textAlign = 'left'; ctx.fillText(text, -w / 2 + h + size * 0.2, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.globalAlpha = 1;
  if (check > 0) checkMark(w / 2 + size * 0.55, 0, size / 70, clamp(check));
  ctx.restore();
  return w * sc;
}


/** croak marks: three short jagged ink zig-zags fanning out from a hoarse mouth. dir 1 = to the right, -1 = left.
 *  a = alpha, t = film time (they jitter), col = stroke colour (C.white on the x-ray navy) */
export function croakLines(x, y, s = 1, t = 0, a = 1, dir = 1, col = C.ink) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(dir * s, s); ctx.globalAlpha = clamp(a);
  for (const k of [-1, 0, 1]) {
    const ang = k * 0.42, P = [];
    for (let i = 0; i <= 5; i++) { const r = 30 + i * 22, off = (i % 2 ? 1 : -1) * (10 + 3 * Math.sin(t * 31 + k * 2 + i)); P.push([Math.cos(ang) * r - Math.sin(ang) * off, Math.sin(ang) * r + Math.cos(ang) * off]); }
    line(P, col, 10);
  }
  ctx.restore();
}


/** a voice drawn as a sound wave (graphic), centred at x, y, w wide, amplitude h. o = { rough 0..1 (jagged, uneven, turns
 *  red: raspy), fade 0..1 (amplitude dies away + breaks into dashes: the voice vanishing), t, a }. Ink edge under the colour */
export function voiceWave(x, y, w, h, { rough = 0, fade = 0, t = 0, a = 1 } = {}) {
  if (a <= 0) return;
  const rg = clamp(rough), fd = clamp(fade), N = 48, P = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, env = Math.sin(u * Math.PI) * (1 - fd);
    const smooth = Math.sin(u * 22 - t * 9), jag = (rnd(i + Math.floor(t * 14) * 7) * 2 - 1);
    P.push([x - w / 2 + u * w, y + h * env * lerp(smooth, jag * 1.1, rg)]);
  }
  ctx.save(); ctx.globalAlpha = clamp(a);
  if (fd > 0.05) ctx.setLineDash([lerp(60, 8, fd), lerp(0, 26, fd)]);
  line(P, C.ink, 22); line(P, rg > 0.5 ? C.red : C.white, 11);
  ctx.restore();
}


/** a cold virus (graphic): round green ball with knobbed spikes, darker shade, grumpy dot-eyed face. ~200 px at s = 1.
 *  sc = pop-in, t = film time (slow spin of the spikes + bob) */
export function virus(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 6); ctx.scale(s * sc, s * sc);
  ctx.save(); ctx.rotate(t * 0.5);
  for (let i = 0; i < 10; i++) { const a = i * TAU / 10; line([[Math.cos(a) * 70, Math.sin(a) * 70], [Math.cos(a) * 104, Math.sin(a) * 104]], GERM_D, 12); circle(Math.cos(a) * 108, Math.sin(a) * 108, 15, GERM_D); circle(Math.cos(a) * 108, Math.sin(a) * 108, 9, GERM_L); }
  ctx.restore();
  circle(0, 0, 84, GERM_D); circle(-5, -5, 76, GERM); ell(-30, -40, 24, 11, GERM_L, -0.6);
  for (const sd of [-1, 1]) { circle(sd * 26, -2, 13, C.white); circle(sd * 26, 0, 7, C.ink); line([[sd * 42, -26], [sd * 12, -18]], C.ink, 7); }
  ctx.beginPath(); ctx.moveTo(-20, 34); ctx.quadraticCurveTo(0, 22, 20, 34); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
}


/** concert stage background (real world, night): ink backdrop, two swinging yellow spotlight beams, a row of small bulbs,
 *  dark stage floor from y = floorY. beat 0..1 brightens the beams. t = film time */
export function stageBg(t, { beat = 0, floorY = 1180 } = {}) {
  fillAll(C.ink);
  for (const [bx, ph] of [[180, 0], [900, 1.7]]) {
    const ang = Math.sin(t * 1.6 + ph) * 0.28 + (bx < 540 ? 0.35 : -0.35);
    ctx.save(); ctx.translate(bx, -60); ctx.rotate(ang); ctx.globalAlpha = 0.16 + 0.12 * clamp(beat);
    ctx.beginPath(); ctx.moveTo(-30, 0); ctx.lineTo(30, 0); ctx.lineTo(260, 1400); ctx.lineTo(-260, 1400); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
    ctx.restore();
    rr(bx - 46, -60, 92, 70, 14); ctx.fillStyle = '#3A3A42'; ctx.fill();
  }
  for (let i = 0; i < 12; i++) { const bx = 60 + i * 87, by = 120 + Math.sin(i * 0.9) * 14; circle(bx, by, 12, (i + Math.floor(t * 4)) % 3 ? C.yellow : C.pinkLight); }
  ctx.fillStyle = C.pantsShade; ctx.fillRect(-300, floorY, W + 600, H);
  ctx.fillStyle = C.pants; ctx.fillRect(-300, floorY, W + 600, 26);
}


/** work desk (front view, wood) with the back of an open laptop (grey, white dot logo) and a white mug with steam.
 *  Origin = desk-top centre, ~860 px wide at s = 1. Draw it after a seated hero so it hides his legs. t = film time */
export function workDesk(x, y, s = 1, { t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-250, -250, 300, 230, 18); ctx.fillStyle = '#9A9A9F'; ctx.fill(); rr(-240, -240, 280, 210, 12); ctx.fillStyle = '#B9B9BE'; ctx.fill(); circle(-100, -135, 18, C.white);
  rr(-270, -26, 340, 22, 8); ctx.fillStyle = '#9A9A9F'; ctx.fill();
  rr(190, -110, 110, 110, [10, 10, 26, 26]); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(190, -110, 86, 110, [10, 0, 0, 26]); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.arc(300, -56, 34, -1.3, 1.3); ctx.strokeStyle = C.white; ctx.lineWidth = 16; ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.6; for (const dx of [215, 255]) { const P = []; for (let k = 0; k <= 8; k++) P.push([dx + Math.sin(k * 0.9 + t * 4 + dx) * 10, -130 - k * 12]); line(P, C.white, 9); } ctx.restore();
  rr(-430, 0, 860, 44, 10); ctx.fillStyle = WOOD; ctx.fill(); rr(-430, 30, 860, 14, [0, 0, 10, 10]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-410, 44, 820, 520, 0); ctx.fillStyle = WOOD_D; ctx.fill(); rr(-390, 44, 780, 520, 0); ctx.fillStyle = WOOD; ctx.fill();
  rr(-60, 110, 120, 22, 11); ctx.fillStyle = WOOD_D; ctx.fill();
  ctx.restore();
}

/** tall plain energy-drink can (16 fl oz look): deep navy body, darker right side, one yellow diagonal stripe, silver top +
 *  ring pull. NO brand, no logo. label: true adds a tiny white strip near the bottom reading "per 16 fl oz · FDA" (the
 *  rewatch detail). fizz 0..1 = bubbles out of the open top (t = film time). ~160x380 px at s = 1, origin = can centre */
export function energyCan(x, y, s = 1, { rot = 0, sc = 1, label = false, t = 0, fizz: fz = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-80, -170, 160, 350, 24); ctx.fillStyle = ENC_D; ctx.fill(); rr(-80, -170, 118, 350, [24, 0, 0, 24]); ctx.fillStyle = ENC; ctx.fill();
  ctx.save(); rr(-80, -170, 160, 350, 24); ctx.clip();
  ctx.beginPath(); ctx.moveTo(-90, 10); ctx.lineTo(90, -90); ctx.lineTo(90, -40); ctx.lineTo(-90, 60); ctx.closePath(); ctx.fillStyle = CAF; ctx.fill();
  ctx.beginPath(); ctx.moveTo(38, -66); ctx.lineTo(90, -90); ctx.lineTo(90, -40); ctx.lineTo(38, -16); ctx.closePath(); ctx.fillStyle = CAF_D; ctx.fill();
  if (label) {
    rr(-70, 112, 140, 40, 10); ctx.fillStyle = C.white; ctx.fill();
    ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '800 17px Inter'; ctx.fillText('per 16 fl oz', 0, 124); ctx.font = '900 15px Inter'; ctx.fillText('· FDA ·', 0, 142);
  }
  ctx.restore();
  rr(-58, -130, 14, 220, 7); ctx.fillStyle = ENC_HI; ctx.fill();
  ell(0, -174, 76, 20, TIN_D); ell(0, -180, 70, 16, TIN); rr(-74, -178, 148, 14, 7); ctx.fillStyle = TIN_D; ctx.fill(); ell(0, -184, 66, 14, TIN);
  ell(16, -186, 22, 7, C.ink); rr(-26, -193, 36, 12, 6); ctx.fillStyle = TIN_D; ctx.fill();
  rr(-74, 172, 148, 14, 7); ctx.fillStyle = TIN_D; ctx.fill();
  ctx.restore();
  if (fz > 0) fizz(x + 16 * s * sc, y - 196 * s * sc, 1.4 * s * sc, t, fz, { n: 7, spread: 60, rise: 100 });
}



// ═════════════════════════ BREATH-HOLD SET (2026-11-16 "hold your breath") ═════════════════════════
// head(): mouth 'puff' (+ o.puff 0..1) = puffed cheeks; o.gumBubble = bubble radius; o.gumPop 0..1 = popped bubble scraps.
const CO2G = '#C9C2B5', CO2G_D = '#A39C90', CO2G_L = '#E4DFD6', CO2C = '#6E7A86', CO2C_D = '#5A6573', POOL_D = '#7EC3E0';


/** one grey CO2 dot (flat disc, darker rim, light glint; "CO2" written in it when r >= 24). a = alpha */
export function co2Dot(x, y, r, a = 1) {
  if (a <= 0 || r <= 0.5) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  circle(x, y, r + Math.max(2, r * 0.18), CO2G_D); circle(x, y, r, CO2G); ell(x - r * 0.35, y - r * 0.38, r * 0.28, r * 0.15, CO2G_L, -0.6);
  if (r >= 24) { ctx.fillStyle = C.ink; ctx.font = `900 ${Math.round(r * 0.62)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CO2', x, y + r * 0.05); }
  ctx.restore();
}


/** grey CO2 dots piling up inside an x-ray man()'s torso (same x, y, s as the man). level 0..1 = how full (scattered over
 *  the whole chest, the newest one pops in), n = dots at level 1, t = film time (gentle jiggle). Clipped to the torso */
export function torsoCO2(x, y, s, level = 0, t = 0, { n = 46, r = 15 } = {}) {
  const k = clamp(level) * n; if (k <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); torsoPath(); ctx.clip();
  for (let i = 0; i < Math.ceil(k); i++) {
    const g = Math.min(1, k - i);
    const px = lerp(-128, 128, rnd(i * 3 + 1)) + Math.sin(t * 2.2 + i) * 4, py = lerp(-170, 190, rnd(i * 3 + 2)) + Math.cos(t * 1.8 + i) * 4;
    co2Dot(px, py, r * (0.8 + 0.4 * rnd(i * 3 + 5)) * eob1(g), 1);
  }
  ctx.restore();
}

const eob1 = (t) => { const c1 = 1.70158, c3 = c1 + 1; return t <= 0 ? 0 : 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };


/** x-ray lens on a blood vessel (cyan ring like cordsLens): navy inside, a pink-red vessel band with red cells drifting
 *  right, grey CO2 dots crowding in. o = { co2 0..1 (how many dots, up to 22), t, sc (pop-in) }. Returns nothing */
export function bloodLens(x, y, r, { co2 = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 22, C.ink); circle(0, 0, r + 12, C.cyan);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
  const vh = r * 0.62;
  ctx.fillStyle = BLOOD_D; ctx.fillRect(-r - 10, -vh - 14, 2 * r + 20, 2 * vh + 28);
  ctx.fillStyle = BLOOD; ctx.fillRect(-r - 10, -vh, 2 * r + 20, 2 * vh);
  for (let i = 0; i < 7; i++) {
    const px = ((rnd(i + 3) * 2.4 * r + t * r * 0.35) % (2.4 * r)) - 1.2 * r, py = lerp(-vh * 0.7, vh * 0.7, rnd(i + 11));
    ctx.save(); ctx.translate(px, py); ctx.rotate(rnd(i + 5) * 3); ell(0, 0, r * 0.15, r * 0.11, RBC); ell(0, 0, r * 0.07, r * 0.05, RBC_D); ctx.restore();
  }
  const k = clamp(co2) * 22;
  for (let i = 0; i < Math.ceil(k); i++) {
    const g = Math.min(1, k - i);
    const px = lerp(-r * 0.85, r * 0.85, rnd(i * 7 + 2)) + Math.sin(t * 1.5 + i) * r * 0.03, py = lerp(-vh * 0.78, vh * 0.78, rnd(i * 7 + 4)) + Math.cos(t * 1.3 + i) * r * 0.03;
    co2Dot(px, py, r * 0.085 * eob1(g), 1);
  }
  ctx.restore(); ctx.restore();
}


/** small O2 dial (graphic): ink half-dial, white face, red low zone on the left, sky-blue OK zone, ink needle, "O2" under the
 *  pivot. level 0..1 (1 = full, needle far right). ~320x230 px at s = 1. sc = pop-in */
export function o2Gauge(x, y, s = 1, level = 1, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.arc(0, 0, 160, Math.PI, TAU); ctx.lineTo(160, 100); ctx.lineTo(-160, 100); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, 138, Math.PI, TAU); ctx.lineTo(138, 80); ctx.lineTo(-138, 80); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  const band = (a0, a1, col) => { ctx.beginPath(); ctx.arc(0, 0, 108, Math.PI + a0 * Math.PI, Math.PI + a1 * Math.PI); ctx.strokeStyle = col; ctx.lineWidth = 28; ctx.lineCap = 'butt'; ctx.stroke(); };
  band(0, 0.28, C.red); band(0.28, 1, C.sky);
  for (let i = 0; i <= 6; i++) { const an = Math.PI + i * Math.PI / 6; line([[Math.cos(an) * 72, Math.sin(an) * 72], [Math.cos(an) * 90, Math.sin(an) * 90]], C.ink, 6); }
  ctx.save(); ctx.rotate(Math.PI + clamp(level) * Math.PI); rr(-9, -10, 120, 20, 10); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  circle(0, 0, 20, C.ink);
  ctx.fillStyle = C.ink; ctx.font = '900 46px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('O2', 0, 52);
  ctx.restore();
}


/** a CO2 molecule (graphic): dark grey C ball in the middle, two light grey O balls either side, ink bonds. face: dot eyes +
 *  grumpy brows (the "culprit"). ~420x170 px at s = 1. sc = pop-in, t = film time (small bob) */
export function co2Molecule(x, y, s = 1, { sc = 1, t = 0, face = false } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y + Math.sin(t * 3) * 5); ctx.scale(s * sc, s * sc);
  for (const dy of [-16, 16]) line([[-130, dy], [130, dy]], C.ink, 16);   // O=C=O double bonds
  for (const sd of [-1, 1]) { circle(sd * 140, 0, 66, CO2G_D); circle(sd * 140, -4, 58, CO2G); ell(sd * 140 - 22, -30, 18, 9, CO2G_L, -0.6); }
  circle(0, 0, 80, CO2C_D); circle(0, -4, 72, CO2C); ell(-28, -38, 22, 10, '#8A95A0', -0.6);
  if (face) {
    for (const sd of [-1, 1]) { circle(sd * 26, 2, 13, C.white); circle(sd * 26, 4, 7, C.ink); line([[sd * 44, -24], [sd * 12, -14]], C.ink, 8); }
    ctx.beginPath(); ctx.moveTo(-20, 40); ctx.quadraticCurveTo(0, 28, 20, 40); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
}


/** a body cell with a little grey exhaust pipe on its right side puffing grey CO2 dots out to the right (stream, t = film
 *  time). r = cell radius px, puff 0..1 = stream strength, rate = puffs per second. sc = pop-in */
export function exhaustCell(x, y, r, { t = 0, puff = 1, sc = 1, rate = 2.2, reach = 260 } = {}) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const k = r / 100;
  rr(70 * k, -24 * k, 70 * k, 30 * k, 8 * k); ctx.fillStyle = CO2C; ctx.fill(); rr(128 * k, -32 * k, 26 * k, 46 * k, 8 * k); ctx.fillStyle = CO2C_D; ctx.fill();
  cell(0, 0, r, { t });
  if (puff > 0) for (let i = 0; i < 5; i++) {
    const ph = (t * rate * 0.5 + i / 5) % 1;
    co2Dot(150 * k + ph * reach * k, -10 * k - ph * 40 * k + Math.sin(ph * 6 + i) * 10 * k, (10 + 16 * ph) * k, clamp(puff) * Math.min(1, ph * 6, (1 - ph) * 4));
  }
  ctx.restore();
}


/** x-ray lens on the brainstem: a pink stem column (pons bulge up top), three round sensors on its front face that flash red
 *  (detect 0..1, with ring pulses), yellow acid dots rising in the fluid to the right (acid 0..1, up to 16), a few grey CO2 dots
 *  drifting in (co2 0..1). label 0..1 = the tiny cyan "sensors: acid (pH)" pill under the lens (StatPearls). t = film time */
export function stemLens(x, y, r, { acid = 0, detect = 0, co2 = 0.5, label = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || r <= 0) return;
  const k = r / 300;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 22, C.ink); circle(0, 0, r + 12, C.cyan);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
  ctx.save(); ctx.globalAlpha = 0.12; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
  for (let q = -r; q <= r; q += 60 * k) { ctx.beginPath(); ctx.moveTo(q, -r); ctx.lineTo(q, r); ctx.moveTo(-r, q); ctx.lineTo(r, q); ctx.stroke(); }
  ctx.restore();
  // the stem: brain mass at the top, the column running down
  ell(-40 * k, -330 * k, 300 * k, 150 * k, C.pinkDark); ell(-40 * k, -336 * k, 286 * k, 138 * k, C.pink);
  rr(-150 * k, -260 * k, 170 * k, 600 * k, 80 * k); ctx.fillStyle = C.pinkDark; ctx.fill();
  rr(-140 * k, -260 * k, 150 * k, 600 * k, 72 * k); ctx.fillStyle = C.pink; ctx.fill();
  ell(-62 * k, -120 * k, 110 * k, 84 * k, C.pinkDark); ell(-66 * k, -124 * k, 100 * k, 74 * k, C.pink);   // pons bulge
  rr(-120 * k, -40 * k, 22 * k, 300 * k, 11 * k); ctx.fillStyle = C.pinkLight; ctx.fill();
  // acid (yellow) rising in the fluid on the right, CO2 dots drifting in from the right edge
  const na = clamp(acid) * 16;
  for (let i = 0; i < Math.ceil(na); i++) {
    const g = Math.min(1, na - i), ph = (t * 0.18 + rnd(i + 31)) % 1;
    const px = lerp(70, 270, rnd(i + 41)) * k, py = lerp(260, -240, ph) * k;
    circle(px, py, 16 * k * g + 4 * k * g, C.ink); circle(px, py, 16 * k * g, C.yellow);
  }
  const nc = clamp(co2) * 6;
  for (let i = 0; i < Math.ceil(nc); i++) { const ph = (t * 0.25 + i / 6) % 1; co2Dot(lerp(320, 80, ph) * k, lerp(-180, 220, rnd(i + 61)) * k, 18 * k, Math.min(1, nc - i, ph * 5, (1 - ph) * 5)); }
  // sensors on the front face of the stem
  const d = clamp(detect);
  for (const [i, sy] of [[0, -60], [1, 60], [2, 180]]) {
    const sx = 18 * k, sy2 = sy * k, bl = d * (0.6 + 0.4 * Math.sin(t * 14 + i * 1.3));
    if (d > 0) { ctx.save(); ctx.globalAlpha = d * (1 - ((t * 1.6 + i * 0.3) % 1)); ctx.beginPath(); ctx.arc(sx, sy2, (30 + 50 * ((t * 1.6 + i * 0.3) % 1)) * k, 0, TAU); ctx.strokeStyle = C.red; ctx.lineWidth = 8 * k; ctx.stroke(); ctx.restore(); }
    circle(sx, sy2, 30 * k, C.ink); circle(sx, sy2, 22 * k, bl > 0.05 ? C.red : C.white); circle(sx - 7 * k, sy2 - 7 * k, 6 * k, C.white);
    line([[sx + 26 * k, sy2], [sx + 52 * k, sy2 - 14 * k]], C.ink, 6 * k);
  }
  ctx.restore();
  if (label > 0) pill('sensors: acid (pH)', 0, r + 56, 26, C.cyan, C.xnavy, clamp(label));
  ctx.restore();
}


/** schematic swimming pool (cross-section icon, no people): pale deck, ink-rimmed basin, sky-blue water with a darker deep
 *  band, a white wavy surface line, red/white lane-rope floats and a steel ladder on the right. ~680x380 px at s = 1. sc = pop-in */
export function poolIcon(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(-340, -170, 680, 40, 12); ctx.fillStyle = C.floor; ctx.fill();
  rr(-320, -140, 640, 320, [0, 0, 40, 40]); ctx.fillStyle = C.ink; ctx.fill();
  rr(-300, -140, 600, 300, [0, 0, 28, 28]); ctx.fillStyle = POOL_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-300, -100);
  for (let px = -300; px <= 300; px += 10) ctx.lineTo(px, -100 + Math.sin(px * 0.03 + t * 3) * 8);
  ctx.lineTo(300, 60); ctx.lineTo(-300, 60); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
  const P = []; for (let px = -300; px <= 300; px += 10) P.push([px, -100 + Math.sin(px * 0.03 + t * 3) * 8]); line(P, C.white, 10);
  for (let i = 0; i < 9; i++) { const px = -240 + i * 60; circle(px, -100 + Math.sin(px * 0.03 + t * 3) * 8, 14, i % 2 ? C.white : C.red); }
  for (const lx of [214, 266]) line([[lx, -200], [lx, 40]], '#A7AEB8', 12);
  ctx.beginPath(); ctx.arc(240, -200, 26, Math.PI, TAU); ctx.strokeStyle = '#A7AEB8'; ctx.lineWidth = 12; ctx.stroke();
  for (const ry of [-40, 0, 40]) line([[214, ry], [266, ry]], '#A7AEB8', 8);
  ctx.restore();
}


/** tiny alarm bulb (the brainstem alarm light): ink rim, dark red when off; on 0..1 = bright red, white glint and short
 *  blinking red rays (t = film time). r = bulb radius px */
export function alarmBulb(x, y, r, on = 0, t = 0) {
  if (r <= 0) return;
  const o = clamp(on), bl = o * (0.6 + 0.4 * Math.sin(t * 16));
  if (bl > 0) { ctx.save(); ctx.globalAlpha = bl; for (let i = 0; i < 8; i++) { const an = i * TAU / 8; line([[x + Math.cos(an) * r * 1.5, y + Math.sin(an) * r * 1.5], [x + Math.cos(an) * r * 2.2, y + Math.sin(an) * r * 2.2]], C.red, Math.max(2, r * 0.3)); } ctx.restore(); }
  circle(x, y, r + Math.max(2, r * 0.25), C.ink); circle(x, y, r, o > 0.05 ? C.red : RED_D);
  if (o > 0.05) circle(x - r * 0.3, y - r * 0.3, r * 0.3, C.white); else circle(x - r * 0.3, y - r * 0.3, r * 0.22, '#C9566E');
}


/** pink bubble-gum bubble whose lip point is (x, y), radius r px (head(): o.gumBubble draws it at the hero's mouth) */
export function gumBubble(x, y, r) {
  if (r <= 0) return;
  const by = y + r * 0.2;
  circle(x, by, r + Math.max(3, r * 0.08), C.pink); circle(x, by, r, C.pinkLight); ell(x - r * 0.38, by - r * 0.38, r * 0.22, r * 0.12, C.white, -0.6);
}


// ═════════════════════════ GUM SET (2026-11-16 "swallow gum") ═════════════════════════
const GUM_P = '#F59BBF', GUM_PD = '#D9709C', GUM_PH = '#FFD3E4', TAG_D = '#DCD6CB';


function wadPath(rx, ry) {
  ctx.beginPath();
  for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, r = 1 + 0.07 * Math.sin(3 * a + 0.6) + 0.05 * Math.sin(5 * a + 2); const px = Math.cos(a) * rx * r, py = Math.sin(a) * ry * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}

/** a chewed pink gum wad (the traveller): lumpy bubblegum-pink blob, darker shade, light highlight, two tooth dents.
 *  Thin ink rim so it reads on pink organs too. ~100x80 px at s = 1. o = { rot, sq (squash 0..1, + = flatter), tag (bool: tiny white luggage tag on a string, top right),
 *  text (tag text after the tiny clock, e.g. '~40 h'; '' = clock only), t (film time: the tag sways), sc (pop-in) } */
export function gumWad(x, y, s = 1, { rot = 0, sq = 0, tag = true, text = '', t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (tag) {   // luggage tag on a string, swinging up-right
    ctx.save(); ctx.translate(30, -24); ctx.rotate(-0.62 + Math.sin(t * 3.1) * 0.1);
    ctx.font = '900 20px Inter'; const tw = text ? ctx.measureText(text).width + 12 : 0, w = 50 + tw;
    line([[0, 0], [28, 0]], C.ink, 3);
    ctx.beginPath(); ctx.moveTo(26, -8); ctx.lineTo(36, -18); ctx.lineTo(26 + w, -18); ctx.lineTo(26 + w, 18); ctx.lineTo(36, 18); ctx.lineTo(26, 8); ctx.closePath();
    ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    circle(34, 0, 4, C.ink);
    circle(56, 0, 11, C.ink); circle(56, 0, 8, C.white); line([[56, 0], [56, -6]], C.ink, 3); line([[56, 0], [61, 2]], C.ink, 3);
    if (text) { ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, 72, 1); }
    ctx.restore();
  }
  ctx.rotate(rot); ctx.scale(1 + 0.25 * sq, 1 - 0.25 * sq);
  wadPath(50, 40); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = GUM_PD; ctx.fill();
  ctx.save(); ctx.translate(-3, -4); wadPath(45, 34); ctx.fillStyle = GUM_P; ctx.fill(); ctx.restore();
  ell(-18, -16, 15, 7, GUM_PH, -0.4);
  for (const [dx, dy] of [[12, 10], [26, -2]]) { ctx.beginPath(); ctx.arc(dx, dy, 7, 0.2, Math.PI - 0.2); ctx.strokeStyle = GUM_PD; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
}


/** x-ray stomach (film look): the J stomach as a cyan-rimmed navy tube with faint cyan folds. churn 0..1 wobbles it.
 *  Same shape/origin as stomach(): inner tube ~70 px wide at s = 1, so at s = 4 a gumWad(s ~1.6) fits inside. t = film time */
export function xrayStomach(x, y, s, { t = 0, churn = 0 } = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const wob = 1 + 0.04 * clamp(churn) * Math.sin(t * 5);
  ctx.save(); ctx.globalAlpha = 0.22; stomachPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 104 * wob; ctx.stroke(); ctx.restore();
  stomachPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 90 * wob; ctx.stroke();
  stomachPath(); ctx.strokeStyle = C.xnavy; ctx.lineWidth = 80 * wob; ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.28; ctx.setLineDash([10, 14]); ctx.lineDashOffset = -t * 20; stomachPath(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 3; ctx.stroke(); ctx.restore();
  // esophagus stub into the top
  line([[-30, -150], [-30, -112]], C.cyan, 44); line([[-30, -152], [-30, -108]], C.xnavy, 34);
  ctx.restore();
}


/** small lab flask (graphic): ink outline, white glass, green liquid with two bubbles. ~120x150 px at s = 1. sc = pop-in */
export function flask(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const P = () => { ctx.beginPath(); ctx.moveTo(-18, -70); ctx.lineTo(-18, -24); ctx.lineTo(-58, 58); ctx.quadraticCurveTo(-62, 72, -46, 72); ctx.lineTo(46, 72); ctx.quadraticCurveTo(62, 72, 58, 58); ctx.lineTo(18, -24); ctx.lineTo(18, -70); ctx.closePath(); };
  P(); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); P(); ctx.clip(); ctx.fillStyle = C.leaf; ctx.fillRect(-70, 18 + Math.sin(t * 4) * 3, 140, 70); ctx.fillStyle = GLASS_GD; ctx.fillRect(20, 18, 50, 70); ctx.restore();
  circle(-14, 40 - ((t * 40) % 30), 6, C.white); circle(10, 50 - ((t * 30 + 12) % 30), 4, C.white);
  P(); ctx.lineWidth = 9; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-26, -82, 52, 16, 6); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}


/** (A) meeting room background: warm wall, floor strip, a wall screen (top left) with a bar chart, a wall clock-free calm look */
export function meetingRoom() {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, 1300, W + 600, 900);
  ctx.fillStyle = '#ECE6DA'; ctx.fillRect(-300, 560, W + 600, 26);
  rr(70, 150, 380, 250, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(86, 166, 348, 218, 10); ctx.fillStyle = C.white; ctx.fill();
  [[0.45, C.shirt], [0.7, C.pink], [0.55, C.shirt], [0.9, C.yellow]].forEach(([h, col], i) => { const bh = 160 * h; rr(120 + i * 76, 362 - bh, 50, bh, 6); ctx.fillStyle = col; ctx.fill(); });
  line([[110, 364], [410, 364]], C.ink, 5);
  rr(250, 400, 20, 50, 4); ctx.fillStyle = C.ink; ctx.fill();
}

/** long meeting table, front view (wood top + front panel), two mugs and a closed notebook on top. Origin = top-front edge
 *  centre, ~1000 px wide at s = 1. Draw it AFTER the people sitting behind it (it hides their laps) */
export function meetingTable(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-520, -40, 1040, 52, 18); ctx.fillStyle = WOOD; ctx.fill();
  rr(-520, -6, 1040, 18, [0, 0, 12, 12]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-490, 12, 980, 560, 0); ctx.fillStyle = WOOD_D; ctx.fill(); rr(-470, 12, 940, 560, 0); ctx.fillStyle = WOOD; ctx.fill();
  for (const mx of [-330, 300]) { rr(mx - 34, -110, 68, 80, [8, 8, 18, 18]); ctx.fillStyle = C.white; ctx.fill(); rr(mx + 10, -110, 24, 80, [0, 8, 18, 0]); ctx.fillStyle = TAG_D; ctx.fill(); ctx.beginPath(); ctx.arc(mx + 40, -72, 20, -1.3, 1.3); ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.stroke(); }
  rr(-160, -58, 200, 22, 6); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-160, -58, 200, 8, 4); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
}


/** endoscope camera view (graphic, circular): pink stomach lining as a tunnel of folds flying toward the viewer, dark centre,
 *  a white light glint. Drawn clipped to a circle of radius r at (x, y). t = film time (the folds move), speed scales it */
export function scopeView(x, y, r, t = 0, speed = 1) {
  if (r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = C.pink; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  for (let i = 5; i >= 0; i--) {
    const u = ((i + t * speed * 0.8) % 6) / 6, rr2 = r * (0.12 + 1.1 * u * u);
    ctx.beginPath(); for (let k = 0; k <= 40; k++) { const a = k / 40 * TAU, w = 1 + 0.08 * Math.sin(a * 5 + i * 1.7); const px = Math.cos(a) * rr2 * w + r * 0.08 * (1 - u), py = Math.sin(a) * rr2 * w * 0.9; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.closePath(); ctx.strokeStyle = i % 2 ? C.pinkDark : C.stomachFold; ctx.lineWidth = Math.max(2, 26 * u); ctx.stroke();
  }
  circle(r * 0.08, 0, r * 0.12, C.stomachBgDark); circle(r * 0.08, 0, r * 0.06, C.mouth);
  ell(-r * 0.42, -r * 0.48, r * 0.14, r * 0.06, C.pinkLight, -0.6); ell(-r * 0.5, -r * 0.4, r * 0.04, r * 0.03, C.white);
  ctx.restore();
}

/** monitor on a stand (graphic) showing the scope view. ~440x420 px at s = 1, origin = screen centre. on 0..1 = screen lights up
 *  (black → scope view). sc = pop-in, t = film time */
export function scopeMonitor(x, y, s = 1, { on = 1, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-30, 150, 60, 110, 8); ctx.fillStyle = STEEL_D; ctx.fill(); rr(-110, 250, 220, 30, 12); ctx.fillStyle = STEEL_D; ctx.fill();
  rr(-220, -170, 440, 340, 26); ctx.fillStyle = C.ink; ctx.fill(); rr(-200, -150, 400, 300, 14); ctx.fillStyle = '#10141C'; ctx.fill();
  if (on > 0) { ctx.save(); ctx.globalAlpha = clamp(on); scopeView(0, 0, 135, t); ctx.restore(); }
  circle(180, 156, 6, on > 0 ? C.leaf : '#3A3A42');
  ctx.restore();
}


/** schematic gut segment (calm diagram, graphic): pale pink tube with ink outline across w px at (x, y), tube height 150.
 *  clump 0..1 gathers a lump of small gum wads in the middle; ring 0..1 = dashed red ring round it (the blockage). sc = pop-in */
export function gutSchematic(x, y, w, { clump = 0, ring = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const P = (yy) => { const pts = []; for (let k = 0; k <= 40; k++) { const px = -w / 2 + k / 40 * w; pts.push([px, yy + Math.sin(px * 0.01) * 14]); } return pts; };
  const top = P(-75), bot = P(75);
  ctx.beginPath(); top.forEach(([a, b], i) => (i ? ctx.lineTo(a, b) : ctx.moveTo(a, b))); bot.slice().reverse().forEach(([a, b]) => ctx.lineTo(a, b)); ctx.closePath();
  ctx.fillStyle = '#FBE3E6'; ctx.fill();
  line(top, C.ink, 10); line(bot, C.ink, 10);
  const c = clamp(clump);
  if (c > 0) {
    const N = 7;
    for (let i = 0; i < N; i++) {
      const k = clamp(c * N - i * 0.7); if (k <= 0) continue;
      const a = i * 2.4, tx = Math.cos(a) * 34 * (i ? 1 : 0), ty = Math.sin(a) * 30 * (i ? 1 : 0);
      const sx = lerp(-w / 2 - 80, tx, k);
      gumWad(sx, ty, 0.62, { tag: false, rot: a });
    }
  }
  if (ring > 0) { ctx.save(); ctx.globalAlpha = clamp(ring); ctx.setLineDash([22, 16]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.ellipse(0, 0, Math.max(1, 130 * clamp(ring) + 10), Math.max(1, 110 * clamp(ring) + 8), 0, 0, TAU); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.stroke(); ctx.restore(); }
  ctx.restore();
}


/** a bit of food riding through the gut (graphic): 'pea' (green ball), 'bread' (crust cube), 'carrot' (orange coin). ~60 px at s = 1 */
export function foodBit(kind, x, y, s = 1, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  if (kind === 'pea') { circle(0, 0, 28, GLASS_GD); circle(-3, -3, 24, C.leaf); ell(-10, -11, 8, 4, '#8ED19A', -0.5); }
  else if (kind === 'bread') { rr(-32, -28, 64, 56, 12); ctx.fillStyle = BUN_D; ctx.fill(); rr(-24, -20, 48, 40, 8); ctx.fillStyle = '#F2D6A8'; ctx.fill(); }
  else { ell(0, 4, 34, 22, CAN_D); ell(0, 0, 34, 20, CAN); ell(0, 0, 14, 8, '#F2B48A'); }
  ctx.restore();
}


/** next-episode tease (eyelid twitch): front-view eye in a round skin window (eyeFront) whose LOWER lid flickers up.
 *  twitch 0..1, t = film time, ring 0..1 = yellow highlight ring on the lower lid. Disc radius 330 px at s = 1. sc = pop-in.
 *  yellow: true = the motion ticks are yellow with an ink edge and stretch with each flick (the eyelid-twitch episode hook) */
export function twitchEye(x, y, s, { twitch = 1, t = 0, ring = 0, sc = 1, look = 0, yellow = false } = {}) {
  if (sc <= 0 || s <= 0) return;
  const k = s * sc;
  eyeFront(x, y, k, { lid: 0.08, look });
  const j = clamp(twitch) * (0.3 + 0.7 * Math.abs(Math.sin(t * 29) * Math.sin(t * 11 + 1)));
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.clip();
  const ly = lerp(232, 120, j);
  ctx.beginPath(); ctx.moveTo(-262, 10); ctx.quadraticCurveTo(0, ly, 262, 10); ctx.lineTo(262, 340); ctx.lineTo(-262, 340); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, ly, 250, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-200, 60); ctx.quadraticCurveTo(0, ly + 50, 200, 60); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke();
  ctx.restore();
  if (twitch > 0) { ctx.save(); ctx.globalAlpha = clamp(twitch); for (const [dx, dy, a] of [[-300, 90, 2.7], [-286, 150, 2.3], [300, 90, 0.44], [286, 150, 0.84]]) {
    const L2 = yellow ? 40 + 22 * j : 40, P = [[dx, dy], [dx + Math.cos(a) * L2, dy + Math.sin(a) * L2]];
    if (yellow) { line(P, C.ink, 26); line(P, C.yellow, 13); } else line(P, C.ink, 12);
  } ctx.restore(); }
  ctx.restore();
  if (ring > 0) hiRing(x, y + (10 + ly) / 2 * k, 250 * k, Math.max(1, 80 * k), clamp(ring));
}


// ═════════════════════════ ENERGY DRINK SET (2026-11-16 "energy drink") ═════════════════════════
const eoE = (t) => 1 - Math.pow(1 - t, 3), eobE = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

const ENC = '#2B3A5C', ENC_D = '#1F2A44', ENC_HI = '#3D5080', CAF = '#FFD43B', CAF_D = '#D9A90F';

/** where the can's open top is (screen px) for energyCan(x, y, s, { rot }) */
export const energyCanTop = (x, y, s = 1, rot = 0) => [x + Math.sin(rot) * 186 * s, y - Math.cos(rot) * 186 * s];


/** one caffeine dot: yellow disc, darker yellow rim, white glint. r = radius px, a = alpha */
export function caffeineDot(x, y, r = 16, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  circle(x, y, r, CAF_D); circle(x - r * 0.08, y - r * 0.08, r * 0.8, CAF); ell(x - r * 0.32, y - r * 0.36, r * 0.26, r * 0.14, C.white, -0.6);
  ctx.restore();
}


/** corner clock (graphic, the timeline's rewatch detail): ink pill with a little white clock face (hands follow the time) and
 *  the elapsed time in white ("0:15", "5:00" = hours:minutes). mins = minutes since the first sip. flash 0..1 = the jump
 *  (yellow face + yellow digits, fading). ~350x130 px at s = 1, origin = centre. sc = pop-in */
export function elapsedClock(x, y, s = 1, mins = 0, { flash = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const f = clamp(flash), text = `${Math.floor(mins / 60)}:${String(Math.round(mins % 60)).padStart(2, '0')}`;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * (1 + 0.18 * f), s * sc * (1 + 0.18 * f));
  rr(-176, -64, 352, 128, 64); ctx.fillStyle = C.white; ctx.fill();
  rr(-170, -58, 340, 116, 58); ctx.fillStyle = C.ink; ctx.fill();
  const cx = -110;
  circle(cx, 0, 44, f > 0.05 ? C.yellow : C.white);
  for (let i = 0; i < 12; i += 3) { ctx.save(); ctx.translate(cx, 0); ctx.rotate(i * TAU / 12); rr(-3, -40, 6, 10, 3); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  const ma = (mins % 60) / 60 * TAU, ha = (mins / 60) / 12 * TAU;
  ctx.save(); ctx.translate(cx, 0); ctx.rotate(ha); rr(-5, -22, 10, 26, 5); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  ctx.save(); ctx.translate(cx, 0); ctx.rotate(ma); rr(-4, -34, 8, 38, 4); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(cx, 0, 6, C.ink);
  ctx.font = '900 76px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.textAlign = 'left'; ctx.fillStyle = f > 0.05 ? C.yellow : C.white; ctx.fillText(text, -50, 4);
  ctx.restore();
}


/** guess-option pill: white pill, ink rim, a yellow letter disc ("A" / "B") on the left, ink text. check 0..1 pops a green
 *  check just right of the pill; dim 0..1 fades it back (the wrong option). left: x = the pill's left edge. size = text px.
 *  sc = pop-in. Returns its width */
export function optionPill(letter, text, x, y, size = 60, { sc = 1, check = 0, dim = 0, left = false } = {}) {
  if (sc <= 0) return 0;
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(text).width, h = size * 1.7, d = h * 0.78, w = tw + d + size * 1.3;
  ctx.save(); ctx.translate(left ? x + w / 2 : x, y); ctx.scale(sc, sc); ctx.globalAlpha = 1 - 0.55 * clamp(dim);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2 + 8, -h / 2 + 8, w - 16, h - 16, h / 2 - 8); ctx.fillStyle = C.white; ctx.fill();
  const lx = -w / 2 + 8 + d / 2 + 4;
  circle(lx, 0, d / 2, C.yellow); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(letter, lx, size * 0.05);
  ctx.textAlign = 'left'; ctx.fillText(text, lx + d / 2 + size * 0.3, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.globalAlpha = 1;
  if (check > 0) checkMark(w / 2 + size * 0.95, 0, size / 60, eobE(clamp(check)));
  ctx.restore();
  return w;
}


/** brain-cell close-up lens (graphic): pale inside, a pink cell wall at the bottom with three cup-shaped receptors.
 *  Sleepy-signal molecules (adenosine: little sky-blue blobs with closed eyes) drift down toward the cups; block 0..1 drops
 *  yellow caffeine dots into the cups one by one, and each blocked cup bumps its blob back up (it can't dock). dock 0..1 =
 *  how far the blobs have come down. r = lens radius, t = film time, sc = pop-in. Returns the cup centres (screen px) */
export function receptorLens(x, y, r, { block = 0, dock = 0.6, t = 0, sc = 1, bg = '#FFF1E0' } = {}) {
  const k = r / 300, cups = [-170, 0, 170].map((cx) => [x + cx * k * sc, y + 118 * k * sc]);
  if (sc <= 0 || r <= 0) return cups;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k);
    // cell wall
    ctx.beginPath(); ctx.moveTo(-340, 110);
    for (const cx of [-170, 0, 170]) { ctx.lineTo(cx - 62, 110); ctx.arc(cx, 110, 62, Math.PI, 0, true); }
    ctx.lineTo(340, 110); ctx.lineTo(340, 340); ctx.lineTo(-340, 340); ctx.closePath(); ctx.fillStyle = C.pinkDark; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-340, 128);
    for (const cx of [-170, 0, 170]) { ctx.lineTo(cx - 44, 128); ctx.arc(cx, 128, 44, Math.PI, 0, true); }
    ctx.lineTo(340, 128); ctx.lineTo(340, 340); ctx.lineTo(-340, 340); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
    for (const [ex, ey] of [[-250, 230], [-80, 260], [90, 236], [250, 270]]) ell(ex, ey, 40, 14, C.pinkLight, -0.2);
    [-170, 0, 170].forEach((cx, i) => {
      const b = clamp(block * 3 - i), bob = Math.sin(t * 3 + i * 2) * 8;
      // the sleepy blob: comes down to just above its cup; once blocked it is bumped back up
      const yd = lerp(-200, 40, clamp(dock)) - 150 * eoE(b) + bob, xd = cx + (i - 1) * 40 * eoE(b);
      ell(xd, yd, 46, 38, '#7EC3E0'); ell(xd - 4, yd - 4, 40, 32, C.sky); ell(xd - 18, yd - 18, 12, 6, C.white, -0.5);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round';
      for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(xd + sd * 15, yd - 2, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke(); }
      // the caffeine dot, falling into the cup
      if (b > 0) caffeineDot(cx, lerp(-300, 96, eobE(Math.min(1, b * 1.4))), 40);
    });
    ctx.restore();
  }, bg);
  return cups;
}


/** next-episode tease badge (holding your breath): white disc, ink ring, pink lungs, an O2 bubble with a yellow "?" over it.
 *  q 0..1 pops the "?" (t = film time wobble). ~300 px at s = 1, sc = pop-in */
export function breathBadge(x, y, s = 1, sc = 1, t = 0, q = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  lungs(-14, 46, 0.62);
  o2Bubble(78, -70, 0.62 + 0.03 * Math.sin(t * 4));
  if (q > 0) bigText('?', 100, -12, 74, C.yellow, 0.15, eobE(clamp(q)) * (1 + 0.05 * Math.sin(t * 6)));
  ctx.restore();
}


// ═════════════════════════ EYELID TWITCH SET (2026-11-23 "eyelid won't stop twitching") ═════════════════════════
const TW_PALE = '#DCEFF7', TW_SCREEN = '#2B3346', TW_GREY = '#9A9A9F', TW_GREY_L = '#B9B9BE', TW_NOTE_D = '#E0B521';

/** x-ray close-up of the eye region (draw K.xray(t) behind it): cyan socket + brow outline, navy eyeball with a cyan iris
 *  ring, and the ORBICULARIS OCULI as a pink oval ring of fibres around the eye. A pink facial-nerve branch runs in from the
 *  lower right to the lower ring. fire 0..1 = the lower-lid fibres fire: yellow spark beats at `rate` per second where the
 *  nerve meets the ring, the lower fibres flash yellow and the ring's lower edge jerks up. hi 0..1 = yellow ring around the
 *  muscle (on "muscle"). ~760x620 px at s = 1, origin = eye centre. Returns { lower: [x, y] } (lower-lid fibre point, screen px) */
export function lidXray(x, y, s, { t = 0, fire = 0, hi = 0, rate = 8, sc = 1 } = {}) {
  const out = { lower: [x, y + 215 * s * sc], nerve: [x + 150 * s * sc, y + 235 * s * sc] };
  if (sc <= 0 || s <= 0) return out;
  const k = s * sc, f = clamp(fire), ph = (t * rate) % 1, beat = f * Math.max(0, 1 - ph * 2.2);   // one sharp beat per cycle
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // bony socket + brow ridge
  ctx.beginPath(); ctx.ellipse(0, 0, 370, 290, 0, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 9; ctx.globalAlpha = 0.55; ctx.stroke(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(-380, -230); ctx.quadraticCurveTo(0, -400, 380, -230); ctx.strokeStyle = C.cyan; ctx.lineWidth = 16; ctx.stroke();
  // the ring muscle (lower half jerks up on each beat)
  const lift = 22 * beat;
  const ring = (rx, ry, dy) => { ctx.beginPath(); for (let i = 0; i <= 64; i++) { const a = i / 64 * TAU, sy = Math.sin(a); ctx.lineTo(Math.cos(a) * rx, sy * ry - (sy > 0 ? dy * sy : 0)); } ctx.closePath(); };
  ring(335, 255, lift); ring(215, 150, lift * 0.6); ctx.fillStyle = C.pinkDark; ctx.fill('evenodd');
  ring(322, 242, lift); ring(228, 162, lift * 0.6); ctx.fillStyle = C.pink; ctx.fill('evenodd');
  for (let j = 0; j < 4; j++) {   // concentric fibres
    const rx = lerp(240, 310, j / 3), ry = lerp(172, 232, j / 3);
    ctx.beginPath(); ctx.ellipse(0, 0, rx, ry, 0, Math.PI * 1.08, Math.PI * 1.92); ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 7; ctx.stroke();
    const P = []; for (let i = 0; i <= 24; i++) { const a = lerp(0.1, Math.PI - 0.1, i / 24), sy = Math.sin(a); P.push([Math.cos(a) * rx, sy * ry - lift * lerp(0.6, 1, j / 3) * sy]); }
    line(P, beat > 0.05 ? C.yellow : C.pinkLight, 7);
  }
  // eyeball
  circle(0, 0, 150, C.xnavy); ctx.beginPath(); ctx.arc(0, 0, 150, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 8; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 62, 0, TAU); ctx.lineWidth = 7; ctx.stroke(); circle(0, 0, 26, C.cyan); circle(20, -22, 10, C.white);
  // facial nerve branch (lower right → lower ring)
  const NP = [[430, 470], [330, 380], [230, 300], [150, 235 - lift]];
  line(NP, C.pinkDark, 22); line(NP, C.pinkLight, 9);
  if (f > 0) {
    const q = (t * rate * 0.5) % 1, sx = lerp(430, 150, q), sy = lerp(470, 235 - lift, q);
    ctx.save(); ctx.globalAlpha = f; circle(sx, sy, 24, C.ink); circle(sx, sy, 17, C.yellow); ctx.restore();
    if (beat > 0) {
      ctx.save(); ctx.globalAlpha = clamp(beat * 1.4); ctx.strokeStyle = C.yellow; ctx.lineWidth = 11;
      for (let i = 0; i < 7; i++) { const an = -Math.PI * 0.95 + i * 0.32, r0 = 30, r1 = 30 + 60 * beat + 20; ctx.beginPath(); ctx.moveTo(150 + Math.cos(an) * r0, 235 - lift + Math.sin(an) * r0); ctx.lineTo(150 + Math.cos(an) * r1, 235 - lift + Math.sin(an) * r1); ctx.stroke(); }
      ctx.restore();
    }
  }
  ctx.restore();
  if (hi > 0) hiRing(x, y, 360 * k, 278 * k, clamp(hi));
  return out;
}


/** rate counter (graphic): ink pill with a white rim, a small yellow bolt on the left, a big yellow number and a white unit
 *  ("8" + "/sec"). bump 0..1 = scale kick (per flick / on the landing word). ~330x130 px at s = 1, origin = centre. sc = pop-in */
export function rateCounter(x, y, s = 1, n = '8', unit = '/sec', { sc = 1, bump = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const k = s * sc * (1 + 0.12 * clamp(bump));
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = '900 92px Inter'; const nw = ctx.measureText(String(n)).width; ctx.font = '900 60px Inter'; const uw = ctx.measureText(unit).width;
  const w = 90 + nw + 12 + uw + 50, h = 128;
  rr(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, h / 2 + 7); ctx.fillStyle = C.white; ctx.fill();
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill();
  const bx = -w / 2 + 52;
  ctx.beginPath(); ctx.moveTo(bx + 8, -40); ctx.lineTo(bx - 20, 6); ctx.lineTo(bx + 0, 6); ctx.lineTo(bx - 10, 42); ctx.lineTo(bx + 22, -6); ctx.lineTo(bx + 2, -6); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '900 92px Inter'; ctx.fillStyle = C.yellow; ctx.fillText(String(n), -w / 2 + 90, 6);
  ctx.font = '900 60px Inter'; ctx.fillStyle = C.white; ctx.fillText(unit, -w / 2 + 90 + nw + 12, 10);
  ctx.restore();
}


/** laptop on a video call: ink bezel, dark screen with a 2x2 grid of pastel tiles, a toolbar (timer, mic + camera dots, red
 *  hang-up pill) and a grey base. inner(i, cx, cy, w, h) draws tile i's person (screen px, already clipped to the tile);
 *  tiles go 0 top-left, 1 top-right, 2 bottom-left, 3 bottom-right. hi = { i, a } yellow "speaking" border on a tile.
 *  you = tile index that gets a tiny "YOU" tag. timer = text. ~1000x720 px at s = 1, origin = screen centre.
 *  Returns the tile rects [{ cx, cy, w, h }] in screen px */
export function videoCall(x, y, s = 1, { inner = null, hi = null, you = 3, timer = '12:47', sc = 1 } = {}) {
  const k = s * sc, TW2 = 437, TH2 = 240, GAP = 12, top = -300;
  const tiles = [0, 1, 2, 3].map((i) => { const lx = -450 + (i % 2) * (TW2 + GAP) + TW2 / 2, ly = top + Math.floor(i / 2) * (TH2 + GAP) + TH2 / 2; return { cx: x + lx * k, cy: y + ly * k, w: TW2 * k, h: TH2 * k }; });
  if (k <= 0) return tiles;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.beginPath(); ctx.moveTo(-500, 330); ctx.lineTo(500, 330); ctx.lineTo(560, 380); ctx.lineTo(-560, 380); ctx.closePath(); ctx.fillStyle = TW_GREY; ctx.fill();
  rr(-560, 370, 1120, 26, [0, 0, 13, 13]); ctx.fillStyle = TW_GREY_L; ctx.fill(); rr(-90, 330, 180, 16, [0, 0, 8, 8]); ctx.fillStyle = TW_GREY_L; ctx.fill();
  rr(-480, -340, 960, 680, 34); ctx.fillStyle = C.ink; ctx.fill();
  rr(-460, -318, 920, 636, 16); ctx.fillStyle = TW_SCREEN; ctx.fill();
  const BG = [C.sky, '#FFF1B8', C.floor, TW_PALE];
  tiles.forEach((tl, i) => { const lx = -450 + (i % 2) * (TW2 + GAP), ly = top + Math.floor(i / 2) * (TH2 + GAP); rr(lx, ly, TW2, TH2, 14); ctx.fillStyle = BG[i]; ctx.fill(); });
  // toolbar
  const by = 260; ctx.font = '900 34px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(timer, -430, by);
  for (const dx of [-70, 0]) circle(dx, by, 24, '#4A5470');
  rr(60, by - 22, 110, 44, 22); ctx.fillStyle = C.red; ctx.fill(); rr(88, by - 6, 54, 12, 6); ctx.fillStyle = C.white; ctx.fill();
  ctx.restore();
  tiles.forEach((tl, i) => {
    if (!inner) return;
    ctx.save(); rr(tl.cx - tl.w / 2, tl.cy - tl.h / 2, tl.w, tl.h, 14 * k); ctx.clip(); inner(i, tl.cx, tl.cy, tl.w, tl.h); ctx.restore();
  });
  if (you != null) { const tl = tiles[you]; pill('YOU', tl.cx - tl.w / 2 + 60 * k, tl.cy + tl.h / 2 - 32 * k, 26 * k, C.ink, C.white, 1); }
  if (hi && hi.a > 0) { const tl = tiles[hi.i]; ctx.save(); ctx.globalAlpha = clamp(hi.a); rr(tl.cx - tl.w / 2, tl.cy - tl.h / 2, tl.w, tl.h, 14 * k); ctx.strokeStyle = C.yellow; ctx.lineWidth = 12 * k; ctx.stroke(); ctx.restore(); }
  return tiles;
}

/** a head-and-shoulders person for a video-call tile (screen px): shirt block + heroHead. o = heroHead face options */
export function callPerson(cx, cy, h, { shirt = C.shirt, o = {} } = {}) {
  const s = h / 300;
  rr(cx - 120 * s, cy + 70 * s, 240 * s, 200 * s, 70 * s); ctx.fillStyle = shirt; ctx.fill();
  rr(cx - 26 * s, cy + 40 * s, 52 * s, 50 * s, 16 * s); ctx.fillStyle = C.skin; ctx.fill();
  heroHead(cx, cy - 20 * s, 0.62 * s, o);
}


/** week planner board (calendar look): white board, ink rim, red header band with "THIS WEEK", seven day columns M..S with
 *  thin ink dividers. lit[i] 0..1 fills day i yellow. note 0..1 sticks a yellow "lower lid" sticky note on Thursday (the
 *  rewatch detail); circle 0..1 draws a red hand-drawn ring around the Thursday letter. Origin = board centre, w x h px.
 *  Returns column centre xs + the letter row y + the cell centre y (screen px) */
export function weekBoard(x, y, w, h, { lit = [], note = 0, circle: cir = 0, sc = 1, header = 'THIS WEEK' } = {}) {
  const HB = 110, cw = (w - 40) / 7, cols = [...Array(7)].map((_, i) => x - w / 2 + 20 + cw * (i + 0.5)), ly = y - h / 2 + HB + 64, cy = (ly + 50 + y + h / 2) / 2;
  const out = { cols, ly, cy, cw };
  if (sc <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
  rr(x - w / 2, y - h / 2, w, h, 40); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(x - w / 2, y - h / 2, w, HB, [40, 40, 0, 0]); ctx.fillStyle = C.red; ctx.fill(); ctx.stroke();
  for (const bx of [-0.3, 0.3]) { rr(x + bx * w - 16, y - h / 2 - 40, 32, 84, 16); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.font = '900 62px Inter'; ctx.letterSpacing = '6px'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(header, x, y - h / 2 + HB / 2 + 4); ctx.letterSpacing = '0px';
  const top = y - h / 2 + HB + 14, bot = y + h / 2 - 16;
  cols.forEach((cx, i) => {
    const a = clamp(lit[i] || 0);
    if (a > 0) { ctx.save(); ctx.globalAlpha = a; rr(cx - cw / 2 + 6, top, cw - 12, bot - top, 18); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
    if (i) line([[cx - cw / 2, top + 6], [cx - cw / 2, bot - 6]], '#D9D3C6', 5);
    ctx.font = '900 64px Inter'; ctx.fillStyle = C.ink; ctx.fillText('MTWTFSS'[i], cx, ly);
  });
  if (cir > 0) {
    const cx = cols[3]; ctx.beginPath();
    for (let i = 0; i <= 60 * clamp(cir); i++) { const a = -1.9 + i / 60 * TAU * 1.08, r = 1 + 0.05 * Math.sin(i * 0.4); ctx.lineTo(cx + Math.cos(a) * 62 * r, ly + 2 + Math.sin(a) * 52 * r); }
    ctx.strokeStyle = C.red; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
  }
  if (note > 0) stickyNote(cols[3] + 8, Math.max(bot - 70, ly + 110), Math.min(1, cw / 150), ['lower', 'lid'], -0.08, eobE(clamp(note)));
  ctx.restore();
  return out;
}

/** yellow sticky note (darker folded corner, a strip of tape) with 1-2 short ink lines of handwriting-weight text.
 *  ~170x160 px at s = 1, origin = centre. sc = pop-in */
export function stickyNote(x, y, s = 1, lines = ['note'], rot = 0, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-85, -80); ctx.lineTo(85, -80); ctx.lineTo(85, 50); ctx.lineTo(55, 80); ctx.lineTo(-85, 80); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.beginPath(); ctx.moveTo(85, 50); ctx.lineTo(55, 50); ctx.lineTo(55, 80); ctx.closePath(); ctx.fillStyle = TW_NOTE_D; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.7; rr(-40, -96, 80, 30, 4); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  ctx.font = '900 40px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => ctx.fillText(l, -4, (i - (lines.length - 1) / 2) * 46));
  ctx.restore();
}


/** twitch-trigger badge (graphic): pale disc in an ink ring with one icon. kind 'sleep' (night disc, yellow crescent moon,
 *  white z's) | 'coffee' (white mug, dark coffee, steam) | 'stress' (frowning face under a red scribble) | 'screen' (phone
 *  with a sky screen and yellow light rays). ~300 px wide at s = 1, origin = centre. sc = pop-in, t = film time */
export function triggerIcon(kind, x, y, s = 1, { sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 136, TW_PALE);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 136, 0, TAU); ctx.clip();
  if (kind === 'sleep') {
    circle(0, 0, 136, C.pants);
    for (const [sx, sy] of [[-80, -60], [70, 70], [-60, 80], [90, -40]]) circle(sx, sy, 6, C.white);
    circle(-10, 0, 78, C.yellow); circle(26, -22, 70, C.pants);
    ctx.font = '900 46px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const b = Math.sin(t * 3) * 6; ctx.fillText('z', 62, -2 + b); ctx.font = '900 34px Inter'; ctx.fillText('z', 92, -40 + b);
  } else if (kind === 'coffee') {
    rr(-78, -40, 140, 140, [10, 10, 40, 40]); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-78, -40, 112, 140, [10, 0, 0, 40]); ctx.fillStyle = C.white; ctx.fill();
    ell(-8, -40, 70, 16, C.hair); ell(-8, -42, 70, 12, C.hairHi);
    ctx.beginPath(); ctx.arc(64, 22, 34, -1.3, 1.3); ctx.strokeStyle = C.white; ctx.lineWidth = 16; ctx.stroke();
    for (const dx of [-40, 0, 36]) { const P = []; for (let i = 0; i <= 8; i++) P.push([dx + Math.sin(i * 0.9 + t * 5 + dx) * 8, -66 - i * 9]); line(P, C.gumEdge, 9); }
  } else if (kind === 'stress') {
    circle(0, 36, 80, C.skin); ell(-24, 6, 14, 8, C.white + '55', -0.5);
    circle(-26, 32, 9, C.ink); circle(26, 32, 9, C.ink);
    line([[-50, 4], [-12, 16]], C.ink, 9); line([[50, 4], [12, 16]], C.ink, 9);
    const P = []; for (let i = 0; i <= 8; i++) P.push([-34 + i * 8.5, 78 + (i % 2 ? -6 : 6)]); line(P, C.ink, 7);
    const S = []; for (let i = 0; i <= 9; i++) S.push([-72 + i * 16, (i % 2 ? -112 : -72) + 3 * Math.sin(t * 9 + i)]); line(S, C.red, 11);   // red stress zigzag
  } else {   // screen
    ctx.save(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 10;
    for (let i = 0; i < 8; i++) { const an = i * TAU / 8 + 0.2, r0 = 92 + 4 * Math.sin(t * 8 + i); line([[Math.cos(an) * r0, Math.sin(an) * r0], [Math.cos(an) * (r0 + 30), Math.sin(an) * (r0 + 30)]], C.yellow, 10); }
    ctx.restore();
    rr(-50, -86, 100, 172, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(-40, -72, 80, 140, 10); ctx.fillStyle = C.sky; ctx.fill();
    rr(-28, -56, 56, 10, 5); ctx.fillStyle = C.white; ctx.fill(); rr(-28, -38, 40, 10, 5); ctx.fill(); rr(-28, -20, 50, 10, 5); ctx.fill();
  }
  ctx.restore(); ctx.restore();
}


/** eye chart (graphic): white board, ink rim, rows E / F P / T O Z / L P E D shrinking. ~260x380 px at s = 1, origin = centre */
export function eyeChart(x, y, s = 1, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-130, -190, 260, 380, 22); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  [['E', 120, -100], ['F P', 64, 6], ['T O Z', 44, 76], ['L P E D', 30, 132]].forEach(([tx, sz, ty]) => { ctx.font = `900 ${sz}px Inter`; ctx.letterSpacing = '4px'; ctx.fillText(tx, 0, ty); });
  ctx.letterSpacing = '0px'; ctx.restore();
}


// ═════════════════════════ DOORWAY SET (2026-11-24 "walk into a room and forget why") ═════════════════════════
// man({ step }) (rad, ~0.3) = legs splayed mid-stride with little shoes (walking / frozen mid-step). Reuse fbJamb / fbDoorway /
// fbThought from the funny-bone set for the rooms and the thought cloud.
const DW_BOX = '#C8925A', DW_BOX_D = '#A87442', DW_BOX_L = '#DDB07C', DW_TAPE = '#E9D3A8', DW_MANILA = '#EBC872', DW_MANILA_D = '#CFA94E',
  DW_CHAIR = '#3A4152', DW_CHAIR_D = '#2A3040', DW_CHAIR_L = '#4E5670', DW_ROOM2_D = '#D6CCB8';

/** coffee mug icon (blue mug, darker right side, brown coffee, light steam). ~170x170 px at s = 1, origin = centre */
export function dwMug(x, y, s = 1, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(62, 6, 34, -1.3, 1.3); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 18; ctx.stroke();
  rr(-66, -46, 132, 112, [8, 8, 30, 30]); ctx.fillStyle = C.shirt; ctx.fill();
  rr(30, -46, 36, 112, [0, 8, 30, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
  ell(0, -46, 66, 14, C.shirtShade); ell(0, -45, 56, 10, '#6B4A33');
  for (const dx of [-22, 18]) { const P = []; for (let k = 0; k <= 6; k++) P.push([dx + Math.sin(k * 1.1 + t * 4 + dx) * 8, -66 - k * 11]); line(P, C.gumEdge, 8); }
  ctx.restore();
}

/** cardboard box (front view, flaps folded, tape strip). ~220x170 px at s = 1, origin = centre. lid 0..1 lifts the top flaps */
export function dwBox(x, y, s = 1, rot = 0, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const l = clamp(lid);
  if (l > 0) for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 110, -78); ctx.rotate(sd * l * 2.2); rr(sd > 0 ? -110 : 0, -16, 110, 22, 6); ctx.fillStyle = DW_BOX_L; ctx.fill(); ctx.restore(); }
  rr(-110, -80, 220, 160, 10); ctx.fillStyle = DW_BOX; ctx.fill();
  rr(60, -80, 50, 160, [0, 10, 10, 0]); ctx.fillStyle = DW_BOX_D; ctx.fill();
  if (l <= 0) { rr(-110, -80, 220, 22, [10, 10, 0, 0]); ctx.fillStyle = DW_BOX_L; ctx.fill(); rr(-16, -80, 32, 74, 4); ctx.fillStyle = DW_TAPE; ctx.fill(); }
  else { rr(-100, -74, 200, 16, 4); ctx.fillStyle = DW_BOX_D; ctx.fill(); }
  rr(-80, 10, 70, 10, 5); ctx.fillStyle = DW_BOX_D; ctx.fill();
  ctx.restore();
}

/** small wall / door-frame sign: white plate, ink rim, ink text. sc = pop-in, hi 0..1 = yellow plate */
export function dwSign(text, x, y, size = 30, sc = 1, hi = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '1px';
  const w = ctx.measureText(text).width + size * 1.1, h = size * 1.7;
  rr(-w / 2, -h / 2, w, h, size * 0.3); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2 + 6, -h / 2 + 6, w - 12, h - 12, size * 0.22); ctx.fillStyle = hi > 0 ? C.yellow : C.white; ctx.fill();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.06);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** thought cloud with a picture in it that is WIPED to blank right of wipeX (canvas px): the forgetting. Built on fbThought
 *  (no "?"). icon: 'mug' | 'box' | null. ghost 0..1 = a dashed outline of the lost icon in the blank part. Little paper
 *  fragments peel off the wipe line (t = film time). sc = pop-in. tx/ty = where the trail dots point (the head) */
export function dwThought(x, y, s = 1, { sc = 1, t = 0, tx = null, ty = null, wipeX = 1e9, icon = 'mug', ghost = 0 } = {}) {
  const k = s * sc; if (k <= 0) return;
  fbThought(x, y, s, { sc, t, tx, ty, text: '' });
  const P = [[-90, 10, 70], [-30, -40, 80], [50, -36, 74], [100, 14, 64], [30, 50, 70], [-50, 52, 62]];
  const clip = () => { ctx.beginPath(); for (const [px, py, r] of P) { ctx.moveTo(x + (px + r) * k, y + py * k); ctx.arc(x + px * k, y + py * k, r * k, 0, TAU); } };
  const draw = () => { if (icon === 'mug') dwMug(x, y + 8 * k, 0.78 * k, t); else if (icon === 'box') dwBox(x, y + 6 * k, 0.62 * k); };
  if (icon) {
    ctx.save(); clip(); ctx.clip(); ctx.beginPath(); ctx.rect(-500, -500, wipeX + 500, H + 1000); ctx.clip(); draw(); ctx.restore();
    if (ghost > 0) { ctx.save(); clip(); ctx.clip(); ctx.globalAlpha = 0.35 * clamp(ghost); ctx.setLineDash([12 * k, 10 * k]); rr(x - 52 * k, y - 30 * k, 104 * k, 88 * k, 18 * k); ctx.lineWidth = 6 * k; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
    // fragments peeling off the wipe line (only where the line crosses the picture)
    if (wipeX > x - 70 * k && wipeX < x + 70 * k) {
      for (let i = 0; i < 7; i++) { const u = (t * 0.9 + i / 7) % 1, fy = y + (rnd(i) - 0.5) * 110 * k - u * 40 * k, fx = wipeX + u * 90 * k;
        ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(fx, fy); ctx.rotate(u * 3 + i); rr(-9 * k, -9 * k, 18 * k, 18 * k, 3 * k); ctx.fillStyle = icon === 'box' ? DW_BOX : C.shirt; ctx.fill(); ctx.restore(); }
    }
  }
}

/** "virtual rooms" screen: ink monitor (w x h screen, centre x, y) showing a top-down grid of 55 little rooms (7 x 8, last cell
 *  empty) with door gaps along a snake path and a small table in each. p 0..1 = how many rooms have been built (pop in one by
 *  one); walk 0..1 = a hero dot travelling the snake path (null = none); hi = room index marked yellow (-1 = none).
 *  Returns at(u) → [x, y] canvas point on the path */
export function dwRoomMap(x, y, w, h, { p = 1, walk = null, hi = -1, t = 0 } = {}) {
  const cols = 7, rows = 8, N = 55, sx = x - w / 2, sy = y - h / 2, cw = w / cols, ch = h / rows;
  rr(sx - 30, sy - 30, w + 60, h + 60, 30); ctx.fillStyle = C.ink; ctx.fill();
  rr(x - 50, sy + h + 30, 100, 70, 0); ctx.fillStyle = C.ink; ctx.fill(); rr(x - 170, sy + h + 92, 340, 30, 14); ctx.fill();
  rr(sx, sy, w, h, 8); ctx.fillStyle = C.white; ctx.fill();
  const cell = (i) => { const r = Math.floor(i / cols), c0 = i % cols, c = r % 2 ? cols - 1 - c0 : c0; return [sx + c * cw, sy + r * ch]; };
  const shown = Math.floor(clamp(p) * N + 1e-6);
  for (let i = 0; i < N; i++) {
    const sc = clamp(p * N - i) ; if (sc <= 0) continue;
    const [cx, cy] = cell(i), k = eobLocal(clamp(sc * 1.5));
    ctx.save(); ctx.translate(cx + cw / 2, cy + ch / 2); ctx.scale(k, k);
    rr(-cw / 2 + 5, -ch / 2 + 5, cw - 10, ch - 10, 6); ctx.fillStyle = i === hi ? C.yellow : C.floor; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    rr(-16, -10, 32, 20, 4); ctx.fillStyle = WOOD; ctx.fill();
    ctx.restore();
  }
  // door gaps between consecutive rooms on the path
  for (let i = 0; i < Math.min(shown, N) - 1; i++) {
    const [ax, ay] = cell(i), [bx, by] = cell(i + 1);
    ctx.fillStyle = C.yellow;
    if (ay === by) { const gx = Math.max(ax, bx); rr(gx - 9, ay + ch / 2 - 16, 18, 32, 4); }
    else { rr(ax + cw / 2 - 16, by - 9, 32, 18, 4); }
    ctx.fill();
  }
  const at = (u) => { const f = clamp(u) * (N - 1), i = Math.floor(f), j = Math.min(N - 1, i + 1), [ax, ay] = cell(i), [bx, by] = cell(j); return [lerp(ax, bx, f - i) + cw / 2, lerp(ay, by, f - i) + ch / 2]; };
  if (walk != null) { const [hx, hy] = at(walk); circle(hx, hy, 24, C.ink); circle(hx, hy, 18, C.hair); circle(hx, hy + 2, 8, C.hairHi); }
  return at;
}
const eobLocal = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/** office chair, FRONT view: dark seat + back, gas stem, 5-star base on wheels. Origin = seat top centre (~360 px wide, back
 *  top at -330, wheels at +250 at s = 1). Draw it BEFORE a seated man({ sit: true }) whose chest is ~190*s above the origin */
export function dwChair(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-14, 40, 28, 150, 8); ctx.fillStyle = C.gumEdge; ctx.fill();
  for (const [ex, ey] of [[-170, 230], [-90, 215], [90, 215], [170, 230], [0, 240]]) { line([[0, 190], [ex, ey]], DW_CHAIR_D, 22); circle(ex, ey + 18, 18, C.ink); }
  rr(-150, -330, 300, 300, 46); ctx.fillStyle = DW_CHAIR_D; ctx.fill(); rr(-136, -316, 250, 272, 38); ctx.fillStyle = DW_CHAIR; ctx.fill();
  ell(-50, -280, 50, 12, DW_CHAIR_L);
  rr(-24, -40, 48, 60, 8); ctx.fillStyle = DW_CHAIR_D; ctx.fill();
  rr(-180, -10, 360, 70, 30); ctx.fillStyle = DW_CHAIR_D; ctx.fill(); rr(-180, -10, 340, 52, 26); ctx.fillStyle = DW_CHAIR; ctx.fill();
  ell(-70, 4, 70, 9, DW_CHAIR_L);
  ctx.restore();
}

/** next-episode tease badge (sitting all day): white disc, ink ring, a small office chair + a wall clock whose hands spin
 *  (t = film time: the day going by). ~300 px at s = 1, sc = pop-in */
export function dwChairBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  dwChair(-30, 20, 0.34);
  circle(72, -62, 46, C.ink); circle(72, -62, 37, C.white);
  const a1 = t * 5, a2 = t * 0.6; line([[72, -62], [72 + Math.cos(a1) * 28, -62 + Math.sin(a1) * 28]], C.ink, 6); line([[72, -62], [72 + Math.cos(a2) * 18, -62 + Math.sin(a2) * 18]], C.red, 7);
  ctx.restore();
}

/** manila file folder (back panel with a tab, front panel, a label). ~260x200 px at s = 1, origin = centre. col = folder colour,
 *  open 0..1 swings the front panel down to show a white sheet */
export function dwFolder(x, y, s = 1, label = '', { rot = 0, sc = 1, col = DW_MANILA, open = 0 } = {}) {
  const k = s * sc; if (k <= 0) return;
  const dk = col === C.yellow ? SUN_D : DW_MANILA_D;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  rr(-130, -110, 100, 40, [12, 12, 0, 0]); ctx.fillStyle = dk; ctx.fill();
  rr(-130, -86, 260, 186, 12); ctx.fillStyle = dk; ctx.fill();
  if (open > 0) { rr(-110, -100 - 30 * open, 220, 160, 6); ctx.fillStyle = C.white; ctx.fill(); for (let i = 0; i < 3; i++) { rr(-84, -70 - 30 * open + i * 28, 150 - i * 30, 10, 5); ctx.fillStyle = C.gumEdge; ctx.fill(); } }
  ctx.save(); ctx.transform(1, 0, 0, 1 - 0.6 * clamp(open), 0, 100 * 0.6 * clamp(open));
  rr(-130, -60, 260, 160, 12); ctx.fillStyle = col; ctx.fill();
  if (label) { ctx.font = '900 40px Inter'; ctx.letterSpacing = '1px'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, 24); ctx.letterSpacing = '0px'; }
  ctx.restore();
  ctx.restore();
}

/** filing cabinet, SIDE view (graphic in a thought lens): steel body, the top drawer slides out to the right (open 0..1) with
 *  folder tabs sticking up out of it; the bottom drawer stays shut. label = tiny text on the top drawer's label holder (the
 *  rewatch detail). ~300x560 px at s = 1, origin = body centre. Returns the canvas point above the open drawer (drop folders) */
export function dwCabinet(x, y, s = 1, { open = 0, label = '', tabs = 3 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const o = clamp(open), dx = 230 * o;
  if (o > 0) {
    rr(110, -250, dx + 20, 200, 6); ctx.fillStyle = STEEL_D; ctx.fill();
    for (let i = 0; i < tabs; i++) { const fx = 150 + i * (dx / Math.max(1, tabs)) * 0.9; rr(fx, -290, 60, 60, [10, 10, 0, 0]); ctx.fillStyle = i % 2 ? DW_MANILA_D : DW_MANILA; ctx.fill(); }
    rr(110, -250, dx + 20, 40, 6); ctx.fillStyle = STEEL_L; ctx.fill();
  }
  rr(-150, -280, 300, 560, 20); ctx.fillStyle = STEEL; ctx.fill();
  rr(70, -280, 80, 560, [0, 20, 20, 0]); ctx.fillStyle = STEEL_D; ctx.fill();
  rr(-150, -10, 300, 12, 4); ctx.fillStyle = STEEL_D; ctx.fill();
  for (const [dy, dxx] of [[-140, dx], [140, 0]]) {
    rr(118 + dxx, dy - 125, 34, 250, 10); ctx.fillStyle = STEEL_L; ctx.fill();
    rr(146 + dxx, dy - 40, 22, 80, 8); ctx.fillStyle = C.ink; ctx.fill();
  }
  ctx.restore();
  if (label) { /* label lives on the body face so it stays readable */
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    rr(-170, -230, 340, 110, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.font = '900 34px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const rows = label.split('\n'); rows.forEach((r, i) => ctx.fillText(r, 0, -175 + (i - (rows.length - 1) / 2) * 40));
    ctx.restore();
  }
  return [x + (150 + dx / 2) * s, y - 300 * s];
}

// ═════════════════════════ SITTING SET (2026-11-24 "sit all day") ═════════════════════════
const SIT_CH = '#5A6B8C', SIT_CH_D = '#46556F', SIT_CH_L = '#7383A3', SIT_VEL = '#C9566E', SIT_VEL_D = '#A3304A', SIT_VEL_L = '#E57A8A',
  SIT_RUST = '#C8734A', SIT_RUST_D = '#A85E3A', SIT_WOOD = '#B5653F', SIT_WOOD_D = '#9A5333', SIT_SAND = '#FFD43B', SIT_SAND_D = '#E3B92E';

/** office background for the sitting shots: cream wall, floor from y = floor with a baseboard (nothing else) */
export function sitOffice(floor = 1180) {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H);
  rr(-300, floor - 14, W + 600, 14, 0); ctx.fillStyle = '#D8CFBC'; ctx.fill();
}

/** office chair, FRONT view, for hrRiser(): (x, floor) = where the hero's feet meet the floor, s = hero scale.
 *  Draw BEFORE the hero: backrest, armrests, seat, gas lift and 5-star base. xr = x-ray film look (navy fill, cyan outline).
 *  sink 0..1 squashes the seat cushion a little (someone just dropped in). Seat top ≈ floor - 235 s */
export function sitOfficeChair(x, floor, s = 1, { xr = false, sink = 0 } = {}) {
  ctx.save(); ctx.translate(x, floor); ctx.scale(s, s);
  const f = (col) => { ctx.fillStyle = xr ? C.xnavy : col; ctx.fill(); if (xr) { ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke(); } };
  const q = 10 * clamp(sink);
  // base: 5-star legs + casters
  for (const [lx, ly] of [[-230, -14], [230, -14], [-120, 0], [120, 0]]) { ctx.beginPath(); ctx.moveTo(-14, -70); ctx.lineTo(lx, ly - 22); ctx.lineTo(lx, ly - 4); ctx.lineTo(14, -50); ctx.closePath(); f(SIT_CH_D); }
  for (const [lx, ly] of [[-230, -14], [230, -14], [-120, 0], [120, 0]]) { circle(lx, ly, 18, xr ? C.cyan : C.ink); }
  rr(-22, -220, 44, 160, 12); f('#9A9A9F');
  rr(-70, -86, 140, 30, 14); f(SIT_CH_D);
  // backrest
  rr(-205, -760, 410, 520, 90); f(SIT_CH_D);
  rr(-188, -744, 376, 490, 80); f(SIT_CH);
  if (!xr) { rr(-150, -720, 120, 26, 13); ctx.fillStyle = SIT_CH_L; ctx.fill(); }
  // armrests (behind the hands)
  for (const sd of [-1, 1]) { rr(sd * 250 - 18, -360, 36, 140, 12); f(SIT_CH_D); rr(sd * 250 - 60, -384, 120, 36, 18); f(SIT_CH_D); }
  // seat cushion
  rr(-225, -262 + q, 450, 72 - q, 34); f(SIT_CH_D);
  rr(-215, -258 + q, 430, 48 - q, 26); f(SIT_CH);
  ctx.restore();
}

/** cinema seat, FRONT view (velvet pink-dark), for hrRiser(): same anchors as sitOfficeChair. part 'back' (draw before the
 *  hero) = high back + cushion + arm blocks; 'cup' (draw after) = a little cup holder on the right arm */
export function sitCinemaSeat(x, floor, s = 1, part = 'back') {
  ctx.save(); ctx.translate(x, floor); ctx.scale(s, s);
  if (part === 'back') {
    rr(-230, -800, 460, 600, [110, 110, 20, 20]); ctx.fillStyle = SIT_VEL_D; ctx.fill();
    rr(-208, -780, 416, 560, [96, 96, 16, 16]); ctx.fillStyle = SIT_VEL; ctx.fill();
    ell(-90, -730, 70, 14, SIT_VEL_L);
    for (const sd of [-1, 1]) { rr(sd * 262 - 44, -380, 88, 380, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(sd * 262 - 50, -400, 100, 40, 18); ctx.fillStyle = '#2B2B33'; ctx.fill(); }
    rr(-220, -270, 440, 90, 30); ctx.fillStyle = SIT_VEL_D; ctx.fill(); rr(-210, -264, 420, 56, 24); ctx.fillStyle = SIT_VEL; ctx.fill();
  } else {
    rr(262 - 46, -440, 92, 60, [0, 0, 20, 20]); ctx.fillStyle = '#2B2B33'; ctx.fill();
    rr(262 - 36, -500, 72, 80, 8); ctx.fillStyle = C.white; ctx.fill(); rr(262 - 36, -500, 72, 18, 6); ctx.fillStyle = C.red; ctx.fill();
    line([[268, -500], [286, -560]], C.ink, 8);
  }
  ctx.restore();
}

/** cinema background: navy wall, a wide screen up top (white; end 0..1 fades in "THE END" + two credit lines), dim floor */
export function sitCinema(t = 0, { end = 0, floor = 1180 } = {}) {
  fillAll(C.navy);
  ctx.fillStyle = C.xnavy; ctx.fillRect(-300, floor, W + 600, H);
  rr(60, 150, 960, 400, 16); ctx.fillStyle = '#2B2B33'; ctx.fill(); rr(80, 170, 920, 360, 8); ctx.fillStyle = C.white; ctx.fill();
  if (end > 0) {
    ctx.save(); ctx.globalAlpha = clamp(end); ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = '900 96px Inter'; ctx.letterSpacing = '8px'; ctx.fillText('THE END', 540, 330); ctx.letterSpacing = '0px';
    rr(380, 420, 320, 16, 8); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(420, 456, 240, 16, 8); ctx.fill();
    ctx.restore();
  }
  // curtain edges
  for (const sd of [-1, 1]) { ctx.fillStyle = SIT_VEL_D; ctx.fillRect(sd < 0 ? -300 : W - 40, -300, 340, floor + 300); }
}

/** rust flakes (flat orange-brown chips) shaking off a joint at (x, y) + small ink creak ticks. a 0..1, t = film time */
export function sitRust(x, y, t, a = 1, s = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  for (let i = 0; i < 9; i++) {
    const u = (t * (0.9 + rnd(i) * 0.6) + rnd(i + 9)) % 1, fx = x + (rnd(i + 3) - 0.5) * 160 * s + Math.sin(u * 9 + i) * 10 * s, fy = y + u * 220 * s;
    ctx.save(); ctx.translate(fx, fy); ctx.rotate(u * 6 + i); rr(-12 * s, -7 * s, 24 * s, 14 * s, 4 * s); ctx.fillStyle = i % 2 ? SIT_RUST : SIT_RUST_D; ctx.fill(); ctx.restore();
  }
  for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) {
    const an = (sd < 0 ? Math.PI : 0) + (k - 1) * 0.5, j = Math.sin(t * 30 + k) * 4;
    line([[x + Math.cos(an) * 80 * s, y + Math.sin(an) * 80 * s + j], [x + Math.cos(an) * 120 * s, y + Math.sin(an) * 120 * s + j]], C.ink, 9 * s);
  }
  ctx.restore();
}

/** flat furnace (graphic metaphor for metabolism): rounded ink body, a window with a yellow/red flame sized by heat 0..1,
 *  a chimney puffing yellow sparks (rate follows heat). xr = cyan outline for x-ray shots. ~300x420 px at s = 1, origin = centre */
export function sitFurnace(x, y, s = 1, { heat = 1, t = 0, sc = 1, xr = false } = {}) {
  if (sc <= 0) return;
  const h = clamp(heat);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(60, -260, 60, 120, 8); ctx.fillStyle = xr ? C.xnavy : C.watch; ctx.fill(); if (xr) { ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  // sparks out of the chimney
  const n = Math.round(1 + 7 * h);
  for (let i = 0; i < n; i++) { const u = (t * (0.7 + 0.8 * h) + i / n) % 1; const sx = 90 + Math.sin(u * 8 + i * 2) * 26, sy = -270 - u * 220; circle(sx, sy, (12 - 8 * u) * (0.6 + 0.4 * h), C.yellow); }
  rr(-150, -170, 300, 340, 46); ctx.fillStyle = xr ? C.xnavy : C.watch; ctx.fill(); if (xr) { ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  rr(-150, 130, 300, 40, [0, 0, 46, 46]); ctx.fillStyle = xr ? C.cyan : C.ink; ctx.fill();
  rr(-100, -110, 200, 190, 30); ctx.fillStyle = C.ink; ctx.fill(); rr(-88, -98, 176, 166, 24); ctx.fillStyle = '#2B2B33'; ctx.fill();
  // flame
  const fl = lerp(0.18, 1, h), wob = Math.sin(t * 14) * 6 * fl;
  ctx.save(); ctx.translate(0, 60);
  const flame = (k, col) => { ctx.beginPath(); ctx.moveTo(-70 * k * fl, 0); ctx.quadraticCurveTo(-80 * k * fl, -80 * k * fl, wob, -150 * k * fl); ctx.quadraticCurveTo(80 * k * fl, -80 * k * fl, 70 * k * fl, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  flame(1, C.red); flame(0.62, C.yellow);
  ctx.restore();
  rr(-60, 92, 120, 12, 6); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.restore();
}

/** balance scale (ink graphic) with free pans: tilt rad (+ = right side down), left()/right() draw each pan's load in local
 *  px with the pan top at (0, 0). ~640x520 px at s = 1, origin = beam pivot */
export function sitScale(x, y, s = 1, tilt = 0, { left = null, right = null, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-16, 0, 32, 380, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(-140, 370, 280, 36, 18); ctx.fill();
  const bx = Math.cos(tilt) * 280, by = Math.sin(tilt) * 280;
  line([[-bx, -by], [bx, by]], C.ink, 22);
  circle(0, 0, 26, C.ink); circle(0, 0, 12, C.yellow);
  for (const [px, py, fn] of [[-bx, -by, left], [bx, by, right]]) {
    const top = py + 170;
    line([[px, py], [px - 110, top]], C.ink, 6); line([[px, py], [px + 110, top]], C.ink, 6);
    ctx.beginPath(); ctx.moveTo(px - 140, top); ctx.quadraticCurveTo(px, top + 70, px + 140, top); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    circle(px, py, 12, C.ink);
    if (fn) { ctx.save(); ctx.translate(px, top); fn(); ctx.restore(); }
  }
  ctx.restore();
}

/** little office chair icon, front view (slate), ~200x300 px at s = 1, origin = seat centre. sc = pop-in */
export function sitChairIcon(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-80, -190, 160, 190, 40); ctx.fillStyle = SIT_CH_D; ctx.fill(); rr(-70, -180, 140, 170, 34); ctx.fillStyle = SIT_CH; ctx.fill();
  rr(-100, -10, 200, 36, 16); ctx.fillStyle = SIT_CH_D; ctx.fill();
  rr(-10, 26, 20, 70, 6); ctx.fillStyle = '#9A9A9F'; ctx.fill();
  for (const lx of [-80, 80]) line([[0, 96], [lx, 110]], SIT_CH_D, 14);
  for (const lx of [-80, 80]) circle(lx, 116, 10, C.ink);
  ctx.restore();
}

/** small seated person (icon) on a chair icon: for crowd rows. col = shirt, sc = pop-in. ~200x330 px at s = 1, origin = seat */
export function sitMini(x, y, s = 1, col = C.shirt, sc = 1, slump = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  sitChairIcon(0, 0, 1, 1);
  const k = 8 * clamp(slump);
  rr(-52, -150 + k, 104, 150 - k, [44, 44, 10, 10]); ctx.fillStyle = col; ctx.fill();
  rr(-56, -14, 50, 80, 18); ctx.fillStyle = C.pants; ctx.fill(); rr(6, -14, 50, 80, 18); ctx.fill();
  circle(0, -196 + k * 1.4, 44, C.skin);
  ctx.beginPath(); ctx.arc(0, -206 + k * 1.4, 46, Math.PI * 1.05, Math.PI * 1.95); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  circle(-15, -192 + k * 1.4, 5, C.ink); circle(15, -192 + k * 1.4, 5, C.ink);
  ctx.restore();
}

/** desk + monitor at the right of the office: (x, floor) = desk centre on the floor, s = scale. The monitor's screen is
 *  sky blue; screen(cx, cy, w, h) draws over it (screen px). note = sticky-note lines on the bezel (null = none).
 *  Returns { screen: [cx, cy, w, h], top } (desk top y) */
export function sitDesk(x, floor, s = 1, { screen = null, note = null, noteSc = 1 } = {}) {
  const top = floor - 470 * s;
  ctx.save(); ctx.translate(x, floor); ctx.scale(s, s);
  rr(-300, -470, 600, 40, 10); ctx.fillStyle = SIT_WOOD; ctx.fill(); rr(-300, -440, 600, 12, [0, 0, 10, 10]); ctx.fillStyle = SIT_WOOD_D; ctx.fill();
  for (const lx of [-270, 240]) { rr(lx, -430, 30, 430, 8); ctx.fillStyle = SIT_WOOD_D; ctx.fill(); }
  // monitor
  rr(-30, -560, 60, 100, 8); ctx.fillStyle = '#9A9A9F'; ctx.fill(); rr(-90, -480, 180, 18, 9); ctx.fill();
  rr(-210, -840, 420, 290, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(-192, -822, 384, 254, 10); ctx.fillStyle = C.sky; ctx.fill();
  ctx.restore();
  const sc = [x, floor - 695 * s, 384 * s, 254 * s];
  if (screen) { ctx.save(); ctx.beginPath(); ctx.rect(sc[0] - sc[2] / 2, sc[1] - sc[3] / 2, sc[2], sc[3]); ctx.clip(); screen(...sc); ctx.restore(); }
  if (note) sitNote(x - 130 * s, floor - 600 * s, s * 0.9, note, -0.07, noteSc);
  return { screen: sc, top };
}

/** sticky note, wide (yellow, folded corner, tape strip), small ink lines of text (first line bigger). ~250x170 px at s = 1 */
export function sitNote(x, y, s = 1, lines = ['note'], rot = 0, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-125, -85); ctx.lineTo(125, -85); ctx.lineTo(125, 55); ctx.lineTo(95, 85); ctx.lineTo(-125, 85); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.beginPath(); ctx.moveTo(125, 55); ctx.lineTo(95, 55); ctx.lineTo(95, 85); ctx.closePath(); ctx.fillStyle = SIT_SAND_D; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.7; rr(-40, -100, 80, 28, 4); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  lines.forEach((l, i) => { ctx.font = `900 ${i ? 30 : 38}px Inter`; ctx.fillText(l, -4, (i - (lines.length - 1) / 2) * 44); });
  ctx.restore();
}

/** dumbbell icon (ink bar, slate plates), ~300x120 px at s = 1. sc = pop-in */
export function sitDumbbell(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-110, -14, 220, 28, 14); ctx.fillStyle = '#9A9A9F'; ctx.fill();
  for (const sd of [-1, 1]) { rr(sd * 110 - 30, -60, 60, 120, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(sd * 150 - 18, -40, 36, 80, 14); ctx.fill(); rr(sd * 110 - 20, -50, 18, 40, 8); ctx.fillStyle = '#3A3A44'; ctx.fill(); }
  ctx.restore();
}

/** schematic cigarette ICON (comparison only, no smoke): white stick, tan filter, small red tip, inside a white disc with an
 *  ink ring. ~300 px wide at s = 1. sc = pop-in */
export function sitCigIcon(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 136, C.white);
  ctx.rotate(-0.35);
  rr(-110, -22, 220, 44, 10); ctx.fillStyle = C.gum; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-110, -22, 70, 44, [10, 0, 0, 10]); ctx.fillStyle = C.pot; ctx.fill();
  rr(96, -22, 14, 44, [0, 10, 10, 0]); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** hourglass (wood caps, pale glass, yellow sand). fill 0..1 = sand moved to the bottom; a thin stream while 0 < fill < 1.
 *  ~220x380 px at s = 1, origin = centre. sc = pop-in, t = film time */
export function sitHourglass(x, y, s = 1, { fill = 0, t = 0, sc = 1, rot = 0 } = {}) {
  if (sc <= 0) return;
  const f = clamp(fill);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  const glass = () => { ctx.beginPath(); ctx.moveTo(-90, -160); ctx.lineTo(90, -160); ctx.quadraticCurveTo(90, -50, 14, 0); ctx.quadraticCurveTo(90, 50, 90, 160); ctx.lineTo(-90, 160); ctx.quadraticCurveTo(-90, 50, -14, 0); ctx.quadraticCurveTo(-90, -50, -90, -160); ctx.closePath(); };
  glass(); ctx.fillStyle = '#E6F4FA'; ctx.fill();
  ctx.save(); glass(); ctx.clip();
  const topH = 130 * (1 - f), botH = 130 * f;
  if (topH > 1) { ctx.fillStyle = SIT_SAND; ctx.fillRect(-100, -10 - topH, 200, topH); }
  if (botH > 1) { ctx.beginPath(); ctx.moveTo(-100, 160); ctx.lineTo(-100, 160 - botH * 0.8); ctx.quadraticCurveTo(0, 160 - botH * 1.25, 100, 160 - botH * 0.8); ctx.lineTo(100, 160); ctx.closePath(); ctx.fillStyle = SIT_SAND; ctx.fill(); }
  if (f > 0 && f < 1) { rr(-4, -4, 8, 164 - botH * 0.9, 4); ctx.fillStyle = SIT_SAND_D; ctx.fill(); }
  ctx.restore();
  glass(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke();
  ell(-52, -110, 10, 28, C.white, 0.2);
  for (const sy of [-1, 1]) { rr(-120, sy * 170 - 20, 240, 40, 14); ctx.fillStyle = SIT_WOOD; ctx.fill(); rr(-120, sy * 170 + (sy < 0 ? 8 : -20) + 2, 240, 10, 5); ctx.fillStyle = SIT_WOOD_D; ctx.fill(); }
  ctx.restore();
}

/** ping rings: two ink arcs on each side of (x, y), pulsing out. p 0..1 = one ping (out + fade) */
export function sitPing(x, y, r, p, w = 10) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.globalAlpha = 1 - p; ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = w;
  for (const k of [0, 1]) { const rr2 = r + (40 + k * 40) * p + k * 30; for (const sd of [0, Math.PI]) { ctx.beginPath(); ctx.arc(x, y, rr2, sd - 0.5, sd + 0.5); ctx.stroke(); } }
  ctx.restore();
}

/** bath (white tub, sky water with bubbles) + the hero's hand rising out of the water, fingers up. wrinkle 0..1 draws the
 *  fingertip wrinkles (ink-shade ridges on the pads). rise 0..1 = how far the hand is out. (x, y) = water line centre,
 *  s = scale (tub ~900 px wide at s = 1). Returns the index fingertip screen point */
export function sitBathHand(x, y, s = 1, { wrinkle = 0, rise = 1, t = 0, sc = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  // tub back rim
  rr(-470, -40, 940, 60, 30); ctx.fillStyle = C.gumEdge; ctx.fill();
  // hand + forearm (clipped at the water line)
  const hy = lerp(260, 0, clamp(rise));
  ctx.save(); ctx.beginPath(); ctx.rect(-600, -900, 1200, 920); ctx.clip();
  ctx.translate(0, hy);
  rr(-80, -120, 160, 300, 60); ctx.fillStyle = C.skin; ctx.fill(); rr(30, -120, 50, 300, [0, 50, 50, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
  rr(-110, -330, 220, 240, 70); ctx.fillStyle = C.skin; ctx.fill();
  const F = [[-84, -470, 46], [-30, -520, 48], [26, -510, 48], [80, -450, 42]];
  for (const [fx, fy, fw] of F) { rr(fx - fw / 2, fy, fw, -fy - 290, fw / 2); ctx.fillStyle = C.skin; ctx.fill(); }
  rr(96, -300, 46, 150, 23); ctx.fillStyle = C.skin; ctx.fill();   // thumb
  const w = clamp(wrinkle);
  if (w > 0) for (const [fx, fy, fw] of F) for (let k = 0; k < 4; k++) {
    const yy = fy + 24 + k * 20, P = []; for (let i = 0; i <= 6; i++) P.push([fx - fw * 0.34 + i * fw * 0.68 / 6, yy + Math.sin(i * 2.1 + k) * 5]);
    ctx.save(); ctx.globalAlpha = w; line(P, C.skinShade, 6); ctx.restore();
  }
  const tip = [F[1][0], F[1][1] + 30 + hy];
  ctx.restore();
  // water + front of the tub
  ctx.fillStyle = C.sky; ctx.fillRect(-470, 0, 940, 70);
  for (let i = 0; i < 7; i++) { const bx = -400 + i * 130 + Math.sin(t * 2 + i) * 10, by = 14 + (i % 2) * 18; circle(bx, by, 26 + (i % 3) * 8, C.white); }
  rr(-500, 50, 1000, 300, [20, 20, 140, 140]); ctx.fillStyle = C.white; ctx.fill(); rr(-500, 50, 1000, 40, 20); ctx.fillStyle = C.gum; ctx.fill();
  rr(-500, 250, 1000, 100, [0, 0, 140, 140]); ctx.fillStyle = C.gumEdge; ctx.fill();
  for (const fx of [-380, 380]) { rr(fx - 30, 330, 60, 60, 20); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.restore();
  return [x + tip[0] * s * sc, y + tip[1] * s * sc];
}

/** round badge for the bath-fingers tease (white disc, ink ring): a wrinkly fingertip with two water drops. ~280 px at s = 1 */
export function sitFingerBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 140, C.ink); circle(0, 0, 126, C.sky);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 126, 0, TAU); ctx.clip();
  rr(-50, -80, 100, 260, 50); ctx.fillStyle = C.skin; ctx.fill(); rr(20, -60, 30, 240, [0, 30, 30, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
  for (let k = 0; k < 4; k++) { const P = []; for (let i = 0; i <= 6; i++) P.push([-34 + i * 11, -50 + k * 20 + Math.sin(i * 2.1 + k) * 4]); line(P, C.skinShade, 6); }
  ctx.restore();
  drop(-82, -40, 0.6); drop(80, 10, 0.5);
  ctx.restore();
}

/** fingertip close-up lens contents (call inside lens()): skin pad with wrinkle grooves (wrinkle 0..1), a pink nerve with
 *  a yellow signal (sig 0..1 along it), and a wet sky marble pressed against the pad (grip 0..1 slides it in). r = lens r */
export function sitGripLens(r, { wrinkle = 1, sig = -1, grip = 0, t = 0 } = {}) {
  fillAll(C.sky);
  ctx.beginPath(); ctx.ellipse(-40, -60, r * 0.95, r * 0.8, -0.2, 0, TAU); ctx.fillStyle = C.skin; ctx.fill();
  const w = clamp(wrinkle);
  for (let k = 0; k < 6; k++) { const P = []; for (let i = 0; i <= 10; i++) P.push([-r * 0.7 + i * r * 0.13, -r * 0.5 + k * r * 0.16 + Math.sin(i * 1.3 + k) * 10 * w]); ctx.save(); ctx.globalAlpha = 0.3 + 0.7 * w; line(P, C.skinShade, 10); ctx.restore(); }
  const N = []; for (let i = 0; i <= 12; i++) N.push([-r + i * r * 0.11, r * 0.15 + Math.sin(i * 0.7) * 20]);
  line(N, C.pinkDark, 22); line(N, C.pink, 14);
  if (sig >= 0 && sig <= 1) { const i = Math.min(11, Math.floor(sig * 12)), k = sig * 12 - i; const px = lerp(N[i][0], N[i + 1][0], k), py = lerp(N[i][1], N[i + 1][1], k); circle(px, py, 22, C.ink); circle(px, py, 16, C.yellow); }
  const g = clamp(grip);
  if (g > 0) { const mx = lerp(r * 1.3, r * 0.42, g), my = r * 0.55; circle(mx, my, 92, C.ink); circle(mx, my, 84, '#7EC3E0'); ell(mx - 28, my - 30, 22, 14, C.white, -0.6); drop(mx + 60, my + 70, 0.4); }
}

// ═════════════════════════ BATH (wrinkly bath fingers, 2026-11-24) ═════════════════════════
const BATH_WALL = '#DCEFF7', BATH_GROUT = '#FFFFFF', BATH_W = '#BFE3F2', BATH_WD = '#7EC3E0', BATH_WL = '#E6F5FB', BATH_TUB = '#F7F4EE',
  BATH_TUB_D = '#DCD6CB', BATH_DUCK = '#FFD43B', BATH_DUCK_D = '#E0B521', BATH_BEAK = '#E8823A', BATH_TIP = '#E7A98F', BATH_GREY = '#8C8C94',
  BATH_TYRE = '#2A2A30', BATH_TYRE_L = '#4A4A52', BATH_GROOVE = '#B97A5E';

/** deterministic wrinkle grooves across a fingertip pad: n wavy lines between y0..y1 (local), width hw at the centre.
 *  The pattern only depends on seed, so the same finger wrinkles the same way every time. amp 0..1 = how deep. */
function bathGrooves(seed, y0, y1, hw, amp, col, w, n = 5) {
  if (amp <= 0) return;
  ctx.save(); ctx.globalAlpha *= clamp(amp * 1.6);
  for (let i = 0; i < n; i++) {
    const yy = lerp(y0, y1, (i + 0.5) / n), ph = rnd(seed * 13 + i) * TAU, fr = 2.2 + rnd(seed * 7 + i) * 1.6, half = hw * (0.55 + 0.45 * Math.sin(Math.PI * (i + 0.5) / n));
    const P = []; for (let k = 0; k <= 14; k++) { const u = k / 14; P.push([lerp(-half, half, u), yy + Math.sin(u * fr * Math.PI + ph) * hw * 0.09 * amp + (u - 0.5) * (rnd(seed + i * 3) - 0.5) * hw * 0.25]); }
    line(P, col, w);
  }
  ctx.restore();
}

/** bathroom wall (pale tiles) + the tub's back rim just above the water line waterY. Fill past the edges for the camera. */
export function bathWall(waterY = 960) {
  ctx.fillStyle = BATH_WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.save(); ctx.globalAlpha = 1; ctx.strokeStyle = BATH_GROUT; ctx.lineWidth = 8;
  for (let y = -300; y < waterY; y += 150) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  for (let x = -300; x < W + 300; x += 150) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, waterY); ctx.stroke(); }
  ctx.restore();
  rr(-300, waterY - 70, W + 600, 90, 0); ctx.fillStyle = BATH_TUB; ctx.fill();          // back rim (top face)
  rr(-300, waterY - 18, W + 600, 30, 0); ctx.fillStyle = BATH_TUB_D; ctx.fill();         // rim lip shade
}

/** bath water in FRONT of whatever sticks out of it: flat pale-blue body from the wavy surface at waterY down past the frame,
 *  a lighter reflection band and foam bubbles along the surface. ripple: [x, r] adds a ring around something poking out. */
export function bathWater(waterY, t = 0, { ripple = null, foam = 1 } = {}) {
  const surf = (x) => waterY + Math.sin(x * 0.012 + t * 2.2) * 7;
  ctx.beginPath(); ctx.moveTo(-300, surf(-300)); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, surf(x));
  ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = BATH_W; ctx.fill();
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) { const y = surf(x) + 10; x === -300 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = BATH_WD; ctx.lineWidth = 8; ctx.stroke();
  for (let i = 0; i < 6; i++) { const x = 60 + i * 190 + Math.sin(t * 1.3 + i) * 12; rr(x, waterY + 70 + (i % 2) * 60, 90, 14, 7); ctx.fillStyle = BATH_WL; ctx.fill(); }
  if (ripple) { ctx.save(); ctx.beginPath(); ctx.ellipse(ripple[0], waterY + 4, ripple[1] * (1 + 0.04 * Math.sin(t * 4)), ripple[1] * 0.16, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = BATH_WL; ctx.stroke(); ctx.restore(); }
  if (foam > 0) for (let i = 0; i < 26; i++) {
    const x = -40 + i * 46 + rnd(i) * 30, r = (16 + rnd(i + 9) * 22) * foam, y = surf(x) - r * 0.35 + Math.sin(t * 3 + i) * 3;
    circle(x, y, r + 4, BATH_TUB_D); circle(x, y, r, C.white); circle(x - r * 0.35, y - r * 0.35, r * 0.25, BATH_WL);
  }
}

/** palm-side right hand, fingers up, thumb on the left, bare forearm running down (for a hand rising out of water).
 *  prune 0..1 = wrinkly fingertip pads (same pattern every time), tips 0..1 = yellow rings on the four fingertips,
 *  drip 0..1 = water drops falling from the fingertips (t = film time). Origin = palm centre; ~620 px from wrist to fingertip at s = 1. */
export function bathHand(x, y, s, { prune = 0, tips = 0, rot = 0, sc = 1, t = 0, drip = 0, arm = 900 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  line([[0, 120], [0, arm]], C.skin, 220); line([[86, 160], [86, arm]], C.skinShade, 40);
  line([[-120, 150], [-205, 30], [-245, -60]], C.skin, 74);                              // thumb
  rr(-155, -125, 310, 330, 90); ctx.fillStyle = C.skin; ctx.fill();
  for (const f of FINGERS) { const p = fingerPts(f); line([p[0], p[3]], C.skin, 66); }
  // palm lines + finger creases (palm side)
  ctx.save(); ctx.globalAlpha = 0.8;
  line([[-120, -30], [-20, -50], [110, -20]], C.skinShade, 8); line([[-130, 40], [-30, 30], [60, 60]], C.skinShade, 8); line([[-95, 160], [-40, 60], [-60, -10]], C.skinShade, 8);
  ctx.restore();
  for (const f of FINGERS) { const p = fingerPts(f); line([[p[1][0] - 18, p[1][1]], [p[1][0] + 18, p[1][1]]], C.skinShade, 6); }
  // fingertip pads: tint + grooves (prune)
  const pads = FINGERS.map((f) => { const p = fingerPts(f); return [p[3][0], p[3][1] + 38, f]; });
  pads.push([-238, -40, null]);
  pads.forEach(([px, py], i) => {
    if (prune > 0) { ctx.save(); ctx.globalAlpha = 0.8 * clamp(prune); ell(px, py, 31, 48, BATH_TIP); ctx.restore(); }
    ctx.save(); ctx.translate(px, py); bathGrooves(i + 1, -36, 40, 30, prune, BATH_GROOVE, 6.5, 4); ctx.restore();
  });
  if (tips > 0) pads.slice(0, 4).forEach(([px, py]) => hiRing(px, py, 46, 60, clamp(tips)));
  if (drip > 0) pads.slice(0, 4).forEach(([px, py], i) => {
    const u = ((t * 0.9 + i * 0.37) % 1), dy = 60 + u * u * 260;
    drop(px + (i - 1.5) * 4, py + dy, 0.4, Math.PI, clamp(drip) * (1 - u));
  });
  ctx.restore();
}
/** fingertip pad centre of finger i (0 index .. 3 pinky, 4 thumb) for bathHand at (x, y, s) without rotation */
export const bathTipAt = (x, y, s, i) => { if (i === 4) return [x - 238 * s, y - 40 * s]; const p = fingerPts(FINGERS[i]); return [x + p[3][0] * s, y + (p[3][1] + 38) * s]; };

/** big fingertip pad close-up (palm side, one finger, top rounded). r = half width px. prune 0..1 = wrinkle grooves (same
 *  pattern for the same seed), print: true = ink-line "scan" look on white (no skin). col = groove colour override. sc = pop-in */
export function bathPad(x, y, r, { prune = 1, seed = 3, sc = 1, print = false, col = null, alpha = 1 } = {}) {
  if (sc <= 0 || r <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.globalAlpha = alpha;
  if (!print) {
    rr(-r, -r * 1.3, 2 * r, r * 3.2, r); ctx.fillStyle = C.skin; ctx.fill();
    rr(r * 0.55, -r * 0.6, r * 0.45, r * 2.4, [0, r, 0, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
    ctx.save(); ctx.globalAlpha *= 0.5 * clamp(prune); ell(0, -r * 0.2, r * 0.82, r * 0.95, BATH_TIP); ctx.restore();
    line([[-r * 0.7, r * 1.55], [r * 0.7, r * 1.55]], C.skinShade, r * 0.06);
  }
  bathGrooves(seed, -r * 0.95, r * 0.75, r * 0.85, prune, col || (print ? C.ink : BATH_GROOVE), print ? r * 0.06 : r * 0.07, 6);
  ctx.restore();
}

/** fingertip "scan" card: white card, ink rim, a fingertip outline with the wrinkle print (bathPad print) and a small label.
 *  w = card width (h = 1.3 w). lineCol = print colour (yellow for the overlaid second scan). bg: false = no card (overlay only) */
export function bathScanCard(x, y, w, { label = '', sub = '', seed = 3, prune = 1, sc = 1, lineCol = C.ink, bg = true, rot = 0 } = {}) {
  if (sc <= 0) return;
  const h = w * 1.3; ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  if (bg) { rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 34); ctx.fillStyle = C.ink; ctx.fill(); rr(-w / 2, -h / 2, w, h, 28); ctx.fillStyle = C.white; ctx.fill();
    ctx.save(); ctx.setLineDash([14, 12]); rr(-w * 0.3, -h * 0.32, w * 0.6, h * 0.66, w * 0.3); ctx.lineWidth = 5; ctx.strokeStyle = BATH_GREY; ctx.stroke(); ctx.restore(); }
  bathPad(0, -h * 0.02, w * 0.26, { prune, seed, print: true, col: lineCol });
  if (label) { ctx.font = `900 ${Math.round(w * 0.11)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(label, 0, -h * 0.42); }
  if (sub) { ctx.font = `900 ${Math.round(w * 0.065)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = BATH_GREY; ctx.fillText(sub, 0, h * 0.42); }
  ctx.restore();
}

/** round kitchen timer: white dial, ink rim, a yellow sector sweeping p 0..1, a red hand, big text ("5 MIN") under the centre.
 *  ~2 r wide; r default 110. sc = pop-in, kick 0..1 = a bounce */
export function bathTimer(x, y, r = 110, { text = '5 MIN', p = 1, sc = 1, kick = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); const k = sc * (1 + 0.12 * kick); ctx.scale(k, k);
  rr(-r * 0.22, -r * 1.22, r * 0.44, r * 0.3, 10); ctx.fillStyle = C.ink; ctx.fill();          // knob
  circle(0, 0, r + 12, C.ink); circle(0, 0, r, C.white);
  if (p > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r * 0.86, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(p)); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); }
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; line([[Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86], [Math.cos(a) * r * 0.96, Math.sin(a) * r * 0.96]], C.ink, 6); }
  const ha = -Math.PI / 2 + TAU * clamp(p); line([[0, 0], [Math.cos(ha) * r * 0.78, Math.sin(ha) * r * 0.78]], C.red, 10); circle(0, 0, 12, C.ink);
  rr(-r * 0.78, r * 0.22, r * 1.56, r * 0.5, r * 0.25); ctx.fillStyle = C.ink; ctx.fill();
  ctx.font = `900 ${Math.round(r * 0.36)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white; ctx.fillText(text, 0, r * 0.48);
  ctx.restore();
}

/** rubber duck, ~170 px wide at s = 1, facing right (flip = -1 faces left). Origin = waterline under its body. */
export function bathDuck(x, y, s = 1, { rot = 0, flip = 1, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc * flip, s * sc);
  ell(0, -40, 85, 50, BATH_DUCK); ell(10, -22, 70, 28, BATH_DUCK_D); ell(-60, -70, 30, 18, BATH_DUCK, -0.6);
  circle(42, -112, 46, BATH_DUCK); ell(92, -104, 30, 13, BATH_BEAK); circle(52, -124, 9, C.ink); circle(55, -127, 3, C.white);
  ell(-10, -50, 40, 20, BATH_DUCK_D, 0.2);
  ctx.restore();
}

/** bar of soap (pink, lighter top face, a couple of white suds). ~180x100 px at s = 1 */
export function bathSoap(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-92, -50, 184, 100, 40); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(-92, -56, 184, 86, 40); ctx.fillStyle = C.pink; ctx.fill();
  rr(-60, -40, 120, 46, 22); ctx.fillStyle = C.pinkLight; ctx.fill();
  circle(-70, -58, 16, C.white); circle(-48, -64, 11, C.white); circle(74, -54, 12, C.white);
  ctx.restore();
}

/** glass marble (flat disc, darker rim, white glint). r = radius */
export function bathMarble(x, y, r = 30, col = C.cyan) {
  circle(x, y, r + 5, C.ink); circle(x, y, r, col); ell(x + r * 0.15, y + r * 0.2, r * 0.7, r * 0.55, C.white + '33'); circle(x - r * 0.35, y - r * 0.35, r * 0.22, C.white);
}

/** shallow bowl of water seen from the side (white bowl, water band). w = width; marbles drawn by the caller */
export function bathBowl(x, y, w = 220) {
  ctx.beginPath(); ctx.moveTo(x - w / 2, y - w * 0.12); ctx.lineTo(x + w / 2, y - w * 0.12); ctx.quadraticCurveTo(x + w * 0.45, y + w * 0.3, x, y + w * 0.3);
  ctx.quadraticCurveTo(x - w * 0.45, y + w * 0.3, x - w / 2, y - w * 0.12); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); ctx.clip(); ctx.fillStyle = BATH_W; ctx.fillRect(x - w / 2, y - w * 0.04, w, w * 0.4); ctx.restore();
  rr(x - w / 2 - 6, y - w * 0.15, w + 12, 16, 8); ctx.fillStyle = BATH_TUB; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
}

/** car tyre (graphic): dark ring with chunky tread blocks + grooves, grey hub. r = outer radius, rot = spin */
export function bathTyre(x, y, r = 200, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.rotate(rot);
  circle(0, 0, r, BATH_TYRE);
  for (let i = 0; i < 18; i++) { ctx.save(); ctx.rotate(i / 18 * TAU); rr(-r * 0.07, -r * 1.06, r * 0.14, r * 0.2, 6); ctx.fillStyle = BATH_TYRE; ctx.fill(); ctx.restore(); }
  circle(0, 0, r * 0.82, BATH_TYRE_L);
  for (let i = 0; i < 18; i++) { ctx.save(); ctx.rotate(i / 18 * TAU + 0.17); line([[0, -r * 0.8], [r * 0.08, -r * 0.62]], BATH_TYRE, r * 0.05); ctx.restore(); }
  circle(0, 0, r * 0.58, BATH_TYRE); circle(0, 0, r * 0.5, BATH_TUB_D); circle(0, 0, r * 0.18, BATH_GREY);
  for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; circle(Math.cos(a) * r * 0.32, Math.sin(a) * r * 0.32, r * 0.05, BATH_GREY); }
  ctx.restore();
}

/** x-ray side cutaway of ONE fingertip (pointing up, pad on the left, nail on the right) on the x-ray film look:
 *  cyan skin outline, cyan bone tip, red blood vessel with capillary loops toward the pad, pink nerve with yellow signals.
 *  narrow 0..1 squeezes the vessel, buckle 0..1 folds the pad skin inward, nerve 0..1 lights the nerve (signals run up),
 *  ghost 0..1 = dashed yellow copy of the vessel (the second soak: same spot), hiV 0..1 = yellow ring round the vessel,
 *  pins 0..1 = pin icons fixing the vessel. Origin = fingertip centre; ~420 x 1100 px at s = 1. t = film time. */
export function bathTipXray(x, y, s = 1, { t = 0, narrow = 0, buckle = 0, nerve = 0, ghost = 0, hiV = 0, pins = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const hw = 210, top = -560, bot = 700, bk = clamp(buckle);
  const padX = (yy) => { const base = -hw + (yy < top + hw ? hw - Math.sqrt(Math.max(0, hw * hw - (yy - top - hw) ** 2)) : 0); return yy > -420 && yy < 300 ? base + bk * (14 + 14 * Math.sin((yy + 420) / 720 * Math.PI * 9)) * Math.sin((yy + 420) / 720 * Math.PI) : base; };
  const shape = () => {
    ctx.beginPath(); ctx.moveTo(hw, bot);
    ctx.lineTo(hw, top + hw); ctx.arc(0, top + hw, hw, 0, -Math.PI / 2, true);
    for (let yy = top; yy <= bot; yy += 8) ctx.lineTo(padX(yy), yy);
    ctx.closePath();
  };
  shape(); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 14; ctx.strokeStyle = C.cyan; ctx.stroke();
  // nail (right side, top)
  rr(hw - 34, top + 130, 26, 360, 13); ctx.fillStyle = C.cyan; ctx.fill();
  // bone tip (distal phalanx) + joint
  ctx.beginPath(); ctx.moveTo(10, top + 150); ctx.quadraticCurveTo(110, top + 150, 100, top + 260); ctx.lineTo(80, 420); ctx.quadraticCurveTo(150, 470, 120, 520);
  ctx.lineTo(-40, 520); ctx.quadraticCurveTo(-70, 470, -20, 420); ctx.lineTo(-40, top + 260); ctx.quadraticCurveTo(-60, top + 150, 10, top + 150); ctx.closePath();
  ctx.fillStyle = C.cyan + '55'; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.stroke();
  rr(-50, 560, 190, 160, 40); ctx.fillStyle = C.cyan + '55'; ctx.fill(); ctx.stroke();
  // vessel: up the pad side with three capillary loops reaching toward the pad skin
  const VP = []; for (let yy = bot + 40; yy >= top + 120; yy -= 10) { const u = (yy - (top + 120)) / (bot - top), loop = Math.max(0, Math.sin(u * Math.PI * 7)) ** 2; VP.push([-90 - loop * 70 * (yy < 320 ? 1 : 0), yy]); }
  const vw = lerp(30, 11, clamp(narrow));
  if (hiV > 0) { ctx.save(); ctx.globalAlpha = clamp(hiV); line(VP, C.yellow, vw + 34); ctx.restore(); }
  line(VP, '#A81E2D', vw + 8); line(VP, C.red, vw);
  for (let i = 0; i < 7; i++) { const k = Math.floor((((t * 0.35 * (1 - 0.7 * narrow) + i / 7) % 1)) * (VP.length - 1)); const p = VP[VP.length - 1 - k]; circle(p[0], p[1], vw * 0.32, C.pinkLight); }
  if (ghost > 0) { ctx.save(); ctx.globalAlpha = clamp(ghost); ctx.setLineDash([18, 14]); line(VP, C.yellow, 8); ctx.restore(); }
  if (pins > 0) [[-90, 200], [-150, -190], [-90, 560]].forEach(([px, py], i) => pinIcon(px + 4, py - 52, 0.75, 0.15, clamp(pins * 3 - i)));
  // nerve: pink cord up the middle-left, signals when lit
  const NP = [[-10, bot + 40], [-20, 300], [-40, 0], [-60, -300], [-110, top + 160]];
  if (nerve > 0) { ctx.save(); ctx.globalAlpha = clamp(nerve); line(NP, C.yellow, 34); ctx.restore(); }
  line(NP, C.pinkDark, 20); line(NP, C.pink, 12);
  if (nerve > 0) for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i / 3) % 1), sp = 1 - u, seg_ = Math.min(NP.length - 2, Math.floor(sp * (NP.length - 1))), f = sp * (NP.length - 1) - seg_;
    const [ax, ay] = NP[seg_], [bx, by] = NP[seg_ + 1]; circle(lerp(ax, bx, f), lerp(ay, by, f), 16 * clamp(nerve * 2), C.ink); circle(lerp(ax, bx, f), lerp(ay, by, f), 11 * clamp(nerve * 2), C.yellow); }
  ctx.restore();
}

/** schematic nerve icon badge (white disc, ink ring) with a pink nerve cord across it. cut 0..1 = the cord splits into two ends
 *  with a gap and a red "//" mark between them (a symbol, not a wound). Yellow signal dot runs when not cut. r = radius */
export function bathNerveIcon(x, y, r = 80, { cut = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 10, C.ink); circle(0, 0, r, C.white);
  const g = clamp(cut) * r * 0.32;
  const L1 = [[-r * 0.8, r * 0.1], [-r * 0.3, -r * 0.1], [-g, 0]], L2 = [[g, 0], [r * 0.3, r * 0.1], [r * 0.8, -r * 0.1]];
  if (cut <= 0) { const P = [[-r * 0.8, r * 0.1], [-r * 0.3, -r * 0.1], [r * 0.3, r * 0.1], [r * 0.8, -r * 0.1]]; line(P, C.pinkDark, r * 0.22); line(P, C.pink, r * 0.13);
    const u = (t * 1.2) % 1; circle(lerp(-r * 0.7, r * 0.7, u), 0, r * 0.11, C.ink); circle(lerp(-r * 0.7, r * 0.7, u), 0, r * 0.075, C.yellow); }
  else { for (const P of [L1, L2]) { line(P, C.pinkDark, r * 0.22); line(P, C.pink, r * 0.13); }
    ctx.save(); ctx.globalAlpha = clamp(cut * 2); for (const dx of [-0.1, 0.1]) line([[dx * r - r * 0.08, r * 0.3], [dx * r + r * 0.08, -r * 0.3]], C.red, r * 0.07); ctx.restore(); }
  ctx.restore();
}

/** side-stitch badge (the next-episode object): a round lens with the hero's torso, hand pressed to his side under the ribs,
 *  red pain zap at the spot. r = lens radius, sc = pop-in, t = film time */
export function sideStitchBadge(x, y, r = 120, { sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  lens(x, y, r, sc, () => {
    ctx.fillStyle = C.sky; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
    man({ x: 0, y: r * 0.45, s: r / 300, arm: ARM.hip, mouth: 'o', brow: 0.8, eyes: 'n' });
    painZap(r * 0.36, r * 0.62, r / 300, 1, t);
  });
}

// ═════════════════════════ SIDE STITCH SET (2026-11-24 "side stitch") ═════════════════════════
const ST_WALL = '#C9D3DC', ST_WALL_D = '#B4C0CB', ST_LINE = '#8E9BA8', ST_LIVER = '#B5485C', ST_LIVER_D = '#963A4C', ST_LIVER_L = '#CF6A7C',
  ST_TRACK = '#C8734A', ST_TRACK_D = '#B5653F', ST_PLAQUE = '#F2D76B', ST_PLAQUE_D = '#D9B94A', ST_CEMENT = '#A7AEB8', ST_CEMENT_D = '#8A95A0',
  ST_DECK = '#E4DCCB', ST_DECK_D = '#CFC5B1', ST_WATER_D = '#7EC3E0', ST_STEEL = '#C3C8CF', ST_STEEL_D = '#8A95A0';

/** the hero's "side stitch" pose: right hand pressed under the ribs (screen right side of the torso) */
ARM.stitch = { e: [232, -10], h: [128, 52] };
/** jogging left-arm swing: k -1..1 (back..forward) */
export const stJogArm = (k) => armPose({ e: [176, 10], h: [190, 150] }, { e: [205, -40], h: [120, -90] }, 0.5 + 0.5 * clamp(k, -1, 1));

/** lane-rope floats across the canvas at y (alternating red / white discs), t = film time (gentle bob) */
export function stLaneRope(y, t = 0, r = 15, x0 = -40, x1 = W + 40) {
  line([[x0, y], [x1, y]], ST_STEEL_D, 6);
  for (let i = 0, px = x0; px <= x1; i++, px += r * 2.6) circle(px, y + Math.sin(px * 0.02 + t * 2.5) * 3, r, i % 2 ? C.white : C.red);
}

/** poolside set (real world): plain bg wall, a pale tiled deck whose top edge is at deckY (feet stand here), pool water from
 *  deckY + 44 down with a wavy white surface line, one lane rope just under the edge (ropeY) and another at ropeY2 (frame bottom) */
export function stPoolside(deckY, t = 0, { ropeY = null, ropeY2 = 1745 } = {}) {
  ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, deckY + 300);
  ctx.fillStyle = ST_DECK; ctx.fillRect(-300, deckY, W + 600, 44); ctx.fillStyle = ST_DECK_D; ctx.fillRect(-300, deckY + 32, W + 600, 12);
  for (let x = -280; x < W + 300; x += 120) { ctx.fillStyle = ST_DECK_D; ctx.fillRect(x, deckY, 4, 32); }
  const wy = deckY + 44; ctx.fillStyle = C.sky; ctx.fillRect(-300, wy, W + 600, 2300);
  ctx.fillStyle = ST_WATER_D; ctx.fillRect(-300, wy + 360, W + 600, 2300);
  const P = []; for (let x = -300; x <= W + 300; x += 20) P.push([x, wy + 10 + Math.sin(x * 0.025 + t * 2.4) * 4]); line(P, C.white, 6);
  stLaneRope(ropeY ?? wy + 40, t, 14);
  if (ropeY2) stLaneRope(ropeY2, t + 1, 16);
}

/** police lineup wall: slate wall from the top to floorY with height lines every 90 px (labels every other line on both edges),
 *  a floor strip below. Returns nothing; pair with stPlate() + stSpot() */
export function stLineup(floorY = 1180) {
  ctx.fillStyle = ST_WALL; ctx.fillRect(-300, -300, W + 600, floorY + 300);
  ctx.font = '900 34px Inter'; ctx.textBaseline = 'middle';
  for (let k = 1; k <= 14; k++) {
    const y = floorY - k * 90; line([[-300, y], [W + 300, y]], ST_LINE, k % 2 ? 4 : 8);
    if (k % 2 === 0) { ctx.fillStyle = ST_LINE; ctx.textAlign = 'left'; ctx.fillText(`${k / 2 + 1}'`, 18, y - 24); ctx.textAlign = 'right'; ctx.fillText(`${k / 2 + 1}'`, W - 18, y - 24); }
  }
  ctx.fillStyle = ST_WALL_D; ctx.fillRect(-300, floorY - 26, W + 600, 26);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floorY, W + 600, 1400);
  ctx.fillStyle = '#D6CCB8'; ctx.fillRect(-300, floorY, W + 600, 14);
}

/** flat spotlight cone from the top of the frame onto the floor at (x, floorY): pale yellow wedge + floor ellipse. a = alpha */
export function stSpot(x, floorY, a = 1, w = 170) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = 0.38 * clamp(a);
  ctx.beginPath(); ctx.moveTo(x - 50, -300); ctx.lineTo(x + 50, -300); ctx.lineTo(x + w, floorY); ctx.lineTo(x - w, floorY); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.globalAlpha = 0.6 * clamp(a); ell(x, floorY + 30, w + 10, 34, C.yellow); ctx.restore();
}

/** lineup number plate (ink rounded board, white number). hi 0..1 turns it yellow with an ink number. sc = pop-in */
export function stPlate(num, x, y, sc = 1, hi = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-62, -46, 124, 92, 16); ctx.fillStyle = C.ink; ctx.fill();
  const h = clamp(hi); if (h > 0) { ctx.globalAlpha = h; rr(-52, -36, 104, 72, 10); ctx.fillStyle = C.yellow; ctx.fill(); ctx.globalAlpha = 1; }
  ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = h > 0.5 ? C.ink : C.white; ctx.fillText(String(num), 0, 4);
  ctx.restore();
}

/** a liver (organ, flat): big rounded right lobe tapering to the left, dark rim + highlight. ~300x170 px at s = 1, origin = centre.
 *  face: { look, mood: 'n' | 'worried' } adds dot eyes (the lineup suspect) */
export function stLiver(x, y, s = 1, rot = 0, face = null) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  const P = (g) => { ctx.beginPath(); ctx.moveTo(-150 + g, 10); ctx.bezierCurveTo(-120, -60, 20, -92 + g, 110 - g, -70 + g); ctx.bezierCurveTo(170 - g, -54, 168 - g, 40, 120 - g, 72 - g);
    ctx.bezierCurveTo(60, 100 - g, -40, 60 - g, -150 + g, 10); ctx.closePath(); };
  P(0); ctx.fillStyle = ST_LIVER_D; ctx.fill(); P(10); ctx.fillStyle = ST_LIVER; ctx.fill();
  ell(30, -44, 70, 16, ST_LIVER_L, -0.12);
  line([[-10, -70], [20, 20]], ST_LIVER_D, 7);
  if (face) {
    const lk = (face.look || 0) * 6;
    for (const sd of [-1, 1]) { ell(40 + sd * 34 + lk, 4, 11, 14, C.ink); circle(44 + sd * 34 + lk, -1, 4, C.white); }
    if (face.mood === 'worried') { ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(40 + sd * 22, -24); ctx.lineTo(40 + sd * 46, -16); ctx.stroke(); } }
    ctx.beginPath(); ctx.moveTo(26, 34); ctx.quadraticCurveTo(40, face.mood === 'worried' ? 26 : 44, 54, 34); ctx.strokeStyle = C.mouth; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke();
  }
  ctx.restore();
}

/** steel coil spring standing from y0 (bottom) up to y1 (top), width w px (flat: ink rim, steel, light edge) */
export function stSpring(x, y0, y1, w = 120, coils = 6) {
  const P = []; const n = coils * 2;
  for (let i = 0; i <= n; i++) P.push([x + (i === 0 || i === n ? 0 : (i % 2 ? -1 : 1) * w / 2), lerp(y0, y1, i / n)]);
  line(P, C.ink, 22); line(P, ST_STEEL, 12);
  line([[x - w / 2 - 10, y0], [x + w / 2 + 10, y0]], C.ink, 16); line([[x - w / 2 - 10, y1], [x + w / 2 + 10, y1]], C.ink, 16);
}

/** suspect two: a liver with a face bouncing on a spring that stands on the floor at (x, floorY). ext 0..1 = spring extension
 *  (0 squashed, 1 stretched up), s scales it all. ~300 px wide, 190-380 px tall */
export function stSpringLiver(x, floorY, s = 1, { ext = 0.5, face = { look: 0 }, rot = 0 } = {}) {
  const top = floorY - lerp(70, 210, clamp(ext)) * s;
  stSpring(x, floorY, top, 110 * s, 5);
  stLiver(x + 10 * s, top - 62 * s, s, rot, face);
}

/** suspect three: the belly lining as a character: a wavy pale-pink sheet (like a little curtain) with folds, a shine and a
 *  face. ~260x330 px at s = 1, origin = centre. wob 0..1 ripples it (t = film time), hot 0..1 = red irritated blotches */
export function stLiningSheet(x, y, s = 1, { t = 0, wob = 0, hot = 0, mood = 'n' } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const wv = (yy, k) => Math.sin(yy * 0.03 + t * 6 + k) * (6 + 14 * clamp(wob));
  const P = (g) => { ctx.beginPath(); ctx.moveTo(-120 + g + wv(-165, 0), -165 + g);
    for (let px = -120; px <= 120; px += 20) ctx.lineTo(px, -165 + g + Math.sin(px * 0.05 + t * 3) * 6);
    for (let yy = -165; yy <= 165; yy += 15) ctx.lineTo(120 - g + wv(yy, 1), yy);
    for (let px = 120; px >= -120; px -= 20) ctx.lineTo(px, 165 - g + Math.sin(px * 0.06 + t * 4) * 10);
    for (let yy = 165; yy >= -165; yy -= 15) ctx.lineTo(-120 + g + wv(yy, 0), yy); ctx.closePath(); };
  P(0); ctx.fillStyle = C.pink; ctx.fill(); P(10); ctx.fillStyle = C.pinkLight; ctx.fill();
  for (const fx of [-60, 0, 60]) { const Q = []; for (let yy = -140; yy <= 140; yy += 14) Q.push([fx + wv(yy, fx) * 0.6, yy]); line(Q, C.pink, 8); }
  ell(-70, -110, 26, 12, '#FBD3DA', -0.4);
  const h = clamp(hot); if (h > 0) { ctx.save(); ctx.globalAlpha = h * 0.85; for (const [bx, by, r] of [[-70, 60, 34], [64, 100, 26], [80, -40, 22], [-40, -30, 18]]) ell(bx, by, r, r * 0.7, C.red); ctx.restore(); }
  for (const sd of [-1, 1]) { ell(sd * 34, -40, 11, 14, C.ink); circle(sd * 34 + 4, -45, 4, C.white); }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.beginPath();
  if (mood === 'ow') { ell(0, 4, 13, 16, C.mouth); } else { ctx.moveTo(-18, 0); ctx.quadraticCurveTo(0, 14, 18, 0); ctx.stroke(); }
  ctx.restore();
}

/** belly-lining close-up lens: the belly wall (muscle, top) lined by the smooth lining layer, a thin fluid gap, and gut loops
 *  below with their own shiny surface. rub 0..1 slides the two surfaces past each other (t = film time) with white friction
 *  ticks; irritate 0..1 = the lining goes red with jagged red zaps. r = lens radius, sc = pop-in */
export function stLiningLens(x, y, r, { rub = 0, irritate = 0, t = 0, sc = 1 } = {}) {
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(r / 300, r / 300); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    const rb = clamp(rub), ir = clamp(irritate), sh = Math.sin(t * 9) * 34 * rb;
    ctx.fillStyle = '#FFF1E0'; ctx.fillRect(-320, -320, 640, 640);
    // belly wall: muscle bands
    ctx.fillStyle = '#A8445A'; ctx.fillRect(-320, -320, 640, 250);
    for (let k = 0; k < 6; k++) line([[-320, -300 + k * 40], [320, -290 + k * 40]], '#C9566E', 12);
    // the lining (slides with the wall)
    ctx.save(); ctx.translate(sh, 0);
    rr(-360, -86, 720, 46, 20); ctx.fillStyle = C.pinkLight; ctx.fill();
    for (const sx of [-260, -100, 60, 220]) line([[sx, -74], [sx + 60, -74]], C.white, 7);
    if (ir > 0) { ctx.save(); ctx.globalAlpha = ir; rr(-360, -86, 720, 46, 20); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
      for (const sx of [-190, 20, 200]) for (const d of [-1, 1]) { const P = [[sx, -100], [sx + d * 16, -122], [sx - d * 6, -140], [sx + d * 14, -160]]; ctx.save(); ctx.globalAlpha = ir; line(P, C.ink, 16); line(P, C.yellow, 8); ctx.restore(); } }
    ctx.restore();
    // gut loops below (slide the other way)
    ctx.save(); ctx.translate(-sh, 0);
    for (let k = -3; k <= 3; k++) { const cx = k * 150; ell(cx, 120, 92, 110, C.pinkDark); ell(cx, 116, 82, 100, C.pink); ell(cx - 26, 52, 30, 12, C.pinkLight, -0.3); }
    rr(-360, -26, 720, 22, 11); ctx.fillStyle = '#FBD3DA'; ctx.fill();
    ctx.restore();
    // friction ticks in the gap
    if (rb > 0) { ctx.save(); ctx.globalAlpha = rb; for (let i = 0; i < 6; i++) { const px = -250 + i * 100 + Math.sin(t * 9 + i) * 20; line([[px - 22, -33], [px + 22, -33]], C.white, 6); } ctx.restore(); }
    ctx.restore();
  }, '#FFF1E0');
}

/** running-track strip (graphic): terracotta band with white lane lines, from x0 to x1, top at y, height h */
export function stTrack(x0, x1, y, h = 120) {
  rr(x0, y, x1 - x0, h, 18); ctx.fillStyle = ST_TRACK_D; ctx.fill(); rr(x0, y, x1 - x0, h - 12, 18); ctx.fillStyle = ST_TRACK; ctx.fill();
  for (let k = 1; k < 3; k++) line([[x0 + 16, y + k * (h - 12) / 3], [x1 - 16, y + k * (h - 12) / 3]], C.white, 5);
}

/** a swimmer seen side-on doing front crawl, flat: body a darker shape just under the surface line, red swim cap + ink goggles,
 *  one arm arcing over (t = film time). Origin = head centre (on the surface). ~360x200 px at s = 1. Swimmers glide: no bounce */
export function stSwimmer(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-300, 4, 290, 64, 32); ctx.fillStyle = ST_WATER_D; ctx.fill();
  const kick = Math.sin(t * 12) * 14; line([[-290, 36], [-350, 36 + kick]], ST_WATER_D, 40);
  const an = t * 6, ax = Math.cos(an) * 150 - 110, ay = -Math.abs(Math.sin(an)) * 120 + 10;
  line([[-90, 20], [ax, ay]], C.skinShade, 34); circle(ax, ay, 20, C.skinShade);
  circle(0, 0, 50, C.skin); ctx.beginPath(); ctx.arc(0, 0, 52, Math.PI * 0.95, Math.PI * 2.05); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill();
  rr(8, -2, 50, 20, 10); ctx.fillStyle = C.ink; ctx.fill(); circle(40, 8, 7, C.sky);
  const P = []; for (let px = -380; px <= 120; px += 20) P.push([px, 26 + Math.sin(px * 0.05 + t * 5) * 4]); line(P, C.white, 6);
  ctx.restore();
}

/** toothbrush (graphic): blue handle, white neck, a block of white/sky bristles pointing up at rot = 0. ~420x90 px at s = 1,
 *  origin = centre of the handle */
export function stToothbrush(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-210, -24, 300, 48, 24); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-210, -24, 300, 34, 24); ctx.fillStyle = C.shirt; ctx.fill();
  rr(80, -14, 140, 28, 12); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(80, -14, 140, 20, 12); ctx.fillStyle = C.white; ctx.fill();
  for (let i = 0; i < 6; i++) { rr(112 + i * 18, -70, 12, 58, 5); ctx.fillStyle = i % 2 ? C.sky : C.white; ctx.fill(); }
  ctx.restore();
}

/** tease tooth: the cartoon molar (toothX) with plaque along its gum line. plaque 0..1 grows a soft yellow film (blobs on the lower
 *  crown); cement 0..1 hardens it into a grey crusty band with dark speckles and crack lines; face as toothX. ~260x330 at s = 1 */
export function stPlaqueTooth(x, y, s = 1, { plaque = 0, cement = 0, face = 'smile', sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  toothX(x, y, s, { face: null, sc, t });
  const p = clamp(plaque), c = clamp(cement);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  if (p > 0) {
    ctx.save(); toothPath(); ctx.clip();
    const top = lerp(60, 0, p);
    const band = () => { ctx.beginPath(); ctx.moveTo(-130, 60); for (let px = -130; px <= 130; px += 10) ctx.lineTo(px, top + Math.sin(px * 0.09) * 10 + (Math.abs(px) > 80 ? -18 * p : 0)); ctx.lineTo(130, 60); ctx.closePath(); };
    band(); ctx.fillStyle = c > 0 ? mixHex(ST_PLAQUE, ST_CEMENT, c) : ST_PLAQUE; ctx.fill();
    ctx.save(); ctx.translate(0, 10); band(); ctx.fillStyle = c > 0 ? mixHex(ST_PLAQUE_D, ST_CEMENT_D, c) : ST_PLAQUE_D; ctx.fill(); ctx.restore();
    if (c > 0) { ctx.save(); ctx.globalAlpha = c;
      for (let i = 0; i < 16; i++) circle(-110 + rnd(i + 3) * 220, top + 8 + rnd(i + 9) * 40, 4 + rnd(i) * 4, ST_CEMENT_D);
      line([[-70, top + 14], [-62, top + 26], [-68, top + 38]], ST_CEMENT_D, 5); line([[74, top + 12], [82, top + 24], [76, top + 40]], ST_CEMENT_D, 5); ctx.restore(); }
    ctx.restore();
  }
  toothFace(face);
  ctx.restore();
}

/** next-episode badge for the end card: white disc, ink ring, the plaque tooth with its grey cement band. ~300 px at s = 1 */
export function stToothBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  stPlaqueTooth(0, 6, 0.62, { plaque: 1, cement: 1, face: 'wow', t });
  ctx.restore();
}


// ═════════════════════════ BRUSHING SET (2026-11-25 "skip brushing for a week", prefix th) ═════════════════════════
// Bathroom mirror set (tiles, doorway, sink counter, mirror frame), a cartoon dog (yawns: the next-episode tease), the
// dusty toothbrush cup, the hero's wide-open mouth (man/heroHead mouth: 'wide'), a front-view open-mouth macro with plaque
// film / fuzz / tartar / inflamed gums (schematic, no gore), stink lines, a half check, the dog end-card badge.
const TH_DOG = '#C8734A', TH_DOG_D = '#9A5333', TH_DOG_L = '#F7F4EE', TH_HALL = '#B4C0CB', TH_HALL_D = '#9AA8B5', TH_TILE = '#DCEFF7',
  TH_THROAT = '#4E1E1E', TH_TOOTH_S = '#EEEAE2', TH_STINK = '#8ED19A', TH_STINK_D = '#5BAE6A', TH_DUST = '#A7AEB8', TH_GLASS = '#DCEFF7', TH_GLASS_D = '#9DCBE0';

/** head-local wide-open mouth (called by head() for mouth: 'wide'): dark oval, upper + lower teeth, pink tongue. o.plaque tints the teeth */
function thWideMouth(o) {
  ctx.save();
  ell(0, 88, 44, 50, C.mouth);
  ctx.beginPath(); ctx.ellipse(0, 88, 40, 46, 0, 0, TAU); ctx.clip();
  ell(0, 122, 32, 22, C.pink); ell(-8, 116, 10, 5, C.pinkLight);
  rr(-40, 40, 80, 22, 6); ctx.fillStyle = C.white; ctx.fill();
  rr(-40, 116, 80, 22, 6); ctx.fill();
  for (const tx of [-14, 0, 14]) { line([[tx, 46], [tx, 60]], C.gumEdge, 2.5); line([[tx, 122], [tx, 134]], C.gumEdge, 2.5); }
  if (o.plaque > 0) { ctx.globalAlpha = 0.6 * clamp(o.plaque); rr(-40, 40, 80, 22, 6); ctx.fillStyle = ST_PLAQUE; ctx.fill(); rr(-40, 116, 80, 22, 6); ctx.fill(); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.beginPath(); ctx.ellipse(0, 88, 44, 50, 0, 0, TAU); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 7; ctx.stroke();
}

/** the mirror set's back wall: pale-blue tiles with white grout, filled past the edges (camera zoom) */
export function thTiles() {
  ctx.fillStyle = TH_TILE; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.strokeStyle = C.white; ctx.lineWidth = 8;
  for (let y = -300; y < H + 300; y += 140) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  for (let x = -300; x < W + 300; x += 140) { ctx.beginPath(); ctx.moveTo(x, -300); ctx.lineTo(x, H + 300); ctx.stroke(); }
}

/** open doorway into a grey-blue hallway (white frame, floor strip). x0, y0 = top-left of the opening, w x h px */
export function thDoorway(x0, y0, w, h) {
  rr(x0 - 26, y0 - 26, w + 52, h + 60, 10); ctx.fillStyle = C.white; ctx.fill();
  rr(x0 - 26, y0 - 26, 14, h + 60, 6); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.fillStyle = TH_HALL; ctx.fillRect(x0, y0, w, h);
  ctx.fillStyle = TH_HALL_D; ctx.fillRect(x0, y0, w * 0.22, h);
  ctx.fillStyle = C.floor; ctx.fillRect(x0, y0 + h * 0.78, w, h * 0.22);
}

/** cartoon dog sitting, facing us (tan, dark floppy ears, cream muzzle + belly, wagging tail). Origin = chest centre,
 *  ~300x420 px at s = 1 (head top ≈ -190, paws ≈ +225). yawn 0..1 opens a tall yawn (eyes shut from 0.4), t = film time
 *  (tail wag), look -1..1 eyes, sc = pop-in */
export function thDog(x, y, s = 1, { yawn = 0, t = 0, look = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const yw = clamp(yawn);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const wag = Math.sin(t * 7) * 0.35;
  ctx.save(); ctx.translate(80, 170); ctx.rotate(-0.6 + wag); line([[0, 0], [70, -40], [110, -110]], TH_DOG_D, 30); line([[0, 0], [70, -40], [110, -110]], TH_DOG, 20); ctx.restore();
  ell(0, 90, 118, 140, TH_DOG_D); ell(-4, 86, 112, 136, TH_DOG);
  ell(0, 110, 62, 96, TH_DOG_L);
  for (const sd of [-1, 1]) { rr(sd * 48 - 22, 120, 44, 96, 20); ctx.fillStyle = TH_DOG; ctx.fill(); ell(sd * 48, 218, 34, 18, TH_DOG_L); }
  ctx.save(); ctx.translate(0, -84 - yw * 8); ctx.rotate(-0.08 * yw);
  circle(0, -10, 100, TH_DOG); ell(-30, -60, 30, 14, '#D98C63', -0.4);
  for (const sd of [-1, 1]) { ell(sd * 98, 14, 32, 82, TH_DOG_D, -sd * 0.16); ell(sd * 92, 30, 16, 50, '#B5653F', -sd * 0.16); }   // floppy ears hang down the sides
  ell(0, 34, 58, 44 + yw * 26, TH_DOG_L);
  if (yw > 0.05) { ell(0, 52 + yw * 10, 26 * yw + 4, 40 * yw, C.mouth); ell(0, 70 + yw * 22, 16 * yw, 9 * yw, C.pink); }
  else { ctx.beginPath(); ctx.moveTo(-22, 50); ctx.quadraticCurveTo(-10, 62, 0, 48); ctx.quadraticCurveTo(10, 62, 22, 50); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
  ell(0, 16, 20, 14, C.ink); ell(-6, 11, 6, 3.5, C.white + 'AA');
  if (yw > 0.4) { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 38, -24, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); } }
  else for (const sd of [-1, 1]) { ell(sd * 38 + look * 5, -26, 11, 13, C.ink); circle(sd * 38 + 4 + look * 5, -31, 4, C.white); }
  ctx.restore();
  ctx.restore();
}

/** bathroom counter in front (cream top face + darker front) with a sink basin at basinX. y = top edge. Fills past the frame */
export function thCounter(y, basinX = 560) {
  ctx.fillStyle = C.gumEdge; ctx.fillRect(-300, y, W + 600, H + 300 - y);
  ctx.fillStyle = C.gum; ctx.fillRect(-300, y, W + 600, 64);
  ell(basinX, y + 34, 190, 22, C.gumEdge); ell(basinX, y + 30, 176, 16, TH_HALL);
  ctx.fillStyle = C.white; ctx.fillRect(-300, y, W + 600, 10);
}

/** toothbrush cup on the counter (bottom centre at x, y): pale glass cup, a toothbrush standing in it. dust 0..1 = grey
 *  dust specks on the bristles + handle, web 0..1 = a tiny cobweb between the bristles and the rim, shine 0..1 = clean
 *  white sparkle, puff 0..1 = a dust puff blowing off (one-shot), t = film time. ~150x330 px at s = 1 */
export function thBrushCup(x, y, s = 1, { dust = 0, web = 0, shine = 0, puff = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  ctx.save(); ctx.translate(-14, -150); ctx.rotate(-Math.PI / 2 + 0.22); stToothbrush(0, 0, 0.5); ctx.restore();
  const hx = -14 + Math.cos(-Math.PI / 2 + 0.22) * 82, hy = -150 + Math.sin(-Math.PI / 2 + 0.22) * 82;   // bristle block centre
  if (dust > 0) { ctx.save(); ctx.globalAlpha = clamp(dust);
    for (let i = 0; i < 14; i++) circle(hx - 22 + rnd(i + 2) * 44 - 12, hy - 20 + rnd(i + 5) * 58, 3 + rnd(i + 8) * 3.5, TH_DUST);
    for (let i = 0; i < 6; i++) circle(-24 + rnd(i + 20) * 20, -90 + rnd(i + 30) * 50, 3, TH_DUST);
    ctx.restore(); }
  if (web > 0) { ctx.save(); ctx.globalAlpha = 0.9 * clamp(web); ctx.strokeStyle = ST_CEMENT_D; ctx.lineWidth = 3.5;
    const ax = hx - 40, ay = hy + 10, bx = 56, by = -128;
    for (const k of [0, 0.33, 0.66, 1]) { ctx.beginPath(); ctx.moveTo(ax + 18, ay + 6); ctx.lineTo(lerp(ax, bx, k) + 10, lerp(ay + 60, by, k) + 10); ctx.stroke(); }
    for (const r of [0.4, 0.7]) { ctx.beginPath(); for (const k of [0, 0.33, 0.66, 1]) { const px = lerp(ax + 18, lerp(ax, bx, k) + 10, r), py = lerp(ay + 6, lerp(ay + 60, by, k) + 10, r); k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.stroke(); }
    ctx.restore(); }
  if (puff > 0 && puff < 1) { ctx.save(); ctx.globalAlpha = 0.8 * (1 - puff); for (let i = 0; i < 5; i++) { const an = -2.4 + i * 0.45, d = 30 + 70 * puff; circle(hx + Math.cos(an) * d, hy + Math.sin(an) * d, 12 + 10 * puff, TH_DUST); } ctx.restore(); }
  if (shine > 0) { ctx.save(); ctx.globalAlpha = clamp(shine); for (const [dx, dy, r] of [[34, -30, 20], [-40, 10, 14], [10, 46, 11]]) { const k = r * (0.8 + 0.2 * Math.sin(t * 9 + dx)); ctx.beginPath(); ctx.moveTo(hx + dx, hy + dy - k); ctx.quadraticCurveTo(hx + dx, hy + dy, hx + dx + k, hy + dy); ctx.quadraticCurveTo(hx + dx, hy + dy, hx + dx, hy + dy + k); ctx.quadraticCurveTo(hx + dx, hy + dy, hx + dx - k, hy + dy); ctx.quadraticCurveTo(hx + dx, hy + dy, hx + dx, hy + dy - k); ctx.fillStyle = C.white; ctx.fill(); } ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-62, -140); ctx.lineTo(62, -140); ctx.lineTo(52, -6); ctx.quadraticCurveTo(50, 0, 42, 0); ctx.lineTo(-42, 0); ctx.quadraticCurveTo(-50, 0, -52, -6); ctx.closePath();
  ctx.fillStyle = TH_GLASS; ctx.globalAlpha = 0.92; ctx.fill(); ctx.globalAlpha = 1;
  ctx.beginPath(); ctx.moveTo(30, -140); ctx.lineTo(62, -140); ctx.lineTo(52, -6); ctx.lineTo(24, -2); ctx.closePath(); ctx.fillStyle = TH_GLASS_D; ctx.fill();
  rr(-66, -148, 132, 14, 7); ctx.fillStyle = TH_GLASS_D; ctx.fill();
  rr(-40, -120, 12, 90, 6); ctx.fillStyle = C.white; ctx.globalAlpha = 0.7; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}

/** steel mirror frame (graphic edge) round x0..x1, y0..y1, with two soft white glints on the glass top-right */
export function thMirrorFrame(x0, y0, x1, y1) {
  ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = C.white;
  for (const [o, w] of [[0, 46], [70, 20]]) { ctx.beginPath(); ctx.moveTo(x1 - 260 + o, y0); ctx.lineTo(x1 - 260 + o + w, y0); ctx.lineTo(x1, y0 + 260 - o - w); ctx.lineTo(x1, y0 + 260 - o); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  rr(x0, y0, x1 - x0, y1 - y0, 30); ctx.lineWidth = 34; ctx.strokeStyle = STEEL_D; ctx.stroke();
  rr(x0 - 4, y0 - 4, x1 - x0 + 8, y1 - y0 + 8, 32); ctx.lineWidth = 16; ctx.strokeStyle = STEEL; ctx.stroke();
}

/** open mouth macro, front view (schematic, no gore): pink lips, dark mouth, 6 upper + 6 lower teeth in pink gums, tongue.
 *  o = { film 0..1 (sticky yellow plaque coat), fuzz 0..1 (fuzzy hairs on the coat), germs n (how many bacteria sit on the
 *  teeth, fractional = popping in), cement 0..1 (grey tartar band at the gum line), inflame 0..1 (gums go red + puffy),
 *  bleed 0..1 (two small red drops at the gum edge), shine 0..1 (clean sparkles), ring 0..1 (yellow ring on the upper gum),
 *  t, sc }. ~900x660 px at s = 1, origin = centre */
const TH_TX = [-275, -165, -55, 55, 165, 275];
export function thMouthMacro(x, y, s = 1, o = {}) {
  const sc = o.sc ?? 1; if (sc <= 0) return;
  const t = o.t || 0, film = clamp(o.film || 0), fuzz = clamp(o.fuzz || 0), cem = clamp(o.cement || 0), inf = clamp(o.inflame || 0);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ell(0, 6, 452, 334, C.pinkDark); ell(0, 0, 440, 322, C.pink); ell(-150, -270, 90, 16, C.pinkLight, -0.12);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, 392, 270, 0, 0, TAU); ctx.clip();
  ctx.fillStyle = C.mouth; ctx.fillRect(-400, -280, 800, 560);
  ell(0, 10, 150, 90, TH_THROAT);
  ell(0, 190, 320, 150, C.pinkDark); ell(0, 178, 300, 140, C.pink); line([[0, 80], [0, 160]], C.pinkDark, 8); ell(-110, 120, 50, 16, C.pinkLight, -0.2);
  const gumCol = mixHex(C.pink, C.red, 0.7 * inf), gumDark = mixHex(C.pinkDark, '#A81E2D', 0.7 * inf), sw = inf * 16;
  for (const up of [1, -1]) {                    // up = 1: upper row (gum on top), -1: lower row
    const g = up * -175, tip = up * -40;          // gum line y, tooth tip y
    TH_TX.forEach((cx, i) => {
      const top = Math.min(g, tip), h = Math.abs(g - tip) + 20;
      const path = () => rr(cx - 50, up > 0 ? g - 20 : tip, 100, h, up > 0 ? [0, 0, 36, 36] : [36, 36, 0, 0]);
      path(); ctx.fillStyle = C.white; ctx.fill();
      rr(cx + 24, top - (up > 0 ? 20 : 0), 26, h, up > 0 ? [0, 0, 30, 0] : [0, 30, 0, 0]); ctx.fillStyle = TH_TOOTH_S; ctx.fill();
      if (film > 0) {
        ctx.save(); path(); ctx.clip();
        ctx.globalAlpha = 0.5 * film; ctx.fillStyle = ST_PLAQUE; ctx.fillRect(cx - 60, top - 30, 120, h + 40);
        ctx.globalAlpha = 0.9 * film; ctx.beginPath(); const gy = g, d = up * 60 * film;
        ctx.moveTo(cx - 60, gy); for (let k = 0; k <= 6; k++) ctx.lineTo(cx - 50 + k * 100 / 6, gy - d - up * Math.sin(k * 1.7 + i) * 8 * film); ctx.lineTo(cx + 60, gy); ctx.closePath(); ctx.fillStyle = ST_PLAQUE_D; ctx.fill();
        ctx.restore();
      }
      if (fuzz > 0) { ctx.save(); ctx.globalAlpha = fuzz; for (let k = 0; k < 7; k++) { const fx = cx - 44 + k * 14, fy = g - up * (30 + rnd(i * 7 + k) * 40), wv = Math.sin(t * 9 + k + i) * 4; line([[fx, fy], [fx + wv - 4, fy - up * 16]], ST_PLAQUE_D, 4); } ctx.restore(); }
      if (cem > 0) { ctx.save(); path(); ctx.clip(); ctx.globalAlpha = cem; ctx.fillStyle = ST_CEMENT; ctx.fillRect(cx - 60, up > 0 ? g - 22 : g - 36 + 22 - 14, 120, 58);
        for (let k = 0; k < 4; k++) circle(cx - 30 + rnd(i * 5 + k) * 60, g - up * (rnd(i * 3 + k) * 26) , 4, ST_CEMENT_D); ctx.restore(); }
    });
    // gum band + papillae between the teeth (swell with inflammation): all dark shapes first, then the light ones (no inner seams)
    for (const [col, dy] of [[gumDark, 6], [gumCol, 0]]) {
      ctx.fillStyle = col;
      if (up > 0) ctx.fillRect(-420, -300, 840, g + sw * 0.4 + dy + 300); else ctx.fillRect(-420, g - dy, 840, 300 - g + dy);
      for (let k = -1; k < TH_TX.length; k++) { const px = k < 0 ? -330 : TH_TX[k] + 55, r = 26 + sw * 0.9; ell(px, g + up * (2 + sw * 0.6) + up * dy, r + (dy ? 4 : 0), 30 + sw * 1.4, col); }
      TH_TX.forEach((cx) => ell(cx, g + up * (2 + sw * 0.3) + up * dy, 46 + sw * 0.3, 10 + sw * 0.5, col));
    }
    if (inf > 0.2) { ctx.save(); ctx.globalAlpha = clamp((inf - 0.2) / 0.5) * 0.9; for (const cx of TH_TX) ell(cx - 14, g - up * (26 - sw * 0.2), 18, 6, '#F2A0A8', 0); ctx.restore(); }
  }
  const n = o.germs || 0;
  const GP = [[-165, -120, 0.3], [55, -100, -0.2], [275, -110, 0.15], [-275, 100, -0.3], [-55, 110, 0.2], [165, 95, -0.1], [-55, -115, 0.4], [165, -95, -0.4]];
  for (let k = 0; k < Math.min(GP.length, Math.ceil(n)); k++) bacterium(GP[k][0], GP[k][1] + Math.sin(t * 5 + k) * 3, 0.42, GP[k][2], t + k, clamp(n - k));
  if (o.bleed > 0) for (const [bx, by] of [[0, -112], [220, 128]]) drop(bx, by, 0.36 * clamp(o.bleed), 0, 1, [RED_D, C.red]);
  if (o.shine > 0) { ctx.save(); ctx.globalAlpha = clamp(o.shine); for (const [sx2, sy2, r] of [[-165, -110, 24], [165, -100, 18], [-55, 90, 16], [275, 100, 20]]) { const k = r * (0.8 + 0.25 * Math.sin(t * 8 + sx2)); thSparkle(sx2, sy2, k); } ctx.restore(); }
  ctx.restore();
  if (o.ring > 0) hiRing(0, -205, 360, 70, o.ring);
  ctx.restore();
}

/** four-point white sparkle star of radius r */
export function thSparkle(x, y, r, col = C.white) {
  if (r <= 0) return;
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.quadraticCurveTo(x, y, x + r, y); ctx.quadraticCurveTo(x, y, x, y + r); ctx.quadraticCurveTo(x, y, x - r, y); ctx.quadraticCurveTo(x, y, x, y - r);
  ctx.fillStyle = col; ctx.fill();
}

/** stink lines: three wavy pale-green ribbons rising from (x, y), leaning toward dir (-1 left, 1 right). a = alpha, t = film time */
export function thStink(x, y, s = 1, a = 1, t = 0, dir = -1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  for (const k of [-1, 0, 1]) {
    const P = []; for (let i = 0; i <= 14; i++) { const u = i / 14; P.push([k * 40 + dir * u * 120 + Math.sin(u * 9 - t * 8 + k) * 16, -u * 220 * clamp(a * 1.5)]); }
    line(P, TH_STINK_D, 22); line(P, TH_STINK, 12);
  }
  ctx.restore();
}

/** half check: ink ring, disc half green (left) half white, white/ink tick. "partly right". ~120 px at s = 1, sc = pop-in */
export function thHalfCheck(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 60, C.ink); circle(0, 0, 50, C.white);
  ctx.beginPath(); ctx.moveTo(0, -50); ctx.arc(0, 0, 50, -Math.PI / 2, Math.PI / 2, true); ctx.closePath(); ctx.fillStyle = GLASS_G; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(-60, -60, 60, 120); ctx.clip(); line([[-24, 2], [-6, 22], [26, -18]], C.white, 14); ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(0, -60, 60, 120); ctx.clip(); line([[-24, 2], [-6, 22], [26, -18]], GLASS_G, 14); ctx.restore();
  ctx.restore();
}

/** next-episode end-card badge: white disc, ink ring, the dog's head mid-yawn. ~300 px at s = 1 */
export function thDogBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip(); thDog(0, 110, 0.95, { yawn: 1, t }); ctx.restore();
  ctx.restore();
}

// ═════════════════════════ YAWN SET (2026-11-25 "contagious yawn") ═════════════════════════
// yw* = the yawn video's props: a home room with a "9/day" wall tally, a lying dog that can yawn (+ a small dog-head icon for
// counts), a friendly schematic ultrasound monitor with a yawning baby, kid icons that yawn, a reading phone, heartburn tease.
const YW_FUR = '#D9A066', YW_FUR_D = '#B9824C', YW_BED = '#9DCBE0', YW_BED_D = '#7FB3CC', YW_SCAN = '#2B3A55', YW_SCAN_L = '#3E5070';
const ywK = (t) => clamp(t);

/** home room for the yawn story: wall, window (top right), framed picture (top left), floor from floorY, a small sticky note
 *  "9/day" on the wall at (tx, ty) (the adult yawn average: rewatch detail). tally = 0 hides it */
export function ywRoom(floorY = 1120, { tally = 1, tx = 960, ty = 600 } = {}) {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floorY, W + 600, H);
  ctx.fillStyle = C.gumEdge; ctx.fillRect(-300, floorY - 14, W + 600, 14);
  rr(640, 170, 330, 300, 22); ctx.fillStyle = C.white; ctx.fill();
  rr(660, 190, 290, 260, 12); ctx.fillStyle = C.sky; ctx.fill();
  ell(740, 280, 60, 26, C.white); ell(785, 266, 44, 30, C.white);
  ctx.fillStyle = C.white; ctx.fillRect(798, 190, 12, 260); ctx.fillRect(660, 314, 290, 12);
  if (tally > 0) {
    ctx.save(); ctx.translate(tx, ty); ctx.rotate(0.06); ctx.globalAlpha = clamp(tally);
    rr(-66, -48, 132, 96, 8); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-66, -52, 132, 96, 8); ctx.fillStyle = '#FFF1B8'; ctx.fill();
    ctx.fillStyle = C.ink; ctx.font = '900 36px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('9/day', 0, -18);
    for (let k = 0; k < 4; k++) line([[-40 + k * 14, 14], [-40 + k * 14, 34]], C.ink, 4); line([[-46, 30], [6, 16]], C.ink, 4);
    for (let k = 0; k < 4; k++) line([[20 + k * 12, 14], [20 + k * 12, 34]], C.ink, 4);
    ctx.restore();
  }
}

/** dog lying on a cushion (side view, facing left). Origin = cushion centre on the floor; ~420x260 px at s = 1.
 *  yawn 0..1 = head tips up, eyes shut, jaw opens wide; t = film time (slow breathing); sc = pop-in */
export function ywDog(x, y, s = 1, { yawn = 0, t = 0, sc = 1, bed = true } = {}) {
  if (sc <= 0) return;
  const yw = ywK(yawn), br = Math.sin(t * 2.2) * 3;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (bed) { ell(0, -18, 220, 46, YW_BED_D); ell(0, -26, 206, 38, YW_BED); ell(-60, -40, 70, 10, C.white + '88'); }
  line([[118, -70], [170, -96], [200, -78]], YW_FUR_D, 26);                       // tail
  ell(10, -82 - br, 128, 58 + br, YW_FUR);                                         // body
  ell(84, -80, 60, 50, YW_FUR_D); ell(80, -86, 52, 42, YW_FUR);                    // haunch
  ell(-10, -52, 80, 22, C.gum);                                                    // belly
  for (const dx of [-150, -110]) { rr(dx - 46, -46, 96, 30, 15); ctx.fillStyle = dx < -120 ? YW_FUR : YW_FUR_D; ctx.fill(); ell(dx - 44, -31, 20, 15, C.gum); }   // front paws
  ell(-30, -118 - br, 44, 12, '#E8BC86', -0.1);                                    // back highlight
  // head (pivot at the neck, tips up with the yawn)
  ctx.save(); ctx.translate(-100, -112); ctx.rotate(-0.35 * yw);
  ell(16, 2, 46, 44, YW_FUR);
  circle(-30, -8, 54, YW_FUR);
  ell(-62, -56, 18, 12, '#E8BC86', -0.4);
  // snout: upper part, lower jaw drops open
  const jaw = 0.75 * yw;
  if (yw > 0.05) {
    ctx.beginPath(); ctx.moveTo(-50, 16); ctx.lineTo(-118, 16); ctx.quadraticCurveTo(-110, 20 + 70 * Math.sin(jaw), -56 - 62 * Math.cos(jaw), 24 + 62 * Math.sin(jaw)); ctx.closePath(); ctx.fillStyle = C.mouth; ctx.fill();
    ctx.save(); ctx.globalAlpha = clamp(yw * 2); ell(-82, 22 + 34 * Math.sin(jaw), 20, 9, C.pink, jaw * 0.9); ctx.restore();
  }
  ctx.save(); ctx.translate(-50, 20); ctx.rotate(jaw);
  rr(-72, 0, 74, 22, 11); ctx.fillStyle = C.gum; ctx.fill();
  ctx.restore();
  rr(-126, -12, 82, 34, 16); ctx.fillStyle = C.gum; ctx.fill();                     // upper snout
  ell(-124, -4, 13, 10, C.ink); ell(-128, -8, 4, 3, C.white);                         // nose
  ell(4, -6, 26, 52, YW_FUR_D, 0.35);                                                // floppy ear
  if (yw > 0.4) { ctx.beginPath(); ctx.arc(-42, -24, 11, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
  else { ell(-42, -24, 9, 11, C.ink); circle(-39, -28, 3.5, C.white); }
  ctx.restore();
  ctx.restore();
}

/** small dog-head icon (front view) for counts. yawn 0..1 = eyes shut + mouth wide; dim 0..1 greys it back. ~150 px at s = 1 */
export function ywDogHead(x, y, s = 1, { yawn = 0, dim = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  const yw = ywK(yawn);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.globalAlpha = 1 - 0.6 * clamp(dim);
  ell(-58, -4, 24, 44, YW_FUR_D, 0.3); ell(58, -4, 24, 44, YW_FUR_D, -0.3);
  circle(0, 0, 58, YW_FUR); ell(-20, -34, 16, 8, '#E8BC86', -0.4);
  ell(0, 26, 34, 26 + 10 * yw, C.gum);
  if (yw > 0.4) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22, -12, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = 'round'; ctx.stroke(); }
  else for (const sd of [-1, 1]) { ell(sd * 22, -10, 7, 9, C.ink); circle(sd * 22 + 2, -13, 2.5, C.white); }
  ell(0, 14, 11, 8, C.ink);
  if (yw > 0.05) { ell(0, 38, 14 * yw + 4, 18 * yw + 2, C.mouth); ell(0, 46 + 4 * yw, 8 * yw, 5 * yw, C.pink); }
  else { ctx.beginPath(); ctx.moveTo(-12, 34); ctx.quadraticCurveTo(0, 42, 12, 34); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); }
  ctx.restore();
}

/** friendly schematic ultrasound baby (pale, curled, big head) in local units; yawn 0..1 opens its mouth. ~260x220 at s = 1 */
function ywFetus(yawn = 0, wig = 0) {
  const F = C.gum, FD = C.gumEdge;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ell(40, 40, 88, 66, FD); ell(36, 34, 82, 60, F);                                  // curled body
  line([[90, 70], [120, 96], [80, 104]], F, 30);                                    // knee + foot
  circle(-58, -18, 82, FD); circle(-62, -24, 78, F);                                // head
  ell(-90, -62, 22, 12, C.white, -0.5);
  line([[10, 30], [-12 + wig * 3, 62], [-34, 70]], FD, 22); circle(-36 + wig * 3, 70, 13, FD);   // little arm curled in front
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(-74 + sd * 26, -30, 10, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.watch; ctx.lineWidth = 6; ctx.stroke(); }
  const y = ywK(yawn);
  if (y > 0.05) { ell(-74, 14, 12 + 6 * y, 6 + 18 * y, C.watch); }
  else { ctx.beginPath(); ctx.moveTo(-84, 12); ctx.quadraticCurveTo(-74, 18, -64, 12); ctx.strokeStyle = C.watch; ctx.lineWidth = 5; ctx.stroke(); }
}

/** ultrasound monitor (graphic, schematic): dark frame, navy screen with a fan-shaped scan and a cartoon baby yawning,
 *  "24 WKS" corner label (rewatch detail). Origin = screen centre; screen ~400x300 at s = 1. stand = pole + wheels down to floorY.
 *  yawn 0..1, t = scene clock (scan sweep + tiny wiggle, periodic), sc = pop-in */
export function ywUltrasound(x, y, s = 1, { yawn = 1, t = 0, sc = 1, stand = null, label = true } = {}) {
  if (sc <= 0) return;
  if (stand != null) {
    rr(x - 14, y + 150 * s, 28, stand - y - 150 * s - 20, 10); ctx.fillStyle = C.watch; ctx.fill();
    rr(x - 110, stand - 30, 220, 26, 13); ctx.fill(); for (const sd of [-1, 1]) circle(x + sd * 96, stand - 6, 14, C.ink);
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-230, -180, 460, 360, 34); ctx.fillStyle = C.watch; ctx.fill();
  rr(-206, -156, 412, 312, 18); ctx.fillStyle = C.navy; ctx.fill();
  ctx.save(); rr(-206, -156, 412, 312, 18); ctx.clip();
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.arc(0, -150, 300, Math.PI * 0.27, Math.PI * 0.73); ctx.closePath(); ctx.fillStyle = YW_SCAN; ctx.fill();
  ctx.beginPath(); ctx.moveTo(0, -150); ctx.arc(0, -150, 270, Math.PI * 0.3, Math.PI * 0.7); ctx.closePath(); ctx.fillStyle = YW_SCAN_L; ctx.fill();
  const sw = Math.PI * (0.3 + 0.4 * (0.5 - 0.5 * Math.cos(t * 2.4)));
  ctx.save(); ctx.globalAlpha = 0.35; line([[0, -150], [Math.cos(sw) * 270, -150 + Math.sin(sw) * 270]], C.cyan, 6); ctx.restore();
  ctx.save(); ctx.translate(6, 14); ctx.scale(0.78, 0.78); ywFetus(yawn, Math.sin(t * 3)); ctx.restore();
  ctx.restore();
  if (label) {
    ctx.fillStyle = C.cyan; ctx.font = '900 30px Inter'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('24 WKS', -188, -128);
    circle(176, -128, 9, C.red);
  }
  ctx.restore();
}

/** kid / toddler icon (ageIcon) that can yawn: yawn 0..1 shuts the eyes and opens a tall mouth. Same origin + options as
 *  ageIcon (kid: true). yawn draws over the face, so it follows s and sc exactly */
export function ywKid(x, y, s = 1, { yawn = 0, sc = 1, shirt = null, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ageIcon(x, y, s, { kid: true, sc, shirt, t });
  const yw = ywK(yawn); if (yw <= 0) return;
  const hy = -440, hr = 108;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  for (const sd of [-1, 1]) ell(sd * hr * 0.38, hy + 2, 16, 19, C.skin);
  ell(0, hy + hr * 0.54, 34, 18, C.skin);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * hr * 0.38, hy - 2, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); }
  ell(0, hy + hr * 0.58, 12 + 8 * yw, 8 + 22 * yw, C.mouth); ell(0, hy + hr * 0.58 + 14 * yw, 8 * yw, 5 * yw, C.pink);
  ctx.restore();
}

/** reading phone (screen to camera): ink body, white screen with grey text lines and the word "yawn" a few times;
 *  hi 0..1 lights those words yellow. ~300x560 px at s = 1, origin = centre */
export function ywPhone(x, y, s = 1, { hi = 0, rot = 0, sc = 1, scroll = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-150, -280, 300, 560, 44); ctx.fillStyle = C.ink; ctx.fill();
  rr(-130, -250, 260, 500, 26); ctx.fillStyle = C.white; ctx.fill();
  rr(-34, -268, 68, 10, 5); ctx.fillStyle = '#3A3A42'; ctx.fill();
  ctx.save(); rr(-130, -250, 260, 500, 26); ctx.clip();
  const ROWS = [[0, 0.9], [1, 0.7], [2, 0.85], [3, 0.6], [4, 0.9], [5, 0.75], [6, 0.8], [7, 0.55], [8, 0.9], [9, 0.7], [10, 0.8]];
  const WORDS = { 1: 0.7, 4: 0.15, 6: 0.55, 9: 0.2 };
  ctx.font = '900 34px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  for (const [r, wf] of ROWS) {
    const ry = -210 + r * 44 - scroll;
    rr(-108, ry - 8, 216 * wf, 16, 8); ctx.fillStyle = C.gumEdge; ctx.fill();
    if (WORDS[r] != null) {
      const wx = -108 + 216 * WORDS[r] * wf - 10, ww = 82;
      if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); rr(wx - 6, ry - 22, ww + 12, 44, 10); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
      else { rr(wx - 4, ry - 20, ww + 8, 40, 8); ctx.fillStyle = C.white; ctx.fill(); }
      ctx.fillStyle = C.ink; ctx.fillText('yawn', wx, ry + 2);
    }
  }
  ctx.restore();
  ctx.restore();
}

/** heartburn (next-episode tease): pink stomach with a worried face, the food pipe up from it, yellow acid sloshing in the stomach
 *  and climbing the pipe (acid 0..1), a flame at the top of the acid (flame 0..1, red/yellow). Origin = stomach centre; ~ 330x620 at s = 1 */
export function ywHeartburn(x, y, s = 1, { acid = 0, flame = 0, t = 0, sc = 1, face = 'n' } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const top = -440, px = -30, py0 = -110;
  line([[px, py0 + 10], [px, top]], C.pinkDark, 74); line([[px, py0 + 10], [px, top]], C.pink, 58); line([[px - 14, py0 - 20], [px - 14, top + 20]], C.pinkLight, 12);
  stomach(0, 0, 1);
  const a = clamp(acid), ay = lerp(py0 + 20, top + 50, a);
  ctx.save(); ctx.beginPath(); ctx.rect(-200, 40, 400, 200); ctx.clip(); stomachPath(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 44; ctx.stroke(); ctx.restore();   // acid pool in the bottom
  if (a > 0) { line([[px, py0 + 10], [px, ay]], C.yellow, 30); circle(px + Math.sin(t * 9) * 4, ay, 15, C.yellow); }
  for (let i = 0; i < 3; i++) { const ph = (t * 1.3 + i / 3) % 1; ctx.save(); ctx.globalAlpha = 0.8 * (1 - ph); ctx.beginPath(); ctx.arc(px, py0 + 10 - ph * (py0 + 10 - ay) * a, 6, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  const f = clamp(flame);
  if (f > 0) {
    const fy = Math.min(ay, py0 - 40), fl = (k, w, h, col) => { ctx.beginPath(); ctx.moveTo(px - w, fy); ctx.quadraticCurveTo(px - w * 1.1, fy - h * 0.5, px + Math.sin(t * 11 + k) * 8, fy - h); ctx.quadraticCurveTo(px + w * 1.1, fy - h * 0.5, px + w, fy); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    ctx.save(); ctx.translate(px, fy); ctx.scale(f, f); ctx.translate(-px, -fy);
    fl(0, 46, 150, C.red); fl(1, 30, 100, C.yellow); ctx.restore();
  }
  // face on the stomach
  const FX = -96, FY = 6;   // face on the stomach's big curve (left side)
  for (const sd of [-1, 1]) {
    if (face === 'wow') { ell(FX + sd * 20, FY, 9, 12, C.ink); circle(FX + sd * 20 + 3, FY - 4, 3.5, C.white); }
    else { ell(FX + sd * 18, FY + 2, 7, 9, C.ink); circle(FX + sd * 18 + 3, FY - 1, 3, C.white); }
  }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.beginPath();
  if (face === 'wow') { ctx.ellipse(FX, FY + 28, 9, 11, 0, 0, TAU); ctx.fillStyle = C.mouth; ctx.fill(); }
  else { ctx.moveTo(FX - 12, FY + 30); ctx.quadraticCurveTo(FX, FY + 22, FX + 12, FY + 30); ctx.stroke(); }
  ctx.restore();
}

/** next-episode badge for the end card: white disc, ink ring, a small heartburn stomach with its flame. ~300 px at s = 1 */
export function ywHeartburnBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ywHeartburn(14, 58, 0.32, { acid: 1, flame: 1, t, face: 'wow' });
  ctx.restore();
  ctx.restore();
}

// ═════════════════════════ HEARTBURN SET (2026-11-25-body-3 "heartburn", hb prefix) ═════════════════════════
const HB_BOOKS = [['#C8734A', '#9A5333'], ['#3A7BD5', '#2F67BE'], ['#5BAE6A', '#3F8A4E'], ['#E57A8A', '#C9566E']];
const HB_LUMEN = '#A3304A', HB_ACID_D = '#E0B20F', HB_MUCUS = '#E4F4EA', HB_MUCUS_D = '#BFE0CB';
const HB_PEE = ['#FFF6C8', '#FFE680', '#F5C93A', '#D99A1E'];

/** a stack of n flat books (side-on: coloured cover, white page edge). Origin = top centre of the stack (where a bed leg
 *  rests); each book ~170x36 px at s = 1. Returns the stack height in px */
export function hbBooks(x, y, s = 1, { n = 3, sc = 1 } = {}) {
  if (sc <= 0 || n <= 0) return 0;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  for (let i = 0; i < n; i++) {
    const [c, cd] = HB_BOOKS[i % HB_BOOKS.length], w = 170 - (i % 2) * 16, by = i * 36, dx = (i % 2 ? 6 : -4);
    rr(-w / 2 + dx, by, w, 34, 6); ctx.fillStyle = cd; ctx.fill();
    rr(-w / 2 + dx, by, w, 28, 6); ctx.fillStyle = c; ctx.fill();
    rr(-w / 2 + dx + 12, by + 8, w - 34, 12, 4); ctx.fillStyle = C.white; ctx.fill();
  }
  ctx.restore();
  return n * 36 * s * sc;
}

/** bedside digital clock (ink box, white digits, small "PM"). Origin = centre, ~230x120 px at s = 1. sc = pop-in */
export function hbClock(x, y, s = 1, { text = '11:00', pm = 'PM', sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-115, -60, 230, 120, 24); ctx.fillStyle = C.ink; ctx.fill();
  rr(-100, -46, 200, 92, 14); ctx.fillStyle = '#26262C'; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 62px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, -14, 2);
  ctx.font = '900 22px Inter'; ctx.fillText(pm, 76, -20);
  for (const sd of [-1, 1]) { rr(sd * 80 - 14, 58, 28, 16, 6); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.restore();
}

/** FRONT-view bed, back layer (draw BEFORE the hero): headboard with posts standing on book stacks (books = 0..1 shows
 *  them: the "raise the head of the bed" hint) and a stack of `pillows` white pillows behind the hero's back.
 *  Origin = mattress top centre; at s = 1 ~860 px wide, floor at y + 330. wob 0..1 = the stack wobbles (t = film time) */
export function hbBedBack(x, y, s = 1, { books = 1, pillows = 3, wob = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const lift = books > 0 ? 3 * 36 : 0;
  for (const sd of [-1, 1]) {
    if (books > 0) hbBooks(sd * 400, 330 - lift, 1, { n: 3 });
    rr(sd * 400 - 26, -470, 52, 800 - lift, 14); ctx.fillStyle = WOOD_D; ctx.fill();
    rr(sd * 400 - 26, -470, 36, 800 - lift, 14); ctx.fillStyle = WOOD; ctx.fill();
    circle(sd * 400, -480, 34, WOOD_D); circle(sd * 400 - 4, -484, 28, WOOD);
  }
  rr(-380, -420, 760, 420, 30); ctx.fillStyle = WOOD; ctx.fill();
  rr(-380, -60, 760, 60, [0, 0, 30, 30]); ctx.fillStyle = WOOD_D; ctx.fill();
  for (const px of [-250, 0, 250]) { rr(px - 70, -360, 140, 260, 20); ctx.fillStyle = WOOD_D; ctx.fill(); }
  // pillow stack (bottom one widest), slight lean
  for (let i = 0; i < pillows; i++) {
    const w = 580 - i * 40, py = -70 - i * 92, sw = Math.sin(t * 5 + i * 1.3) * 10 * wob * (i / Math.max(1, pillows - 1)), rot = (i % 2 ? 0.04 : -0.03) * (1 + wob);
    ctx.save(); ctx.translate(sw + (i % 2 ? 14 : -10), py); ctx.rotate(rot);
    rr(-w / 2, -50, w, 104, 46); ctx.fillStyle = C.gumEdge; ctx.fill();
    rr(-w / 2, -54, w, 96, 46); ctx.fillStyle = C.white; ctx.fill();
    ell(-w * 0.18, -24, w * 0.2, 12, C.gum);
    ctx.restore();
  }
  ctx.restore();
}

/** FRONT-view bed, front layer (draw AFTER the hero, it hides his legs): mattress edge, a blanket over his lap with knee
 *  bumps falling over the edge, low footboard. Same origin/scale as hbBedBack. Blanket top (his waist) ≈ y - 60 */
export function hbBedFront(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  rr(-420, 0, 840, 150, 26); ctx.fillStyle = C.white; ctx.fill(); rr(-420, 110, 840, 40, [0, 0, 26, 26]); ctx.fillStyle = C.gumEdge; ctx.fill();
  const bl = () => { ctx.beginPath(); ctx.moveTo(-400, 170); ctx.lineTo(-400, -10); ctx.quadraticCurveTo(-330, -70, -200, -66);
    ctx.quadraticCurveTo(-110, -110, -20, -66); ctx.quadraticCurveTo(80, -112, 180, -64); ctx.quadraticCurveTo(330, -70, 400, -10); ctx.lineTo(400, 170); ctx.closePath(); };
  bl(); ctx.fillStyle = BLANKET_D; ctx.fill();
  ctx.save(); ctx.translate(0, -8); ctx.scale(0.98, 1); bl(); ctx.fillStyle = BLANKET; ctx.fill(); ctx.restore();
  for (const [x0, x1] of [[-210, -240], [-10, 10], [190, 220]]) line([[x0, -40], [x1, 150]], BLANKET_D, 10);
  ell(-110, -82, 46, 12, C.white + '66', -0.15); ell(80, -84, 46, 12, C.white + '66', 0.15);
  rr(-440, 150, 880, 110, 24); ctx.fillStyle = WOOD_D; ctx.fill(); rr(-440, 150, 880, 90, 24); ctx.fillStyle = WOOD; ctx.fill();
  for (const sd of [-1, 1]) { rr(sd * 420 - 30, 130, 60, 200, 14); ctx.fillStyle = WOOD_D; ctx.fill(); circle(sd * 420, 128, 34, WOOD_D); circle(sd * 420 - 4, 124, 28, WOOD); }
  ctx.restore();
}

/** x-ray overlay for man({ xray: true }): a wide food pipe (cyan rim, navy inside) from under the chin to the stomach,
 *  yellow acid climbing it to `acid` 0..1 (wobbly top), red burn flicks at the acid top (burn 0..1), the valve ring at the
 *  bottom (LES). Call right after man() with the SAME o (x, y, s). Returns screen points { top, valve, acidTop } */
export function hbPipeXray(o, { acid = 0.8, burn = 1, t = 0 } = {}) {
  const s = o.s || 1, X0 = 0, Y0 = -214, X1 = -4, Y1 = -84;
  const P = (lx, ly) => [o.x + lx * s, o.y + ly * s];
  const ay = lerp(Y1, Y0 + 14, clamp(acid)) + Math.sin(t * 7) * 4 * (acid > 0 ? 1 : 0);
  ctx.save(); ctx.translate(o.x, o.y); ctx.scale(s, s); ctx.lineCap = 'round';
  line([[X0, Y0], [X1, Y1]], C.cyan, 40); line([[X0, Y0], [X1, Y1]], C.xnavy, 28);
  if (acid > 0) {
    line([[X1, Y1], [lerp(X1, X0, (Y1 - ay) / (Y1 - Y0)), ay]], C.yellow, 22);
    ell(lerp(X1, X0, (Y1 - ay) / (Y1 - Y0)), ay, 13, 9, C.yellow);
  }
  if (burn > 0 && acid > 0) {
    ctx.save(); ctx.globalAlpha = clamp(burn);
    for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) {
      const yy = ay + 10 + k * 26, w = 1 + 0.25 * Math.sin(t * 19 + k * 2 + sd);
      const Q = [[sd * 26, yy], [sd * (36 + 8 * w), yy - 10], [sd * 30, yy - 20], [sd * (42 + 10 * w), yy - 32]];
      line(Q, C.ink, 11); line(Q, C.red, 6);
    }
    ctx.restore();
  }
  // valve ring (LES)
  rr(X1 - 30, Y1 - 6, 60, 20, 10); ctx.fillStyle = C.cyan; ctx.fill(); rr(X1 - 22, Y1 - 1, 44, 10, 5); ctx.fillStyle = C.pinkDark; ctx.fill();
  ctx.restore();
  return { top: P(X0, Y0), valve: P(X1, Y1), acidTop: P(X1, ay) };
}

/** big schematic of the food pipe meeting the stomach (pink organs, flat). Origin = the valve (LES) centre; the pipe runs up
 *  to y - 760, the stomach sack hangs below-right (~560 px wide). open 0..1 = the valve ring relaxes (closed = pinched shut);
 *  acid 0..1 = height of the yellow acid pool in the stomach; climb 0..1 = acid creeping up the pipe from the valve; burn 0..1
 *  = red sore patches on the pipe wall where the acid sits; shield 0..1 = the stomach's pale-green mucus lining; t = film time.
 *  Returns screen points { valve, pipe (mid pipe), stomach (sack centre), climbTop } */
export function hbJunction(x, y, s = 1, { open = 0, acid = 0.5, climb = 0, burn = 0, shield = 0, t = 0, len = 760 } = {}) {
  const o = clamp(open), cl = clamp(climb), P = (lx, ly) => [x + lx * s, y + ly * s];
  const cTop = -len * cl * 0.92 - 30 * cl;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // stomach sack
  const sack = (k) => { ctx.beginPath(); ctx.moveTo(-70 * k, 20); ctx.bezierCurveTo(-150 * k, 140, -170 * k, 380 * k, 40, 440 * k);
    ctx.bezierCurveTo(260, 480 * k, 470 * k, 380 * k, 470 * k, 200 * k); ctx.bezierCurveTo(470 * k, 40, 300, -20, 140 * k, 40); ctx.quadraticCurveTo(90, 50, 70 * k, 20); ctx.closePath(); };
  sack(1.06); ctx.fillStyle = C.pinkDark; ctx.fill();
  sack(1); ctx.fillStyle = C.pink; ctx.fill();
  ctx.save(); sack(0.86); ctx.translate(0, 0); ctx.fillStyle = C.stomachBg; ctx.fill(); ctx.restore();
  // acid pool inside
  ctx.save(); sack(0.86); ctx.clip();
  if (acid > 0) {
    const ly = lerp(430, 120, clamp(acid));
    ctx.beginPath(); ctx.moveTo(-300, 600); for (let xx = -300; xx <= 600; xx += 20) ctx.lineTo(xx, ly + Math.sin(xx * 0.03 + t * 4) * 10); ctx.lineTo(600, 600); ctx.closePath();
    ctx.fillStyle = HB_ACID_D; ctx.fill(); ctx.save(); ctx.translate(0, 12); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
    for (let i = 0; i < 6; i++) { const ph = (t * 0.6 + rnd(i + 40)) % 1; circle(-60 + rnd(i + 20) * 420, lerp(440, ly + 20, ph), 8 + rnd(i) * 6, '#FFE680'); }
  }
  ctx.restore();
  if (shield > 0) { ctx.save(); sack(0.86); ctx.clip(); ctx.globalAlpha = clamp(shield); sack(0.86); ctx.strokeStyle = HB_MUCUS_D; ctx.lineWidth = 64; ctx.stroke(); sack(0.86); ctx.strokeStyle = HB_MUCUS; ctx.lineWidth = 50; ctx.stroke(); ctx.restore(); }
  ell(330, 120, 60, 22, C.pinkLight, -0.7);
  // pipe: outer wall, lumen
  const half = (yy) => 78 - 26 * (1 - o) * Math.exp(-Math.pow((yy - 10) / 40, 2));
  const tube = (k, y0 = -len, y1 = 60) => { ctx.beginPath(); for (let yy = y0; yy <= y1; yy += 10) ctx.lineTo(-half(yy) * k, yy); for (let yy = y1; yy >= y0; yy -= 10) ctx.lineTo(half(yy) * k, yy); ctx.closePath(); };
  tube(1.12); ctx.fillStyle = C.pinkDark; ctx.fill(); tube(1); ctx.fillStyle = C.pink; ctx.fill();
  const lum = (yy) => Math.max(3, 30 * (1 - (1 - o) * Math.exp(-Math.pow((yy - 10) / 40, 2))));
  const lumen = (y0, y1) => { ctx.beginPath(); for (let yy = y0; yy <= y1; yy += 10) ctx.lineTo(-lum(yy), yy); for (let yy = y1; yy >= y0; yy -= 10) ctx.lineTo(lum(yy), yy); ctx.closePath(); };
  lumen(-len, 70); ctx.fillStyle = HB_LUMEN; ctx.fill();
  line([[-48, -len + 20], [-48, -40]], C.pinkLight, 10);
  // burn patches on the pipe wall
  if (burn > 0 && cl > 0) {
    ctx.save(); ctx.globalAlpha = clamp(burn);
    for (let i = 0; i < 6; i++) { const yy = lerp(-40, cTop + 40, (i + 0.5) / 6), sd = i % 2 ? 1 : -1; if (yy > -10) continue;
      ell(sd * 52, yy, 22 + 4 * Math.sin(t * 9 + i), 34, C.red); }
    ctx.restore();
  }
  // acid creeping up the lumen
  if (cl > 0) {
    ctx.save(); lumen(cTop, 70); ctx.clip(); ctx.fillStyle = C.yellow; ctx.fillRect(-60, cTop, 120, 140 - cTop); ctx.restore();
    ell(0, cTop + 4 + Math.sin(t * 8) * 4, lum(cTop) + 2, 18, C.yellow);
  }
  // valve muscle ring
  { const hw = half(10) + 46 - 10 * o;
    rr(-hw, -24, hw * 2, 64, 28); ctx.fillStyle = MUSCLE_D; ctx.fill();
    rr(-hw + 6, -24, hw * 2 - 12, 54, 24); ctx.fillStyle = C.pinkDark; ctx.fill();
    for (const k of [-10, 12]) line([[-hw + 22, k], [hw - 22, k]], MUSCLE_D, 6);
    ell(-hw * 0.45, -14, hw * 0.28, 6, C.pinkLight);
    if (o < 0.5) { ctx.save(); lumen(-20, 40); ctx.fillStyle = HB_LUMEN; ctx.fill(); ctx.restore(); }
    if (cl > 0) { ctx.save(); ctx.beginPath(); ctx.rect(-lum(10), -24, lum(10) * 2, 64); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); } }
  ctx.restore();
  return { valve: P(0, 8), pipe: P(0, -len * 0.5), stomach: P(180, 260), climbTop: P(0, cTop) };
}

/** macro lens on a gut wall with acid drops raining down (graphic). shield 0..1 = a thick pale-green mucus layer on top of the
 *  pink wall: drops land on it and stay put (small yellow beads); without it the drops hit the bare wall and leave red sore
 *  spots (burn 0..1) with tiny sizzle wisps. t = film time (drops loop), r = lens radius, sc = pop-in. Returns the wall-top y */
export function hbWallLens(x, y, r, { shield = 0, burn = 0, t = 0, sc = 1, rain = 1 } = {}) {
  const k = r / 320;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = '#FFF1E0'; ctx.fillRect(-340, -340, 680, 680);
    const WT = 90, sh = clamp(shield), ST = WT - 90 * sh;
    // wall
    ctx.fillStyle = C.pinkDark; ctx.fillRect(-340, WT, 680, 300);
    ctx.beginPath(); ctx.moveTo(-340, WT + 20); for (let xx = -340; xx <= 340; xx += 40) ctx.quadraticCurveTo(xx + 20, WT - 18, xx + 40, WT + 20); ctx.lineTo(340, 400); ctx.lineTo(-340, 400); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
    for (let i = -4; i <= 4; i++) ell(i * 80, WT + 120, 30, 16, C.pinkLight, 0.2);
    for (let i = -4; i <= 4; i++) line([[i * 80 - 30, WT + 220], [i * 80 + 30, WT + 210]], MUSCLE_D, 10);
    // sore spots on the bare wall
    if (burn > 0) { ctx.save(); ctx.globalAlpha = clamp(burn); for (const [sx, sr] of [[-200, 46], [-40, 58], [130, 40], [250, 50]]) { ell(sx, WT + 12, sr, 22, C.red); ell(sx - 8, WT + 8, sr * 0.45, 8, '#F07A85'); } ctx.restore(); }
    // mucus shield
    if (sh > 0) {
      ctx.save(); ctx.globalAlpha = Math.min(1, sh * 1.5);
      ctx.beginPath(); ctx.moveTo(-340, WT + 24); ctx.lineTo(-340, ST); for (let xx = -340; xx <= 340; xx += 60) ctx.quadraticCurveTo(xx + 30, ST - 22, xx + 60, ST); ctx.lineTo(340, WT + 24); ctx.closePath();
      ctx.fillStyle = HB_MUCUS_D; ctx.fill(); ctx.save(); ctx.translate(0, 10); ctx.fillStyle = HB_MUCUS; ctx.fill(); ctx.restore();
      for (const [bx, by, br] of [[-230, 50, 14], [-90, 30, 10], [60, 56, 16], [200, 36, 11]]) { circle(bx, lerp(WT, by, sh), br, C.white); }
      ctx.restore();
    }
    // acid drops falling, landing on the top surface
    const top = sh > 0.3 ? ST - 6 : WT;
    for (let i = 0; i < 7; i++) {
      const ph = (t * 0.9 + rnd(i + 3)) % 1, dx = -260 + i * 86 + rnd(i) * 20, f = ph / 0.7;
      if (f < 1) { ctx.save(); ctx.globalAlpha = rain; drop(dx, lerp(-300, top - 20, f * f), 0.55, 0, 1, [HB_ACID_D, C.yellow]); ctx.restore(); }
      else { const q = (ph - 0.7) / 0.3; ctx.save(); ctx.globalAlpha = rain * (1 - q);
        if (sh > 0.3) { ell(dx, top - 6, 26 + 10 * q, 10, C.yellow); }
        else { ell(dx, top - 4, 28 + 16 * q, 9, C.yellow); for (const sd of [-1, 1]) line([[dx + sd * 14, top - 20 - 30 * q], [dx + sd * 24, top - 44 - 40 * q]], C.gumEdge, 7); }
        ctx.restore(); }
    }
    ctx.restore();
  }, '#FFF1E0');
  return y + 90 * k;
}

/** SIDE-view bed with the hero lying in it (head on the left), flat. Origin = floor under the bed centre; ~820 px wide at
 *  s = 1, mattress top ≈ y - 230. tilt (rad) raises the head end (pivot = foot leg) and slides books under the head leg;
 *  stack = pillows under his upper back (his torso bends up to rest on the top one); bend adds extra bend (rad);
 *  squeeze 0..1 = belly fold creases at the bend; face = heroHead options; t = film time.
 *  Returns screen points { hip, shoulder, head, belly, books (top of the book stack) } */
export function hbSideBed(x, y, s = 1, { tilt = 0, stack = 1, bend = 0, squeeze = 0, face = {}, t = 0 } = {}) {
  const PX = 360, ct = Math.cos(tilt), st = Math.sin(tilt);
  const R = (lx, ly) => [PX + (lx - PX) * ct - ly * st, (lx - PX) * st + ly * ct];
  const P = (lx, ly) => { const [a, b] = R(lx, ly); return [x + a * s, y + b * s]; };
  const MT = -230, hip = [-40, MT - 34];
  const rise = 92 * (stack - 1) + 40, phi = Math.asin(clamp(rise / 270, 0, 0.95)) + bend;
  const sh = [hip[0] - 270 * Math.cos(phi), hip[1] - 270 * Math.sin(phi)];
  const hd = [sh[0] - 108 * Math.cos(phi + 0.08), sh[1] - 108 * Math.sin(phi + 0.08)];
  const belly = [lerp(hip[0], sh[0], 0.25), lerp(hip[1], sh[1], 0.25) - 50];
  const lift = -R(-PX, 0)[1];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // books under the head leg (unrotated, on the floor)
  if (lift > 4) { const n = Math.max(1, Math.round(lift / 36)); const [bx] = R(-PX, 0); ctx.save(); ctx.translate(bx, -lift); ctx.scale(1, lift / (n * 36)); hbBooks(0, 0, 1, { n }); ctx.restore(); }
  ctx.save(); ctx.translate(PX, 0); ctx.rotate(tilt); ctx.translate(-PX, 0);
  for (const lx of [-PX, PX]) { rr(lx - 16, -150, 32, 150, 8); ctx.fillStyle = WOOD_D; ctx.fill(); }
  rr(-410, -470, 50, 470, 18); ctx.fillStyle = WOOD; ctx.fill(); rr(-410, -470, 18, 470, [18, 0, 0, 18]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-390, -160, 780, 30, 10); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(-370, MT, 740, 82, 22); ctx.fillStyle = C.white; ctx.fill(); rr(-370, MT + 54, 740, 28, [0, 0, 22, 22]); ctx.fillStyle = C.gumEdge; ctx.fill();
  // pillows
  for (let i = 0; i < stack; i++) {
    const w = 210 - i * 10, py = MT - 46 - i * 92, px = -250 + (i % 2 ? 14 : -6) + i * 6;
    ctx.save(); ctx.translate(px, py); ctx.rotate(i % 2 ? 0.04 : -0.03);
    rr(-w / 2, -44, w, 92, 40); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-w / 2, -48, w, 86, 40); ctx.fillStyle = C.white; ctx.fill(); ell(-w * 0.15, -24, w * 0.2, 9, C.gum);
    ctx.restore();
  }
  // body: legs (under the blanket), torso (shirt), neck, head
  const foot = [330, MT - 40];
  line([sh, hip], C.shirtShade, 150); line([[sh[0] + 6 * Math.sin(phi), sh[1] - 6], [hip[0], hip[1] - 6]], C.shirt, 130);
  line([sh, [sh[0] - 60 * Math.cos(phi), sh[1] - 60 * Math.sin(phi)]], C.skin, 60);
  heroHead(hd[0], hd[1], 0.6, face, -Math.PI / 2 + phi + 0.08);
  // blanket: from the lower chest over the hip to the feet
  const ch = [lerp(hip[0], sh[0], 0.42), lerp(hip[1], sh[1], 0.42)];
  line([ch, hip, foot], BLANKET_D, 128); line([[ch[0], ch[1] - 6], [hip[0], hip[1] - 8], [foot[0], foot[1] - 8]], BLANKET, 112);
  ell(foot[0] + 20, foot[1] - 30, 40, 52, BLANKET);
  line([[hip[0] + 60, hip[1] - 40], [foot[0] - 30, foot[1] - 44]], C.white + '66', 12);
  // belly squeeze creases at the bend
  if (squeeze > 0) {
    ctx.save(); ctx.globalAlpha = clamp(squeeze);
    for (let k = 0; k < 3; k++) { const u = 0.1 + k * 0.1, cx = lerp(hip[0], sh[0], u), cy = lerp(hip[1], sh[1], u);
      ctx.beginPath(); ctx.arc(cx - 40 * Math.sin(phi), cy - 40, 26 + 6 * squeeze, Math.PI * 0.9, Math.PI * 1.7); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 9; ctx.stroke(); }
    ctx.restore();
  }
  rr(360, -300, 34, 300, 12); ctx.fillStyle = WOOD; ctx.fill(); rr(376, -300, 18, 300, [0, 12, 12, 0]); ctx.fillStyle = WOOD_D; ctx.fill();
  ctx.restore();
  ctx.restore();
  return { hip: P(...hip), shoulder: P(...sh), head: P(...hd), belly: P(...belly), books: [x + R(-PX, 0)[0] * s, y - lift * s] };
}

/** pee-colour card (graphic): white card, ink rim, four swatches pale → dark yellow (left → right), a small water drop icon
 *  at the pale end; pick 0..1 = an ink pointer + yellow ring on the darkest swatch. ~560x200 px at s = 1. sc = pop-in */
export function hbPeeCard(x, y, s = 1, { pick = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-290, -100, 580, 200, 30); ctx.fillStyle = C.ink; ctx.fill(); rr(-278, -88, 556, 176, 22); ctx.fillStyle = C.white; ctx.fill();
  HB_PEE.forEach((c, i) => { rr(-250 + i * 128, -60, 110, 120, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(-243 + i * 128, -53, 96, 106, 13); ctx.fillStyle = c; ctx.fill(); });
  const p = clamp(pick);
  if (p > 0) { ctx.save(); ctx.globalAlpha = p; rr(-250 + 3 * 128 - 12, -72, 134, 144, 26); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-250 + 3 * 128 + 55, 100 + 40 * (1 - p)); ctx.lineTo(-250 + 3 * 128 + 30, 140 + 40 * (1 - p)); ctx.lineTo(-250 + 3 * 128 + 80, 140 + 40 * (1 - p)); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore(); }
  ctx.restore();
}

// ═════════════════════════ DEHYDRATION SET (2026-11-25 "not drinking enough water", prefix dh) ═════════════════════════
const DH_PEE = ['#FFF7CF', '#FBE98E', '#F4D24F', '#E2AE38', '#C68A26'], DH_PEE_D = ['#E8DDA6', '#E3CF6C', '#D8B63A', '#C2922A', '#A3701C'],
  DH_COFFEE = '#6B4A33', DH_TEA = '#C8834A', DH_PENCIL = '#9A948A', DH_GREY = '#A9A6A0', DH_GREY_D = '#8E8A84', DH_CLOCK = '#D62839', DH_CLOCK_D = '#A81E2D';

/** pee colour at k 0 (pale straw) .. 1 (dark amber): [edge, fill] for drop(..., cols) */
export const dhPeeCol = (k) => { const u = clamp(k) * 4, i = Math.min(3, Math.floor(u)), f = u - i; return [mixHex(DH_PEE_D[i], DH_PEE_D[i + 1], f), mixHex(DH_PEE[i], DH_PEE[i + 1], f)]; };

/** mini tally icon (~70x90 px at s = 1, origin = centre). kind 'glass' (pale-blue water, f 0..1 = level; f 0 = dashed empty
 *  outline: a glass still to drink) | 'mug' (blue coffee mug) | 'tea' (white cup, orange tea) | 'milk' (glass of milk).
 *  pencil 0..1 = drawn only as a faint grey pencil sketch (1) .. solid (0) */
export function dhMini(kind, x, y, s = 1, { f = 1, pencil = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  const gl = () => { ctx.beginPath(); ctx.moveTo(-32, -42); ctx.lineTo(32, -42); ctx.lineTo(25, 40); ctx.quadraticCurveTo(24, 46, 18, 46); ctx.lineTo(-18, 46); ctx.quadraticCurveTo(-24, 46, -25, 40); ctx.closePath(); };
  const mug = () => { rr(-34, -32, 60, 74, [6, 6, 18, 18]); };
  const sketch = (path, handle) => {
    ctx.save(); ctx.globalAlpha = 0.75; ctx.setLineDash([10, 7]); ctx.strokeStyle = DH_PENCIL; ctx.lineWidth = 4; path(); ctx.stroke();
    if (handle) { ctx.beginPath(); ctx.arc(28, 4, 16, -1.3, 1.3); ctx.stroke(); }
    ctx.restore();
  };
  const solid = 1 - clamp(pencil);
  if (kind === 'glass' || kind === 'milk') {
    if (kind === 'glass' && f <= 0) { ctx.save(); ctx.setLineDash([10, 7]); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.globalAlpha = 0.55; gl(); ctx.stroke(); ctx.restore(); }
    else {
      gl(); ctx.fillStyle = C.ink; ctx.save(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
      gl(); ctx.fillStyle = GLASS; ctx.fill();
      ctx.save(); gl(); ctx.clip(); const lv = lerp(46, -34, clamp(kind === 'milk' ? 0.8 : f));
      ctx.beginPath(); ctx.moveTo(-40, 60); for (let xx = -40; xx <= 40; xx += 8) ctx.lineTo(xx, lv + Math.sin(xx * 0.12 + t * 4) * 2.5); ctx.lineTo(40, 60); ctx.closePath();
      ctx.fillStyle = kind === 'milk' ? C.white : C.sky; ctx.fill(); ctx.restore();
      rr(-22, -30, 8, 56, 4); ctx.fillStyle = C.white; ctx.globalAlpha = 0.8; ctx.fill(); ctx.globalAlpha = 1;
    }
  } else if (kind === 'mug') {
    if (pencil > 0) sketch(mug, true);
    if (solid > 0) {
      ctx.save(); ctx.globalAlpha = solid;
      ctx.beginPath(); ctx.arc(28, 4, 16, -1.3, 1.3); ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke(); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 8; ctx.stroke();
      mug(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.shirt; ctx.fill();
      rr(8, -32, 18, 74, [0, 6, 18, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
      ell(-4, -30, 26, 6, DH_COFFEE);
      ctx.restore();
    }
  } else if (kind === 'tea') {
    ctx.beginPath(); ctx.arc(30, -4, 13, -1.3, 1.3); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.stroke(); ctx.strokeStyle = C.white; ctx.lineWidth = 6; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-36, -24); ctx.lineTo(32, -24); ctx.quadraticCurveTo(30, 30, 0, 32); ctx.quadraticCurveTo(-34, 30, -36, -24); ctx.closePath();
    ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.white; ctx.fill();
    ell(-2, -22, 30, 6, DH_TEA); rr(-52, 34, 100, 12, 6); ctx.fillStyle = C.ink; ctx.fill();
    line([[-12, -24], [-20, 4]], C.ink, 3); rr(-28, 2, 16, 14, 3); ctx.fillStyle = C.yellow; ctx.fill();
  }
  ctx.restore();
}

/** the "6-8 GLASSES" tally card (graphic): white rounded card with an ink rim, an ink title pill on its top edge, and a row of
 *  8 mini icons. slots = 8 x { k: 'glass'|'mug'|'tea'|'milk', f, pencil, hi 0..1 (yellow glow behind), check 0..1 }.
 *  ~900x230 px at s = 1, origin = card centre. sc = pop-in */
export function dhTally(x, y, s = 1, slots = [], { sc = 1, t = 0, title = '6-8 GLASSES A DAY' } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-450, -100, 900, 200, 34); ctx.fillStyle = C.ink; ctx.fill(); rr(-440, -90, 880, 180, 26); ctx.fillStyle = C.white; ctx.fill();
  slots.forEach((o, i) => {
    const sx = -385 + i * 110, sy = 18;
    if (o.hi > 0) { ctx.save(); ctx.globalAlpha = 0.85 * clamp(o.hi); circle(sx, sy, 56, C.yellow); ctx.restore(); }
    dhMini(o.k || 'glass', sx, sy, 1, { f: o.f ?? 1, pencil: o.pencil || 0, t });
    if (o.check > 0) checkMark(sx + 34, sy - 44, 0.42, clamp(o.check));
  });
  pill(title, 0, -100, 40, C.ink, C.yellow);
  ctx.restore();
}

/** pee colour strip (schematic chart): 5 rounded swatches pale straw -> dark amber in an ink frame, an ink marker triangle
 *  above the swatch at marker 0..1, a small "NHS: AIM PALE" label under the pale end (label 0..1 alpha). w px wide (~90 tall).
 *  check 0..1 pops a green check over the pale end. origin = strip centre. sc = pop-in */
export function dhPeeStrip(x, y, w, { marker = 0, label = 1, check = 0, sc = 1, lab = 'NHS: AIM PALE', labSize = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const h = w * 0.16, cw = (w - 20) / 5;
  rr(-w / 2 - 10, -h / 2 - 10, w + 20, h + 20, 22); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = 0; i < 5; i++) { rr(-w / 2 + 4 + i * (cw + 4), -h / 2 + 4, cw - 4, h - 8, 12); ctx.fillStyle = DH_PEE[i]; ctx.fill(); }
  const mk = clamp(w / 700, 0.55, 1.2), mx = -w / 2 + 4 + (clamp(marker) * 4 + 0.5) * (cw + 4) - 4, my = -h / 2 - 16 * mk;
  ctx.beginPath(); ctx.moveTo(mx - 24 * mk, my - 32 * mk); ctx.lineTo(mx + 24 * mk, my - 32 * mk); ctx.lineTo(mx, my); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  if (label > 0) {
    ctx.save(); ctx.globalAlpha = clamp(label); const fs = labSize || Math.max(22, w * 0.045);
    ctx.font = `900 ${fs}px Inter`; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.fillStyle = C.ink; ctx.fillText(lab, -w / 2 - 6, h / 2 + 18);
    ctx.restore();
  }
  if (check > 0) checkMark(-w / 2 + cw * 0.5 + 4, -h / 2 - 50, w / 900, clamp(check));
  ctx.restore();
}

/** twin-bell alarm clock (red body, darker side, white face with ink hands, two bells, a wide snooze bar on top, little feet).
 *  ring 0..1 shakes it + ink ring lines, press 0..1 pushes the snooze bar down (a yellow flash on it), t = film time.
 *  ~300x330 px at s = 1, origin = face centre */
export function dhAlarmClock(x, y, s = 1, { ring = 0, press = 0, t = 0, sc = 1, hour = 7 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 40) * 0.06 * clamp(ring)); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  for (const sd of [-1, 1]) line([[sd * 70, 100], [sd * 100, 150]], C.ink, 18);
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(sd * 92, -118); ctx.rotate(sd * 0.55); ell(0, 0, 56, 40, DH_CLOCK_D); ell(-4 * sd, -4, 48, 32, DH_CLOCK); ell(-14 * sd, -14, 16, 8, C.pinkLight, -0.3 * sd); ctx.restore(); }
  const pb = 14 * clamp(press);
  rr(-50, -176 + pb, 100, 30, 12); ctx.fillStyle = press > 0.5 ? C.yellow : C.ink; ctx.fill(); rr(-14, -150 + pb, 28, 26, 6); ctx.fillStyle = C.ink; ctx.fill();
  circle(0, 0, 140, DH_CLOCK_D); circle(-6, -4, 130, DH_CLOCK);
  circle(0, 0, 104, C.ink); circle(0, 0, 94, C.white);
  for (let i = 0; i < 12; i++) { const a = i * TAU / 12; line([[Math.cos(a) * 76, Math.sin(a) * 76], [Math.cos(a) * 86, Math.sin(a) * 86]], C.ink, i % 3 ? 5 : 9); }
  const ha = (hour / 12) * TAU - Math.PI / 2, ma = ((hour % 1) * TAU) - Math.PI / 2;
  line([[0, 0], [Math.cos(ha) * 48, Math.sin(ha) * 48]], C.ink, 12); line([[0, 0], [Math.cos(ma) * 70, Math.sin(ma) * 70]], C.ink, 8); circle(0, 0, 12, C.red);
  ell(-70, -60, 22, 10, C.pinkLight, -0.8);
  ctx.restore();
  if (ring > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ring); ctx.strokeStyle = C.ink; ctx.lineWidth = 12 * s; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (const r of [220, 270]) { ctx.beginPath(); ctx.arc(x, y - 60 * s, r * s, sd < 0 ? Math.PI * 1.08 : -Math.PI * 0.4, sd < 0 ? Math.PI * 1.4 : -Math.PI * 0.08); ctx.stroke(); }
    ctx.restore();
  }
}

/** next-episode end-card badge: white disc, ink ring, a small alarm clock with a "z". ~300 px at s = 1 */
export function dhAlarmBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  dhAlarmClock(-6, 22, 0.56, { t });
  ctx.font = '900 64px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink;
  ctx.strokeText('z', 84, -70); ctx.fillStyle = C.white; ctx.fillText('z', 84, -70);
  ctx.restore();
}

/** skin swatch (schematic, calm): ink ring, a disc of skin that turns grey with soft blotchy patches as grey 0..1 rises.
 *  r = radius px. sc = pop-in */
export function dhSkinSwatch(x, y, r, { grey = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 14, C.ink); circle(0, 0, r, mixHex(C.skin, DH_GREY, grey * 0.8));
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.globalAlpha = clamp(grey);
  for (let i = 0; i < 7; i++) { const a = rnd(i + 3) * TAU, d = rnd(i + 9) * r * 0.7; ell(Math.cos(a) * d, Math.sin(a) * d, r * (0.18 + rnd(i) * 0.16), r * (0.13 + rnd(i + 1) * 0.1), i % 2 ? DH_GREY_D : '#C79CA0', a); }
  ctx.restore();
  ell(-r * 0.4, -r * 0.5, r * 0.18, r * 0.08, C.white + '88', -0.7);
  ctx.restore();
}

/** guess-panel frame: a rounded white panel with an ink rim, fn() draws its content clipped inside. hi 0..1 yellow tint, dim 0..1 */
export function dhPanel(x0, y0, w, h, fn, { hi = 0, dim = 0 } = {}) {
  ctx.save(); rr(x0, y0, w, h, 30); ctx.clip(); ctx.fillStyle = C.white; ctx.fillRect(x0, y0, w, h); fn();
  if (hi > 0) { ctx.globalAlpha = 0.3 * clamp(hi); ctx.fillStyle = C.yellow; ctx.fillRect(x0, y0, w, h); }
  if (dim > 0) { ctx.globalAlpha = 0.45 * clamp(dim); ctx.fillStyle = C.bg; ctx.fillRect(x0, y0, w, h); }
  ctx.restore();
  rr(x0, y0, w, h, 30); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
}

/** an EMPTY drinking glass: same outline as outlinedGlass() but a white interior with a light rim + glint (reads as empty
 *  on any wall). Origin = glass centre, ~190x255 px at s = 1 */
export function dhEmptyGlass(x, y, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineJoin = 'round';
  const body = (k) => { ctx.beginPath(); ctx.moveTo(-96 * k, -126 * k); ctx.lineTo(96 * k, -126 * k); ctx.lineTo(78 * k, 112 * k); ctx.quadraticCurveTo(76 * k, 128 * k, 58 * k, 128 * k); ctx.lineTo(-58 * k, 128 * k); ctx.quadraticCurveTo(-76 * k, 128 * k, -78 * k, 112 * k); ctx.closePath(); };
  body(1); ctx.fillStyle = C.ink; ctx.fill(); body(0.9); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); body(0.9); ctx.clip(); ctx.fillStyle = C.gum; ctx.fillRect(30, -130, 80, 260); ctx.restore();
  rr(-60, -96, 16, 170, 8); ctx.fillStyle = C.sky; ctx.globalAlpha = 0.6; ctx.fill(); ctx.globalAlpha = 1;
  ctx.restore();
}


// ═════════════════════════ SNOOZE SET (2026-11-26 "hit snooze", sz*) ═════════════════════════
const SZ_SCREEN = '#1B2540', SZ_SCREEN_D = '#141C33', SZ_YEL_D = '#D9A91A', SZ_FOG = '#BDB8B0', SZ_FOG_D = '#A39E96',
  SZ_DEEP = '#2C3E7A', SZ_LIGHT = '#C9D3E6', SZ_REM = '#8A6BD1', SZ_REM_D = '#6E52B5';

/** small alarm-bell icon (flat, one colour + a darker clapper). ~60 px at s = 1 */
export function szBell(x, y, s = 1, col = C.ink, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-26, 16); ctx.quadraticCurveTo(-24, -26, 0, -28); ctx.quadraticCurveTo(24, -26, 26, 16); ctx.lineTo(32, 22); ctx.lineTo(-32, 22); ctx.closePath();
  ctx.fillStyle = col; ctx.fill(); circle(0, 28, 8, col); circle(0, -30, 6, col);
  ctx.restore();
}

/** the snooze phone: ink body, night lock screen (big time, tiny "Snoozed x3" note, the rewatch detail), a big flat yellow
 *  SNOOZE button with two flat halo bands (glow 0..1), a small STOP pill. press 0..1 pushes the button in (darker),
 *  ring 0..1 wiggles + ring arcs. note: text of the tiny note (noteSize px, noteHi 0..1 = yellow highlight behind it).
 *  ~300x560 px at s = 1, origin = phone centre. Returns { btn: [x, y], note: [x, y] } in screen px */
export function szPhone(x, y, s = 1, { press = 0, glow = 1, ring = 0, t = 0, sc = 1, rot = 0, time = '7:00', note = 'Snoozed x3', noteSize = 24, noteHi = 0 } = {}) {
  const k = s * sc, wig = rot + Math.sin(t * 38) * 0.06 * clamp(ring);
  const out = { btn: [x + Math.sin(-wig) * -70 * k, y + 70 * k], note: [x, y - 70 * k] };
  if (k <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.rotate(wig); ctx.scale(k, k); ctx.lineJoin = 'round';
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill();
  rr(-128, -252, 256, 504, 30); ctx.fillStyle = SZ_SCREEN; ctx.fill();
  rr(-128, 150, 256, 102, [0, 0, 30, 30]); ctx.fillStyle = SZ_SCREEN_D; ctx.fill();
  rr(-36, -268, 72, 10, 5); ctx.fillStyle = '#3A3A42'; ctx.fill();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  szBell(-58, -200, 0.42, C.yellow); ctx.font = '900 26px Inter'; ctx.fillStyle = '#AEB8CC'; ctx.fillText('ALARM', 16, -198);
  ctx.font = '900 104px Inter'; ctx.fillStyle = C.white; ctx.fillText(time, 0, -128);
  ctx.font = `900 ${noteSize}px Inter`;
  if (noteHi > 0) { const tw = ctx.measureText(note).width; ctx.save(); ctx.globalAlpha = clamp(noteHi); rr(-tw / 2 - 12, -70 - noteSize * 0.72, tw + 24, noteSize * 1.44, noteSize * 0.5); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  ctx.fillStyle = noteHi > 0.5 ? C.ink : '#AEB8CC'; ctx.fillText(note, 0, -68);
  const g = clamp(glow), p = clamp(press), by = 70 + 8 * p;
  if (g > 0) { ctx.save(); ctx.globalAlpha = 0.18 * g; rr(-124, by - 70, 248, 140, 70); ctx.fillStyle = C.yellow; ctx.fill(); ctx.globalAlpha = 0.32 * g; rr(-114, by - 60, 228, 120, 60); ctx.fill(); ctx.restore(); }
  rr(-100, by - 44 + 8, 200, 92, 46); ctx.fillStyle = SZ_YEL_D; ctx.fill();
  rr(-100, by - 50, 200, 92 - 6 * p, 46); ctx.fillStyle = p > 0.5 ? '#F2C426' : C.yellow; ctx.fill();
  ctx.font = '900 40px Inter'; ctx.fillStyle = C.ink; ctx.fillText('SNOOZE', 0, by - 2);
  rr(-62, 182, 124, 46, 23); ctx.fillStyle = '#3A4560'; ctx.fill(); ctx.font = '900 24px Inter'; ctx.fillStyle = C.white; ctx.fillText('STOP', 0, 206);
  ctx.restore();
  if (ring > 0) {
    ctx.save(); ctx.globalAlpha = clamp(ring); ctx.strokeStyle = C.white; ctx.lineWidth = 12 * k; ctx.lineCap = 'round';
    for (const sd of [-1, 1]) for (const r of [210, 260]) { ctx.beginPath(); ctx.arc(x, y - 120 * k, r * k, sd < 0 ? Math.PI * 1.05 : -Math.PI * 0.35, sd < 0 ? Math.PI * 1.35 : -Math.PI * 0.05); ctx.stroke(); }
    ctx.restore();
  }
  return out;
}

/** fixed pseudo-random 14 of 25 tiles (56%) for szNightGrid, in reveal order */
export const SZ_SNOOZE_TILES = [1, 3, 4, 6, 8, 9, 11, 12, 15, 17, 18, 20, 22, 24];

/** sleep-app card: white card, ink rim, ink header "SLEEP APP", a 5x5 grid of night tiles (navy + moon). hi = how many
 *  of SZ_SNOOZE_TILES are lit (0..14, fractional = the next one popping): lit tiles turn yellow with an ink bell.
 *  w = card width (height = w * 1.15). sc = pop-in. Returns the tile centre fn (i) => [x, y] */
export function szNightGrid(x, y, w, { hi = 0, sc = 1, pulse = 0, header = 'SLEEP APP' } = {}) {
  const h = w * 1.15, cell = (w - 80) / 5, gx0 = x - w / 2 + 40 + cell / 2, gy0 = y - h / 2 + 130 + cell / 2;
  const at = (i) => [gx0 + (i % 5) * cell, gy0 + Math.floor(i / 5) * cell];
  if (sc <= 0) return at;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); ctx.translate(-x, -y);
  rr(x - w / 2 - 8, y - h / 2 - 8, w + 16, h + 16, 44); ctx.fillStyle = C.ink; ctx.fill();
  rr(x - w / 2, y - h / 2, w, h, 38); ctx.fillStyle = C.white; ctx.fill();
  rr(x - w / 2, y - h / 2, w, 96, [38, 38, 0, 0]); ctx.fillStyle = C.ink; ctx.fill();
  ctx.font = '900 44px Inter'; ctx.letterSpacing = '3px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white; ctx.fillText(header, x, y - h / 2 + 50); ctx.letterSpacing = '0px';
  for (let i = 0; i < 25; i++) {
    const [cx, cy] = at(i), r = SZ_SNOOZE_TILES.indexOf(i), lit = r < 0 ? 0 : clamp(hi - r), q = lit > 0 ? 1 + 0.25 * Math.sin(Math.PI * clamp(lit * 1.6)) * (lit < 1 ? 1 : 0) : 1;
    const pz = 1 + 0.06 * pulse, z = cell * 0.42 * q * pz;
    rr(cx - z, cy - z, z * 2, z * 2, z * 0.35); ctx.fillStyle = lit >= 0.5 ? C.yellow : C.navy; ctx.fill();
    if (lit >= 0.5) szBell(cx, cy, z / 42, C.ink);
    else { circle(cx - z * 0.05, cy, z * 0.42, C.gum); circle(cx + z * 0.15, cy - z * 0.13, z * 0.38, C.navy); }
  }
  ctx.restore();
  return at;
}

/** fog/wake overlay for brain(): call right after brain(x, y, s) with the SAME x, y, s. lit 0..1 = yellow spark stars on the
 *  front (right) half; fog 0..1 = grey cloud puffs over the back (left) half; all 0..1 spreads the fog over the whole brain */
export function szBrainFog(x, y, s, { lit = 0, fog = 0, all = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (lit > 0) {
    ctx.save(); ctx.globalAlpha = clamp(lit);
    for (const [sx, sy, r] of [[130, -120, 34], [200, -20, 26], [90, -40, 22], [170, 70, 20]]) {
      const k = r * (0.85 + 0.15 * Math.sin(t * 8 + sx));
      ctx.beginPath(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, rr2 = i % 2 ? k * 0.35 : k; i ? ctx.lineTo(sx + Math.cos(a) * rr2, sy + Math.sin(a) * rr2) : ctx.moveTo(sx + rr2, sy); } ctx.closePath();
      ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    }
    ctx.restore();
  }
  const puffs = (list, a) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = 0.92 * clamp(a);
    for (const [px, py, r] of list) circle(px + Math.sin(t * 1.3 + px) * 6, py + 6, r * clamp(a * 1.4) + 6, SZ_FOG_D);
    for (const [px, py, r] of list) circle(px + Math.sin(t * 1.3 + px) * 6, py, r * clamp(a * 1.4), SZ_FOG);
    for (const [px, py, r] of list) ell(px - r * 0.3 + Math.sin(t * 1.3 + px) * 6, py - r * 0.45, r * 0.35 * clamp(a * 1.4), r * 0.12, '#D8D4CD');
    ctx.restore();
  };
  puffs([[-190, -40, 80], [-120, -120, 90], [-40, -150, 80], [-150, 50, 85], [-60, 30, 90], [-20, -70, 70]], fog);
  puffs([[60, -150, 80], [150, -80, 85], [200, 20, 70], [110, 40, 80], [40, -40, 70], [160, 120, 60]], all);
  ctx.restore();
}

/** "fog gauge": a half-dial 0..60 MIN with a grey fog wedge filling up to the needle (mins 0..60). ~560x330 px at s = 1,
 *  origin = dial hub. hi 0..1 = yellow halo on the 60 end. sc = pop-in */
export function szFogGauge(x, y, s = 1, { mins = 0, sc = 1, hi = 0 } = {}) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round';
  const R = 250, A0 = Math.PI, a = A0 + Math.PI * clamp(mins / 60);
  ctx.beginPath(); ctx.arc(0, 0, R + 16, Math.PI, TAU); ctx.lineTo(R + 16, 40); ctx.lineTo(-R - 16, 40); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  ctx.beginPath(); ctx.arc(0, 0, R, Math.PI, TAU); ctx.lineTo(R, 24); ctx.lineTo(-R, 24); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  if (mins > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, R - 10, A0, a); ctx.closePath(); ctx.fillStyle = SZ_FOG; ctx.fill();
    for (let i = 0; i < 5; i++) { const aa = A0 + (a - A0) * (i + 0.5) / 5; circle(Math.cos(aa) * (R - 70), Math.sin(aa) * (R - 70), 30, SZ_FOG_D); } }
  if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); ctx.beginPath(); ctx.arc(0, 0, R + 34, -0.32, -0.02); ctx.strokeStyle = C.ink; ctx.lineWidth = 30; ctx.stroke(); ctx.strokeStyle = C.yellow; ctx.lineWidth = 18; ctx.stroke(); ctx.restore(); }
  for (let i = 0; i <= 4; i++) { const aa = A0 + Math.PI * i / 4; line([[Math.cos(aa) * (R - 34), Math.sin(aa) * (R - 34)], [Math.cos(aa) * (R - 6), Math.sin(aa) * (R - 6)]], C.ink, 9); }
  ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
  ctx.fillText('0', -R + 70, -64); ctx.fillText('60', R - 76, -64); ctx.fillText('30', 0, -R + 70);
  ctx.save(); ctx.rotate(a); rr(-14, -12, R - 40, 24, 12); ctx.fillStyle = C.ink; ctx.fill(); rr(R - 110, -12, 70, 24, 12); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  circle(0, 0, 30, C.ink); circle(0, 0, 14, C.red);
  ctx.font = '900 40px Inter'; ctx.fillStyle = C.ink; ctx.fillText('MIN', 0, 80);
  ctx.restore();
}

/** night sleep strip (schematic hypnogram as bottom-aligned bars): deep = tall navy, light = short pale, REM = purple.
 *  The last stretch (u 0.72..1, near morning) is one big REM block. chop 0..1 carves 3 pale "snooze" light-sleep bands into it,
 *  with a bell above each (bells 0..1). x0, y0 = top-left, w x h. Returns { ux: (u) => x, base: y, bands: [x...], rem: [x0, x1, top] } */
export const SZ_BANDS = [0.8, 0.875, 0.95];
export function szSleepStrip(x0, y0, w, h, { chop = 0, bells = 0, sc = 1, lightHi = 0, remHi = 0 } = {}) {
  const ux = (u) => x0 + u * w, base = y0 + h;
  const out = { ux, base, bands: SZ_BANDS.map(ux), rem: [ux(0.72), ux(1), base - h * 0.78] };
  if (sc <= 0) return out;
  ctx.save(); ctx.globalAlpha = clamp(sc);
  rr(x0 - 20, base, w + 40, 14, 7); ctx.fillStyle = C.ink; ctx.fill();
  const SEG = [[0, 0.06, 'l'], [0.06, 0.17, 'd'], [0.17, 0.23, 'l'], [0.23, 0.29, 'r'], [0.29, 0.39, 'd'], [0.39, 0.45, 'l'], [0.45, 0.52, 'r'], [0.52, 0.59, 'l'], [0.59, 0.65, 'd'], [0.65, 0.72, 'l'], [0.72, 1, 'r']];
  const HT = { d: 1, l: 0.42, r: 0.78 }, COL = { d: [SZ_DEEP, '#22326A'], l: [SZ_LIGHT, '#AEBBD3'], r: [SZ_REM, SZ_REM_D] };
  for (const [a, b, k] of SEG) {
    const bx = ux(a) + 3, bw = ux(b) - ux(a) - 6, bh = h * HT[k];
    rr(bx, base - bh, bw, bh, [16, 16, 0, 0]); ctx.fillStyle = COL[k][1]; ctx.fill();
    rr(bx, base - bh, bw - 10, bh, [16, 16, 0, 0]); ctx.fillStyle = COL[k][0]; ctx.fill();
    if (k === 'r' && a >= 0.72 && remHi > 0) { ctx.save(); ctx.globalAlpha = clamp(remHi); rr(bx - 8, base - bh - 8, bw + 16, bh + 8, [22, 22, 0, 0]); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  }
  if (chop > 0) for (const u of SZ_BANDS) {
    const bw = w * 0.04 * clamp(chop), cx = ux(u), bh = h * HT.l;
    ctx.fillStyle = C.bg; ctx.fillRect(cx - bw / 2 - 8 * clamp(chop), base - h, bw + 16 * clamp(chop), h);
    rr(cx - bw / 2, base - bh, bw, bh, [12, 12, 0, 0]); ctx.fillStyle = SZ_LIGHT; ctx.fill();
    if (lightHi > 0) { ctx.save(); ctx.globalAlpha = clamp(lightHi); rr(cx - bw / 2 - 6, base - bh - 6, bw + 12, bh + 6, [16, 16, 0, 0]); ctx.lineWidth = 10; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
  if (bells > 0) for (let i = 0; i < 3; i++) { const b = clamp(bells * 3 - i); if (b > 0) szBell(ux(SZ_BANDS[i]), base - h - 50, 0.9 * (0.6 + 0.4 * b), C.red, b); }
  return out;
}

/** lab-test card: white card, ink rim, header "LAB TEST" with a tiny brain, two score bars: NO SNOOZE (grey) and SNOOZE
 *  (yellow, grows a little with up 0..1, a yellow up arrow on it), fine print "31 REGULAR SNOOZERS · 30 MIN" (rewatch).
 *  ~560x640 px at s = 1, origin = centre. sc = pop-in */
export function szLabCard(x, y, s = 1, { up = 0, sc = 1, fine = 1 } = {}) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  rr(-288, -328, 576, 656, 40); ctx.fillStyle = C.ink; ctx.fill(); rr(-280, -320, 560, 640, 34); ctx.fillStyle = C.white; ctx.fill();
  rr(-280, -320, 560, 100, [34, 34, 0, 0]); ctx.fillStyle = C.ink; ctx.fill();
  brain(-170, -270, 0.17); ctx.font = '900 50px Inter'; ctx.letterSpacing = '3px'; ctx.fillStyle = C.white; ctx.fillText('LAB TEST', 40, -268); ctx.letterSpacing = '0px';
  const base = 170, H0 = 250, u = clamp(up), h2 = H0 + 70 * u;
  line([[-230, base], [230, base]], C.ink, 10);
  rr(-200, base - H0, 150, H0, [18, 18, 0, 0]); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-200, base - H0, 110, H0, [18, 18, 0, 0]); ctx.fillStyle = '#DCD6CB'; ctx.fill();
  rr(50, base - h2, 150, h2, [18, 18, 0, 0]); ctx.fillStyle = SZ_YEL_D; ctx.fill(); rr(50, base - h2, 110, h2, [18, 18, 0, 0]); ctx.fillStyle = C.yellow; ctx.fill();
  if (u > 0) { ctx.save(); ctx.globalAlpha = clamp(u * 2); ctx.translate(125, base - h2 + 70); ctx.beginPath(); ctx.moveTo(0, -38); ctx.lineTo(30, 0); ctx.lineTo(12, 0); ctx.lineTo(12, 34); ctx.lineTo(-12, 34); ctx.lineTo(-12, 0); ctx.lineTo(-30, 0); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  ctx.font = '900 34px Inter'; ctx.fillStyle = C.ink; ctx.fillText('NO', -125, base + 42); ctx.fillText('SNOOZE', -125, base + 78); ctx.fillText('SNOOZE', 125, base + 60);
  if (fine > 0) { ctx.globalAlpha = clamp(fine); ctx.font = '900 22px Inter'; ctx.fillStyle = '#6E6A63'; ctx.fillText('31 REGULAR SNOOZERS · 30 MIN', 0, 290); ctx.globalAlpha = 1; }
  ctx.restore();
}

/** cartoon anger mark (four red curved brackets, ink edge), the "hangry" sign. a = pop-in / alpha */
export function szAnger(x, y, s = 1, a = 1) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * clamp(a, 0, 1.3), s * clamp(a, 0, 1.3)); ctx.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    ctx.save(); ctx.rotate(i * Math.PI / 2);
    ctx.beginPath(); ctx.moveTo(14, -44); ctx.quadraticCurveTo(14, -14, 44, -14);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 22; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

/** next-episode end-card badge for "is hangry real?": white disc, ink ring, a small growling stomach + an anger mark.
 *  ~300 px at s = 1 */
export function szHangryBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  growlStomach(-6, 0, 0.62, { t, growl: 0.4, rings: false });
  szAnger(78, -78, 0.75, 1);
  ctx.restore();
}

// ═════════════════════════ HANGRY SET (2026-11-26 "getting hangry", hg prefix) ═════════════════════════
const HG_WOOD = '#B5653F', HG_WOOD_D = '#9A5333', HG_GREY = '#9A9A9F', HG_GREY_L = '#B9B9BE', HG_SCREEN = '#BFE3F2',
  HG_RED_D = '#A81E2D', HG_LAB = '#FFFFFF', HG_LAB_D = '#E6E9EC', HG_STEEL = '#C9CED4', HG_GLAND = '#FFD43B', HG_GLAND_D = '#E3B92E';

/** plain office desk, front view (wood top + front panel, a drawer handle), no props. Origin = desk-top centre,
 *  w px wide at s = 1 (default 860), front panel runs 560 px down. Draw after a seated hero so it hides his legs */
export function hgDesk(x, y, s = 1, w = 860) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-w / 2, 0, w, 44, 10); ctx.fillStyle = HG_WOOD; ctx.fill(); rr(-w / 2, 30, w, 14, [0, 0, 10, 10]); ctx.fillStyle = HG_WOOD_D; ctx.fill();
  rr(-w / 2 + 20, 44, w - 40, 560, 0); ctx.fillStyle = HG_WOOD_D; ctx.fill(); rr(-w / 2 + 40, 44, w - 80, 560, 0); ctx.fillStyle = HG_WOOD; ctx.fill();
  rr(-60, 110, 120, 22, 11); ctx.fillStyle = HG_WOOD_D; ctx.fill();
  ctx.restore();
}

/** laptop on a desk, turned toward the viewer's left (3/4 view: the screen is visible), screen shows a loading spinner + a
 *  stuck progress bar. Origin = front-centre of the base, sitting on the desk top. ~330x260 px at s = 1. t = film time */
export function hgLaptop(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  // base (a flat slab in perspective)
  ctx.beginPath(); ctx.moveTo(-170, 0); ctx.lineTo(150, 0); ctx.lineTo(120, -34); ctx.lineTo(-120, -34); ctx.closePath(); ctx.fillStyle = HG_GREY; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-160, -6); ctx.lineTo(140, -6); ctx.lineTo(116, -30); ctx.lineTo(-114, -30); ctx.closePath(); ctx.fillStyle = HG_GREY_L; ctx.fill();
  // lid (skewed: the left edge nearer the viewer is taller)
  ctx.beginPath(); ctx.moveTo(-130, -34); ctx.lineTo(120, -34); ctx.lineTo(130, -240); ctx.lineTo(-150, -262); ctx.closePath(); ctx.fillStyle = HG_GREY; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-116, -48); ctx.lineTo(106, -48); ctx.lineTo(114, -228); ctx.lineTo(-134, -246); ctx.closePath(); ctx.fillStyle = HG_SCREEN; ctx.fill();
  // spinner (8 dots, one bright, turning)
  const cx = -8, cy = -158, k = Math.floor(t * 10);
  for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, on = ((i - k) % 8 + 8) % 8; ctx.globalAlpha = 0.25 + 0.75 * (1 - on / 8); circle(cx + Math.cos(a) * 34, cy + Math.sin(a) * 34, 9, C.ink); }
  ctx.globalAlpha = 1;
  rr(-80, -96, 150, 16, 8); ctx.fillStyle = C.white; ctx.fill(); rr(-80, -96, 26, 16, 8); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** open, EMPTY red lunchbox (lid tipped back, only a few crumbs inside). Origin = bottom centre (on the desk top).
 *  ~300x230 px at s = 1. hi 0..1 = little hop */
export function hgLunchbox(x, y, s = 1, { sc = 1, hop = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y - 30 * Math.sin(Math.PI * clamp(hop)) * s); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  // lid tipped back (behind)
  ctx.save(); ctx.translate(-150, -120); ctx.rotate(-0.35);
  rr(0, -110, 300, 110, [24, 24, 6, 6]); ctx.fillStyle = HG_RED_D; ctx.fill(); rr(0, -110, 276, 104, [24, 24, 6, 6]); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
  // inside (dark), crumbs
  rr(-140, -134, 280, 36, 12); ctx.fillStyle = '#7A1622'; ctx.fill();
  for (const [cx, cy] of [[-60, -116], [-20, -112], [40, -118], [80, -110]]) ell(cx, cy, 9, 5, '#E3B92E');
  // box front
  rr(-150, -120, 300, 120, 22); ctx.fillStyle = HG_RED_D; ctx.fill(); rr(-150, -120, 276, 116, 22); ctx.fillStyle = C.red; ctx.fill();
  rr(-24, -96, 48, 22, 7); ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.restore();
}

/** red anger steam: three round puffs rising and growing from (x, y) (over the hero's head), looping on t.
 *  a = amount 0..1 (0 = none, 1 = full; > 1 = flare, bigger + faster). ~240 px wide at s = 1 */
export function hgSteam(x, y, s = 1, t = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const f = Math.max(1, a);
  for (const [dx, ph] of [[-70, 0], [0, 0.33], [70, 0.66]]) {
    const u = ((t * 0.9 * f + ph) % 1 + 1) % 1;                 // 0..1 rise phase
    const r = (18 + 34 * u) * Math.min(a, 1.4), yy = -u * 150 * Math.min(f, 1.3);
    const al = Math.min(1, a) * Math.sin(Math.PI * u) * 0.95;
    ctx.globalAlpha = al;
    circle(dx + Math.sin(u * 6 + dx) * 10, yy, r + 6, HG_RED_D); circle(dx + Math.sin(u * 6 + dx) * 10, yy - 3, r, C.red);
    circle(dx + Math.sin(u * 6 + dx) * 10 - r * 0.3, yy - r * 0.35, r * 0.28, '#F0707C');
  }
  ctx.restore();
}

/** phone with a study survey on the screen: two rows HUNGRY / GRUMPY, each a slider (0..1) with a yellow / red fill.
 *  ~360x700 px at s = 1, origin = centre. ping 0..1 = a little notification bounce */
export function hgSurveyPhone(x, y, s = 1, { hunger = 0, grump = 0, sc = 1, ping = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y - 20 * Math.sin(Math.PI * clamp(ping))); ctx.scale(s * sc, s * sc);
  rr(-180, -350, 360, 700, 50); ctx.fillStyle = C.ink; ctx.fill();
  rr(-156, -320, 312, 640, 30); ctx.fillStyle = C.white; ctx.fill();
  rr(-50, -340, 100, 14, 7); ctx.fillStyle = '#3A3A44'; ctx.fill();
  rr(-156, -320, 312, 90, [30, 30, 0, 0]); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.fillStyle = C.white; ctx.font = '900 34px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CHECK-IN', 0, -274);
  const row = (lab, y0, v, col) => {
    ctx.fillStyle = C.ink; ctx.font = '900 38px Inter'; ctx.textAlign = 'left'; ctx.fillText(lab, -126, y0 - 46);
    rr(-126, y0, 252, 34, 17); ctx.fillStyle = '#E4DCCB'; ctx.fill();
    if (v > 0) { rr(-126, y0, 34 + 218 * clamp(v), 34, 17); ctx.fillStyle = col; ctx.fill(); }
    circle(-109 + 218 * clamp(v), y0 + 17, 26, C.ink); circle(-109 + 218 * clamp(v), y0 + 17, 18, C.white);
  };
  row('HUNGRY?', -110, hunger, C.yellow);
  row('GRUMPY?', 60, grump, C.red);
  rr(-110, 190, 220, 70, 35); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.white; ctx.font = '900 32px Inter'; ctx.textAlign = 'center'; ctx.fillText('SEND', 0, 226);
  ctx.restore();
}

/** donut chart: grey ring with a red slice of frac (0..1) growing clockwise from 12 o'clock. r = outer radius.
 *  inner() draws in the hole (screen px, origin = (x, y)). sc = pop-in */
export function hgDonut(x, y, r, frac, { sc = 1, inner = null } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 12, C.ink); circle(0, 0, r, '#D6CCB8');
  if (frac > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(frac)); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); }
  circle(0, 0, r * 0.58 + 10, C.ink); circle(0, 0, r * 0.58, C.white);
  if (inner) inner();
  ctx.restore();
}

/** small angry/neutral mood face disc: mood 'bad' = red disc, frowning brows + mouth; 'flat' = grey disc, flat mouth;
 *  'calm' = yellow disc, small smile. r = radius px. sc = pop-in */
export function hgMood(x, y, r, mood = 'bad', sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * r / 60, sc * r / 60);
  circle(0, 0, 66, C.ink); circle(0, 0, 58, mood === 'bad' ? C.red : mood === 'calm' ? C.yellow : '#B9B2A6');
  const fg = mood === 'bad' ? C.white : C.ink;
  circle(-20, -6, 8, fg); circle(20, -6, 8, fg);
  ctx.strokeStyle = fg; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath();
  if (mood === 'bad') { ctx.moveTo(-34, -30); ctx.lineTo(-10, -20); ctx.moveTo(34, -30); ctx.lineTo(10, -20); ctx.moveTo(-20, 30); ctx.quadraticCurveTo(0, 14, 20, 30); }
  else if (mood === 'calm') { ctx.moveTo(-20, 20); ctx.quadraticCurveTo(0, 34, 20, 20); }
  else { ctx.moveTo(-20, 24); ctx.lineTo(20, 24); }
  ctx.stroke();
  ctx.restore();
}

/** the study's random symbol: an abstract ink squiggle glyph (always the same shape). ~120 px at s = 1, origin = centre */
export function hgGlyph(x, y, s = 1, col = C.ink) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = col; ctx.lineWidth = 12;
  // a closed wobbly loop with a dot inside, plus a little zig-zag tail: abstract, not a letter or character
  ctx.beginPath(); ctx.ellipse(-12, -6, 40, 30, -0.4, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.arc(-12, -6, 9, 0, TAU); ctx.fillStyle = col; ctx.fill();
  ctx.beginPath(); ctx.moveTo(18, 22); ctx.lineTo(34, 46); ctx.lineTo(48, 26); ctx.lineTo(62, 50); ctx.stroke();
  ctx.beginPath(); ctx.arc(46, -44, 8, 0, TAU); ctx.fill();
  ctx.restore();
}

/** photo card (white card, ink rim, slight drop) showing kind: 'storm' (a mild grey storm cloud + rain dashes = the
 *  "nasty" photo, schematic), 'mug' (a plain white mug = the neutral photo) or 'glyph' (the random symbol).
 *  w x h px at s = 1 = 300 x 240. hi 0..1 = yellow rim flash. sc = pop-in */
export function hgCard(x, y, s = 1, kind = 'glyph', { sc = 1, hi = 0, rot = 0, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  if (hi > 0) { rr(-170, -140, 340, 280, 30); ctx.fillStyle = C.yellow; ctx.globalAlpha = clamp(hi); ctx.fill(); ctx.globalAlpha = 1; }
  rr(-150, -110, 300, 240, 20); ctx.fillStyle = 'rgba(26,26,30,0.18)'; ctx.fill();
  rr(-156, -126, 312, 252, 22); ctx.fillStyle = C.ink; ctx.fill(); rr(-146, -116, 292, 232, 16); ctx.fillStyle = kind === 'storm' ? '#DCE3E8' : C.white; ctx.fill();
  ctx.save(); rr(-146, -116, 292, 232, 16); ctx.clip();
  if (kind === 'storm') {
    for (let i = 0; i < 6; i++) line([[-90 + i * 36, 40], [-102 + i * 36, 70]], C.cyan, 7);
    stormCloud(0, -20, 0.42, t);
  } else if (kind === 'mug') {
    rr(-60, -40, 110, 120, [10, 10, 26, 26]); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-60, -40, 86, 120, [10, 0, 0, 26]); ctx.fillStyle = C.white; ctx.fill();
    ctx.lineWidth = 6; ctx.strokeStyle = C.ink; rr(-60, -40, 110, 120, [10, 10, 26, 26]); ctx.stroke();
    ctx.beginPath(); ctx.arc(52, 16, 28, -1.3, 1.3); ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 6; ctx.strokeStyle = C.white; ctx.stroke();
    line([[-120, 84], [120, 84]], '#D6CCB8', 8);
  } else hgGlyph(0, 0, 1.1);
  ctx.restore();
  ctx.restore();
}

/** BLOOD SUGAR tube: glass tube (ink rim) holding red blood with white sugar cubes; level 0..1 = how full. A dashed
 *  "normal" line at 0.7. ~160x520 px at s = 1, origin = centre. t = film time (cubes bob) */
export function hgSugarTube(x, y, s = 1, level = 1, t = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-90, -270, 180, 540, 70); ctx.fillStyle = C.ink; ctx.fill(); rr(-74, -254, 148, 508, 58); ctx.fillStyle = C.white; ctx.fill();
  const top = lerp(240, -230, clamp(level));
  ctx.save(); rr(-74, -254, 148, 508, 58); ctx.clip();
  ctx.fillStyle = HG_RED_D; ctx.fillRect(-74, top, 148, 520); ctx.fillStyle = C.red; ctx.fillRect(-74, top, 110, 520);
  const N = Math.round(6 * clamp(level));
  for (let i = 0; i < 6; i++) {
    const cy = 200 - i * 70 + Math.sin(t * 3 + i) * 6, cx = (i % 2 ? 18 : -18);
    if (i >= N || cy < top + 22) continue;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(0.3 * (i % 2 ? 1 : -1)); rr(-22, -22, 44, 44, 6); ctx.fillStyle = C.white; ctx.fill(); rr(-22, 8, 44, 14, [0, 0, 6, 6]); ctx.fillStyle = C.gumEdge; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  ctx.setLineDash([16, 12]); line([[-110, lerp(240, -230, 0.7)], [110, lerp(240, -230, 0.7)]], C.ink, 6); ctx.setLineDash([]);
  rr(-50, -230, 16, 300, 8); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill();
  ctx.restore();
}

/** adrenal gland: a small yellow triangular cap (darker rim) that sits on top of a kidney. glow 0..1 = yellow halo.
 *  ~120x80 px at s = 1, origin = base centre */
export function hgAdrenal(x, y, s = 1, glow = 0, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineJoin = 'round';
  if (glow > 0) { ctx.globalAlpha = 0.45 * clamp(glow); ell(0, -34, 100, 70, C.yellow); ctx.globalAlpha = 1; }
  ctx.beginPath(); ctx.moveTo(-64, 6); ctx.quadraticCurveTo(-20, -80, 10, -78); ctx.quadraticCurveTo(50, -60, 64, 6); ctx.closePath();
  ctx.lineWidth = 14; ctx.strokeStyle = HG_GLAND_D; ctx.stroke(); ctx.fillStyle = HG_GLAND; ctx.fill();
  ell(-12, -46, 16, 8, '#FFE680', -0.5);
  ctx.restore();
}

/** hormone dart (graphic): red capsule with an ink edge, a pointed nose and two yellow fins, flying along rot (rad, 0 =
 *  pointing right). ~160x60 px at s = 1. sc = pop-in */
export function hgDart(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(-50, 0); ctx.lineTo(-80, sd * 34); ctx.lineTo(-40, sd * 12); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(-60, -18); ctx.lineTo(40, -18); ctx.lineTo(80, 0); ctx.lineTo(40, 18); ctx.lineTo(-60, 18); ctx.closePath();
  ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke();
  rr(-46, -11, 70, 7, 3); ctx.fillStyle = '#F0707C'; ctx.fill();
  ctx.restore();
}

/** brake pedal (graphic, side view): ink pivot bracket at the top, a grey arm, a black rubber pad. slip 0..1 = the pad
 *  swings loose and droops (bolt pops out). ~200x300 px at s = 1, origin = pivot */
export function hgPedal(x, y, s = 1, slip = 0, t = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  const u = clamp(slip);
  rr(-50, -40, 100, 60, 14); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); ctx.translate(10 * u, 110 * u); ctx.rotate(0.15 + 0.55 * u + Math.sin(t * 9) * 0.04 * u);
  line([[0, 0], [10, 200]], C.ink, 34); line([[0, 0], [10, 200]], '#8A95A0', 22);
  ctx.save(); ctx.translate(10, 220); ctx.rotate(-0.2); rr(-80, -30, 160, 60, 18); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = -2; i <= 2; i++) line([[i * 26, -16], [i * 26, 16]], '#3A3A44', 8);
  ctx.restore();
  ctx.restore();
  if (u > 0.05) { circle(70 + 30 * u, 40 + 140 * u * u, 14, C.ink); circle(70 + 30 * u, 40 + 140 * u * u, 7, '#8A95A0'); }
  else circle(0, 0, 14, '#8A95A0');
  ctx.restore();
}

/** (L) white lab room background: white wall with pale tiles, a long steel bench at bench y, floor below */
export function hgLab(bench = 1080) {
  fillAll(HG_LAB);
  ctx.strokeStyle = HG_LAB_D; ctx.lineWidth = 5;
  for (let y = -200; y < bench; y += 120) { ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  for (let r = 0, y = -200; y < bench; y += 120, r++) for (let x = -300 + (r % 2) * 60; x < W + 300; x += 120) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + 120); ctx.stroke(); }
  ctx.fillStyle = '#E4DCCB'; ctx.fillRect(-300, bench + 40, W + 600, H);
  rr(-300, bench, W + 600, 46, 0); ctx.fillStyle = HG_STEEL; ctx.fill(); ctx.fillStyle = '#A9B0B8'; ctx.fillRect(-300, bench + 34, W + 600, 12);
}

/** big index fingertip pointing up (palm side, skin, nail hidden), with nerve endings inside: small dots that light
 *  yellow and fire red pain zaps when zap 0..1. ~260x520 px at s = 1, origin = pad centre. t = film time */
export function hgFingertip(x, y, s = 1, { zap = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const body = () => { ctx.beginPath(); ctx.moveTo(-120, 420); ctx.lineTo(-120, -40); ctx.arc(0, -40, 120, Math.PI, TAU); ctx.lineTo(120, 420); ctx.closePath(); };
  body(); ctx.fillStyle = C.skinShade; ctx.fill();
  ctx.save(); body(); ctx.clip(); rr(-120, -170, 200, 600, 100); ctx.fillStyle = C.skin; ctx.fill();
  for (const yy of [170, 200]) line([[-90, yy], [70, yy - 6]], C.skinShade, 6);
  for (let i = 0; i < 16; i++) {
    const a = rnd(i + 3) * TAU, rr0 = 20 + rnd(i + 9) * 80, dx = Math.cos(a) * rr0, dy = -40 + Math.sin(a) * rr0 * 0.9;
    const lit = clamp(zap * 2 - rnd(i + 21));
    circle(dx, dy, 10 + 4 * lit, lit > 0.05 ? C.yellow : C.pinkDark);
  }
  ctx.restore();
  ctx.restore();
  if (zap > 0) painZap(x, y - 60 * s * sc, 1.1 * s * sc, clamp(zap), t, [-2.6, -2.0, -1.1, -0.5]);
}

/** a sheet of paper standing on its edge, thin side toward the viewer: white with ink rim, its sharp top edge
 *  highlighted. ~360x260 px at s = 1, origin = centre */
export function hgPaper(x, y, s = 1, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-186, -136, 372, 272, 8); ctx.fillStyle = C.ink; ctx.fill(); rr(-176, -126, 352, 252, 4); ctx.fillStyle = C.white; ctx.fill();
  for (let i = 0; i < 5; i++) line([[-140, -70 + i * 40], [120 - (i === 4 ? 100 : 0), -70 + i * 40]], '#D6CCB8', 8);
  line([[-176, -126], [176, -126]], C.cyan, 6);
  ctx.restore();
}

/** round badge for the paper-cut tease (white disc, ink ring): a fingertip next to a paper corner + a red pain zap.
 *  ~260 px at s = 1. sc = pop-in */
export function hgPaperBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 130, C.ink); circle(0, 0, 118, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 118, 0, TAU); ctx.clip();
  hgPaper(52, 40, 0.5, -0.4);
  hgFingertip(-34, 20, 0.42, { zap: 0, t });
  ctx.restore();
  painZap(-34, -20, 0.55, 1, t, [-2.6, -1.6, -0.6]);
  ctx.restore();
}

// ═════════════════════════ PAPER-CUT SET (2026-11-26 "what happens when you get a paper cut?", prefix pc) ═════════════════════════
const PC_RED_D = '#A81E2D';

/** white paper card (graphic-light, no outline) whose top edge (the cutting edge) runs from (x0, yL) to (x1, yR); h px tall.
 *  Faint sky ruled lines, a grey edge shade. Returns edgeY(x) = the edge height at x */
export function pcPaper(x0, yL, x1, yR, h = 380) {
  const ey = (x) => lerp(yL, yR, (x - x0) / (x1 - x0));
  ctx.beginPath(); ctx.moveTo(x0 + 10, yL + 10); ctx.lineTo(x1 + 10, yR + 10); ctx.lineTo(x1 + 10, yR + h + 10); ctx.lineTo(x0 + 10, yL + h + 10); ctx.closePath();
  ctx.fillStyle = C.gumEdge; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, yL); ctx.lineTo(x1, yR); ctx.lineTo(x1, yR + h); ctx.lineTo(x0, yL + h); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill();
  for (let k = 1; k * 62 < h - 20; k++) line([[x0 + 30, yL + k * 62], [x1 - 30, yR + k * 62]], C.sky, 4);
  line([[x0, yL + 3], [x1, yR + 3]], C.gumEdge, 6);
  return ey;
}

const pcFingerPath = (R, len) => {
  ctx.beginPath(); ctx.moveTo(0, R); ctx.arc(0, 0, R, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(len, -R * 1.08); ctx.lineTo(len, R * 1.08); ctx.closePath();
};
/** endings of the fingertip nerve map, in finger-local coords (tip cap centre = origin, axis +x). Same set every call */
const pcTipEnds = (R) => {
  const E = [];
  for (let i = 0; i < 15; i++) { const a = Math.PI / 2 + Math.PI * (i + 0.5) / 15; E.push([Math.cos(a) * (R - 16), Math.sin(a) * (R - 16)]); }
  for (let i = 0; i < 9; i++) { const a = Math.PI / 2 + Math.PI * (i + 0.5) / 9; E.push([Math.cos(a) * (R - 46), Math.sin(a) * (R - 46)]); }
  for (let k = 0; k < 7; k++) for (const sd of [-1, 1]) E.push([22 + k * 44 + (sd > 0 ? 18 : 0), sd * (R - 16 - 8 * rnd(k * 3 + sd))]);
  return E;
};

/** big index finger, side view (skin, flat): tip cap centre at (cx, cy), radius 105*s, the finger runs off along ang
 *  (radians, toward the knuckle; len px local). Local +y side = the pad. o = { nerves 0..1 (cyan nerve map glowing through
 *  the pad, endings pulse with t), zing 0..1 (the endings flash yellow), cut 0..1 (thin red line growing along the pad just
 *  above the underside, near the tip), dots 0..3 (schematic red dots along it, one by one), t, len } */
export function pcFinger(cx, cy, s, ang, { nerves = 0, zing = 0, cut = 0, dots = 0, t = 0, len = 1200 } = {}) {
  const R = 105;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(s, s);
  pcFingerPath(R, len); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); pcFingerPath(R, len); ctx.clip();
  ctx.fillStyle = C.skinShade; ctx.fillRect(-R - 10, R * 0.5, len + 20, R);
  ell(-R * 0.15, R * 0.62, R * 0.8, R * 0.3, C.skinShade);
  ctx.restore();
  // nail (top side, near the tip)
  ctx.save(); ctx.beginPath(); ctx.ellipse(70, -R + 18, 110, 30, 0, 0, TAU); ctx.fillStyle = C.pinkLight; ctx.globalAlpha = 0.75; ctx.fill(); ctx.restore();
  line([[-30, -R + 34], [175, -R + 30]], C.skinShade, 6);
  // knuckle creases
  for (const kx of [380, 410, 780, 805]) { ctx.beginPath(); ctx.moveTo(kx, -R * 1.02); ctx.quadraticCurveTo(kx - 18, -R * 0.65, kx, -R * 0.35); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
  if (nerves > 0) {
    ctx.save(); ctx.globalAlpha = clamp(nerves); ctx.lineCap = 'round';
    const cords = [[[520, 38], [260, 40], [80, 26]], [[520, 66], [300, 70], [120, 62]]];
    for (const P of cords) line(P, C.cyan, 7);
    const E = pcTipEnds(R);
    E.forEach(([ex, ey], i) => {
      const bx = clamp(ex + 70, 60, 300), by = ey > 0 ? 50 : 30;
      ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2, by + (ey - by) * 0.2, ex, ey);
      ctx.strokeStyle = C.cyan; ctx.lineWidth = 3.5; ctx.stroke();
    });
    E.forEach(([ex, ey], i) => {
      const p = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.7);
      circle(ex, ey, 6.5 + 2 * p + 4 * zing, zing > 0.5 ? C.yellow : C.cyan);
    });
    ctx.restore();
  }
  if (cut > 0) {
    const L = 190 * clamp(cut);
    const P = []; for (let k = 0; k <= 10; k++) { const u = k / 10, x = -70 + L * u; P.push([x, R * 0.86 - 10 * Math.sin(u * Math.PI) * clamp(cut)]); }
    line(P, PC_RED_D, 8); line(P, C.red, 4);
    for (let k = 0; k < 3; k++) if (dots > k) { const a = clamp(dots - k); const q = P[Math.round(2 + k * 3)]; circle(q[0], q[1] + 16 * a, 10 * a, C.red); }
  }
  ctx.restore();
}

/** x-ray finger (whole finger in x-ray mode): navy body, cyan outline, three cyan phalanx bones, two nerve cords running to a
 *  dense map of branches and endings in the tip. Same local frame as pcFinger (tip cap centre (cx, cy), axis along ang).
 *  packed 0..1 = how many tip endings show (30% at 0, all at 1), lit 0..1 = endings flash yellow + signals race up the cords,
 *  t = film time, len = local length */
export function pcFingerX(cx, cy, s, ang, { packed = 1, lit = 0, t = 0, len = 1200 } = {}) {
  const R = 105;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(ang); ctx.scale(s, s);
  pcFingerPath(R, len); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
  ctx.save(); pcFingerPath(R, len); ctx.clip();
  ctx.globalAlpha = 0.32;
  for (const [a, b, wd] of [[-20, 230, 62], [280, 560, 72], [600, len + 40, 80]]) { rr(a, -wd / 2, b - a, wd, wd / 2); ctx.fillStyle = C.cyan; ctx.fill(); }
  ctx.globalAlpha = 1;
  for (const [a, b, wd] of [[-20, 230, 62], [280, 560, 72], [600, len + 40, 80]]) { rr(a, -wd / 2, b - a, wd, wd / 2); ctx.lineWidth = 5; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  for (const sd of [-1, 1]) line([[len, sd * 72], [400, sd * 70], [120, sd * 58], [40, sd * 40]], C.cyan, 9);
  const E = pcTipEnds(R), n = Math.round(E.length * lerp(0.3, 1, clamp(packed)));
  const order = E.map((e, i) => [rnd(i * 7 + 2), i]).sort((a, b) => a[0] - b[0]).map((v) => v[1]);
  for (let j = 0; j < n; j++) {
    const i = order[j], [ex, ey] = E[i], sd = ey >= 0 ? 1 : -1, bx = clamp(ex + 80, 60, 360), by = sd * 58;
    ctx.beginPath(); ctx.moveTo(bx, by); ctx.quadraticCurveTo((bx + ex) / 2 + 10, (by + ey) / 2, ex, ey); ctx.strokeStyle = C.cyan; ctx.lineWidth = 4; ctx.stroke();
  }
  for (let j = 0; j < n; j++) {
    const i = order[j], [ex, ey] = E[i], p = 0.5 + 0.5 * Math.sin(t * 6 + i * 1.3), g = clamp(lit) * (0.6 + 0.4 * p);
    circle(ex, ey, 8 + 2 * p + 5 * g, g > 0.3 ? C.yellow : C.cyan); circle(ex, ey, 3.5, C.white);
  }
  if (lit > 0) for (let k = 0; k < 4; k++) for (const sd of [-1, 1]) {   // signals racing toward the hand
    const u = ((t * 1.6 + k / 4 + (sd > 0 ? 0.12 : 0)) % 1), x = lerp(60, len, u);
    ctx.globalAlpha = clamp(lit); circle(x, sd * lerp(45, 72, u), 13, C.yellow); ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.restore();
}

/** nerve map panel (x-ray look, inside the skin): navy rounded panel with cyan border, wavy cyan nerve trunks and endings
 *  on a jittered grid of spacing `step` px (small = dense, big = sparse). slice 0..1 draws a yellow slice across the middle
 *  (fixed length sliceLen, centred), lit 0..1 lights the endings within the slice band yellow. sc = pop-in.
 *  Returns the number of endings hit by the slice. seed changes the layout */
export function pcNerveMap(cx, cy, w, h, { step = 70, seed = 1, slice = 0, lit = 0, sliceLen = 300, t = 0, sc = 1 } = {}) {
  const E = [];
  const nx = Math.max(1, Math.floor(w / step)), ny = Math.max(1, Math.floor(h / step));
  for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) {
    const k = seed * 101 + i * 13 + j * 7;
    E.push([-w / 2 + (i + 0.5) * w / nx + (rnd(k) - 0.5) * step * 0.55, -h / 2 + (j + 0.5) * h / ny + (rnd(k + 5) - 0.5) * step * 0.55]);
  }
  const band = 26, inBand = (e) => Math.abs(e[1]) < band && Math.abs(e[0]) < sliceLen / 2;
  if (!E.some(inBand)) { let b = 0; E.forEach((e, i) => { if (Math.abs(e[0]) < sliceLen / 2 && Math.abs(e[1]) < Math.abs(E[b][1])) b = i; }); E[b] = [E[b][0], 10]; }
  const hits = E.filter(inBand).length;
  if (sc <= 0) return hits;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  rr(-w / 2, -h / 2, w, h, 36); ctx.fillStyle = C.xnavy; ctx.fill();
  ctx.save(); rr(-w / 2, -h / 2, w, h, 36); ctx.clip();
  const nT = Math.max(1, Math.round(h / (step * 2.4))), TY = [];
  for (let k = 0; k < nT; k++) TY.push(-h / 2 + h * (k + 0.5) / nT + (nT === 1 ? -h * 0.18 : 0));
  const ty = (k, x) => TY[k] + Math.sin(x / 70 + k * 2 + seed) * 14;
  ctx.globalAlpha = 0.6;
  for (let k = 0; k < nT; k++) { const P = []; for (let x = -w / 2 - 10; x <= w / 2 + 10; x += 20) P.push([x, ty(k, x)]); line(P, C.cyan, 7); }
  ctx.globalAlpha = 1;
  E.forEach(([ex, ey], i) => {
    let kb = 0; TY.forEach((y, k) => { if (Math.abs(y - ey) < Math.abs(TY[kb] - ey)) kb = k; });
    const by = ty(kb, ex - 20);
    ctx.beginPath(); ctx.moveTo(ex - 20, by); ctx.quadraticCurveTo(ex - 22, (by + ey) / 2, ex, ey); ctx.strokeStyle = C.cyan; ctx.lineWidth = 4; ctx.lineCap = 'round'; ctx.stroke();
  });
  if (slice > 0) {
    const a = -sliceLen / 2, b = a + sliceLen * clamp(slice);
    line([[a, 0], [b, 0]], C.ink, 20); line([[a, 0], [b, 0]], C.yellow, 10);
  }
  E.forEach((e, i) => {
    const p = 0.5 + 0.5 * Math.sin(t * 5 + i * 1.9), on = inBand(e) && lit > 0;
    if (on) circle(e[0], e[1], 22 * clamp(lit), C.ink);
    circle(e[0], e[1], on ? 16 * clamp(lit, 0.5, 1) : 8 + 2 * p, on ? C.yellow : C.cyan); circle(e[0], e[1], 3.5, C.white);
  });
  ctx.restore();
  rr(-w / 2, -h / 2, w, h, 36); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke();
  ctx.restore();
  return hits;
}

/** skin swatch panel (graphic, ink outline): kind 'tip' = fingertip pad with a fingerprint whorl, 'back' = back skin with the
 *  spine groove and shoulder-blade curves. cut 0..1 draws a thin red slice of sliceLen px across the centre. sc = pop-in */
export function pcSkinPanel(cx, cy, w, h, kind, { cut = 0, sliceLen = 260, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, 44); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -h / 2, w, h, 38); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); rr(-w / 2, -h / 2, w, h, 38); ctx.clip(); ctx.lineCap = 'round';
  if (kind === 'tip') {
    for (let k = 1; k < 12; k++) { ctx.beginPath(); ctx.ellipse(0, h * 0.06, k * 22, k * 30, 0, Math.PI * 1.05, Math.PI * 1.95 + (k % 3) * 0.3); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.stroke(); }
    for (let k = 1; k < 7; k++) { ctx.beginPath(); ctx.ellipse(0, h * 0.06, k * 22, k * 26, 0, 0.1, Math.PI - 0.1); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.stroke(); }
  } else {
    line([[0, -h / 2 - 10], [0, h / 2 + 10]], C.skinShade, 16);
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * w * 0.18, -h * 0.42); ctx.quadraticCurveTo(sd * w * 0.42, -h * 0.3, sd * w * 0.3, h * 0.02); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke(); }
  }
  ctx.restore();
  if (cut > 0) { const a = -sliceLen / 2, b = a + sliceLen * clamp(cut); line([[a, 0], [b, 0]], PC_RED_D, 10); line([[a, 0], [b, 0]], C.red, 5); }
  ctx.restore();
}

/** flat white ruler (ink outline, ink ticks every len/10, long ticks at the ends + middle), centred at (x, y). sc = pop-in */
export function pcRuler(x, y, len, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-len / 2 - 30, -38, len + 60, 76, 14); ctx.fillStyle = C.ink; ctx.fill();
  rr(-len / 2 - 24, -32, len + 48, 64, 10); ctx.fillStyle = C.white; ctx.fill();
  for (let k = 0; k <= 10; k++) { const xx = -len / 2 + len * k / 10, L = k % 5 === 0 ? 40 : 22; line([[xx, -32], [xx, -32 + L]], C.ink, 5); }
  ctx.restore();
}

/** skin cross-section (macro, flat): air on top, skin-tone outer layer with a wavy base, pink dermis below with tiny red
 *  capillary loops rising into each bump and a deep red vessel. crowd 0..1 adds loops (4 → 15), cut 0..1 pushes a thin ink
 *  slice down from the surface at cutX (local px from the centre) into the loops, dots 0..3 = schematic red dots on the
 *  surface beside it, t = film time (cells drift). Centre (cx, cy), w x h px, ink outline. Returns { surf, loops: y of the
 *  loop tips } (screen px) */
export function pcSkinSection(cx, cy, w, h, { crowd = 1, cut = 0, cutX = 0, dots = 0, t = 0, sc = 1 } = {}) {
  const top = -h / 2, surf = top + h * 0.16, base = top + h * 0.42, deep = top + h * 0.8;
  const out = { surf: cy + surf * sc, loops: cy + (base - 44) * sc };
  if (sc <= 0) return out;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  rr(-w / 2 - 10, top - 10, w + 20, h + 20, 46); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-w / 2, top, w, h, 38); ctx.clip();
  ctx.fillStyle = C.bg; ctx.fillRect(-w / 2, top, w, h);
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-w / 2, surf, w, h);
  ctx.fillStyle = C.pink; ctx.fillRect(-w / 2, deep - 30, w, h);
  const NB = 15, bw = w / NB;
  ctx.beginPath(); ctx.moveTo(-w / 2, surf);
  for (let x = -w / 2; x <= w / 2; x += 8) { const u = (x + w / 2) / bw; ctx.lineTo(x, base - 34 * (0.5 + 0.5 * Math.cos(u * TAU))); }
  ctx.lineTo(w / 2, surf); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.fillStyle = C.skinShade; ctx.fillRect(-w / 2, surf, w, 16);
  // deep vessel
  line([[-w / 2 - 10, deep], [w / 2 + 10, deep]], PC_RED_D, 46); line([[-w / 2 - 10, deep], [w / 2 + 10, deep]], C.red, 34);
  for (let k = 0; k < 6; k++) { const x = -w / 2 + (((t * 0.15 + k / 6) % 1) * (w + 40)) - 20; ell(x, deep, 16, 9, PC_RED_D); }
  // capillary loops: one per bump; crowd adds them in a spread-out order
  const order = [7, 2, 12, 4, 10, 0, 14, 6, 9, 1, 13, 3, 11, 5, 8];
  const nL = Math.round(lerp(4, 15, clamp(crowd))), grow = (lerp(4, 15, clamp(crowd)) - nL + 1);
  for (let j = 0; j < Math.min(15, Math.ceil(lerp(4, 15, clamp(crowd)))); j++) {
    const i = order[j], x = -w / 2 + (i + 0.5) * bw, g = j < nL ? 1 : clamp(grow), tipY = lerp(deep, base - 40, g);
    if (g <= 0) continue;
    ctx.beginPath(); ctx.moveTo(x - 11, deep); ctx.lineTo(x - 11, tipY + 11); ctx.arc(x, tipY + 11, 11, Math.PI, 0); ctx.lineTo(x + 11, deep);
    ctx.strokeStyle = PC_RED_D; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.stroke();
  }
  if (cut > 0) {
    const d = lerp(surf, base - 30, clamp(cut));
    ctx.beginPath(); ctx.moveTo(cutX - 12, surf - 2); ctx.lineTo(cutX, d); ctx.lineTo(cutX + 12, surf - 2); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  }
  ctx.restore();
  for (let k = 0; k < 3; k++) if (dots > k) { const a = clamp(dots - k); circle(cutX - 40 + k * 40, surf - 16, 15 * a, PC_RED_D); circle(cutX - 40 + k * 40, surf - 16, 11 * a, C.red); }
  ctx.restore();
  return out;
}

/** plaster strip (prop, flat): off-white strip with rounded ends, a white pad in the middle and little breathing holes.
 *  w x h px centred at (x, y), rotated by rot. sc = pop-in */
export function pcBandage(x, y, w, h, rot = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  rr(-w / 2 - 5, -h / 2 - 5, w + 10, h + 10, Math.min(w, h) / 2 + 5); ctx.fillStyle = C.gumEdge; ctx.fill();
  rr(-w / 2, -h / 2, w, h, Math.min(w, h) / 2); ctx.fillStyle = C.gum; ctx.fill();
  const pw = w > h ? w * 0.36 : w * 0.78, ph = w > h ? h * 0.78 : h * 0.36;
  rr(-pw / 2, -ph / 2, pw, ph, 10); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.gumEdge; ctx.stroke();
  for (const sd of [-1, 1]) for (let k = 0; k < 6; k++) {
    const u = 0.62 + (k % 3) * 0.12, v = k < 3 ? -0.22 : 0.22;
    if (w > h) circle(sd * u * w / 2, v * h, 5, C.gumEdge); else circle(v * w, sd * u * h / 2, 5, C.gumEdge);
  }
  ctx.restore();
}

/** guard shield (graphic): ink outline, blue shield with a lighter inner face, optional white label. ~300x330 px at s = 1 */
export function pcShield(x, y, s = 1, { sc = 1, label = '', rot = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round';
  const P = (k) => { ctx.beginPath(); ctx.moveTo(0, -150 * k); ctx.quadraticCurveTo(70 * k, -100 * k, 135 * k, -110 * k); ctx.lineTo(135 * k, -10 * k);
    ctx.bezierCurveTo(135 * k, 90 * k, 60 * k, 140 * k, 0, 165 * k); ctx.bezierCurveTo(-60 * k, 140 * k, -135 * k, 90 * k, -135 * k, -10 * k); ctx.lineTo(-135 * k, -110 * k); ctx.quadraticCurveTo(-70 * k, -100 * k, 0, -150 * k); ctx.closePath(); };
  P(1); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.shirtShade; ctx.fill();
  ctx.save(); ctx.translate(-8, -6); P(0.88); ctx.fillStyle = C.shirt; ctx.fill(); ctx.restore();
  ell(-62, -80, 26, 12, C.white + '66', -0.5);
  if (label) { ctx.font = '900 62px Inter'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, -4, 10); }
  ctx.restore();
}

/** "glitch" sign (graphic): a red warning triangle cut into horizontal slices that jitter sideways (a broken signal).
 *  t = film time, sc = pop-in, amt 0..1 = glitch strength. ~330 px at s = 1 */
export function pcGlitch(x, y, s = 1, { t = 0, sc = 1, amt = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const cuts = [-160, -70, -20, 40, 85, 140];
  for (let k = 0; k < cuts.length - 1; k++) {
    const off = amt * 26 * Math.sin(Math.floor(t * 9) * 1.7 + k * 2.3);
    ctx.save(); ctx.beginPath(); ctx.rect(-200, cuts[k], 400, cuts[k + 1] - cuts[k]); ctx.clip();
    ctx.translate(off, 0); warning(0, 0, 1); ctx.restore();
  }
  ctx.restore();
}

/** calm clinic (graphic): white building front with ink outline, a red-cross sign above a blue door, two windows.
 *  open 0..1 swings the door in (yellow light inside), sc = pop-in. ~460x520 px at s = 1, origin = centre (door base ~ +260) */
export function pcClinic(x, y, s = 1, { open = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-230, -200, 460, 460, 20); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-260, -190); ctx.lineTo(0, -300); ctx.lineTo(260, -190); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ctx.stroke();
  circle(0, -110, 62, C.ink); circle(0, -110, 52, C.white); rr(-14, -146, 28, 72, 4); ctx.fillStyle = C.red; ctx.fill(); rr(-36, -124, 72, 28, 4); ctx.fill();
  for (const sd of [-1, 1]) { rr(sd * 160 - 50, -30, 100, 90, 10); ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 9; ctx.stroke(); }
  rr(-75, 40, 150, 220, [14, 14, 0, 0]); ctx.fillStyle = C.yellow; ctx.fill();
  const dw = 150 * (1 - 0.8 * clamp(open));
  rr(-75, 40, dw, 220, [14, 14, 0, 0]); ctx.fillStyle = C.shirt; ctx.fill(); ctx.lineWidth = 9; ctx.stroke();
  circle(-75 + dw - 22, 160, 9, C.yellow);
  rr(-75, 40, 150, 220, [14, 14, 0, 0]); ctx.lineWidth = 9; ctx.stroke();
  ctx.restore();
}

/** next-episode end-card badge for "why soreness waits days to hit": white disc, ink ring, a flexed skin arm with a red
 *  pain zap on the biceps. ~300 px at s = 1 */
export function pcSoreBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  pcFlexArm(-10, 30, 0.9, 1);
  painZap(-30, -20, 0.42, 1, t);
  ctx.restore();
}

/** flexed arm (skin, flat): upper arm across, forearm up, fist, biceps bump (pump 0..1 swells it). Origin = elbow-ish centre */
export function pcFlexArm(x, y, s = 1, pump = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  line([[-120, 40], [40, 40]], C.skin, 70); line([[40, 40], [70, -80]], C.skin, 60);
  ell(-30, 10 - 6 * pump, 62 + 8 * pump, 38 + 12 * pump, C.skin);
  ell(-30, 30, 58, 14, C.skinShade);
  circle(76, -102, 42, C.skin); line([[50, -120], [96, -126]], C.skinShade, 6);
  line([[-165, 40], [-112, 40]], C.shirt, 84);
  ctx.restore();
}

// ═════════════════════════ SORE MUSCLES SET (2026-11-27 "sore muscles days later", prefix sm) ═════════════════════════
// Delayed-fuse explainer: dumbbell with a lit fuse, x-ray rope-fibre biceps, schematic fibre nicks (no gore) that get
// inflamed, lactic-acid bottle, stairs + handrail, lunge / downhill icons, ache meter, voice badge (next topic: recorded voice).
const SM_STEEL = '#9A9A9F', SM_STEEL_D = '#77777E', SM_PLATE = '#3A3A44', SM_PLATE_L = '#5A6573', SM_PLATE_LH = '#7D8896',
  SM_CORD = '#8A6A48', SM_CORD_L = '#B08A5E', SM_ROPE = '#16405F', SM_ACID = '#E6D96A', SM_ACID_D = '#CDBF4E', SM_GLASS = '#E8F4F8',
  SM_GLASS_D = '#C9DDE5', SM_STEP = '#E4DCCB', SM_STEP_D = '#CFC4AE', SM_STEP_E = '#B9AD95', SM_WOOD = '#B5653F', SM_WOOD_D = '#9A5333';

/** hand-held dumbbell (flat steel bar, plates). light = slate plates (readable on the x-ray navy), plates 1 | 2 (2 = an extra,
 *  bigger plate each side: the heavier load). ~300x130 px at s = 1 (plates: 2 → ~380 wide), origin = grip centre.
 *  Returns the right outer end [x, y] (fuse anchor) in screen px */
export function smDumbbell(x, y, s = 1, { rot = 0, sc = 1, plates = 1, light = false, extra = 1 } = {}) {
  const ex = plates > 1 ? 196 : 168;
  const out = [x + Math.cos(rot) * ex * s * sc, y + Math.sin(rot) * ex * s * sc];
  if (sc <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  const P = light ? SM_PLATE_L : SM_PLATE, PH = light ? SM_PLATE_LH : '#55555F';
  rr(-120, -14, 240, 28, 14); ctx.fillStyle = SM_STEEL; ctx.fill(); rr(-120, 2, 240, 12, [0, 0, 14, 14]); ctx.fillStyle = SM_STEEL_D; ctx.fill();
  for (const sd of [-1, 1]) {
    rr(sd * 110 - 30, -62, 60, 124, 18); ctx.fillStyle = P; ctx.fill(); rr(sd * 110 - 20, -52, 16, 46, 8); ctx.fillStyle = PH; ctx.fill();
    rr(sd * 150 - 18, -42, 36, 84, 14); ctx.fillStyle = P; ctx.fill();
    if (plates > 1 && extra > 0) {
      const k = clamp(extra), ox = sd * 184;
      ctx.save(); ctx.translate(ox, 0); ctx.scale(1, k);
      rr(-14, -82, 28, 164, 12); ctx.fillStyle = SM_PLATE; ctx.fill(); rr(-8, -72, 9, 60, 5); ctx.fillStyle = '#55555F'; ctx.fill();
      ctx.restore();
    }
  }
  ctx.restore();
  return out;
}

/** burning fuse: a tan cord along pts (screen px) with dark twist ticks, and a flickering spark at the last point.
 *  spark 0..1 = spark size (0 = unlit), a = alpha, t = film/scene time (flicker; a pure function of t) */
export function smFuse(pts, t = 0, { spark = 1, a = 1 } = {}) {
  if (a <= 0 || pts.length < 2) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  line(pts, SM_CORD, 16); line(pts, SM_CORD_L, 7);
  for (let i = 0; i < pts.length - 1; i++) {
    const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], L = Math.hypot(x1 - x0, y1 - y0), n = Math.floor(L / 22);
    for (let k = 1; k < n; k++) { const f = k / n, px = lerp(x0, x1, f), py = lerp(y0, y1, f), nx = -(y1 - y0) / L, ny = (x1 - x0) / L; line([[px - nx * 6 - ny * 3, py - ny * 6 + nx * 3], [px + nx * 6 + ny * 3, py + ny * 6 - nx * 3]], SM_WOOD_D, 3); }
  }
  const [sx, sy] = pts[pts.length - 1], sp = clamp(spark);
  if (sp > 0) {
    ctx.translate(sx, sy); ctx.scale(sp, sp);
    for (let k = 0; k < 8; k++) {
      const an = k * TAU / 8 + 0.2, len = 34 + 18 * Math.abs(Math.sin(t * 23 + k * 1.7));
      line([[Math.cos(an) * 12, Math.sin(an) * 12], [Math.cos(an) * len, Math.sin(an) * len]], C.ink, 11);
      line([[Math.cos(an) * 12, Math.sin(an) * 12], [Math.cos(an) * len, Math.sin(an) * len]], C.yellow, 6);
    }
    circle(0, 0, 20, C.ink); circle(0, 0, 16, C.yellow); circle(0, 0, 8 + 2 * Math.sin(t * 31), C.red); circle(-4, -4, 3, C.white);
  }
  ctx.restore();
}

/** x-ray biceps of rope-like fibres between (sx, sy) shoulder and (ex, ey) elbow: navy spindle with a cyan rim, 4 cyan rope
 *  strands (diagonal twist ticks). w = belly width px, bulge 0..1 (curl = fatter). For the x-ray hero (draw after man()) */
export function smBicep(sx, sy, ex, ey, { w = 70, bulge = 0.6 } = {}) {
  const L = Math.hypot(ex - sx, ey - sy), ang = Math.atan2(ey - sy, ex - sx), hw = w * (0.8 + 0.35 * clamp(bulge)) / 2;
  ctx.save(); ctx.translate(sx, sy); ctx.rotate(ang); ctx.lineCap = 'round';
  const body = () => { ctx.beginPath(); ctx.moveTo(L * 0.06, 0); ctx.bezierCurveTo(L * 0.3, -hw * 1.5, L * 0.7, -hw * 1.5, L * 0.94, 0); ctx.bezierCurveTo(L * 0.7, hw * 1.2, L * 0.3, hw * 1.2, L * 0.06, 0); ctx.closePath(); };
  body(); ctx.fillStyle = C.cyan; ctx.fill();
  ctx.save(); ctx.translate(L * 0.5, -hw * 0.08); ctx.scale(0.9, 0.84); ctx.translate(-L * 0.5, hw * 0.08); body(); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.restore();
  ctx.save(); body(); ctx.clip();
  for (let r = 0; r < 4; r++) {
    const oy = lerp(-hw * 0.82, hw * 0.55, r / 3);
    ctx.beginPath(); ctx.moveTo(L * 0.12, oy * 0.4); ctx.quadraticCurveTo(L * 0.5, oy * 1.15, L * 0.88, oy * 0.4); ctx.strokeStyle = SM_ROPE; ctx.lineWidth = hw * 0.36; ctx.stroke();
    for (let k = 1; k < 12; k++) { const u = k / 12, px = L * lerp(0.12, 0.88, u), py = lerp(oy * 0.4, oy * 1.15, 1 - Math.pow(2 * u - 1, 2)); line([[px - 7, py + hw * 0.13], [px + 7, py - hw * 0.13]], C.cyan, 4); }
  }
  ctx.restore(); ctx.restore();
}

/** close-up of rope-like muscle fibres (x-ray cyan on navy), horizontal, n strands filling w x h centred at (x, y).
 *  nicks = [[u 0..1 along, strand index]], tear 0..1 = how open the nicks are (schematic notches + a few frayed threads,
 *  no gore), inflame 0..1 = flat red/pink swelling blobs around each nick, t = time (slow rope shimmer).
 *  Returns the nick centres in screen px */
export function smFibers(x, y, w, h, { n = 5, nicks = [], tear = 1, inflame = 0, t = 0, ring = 0 } = {}) {
  const gap = h / n, th = gap * 0.78, out = nicks.map(([u, i]) => [x - w / 2 + u * w, y - h / 2 + gap * (i + 0.5) - th * 0.42]);
  ctx.save(); ctx.lineCap = 'round';
  const inf = clamp(inflame);
  if (inf > 0) out.forEach(([px, py], k) => {
    const r = th * (0.6 + 1.6 * inf) * (1 + 0.04 * Math.sin(t * 5 + k));
    ctx.save(); ctx.globalAlpha = 0.35 * inf; ell(px, py + th * 0.3, r * 1.5, r, C.red); ctx.globalAlpha = 0.55 * inf; ell(px, py + th * 0.3, r * 0.95, r * 0.62, C.pink); ctx.restore();
  });
  for (let i = 0; i < n; i++) {
    const cy = y - h / 2 + gap * (i + 0.5), x0 = x - w / 2, sw = Math.sin(i * 1.3) * 6;
    rr(x0, cy - th / 2 + sw, w, th, th / 2); ctx.fillStyle = C.cyan; ctx.fill();
    rr(x0 + 6, cy - th / 2 + 6 + sw, w - 12, th - 12, th / 2 - 6); ctx.fillStyle = SM_ROPE; ctx.fill();
    ctx.save(); rr(x0 + 6, cy - th / 2 + 6 + sw, w - 12, th - 12, th / 2 - 6); ctx.clip();
    const step = th * 0.42;
    for (let k = -2; k < w / step + 2; k++) { const px = x0 + k * step + ((t * 6) % step); line([[px - th * 0.3, cy + th / 2 + sw], [px + th * 0.3, cy - th / 2 + sw]], C.cyan, Math.max(3, th * 0.07)); }
    rr(x0, cy - th / 2 + sw, w, th * 0.22, 8); ctx.fillStyle = '#2A6A8E'; ctx.fill();
    ctx.restore();
  }
  const tr = clamp(tear);
  if (tr > 0) nicks.forEach(([u, i], k) => {
    const cy = y - h / 2 + gap * (i + 0.5) + Math.sin(i * 1.3) * 6, px = x - w / 2 + u * w, top = cy - th / 2, d = th * 0.48 * tr, hw = th * 0.32 * tr;
    ctx.beginPath(); ctx.moveTo(px - hw, top - 2); ctx.lineTo(px - hw * 0.25, top + d); ctx.lineTo(px + hw * 0.3, top + d * 0.85); ctx.lineTo(px + hw, top - 2); ctx.closePath(); ctx.fillStyle = C.navy; ctx.fill();
    for (const [dx, an, l] of [[-0.8, -2.3, 0.5], [-0.3, -1.9, 0.62], [0.35, -1.2, 0.58], [0.85, -0.8, 0.46]]) {
      const bx = px + dx * hw, by = top + 4, L = th * l * tr;
      line([[bx, by], [bx + Math.cos(an) * L, by + Math.sin(an) * L]], C.cyan, Math.max(3, th * 0.06));
    }
    if (ring > 0) hiRing(px, top + d * 0.4, th * 0.75, th * 0.6, ring);
    void k;
  });
  ctx.restore();
  return out;
}

/** lab bottle of lactic acid (flat glass, ink cap, pale-yellow liquid, white label "LACTIC / ACID"). level 0..1 = liquid left
 *  (drains with a few rising bubbles while 0 < level < 1). ~300x520 px at s = 1, origin = body centre. sc = pop-in */
export function smAcidBottle(x, y, s = 1, { level = 1, sc = 1, t = 0, label = true } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const body = () => rr(-150, -170, 300, 400, 60);
  rr(-62, -262, 124, 110, 18); ctx.fillStyle = SM_GLASS_D; ctx.fill(); rr(-54, -256, 108, 100, 14); ctx.fillStyle = SM_GLASS; ctx.fill();
  rr(-78, -320, 156, 74, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(-66, -312, 40, 50, 12); ctx.fillStyle = '#3A3A44'; ctx.fill();
  body(); ctx.fillStyle = C.ink; ctx.fill();
  rr(-138, -158, 276, 376, 50); ctx.fillStyle = SM_GLASS; ctx.fill();
  const lv = clamp(level), top = lerp(206, -120, lv);
  if (lv > 0.005) {
    ctx.save(); rr(-138, -158, 276, 376, 50); ctx.clip();
    ctx.beginPath(); ctx.moveTo(-150, top); for (let k = 0; k <= 12; k++) ctx.lineTo(-150 + k * 25, top + Math.sin(k * 0.9 + t * 7) * 5 * (lv < 1 ? 1 : 0.4)); ctx.lineTo(150, 240); ctx.lineTo(-150, 240); ctx.closePath();
    ctx.fillStyle = SM_ACID; ctx.fill(); ctx.fillRect(70, top + 8, 80, 240); ctx.fillStyle = SM_ACID_D; ctx.fillRect(84, top + 8, 70, 240);
    if (lv < 1) for (let k = 0; k < 4; k++) { const u = (t * 0.9 + k / 4) % 1, by = lerp(200, top + 10, u); if (by > top + 6) circle(-80 + k * 50, by, 9, C.white + 'AA'); }
    ctx.restore();
  }
  rr(110, -130, 14, 150, 7); ctx.fillStyle = C.white; ctx.fill();
  if (label) {
    rr(-118, -60, 236, 150, 16); ctx.fillStyle = C.ink; ctx.fill(); rr(-110, -52, 220, 134, 12); ctx.fillStyle = C.white; ctx.fill();
    ctx.font = '900 50px Inter'; ctx.letterSpacing = '1px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
    ctx.fillText('LACTIC', 0, -18); ctx.fillText('ACID', 0, 42); ctx.letterSpacing = '0px';
  }
  ctx.restore();
}

/** side-view staircase going DOWN to the right: n steps of w x h, the top step's tread at (x0, y0); every column fills down to
 *  `floor` (keep floor ≤ 1160 above the caption). Handrail: wooden rail on ink posts parallel to the nosings, `railH` px above.
 *  Returns { step(i) → [x centre, tread y], rail(x) → rail y at x } */
export function smStairs(x0, y0, w, h, n, floor, { railH = 330, rail = true, hi = 0 } = {}) {
  const ry = (x) => y0 - railH + (x - x0) * (h / w);
  for (let i = 0; i < n; i++) {
    const x = x0 + i * w, y = y0 + i * h;
    ctx.fillStyle = SM_STEP_D; ctx.fillRect(x, y, w + 1, floor - y);
    ctx.fillStyle = SM_STEP; ctx.fillRect(x, y, w - 18, floor - y);
    ctx.fillStyle = SM_STEP_E; ctx.fillRect(x, y, w + 1, 14);
  }
  if (rail) {
    for (let i = 0; i < n; i++) { const px = x0 + i * w + w * 0.5, py = y0 + i * h; rr(px - 8, ry(px), 16, py - ry(px), 6); ctx.fillStyle = '#3A3A44'; ctx.fill(); }
    const a = [x0 + 20, ry(x0 + 20)], b = [x0 + n * w - 20, ry(x0 + n * w - 20)];
    if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); line([a, b], C.yellow, 52); ctx.restore(); }
    line([a, b], SM_WOOD_D, 30); line([[a[0], a[1] - 5], [b[0], b[1] - 5]], SM_WOOD, 18);
  }
  return { step: (i) => [x0 + i * w + w / 2, y0 + i * h], rail: ry };
}

/** lunge icon (flat person: navy legs, blue body, front knee bent, back knee low) facing right. ~300x330 px at s = 1,
 *  origin = floor point under the hips. dip 0..1 lowers into the lunge. sc = pop-in */
export function smLungeIcon(x, y, s = 1, { dip = 1, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const d = clamp(dip), hy = lerp(-190, -140, d);
  line([[0, hy], [lerp(70, 100, d), lerp(-95, -80, d)], [lerp(80, 110, d), -14]], C.pants, 40);          // front leg
  line([[0, hy], [lerp(-60, -80, d), lerp(-90, -36, d)], [-150, -14]], C.pantsShade, 40);              // back leg
  ell(lerp(92, 122, d), -10, 34, 15, BOOT); ell(-160, -10, 26, 14, BOOT);
  rr(-42, hy - 150, 84, 160, [40, 40, 16, 16]); ctx.fillStyle = C.shirt; ctx.fill();
  line([[0, hy - 120], [30, hy - 50]], C.skin, 26);
  circle(6, hy - 200, 48, C.skin); ctx.beginPath(); ctx.arc(6, hy - 210, 48, Math.PI * 1.05, Math.PI * 1.95); ctx.lineTo(6, hy - 210); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  ctx.restore();
}

/** downhill runner icon: a green slope falling to the right with an athleteIcon leaning back as it runs down it.
 *  ~420x330 px at s = 1, origin = slope centre. t = time (bob), sc = pop-in */
export function smDownhill(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ctx.beginPath(); ctx.moveTo(-210, -40); ctx.lineTo(210, 90); ctx.lineTo(210, 140); ctx.lineTo(-210, 140); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-210, -40); ctx.lineTo(210, 90); ctx.lineTo(210, 110); ctx.lineTo(-210, -20); ctx.closePath(); ctx.fillStyle = '#4A9659'; ctx.fill();
  const b = Math.abs(Math.sin(t * 9)) * 12;
  ctx.save(); ctx.translate(-10, -150 - b); ctx.rotate(-0.1); athleteIcon(0, 0, 0.95); ctx.restore();
  ctx.restore();
}

/** ache meter (graphic): ink-rimmed white bar, red fill to level 0..1 with tick marks, "ACHE" ink pill on its left end.
 *  w = bar width px (origin = bar centre). sc = pop-in */
export function smAcheMeter(x, y, w, level = 0, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-w / 2 - 10, -46, w + 20, 92, 46); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -36, w, 72, 36); ctx.fillStyle = C.white; ctx.fill();
  const lv = clamp(level);
  if (lv > 0.01) { ctx.save(); rr(-w / 2, -36, w, 72, 36); ctx.clip(); ctx.fillStyle = C.red; ctx.fillRect(-w / 2, -36, w * lv, 72); ctx.fillStyle = '#B01F2F'; ctx.fillRect(-w / 2, 12, w * lv, 24); ctx.restore(); }
  for (let k = 1; k < 5; k++) line([[-w / 2 + w * k / 5, -36], [-w / 2 + w * k / 5, -18]], C.ink, 5);
  ctx.restore();
  pill('ACHE', x - w / 2 - 95, y, 40, C.ink, C.white, sc);
}

/** next-topic badge (recorded voice): white disc, ink ring, an ink microphone with two yellow sound arcs. sc = pop-in */
export function smVoiceBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white); ctx.translate(-22, 0);
  rr(-34, -90, 68, 120, 34); ctx.fillStyle = C.ink; ctx.fill(); rr(-20, -78, 18, 60, 9); ctx.fillStyle = '#55555F'; ctx.fill();
  ctx.beginPath(); ctx.arc(0, -10, 56, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
  line([[0, 46], [0, 84]], C.ink, 12); line([[-36, 86], [36, 86]], C.ink, 12);
  for (const r of [64, 88]) { ctx.beginPath(); ctx.arc(14, -24, r, -0.5, 0.4); ctx.strokeStyle = C.yellow; ctx.lineWidth = 12; ctx.stroke(); }
  ctx.restore();
}


// ═════════════════════════ RECORDED VOICE SET (2026-11-28-body-1 "hear your recorded voice", rv prefix) ═════════════════════════
const RV_GREY = '#C9C2B5', RV_BUBBLE = '#DCEFF7', RV_SLATE = '#2B3A55', RV_METAL = '#9A9488', RV_METAL_D = '#7E786E';

/** bar heights of a voice-note waveform, i = bar index. thin 0..1: 0 = full deep voice (tall rounded rolling bars),
 *  1 = thin high voice (short bars with sharp lone spikes). t = film time (the bars jitter while it plays) */
const rvBarH = (i, thin, t) => {
  const deep = 20 + 44 * Math.abs(Math.sin(i * 0.55 + 1.2)) * (0.65 + 0.35 * Math.sin(i * 0.23 + 0.4));
  const sp = rnd(i * 3 + 1), hi = 5 + 7 * rnd(i + 11) + (sp > 0.62 ? 26 + 18 * sp : 0);
  return lerp(deep, hi, clamp(thin)) * (0.86 + 0.14 * Math.sin(t * lerp(7, 19, clamp(thin)) + i * 1.9));
};

/** voice-note chat bubble (graphic): pale blue rounded bubble, blue play disc on the left, N waveform bars, the played part
 *  blue, the rest grey. thin 0..1 (deep -> thin spiky), prog 0..1 playhead, hi 0..1 flashes the bars yellow. ~380x130 px at
 *  s = 1, origin = centre. sc = pop-in */
export function rvWaveBubble(x, y, s = 1, { thin = 0, prog = 0.4, t = 0, hi = 0, sc = 1, tail = true } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-196, -71, 392, 142, 60); ctx.fillStyle = C.ink; ctx.fill();
  if (tail) { ctx.beginPath(); ctx.moveTo(-150, 40); ctx.lineTo(-196, 88); ctx.lineTo(-100, 58); ctx.closePath(); ctx.fill(); }
  rr(-188, -63, 376, 126, 54); ctx.fillStyle = RV_BUBBLE; ctx.fill();
  if (tail) { ctx.beginPath(); ctx.moveTo(-148, 44); ctx.lineTo(-182, 76); ctx.lineTo(-108, 52); ctx.closePath(); ctx.fill(); }
  circle(-128, 0, 44, C.shirt); circle(-128, 4, 44, C.shirt);
  ctx.beginPath(); ctx.moveTo(-142, -20); ctx.lineTo(-108, 0); ctx.lineTo(-142, 20); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  const N = 18, x0 = -66, x1 = 160, bw = lerp(10, 5, clamp(thin));
  for (let i = 0; i < N; i++) {
    const bx = lerp(x0, x1, i / (N - 1)), h = rvBarH(i, thin, t);
    const played = i / (N - 1) <= prog;
    line([[bx, -h / 2], [bx, h / 2]], played ? C.shirt : RV_GREY, bw);
    if (hi > 0) { ctx.save(); ctx.globalAlpha = clamp(hi); line([[bx, -h / 2], [bx, h / 2]], C.yellow, bw); ctx.restore(); }
  }
  ctx.restore();
}

/** phone playing a voice note (screen to camera): ink body, white chat screen with two grey message lines above, the
 *  voice-note bubble (rvWaveBubble) mid-screen, a grey input bar at the bottom. o = { thin, t, prog (default: loops with t),
 *  hi, rot, sc, shake 0..1 }. ~300x560 px at s = 1, origin = centre. Returns the speaker point (top edge) in screen px */
export function rvVoicePhone(x, y, s = 1, { thin = 1, t = 0, prog = null, hi = 0, rot = 0, sc = 1, shake = 0 } = {}) {
  const k = s * sc, r = rot + Math.sin(t * 40) * 0.05 * clamp(shake);
  const spk = [x + Math.sin(r) * 262 * k, y - Math.cos(r) * 262 * k];
  if (k <= 0) return spk;
  ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(k, k);
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill();
  rr(-128, -252, 256, 504, 30); ctx.fillStyle = C.white; ctx.fill();
  rr(-36, -268, 72, 10, 5); ctx.fillStyle = '#3A3A42'; ctx.fill();
  rr(-108, -200, 150, 40, 20); ctx.fillStyle = '#EDE8DE'; ctx.fill();
  rr(-108, -146, 110, 40, 20); ctx.fill();
  rr(-108, 176, 216, 46, 23); ctx.fillStyle = '#EDE8DE'; ctx.fill();
  const p = prog == null ? (t * 0.3) % 1 : prog;
  rvWaveBubble(4, 10, 0.6, { thin, prog: p, t, hi, tail: true });
  ctx.restore();
  return spk;
}

/** studio microphone on a stand (prop, flat): grey mesh capsule with an ink rim + darker mesh lines, ink band and handle,
 *  thin ink stand down to a round base. glow 0..1 = yellow ring round the capsule (it's "listening"), beat 0..1 bounces it.
 *  Origin = capsule centre; capsule ~190x300, base at y +540 (s = 1). sc = pop-in */
export function rvMic(x, y, s = 1, { glow = 0, beat = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc * (1 + 0.04 * beat)); ctx.lineCap = 'round';
  line([[0, 200], [0, 520]], C.ink, 22); ell(0, 540, 140, 28, C.ink); ell(-30, 532, 50, 8, '#3A3A42');
  rr(-46, 120, 92, 120, 22); ctx.fillStyle = C.ink; ctx.fill();
  if (glow > 0) { ctx.save(); ctx.globalAlpha = clamp(glow); rr(-122, -182, 244, 346, 120); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  rr(-100, -160, 200, 300, 96); ctx.fillStyle = C.ink; ctx.fill();
  rr(-88, -148, 176, 276, 86); ctx.fillStyle = RV_METAL; ctx.fill();
  ctx.save(); rr(-88, -148, 176, 276, 86); ctx.clip();
  rr(20, -148, 68, 276, 0); ctx.fillStyle = RV_METAL_D; ctx.fill();
  ctx.strokeStyle = RV_METAL_D; ctx.lineWidth = 6;
  for (let yy = -120; yy <= 110; yy += 30) { ctx.beginPath(); ctx.moveTo(-90, yy); ctx.lineTo(90, yy); ctx.stroke(); }
  ell(-44, -96, 22, 40, '#C9C2B5', -0.3);
  ctx.restore();
  rr(-104, 40, 208, 34, 12); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** tiny voice-clip card (graphic): white rounded card, ink rim, ink play triangle + five mini wave bars. o = { hero 0..1
 *  (rim turns hero-shirt blue: one of the hero's own clips, the rewatch detail), lit 0..1 (yellow fill), q 0..1 (small ink
 *  "?" badge on the top-right corner: a secret clip), face 0..1 (card flips round to show the hero's face), sc }.
 *  ~100x70 px at s = 1, origin = centre */
export function rvClipCard(x, y, s = 1, { hero = 0, lit = 0, q = 0, face = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const f = clamp(face), sx = Math.abs(Math.cos(f * Math.PI)), back = f > 0.5;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * Math.max(0.04, sx), s * sc); ctx.lineCap = 'round';
  rr(-50, -35, 100, 70, 14); ctx.fillStyle = hero > 0.5 ? C.shirt : C.ink; ctx.fill();
  rr(-43, -28, 86, 56, 9); ctx.fillStyle = lit > 0.5 ? C.yellow : C.white; ctx.fill();
  if (lit > 0 && lit <= 0.5) { ctx.save(); ctx.globalAlpha = lit * 2; rr(-43, -28, 86, 56, 9); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  if (!back) {
    ctx.beginPath(); ctx.moveTo(-32, -13); ctx.lineTo(-12, 0); ctx.lineTo(-32, 13); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
    [10, 22, 14, 26, 12].forEach((h, i) => line([[2 + i * 9, -h / 2], [2 + i * 9, h / 2]], C.ink, 5));
  } else heroHead(0, 6, 0.2, { eyes: 'n', mouth: 'smile' });
  ctx.restore();
  if (q > 0) {
    const k = s * clamp(q) * (sc > 0 ? sc : 0);
    ctx.save(); ctx.translate(x + 46 * s, y - 32 * s); ctx.scale(k, k);
    circle(0, 0, 20, C.ink); ctx.font = '900 28px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.yellow; ctx.fillText('?', 0, 2);
    ctx.restore();
  }
}

/** points of rvXrayHead in local coords (skull space, face on the LEFT): mouth, outer ear, inner ear (cochlea) and the two
 *  sound paths: AIR (out of the mouth, round under the jaw, into the ear) and BONE (straight through the skull to the inner ear) */
export const RV_HEAD = {
  mouth: [-345, 322], ear: [178, 52], coch: [96, 44],
  air: [[-372, 330], [-452, 452], [-300, 540], [-40, 548], [190, 470], [262, 260], [218, 98]],
  bone: [[-262, 322], [-170, 300], [-60, 236], [30, 140], [96, 44]],
};
const rvPolyAt = (P, u) => {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
  let d = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (d <= L[i] || i === L.length - 1) { const f = clamp(d / L[i]); return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f), Math.atan2(P[i + 1][1] - P[i][1], P[i + 1][0] - P[i][0])]; } d -= L[i]; }
  return [...P[P.length - 1], 0];
};
/** a path drawn up to u (0..1), as a smooth polyline sampled every ~12 px; wob = sideways sine wobble px (phase t) */
const rvPath = (P, u, wob = 0, t = 0) => {
  const out = [], n = 60;
  for (let i = 0; i <= n; i++) { const v = (i / n) * u; const [px, py, a] = rvPolyAt(P, v); const o = wob * Math.sin(v * 26 - t * 9); out.push([px - Math.sin(a) * o, py + Math.cos(a) * o]); }
  return out;
};

/** x-ray head (side view, face LEFT, on the x-ray film): kit skull() + a faint cyan outer ear + a cyan inner-ear spiral, and
 *  the two ways your voice reaches the inner ear. o = { air 0..1 (yellow dashed AIR path drawn out from the mouth, arrowhead
 *  at the ear; travelling dots while 1), bone 0..1 (cyan BONE path through the skull), bass 0..1 (bone path thickens and
 *  wobbles + deep rings off it), ear 0..1 (yellow ring on the inner ear), voice 0..1 (sound arcs out of the mouth), mic 0..1
 *  (grey out the bone path: "a mic only hears the air"), t }. ~900x900 px at s = 1. Returns screen points { mouth, ear, coch,
 *  airMid, boneMid } */
export function rvXrayHead(x, y, s = 1, o = {}) {
  const { air = 0, bone = 0, bass = 0, ear = 0, voice = 0, t = 0 } = o;
  const P = (p) => [x + p[0] * s, y + p[1] * s];
  const out = { mouth: P(RV_HEAD.mouth), ear: P(RV_HEAD.ear), coch: P(RV_HEAD.coch), airMid: P(rvPolyAt(RV_HEAD.air, 0.5)), boneMid: P(rvPolyAt(RV_HEAD.bone, 0.5)) };
  skull(x, y, s);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // outer ear (soft tissue: faint cyan) + inner-ear spiral
  ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.ellipse(RV_HEAD.ear[0] + 14, RV_HEAD.ear[1], 54, 92, 0.15, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
  line([[RV_HEAD.ear[0], RV_HEAD.ear[1]], [RV_HEAD.coch[0] + 22, RV_HEAD.coch[1]]], C.cyan, 12);
  const [cx, cy] = RV_HEAD.coch, sp = [];
  for (let i = 0; i <= 40; i++) { const a = i / 40 * TAU * 2.2, r = 34 - i * 0.7; sp.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.9]); }
  line(sp, C.cyan, 9);
  // bone path (cyan through the skull)
  const b = clamp(bone), bs = clamp(bass);
  if (b > 0) {
    const pts = rvPath(RV_HEAD.bone, b, 16 * bs, t);
    line(pts, C.xnavy, 46 + 26 * bs); line(pts, C.cyan, 26 + 22 * bs); line(pts, C.white, 8 + 6 * bs);
    if (bs > 0) for (let k = 0; k < 3; k++) {
      const u = (t * 0.7 + k / 3) % 1, [mx, my] = rvPolyAt(RV_HEAD.bone, 0.5);
      ctx.save(); ctx.globalAlpha = 0.55 * bs * (1 - u) * Math.min(1, u * 5); ctx.beginPath(); ctx.ellipse(mx, my, 60 + u * 200, 50 + u * 160, -0.7, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.stroke(); ctx.restore();
    }
  }
  // air path (yellow dashed, outside the head)
  const a = clamp(air);
  if (a > 0) {
    const pts = rvPath(RV_HEAD.air, a);
    ctx.save(); ctx.setLineDash([34, 22]); ctx.lineDashOffset = -t * 120; line(pts, C.ink, 30); line(pts, C.yellow, 16); ctx.restore();
    const [hx, hy, ha] = rvPolyAt(RV_HEAD.air, a);
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(ha); ctx.beginPath(); ctx.moveTo(34, 0); ctx.lineTo(-22, -30); ctx.lineTo(-22, 30); ctx.closePath();
    ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
  }
  if (ear > 0) { ctx.save(); ctx.globalAlpha = clamp(ear); ctx.beginPath(); ctx.arc(cx, cy, 62, 0, TAU); ctx.lineWidth = 24; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 13; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  ctx.restore();
  if (voice > 0) soundWaves(out.mouth[0] - 20 * s, out.mouth[1], Math.PI, t, voice, 0, 0.55 * s);
  return out;
}

/** score bar (graphic): ink-rimmed rounded column rising from a base line at (x, base), w wide, h tall, col fill with a
 *  darker right strip. Returns the top centre [x, y] */
export function rvBar(x, base, w, h, col = C.shirt, shade = C.shirtShade) {
  if (h > 4) {
    rr(x - w / 2 - 8, base - h - 8, w + 16, h + 8, [24, 24, 0, 0]); ctx.fillStyle = C.ink; ctx.fill();
    rr(x - w / 2, base - h, w, h, [18, 18, 0, 0]); ctx.fillStyle = col; ctx.fill();
    rr(x + w / 2 - 34, base - h, 34, h, [0, 18, 0, 0]); ctx.fillStyle = shade; ctx.fill();
  }
  return [x, base - h];
}

/** a stranger (head-and-shoulders, slate silhouette: "someone else", not the hero). ~240x300 px at s = 1, origin = head centre */
export function rvStranger(x, y, s = 1, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-120, 92, 240, 170, [90, 90, 20, 20]); ctx.fillStyle = RV_SLATE; ctx.fill();
  rr(-30, 60, 60, 50, 14); ctx.fill();
  ell(0, 0, 92, 100, RV_SLATE); ell(-34, -46, 26, 14, '#3D4F6E', -0.5);
  for (const sd of [-1, 1]) ell(sd * 92, 8, 18, 26, RV_SLATE);
  ctx.restore();
}

/** next-topic badge (deja vu): white disc, ink ring, a pink brain with a faint doubled copy behind it (the "seen it before"
 *  echo) + a small red glitch bar. t = film time (the echo drifts a little). sc = pop-in */
export function rvDejaBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ctx.save(); ctx.globalAlpha = 0.35; brain(-6 + 8 * Math.sin(t * 2), -12, 0.4, { t }); ctx.restore();
  brain(12, 6, 0.4, { t });
  rr(-80, 58, 70, 14, 7); ctx.fillStyle = C.red; ctx.fill(); rr(-30, 80, 96, 14, 7); ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** deja vu brain (tease): big flat brain with an "echo" copy that slides out of it and back (echo 0..1 = offset + alpha),
 *  horizontal glitch slices jittering (glitch 0..1). t = film time. Brain ~620x480 px at s = 1, origin = centre */
export function rvEchoBrain(x, y, s = 1, { echo = 0, glitch = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const e = clamp(echo), g = clamp(glitch);
  if (e > 0) { ctx.save(); ctx.globalAlpha = 0.38 * e; brain(x - 70 * s * e, y - 40 * s * e, s * sc, { t }); ctx.restore(); }
  if (g <= 0) { brain(x, y, s * sc, { t }); return; }
  const cuts = [-260, -120, -40, 50, 140, 280];
  for (let k = 0; k < cuts.length - 1; k++) {
    const off = g * 34 * s * Math.sin(Math.floor(t * 9) * 1.7 + k * 2.3);
    ctx.save(); ctx.beginPath(); ctx.rect(x - 500 * s, y + cuts[k] * s, 1000 * s, (cuts[k + 1] - cuts[k]) * s); ctx.clip();
    brain(x + off, y, s * sc, { t }); ctx.restore();
  }
}

// ═════════════════════════ DÉJÀ VU SET (2026-11-28 "what happens when you get déjà vu", prefix dv) ═════════════════════════
const DV_WALL = '#C8734A', DV_WALL_D = '#B5653F', DV_IN = '#F6E3BE', DV_IN_FLOOR = '#D9B38C', DV_WOOD = '#9A5333', DV_WOOD_L = '#B5653F';
const DV_STEEL = '#B9C2CC', DV_STEEL_D = '#8E99A6', DV_SHELL_D = '#DCD6CB', DV_DERMIS = '#F2CDB8';

/** café front (real world, canvas coords, fills the whole frame): terracotta wall with faint brick courses, a white-cased
 *  doorway (opening x0..x0+w, top..floor) into a warm café (counter, hanging lamp, two cups on a shelf), a pink/white striped
 *  awning over it, a round hanging sign with a mug, a potted plant, a pale sidewalk from floor down. Returns the opening box */
export function dvCafeFront({ x0 = 190, w = 280, top = 410, floor = 960, t = 0 } = {}) {
  fillAll(DV_WALL);
  ctx.fillStyle = DV_WALL_D;
  for (let r = 0, y = -260; y < floor; y += 70, r++) for (let x = -300 + (r % 2) * 90; x < W + 300; x += 180) { if (rnd(r * 31 + x) > 0.72) ctx.fillRect(x, y, 120, 12); }
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H); ctx.fillStyle = '#D6CCB8'; ctx.fillRect(-300, floor, W + 600, 16);
  // inside the café
  ctx.fillStyle = DV_IN; ctx.fillRect(x0, top, w, floor - top); ctx.fillStyle = DV_IN_FLOOR; ctx.fillRect(x0, floor - 110, w, 110);
  rr(x0 + 30, top + 120, w - 60, 16, 4); ctx.fillStyle = DV_WOOD; ctx.fill();
  for (const k of [0, 1]) { const cx = x0 + 70 + k * 70; rr(cx - 18, top + 84, 36, 36, [4, 4, 12, 12]); ctx.fillStyle = C.white; ctx.fill(); }
  line([[x0 + w * 0.62, top], [x0 + w * 0.62, top + 60]], C.ink, 5);
  ctx.beginPath(); ctx.moveTo(x0 + w * 0.62 - 40, top + 96); ctx.lineTo(x0 + w * 0.62 + 40, top + 96); ctx.lineTo(x0 + w * 0.62 + 22, top + 58); ctx.lineTo(x0 + w * 0.62 - 22, top + 58); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill();
  rr(x0 + 10, floor - 250, w - 20, 150, 8); ctx.fillStyle = DV_WOOD; ctx.fill(); rr(x0 + 10, floor - 250, w - 20, 26, [8, 8, 0, 0]); ctx.fillStyle = DV_WOOD_L; ctx.fill();
  // door casing
  ctx.fillStyle = C.white; ctx.fillRect(x0 - 26, top - 26, 26, floor - top + 26); ctx.fillRect(x0 + w, top - 26, 26, floor - top + 26); ctx.fillRect(x0 - 26, top - 26, w + 52, 26);
  ctx.fillStyle = DV_SHELL_D; ctx.fillRect(x0 + w + 14, top - 26, 12, floor - top + 26);
  // awning (pink / white stripes, scalloped edge)
  const a0 = x0 - 50, a1 = x0 + w + 50, ay = top - 92, n = 6, sw = (a1 - a0) / n;
  for (let i = 0; i < n; i++) {
    ctx.beginPath(); ctx.moveTo(a0 + i * sw + 10, ay); ctx.lineTo(a0 + (i + 1) * sw + 10, ay); ctx.lineTo(a0 + (i + 1) * sw, ay + 56); ctx.arc(a0 + (i + 0.5) * sw, ay + 56, sw / 2, 0, Math.PI); ctx.closePath();
    ctx.fillStyle = i % 2 ? C.white : C.pink; ctx.fill();
  }
  ctx.fillStyle = C.pinkDark; ctx.fillRect(a0 + 10, ay - 14, a1 - a0, 16);
  // hanging sign with a mug (no lettering)
  const sx = x0 - 90, sy = top + 150; line([[x0 - 26, top + 40], [sx, top + 40]], C.ink, 8); line([[sx, top + 40], [sx, sy - 56]], C.ink, 5);
  circle(sx, sy, 62, C.ink); circle(sx, sy, 52, C.white); dwMug(sx - 6, sy + 6, 0.42, t);
  // potted plant right of the door
  const px = x0 + w + 90;
  for (const [dx, dy, r] of [[-30, -120, 34], [26, -132, 38], [0, -170, 36], [-10, -100, 30]]) circle(px + dx, floor + dy, r, C.leaf);
  rr(px - 46, floor - 92, 92, 92, [6, 6, 16, 16]); ctx.fillStyle = DV_WOOD; ctx.fill(); rr(px - 54, floor - 100, 108, 22, 6); ctx.fillStyle = DV_WOOD_L; ctx.fill();
  return { x0, w, top, floor };
}

/** "rerun" film strip (graphic): an ink band from y0 (height h) with white sprocket holes, scrolling left with t; every frame
 *  calls mini(fx, fy, fw, fh) clipped to it (draw a tiny copy of the scene there). flash 0..1 = yellow frame rims */
export function dvRerunStrip(y0, h, t, mini, { pitch = 150, fw = 124, speed = 0.35, flash = 0 } = {}) {
  ctx.fillStyle = C.ink; ctx.fillRect(-300, y0, W + 600, h);
  const off = ((t * speed * pitch) % pitch + pitch) % pitch;
  for (let x = -300 - off; x < W + 300; x += 50) { for (const yy of [y0 + 8, y0 + h - 22]) { rr(x, yy, 26, 14, 4); ctx.fillStyle = C.white; ctx.fill(); } }
  const fy = y0 + 30, fh = h - 60;
  for (let x = -pitch - off; x < W + pitch; x += pitch) {
    ctx.save(); rr(x, fy, fw, fh, 8); ctx.clip(); if (mini) mini(x, fy, fw, fh); ctx.restore();
    if (flash > 0) { ctx.save(); ctx.globalAlpha = clamp(flash); rr(x, fy, fw, fh, 8); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  }
}

/** schematic x-ray brain, side view facing RIGHT (front = +x): navy lobes with a cyan rim and fold lines, cerebellum + stem.
 *  ~600x430 px at s = 1, origin = centre. o = { front 0..1 (yellow glow on the frontal "decision-maker" area),
 *  mem 0..1 (yellow glow on the memory area), zones 0..1 (dashed cyan outlines of both areas = the two suspects),
 *  mag 0..1 (the tiny magnifier at the front lights up: ink rim, white glass), magAt [lx, ly] (move it, local coords),
 *  magA (dim magnifier alpha, default 0.45), t } . Local points: DVB */
export const DVB = { front: [170, -50], mem: [-20, 75], mag: [262, -150], cross: [50, -30], eye: [330, 10] };
export const dvBPt = (x, y, s, k) => { const p = typeof k === 'string' ? DVB[k] : k; return [x + p[0] * s, y + p[1] * s]; };
export function dvXBrain(x, y, s = 1, { front = 0, mem = 0, zones = 0, mag = 0, magAt = null, magA = 0.45, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(56, 70, 56, 170, 26); ctx.fillStyle = C.cyan; ctx.fill(); rr(64, 70, 40, 162, 20); ctx.fillStyle = C.xnavy; ctx.fill();
  ell(-150, 120, 98, 66, C.cyan); ell(-150, 120, 88, 56, C.xnavy);
  for (let k = 0; k < 3; k++) line([[-180 + k * 26, 92], [-180 + k * 26, 150]], C.cyan, 4);
  const B = [[170, -10, 110], [90, -110, 120], [-40, -130, 125], [-160, -50, 115], [-120, 50, 105], [0, 40, 120], [130, 60, 100]];
  for (const [bx, by, r] of B) circle(bx, by, r + 9, C.cyan);
  for (const [bx, by, r] of B) circle(bx, by, r, C.xnavy);
  // lit areas (flat yellow blobs) under the fold lines
  const blob = (cx, cy, rx, ry, a, rot) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ell(cx, cy, rx + 16, ry + 16, '#B8962A', rot); ell(cx, cy, rx, ry, C.yellow, rot); ell(cx - rx * 0.3, cy - ry * 0.35, rx * 0.32, ry * 0.18, C.white, rot); ctx.restore(); };
  blob(DVB.front[0], DVB.front[1], 92, 70, front, -0.3);
  blob(DVB.mem[0], DVB.mem[1], 78, 44, mem, 0.15);
  ctx.globalAlpha = 0.85; ctx.strokeStyle = C.cyan; ctx.lineWidth = 7;
  const sq = (p) => { ctx.beginPath(); ctx.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 4) ctx.quadraticCurveTo(p[i], p[i + 1], p[i + 2], p[i + 3]); ctx.stroke(); };
  sq([200, -20, 170, -70, 120, -40, 80, -10, 40, -60]);
  sq([90, -170, 60, -120, 20, -150, -20, -180, -60, -130]);
  sq([-60, -70, -110, -40, -150, -90, -190, -130, -220, -60]);
  sq([150, 60, 110, 20, 60, 70, 20, 110, -30, 60]);
  sq([-60, 20, -100, 60, -150, 20, -180, 0, -200, 40]);
  ctx.globalAlpha = 1;
  if (zones > 0) {
    ctx.save(); ctx.globalAlpha = clamp(zones); ctx.setLineDash([16, 12]); ctx.lineWidth = 6; ctx.strokeStyle = C.white;
    ctx.beginPath(); ctx.ellipse(DVB.front[0], DVB.front[1], 104, 82, -0.3, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(DVB.mem[0], DVB.mem[1], 90, 56, 0.15, 0, TAU); ctx.stroke(); ctx.setLineDash([]); ctx.restore();
  }
  // the tiny fact-checker magnifier (dim cyan outline until mag lights it)
  const [mx, my] = magAt || DVB.mag;
  ctx.save(); ctx.translate(mx, my);
  if (mag < 1) { ctx.globalAlpha = magA * (1 - clamp(mag)); ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.strokeStyle = C.cyan; ctx.lineWidth = 6; ctx.stroke(); line([[18, 18], [40, 40]], C.cyan, 8); ctx.globalAlpha = 1; }
  if (mag > 0) {
    const k = 0.7 + 0.3 * clamp(mag); ctx.scale(k, k); ctx.globalAlpha = clamp(mag);
    line([[20, 20], [52, 52]], C.ink, 22); line([[22, 22], [50, 50]], C.yellow, 12);
    circle(0, 0, 38, C.ink); circle(0, 0, 27, C.white); ell(-9, -10, 9, 5, C.sky, -0.6);
    ctx.globalAlpha = 1;
  }
  ctx.restore();
  ctx.restore();
}

/** a wire inside the x-ray brain: thick dark line with a coloured core along pts (canvas coords), drawn to fraction p 0..1,
 *  with a small bright blip at its tip while drawing. col = core colour. Returns the tip point */
export function dvWire(pts, p = 1, col = C.pink, w = 16) {
  if (p <= 0 || pts.length < 2) return null;
  const cum = [0]; for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const L = cum[cum.length - 1] * clamp(p), part = [pts[0]];
  for (let i = 1; i < pts.length; i++) { if (cum[i] <= L) part.push(pts[i]); else { const f = (L - cum[i - 1]) / (cum[i] - cum[i - 1]); part.push([lerp(pts[i - 1][0], pts[i][0], f), lerp(pts[i - 1][1], pts[i][1], f)]); break; } }
  line(part, C.ink, w + 12); line(part, col, w);
  const tip = part[part.length - 1];
  if (p < 1) { circle(tip[0], tip[1], w * 0.9 + 6, C.ink); circle(tip[0], tip[1], w * 0.9, C.white); }
  return tip;
}

/** scan monitor (graphic): ink bezel, navy screen with a faint cyan grid, a small stand. Screen w x h px (origin = screen
 *  centre). inner() draws in screen-local coords (clipped). scan 0..1 = a cyan scan bar sweeping down (outside 0..1 = none).
 *  sc = pop-in */
export function dvMonitor(x, y, w, h, { inner = null, scan = -1, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  rr(-40, h / 2 + 10, 80, 70, 8); ctx.fillStyle = C.ink; ctx.fill(); rr(-130, h / 2 + 70, 260, 30, 14); ctx.fill();
  rr(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52, 34); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-w / 2, -h / 2, w, h, 14); ctx.clip(); ctx.fillStyle = C.navy; ctx.fillRect(-w / 2, -h / 2, w, h);
  ctx.globalAlpha = 0.1; ctx.strokeStyle = C.cyan; ctx.lineWidth = 2;
  for (let gx = -w / 2; gx < w / 2; gx += 60) { ctx.beginPath(); ctx.moveTo(gx, -h / 2); ctx.lineTo(gx, h / 2); ctx.stroke(); }
  for (let gy = -h / 2; gy < h / 2; gy += 60) { ctx.beginPath(); ctx.moveTo(-w / 2, gy); ctx.lineTo(w / 2, gy); ctx.stroke(); }
  ctx.globalAlpha = 1;
  if (inner) inner();
  if (scan >= 0 && scan <= 1) { const sy = lerp(-h / 2, h / 2, scan); ctx.globalAlpha = 0.18; ctx.fillStyle = C.cyan; ctx.fillRect(-w / 2, sy - 60, w, 60); ctx.globalAlpha = 0.7; ctx.fillRect(-w / 2, sy - 4, w, 8); ctx.globalAlpha = 1; }
  ctx.restore();
  ctx.restore();
}

/** brain scanner, SIDE view (real world, flat): white rounded housing with a darker side, the bore shown as a navy cutaway
 *  tunnel (so the head inside stays visible), a steel bed on a pedestal sliding out to the left, the hero lying on it under a
 *  pale-pink blanket with his head in the bore. Origin = housing centre; housing 520x600, bed to x -640 at s = 1; floor at
 *  +300. glow 0..1 = pale-blue light strips along the bore; face = heroHead options; t = film time */
export function dvScanner(x, y, s = 1, { glow = 0, face = {}, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-560, 120, 200, 180, 14); ctx.fillStyle = DV_STEEL_D; ctx.fill();
  rr(-260, -300, 520, 600, 90); ctx.fillStyle = C.white; ctx.fill();
  rr(150, -300, 110, 600, [0, 90, 90, 0]); ctx.fillStyle = DV_SHELL_D; ctx.fill();
  rr(-262, -112, 30, 224, 14); ctx.fillStyle = DV_SHELL_D; ctx.fill();
  rr(-236, -100, 472, 200, 90); ctx.fillStyle = C.navy; ctx.fill();
  if (glow > 0) { ctx.save(); ctx.globalAlpha = clamp(glow); for (const yy of [-84, 74]) { rr(-200, yy, 400, 10, 5); ctx.fillStyle = C.sky; ctx.fill(); } ctx.restore(); }
  rr(-660, 62, 860, 36, 14); ctx.fillStyle = DV_STEEL; ctx.fill(); rr(-660, 86, 860, 12, 6); ctx.fillStyle = DV_STEEL_D; ctx.fill();
  // blanket body (feet bump at the left) + head in the bore (top of the head toward the right)
  ctx.beginPath(); ctx.moveTo(-630, 62); ctx.quadraticCurveTo(-640, -20, -590, -26); ctx.quadraticCurveTo(-560, -10, -520, 8);
  ctx.lineTo(-120, 0); ctx.quadraticCurveTo(-40, -6, -30, 62); ctx.closePath(); ctx.fillStyle = C.pinkLight; ctx.fill();
  ctx.fillStyle = C.pink; ctx.fillRect(-520, 40, 490, 22);
  heroHead(60, 0, 0.5, { eyes: 'n', mouth: 'flat', ...face }, Math.PI / 2);
  ctx.restore();
}

/** word card (graphic): white card, ink rim, ink word. slot = an empty dashed outline (where a card will land), faint 0..1 =
 *  the word drawn very faint (the hidden word). ~260x130 px at s = 1, origin = centre. sc = pop-in, hi 0..1 = yellow card */
export function dvWordCard(text, x, y, s = 1, { sc = 1, rot = 0, slot = false, faint = 0, hi = 0 } = {}) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  if (slot) { ctx.setLineDash([18, 14]); rr(-130, -65, 260, 130, 20); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.globalAlpha = 0.45; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); return; }
  rr(-138, -73, 276, 146, 26); ctx.fillStyle = C.ink; ctx.fill();
  rr(-130, -65, 260, 130, 20); ctx.fillStyle = hi > 0 ? C.yellow : C.white; ctx.fill();
  ctx.font = '900 54px Inter'; ctx.letterSpacing = '2px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  if (faint > 0) { ctx.globalAlpha = 0.16 * clamp(faint); ctx.fillStyle = C.ink; ctx.fillText(text, 0, 4); ctx.globalAlpha = 1; }
  else if (text) { ctx.fillStyle = C.ink; ctx.fillText(text, 0, 4); }
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** "rerun" icon (graphic): two yellow circular arrows with ink rims chasing each other. ~140 px at s = 1. rot spins it */
export function dvRerunIcon(x, y, s = 1, sc = 1, rot = 0) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.lineCap = 'round';
  for (const [w, col] of [[30, C.ink], [16, C.yellow]]) for (const a0 of [0, Math.PI]) {
    ctx.beginPath(); ctx.arc(0, 0, 56, a0 + 0.35, a0 + Math.PI - 0.35); ctx.strokeStyle = col; ctx.lineWidth = w; ctx.stroke();
  }
  for (const a0 of [0, Math.PI]) {
    const a = a0 + Math.PI - 0.35, hx = Math.cos(a) * 56, hy = Math.sin(a) * 56, tg = a + Math.PI / 2;
    for (const [g, col] of [[10, C.ink], [0, C.yellow]]) {
      ctx.beginPath(); ctx.moveTo(hx + Math.cos(tg) * (30 + g), hy + Math.sin(tg) * (30 + g));
      ctx.lineTo(hx + Math.cos(tg + 2.3) * (26 + g), hy + Math.sin(tg + 2.3) * (26 + g)); ctx.lineTo(hx + Math.cos(tg - 2.3) * (26 + g), hy + Math.sin(tg - 2.3) * (26 + g));
      ctx.closePath(); ctx.fillStyle = col; ctx.fill();
    }
  }
  ctx.restore();
}

/** skin cross-section with sweat glands (graphic panel, the sweat tease): ink-rimmed rounded panel, skin-coloured top layer,
 *  pale dermis, three pink coiled glands deep down with ducts winding up to pores. bead 0..1 = sweat drops bead out of the
 *  pores and swell; glow 0..1 = yellow rims on the coils; t = film time. ~820x520 px at s = 1, origin = centre. sc = pop-in */
export const DV_GLANDS = [[-250, 150], [0, 170], [250, 150]];
export function dvSweatSkin(x, y, s = 1, { bead = 0, glow = 0, t = 0, sc = 1 } = {}) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(-418, -268, 836, 536, 44); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-410, -260, 820, 520, 38); ctx.clip();
  ctx.fillStyle = C.sky; ctx.fillRect(-420, -270, 840, 120);
  ctx.fillStyle = DV_DERMIS; ctx.fillRect(-420, -150, 840, 420);
  ctx.fillStyle = C.skin; ctx.fillRect(-420, -170, 840, 70); ctx.fillStyle = C.skinShade; ctx.fillRect(-420, -112, 840, 12);
  DV_GLANDS.forEach(([gx, gy], i) => {
    const duct = []; for (let j = 0; j <= 16; j++) { const u = j / 16; duct.push([gx + Math.sin(u * 9 + i) * 14 * (1 - u), lerp(gy - 40, -170, u)]); }
    line(duct, C.pinkDark, 16); line(duct, C.pink, 9);
    const coil = []; for (let j = 0; j <= 60; j++) { const u = j / 60, a = u * TAU * 3.2; coil.push([gx + Math.cos(a) * (40 + 18 * Math.sin(u * 7)) , gy + Math.sin(a) * 26 + (u - 0.5) * 30]); }
    if (glow > 0) { ctx.save(); ctx.globalAlpha = clamp(glow); line(coil, C.ink, 40); line(coil, C.yellow, 30); ctx.restore(); }
    line(coil, C.pinkDark, 22); line(coil, C.pink, 13);
    ell(gx, -170, 16, 8, C.skinShade);
  });
  ctx.restore();
  DV_GLANDS.forEach(([gx], i) => {
    const b = clamp(bead * 1.25 - i * 0.12); if (b <= 0) return;
    drop(gx + 4, -170 - 34 * b - Math.sin(t * 3 + i) * 2 * b, 0.45 + 0.75 * b, 0, 1);
  });
  ctx.restore();
}

/** next-topic badge (sweat): white disc, ink ring, a big pale-blue sweat drop. ~300 px at s = 1. sc = pop-in */
export function dvDropBadge(x, y, s = 1, sc = 1) {
  const k = s * sc; if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  drop(0, 0, 2.5, 0, 1);
  ctx.restore();
}

/** a new place for the relatable beat (real world, fills the frame): pale sky, a hedge line, a lawn, a beige path from
 *  ground - 100 down, two round trees and a park bench. ground = where feet stand (canvas y) */
export function dvPark({ ground = 1100, t = 0 } = {}) {
  fillAll(C.sky);
  const hz = ground - 300;
  for (let i = 0; i < 9; i++) circle(-40 + i * 145, hz + 10, 90, '#4A9A5A');
  ctx.fillStyle = '#8CCB86'; ctx.fillRect(-300, hz, W + 600, H); ctx.fillStyle = C.floor; ctx.fillRect(-300, ground - 100, W + 600, H);
  ctx.fillStyle = '#D6CCB8'; ctx.fillRect(-300, ground - 100, W + 600, 14);
  for (const [tx, s] of [[150, 1], [930, 0.85]]) {
    rr(tx - 22 * s, hz - 160 * s, 44 * s, 260 * s, 12); ctx.fillStyle = DV_WOOD; ctx.fill();
    for (const [dx, dy, r] of [[-60, -230, 110], [60, -240, 105], [0, -320, 120]]) circle(tx + dx * s, hz + dy * s, r * s, C.leaf);
    ell(tx - 40 * s, hz - 360 * s, 40 * s, 20 * s, '#7CC48A', -0.4);
  }
  const bx = 760, by = hz + 60;
  rr(bx - 120, by - 70, 240, 22, 8); ctx.fillStyle = DV_WOOD_L; ctx.fill(); rr(bx - 120, by - 30, 240, 24, 8); ctx.fill();
  for (const dx of [-100, 90]) { rr(bx + dx, by - 10, 14, 60, 4); ctx.fillStyle = C.ink; ctx.fill(); }
  void t;
}

/** stopwatch with a "few seconds" wedge: stopwatch() + a yellow sector from 12 o'clock to fewA (rad, alpha few 0..1) and a
 *  red sector from fewA to the hand when the hand has gone past it (alpha over 0..1). ang = hand angle (rad, 0 = up) */
export function dvTimer(x, y, s, ang, { few = 0, fewA = 1.1, over = 0 } = {}) {
  stopwatch(x, y, s, ang);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const sector = (a0, a1, col, a) => { if (a <= 0 || a1 <= a0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 196, a0 - Math.PI / 2, a1 - Math.PI / 2); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.restore(); };
  sector(0, fewA, C.yellow, few * 0.9);
  sector(fewA, ang, C.red, over * 0.75);
  ctx.save(); ctx.rotate(ang); rr(-9, -200, 18, 220, 9); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  if (few > 0) { ctx.save(); ctx.globalAlpha = clamp(few); ctx.rotate(fewA); rr(-6, -238, 12, 60, 6); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }
  circle(0, 0, 24, C.watch);
  ctx.restore();
}

// ═════════════════════════ SWEAT SET (2026-11-28 "what happens when you sweat", prefix sw) ═════════════════════════
// Macro skin lens with one fresh sweat drop + faint bacteria specks (the hook / guess / answer / loop picture), a sniffing
// side-on nose, an x-ray skin cross-section (eccrine coil gland + duct, or the bigger apocrine gland opening into a hair
// follicle in the armpit), a thick sticky stress-sweat drop, gland dots for the body map, breath fog, the runny-nose
// end-card badge. Flat fills, one darker shade, one light highlight.
const swEo = (t) => 1 - Math.pow(1 - t, 3), swEob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const SW_PORE = '#C98E72', SW_STICKY = '#F3E2A6', SW_STICKY_D = '#D9C27A', SW_STICKY_L = '#FFF6D6', SW_FOG = '#FFFFFF', SW_SNOW = '#E6F2F8';

/** macro skin surface for lens interiors (lens-local coords, radius r): skin fill, soft shade blobs, pores, a few fine hairs */
export function swSkinMacro(r, { flush = 0 } = {}) {
  ctx.fillStyle = flush > 0 ? mixHex(C.skin, BURN_SK, 0.35 * clamp(flush)) : C.skin; ctx.fillRect(-r - 20, -r - 20, 2 * r + 40, 2 * r + 40);
  for (let i = 0; i < 6; i++) ell((rnd(i + 3) - 0.5) * 1.6 * r, (rnd(i + 9) - 0.5) * 1.6 * r, r * (0.25 + 0.2 * rnd(i + 5)), r * (0.14 + 0.1 * rnd(i + 7)), C.skinShade + '55', rnd(i) * 3);
  for (let i = 0; i < 26; i++) {
    const px = (rnd(i + 31) - 0.5) * 1.9 * r, py = (rnd(i + 57) - 0.5) * 1.9 * r;
    if (Math.hypot(px, py) > r - 10) continue;
    ell(px, py, r * 0.018, r * 0.012, SW_PORE);
    if (i % 4 === 0) line([[px, py], [px + r * 0.09, py - r * 0.05]], C.hair, Math.max(3, r * 0.01));
  }
}

/** faint bacteria specks (tiny pale-green capsules) scattered round a point. a 0..1 = how visible; grow 0..1 turns them
 *  into full bacterium() characters closing in on (x, y); t = scene clock (they wiggle, periodic) */
export const SW_SPECKS = [[-150, -95, 0.4], [160, -60, 2.2], [-175, 70, -0.7], [130, 120, 1.3], [-40, 175, 2.9], [30, -170, -1.9]];
export function swSpecks(x, y, k, a = 1, t = 0, grow = 0, close = 0) {
  if (a <= 0) return;
  const g = clamp(grow), c = clamp(close);
  SW_SPECKS.forEach(([sx, sy, rot], i) => {
    const px = x + sx * k * (1 - 0.45 * c) + Math.sin(t * 2.2 + i) * 4 * k, py = y + sy * k * (1 - 0.45 * c) + Math.cos(t * 1.9 + i) * 4 * k;
    const face = Math.atan2(y - py, x - px);
    if (g > 0.05) bacterium(px, py, lerp(0.12, 0.42, g) * k, face, t, 1);
    else { ctx.save(); ctx.globalAlpha = 0.45 * clamp(a); ctx.translate(px, py); ctx.rotate(rot); rr(-9 * k, -4 * k, 18 * k, 8 * k, 4 * k); ctx.fillStyle = GERM_D; ctx.fill(); ctx.restore(); }
  });
}

/** inhale / sniff lines: three short curved dashes flowing from (x0, y0) toward (x1, y1) (the nostrils). t = scene clock, a = alpha */
export function swSniff(x0, y0, x1, y1, t, a = 1, col = C.ink) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) {
    const u = ((t * 0.9 + k / 3) % 1), off = (k - 1) * 34;
    const P = []; for (let j = 0; j <= 6; j++) { const v = clamp(u * 0.75 + j * 0.04); P.push([lerp(x0, x1, v) + Math.sin(v * 8 + k) * 10, lerp(y0, y1, v) + off * (1 - v)]); }
    ctx.globalAlpha = clamp(a) * Math.sin(u * Math.PI); line(P, col, 9);
  }
  ctx.restore();
}

/** side-on cartoon nose (cartoonNose turned so the nostrils face `ang`, default left). wrinkle 0..1 = a scrunch (stink) */
export function swNose(x, y, s = 1, { ang = Math.PI, wrinkle = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang - Math.PI / 2);
  cartoonNose(0, 0, s, { sc, squeeze: 0.6 * clamp(wrinkle), t });
  if (wrinkle > 0) { ctx.save(); ctx.globalAlpha = clamp(wrinkle); ctx.scale(s * sc, s * sc); for (const dy of [-120, -96, -72]) line([[-26, dy], [26, dy]], C.skinShade, 7); ctx.restore(); }
  ctx.restore();
}

/** a sweat bead sitting on a surface (dome, side view): base at (x, y), w px wide. amt 0..1 shrinks it (evaporating) */
export function swBead(x, y, w, amt = 1, col = [WATER_D, C.sky]) {
  const a = clamp(amt); if (a <= 0.01) return;
  const rw = w / 2 * (0.4 + 0.6 * a), rh = w * 0.42 * a;
  ctx.beginPath(); ctx.ellipse(x, y, rw + 6, rh + 6, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = col[0]; ctx.fill();
  ctx.beginPath(); ctx.ellipse(x, y, rw, rh, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = col[1]; ctx.fill();
  ell(x - rw * 0.4, y - rh * 0.55, rw * 0.16, rh * 0.18, C.white, -0.5);
}

/** thick sticky stress-sweat drop (creamy pale yellow, darker edge, glint) hanging at (x, y), tip up like drop().
 *  stretch 0..1 pulls sticky strings below it; bite 0..1 takes bites out of it (bacteria munching) */
export function swStickyDrop(x, y, s = 1, { stretch = 0, bite = 0, a = 1, bg = C.skin } = {}) {
  if (a <= 0 || s <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  const st = clamp(stretch);
  if (st > 0) for (const sx of [-14, 12]) { line([[sx, 30], [sx * 0.6, 40 + 70 * st]], SW_STICKY_D, 12); line([[sx, 30], [sx * 0.6, 40 + 70 * st]], SW_STICKY, 6); circle(sx * 0.6, 42 + 70 * st, 9, SW_STICKY_D); circle(sx * 0.6, 42 + 70 * st, 6, SW_STICKY); }
  const p = (k) => { ctx.beginPath(); ctx.moveTo(0, -46 * k); ctx.bezierCurveTo(18 * k, -22 * k, 34 * k, 0, 34 * k, 16 * k); ctx.arc(0, 16 * k, 34 * k, 0, Math.PI); ctx.bezierCurveTo(-34 * k, 0, -18 * k, -22 * k, 0, -46 * k); };
  p(1.12); ctx.fillStyle = SW_STICKY_D; ctx.fill(); p(1); ctx.fillStyle = SW_STICKY; ctx.fill();
  ell(-12, 10, 8, 13, SW_STICKY_L, 0.3); circle(14, 28, 6, SW_STICKY_L);
  const b = clamp(bite);
  if (b > 0) {   // bites: scalloped notches in the bg colour round the right + left edges
    for (const [bx, by, br, k] of [[34, 4, 16, 0], [-34, 26, 15, 0.3], [24, 44, 14, 0.6], [-8, -34, 12, 0.8]]) if (b > k) circle(bx, by, br * clamp((b - k) * 4), bg);
  }
  ctx.restore();
}

/** X-RAY skin cross-section lens (sweat glands). (x, y, r) = lens; surface line at lens-local y = -0.36 r: cream air above,
 *  a skin band, then navy x-ray dermis with cyan outlines. kind 'eccrine': a coiled cyan gland deep down, its duct runs
 *  straight up to a pore; rise 0..1 sends a pale-blue sweat drop up the duct and out into a bead on the surface; salt 0..1
 *  pops tiny white salt grains in it; evap 0..1 shrinks the bead with vapour wisps. kind 'apocrine': a big pink lobed gland
 *  (bigger, deeper) whose duct opens into a hair follicle (hair shaft out of the skin); wake 0..1 opens its eyes + swells it;
 *  ooze 0..1 pushes a thick creamy drop out next to the hair. pump 0..1 squeezes the gland. t = film time. sc = pop-in.
 *  Returns canvas points: { pore, bead } */
export function swSection(x, y, r, { kind = 'eccrine', rise = 0, salt = 0, evap = 0, wake = 0, ooze = 0, stretch = 0, pump = 0, t = 0, sc = 1 } = {}) {
  const k = r / 400, SY = -144, out = { pore: [x + (kind === 'eccrine' ? 0 : 60) * k * sc, y + SY * k * sc], bead: [x, y + (SY - 40) * k * sc] };
  if (sc <= 0) return out;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k);
    ctx.fillStyle = C.bg; ctx.fillRect(-420, -420, 840, 420 + SY);
    ctx.fillStyle = C.xnavy; ctx.fillRect(-420, SY, 840, 840);
    // skin band (epidermis) with a soft wavy lower edge
    ctx.beginPath(); ctx.moveTo(-420, SY); ctx.lineTo(420, SY); ctx.lineTo(420, SY + 56);
    for (let i = 20; i >= 0; i--) { const px = -420 + i * 42; ctx.lineTo(px, SY + 56 + Math.sin(i * 1.3) * 10); }
    ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.fillStyle = C.skinShade; ctx.fillRect(-420, SY + 34, 840, 8);
    for (let i = 0; i < 7; i++) { const px = -360 + i * 120 + (i % 2) * 30, py = SY + 150 + (i % 3) * 60; ctx.save(); ctx.globalAlpha = 0.5; line([[px - 40, py], [px + 40, py + 8]], C.cyan, 4); ctx.restore(); }
    const pp = clamp(pump), squ = 1 - 0.07 * Math.sin(pp * Math.PI * 4) * pp;
    if (kind === 'eccrine') {
      // duct: two cyan walls from the coil to the pore
      const DX = 0, CY = 200;
      for (const sd of [-1, 1]) line([[DX + sd * 14, SY + 4], [DX + sd * 14, CY - 40]], C.cyan, 7);
      // coil: overlapping loops
      ctx.save(); ctx.translate(DX, CY); ctx.scale(squ, 1 / squ);
      for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.ellipse(-50 + i * 25, (i % 2) * 18, 46, 34, 0.4 * (i % 2 ? 1 : -1), 0, TAU); ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 9; ctx.strokeStyle = C.cyan; ctx.stroke(); }
      ctx.restore();
      // the travelling drop + the bead
      const rs = clamp(rise);
      if (rs > 0 && rs < 0.7) { const u = rs / 0.7; drop(DX, lerp(CY - 30, SY + 30, u), 0.42, 0, 1); }
      if (rs >= 0.6) {
        const g = clamp((rs - 0.6) / 0.4), ev = clamp(evap);
        swBead(DX, SY, 150 * g, 1 - ev);
        const sa = clamp(salt) * (1 - ev);
        if (sa > 0) for (const [gx, gy, rot] of [[-22, -22, 0.3], [18, -34, -0.4], [8, -12, 0.8]]) saltGrain(DX + gx, SY + gy, 0.7 * sa, rot, 1);
        if (ev > 0) for (let i = 0; i < 3; i++) {
          const u = (t * 0.7 + i / 3) % 1, wx = DX - 50 + i * 50;
          const P = []; for (let j = 0; j <= 10; j++) P.push([wx + Math.sin(j * 0.8 + t * 6 + i) * 12, SY - 70 - u * 140 - j * 9]);
          ctx.save(); ctx.globalAlpha = ev * Math.sin(u * Math.PI); line(P, WATER_D, 12); line(P, C.sky, 6); ctx.restore();
        }
      }
    } else {
      // hair follicle + shaft
      const FX = 60, FB = 170;
      ctx.beginPath(); ctx.moveTo(FX - 30, SY + 10); ctx.quadraticCurveTo(FX - 40, FB - 20, FX - 10, FB + 20); ctx.lineTo(FX + 30, FB + 20); ctx.quadraticCurveTo(FX + 50, FB - 20, FX + 30, SY + 10); ctx.closePath();
      ctx.fillStyle = C.xnavy; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke();
      line([[FX + 8, FB], [FX + 6, SY], [FX + 40, SY - 190]], C.hair, 16); line([[FX + 4, FB - 10], [FX + 3, SY - 4]], C.hairHi, 5);
      // duct from the gland into the follicle
      const GX = -120, GY = 250, wk = clamp(wake);
      line([[GX + 60, GY - 50], [FX - 30, FB - 50]], C.cyan, 20); line([[GX + 60, GY - 50], [FX - 30, FB - 50]], C.xnavy, 8);
      ctx.save(); ctx.translate(GX, GY); ctx.scale(squ * (1 + 0.12 * wk), (1 + 0.12 * wk) / squ);
      swGland(0, 0, 1.35, wk);
      ctx.restore();
      const oz = clamp(ooze);
      if (oz > 0) swStickyDrop(FX - 50, SY - 70 * oz, 2.0 * swEo(Math.min(1, oz * 1.4)), { stretch, bg: C.bg });
    }
    ctx.restore();
  }, C.xnavy);
  return out;
}

/** the armpit (apocrine) gland as a character: glandIcon (pink lobes, no dashed ring) with eyes. wake 0..1: asleep (closed
 *  lines) → eyes pop open. ~320x200 px at s = 1.35 */
export function swGland(x, y, s = 1, wake = 0, a = 1) {
  if (a <= 0 || s <= 0) return;
  glandIcon(x, y, s, 0, a, false);
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s / 1.35, s / 1.35);
  const wk = clamp(wake);
  for (const ex of [-30, 30]) {
    if (wk < 0.5) line([[ex - 12, -4], [ex + 12, -4]], C.ink, 7);
    else { circle(ex, -4, 14 * swEob(clamp((wk - 0.5) * 2)), C.white); circle(ex + 2, -2, 7 * clamp((wk - 0.5) * 2), C.ink); }
  }
  ctx.restore();
}

/** gland dots for the hero body map: dots in the hero's local frame (front view, man() origin = chest centre).
 *  n 0..1 = how many of the spread dots show; palms / soles 0..1 = dense clusters on the hands + feet. s = hero scale */
export function swGlandDots(x, y, s, { n = 1, palms = 0, soles = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const dot = (px, py, r, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); circle(px, py, r + 4, C.ink); circle(px, py, r, C.yellow); ctx.restore(); };
  const N = 70, shown = Math.floor(N * clamp(n));
  for (let i = 0; i < shown; i++) {
    const zone = i % 5; let px, py;
    if (zone === 0) { px = (rnd(i + 1) - 0.5) * 60; py = -240 + rnd(i + 2) * 40; }                       // neck
    else if (zone <= 2) { px = (rnd(i + 3) - 0.5) * 280; py = -190 + rnd(i + 4) * 390; }                 // chest / back
    else if (zone === 3) { const sd = rnd(i + 5) > 0.5 ? 1 : -1, u = rnd(i + 6); px = sd * lerp(150, 176, u); py = lerp(-150, 110, u); }   // arms
    else { const sd = rnd(i + 7) > 0.5 ? 1 : -1; px = sd * (67 + (rnd(i + 8) - 0.5) * 80); py = 240 + rnd(i + 9) * 320; }    // legs
    dot(px, py, 9, 1);
  }
  const pa = clamp(palms), so = clamp(soles);
  for (const sd of [-1, 1]) for (let i = 0; i < 12; i++) {
    const an = rnd(i + 20) * TAU, rr2 = rnd(i + 21) * 30;
    dot(sd * 176 + Math.cos(an) * rr2, 140 + Math.sin(an) * rr2 * 0.8, 8, pa * 1.5 - i * 0.04);
    dot(sd * 67 + Math.cos(an) * rr2 * 1.6, 600 + Math.sin(an) * rr2 * 0.4, 8, so * 1.5 - i * 0.04);
  }
  ctx.restore();
}

/** breath fog: three soft white puffs drifting out from (x, y) to the side dir (1 = right). t = film time, a = alpha */
export function swFog(x, y, s = 1, t = 0, a = 1, dir = 1) {
  if (a <= 0) return;
  for (let i = 0; i < 3; i++) {
    const u = (t * 0.6 + i / 3) % 1, px = x + dir * u * 220 * s, py = y - u * 40 * s, r = (24 + u * 50) * s;
    ctx.save(); ctx.globalAlpha = clamp(a) * 0.85 * Math.sin(u * Math.PI);
    circle(px, py, r, SW_FOG); circle(px + dir * r * 0.6, py - r * 0.3, r * 0.7, SW_FOG); circle(px - dir * r * 0.5, py + r * 0.2, r * 0.6, SW_FOG);
    ctx.restore();
  }
}

/** cold outdoor backdrop: pale sky, snow ground from y = ground (snow lip), falling snowflakes (periodic). snow 0..1 = how many */
export function swColdBg(t, ground = 1120, snow = 1) {
  fillAll(C.sky);
  ctx.fillStyle = SW_SNOW; ctx.fillRect(-300, ground, W + 600, H);
  ctx.beginPath(); ctx.moveTo(-300, ground); for (let i = 0; i <= 14; i++) ctx.lineTo(-300 + i * 120, ground - 18 - Math.sin(i * 1.7) * 14); ctx.lineTo(W + 300, ground + 20); ctx.lineTo(-300, ground + 20); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  const n = Math.round(16 * clamp(snow));
  for (let i = 0; i < n; i++) {
    const px = 60 + rnd(i + 70) * 960 + Math.sin(t * 1.3 + i) * 20, py = ((rnd(i + 80) * 1100 + t * (60 + rnd(i) * 40)) % 1100) + 40;
    snowflake(px, py, 14 + rnd(i + 90) * 10, C.white, 6, t * 0.5 + i);
  }
}

/** next-episode badge for the end card: white disc, ink ring, a cartoon nose with a pale-blue drip and a tiny radiator
 *  heater tucked under it ("a built-in heater"). ~300 px at s = 1. sc = pop-in, t = film time */
export function swNoseBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.sky);
  for (let i = 0; i < 4; i++) snowflake(-90 + i * 58, -92 + (i % 2) * 40, 12, C.white, 5, i);
  cartoonNose(-8, 20, 0.55);
  drop(-30, 76, 0.42, 0, 1);
  heater(66, 66, 0.36, { heat: 1, t, edge: true });
  ctx.restore();
}

/** palms-up pose (hands raised in front of the chest, looking at them): for arm and armL */
ARM.swPalms = { e: [200, 10], h: [120, -110] };

// ═════════════════════════ RUNNY NOSE SET (2026-11-28-body-4 "runny nose in the cold", rn prefix) ═════════════════════════
const RN_SNOW_D = '#D5E6EF', RN_HILL = '#E6F2F8', RN_AIR = '#EAF5FA', RN_SCARF = '#3D4F6E', RN_SCARF_D = '#2B3A55', RN_FLUSH = '#E0646F',
  RN_NERVE = '#FFF1E0', RN_CRUST = '#E3A857', RN_CRUST_D = '#C4843E', RN_CHEESE = '#F6D77A', RN_CHEESE_D = '#E8BE55', RN_PEP = '#C9566E',
  RN_BUD_OFF = '#F7D5DA';

/** winter outdoors: sky + one soft far hill + white snow ground from y = ground (ground > H = no ground, only hills) */
export function rnWinterBg(ground = 1100, hill = 1) {
  fillAll(C.sky);
  if (hill > 0) {
    ctx.fillStyle = RN_HILL; ctx.beginPath(); ctx.moveTo(-300, ground - 50);
    ctx.quadraticCurveTo(260, ground - 230, 640, ground - 110); ctx.quadraticCurveTo(940, ground - 20, W + 300, ground - 150);
    ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fill();
  }
  if (ground < H) { ctx.fillStyle = C.white; ctx.fillRect(-300, ground, W + 600, H + 300); ctx.fillStyle = RN_SNOW_D; ctx.fillRect(-300, ground, W + 600, 10); }
}

/** falling snow (pure function of t): n flakes (white dots, every 4th a small snowflake) drifting down + swaying.
 *  skip = [[x0, y0, x1, y1], ...] screen rects kept clear (end-card badge spots); y1 = lowest y drawn; a = alpha; gust = sideways speed */
export function rnSnow(t, { n = 46, skip = [], y1 = 1180, a = 1, gust = 0, s = 1 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a);
  const span = y1 + 120;
  for (let i = 0; i < n; i++) {
    const v = 70 + rnd(i + 11) * 90, y = ((rnd(i + 3) * span + t * v) % span) - 60;
    const x = ((rnd(i + 7) * (W + 120) + Math.sin(t * 1.3 + i) * 22 + t * gust * (0.6 + rnd(i))) % (W + 120) + (W + 120)) % (W + 120) - 60;
    if (skip.some(([a0, b0, a1, b1]) => x > a0 - 26 && x < a1 + 26 && y > b0 - 26 && y < b1 + 26)) continue;
    const r = (7 + rnd(i + 19) * 9) * s;
    if (i % 4 === 0) { snowflake(x, y, r * 1.9, RN_SNOW_D, 7 * s, t * 0.6 + i); snowflake(x, y, r * 1.9, C.white, 4 * s, t * 0.6 + i); }
    else { circle(x, y, r + 2.5 * s, RN_SNOW_D); circle(x, y, r, C.white); }
  }
  ctx.restore();
}

/** COLD FACE close-up (front): the hero's face filling the frame in a blue beanie + slate scarf, cold-flushed cheeks and a
 *  big red-tipped nose with one clear drip hanging from the left nostril. Origin = face centre, head radius 300 at s = 1.
 *  o: drip 0..1 (length of the hanging drip; 0 = none), fall 0..1 (a drop breaks off and falls), red 0..1 nose-tip flush,
 *  eyes 'n'|'wide'|'closed', brow 0..1, mouth 'flat'|'o'|'smile'|'shiver', shake px, t = film time.
 *  Returns { nostril: [x, y] (left), nose: [x, y] (tip), mouth: [x, y] } in canvas px */
export function rnColdFace(x, y, s = 1, { drip = 1, fall = -1, red = 1, eyes = 'n', brow = 0.3, mouth = 'flat', t = 0, shake = 0 } = {}) {
  const P = (px, py) => [x + px * s, y + py * s];
  ctx.save(); ctx.translate(x + shake, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // scarf behind the chin, ears, head
  rr(-330, 250, 660, 120, 54); ctx.fillStyle = RN_SCARF_D; ctx.fill(); rr(-330, 250, 660, 106, 50); ctx.fillStyle = RN_SCARF; ctx.fill();
  for (const sx of [-220, -100, 20, 140]) { rr(sx, 262, 36, 86, 12); ctx.fillStyle = RN_SCARF_D; ctx.fill(); }
  for (const sd of [-1, 1]) { ell(sd * 292, 30, 46, 64, C.skinShade); ell(sd * 288, 30, 34, 50, C.skin); }
  ell(6, 8, 300, 312, C.skinShade); ell(0, 0, 292, 306, C.skin);
  // hair peeking out under the beanie
  ell(-150, -205, 120, 50, C.hair, 0.2); ell(140, -210, 110, 44, C.hair, -0.2);
  // beanie: dome + cuff + pom
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -700, 800, 520); ctx.clip();
  ell(0, -196, 316, 190, C.shirtShade); ell(-8, -200, 304, 180, C.shirt); ctx.restore();
  for (const kx of [-180, -90, 0, 90, 180]) line([[kx, -320 + Math.abs(kx) * 0.45], [kx, -250]], C.shirtShade, 10);
  rr(-322, -250, 644, 96, 46); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-322, -250, 644, 80, 40); ctx.fillStyle = '#4A8BE0'; ctx.fill();
  circle(0, -392, 52, RN_SNOW_D); circle(-6, -398, 46, C.white);
  // brows + eyes
  const bl = -118 - 26 * clamp(brow);
  for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 150, bl + 8); ctx.quadraticCurveTo(sd * 110, bl - 12, sd * 64, bl + 2); ctx.strokeStyle = C.hair; ctx.lineWidth = 18; ctx.stroke(); }
  for (const sd of [-1, 1]) {
    if (eyes === 'closed') { ctx.beginPath(); ctx.moveTo(sd * 132, -54); ctx.quadraticCurveTo(sd * 106, -38, sd * 80, -54); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke(); }
    else { const k = eyes === 'wide' ? 1.3 : 1; ell(sd * 106, -56, 22 * k, 28 * k, C.ink); circle(sd * 106 + 8 * k, -66 * 1, 8 * k, C.white); }
  }
  // cold-flushed cheeks
  ctx.save(); ctx.globalAlpha = 0.42; ell(-180, 70, 66, 42, RN_FLUSH); ell(180, 70, 66, 42, RN_FLUSH); ctx.restore();
  // nose: bridge, wings, red tip, nostrils
  ctx.beginPath(); ctx.moveTo(-26, -70); ctx.quadraticCurveTo(-40, 10, -58, 70); ctx.lineTo(58, 70); ctx.quadraticCurveTo(40, 10, 26, -70); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.beginPath(); ctx.moveTo(14, -70); ctx.quadraticCurveTo(30, 10, 48, 66); ctx.lineTo(58, 70); ctx.quadraticCurveTo(40, 10, 26, -70); ctx.closePath(); ctx.fillStyle = C.skinShade; ctx.fill();
  for (const sd of [-1, 1]) { ell(sd * 66, 118, 46, 40, C.skinShade); ell(sd * 62, 114, 40, 34, C.skin); }
  ell(0, 96, 70, 64, C.skinShade); ell(-4, 90, 64, 58, C.skin);
  const rf = clamp(red); if (rf > 0) { ctx.save(); ctx.globalAlpha = rf; ell(-2, 100, 56, 46, RN_FLUSH); ell(-2, 96, 46, 36, '#EB7F88'); ctx.restore(); }
  ell(-24, 70, 18, 10, '#F6C9B4', -0.5);
  for (const sd of [-1, 1]) ell(sd * 34, 142, 18, 10, C.mouth, sd * 0.35);
  // the drip: clear drop hanging from the left nostril (stretches with drip), optional falling drop
  const dr = clamp(drip);
  if (dr > 0) {
    const wob = Math.sin(t * 3.2) * 0.04, len = 30 + 70 * dr;
    ctx.save(); ctx.translate(-36, 146); ctx.scale(1 - wob, 1 + wob + 0.4 * dr);
    ctx.beginPath(); ctx.moveTo(-15, 0); ctx.quadraticCurveTo(-6, len * 0.3, -9, len * 0.6); ctx.lineTo(9, len * 0.6); ctx.quadraticCurveTo(6, len * 0.3, 15, 0); ctx.closePath(); ctx.fillStyle = WATER_D; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-10, 0); ctx.quadraticCurveTo(-3, len * 0.3, -5, len * 0.6); ctx.lineTo(5, len * 0.6); ctx.quadraticCurveTo(3, len * 0.3, 10, 0); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
    ctx.restore();
    drop(-36, 146 + len * (1 + 0.4 * dr) * 0.62, 0.62 + 0.2 * dr, 0, 1);
  }
  if (fall >= 0 && fall <= 1) drop(-36, 250 + 260 * fall * fall, 0.55, 0, 1 - fall * 0.6);
  // mouth (a little right of centre, clear of the drip)
  const mx = 60, my = 232;
  if (mouth === 'o') { ell(mx, my, 26, 30, C.mouth); ell(mx, my + 12, 14, 9, C.pink); }
  else if (mouth === 'smile') { ctx.beginPath(); ctx.moveTo(mx - 44, my - 6); ctx.quadraticCurveTo(mx, my + 26, mx + 44, my - 6); ctx.strokeStyle = C.mouth; ctx.lineWidth = 14; ctx.stroke(); }
  else if (mouth === 'shiver') { const P2 = []; for (let i = 0; i <= 8; i++) P2.push([mx - 48 + i * 12, my + (i % 2 ? -8 : 8)]); line(P2, C.mouth, 12); }
  else line([[mx - 36, my], [mx + 36, my - 4]], C.mouth, 14);
  ctx.restore();
  return { nostril: P(-36 + shake / s, 146), nose: P(shake / s, 96), mouth: P(mx + shake / s, my) };
}

/** breath fog: soft white puffs leaving (x, y) toward ang (rad), growing and fading (loops on t, period ~1.7 s). len px travel.
 *  back 0..1 = the rewatch detail: tiny clear droplets in the fog drifting BACK toward (x, y). a = alpha */
export function rnFog(x, y, s = 1, t = 0, { ang = 0, len = 300, a = 1, back = 0 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = 1;
  const cx = Math.cos(ang), sy = Math.sin(ang);
  for (let k = 0; k < 4; k++) {
    const u = (t / 1.7 + k / 4) % 1, d = u * len, wob = Math.sin(u * 5 + k) * 18 * s;
    const px = x + cx * d - sy * wob, py = y + sy * d + cx * wob - u * 40 * s, r = (22 + u * 62) * s, al = a * 0.85 * Math.sin(Math.PI * Math.min(1, u * 1.15));
    if (al <= 0) continue;
    ctx.globalAlpha = al; circle(px, py, r, C.white); circle(px + r * 0.6, py + r * 0.2, r * 0.7, C.white); circle(px - r * 0.5, py + r * 0.3, r * 0.6, C.white);
  }
  ctx.globalAlpha = 1;
  if (back > 0) for (let k = 0; k < 3; k++) {
    const u = (t / 2.3 + k / 3) % 1, d = (0.75 - u * 0.6) * len, px = x + cx * d, py = y + sy * d - 30 * s + Math.sin(u * 6 + k) * 10 * s;
    drop(px, py, 0.26 * s, -ang - Math.PI / 2 + Math.PI, clamp(back) * Math.sin(Math.PI * u));
  }
  ctx.restore();
}

/** stat card: ink rounded card, big yellow number over a small white word ("96%" / "DRIPPED"). ~220x170 px at s = 1. sc = pop-in */
export function rnStatCard(x, y, s = 1, big = '96%', small = 'DRIPPED', sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  ctx.font = '900 40px Inter'; ctx.letterSpacing = '2px'; const w2 = ctx.measureText(small).width;
  const w = Math.max(200, w2 + 44);
  rr(-w / 2, -82, w, 164, 30); ctx.fillStyle = C.ink; ctx.fill();
  ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(small, 0, 46);
  ctx.letterSpacing = '0px'; ctx.font = '900 86px Inter'; ctx.fillStyle = C.yellow; ctx.fillText(big, 0, -18);
  ctx.restore();
}

/** mini skier (crowd icon): head with dot eyes, blue beanie + pom, slate jacket shoulders. drip 0..1 = a small clear drop
 *  under the nose; dry = no drop and a yellow ring later (the 1 in 25). ~150x210 px at s = 1, origin = face centre. sc = pop-in */
export function rnMiniSkier(x, y, s = 1, { drip = 0, sc = 1, col = RN_SCARF, colD = RN_SCARF_D, bob = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y - bob); ctx.scale(s * sc, s * sc);
  rr(-74, 58, 148, 110, [56, 56, 18, 18]); ctx.fillStyle = colD; ctx.fill(); rr(-74, 58, 136, 110, [56, 56, 18, 18]); ctx.fillStyle = col; ctx.fill();
  ell(2, 2, 62, 66, C.skinShade); ell(0, 0, 58, 62, C.skin);
  ctx.save(); ctx.beginPath(); ctx.rect(-80, -120, 160, 96); ctx.clip(); ell(0, -24, 64, 64, C.shirtShade); ell(-3, -27, 60, 60, C.shirt); ctx.restore();
  rr(-64, -36, 128, 24, 12); ctx.fillStyle = C.shirtShade; ctx.fill();
  circle(0, -88, 15, C.white);
  for (const sd of [-1, 1]) { ell(sd * 22, 4, 7, 9, C.ink); circle(sd * 22 + 2, 1, 2.5, C.white); }
  ctx.save(); ctx.globalAlpha = 0.4; ell(-36, 22, 13, 8, RN_FLUSH); ell(36, 22, 13, 8, RN_FLUSH); ctx.restore();
  ell(0, 20, 12, 10, RN_FLUSH);
  line([[-12, 42], [12, 41]], C.mouth, 6);
  const d = clamp(drip); if (d > 0) drop(-6, 30 + 14 * d, 0.24 * (0.5 + 0.5 * d), 0, Math.min(1, d * 3));
  ctx.restore();
}

// side profile (facing right), head centre origin, s = 1: ~620 px from crown to neck. Shared by rnProfile + rnNoseXray
const RN_PRO = { nostril: [292, 110], tip: [338, 84], eye: [150, -40], mouth: [246, 182], throat: [40, 330] };
function rnProPath() {
  ctx.beginPath(); ctx.moveTo(-60, -310);
  ctx.bezierCurveTo(100, -320, 210, -240, 215, -120); ctx.quadraticCurveTo(222, -80, 212, -60);
  ctx.bezierCurveTo(250, -10, 320, 50, 338, 84); ctx.quadraticCurveTo(348, 116, 300, 122); ctx.quadraticCurveTo(262, 124, 246, 140);
  ctx.quadraticCurveTo(264, 162, 250, 180); ctx.quadraticCurveTo(264, 202, 246, 222); ctx.quadraticCurveTo(252, 292, 190, 312);
  ctx.quadraticCurveTo(110, 332, 72, 332); ctx.lineTo(72, 470); ctx.lineTo(-170, 470); ctx.lineTo(-170, 282);
  ctx.bezierCurveTo(-290, 222, -312, 40, -282, -100); ctx.bezierCurveTo(-252, -240, -170, -302, -60, -310); ctx.closePath();
}
// nasal cavity (inside the profile): nostril → three radiator-fin turbinates → back of the nose → throat
const RN_CAV = [[300, 118], [250, 96], [200, 40], [120, 10], [50, 30], [20, 110], [10, 230], [0, 470]];
export const RN_FINS = [[150, 18], [150, 58], [150, 98]];
const rnAt = (P, u) => {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let k = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (k <= L[i]) { const f = k / L[i]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } k -= L[i]; }
  return P[P.length - 1].slice();
};
export const rnCavAt = (x, y, s, u) => { const p = rnAt(RN_CAV, u); return [x + p[0] * s, y + p[1] * s]; };

/** SIDE PROFILE close-up of the hero facing right (blue beanie, slate scarf, red-tipped nose). Origin = head centre.
 *  o: eyes 'n'|'wide'|'closed', mouth 'flat'|'o'|'smile', red 0..1, drip 0..1 (clear drop under the nostril), ring 0..1 (yellow
 *  ring round the nose). Returns { nostril, tip, mouth } in canvas px */
export function rnProfile(x, y, s = 1, { eyes = 'n', mouth = 'flat', red = 1, drip = 0, ring = 0, t = 0 } = {}) {
  const P = (p) => [x + p[0] * s, y + p[1] * s];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rnProPath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); rnProPath(); ctx.clip();
  ell(-150, 360, 230, 120, C.skinShade);                                    // neck shade
  ell(-90, -330, 260, 150, C.hair, 0.15);                                    // hair under the beanie
  ctx.restore();
  // ear
  ell(-70, 30, 50, 74, C.skinShade, 0.1); ell(-66, 28, 36, 58, C.skin, 0.1); ell(-60, 30, 14, 30, C.skinShade, 0.1);
  // nose tip flush + nostril
  const rf = clamp(red); if (rf > 0) { ctx.save(); ctx.globalAlpha = rf; ell(312, 92, 34, 30, RN_FLUSH, -0.4); ctx.restore(); }
  ctx.beginPath(); ctx.arc(268, 96, 34, -0.3 * Math.PI, 0.7 * Math.PI); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke();
  ell(292, 116, 22, 7, C.mouth, -0.15);
  ctx.save(); ctx.globalAlpha = 0.42; ell(150, 80, 54, 30, RN_FLUSH); ctx.restore();
  // eye + brow
  if (eyes === 'closed') line([[132, -40], [170, -36]], C.ink, 10);
  else { const k = eyes === 'wide' ? 1.3 : 1; ell(152, -40, 13 * k, 18 * k, C.ink); circle(157, -46, 5 * k, C.white); }
  ctx.beginPath(); ctx.moveTo(112, -96); ctx.quadraticCurveTo(150, -112, 192, -98); ctx.strokeStyle = C.hair; ctx.lineWidth = 13; ctx.stroke();
  // mouth
  if (mouth === 'o') ell(250, 182, 12, 16, C.mouth); else if (mouth === 'smile') { ctx.beginPath(); ctx.moveTo(214, 176); ctx.quadraticCurveTo(232, 192, 252, 180); ctx.strokeStyle = C.mouth; ctx.lineWidth = 9; ctx.stroke(); }
  else line([[218, 182], [250, 182]], C.mouth, 9);
  // scarf + beanie
  rr(-220, 330, 330, 140, 50); ctx.fillStyle = RN_SCARF_D; ctx.fill(); rr(-220, 330, 330, 124, 46); ctx.fillStyle = RN_SCARF; ctx.fill();
  for (const sx of [-170, -80, 10]) { rr(sx, 342, 30, 100, 10); ctx.fillStyle = RN_SCARF_D; ctx.fill(); }
  ctx.save(); ctx.beginPath(); ctx.rect(-400, -700, 800, 540); ctx.rotate(0.12); ctx.clip();
  ell(-40, -196, 290, 206, C.shirtShade, 0.12); ell(-46, -202, 280, 196, C.shirt, 0.12); ctx.restore();
  ctx.save(); ctx.rotate(0.12); rr(-330, -198, 560, 82, 40); ctx.fillStyle = C.shirtShade; ctx.fill(); rr(-330, -198, 560, 68, 34); ctx.fillStyle = '#4A8BE0'; ctx.fill(); ctx.restore();
  circle(-120, -420, 52, RN_SNOW_D); circle(-125, -425, 46, C.white);
  const d = clamp(drip); if (d > 0) drop(290, 136 + 22 * d, 0.4 + 0.14 * d, 0, Math.min(1, d * 3));
  ctx.restore();
  if (ring > 0) hiRing(x + 300 * s, y + 96 * s, 90 * s, 70 * s, ring);
  return { nostril: P(RN_PRO.nostril), tip: P(RN_PRO.tip), mouth: P(RN_PRO.mouth) };
}

/** X-RAY of the profile (on the xray() film): cyan head outline + skull line, the pink nasal cavity with three radiator-fin
 *  turbinates. heat 0..1 = fins glow yellow + heat waves; fins 0..1 = fins pop in (scale); ring 0..1 = yellow ring round the
 *  cavity; flow = film-time phase of breath dots running in at the nostril (cold: white snowflakes) → past the fins (turn
 *  yellow = warmed) → down the throat (-1 = none); n dots. Head origin like rnProfile */
export function rnNoseXray(x, y, s = 1, { heat = 0, fins = 1, ring = 0, flow = -1, n = 7, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rnProPath(); ctx.fillStyle = 'rgba(79,209,232,0.10)'; ctx.fill(); ctx.lineWidth = 12; ctx.strokeStyle = C.cyan; ctx.stroke();
  // skull: crown arc, eye socket, jaw (thin cyan)
  ctx.globalAlpha = 0.8; ctx.lineWidth = 8; ctx.strokeStyle = C.cyan;
  ctx.beginPath(); ctx.moveTo(-230, 120); ctx.bezierCurveTo(-270, -60, -200, -250, -40, -268); ctx.bezierCurveTo(100, -272, 182, -190, 180, -80); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(130, -36, 46, 40, 0, 0, TAU); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, 210); ctx.quadraticCurveTo(60, 300, 200, 270); ctx.lineTo(214, 220); ctx.stroke();
  for (let k = 0; k < 4; k++) { rr(-150, 330 + k * 34, 70, 24, 8); ctx.stroke(); }   // neck vertebrae
  ctx.globalAlpha = 1;
  // cavity tube
  line(RN_CAV, C.pinkDark, 74); line(RN_CAV, C.pink, 58); line(RN_CAV.slice(0, 6), '#F7C9D0', 34);
  // fins (radiator turbinates)
  const f = clamp(fins), h = clamp(heat);
  if (f > 0) RN_FINS.forEach(([fx, fy], i) => {
    ctx.save(); ctx.translate(fx, fy); ctx.scale(f, f);
    rr(-70, -11, 140, 22, 11); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(-66, -9, 132, 16, 8); ctx.fillStyle = h > 0 ? lerpHexRN(C.pinkLight, C.yellow, h) : C.pinkLight; ctx.fill();
    ctx.restore();
  });
  if (h > 0) for (let k = 0; k < 3; k++) {
    const u = (t * 0.9 + k / 3) % 1; ctx.save(); ctx.globalAlpha = h * Math.sin(u * Math.PI); ctx.beginPath();
    for (let j = 0; j <= 10; j++) { const py = -20 - u * 60 - j * 7, px = 90 + k * 40 + Math.sin(j * 0.9 + t * 7 + k) * 8; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = C.yellow; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  }
  if (ring > 0) hiRing(160, 60, 150, 100, ring);
  ctx.restore();
  // breath dots: outside the nostril → cavity → throat
  if (flow >= 0) for (let k = 0; k < n; k++) {
    const u = ((flow + k / n) % 1), pre = 0.22;
    let px, py;
    if (u < pre) { const q = u / pre; px = x + lerp(560, 300, q) * s; py = y + lerp(150, 118, q) * s; }
    else { [px, py] = rnCavAt(x, y, s, (u - pre) / (1 - pre)); }
    const warm = clamp(((u - pre) / (1 - pre) - 0.3) / 0.15);
    const al = Math.min(1, u * 8, (1 - u) * 8);
    ctx.save(); ctx.globalAlpha = clamp(al);
    if (warm < 1) { ctx.globalAlpha = clamp(al) * (1 - warm); snowflake(px, py, 20 * s, C.white, 6 * s, t * 2 + k); }
    if (warm > 0) { ctx.globalAlpha = clamp(al) * warm; circle(px, py, 15 * s, C.ink); circle(px, py, 11 * s, C.yellow); }
    ctx.restore();
  }
}
function lerpHexRN(a, b, k) {
  const pa = parseInt(a.slice(1), 16), pb = parseInt(b.slice(1), 16), m = (sh) => Math.round(lerp((pa >> sh) & 255, (pb >> sh) & 255, clamp(k)));
  return '#' + ((1 << 24) + (m(16) << 16) + (m(8) << 8) + m(0)).toString(16).slice(1);
}

/** LINING MACRO (full frame, inside the nose): pale airway on top, the moist pink lining surface (wavy, RN_LIN.surf(x)),
 *  pink tissue below with three glands (pale lobed clusters + ducts up to the surface) and a cream NERVE cord with two
 *  branches ending just under the surface. o: cold 0..1 (snowflake cold air streaming right through the airway), spark 0..1
 *  (yellow sparks at the nerve endings: the tripwire), sig = film-time phase of yellow blips racing left along the nerve
 *  (-1 = none), glands 0..1 = yellow rings on the glands, pump 0..1 (glands pulse, clear drops rise up the ducts), mucus 0..1
 *  (clear drops beaded along the surface + a thin clear layer), exhale 0..1 (warm moist puffs drifting LEFT along the airway),
 *  bead 0..1 (drops condensing on the surface where the exhale touches it: the water won back), t = film time */
export const RN_LIN = { surf: (x) => 650 + Math.sin(x * 0.011 + 0.6) * 16, glands: [[230, 880], [540, 900], [850, 880]], ends: [[400, 700], [700, 702]], nerveY: 1040 };
const RN_NERVE_P = (() => { const P = []; for (let x = -60; x <= 1140; x += 30) P.push([x, RN_LIN.nerveY + Math.sin(x * 0.008) * 24]); return P; })();
const RN_BRANCH = [[[380, 1042], [392, 900], [400, 700]], [[720, 1018], [708, 880], [700, 702]]];
const RN_BEADS = [90, 200, 320, 450, 600, 740, 880, 990];
export function rnLining(t, { cold = 0, spark = 0, sig = -1, glands = 0, pump = 0, mucus = 0, exhale = 0, bead = 0 } = {}) {
  fillAll(RN_AIR);
  const S = RN_LIN.surf;
  const surfPath = (off = 0) => { ctx.beginPath(); ctx.moveTo(-300, H + 300); for (let x = -300; x <= W + 300; x += 20) ctx.lineTo(x, S(x) + off); ctx.lineTo(W + 300, H + 300); ctx.closePath(); };
  surfPath(); ctx.fillStyle = C.pink; ctx.fill();
  surfPath(520); ctx.fillStyle = '#D4637C'; ctx.fill();
  // soft folds in the tissue
  for (const [fx, fy] of [[120, 780], [640, 790], [980, 1010], [300, 1110]]) { ell(fx, fy, 90, 22, C.pinkLight, -0.06); }
  // nerve + branches
  const nv = (P, w) => { line(P, C.pinkDark, w + 12); line(P, RN_NERVE, w); };
  nv(RN_NERVE_P, 24); RN_BRANCH.forEach((P) => nv(P, 14));
  for (const [ex, ey] of RN_LIN.ends) for (const a of [-0.6, 0, 0.6]) line([[ex, ey], [ex + Math.sin(a) * 30, ey - Math.cos(a) * 30]], RN_NERVE, 8);
  if (sig >= 0) for (let k = 0; k < 3; k++) {
    const u = (sig + k / 3) % 1, px = lerp(1140, -60, u), py = RN_LIN.nerveY + Math.sin(px * 0.008) * 24;
    circle(px, py, 20, C.ink); circle(px, py, 14, C.yellow);
  }
  // glands + ducts
  const pm = clamp(pump);
  RN_LIN.glands.forEach(([gx, gy], i) => {
    const sy = S(gx) + 10, pul = 1 + 0.08 * pm * Math.sin(t * 12 + i);
    line([[gx, gy - 40], [gx, sy]], C.pinkDark, 18); line([[gx, gy - 40], [gx, sy]], C.pinkLight, 8);
    ctx.save(); ctx.translate(gx, gy); ctx.scale(pul, pul);
    for (const [cx, cy, r] of [[-46, 8, 40], [0, -14, 46], [46, 8, 40], [-22, 36, 36], [24, 36, 36]]) circle(cx, cy, r + 6, C.pinkDark);
    for (const [cx, cy, r] of [[-46, 8, 40], [0, -14, 46], [46, 8, 40], [-22, 36, 36], [24, 36, 36]]) circle(cx, cy, r, C.pinkLight);
    for (const [cx, cy] of [[-50, 0], [-4, -24], [42, 0]]) ell(cx, cy, 12, 7, C.white, -0.4);
    ctx.restore();
    if (pm > 0) for (let k = 0; k < 3; k++) { const u = (t * 1.6 + k / 3 + i * 0.2) % 1; circle(gx, lerp(gy - 50, sy, u), 9, WATER_D); circle(gx, lerp(gy - 50, sy, u), 6, C.sky); }
    if (glands > 0) hiRing(gx, gy + 6, 112, 84, glands);
  });
  // the moist surface line + shine
  ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) x === -300 ? ctx.moveTo(x, S(x)) : ctx.lineTo(x, S(x));
  ctx.lineWidth = 26; ctx.strokeStyle = C.pinkLight; ctx.stroke();
  for (const sx of [60, 300, 560, 820]) line([[sx, S(sx) - 6], [sx + 60, S(sx + 60) - 6]], C.white, 7);
  // mucus: thin clear layer + beads (clear drops sitting on the surface)
  const mu = clamp(mucus);
  if (mu > 0) {
    ctx.save(); ctx.globalAlpha = 0.55 * mu; ctx.beginPath(); for (let x = -300; x <= W + 300; x += 20) x === -300 ? ctx.moveTo(x, S(x) - 16) : ctx.lineTo(x, S(x) - 16);
    ctx.lineWidth = 16; ctx.strokeStyle = C.sky; ctx.stroke(); ctx.restore();
    RN_BEADS.forEach((bx, i) => { const k = clamp(mu * 1.6 - i * 0.08); if (k > 0) drop(bx, S(bx) - 36 - 4 * Math.sin(t * 3 + i), 0.5 * k, 0, 1); });
  }
  // cold air: snowflakes streaming right through the airway
  const cd = clamp(cold);
  if (cd > 0) for (let i = 0; i < 12; i++) {
    const x = ((rnd(i + 31) * 1400 + t * 520) % 1400) - 160, y = 250 + rnd(i + 41) * 320 + Math.sin(t * 3 + i) * 14;
    ctx.save(); ctx.globalAlpha = cd; snowflake(x, y, 22, RN_SNOW_D, 9, t * 2 + i); snowflake(x, y, 22, C.white, 5, t * 2 + i); ctx.restore();
    line([[x - 40, y], [x - 110, y]], C.white, 6);
  }
  // exhale: warm moist puffs drifting left
  const ex = clamp(exhale);
  if (ex > 0) for (let k = 0; k < 5; k++) {
    const u = (t * 0.45 + k / 5) % 1, x = lerp(1180, -120, u), y = 500 + Math.sin(u * 7 + k) * 30 + (k % 2) * 30, r = 42 + 12 * Math.sin(k * 2.1);
    ctx.save(); ctx.globalAlpha = ex * 0.9 * Math.sin(Math.PI * u); circle(x, y, r, C.white); circle(x + r * 0.7, y + 10, r * 0.7, C.white); circle(x - r * 0.6, y + 14, r * 0.6, C.white); ctx.restore();
    for (let j = 0; j < 3; j++) { const dx = x + (j - 1) * 34, dy = y + r * 0.9 + 18 + j % 2 * 10; ctx.save(); ctx.globalAlpha = ex * Math.sin(Math.PI * u); circle(dx, dy, 6, WATER_D); circle(dx, dy, 4, C.sky); ctx.restore(); }
  }
  const bd = clamp(bead);
  if (bd > 0) RN_BEADS.forEach((bx, i) => { const k = clamp(bd * 2 - (i % 4) * 0.2); if (k > 0) drop(bx + 40, S(bx + 40) - 38, 0.62 * eoRN(k), 0, 1); });
}
const eoRN = (k) => 1 - Math.pow(1 - clamp(k), 3);

/** "up to a third" gauge: white disc, ink ring, a water-blue wedge filling to fill * 1/3 of the circle (three ink ticks mark the
 *  thirds). r px, sc = pop-in */
export function rnThirdGauge(x, y, r = 90, fill = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 12, C.ink); circle(0, 0, r, C.white);
  const f = clamp(fill);
  if (f > 0) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, r - 8, -Math.PI / 2, -Math.PI / 2 + f * TAU / 3); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = WATER_D; ctx.stroke(); }
  for (let k = 0; k < 3; k++) { const a = -Math.PI / 2 + k * TAU / 3; line([[0, 0], [Math.cos(a) * r, Math.sin(a) * r]], C.ink, 8); }
  circle(0, 0, 12, C.ink);
  ctx.restore();
}

/** pizza slice (tease prop): point down, crust on top, pale cheese, pink pepperoni, white steam curls rising (steam 0..1,
 *  t = film time). ~360x420 px at s = 1, origin = slice centre. sc = pop-in */
export function rnPizza(x, y, s = 1, { steam = 1, t = 0, sc = 1, rot = -0.15 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.save(); ctx.rotate(rot);
  ctx.beginPath(); ctx.moveTo(-170, -150); ctx.lineTo(170, -150); ctx.lineTo(0, 230); ctx.closePath(); ctx.fillStyle = RN_CHEESE_D; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-156, -146); ctx.lineTo(156, -146); ctx.lineTo(0, 206); ctx.closePath(); ctx.fillStyle = RN_CHEESE; ctx.fill();
  for (const [px, py] of [[-70, -80], [60, -70], [0, 10], [-20, 110], [80, -120]]) { circle(px, py, 30, '#A84458'); circle(px - 2, py - 2, 25, RN_PEP); }
  rr(-190, -200, 380, 70, 35); ctx.fillStyle = RN_CRUST_D; ctx.fill(); rr(-190, -200, 380, 58, 29); ctx.fillStyle = RN_CRUST; ctx.fill();
  ctx.restore();
  const st = clamp(steam);
  if (st > 0) for (let k = 0; k < 3; k++) {
    const u = (t * 0.7 + k / 3) % 1; ctx.save(); ctx.globalAlpha = st * Math.sin(u * Math.PI); ctx.beginPath();
    for (let j = 0; j <= 12; j++) { const py = -230 - u * 110 - j * 10, px = -90 + k * 90 + Math.sin(j * 0.8 + t * 5 + k) * 16; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
    ctx.strokeStyle = C.white; ctx.lineWidth = 16; ctx.stroke(); ctx.restore();
  }
  ctx.restore();
}

/** tongue (tease): pink rounded tongue, centre groove, taste-bud bumps. burn 0..1 turns the front buds pale (flattened);
 *  grow 0..1 pops them back (regrow, little yellow sparkles); glow 0..1 = yellow rim on all buds. ~300x360 px at s = 1,
 *  origin = tongue centre. sc = pop-in */
const RN_BUDS = (() => { const B = []; for (let r = 0; r < 5; r++) for (let c = -2; c <= 2; c++) { if (r === 4 && Math.abs(c) === 2) continue; B.push([c * 46 + (r % 2) * 18 - 9, -100 + r * 54]); } return B; })();
export function rnTongue(x, y, s = 1, { burn = 0, grow = 0, glow = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const shape = (k) => { ctx.beginPath(); ctx.moveTo(-150 * k, -170); ctx.lineTo(150 * k, -170); ctx.lineTo(150 * k, 40); ctx.bezierCurveTo(150 * k, 200 * k, -150 * k, 200 * k, -150 * k, 40); ctx.closePath(); };
  shape(1.04); ctx.fillStyle = C.pinkDark; ctx.fill(); shape(1); ctx.fillStyle = C.pink; ctx.fill();
  line([[0, -150], [0, 80]], C.pinkDark, 10);
  const bu = clamp(burn), gr = clamp(grow), gl = clamp(glow);
  RN_BUDS.forEach(([bx, by], i) => {
    const front = by > 0, off = front ? bu * (1 - gr) : 0, pop = front && gr > 0 ? 1 + 0.35 * Math.sin(Math.PI * clamp(gr * 1.4 - (i % 5) * 0.08)) : 1;
    if (gl > 0) { ctx.save(); ctx.globalAlpha = gl; circle(bx, by, 22 * pop, C.yellow); ctx.restore(); }
    circle(bx, by, 15 * pop, off > 0.5 ? RN_BUD_OFF : C.pinkLight); circle(bx - 4, by - 4, 5 * pop, C.white);
  });
  if (gr > 0 && gr < 1) for (const [sx, sy] of [[-120, 60], [120, 40], [0, 150]]) sparkle4(sx, sy, 18, Math.sin(Math.PI * gr));
  ctx.restore();
}

/** next-topic badge (burned tongue): white disc, ink ring, a small tongue with buds + a pizza tip and steam. sc = pop-in */
export function rnTongueBadge(x, y, s = 1, sc = 1, t = 0, grow = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  rnTongue(-34, 30, 0.46, { burn: 1, grow, t });
  rnPizza(72, -20, 0.26, { steam: 1, t, rot: 0.5 });
  ctx.restore();
  ctx.restore();
}


// ═════════════════════════ BURNED TONGUE SET (2026-11-29 "burn your tongue", prefix bt) ═════════════════════════
// Mild burn look only: a flat red patch on the tongue tip, pale (singed) taste buds, small schematic blisters elsewhere.
const BT_STEEL = '#C9CED6', BT_STEEL_D = '#9AA1AD', BT_STEEL_L = '#EEF0F3', BT_SOUP = '#E39A4A', BT_SOUP_D = '#C97C30';
const BT_BURN = '#E0485C', BT_BUD = '#F7DCE1', BT_BUD_D = '#E4A9B4', BT_OLD = '#CDBDB6', BT_OLD_D = '#AE9C94';
const btFr = (u) => ((u % 1) + 1) % 1;   // fractional part that also works for negative scene clocks (t - T_LAST)

/** steam: white wavy curls rising from (x, y). t = scene clock (may be negative), n curls spread over `spread` px,
 *  h = rise height, lean = sideways drift per px risen (0.3 = drifts right). a = alpha */
export function btSteam(x, y, s = 1, t = 0, a = 1, { n = 3, h = 230, spread = 70, lean = 0, w = 14 } = {}) {
  if (a <= 0) return;
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (let k = 0; k < n; k++) {
    const u = btFr(t * 0.55 + k / n), bx = x + (k - (n - 1) / 2) * spread * s, by = y - u * h * 0.45 * s;
    ctx.globalAlpha = clamp(a) * Math.sin(Math.PI * u);
    ctx.beginPath();
    for (let j = 0; j <= 14; j++) { const yy = by - j * h * 0.04 * s, xx = bx + lean * (y - yy) + Math.sin(j * 0.75 + t * 4.5 + k * 2) * 14 * s; j ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); }
    ctx.strokeStyle = C.white; ctx.lineWidth = w * s; ctx.stroke();
  }
  ctx.restore();
}

/** steel spoon seen from slightly above: bowl (origin) full of orange soup, handle out to the right and up.
 *  ~540x110 px at s = 1. soup 0..1 = soup alpha. Returns the handle end [x, y] in canvas px */
export function btSpoon(x, y, s = 1, { rot = -0.12, soup = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round';
  line([[70, -6], [430, -40]], BT_STEEL_D, 34); line([[70, -10], [430, -44]], BT_STEEL, 26); line([[160, -22], [400, -44]], BT_STEEL_L, 7);
  ell(0, 4, 104, 54, BT_STEEL_D); ell(0, 0, 100, 50, BT_STEEL);
  if (soup > 0) { ctx.globalAlpha = clamp(soup); ell(0, -2, 84, 38, BT_SOUP_D); ell(-2, -5, 80, 33, BT_SOUP); ell(-34, -16, 24, 7, '#F2C08A', -0.1); ctx.globalAlpha = 1; }
  ell(54, 30, 30, 8, BT_STEEL_L, -0.3);
  ctx.restore();
  const c = Math.cos(rot), sn = Math.sin(rot);
  return [x + (430 * c + 40 * sn) * s, y + (430 * sn - 40 * c) * s];
}

const BT_FACE_BUDS = [[-17, 80], [1, 86], [18, 79], [-20, 100], [-3, 106], [15, 101], [-12, 124], [6, 128]];
/** close-up of the hero's face with the tongue sticking out (the hook). Draws heroHead(x, y, s) (face centre = x, y) with an
 *  open mouth and the pink tongue hanging out, taste-bud dots, a flat red burn patch on the tip (burn 0..1, pulse 0..1 grows
 *  it for a beat) and one regrowing bud with a tiny yellow sparkle (the rewatch detail, regrow 0..1).
 *  Returns canvas points { tip, mid, mouth, bud } */
export function btTongueFace(x, y, s, { eyes = 'wide', brow = 0.7, burn = 1, pulse = 0, regrow = 1, look = 0, t = 0 } = {}) {
  heroHead(x, y, s, { eyes, brow, look, mouth: 'none' });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  ell(0, 62, 40, 25, C.mouth); rr(-24, 40, 48, 10, 4); ctx.fillStyle = C.white; ctx.fill();   // open mouth + upper teeth
  const shape = (k, dy = 0) => { ctx.beginPath(); ctx.moveTo(-29 * k, 58); ctx.lineTo(-34 * k, 112 + dy); ctx.bezierCurveTo(-36 * k, 162 + dy, 36 * k, 162 + dy, 34 * k, 112 + dy); ctx.lineTo(29 * k, 58); ctx.closePath(); };
  ctx.beginPath(); ctx.moveTo(-40, 66); ctx.quadraticCurveTo(0, 84, 40, 66); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 5; ctx.stroke();   // lower lip line under the tongue root
  shape(1.12, 4); ctx.fillStyle = C.pinkDark; ctx.fill(); shape(1); ctx.fillStyle = C.pink; ctx.fill();
  line([[0, 66], [0, 112]], C.pinkDark, 3.5);
  const bu = clamp(burn), pu = clamp(pulse);
  if (bu > 0) {
    ctx.save(); shape(1); ctx.clip();
    ctx.globalAlpha = bu; ell(0, 146, 30 + 6 * pu, 20 + 5 * pu, mixHex(C.pink, BT_BURN, 0.55)); ell(0, 148, 21 + 5 * pu, 13 + 4 * pu, BT_BURN);
    ctx.restore();
  }
  BT_FACE_BUDS.forEach(([bx, by]) => { const sg = by > 115 ? bu : 0; circle(bx, by, 3.6, sg > 0.5 ? BT_OLD : C.pinkLight); });
  const rg = clamp(regrow);
  if (rg > 0) { circle(19, 116, 4.4 * (0.6 + 0.4 * rg), C.pinkLight); circle(18, 115, 1.6, C.white); sparkle4(28, 106, 5.5 * rg, 1, Math.sin(t * 3) * 0.3); }
  ctx.restore();
  return { tip: [x, y + 150 * s], mid: [x, y + 100 * s], mouth: [x, y + 62 * s], bud: [x + 19 * s, y + 116 * s] };
}

/** one taste bud (graphic): an onion-shaped bulb of 5 long cells meeting at a pore on top. ~110x150 px at s = 1, origin =
 *  bulb centre. old 0..1 = singed (pale grey-brown), fresh 0..1 = little sparkle glint. sc = pop-in */
export function btBud(x, y, s = 1, { old = 0, fresh = 0, sc = 1, rot = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  const o = clamp(old), F = mixHex(BT_BUD, BT_OLD, o), D = mixHex(BT_BUD_D, BT_OLD_D, o);
  ell(0, 4, 58, 76, D); ell(0, 0, 54, 72, F);
  ctx.strokeStyle = D; ctx.lineWidth = 6;
  for (const k of [-1, -0.45, 0.45, 1]) { ctx.beginPath(); ctx.moveTo(k * 12, -60); ctx.quadraticCurveTo(k * 50, 0, k * 14, 66); ctx.stroke(); }
  ell(0, -66, 12, 8, D); ell(-18, -30, 9, 16, C.white + '88', 0.2);
  if (fresh > 0) sparkle4(40, -50, 18 * clamp(fresh), 1);
  ctx.restore();
}

/** x-ray macro of the tongue surface: x-ray film background, pink tissue with a row of 5 mushroom-shaped bumps (papillae),
 *  each holding a taste bud. heat 0..1 tints the bump caps red (singed), the buds go pale with old 0..1. t = film time.
 *  Returns the bumps [{ cap: [x, y], bud: [x, y] }] */
export const BT_PAP = [140, 340, 540, 740, 940].map((cx, i) => ({ cap: [cx, 680 + (i % 2) * 18], bud: [cx, 690 + (i % 2) * 18] }));
export function btPapillae(t, { heat = 0, old = 0, bob = 0 } = {}) {
  xray(t);
  const SURF = 760;
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, SURF + 30, W + 600, H);
  ctx.beginPath(); ctx.moveTo(-300, SURF + 40); for (let xx = -300; xx <= W + 300; xx += 20) ctx.lineTo(xx, SURF + Math.sin(xx * 0.03) * 8); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  ctx.fillStyle = C.pinkDark; for (let k = 0; k < 9; k++) { ell(60 + k * 125, SURF + 150 + (k % 3) * 60, 34, 12, C.pinkDark); }
  const h = clamp(heat);
  BT_PAP.forEach(({ cap: [cx, cy], bud }, i) => {
    const b = bob * Math.sin(t * 6 + i);
    rr(cx - 44, cy + 10, 88, SURF - cy + 20, 20); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(cx - 36, cy + 10, 72, SURF - cy + 20, 18); ctx.fillStyle = C.pink; ctx.fill();
    ell(cx, cy + 4 + b, 90, 76, C.pinkDark); ell(cx, cy + b, 84, 70, C.pink);
    if (h > 0) { ctx.save(); ctx.beginPath(); ctx.ellipse(cx, cy + b, 84, 70, 0, 0, TAU); ctx.clip(); ctx.globalAlpha = h; ell(cx, cy - 58 + b, 96, 44, mixHex(C.pink, BT_BURN, 0.7)); ctx.restore(); }
    ell(cx - 38, cy - 34 + b, 22, 10, C.pinkLight, -0.5);
    btBud(bud[0], bud[1] + b, 0.56, { old });
  });
  return BT_PAP;
}

/** falling heat wave (graphic): a red wavy stroke with an ink edge from (x, y0) down to y0 + len * p, arrow head at the end */
export function btHeatWave(x, y0, len, p, t, a = 1) {
  if (p <= 0 || a <= 0) return;
  const P = []; const n = 18;
  for (let j = 0; j <= n * p; j++) { const yy = y0 + (j / n) * len; P.push([x + Math.sin(j * 0.9 - t * 9) * 18, yy]); }
  if (P.length < 2) return;
  ctx.save(); ctx.globalAlpha = clamp(a); line(P, C.ink, 26); line(P, C.red, 14);
  const e = P[P.length - 1]; ctx.translate(e[0], e[1]); ctx.beginPath(); ctx.moveTo(0, 30); ctx.lineTo(-24, -6); ctx.lineTo(24, -6); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.red; ctx.fill();
  ctx.restore();
}

/** giant single bump (papilla) for the re-hook: a pink dome rising from the tongue floor (base y), with a round socket near
 *  its top where a taste bud sits. w = half width, h = height. Returns the socket centre [x, y] */
export function btDome(x, base, w = 300, h = 470, t = 0) {
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, base - 10, W + 600, H);
  ctx.beginPath(); ctx.moveTo(-300, base); for (let xx = -300; xx <= W + 300; xx += 20) ctx.lineTo(xx, base + Math.sin(xx * 0.02 + 1) * 10); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  const dome = (k) => { ctx.beginPath(); ctx.moveTo(x - w * k - 40, base + 4); ctx.bezierCurveTo(x - w * k, base - h * 0.2, x - w * k * 0.95, base - h * k, x, base - h * k); ctx.bezierCurveTo(x + w * k * 0.95, base - h * k, x + w * k, base - h * 0.2, x + w * k + 40, base + 4); ctx.closePath(); };
  dome(1.03); ctx.fillStyle = C.pinkDark; ctx.fill(); dome(1); ctx.fillStyle = C.pink; ctx.fill();
  ell(x - w * 0.5, base - h * 0.72, 60, 22, C.pinkLight, -0.6);
  const sx = x, sy = base - h * 0.58;
  ell(sx, sy + 6, 92, 112, C.pinkDark); ell(sx, sy, 84, 104, '#B44860');
  return [sx, sy];
}

/** conveyor belt (graphic): ink rounded band with grey rollers turning and white dashes sliding by phase (px travelled,
 *  positive = moving left). Belt top surface at y, from x0 to x1 */
export function btBelt(x0, x1, y, phase = 0) {
  rr(x0, y, x1 - x0, 70, 35); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(x0 + 8, y + 8, x1 - x0 - 16, 54, 27); ctx.clip();
  ctx.fillStyle = '#3A3A44'; ctx.fillRect(x0, y + 8, x1 - x0, 54);
  for (let xx = x0 - 120 + btFr(-phase / 80) * 80; xx < x1 + 80; xx += 80) line([[xx, y + 14], [xx + 30, y + 14]], C.white, 5);
  ctx.restore();
  for (let k = 0; k < 5; k++) { const rx = lerp(x0 + 40, x1 - 40, k / 4); circle(rx, y + 40, 20, BT_STEEL_D); circle(rx, y + 40, 15, BT_STEEL);
    ctx.save(); ctx.translate(rx, y + 40); ctx.rotate(-phase / 20); line([[-12, 0], [12, 0]], BT_STEEL_D, 4); ctx.restore(); }
}

/** plain silver coin (no marks or letters), spinning a little (t), white glint. ~150 px at s = 1. sc = pop-in */
export function btCoin(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  const sq = 0.55 + 0.45 * Math.abs(Math.cos(t * 2.4));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * sq, s * sc);
  circle(0, 0, 80, C.ink); circle(0, 0, 72, BT_STEEL_D); circle(0, -4, 70, BT_STEEL); circle(0, -4, 50, BT_STEEL_D); circle(0, -6, 46, BT_STEEL);
  ell(-30, -38, 16, 8, C.white, -0.6);
  ctx.restore();
  if (sc > 0.6) sparkle4(x + 62 * s, y - 62 * s, 22 * s * sc, 1);
}

/** thought bubble (graphic): white cloud with an ink edge at (x, y), radius r, with two small puffs trailing toward (tx, ty) */
export function btThought(x, y, r, tx, ty, sc = 1) {
  if (sc <= 0) return;
  const P = [[0, 0, 1], [-0.62, 0.12, 0.62], [0.62, 0.1, 0.64], [-0.3, -0.42, 0.62], [0.32, -0.4, 0.6], [0, 0.42, 0.6]];
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  for (const [px, py, pr] of P) circle(px * r, py * r, pr * r * 0.82 + 10, C.ink);
  for (const [px, py, pr] of P) circle(px * r, py * r, pr * r * 0.82, C.white);
  ctx.restore();
  for (const [k, rr2] of [[0.55, 26], [0.8, 16]]) { const px = lerp(x, tx, k), py = lerp(y, ty, k); circle(px, py, (rr2 + 8) * sc, C.ink); circle(px, py, rr2 * sc, C.white); }
}

/** race mascot (answer race), side view running right. kind 'mouth' = pink tongue-shaped racer (taste-bud dots), 'skin' =
 *  skin-tone racer with a small white bandage. run 0..1 = leg swing, t = film time. label = tiny two-line text on a white
 *  bib (['HEALING GENES', 'ALREADY ON']). Origin = feet (ground point). ~180x300 px at s = 1. mood 'n' | 'grin' | 'puff' */
export function btRacer(x, y, s = 1, { kind = 'mouth', t = 0, run = 1, label = null, sc = 1, mood = 'n' } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const ph = t * 16, sw = Math.sin(ph) * 0.7 * run, bob = Math.abs(Math.cos(ph)) * 10 * run;
  ctx.translate(0, -bob);
  for (const k of [1, -1]) { const a = sw * k; line([[0, -70], [Math.sin(a) * 70, -70 + Math.cos(a) * 70]], C.ink, 16); }
  const MAIN = kind === 'mouth' ? C.pink : C.skin, DARK = kind === 'mouth' ? C.pinkDark : C.skinShade;
  const body = (k) => { ctx.beginPath(); ctx.moveTo(-78 * k, -70); ctx.lineTo(-78 * k, -230); ctx.bezierCurveTo(-78 * k, -300 * k - 10, 78 * k, -300 * k - 10, 78 * k, -230); ctx.lineTo(78 * k, -70); ctx.quadraticCurveTo(78 * k, -56, 60, -56); ctx.lineTo(-60, -56); ctx.quadraticCurveTo(-78 * k, -56, -78 * k, -70); ctx.closePath(); };
  ctx.save(); ctx.rotate(0.1 * run);
  body(1.06); ctx.fillStyle = DARK; ctx.fill(); body(1); ctx.fillStyle = MAIN; ctx.fill();
  if (kind === 'mouth') { line([[-6, -240], [-6, -170]], C.pinkDark, 6); for (const [bx, by] of [[-46, -250], [-28, -200], [36, -246], [50, -200], [-50, -160]]) circle(bx, by, 7, C.pinkLight); }
  else { ctx.save(); ctx.translate(-30, -150); ctx.rotate(-0.6); rr(-50, -16, 100, 32, 14); ctx.fillStyle = '#F2E6D8'; ctx.fill(); rr(-16, -16, 32, 32, 6); ctx.fillStyle = '#E2CDB6'; ctx.fill(); ctx.restore(); }
  for (const ex of [22, 52]) { ell(ex, -232, 9, 12, C.ink); circle(ex + 3, -236, 3.5, C.white); }
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 7;
  if (mood === 'grin') { ctx.beginPath(); ctx.moveTo(20, -200); ctx.quadraticCurveTo(40, -182, 62, -202); ctx.stroke(); }
  else if (mood === 'puff') { ell(42, -196, 9, 11, C.mouth); }
  else { ctx.beginPath(); ctx.moveTo(24, -198); ctx.lineTo(56, -198); ctx.stroke(); }
  line([[-60, -150], [-60 - 40 * sw, -110]], DARK, 16);
  if (label) {
    rr(-90, -146, 180, 72, 12); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = '900 21px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(label[0], 0, -123); ctx.fillText(label[1], 0, -97);
  }
  ctx.restore();
  ctx.restore();
}

/** checkered finish strip, vertical from y0 to y1 at x (2 columns of squares, sq px) */
export function btFinish(x, y0, y1, sq = 30) {
  rr(x - sq - 6, y0 - 6, 2 * sq + 12, y1 - y0 + 12, 8); ctx.fillStyle = C.ink; ctx.fill();
  for (let r = 0; y0 + r * sq < y1; r++) for (let c = 0; c < 2; c++) { if ((r + c) % 2) continue; ctx.fillStyle = C.white; ctx.fillRect(x - sq + c * sq, y0 + r * sq, sq, Math.min(sq, y1 - y0 - r * sq)); }
}

/** bare foot, side view pointing right, with the pants leg rising out of the top (leg px tall). Origin = ankle; the sole
 *  sits at y + 84 s. red 0..1 = flat red patch on the big toe. Returns the big-toe tip [x, y] in canvas px */
export function btFoot(x, y, s = 1, { red = 0, leg = 700, wig = 0 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  rr(-84, -leg, 168, leg - 40, 30); ctx.fillStyle = C.pants; ctx.fill(); rr(40, -leg, 44, leg - 40, [0, 30, 30, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  rr(-62, -80, 124, 110, 40); ctx.fillStyle = C.skin; ctx.fill();
  rr(-100, -20, 330, 104, 52); ctx.fill(); circle(-56, 26, 62, C.skin);
  ctx.beginPath(); ctx.moveTo(-90, 70); ctx.quadraticCurveTo(60, 92, 200, 70); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 12; ctx.stroke();
  ctx.save(); ctx.translate(222, 22); ctx.rotate(wig);
  circle(0, 0, 40, C.skin); ell(8, -18, 14, 8, C.white + '66', -0.4); rr(4, -26, 26, 20, 8); ctx.fillStyle = '#F6E3D6'; ctx.fill();
  if (red > 0) { ctx.globalAlpha = clamp(red); ell(18, 6, 24, 26, mixHex(C.skin, BT_BURN, 0.75)); ctx.globalAlpha = 1; }
  ctx.restore();
  for (const [tx, ty, tr] of [[188, -10, 24], [160, -22, 20]]) circle(tx, ty, tr, C.skinShade), circle(tx - 2, ty - 2, tr - 4, C.skin);
  rr(-90, -96, 180, 30, 14); ctx.fillStyle = C.pantsShade; ctx.fill();
  ctx.restore();
  return [x + 262 * s, y + 22 * s];
}

/** wooden table corner: top slab from x0 to x1 (off to the right) at y, one leg at legX down to the floor y1 */
export function btTable(x0, x1, y, legX, y1) {
  rr(legX - 34, y + 40, 68, y1 - y - 40, 10); ctx.fillStyle = WOOD_D; ctx.fill(); rr(legX - 34, y + 40, 46, y1 - y - 40, [10, 0, 0, 10]); ctx.fillStyle = WOOD; ctx.fill();
  rr(x0, y, x1 - x0, 60, 14); ctx.fillStyle = WOOD_D; ctx.fill(); rr(x0, y, x1 - x0, 44, 14); ctx.fillStyle = WOOD; ctx.fill();
}

/** next-topic badge (stubbed toe, pain that hits twice): white disc, ink ring, a bare foot whose big toe meets a table leg,
 *  and two small lightning bolts (b1, b2 0..1 pop them in one after the other). sc = pop-in */
export function btToeBadge(x, y, s = 1, sc = 1, { b1 = 1, b2 = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ctx.fillStyle = C.floor; ctx.fillRect(-150, 80, 300, 100);
  btTable(44, 220, -70, 76, 84);
  btFoot(-116, 38, 0.55, { red: 1, leg: 220 });
  ctx.restore();
  for (const [b, bx, by, r] of [[b1, -10, -118, -0.2], [b2, 52, -124, 0.25]]) { const k = clamp(b); if (k > 0) lightningBolt(bx, by, 0.19 * (0.6 + 0.4 * k), k, r); }
  ctx.restore();
}

// ═════════════════════════ STUBBED TOE SET (2026-12-11 "stub your toe", prefix tb) ═════════════════════════
// Bare foot macro (side view, plain or x-ray with the two pain "roads"), desk leg, toe cross-section, pain knob, inflammation
// puffs, the hero hopping on one leg holding his foot, a kitchen, safety icons, a seated leg bouncing under a desk (next topic).
const TB_NAIL = '#F6E3D6', TB_RED = '#E0485C', TB_FAT = '#F6E3BE', TB_FAT_D = '#E3C98E', TB_ROAD = '#3A3A44', TB_ROAD_D = '#2A2A32';
const tbFr = (u) => ((u % 1) + 1) % 1;   // fractional part, also for negative scene clocks (t - T_LAST)

/** bare foot, SIDE view pointing right (inner side: the big toe in front). Origin = the big-toe tip; sole at local y +56,
 *  heel at x ≈ -540, ankle centre (-430, -200); the pants leg leaves the ankle at angle `leg` (rad, -PI/2 = straight up)
 *  for legLen px. s = scale, rot = turns the whole foot round the toe tip (+ = heel up). red 0..1 = flat red patch on the
 *  big toe, squash 0..1 = toe squashed by an impact. xr = x-ray look (navy, cyan outline + bones) with the two pain roads:
 *  road A (thin, bright yellow: the sharp zap) and road B (thick, dim pink; slowLit 0..1 turns it red: the slow ache),
 *  fast / slow = signal blip positions 0..1 along each road (-1 = none), mesh 0..1 = nerve-ending twigs in the toe tip
 *  (meshLit 0..1 lights them yellow), roads = false hides the roads, labels = [textA, textB] tiny tags on the roads (the rewatch detail), t = film time.
 *  Returns { ankle, roadA(u), roadB(u), toe } in canvas px */
export function tbFoot(x, y, s = 1, { rot = 0, leg = -2.0, legLen = 900, red = 0, squash = 0, xr = false, fast = -1, slow = -1, slowLit = 0, mesh = 0, meshLit = 0, labels = null, t = 0, pants = true, roads = true } = {}) {
  const A0 = [-430, -200], dir = [Math.cos(leg), Math.sin(leg)], nrm = [-dir[1], dir[0]];
  const LA = (k, off) => [A0[0] + dir[0] * k + nrm[0] * off, A0[1] + dir[1] * k + nrm[1] * off];
  const RA = [[-24, -12], [-140, -40], [-300, -104], LA(60, 46), LA(legLen, 46)];
  const RB = [[-24, 24], [-160, 30], [-330, -20], LA(60, -46), LA(legLen, -46)];
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const toC = ([px, py]) => [x + (px * cs + py * sn) * s, y + (-px * sn + py * cs) * s];
  ctx.save(); ctx.translate(x, y); ctx.rotate(-rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const FILL = xr ? C.xnavy : C.skin, SH = xr ? C.xnavy : C.skinShade;
  // leg (pants, or x-ray navy with the shin bone)
  const L0 = LA(30, 0), L1 = LA(legLen, 0);
  if (xr) { line([L0, L1], C.cyan, 234); line([L0, L1], C.xnavy, 220); line([LA(70, 0), L1], C.cyan, 52); line([LA(70, 0), L1], C.xnavy, 30); line([LA(90, 0), L1], C.cyan, 8); }
  else {
    const band = (a, b, w, col) => { ctx.beginPath(); ctx.moveTo(a[0] + nrm[0] * w / 2, a[1] + nrm[1] * w / 2); ctx.lineTo(b[0] + nrm[0] * w / 2, b[1] + nrm[1] * w / 2); ctx.lineTo(b[0] - nrm[0] * w / 2, b[1] - nrm[1] * w / 2); ctx.lineTo(a[0] - nrm[0] * w / 2, a[1] - nrm[1] * w / 2); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
    band(LA(0, 0), LA(150, 0), 170, C.skin);
    if (pants) { band(LA(110, 0), L1, 230, C.pants); band(LA(110, -72), LA(legLen, -72), 86, C.pantsShade); band(LA(110, 0), LA(136, 0), 236, C.pantsShade); }
  }
  // foot body
  const body = () => { ctx.beginPath(); ctx.moveTo(-470, 56); ctx.lineTo(-80, 56); ctx.lineTo(-70, -30); ctx.quadraticCurveTo(-210, -64, -330, -150); ctx.lineTo(-345, -215); ctx.lineTo(-520, -205); ctx.quadraticCurveTo(-560, 40, -470, 56); ctx.closePath(); };
  if (!xr) { ell(-118, -50, 34, 30, SH); ell(-112, -54, 28, 24, C.skin); }
  body(); ctx.fillStyle = FILL; ctx.fill(); if (xr) { ctx.lineWidth = 7; ctx.strokeStyle = C.cyan; ctx.stroke(); }
  if (!xr) { ctx.save(); body(); ctx.clip(); ell(-300, 70, 260, 36, SH); ctx.restore(); circle(-430, -150, 24, SH); circle(-433, -154, 18, C.skin); }
  // big toe (squashes on impact)
  ctx.save(); ctx.translate(0, 8); ctx.scale(1 - 0.14 * clamp(squash), 1 + 0.06 * clamp(squash)); ctx.translate(-62, 0);
  if (xr) { ell(0, 0, 62, 52, C.cyan); ell(0, 0, 56, 46, C.xnavy); }
  else { ell(-4, 4, 62, 52, SH); ell(0, 0, 62, 52, C.skin); ell(14, -36, 34, 14, TB_NAIL, 0.22); ell(4, -42, 14, 5, C.white, 0.2); line([[-58, -30], [-50, 30]], SH, 6); }
  if (!xr && red > 0) { ctx.save(); ctx.globalAlpha = clamp(red); ell(26, 8, 34, 36, mixHex(C.skin, TB_RED, 0.6)); ell(32, 10, 22, 24, TB_RED); ctx.restore(); }
  ctx.restore();
  if (xr) {
    // bones: heel, ankle, long foot bone, two toe bones
    ell(-470, -10, 62, 44, C.cyan); ell(-470, -10, 50, 32, C.xnavy); circle(-420, -120, 40, C.cyan);
    line([[-370, -70], [-150, -14]], C.cyan, 32); line([[-126, -6], [-86, 2]], C.cyan, 28); line([[-66, 6], [-26, 8]], C.cyan, 24);
    for (const [bx, by] of [[-150, -14], [-86, 2]]) circle(bx, by, 19, C.cyan);
    line([[-360, -66], [-140, -12]], C.xnavy, 12);
    // nerve-ending mesh in the tip (seeded twigs off both roads)
    const m = clamp(mesh);
    if (m > 0) {
      ctx.save(); ctx.lineWidth = 4; ctx.strokeStyle = meshLit > 0 ? mixHex(C.cyan, C.yellow, clamp(meshLit)) : C.cyan;
      const N = 26;
      for (let i = 0; i < N * m; i++) {
        const bx = -20 - rnd(i + 3) * 150, by = -26 + rnd(i + 11) * 66, a = rnd(i + 7) * TAU, l = 16 + rnd(i + 5) * 22;
        ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(bx + Math.cos(a) * l, by + Math.sin(a) * l); ctx.lineTo(bx + Math.cos(a + 0.9) * l * 1.5, by + Math.sin(a + 0.9) * l * 1.5); ctx.stroke();
        circle(bx + Math.cos(a) * l, by + Math.sin(a) * l, 4.5, ctx.strokeStyle);
      }
      ctx.restore();
    }
    // the two roads: B thick + dim (slow ache), A thin + bright (sharp zap)
    const sl = clamp(slowLit);
    if (roads) {
    line(RB, C.ink, 30); line(RB, mixHex('#7A4A5E', C.red, sl), 22); line(RB, mixHex('#9A6278', '#F0707C', sl), 8);
    line(RA, C.ink, 14); line(RA, C.yellow, 8);
    if (fast >= 0 && fast <= 1) { const [px, py] = polyAt(RA, fast); circle(px, py, 24, C.ink); circle(px, py, 17, C.yellow); circle(px - 4, py - 4, 6, C.white); }
    if (slow >= 0 && slow <= 1) { const [px, py] = polyAt(RB, slow), wb = 1 + 0.08 * Math.sin(t * 7); ell(px, py, 42 * wb, 34 / wb, C.ink); ell(px, py, 34 * wb, 26 / wb, C.red); ell(px - 10, py - 8, 10, 6, '#F0707C'); }
    if (labels) {
      ctx.font = '900 34px Inter'; ctx.textBaseline = 'middle'; ctx.textAlign = 'center';
      [[labels[0], RA, 0.22, -1], [labels[1], RB, 0.2, 1]].forEach(([txt, P, u, sd]) => {
        if (!txt) return; const [px, py] = polyAt(P, u), w = ctx.measureText(txt).width + 26, ox = px + sd * 0;
        const oy = py + sd * 52;
        rr(ox - w / 2, oy - 26, w, 52, 26); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.white; ctx.fillText(txt, ox, oy + 1);
      });
    }
    }
  }
  ctx.restore();
  return { ankle: toC(A0), toe: toC([0, 10]), roadA: (u) => toC(polyAt(RA, u)), roadB: (u) => toC(polyAt(RB, u)) };
}

/** wooden desk leg: a square post from top to floor (x = centre, w = width), flat wood with one darker side + grain, a
 *  darker foot cap. Draw the slab with tbDeskTop() */
export function tbDeskLeg(x, top, floor, w = 120) {
  rr(x - w / 2, top, w, floor - top, 8); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(x - w / 2, top, w * 0.66, floor - top, [8, 0, 0, 8]); ctx.fillStyle = WOOD; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.5; for (const [gx, y0, y1] of [[0.18, 0.1, 0.45], [0.4, 0.3, 0.8], [0.26, 0.62, 0.95]]) line([[x - w / 2 + w * gx, top + (floor - top) * y0], [x - w / 2 + w * gx, top + (floor - top) * y1]], WOOD_D, 6); ctx.restore();
  rr(x - w / 2 - 6, floor - 30, w + 12, 30, 6); ctx.fillStyle = WOOD_D; ctx.fill();
}

/** desk slab from x0 to x1 (run them past the frame for a corner), top edge y, h thick: wood face + darker lip */
export function tbDeskTop(x0, x1, y, h = 70) {
  rr(x0, y, x1 - x0, h, 10); ctx.fillStyle = WOOD_D; ctx.fill(); rr(x0, y, x1 - x0, h - 18, 10); ctx.fillStyle = WOOD; ctx.fill();
  line([[x0 + 30, y + 16], [x0 + 160, y + 16]], '#C98060', 6);
}

/** floor-level room for the toe shots: cream wall, floor from y = floor with a baseboard (plank lines only above y 1150) */
export function tbFloorRoom(floor = 1000) {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H);
  ctx.fillStyle = '#D8CFBC'; ctx.fillRect(-300, floor - 16, W + 600, 16);
  ctx.save(); ctx.globalAlpha = 0.5; for (let k = 0; k < 4 && floor + 60 + k * 90 <= 1150; k++) line([[-300, floor + 60 + k * 90], [W + 300, floor + 60 + k * 90]], '#D8CFBC', 6); ctx.restore();   // plank lines stay above the caption
}

/** toe cross-section lens (macro inside view): navy x-ray field, skin ring, a THIN pale fat layer, cyan bone in the middle,
 *  nerve-ending dots just under the skin. fat 0..1 = fat layer highlight (yellow rim flash), press 0..1 = something presses
 *  in from the right (skin dents, dots light up), lit 0..1 = dots glow yellow. r = lens radius. sc = pop-in */
export function tbToeSection(x, y, r, { fat = 0, press = 0, lit = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 16, C.ink); ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-r, -r, 2 * r, 2 * r);
  const R = r * 0.78, dent = 46 * clamp(press) * r / 300;
  const blob = (k) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const a = i / 48 * TAU, c = Math.cos(a); const rr2 = k - (c > 0.6 ? dent * (c - 0.6) / 0.4 : 0); i ? ctx.lineTo(Math.cos(a) * rr2, Math.sin(a) * rr2) : ctx.moveTo(Math.cos(a) * rr2, Math.sin(a) * rr2); } ctx.closePath(); };
  blob(R); ctx.fillStyle = C.skinShade; ctx.fill(); blob(R - 10); ctx.fillStyle = C.skin; ctx.fill();
  blob(R * 0.78); ctx.fillStyle = TB_FAT_D; ctx.fill(); blob(R * 0.76); ctx.fillStyle = TB_FAT; ctx.fill();
  blob(R * 0.66); ctx.fillStyle = C.pink; ctx.fill();
  circle(0, 0, R * 0.42, C.cyan); circle(0, 0, R * 0.3, C.xnavy); circle(0, 0, R * 0.22, C.cyan + '55');
  if (fat > 0) { ctx.save(); ctx.globalAlpha = clamp(fat); blob(R * 0.72); ctx.lineWidth = R * 0.12; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  const L = clamp(lit);
  for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + 0.1, d = R * 0.7; const c = Math.cos(a), dd = d - (c > 0.6 ? dent * (c - 0.6) / 0.4 : 0); const px = Math.cos(a) * dd, py = Math.sin(a) * dd;
    const g = L * (c > 0.2 ? 1 : 0.5) * (0.7 + 0.3 * Math.sin(t * 20 + i));
    if (g > 0.05) { ctx.save(); ctx.globalAlpha = g * 0.6; circle(px, py, 16, C.yellow); ctx.restore(); }
    circle(px, py, 8, C.ink); circle(px, py, 5.5, g > 0.3 ? C.yellow : C.cyan); }
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 0, r + 8, 0, TAU); ctx.lineWidth = 18; ctx.strokeStyle = C.ink; ctx.stroke();
  ctx.restore();
}

/** thin cushion pad icon (graphic): a flat pale pad seen from the side, ~260x70 px at s = 1; thin 0..1 squashes it flat.
 *  sc = pop-in */
export function tbCushion(x, y, s = 1, thin = 0, sc = 1) {
  if (sc <= 0) return;
  const h = lerp(90, 34, clamp(thin));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-136, -h / 2 - 6, 272, h + 12, (h + 12) / 2); ctx.fillStyle = C.ink; ctx.fill();
  rr(-130, -h / 2, 260, h, h / 2); ctx.fillStyle = TB_FAT; ctx.fill(); rr(-130, 0, 260, h / 2, [0, 0, h / 2, h / 2]); ctx.fillStyle = TB_FAT_D; ctx.fill();
  ell(-70, -h * 0.22, 40, Math.max(3, h * 0.1), C.white + 'AA');
  ctx.restore();
}

/** pain volume knob (graphic): ink ring, white face, a red arc filled from min to level 0..1, an ink pointer, tick dots
 *  round the rim; label under it in an ink pill. ~300 px wide at s = 1. sc = pop-in */
export function tbKnob(x, y, s = 1, level = 0, { sc = 1, label = '' } = {}) {
  if (sc <= 0) return;
  const a0 = Math.PI * 0.75, a1 = Math.PI * 2.25, an = lerp(a0, a1, clamp(level));
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  for (let i = 0; i <= 10; i++) { const a = lerp(a0, a1, i / 10); circle(Math.cos(a) * 150, Math.sin(a) * 150, 7, i / 10 <= level + 1e-6 ? C.red : '#C9C2B5'); }
  circle(0, 0, 124, C.ink); circle(0, 0, 112, C.white);
  ctx.beginPath(); ctx.arc(0, 0, 92, a0, a1); ctx.strokeStyle = '#E8E2D6'; ctx.lineWidth = 26; ctx.stroke();
  if (level > 0) { ctx.beginPath(); ctx.arc(0, 0, 92, a0, an); ctx.strokeStyle = C.red; ctx.lineWidth = 26; ctx.stroke(); }
  circle(0, 0, 62, '#E8E2D6'); circle(0, 0, 54, C.white);
  line([[Math.cos(an) * 14, Math.sin(an) * 14], [Math.cos(an) * 70, Math.sin(an) * 70]], C.ink, 16);
  ell(-40, -64, 26, 10, '#F4F1EA', -0.6);
  ctx.restore();
  if (label) pill(label, x, y + (124 + 70) * s * sc, 40 * s * sc, C.ink, C.white, 1);
}

/** inflammation puff (graphic): a soft red bubble cluster with a light highlight, bobbing with t. r = size, a = pop 0..1 */
export function tbPuff(x, y, r, t = 0, a = 1) {
  if (a <= 0) return;
  const b = Math.sin(t * 5 + x * 0.01) * 0.08;
  ctx.save(); ctx.translate(x, y); ctx.scale(clamp(a) * (1 + b), clamp(a) * (1 - b));
  for (const [px, py, k] of [[0, 0, 1], [-0.7, 0.25, 0.62], [0.68, 0.2, 0.66]]) circle(px * r, py * r, k * r + 6, RED_D);
  for (const [px, py, k] of [[0, 0, 1], [-0.7, 0.25, 0.62], [0.68, 0.2, 0.66]]) circle(px * r, py * r, k * r, C.red);
  ell(-r * 0.3, -r * 0.35, r * 0.3, r * 0.14, '#F0707C', -0.5);
  ctx.restore();
}

/** simple kitchen (FRONT view) behind the hero: cream wall, a white fridge on the left, a wooden counter with cabinets on
 *  the right, a window, floor from y = floor */
export function tbKitchen(floor = 1140) {
  fillAll(C.bg);
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H);
  ctx.fillStyle = '#D8CFBC'; ctx.fillRect(-300, floor - 14, W + 600, 14);
  rr(600, 230, 300, 260, 16); ctx.fillStyle = C.white; ctx.fill(); rr(620, 250, 260, 220, 8); ctx.fillStyle = C.sky; ctx.fill();
  line([[750, 250], [750, 470]], C.white, 14); line([[620, 360], [880, 360]], C.white, 14);
  rr(720, floor - 330, 520, 330, 0); ctx.fillStyle = WOOD_D; ctx.fill();
  for (let k = 0; k < 3; k++) { rr(740 + k * 170, floor - 300, 150, 270, 10); ctx.fillStyle = WOOD; ctx.fill(); rr(740 + k * 170 + 60, floor - 270, 30, 10, 5); ctx.fillStyle = WOOD_D; ctx.fill(); }
  rr(700, floor - 360, 600, 40, 8); ctx.fillStyle = '#E9E2D2'; ctx.fill(); rr(700, floor - 330, 600, 10, 4); ctx.fillStyle = '#C9C2B5'; ctx.fill();
  fridge(90, floor - 400, 1.05);
}

/** the hero HOPPING on his left leg, holding his right foot up by the hand (front view, after a stubbed toe). Same frame as
 *  man(): origin = chest centre, s = scale. hop 0..1 = height of the hop (lifts him 70 px, the floor shadow stays at the feet),
 *  o = man() face options (eyes, mouth, brow ...). red 0..1 = red patch on the held toe. Feet bare. Returns the held toe [x, y] */
export function tbHopper(x, y, s = 1, { hop = 0, red = 1, floor = null, armL = null, ...o } = {}) {
  const lift = 70 * clamp(hop) * s, yy = y - lift;
  const fl = floor ?? y + 640 * s;
  ctx.save(); ctx.globalAlpha = 0.22 * (1 - 0.4 * clamp(hop)); ell(x - 67 * s, fl, 90 * s * (1 - 0.25 * clamp(hop)), 18 * s, C.ink); ctx.restore();
  ctx.save(); ctx.translate(x, yy); ctx.scale(s, s); ctx.lineCap = 'round';
  // standing (left) leg + bare foot
  rr(-128, 180, 122, 420, 40); ctx.fillStyle = C.pants; ctx.fill();
  rr(-112, 590, 92, 40, 16); ctx.fillStyle = C.skin; ctx.fill(); ell(-67, 630, 74, 26, C.skin); for (const k of [-2, -1, 0, 1, 2]) circle(-67 + k * 22, 644 - Math.abs(k) * 3, 12, C.skinShade);
  ctx.restore();
  ctx.save(); ctx.beginPath(); ctx.rect(-3000, -3000, 6000, 6000); ctx.rect(x - 135 * s, yy + 176 * s, 270 * s, 560 * s); ctx.clip('evenodd');
  const RH = [182, 232];
  man({ ...o, x, y: yy, s, arm: { e: [250, 60], h: RH }, armL: armL || { e: [-250, -40], h: [-340, -150] } });
  ctx.restore();
  ctx.save(); ctx.translate(x, yy); ctx.scale(s, s); ctx.lineCap = 'round';
  // raised right leg: thigh out to the knee, shin back up to the held foot
  line([[60, 230], [170, 420]], C.pantsShade, 128); line([[56, 226], [166, 416]], C.pants, 116);
  line([[166, 416], [232, 268]], C.pantsShade, 110); line([[166, 416], [226, 268]], C.pants, 100);
  ctx.save(); ctx.translate(250, 236); ctx.rotate(-0.5);
  rr(-40, -34, 120, 70, 34); ctx.fillStyle = C.skin; ctx.fill(); ell(82, 0, 34, 32, C.skin); ell(92, -18, 14, 7, TB_NAIL, 0.3);
  if (red > 0) { ctx.save(); ctx.globalAlpha = clamp(red); ell(98, 4, 22, 22, TB_RED); ctx.restore(); }
  ctx.restore();
  ell(RH[0] + 4, RH[1] + 6, 40, 32, C.skinShade); ell(RH[0], RH[1], 36, 28, C.skin);
  ctx.restore();
  const tc = Math.cos(-0.5), ts = Math.sin(-0.5);
  return [x + (250 + 98 * tc) * s, yy + (236 + 98 * ts) * s];
}

/** safety icon card: white rounded card, ink rim, an icon and a caption pill under it. kind 'bent' = a front-view foot with
 *  the middle toe bent crooked (red ring), 'weight' = a foot held just above the floor, red X in the gap, red down arrow.
 *  ~330x330 px at s = 1. hi 0..1 = yellow rim flash. sc = pop-in */
export function tbSafetyCard(kind, x, y, s = 1, { sc = 1, hi = 0, label = '', labelSize = 38 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (hi > 0) { rr(-185, -185, 370, 370, 52); ctx.fillStyle = C.yellow; ctx.globalAlpha = clamp(hi); ctx.fill(); ctx.globalAlpha = 1; }
  rr(-170, -170, 340, 340, 44); ctx.fillStyle = C.ink; ctx.fill(); rr(-158, -158, 316, 316, 36); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-158, -158, 316, 316, 36); ctx.clip();
  if (kind === 'bent') {
    const toe = (tx, r, rot) => { ctx.save(); ctx.translate(tx, 0); ctx.rotate(rot); rr(-r - 4, -r * 2.6 - 4, 2 * r + 8, r * 2.6 + 40, r + 4); ctx.fillStyle = C.skinShade; ctx.fill(); rr(-r, -r * 2.6, 2 * r, r * 2.6 + 36, r); ctx.fillStyle = C.skin; ctx.fill(); ell(0, -r * 1.9, r * 0.6, r * 0.42, TB_NAIL); ctx.restore(); };
    ctx.save(); ctx.translate(0, 10);
    toe(-66, 30, -0.05); toe(-16, 23, 0); toe(70, 18, 0.04); toe(104, 15, 0.1);
    rr(-104, 0, 216, 150, [46, 46, 20, 20]); ctx.fillStyle = C.skin; ctx.fill(); rr(60, 0, 52, 150, [0, 46, 20, 0]); ctx.fillStyle = C.skinShade; ctx.fill();
    toe(28, 21, 0.75);
    ctx.save(); ctx.translate(28, 0); ctx.rotate(0.75); ctx.beginPath(); ctx.ellipse(0, -34, 44, 62, 0, 0, TAU); ctx.restore();
    ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke();
    ctx.restore();
  } else {
    ctx.fillStyle = C.floor; ctx.fillRect(-158, 96, 316, 62); line([[-158, 96], [158, 96]], C.ink, 8);
    tbFoot(108, 6, 0.36, { red: 1, leg: -1.75, legLen: 420 });
    ctx.save(); ctx.lineCap = 'round'; line([[-20, 52], [20, 84]], C.red, 12); line([[20, 52], [-20, 84]], C.red, 12); ctx.restore();
    ctx.save(); ctx.translate(-104, -110); ctx.beginPath(); ctx.moveTo(-16, -50); ctx.lineTo(16, -50); ctx.lineTo(16, 0); ctx.lineTo(36, 0); ctx.lineTo(0, 42); ctx.lineTo(-36, 0); ctx.lineTo(-16, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.restore();
  }
  ctx.restore();
  ctx.restore();
  if (label) pill(label, x, y + 220 * s * sc, labelSize * s * sc, C.ink, C.white, 1);
}

/** seated leg, SIDE view, under a desk (the bouncing-leg tease): the thigh comes in from the left at the knee height, shin down
 *  to a bare foot (tbFoot, pointing right) resting on the floor. (x, floor) = big-toe tip on the floor, s = scale.
 *  bounce 0..1 lifts the heel (foot pivots on the toes, knee rises), thighLen = thigh length to the left. Returns { knee, toe } */
export function tbSitLeg(x, floor, s = 1, { bounce = 0, thighLen = 900, shin = 560 } = {}) {
  const rot = 0.16 * clamp(bounce);
  const cs = Math.cos(rot), sn = Math.sin(rot);
  const ax = x + (-430 * cs + -200 * sn) * s, ay = floor - 56 * s + (430 * sn + -200 * cs) * s;
  const knee = [ax + 30 * s, ay - shin * s];
  // thigh (behind the knee cap), shin, then the foot over the shin's cuff
  line([[knee[0] - thighLen * s, knee[1] - 20 * s], knee], C.pantsShade, 232 * s); line([[knee[0] - thighLen * s, knee[1] - 26 * s], [knee[0], knee[1] - 6 * s]], C.pants, 214 * s);
  const leg = Math.atan2(knee[1] - ay, knee[0] - ax), len = Math.hypot(knee[0] - ax, knee[1] - ay) / s;
  tbFoot(x, floor - 56 * s, s, { rot, leg: leg + rot, legLen: len - 20 });
  circle(knee[0], knee[1], 112 * s, C.pants); ell(knee[0] + 30 * s, knee[1] - 40 * s, 40 * s, 22 * s, '#2B3A5C', -0.4);
  return { knee, toe: [x, floor - 46 * s] };
}

/** next-topic badge (the bouncing leg): white disc, ink ring, a desk edge and a seated leg whose knee bounces (t = film time),
 *  little ink motion ticks over the knee. sc = pop-in */
export function tbKneeBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  ctx.fillStyle = C.floor; ctx.fillRect(-150, 92, 300, 80);
  tbDeskTop(-40, 200, -112, 40); rr(110, -76, 30, 170, 6); ctx.fillStyle = WOOD_D; ctx.fill();
  const b = 0.5 + 0.5 * Math.sin(t * 22);
  tbSitLeg(70, 98, 0.2, { bounce: b, thighLen: 700, shin: 520 });
  ctx.restore();
  ctx.lineCap = 'round';
  for (const k of [-1, 0, 1]) line([[-58 + k * 26, -88], [-58 + k * 30, -112]], C.ink, 7);
  ctx.restore();
}

// ═════════════════════════ BOUNCING LEG SET (2026-12-12 "can't stop bouncing your leg", prefix bl) ═════════════════════════
// X-ray seated leg (same geometry as tbSitLeg) with the artery behind the knee and flowing blood cells, an artery strip,
// motion ticks, a coworker's hand grabbing a knee from the right, a night bedroom, a side-view bed whose sleeper's foot
// bounces under the blanket, a cute cartoon spider on a thread and the spider next-topic badge.
const BL_ART = '#E0485C', BL_ART_HI = '#F59AA6', BL_DIM = '#7A4A5E', BL_DIM_HI = '#9A6278';
const BL_SLEEVE = '#5BAE6A', BL_SLEEVE_D = '#4A9558', BL_NIGHT = '#33405A', BL_NIGHT_D = '#2A3550', BL_NFLOOR = '#4A5470';
const blFr = (u) => ((u % 1) + 1) % 1;

/** artery strip along a polyline pts (canvas px): ink rim, red tube, a lighter core line, light blood cells drifting from the
 *  first point to the last. w = tube width, flow = speed (1 ≈ 300 px/s, 0 = still), dim 0..1 = dull purple and fewer,
 *  slower-looking cells (poor flow), thin 0..1 narrows the tube, pump 0..1 = a pulse swell (pass a beat), t = film time */
export function blArtery(pts, { w = 26, flow = 1, dim = 0, thin = 0, pump = 0, t = 0, cells = true } = {}) {
  const ww = w * (1 - 0.45 * clamp(thin)) * (1 + 0.16 * clamp(pump));
  const d = clamp(dim);
  line(pts, C.ink, ww + 10);
  line(pts, mixHex(BL_ART, BL_DIM, d), ww);
  line(pts, mixHex(BL_ART_HI, BL_DIM_HI, d), ww * 0.28);
  if (!cells) return;
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  const gap = Math.max(18, w * 2.4) * (1 + 1.2 * d), n = Math.max(2, Math.floor(L / gap));
  const off = t * 300 * flow / L;
  for (let i = 0; i < n; i++) {
    const [px, py] = polyAt(pts, blFr(i / n + off));
    circle(px, py, ww * 0.34 + 3, C.ink); circle(px, py, ww * 0.34, mixHex(BL_ART_HI, BL_DIM_HI, d));
  }
}

/** Catmull-Rom smoothing of a polyline (n samples per segment), for curved tubes */
export function blSmooth(P, n = 8) {
  const out = [];
  for (let i = 0; i < P.length - 1; i++) {
    const p0 = P[Math.max(0, i - 1)], p1 = P[i], p2 = P[i + 1], p3 = P[Math.min(P.length - 1, i + 2)];
    for (let k = 0; k < n; k++) {
      const u = k / n, u2 = u * u, u3 = u2 * u;
      out.push([0, 1].map((j) => 0.5 * (2 * p1[j] + (-p0[j] + p2[j]) * u + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * u2 + (-p0[j] + 3 * p1[j] - 3 * p2[j] + p3[j]) * u3)));
    }
  }
  out.push(P[P.length - 1]);
  return out;
}

/** x-ray SEATED leg, side view, foot pointing right (same geometry and options as tbSitLeg): navy leg with a cyan rim,
 *  femur + kneecap + shin bone, the calf muscle (cyan outline, it twitches with pump) on the back of the shin, and the
 *  red popliteal artery curving under the thigh, through the soft spot behind the knee and down the calf with blood cells.
 *  (x, floor) = big-toe tip on the floor, s = scale, bounce 0..1 lifts the heel. flow / dim / thin / pump go to blArtery.
 *  Returns { knee, pit (the soft spot behind the knee), ankle } in canvas px */
export function blLegX(x, floor, s = 1, { bounce = 0, thighLen = 900, shin = 560, flow = 1, dim = 0, thin = 0, pump = 0, t = 0 } = {}) {
  const rot = 0.16 * clamp(bounce), cs = Math.cos(rot), sn = Math.sin(rot);
  const ax = x + (-430 * cs + -200 * sn) * s, ay = floor - 56 * s + (430 * sn + -200 * cs) * s;
  const knee = [ax + 30 * s, ay - shin * s];
  const hip = [knee[0] - thighLen * s, knee[1] - 20 * s];
  // shin + foot (x-ray foot, no pain roads)
  const leg = Math.atan2(knee[1] - ay, knee[0] - ax), len = Math.hypot(knee[0] - ax, knee[1] - ay) / s;
  tbFoot(x, floor - 56 * s, s, { rot, leg: leg + rot, legLen: len - 20, xr: true, roads: false, t });
  // thigh band + rounded knee (one navy shape with a cyan rim)
  line([hip, knee], C.cyan, 234 * s); circle(knee[0], knee[1] - 4 * s, 120 * s, C.cyan);
  line([hip, knee], C.xnavy, 220 * s); circle(knee[0], knee[1] - 4 * s, 113 * s, C.xnavy);
  const dx = (ax - knee[0]) / (len * s), dy = (ay - knee[1]) / (len * s);   // shin direction (knee to ankle)
  const P = (u, off) => [knee[0] + dx * len * s * u - dy * off * s, knee[1] + dy * len * s * u + dx * off * s];   // off > 0 = toward the back (left)
  line([P(0.12, 0), P(1, 0)], C.xnavy, 216 * s);                    // hide the shin rim inside the knee
  // bones: femur ending in a round condyle, shin bone top, kneecap at the front
  line([[hip[0], hip[1] - 4 * s], [knee[0] - 30 * s, knee[1] - 12 * s]], C.cyan, 46 * s);
  ell(knee[0] - 14 * s, knee[1] - 8 * s, 58 * s, 50 * s, C.cyan);
  line([P(0.13, -6), P(0.92, -6)], C.cyan, 40 * s); ell(P(0.12, -6)[0], P(0.12, -6)[1], 56 * s, 26 * s, C.cyan);
  line([[hip[0], hip[1] - 4 * s], [knee[0] - 34 * s, knee[1] - 12 * s]], C.xnavy, 16 * s); line([P(0.18, -6), P(0.88, -6)], C.xnavy, 12 * s);
  ell(knee[0] + 86 * s, knee[1] - 10 * s, 24 * s, 42 * s, C.cyan, -0.25);
  // calf muscle on the back of the shin
  const mc = P(0.42, 66), tw = 1 + 0.12 * clamp(pump);
  ctx.save(); ctx.translate(mc[0], mc[1]); ctx.rotate(Math.atan2(dy, dx));
  ctx.beginPath(); ctx.ellipse(0, 0, 150 * s / tw, 50 * s * tw, 0, 0, TAU); ctx.fillStyle = C.cyan + '30'; ctx.fill(); ctx.lineWidth = 6 * s; ctx.strokeStyle = C.cyan; ctx.stroke();
  for (const k of [-0.4, 0.4]) { ctx.beginPath(); ctx.moveTo(-110 * s / tw, k * 36 * s * tw); ctx.quadraticCurveTo(0, k * 56 * s * tw, 110 * s / tw, k * 36 * s * tw); ctx.lineWidth = 3 * s; ctx.stroke(); }
  ctx.restore();
  // popliteal artery: under the thigh, through the soft spot behind the knee, down the calf
  const pit = [knee[0] - 96 * s, knee[1] + 66 * s];
  const path = blSmooth([[hip[0], hip[1] + 62 * s], [knee[0] - 300 * s, knee[1] + 58 * s], [knee[0] - 170 * s, knee[1] + 62 * s], pit, P(0.3, 90), P(0.62, 84), P(0.86, 66)], 10);
  blArtery(path, { w: 24 * s, flow, dim, thin, pump, t });
  return { knee, pit, ankle: [ax, ay] };
}

/** three short ink motion ticks (the bounce), fanned around (x, y) on the side `dir` (1 = right, -1 = left). a = alpha */
export function blTicks(x, y, s = 1, a = 1, dir = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.lineCap = 'round';
  for (const k of [-1, 0, 1]) line([[x + dir * 0 * s, y + k * 46 * s], [x + dir * 52 * s, y + k * 62 * s]], C.ink, 12 * s);
  ctx.restore();
}

/** a coworker's hand (side view) reaching in from the RIGHT in a green sleeve that runs off to the right; the fingers curl
 *  down over something as grip 0..1 closes (thumb on top). Origin = the knuckles. s = scale (~260 px hand at 1), rot (rad) */
export function blGrabHand(x, y, s = 1, { grip = 0, rot = 0 } = {}) {
  const g = clamp(grip);
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  rr(170, -78, 900, 156, 46); ctx.fillStyle = BL_SLEEVE; ctx.fill(); rr(170, 20, 900, 58, [0, 0, 46, 46]); ctx.fillStyle = BL_SLEEVE_D; ctx.fill();
  rr(150, -84, 46, 168, 18); ctx.fillStyle = BL_SLEEVE_D; ctx.fill();
  rr(40, -56, 140, 112, 40); ctx.fillStyle = C.skin; ctx.fill();
  // fingers (back to front), each two segments that curl down with grip
  for (const [fy, k] of [[-30, 0.9], [-6, 1], [18, 0.96], [40, 0.82]]) {
    const a1 = Math.PI - g * 1.0, a2 = Math.PI - g * 2.1, l1 = 86 * k, l2 = 70 * k;
    const p1 = [0, fy], p2 = [p1[0] + Math.cos(a1) * l1, p1[1] + Math.sin(a1) * l1], p3 = [p2[0] + Math.cos(a2) * l2, p2[1] + Math.sin(a2) * l2];
    line([p1, p2, p3], C.skinShade, 44); line([p1, p2, p3], C.skin, 36);
  }
  rr(-30, -64, 130, 128, 50); ctx.fillStyle = C.skin; ctx.fill();
  line([[30, -50], [-40, -86], [-96, -92]], C.skinShade, 46); line([[30, -50], [-40, -86], [-96, -92]], C.skin, 38);
  ell(10, -40, 26, 10, C.white + '55', -0.3);
  ctx.restore();
}

/** night bedroom background: dim blue wall, a window with a crescent moon and stars (top left), floor from y = floor */
export function blBedroom(floor = 1110, t = 0) {
  fillAll(BL_NIGHT);
  ctx.fillStyle = BL_NFLOOR; ctx.fillRect(-300, floor, W + 600, H); ctx.fillStyle = BL_NIGHT_D; ctx.fillRect(-300, floor - 14, W + 600, 14);
  rr(80, 200, 330, 380, 18); ctx.fillStyle = '#5A6680'; ctx.fill(); rr(100, 220, 290, 340, 10); ctx.fillStyle = C.navy; ctx.fill();
  circle(300, 320, 50, C.gum); circle(322, 304, 46, C.navy);
  for (const [sx, sy, k] of [[150, 280, 0], [190, 470, 1], [330, 500, 2], [150, 400, 3]]) circle(sx, sy, 5 + 1.5 * Math.sin(t * 3 + k), C.gum);
  ctx.fillStyle = '#5A6680'; ctx.fillRect(238, 220, 14, 340); ctx.fillRect(100, 384, 290, 14);
}

/** side-view bed (headboard left) with the hero asleep in it; his foot makes a bump under the blanket at the right end that
 *  lifts with bounce 0..1 (the leg that won't stop). face = heroHead options (default asleep). Origin = mattress top centre,
 *  ~800 px wide at s = 1, legs reach y + 190 s. Returns the foot bump top [x, y] in canvas px */
export function blSleepBed(x, y, s = 1, { bounce = 0, face = { eyes: 'closed', mouth: 'flat' }, breathe = 0 } = {}) {
  bed(x, y, s, { sleeper: face, breathe });
  const b = clamp(bounce), fx = 300, fy = -78 - 34 * b;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(150, -40); ctx.quadraticCurveTo(220, -60, fx - 50, fy + 6); ctx.quadraticCurveTo(fx + 10, fy - 50, fx + 60, fy + 4);
  ctx.quadraticCurveTo(fx + 90, -30, 395, -20); ctx.lineTo(395, 40); ctx.lineTo(150, 40); ctx.closePath(); ctx.fillStyle = BLANKET; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-110, 60); ctx.lineTo(395, 60); ctx.lineTo(395, 30); ctx.lineTo(-110, 30); ctx.closePath(); ctx.fillStyle = BLANKET_D; ctx.fill();
  ell(fx - 10, fy - 6, 26, 9, C.white + '88', -0.3);
  ctx.restore();
  return [x + fx * s, y + (fy - 26) * s];
}

/** cute cartoon spider (graphic, not gross): round ink body with a lighter belly patch, big white eyes with dots, a small
 *  smile, eight bent legs that wiggle with t, hanging from a thin thread that starts at y = top (null = no thread).
 *  ~150 px wide at s = 1, origin = body centre. sc = pop-in */
export function blSpider(x, y, s = 1, { t = 0, top = null, sc = 1, look = 0 } = {}) {
  if (sc <= 0) return;
  if (top != null) { ctx.save(); ctx.globalAlpha = 0.9; line([[x, top], [x, y - 40 * s * sc]], C.white, 4); ctx.restore(); }
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = Math.sin(t * 9 + i * 1.3 + (sd > 0 ? 0.6 : 0)) * 0.12, a = (-0.55 + i * 0.36 + w);
    const k = [sd * 34 * Math.cos(a), 30 * Math.sin(a)], m = [sd * (78 + 6 * i) * Math.cos(a - 0.5), 64 * Math.sin(a - 0.5) - 26], e = [sd * (98 + 4 * i) * Math.cos(a + 0.2), 70 * Math.sin(a + 0.25) + 30];
    line([k, m, e], C.ink, 11);
  }
  circle(0, -34, 26, C.ink);
  circle(0, 8, 46, C.ink); ell(0, 26, 24, 16, '#3A3A44');
  for (const sd of [-1, 1]) { circle(sd * 18 + look * 4, -6, 15, C.white); circle(sd * 18 + look * 8, -4, 7, C.ink); circle(sd * 18 + look * 8 - 2, -7, 2.5, C.white); }
  ctx.beginPath(); ctx.arc(0, 16, 12, 0.2, Math.PI - 0.2); ctx.lineWidth = 4; ctx.strokeStyle = C.white; ctx.stroke();
  ctx.restore();
}

/** next-topic badge (the spider): white disc, ink ring, a little spider swinging on its thread and a yellow "?" (t = film
 *  time). sc = pop-in */
export function blSpiderBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  const sw = Math.sin(t * 2.4) * 0.18, px = Math.sin(sw) * 150, py = -134 + Math.cos(sw) * 150;
  line([[0, -140], [px, py - 30]], C.ink, 4);
  ctx.restore();
  blSpider(px, py, 0.62, { t, look: 0 });
  ctx.restore();
  pill('?', x + 104 * s * sc, y - 86 * s * sc, 40 * s * sc, C.yellow, C.ink, 1);
}

// ═════════════════════════ SPIDER MYTH SET (2026-12-12 "swallow a spider in your sleep", prefix sp) ═════════════════════════
// Night bedroom (window top right, wall shelf with a tiny "BURKE MUSEUM: 0 CASES ON RECORD" book spine top left), a
// close-up-safe bed (no legs, short headboard, side rail) with the hero asleep, mouth open and snoring, a cute cartoon spider
// on a thread that trembles on each exhale (rewatch detail), ripple rings, a cute fly, a signpost, a white mattress
// "desert", a side-view shin with a bruise and the bruise next-topic badge. Copies of blBedroom / blSleepBed / blSpider ideas
// under sp names so the BOUNCING LEG SET and this set merge into studio without colliding.
const SP_NIGHT = '#33405A', SP_NIGHT_D = '#2A3550', SP_FLOOR = '#4A5470', SP_FRAME = '#5A6680', SP_SHELF = '#7A5A3A', SP_SHELF_D = '#5A4030';
const SP_PURPLE = '#7A4A8E', SP_GREEN = '#8DB255', SP_YELLOW = '#E2C84E', SP_SKIN_HI = '#F2CDB5';
const SP_BOOKS = [['#D9614F', 46], ['#3A7BD5', 38], ['#5BAE6A', 52]];

/** night bedroom background: dim blue wall, window with crescent moon + stars at the top right, a wall shelf at the top left
 *  with three books (the middle one lies flat with the tiny spine label "BURKE MUSEUM: 0 CASES ON RECORD"), floor from y =
 *  floor. shelf = false hides the shelf. t = film time (stars twinkle) */
export function spBedroom(floor = 1150, t = 0, { shelf = true, window: win = true } = {}) {
  fillAll(SP_NIGHT);
  ctx.fillStyle = SP_FLOOR; ctx.fillRect(-300, floor, W + 600, H); ctx.fillStyle = SP_NIGHT_D; ctx.fillRect(-300, floor - 14, W + 600, 14);
  if (win) {
    rr(700, 150, 300, 330, 18); ctx.fillStyle = SP_FRAME; ctx.fill(); rr(718, 168, 264, 294, 10); ctx.fillStyle = C.navy; ctx.fill();
    circle(900, 250, 44, C.gum); circle(920, 236, 40, C.navy);
    for (const [sx, sy, k] of [[760, 220, 0], [790, 400, 1], [930, 420, 2], [770, 320, 3]]) circle(sx, sy, 5 + 1.5 * Math.sin(t * 3 + k), C.gum);
    ctx.fillStyle = SP_FRAME; ctx.fillRect(843, 168, 14, 294); ctx.fillRect(718, 308, 264, 14);
  }
  if (shelf) {
    ctx.save(); ctx.translate(0, 30);
    rr(50, 318, 380, 26, 6); ctx.fillStyle = SP_SHELF; ctx.fill(); rr(50, 334, 380, 10, [0, 0, 6, 6]); ctx.fillStyle = SP_SHELF_D; ctx.fill();
    for (const bx of [90, 390]) { rr(bx - 8, 344, 16, 34, 4); ctx.fillStyle = SP_SHELF_D; ctx.fill(); }
    // two standing books + one lying flat (spine facing us, the label)
    rr(80, 196, 46, 122, 6); ctx.fillStyle = SP_BOOKS[0][0]; ctx.fill(); rr(80, 216, 46, 10, 2); ctx.fillStyle = C.white + '88'; ctx.fill();
    rr(132, 222, 38, 96, 6); ctx.fillStyle = SP_BOOKS[1][0]; ctx.fill(); rr(132, 240, 38, 8, 2); ctx.fillStyle = C.white + '88'; ctx.fill();
    rr(178, 270, 236, 48, 7); ctx.fillStyle = C.gum; ctx.fill(); rr(178, 270, 236, 10, [7, 7, 0, 0]); ctx.fillStyle = C.white; ctx.fill();
    rr(186, 282, 220, 30, 4); ctx.fillStyle = SP_BOOKS[2][0]; ctx.fill();
    ctx.save(); ctx.font = '900 11px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white;
    ctx.fillText('BURKE MUSEUM: 0 CASES ON RECORD', 296, 298); ctx.restore();
    rr(196, 238, 34, 32, 6); ctx.fillStyle = C.pot; ctx.fill(); ell(213, 230, 30, 14, C.leaf); ell(200, 218, 12, 20, C.leaf, -0.5); ell(226, 216, 12, 22, C.leaf, 0.5);
    ctx.restore();
  }
}

/** close-up-safe bed (same look as bed(): headboard left, pillow, blue blanket) with NO legs: a short headboard and a wooden
 *  side rail end at local y 110 (so at s = 2.6, y = 860 nothing reaches below y 1146). face = heroHead options for the
 *  sleeper (mouth is replaced by the snoring mouth), open 0..1 = how wide the mouth is open, breathe 0..1 lifts the blanket,
 *  foot 0..1 (optional) = a foot bump under the blanket's right end lifts/kicks right; legs = true draws the full-height
 *  headboard + legs like bed() (for wide shots). Returns { head, mouth, foot } in canvas px */
export function spBed(x, y, s = 1, { face = { eyes: 'closed' }, open = 0.7, breathe = 0, foot = null, legs = false, sleeper = true } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (legs) for (const lx of [-380, 350]) { rr(lx, 60, 30, 130, 8); ctx.fillStyle = WOOD_D; ctx.fill(); }
  const hb = legs ? 490 : 410;
  rr(-420, -300, 60, hb, 22); ctx.fillStyle = WOOD; ctx.fill(); rr(-420, -300, 22, hb, [22, 0, 0, 22]); ctx.fillStyle = WOOD_D; ctx.fill();
  rr(370, -90, 40, legs ? 280 : 200, 16); ctx.fillStyle = WOOD; ctx.fill();
  rr(-370, -10, 760, 100, 24); ctx.fillStyle = C.white; ctx.fill(); rr(-370, 60, 760, 30, [0, 0, 24, 24]); ctx.fillStyle = C.gumEdge; ctx.fill();
  if (!legs) { rr(-372, 84, 764, 26, 10); ctx.fillStyle = WOOD; ctx.fill(); rr(-372, 100, 764, 10, [0, 0, 10, 10]); ctx.fillStyle = WOOD_D; ctx.fill(); }
  rr(-355, -95, 200, 90, 40); ctx.fillStyle = C.white; ctx.fill(); ell(-280, -70, 60, 16, C.gum);
  const R = -Math.PI / 2 + 0.12, HS = 0.62, o = clamp(open);
  if (sleeper) {
    heroHead(-215, -95, HS, { ...face, mouth: 'none' }, R);
    // snoring mouth (head coords: heroHead origin is 12 units above the face centre)
    ctx.save(); ctx.translate(-215, -95); ctx.rotate(R); ctx.scale(HS, HS); ctx.translate(0, -12);
    ell(0, 80, 17 + 6 * o, 10 + 20 * o, C.mouth); ell(0, 86 + 12 * o, 10 + 3 * o, 3 + 5 * o, C.pink);
    ctx.restore();
  }
  const b = breathe * 14;
  ctx.beginPath(); ctx.moveTo(-170, 40); ctx.lineTo(-170, -40); ctx.bezierCurveTo(-120, -120 - b, 120, -120 - b, 200, -60); ctx.bezierCurveTo(300, -50, 370, -40, 395, -20); ctx.lineTo(395, 60); ctx.closePath();
  ctx.fillStyle = BLANKET; ctx.fill();
  let fp = null;
  if (foot != null) {
    const f = clamp(foot), fx = 280 + 50 * f, fy = -78 - 20 * f;
    ctx.beginPath(); ctx.moveTo(150, -40); ctx.quadraticCurveTo(220, -60, fx - 50, fy + 6); ctx.quadraticCurveTo(fx + 10, fy - 50, fx + 60, fy + 4);
    ctx.quadraticCurveTo(fx + 90, -30, 395, -20); ctx.lineTo(395, 40); ctx.lineTo(150, 40); ctx.closePath(); ctx.fillStyle = BLANKET; ctx.fill();
    ell(fx - 10, fy - 6, 26, 9, C.white + '88', -0.3);
    fp = [x + (fx + 40) * s, y + (fy - 10) * s];
  }
  rr(-170, -48, 60, 108, [20, 0, 0, 20]); ctx.fillStyle = C.white; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-110, 60); ctx.lineTo(395, 60); ctx.lineTo(395, 30); ctx.lineTo(-110, 30); ctx.closePath(); ctx.fillStyle = BLANKET_D; ctx.fill();
  ctx.restore();
  const m = [-68 * Math.sin(R) * HS, 68 * Math.cos(R) * HS];
  return { head: [x - 215 * s, y - 95 * s], mouth: [x + (-215 + m[0]) * s, y + (-95 + m[1]) * s], foot: fp };
}

/** cute cartoon spider (graphic, not gross): round ink body, lighter belly patch, big white eyes with dots, a small smile,
 *  eight bent legs that wiggle with t, hanging from a thin white thread that starts at y = top (null = no thread).
 *  tremble 0..1 shakes the thread sideways (the sleeper's breath reaching it), alert 0..1 lights a red bar on each leg tip
 *  and widens the eyes (danger sensed), look -1..1 shifts the pupils, lookY -1..1 up/down. ~210 px wide at s = 1, origin =
 *  body centre. sc = pop-in */
export function spSpider(x, y, s = 1, { t = 0, top = null, sc = 1, look = 0, lookY = 0, tremble = 0, alert = 0 } = {}) {
  if (sc <= 0) return;
  const tr = clamp(tremble), al = clamp(alert);
  if (top != null) {
    const y1 = y - 40 * s * sc, pts = [];
    for (let i = 0; i <= 16; i++) { const u = i / 16; pts.push([x + Math.sin(u * Math.PI) * Math.sin(t * 46 + u * 9) * 9 * tr, lerp(top, y1, u)]); }
    ctx.save(); ctx.globalAlpha = 0.9; line(pts, C.white, 4); ctx.restore();
  }
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const legs = [];
  for (const sd of [-1, 1]) for (let i = 0; i < 4; i++) {
    const w = Math.sin(t * 9 + i * 1.3 + (sd > 0 ? 0.6 : 0)) * 0.12 + al * Math.sin(t * 40 + i) * 0.05, a = (-0.55 + i * 0.36 + w);
    const k = [sd * 34 * Math.cos(a), 30 * Math.sin(a)], m = [sd * (78 + 6 * i) * Math.cos(a - 0.5), 64 * Math.sin(a - 0.5) - 26], e = [sd * (98 + 4 * i) * Math.cos(a + 0.2), 70 * Math.sin(a + 0.25) + 30];
    line([k, m, e], C.ink, 11); legs.push([m, e]);
  }
  if (al > 0) for (const [m, e] of legs) { const q = [lerp(m[0], e[0], 0.45), lerp(m[1], e[1], 0.45)]; ctx.save(); ctx.globalAlpha = al; line([q, e], C.red, 9); ctx.restore(); }
  circle(0, -34, 26, C.ink);
  circle(0, 8, 46, C.ink); ell(0, 26, 24, 16, '#3A3A44');
  const er = 15 + 4 * al, pr = 7 - 2 * al;
  for (const sd of [-1, 1]) { circle(sd * 18 + look * 4, -6, er, C.white); circle(sd * 18 + look * 8, -4 + lookY * 6, pr, C.ink); circle(sd * 18 + look * 8 - 2, -7 + lookY * 6, 2.5, C.white); }
  if (al > 0.5) { ell(0, 20, 8, 10, C.white); }
  else { ctx.beginPath(); ctx.arc(0, 16, 12, 0.2, Math.PI - 0.2); ctx.lineWidth = 4; ctx.strokeStyle = C.white; ctx.stroke(); }
  ctx.restore();
}

/** ripple rings spreading from (x, y): n rings, each grows from r0 to r0 + reach and fades. p = phase driver (pass film time
 *  * speed), a = overall alpha, col = ring colour, sy = vertical squash (0.4 = rings lying flat on a mattress) */
export function spRipples(x, y, p, { n = 3, r0 = 30, reach = 300, a = 1, col = C.white, w = 10, sy = 1 } = {}) {
  if (a <= 0) return;
  for (let i = 0; i < n; i++) {
    const u = (((p + i / n) % 1) + 1) % 1, r = r0 + reach * u;
    ctx.save(); ctx.globalAlpha = clamp(a) * (1 - u) * Math.min(1, u * 6);
    ctx.beginPath(); ctx.ellipse(x, y, r, r * sy, 0, 0, TAU); ctx.lineWidth = w; ctx.strokeStyle = col; ctx.stroke(); ctx.restore();
  }
}

/** cute little fly (prey): ink body, two pale wings flapping with t, white eyes. ~110 px wide at s = 1. sc = pop-in */
export function spFly(x, y, s = 1, { t = 0, sc = 1, flip = false } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * (flip ? -1 : 1), s * sc);
  const fl = Math.sin(t * 40) * 0.35;
  for (const sd of [-1, 1]) { ctx.save(); ctx.translate(-6, -18); ctx.rotate(sd * (0.5 + fl) - Math.PI / 2 * 0.3); ell(sd * 6, -26, 18, 34, C.sky + 'DD', sd * 0.4); ctx.restore(); }
  ell(0, 0, 40, 26, C.ink); circle(34, -4, 20, C.ink);
  for (const k of [-1, 1]) { circle(40 + k * 7, -10, 8, C.white); circle(43 + k * 7, -9, 3.5, C.ink); }
  for (const lx of [-16, 0, 16]) line([[lx, 20], [lx - 6, 36]], C.ink, 6);
  ctx.restore();
}

/** wooden signpost with a white board and ink text (e.g. "NO BUGS"). Origin = foot of the post. ~h 330 px at s = 1. sc = pop */
export function spSign(text, x, y, s = 1, sc = 1, rot = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-14, -230, 28, 230, 8); ctx.fillStyle = WOOD; ctx.fill(); rr(4, -230, 10, 230, [0, 8, 8, 0]); ctx.fillStyle = WOOD_D; ctx.fill();
  ctx.font = '900 56px Inter'; ctx.letterSpacing = '2px';
  const w = ctx.measureText(text).width + 70;
  rr(-w / 2 - 8, -330, w + 16, 116, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(-w / 2, -322, w, 100, 12); ctx.fillStyle = C.white; ctx.fill();
  ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, -270);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** the spider's-eye bed: a huge white quilted mattress plain to the horizon (y = hy) under the night wall, pillow hills far
 *  away on the left. Fills the frame */
export function spMattress(hy = 640) {
  fillAll(SP_NIGHT);
  ctx.beginPath(); ctx.moveTo(-300, hy + 30); ctx.quadraticCurveTo(-60, hy - 130, 220, hy - 60); ctx.quadraticCurveTo(380, hy - 150, 560, hy + 10); ctx.lineTo(-300, hy + 10); ctx.closePath(); ctx.fillStyle = C.gum; ctx.fill();
  ctx.fillStyle = C.white; ctx.fillRect(-300, hy, W + 600, H);
  ctx.save(); ctx.strokeStyle = C.gumEdge; ctx.lineWidth = 5;
  for (let i = 1; i < 9; i++) { const y = hy + Math.pow(i / 8, 1.8) * 900; ctx.globalAlpha = 0.5 + 0.4 * i / 8; ctx.beginPath(); ctx.moveTo(-300, y); ctx.lineTo(W + 300, y); ctx.stroke(); }
  for (let i = -6; i <= 6; i++) { ctx.globalAlpha = 0.6; ctx.beginPath(); ctx.moveTo(540 + i * 40, hy); ctx.lineTo(540 + i * 420, hy + 1300); ctx.stroke(); }
  ctx.restore();
}

const spBruiseCol = (stage) => (stage <= 1 ? mixHex('#C9566E', SP_PURPLE, clamp(stage)) : stage <= 2 ? mixHex(SP_PURPLE, SP_GREEN, stage - 1) : mixHex(SP_GREEN, SP_YELLOW, clamp(stage - 2)));

/** side-view shin (skin, from the knee on the left to the foot on the right, pyjama shorts hem at the knee) with a soft oval
 *  bruise on the front of the shin. stage 0 = fresh red, 1 = purple, 2 = green, 3 = yellow (blends between), bruise 0..1 = how
 *  visible. ~900 px long at s = 1, origin = bruise centre. Returns the bruise centre */
export function spShin(x, y, s = 1, { stage = 1, bruise = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  // foot (right) + leg band
  ell(420, 60, 120, 60, C.skin); ell(470, 40, 70, 46, C.skin);
  rr(-560, -90, 1000, 180, 90); ctx.fillStyle = C.skin; ctx.fill();
  rr(-560, 40, 1000, 50, [0, 0, 90, 90]); ctx.fillStyle = C.skinShade; ctx.fill();
  ell(-60, -60, 260, 12, SP_SKIN_HI);
  // shorts hem on the left
  rr(-620, -130, 160, 260, 40); ctx.fillStyle = C.pants; ctx.fill(); rr(-480, -130, 20, 260, 6); ctx.fillStyle = C.pantsShade; ctx.fill();
  const b = clamp(bruise);
  if (b > 0) {
    ctx.save(); ctx.globalAlpha = 0.85 * b; ell(0, -10, 120, 70, spBruiseCol(stage), -0.08); ctx.globalAlpha = 0.6 * b; ell(-10, -14, 70, 40, spBruiseCol(stage + 0.25), -0.08); ctx.restore();
  }
  ctx.restore();
  return [x, y - 10 * s];
}

/** round bruise colour swatch (ink ring). stage as in spShin; lit 0..1 pops it from a grey placeholder to the colour. sc = pop */
export function spSwatch(x, y, r, stage, lit = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * (1 + 0.12 * Math.sin(Math.PI * clamp(lit))), sc * (1 + 0.12 * Math.sin(Math.PI * clamp(lit))));
  circle(0, 0, r + 9, C.ink); circle(0, 0, r, mixHex(C.gumEdge, spBruiseCol(stage), clamp(lit)));
  ell(-r * 0.35, -r * 0.4, r * 0.28, r * 0.14, C.white + '66', -0.6);
  ctx.restore();
}

/** next-topic badge (the bruise): white disc, ink ring, a little shin with a bruise whose colour follows stage (1 purple,
 *  2 green, 3 yellow). ~300 px wide at s = 1. sc = pop-in */
export function spBruiseBadge(x, y, s = 1, sc = 1, stage = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  spShin(20, 20, 0.36, { stage, bruise: 1 });
  ctx.restore();
  ctx.restore();
}


// ═════════════════════════ BRUISE SET (2026-12-12 "what happens when you get a bruise", prefix br) ═════════════════════════
// Side-view walking hero (shorts, bare feet, optional towel round the neck + wet hair), side-view coffee table with a book,
// the hero front view in shorts (bare shins), x-ray skin cross-section with a cracking vessel + pooling blood, the cartoon
// bruise colour patch (red → purple → green → yellow → gone), cute cleanup cells (macrophages), pigment blobs, calendar
// page + two-week strip, phone chat (SENT), frosty winter window, ice-cube foot icon, wet-hair next badge.
const BR_HAIR_WET = '#2A1E17', BR_BLOOD = '#B83A55', BR_RBC = '#D62839', BR_RBC_D = '#A81E2D', BR_PURP = '#7B4A8C', BR_PURP_D = '#5C3370',
  BR_GREEN = '#86B05E', BR_GREEN_D = '#668F44', BR_YEL = '#E8C75A', BR_YEL_D = '#CFA93E', BR_TOWEL = '#BFE3F2', BR_TOWEL_D = '#9DCBE0',
  BR_WOOD = '#B5653F', BR_WOOD_D = '#9A5333', BR_WOOD_L = '#C97A52', BR_ICE = '#D8F0F8', BR_ICE_D = '#9DCBE0', BR_MAC = '#F7F4EE', BR_MAC_D = '#DCD3E6';
const brSeg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));

/** bruise colours by stage (0 fresh red, 1 purple, 2 green, 3 yellow, 4 gone): returns [fill, dark] */
export function brStageCol(stage) {
  const S = [[BR_RBC, BR_RBC_D], [BR_PURP, BR_PURP_D], [BR_GREEN, BR_GREEN_D], [BR_YEL, BR_YEL_D], [C.skin, C.skinShade]];
  const s = clamp(stage, 0, 4), i = Math.min(3, Math.floor(s)), k = s - i;
  return [mixHex(S[i][0], S[i + 1][0], k), mixHex(S[i][1], S[i + 1][1], k)];
}

/** the cartoon bruise patch on skin (flat blob, no wound): rx x ry px, stage 0..4 (see brStageCol; 4 = faded to skin),
 *  while it turns the rim leads the core by up to `lead` stages (a green rim round a purple core), a = alpha, seed = shape, rot */
export function brBruise(x, y, rx, ry, stage, { a = 1, lead = 0.35, seed = 1, rot = 0 } = {}) {
  if (a <= 0 || rx <= 0) return;
  const fade = clamp(4 - stage);   // fades out on the way to "gone"
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha = clamp(a) * Math.min(1, fade * 1.4);
  const blob = (k) => { ctx.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU; const r = 1 + 0.09 * Math.sin(an * 3 + seed) + 0.06 * Math.sin(an * 5 + seed * 2.3); const px = Math.cos(an) * rx * k * r, py = Math.sin(an) * ry * k * r; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  const fr = stage - Math.floor(stage), rim = brStageCol(Math.min(4, stage + lead * Math.sin(Math.PI * fr))), core = brStageCol(stage);
  blob(1); ctx.fillStyle = mixHex(rim[0], C.skin, 0.25); ctx.fill();
  blob(0.78); ctx.fillStyle = core[0]; ctx.fill();
  ctx.save(); ctx.translate(rx * 0.08, ry * 0.06); blob(0.42); ctx.fillStyle = core[1]; ctx.fill(); ctx.restore();
  ell(-rx * 0.34, -ry * 0.36, rx * 0.16, ry * 0.08, C.white + '44', -0.4);
  ctx.restore();
}

/** a red blood cell disc (flat, darker dimple). col = fill (BR_RBC default; pass brStageCol(1)[0] for purple), rot */
export function brRBC(x, y, r, col = BR_RBC, rot = 0, a = 1) {
  if (a <= 0 || r <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  ell(0, 0, r * 1.08, r * 0.78, mixHex(col, C.ink, 0.25)); ell(0, 0, r, r * 0.7, col); ell(0, 0, r * 0.45, r * 0.28, mixHex(col, C.ink, 0.22));
  ell(-r * 0.45, -r * 0.3, r * 0.2, r * 0.08, C.white + '55', -0.3);
  ctx.restore();
}

/** pigment blob (graphic): a soft round drop of colour with an ink rim + glint; label = tiny ink tag under it (the pigment
 *  name, e.g. "BILIVERDIN"), size = label font px. sc = pop-in */
export function brPigment(x, y, r, col, { label = '', size = 22, sc = 1, dark = null } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 5, C.ink); circle(0, 0, r, col); circle(r * 0.18, r * 0.2, r * 0.5, dark || mixHex(col, C.ink, 0.18)); circle(-r * 0.32, -r * 0.34, r * 0.22, C.white + 'AA');
  if (label) { ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '1px'; const w = ctx.measureText(label).width + size * 0.8, h = size * 1.45;
    rr(-w / 2, r + 10, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(label, 0, r + 10 + h / 2 + 1); ctx.letterSpacing = '0px'; }
  ctx.restore();
}

/** COFFEE TABLE, SIDE view: wooden top slab from x (left end, the corner the shin hits) running len px to the right, top
 *  surface at floor - 230*s; two square legs, a lower shelf, a book lying on top with its spine to camera (spine text =
 *  the rewatch gag, e.g. "HEME OXYGENASE"). Returns the corner [x, topY] */
export function brTable(x, floor, s = 1, { len = 900, book = '', bookX = 240, shake = 0 } = {}) {
  const top = floor - 230 * s, th = 40 * s;
  ctx.save(); ctx.translate(shake, 0);
  for (const lx of [x + 34 * s, x + len - 90 * s]) { rr(lx, top + th - 4, 56 * s, floor - top - th + 4, 6); ctx.fillStyle = BR_WOOD_D; ctx.fill(); rr(lx, top + th - 4, 36 * s, floor - top - th + 4, [6, 0, 0, 6]); ctx.fillStyle = BR_WOOD; ctx.fill(); }
  rr(x + 20 * s, floor - 80 * s, len - 40 * s, 22 * s, 6); ctx.fillStyle = BR_WOOD_D; ctx.fill();
  rr(x, top, len, th, 10 * s); ctx.fillStyle = BR_WOOD_D; ctx.fill(); rr(x, top, len, th - 14 * s, [10 * s, 10 * s, 0, 0]); ctx.fillStyle = BR_WOOD; ctx.fill();
  line([[x + 30 * s, top + 10 * s], [x + 180 * s, top + 10 * s]], BR_WOOD_L, 6 * s);
  if (book) {
    const bw = 330 * s, bh = 58 * s, bx = x + bookX * s, by = top - bh;
    rr(bx - 6 * s, by + 6 * s, bw + 12 * s, bh - 6 * s, 6 * s); ctx.fillStyle = '#E9E2D2'; ctx.fill();   // page block
    rr(bx, by, bw, bh, 8 * s); ctx.fillStyle = C.red; ctx.fill(); rr(bx, by + bh - 12 * s, bw, 12 * s, [0, 0, 8 * s, 8 * s]); ctx.fillStyle = RED_D; ctx.fill();
    rr(bx + 14 * s, by + 8 * s, 10 * s, bh - 22 * s, 4); ctx.fillStyle = C.yellow; ctx.fill(); rr(bx + bw - 24 * s, by + 8 * s, 10 * s, bh - 22 * s, 4); ctx.fill();
    ctx.font = `900 ${Math.round(25 * s)}px Inter`; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(book, bx + bw / 2, by + bh / 2 - 4 * s); ctx.letterSpacing = '0px';
  }
  ctx.restore();
  return [x + shake, top];
}

// side-view hero geometry (s = 1, origin = hip joint, facing right)
const BR_TL = 240, BR_SL = 250;
const brLegPts = (ha, ka) => { const k = [Math.sin(ha) * BR_TL, Math.cos(ha) * BR_TL], sa = ha - ka; return { knee: k, ankle: [k[0] + Math.sin(sa) * BR_SL, k[1] + Math.cos(sa) * BR_SL], sa }; };
/** where the ankle of a leg lands (local, s = 1) for hip angle ha + knee bend ka (rad): to plant a foot on the floor */
export const brAnkle = (ha, ka) => brLegPts(ha, ka).ankle;

function brLeg(ha, ka, far, footAng, bruise, t) {
  const { knee, ankle, sa } = brLegPts(ha, ka);
  const PS = far ? C.pantsShade : C.pants, SK = far ? C.skinShade : C.skin, SKD = far ? '#C48A6C' : C.skinShade;
  const hem = [knee[0] * 0.62, knee[1] * 0.62];
  // bare shin + knee
  line([hem, knee], SK, 92); circle(knee[0], knee[1], 47, SK);
  line([knee, ankle], SKD, 82); line([[knee[0] + Math.cos(sa) * 8, knee[1] - Math.sin(sa) * 8], [ankle[0] + Math.cos(sa) * 8, ankle[1] - Math.sin(sa) * 8]], SK, 70);
  // bare foot (heel at the ankle, toes forward)
  ctx.save(); ctx.translate(ankle[0], ankle[1]); ctx.rotate(-footAng);
  rr(-42, -22, 150, 58, [26, 30, 26, 22]); ctx.fillStyle = SKD; ctx.fill(); rr(-42, -26, 146, 54, [26, 30, 26, 22]); ctx.fillStyle = SK; ctx.fill();
  ell(96, 12, 20, 15, SK); ell(104, 2, 9, 5, far ? '#E3CFC0' : '#F6E3D6', 0.2);
  ctx.restore();
  // shorts leg
  line([[0, 0], hem], PS, 132);
  ctx.save(); ctx.translate(hem[0], hem[1]); ctx.rotate(-ha); rr(-66, -14, 132, 16, 6); ctx.fillStyle = far ? '#141B30' : C.pantsShade; ctx.fill(); ctx.restore();
  // bruise on the front of the shin (near leg only)
  if (bruise && !far) {
    const u = 0.28, bx = knee[0] + (ankle[0] - knee[0]) * u + Math.cos(sa) * 18, by = knee[1] + (ankle[1] - knee[1]) * u - Math.sin(sa) * 18;
    brBruise(bx, by, 26 * (bruise.size ?? 1), 40 * (bruise.size ?? 1), bruise.stage ?? 1, { a: bruise.a ?? 1, rot: -sa, seed: 3 });
  }
  return { knee, ankle, sa };
}

/** the hero, SIDE view facing right, standing/walking in shorts with bare feet. Origin = hip joint; head top ≈ -590, a foot
 *  planted with brAnkle(): ankle y + 36 = sole. o = { nh, nk, fh, fk: near/far leg hip angle (rad, + = forward) + knee bend,
 *  nf, ff foot angles (rad, + = toes up), lean (rad, + = forward), na / fa = near / far upper-arm angle (rad, + = forward),
 *  ne / fe = elbow bend, eyes 'n' | 'wide' | 'squeeze' | 'closed', mouth 'flat' | 'o' | 'grit' | 'smile', brow 0..1,
 *  towel (bool: pale-blue towel round the neck), wet 0..1 (dark wet hair + drips, needs t), bruise { stage, a, size } on the
 *  near shin, t = film/scene time }. Returns screen points { shin (front of the near shin, the impact point), bruise, head,
 *  nearFoot, farFoot, hand } */
export function brWalker(x, y, s = 1, o = {}) {
  const { nh = 0.1, nk = 0.1, fh = -0.1, fk = 0.1, nf = 0, ff = 0, lean = 0, na = 0.1, fa = -0.1, ne = 0.4, fe = 0.4, eyes = 'n', mouth = 'flat', brow = 0, towel = false, wet = 0, bruise = null, t = 0 } = o;
  const P = (p) => [x + p[0] * s, y + p[1] * s];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const arm = (a, e, far) => {
    const SH = [6, -300], E = [SH[0] + Math.sin(a) * 150, SH[1] + Math.cos(a) * 150], ea = a + e, Hd = [E[0] + Math.sin(ea) * 140, E[1] + Math.cos(ea) * 140];
    const SK = far ? C.skinShade : C.skin, SH1 = far ? '#26559E' : C.shirtShade, SH2 = far ? C.shirtShade : C.shirt;
    line([SH, E], SK, 44); line([E, Hd], SK, 40);
    line([SH, [lerp(SH[0], E[0], 0.5), lerp(SH[1], E[1], 0.5)]], SH1, 72); line([SH, [lerp(SH[0], E[0], 0.45), lerp(SH[1], E[1], 0.45)]], SH2, 64);
    circle(Hd[0], Hd[1], 30, far ? '#C48A6C' : C.skinShade); circle(Hd[0] - 2, Hd[1] - 2, 27, SK);
    return Hd;
  };
  // far side: arm + leg
  ctx.save(); ctx.rotate(lean); arm(fa, fe, true); ctx.restore();
  brLeg(fh, fk, true, ff, null, t);
  // torso (tipped round the hip) + head
  ctx.save(); ctx.rotate(lean);
  rr(-80, -345, 160, 360, [64, 64, 26, 26]); ctx.fillStyle = C.shirt; ctx.fill();
  rr(-80, -345, 52, 360, [64, 0, 0, 26]); ctx.fillStyle = C.shirtShade; ctx.fill();
  ell(0, 6, 92, 44, C.pants);   // shorts seat
  rr(-26, -392, 52, 72, 16); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); ctx.translate(6, -385); ctx.rotate(lean * 0.4); ctx.translate(0, -100);
  const HC = wet > 0 ? mixHex(C.hair, BR_HAIR_WET, clamp(wet)) : C.hair;
  ell(0, 0, 98, 104, C.skin);
  ctx.beginPath(); ctx.ellipse(-8, -24, 104, 86, 0, Math.PI * 0.82, Math.PI * 2.04); ctx.quadraticCurveTo(40, -60, -30, -40); ctx.quadraticCurveTo(-70, -10, -98, 30); ctx.closePath(); ctx.fillStyle = HC; ctx.fill();
  if (wet > 0) { for (const [hx, hy, l] of [[-92, 26, 34], [-70, 40, 26], [40, -62, 22]]) { ctx.beginPath(); ctx.moveTo(hx - 10, hy - 6); ctx.quadraticCurveTo(hx, hy + l, hx + 8, hy - 4); ctx.closePath(); ctx.fillStyle = HC; ctx.fill(); } }
  ctx.beginPath(); ctx.moveTo(-50, -98); ctx.quadraticCurveTo(10, -116, 60, -90); ctx.strokeStyle = wet > 0 ? '#7FA9C0' : C.hairHi; ctx.lineWidth = 9; ctx.stroke();
  ell(-26, 12, 20, 27, C.skin); ell(-24, 12, 9, 14, C.skinShade);
  ctx.beginPath(); ctx.moveTo(92, -6); ctx.quadraticCurveTo(128, 30, 120, 40); ctx.quadraticCurveTo(110, 50, 94, 44); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ell(104, 44, 8, 4, C.skinShade);
  const bw = brow * 12;
  if (eyes === 'wide') { ell(58, -14, 15, 19, C.white); ctx.lineWidth = 4; ctx.strokeStyle = C.ink; ctx.stroke(); circle(63, -12, 9, C.ink); circle(66, -16, 3.5, C.white); }
  else if (eyes === 'squeeze') { ctx.beginPath(); ctx.moveTo(46, -30); ctx.lineTo(72, -16); ctx.lineTo(46, -2); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke(); }
  else if (eyes === 'closed') { ctx.beginPath(); ctx.arc(58, -14, 12, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  else { ell(60, -12, 10, 13, C.ink); circle(63, -16, 3.5, C.white); }
  ctx.beginPath(); if (eyes === 'squeeze') { ctx.moveTo(36, -38); ctx.quadraticCurveTo(58, -46, 82, -56); } else { ctx.moveTo(36, -42 - bw); ctx.quadraticCurveTo(58, -54 - bw, 80, -46 - bw); }
  ctx.strokeStyle = HC; ctx.lineWidth = 11; ctx.stroke();
  ctx.globalAlpha = 0.3; ell(46, 28, 22, 13, C.pink); ctx.globalAlpha = 1;
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 8; ctx.beginPath();
  if (mouth === 'smile') { ctx.moveTo(66, 70); ctx.quadraticCurveTo(84, 80, 96, 66); ctx.stroke(); }
  else if (mouth === 'o') { ell(86, 74, 14, 19, C.mouth); ell(86, 84, 8, 5, C.pink); }
  else if (mouth === 'grit') { rr(60, 60, 44, 26, 8); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.mouth; ctx.stroke(); line([[82, 61], [82, 85]], C.mouth, 4); line([[61, 73], [103, 73]], C.mouth, 4); }
  else { ctx.moveTo(70, 74); ctx.lineTo(96, 72); ctx.stroke(); }
  if (wet > 0) for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k * 0.37) % 1 + 1) % 1, dx = [-96, -60, 30][k], dy = [40, 60, -70][k]; drop(dx, dy + u * 110, 0.32, 0, clamp(wet) * Math.min(1, (1 - u) * 4, u * 8)); }
  ctx.restore();
  if (towel) {   // towel round the neck: a band over the shoulders + one end hanging down the chest
    rr(-70, -372, 150, 52, 24); ctx.fillStyle = BR_TOWEL_D; ctx.fill(); rr(-66, -376, 142, 44, 22); ctx.fillStyle = BR_TOWEL; ctx.fill();
    rr(34, -360, 50, 210, [14, 14, 18, 18]); ctx.fillStyle = BR_TOWEL_D; ctx.fill(); rr(30, -364, 46, 204, [14, 14, 18, 18]); ctx.fillStyle = BR_TOWEL; ctx.fill();
    for (const yy of [-200, -184]) line([[32, yy], [74, yy]], C.white, 6);
  }
  ctx.restore();
  // near side: leg (+ bruise) then arm
  const L = brLeg(nh, nk, false, nf, bruise, t);
  ctx.save(); ctx.rotate(lean); const Hd = arm(na, ne, false); ctx.restore();
  ctx.restore();
  const { knee, ankle, sa } = L, u = 0.28;
  const sh = P([knee[0] + (ankle[0] - knee[0]) * u + Math.cos(sa) * 42, knee[1] + (ankle[1] - knee[1]) * u - Math.sin(sa) * 42]);
  const bz = P([knee[0] + (ankle[0] - knee[0]) * u + Math.cos(sa) * 18, knee[1] + (ankle[1] - knee[1]) * u - Math.sin(sa) * 18]);
  const cl = Math.cos(lean), sl = Math.sin(lean), rot = ([px, py]) => [px * cl - py * sl, px * sl + py * cl];
  const fa2 = brLegPts(fh, fk).ankle;
  return { shin: sh, bruise: bz, head: P(rot([6, -485])), nearFoot: P([ankle[0] + 40, ankle[1] + 36]), farFoot: P([fa2[0] + 40, fa2[1] + 36]), hand: P(rot(Hd)) };
}

/** the hero FRONT view in shorts with bare shins + bare feet: man() with the trouser legs cut at the knee. All man() options
 *  pass through (keep both hands above local y 390). bruise { stage, a } = patch on the screen-left shin (his right leg).
 *  Feet soles at local y ≈ 652. Returns the bruise centre (screen) */
export function brShortsMan(o) {
  const s = o.s || 1, x = o.x, y = o.y;
  ctx.save(); ctx.beginPath(); ctx.rect(-3000, -3000, 6000, 6000); ctx.rect(x - 136 * s, y + 392 * s, 272 * s, 400 * s); ctx.clip('evenodd');
  man(o); ctx.restore();
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round';
  for (const cx of [-67, 67]) {
    rr(cx - 44, 380, 88, 250, [10, 10, 30, 30]); ctx.fillStyle = C.skin; ctx.fill();
    if (cx > 0) { rr(cx + 14, 380, 30, 250, [0, 10, 30, 0]); ctx.fillStyle = C.skinShade; ctx.fill(); }
    ell(cx, 636, 66, 24, C.skinShade); ell(cx, 632, 62, 22, C.skin);
    for (const k of [-2, -1, 0, 1, 2]) circle(cx + k * 20, 644 - Math.abs(k) * 3, 10, C.skinShade);
    rr(cx - 61, 372, 122, 24, [0, 0, 14, 14]); ctx.fillStyle = C.pantsShade; ctx.fill();
  }
  ctx.restore();
  const bx = x - 64 * s, by = y + 470 * s;
  if (o.bruise) brBruise(bx, by, 30 * s, 40 * s, o.bruise.stage ?? 1, { a: o.bruise.a ?? 1, seed: 5 });
  return [bx, by];
}

/** X-RAY skin cross-section (inside view, navy): skin band on top (the sealed "lid"), a blood vessel (cyan wall, red cells
 *  flowing right) below. (x, y) = centre, w x h px. o = { crack 0..1 (the vessel's top wall splits open like a pipe at cx),
 *  leak 0..1 (cells spill out of the crack and pool between vessel and skin), purple 0..1 (the pooled cells darken red →
 *  purple), o2 0..1 (white "O2" bubbles float up off the pooled cells and fade), lid 0..1 (yellow outline flash on the skin
 *  band), tint 0..1 (the pool shows through the skin band as a bruise tint), flow (cell speed), t, cx = crack x offset,
 *  frame (bool, default true: the cyan box outline; false for a full-screen view), bub = O2 bubble radius px (21) }.
 *  Returns screen points { crack, pool, skin } */
export function brXSkin(x, y, w, h, o = {}) {
  const { crack = 0, leak = 0, purple = 0, o2 = 0, lid = 0, tint = 0.6, flow = 1, t = 0, cx = 0, frame = true, bub = 21 } = o;
  ctx.save(); ctx.translate(x, y); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.beginPath(); ctx.rect(-w / 2, -h / 2, w, h); ctx.clip();
  ctx.fillStyle = C.xnavy; ctx.fillRect(-w / 2, -h / 2, w, h);
  const sTop = -h / 2 + h * 0.08, sBot = sTop + h * 0.2, vy = h * 0.2, vr = h * 0.1;
  const pr = clamp(leak), pc = brStageCol(clamp(purple))[0], pcD = brStageCol(clamp(purple))[1];
  const poolY = (sBot + vy - vr) / 2 + 6, prx = w * 0.36 * Math.sqrt(pr), pry = Math.min((vy - vr - sBot) * 0.5, h * 0.14) * Math.sqrt(pr);
  // skin band (the lid) with a wavy base
  ctx.beginPath(); ctx.moveTo(-w / 2 - 10, sTop); ctx.lineTo(w / 2 + 10, sTop); ctx.lineTo(w / 2 + 10, sBot);
  for (let i = 0; i <= 24; i++) { const px = w / 2 - i * w / 24; ctx.lineTo(px, sBot + Math.sin(i * 1.3) * 10); } ctx.closePath();
  ctx.fillStyle = C.skin; ctx.fill(); ctx.fillStyle = C.skinShade; ctx.fillRect(-w / 2, sTop, w, 12);
  if (pr > 0 && tint > 0) { ctx.save(); ctx.globalAlpha = 0.55 * tint * pr; ell(cx, (sTop + sBot) / 2 + 10, prx * 0.95, (sBot - sTop) * 0.42, pc); ctx.restore(); }
  ctx.fillStyle = '#F6E3D6'; ctx.fillRect(-w / 2, sTop - 1, w, 3);
  if (lid > 0) { ctx.save(); ctx.globalAlpha = clamp(lid); ctx.lineWidth = 12; ctx.strokeStyle = C.yellow; ctx.strokeRect(-w / 2 + 14, sTop + 4, w - 28, sBot - sTop + 8); ctx.restore(); }
  // vessel (cyan wall, pink-red inside, cells drifting)
  const cr = clamp(crack), gap = 70 * cr;
  rr(-w / 2 - 40, vy - vr, w + 80, 2 * vr, vr); ctx.fillStyle = BR_BLOOD; ctx.fill();
  const N = Math.round(w / 70);
  for (let i = 0; i < N; i++) { const u = ((i / N + t * 0.12 * flow + rnd(i + 3) * 0.05) % 1 + 1) % 1, px = -w / 2 - 40 + u * (w + 80), py = vy + (rnd(i + 9) - 0.5) * vr * 0.9; brRBC(px, py, vr * 0.42, BR_RBC, rnd(i) * 2 - 1); }
  ctx.lineWidth = 12; ctx.strokeStyle = C.cyan;
  ctx.beginPath(); ctx.moveTo(-w / 2 - 40, vy + vr); ctx.lineTo(w / 2 + 40, vy + vr); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-w / 2 - 40, vy - vr); ctx.lineTo(cx - gap / 2, vy - vr); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(cx + gap / 2, vy - vr); ctx.lineTo(w / 2 + 40, vy - vr); ctx.stroke();
  if (cr > 0) {   // jagged broken ends bent up
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(cx - gap / 2, vy - vr); ctx.lineTo(cx - gap / 2 + 12, vy - vr - 22 * cr); ctx.lineTo(cx - gap / 2 + 4, vy - vr - 34 * cr); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + gap / 2, vy - vr); ctx.lineTo(cx + gap / 2 - 14, vy - vr - 26 * cr); ctx.lineTo(cx + gap / 2 - 2, vy - vr - 40 * cr); ctx.stroke();
  }
  // the pool (between vessel and skin), cells inside darken with `purple`
  if (pr > 0) {
    ctx.save(); ctx.globalAlpha = 0.9; ell(cx, poolY, prx, pry, mixHex(BR_BLOOD, pcD, clamp(purple))); ctx.restore();
    ctx.beginPath(); ctx.moveTo(cx - gap / 2, vy - vr); ctx.quadraticCurveTo(cx, poolY + pry * 0.6, cx + gap / 2, vy - vr); ctx.closePath(); ctx.fillStyle = mixHex(BR_BLOOD, pcD, clamp(purple)); ctx.fill();
    const M = Math.round(16 * pr);
    for (let i = 0; i < M; i++) { const an = rnd(i + 21) * TAU, rk = Math.sqrt(rnd(i + 31)) * 0.82; const px = cx + Math.cos(an) * prx * rk + Math.sin(t * 2 + i) * 3, py = poolY + Math.sin(an) * pry * rk;
      brRBC(px, py, Math.min(vr * 0.4, 12 + pry * 0.3), mixHex(BR_RBC, pc, clamp(purple * (0.7 + 0.6 * rnd(i + 41)))), rnd(i + 51) * 3); }
    // spill stream from the crack
    if (cr > 0.2) for (let i = 0; i < 3; i++) { const u = ((t * 1.4 + i / 3) % 1 + 1) % 1; brRBC(cx + (i - 1) * 14, lerp(vy - vr + 6, poolY, u), vr * 0.32, mixHex(BR_RBC, pc, clamp(purple)), u * 3, Math.min(1, (1 - u) * 5) * clamp(leak * 3)); }
  }
  // O2 bubbles drifting up off the pool
  if (o2 > 0 && pr > 0) {
    ctx.font = `900 ${Math.round(bub * 1.05)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (let i = 0; i < 7; i++) { const u = ((t * 0.55 + rnd(i + 61)) % 1 + 1) % 1, bx = cx + (rnd(i + 71) - 0.5) * prx * 2.2 + Math.sin(t * 3 + i) * 10, by = poolY - pry * 0.3 + (rnd(i + 81) - 0.5) * pry - u * (poolY - sBot + 20) * 0.9 + u * 0;
      const a = clamp(o2) * Math.min(1, u * 6, (1 - u) * 3); if (a <= 0) continue;
      const side = rnd(i + 91) > 0.5 ? 1 : -1, bx2 = bx + side * u * prx * 0.9;
      ctx.save(); ctx.globalAlpha = a; circle(bx2, by + u * pry * 0.6, bub, C.white); circle(bx2, by + u * pry * 0.6, bub * 0.78, C.sky); ctx.fillStyle = C.ink; ctx.fillText('O2', bx2, by + u * pry * 0.6 + 1); ctx.restore(); }
  }
  ctx.restore();
  if (frame) { ctx.lineWidth = 10; ctx.strokeStyle = C.cyan; ctx.strokeRect(-w / 2, -h / 2, w, h); }
  ctx.restore();
  return { crack: [x + cx, y + vy - vr], pool: [x + cx, y + poolY], skin: [x, y + (sTop + sBot) / 2], vessel: [x, y + vy] };
}

/** plain skin close-up field (fills the frame): skin with a few fine hairs + pores (for the bruise macro shots) */
export function brSkinField() {
  fillAll(C.skin);
  for (let i = 0; i < 26; i++) { const px = rnd(i + 101) * W, py = rnd(i + 111) * H, a = rnd(i + 121) * 0.8 - 0.4;
    if (rnd(i + 131) > 0.5) line([[px, py], [px + Math.sin(a) * 34, py - Math.cos(a) * 34]], C.skinShade, 4); else circle(px, py, 4, C.skinShade); }
}

/** CLEANUP CELL (macrophage), cute: a wobbly pale blob with pseudopod bumps, dot eyes + highlight, rosy cheeks, a mouth.
 *  r = body radius px. o = { gulp 0..1 (mouth opens wide), chew 0..1, look (-1..1 eyes left/right), t (wobble), sc pop-in,
 *  full = colour of something swallowed (shows faint inside, null = none), dir = 1 facing right / -1 left, happy (smile) } */
export function brMacro(x, y, r, o = {}) {
  const { gulp = 0, chew = 0, look = 0, t = 0, sc = 1, full = null, dir = 1, happy = true, seed = 1 } = o;
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc * dir, sc); ctx.lineJoin = 'round';
  const body = (k) => { ctx.beginPath(); for (let i = 0; i <= 48; i++) { const an = i / 48 * TAU; const rr2 = r * k * (1 + 0.12 * Math.sin(an * 4 + t * 3 + seed) + 0.07 * Math.sin(an * 7 - t * 2 + seed * 2) + (Math.cos(an) > 0.8 ? 0.12 * gulp : 0)); const px = Math.cos(an) * rr2, py = Math.sin(an) * rr2 * 0.92; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath(); };
  body(1.07); ctx.fillStyle = C.ink; ctx.fill();
  body(1); ctx.fillStyle = BR_MAC_D; ctx.fill();
  ctx.save(); ctx.translate(-r * 0.06, -r * 0.06); body(0.9); ctx.fillStyle = BR_MAC; ctx.fill(); ctx.restore();
  if (full) { ctx.save(); ctx.globalAlpha = 0.55; brRBC(-r * 0.3, r * 0.38, r * 0.26, full, 0.4); ctx.restore(); }
  circle(-r * 0.2, -r * 0.5, r * 0.06, C.white);
  // face (eyes up, mouth to the front)
  const ex = r * 0.14 + look * r * 0.05;
  for (const sd of [-1, 1]) { ell(ex + sd * r * 0.2, -r * 0.18, r * 0.075, r * 0.1, C.ink); circle(ex + sd * r * 0.2 + r * 0.025, -r * 0.22, r * 0.03, C.white); }
  ctx.save(); ctx.globalAlpha = 0.45; for (const sd of [-1, 1]) ell(ex + sd * r * 0.34, r * 0.02, r * 0.09, r * 0.05, C.pink); ctx.restore();
  const g = clamp(gulp);
  if (g > 0.05) { ell(r * 0.2, r * 0.18, r * (0.14 + 0.16 * g), r * (0.06 + 0.22 * g), C.mouth); ell(r * 0.2, r * (0.24 + 0.12 * g), r * 0.1 * (0.5 + g), r * 0.05 * (0.5 + g), C.pink); }
  else if (chew > 0) ell(r * 0.2, r * 0.16, r * 0.12, r * (0.02 + 0.05 * Math.abs(Math.sin(chew * 12))), C.mouth);
  else { ctx.beginPath(); if (happy) { ctx.moveTo(r * 0.06, r * 0.1); ctx.quadraticCurveTo(r * 0.2, r * 0.24, r * 0.34, r * 0.1); } else { ctx.moveTo(r * 0.08, r * 0.16); ctx.lineTo(r * 0.32, r * 0.16); } ctx.strokeStyle = C.mouth; ctx.lineWidth = Math.max(4, r * 0.05); ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}

/** blob SILHOUETTE (graphic): a dark wobbly macrophage shape with no face (the mystery suspects inside the bruise). a = alpha */
export function brSilhouette(x, y, r, t = 0, a = 1, seed = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = clamp(a);
  ctx.beginPath(); for (let i = 0; i <= 40; i++) { const an = i / 40 * TAU; const rr2 = r * (1 + 0.14 * Math.sin(an * 4 + t * 3 + seed) + 0.08 * Math.sin(an * 7 - t * 2.2 + seed)); const px = Math.cos(an) * rr2, py = Math.sin(an) * rr2 * 0.9; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } ctx.closePath();
  ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
}

/** wall calendar page (graphic): white card, red header with two ink rings, a 7 x 2 grid of day boxes (two weeks).
 *  flip >= 0: pages tearing off (each whole number = one page gone; the fraction slides the top page up-left, fading).
 *  marks 0..14 = day boxes crossed in red. ~460x420 px at s = 1. sc = pop-in */
export function brCalPage(x, y, s = 1, { flip = 0, marks = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const page = (m) => {
    rr(-230, -200, 460, 410, 30); ctx.fillStyle = C.ink; ctx.fill(); rr(-222, -192, 444, 394, 24); ctx.fillStyle = C.white; ctx.fill();
    rr(-222, -192, 444, 96, [24, 24, 0, 0]); ctx.fillStyle = C.red; ctx.fill();
    for (let i = 0; i < 14; i++) { const cx = -186 + (i % 7) * 62, cy = -40 + Math.floor(i / 7) * 108; rr(cx - 24, cy - 30, 48, 74, 10); ctx.fillStyle = '#EFEAE0'; ctx.fill();
      if (i < m) { line([[cx - 16, cy - 16], [cx + 16, cy + 26]], C.red, 9); line([[cx + 16, cy - 16], [cx - 16, cy + 26]], C.red, 9); } }
  };
  page(marks);
  const f = flip - Math.floor(flip);
  if (f > 0.001 && f < 0.6) { ctx.save(); ctx.translate(-300 * f, -150 * f); ctx.rotate(-0.35 * f); ctx.globalAlpha = 1 - f / 0.6; page(Math.max(0, marks - 1)); ctx.restore(); }
  for (const bx of [-110, 110]) { rr(bx - 14, -232, 28, 74, 14); ctx.fillStyle = C.ink; ctx.fill(); }
  ctx.restore();
}

/** two-week strip (graphic): 14 small day squares in a row inside an ink bar; prog 0..1 fills them left to right (pale →
 *  ink tick), a yellow marker rides the front. w = total width. sc = pop-in */
export function brWeekStrip(x, y, w, prog = 0, { sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  const bw = w / 14, h = bw * 1.25;
  rr(-w / 2 - 14, -h / 2 - 14, w + 28, h + 28, 22); ctx.fillStyle = C.ink; ctx.fill();
  for (let i = 0; i < 14; i++) { const cx = -w / 2 + bw * (i + 0.5), on = clamp(prog * 14 - i);
    rr(cx - bw * 0.4, -h / 2, bw * 0.8, h, 8); ctx.fillStyle = on > 0.5 ? C.yellow : C.white; ctx.fill();
    if (on > 0.5) line([[cx - bw * 0.18, 0], [cx - bw * 0.03, h * 0.18], [cx + bw * 0.2, -h * 0.2]], C.ink, 6); }
  ctx.restore();
}

/** phone chat (screen to camera): ink body, white screen, header with an avatar + contact name (e.g. "CLUMSIEST FRIEND"),
 *  a blue message bubble holding a mini video card (the bruise colours) that slides up from the bottom on send 0..1, and a
 *  small "SENT" tick tag under it from sent 0..1. ~420x800 px at s = 1, origin = centre. tap 0..1 = the send button lit */
export function brPhoneChat(x, y, s = 1, { name = 'CLUMSIEST FRIEND', send = 0, sent = 0, tap = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-215, -405, 430, 810, 64); ctx.fillStyle = C.ink; ctx.fill();
  rr(-192, -370, 384, 740, 40); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-192, -370, 384, 740, 40); ctx.clip();
  rr(-192, -370, 384, 130, 0); ctx.fillStyle = '#EFEAE0'; ctx.fill();
  circle(-130, -300, 40, C.yellow); circle(-130, -312, 15, C.ink); ell(-130, -280, 24, 13, C.ink);
  ctx.font = '900 27px Inter'; ctx.fillStyle = C.ink; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(name, -78, -300);
  // message bubble (slides up on send)
  const sp = clamp(send), by = lerp(420, 30, sp);
  if (sp > 0) {
    rr(-40, by - 150, 210, 250, 30); ctx.fillStyle = C.shirt; ctx.fill();
    rr(-24, by - 134, 178, 160, 18); ctx.fillStyle = C.skin; ctx.fill();
    brBruise(65, by - 54, 54, 46, 1 + 2 * ((t * 0.5) % 1), { seed: 2 });
    ctx.beginPath(); ctx.moveTo(48, by - 76); ctx.lineTo(48, by - 32); ctx.lineTo(86, by - 54); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    rr(-24, by + 42, 140, 16, 8); ctx.fillStyle = '#7FAAE6'; ctx.fill(); rr(-24, by + 70, 96, 14, 7); ctx.fill();
  }
  const st = clamp(sent);
  if (st > 0) { ctx.save(); ctx.globalAlpha = st; ctx.font = '900 30px Inter'; ctx.textAlign = 'right'; ctx.fillStyle = C.ink; ctx.fillText('SENT', 120, by + 140); line([[132, by + 140], [146, by + 152], [170, by + 124]], C.leaf, 8); ctx.restore(); }
  // input bar + send button
  rr(-172, 288, 270, 60, 30); ctx.fillStyle = '#EFEAE0'; ctx.fill();
  circle(140, 318, 34 * (1 + 0.15 * clamp(tap)), tap > 0.3 ? C.yellow : C.shirt);
  ctx.beginPath(); ctx.moveTo(124, 302); ctx.lineTo(160, 318); ctx.lineTo(124, 334); ctx.lineTo(130, 318); ctx.closePath(); ctx.fillStyle = tap > 0.3 ? C.ink : C.white; ctx.fill();
  ctx.restore();
  ctx.restore();
}

/** FROSTY WINTER WINDOW (real world): white frame with an ink edge, pale winter sky, snowflakes drifting down (t), frost
 *  growing in from the corners (frost 0..1), sill under it. (x, y) = centre, w x h px */
export function brFrostWindow(x, y, w, h, { frost = 0, t = 0 } = {}) {
  ctx.save(); ctx.translate(x, y);
  rr(-w / 2 - 26, -h / 2 - 26, w + 52, h + 52, 20); ctx.fillStyle = C.ink; ctx.fill(); rr(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 14); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-w / 2, -h / 2, w, h, 8); ctx.clip();
  ctx.fillStyle = '#A9C9DC'; ctx.fillRect(-w / 2, -h / 2, w, h);
  ell(-w * 0.2, h / 2, w * 0.6, h * 0.16, C.white); ell(w * 0.35, h / 2 + 10, w * 0.5, h * 0.14, '#EEF6FA');
  for (let i = 0; i < 16; i++) { const u = ((t * 0.18 + rnd(i + 141)) % 1 + 1) % 1, px = -w / 2 + rnd(i + 151) * w + Math.sin(t * 1.5 + i) * 12, py = -h / 2 - 20 + u * (h + 40); snowflake(px, py, 10 + rnd(i + 161) * 8, C.white, 4, t * 0.5 + i); }
  const f = clamp(frost);
  if (f > 0) for (const [sx, sy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) for (let k = 0; k < 5; k++) { const r = (60 + rnd(k + 171 + sx * 3 + sy) * 70) * f; circle(sx * w / 2 - sx * k * 34 * f, sy * h / 2 - sy * (rnd(k + 181) * 40) * f, r, '#EEF6FA'); }
  ctx.restore();
  line([[0, -h / 2], [0, h / 2]], C.white, 18); line([[-w / 2, 0], [w / 2, 0]], C.white, 18);
  rr(-w / 2 - 50, h / 2 + 20, w + 100, 34, 10); ctx.fillStyle = '#E4DCCB'; ctx.fill(); rr(-w / 2 - 50, h / 2 + 44, w + 100, 10, [0, 0, 10, 10]); ctx.fillStyle = '#C9C2B5'; ctx.fill();
  ctx.restore();
}

/** ICE-CUBE FOOT icon (graphic): a pale ice cube (ink edge, white glints) with a small bare foot frozen inside + a snowflake
 *  at its corner. ~240 px at s = 1. sc = pop-in, t = film time (slight wobble) */
export function brIceFoot(x, y, s = 1, { sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(0.06 * Math.sin(t * 3)); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-120, -110, 240, 220, 36); ctx.fillStyle = C.ink; ctx.fill(); rr(-110, -100, 220, 200, 30); ctx.fillStyle = BR_ICE; ctx.fill();
  rr(-110, 30, 220, 70, [0, 0, 30, 30]); ctx.fillStyle = BR_ICE_D; ctx.fill();
  // foot (side view, toes right)
  rr(-70, -10, 140, 50, [22, 26, 22, 18]); ctx.fillStyle = C.skin; ctx.fill(); rr(-62, -78, 54, 90, 22); ctx.fill(); ell(62, 18, 18, 14, C.skin);
  ctx.save(); ctx.globalAlpha = 0.35; rr(-110, -100, 220, 200, 30); ctx.fillStyle = BR_ICE; ctx.fill(); ctx.restore();
  line([[-84, -76], [-40, -76]], C.white, 12); line([[-84, -50], [-64, -50]], C.white, 10);
  snowflake(110, -100, 34, C.white, 8, t); snowflake(110, -100, 30, BR_ICE_D, 5, t);
  ctx.restore();
}

/** next-topic badge (wet hair in winter): white disc + ink ring, the hero's head with dark wet hair and drips falling,
 *  a snowflake beside it. ~300 px at s = 1. sc = pop-in, t = film time */
export function brWetHeadBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 134, 0, TAU); ctx.clip();
  heroHead(-10, -10, 0.82, { hairCol: BR_HAIR_WET, eyes: 'wide', mouth: 'o', brow: 0.6 });
  for (let k = 0; k < 3; k++) { const u = ((t * 0.9 + k * 0.33) % 1 + 1) % 1; drop(-90 + k * 80, -40 + u * 120, 0.3, 0, Math.min(1, (1 - u) * 4, u * 8)); }
  ctx.restore();
  snowflake(100, -96, 36, C.ink, 13, t * 0.6); snowflake(100, -96, 36, C.sky, 7, t * 0.6);
  ctx.restore();
}
// ═════════════════════════ END BRUISE SET ═════════════════════════

// ═════════════════════════ WET HAIR SET (2026-12-12-body-4 "wet hair in the cold", prefix wh) ═════════════════════════
// Doorstep in the snow, the wet-haired hero (drips + neck drip), an x-ray nose window (squeezing vessels, white-cell guards,
// a napping virus that wakes and multiplies), the Cardiff foot-bowl sitters, tissue piles, a chat phone, the fart-jar tease.
const WH_WET = '#22160F', WH_WALL = '#E9DCC6', WH_WALL_D = '#D8C8AE', WH_DOOR = '#3D4F6E', WH_DOOR_D = '#2B3A55',
  WH_GLOW = '#FFE8A3', WH_GLOW_D = '#F2D27A', WH_STEP = '#B9B2A6', WH_WATER_D = '#7EC3E0', WH_ICE = '#EAF6FB',
  WH_GAS = '#BFE3B4', WH_GAS_D = '#8FC79A', WH_WOOD = '#C8955E', WH_WOOD_D = '#A87A48', WH_GLASS = '#DDF1F8';

/** DOORSTEP (real world, winter): sky + snowy yard (rnWinterBg, ground y), a cream house wall on the left (siding lines)
 *  with an open front door: white trim, warm-lit hallway (coat hook + towel), the slate door leaf swung inward on the left,
 *  snow piled on the lintel. Opening x0..x1, top y top. Draw rnSnow + the hero after it */
export function whDoorstep({ ground = 1010, x0 = 70, x1 = 400, top = 140, wallR = 470 } = {}) {
  rnWinterBg(ground, 1);
  ctx.fillStyle = WH_WALL_D; ctx.fillRect(-300, -300, wallR + 300 + 14, H + 600);
  ctx.fillStyle = WH_WALL; ctx.fillRect(-300, -300, wallR + 300, H + 600);
  for (let y = -40; y < H; y += 74) line([[-300, y], [wallR, y]], WH_WALL_D, 6);
  // trim + hallway
  rr(x0 - 34, top - 34, x1 - x0 + 68, H, 10); ctx.fillStyle = C.white; ctx.fill();
  ctx.fillStyle = WH_GLOW; ctx.fillRect(x0, top, x1 - x0, H);
  ctx.fillStyle = WH_GLOW_D; ctx.fillRect(x0, top, x1 - x0, 46); ctx.fillRect(x1 - 40, top, 40, H);
  // coat hook + towel in the hall
  const hx = x0 + (x1 - x0) * 0.62, hy = top + 300;
  rr(hx - 40, hy - 14, 80, 20, 8); ctx.fillStyle = WH_WOOD_D; ctx.fill();
  rr(hx - 58, hy, 116, 230, [10, 10, 18, 18]); ctx.fillStyle = C.pinkLight; ctx.fill();
  rr(hx - 58, hy + 150, 116, 24, 0); ctx.fillStyle = C.white; ctx.fill(); rr(hx + 20, hy, 38, 230, [0, 10, 18, 0]); ctx.fillStyle = C.pink; ctx.fill();
  // door leaf swung in (seen edge-on-ish on the left of the opening)
  ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + 96, top + 40); ctx.lineTo(x0 + 96, H + 300); ctx.lineTo(x0, H + 300); ctx.closePath(); ctx.fillStyle = WH_DOOR; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0 + 70, top + 30); ctx.lineTo(x0 + 96, top + 40); ctx.lineTo(x0 + 96, H + 300); ctx.lineTo(x0 + 70, H + 300); ctx.closePath(); ctx.fillStyle = WH_DOOR_D; ctx.fill();
  circle(x0 + 52, top + 560, 16, '#C99A1E'); circle(x0 + 50, top + 557, 11, C.yellow);
  // snow on the lintel + a wall lamp
  rr(x0 - 50, top - 62, x1 - x0 + 100, 34, 17); ctx.fillStyle = RN_SNOW_D; ctx.fill(); rr(x0 - 46, top - 70, x1 - x0 + 92, 30, 15); ctx.fillStyle = C.white; ctx.fill();
}

// neck-drip path (man local coords): hair tip by the right ear → jaw → side of the neck → collar
const WH_DRIP = [[100, -332], [92, -296], [52, -262], [40, -232], [44, -206]];
const whPath = (P, u) => {
  const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const d = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(d); tot += d; }
  let k = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (k <= L[i]) { const f = k / L[i]; return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } k -= L[i]; }
  return P[P.length - 1].slice();
};
export const WH_HUG = { e: [196, -6], h: [-58, -96] };   // right forearm across the chest (cold hug)

/** the WET-HAIRED hero: man() with soaked dark hair (clumped tips, wet shine), drops falling from the fringe and side locks,
 *  one fat drip sliding down the right side of his neck. o = man() options plus: shiver 0..1 (jitter), drip = neck-drip
 *  position 0..1 (-1 = auto loop on t), drips 0..1 (falling hair drops), t = film time.
 *  Returns { nose, mouth, drip, head } in canvas px */
export function whWetHero(o) {
  const s = o.s || 1, t = o.t || 0, sh = clamp(o.shiver ?? 0);
  const jx = sh * (Math.sin(t * 47) * 3.2 + Math.sin(t * 29) * 1.6) * s;
  const x = o.x + jx, y = o.y;
  man({ arm: WH_HUG, armL: WH_HUG, mouth: 'flat', ...o, x, y, hairCol: WH_WET, browCol: C.hair });
  const P = (px, py) => [x + px * s, y + py * s];
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // clumped wet tips (head coords: centre at y -350)
  ctx.fillStyle = WH_WET;
  for (const [tx, ty, w, l] of [[-100, -344, 14, 26], [-90, -366, 12, 18], [100, -344, 14, 26], [92, -368, 12, 18], [-56, -398, 14, 14], [-20, -424, 13, 12], [30, -422, 13, 12], [70, -414, 12, 12]]) {
    ctx.beginPath(); ctx.moveTo(tx - w, ty - 6); ctx.lineTo(tx + w, ty - 6); ctx.lineTo(tx + (tx > 0 ? 2 : -2), ty + l); ctx.closePath(); ctx.fill();
  }
  // extra wet shine streaks
  for (const [a, b] of [[[-70, -440], [-30, -458]], [[40, -458], [76, -440]]]) line([a, b], 'rgba(255,255,255,0.55)', 7);
  ctx.restore();
  // falling hair drops (fringe + side locks), pure function of t
  const dr = clamp(o.drips ?? 1);
  if (dr > 0) for (const [k, hx, hy] of [[0, -100, -318], [1, 102, -318], [2, -60, -380], [3, 36, -392]]) {
    const u = (t * 0.9 + k * 0.29) % 1, fall = u < 0.35 ? 0 : (u - 0.35) / 0.65;
    const dx = hx * s, dy = hy * s + (fall * fall) * 260 * s;
    if (k >= 2 && fall > 0.25) continue;   // front drops vanish into the fringe/face line quickly
    drop(x + dx, y + dy, 0.22 * s * (u < 0.35 ? 0.4 + u * 1.7 : 1), 0, dr * (u < 0.35 ? 1 : 1 - fall));
  }
  // the neck drip
  const du = o.drip == null || o.drip < 0 ? (t * 0.42) % 1 : clamp(o.drip);
  const [ddx, ddy] = whPath(WH_DRIP, du);
  const tr = [];
  for (let k = 0; k <= 8; k++) { const q = du * k / 8; tr.push(whPath(WH_DRIP, q)); }
  if (du > 0.02) { ctx.save(); ctx.globalAlpha = 0.5; line(tr.map(([a, b]) => P(a, b)), WH_WATER_D, 4 * s); ctx.restore(); }
  const dropA = Math.min(1, (1 - du) * 6);
  drop(x + ddx * s, y + ddy * s, 0.3 * s, 0.15, dropA);
  return { nose: P(4, -320), mouth: P(0, -274), drip: P(ddx, ddy), head: P(0, -350) };
}

/** a napping cold virus (graphic): soft green blob with knobbed spikes; asleep = closed arcs + tiny "z"; wake 0..1 opens
 *  the eyes (dots) with a cheeky grin and makes it wiggle. ~200 px at s = 1. sc = pop-in, t = film time */
export function whVirusNap(x, y, s = 1, { wake = 0, t = 0, sc = 1, z = true } = {}) {
  if (sc <= 0 || s <= 0) return;
  const wk = clamp(wake);
  ctx.save(); ctx.translate(x + wk * Math.sin(t * 22) * 5 * s, y + Math.sin(t * 2.2) * 4 * s * (1 - wk)); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  const br = 1 + 0.04 * Math.sin(t * 2.2) * (1 - wk);
  for (let i = 0; i < 9; i++) { const a = i * TAU / 9 + t * 0.4 * wk, r1 = 66 * br, r2 = 98 * br; line([[Math.cos(a) * r1, Math.sin(a) * r1], [Math.cos(a) * r2, Math.sin(a) * r2]], GERM_D, 12); circle(Math.cos(a) * r2, Math.sin(a) * r2, 14, GERM_D); circle(Math.cos(a) * r2, Math.sin(a) * r2, 8, GERM_L); }
  ell(0, 0, 80 * br, 76 * br, GERM_D); ell(-4, -4, 73 * br, 69 * br, GERM); ell(-28, -36, 22, 10, GERM_L, -0.6);
  if (wk < 0.5) {
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 26, -4, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
    ell(0, 30, 8, 6, C.ink);
  } else {
    for (const sd of [-1, 1]) { circle(sd * 26, -4, 15, C.white); circle(sd * 26 + 2, -2, 8, C.ink); }
    ctx.beginPath(); ctx.moveTo(-26, 24); ctx.quadraticCurveTo(0, 48, 26, 24); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  }
  ctx.restore();
  if (z && wk < 0.5) {
    const u = (t * 0.7) % 1; ctx.save(); ctx.globalAlpha = (1 - wk * 2) * Math.sin(Math.PI * u);
    ctx.font = `900 ${Math.round(46 * s)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white;
    ctx.fillText('z', x + (80 + 30 * u) * s, y - (90 + 50 * u) * s); ctx.restore();
  }
}

/** X-RAY NOSE WINDOW (lens, x-ray navy): cyan outline of the nose (bridge, wings, nostrils), two red blood vessels running
 *  across the lining with white-cell guards (white discs with dot eyes) riding along, and a tiny virus napping between them.
 *  squeeze 0..1 narrows the vessels (and slows/thins the guards); wake 0..1 wakes the virus; multiply 0..1 pops 3 copies
 *  out of it; chill 0..1 = snowflakes drift across the window. r = lens radius, sc = pop-in, t = film time.
 *  Returns the virus centre [x, y] (canvas px, at sc = 1) */
export const WH_NAP = [52, -16];
export function whNoseWindow(x, y, r, { squeeze = 0, wake = 0, multiply = 0, chill = 0, sc = 1, t = 0 } = {}) {
  const k = r / 300, sq = clamp(squeeze);
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // nose outline: bridge down to the tip, wings, nostrils
    ctx.globalAlpha = 0.9; ctx.strokeStyle = C.cyan; ctx.lineWidth = 12;
    ctx.beginPath(); ctx.moveTo(-70, -320); ctx.bezierCurveTo(-80, -160, -150, 40, -190, 150); ctx.quadraticCurveTo(-230, 230, -150, 250);
    ctx.quadraticCurveTo(-90, 262, -50, 236); ctx.quadraticCurveTo(0, 262, 50, 236); ctx.quadraticCurveTo(90, 262, 150, 250);
    ctx.quadraticCurveTo(230, 230, 190, 150); ctx.bezierCurveTo(150, 40, 80, -160, 70, -320); ctx.stroke();
    ctx.lineWidth = 8; ctx.beginPath(); ctx.ellipse(-92, 206, 46, 22, -0.2, 0, TAU); ctx.ellipse(92, 206, 46, 22, 0.2, 0, TAU); ctx.stroke();
    ctx.globalAlpha = 0.35; ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.moveTo(0, -300); ctx.lineTo(0, 200); ctx.lineWidth = 6; ctx.stroke(); ctx.globalAlpha = 1;
    // vessels
    const ves = (y0, ph) => { const P = []; for (let px = -330; px <= 330; px += 30) P.push([px, y0 + Math.sin(px * 0.012 + ph) * 18]); return P; };
    const V = [ves(-130, 0.4), ves(90, 2.2)], w = lerp(46, 18, sq), pulse = 1 + 0.08 * Math.sin(t * 7) * (1 - sq);
    V.forEach((P) => { line(P, '#8E1E2C', (w + 10) * pulse); line(P, C.red, w * pulse); line(P.map(([a, b]) => [a, b - w * 0.22]), '#E85A68', Math.max(3, w * 0.22)); });
    // guards riding the vessels (fewer + slower when squeezed)
    const n = 4;
    V.forEach((P, vi) => {
      for (let i = 0; i < n; i++) {
        if (sq > 0 && i >= Math.round(n * (1 - 0.75 * sq))) continue;
        const u = ((t * lerp(0.22, 0.08, sq) + i / n + vi * 0.13) % 1), px = lerp(-330, 330, u), py = P[0][1] + Math.sin(px * 0.012 + (vi ? 2.2 : 0.4)) * 18 - (vi ? 0 : 0);
        const gr = lerp(30, 22, sq);
        circle(px, py, gr + 5, C.ink); circle(px, py, gr, C.white); circle(px - 8, py - 4, 4.5, C.ink); circle(px + 8, py - 4, 4.5, C.ink);
      }
    });
    // chill flakes
    const ch = clamp(chill);
    if (ch > 0) for (let i = 0; i < 7; i++) { const u = (t * 0.35 + i / 7) % 1, fx = lerp(-320, 320, u), fy = -260 + rnd(i + 5) * 520; ctx.save(); ctx.globalAlpha = ch * Math.sin(Math.PI * u); snowflake(fx, fy, 26, C.white, 7, t + i); ctx.restore(); }
    // the virus (and its copies)
    const m = clamp(multiply);
    if (m > 0) [[-150, -10], [190, -40], [-20, 190]].forEach(([cx, cy], i) => {
      const q = clamp(m * 1.6 - i * 0.3); if (q <= 0) return;
      whVirusNap(lerp(WH_NAP[0], cx, q), lerp(WH_NAP[1], cy, q), 0.36, { wake: 1, t: t + i, sc: q, z: false });
    });
    whVirusNap(WH_NAP[0], WH_NAP[1], 0.42, { wake, t, z: true });
    ctx.restore();
  }, C.xnavy);
  return [x + WH_NAP[0] * k * sc, y + WH_NAP[1] * k * sc];
}

/** front-view white plastic bowl, centred on (x, y) = rim centre, w px wide. part 'back' = inner rim + water surface,
 *  'front' = the bowl body (covers the feet below the rim). water 0..1 (cold water: ice-blue surface, ripples, ice cubes),
 *  ripple 0..1 = extra rings, t = film time */
export function whBowl(x, y, w, part = 'back', { water = 1, ripple = 0, t = 0 } = {}) {
  const h = w * 0.13;
  if (part === 'back') {
    ell(x, y, w / 2, h, C.gumEdge); ell(x, y + 3, w / 2 - 12, h - 7, water > 0 ? WH_WATER_D : '#D9D2C4');
    if (water > 0) {
      ctx.save(); ctx.beginPath(); ctx.ellipse(x, y + 5, w / 2 - 14, h - 9, 0, 0, TAU); ctx.clip();
      ell(x, y + 6, w / 2 - 16, h - 11, C.sky);
      for (let i = 0; i < 3; i++) { const u = (t * 0.6 + i / 3) % 1; ctx.save(); ctx.globalAlpha = (1 - u) * (0.6 + 0.4 * clamp(ripple)); ctx.beginPath(); ctx.ellipse(x, y + 6, (w / 2 - 20) * (0.3 + 0.7 * u), (h - 12) * (0.3 + 0.7 * u), 0, 0, TAU); ctx.lineWidth = 4; ctx.strokeStyle = C.white; ctx.stroke(); ctx.restore(); }
      ctx.restore();
    }
  } else {
    ctx.beginPath(); ctx.moveTo(x - w / 2, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.38, y + w * 0.36); ctx.quadraticCurveTo(x, y + w * 0.42, x - w * 0.38, y + w * 0.36); ctx.closePath();
    ctx.fillStyle = C.white; ctx.fill();
    ctx.beginPath(); ctx.moveTo(x + w * 0.22, y); ctx.lineTo(x + w / 2, y); ctx.lineTo(x + w * 0.38, y + w * 0.36); ctx.quadraticCurveTo(x + w * 0.3, y + w * 0.38, x + w * 0.18, y + w * 0.4); ctx.closePath(); ctx.fillStyle = C.gumEdge; ctx.fill();
    ctx.beginPath(); ctx.ellipse(x, y, w / 2, h, 0, 0, Math.PI); ctx.lineWidth = 10; ctx.strokeStyle = C.white; ctx.stroke();
    if (water > 0) for (const [ix, iy, rt] of [[-0.18, -0.2, 0.3], [0.2, -0.1, -0.4]]) {
      const bob = Math.sin(t * 3 + ix * 9) * 3, cx = x + ix * w, cy = y + iy * h + bob, c = w * 0.06;
      ctx.save(); ctx.translate(cx, cy); ctx.rotate(rt); rr(-c, -c * 0.7, 2 * c, 1.4 * c, 5); ctx.fillStyle = WH_ICE; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = WH_WATER_D; ctx.stroke(); ctx.restore();
    }
  }
}

/** a SEATED volunteer (front view, flat): head, shirt, lap on the bench at y = seat, trouser legs rolled up, bare shins and
 *  feet going down into a whBowl on the floor. s = 1: ~740 px tall (head top seat-370, bowl bottom seat+375).
 *  o: col (shirt), hair, dip 0..1 (feet lower from above the bowl into it), water 0..1, shiver 0..1, sniff 0..1 (red nose
 *  + flat mouth), eyes 'n'|'wide'|'closed', wiggle 0..1 (toes/feet bob), t, bowl (false = no bowl, feet on the floor) */
export function whSitter(x, seat, s = 1, { col = C.shirt, hair = C.hair, dip = 1, water = 1, shiver = 0, sniff = 0, eyes = 'n', wiggle = 0, t = 0, bowl = true, mouth = null } = {}) {
  const jx = clamp(shiver) * Math.sin(t * 45 + x) * 3;
  ctx.save(); ctx.translate(x + jx, seat); ctx.scale(s, s); ctx.lineCap = 'round';
  const shade = mixHex(col, C.ink, 0.18), lift = (1 - clamp(dip)) * 110, BW = 250, BY = 312;
  if (bowl) whBowl(0, BY, BW, 'back', { water, t });
  // shins + feet
  for (const sd of [-1, 1]) {
    const fx = sd * 44, wob = clamp(wiggle) * Math.sin(t * 16 + sd) * 8, fy = BY + 14 - lift + wob;
    rr(fx - 26, 150, 52, fy - 150, 22); ctx.fillStyle = C.skin; ctx.fill();
    if (sd > 0) { rr(fx + 6, 150, 20, fy - 150, [0, 22, 22, 0]); ctx.fillStyle = C.skinShade; ctx.fill(); }
    ell(fx + sd * 6, fy + 6, 42, 26, C.skin); for (let k = 0; k < 4; k++) circle(fx + sd * (-18 + k * 13), fy + 22, 8, C.skinShade);
  }
  if (bowl) whBowl(0, BY, BW, 'front', { water, t });
  // trousers (rolled to the knee) + lap
  for (const sd of [-1, 1]) { rr(sd * 44 - 36, 0, 72, 160, 24); ctx.fillStyle = C.pants; ctx.fill(); rr(sd * 44 - 38, 136, 76, 30, 12); ctx.fillStyle = '#2B3A5C'; ctx.fill(); }
  rr(-96, -26, 192, 70, 26); ctx.fillStyle = C.pants; ctx.fill(); rr(30, -26, 66, 70, [0, 26, 26, 0]); ctx.fillStyle = C.pantsShade; ctx.fill();
  // torso + arms (hands on the knees)
  rr(-84, -236, 168, 230, [56, 56, 14, 14]); ctx.fillStyle = col; ctx.fill(); rr(34, -236, 50, 230, [0, 56, 14, 0]); ctx.fillStyle = shade; ctx.fill();
  for (const sd of [-1, 1]) { line([[sd * 86, -200], [sd * 98, -90], [sd * 70, 10]], C.skin, 34); line([[sd * 86, -206], [sd * 94, -150]], col, 44); circle(sd * 68, 16, 22, C.skin); }
  // neck + head
  rr(-20, -262, 40, 36, 10); ctx.fillStyle = C.skinShade; ctx.fill();
  ell(0, -322, 70, 56, hair); ell(0, -300, 64, 68, C.skin); ctx.save(); ctx.beginPath(); ctx.ellipse(0, -300, 64, 68, 0, 0, TAU); ctx.clip(); ell(0, -364, 76, 40, hair); ctx.restore();
  for (const sd of [-1, 1]) {
    if (eyes === 'closed') { ctx.beginPath(); ctx.arc(sd * 22, -300, 9, 0.15 * Math.PI, 0.85 * Math.PI); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); }
    else { const kk = eyes === 'wide' ? 1.3 : 1; ell(sd * 22, -300, 7 * kk, 9 * kk, C.ink); circle(sd * 22 + 2.5, -303, 2.6, C.white); }
  }
  const sn = clamp(sniff);
  ctx.save(); ctx.globalAlpha = 0.3; ell(-38, -278, 12, 7, C.pink); ell(38, -278, 12, 7, C.pink); ctx.restore();
  ell(0, -284, 9, 8, sn > 0 ? mixHex(C.skinShade, C.red, 0.55 * sn) : C.skinShade);
  const m = mouth || (sn > 0.5 ? 'flat' : clamp(shiver) > 0.3 ? 'wavy' : 'smile');
  ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.beginPath();
  if (m === 'smile') { ctx.moveTo(-14, -264); ctx.quadraticCurveTo(0, -254, 14, -264); }
  else if (m === 'o') { ctx.ellipse(0, -260, 9, 11, 0, 0, TAU); }
  else if (m === 'wavy') { for (let i = 0; i <= 6; i++) { const px = -18 + i * 6, py = -262 + (i % 2 ? -4 : 4); i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); } }
  else { ctx.moveTo(-13, -262); ctx.lineTo(13, -262); }
  ctx.stroke();
  ctx.restore();
}

/** a pile of tissues growing upward from (x, y) (pile base), n = how many (fractional = the top one popping in), s = scale.
 *  Tissues fan left/right as they stack. Returns the pile's top y */
export function whTissuePile(x, y, s = 1, n = 0) {
  const full = Math.floor(n), part = n - full;
  let top = y;
  for (let i = 0; i < Math.ceil(n); i++) {
    const k = i < full ? 1 : eobWH(part), py = y - 40 * s - i * 62 * s, px = x + (i % 2 ? 1 : -1) * 18 * s + Math.sin(i * 2.1) * 10 * s;
    if (k > 0) tissue(px, py, 0.7 * s * k, (i % 2 ? 0.12 : -0.1));
    top = py - 60 * s;
  }
  return top;
}
const eobWH = (t) => { const c1 = 1.70158, c3 = c1 + 1; t = clamp(t); return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/** CHAT PHONE (front, big): ink phone, white screen, slate header with a stern contact avatar (navy cap, yellow badge,
 *  frown) and the name; one grey incoming bubble; an outgoing video card (thumbnail: snowflake + drop + play) that slides up
 *  in at slide 0..1; a "SENT ✓" tag at sent 0..1; ring 0..1 = yellow ring round the name. ~560x980 px at s = 1, origin = centre */
export function whChatPhone(x, y, s = 1, { name = 'WET HAIR POLICE', slide = 1, sent = 0, ring = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-280, -490, 560, 980, 70); ctx.fillStyle = C.ink; ctx.fill();
  rr(-250, -456, 500, 912, 46); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-250, -456, 500, 912, 46); ctx.clip();
  ctx.fillStyle = WH_DOOR; ctx.fillRect(-250, -456, 500, 170);
  // avatar
  circle(-170, -366, 52, C.white); circle(-170, -366, 46, C.skin);
  ctx.beginPath(); ctx.moveTo(-216, -380); ctx.quadraticCurveTo(-170, -440, -124, -380); ctx.closePath(); ctx.fillStyle = C.pants; ctx.fill();
  rr(-222, -390, 104, 16, 8); ctx.fillStyle = C.pantsShade; ctx.fill(); circle(-170, -404, 9, C.yellow);
  for (const sd of [-1, 1]) { circle(-170 + sd * 16, -360, 5, C.ink); line([[-170 + sd * 26, -376], [-170 + sd * 8, -370]], C.ink, 5); }
  line([[-182, -336], [-158, -336]], C.mouth, 5);
  ctx.font = '900 34px Inter'; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(name, -100, -366); ctx.letterSpacing = '0px';
  // incoming bubble (abstract lines)
  rr(-220, -240, 300, 90, 40); ctx.fillStyle = '#E4E1DA'; ctx.fill();
  line([[-190, -206], [30, -206]], '#B9B2A6', 12); line([[-190, -178], [-40, -178]], '#B9B2A6', 12);
  // outgoing video card
  const sl = clamp(slide);
  if (sl > 0) {
    const cy = lerp(520, 40, eobWH(sl));
    rr(-60, cy - 150, 290, 300, 34); ctx.fillStyle = C.shirt; ctx.fill();
    rr(-40, cy - 130, 250, 200, 22); ctx.fillStyle = C.sky; ctx.fill();
    snowflake(20, cy - 60, 40, C.white, 9, 0.3); drop(150, cy - 40, 0.7, 0, 1);
    circle(85, cy - 30, 40, C.red); ctx.beginPath(); ctx.moveTo(72, cy - 52); ctx.lineTo(104, cy - 30); ctx.lineTo(72, cy - 8); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    line([[-30, cy + 104], [150, cy + 104]], C.white, 12);
  }
  ctx.restore();
  ctx.restore();
  if (ring > 0) hiRing(x + 10 * s * sc, y - 366 * s * sc, 228 * s * sc, 70 * s * sc, ring);
  if (sent > 0) { pill('SENT', x + 60 * s * sc, y + 250 * s * sc, 40 * s, C.yellow, C.ink, eobWH(sent) * sc); checkMark(x + 190 * s * sc, y + 250 * s * sc, 0.55 * s, eobWH(sent) * sc); }
}

/** a cute GAS PUFF buddy (graphic, tease): pale-green round cloud with a shy face (puffed cheeks, squeezed eyes when held,
 *  pink blush). squeeze 0..1 squashes it + eyes '> <'; t = film time (wobble). ~260 px at s = 1. sc = pop-in */
export function whGasBuddy(x, y, s = 1, { squeeze = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  const q = clamp(squeeze);
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc * (1 + 0.12 * q + 0.03 * Math.sin(t * 9)), s * sc * (1 - 0.1 * q - 0.03 * Math.sin(t * 9)));
  const B = [[-70, 10, 70], [0, -30, 86], [72, 8, 68], [-30, 50, 62], [40, 52, 62]];
  for (const [bx, by, r] of B) circle(bx, by + 6, r + 6, WH_GAS_D);
  for (const [bx, by, r] of B) circle(bx, by, r, WH_GAS);
  ell(-30, -80, 30, 13, C.white + '88', -0.3);
  ctx.lineCap = 'round';
  if (q > 0.4) for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 34 + sd * 12, -10); ctx.lineTo(sd * 34 - sd * 8, 0); ctx.lineTo(sd * 34 + sd * 12, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); }
  else for (const sd of [-1, 1]) { ell(sd * 32, 0, 10, 13, C.ink); circle(sd * 32 + 3, -4, 3.5, C.white); }
  ctx.save(); ctx.globalAlpha = 0.5; ell(-62, 30, 18, 10, C.pink); ell(62, 30, 18, 10, C.pink); ctx.restore();
  ell(0, 34, 12, 8, C.mouth);
  ctx.restore();
}

/** glass JAR with a cork lid (tease prop), the gas buddy held inside. lid 0..1 = the cork pressed down (0 = hovering above);
 *  squeeze 0..1 passed to the buddy; t = film time. ~360x460 px at s = 1, origin = jar centre. sc = pop-in */
export function whGasJar(x, y, s = 1, { lid = 1, squeeze = 0.5, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  rr(-170, -170, 340, 380, 60); ctx.fillStyle = C.ink; ctx.fill();
  rr(-156, -156, 312, 352, 50); ctx.fillStyle = WH_GLASS; ctx.fill();
  whGasBuddy(0, 30, 0.95, { squeeze, t });
  ctx.save(); ctx.globalAlpha = 0.7; rr(-130, -120, 26, 220, 13); ctx.fillStyle = C.white; ctx.fill(); rr(-92, -120, 12, 120, 6); ctx.fill(); ctx.restore();
  rr(-130, -206, 260, 56, 18); ctx.fillStyle = C.ink; ctx.fill(); rr(-118, -196, 236, 36, 12); ctx.fillStyle = WH_GLASS; ctx.fill();
  const ly = lerp(-330, -236, eobWH(lid)) + Math.sin(t * 14) * 3 * clamp(squeeze);
  rr(-96, ly - 40, 192, 84, 20); ctx.fillStyle = CORK_D; ctx.fill(); rr(-96, ly - 40, 192, 70, 20); ctx.fillStyle = CORK; ctx.fill();
  for (const [cx, cy] of [[-50, ly - 14], [10, ly - 2], [56, ly - 20]]) circle(cx, cy, 6, CORK_D);
  ctx.restore();
}

/** next-topic badge (hold in a fart): white disc, ink ring, the little cork jar with the gas buddy. sc = pop-in */
export function whFartBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  whGasJar(0, 22, 0.42, { lid: 1, squeeze: 0.6, t });
  ctx.restore();
}
// ═════════════════════════ END WET HAIR SET ═════════════════════════


// ═════════════════════════ HELD FART SET (2026-12-13-body-1 "hold in a fart", prefix hf) ═════════════════════════
// Family-safe: no gas clouds, no bathroom. Gas = pale-blue gasBubble()s, gut bacteria = cute round green bugs.
const HF_STEEL = '#C9CED3', HF_STEEL_D = '#B3BAC1', HF_STEEL_L = '#DDE1E5', HF_SIDE = '#A9B0B8', HF_SIDE_D = '#959DA6',
  HF_FLOOR = '#8E959C', HF_FLOOR_D = '#7A8188', HF_RAIL = '#E8EBEE', HF_HALL = '#E9DCC6', HF_HALL_D = '#D8C8AE',
  HF_COAT = '#C8734A', HF_COAT_D = '#A85E3A', HF_COAT_L = '#DE9468', HF_COLON = '#D4637C', HF_COLON_D = '#A3304A',
  HF_LUMEN = '#B83A55', HF_BUG = '#5BAE6A', HF_BUG_D = '#468F55', HF_BUG_L = '#8ED19A', HF_BLOOD = '#B83A55';
const hfEio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hfEob = (t) => { const c1 = 1.70158, c3 = c1 + 1; t = clamp(t); return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/** ELEVATOR interior, facing the back wall: brushed-steel back wall with panel seams and a handrail, darker side walls in
 *  perspective (button panel on the right one), grey floor, ceiling light strip, and an ink floor indicator (white digit +
 *  arrow) at the top centre. o = { x0, x1 (back-wall edges), top (ceiling line), floorY (back-wall bottom), floor (number
 *  shown), ding 0..1 (indicator flashes a yellow rim), indicator (false = no indicator box) }. Fills past the frame edges */
export function hfElevator({ x0 = 130, x1 = 950, top = 250, floorY = 1150, floor = 3, ding = 0, indicator = true } = {}) {
  ctx.fillStyle = HF_SIDE_D; ctx.fillRect(-300, -300, W + 600, H + 600);
  // floor (perspective trapezoid widening to the bottom)
  ctx.beginPath(); ctx.moveTo(x0, floorY); ctx.lineTo(x1, floorY); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = HF_FLOOR; ctx.fill();
  ctx.beginPath(); ctx.moveTo(x0, floorY); ctx.lineTo(x1, floorY); ctx.lineTo(x1 + 30, floorY + 26); ctx.lineTo(x0 - 30, floorY + 26); ctx.closePath(); ctx.fillStyle = HF_FLOOR_D; ctx.fill();
  // ceiling
  ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x1, top); ctx.lineTo(W + 300, -300); ctx.lineTo(-300, -300); ctx.closePath(); ctx.fillStyle = HF_STEEL_L; ctx.fill();
  rr(x0 + 120, top - 70, x1 - x0 - 240, 34, 17); ctx.fillStyle = C.white; ctx.fill();
  // side walls
  for (const sd of [-1, 1]) {
    const xe = sd < 0 ? x0 : x1, xo = sd < 0 ? -300 : W + 300;
    ctx.beginPath(); ctx.moveTo(xe, top); ctx.lineTo(xo, top - 330); ctx.lineTo(xo, floorY + 450); ctx.lineTo(xe, floorY); ctx.closePath(); ctx.fillStyle = HF_SIDE; ctx.fill();
    line([[xe, top], [xe, floorY]], HF_SIDE_D, 8);
  }
  // button panel on the right wall
  ctx.beginPath(); ctx.moveTo(x1 + 40, top + 280); ctx.lineTo(x1 + 110, top + 250); ctx.lineTo(x1 + 110, top + 640); ctx.lineTo(x1 + 40, top + 620); ctx.closePath(); ctx.fillStyle = HF_STEEL_D; ctx.fill();
  for (let k = 0; k < 5; k++) { const by = top + 320 + k * 62; ell(x1 + 76, by, 15, 19, C.ink); ell(x1 + 76, by, 9, 12, k === 1 ? C.white : HF_STEEL_L); }
  // back wall
  ctx.fillStyle = HF_STEEL; ctx.fillRect(x0, top, x1 - x0, floorY - top);
  const pw = (x1 - x0) / 3;
  for (let k = 1; k < 3; k++) line([[x0 + pw * k, top + 10], [x0 + pw * k, floorY - 10]], HF_STEEL_D, 6);
  for (let k = 0; k < 3; k++) { ctx.fillStyle = HF_STEEL_L; ctx.fillRect(x0 + pw * k + 26, top + 30, 16, floorY - top - 60); }
  // handrail
  rr(x0 + 10, top + (floorY - top) * 0.58, x1 - x0 - 20, 22, 11); ctx.fillStyle = HF_STEEL_D; ctx.fill();
  rr(x0 + 10, top + (floorY - top) * 0.58 - 4, x1 - x0 - 20, 16, 8); ctx.fillStyle = HF_RAIL; ctx.fill();
  // floor indicator (top centre)
  const ix = (x0 + x1) / 2, iy = top - 120;
  if (indicator) hfIndicator(ix, iy, 1, { floor, ding });
  return { indicator: [ix, iy], panel: [x1 + 76, top + 382] };
}

/** elevator floor indicator: ink rounded box, white up-arrow + digit. ding 0..1 = a yellow rim flash. ~260x120 px at s = 1 */
export function hfIndicator(x, y, s = 1, { floor = 3, ding = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  if (ding > 0) { ctx.save(); ctx.globalAlpha = clamp(ding); rr(-146, -72, 292, 144, 34); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  rr(-130, -56, 260, 112, 26); ctx.fillStyle = C.ink; ctx.fill();
  rr(-116, -42, 232, 84, 18); ctx.fillStyle = '#26303C'; ctx.fill();
  ctx.beginPath(); ctx.moveTo(-70, -22); ctx.lineTo(-40, 18); ctx.lineTo(-100, 18); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  ctx.font = '900 72px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white;
  ctx.fillText(String(Math.floor(floor)), 40, 5);
  ctx.restore();
}

/** gritted / chattering teeth in a man()'s LOCAL coords (draw inside the man's transform): a white teeth bar with a zig-zag
 *  bite line. chatter 0..1 = the jaw jitters (t = film time); wide 0..1 = a wider grimace */
function hfTeethLocal(chatter = 0, t = 0, wide = 1) {
  const j = Math.sin(t * 42) * 4 * clamp(chatter), hw = 26 + 10 * wide;
  rr(-hw, -292, hw * 2, 30 + Math.abs(j), 8); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.mouth; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-hw, -277 + j * 0.5); const n = 8; for (let i = 1; i <= n; i++) ctx.lineTo(-hw + i * hw * 2 / n, -277 + j * 0.5 + (i % 2 ? -5 : 5)); ctx.stroke();
  for (const k of [-0.5, 0, 0.5]) line([[k * hw, -290], [k * hw, -266]], C.gumEdge, 3);
}

/** the HERO in a winter PUFFER COAT (rust-orange, quilted, zip, collar). o = man() options plus:
 *  coat [col, shade, light] (default rust; pass another set for a neighbour), bloat 0..1 (belly balloons out, coat strains),
 *  teeth 0..1 (mouth = gritted teeth; > 0 replaces o.mouth), chatter 0..1 (teeth jitter), shiver 0..1 (body jitter), t = film
 *  time, longLegs = pants run on 1200 px below the hips (feet off-frame). Arms follow o.arm / o.armL (coat sleeves + mittens-free hands drawn over them).
 *  Returns { belly, head, mouth } in canvas px */
export function hfCoatMan(o) {
  const s = o.s || 1, t = o.t || 0, sh = clamp(o.shiver || 0), b = clamp(o.bloat || 0);
  const jx = sh * (Math.sin(t * 47) * 3.2 + Math.sin(t * 29) * 1.6) * s;
  const x = o.x + jx, y = o.y;
  const [col, shade, light] = o.coat || [HF_COAT, HF_COAT_D, HF_COAT_L];
  const useTeeth = (o.teeth || 0) > 0;
  const ll = o.longLegs === true ? 1200 : (o.longLegs || 0);
  if (ll > 0) {   // legs run on below the frame (no feet under the caption); a number = extra length in px (grow it smoothly)
    ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
    ctx.fillStyle = C.pants; ctx.fillRect(-128, 400, 122, 220 + ll); ctx.fillRect(6, 400, 122, 220 + ll); ctx.fillStyle = C.pantsShade; ctx.fillRect(6, 400, 40, 220 + ll);
    ctx.restore();
  }
  man({ ...o, x, y, mouth: useTeeth ? 'none' : o.mouth });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // coat body
  const body = (k) => { ctx.beginPath(); ctx.moveTo(-60 * k, -226); ctx.quadraticCurveTo(-176 * k, -222, -182 * k, -120); ctx.lineTo(-196 * k, 340); ctx.quadraticCurveTo(0, 362, 196 * k, 340);
    ctx.lineTo(182 * k, -120); ctx.quadraticCurveTo(176 * k, -222, 60 * k, -226); ctx.closePath(); };
  body(1.03); ctx.fillStyle = shade; ctx.fill(); body(1); ctx.fillStyle = col; ctx.fill();
  ctx.save(); body(1); ctx.clip(); ctx.beginPath(); ctx.moveTo(110, -240); ctx.quadraticCurveTo(84, 60, 120, 380); ctx.lineTo(260, 380); ctx.lineTo(260, -240); ctx.closePath(); ctx.fillStyle = shade; ctx.fill();
  for (let qy = -130; qy < 340; qy += 78) { ctx.beginPath(); ctx.moveTo(-200, qy); ctx.quadraticCurveTo(0, qy + 16, 200, qy); ctx.strokeStyle = shade; ctx.lineWidth = 7; ctx.stroke(); }
  ctx.restore();
  // belly bloat (balloon)
  if (b > 0) {
    const rx = 120 + 90 * b, ry = 100 + 70 * b, cy = 110;
    ell(6, cy + 6, rx + 8, ry + 8, shade); ell(0, cy, rx, ry, shade); ell(-rx * 0.12, cy - ry * 0.04, rx * 0.9, ry * 0.95, col);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, cy, rx, ry, 0, 0, TAU); ctx.clip();
    for (const k of [-0.45, 0, 0.45]) { ctx.beginPath(); ctx.ellipse(0, cy + k * ry, rx * 1.02, ry * 0.32, 0, 0.1 * Math.PI, 0.9 * Math.PI); ctx.strokeStyle = shade; ctx.lineWidth = 6; ctx.stroke(); }
    ctx.restore();
    ell(-rx * 0.42, cy - ry * 0.45, rx * 0.22, ry * 0.12, light, -0.5);
  }
  // zip + collar
  line([[0, -214], [0, b > 0 ? 10 - 40 * b : 340]], shade, 8);
  if (b > 0) line([[0, 110 + (100 + 70 * b) * 0.9], [0, 340]], shade, 8);
  rr(-74, -244, 148, 46, 22); ctx.fillStyle = shade; ctx.fill(); rr(-68, -244, 136, 36, 18); ctx.fillStyle = col; ctx.fill();
  // sleeves + hands over the arms
  for (const sd of [-1, 1]) {
    const pose = sd > 0 ? (o.arm || ARM.down) : (o.armL || ARM.down);
    const sh0 = [150 * sd, -176], e = [pose.e[0] * sd, pose.e[1]], h = [pose.h[0] * sd, pose.h[1]], wr = [lerp(e[0], h[0], 0.74), lerp(e[1], h[1], 0.74)];
    line([sh0, e, wr], shade, 84); line([sh0, e, wr], col, 72);
    line([[sh0[0] - sd * 6, sh0[1] + 10], [lerp(sh0[0], e[0], 0.8) - sd * 10, lerp(sh0[1], e[1], 0.8)]], light, 12);
    circle(wr[0], wr[1], 40, shade);
    const ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    ctx.save(); ctx.translate(h[0], h[1]); ctx.rotate(ang); ell(6, 0, 36, 30, C.skinShade); ell(4, -2, 32, 26, C.skin); ctx.restore();
  }
  if (useTeeth) hfTeethLocal(o.chatter || 0, t, 1);
  ctx.restore();
  const P = (px, py) => [x + px * s, y + py * s];
  return { belly: P(0, 110), head: P(0, -350), mouth: P(0, -278), chest: P(0, -60) };
}

/** x-ray BELLY WINDOW (lens): ink + cyan ring, navy inside, the end of the large intestine (pink tube bending down) with one
 *  fat gas bubble pressed against a squeezed muscle ring, and two tiny cute bacteria behind it (the rewatch detail).
 *  squeeze 0..1 = ring clamps + bubble squashes; grow 0..1 = bubble swells; t = film time. sc = pop-in. Returns the
 *  canvas point of the bacteria (for a label) */
export function hfBellyLens(x, y, r, { t = 0, squeeze = 0.6, grow = 0, sc = 1 } = {}) {
  const k = r / 100;
  const bugAt = [x - 62 * k * sc, y - 34 * k * sc];
  if (sc <= 0 || r <= 0) return { bugs: bugAt };
  ctx.save(); ctx.translate(x, y); ctx.scale(k * sc, k * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  circle(0, 0, 118, C.ink); circle(0, 0, 108, C.cyan); circle(0, 0, 98, C.xnavy);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 98, 0, TAU); ctx.clip();
  const P = [[-150, -26], [-60, -34], [8, -20], [44, 20], [50, 80], [50, 160]];
  line(P, HF_COLON_D, 86); line(P, HF_COLON, 72); line(P, HF_LUMEN, 34);
  // muscle ring near the bottom
  const q = clamp(squeeze);
  for (const dy of [62, 80]) { rr(4, dy - 6 - 2 * q, 92, 12 + 4 * q, 6); ctx.fillStyle = C.pinkDark; ctx.fill(); }
  // bacteria behind the bubble
  hfBug(-62, -34, 0.16, { t, sc: 1 }); hfBug(-108, -24, 0.13, { t: t + 1.3, sc: 1 });
  // the fat bubble pressing on the ring
  const R = 26 * (1 + 0.25 * clamp(grow)) * (1 + 0.04 * Math.sin(t * 6));
  ctx.save(); ctx.translate(40, 28); ctx.scale(1 + 0.18 * q, 1 - 0.12 * q); gasBubble(0, 0, R, 1); ctx.restore();
  ctx.restore();
  ell(-46, -62, 26, 10, C.white + '55', -0.6);
  ctx.restore();
  return { bugs: bugAt };
}

/** a CUTE gut bacterium (graphic): round green blob with a lighter belly patch, tiny bumps, dot eyes, rosy cheeks.
 *  munch 0..1 = mouth chomping (open/close on t), burp 0..1 = a small gas bubble puffs up out of its mouth (loops on t).
 *  ~200 px at s = 1, origin = centre. sc = pop-in, flip = face left */
export function hfBug(x, y, s = 1, { t = 0, munch = 0, burp = 0, sc = 1, flip = false, happy = 1 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const bob = Math.sin(t * 5) * 4;
  ctx.save(); ctx.translate(x, y + bob * s); ctx.scale(s * sc * (flip ? -1 : 1), s * sc); ctx.lineCap = 'round';
  for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + t * 0.6; circle(Math.cos(a) * 92, Math.sin(a) * 84, 14, HF_BUG_D); }
  ell(0, 4, 96, 88, HF_BUG_D); ell(-4, 0, 90, 82, HF_BUG); ell(-30, -40, 30, 14, HF_BUG_L, -0.5);
  ell(10, 36, 46, 28, HF_BUG_L);
  for (const ex of [-12, 34]) { ell(ex, -16, 11, 14, C.ink); circle(ex + 3, -21, 4, C.white); }
  ctx.save(); ctx.globalAlpha = 0.45; ell(-34, 8, 14, 8, C.pink); ell(62, 8, 14, 8, C.pink); ctx.restore();
  const m = clamp(munch) * (0.5 + 0.5 * Math.sin(t * 16));
  if (m > 0.08) { ell(12, 22, 18, 6 + 14 * m, C.mouth); ell(12, 26 + 6 * m, 9, 4 * m, C.pink); }
  else { ctx.beginPath(); ctx.moveTo(-2, 18); ctx.quadraticCurveTo(12, 28 + 4 * happy, 26, 18); ctx.strokeStyle = C.mouth; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();
  if (burp > 0) {
    const u = ((t * 0.8) % 1 + 1) % 1, dir = flip ? -1 : 1;
    gasBubble(x + dir * (24 + 60 * u) * s * sc, y + (10 - 150 * u) * s * sc, (10 + 26 * u) * s * sc, clamp(burp) * Math.min(1, (1 - u) * 4, u * 8));
  }
}

/** PRESSURE dial (graphic): ink rim, white face, a track sky → pink → red (red = too much), ticks, ink needle at level
 *  0..1 (0 = left, 1 = deep in the red). ~360 px at s = 1. sc = pop-in */
export function hfGauge(x, y, s = 1, { level = 0.2, sc = 1, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'butt';
  const A0 = Math.PI * 0.8, A1 = Math.PI * 2.2;
  circle(0, 0, 180, C.ink); circle(0, 0, 160, C.white);
  for (const [a, b, c] of [[0, 0.45, C.sky], [0.45, 0.7, C.pinkLight], [0.7, 1, C.red]]) { ctx.beginPath(); ctx.arc(0, 0, 124, lerp(A0, A1, a), lerp(A0, A1, b)); ctx.strokeStyle = c; ctx.lineWidth = 32; ctx.stroke(); }
  for (let i = 0; i <= 10; i++) { const an = lerp(A0, A1, i / 10); line([[Math.cos(an) * 92, Math.sin(an) * 92], [Math.cos(an) * (i % 5 ? 104 : 112), Math.sin(an) * (i % 5 ? 104 : 112)]], C.ink, i % 5 ? 5 : 9); }
  const lv = clamp(level) + (level > 0.7 ? 0.015 * Math.sin(t * 50) : 0);
  ctx.save(); ctx.rotate(lerp(A0, A1, lv)); rr(-14, -11, 134, 22, 11); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
  circle(0, 0, 26, C.ink); circle(0, 0, 11, C.gumEdge);
  ctx.restore();
}

/** GUT END close-up (macro, fills the frame): a fat pink intestine tube coming in from the left at height y, ending at a
 *  clenched muscle ring (x = rx); one big gas bubble is trapped against the ring. clench 0..1 = the ring squeezes shut
 *  (thicker bands, smaller opening); grow 0..1 = the bubble swells and the tube bulges round it; t = film time.
 *  Returns { bubble: [x, y, r], ring: [x, y] } */
export function hfGutEnd(y, t, { clench = 0, grow = 0, rx = 820, w = 400 } = {}) {
  const q = clamp(clench), g = clamp(grow), bx = rx - 190 - 30 * g, R = 120 + 50 * g + 4 * Math.sin(t * 5);
  const H2 = w / 2, L = w * 0.33;
  const bulge = (x) => Math.exp(-Math.pow((x - bx) / 220, 2)) * (R + 40 - L) * 1.0;
  const taper = (x) => (x > rx - 60 ? clamp((x - (rx - 60)) / 120) : 0);
  const outer = (x) => (H2 + bulge(x) * 0.9) * (1 - 0.35 * taper(x) * (0.6 + 0.4 * q));
  const inner = (x) => (L + bulge(x)) * (1 - (0.55 + 0.4 * q) * taper(x));
  const band = (hh, col, x1 = rx + 60) => { ctx.beginPath(); for (let x = -320; x <= x1; x += 10) { const py = y - hh(x) + Math.sin(x * 0.01 + t) * 6; x === -320 ? ctx.moveTo(x, py) : ctx.lineTo(x, py); }
    for (let x = x1; x >= -320; x -= 10) ctx.lineTo(x, y + hh(x) + Math.sin(x * 0.01 + t) * 6); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  band((x) => outer(x) + 14, C.pinkDark); band(outer, C.pink); band((x) => inner(x) + 12, C.pinkDark); band(inner, HF_LUMEN);
  // wall highlight
  ctx.save(); ctx.globalAlpha = 0.6; ctx.beginPath(); for (let x = -300; x <= rx - 100; x += 10) { const py = y - outer(x) + 26 + Math.sin(x * 0.01 + t) * 6; x === -300 ? ctx.moveTo(x, py) : ctx.lineTo(x, py); } ctx.strokeStyle = C.pinkLight; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
  // muscle ring: two pairs of thick bands top + bottom pinching the end
  const ry0 = y + Math.sin(rx * 0.01 + t) * 6, open = lerp(L * 0.5, 14, q);
  for (const sg of [-1, 1]) for (const dx of [-20, 20]) {
    rr(rx + dx - 18, sg < 0 ? ry0 - H2 - 10 : ry0 + open, 36, H2 + 10 - open, 18); ctx.fillStyle = MUSCLE_D; ctx.fill();
    rr(rx + dx - 12, sg < 0 ? ry0 - H2 : ry0 + open + 4, 18, H2 - open - 6, 9); ctx.fillStyle = C.pinkDark; ctx.fill();
  }
  // the trapped bubble
  const by = y + Math.sin(bx * 0.01 + t) * 6;
  ctx.save(); ctx.translate(bx, by); ctx.scale(1 + 0.06 * q, 1 - 0.05 * q); gasBubble(0, 0, R, 1); ctx.restore();
  for (const [ox, oy, r] of [[-R - 70, -40, 26], [-R - 130, 30, 18]]) gasBubble(bx + ox + Math.sin(t * 3 + r) * 6, by + oy, r, 1);
  return { bubble: [bx, by, R], ring: [rx, ry0] };
}

/** GUT WALL lens (x-ray dive, re-hook): big cyan-ringed lens; inside, top = the gut channel (dark pink) with gas bubbles,
 *  middle = the pink gut wall with rounded bumps, bottom = a red blood vessel with red cells drifting right.
 *  slip 0..1 = three small bubbles squeeze down through the wall into the vessel; ride 0..1 = then drift right with the blood.
 *  t = film time, sc = pop-in. Returns { wall: [x, y] } */
export function hfWallLens(x, y, R, { t = 0, slip = 0, ride = 0, sc = 1 } = {}) {
  if (sc <= 0 || R <= 0) return { wall: [x, y] };
  const k = R / 400;
  ctx.save(); ctx.translate(x, y); ctx.scale(k * sc, k * sc); ctx.lineCap = 'round';
  circle(0, 0, 440, C.ink); circle(0, 0, 420, C.cyan); circle(0, 0, 400, C.xnavy);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 400, 0, TAU); ctx.clip();
  ctx.fillStyle = HF_LUMEN; ctx.fillRect(-400, -400, 800, 330);
  for (const [bx, by, r, ph] of [[-220, -230, 46, 0], [-60, -290, 30, 1], [120, -220, 54, 2], [260, -300, 34, 3]]) gasBubble(bx + Math.sin(t * 2 + ph) * 10, by + Math.cos(t * 2.4 + ph) * 8, r, 1);
  // wall with bumps
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-400, -90, 800, 230);
  ctx.beginPath(); ctx.moveTo(-420, -60); for (let i = 0; i <= 8; i++) { const bx = -400 + i * 100; ctx.quadraticCurveTo(bx - 50, -150, bx, -60); } ctx.lineTo(400, 130); ctx.lineTo(-420, 130); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
  for (let i = 0; i < 8; i++) ell(-350 + i * 100, -96, 16, 8, C.pinkLight, 0);
  // vessel
  ctx.fillStyle = HF_COLON_D; ctx.fillRect(-400, 130, 800, 26); ctx.fillStyle = HF_BLOOD; ctx.fillRect(-400, 156, 800, 260);
  for (let i = 0; i < 9; i++) { const cx = ((rnd(i + 7) * 1100 + t * 140) % 1100) - 550, cy = 220 + rnd(i + 30) * 140; ctx.save(); ctx.translate(cx, cy); ctx.rotate(rnd(i) - 0.5); ell(0, 0, 50, 32, RBC_D); ell(0, 0, 44, 26, RBC); ell(0, 0, 18, 10, RBC_D); ctx.restore(); }
  // slipping bubbles
  for (let i = 0; i < 3; i++) {
    const u = clamp(slip * 1.3 - i * 0.15), sx = -150 + i * 150;
    if (u <= 0) continue;
    const py = lerp(-150, 250, hfEio(u)), rad = lerp(28, 20, u), px = sx + clamp(ride) * 700 + (u >= 1 ? 0 : 0);
    gasBubble(px, py, rad, 1);
    if (u > 0.2 && u < 0.8) ell(px, -60, 30 * Math.sin(Math.PI * u), 8, C.pinkLight);
  }
  ctx.restore();
  ell(-170, -300, 80, 22, C.white + '44', -0.6);
  ctx.restore();
  return { wall: [x, y - 20 * k] };
}

/** INSIDE THE LARGE INTESTINE (macro background C-style): deep pink with soft darker blobs, arched wall folds top and bottom,
 *  little food crumbs drifting. t = film time */
export function hfColonBg(t) {
  fillAll(HF_COLON);
  for (let i = 0; i < 7; i++) circle(rnd(i + 70) * W, rnd(i + 80) * H, 120 + rnd(i + 90) * 140, C.stomachFold);
  for (const [yy, dir] of [[120, 1], [1240, -1]]) for (let k = -1; k < 6; k++) {
    const cx = k * 240 + 120 + Math.sin(t * 0.6 + k) * 8;
    ctx.beginPath(); ctx.ellipse(cx, yy, 150, 90, 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : TAU); ctx.fillStyle = HF_COLON_D; ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx, yy - dir * 12, 136, 76, 0, dir > 0 ? 0 : Math.PI, dir > 0 ? Math.PI : TAU); ctx.fillStyle = C.pinkDark; ctx.fill();
  }
}

/** a food crumb (brown, darker edge, light speck). ~60 px at s = 1. bitten 0..1 shrinks it */
export function hfCrumb(x, y, s = 1, rot = 0, bitten = 0) {
  const k = s * (1 - 0.7 * clamp(bitten)); if (k <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k);
  ell(0, 3, 34, 26, FOODB_D); ell(-2, 0, 30, 22, FOODB); ell(-10, -8, 9, 5, '#E0A45E', -0.5);
  ctx.restore();
}

/** CHAT PHONE (front, big) for the share close: ink phone, white screen, slate header with a plain contact avatar (round
 *  face, short hair, raised brow) and the name; one grey incoming bubble; an outgoing video card (thumbnail: belly window
 *  with a gas bubble + play) that slides up at slide 0..1; "SENT" tag + check at sent 0..1; ring 0..1 = yellow ring round
 *  the name. ~560x980 px at s = 1, origin = centre */
export function hfChatPhone(x, y, s = 1, { name = 'BLAMES THE DOG', slide = 1, sent = 0, ring = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-280, -490, 560, 980, 70); ctx.fillStyle = C.ink; ctx.fill();
  rr(-250, -456, 500, 912, 46); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-250, -456, 500, 912, 46); ctx.clip();
  ctx.fillStyle = '#3E4A5C'; ctx.fillRect(-250, -456, 500, 170);
  circle(-190, -366, 50, C.white); circle(-190, -366, 44, C.skin);
  ctx.beginPath(); ctx.moveTo(-232, -372); ctx.quadraticCurveTo(-190, -428, -148, -372); ctx.quadraticCurveTo(-190, -396, -232, -372); ctx.closePath(); ctx.fillStyle = C.hair; ctx.fill();
  for (const sd of [-1, 1]) circle(-190 + sd * 15, -360, 5, C.ink);
  line([[-212, -384], [-198, -380]], C.ink, 5); line([[-182, -386], [-168, -392]], C.ink, 5);
  ctx.beginPath(); ctx.moveTo(-202, -342); ctx.quadraticCurveTo(-188, -334, -176, -344); ctx.strokeStyle = C.mouth; ctx.lineWidth = 5; ctx.stroke();
  ctx.font = '900 34px Inter'; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(name, -126, -366); ctx.letterSpacing = '0px';
  rr(-220, -240, 300, 90, 40); ctx.fillStyle = '#E4E1DA'; ctx.fill();
  line([[-190, -206], [30, -206]], '#B9B2A6', 12); line([[-190, -178], [-40, -178]], '#B9B2A6', 12);
  const sl = clamp(slide);
  if (sl > 0) {
    const cy = lerp(520, 40, hfEob(sl));
    rr(-60, cy - 150, 290, 300, 34); ctx.fillStyle = C.shirt; ctx.fill();
    rr(-40, cy - 130, 250, 200, 22); ctx.fillStyle = C.xnavy; ctx.fill();
    circle(30, cy - 30, 62, C.cyan); circle(30, cy - 30, 54, C.xnavy); line([[-10, cy - 70], [40, cy - 50], [50, cy + 10]], HF_COLON, 26);
    gasBubble(38, cy - 34, 16, 1);
    circle(150, cy - 30, 38, C.red); ctx.beginPath(); ctx.moveTo(138, cy - 52); ctx.lineTo(170, cy - 30); ctx.lineTo(138, cy - 8); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
    line([[-30, cy + 104], [150, cy + 104]], C.white, 12);
  }
  ctx.restore();
  ctx.restore();
  if (ring > 0) hiRing(x + 12 * s * sc, y - 366 * s * sc, 250 * s * sc, 70 * s * sc, ring);
  if (sent > 0) { pill('SENT', x + 60 * s * sc, y + 250 * s * sc, 40 * s, C.yellow, C.ink, hfEob(sent) * sc); checkMark(x + 190 * s * sc, y + 250 * s * sc, 0.55 * s, hfEob(sent) * sc); }
}

/** the OFFENDED DOG: thDog() sitting, plus brows slanting down to the middle (offended), side-eye pupils and two small ink
 *  "huff" ticks by its head. offend 0..1 (brows + huff), look -1..1, t = film time (tail wag). Same origin/scale as thDog */
export function hfDog(x, y, s = 1, { offend = 0, look = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  thDog(x, y, s, { t, look, sc });
  const of = clamp(offend); if (of <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.translate(0, -84); ctx.lineCap = 'round';
  ctx.globalAlpha = of;
  for (const sd of [-1, 1]) line([[sd * 62, -58], [sd * 18, -44]], C.ink, 9);
  for (const [a, r] of [[-2.5, 120], [-0.64, 120]]) line([[Math.cos(a) * r, -10 + Math.sin(a) * r], [Math.cos(a) * (r + 40), -10 + Math.sin(a) * (r + 40)]], C.ink, 10);
  ctx.restore();
}

/** CHATTERING TEETH (graphic, next-episode tease): a cartoon set of front teeth (pink gums, white teeth, darker bite gap)
 *  whose jaw clacks open/closed with chatter 0..1 (t = film time), small ink shake ticks either side and two snowflakes.
 *  ~420x300 px at s = 1, origin = centre. sc = pop-in */
export function hfChatterTeeth(x, y, s = 1, { chatter = 1, t = 0, sc = 1, flakes = true } = {}) {
  if (sc <= 0 || s <= 0) return;
  const ch = clamp(chatter), open = ch * (0.5 + 0.5 * Math.sin(t * 34)) * 34, jx = ch * Math.sin(t * 47) * 5;
  ctx.save(); ctx.translate(x + jx, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  for (const sg of [-1, 1]) {
    const oy = sg * (open / 2 + 4);
    ctx.save(); ctx.translate(0, oy);
    ctx.beginPath(); ctx.moveTo(-200, 0); ctx.quadraticCurveTo(-210, sg * 130, 0, sg * 140); ctx.quadraticCurveTo(210, sg * 130, 200, 0); ctx.closePath(); ctx.fillStyle = C.pinkDark; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-186, 0); ctx.quadraticCurveTo(-194, sg * 118, 0, sg * 126); ctx.quadraticCurveTo(194, sg * 118, 186, 0); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
    for (let i = 0; i < 6; i++) { const tx = -150 + i * 60, th = (i === 2 || i === 3 ? 76 : 64);
      rr(tx - 26, sg < 0 ? -th : 0, 52, th, sg < 0 ? [10, 10, 16, 16] : [16, 16, 10, 10]); ctx.fillStyle = C.gumEdge; ctx.fill();
      rr(tx - 26, sg < 0 ? -th : 0, 44, th - 6, sg < 0 ? [10, 10, 14, 14] : [14, 14, 10, 10]); ctx.fillStyle = C.white; ctx.fill(); }
    ctx.restore();
  }
  ctx.restore();
  if (flakes) { snowflake(x - 250 * s * sc, y - 150 * s * sc, 40 * s * sc, C.white, 10 * s, t * 0.5); snowflake(x + 260 * s * sc, y + 130 * s * sc, 32 * s * sc, C.white, 9 * s, -t * 0.4); }
  shakeLines(x, y, 240 * s * sc, 110 * s * sc, t, ch, 12 * s);
}

/** next-topic badge (chattering teeth): white disc, ink ring, a small chattering-teeth set. sc = pop-in */
export function hfTeethBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.sky);
  ctx.restore();
  hfChatterTeeth(x, y, 0.5 * s * sc, { chatter: 1, t, flakes: false });
}

/** ELEVATOR DOORS from the landing (warm hallway wall): steel frame, a dark gap, two steel doors sliding apart with open
 *  0..1; inside() is called clipped to the opening (draw the elevator + people there); indicator above. o = { cx, top,
 *  bottom (= landing floor line), hw (opening half-width), floor, ding }. Fills past the frame */
export function hfDoors(open, inside, { cx = 540, top = 300, bottom = 1150, hw = 330, floor = 1, ding = 0 } = {}) {
  ctx.fillStyle = HF_HALL; ctx.fillRect(-300, -300, W + 600, H + 600);
  for (let x = -300; x < W + 300; x += 150) ctx.fillRect(x, -300, 0, 0);
  ctx.fillStyle = HF_HALL_D; ctx.fillRect(-300, bottom, W + 600, H + 300); ctx.fillStyle = '#C9B796'; ctx.fillRect(-300, bottom, W + 600, 14);
  rr(cx - hw - 50, top - 50, hw * 2 + 100, bottom - top + 50, [24, 24, 0, 0]); ctx.fillStyle = HF_SIDE_D; ctx.fill();
  rr(cx - hw - 36, top - 36, hw * 2 + 72, bottom - top + 36, [16, 16, 0, 0]); ctx.fillStyle = HF_STEEL_D; ctx.fill();
  ctx.save(); ctx.beginPath(); ctx.rect(cx - hw, top, hw * 2, bottom - top); ctx.clip();
  ctx.fillStyle = HF_SIDE_D; ctx.fillRect(cx - hw, top, hw * 2, bottom - top);
  if (inside) inside();
  const o = hfEio(clamp(open)), dw = hw * (1 - o);
  for (const sd of [-1, 1]) {
    const x0 = sd < 0 ? cx - hw : cx + hw - dw;
    ctx.fillStyle = HF_STEEL; ctx.fillRect(x0, top, dw, bottom - top);
    ctx.fillStyle = HF_STEEL_L; ctx.fillRect(x0 + (sd < 0 ? 30 : dw - 46), top + 30, 16, bottom - top - 60);
    if (dw > 4) line([[sd < 0 ? x0 + dw : x0, top], [sd < 0 ? x0 + dw : x0, bottom]], HF_STEEL_D, 6);
  }
  ctx.restore();
  hfIndicator(cx, top - 130, 0.9, { floor, ding });
  // call button
  rr(cx - hw - 150, top + 380, 70, 130, 16); ctx.fillStyle = HF_STEEL_D; ctx.fill(); ell(cx - hw - 115, top + 445, 20, 24, C.ink); ell(cx - hw - 115, top + 445, 12, 15, C.white);
}
// ═════════════════════════ END HELD FART SET ═════════════════════════

// ═════════════════════════ CHATTERING TEETH SET (2026-12-13-body-2 "teeth chatter in the cold", prefix ch) ═════════════════════════
// Night bus stop (sky + city lights, glass shelter, timetable board that flips to DELAYED, bench), the scarf hero with
// chattering teeth, an x-ray jaw window (jaw bones, teeth, the masseter firing), a skin-vessel lens, frost creeping in from
// the frame edges, flat muscle spindles that fire, a 1X..5X heat meter, the hypothalamus spot + brain inset, a scarf-wrapped
// chat avatar, the blood-drop tease (drop, type tags, badge).
const CH_SKY = '#26365C', CH_SKY_D = '#1E2B4A', CH_CITY = '#18223B', CH_WIN = '#FFE8A3', CH_GLASS = '#4F6C96', CH_GLASS_HI = '#6886B0',
  CH_POST = '#3D4F6E', CH_POST_D = '#2B3A55', CH_WOOD = '#C8955E', CH_WOOD_D = '#A87A48', CH_SCARF = '#E0A040', CH_SCARF_D = '#C8862E',
  CH_ORANGE = '#F08A3C', CH_ORANGE_D = '#C8642A', CH_BLOOD_D = '#A51F2E', CH_BLOOD_HI = '#F06A78', CH_HYPO_D = '#C99A1E', CH_AIR = '#DCEFF7',
  CH_DERM = '#F2CDB5', CH_SNOW_D = '#D5E6EF';

/** NIGHT SKY (real world, winter night): flat navy sky, a darker upper band, fixed stars, a far city silhouette with warm
 *  windows standing on the horizon, white snow ground from y = ground (ground > H = none). city = horizon y of the skyline */
export function chNightBg(ground = 1150, { city = 980, stars = 1 } = {}) {
  ctx.fillStyle = CH_SKY; ctx.fillRect(-300, -300, W + 600, H + 600);
  ctx.fillStyle = CH_SKY_D; ctx.fillRect(-300, -300, W + 600, 520);
  if (stars > 0) for (let i = 0; i < 26; i++) { const sx = -200 + rnd(i + 41) * (W + 400), sy = -200 + rnd(i + 57) * (city - 380); circle(sx, sy, 3 + rnd(i + 3) * 4, C.white + 'B0'); }
  if (city < H) {
    const B = [[-300, 220], [-170, 300], [-40, 180], [60, 360], [190, 240], [320, 420], [450, 200], [560, 320], [690, 260], [800, 380], [930, 230], [1040, 300], [1160, 260], [1280, 340]];
    ctx.fillStyle = CH_CITY;
    B.forEach(([bx, bh], i) => { const w = (B[i + 1] ? B[i + 1][0] : bx + 140) - bx + 2; ctx.fillRect(bx, city - bh, w, H + 300); });
    B.forEach(([bx, bh], i) => { const w = (B[i + 1] ? B[i + 1][0] : bx + 140) - bx;
      for (let r = 0; r < 6; r++) for (let c = 0; c < 3; c++) { if (rnd(i * 31 + r * 7 + c) < 0.55) continue; const wy = city - bh + 34 + r * 52; if (wy > city - 20) continue; ctx.fillStyle = CH_WIN; ctx.fillRect(bx + 20 + c * (w - 40) / 3, wy, 18, 24); } });
  }
  if (ground < H) { ctx.fillStyle = C.white; ctx.fillRect(-300, ground, W + 600, H + 300); ctx.fillStyle = CH_SNOW_D; ctx.fillRect(-300, ground, W + 600, 12); }
}

/** BUS SHELTER (back view of the stop): a dark-framed glass back panel x0..x1 from roof y top down to y floor (light glass
 *  with two diagonal glints), end posts, a roof slab with a snow cap above top. Draw the bench, board and hero after it */
export function chShelter(x0, x1, top, floor) {
  ctx.fillStyle = CH_GLASS; ctx.fillRect(x0, top, x1 - x0, floor - top);
  ctx.save(); ctx.beginPath(); ctx.rect(x0, top, x1 - x0, floor - top); ctx.clip();
  ctx.fillStyle = CH_GLASS_HI;
  for (const gx of [x0 + 80, x0 + (x1 - x0) * 0.62]) { ctx.beginPath(); ctx.moveTo(gx, floor); ctx.lineTo(gx + 70, floor); ctx.lineTo(gx + 70 + (floor - top) * 0.45, top); ctx.lineTo(gx + (floor - top) * 0.45, top); ctx.closePath(); ctx.fill(); }
  ctx.restore();
  ctx.fillStyle = CH_POST_D; ctx.fillRect(x0, floor - 26, x1 - x0, 26);
  for (const px of [x0, x1]) { ctx.fillStyle = CH_POST_D; ctx.fillRect(px - 20, top, 40, floor - top + 40); ctx.fillStyle = CH_POST; ctx.fillRect(px - 20, top, 26, floor - top + 40); }
  rr(x0 - 70, top - 60, x1 - x0 + 140, 70, 14); ctx.fillStyle = CH_POST_D; ctx.fill(); rr(x0 - 70, top - 60, x1 - x0 + 140, 50, 14); ctx.fillStyle = CH_POST; ctx.fill();
  rr(x0 - 80, top - 96, x1 - x0 + 160, 44, 22); ctx.fillStyle = CH_SNOW_D; ctx.fill(); rr(x0 - 76, top - 104, x1 - x0 + 152, 38, 19); ctx.fillStyle = C.white; ctx.fill();
}

/** TIMETABLE BOARD (graphic prop on the shelter glass): ink frame, white face, slate header with "BUS", three rows of
 *  abstract times (dots + grey bars) and a status strip at the bottom that flips (delayed 0..1, flips edge-on at 0.5) from a
 *  green bar to a red "DELAYED" strip. ~320x430 px at s = 1, origin = centre. sc = pop-in */
export function chBoard(x, y, s = 1, { delayed = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-160, -215, 320, 430, 26); ctx.fillStyle = C.ink; ctx.fill(); rr(-146, -201, 292, 402, 16); ctx.fillStyle = C.white; ctx.fill();
  rr(-146, -201, 292, 84, [16, 16, 0, 0]); ctx.fillStyle = CH_POST; ctx.fill();
  ctx.font = '900 54px Inter'; ctx.letterSpacing = '6px'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.white; ctx.fillText('BUS', 0, -157); ctx.letterSpacing = '0px';
  for (let r = 0; r < 3; r++) { const ry = -76 + r * 62; circle(-112, ry, 13, C.yellow); line([[-80, ry], [-10, ry]], C.gumEdge, 16); line([[30, ry], [110, ry]], C.gumEdge, 16); }
  const d = clamp(delayed), k = Math.abs(Math.cos(Math.PI * d));
  ctx.save(); ctx.translate(0, 140); ctx.scale(1, Math.max(0.02, k));
  if (d < 0.5) { rr(-128, -40, 256, 80, 14); ctx.fillStyle = C.leaf; ctx.fill(); line([[-90, 0], [90, 0]], C.white, 16); }
  else { rr(-136, -44, 272, 88, 14); ctx.fillStyle = C.red; ctx.fill(); ctx.font = '900 46px Inter'; ctx.letterSpacing = '2px'; ctx.fillStyle = C.white; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('DELAYED', 0, 3); ctx.letterSpacing = '0px'; }
  ctx.restore();
  ctx.restore();
}

/** bus-stop BENCH (front view): wooden seat (two slats, darker lower edge) from x0 to x1 with its top at y seat, two dark
 *  metal legs down to seat + 150 s */
export function chBench(x0, x1, seat, s = 1) {
  for (const lx of [x0 + 60 * s, x1 - 60 * s]) { ctx.fillStyle = CH_POST_D; ctx.fillRect(lx - 14 * s, seat, 28 * s, 150 * s); }
  rr(x0, seat, x1 - x0, 34 * s, 10 * s); ctx.fillStyle = CH_WOOD_D; ctx.fill(); rr(x0, seat, x1 - x0, 24 * s, 10 * s); ctx.fillStyle = CH_WOOD; ctx.fill();
  rr(x0 + 10 * s, seat - 70 * s, x1 - x0 - 20 * s, 30 * s, 10 * s); ctx.fillStyle = CH_WOOD_D; ctx.fill(); rr(x0 + 10 * s, seat - 70 * s, x1 - x0 - 20 * s, 22 * s, 10 * s); ctx.fillStyle = CH_WOOD; ctx.fill();
  rr(x0, seat - 8 * s, x1 - x0, 10 * s, 5 * s); ctx.fillStyle = C.white; ctx.fill();   // a line of snow on the seat
}

/** head-local chattering teeth (used by chHero): dark open mouth, upper + lower white tooth rows; the lower row bounces
 *  (gap 0..1); clack ticks flash at the corners while the rows meet */
function chTeeth(gap, a = 1) {
  const g = 4 + 18 * clamp(gap);
  ell(0, 74 + g / 2, 44, 18 + g / 2, C.mouth);
  rr(-38, 56, 76, 20, 7); ctx.fillStyle = C.white; ctx.fill();
  rr(-34, 76 + g, 68, 18, 7); ctx.fillStyle = C.white; ctx.fill();
  for (const tx of [-19, 0, 19]) { line([[tx, 59], [tx, 73]], C.gumEdge, 4); line([[tx, 79 + g], [tx, 91 + g]], C.gumEdge, 4); }
  if (gap < 0.3 && a > 0) { ctx.save(); ctx.globalAlpha = a; for (const sd of [-1, 1]) for (const [dx, dy] of [[62, 56], [70, 78], [62, 100]]) line([[sd * dx, dy], [sd * (dx + 22), dy + (dy - 78) * 0.6]], C.ink, 7); ctx.restore(); }
}

/** the CHATTERING hero: man() (hands tucked in the armpits, arms hugging) with a mustard scarf, rosy nose and chattering
 *  teeth. o = man() options plus: shiver 0..1 (body jitter), chatter 0..1 (teeth bounce; the clack ticks show), t = film
 *  time, scarf (default true). Returns { mouth, head, cheek (screen-right jaw muscle), jaw (screen-left jaw angle), brain, chin } in canvas px */
export function chHero(o) {
  const s = o.s || 1, t = o.t || 0, sh = clamp(o.shiver ?? 1), ch = clamp(o.chatter ?? 1);
  const jx = sh * (Math.sin(t * 47) * 3.2 + Math.sin(t * 29) * 1.6) * s;
  const x = o.x + jx, y = o.y;
  man({ arm: WH_HUG, armL: WH_HUG, stuffy: 0.8, eyes: 'n', brow: 0.5, ...o, x, y, mouth: 'none' });
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  if (o.scarf !== false) {
    rr(-92, -228, 184, 58, 29); ctx.fillStyle = CH_SCARF_D; ctx.fill(); rr(-88, -232, 176, 48, 24); ctx.fillStyle = CH_SCARF; ctx.fill();
    for (const sx of [-50, 0, 50]) line([[sx, -226], [sx, -190]], CH_SCARF_D, 8);
    rr(36, -196, 50, 90, 14); ctx.fillStyle = CH_SCARF_D; ctx.fill(); rr(36, -196, 40, 84, 14); ctx.fillStyle = CH_SCARF; ctx.fill();
    for (const fx of [44, 58, 72]) line([[fx, -122], [fx, -104]], CH_SCARF_D, 6);
  }
  ctx.translate(0, -350);
  const gap = ch * (0.5 + 0.5 * Math.sin(t * 38));
  chTeeth(gap, ch);
  ctx.restore();
  const P = (px, py) => [x + px * s, y + py * s];
  return { mouth: P(0, -276), head: P(0, -350), cheek: P(78, -282), jaw: P(-84, -262), brain: P(-10, -420), chin: P(0, -226) };
}

/** X-RAY JAW WINDOW (lens, x-ray navy): side view of the jaw facing right: cyan cheekbone + upper jaw with 5 teeth, the
 *  lower jaw (mandible) hinged at the ear joint with its 5 teeth, bouncing open and shut with chatter 0..1; the big chewing
 *  muscle (masseter, pink spindle with stripes) from the cheekbone down to the jaw angle. fire 0..1 = the muscle bunches and
 *  flickers with yellow spark ticks (also auto-twitches on t with chatter). r = lens radius, sc = pop-in, t = film time.
 *  Returns the muscle centre [x, y] (canvas px) */
export function chJawWindow(x, y, r, { chatter = 1, fire = 0, sc = 1, t = 0 } = {}) {
  const k = r / 300, ch = clamp(chatter), open = ch * (0.5 + 0.5 * Math.sin(t * 38)), MC = [-70, 10];
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    // skull: cheekbone, eye socket rim, upper jaw + teeth
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 14; ctx.globalAlpha = 0.9;
    ctx.beginPath(); ctx.moveTo(-230, -150); ctx.quadraticCurveTo(-40, -190, 150, -150); ctx.stroke();
    ctx.beginPath(); ctx.arc(110, -250, 90, 0.2 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-20, -130); ctx.quadraticCurveTo(80, -70, 250, -60); ctx.stroke();
    ctx.globalAlpha = 1;
    for (let i = 0; i < 5; i++) { const tx = 40 + i * 44; rr(tx - 17, -62, 34, 50, 10); ctx.fillStyle = C.cyan; ctx.fill(); rr(tx - 11, -56, 22, 30, 7); ctx.fillStyle = '#BFF2FA'; ctx.fill(); }
    // lower jaw hinged at the joint J
    const J = [-200, -120], ang = -0.16 * open;
    ctx.save(); ctx.translate(J[0], J[1]); ctx.rotate(-ang); ctx.translate(-J[0], -J[1]);
    ctx.strokeStyle = C.cyan; ctx.lineWidth = 16;
    ctx.beginPath(); ctx.moveTo(J[0], J[1]); ctx.lineTo(-215, 120); ctx.quadraticCurveTo(-205, 175, -140, 170); ctx.lineTo(220, 150); ctx.quadraticCurveTo(260, 120, 250, 40); ctx.stroke();
    ctx.lineWidth = 10; ctx.beginPath(); ctx.moveTo(-170, 120); ctx.quadraticCurveTo(-100, 40, 20, 26); ctx.lineTo(240, 30); ctx.stroke();
    circle(J[0], J[1], 22, C.cyan);
    for (let i = 0; i < 5; i++) { const tx = 40 + i * 44; rr(tx - 17, -6, 34, 46, 10); ctx.fillStyle = C.cyan; ctx.fill(); rr(tx - 11, 0, 22, 28, 7); ctx.fillStyle = '#BFF2FA'; ctx.fill(); }
    ctx.restore();
    // masseter (drawn over the bones, lateral)
    const fr = clamp(fire), tw = ch * Math.max(0, Math.sin(t * 38)) * 0.5, f2 = Math.max(fr, tw);
    const jit = f2 > 0.3 ? Math.sin(t * 61) * 4 * f2 : 0;
    ctx.save(); ctx.translate(MC[0] + jit, MC[1]); ctx.rotate(-0.32);
    const L = 150 - 16 * f2, Wm = 60 + 22 * f2;
    ell(0, 0, Wm + 10, L + 10, MUSCLE_D); ell(0, 0, Wm, L, C.pink);
    ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, Wm, L, 0, 0, TAU); ctx.clip();
    for (let yy = -L; yy < L; yy += 26 - 6 * f2) line([[-Wm, yy], [Wm, yy + 18]], MUSCLE_D, 6);
    ctx.restore();
    ell(-Wm * 0.35, -L * 0.45, Wm * 0.25, L * 0.22, C.pinkLight);
    ctx.restore();
    if (f2 > 0.25) { ctx.save(); ctx.globalAlpha = clamp((f2 - 0.25) * 2);
      for (let i = 0; i < 6; i++) { const an = i * TAU / 6 + 0.4, ph = (Math.sin(t * 23 + i * 2) + 1) / 2, r0 = 150 + ph * 14;
        const px = MC[0] + Math.cos(an) * r0 * 0.75, py = MC[1] + Math.sin(an) * r0;
        line([[px - 12, py - 14], [px + 4, py], [px - 6, py + 4], [px + 12, py + 16]], C.yellow, 9); }
      ctx.restore(); }
    ctx.restore();
  }, C.xnavy);
  return [x + (MC[0] * k) * sc, y + (MC[1] * k) * sc];
}

/** SKIN VESSEL LENS (cross-section, side view): cold pale-blue air on top with drifting snowflakes, the skin band, the
 *  dermis below and one red vessel running across it carrying red cells. squeeze 0..1 narrows the vessel (inward ink arrows
 *  while it squeezes) and fades the orange heat squiggles leaving the skin surface (heat kept in). r = lens radius,
 *  sc = pop-in, t = film time */
export function chSkinLens(x, y, r, { squeeze = 0, sc = 1, t = 0 } = {}) {
  const k = r / 300, sq = clamp(squeeze);
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    ctx.fillStyle = CH_AIR; ctx.fillRect(-320, -320, 640, 640);
    for (let i = 0; i < 5; i++) { const u = (t * 0.25 + i / 5) % 1; snowflake(-260 + u * 520, -250 + rnd(i + 3) * 80, 20, C.white, 6, t + i); }
    const sY = (px) => -110 + Math.sin(px * 0.02) * 6;
    ctx.beginPath(); ctx.moveTo(-320, 320); for (let px = -320; px <= 320; px += 16) ctx.lineTo(px, sY(px)); ctx.lineTo(320, 320); ctx.closePath(); ctx.fillStyle = C.skinShade; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-320, 320); for (let px = -320; px <= 320; px += 16) ctx.lineTo(px, sY(px) + 14); ctx.lineTo(320, 320); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
    ctx.fillStyle = CH_DERM; ctx.fillRect(-320, -40, 640, 400);
    // heat squiggles leaving the surface (fade as the vessel squeezes)
    const ha = 1 - sq;
    if (ha > 0.02) for (let i = 0; i < 4; i++) { const u = (t * 0.8 + i / 4) % 1, hx = -210 + i * 140, hy = -130 - u * 120;
      ctx.save(); ctx.globalAlpha = ha * Math.sin(Math.PI * u); ctx.beginPath(); for (let j = 0; j <= 8; j++) { const py = hy - j * 9, px = hx + Math.sin(j * 1.1 + t * 7 + i) * 12; j ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
      ctx.strokeStyle = CH_ORANGE_D; ctx.lineWidth = 18; ctx.stroke(); ctx.strokeStyle = CH_ORANGE; ctx.lineWidth = 10; ctx.stroke(); ctx.restore(); }
    // vessel
    const vy = 90, w = lerp(96, 34, sq) * (1 + 0.04 * Math.sin(t * 7) * (1 - sq));
    const P = []; for (let px = -330; px <= 330; px += 30) P.push([px, vy + Math.sin(px * 0.01 + 0.6) * 16]);
    line(P, '#8E1E2C', w + 14); line(P, C.red, w); line(P.map(([a, b]) => [a, b - w * 0.24]), '#E85A68', Math.max(4, w * 0.2));
    const nC = 5; for (let i = 0; i < nC; i++) { const u = (t * lerp(0.3, 0.12, sq) + i / nC) % 1, px = lerp(-330, 330, u), py = vy + Math.sin(px * 0.01 + 0.6) * 16;
      ctx.save(); ctx.translate(px, py); ell(0, 0, w * 0.32 + 4, w * 0.24 + 3, '#8E1E2C'); ell(0, 0, w * 0.32, w * 0.24, '#E85A68'); ctx.restore(); }
    // squeeze arrows
    if (sq > 0.05 && sq < 0.98) { ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * sq) * 1.4 > 1 ? 1 : Math.sin(Math.PI * sq) * 1.4;
      for (const ax of [-150, 150]) for (const sd of [-1, 1]) { const ay = vy + sd * (w / 2 + 60); line([[ax, ay + sd * 40], [ax, ay]], C.ink, 14);
        ctx.beginPath(); ctx.moveTo(ax - 22, ay + sd * 4); ctx.lineTo(ax + 22, ay + sd * 4); ctx.lineTo(ax, ay - sd * 24); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); }
      ctx.restore(); }
    ctx.restore();
  }, CH_AIR);
}

/** FROST creeping in from all four frame edges (screen px): jagged white ice bands with a pale-blue inner edge, depth
 *  p 0..1 (0 = none, 1 = ~190 px), little snowflake glyphs in the corners. t = film time (slight shimmer) */
export function chFrost(p, t = 0) {
  const q = clamp(p); if (q <= 0) return;
  const D = 190 * q;
  const band = (len, depth) => {   // along x from -60 to len + 60, frost hanging down from y 0
    ctx.beginPath(); ctx.moveTo(-200, -200); ctx.lineTo(-200, depth);
    for (let i = 0, x = -60; x <= len + 60; i++, x += 46) { const d = depth * (0.55 + 0.45 * rnd(i + 5)) + (i % 2 ? depth * 0.35 : 0); ctx.lineTo(x, d); }
    ctx.lineTo(len + 200, depth); ctx.lineTo(len + 200, -200); ctx.closePath();
  };
  const E = [[0, 0, 0, W], [W, H, Math.PI, W], [0, H, -Math.PI / 2, H], [W, 0, Math.PI / 2, H]];
  for (const pass of [0, 1]) for (const [ex, ey, rot, len] of E) {
    ctx.save(); ctx.translate(ex, ey); ctx.rotate(rot);
    band(len, pass ? D * 0.8 : D); ctx.fillStyle = pass ? C.white : CH_SNOW_D; ctx.fill();
    ctx.restore();
  }
  ctx.save(); ctx.globalAlpha = clamp(q * 1.5);
  for (const [cx, cy] of [[70, 70], [W - 70, 70], [70, H - 70], [W - 70, H - 70]]) snowflake(cx, cy, 44 * q, CH_SNOW_D, 10, t * 0.3);
  ctx.restore();
}

/** a flat MUSCLE spindle (graphic, for the x-ray hero): pink spindle with a darker rim and diagonal stripes, length len,
 *  width w, rotated rot, centred at (x, y). fire 0..1 = it bunches (shorter, fatter), jitters and gets a yellow rim with
 *  spark ticks. t = film time */
export function chMuscle(x, y, len, w, rot = 0, { fire = 0, t = 0 } = {}) {
  const f = clamp(fire), j = f > 0.2 ? Math.sin(t * 57 + x) * 4 * f : 0;
  const L = len / 2 * (1 - 0.12 * f), R = w / 2 * (1 + 0.3 * f);
  ctx.save(); ctx.translate(x + j, y); ctx.rotate(rot);
  if (f > 0.15) ell(0, 0, R + 16, L + 16, C.yellow);
  ell(0, 0, R + 7, L + 7, MUSCLE_D); ell(0, 0, R, L, C.pink);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, 0, R, L, 0, 0, TAU); ctx.clip();
  for (let yy = -L; yy < L; yy += 18) line([[-R, yy], [R, yy + 12]], MUSCLE_D, 4);
  ctx.restore();
  ell(-R * 0.35, -L * 0.4, R * 0.25, L * 0.2, C.pinkLight);
  if (f > 0.15) { ctx.save(); ctx.globalAlpha = f; for (const sd of [-1, 1]) for (const k of [-0.4, 0.4]) { const px = sd * (R + 30), py = k * L;
    line([[px, py - 12], [px + sd * 10, py], [px - sd * 2, py + 2], [px + sd * 14, py + 14]], C.yellow, 7); } ctx.restore(); }
  ctx.restore();
}

/** HEAT METER (graphic): an upright gauge, ink frame, white tube, orange fill rising to `level` (1..5 = 1X..5X, fractional
 *  ok), tick marks with "1X".."5X" labels on the left, a flame on top that grows with the level. ~200x760 px at s = 1,
 *  origin = centre. hi = index (1..5) of a mark to ring yellow (0 = none). Returns the fill top y (canvas px) */
export function chHeatMeter(x, y, s = 1, { level = 1, t = 0, sc = 1, hi = 0 } = {}) {
  const H0 = 300, lv = clamp((level - 0) / 5);
  if (sc <= 0) return y;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-56, -H0 - 20, 112, 2 * H0 + 40, 56); ctx.fillStyle = C.ink; ctx.fill(); rr(-42, -H0 - 6, 84, 2 * H0 + 12, 42); ctx.fillStyle = C.white; ctx.fill();
  const fy = H0 - lv * 2 * H0;
  ctx.save(); rr(-42, -H0 - 6, 84, 2 * H0 + 12, 42); ctx.clip();
  ctx.fillStyle = CH_ORANGE_D; ctx.fillRect(-42, fy, 84, H0 * 2 + 20); ctx.fillStyle = CH_ORANGE; ctx.fillRect(-42, fy, 60, H0 * 2 + 20);
  ctx.fillStyle = C.yellow; ctx.fillRect(-42, fy, 84, 10);
  ctx.restore();
  ctx.font = '900 44px Inter'; ctx.textAlign = 'right'; ctx.textBaseline = 'middle';
  for (let i = 1; i <= 5; i++) { const my = H0 - (i / 5) * 2 * H0; line([[-56, my], [-80, my]], C.ink, 8);
    if (hi === i) { rr(-200, my - 32, 108, 64, 32); ctx.fillStyle = C.yellow; ctx.fill(); }
    ctx.fillStyle = hi === i ? C.ink : C.white; ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round';
    if (hi !== i) ctx.strokeText(i + 'X', -96, my + 2); ctx.fillText(i + 'X', -96, my + 2); }
  // flame on top
  const fl = 0.35 + 0.65 * lv, wob = Math.sin(t * 14) * 6 * fl;
  ctx.save(); ctx.translate(0, -H0 - 26);
  const flame = (kk, col) => { ctx.beginPath(); ctx.moveTo(-50 * kk * fl, 0); ctx.quadraticCurveTo(-58 * kk * fl, -70 * kk * fl, wob, -130 * kk * fl); ctx.quadraticCurveTo(58 * kk * fl, -70 * kk * fl, 50 * kk * fl, 0); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); };
  flame(1.12, C.ink); flame(1, C.red); flame(0.6, C.yellow);
  ctx.restore();
  ctx.restore();
  return y + fy * s * sc;
}

/** the HYPOTHALAMUS spot (graphic): a small almond (yellow, darker rim, ink edge) with a tiny dial needle on it; glow 0..1 =
 *  pulsing flat yellow rings round it. ~70x50 px at s = 1. t = film time */
export function chHypo(x, y, s = 1, { glow = 0, t = 0, level = 0.3 } = {}) {
  const g = clamp(glow);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (g > 0) for (let i = 0; i < 2; i++) { const u = (t * 1.2 + i / 2) % 1; ctx.save(); ctx.globalAlpha = g * (1 - u); ctx.beginPath(); ctx.ellipse(0, 0, 44 + 46 * u, 32 + 34 * u, 0, 0, TAU); ctx.lineWidth = 8; ctx.strokeStyle = C.yellow; ctx.stroke(); ctx.restore(); }
  ell(0, 0, 44, 32, C.ink); ell(0, 0, 37, 25, CH_HYPO_D); ell(-3, -3, 32, 20, C.yellow);
  const an = lerp(Math.PI * 1.15, Math.PI * 1.85, clamp(level));
  line([[0, 8], [Math.cos(an) * 22, 8 + Math.sin(an) * 22]], C.ink, 6); circle(0, 8, 6, C.ink);
  ctx.restore();
}

/** BRAIN INSET (small lens, x-ray navy): the pink brain() with the hypothalamus spot glowing on its underside (the
 *  "thermostat" inside the head). r = lens radius, glow 0..1, sc = pop-in, t = film time */
export function chBrainInset(x, y, r, { glow = 0.6, sc = 1, t = 0, level = 0.3 } = {}) {
  const k = r / 300;
  lens(x, y, r, sc, () => {
    ctx.save(); ctx.scale(k, k);
    brain(0, -10, 0.86, { t });
    chHypo(-6, 92, 1.5, { glow, t, level });
    ctx.restore();
  }, C.xnavy);
}

/** chat AVATAR of the always-freezing friend: round sky-blue disc, a face peeking out between a red beanie and three
 *  stacked scarves (mustard, red, blue), worried eyes. r = disc radius. Ink ring */
export function chScarfAvatar(x, y, r) {
  const k = r / 100;
  ctx.save(); ctx.translate(x, y);
  circle(0, 0, r + 8, C.ink);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip(); ctx.scale(k, k);
  ctx.fillStyle = C.sky; ctx.fillRect(-110, -110, 220, 220);
  ell(0, 120, 110, 70, C.pants);
  ell(0, -4, 58, 62, C.skin);
  ell(0, -46, 66, 44, C.red); rr(-70, -40, 140, 22, 10); ctx.fillStyle = '#A81E2D'; ctx.fill(); circle(0, -92, 16, C.white);
  for (const sd of [-1, 1]) { ell(sd * 20, -6, 7, 9, C.ink); circle(sd * 20 + 2, -9, 2.6, C.white); line([[sd * 8, -22], [sd * 30, -18]], C.ink, 5); }
  const sc3 = [[CH_SCARF, CH_SCARF_D, 22], [C.red, '#A81E2D', 50], [C.shirt, C.shirtShade, 78]];
  for (const [c1, c2, yy] of sc3) { rr(-84, yy - 16, 168, 34, 17); ctx.fillStyle = c2; ctx.fill(); rr(-84, yy - 16, 168, 26, 13); ctx.fillStyle = c1; ctx.fill(); }
  ctx.restore();
  ctx.restore();
}

/** cute BLOOD DROP (graphic): red teardrop (tip up), darker rim, white glint, dot eyes + small smile. Origin = the round
 *  body's centre (bottom at y + 70 s). squash 0..1 flattens it onto its bottom (landing); sc = pop-in */
export function chBloodDrop(x, y, s = 1, { sc = 1, squash = 0, face = true, rot = 0 } = {}) {
  if (sc <= 0) return;
  const q = clamp(squash);
  ctx.save(); ctx.translate(x, y + 70 * s); ctx.rotate(rot); ctx.scale(s * sc * (1 + 0.32 * q), s * sc * (1 - 0.3 * q)); ctx.translate(0, -70);
  const shape = (g) => { ctx.beginPath(); ctx.moveTo(0, -150 - g); ctx.bezierCurveTo(30 + g, -90, 70 + g, -40, 70 + g, 4); ctx.arc(0, 4, 70 + g, 0, Math.PI); ctx.bezierCurveTo(-70 - g, -40, -30 - g, -90, 0, -150 - g); ctx.closePath(); };
  shape(10); ctx.fillStyle = C.ink; ctx.fill(); shape(0); ctx.fillStyle = CH_BLOOD_D; ctx.fill();
  ctx.save(); shape(0); ctx.clip(); ell(-10, -6, 70, 74, C.red); ctx.restore();
  ell(-30, -40, 14, 26, CH_BLOOD_HI, 0.35);
  if (face) { for (const sd of [-1, 1]) { ell(sd * 22, 6, 8, 11, C.ink); circle(sd * 22 + 3, 2, 3, C.white); }
    ctx.beginPath(); ctx.moveTo(-14, 30); ctx.quadraticCurveTo(0, 42, 14, 30); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
}

/** blood-type TAG (graphic): white tag with an ink rim, a punched hole on the left, big red letters ("A", "B", "AB", "O").
 *  glow 0..1 = a yellow rim round it. size = text px. sc = pop-in. Origin = centre */
export function chTypeTag(text, x, y, size = 60, { sc = 1, glow = 0, rot = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2px';
  const tw = ctx.measureText(text).width, w = tw + size * 1.5, h = size * 1.45;
  if (glow > 0) { ctx.save(); ctx.globalAlpha = clamp(glow); rr(-w / 2 - 18, -h / 2 - 18, w + 36, h + 36, 26); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore(); }
  rr(-w / 2 - 7, -h / 2 - 7, w + 14, h + 14, 20); ctx.fillStyle = C.ink; ctx.fill();
  rr(-w / 2, -h / 2, w, h, 14); ctx.fillStyle = C.white; ctx.fill();
  circle(-w / 2 + size * 0.38, 0, size * 0.13, C.ink);
  ctx.fillStyle = C.red; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, size * 0.2, size * 0.05);
  ctx.letterSpacing = '0px'; ctx.restore();
}

/** next-topic badge (blood types): white disc, ink ring, the blood drop with a small "O" tag. sc = pop-in */
export function chBloodBadge(x, y, s = 1, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  chBloodDrop(-14, 10, 0.8, { face: true });
  chTypeTag('O', 74, 62, 44, { rot: 0.12 });
  ctx.restore();
}
// ═════════════════════════ END CHATTERING TEETH SET ═════════════════════════

// ═════════════════════════ BLOOD TYPE SET (2026-12-13-body-3 "what does your blood type actually mean?", prefix bg) ═════════════════════════
// Fingertip macro (mirrored pcFinger, pad up) with a prick dot, a tiny cartoon blood bead and an optional wood splinter
// (slides in / is pushed back out); red blood cells with cute faces wearing name-tag stickers (A blue, B green, + yellow,
// dashed empty slots); a cyan-ringed plasma lens of tagged cells; the yellow plasma river; Y-shaped antibody guards; a clinic
// form with an empty BLOOD TYPE box + pen; a blood bag; a police-lineup wall; a small air-ambulance helicopter; a splinter
// + splinter next badge; a chat phone with a blood-bead video card; a cell "pop" puff (schematic fragments, no gore).
const BG_PLASMA = '#F6E3A1', BG_PLASMA_D = '#EBCF79', BG_PLASMA_L = '#FBF0C8', BG_RBC_D = '#A81E2D', BG_WALL = '#E9E4D8',
  BG_GUARD = '#1F2A44', BG_GUARD_L = '#33405A', BG_TAGCOL = { A: '#3A7BD5', B: '#5BAE6A', '+': '#FFD43B' };
const bgEob = (t) => { const c1 = 1.70158, c3 = c1 + 1; t = clamp(t); return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };

/** fingertip macro, seen from the PAD side (palm up, no nail): the tip points up-left and the finger runs off down-right
 *  along ang (rad, e.g. 0.38). Tip cap centre (x, y), radius 105*s. Abstract fingerprint loops on the pad, flat shade along
 *  the lower edge, knuckle creases. o = { bead (local radius px of a tiny blood bead sitting on the top edge near the tip,
 *  0 = none), prick 0..1 (tiny dark prick dot), splinter: null | { k 0..1 (how far it has slid in), out 0..1 (pushed back
 *  out, then flips away upward and fades out by out 0.8), len = local length (default 130), at = local x of the entry point on the top edge (default 300) }, push 0..1
 *  (white skin-push arrows beside the splinter), t, len }. Local frame: +x toward the knuckle, -y = the top (pad) edge.
 *  Returns { bead: [x, y, r] (screen) | null, map(lx, ly) → screen point } */
export function bgFinger(x, y, s, ang, { bead = 0, prick = 0, splinter = null, push = 0, t = 0, len = 1400 } = {}) {
  const R = 105, ca = Math.cos(ang), sa = Math.sin(ang);
  const map = (lx, ly) => [x + (lx * ca - ly * sa) * s, y + (lx * sa + ly * ca) * s];
  const local = () => { ctx.translate(x, y); ctx.rotate(ang); ctx.scale(s, s); };
  ctx.save(); local();
  pcFingerPath(R, len); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); pcFingerPath(R, len); ctx.clip();
  ctx.fillStyle = C.skinShade; ctx.fillRect(-R - 10, R * 0.58, len + 20, R);
  ell(-R * 0.1, R * 0.7, R * 0.85, R * 0.26, C.skinShade);
  ctx.globalAlpha = 0.6; ctx.lineCap = 'round';
  for (let k = 0; k < 4; k++) { ctx.beginPath(); ctx.ellipse(R * 0.25, -R * 0.08, 26 + k * 20, 18 + k * 15, -0.15, Math.PI * 0.15, Math.PI * 1.85); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.globalAlpha = 1;
  rr(R * 0.4, -R * 0.86, 260, 14, 7); ctx.fillStyle = '#F0C9AE'; ctx.fill();
  ctx.restore();
  for (const kx of [430, 460]) { ctx.beginPath(); ctx.moveTo(kx, -R * 0.95); ctx.quadraticCurveTo(kx + 16, -R * 0.4, kx, R * 0.2); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
  ctx.restore();
  const PX = 40;   // prick / bead spot (local x on the top edge)
  if (prick > 0) { ctx.save(); local(); ctx.globalAlpha = clamp(prick); circle(PX, -R + 3, 6, BG_RBC_D); ctx.restore(); }
  if (splinter) {
    const at = splinter.at ?? 300, k = clamp(splinter.k ?? 1), out = clamp(splinter.out ?? 0), Ls = splinter.len ?? 130;
    const d = [-0.8, 0.6], depth = Ls * 0.5 * k * (1 - Math.min(1, out * 1.6));
    const fx = at + d[0] * depth, fy = -R + d[1] * depth;                    // front (sharp) end
    const fly = clamp((out - 0.55) / 0.45), lift = 60 * Math.min(1, out * 1.8) + 520 * fly * fly;
    const a = 1 - clamp((out - 0.65) / 0.15);
    ctx.save(); local();
    const sliv = () => { ctx.save(); ctx.translate(fx - 600 * fly * fly, fy - lift); ctx.rotate(Math.atan2(d[1], d[0]) + Math.PI - fly * 1.6); bgSplinterShape(Ls); ctx.restore(); };
    if (a > 0) {
      ctx.globalAlpha = a;
      ctx.save(); pcFingerPath(R, len); ctx.clip(); ctx.globalAlpha = 0.4 * a; sliv(); ctx.restore();       // under the skin: faint
      ctx.save(); ctx.beginPath(); ctx.rect(-3000, -3000, 6000, 6000); ctx.moveTo(0, R); ctx.arc(0, 0, R, Math.PI / 2, Math.PI * 1.5); ctx.lineTo(len, -R * 1.08); ctx.lineTo(len, R * 1.08); ctx.closePath(); ctx.clip('evenodd'); sliv(); ctx.restore();   // outside: solid
    }
    if (push > 0) {
      ctx.globalAlpha = clamp(push); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      for (const dx of [-80, 80]) { const ax = at + dx - 60; line([[ax, -R + 70], [ax, -R + 14]], C.white, 12); ctx.beginPath(); ctx.moveTo(ax - 16, -R + 34); ctx.lineTo(ax, -R + 12); ctx.lineTo(ax + 16, -R + 34); ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.stroke(); }
    }
    ctx.restore();
  }
  let out = null;
  if (bead > 0) {
    const r = bead * s, base = map(PX, -R + 4), nx = sa, ny = -ca;   // top-edge normal on screen
    const bx = base[0] + nx * r * 0.78, by = base[1] + ny * r * 0.78;
    ctx.save(); ctx.translate(bx, by); ctx.rotate(ang);
    ell(0, 0, r * 1.06, r * 1.02, BG_RBC_D); ell(0, 0, r, r * 0.96, C.red);
    ell(-r * 0.05, r * 0.55, r * 0.7, r * 0.3, BG_RBC_D + '66');
    ctx.restore();
    ell(bx - r * 0.38, by - r * 0.4, r * 0.24, r * 0.15, C.white + 'CC', -0.6); circle(bx + r * 0.3, by - r * 0.52, r * 0.07, C.white + 'AA');
    out = [bx, by, r];
  }
  return { bead: out, map };
}

/** the wood sliver itself (local, along +x from the sharp end at 0 to the blunt end at Ls) */
function bgSplinterShape(Ls = 190) {
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Ls * 0.25, -8); ctx.lineTo(Ls, -12); ctx.lineTo(Ls + 6, 0); ctx.lineTo(Ls, 13); ctx.lineTo(Ls * 0.3, 8); ctx.closePath();
  ctx.lineJoin = 'round'; ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = BR_WOOD; ctx.fill();
  line([[Ls * 0.3, 2], [Ls * 0.95, 3]], BR_WOOD_D, 4); line([[Ls * 0.45, -5], [Ls * 0.9, -7]], BR_WOOD_L, 3);
}

/** standalone splinter (graphic), sharp end at (x, y) pointing along rot + PI (rot 0 = body to the right). ~200 px at s = 1 */
export function bgSplinter(x, y, s = 1, rot = 0, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); bgSplinterShape(190); ctx.restore();
}

/** name-tag sticker (graphic): ink rim, white card, coloured top band (A blue, B green, + yellow, else ink) and the letter.
 *  ~94x110 px at s = 1, origin = centre. dashed = an EMPTY slot (dashed ink outline only, no card) */
export function bgTag(text, x, y, s = 1, { rot = 0, sc = 1, dashed = false, a = 1 } = {}) {
  if (sc <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  if (dashed) {
    rr(-42, -50, 84, 100, 14); ctx.setLineDash([14, 10]); ctx.lineWidth = 7; ctx.strokeStyle = C.ink + 'AA'; ctx.stroke(); ctx.setLineDash([]);
    ctx.restore(); return;
  }
  rr(-47, -55, 94, 110, 18); ctx.fillStyle = C.ink; ctx.fill();
  rr(-41, -49, 82, 98, 13); ctx.fillStyle = C.white; ctx.fill();
  rr(-41, -49, 82, 28, [13, 13, 0, 0]); ctx.fillStyle = BG_TAGCOL[text] || C.ink; ctx.fill();
  circle(0, -35, 5, C.white);
  ctx.font = `900 ${text.length > 1 ? 40 : 58}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink;
  ctx.fillText(text, 0, 16);
  ctx.restore();
}

/** a red blood cell with a cute face (flat disc, darker rim, dimple) wearing name tags on its top edge.
 *  o = { tags: ['A', 'B'] (slots 0, 1), rh: '+' (slot 2) | null, empty: [slot indexes drawn as dashed empty tags],
 *  tagSc: [sc0, sc1, sc2] pop-ins, face: 'n' | 'wide' | 'worry' | 'smug' | 'happy' | null, look -1..1, rot, sc, t }.
 *  The tags reach ~1.25 r above the centre. Returns { slot(i) → [x, y] screen centre of tag slot i } */
export function bgCell(x, y, r, { tags = [], rh = null, empty = [], tagSc = [1, 1, 1], face = 'n', look = 0, rot = 0, sc = 1, t = 0 } = {}) {
  const SL = [[-0.55, -0.74, -0.18], [0.1, -0.88, 0.04], [0.7, -0.58, 0.28]], ts = r / 160;
  const slot = (i) => { const [sx, sy] = SL[i]; const c = Math.cos(rot), s2 = Math.sin(rot); return [x + (sx * r * c - sy * r * s2) * sc, y + (sx * r * s2 + sy * r * c) * sc]; };
  if (sc <= 0) return { slot };
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sc, sc);
  ell(0, 0, r * 1.07, r * 0.95, BG_RBC_D); ell(0, 0, r, r * 0.88, C.red);
  ell(0, r * 0.08, r * 0.6, r * 0.46, '#C21F31');
  ell(-r * 0.5, -r * 0.46, r * 0.22, r * 0.09, C.white + '55', -0.5);
  if (face) {
    const lx = look * r * 0.06, ey = r * 0.02, ex = r * 0.22, er = r * 0.075;
    ctx.lineCap = 'round';
    if (face === 'smug') { for (const sd of [-1, 1]) { line([[sd * ex - er * 1.3 + lx, ey], [sd * ex + er * 1.3 + lx, ey]], C.ink, r * 0.05); } }
    else if (face === 'happy') { for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * ex + lx, ey + er * 0.6, er * 1.2, Math.PI * 1.15, Math.PI * 1.85); ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.05; ctx.stroke(); } }
    else for (const sd of [-1, 1]) {
      const big = face === 'wide' ? 1.5 : 1;
      if (face === 'wide') ell(sd * ex + lx, ey, er * 1.6, er * 1.8, C.white);
      ell(sd * ex + lx * 1.4, ey, er * big * 0.85, er * big, C.ink); circle(sd * ex + lx * 1.4 + er * 0.3, ey - er * 0.35, er * 0.32, C.white);
    }
    if (face === 'worry') for (const sd of [-1, 1]) line([[sd * ex - sd * er * 1.4, ey - er * 2.6], [sd * ex + sd * er * 1.2, ey - er * 1.9]], C.ink, r * 0.04);
    ctx.strokeStyle = C.ink; ctx.lineWidth = r * 0.045;
    const my = r * 0.24;
    if (face === 'wide') { ell(lx, my + r * 0.02, r * 0.07, r * 0.09, C.mouth); }
    else if (face === 'worry') { ctx.beginPath(); ctx.moveTo(-r * 0.12 + lx, my + r * 0.03); ctx.quadraticCurveTo(-r * 0.04 + lx, my - r * 0.03, lx, my + r * 0.01); ctx.quadraticCurveTo(r * 0.06 + lx, my + r * 0.05, r * 0.12 + lx, my - r * 0.01); ctx.stroke(); }
    else if (face === 'smug') { ctx.beginPath(); ctx.moveTo(-r * 0.1 + lx, my); ctx.quadraticCurveTo(r * 0.05 + lx, my + r * 0.07, r * 0.15 + lx, my - r * 0.06); ctx.stroke(); }
    else { ctx.beginPath(); ctx.arc(lx, my - r * 0.06, r * 0.11, Math.PI * 0.2, Math.PI * 0.8); ctx.stroke(); }
  }
  ctx.restore();
  for (const i of empty) { const [sx, sy] = slot(i); bgTag('', sx, sy, ts * sc, { rot: rot + SL[i][2], dashed: true }); }
  tags.forEach((tg, i) => { const [sx, sy] = slot(i); bgTag(tg, sx, sy, ts * sc, { rot: rot + SL[i][2], sc: tagSc[i] ?? 1 }); });
  if (rh) { const [sx, sy] = slot(2); bgTag(rh, sx, sy, ts * sc, { rot: rot + SL[2][2], sc: tagSc[2] ?? 1 }); }
  return { slot };
}

/** cyan-ringed lens (inside view) of yellow plasma with four drifting tagged red cells: A, B, A+B and one BARE cell (the
 *  O-negative rewatch detail). r = radius px, t = scene clock (periodic drift), sc = pop-in, ring 0..1 = yellow flash ring */
export function bgLens(x, y, r, { t = 0, sc = 1, ring = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 22, C.ink); circle(0, 0, r + 12, C.cyan);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.clip();
  ctx.fillStyle = BG_PLASMA; ctx.fillRect(-r - 10, -r - 10, 2 * r + 20, 2 * r + 20);
  for (let i = 0; i < 5; i++) rr(-r + rnd(i + 3) * r * 1.4 + Math.sin(t * 0.9 + i) * 10, -r * 0.85 + i * r * 0.42, r * 0.5, 12, 6), (ctx.fillStyle = BG_PLASMA_L), ctx.fill();
  const P = [[-0.42, -0.3, ['A'], []], [0.42, -0.36, ['B'], []], [-0.36, 0.46, ['A', 'B'], []], [0.44, 0.44, [], [0, 1, 2]]];
  P.forEach(([px, py, tg, em], i) => bgCell(px * r + Math.sin(t * 1.3 + i * 1.7) * r * 0.03, py * r + Math.cos(t * 1.1 + i) * r * 0.03, r * 0.24, { tags: tg, empty: em, face: 'n', rot: Math.sin(t * 0.9 + i) * 0.08 }));
  ctx.restore();
  ctx.restore();
  if (ring > 0) hiRing(x, y, (r + 44) * sc, (r + 44) * sc, ring);
}

/** inside a vessel: the yellow PLASMA river (flat pale amber, lighter streaks flowing right) between pink vessel walls (top
 *  edge at `top`, bottom wall from `bot` down). t = scene clock, speed = streak speed */
export function bgPlasma(t, { top = 160, bot = 1150, speed = 1 } = {}) {
  fillAll(BG_PLASMA);
  for (let i = 0; i < 12; i++) {
    const w = 160 + rnd(i + 1) * 160, span = W + 600, x = ((rnd(i + 7) * span + t * 90 * speed * (0.6 + rnd(i + 3))) % span) - 300;
    rr(x, top + 40 + rnd(i + 11) * (bot - top - 80), w, 20, 10); ctx.fillStyle = i % 3 ? BG_PLASMA_L : BG_PLASMA_D; ctx.fill();
  }
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, -300, W + 600, top + 300); ctx.fillStyle = C.pink; ctx.fillRect(-300, -300, W + 600, top + 286);
  ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, bot, W + 600, H + 600); ctx.fillStyle = C.pink; ctx.fillRect(-300, bot + 14, W + 600, H + 600);
  for (let i = 0; i < 8; i++) { ell(((i * 167 + t * 20 * speed) % (W + 300)) - 150, top - 70 - (i % 2) * 40, 44, 16, C.pinkLight); ell(((i * 191 + 60 + t * 20 * speed) % (W + 300)) - 150, bot + 80 + (i % 2) * 50, 44, 16, C.pinkLight); }
}

/** Y-shaped antibody GUARD (graphic): navy Y with an ink rim, pincers at both arm tips (grab 0..1 closes them), a round face
 *  at the fork. mood 'n' | 'angry' | 'puzzled'. ~260x300 px at s = 1, origin = the fork (face centre); arms point up
 *  (rot turns it). look -1..1 moves the pupils. sc = pop-in */
export function bgGuard(x, y, s = 1, { rot = 0, grab = 0, mood = 'n', look = 0, lookY = 0, sc = 1, t = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const arms = [[[0, 0], [0, 150]], [[0, 0], [-82, -96]], [[0, 0], [82, -96]]];
  for (const P of arms) line(P, C.ink, 58);
  const op = 0.75 * (1 - clamp(grab)) + 0.12;
  for (const sd of [-1, 1]) {
    ctx.save(); ctx.translate(sd * 82, -96); ctx.rotate(sd * 0.7);
    for (const k of [-1, 1]) { const a = -Math.PI / 2 + k * op; line([[0, 0], [Math.cos(a) * 50, Math.sin(a) * 50]], C.ink, 30); }
    for (const k of [-1, 1]) { const a = -Math.PI / 2 + k * op; line([[0, 0], [Math.cos(a) * 50, Math.sin(a) * 50]], BG_GUARD, 16); }
    ctx.restore();
  }
  for (const P of arms) line(P, BG_GUARD, 40);
  line([[-10, 20], [-10, 140]], BG_GUARD_L, 9); line([[-14, -14], [-74, -84]], BG_GUARD_L, 9);
  circle(0, 0, 56, C.ink); circle(0, 0, 49, BG_GUARD); ell(-20, -26, 14, 7, C.white + '44', -0.5);
  const lx = look * 6, ly = lookY * 5;
  for (const sd of [-1, 1]) { ell(sd * 18, -2, 13, 15, C.white); circle(sd * 18 + lx, 0 + ly, 7, C.ink); }
  ctx.strokeStyle = C.white; ctx.lineWidth = 7;
  if (mood === 'angry') for (const sd of [-1, 1]) { ctx.beginPath(); ctx.moveTo(sd * 32, -26); ctx.lineTo(sd * 6, -16); ctx.stroke(); }
  if (mood === 'puzzled') { ctx.beginPath(); ctx.moveTo(-30, -26); ctx.lineTo(-6, -22); ctx.stroke(); ctx.beginPath(); ctx.arc(18, -24, 12, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke(); }
  if (mood === 'puzzled') { ell(2, 30, 7, 8, C.white); }
  else { ctx.beginPath(); ctx.moveTo(-12, 30 + (mood === 'angry' ? 4 : 0)); ctx.quadraticCurveTo(0, mood === 'angry' ? 22 : 36, 12, 30 + (mood === 'angry' ? 4 : 0)); ctx.stroke(); }
  ctx.restore();
}

/** clinic form on a clipboard (brown board, white sheet): grey abstract rows, "BLOOD TYPE" label + an empty ink box.
 *  q 0..1 = a big red "?" pops in the box. ~440x580 px at s = 1. Returns the box centre (screen) */
export function bgForm(x, y, s = 1, { q = 0, sc = 1, rot = 0 } = {}) {
  const box = [x + 0 * s * sc, y + 150 * s * sc];
  if (sc <= 0) return box;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sc, s * sc);
  rr(-220, -290, 440, 580, 30); ctx.fillStyle = BR_WOOD_D; ctx.fill(); rr(-220, -290, 432, 572, 30); ctx.fillStyle = BR_WOOD; ctx.fill();
  rr(-180, -232, 360, 486, 12); ctx.fillStyle = C.white; ctx.fill();
  rr(-80, -316, 160, 70, 18); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-80, -316, 160, 26, [18, 18, 0, 0]); ctx.fillStyle = C.gum; ctx.fill();
  for (let i = 0; i < 3; i++) { rr(-140, -180 + i * 62, 70, 16, 8); ctx.fillStyle = '#B9B2A6'; ctx.fill(); rr(-50, -172 + i * 62, 190, 6, 3); ctx.fillStyle = C.gumEdge; ctx.fill(); }
  ctx.font = '900 44px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.letterSpacing = '1px';
  ctx.fillText('BLOOD TYPE', 0, 44); ctx.letterSpacing = '0px';
  rr(-120, 90, 240, 120, 16); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke();
  if (q > 0) { ctx.save(); ctx.translate(0, 152); ctx.scale(bgEob(q), bgEob(q)); ctx.font = '900 104px Inter'; ctx.fillStyle = C.red; ctx.fillText('?', 0, 4); ctx.restore(); }
  ctx.restore();
  return box;
}

/** ballpoint pen (prop): tip at (x, y), body running up along rot (0 = straight up). ~250 px at s = 1 */
export function bgPen(x, y, s = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.beginPath(); ctx.moveTo(-15, -46); ctx.lineTo(15, -46); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = C.gumEdge; ctx.fill();
  circle(0, -4, 5, C.ink);
  rr(-17, -250, 34, 210, 14); ctx.fillStyle = C.shirt; ctx.fill(); rr(-17, -250, 12, 210, [14, 0, 0, 14]); ctx.fillStyle = C.shirtShade; ctx.fill();
  rr(-19, -262, 38, 40, 12); ctx.fillStyle = C.ink; ctx.fill(); rr(12, -250, 8, 90, 4); ctx.fill();
  ctx.restore();
}

/** blood bag (flat): pale bag with a hanger hole, red blood inside, a white label with `label` text, two ports + a short tube.
 *  ~270x420 px at s = 1, origin = bag centre. sc = pop-in, swing = small sway (rad) */
export function bgBloodBag(x, y, s = 1, { label = '?', sc = 1, swing = 0 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y - 190 * s * sc); ctx.rotate(swing); ctx.translate(0, 190 * s * sc); ctx.scale(s * sc, s * sc);
  rr(-140, -170, 280, 340, 56); ctx.fillStyle = C.gumEdge; ctx.fill(); rr(-130, -160, 260, 320, 48); ctx.fillStyle = C.gum; ctx.fill();
  ctx.save(); rr(-130, -160, 260, 320, 48); ctx.clip(); ctx.fillStyle = BG_RBC_D; ctx.fillRect(-140, -96, 280, 270); ctx.fillStyle = C.red; ctx.fillRect(-140, -84, 280, 270); ctx.restore();
  ell(-80, -40, 14, 60, C.white + '55');
  circle(0, -188, 22, C.gumEdge); circle(0, -188, 11, C.bg);
  rr(-82, -40, 164, 130, 16); ctx.fillStyle = C.white; ctx.fill();
  ctx.font = `900 ${label.length > 2 ? 58 : 84}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(label, 0, 28);
  for (const px of [-50, 50]) { rr(px - 14, 162, 28, 44, 6); ctx.fillStyle = C.gumEdge; ctx.fill(); }
  ctx.beginPath(); ctx.moveTo(-50, 204); ctx.quadraticCurveTo(-60, 250, -20, 262); ctx.strokeStyle = C.red; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.stroke();
  ctx.restore();
}

/** police-lineup wall (real world): pale wall with ink height lines (no numbers) and a floor from `floor` down */
export function bgLineupWall(floor = 1080) {
  fillAll(BG_WALL);
  ctx.save(); ctx.globalAlpha = 0.28;
  for (let y = floor - 90, i = 0; y > 150; y -= 90, i++) { ctx.fillStyle = C.ink; ctx.fillRect(-300, y - (i % 2 ? 3 : 5), W + 600, i % 2 ? 6 : 10); }
  ctx.restore();
  ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H + 600); ctx.fillStyle = '#D6CDB9'; ctx.fillRect(-300, floor, W + 600, 14);
}

/** small air-ambulance helicopter (graphic, facing left): yellow body with an ink rim, sky window, green cross on a white
 *  disc, tail boom, skids, rotor blur (t). ~280x170 px at s = 1. sc = pop-in */
export function bgHeli(x, y, s = 1, { t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  rr(40, -22, 150, 26, 12); ctx.fillStyle = C.ink; ctx.fill(); rr(44, -18, 142, 18, 9); ctx.fillStyle = C.yellow; ctx.fill();
  ctx.beginPath(); ctx.moveTo(170, -12); ctx.lineTo(196, -60); ctx.lineTo(212, -60); ctx.lineTo(200, -4); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill();
  line([[-60, 70], [70, 70]], C.ink, 10); line([[-30, 40], [-36, 70]], C.ink, 8); line([[40, 40], [46, 70]], C.ink, 8);
  ell(0, 0, 96, 58, C.ink); ell(0, 0, 88, 50, C.yellow);
  ctx.beginPath(); ctx.moveTo(-84, -4); ctx.quadraticCurveTo(-70, -44, -26, -44); ctx.lineTo(-26, -4); ctx.closePath(); ctx.fillStyle = C.sky; ctx.fill();
  circle(26, 4, 26, C.white); rr(19, -14, 14, 36, 3); ctx.fillStyle = C.leaf; ctx.fill(); rr(8, -3, 36, 14, 3); ctx.fill();
  line([[0, -58], [0, -74]], C.ink, 12);
  const bl = 150 * (0.55 + 0.45 * Math.abs(Math.sin(t * 25)));
  line([[-bl, -78], [bl, -78]], C.ink, 10);
  ctx.restore();
}

/** round "next" badge: white disc + ink ring with a mini fingertip and a splinter in it. ~200 px at s = 1. sc = pop-in */
export function bgSplinterBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.rotate(Math.sin(t * 3) * 0.04);
  circle(0, 0, 100, C.ink); circle(0, 0, 88, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 88, 0, TAU); ctx.clip();
  ctx.save(); ctx.rotate(-0.5); rr(-50, -40, 200, 140, 60); ctx.fillStyle = C.skin; ctx.fill(); rr(-50, 50, 200, 50, [0, 0, 60, 60]); ctx.fillStyle = C.skinShade; ctx.fill(); ctx.restore();
  ctx.restore();
  bgSplinter(-20, -10, 0.5, -0.5 + Math.PI * 1.15);
  ctx.restore();
}

/** CHAT PHONE (front): ink phone, white screen, navy header with a friend avatar (skin, brown hair, "?" brows) + the name; one
 *  grey incoming bubble; an outgoing video card (a red bead + an A tag + play) that slides up at slide 0..1; SENT ✓ at sent
 *  0..1; ring 0..1 = yellow ring round the name. ~560x980 px at s = 1, origin = centre */
export function bgChatPhone(x, y, s = 1, { name = 'NO IDEA', slide = 1, sent = 0, ring = 0, t = 0, sc = 1 } = {}) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ctx.lineCap = 'round';
  rr(-280, -490, 560, 980, 70); ctx.fillStyle = C.ink; ctx.fill();
  rr(-250, -456, 500, 912, 46); ctx.fillStyle = C.white; ctx.fill();
  ctx.save(); rr(-250, -456, 500, 912, 46); ctx.clip();
  ctx.fillStyle = C.pants; ctx.fillRect(-250, -456, 500, 170);
  circle(-170, -366, 52, C.white); circle(-170, -360, 44, C.skin); ell(-170, -392, 44, 22, C.pot);
  for (const sd of [-1, 1]) circle(-170 + sd * 15, -356, 5, C.ink);
  line([[-180, -336], [-160, -336]], C.mouth, 5);
  ctx.font = '900 40px Inter'; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText(name, -100, -366); ctx.letterSpacing = '0px';
  rr(-220, -240, 300, 90, 40); ctx.fillStyle = '#E4E1DA'; ctx.fill();
  line([[-190, -206], [30, -206]], '#B9B2A6', 12); line([[-190, -178], [-40, -178]], '#B9B2A6', 12);
  const sl = clamp(slide);
  if (sl > 0) {
    const cy = lerp(520, 40, bgEob(sl));
    rr(-60, cy - 150, 290, 300, 34); ctx.fillStyle = C.shirt; ctx.fill();
    rr(-40, cy - 130, 250, 200, 22); ctx.fillStyle = BG_PLASMA; ctx.fill();
    circle(40, cy - 30, 46, BG_RBC_D); circle(40, cy - 30, 40, C.red); ell(26, cy - 46, 10, 6, C.white + 'CC', -0.6);
    bgTag('A', 150, cy - 40, 0.62, { rot: 0.15 });
    line([[-30, cy + 104], [150, cy + 104]], C.white, 12);
  }
  ctx.restore();
  ctx.restore();
  if (ring > 0) hiRing(x + 10 * s * sc, y - 366 * s * sc, 228 * s * sc, 70 * s * sc, ring);
  if (sent > 0) { pill('SENT', x + 60 * s * sc, y + 250 * s * sc, 40 * s, C.yellow, C.ink, bgEob(sent) * sc); checkMark(x + 190 * s * sc, y + 250 * s * sc, 0.55 * s, bgEob(sent) * sc); }
}

/** a cell "pop" (schematic, no gore): 8 round red fragments fly out from (x, y) and fade, plus a white ring. p 0..1 */
export function bgPop(x, y, r, p) {
  if (p <= 0 || p >= 1) return;
  const e = 1 - Math.pow(1 - p, 3);
  ctx.save(); ctx.globalAlpha = 1 - p;
  ctx.beginPath(); ctx.arc(x, y, r * (0.6 + 0.9 * e), 0, TAU); ctx.lineWidth = 16 * (1 - p) + 2; ctx.strokeStyle = C.white; ctx.stroke();
  for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + 0.3, d = r * (0.3 + 1.1 * e); circle(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.16 * (1 - 0.5 * p), i % 2 ? C.red : BG_RBC_D); }
  ctx.restore();
}
// ═════════════════════════ END BLOOD TYPE SET ═════════════════════════

// ═════════════════════════ SPLINTER SET (2026-12-13-body-4 "get a splinter") ═════════════════════════
// Prefix sl. Weathered wooden railing (macro + porch), wood splinter + glass shard props, a skin cross-section with a
// rising cell "conveyor" (shedding flakes), pimple that spits a splinter out, a tissue capsule, inflammation + germs,
// a hand gripping a rail, and the "stop blinking" end-card eye badge.
const SL_RT = '#C2AE90', SL_RF = '#A08A6C', SL_RD = '#806C52', SL_RG = '#6C5A44';     // weathered rail: top, face, dark, grain
const SL_W = '#C08E58', SL_WD = '#8E6238', SL_WL = '#DDB27E';                         // fresh splinter wood
const SL_DEAD = '#F2D3BE', SL_CELL = '#E8B89A', SL_CELL_D = '#D49C7E', SL_HOUSE = '#DCE7EC', SL_HOUSE_D = '#C5D5DD';
const SL_GL = '#DDF2F8', SL_GL_D = '#9CCFE0';

/** weathered wooden plank (side view, slightly from above): lighter top face (topH px), grey-brown front face down to
 *  top + h, grain lines, two cracks, a knot and a nail head. Spans x0..x1. seed shifts the grain */
export function slRail(x0, x1, top, h, { topH = 46, seed = 0, nail = true } = {}) {
  ctx.save();
  ctx.fillStyle = SL_RF; ctx.fillRect(x0, top, x1 - x0, h);
  ctx.fillStyle = SL_RD; ctx.fillRect(x0, top + h - 22, x1 - x0, 22);
  ctx.fillStyle = SL_RT; ctx.fillRect(x0, top - topH, x1 - x0, topH);
  ctx.fillStyle = '#D3C2A6'; ctx.fillRect(x0, top - topH, x1 - x0, 8);
  ctx.fillStyle = SL_RD; ctx.fillRect(x0, top - 6, x1 - x0, 6);
  ctx.beginPath(); ctx.rect(x0, top, x1 - x0, h - 22); ctx.clip();
  ctx.lineCap = 'round';
  for (let k = 0; k < 6; k++) {
    const y0 = top + 26 + k * (h - 60) / 5;
    ctx.beginPath();
    for (let x = x0; x <= x1; x += 24) { const y = y0 + Math.sin(x * 0.006 + k * 1.7 + seed) * 10 + Math.sin(x * 0.019 + k + seed) * 4; x === x0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
    ctx.strokeStyle = SL_RG; ctx.lineWidth = k % 2 ? 4 : 6; ctx.stroke();
  }
  const kx = x0 + (x1 - x0) * (0.22 + 0.1 * Math.sin(seed)), ky = top + h * 0.55;
  ell(kx, ky, 46, 24, SL_RD); ell(kx, ky, 26, 12, SL_RG);
  for (const [cx, len] of [[x0 + (x1 - x0) * 0.62, 190], [x0 + (x1 - x0) * 0.08, 120]]) line([[cx, top + 30], [cx + len * 0.6, top + 42], [cx + len, top + 36]], '#5A4A38', 6);
  ctx.restore();
  if (nail) { const nx = x0 + (x1 - x0) * 0.84; circle(nx, top + h * 0.4, 15, '#6E6A64'); circle(nx - 4, top + h * 0.4 - 4, 6, '#A9A59D'); }
}

/** wood splinter (prop, flat): thin tapered sliver, blunt end at the origin, sharp tip along +x after rot. len x w px,
 *  two grain lines + a light edge. a = alpha */
export function slSplinter(x, y, len, w, rot = 0, a = 1) {
  if (a <= 0 || len <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot);
  const P = (k) => { ctx.beginPath(); ctx.moveTo(-4 * k, -w / 2 * k); ctx.lineTo(len * 0.55, -w * 0.42 * k); ctx.lineTo(len + 6 * (k - 1), 0); ctx.lineTo(len * 0.6, w * 0.5 * k); ctx.lineTo(-4 * k, w / 2 * k); ctx.lineTo(4 * k, 0); ctx.closePath(); };
  P(1.18); ctx.fillStyle = SL_WD; ctx.fill(); P(1); ctx.fillStyle = SL_W; ctx.fill();
  line([[2, -w * 0.32], [len * 0.62, -w * 0.25]], SL_WL, Math.max(2, w * 0.14));
  line([[10, w * 0.05], [len * 0.7, 0]], SL_WD, Math.max(2, w * 0.1));
  line([[16, w * 0.28], [len * 0.45, w * 0.24]], SL_WD, Math.max(1.5, w * 0.08));
  ctx.restore();
}

/** glass shard (prop, flat): pale glassy triangle-ish sliver with a darker edge and two white glints. ~len px long */
export function slShard(x, y, len, rot = 0, a = 1) {
  if (a <= 0 || len <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.rotate(rot); ctx.lineJoin = 'round';
  const k = len / 100;
  ctx.beginPath(); ctx.moveTo(-10 * k, -20 * k); ctx.lineTo(60 * k, -26 * k); ctx.lineTo(100 * k, 2 * k); ctx.lineTo(40 * k, 24 * k); ctx.lineTo(-6 * k, 16 * k); ctx.closePath();
  ctx.lineWidth = Math.max(3, 6 * k); ctx.strokeStyle = SL_GL_D; ctx.stroke(); ctx.fillStyle = SL_GL; ctx.fill();
  line([[4 * k, -10 * k], [54 * k, -16 * k]], C.white, Math.max(2, 6 * k)); line([[62 * k, 6 * k], [80 * k, 2 * k]], C.white, Math.max(2, 4 * k));
  ctx.restore();
}

/** porch background (real world): pale house siding with board lines, a window (top left) and a porch post at postX */
export function slPorchBg({ postX = 940, winX = 140, winY = 260 } = {}) {
  fillAll(SL_HOUSE);
  for (let y = -300; y < H + 300; y += 64) { ctx.fillStyle = SL_HOUSE_D; ctx.fillRect(-300, y, W + 600, 8); }
  if (winX != null) { rr(winX - 150, winY - 140, 300, 280, 10); ctx.fillStyle = C.white; ctx.fill(); rr(winX - 128, winY - 118, 256, 236, 6); ctx.fillStyle = C.sky; ctx.fill();
    line([[winX, winY - 118], [winX, winY + 118]], C.white, 14); line([[winX - 128, winY], [winX + 128, winY]], C.white, 14); }
  if (postX != null) { ctx.fillStyle = SL_RF; ctx.fillRect(postX - 50, -300, 100, H + 600); ctx.fillStyle = SL_RD; ctx.fillRect(postX + 26, -300, 24, H + 600); }
}

/** solid porch parapet: vertical weathered boards from the rail down past the frame bottom, capped by slRail at top */
export function slParapet(top, { x0 = -300, x1 = W + 300, railH = 70, seed = 2 } = {}) {
  ctx.fillStyle = SL_RD; ctx.fillRect(x0, top, x1 - x0, H + 600);
  for (let x = x0 - (x0 % 120); x < x1; x += 120) { rr(x + 8, top + railH, 104, H + 600, 6); ctx.fillStyle = SL_RF; ctx.fill(); line([[x + 40, top + railH + 40], [x + 46, top + railH + 400]], SL_RG, 4); }
  slRail(x0, x1, top, railH, { topH: 34, seed, nail: false });
}

/** fingers curled over the front of a rail (draw AFTER the rail, at the hero's hand): four rounded skin fingertips.
 *  (x, y) = the rail's top edge under the hand, s = hero scale, a = 0..1 */
export function slGrip(x, y, s = 1, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  for (let i = 0; i < 4; i++) { const fx = -36 + i * 24; rr(fx - 12, -14, 24, 44 - Math.abs(i - 1.5) * 6, 12); ctx.fillStyle = C.skin; ctx.fill(); line([[fx - 10, 6], [fx + 10, 6]], C.skinShade, 3); }
  ctx.restore();
}

/** skin cross-section (inside view, flat): air on top, a pale dead layer + rows of living cells that rise like a slow
 *  conveyor (flow = rows travelled; top rows flake off and drift away), pink dermis with a red vessel. Panel w x h centred
 *  at (cx, cy); round: true = circular lens (radius w/2) with an ink + cyan ring. o = {
 *   flow (rows travelled, animate with t), spl: { x, y, len, rot, kind 'wood' | 'glass', out 0..1 (spat out: flies up +
 *   spins, drawn unclipped) } (local px, y measured from the surface down), pimple 0..1 (pink dome swells round the
 *   splinter end), wall 0..1 (cyan tissue capsule wraps the splinter), inflame 0..1 (flat red swelling rings), germs 0..1
 *   (3 cartoon germs pop in round it), surfK (surface height as a fraction of h, default 0.24), epi (epidermis px,
 *   default h*0.36), vy (local y of the red vessel), bare (no ink frame, square clip: full-bleed / split screens), air, sc, t }
 *  Returns { surf (screen y of the surface), sx, sy (screen point of the splinter's middle) } */
export function slSkinSec(cx, cy, w, h, o = {}) {
  const { flow = 0, spl = null, pimple = 0, wall = 0, inflame = 0, germs = 0, round = false, bare = false, sc = 1, t = 0, air = C.bg, surfK = 0.24, epi = null, vy: vyO = null } = o;
  const top = -h / 2, surf = top + h * surfK, derm = surf + (epi ?? h * 0.36), RH = 44, CW = 74;
  const sp = spl ? { x: 0, y: 60, len: 160, rot: 0, kind: 'wood', out: 0, ...spl } : null;
  const mid = sp ? [sp.x + Math.cos(sp.rot) * sp.len / 2, surf + sp.y + Math.sin(sp.rot) * sp.len / 2] : [0, surf];
  const res = { surf: cy + surf * sc, sx: cx + mid[0] * sc, sy: cy + mid[1] * sc };
  if (sc <= 0) return res;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc);
  const clipP = () => { ctx.beginPath(); if (round) ctx.arc(0, 0, w / 2, 0, TAU); else if (bare) ctx.rect(-w / 2, top, w, h); else ctx.roundRect(-w / 2, top, w, h, 38); };
  if (bare) {} else if (!round) { rr(-w / 2 - 10, top - 10, w + 20, h + 20, 46); ctx.fillStyle = C.ink; ctx.fill(); }
  else { circle(0, 0, w / 2 + 22, C.ink); circle(0, 0, w / 2 + 14, C.cyan); circle(0, 0, w / 2 + 4, C.ink); }
  ctx.save(); clipP(); ctx.clip();
  ctx.fillStyle = air; ctx.fillRect(-w / 2 - 20, top - 20, w + 40, h + 40);
  // dermis
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-w / 2 - 20, derm - 10, w + 40, h);
  ctx.strokeStyle = C.pink; ctx.lineWidth = 8; ctx.lineCap = 'round';
  for (let k = 0; k < 3; k++) { const y0 = derm + 70 + k * 60; ctx.beginPath(); for (let x = -w / 2 - 20; x <= w / 2 + 20; x += 20) { const y = y0 + Math.sin(x * 0.02 + k * 2) * 12; x === -w / 2 - 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }
  const vy = vyO ?? top + h * 0.9; line([[-w / 2 - 20, vy], [w / 2 + 20, vy]], PC_RED_D, 50); line([[-w / 2 - 20, vy], [w / 2 + 20, vy]], C.red, 36);
  for (let k = 0; k < 6; k++) { const x = -w / 2 + (((t * 0.12 + k / 6) % 1) * (w + 60)) - 30; ell(x, vy, 16, 9, PC_RED_D); }
  // living epidermis (back fill) + cell rows rising
  ctx.fillStyle = SL_CELL_D; ctx.fillRect(-w / 2 - 20, surf, w + 40, derm - surf);
  const f = ((flow % 1) + 1) % 1, base = Math.floor(flow), nRows = Math.ceil((derm - surf) / RH) + 3;
  for (let k = -1; k < nRows; k++) {
    const y = derm - RH * (k + f) - RH / 2, id = base + k + 1000;
    const off = (id % 2) * CW / 2;
    const dead = clamp((surf + RH * 3 - y) / (RH * 3));           // 0 deep .. 1 at the surface
    const lift = (surf - y) / (RH * 1.3);                           // > 0: flaking off
    for (let i = -1; i < Math.ceil(w / CW) + 1; i++) {
      let x = -w / 2 + i * CW + off + CW / 2, yy = y, rot = 0, a = 1;
      const ch = lerp(RH - 8, 16, dead);
      if (lift > 0) { const r = rnd(id * 13 + i * 7); if (r > 0.55 + 0.4 * 0) { x += (r - 0.5) * 160 * lift; yy -= 70 * lift + 30 * r * lift; rot = (r - 0.5) * 1.6 * lift; a = clamp(1 - lift * 0.8); } else a = clamp(1 - lift * 1.6); }
      if (a <= 0) continue;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(x, yy); ctx.rotate(rot);
      rr(-CW / 2 + 4, -ch / 2, CW - 8, ch, Math.min(14, ch / 2)); ctx.fillStyle = dead > 0.5 ? SL_DEAD : SL_CELL; ctx.fill();
      if (dead < 0.6) circle(0, 0, 7, C.skinShade);
      ctx.restore();
    }
  }
  // wavy base line between epidermis and dermis
  ctx.beginPath(); for (let x = -w / 2 - 20; x <= w / 2 + 20; x += 10) { const y = derm + Math.sin(x * 0.03) * 10; x === -w / 2 - 20 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
  ctx.strokeStyle = C.pink; ctx.lineWidth = 10; ctx.stroke();
  // inflammation: flat red rings swelling round the splinter (no glow)
  if (inflame > 0 && sp) {
    const q = clamp(inflame), p = 1 + 0.05 * Math.sin(t * 6);
    ctx.save(); ctx.globalAlpha = 0.35 * q; ell(mid[0], mid[1], (sp.len * 0.75 + 40) * p * q, (90 * q + 30) * p, C.red, sp.rot); ctx.restore();
    ctx.save(); ctx.globalAlpha = 0.5 * q; ell(mid[0], mid[1], (sp.len * 0.6 + 10) * p * q, (55 * q + 16) * p, C.red, sp.rot); ctx.restore();
  }
  // tissue capsule (drawn behind the splinter)
  if (wall > 0 && sp) {
    const q = clamp(wall), rx = sp.len / 2 + 46, ry = 58;
    ctx.save(); ctx.globalAlpha = 0.45 * q; ell(mid[0], mid[1], rx, ry, C.white, sp.rot); ctx.restore();
    ctx.beginPath(); ctx.ellipse(mid[0], mid[1], rx, ry, sp.rot, -Math.PI / 2, -Math.PI / 2 + TAU * q);
    ctx.strokeStyle = C.ink; ctx.lineWidth = 20; ctx.lineCap = 'round'; ctx.stroke(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 12; ctx.stroke();
  }
  // pimple dome (surface bulges up round the splinter's outer end)
  if (pimple > 0 && sp) {
    const q = clamp(pimple), px = sp.x, R = 120 * q;
    ell(px, surf, R + 8, R * 0.9 + 8, C.pink); ell(px, surf, R, R * 0.9, C.pinkLight);
    ell(px - R * 0.35, surf - R * 0.45, R * 0.22, R * 0.12, C.white, -0.5);
    ctx.save(); ctx.globalAlpha = 0.5 * q; ell(px, surf + 50, R * 1.1, 70 * q, C.pink); ctx.restore();
  }
  if (sp && sp.out <= 0) drawSlItem(sp, surf);
  ctx.restore();   // clip
  if (sp && sp.out > 0) {   // spat out: flies up out of the panel, spinning
    const u = clamp(sp.out), fx = sp.x + 120 * u, fy = surf + sp.y - 520 * u + 260 * u * u;
    drawSlItem({ ...sp, x: fx, y: fy - surf, rot: sp.rot - 2.6 * u }, surf);
  }
  if (germs > 0 && sp) for (let i = 0; i < 3; i++) {
    const g = clamp(germs * 3 - i), an = -2.4 + i * 1.2 + Math.sin(t * 2 + i) * 0.1;
    bacterium(mid[0] + Math.cos(an) * (sp.len * 0.55 + 40), mid[1] + Math.sin(an) * 70 + 10, 0.42, an + Math.PI, t + i, eob_sl(g));
  }
  if (!round && !bare) { rr(-w / 2, top, w, h, 38); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); }
  ctx.restore();
  return res;
}
const eob_sl = (t) => { if (t <= 0) return 0; const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
function drawSlItem(sp, surf) {
  if (sp.kind === 'glass') slShard(sp.x, surf + sp.y, sp.len, sp.rot);
  else slSplinter(sp.x, surf + sp.y, sp.len, Math.max(14, sp.len * 0.13), sp.rot);
}

/** big index fingertip lying flat (side view): tip cap at (tx, ty) pointing RIGHT, pad facing down, finger runs off left.
 *  Wraps pcFinger (mirrored). s = scale (tip radius 105*s) */
export function slFinger(tx, ty, s = 1, { len = 1400 } = {}) {
  ctx.save(); ctx.translate(tx, ty); ctx.scale(-1, 1);
  pcFinger(0, 0, s, 0, { len });
  ctx.restore();
}

/** next-episode end-card badge ("what happens if you stop blinking?"): white disc, ink ring, one wide-open eye with a
 *  tear welling at the corner. ~300 px at s = 1. sc = pop-in, t = film time (the tear bobs) */
export function slEyeBadge(x, y, s = 1, sc = 1, t = 0) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 134, C.white);
  eyeFront(0, 4, 0.36, { lid: 0 });
  drop(-84, 58 + 4 * Math.sin(t * 4), 0.55, 0, 1);
  ctx.restore();
}
// ═════════════════════════ END SPLINTER SET ═════════════════════════

// ═════════════════════════ DRY EYE SET (2026-12-14-body-1 "stop blinking", prefix dy) ═════════════════════════
const DY_DRY = '#EAD2C3', DY_FILM = '#BFE3F2', DY_FILM_D = '#7EC3E0', DY_PHONE = '#2A2A33', DY_PHONE_L = '#3A3A45',
  DY_SAND = '#E3B92E', DY_SAND_D = '#B98F1E', DY_HEAD = '#FFF4C9';
/** dry islands on the eye macro (local coords of dyEye): [x, y, r, seed] */
const DY_ISL = [[-150, -10, 50, 1], [-46, -86, 40, 2], [70, 50, 54, 3], [150, -12, 38, 4], [-80, 96, 40, 5], [34, -22, 32, 6]];

function dyBlob(cx, cy, r, seed) {
  ctx.beginPath(); const n = 11;
  for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, k = 0.74 + 0.46 * rnd(seed * 13 + (i % n)); const px = cx + Math.cos(a) * r * k, py = cy + Math.sin(a) * r * k * 0.86; i ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
  ctx.closePath();
}

/** big front-view eye macro (the tear-film story) in a round skin window (radius 330 at s = 1, ink ring unless ring = false).
 *  o = { lid 0..1 upper lid sweeps down (blink), film 0..1 pale-blue tear film over the eye (top-down) with white glints,
 *  dry 0..1 the film breaks into six dull dry islands (red jagged rims, ink cracks), nerves 0..1 tiny red alarm lights blink
 *  in the islands, wave -1 | 0..1 a reflex-tear wave washes across from the outer corner (right) and slides off to the left
 *  (the islands stay visible on top of it), gland 0..1 tear gland behind the upper outer corner (dashed), gate 0..1 its little
 *  floodgate lifts and drops stream down the duct, red 0..1 sore red eye (pink sclera, red veins), pool 0..1 tears welling on
 *  the lower lid, look -1..1, t = film time }. Origin = window centre. Returns { pt([lx, ly]) → screen, isl: island centres (screen) } */
export function dyEye(x, y, s, o = {}) {
  const { lid = 0, film = 0, dry = 0, nerves = 0, wave = -1, gland = 0, gate = 0, red = 0, pool = 0, look = 0, t = 0, ring = true } = o;
  const pt = (p) => [x + p[0] * s, y + p[1] * s];
  const out = { pt, isl: DY_ISL.map(([ix, iy]) => pt([ix, iy])) };
  if (s <= 0) return out;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.clip();
  circle(0, 0, 340, C.skin); ell(0, 280, 330, 110, C.skinShade);
  ctx.beginPath(); ctx.moveTo(-230, -205); ctx.quadraticCurveTo(0, -295, 230, -195); ctx.strokeStyle = C.hair; ctx.lineWidth = 38; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-230, -30); ctx.quadraticCurveTo(0, -270, 230, -30); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 10; ctx.stroke();
  if (gland > 0) {   // tear gland + duct to the outer corner, a gate on the duct
    ctx.save(); ctx.globalAlpha = clamp(gland);
    line([[205, -150], [236, -40]], C.pinkDark, 16); line([[205, -150], [236, -40]], C.pinkLight, 7);
    ctx.restore();
    glandIcon(200, -190, 0.62, 0.25, gland);
    if (gland > 0.5) {
      const gy = -112 - 34 * clamp(gate);
      ctx.save(); ctx.translate(215, gy); ctx.rotate(-0.27); rr(-34, -9, 68, 18, 5); ctx.fillStyle = C.ink; ctx.fill(); rr(-28, -5, 56, 10, 3); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
      if (gate > 0.2) for (let i = 0; i < 3; i++) { const u = (t * 2.2 + i / 3) % 1; drop(lerp(208, 236, u), lerp(-140, -40, u), 0.42, Math.PI, Math.min(1, u * 6, (1 - u) * 6)); }
    }
  }
  const almond = () => { ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, -230, 250, 10); ctx.quadraticCurveTo(0, 230, -250, 10); ctx.closePath(); };
  ctx.save(); almond(); ctx.fillStyle = C.white; ctx.fill(); ctx.clip();
  if (red > 0) {
    ctx.save(); ctx.globalAlpha = 0.45 * clamp(red); ctx.fillStyle = C.pinkLight; ctx.fillRect(-260, -240, 520, 480); ctx.restore();
    ctx.save(); ctx.globalAlpha = clamp(red);
    for (const sd of [-1, 1]) for (const [a, b, c] of [[-40, -70, -14], [10, -20, 26], [50, 40, 70]]) line([[sd * 250, a * 0.4], [sd * 200, b * 0.6], [sd * 150, c]], C.red, 6);
    ctx.restore();
  }
  const ix = look * 60;
  circle(ix, 10, 100, C.shirt); ctx.beginPath(); ctx.arc(ix, 10, 94, 0, TAU); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
  circle(ix, 10, 46, C.ink); circle(ix + 30, -18, 16, C.white);
  if (film > 0) {
    const yf = lerp(-240, 240, clamp(film));
    ctx.save(); ctx.beginPath(); ctx.rect(-260, -260, 520, yf + 260); ctx.clip();
    ctx.globalAlpha = 0.42; ctx.fillStyle = DY_FILM; ctx.fillRect(-260, -260, 520, 520); ctx.globalAlpha = 0.85;
    ctx.beginPath(); ctx.moveTo(-170, -50); ctx.quadraticCurveTo(-60, -130, 60, -118); ctx.strokeStyle = C.white; ctx.lineWidth = 12; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(120, 90); ctx.quadraticCurveTo(170, 60, 196, 20); ctx.lineWidth = 9; ctx.stroke();
    ctx.restore();
  }
  if (wave >= 0 && wave <= 1) {   // reflex-tear wave: a pale-blue band travelling right → left, white crest, drops
    const fx = lerp(330, -620, wave), bw = 300;
    ctx.save(); ctx.globalAlpha = 0.82; ctx.beginPath(); ctx.moveTo(fx, -260);
    for (let k = 0; k <= 12; k++) { const yy = -260 + k * 45; ctx.lineTo(fx + Math.sin(k * 1.3 + t * 9) * 16, yy); }
    ctx.lineTo(fx + bw, 280); ctx.lineTo(fx + bw, -260); ctx.closePath(); ctx.fillStyle = DY_FILM; ctx.fill(); ctx.restore();
    const crest = []; for (let k = 0; k <= 12; k++) crest.push([fx + Math.sin(k * 1.3 + t * 9) * 16, -260 + k * 45]);
    line(crest, C.white, 12); line(crest.map(([a, b]) => [a + 18, b]), DY_FILM_D, 6);
  }
  const d = clamp(dry);
  if (d > 0) DY_ISL.forEach(([cx, cy, r, sd]) => {
    const rr0 = r * (0.35 + 0.65 * d);
    ctx.save(); ctx.globalAlpha = 0.9; dyBlob(cx, cy, rr0, sd); ctx.fillStyle = DY_DRY; ctx.fill(); ctx.restore();
    dyBlob(cx, cy, rr0, sd); ctx.strokeStyle = C.red; ctx.lineWidth = 6; ctx.stroke();
    if (d > 0.4) { ctx.save(); ctx.globalAlpha = clamp((d - 0.4) * 2.5); line([[cx - rr0 * 0.55, cy - rr0 * 0.1], [cx - rr0 * 0.15, cy + rr0 * 0.2], [cx + rr0 * 0.1, cy - rr0 * 0.15], [cx + rr0 * 0.5, cy + rr0 * 0.12]], '#8A5A4A', 5); ctx.restore(); }
  });
  if (pool > 0) { const pl = clamp(pool); ctx.save(); ctx.globalAlpha = 0.9; ell(0, 132, 250, 58 * pl, DY_FILM_D); ell(0, 136, 250, 50 * pl, DY_FILM); ctx.restore(); }
  const cy = lerp(-230, 230, clamp(lid));
  ctx.beginPath(); ctx.moveTo(-260, 10); ctx.quadraticCurveTo(0, cy, 260, 10); ctx.lineTo(260, -300); ctx.lineTo(-260, -300); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  if (lid > 0.02) { ctx.beginPath(); ctx.moveTo(-260, 10); ctx.quadraticCurveTo(0, cy - 40, 260, 10); ctx.strokeStyle = C.skinShade; ctx.lineWidth = 14; ctx.stroke(); }
  ctx.restore();
  if (nerves > 0 && d > 0) DY_ISL.forEach(([cx, cy2], i) => { if (lid < 0.6) alarmBulb(cx, cy2, 15, nerves, t + i * 0.11); });
  ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, cy, 250, 10); ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.stroke();
  if (lid > 0.9) for (const u of [0.25, 0.42, 0.58, 0.75]) { const bx = lerp(-250, 250, u), by = 10 + 2 * u * (1 - u) * (cy - 10); line([[bx, by], [bx + (u - 0.5) * 30, by + 34]], C.ink, 8); }
  ctx.beginPath(); ctx.moveTo(-250, 10); ctx.quadraticCurveTo(0, 230, 250, 10); ctx.strokeStyle = red > 0.3 ? C.red : C.skinShade; ctx.lineWidth = 8; ctx.stroke();
  if (pool > 0.6) { const u = (t * 0.7) % 1; drop(-120, 140 + 160 * u, 0.6, 0, Math.min(1, u * 5, (1 - u) * 4)); }
  ctx.restore();
  if (ring) { ctx.beginPath(); ctx.arc(0, 0, 330, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 16; ctx.stroke(); }
  ctx.restore();
  return out;
}

/** dyEye inside a lens with an x-ray cyan rim (ink outer ring, cyan band). r = window radius, sc = pop-in. o = dyEye options */
export function dyEyeLens(x, y, r, o = {}, sc = 1) {
  if (sc <= 0 || r <= 0) return null;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  circle(0, 0, r + 20, C.ink); circle(0, 0, r + 12, C.cyan);
  dyEye(0, 0, r / 330, { ...o, ring: false });
  ctx.beginPath(); ctx.arc(0, 0, r + 2, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
  const k = (r / 330) * sc, pt = (p) => [x + p[0] * k, y + p[1] * k];
  return { pt, isl: DY_ISL.map(([ix, iy]) => pt([ix, iy])) };
}

/** blink counter (graphic): white-rimmed ink pill, a small open-eye glyph, a big yellow number and a white unit ("5", "/MIN").
 *  bump 0..1 = scale kick, sc = pop-in. ~(150 + text) x 130 px at s = 1, origin = centre. Keep s ≥ 0.5 (unit text ≥ 30 px) */
export function dyCounter(x, y, s = 1, n = '5', unit = '/MIN', { sc = 1, bump = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  const k = s * sc * (1 + 0.14 * clamp(bump));
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  ctx.font = '900 96px Inter'; const nw = ctx.measureText(String(n)).width; ctx.font = '900 62px Inter'; const uw = unit ? ctx.measureText(unit).width : 0;
  const w = 118 + nw + (unit ? 14 + uw : 0) + 46, h = 132;
  rr(-w / 2 - 8, -h / 2 - 8, w + 16, h + 16, h / 2 + 8); ctx.fillStyle = C.white; ctx.fill();
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = C.ink; ctx.fill();
  const ex = -w / 2 + 66;
  ctx.beginPath(); ctx.moveTo(ex - 40, 0); ctx.quadraticCurveTo(ex, -40, ex + 40, 0); ctx.quadraticCurveTo(ex, 40, ex - 40, 0); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  circle(ex, 0, 17, C.shirt); circle(ex, 0, 8, C.ink);
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.font = '900 96px Inter'; ctx.fillStyle = C.yellow; ctx.fillText(String(n), -w / 2 + 118, 6);
  if (unit) { ctx.font = '900 62px Inter'; ctx.fillStyle = C.white; ctx.fillText(unit, -w / 2 + 118 + nw + 14, 10); }
  ctx.restore();
}

/** a phone seen from the BACK (the screen faces the hero): ink body, dark back, camera bump with two lenses (top left).
 *  ~300x560 at s = 1, origin = centre */
export function dyPhoneBack(x, y, s = 1, rot = 0) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill(); rr(-138, -268, 276, 536, 40); ctx.fillStyle = DY_PHONE; ctx.fill();
  rr(-120, -250, 120, 150, 30); ctx.fillStyle = DY_PHONE_L; ctx.fill();
  for (const cy of [-212, -140]) { circle(-60, cy, 28, C.ink); circle(-60, cy, 16, '#4A5470'); circle(-66, cy - 6, 5, C.white); }
  ell(40, 120, 26, 26, DY_PHONE_L);
  ctx.restore();
}

/** flat phone light on the hero's face: a pale-blue tint over the face (man() at x, y, scale s). a = strength 0..1 */
export function dyFaceLight(x, y, s, a = 1) {
  if (a <= 0) return;
  ctx.save(); ctx.translate(x, y + (-350 + 12) * s); ctx.scale(s, s);
  ctx.beginPath(); ctx.ellipse(0, 0, 102, 112, 0, 0, TAU); ctx.clip();
  ctx.beginPath(); ctx.rect(-86, -46, 172, 200); ctx.clip();   // below the fringe, inside the sideburns: hair stays dark
  ctx.globalAlpha = 0.2 * clamp(a); ctx.fillStyle = C.sky; ctx.fillRect(-120, -130, 240, 260);
  ctx.restore();
}

/** a small pimple: pink dome with a darker rim, a light glint and a pale head. r = radius px */
export function dyPimple(x, y, r) {
  if (r <= 0) return;
  ell(x, y + r * 0.15, r * 1.25, r * 0.95, C.pinkDark); ell(x, y, r * 1.1, r * 0.85, C.pink);
  circle(x + r * 0.1, y - r * 0.12, r * 0.42, DY_HEAD); ell(x - r * 0.4, y - r * 0.35, r * 0.28, r * 0.16, C.white, -0.5);
}

/** next-episode badge ("the pimple you don't pop"): white disc, ink ring, a skin cross-section with a pink pimple dome and its
 *  pale core under it. push 0..1 = a red arrow pushes the core deeper into the skin (squeezing pushes it deeper).
 *  ~300 px at s = 1, sc = pop-in, t = film time */
export function dyPimpleBadge(x, y, s = 1, sc = 1, { push = 0, t = 0 } = {}) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  circle(0, 0, 150, C.ink); circle(0, 0, 136, C.white);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 136, 0, TAU); ctx.clip();
  ctx.fillStyle = C.sky; ctx.fillRect(-150, -150, 300, 300);
  ctx.fillStyle = C.pinkLight; ctx.fillRect(-150, 10, 300, 150); ctx.fillStyle = C.skin; ctx.fillRect(-150, -10, 300, 44);
  ctx.beginPath(); ctx.moveTo(-150, -10); ctx.lineTo(-70, -10); ctx.quadraticCurveTo(0, -110, 70, -10); ctx.lineTo(150, -10); ctx.lineTo(150, 34); ctx.lineTo(-150, 34); ctx.closePath(); ctx.fillStyle = C.skin; ctx.fill();
  ctx.save(); ctx.globalAlpha = 0.8; ell(0, -22, 54, 34, C.pink); ctx.restore();
  const p = clamp(push), cyc = -26 + 78 * eoK(p);
  ell(0, cyc, 30 - 4 * p, 22 + 6 * p, DY_HEAD); ctx.beginPath(); ctx.ellipse(0, cyc, 30 - 4 * p, 22 + 6 * p, 0, 0, TAU); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();
  if (p > 0) {
    ctx.save(); ctx.globalAlpha = clamp(p * 3);
    const ay = -110 + 30 * p; line([[0, ay - 40], [0, ay + 20]], C.ink, 26); line([[0, ay - 40], [0, ay + 20]], C.red, 14);
    ctx.beginPath(); ctx.moveTo(-26, ay + 12); ctx.lineTo(26, ay + 12); ctx.lineTo(0, ay + 44); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.stroke();
    ctx.restore();
  }
  ctx.beginPath(); ctx.arc(0, 0, 143, 0, TAU); ctx.strokeStyle = C.ink; ctx.lineWidth = 14; ctx.stroke();
  ctx.restore();
}

/** big red push button on an ink base (front 3/4 view). press 0..1 pushes it down. ~240 px wide at s = 1, origin = base centre */
export function dyButton(x, y, s = 1, press = 0, sc = 1) {
  if (sc <= 0 || s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc);
  const p = clamp(press) * 26;
  rr(-120, -30, 240, 60, 22); ctx.fillStyle = C.ink; ctx.fill(); rr(-104, -26, 208, 20, 10); ctx.fillStyle = '#3A3A42'; ctx.fill();
  ell(0, -36 + p * 0.3, 84, 26, RED_D); rr(-84, -96 + p, 168, 60 - p * 0.7, 10); ctx.fillStyle = RED_D; ctx.fill();
  ell(0, -96 + p, 84, 28, C.red); ell(-30, -104 + p, 26, 9, C.pinkLight, -0.1);
  ctx.restore();
}

/** "too dry" option icon: a cracked dry-ground disc (sand with ink cracks, darker rim). ~100 px at s = 1 */
export function dyCrackIcon(x, y, s = 1, a = 1) {
  if (s <= 0 || a <= 0) return;
  ctx.save(); ctx.globalAlpha = clamp(a); ctx.translate(x, y); ctx.scale(s, s);
  circle(0, 0, 50, C.ink); circle(0, 0, 43, DY_SAND); ell(-12, -16, 18, 8, '#F2D46A', -0.4);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 43, 0, TAU); ctx.clip();
  line([[-44, -6], [-14, 4], [6, -12], [44, -2]], DY_SAND_D, 6); line([[-14, 4], [-8, 44]], DY_SAND_D, 6); line([[6, -12], [14, -44]], DY_SAND_D, 6); line([[18, -6], [28, 40]], DY_SAND_D, 5);
  ctx.restore(); ctx.restore();
}

/** the phone's FRONT camera (a selfie screen): ink phone, dark-blue screen with the hero's face big in it (heroHead options in
 *  face; the chin pimple drawn on top), a white shutter ring at the bottom and a tiny flip icon. ~300x560 at s = 1, origin =
 *  centre. on 0..1 = the camera feed fades in from black. Returns the pimple's screen point */
export function dySelfie(x, y, s = 1, { face = {}, on = 1, pimple = 1 } = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-150, -280, 300, 560, 48); ctx.fillStyle = C.ink; ctx.fill();
  ctx.save(); rr(-130, -258, 260, 516, 30); ctx.clip(); ctx.fillStyle = '#111622'; ctx.fillRect(-140, -270, 280, 540);
  ctx.globalAlpha = clamp(on); ctx.fillStyle = '#5A6680'; ctx.fillRect(-140, -270, 280, 540);
  rr(-80, -280, 120, 150, 10); ctx.fillStyle = '#6E7A96'; ctx.fill();   // a dim window behind him
  rr(-34, 60, 68, 90, 20); ctx.fillStyle = C.skinShade; ctx.fill();   // neck
  ctx.beginPath(); ctx.ellipse(0, 250, 190, 130, 0, Math.PI, TAU); ctx.lineTo(190, 300); ctx.lineTo(-190, 300); ctx.closePath(); ctx.fillStyle = C.shirt; ctx.fill();
  ctx.beginPath(); ctx.ellipse(0, 122, 40, 22, 0, 0, Math.PI); ctx.fillStyle = C.skinShade; ctx.fill();
  heroHead(0, -20, 0.95, face);
  dyFaceLight(0, -20 + 338 * 0.95, 0.95, 1);
  if (pimple > 0) dyPimple(28 * 0.95, -20 + (104 - 12) * 0.95, 12 * pimple);
  ctx.globalAlpha = 1;
  ctx.restore();
  ctx.beginPath(); ctx.arc(0, 212, 30, 0, TAU); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.stroke(); circle(0, 212, 20, C.white);
  rr(-34, -248, 68, 16, 8); ctx.fillStyle = C.ink; ctx.fill();
  ctx.restore();
  return [x + 28 * 0.95 * s, y + (-20 + 92 * 0.95) * s];
}
// ═════════════════════════ END DRY EYE SET ═════════════════════════
