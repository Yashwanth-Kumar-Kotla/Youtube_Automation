// WHAT HAPPENS IF YOU HOLD IN A FART?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero in a winter puffer coat stands rigid in a packed, silent elevator (eyes
// wide, gritted teeth, sweat drop), a neighbour behind him; an x-ray belly window on the left shows the end of the gut with one
// fat gas bubble pressed on a clenched ring and two tiny cute bacteria tagged GUT BACTERIA (rewatch: the answer is on screen
// from frame 1). Loop shot draws the same scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0
// apart from the end-card badges (shiver/chatter jitter is sin(0) = 0 at the last frame, shake lines fade out).
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Family-safe: gas = pale-blue bubbles only, no clouds, no bathroom; the "escape" is a cartoon "pfft" word.
// words.json fixed by hand (Whisper glitches, checked on the waveform; original in data/words.orig.json):
// Guess 5.04-5.22 (was 5.14), Ever 5.70 (was 5.72), Clench 8.88 (was 9.02), Hold (line 7) 19.92 (was 19.98),
// Answer 22.74 (was 22.92), Next 28.18-28.36 (was zero-length 28.36), Body 28.42 (was 28.38).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, bigText } from './core/lib.js';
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

  // ── the hook set: elevator, coat hero, neighbour, x-ray belly window ──
  const HOOK_CAM = [560, 700];
  const HERO = { x: 590, y: 960, s: 1.3, longLegs: true };
  const NB = { x: 890, y: 1010, s: 1.1, longLegs: true, coat: ['#33405A', '#2A3550', '#4A5470'], hairCol: '#B9B2A6', glasses: true, stache: true };
  const NB2 = { x: 205, y: 1010, s: 1.05, longLegs: true, coat: [C.leaf, '#4A9558', '#8ED19A'], hairCol: '#C8734A' };
  const LENS = [215, 610], LR = 120;
  const lensBits = (t, { grow = 0, squeeze = 0.6, ring = 0, tagSc = 1, belly }) => {
    line([[belly[0] - 4, belly[1]], [LENS[0] + LR * 0.8, LENS[1] + LR * 0.7]], C.ink, 9);
    circle(belly[0], belly[1], 16, C.ink); circle(belly[0], belly[1], 9, C.cyan);
    const lb = K.hfBellyLens(LENS[0], LENS[1], LR, { t, squeeze, grow });
    K.hiRing(LENS[0], LENS[1], LR * 1.18 + 12, LR * 1.18 + 12, ring);
    // GUT BACTERIA tag under the lens, with a thin pointer up to the two bugs
    if (tagSc > 0) { ctx.save(); ctx.globalAlpha = clamp(tagSc); line([[LENS[0] - 40, LENS[1] + LR * 1.18 + 22], [lb.bugs[0], lb.bugs[1] + 16]], C.white, 4); ctx.restore(); }
    K.pill('GUT BACTERIA', LENS[0], LENS[1] + LR * 1.18 + 46, 26, C.ink, C.white, tagSc);
  };
  const hookScene = (t0, { grow = 0, squeeze = 0.6, ring = 0, chatter = 0, shiver = 0, shake = 0, floor = 3 } = {}) => {
    const t = t0 + 40;   // scene clock offset: the loop shot passes t - T_LAST (negative); periodic parts need t > 0
    K.hfElevator({ floor });
    K.hfCoatMan({ ...NB, t, eyes: 'n', look: -1, mouth: 'flat', brow: 0.2 });
    const p = K.hfCoatMan({ ...HERO, t, eyes: 'wide', brow: 0.8, teeth: 1, chatter, shiver, sweat: 1 });
    K.shakeLines(HERO.x, HERO.y - 160 * HERO.s, 230 * HERO.s, 70 * HERO.s, t, shake, 12);
    lensBits(t, { grow, squeeze, ring, belly: p.belly });
    return p;
  };

  // ── 1 · HOOK "What happens if you hold in a fart?" ──
  {
    const wh = Wx('what', 0), ho = Wx('hold', 0), fa = Wx('fart?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: coat hero rigid in a silent elevator (wide eyes, gritted teeth, sweat), neighbour behind, floor 3; x-ray belly window (fat gas bubble on a clenched ring + 2 tiny bacteria, GUT BACTERIA tag = rewatch) all from frame 0; the bubble swells + ring squeezes on "hold"; yellow ring round the window on "fart"',
      draw(lt, d, t) {
        hookScene(t, { grow: eo(seg(lt, ho, ho + 0.4)) * 0.6, squeeze: 0.6 + 0.4 * eo(seg(lt, ho, ho + 0.3)), ring: blip(lt, fa, 0.8) + (lt > fa + 0.4 ? 1 : 0) });
      } });
    cue(0.02, 'pop', { gain: 0.25 }); cue(ho, 'thud', { gain: 0.35 }); cue(fa, 'pop', { gain: 0.6 });
  }

  // option pills (guess + answer)
  const pills = (PA, PB, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'SWALLOWED AIR', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'GUT BACTERIA', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2 · GUESS "Is it swallowed air, or gas from gut bacteria? Guess." ──
  {
    const st = at('is', 1), sw = Wx('swallowed', 1) - st, ga = Wx('gas', 1) - st, ba = Wx('bacteria?', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.25, ZC = [1350, 470];   // scale about a point far right: the hero sits left of centre, the neighbour's head stays ≥80 px inside the right edge
    add({ id: 'S02', at: st, cam: [580, 600], zoom: 0.04, note: 'guess: same elevator, closer on the clenching hero (on screen at the cut); A SWALLOWED AIR pops on "swallowed", B GUT BACTERIA on "gas" (small, over his chest); both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(ZC[0], ZC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        K.hfElevator({ floor: 3, indicator: false });
        K.hfCoatMan({ ...NB, t, eyes: 'n', look: -1, mouth: 'flat', brow: 0.2 });
        K.hfCoatMan({ ...HERO, t, eyes: 'wide', brow: 0.8, teeth: 1, sweat: 1, look: 0 });
        ctx.restore();
        const bo = blip(lt, gu, 0.3);
        pills([480, 930], [480, 1065], 44, { a: pop(lt, sw), b: pop(lt, ga), ha: blip(lt, sw, 0.4) + bo, hb: blip(lt, ba, 0.4) + bo });
        K.pill('?', 920, 330, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + sw, 'pop', { gain: 0.7 }); cue(st + ga, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · RELATABLE "Ever held one through a long, silent elevator ride?" ──
  {
    const st = at('ever', 2), he = Wx('held', 2) - st, lo = Wx('long,', 2) - st, si = Wx('silent', 2) - st, el = Wx('elevator', 2) - st, ri = Wx('ride?', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 250], zoom: 0.05, note: 'relatable: wide elevator, three riders (on screen at the cut): hero centre, a ginger rider left, the grey-haired neighbour right; the floor indicator ticks 3 → 4 on "long", 4 → 5 on "ride" (slow ride); the neighbour turns his eyes to the hero + brows up on "silent"; yellow ring on the indicator on "elevator"; hero flashes a too-big grin on "ride"',
      draw(lt, d, t) {
        const fl = 3 + (lt > lo ? 1 : 0) + (lt > ri ? 1 : 0);
        const ev = K.hfElevator({ floor: fl, ding: blip(lt, lo, 0.3) + blip(lt, ri, 0.3) });
        K.hfCoatMan({ ...NB2, t, eyes: 'n', look: 0.3, mouth: 'flat', brow: 0.1 });
        K.hfCoatMan({ ...NB, t, eyes: 'n', look: lt > si ? -1 : 0, mouth: 'flat', brow: lt > si ? 0.9 : 0.2 });
        const grin = lt > ri;
        K.hfCoatMan({ ...HERO, t, eyes: grin ? 'n' : 'wide', brow: grin ? 1 : 0.8, teeth: grin ? 0 : 1, mouth: 'grin', sweat: 1, look: grin ? 0 : 0.6 });
        K.hiRing(ev.indicator[0], ev.indicator[1], 165, 66, blip(lt, el, 0.9));
        K.shockLines(890, 1010 - 385 * 1.1, 100, blip(lt, si, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + lo, 'tock', { gain: 0.4 }); cue(st + si, 'pop', { gain: 0.3 }); cue(st + el, 'pop', { gain: 0.45 }); cue(st + ri, 'tock', { gain: 0.45 }); cue(st + ri + 0.05, 'boing', { gain: 0.25 });
  }

  // ── 4 · "Clench, and the pressure in your gut builds." ──
  {
    const st = at('clench,', 3), cl = Wx('clench,', 3) - st, pr = Wx('pressure', 3) - st, gu = Wx('gut', 3) - st, bu = Wx('builds.', 3) - st;
    add({ id: 'S04', at: st, cam: [560, 640], zoom: 0.07, note: 'macro gut end (on screen at the cut): a fat pink intestine tube with one big gas bubble trapped against a muscle ring; the ring squeezes shut on "Clench"; pressure dial top right (from lt 0.03), PRESSURE pill + needle climbs from "pressure"; the bubble swells + red pressure arrows on "builds"',
      draw(lt, d, t) {
        plain('#F4E3E0');
        const g = 0.5 * eo(seg(lt, pr, pr + 0.5)) + 0.5 * eo(seg(lt, bu, bu + 0.4));
        const ge = K.hfGutEnd(720, t, { clench: eo(seg(lt, cl - 0.02, cl + 0.25)), grow: g });
        K.pressureArrows(ge.bubble[0], ge.bubble[1], ge.bubble[2] * 1.9, ge.bubble[2] * 1.9, seg(lt, bu, bu + 0.3), t);
        const lv = 0.18 + 0.4 * eo(seg(lt, pr, pr + 0.5)) + 0.32 * eo(seg(lt, bu, bu + 0.4));
        K.hfGauge(810, 260, 0.55, { level: lv, sc: pop(lt, 0.03, 0.25), t });
        K.pill('PRESSURE', 810, 410, 34, C.ink, C.white, pop(lt, pr, 0.3));
        K.hiRing(ge.ring[0], ge.ring[1], 90, 230, blip(lt, cl, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + cl, 'thud', { gain: 0.5 }); cue(st + pr, 'pop', { gain: 0.5 }); cue(st + pr, 'alarm', { dur: 1.1, gain: 0.15 }); cue(st + bu, 'boing', { gain: 0.35 });
  }

  // ── 5 · "Your belly bloats, and you might even feel queasy." ──
  {
    const st = at('your', 4), be = Wx('belly', 4) - st, bl = Wx('bloats,', 4) - st, mi = Wx('might', 4) - st, qu = Wx('queasy.', 4) - st;
    const HB = { x: 560, y: 880, s: 1.15, longLegs: true };
    const BELLY = { e: [205, 30], h: [80, 70] };
    add({ id: 'S05', at: st, cam: [560, 760], zoom: 0.06, note: 'elevator, medium shot of the coat hero (on screen at the cut), hands on his belly; the belly balloons out under the coat on "bloats" (boing, wobble marks); worried brows on "might"; pale-green tinge + wavy mouth + spiral of wobble lines on "queasy"',
      draw(lt, d, t) {
        K.hfElevator({ floor: 5 });
        const b = eob(seg(lt, bl - 0.02, bl + 0.45)) * (1 + 0.04 * Math.sin(lt * 9) * (lt > bl ? 1 : 0));
        const q = lt > qu;
        K.hfCoatMan({ ...HB, t, bloat: Math.min(1.05, b), eyes: lt > bl ? 'wide' : 'n', brow: lt > mi ? 1 : 0.5, sad: lt > mi ? 0.8 : 0, teeth: lt < bl ? 1 : 0, mouth: q ? 'wavy' : 'o', green: q ? eo(seg(lt, qu, qu + 0.3)) : 0, sweat: 1, arm: BELLY, armL: BELLY });
        K.shakeLines(HB.x, HB.y + 110 * HB.s, 260 * HB.s, 120 * HB.s, t, blip(lt, bl + 0.1, 0.6), 12);
      } });
    cue(st, 'whoosh'); cue(st + bl, 'boing', { gain: 0.6 }); cue(st + bl + 0.05, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + qu, 'pop', { gain: 0.35 });
  }

  // ── 6a · RE-HOOK "But here's the weird part:" (hard cut to an x-ray dive into the gut wall) ──
  const WL = [540, 640], WR = 360;
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st;
    add({ id: 'S06', at: st, cam: WL, zoom: 0.14, note: 'RE-HOOK: hard cut to the x-ray film, a big cyan-ringed lens through the gut WALL (channel with gas bubbles on top, pink wall, red blood vessel below) on screen at the cut, camera crashes in; GUT tag on the channel; yellow burst + the bubbles jostle on "weird"',
      draw(lt, d, t) {
        K.xray(t);
        K.hfWallLens(WL[0], WL[1], WR * lerp(0.9, 1, eob(seg(lt, 0, 0.3))), { t });
        K.pill('GUT', WL[0], WL[1] - 250, 40, C.ink, C.white, pop(lt, 0.04, 0.25));
        K.burst(WL[0] + 300, WL[1] - 300, 1.6, blip(lt, we, 0.6));
        K.burst(WL[0] - 300, WL[1] - 300, 1.2, blip(lt, pa, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + we, 'slam', { gain: 0.45 }); cue(st + we + 0.05, 'bubbles', { dur: 0.5, gain: 0.3 });
  }

  // ── 6b · "some of it sneaks into your blood," ──
  {
    const st = at('some', 5), sn = Wx('sneaks', 5) - st, bl = Wx('blood,', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.06, note: 'same gut-wall lens (on screen at the cut, GUT tag from the cut); three small bubbles squeeze down through the wall on "sneaks" and drop into the red vessel; BLOOD tag + they ride off right with the blood cells on "blood"',
      draw(lt, d, t) {
        K.xray(t);
        K.hfWallLens(WL[0], WL[1], WR, { t, slip: seg(lt, sn - 0.05, bl), ride: eio(seg(lt, bl, d + 0.4)) * 0.7 });
        K.pill('GUT', WL[0], WL[1] - 250, 40, C.ink, C.white, 1);
        K.pill('BLOOD', WL[0], WL[1] + 270, 40, C.red, C.white, pop(lt, bl, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + sn, 'slide', { dur: 0.6, gain: 0.35 }); cue(st + sn + 0.3, 'bubbles', { dur: 0.4, gain: 0.3 }); cue(st + bl, 'pop', { gain: 0.6 });
  }

  // ── 7 · "rides to your lungs, and leaves on your breath." ──
  {
    const st = at('rides', 6), ri = Wx('rides', 6) - st, lu = Wx('lungs,', 6) - st, le = Wx('leaves', 6) - st, br = Wx('breath.', 6) - st;
    const X = { x: 540, y: 870, s: 1.2 };
    const P = (px, py) => [X.x + px * X.s, X.y + py * X.s];
    const VES = [[30, 150], [70, 90], [80, 10], [60, -40]];          // belly → lungs (local)
    const UP = [[60, -40], [0, -90], [0, -200], [0, -262]];            // lungs → windpipe → mouth (local)
    const along = (pts, u) => { const n = pts.length - 1, k = clamp(u) * n, i = Math.min(n - 1, Math.floor(k)), f = k - i; return [lerp(pts[i][0], pts[i + 1][0], f), lerp(pts[i][1], pts[i + 1][1], f)]; };
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'x-ray film: the hero in full x-ray (lungs showing, head normal) on screen at the cut, a red vessel from the belly up to the lungs; three small gas bubbles ride the vessel up from "rides", reach the lungs on "lungs" (yellow ring + LUNGS tag), climb the windpipe on "leaves" and pop out of his mouth as tiny bubbles with a breath swish on "breath" (mouth "o")',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ ...X, xray: true, lungs: 0, eyes: 'n', mouth: lt > br ? 'o' : 'flat', brow: lt > lu ? 0.6 : 0.2 });
        ctx.save(); ctx.translate(X.x, X.y); ctx.scale(X.s, X.s);                 // x-ray legs run on below the frame (no feet under the caption)
        for (const lx of [-128, 6]) { ctx.fillStyle = C.xnavy; ctx.fillRect(lx, 470, 122, 1000); line([[lx, 470], [lx, 1470]], C.cyan, 7); line([[lx + 122, 470], [lx + 122, 1470]], C.cyan, 7);
          const cx = lx + 61; line([[cx - 9, 460], [cx - 9, 1470]], C.cyan, 8); line([[cx + 9, 460], [cx + 9, 1470]], C.cyan, 8); }
        ctx.restore();
        K.blArtery(VES.map(([a, b]) => P(a, b)), { w: 30, flow: 0.8, t });
        for (let i = 0; i < 3; i++) {
          const u1 = seg(lt, ri + i * 0.12, lu + i * 0.06), u2 = seg(lt, le + i * 0.08, br + 0.05 + i * 0.06), u3 = seg(lt, br + 0.05 + i * 0.06, br + 0.8 + i * 0.1);
          let pt;
          if (u2 <= 0) pt = P(...along(VES, u1));
          else if (u3 <= 0) pt = P(...along(UP, u2));
          else { const m = P(0, -262); pt = [m[0] + 220 * u3 + i * 30 * u3, m[1] - 60 * u3 + (i - 1) * 40 * u3]; }
          K.gasBubble(pt[0], pt[1], u3 > 0 ? 14 + 10 * u3 : 15, u3 > 0 ? 1 - seg(u3, 0.7, 1) : 1);
        }
        const L = P(0, -40);
        K.hiRing(L[0], L[1], 230, 190, blip(lt, lu, 0.8));
        K.pill('LUNGS', L[0] - 300, L[1] - 140, 38, C.ink, C.white, pop(lt, lu, 0.3));
        if (lt > br) { const m = P(30, -262), a = clamp(1 - seg(lt, br + 0.6, br + 1.0)); ctx.save(); ctx.globalAlpha = a; for (let k = 0; k < 3; k++) { const u = seg(lt, br + k * 0.05, br + 0.4 + k * 0.05); line([[m[0] + 30 + 60 * u, m[1] - 30 + k * 30], [m[0] + 60 + 160 * u, m[1] - 40 + k * 34]], C.white, 9); } ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + ri, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + lu, 'pop', { gain: 0.55 }); cue(st + le, 'bubbles', { dur: 0.5, gain: 0.3 }); cue(st + br, 'whoosh', { gain: 0.3 });
  }

  // ── 8 · "Hold on too long, and the rest escapes anyway." ──
  {
    const st = at('hold', 7), ho = Wx('hold', 7) - st, lo = Wx('long,', 7) - st, re = Wx('rest', 7) - st, es = Wx('escapes', 7) - st, an = Wx('anyway.', 7) - st;
    const IN = { x: 540, y: 706, s: 0.7 };
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.04, note: 'landing: the elevator doors half open at the cut, the coat hero inside (gritted teeth) with two riders behind; the doors slide fully open + ding (floor 1) on "long"; he steps out toward us on "rest"; a cartoon "pfft" word pops beside him on "escapes" (no cloud); his eyes close in relief + blush, the riders go wide-eyed on "anyway"',
      draw(lt, d, t) {
        const op = lerp(0.45, 1, eio(seg(lt, lo - 0.1, lo + 0.35)));
        const step = eio(seg(lt, re - 0.05, es + 0.15));
        const relief = lt > es + 0.05, shock = lt > an;
        const hero = (o) => K.hfCoatMan({ ...o, t, eyes: relief ? 'closed' : 'wide', brow: relief ? 0.3 : 0.8, teeth: relief ? 0 : 1, mouth: 'smirk', blush: relief ? 0.8 : 0, sweat: relief ? 0 : 1, step: step > 0 && step < 1 ? 0.25 * Math.sin(step * Math.PI) : 0 });
        K.hfDoors(op, () => {
          K.hfElevator({ x0: 250, x1: 830, top: 380, floorY: 1100, floor: 1 });
          K.hfCoatMan({ ...NB2, x: 370, y: 1100 - 620 * 0.6, s: 0.6, t, eyes: shock ? 'wide' : 'n', mouth: shock ? 'o' : 'flat', brow: shock ? 1 : 0.1, look: shock ? 0.6 : 0 });
          K.hfCoatMan({ ...NB, x: 720, y: 1100 - 620 * 0.62, s: 0.62, t, eyes: shock ? 'wide' : 'n', mouth: shock ? 'o' : 'flat', brow: shock ? 1 : 0.2, look: shock ? -0.6 : 0 });
          if (step <= 0) hero(IN);
        }, { floor: 1, ding: blip(lt, lo, 0.5) });
        if (step > 0) hero({ x: lerp(IN.x, 500, step), y: lerp(IN.y, 900, step), s: lerp(IN.s, 1.12, step), longLegs: 1200 * step });
        if (lt > es) {
          const k = eob(seg(lt, es, es + 0.25));
          bigText('pfft', 850, 930, 110, C.white, -0.18, k);
          ctx.save(); ctx.globalAlpha = clamp(1 - seg(lt, es + 0.5, es + 0.9)); for (let i = 0; i < 3; i++) line([[745 - i * 4, 1010 + i * 24], [690 - i * 16, 1030 + i * 30]], C.ink, 8); ctx.restore();
        }
      } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.4 }); cue(st + lo + 0.05, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + re, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + es, 'boing', { gain: 0.5 }); cue(st + an, 'pop', { gain: 0.3 });
  }

  // ── 9a · ANSWER "Answer: bacteria, usually." ──
  const CMT = [540, 150];
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, sc);
  const BUGS = [[230, 520, 0.9, 0], [560, 420, 1.05, 1.2], [870, 540, 0.85, 2.3]];
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, ba = Wx('bacteria,', 8) - st, us = Wx('usually.', 8) - st;
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.04, note: 'ANSWER: inside the large intestine (pink folds) - three cute green bacteria munching crumbs + both A/B pills, all on screen at the cut; COMMENT A OR B pill pops on "Answer" (never voiced, full size into S11 until ~24.9 s); A dims and B gets the green check on "bacteria"; the bugs puff little bubbles from "usually"',
      draw(lt, d, t) {
        K.hfColonBg(t);
        BUGS.forEach(([x, y, s, ph], i) => {
          K.hfCrumb(x + (i === 1 ? -110 : 100) * s, y + 70 * s, 0.9 * s, ph);
          K.hfBug(x, y, s, { t: t + ph, munch: 1, burp: seg(lt, us + i * 0.1, us + 0.3 + i * 0.1), flip: i === 1, sc: 1 + 0.12 * blip(lt, ba, 0.35) });
        });
        pills([540, 900], [540, 1040], 50, { check: pop(lt, ba, 0.3), dimA: eo(seg(lt, ba, ba + 0.3)), hb: blip(lt, ba, 0.4) });
        comment(pop(lt, an + 0.08, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.4 }); cue(st + an + 0.08, 'pop', { gain: 0.4 }); cue(st + ba, 'pop', { gain: 0.7 }); cue(st + ba + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + us, 'bubbles', { dur: 0.6, gain: 0.25 });
  }

  // ── 9b · "They brew it from your food." ──
  {
    const st = at('they', 8), br = Wx('brew', 8) - st, fo = Wx('food.', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.07, note: 'close on one big cute bacterium in the gut (on screen at the cut) with a crumb in front of it; it chomps the crumb on "brew" and puffs bubbles; more crumbs float in on "food"; rewatch label SULFUR: TINY AMOUNT, MOST OF THE SMELL (32 px) (Better Health) bottom; COMMENT A OR B pill carried over for the first ~0.4 s',
      draw(lt, d, t) {
        K.hfColonBg(t);
        const bite = eo(seg(lt, br, br + 0.6));
        K.hfCrumb(330, 720, 2.0 * (1 - 0.6 * bite), 0.4);
        for (let i = 0; i < 3; i++) K.hfCrumb([240, 860, 820][i], [420, 330, 900][i] + Math.sin(t * 2 + i) * 10, 1.1, i, 0);
        K.hfBug(600, 640, 2.0, { t, munch: lt > br ? 1 : 0.3, burp: seg(lt, br + 0.2, br + 0.5) });
        for (let i = 0; i < 4; i++) { const u = seg(lt, fo + i * 0.06, fo + 0.3 + i * 0.06); if (u > 0) K.hfCrumb(lerp([-80, 1160, -80, 1160][i], [180, 900, 220, 940][i], eo(u)), [560, 560, 860, 760][i], 0.9, i * 1.3); }
        K.pill('SULFUR: TINY AMOUNT, MOST OF THE SMELL', 540, 1080, 32, C.white, C.ink, pop(lt, 0.05, 0.25));
        if (lt < 0.4) comment(1);
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.45 }); cue(st + br + 0.2, 'bubbles', { dur: 0.6, gain: 0.3 }); cue(st + fo, 'pop', { gain: 0.5 });
  }

  // ── 10 · SHARE "Send this to whoever blames the dog." ──
  {
    const st = at('send', 9), se = Wx('send', 9) - st, wh = Wx('whoever', 9) - st, bl = Wx('blames', 9) - st, dg = Wx('dog.', 9) - st;
    const PX = 730, PY = 610;
    add({ id: 'S12', at: st, cam: [560, 620], zoom: 0.05, note: 'share: a big chat phone (right) to a contact named BLAMES THE DOG, and a sitting dog (left), both on screen at the cut; the video card slides up into the chat on "Send"; SENT tag on "whoever"; yellow ring round the contact name on "blames"; the dog side-eyes the phone with offended brows + huff marks on "dog", + FOLLOW pill pops on "dog"',
      draw(lt, d, t) {
        plain(C.bg);
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1080, W + 600, H); ctx.fillStyle = '#D6CDB9'; ctx.fillRect(-300, 1080, W + 600, 12);
        K.hfChatPhone(PX, PY, 0.85, { slide: seg(lt, se, se + 0.35), sent: seg(lt, wh, wh + 0.3), ring: blip(lt, bl, 0.9), t });
        K.hfDog(230, 840, 0.95, { t, offend: eo(seg(lt, dg, dg + 0.2)), look: lt > dg ? 1 : 0 });
        K.followPill(540, 140, pop(lt, dg, 0.3), t, 42);
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.6 }); cue(st + bl, 'pop', { gain: 0.4 }); cue(st + dg, 'boing', { gain: 0.4 }); cue(st + dg + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 11a · TEASE "Next Body File: chattering teeth." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, ch = Wx('chattering', 10) - st, te = Wx('teeth.', 10) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.06, note: 'tease (cut on "Next"): icy-blue screen with snowflakes, a big cartoon set of teeth (on screen at the cut, chattering softly); yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; the teeth chatter hard + shake marks on "chattering", yellow ring on "teeth"',
      draw(lt, d, t) {
        plain(C.sky);
        for (let k = 0; k < 14; k++) { const u = ((t * 0.12 + k / 14) % 1), x = 60 + ((k * 397) % 960); K.snowflake(x + Math.sin(t + k) * 20, -40 + u * 1300, 18 + (k % 3) * 6, C.white, 6, t * 0.5 + k); }
        K.hfChatterTeeth(540, 640, 1.25, { chatter: lt > ch ? 1 : 0.25, t });
        K.hiRing(540, 640, 330, 230, blip(lt, te, 0.7));
        K.pill('NEXT', 540, 200, 70, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(540, 1080, pop(lt, bo), 46);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + ch, 'tock', { gain: 0.35 }); cue(st + ch + 0.15, 'tock', { gain: 0.35 }); cue(st + te, 'pop', { gain: 0.4 });
  }

  // ── 11b · LOOP "Your jaw shakes to warm you." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('your', 10), ja = Wx('jaw', 10) - st, sh = Wx('shakes', 10) - st, wa = Wx('warm', 10) - st, Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 elevator picture (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); his gritted teeth chatter + body shivers from "jaw", shake lines on "shakes" (shiver + shake fade out over the last 0.5 s, chatter over the last 0.3 s); end card from ~0.1 s top right: BODY FILES + FOLLOW, chattering-teeth badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const fade = clamp((T_LAST - t) / 0.5);
        hookScene(tl, { chatter: eo(seg(lt, ja - 0.05, ja + 0.2)) * clamp((T_LAST - t) / 0.3), shiver: eo(seg(lt, ja, ja + 0.3)) * fade, shake: seg(lt, sh, sh + 0.2) * fade });
        badge(860, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(860, 185, pop(lt, 0.3), t, 36);
        K.hfTeethBadge(880, 330, 0.5, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 880, 445, 34, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + ja, 'tock', { gain: 0.3 }); cue(st + sh, 'tock', { gain: 0.3 }); cue(st + wa, 'whoosh', { gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
