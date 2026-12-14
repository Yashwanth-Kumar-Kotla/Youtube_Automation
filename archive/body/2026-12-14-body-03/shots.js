// WHAT HAPPENS IF YOU SWALLOW A WATERMELON SEED?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero mid-bite into a big watermelon wedge, juice at the mouth corners; an x-ray
// lens (left) shows his throat with one black seed at the top, about to go down. On "swallow" the seed slides down the throat.
// The loop shot draws the same scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart from
// the end-card badges and the caption.
// THE RACE: two stopwatches (HUD, screen coords) pinned top-left (SEED) and top-right (GUT) from "race" to the answer. Their
// progress arcs share one clock: the GUT arc fills to 1 on "hours" (line 8), the SEED arc only reaches 0.42 (30 h of 72 h)
// = the rewatch detail. Readouts appear only when voiced: "3 DAYS" on "days" (Oregon State), "20-30 HRS" on "hours" (Indiana).
// Never shown: a reason a seed can't sprout, toilet imagery, choking, advice to eat/avoid seeds.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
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
  const blip = (lt, a, d = 0.35) => (lt > a && lt < a + d ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const screen = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };   // draw in screen px (HUD)
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the race HUD (screen coords) ──
  const RS = Wx('race', 1), AS = Wx('hours,', 7), TOPS = Wx('tops.', 7);
  const DAYS = Wx('days', 6);
  const SEEDC = [190, 175], GUTC = [890, 175];
  const raceK = (t) => eio(seg(t, RS, AS));
  const hud = (t, sc = 1) => {
    if (t < RS || sc <= 0) return;
    const run = clamp((Math.min(t, AS) - RS)), ang = (Math.min(t, AS) - RS) * 5.2;
    const s1 = sc * pop(t, RS, 0.3), s2 = sc * pop(t, RS + 0.08, 0.3);
    screen(() => {
      K.wmClock(SEEDC[0], SEEDC[1], { label: 'SEED', icon: 'seed', prog: 0.42 * raceK(t), ang: ang * 0.42, sc: s1,
        readout: t > DAYS ? '3 DAYS' : '', rsc: pop(t, DAYS, 0.3), flash: blip(t, DAYS, 0.5), src: t > DAYS + 0.25 ? 'OREGON STATE' : '', ssc: seg(t, DAYS + 0.25, DAYS + 0.5) });
      K.wmClock(GUTC[0], GUTC[1], { label: 'GUT', icon: 'gut', prog: raceK(t), ang, sc: s2,
        readout: t > AS ? '20-30 HRS' : '', rsc: pop(t, AS, 0.3), flash: blip(t, AS, 0.5), src: t > AS + 0.25 ? 'INDIANA UNIV.' : '', ssc: seg(t, AS + 0.25, AS + 0.5), done: pop(t, TOPS, 0.3) });
      void run;
    });
  };

  // ── the hook set: hero mid-bite into a watermelon wedge, x-ray gulp lens on the left ──
  const HX = 600, HY = 1340, HS = 1.95;
  const hp = (lx, ly) => [HX + lx * HS, HY + ly * HS];          // man-local → screen
  const HOOK_CAM = [600, 760];
  const CHEST = { e: [215, 20], h: [90, -110] };   // holding something at chest height (clear of the caption)
  const GRIP = { e: [235, -30], h: [112, -232] };
  const LENS = [190, 610], LR = 131;
  const WEDGE = [HX, hp(0, -264)[1] + 8], WS = 1.39;
  const heroBite = (t, { eyes = 'n', brow = 0.3, sw = 0, look = 0 } = {}) => {
    K.man({ x: HX, y: HY, s: HS, eyes, brow, look, mouth: 'o', arm: GRIP, armL: GRIP });
    // the throat bulges for a moment on the gulp (sw 0..1)
    if (sw > 0) { const [nx, ny] = hp(0, -222); ell(nx, ny + 6, 40 + 18 * sw, 26 + 8 * sw, C.skin); ell(nx + 10, ny + 4, 18 * sw, 8 * sw, '#F2CDB5'); }
    K.wmWedge(WEDGE[0], WEDGE[1], WS, 0, { bite: 1 });
    for (const sd of [-1, 1]) { const [x, y] = [WEDGE[0] + sd * 185, WEDGE[1] + 58]; ell(x, y, 34, 26, C.skin, sd * 0.4); ell(x - sd * 10, y - 12, 18, 12, C.skinShade, sd * 0.4); }   // thumbs on the rind
    // juice at the mouth corners
    for (const [dx, ph] of [[-150, 0], [120, 0.5]]) { const k = (((t * 0.8 + ph) % 1) + 1) % 1; K.drop(WEDGE[0] + dx * (1 - 0.1 * k), WEDGE[1] + 120 - 40 * Math.abs(dx) / 150 + 160 * k * k, 0.32, 0, 1 - k, [C.pinkDark, C.pink]); }
  };
  const hookScene = (t, { u = 0, squeeze = 0, ring = 0, eyes = 'n', brow = 0.3, sw = 0 } = {}) => {
    K.home();
    heroBite(t, { eyes, brow, sw });
    const [nx, ny] = hp(-30, -228);
    line([[LENS[0] + 110, LENS[1] + 100], [nx, ny]], C.cyan, 9); circle(nx, ny, 13, C.ink); circle(nx, ny, 7, C.cyan);
    K.wmGulpLens(LENS[0], LENS[1], LR, { u, squeeze, ring, t });
  };

  // ── 1 · HOOK "What happens if you swallow a watermelon seed?" ──
  {
    const sw = Wx('swallow', 0), wa = Wx('watermelon', 0), se = Wx('seed?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: the hero mid-bite into a big watermelon wedge (both hands on the rind, juice at the mouth corners); x-ray gulp lens (left) shows his throat with one black seed at the top; on "swallow" eyes go wide, the throat bulges and the seed slides down the lens; on "seed" a yellow ring circles it',
      draw(lt, d, t) {
        const g = eio(seg(lt, sw, sw + 0.7));
        hookScene(t, { u: 0.5 * g, squeeze: Math.sin(Math.PI * g), ring: blip(lt, se, 0.7), eyes: lt > sw ? 'wide' : 'n', brow: lt > sw ? 0.9 : 0.3, sw: Math.sin(Math.PI * g) });
      } });
    cue(0.02, 'pop', { gain: 0.15 }); cue(sw, 'gulp', { gain: 0.7 }); cue(sw + 0.1, 'slide', { dur: 0.6, gain: 0.3 }); cue(se, 'pop', { gain: 0.4 });
  }

  // ── 2 · "Mid-bite, gulp. The race starts:" (x-ray body, the seed drops to the stomach; the clocks pop) ──
  const X2 = 540, Y2 = 1100, S2 = 1.3;
  {
    const st = at('mid-bite,', 1), gu = Wx('gulp.', 1) - st, ra = Wx('race', 1) - st, sa = Wx('starts:', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.05, note: 'x-ray: the whole body goes x-ray (head normal, still mid-bite on the wedge), the black seed at his mouth (on screen at the cut); on "gulp" it slides down the throat into the stomach (plop); on "race" the two stopwatches pop in the top corners (SEED left, GUT right) and their hands start running; bursts on "starts"',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: X2, y: Y2, s: S2, xray: true, eyes: lt > gu ? 'wide' : 'n', brow: lt > gu ? 0.8 : 0.3, mouth: 'o', arm: GRIP, armL: GRIP, pulse: 0.3 * blip(lt, gu + 0.45, 0.4) });
        K.wmWedge(X2, Y2 + (-264) * S2 + 8, 0.93, 0, { bite: 1 });
        const u = eio(seg(lt, gu, gu + 0.5)), [fx, fy] = K.foodAt(u);
        K.wmSeed(X2 + fx * S2, Y2 + fy * S2, 0.9, 0.2 * Math.sin(lt * 4), { xr: true });
        K.burst(SEEDC[0] + 150, SEEDC[1] + 20, 1, blip(lt, sa, 0.5)); K.burst(GUTC[0] - 150, GUTC[1] + 20, 1, blip(lt, sa, 0.5));
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + gu, 'gulp', { gain: 0.6 }); cue(st + gu + 0.45, 'plop', { gain: 0.4 }); cue(st + ra, 'pop', { gain: 0.5 }); cue(st + ra + 0.08, 'pop', { gain: 0.5 }); cue(st + sa, 'tock', { gain: 0.4 });
  }

  // option pills: A SPROUTS FIRST (sprout icon) / B KICKED OUT FIRST (exit icon)
  const PA = [500, 975], PB = [500, 1090], PS = 40;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    const wa = K.abPill('A', 'SPROUTS FIRST', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'KICKED OUT FIRST', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.wmSprout(PA[0] + wa / 2 + 56, PA[1] + 34, 0.45 * a, 1); ctx.restore(); }
    if (b > 0) K.wmExitIcon(PB[0] + wb / 2 + (check > 0 ? 130 : 66), PB[1], 0.7 * b, C.white);
  };

  // ── 3 · GUESS "sprout, or get kicked out? Guess." ──
  const STM = [560, 560], STS = 2.8;
  {
    const st = at('sprout,', 1), sp = Wx('sprout,', 1) - st, ki = Wx('kicked', 1) - st, ou = Wx('out?', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: the x-ray stomach big, the seed (little face) sitting at its bottom (on screen at the cut), clocks running in the corners; A SPROUTS FIRST pill (+ sprout icon) pops on "sprout", B KICKED OUT FIRST (+ exit icon) on "kicked"; the seed looks at each; yellow "?" by the seed on "Guess"',
      draw(lt, d, t) {
        K.xray(t);
        K.xrayStomach(STM[0], STM[1], STS, { t, churn: 0.4 });
        const look = lt > ki ? 1 : lt > sp ? -1 : 0;
        K.wmSeed(STM[0] - 14 * STS, STM[1] + 92 * STS + 4 * Math.sin(t * 3), 2.2, 0.15 * Math.sin(t * 2), { face: 1, look, eyes: lt > gu ? 'wide' : 'n', mouth: lt > gu ? 'o' : 'flat' });
        pills({ a: pop(lt, sp), b: pop(lt, ki), ha: blip(lt, sp, 0.4), hb: blip(lt, ki, 0.4) });
        K.pill('?', STM[0] + 120, STM[1] + 180, 70, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        hud(t);
        void ou;
      } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.6 }); cue(st + ki, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 4 · "First stop, your stomach: a churning bath of acid." (inside the stomach) ──
  {
    const st = at('first', 2), sto = Wx('stomach:', 2) - st, ch = Wx('churning', 2) - st, ac = Wx('acid.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.07, note: 'inside the stomach (macro): pink walls, yellow acid pool; the seed (worried face) falls in from the top (on screen at the cut) and splashes into the acid on "stomach"; on "churning" the walls churn faster and the seed tumbles; on "acid" the acid flares and bubbles rise round the seed (it stays whole: no dissolving claim)',
      draw(lt, d, t) {
        const churn = eo(seg(lt, ch - 0.1, ch + 0.4));
        const tt = t + churn * (lt - ch) * 1.6;
        ctx.save(); ctx.translate(0, -200); K.insideStomach(tt, 0.85 + 0.15 * blip(lt, ac, 0.8)); ctx.restore();
        const fall = eio(seg(lt, 0, sto + 0.05));
        const sy = lerp(330, 960, fall) + (lt > sto ? Math.sin((lt - sto) * 5) * 18 * (1 + churn) : 0);
        const sx = 540 + churn * Math.sin((lt - ch) * 3.5) * 90;
        const rot = lt > sto ? (lt - sto) * (0.6 + 3.2 * churn) : 0.2;
        if (lt > sto) { const sp = seg(lt, sto, sto + 0.5); ctx.save(); ctx.globalAlpha = 1 - sp; for (let i = 0; i < 6; i++) { const an = -Math.PI + (i + 0.5) * Math.PI / 6; ell(540 + Math.cos(an) * 160 * sp, 960 + Math.sin(an) * 110 * sp, 18, 12, C.yellow); } ctx.restore(); }
        K.wmSeed(sx, sy, 3.2, rot, { face: 1, eyes: 'wide', mouth: 'o' });
        const fl = blip(lt, ac, 0.9);
        if (fl > 0) { ctx.save(); ctx.globalAlpha = fl; for (let i = 0; i < 7; i++) { const ph = ((lt - ac) * 1.2 + i / 7) % 1; ctx.beginPath(); ctx.arc(sx - 150 + i * 50, sy + 40 - ph * 260, 12 + (i % 3) * 6, 0, Math.PI * 2); ctx.strokeStyle = C.yellow; ctx.lineWidth = 7; ctx.stroke(); } ctx.restore(); }
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + sto, 'plop', { gain: 0.6 }); cue(st + ch, 'bubbles', { dur: 0.9, gain: 0.3 }); cue(st + ac, 'sizzle', { dur: 0.6, gain: 0.3 });
  }

  // generic seeds for "some seeds" (bean + sunflower-ish striped seed), small, flat
  const bean = (x, y, s, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * sc, s * sc); ell(0, 0, 60, 38, '#9A5333'); ell(10, 8, 46, 26, '#7A4A30'); ell(-22, -12, 16, 8, '#C98A62', -0.3); ell(0, -30, 12, 6, '#F4F1EA'); ctx.restore(); };
  const stripe = (x, y, s, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate(0.3); ctx.scale(s * sc, s * sc); ell(0, 0, 30, 60, '#3B3B40'); for (const dx of [-14, 0, 14]) { ctx.beginPath(); ctx.moveTo(dx, -52); ctx.quadraticCurveTo(dx * 1.4, 0, dx, 52); ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.stroke(); } ctx.restore(); };

  // ── 5 · "Some seeds wear armor:" (a corn kernel gets its waxy shell) ──
  const KC = [540, 760];
  {
    const st = at('some', 3), se = Wx('seeds', 3) - st, ar = Wx('armor:', 3) - st;
    add({ id: 'S05', at: st, cam: KC, zoom: 0.06, note: 'cream bg: a big smiling corn kernel (a seed) pops at lt 0.03; two small generic seeds (bean, striped seed) pop beside it on "seeds"; on "armor" a glossy waxy shell clamps round the kernel (clank, sparkles) and a WAXY SHELL tag points at it (Cleveland Clinic: waxy coating = defense shield). The watermelon seed is not shown with armor',
      draw(lt, d, t) {
        plain(C.bg);
        bean(230, 860, 1, pop(lt, se, 0.3)); stripe(860, 860, 1, pop(lt, se + 0.08, 0.3));
        const arm = eob(seg(lt, ar, ar + 0.25));
        K.wmCorn(KC[0], KC[1], 3.4 * pop(lt, 0.03, 0.3), 0, { armor: lt > ar ? arm : 0, face: 1, mouth: lt > ar ? 'smile' : 'flat', look: lt > se && lt < ar ? -1 + 2 * seg(lt, se, ar) : 0 });
        if (lt > ar) { K.sparkle4(KC[0] + 160, KC[1] - 170, 40, blip(lt, ar + 0.1, 0.6)); K.sparkle4(KC[0] - 170, KC[1] + 60, 30, blip(lt, ar + 0.2, 0.6)); }
        K.tag('WAXY SHELL', 540, 470, 540, KC[1] - 175, 50, pop(lt, ar + 0.12, 0.3));
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + se, 'pop', { gain: 0.4 }); cue(st + ar, 'thud', { gain: 0.6 }); cue(st + ar + 0.1, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + ar + 0.12, 'pop', { gain: 0.4 });
  }

  // ── 6 · "corn can pass through fully intact." (gut tube, the armored kernel rides through, chompers bounce off) ──
  {
    const st = at('corn', 3), pa = Wx('pass', 3) - st, th = Wx('through', 3) - st, fu = Wx('fully', 3) - st, it = Wx('intact.', 3) - st;
    const GY = 760;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'x-ray film + a pink gut tube close-up: the armored corn kernel already in the tube (on screen at the cut) rides left to right from "pass"; two enzyme chompers snap at it and bounce off its shell (sparks) on "through" and "fully"; on "intact" it stops whole at the right and a green check pops on it',
      draw(lt, d, t) {
        K.xray(t);
        K.gutTube(GY, t, 360);
        const kx = lerp(230, 800, eio(seg(lt, pa - 0.1, it))), ky = GY + Math.sin(lt * 6) * 10;
        for (const [cx, hit, flip] of [[440, th, false], [640, fu, true]]) {
          const open = lt > hit && lt < hit + 0.35 ? 0.05 : 0.5 + 0.3 * Math.sin(lt * 9);
          const bounce = blip(lt, hit, 0.35) * 40;
          K.chomper(cx, GY - 110 - bounce, 56, open, flip);
          K.burst(cx, GY - 40, 0.8, blip(lt, hit, 0.4));
        }
        K.wmCorn(kx, ky, 2.4, Math.sin(lt * 3) * 0.1, { armor: 1, face: 1, mouth: 'smile' });
        K.checkMark(kx + 110, ky - 120, 0.9, pop(lt, it, 0.3));
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + pa, 'slide', { dur: 1.1, gain: 0.3 }); cue(st + th, 'boing', { gain: 0.35 }); cue(st + fu, 'boing', { gain: 0.35 }); cue(st + it, 'pop', { gain: 0.6 });
  }

  // ── 7 · RELATABLE "Ever spotted corn in the toilet? Same armor." (corn on the cob + an x-ray belly lens: NO toilet imagery) ──
  {
    const st = at('ever', 4), sp = Wx('spotted', 4) - st, co = Wx('corn', 4) - st, to = Wx('toilet?', 4) - st, sa = Wx('same', 4) - st, ar = Wx('armor.', 4) - st;
    const X7 = 400, Y7 = 1250, S7 = 1.45, BL = [810, 780], BR = 170;
    add({ id: 'S07', at: st, cam: [560, 760], zoom: 0.05, note: 'relatable (no toilet shown): the hero at home holding a corn cob (on screen at the cut), eyeing it; brow shoots up on "spotted"; on "corn" an x-ray lens pops over his belly showing an armored kernel riding through a gut loop; a yellow "?" pops by his head on "toilet"; SAME ARMOR tag on "same", the kernel shell glints on "armor"',
      draw(lt, d, t) {
        K.home();
        const up = lt > sp;
        K.man({ x: X7, y: Y7, s: S7, arm: CHEST, armL: K.ARM.down, eyes: up ? 'n' : 'n', lookY: 0.7, look: 0.6, brow: up ? 1 : 0.2, smirk: up, mouth: lt > to ? 'o' : 'flat',
          holding: (x, y) => K.wmCob(x + 40, y - 10, 0.85, -0.15) });
        const [bx, by] = [X7 + 30 * S7, Y7 + 60 * S7];
        const ls = pop(lt, co, 0.3);
        if (ls > 0) { ctx.save(); ctx.globalAlpha = clamp(ls); line([[BL[0] - 120, BL[1] + 110], [bx, by]], C.cyan, 9); circle(bx, by, 12, C.ink); circle(bx, by, 6, C.cyan); ctx.restore(); }
        K.lens(BL[0], BL[1], BR, ls, () => {
          ctx.save(); ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(-220, 40); ctx.bezierCurveTo(-80, -90, 60, 140, 220, -20); ctx.strokeStyle = C.pinkDark; ctx.lineWidth = 118; ctx.stroke();
          ctx.strokeStyle = C.pink; ctx.lineWidth = 100; ctx.stroke(); ctx.restore();
          const u = ((lt * 0.35) % 1), kx = lerp(-150, 150, u), ky = 40 * Math.sin(u * 6) - 10;
          K.wmCorn(kx, ky, 0.85, 0.3, { armor: 1 });
          K.sparkle4(kx + 40, ky - 46, 22, blip(lt, ar, 0.5));
        }, C.xnavy);
        K.pill('?', X7 - 250, Y7 - 640, 80, C.yellow, C.ink, pop(lt, to, 0.3));
        K.tag('SAME ARMOR', 790, 515, 790, BL[1] - BR, 48, pop(lt, sa, 0.3));
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + sp, 'boing', { gain: 0.3 }); cue(st + co, 'pop', { gain: 0.45 }); cue(st + to, 'pop', { gain: 0.4 }); cue(st + sa, 'pop', { gain: 0.5 }); cue(st + ar, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── the garden set (out of the body: the seed's side of the race) ──
  const THERMO = (x, y, s, level, sc95) => { K.thermometer(x, y, s, level); K.pill('95°F', x, y - 432 * s - 50, 44, C.red, C.white, sc95); };

  // ── 8 · RE-HOOK "But here's the catch: even in perfect warm soil," (hard cut to a sunny garden) ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, ca = Wx('catch:', 5) - st, pe = Wx('perfect', 5) - st, wa = Wx('warm', 5) - st, so = Wx('soil,', 5) - st;
    const SOIL = 800, SD = [430, 1010];
    add({ id: 'S08', at: st, cam: [480, 900], zoom: 0.08, note: 'RE-HOOK, new place: hard cut out of the body to a sunny garden bed in cross-section, the seed planted in the soil (on screen at the cut), clocks still running; burst on "catch"; on "perfect" the sun pulses + sparkles; on "warm" a thermometer in the soil climbs and a 95°F pill pops (Oregon State\'s optimum); yellow ring on the soil round the seed on "soil"',
      draw(lt, d, t) {
        K.wmGarden({ soil: SOIL, t });
        K.sun(540, 470, 0.75 * (1 + 0.08 * blip(lt, pe, 0.5)), t);
        if (lt > pe) { K.sparkle4(380, 420, 34, blip(lt, pe, 0.7)); K.sparkle4(700, 540, 26, blip(lt, pe + 0.1, 0.7)); }
        THERMO(820, 830, 0.4, lerp(0.45, 0.88, eo(seg(lt, wa - 0.1, wa + 0.4))), pop(lt, wa + 0.1, 0.3));
        K.wmSoilSeed(SD[0], SD[1], 1.8, { up: SD[1] - SOIL });
        K.burst(SD[0], SD[1] - 10, 1.6, blip(lt, ca, 0.5));
        K.hiRing(SD[0], SD[1], 110, 90, blip(lt, so, 0.8));
        hud(t);
        void he;
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.3 }); cue(st + ca, 'slam', { gain: 0.4 }); cue(st + pe, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + wa, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + wa + 0.1, 'pop', { gain: 0.45 }); cue(st + so, 'pop', { gain: 0.3 });
  }

  // ── 9 · "a watermelon seed needs about three days to show a sprout." (time-lapse: DAY 1 → 3, sprout) ──
  {
    const st = at('a', 6), se = Wx('seed', 6) - st, ne = Wx('needs', 6) - st, th = Wx('three', 6) - st, da = Wx('days', 6) - st, sh = Wx('show', 6) - st, sp = Wx('sprout.', 6) - st;
    const SOIL = 720, SD = [380, 970];
    add({ id: 'S09', at: st, cam: [480, 800], zoom: 0.05, note: 'closer on the garden bed (same garden, thermometer still at 95°F, on screen at the cut): a calendar card between the clocks flips DAY 1 (cut) → DAY 2 on "needs" → DAY 3 on "three"; the seed swells and a root grows; on "days" the SEED clock gets its 3 DAYS readout (+ OREGON STATE); the stem pushes up on "show" and the sprout opens on "sprout"',
      draw(lt, d, t) {
        K.wmGarden({ soil: SOIL, t });
        THERMO(860, 790, 0.32, 0.88, 1);
        const day = lt > th ? '3' : lt > ne ? '2' : '1', fl = Math.max(blip(lt, ne, 0.2), blip(lt, th, 0.2));
        ctx.save(); ctx.translate(540, 330); ctx.scale(1, 1 - 0.8 * fl); K.calendar(0, 0, 0.38 * pop(lt, 0.03, 0.25), day, 'DAY'); ctx.restore();
        K.wmSoilSeed(SD[0], SD[1], 2.6, { swell: eo(seg(lt, se, th)), root: eo(seg(lt, ne, da + 0.3)), sprout: lt > sh ? 0.6 * eo(seg(lt, sh, sp)) + 0.4 * eob(seg(lt, sp, sp + 0.35)) : 0, up: SD[1] - SOIL, rootLen: 110 });
        if (lt > sp) { K.sparkle4(SD[0] + 200, SOIL - 50, 30, blip(lt, sp + 0.05, 0.6)); K.sparkle4(SD[0] - 200, SOIL - 30, 24, blip(lt, sp + 0.15, 0.6)); }
        hud(t);
      } });
    cue(st, 'whoosh'); cue(st + ne, 'tock', { gain: 0.4 }); cue(st + th, 'tock', { gain: 0.4 }); cue(st + da, 'pop', { gain: 0.5 }); cue(st + sh, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + sp, 'sparkle', { dur: 0.4, gain: 0.35 });
  }

  // ── 10 · ANSWER "Answer: your gut wins. Twenty to thirty hours, tops." ──
  const CMT = [540, 530];
  const cm0 = Wx('wins.', 7) + 0.4, cm1 = cm0 + 1.5;            // COMMENT A OR B window (film time)
  {
    const st = at('answer:', 7), an = Wx('answer:', 7) - st, wi = Wx('wins.', 7) - st, ho = Wx('hours,', 7) - st, tp = Wx('tops.', 7) - st;
    const gut = K.makeGut({ L: 420, R: 860, r: 62, y0: 620, rows: 3 });
    add({ id: 'S10', at: st, cam: [540, 720], zoom: 0.04, note: 'ANSWER: back in the body, x-ray film with the gut loops; A/B pills at lt 0.03 (bottom), the seed (smiling) already at the gut entrance zips through the loops and out of frame right by "hours"; on "wins" B gets the green check, A dims; the GUT clock stops on "hours" with a 20-30 HRS readout + INDIANA UNIV., check on "tops" (the SEED arc is still under half: rewatch); COMMENT A OR B pill (never voiced) full size ~1.5 s from just after "wins"',
      draw(lt, d, t) {
        K.xray(t);
        gut.draw();
        const u = lerp(0.04, 1, eio(seg(lt, an + 0.1, ho))), [gx, gy, ga] = gut.at(u);
        if (lt > an + 0.2 && lt < ho) { ctx.save(); ctx.translate(gx, gy); ctx.rotate(ga); K.speedLines(-10, 0, 0.8); ctx.restore(); }
        K.wmSeed(gx, gy, 1.2, ga + Math.PI / 2, { face: 1, mouth: 'smile', xr: true });
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, wi, 0.3), dimA: eo(seg(lt, wi, wi + 0.3)), hb: blip(lt, wi, 0.4) });
        const tt = st + lt;
        K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 + 0.2 ? pop(tt, cm0, 0.2) * (1 - seg(tt, cm1, cm1 + 0.2)) : 0);
        hud(t);
        void tp;
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.35 }); cue(st + an + 0.1, 'zip', { gain: 0.4 }); cue(st + wi, 'pop', { gain: 0.7 }); cue(st + wi + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 }); cue(st + ho, 'thud', { gain: 0.5 }); cue(st + tp, 'pop', { gain: 0.5 });
  }

  // ── 11 · SAFETY "A few won't hurt; blockages are really rare." ──
  {
    const st = at('a', 8), fe = Wx('few', 8) - st, hu = Wx('hurt;', 8) - st, bl = Wx('blockages', 8) - st, ra = Wx('rare.', 8) - st;
    const X11 = 600, Y11 = 1250, S11 = 1.45;
    const SHRUG = { e: [250, -40], h: [330, -170] };
    add({ id: 'S11', at: st, cam: [560, 760], zoom: 0.05, note: 'back home: the relaxed hero holding the watermelon wedge low (on screen at the cut), FOLLOW pill pops top centre (76%); three tiny seeds pop by him on "few", a green check on "hurt" (he shrugs, smiles); BLOCKAGES: REALLY RARE tag on "blockages", bounces on "rare"',
      draw(lt, d, t) {
        K.home();
        const sh = eo(seg(lt, hu - 0.15, hu + 0.2));
        K.man({ x: X11, y: Y11, s: S11, arm: CHEST, armL: K.armPose(K.ARM.down, SHRUG, sh), mouth: lt > hu ? 'smile' : 'flat', brow: 0.3 + 0.4 * sh,
          holding: (x, y) => K.wmWedge(x + 20, y - 30, 0.55, -0.1, { bite: 1 }) });
        for (let i = 0; i < 3; i++) K.wmSeed(180 + i * 70, 760 + (i % 2) * 16, 1.1 * pop(lt, fe + i * 0.06, 0.25), -0.3 + i * 0.3);
        K.checkMark(250, 640, 0.9, pop(lt, hu, 0.3));
        K.pill('BLOCKAGES: REALLY RARE', 540, 470, 44, C.ink, C.white, pop(lt, bl, 0.3) * (1 + 0.08 * blip(lt, ra, 0.35)));
        K.followPill(540, 190, pop(lt, 0.25, 0.3), t, 46);
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.4 }); cue(st + fe, 'pop', { gain: 0.4 }); cue(st + hu, 'pop', { gain: 0.5 }); cue(st + bl, 'thud', { gain: 0.4 }); cue(st + ra, 'pop', { gain: 0.35 });
  }

  // ── 12a · TEASE "Next Body File: sore throat." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, so = Wx('sore', 9) - st, th = Wx('throat.', 9) - st;
    const X12 = 440, Y12 = 1260, S12 = 1.5;
    add({ id: 'S12', at: st, cam: [520, 760], zoom: 0.05, note: 'tease (cut on "Next"): the hero at home, hand on his throat, wincing (on screen at the cut); throat badge (swollen tonsils) + NEXT pill pop top right at lt 0.03; BODY FILES badge on "Body"; red pain zaps at his throat on "sore", he squeezes his eyes on "throat"',
      draw(lt, d, t) {
        K.home();
        const ow = lt > th;
        K.man({ x: X12, y: Y12, s: S12, arm: K.ARM.throat, armL: K.ARM.down, eyes: ow ? 'squeeze' : 'n', brow: ow ? 0.1 : 0.5, frown: true, mouth: ow ? 'wavy' : 'flat' });
        K.painZap(X12 - 10 * S12, Y12 - 222 * S12, 1.1, pop(lt, so, 0.25), t, [-2.9, -2.4, 2.6, 0.2, 0.7]);
        K.wmThroatBadge(850, 360, 110, pop(lt, 0.03, 0.25), t);
        K.pill('NEXT', 850, 560, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 130, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + so, 'alarm', { dur: 0.4, gain: 0.15 }); cue(st + th, 'boing', { gain: 0.25 });
  }

  // ── 12b · "Germ traps swell," (inside the throat: the tonsils) ──
  {
    const st = at('germ', 9), tr = Wx('traps', 9) - st, sw = Wx('swell,', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.06, note: 'the open-mouth throat lens big (on screen at the cut): the two tonsils at the sides; GERM TRAPS tag pops at lt 0.05 (the word "germ"), tiny germ dots stick to the tonsils on "traps"; the tonsils swell up red on "swell"; NEXT pill stays top right',
      draw(lt, d, t) {
        plain('#1E2638');
        K.wmThroatOpen(540, 700, 330, { swell: eo(seg(lt, sw - 0.05, sw + 0.35)), germs: eo(seg(lt, tr, tr + 0.25)), t });
        K.tag('GERM TRAPS', 540, 1104, 540 - 150 * 1.1, 760, 50, pop(lt, 0.05, 0.3));
        K.pill('NEXT', 900, 150, 44, C.yellow, C.ink, 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + tr, 'pop', { gain: 0.35 }); cue(st + sw, 'slide', { dur: 0.4, gain: 0.3 });
  }

  // ── 12c · LOOP "and it hurts to swallow." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('hurts', 9), Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 mid-bite shot (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card top right from ~0.1 s: BODY FILES + FOLLOW, throat badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, {});
        badge(810, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(810, 180, pop(lt, 0.3), t, 36);
        K.wmThroatBadge(740, 320, 62, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 920, 320, 36, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
