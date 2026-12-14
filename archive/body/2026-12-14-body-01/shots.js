// WHAT HAPPENS IF YOU STOP BLINKING?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero sitting up in bed in the dark, face lit pale blue by the phone he holds close,
// eyes wide and red-rimmed, one tear welling on the lower lid; a cyan-rimmed lens (top left) shows his eye's tear film broken
// into dry islands, with a small "5 /MIN" blink counter under it (rewatch: Cleveland Clinic's screen figure, voiced on line 6);
// a small pimple already on his chin (rewatch: the tease). The loop shot draws the same scene on t - T_LAST with the main.js
// punch-in cancelled, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut. No challenge framing, no eye-drop advice,
// the hero never squeezes the pimple (he only notices it on the front camera).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, ell, bigText } from './core/lib.js';
import { T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  // exact word lookup (Wd() matches prefixes); n = occurrence in the line
  const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const Wx = (word, line, n = 0) => {
    const hits = T.words.filter((w) => w.line === line && norm(w.w) === norm(word));
    if (!hits[n]) throw new Error(`word "${word}" #${n} not in line ${line}`);
    return hits[n].s;
  };
  const at = (w, i, n = 0) => Wx(w, i, n) - 0.05;          // cut = the caption chunk's start
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the hook set: hero in bed in the dark, phone light, x-ray eye lens ──
  const HX = 600, HY = 1250, HS = 1.7;
  const hp = (lx, ly) => [HX + lx * HS, HY + (ly - 350) * HS];          // head-local → screen
  const HOOK_CAM = [600, 700];
  const LENS = [230, 330], LR = 150;
  const PHONE_ARM = { e: [215, 60], h: [190, -70] };
  const blanket = () => {
    ctx.beginPath(); ctx.moveTo(-300, 1420); ctx.quadraticCurveTo(200, 1330, 560, 1360); ctx.quadraticCurveTo(860, 1385, W + 300, 1330);
    ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = '#9DCBE0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(-300, 1440); ctx.quadraticCurveTo(200, 1350, 560, 1380); ctx.quadraticCurveTo(860, 1405, W + 300, 1350);
    ctx.lineTo(W + 300, 1380); ctx.quadraticCurveTo(860, 1440, 560, 1420); ctx.quadraticCurveTo(200, 1400, -300, 1480); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill();
  };
  // the tear on the screen-left eye: welling (default) → spill 0..1 rolls it down the cheek
  const tear = (t, spill = 0) => {
    const [ex, ey] = hp(-44, 32), bob = Math.sin(t * 3) * 2;
    ell(ex, ey + 2, 24 * HS * 0.55, 7 * HS * 0.55, '#7EC3E0'); ell(ex, ey + 1, 21 * HS * 0.55, 5 * HS * 0.55, C.sky);
    if (spill > 0) { const k = clamp(spill); line([[ex - 4, ey + 8], [ex - 8, ey + 8 + 120 * k]], C.sky, 12); }
    const v = eo(clamp(spill));
    K.drop(ex - 4 - 6 * v, ey + 14 + bob + 140 * v, 0.42 + 0.1 * v, 0, 1 - seg(spill, 0.92, 1));
  };
  const redRims = () => { ctx.save(); ctx.globalAlpha = 0.55; for (const sd of [-1, 1]) { const [x, y] = hp(sd * 40, 6); ctx.beginPath(); ctx.ellipse(x, y, 31 * HS, 34 * HS, 0, 0, Math.PI * 2); ctx.strokeStyle = C.red; ctx.lineWidth = 9; ctx.stroke(); } ctx.restore(); };
  const heroInBed = (t, { spill = 0, eyes = 'wide', brow = 0.5, mouth = 'flat', light = 1, cry = 0, armL = null, lookY = 0 } = {}) => {
    K.spBedroom(1700, t, { shelf: false });
    // headboard + pillow behind him
    rr(250, 820, 700, 1200, 30); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(270, 840, 660, 1200, 22); ctx.fillStyle = '#B5653F'; ctx.fill();
    ell(600, 1000, 330, 110, C.white); ell(600, 1030, 320, 80, '#DCD6CB');
    K.man({ x: HX, y: HY, s: HS, eyes, brow, mouth, lookY, cry, ct: t, arm: PHONE_ARM, armL: armL || K.ARM.down,
      holding: (x, y) => K.dyPhoneBack(x + 30, y - 60, 0.3, 0.1) });
    // phone light: a flat pale wedge from the screen to his face + the tint on the face
    K.dyFaceLight(HX, HY, HS, light);
    if (eyes === 'wide') redRims();
    const [px, py] = hp(28, 106); K.dyPimple(px, py, 16);
    blanket();
  };
  const hookScene = (t, { spill = 0, dry = 0.65, flash = 0, lensOn = 1 } = {}) => {
    heroInBed(t, {});
    tear(t, spill);
    // lens + connector to the screen-left eye
    const [ex, ey] = hp(-74, 0);
    line([[LENS[0] + 104, LENS[1] + 110], [ex, ey]], C.ink, 9); circle(ex, ey, 13, C.ink); circle(ex, ey, 7, C.cyan);
    K.dyEyeLens(LENS[0], LENS[1], LR, { film: 1, dry, nerves: flash, t, pool: 0.5 }, lensOn);
    K.dyCounter(LENS[0], LENS[1] + LR + 82, 0.52, '5', '/MIN');
  };

  // ── 1 · HOOK "What happens if you stop blinking?" ──
  {
    const stp = Wx('stop', 0), bl = Wx('blinking?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: hero sitting up in bed in the dark, face lit pale blue by the phone in his hand, eyes wide + red-rimmed, a tear welling on the lower lid; cyan-rimmed lens top left shows his tear film broken into dry islands, "5 /MIN" blink counter under it (rewatch), small pimple on his chin (rewatch for the tease); on "stop" the islands widen + flash red, on "blinking" the tear spills down his cheek',
      draw(lt, d, t) {
        hookScene(t, { dry: 0.65 + 0.35 * eo(seg(lt, stp, stp + 0.4)), flash: eo(seg(lt, stp, stp + 0.2)), spill: seg(lt, bl, bl + 0.7) });
      } });
    cue(0.02, 'pop', { gain: 0.15 }); cue(stp, 'alarm', { dur: 0.4, gain: 0.12 }); cue(bl, 'plop', { gain: 0.35 });
  }

  // ── 2 · "Your eyes start watering." (closer on his face, tears stream) ──
  {
    const st = at('your', 1), ey = Wx('eyes', 1) - st, wa = Wx('watering.', 1) - st;
    const Z = 1.75, ZC = hp(0, 30);
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'closer on his face (same bed + phone light, on screen at the cut), eyes wide + red-rimmed; yellow ring round his eyes on "eyes"; both eyes stream tears on "watering", brows go sad',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(540, 760); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const c = eo(seg(lt, wa - 0.1, wa + 0.5));
        heroInBed(t, { cry: 0.25 + 0.6 * c, brow: lerp(0.5, 0.8, c) });
        tear(t, 0);
        ctx.restore();
        K.hiRing(540, 760 + (-338 + 6 - 30) * HS * Z + 0, 200 * Z * 0.85, 70 * Z * 0.85, blip(lt, ey, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + ey, 'pop', { gain: 0.4 }); cue(st + wa, 'bubbles', { dur: 0.6, gain: 0.25 });
  }

  // option pills (guess + answer): A TOO WET (water drop) / B TOO DRY (cracked ground)
  const PA = [330, 165], PB = [330, 275], PS = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    const wa = K.abPill('A', 'TOO WET', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'TOO DRY', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.drop(PA[0] + wa / 2 + 50, PA[1] + 6, 0.75 * a, 0, 1); ctx.restore(); }
    if (b > 0) K.dyCrackIcon(PB[0] + wb / 2 + (check > 0 ? 130 : 55), PB[1], 0.62 * b);
  };
  const EYE = [540, 790], ES = 0.95;

  // ── 3 · GUESS "Too wet, or secretly too dry? Guess." ──
  {
    const st = at('too', 1), we = Wx('wet,', 1) - st, se = Wx('secretly', 1) - st, dr = Wx('dry?', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.04, note: 'guess: big macro of his watering eye (on screen at the cut): tears pool on the lower lid and roll off; small A TOO WET pill (+ drop) pops on "wet", B TOO DRY (+ cracked-ground icon) on "dry"; a faint dry island shows through on "secretly" (rewatch); both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        plain('#33405A');
        K.dyEye(EYE[0], EYE[1], ES, { film: 1, pool: 1, dry: 0.3 * eo(seg(lt, se, se + 0.5)), t });
        const bo = blip(lt, gu, 0.3);
        pills({ a: pop(lt, we - 0.02), b: pop(lt, dr), ha: blip(lt, we, 0.4) + bo, hb: blip(lt, dr, 0.4) + bo });
        K.pill('?', 880, 220, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + we, 'pop', { gain: 0.6 }); cue(st + dr, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 4 · "Each blink spreads a thin film of tears." (the lid wipes a film across) ──
  {
    const st = at('each', 2), bl = Wx('blink', 2) - st, sp = Wx('spreads', 2) - st, th = Wx('thin', 2) - st, fi = Wx('film', 2) - st, te = Wx('tears.', 2) - st;
    const E4 = [540, 720], S4 = 1.15;
    add({ id: 'S04', at: st, cam: E4, zoom: 0.05, note: 'macro of the eye on the cream bg (on screen at the cut), a little dull with faint dry spots; on "blink" the upper lid sweeps down like a wiper, on "spreads" it lifts and leaves a glossy pale-blue film behind (dry spots gone), sparkles; TEAR FILM tag on "film"',
      draw(lt, d, t) {
        plain(C.bg);
        const down = eio(seg(lt, bl - 0.05, sp)), up = eio(seg(lt, sp, sp + 0.35)), lid = down * (1 - up);
        const filmOn = lt > sp ? 1 : 0;
        K.dyEye(E4[0], E4[1], S4, { lid, film: filmOn ? 1 : 0.15, dry: filmOn ? 0 : 0.35, t });
        K.sparkle4(E4[0] + 200, E4[1] - 150, 60, blip(lt, sp + 0.3, 0.6)); K.sparkle4(E4[0] - 230, E4[1] + 40, 40, blip(lt, sp + 0.4, 0.6));
        K.tag('TEAR FILM', 540, 230, 540, E4[1] - 150, 52, pop(lt, fi - 0.05, 0.3));
        K.hiRing(E4[0], E4[1] + 10 * S4, 270 * S4, 150 * S4, blip(lt, te, 0.6) * 0.9);
      } });
    cue(st, 'whoosh'); cue(st + bl, 'slide', { dur: 0.3, gain: 0.35 }); cue(st + sp + 0.3, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.5 });
  }

  // ── 5 · "Most adults blink fourteen to seventeen times a minute." (relaxed, outdoors) ──
  {
    const st = at('most', 3), ad = Wx('adults', 3) - st, bl = Wx('blink', 3) - st, fo = Wx('fourteen', 3) - st, se = Wx('seventeen', 3) - st, ti = Wx('times', 3) - st, mi = Wx('minute.', 3) - st;
    const X5 = 400, Y5 = 1250, S5 = 1.45;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.05, note: 'a new place: sunny park, the relaxed hero smiling (on screen at the cut), blinking on his own easily (on "blink" and later); blink counter pops on "fourteen" (14), becomes 14-17 on "seventeen", /MIN unit on "times", bumps on "minute" (Cleveland Clinic figure)',
      draw(lt, d, t) {
        K.dvPark({ ground: 1500, t });
        const blinkAt = [bl + 0.05, bl + 1.3, mi + 0.1];
        const shut = blinkAt.some((b) => lt > b && lt < b + 0.14);
        K.man({ x: X5, y: Y5, s: S5, eyes: shut ? 'closed' : 'n', mouth: 'smile', brow: 0.2, arm: K.ARM.hip, armL: K.ARM.hip });
        const n = lt < se ? '14' : '14-17';
        K.dyCounter(760, 300, 0.85, n, lt > ti ? '/MIN' : '', { sc: pop(lt, fo, 0.3), bump: blip(lt, se, 0.3) + blip(lt, mi, 0.3) });
      } });
    cue(st, 'whoosh'); cue(st + fo, 'pop', { gain: 0.5 }); cue(st + se, 'pop', { gain: 0.5 }); cue(st + ti, 'tock', { gain: 0.3 }); cue(st + mi, 'tock', { gain: 0.3 });
  }

  // ── 6 · RELATABLE "Ever stared at your phone until your eyes felt gritty?" ──
  {
    const st = at('ever', 4), sta = Wx('stared', 4) - st, ph = Wx('phone', 4) - st, un = Wx('until', 4) - st, ey = Wx('eyes', 4) - st, gr = Wx('gritty?', 4) - st;
    const X6 = 560, Y6 = 1230, S6 = 1.45;
    const HOLD = { e: [200, 0], h: [120, -140] };
    const RUB = { e: [200, -90], h: [40, -335] };
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.06, note: 'relatable: daytime room, the hero holding his phone up (on screen at the cut), staring down at it, eyes stop moving; yellow ring on the phone on "phone"; on "eyes" his brows knit, on "gritty" he rubs one eye with his free hand, eyes squeezed, little grit specks + shock lines',
      draw(lt, d, t) {
        K.home();
        const rub = eo(seg(lt, gr - 0.2, gr + 0.05));
        const armL = K.armPose(K.ARM.down, RUB, rub), wig = rub * Math.sin(lt * 24) * 10;
        const sq = lt > gr;
        K.man({ x: X6, y: Y6, s: S6, eyes: sq ? 'squeeze' : 'n', lookY: 1, look: 0.4, mouth: sq ? 'o' : 'flat', brow: lt > ey ? 0.1 : 0.4, frown: lt > ey && !sq,
          arm: HOLD, armL: { e: armL.e, h: [armL.h[0] + wig, armL.h[1]] }, holding: (x, y) => K.phoneSmall(x + 10, y - 70, 0.36, -0.2) });
        const [phx, phy] = [X6 + (120 - 24) * S6, Y6 + (-140 - 84) * S6];
        K.hiRing(phx, phy, 120, 160, blip(lt, ph, 0.7));
        if (sq) { for (let i = 0; i < 5; i++) { const an = -2.4 + i * 0.45, r = 140 + 30 * Math.sin(lt * 9 + i); circle(X6 - 40 * S6 + Math.cos(an) * r, Y6 - 344 * S6 + Math.sin(an) * r, 7, '#B98F1E'); } }
        K.shockLines(X6 - 40 * S6, Y6 - 344 * S6, 190, blip(lt, gr + 0.05, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + ph, 'pop', { gain: 0.4 }); cue(st + gr, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + gr + 0.1, 'boing', { gain: 0.25 });
  }

  // ── 7 · "At a screen, that can drop to about five." (counter crashes to 5, screen glow) ──
  {
    const st = at('at', 5), sc_ = Wx('screen,', 5) - st, dr = Wx('drop', 5) - st, fv = Wx('five.', 5) - st;
    const X7 = 540, Y7 = 1060, S7 = 1.15;
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.07, note: 'office: the hero behind a laptop at his desk, staring wide-eyed (on screen at the cut), the blink counter (14-17 /MIN) above him; on "screen" the laptop light washes his face; on "drop" the counter wobbles and sinks, then slams to 5 /MIN with a thud on "five" (no in-between numbers); the screen glow grows over the frame',
      draw(lt, d, t) {
        K.sitOffice(2300);
        K.man({ x: X7, y: Y7, s: S7, sit: true, eyes: 'wide', mouth: 'flat', brow: 0.3, arm: K.ARM.down, armL: K.ARM.down });
        K.dyFaceLight(X7, Y7, S7, eo(seg(lt, sc_, sc_ + 0.3)));
        K.workDesk(X7 + 80, Y7 + 60, 1.05, { t });
        rr(X7 + 80 - 410 * 1.05, Y7 + 60 + 500, 820 * 1.05, 900, 0); ctx.fillStyle = '#9A5333'; ctx.fill();
        rr(X7 + 80 - 390 * 1.05, Y7 + 60 + 500, 780 * 1.05, 900, 0); ctx.fillStyle = '#B5653F'; ctx.fill();   // desk front runs off the frame
        // only the two sourced figures: 14-17 wobbles + sinks from "drop", then slams to 5 on "five"
        const fall = eio(seg(lt, dr, fv)), wob = lt > dr && lt < fv ? Math.sin(lt * 40) * 0.06 : 0;
        const cy = lt < fv ? lerp(270, 300, fall) : lerp(300, 330, eob(seg(lt, fv, fv + 0.25)));
        if (lt > fv) K.burst(540, cy - 20, 2.4, 1 - seg(lt, fv + 0.1, fv + 0.6));
        ctx.save(); ctx.translate(540, cy); ctx.rotate(wob); K.dyCounter(0, 0, 0.85, lt > fv ? '5' : '14-17', '/MIN', { sc: 1, bump: blip(lt, fv, 0.3) }); ctx.restore();
        ctx.save(); ctx.globalAlpha = 0.35 * eio(seg(lt, fv + 0.1, d)); ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + dr, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + fv, 'thud', { gain: 0.7 }); cue(st + fv + 0.05, 'pop', { gain: 0.4 });
  }

  // ── the eye-surface set (x-ray film + big eye lens) for the re-hook → answer ──
  const BIG = [540, 780], BR = 330;
  const BRAIN = [820, 250], BRR = 130;
  // ── 8a · RE-HOOK "But here's the twist:" (crash-zoom into the eye surface) ──
  {
    const st = at('but', 6), he = Wx("here's", 6) - st, tw = Wx('twist:', 6) - st;
    add({ id: 'S08', at: st, cam: BIG, zoom: 0.08, note: 'RE-HOOK: hard cut to the x-ray film, a big cyan-rimmed lens crash-zooms in on the eye surface (on screen at the cut): glossy film; yellow bursts on "here\'s" and "twist", a first dry island flickers in on "twist"',
      draw(lt, d, t) {
        K.xray(t);
        K.dyEyeLens(BIG[0], BIG[1], BR, { film: 1, dry: 0.25 * eo(seg(lt, tw, tw + 0.4)), t }, lerp(0.55, 1, eob(seg(lt, 0, 0.32))));
        K.burst(BIG[0] + 340, BIG[1] - 340, 1.4, blip(lt, he, 0.6));
        K.burst(BIG[0] - 340, BIG[1] - 330, 1.2, blip(lt, tw, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + tw, 'slam', { gain: 0.45 });
  }

  // ── 8b · "as that film dries, nerves sound the alarm," ──
  {
    const st = at('as', 6), fi = Wx('film', 6) - st, dr = Wx('dries,', 6) - st, ne = Wx('nerves', 6) - st, so = Wx('sound', 6) - st, al = Wx('alarm,', 6) - st;
    add({ id: 'S09', at: st, cam: [600, 640], zoom: 0.06, note: 'same lens (on screen at the cut): the glossy film thins and breaks into six dull dry islands with red jagged rims on "dries"; tiny red alarm lights blink in every island on "nerves"; on "alarm" a nerve wire runs from the eye up to a brain lens (top right), a yellow signal races up it and the brain flashes red',
      draw(lt, d, t) {
        K.xray(t);
        const dry = 0.15 + 0.85 * eo(seg(lt, dr - 0.1, dr + 0.5));
        const r = K.dyEyeLens(BIG[0], BIG[1], BR, { film: 1 - 0.6 * eo(seg(lt, fi, dr + 0.4)), dry, nerves: eo(seg(lt, ne, ne + 0.2)), t });
        const wire = eo(seg(lt, al - 0.15, al + 0.3));
        if (wire > 0) K.nerve([[BIG[0] + 230, BIG[1] - 260], [BIG[0] + 270, BIG[1] - 360], [BRAIN[0], BRAIN[1] + BRR + 10]], seg(lt, al, al + 0.4) < 1 ? seg(lt, al, al + 0.4) : -1, wire);
        const bs = pop(lt, al - 0.1, 0.3);
        if (bs > 0) K.lens(BRAIN[0], BRAIN[1], BRR, bs, () => { K.brain(0, 0, 0.42, { t, wob: 1 }); K.alarmBulb(0, -2, 22, eo(seg(lt, al + 0.35, al + 0.5)), t); }, C.xnavy);
        K.pill('NERVES', 250, 300, 46, C.white, C.ink, pop(lt, ne, 0.3));
        if (lt > ne) { ctx.save(); ctx.globalAlpha = clamp((lt - ne) * 4); line([[250, 340], [r.isl[1][0] - 10, r.isl[1][1] - 30]], C.white, 7); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + dr, 'sizzle', { dur: 0.5, gain: 0.2 }); cue(st + ne, 'pop', { gain: 0.45 }); cue(st + ne + 0.1, 'alarm', { dur: 0.9, gain: 0.25 }); cue(st + al, 'zip', { gain: 0.35 });
  }

  // ── 9 · "and your brain sends a wave of reflex tears." ──
  {
    const st = at('and', 7), br = Wx('brain', 7) - st, se = Wx('sends', 7) - st, wa = Wx('wave', 7) - st, re = Wx('reflex', 7) - st;
    const BL = [820, 270], BLR = 160;
    add({ id: 'S10', at: st, cam: [560, 640], zoom: 0.05, note: 'same lens + brain lens top right (on screen at the cut, alarm still blinking); the brain wobbles on "brain" and slams a big red button on "sends", a signal races down the wire to the tear gland at the eye\'s outer corner; on "wave" the gland\'s gate lifts and a pale-blue tear wave washes across the eye (dry islands still flashing under it); REFLEX TEARS pill on "reflex"',
      draw(lt, d, t) {
        K.xray(t);
        const wv = seg(lt, wa - 0.05, wa + 0.8);
        const r = K.dyEyeLens(BIG[0], BIG[1], BR, { film: 0.4, dry: 1, nerves: 1, gland: 1, gate: eo(seg(lt, wa - 0.15, wa + 0.1)), wave: wv > 0 ? wv * 0.55 : -1, t });
        const g = r.pt([200, -190]);
        K.nerve([[BL[0] - 60, BL[1] + BLR + 10], [g[0] + 40, g[1] - 70], [g[0] + 10, g[1] - 20]], lt > se ? seg(lt, se + 0.1, wa) : -1, 1);
        const press = blip(lt, se, 0.35);
        K.lens(BL[0], BL[1], BLR, 1, () => {
          K.brainBuddy(-10, -30, 0.36, { t, wob: blip(lt, br, 0.5), point: 0.2 + 0.6 * eo(seg(lt, se - 0.2, se)), ang: Math.PI / 2 + 0.25, look: 0, eyes: 'n', mouth: 'o' });
          K.dyButton(-30, 120, 0.55, press);
          K.alarmBulb(90, -110, 12, 1, t);
        }, C.xnavy);
        K.pill('REFLEX TEARS', 300, 230, 46, C.white, C.ink, pop(lt, re, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + br, 'boing', { gain: 0.3 }); cue(st + se, 'slam', { gain: 0.5 }); cue(st + wa, 'slide', { dur: 1.2, gain: 0.35 }); cue(st + wa + 0.1, 'bubbles', { dur: 0.8, gain: 0.25 }); cue(st + re, 'pop', { gain: 0.45 });
  }

  // ── 10a · ANSWER "Answer: secretly too dry." ──
  const A_EYE = [540, 800], A_R = 290;
  const CMT = [540, 395];
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, sc);
  const cm0 = Wx('dry.', 8) + 0.12, cm1 = cm0 + 1.45;          // COMMENT A OR B window (film time)
  const t10 = at('answer:', 8), t11 = at('those', 8);
  const waveAt = (t) => 0.55 + 0.45 * seg(t, t10, t11 + 1.2);
  {
    const st = t10, an = Wx('answer:', 8) - st, se = Wx('secretly', 8) - st, dr = Wx('dry.', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.04, note: 'ANSWER: the eye lens (on screen at the cut) with the tear wave washing over it, but the dry islands keep flashing on top; A TOO WET / B TOO DRY pills at lt 0.03; yellow ring round the islands on "secretly"; on "dry" B gets the green check, A dims; COMMENT A OR B pill (never voiced) from just after "dry", full size ~1.45 s into S12',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.dyEyeLens(A_EYE[0], A_EYE[1], A_R, { film: 0.4, dry: 1, nerves: 1, wave: waveAt(t), t });
        K.hiRing(A_EYE[0] - 20, A_EYE[1], 190, 120, blip(lt, se, 0.8));
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, dr, 0.3), dimA: eo(seg(lt, dr, dr + 0.3)), hb: blip(lt, dr, 0.4) });
        comment(st + lt > cm0 ? pop(lt, cm0 - st, 0.2) : 0);
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.35 }); cue(st + dr, 'pop', { gain: 0.7 }); cue(st + dr + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 });
  }

  // ── 10b · "Those tears can't fix the dryness." ──
  {
    const st = t11, te = Wx('tears', 8) - st, ca = Wx("can't", 8) - st, fx = Wx('fix', 8) - st, dn = Wx('dryness.', 8) - st;
    add({ id: 'S12', at: st, cam: A_EYE, zoom: 0.07, note: 'same eye lens (on screen at the cut, pills + check carried): the wave slides off the eye to the left without sealing anything, tears spill over the lower lid; red X flashes on the islands on "can\'t"; COMMENT A OR B carried to ~26.75 s, then the FOLLOW pill pops in its place on "fix" (77%); the islands pulse bigger on "dryness"',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.dyEyeLens(A_EYE[0], A_EYE[1], A_R, { film: 0.4, dry: 1 + 0.15 * blip(lt, dn, 0.4), nerves: 1, wave: waveAt(t), pool: eo(seg(lt, te, te + 0.4)), t });
        K.redX(A_EYE[0], A_EYE[1], lerp(1.1, 0.85, eo(seg(lt, ca, ca + 0.2))), 0.9 * blip(lt, ca, 0.8), 0.6);
        pills({ check: 1, dimA: 1 });
        const tt = st + lt;
        comment(tt < cm1 ? 1 : 0);
        if (tt >= cm1) K.followPill(CMT[0], CMT[1], pop(tt, Math.max(cm1, st + fx), 0.3), t, 46);
      } });
    cue(st, 'whoosh'); cue(st + ca, 'slam', { gain: 0.35 }); cue(st + fx, 'pop', { gain: 0.5 }); cue(st + dn, 'alarm', { dur: 0.5, gain: 0.15 });
  }

  // ── 11 · SAFETY "Painful, red eye? Get help fast." ──
  {
    const st = at('painful,', 9), re = Wx('red', 9) - st, ge = Wx('get', 9) - st, fa = Wx('fast.', 9) - st;
    const E11 = [540, 620];
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.04, note: 'safety: one sore eye in a round window (on screen at the cut, lid half down, red zaps), PAINFUL pill at lt 0.05; the white of the eye flushes red with veins on "red" (RED pill); GET HELP FAST red pill pops on "Get", bounces on "fast"',
      draw(lt, d, t) {
        plain(C.bg);
        K.dyEye(E11[0], E11[1], 0.95, { lid: 0.3, red: 0.25 + 0.75 * eo(seg(lt, re - 0.05, re + 0.3)), pool: 0.6, t });
        K.painZap(E11[0] + 260, E11[1] - 230, 1.1, pop(lt, 0.03, 0.25), t);
        K.pill('PAINFUL', 230, 230, 50, C.ink, C.white, pop(lt, 0.05, 0.25));
        K.pill('RED', 230, 340, 50, C.red, C.white, pop(lt, re, 0.3));
        K.pill('GET HELP FAST', 540, 1090, 56, C.red, C.white, pop(lt, ge, 0.3) * (1 + 0.08 * blip(lt, fa, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + re, 'pop', { gain: 0.4 }); cue(st + ge, 'thud', { gain: 0.5 }); cue(st + fa, 'pop', { gain: 0.4 });
  }

  // ── 12a · TEASE "Next Body File: the pimple you don't pop." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, pi = Wx('pimple', 10) - st, po = Wx('pop.', 10) - st;
    const PH = [470, 640], PSc = 1.5;
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.05, note: 'tease (cut on "Next"): the phone\'s front camera (on screen at the cut, feed already on): the hero\'s own face, chin pimple visible; NEXT pill + pimple badge at lt 0.03 (top right); BODY FILES badge on "Body"; on "pimple" he notices it (brows up) and a yellow ring circles it; on "pop" the badge bounces (no squeezing shown)',
      draw(lt, d, t) {
        plain('#1E2638');
        const notice = lt > pi;
        const pp = K.dySelfie(PH[0], PH[1], PSc, { face: { eyes: notice ? 'wide' : 'n', lookY: notice ? 0 : 0.6, brow: notice ? 0.9 : 0.2, mouth: lt > po ? 'o' : 'flat' } });
        K.hiRing(pp[0], pp[1], 60, 50, notice ? Math.min(1, (lt - pi) * 4) : 0);
        K.dyPimpleBadge(890, 330, 0.62, pop(lt, 0.03, 0.25) * (1 + 0.1 * blip(lt, po, 0.4)), { t });
        K.pill('NEXT', 890, 500, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 1110, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + pi, 'pop', { gain: 0.5 }); cue(st + po, 'boing', { gain: 0.3 });
  }

  // ── 12b · LOOP "Squeezing can push it deeper." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('squeezing', 10), pu = Wx('push', 10) - st, de = Wx('deeper.', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 bed shot (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card top right from ~0.1 s: BODY FILES + FOLLOW, pimple badge + NEXT; on "push" a red arrow pushes the pimple core deeper in the badge',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, {});
        badge(800, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(800, 180, pop(lt, 0.3), t, 36);
        K.dyPimpleBadge(730, 320, 0.42, pop(lt, 0.15, 0.3), { push: eo(seg(lt, pu, de + 0.2)), t });
        K.pill('NEXT', 900, 320, 36, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + pu, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + de, 'thud', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
