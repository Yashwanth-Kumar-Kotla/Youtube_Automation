// WHAT HAPPENS WHEN YOUR TEETH CHATTER IN THE COLD?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): night bus stop, the scarf hero in a big close-up, hands tucked in his armpits,
// teeth chattering (clack ticks, shake lines, frosty breath); an x-ray jaw window on the left shows the jaw muscle twitching;
// a tiny brain inset top-left with the glowing thermostat spot tagged HYPOTHALAMUS (rewatch: the answer is on screen from
// frame 1); the timetable board on the shelter glass at the right.
// Scene clock: the last shot draws the hook with t - T_LAST, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S02): A YOUR JAW / B YOUR BRAIN pills on "jaw" / "brain". Cheap tricks (S04-S05): vessel squeeze lens (1), goosebump
// lens (2). Shivering (S06-S07): frost + x-ray muscles firing, then the jaw window with LAST RESORT. Re-hook (S08): hard cut
// + dive into one muscle fibre that turns into a furnace. Heat (S09-S10): 1X..5X meter. Answer (S11): check on B on "brain",
// COMMENT A OR B (S11 → S12). S12: thermostat dial + HYPOTHALAMUS tag + the switch flips. Share (S13). Tease (S14, from
// "Next"): a blood drop lands on the bench and splits into A / B / AB / O tags, O glows. Loop (S15, from "One").
// words.json: no zero-length words; no edits.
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

  // ── the hook set: bus-stop close-up (frame 1 + loop) ──
  const HOOK_CAM = [540, 620];
  const HERO = { x: 560, y: 1270, s: 2.1 };
  const JAW = [178, 660], JR = 110;
  const BRN = [150, 300], BR = 66;
  const BOARD = [930, 650];
  const SKIP = [[JAW[0] - JR - 20, JAW[1] - JR - 20, JAW[0] + JR + 20, JAW[1] + JR + 20], [BRN[0] - BR - 20, BRN[1] - BR - 20, BRN[0] + BR + 120, BRN[1] + BR + 80], [660, 50, 1040, 790]];
  const hookBg = () => {
    K.chShelter(-300, W + 300, 60, H + 300);
    K.chBoard(BOARD[0], BOARD[1], 0.48);
  };
  const hookScene = (t0, { ring = 0, jawRing = 0, brainRing = 0, puff = 0, fire = 0, shake = 0 } = {}) => {
    const t = t0 + 40.37;   // scene clock offset (off any period boundary): the loop shot passes t - T_LAST (negative), periodic parts need t > 0
    hookBg();
    const p = K.chHero({ ...HERO, t, shiver: 1, chatter: 1, eyes: 'n', brow: 0.55 });
    K.shakeLines(HERO.x, 560, 236, 70, t, 0.8 + 0.2 * shake, 12);
    K.rnFog(p.mouth[0] + 110, p.mouth[1] + 20, 1.2 + 0.4 * puff, t, { ang: 0.35, len: 240 + 80 * puff, a: 1 });
    K.rnSnow(t, { n: 26, skip: SKIP, y1: 1180 });
    // jaw window + pointer to the cheek
    line([[JAW[0] + JR + 8, JAW[1] + 20], p.jaw], C.ink, 9);
    circle(p.jaw[0], p.jaw[1], 13, C.ink); circle(p.jaw[0], p.jaw[1], 7, C.cyan);
    K.chJawWindow(JAW[0], JAW[1], JR, { t, chatter: 1, fire });
    K.hiRing(JAW[0], JAW[1], JR + 30, JR + 30, jawRing);
    // brain inset + pointer into the head + label (rewatch)
    line([[BRN[0] + BR + 10, BRN[1] + 18], [p.brain[0] - 60, p.brain[1] + 40]], C.ink, 7);
    circle(p.brain[0] - 60, p.brain[1] + 40, 11, C.ink); circle(p.brain[0] - 60, p.brain[1] + 40, 6, C.yellow);
    K.chBrainInset(BRN[0], BRN[1], BR, { t, glow: 0.7 });
    K.pill('HYPOTHALAMUS', BRN[0] + 16, BRN[1] + BR + 58, 22, C.ink, C.white, 1);
    K.hiRing(BRN[0], BRN[1], BR + 28, BR + 28, brainRing);
    K.hiRing(p.mouth[0], p.mouth[1] + 12, 130, 80, ring);
    return p;
  };

  // ── 1 · HOOK "What happens when your teeth chatter in the cold?" ──
  {
    const te = Wx('teeth', 0), ch = Wx('chatter', 0), co = Wx('cold?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: night bus stop, the scarf hero in a big close-up hugging himself (hands in armpits), teeth chattering (clack ticks, shake lines, frosty breath), x-ray jaw window on the left (jaw muscle twitching), brain inset + HYPOTHALAMUS label top-left (rewatch), timetable board right, all from frame 0; yellow ring round the teeth on "teeth"; the jaw muscle fires + ring on the jaw window on "chatter"; breath puffs bigger on "cold"',
      draw(lt, d, t) {
        hookScene(t, { ring: blip(lt, te, 0.6), jawRing: blip(lt, ch, 0.7), fire: blip(lt, ch, 0.7), puff: blip(lt, co, 0.6), shake: blip(lt, co, 0.6) });
      } });
    cue(0.0, 'tock', { gain: 0.3 }); cue(te, 'pop', { gain: 0.5 }); cue(ch, 'boing', { gain: 0.3 }); cue(co, 'whoosh', { gain: 0.2 });
  }

  // option pills (guess + answer)
  const pills = (PA, PB, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'YOUR JAW', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'YOUR BRAIN', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2 · GUESS "Who gives the order: your jaw, or your brain? Guess." ──
  {
    const st = at('who', 1), or = Wx('order:', 1) - st, ja = Wx('jaw,', 1) - st, br = Wx('brain?', 1) - st, gu = Wx('guess.', 1) - st;
    const HS = { x: 560, y: 1400, s: 2.5 }, BI = [190, 270], BIR = 62;
    add({ id: 'S02', at: st, cam: [560, 600], zoom: 0.04, note: 'guess: tighter close-up of the chattering face (on screen at the cut) + the brain inset top-left; a little ink "?" bubble pops on "order"; A YOUR JAW pill pops on "jaw" (yellow ring round the teeth), B YOUR BRAIN on "brain" (ring round the brain inset); both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        hookBg();
        const p = K.chHero({ ...HS, t, shiver: 1, chatter: 1, eyes: lt > or && lt < ja ? 'wide' : 'n', brow: 0.6 });
        K.shakeLines(HS.x, 1400 - 350 * HS.s + 20, 290, 80, t, 0.8, 12);
        K.rnFog(p.mouth[0] + 120, p.mouth[1] + 24, 1.3, t, { ang: 0.35, len: 260, a: 1 });
        K.rnSnow(t, { n: 22, y1: 1180, skip: [[BI[0] - 100, BI[1] - 100, BI[0] + 100, BI[1] + 100], [380, 900, 760, 1130]] });
        line([[BI[0] + BIR + 10, BI[1] + 20], [p.brain[0] - 70, p.brain[1] + 60]], C.ink, 7);
        K.chBrainInset(BI[0], BI[1], BIR, { t, glow: 0.7 + 0.3 * blip(lt, br, 0.6) });
        K.hiRing(BI[0], BI[1], BIR + 28, BIR + 28, blip(lt, br, 0.8));
        K.hiRing(p.mouth[0], p.mouth[1] + 14, 150, 92, blip(lt, ja, 0.8));
        const bo = blip(lt, gu, 0.3);
        pills([560, 960], [560, 1068], 42, { a: pop(lt, ja), b: pop(lt, br), ha: blip(lt, ja, 0.4) + bo, hb: blip(lt, br, 0.4) + bo });
        K.pill('?', 900, 330, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + or, 'pop', { gain: 0.3 }); cue(st + ja, 'pop', { gain: 0.7 }); cue(st + br, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // wide bus stop (S03, S06 bg, S09, S10, S13, S14)
  const stopWide = (t, { top = 300, floor = 1120, board = true, delayed = 0, bench = true, seat = 930, bx0 = 160, bx1 = 900, boardAt = [790, 600], boardS = 0.8 } = {}) => {
    K.chNightBg(floor + 30, { city: floor - 40 });
    K.chShelter(70, 1010, top, floor);
    if (board) K.chBoard(boardAt[0], boardAt[1], boardS, { delayed });
    if (bench) K.chBench(bx0, bx1, seat, 1);
  };

  // ── 3 · RELATABLE "Ever had your teeth clack at a bus stop?" ──
  {
    const st = at('ever', 2), te = Wx('teeth', 2) - st, cl = Wx('clack', 2) - st, bu = Wx('bus', 2) - st;
    const HS = { x: 430, y: 1200, s: 1.35 };
    add({ id: 'S03', at: st, cam: [540, 660], zoom: 0.06, note: 'relatable: wider shot of the bus stop at night (shelter, bench, timetable board), the hero standing hugging himself under the roof, teeth chattering, breath clouds (all on screen at the cut); yellow ring round his teeth on "teeth"; CLACK! burst by his mouth on "clack"; the board status flips from green to a red DELAYED on "bus"',
      draw(lt, d, t) {
        stopWide(t, { delayed: seg(lt, bu, bu + 0.35), bench: false });
        const p = K.chHero({ ...HS, t, shiver: 1, chatter: 1, eyes: lt > bu + 0.3 ? 'wide' : 'n', brow: lt > bu + 0.3 ? 0.9 : 0.5 });
        K.rnFog(p.mouth[0] + 30, p.mouth[1] + 6, 1.0, t, { ang: -0.3, len: 260, a: 1 });
        K.rnSnow(t, { n: 30, y1: 1180, skip: [[640, 380, 940, 820]] });
        K.hiRing(p.mouth[0], p.mouth[1] + 8, 100, 62, blip(lt, te, 0.6));
        const cp = pop(lt, cl, 0.25) * (1 - seg(lt, cl + 0.7, cl + 0.9));
        if (cp > 0) { K.burst(p.mouth[0] + 190, p.mouth[1] - 40, 0.9, cp); bigText('CLACK!', p.mouth[0] + 190, p.mouth[1] - 40, 70, C.yellow, -0.12, cp); }
        K.hiRing(790, 740, 140, 60, blip(lt, bu + 0.3, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + te, 'pop', { gain: 0.4 }); cue(st + cl, 'tock', { gain: 0.6 }); cue(st + cl + 0.08, 'tock', { gain: 0.5 }); cue(st + bu, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + bu + 0.3, 'thud', { gain: 0.4 });
  }

  // ── 4a · "First, cheap tricks: skin vessels squeeze," ──
  const tricks = (sc) => K.pill('CHEAP TRICKS', 540, 160, 52, C.yellow, C.ink, sc);
  const numBadge = (n, x, y, sc) => { if (sc <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc); circle(0, 0, 54, C.ink); circle(0, 0, 44, C.yellow); ctx.restore(); ctx.save(); ctx.font = `900 ${Math.round(80 * sc)}px Inter`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.ink; ctx.fillText(String(n), x, y + 4 * sc); ctx.restore(); };
  {
    const st = at('first,', 3), ch = Wx('cheap', 3) - st, sk = Wx('skin', 3) - st, ve = Wx('vessels', 3) - st, sq = Wx('squeeze,', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.06, note: 'cheap trick 1: big skin cross-section lens (cold air + snowflakes on top, skin, a fat red vessel with cells, orange heat squiggles leaving the surface) on the night-blue bg, on screen at the cut; CHEAP TRICKS pill on "cheap"; badge 1 + yellow ring on the skin on "skin"; the vessel squeezes narrow (ink arrows) from "vessels" to "squeeze", the heat squiggles stop',
      draw(lt, d, t) {
        plain('#26365C');
        K.rnSnow(t, { n: 20, y1: 1180, skip: [[150, 250, 930, 1030]] });
        K.chSkinLens(540, 640, 370, { t, squeeze: eio(seg(lt, ve, sq + 0.3)), sc: pop(lt, 0.03, 0.2) });
        tricks(pop(lt, ch));
        numBadge(1, 175, 300, pop(lt, sk));
        K.hiRing(540, 640 - 110 * 370 / 300, 330, 40, blip(lt, sk, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.6 }); cue(st + sk, 'pop', { gain: 0.4 }); cue(st + ve, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + sq, 'thud', { gain: 0.35 });
  }

  // ── 4b · "goosebumps pop." ──
  {
    const st = at('goosebumps', 3), po = Wx('pop.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.07, note: 'cheap trick 2: skin side lens (hairs lying flat, on screen at the cut), CHEAP TRICKS pill carried over, badge 2 at lt 0.05; the hairs stand up from the cut, the goosebumps pop up on "pop" with a bounce',
      draw(lt, d, t) {
        plain('#26365C');
        K.rnSnow(t, { n: 20, y1: 1180, skip: [[150, 250, 930, 1030]] });
        const k = 1 + 0.05 * blip(lt, po, 0.3);
        K.skinSideLens(540, 650, 370 * k, { stand: eo(seg(lt, 0.1, 0.6)), bumps: eob(seg(lt, po - 0.05, po + 0.25)), t });
        tricks(1);
        numBadge(2, 175, 300, pop(lt, 0.05, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + po, 'pop', { gain: 0.7 }); cue(st + po + 0.06, 'pop', { gain: 0.5 });
  }

  // x-ray hero muscles (local coords, man() at s): [x, y, len, w, rot, group]
  const MUS = [
    [-168, -88, 150, 64, -0.33, 0], [168, -88, 150, 64, 0.33, 0],         // upper arms
    [-70, -140, 110, 52, Math.PI / 2, 1], [70, -140, 110, 52, Math.PI / 2, 1],   // chest
    [-67, 300, 200, 80, 0, 2], [67, 300, 200, 80, 0, 2],                 // thighs
    [-67, 500, 150, 60, 0, 3], [67, 500, 150, 60, 0, 3],                 // calves
  ];

  // ── 5a · "Still cold? Muscles fire in tiny bursts," ──
  {
    const st = at('still', 4), co = Wx('cold?', 4) - st, mu = Wx('muscles', 4) - st, fi = Wx('fire', 4) - st, ti = Wx('tiny', 4) - st, bu = Wx('bursts,', 4) - st;
    const HX = { x: 540, y: 600, s: 0.85 };
    add({ id: 'S06', at: st, cam: [540, 620], zoom: 0.05, note: 'frost creeps in from the frame edges from the cut; the hero (full body, feet above the caption) is in x-ray (skeleton body, head normal, still chattering) with flat pink muscles on arms, chest, thighs and calves (on screen at the cut); arms fire on "Muscles", chest + thighs on "fire", calves join, then all flicker in tiny random bursts on "tiny bursts"',
      draw(lt, d, t) {
        stopWide(t, { board: false, bench: false, floor: 1150 });
        const p = K.chHero({ ...HX, t, xray: true, shiver: 0.8, chatter: 1, scarf: false, eyes: lt > co ? 'wide' : 'n', brow: 0.7 });
        const on = [mu, fi, fi + 0.2, ti - 0.1];
        MUS.forEach(([mx, my, ml, mw, mr, g], i) => {
          const live = lt > on[g];
          const fire = live ? (lt < bu ? 0.4 + 0.6 * blip(lt, on[g], 0.45) : (Math.sin(t * 9 + i * 2.3) > 0.2 ? 1 : 0.2)) : 0;
          K.chMuscle(p.head[0] + mx * HX.s, HX.y + my * HX.s, ml * HX.s, mw * HX.s, mr, { fire, t });
        });
        K.rnSnow(t, { n: 20, y1: 1150, a: 0.8 });
        K.chFrost(0.7 * eo(seg(lt, 0, 1.4)), t);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sparkle', { dur: 1.0, gain: 0.25 }); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + fi, 'pop', { gain: 0.5 }); cue(st + bu, 'tock', { gain: 0.35 }); cue(st + bu + 0.15, 'tock', { gain: 0.3 }); cue(st + bu + 0.3, 'tock', { gain: 0.3 });
  }

  // ── 5b · "even your jaw." ──
  {
    const st = at('even', 4), ja = Wx('jaw.', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 600], zoom: 0.06, note: 'big x-ray jaw window (on screen at the cut): teeth clacking, the jaw muscle twitching; on "jaw" it fires hard (sparks) + yellow ring + LAST RESORT tag pointing at it (rewatch: shivering is the last cold defense); frost still on the edges',
      draw(lt, d, t) {
        plain('#26365C');
        K.rnSnow(t, { n: 16, y1: 1180, skip: [[160, 220, 920, 980]] });
        const mc = K.chJawWindow(540, 600, 360, { t, chatter: 1, fire: lt > ja ? 1 : 0.2 });
        K.hiRing(mc[0], mc[1], 120, 165, blip(lt, ja, 0.8), -0.32);
        K.tag('SHIVERING: LAST RESORT', 540, 1060, mc[0], mc[1] + 150, 46, pop(lt, ja));
        K.chFrost(0.7, t);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'tock', { gain: 0.4 }); cue(st + 0.25, 'tock', { gain: 0.35 }); cue(st + ja, 'slam', { gain: 0.45 }); cue(st + ja + 0.05, 'pop', { gain: 0.5 });
  }

  // ── 6 · RE-HOOK "But here's the weird part: all that shaking is a furnace." ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, sh = Wx('shaking', 5) - st, fu = Wx('furnace.', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.1, note: 'RE-HOOK: hard cut to x-ray navy, the camera dives into ONE muscle fibre bundle (pink, striped, white tendons) that rushes up from small with speed lines (on screen from lt 0); it twitches in bursts; a wobble on "weird"; it shakes hard with shake lines on "shaking"; on "furnace" a furnace mouth opens behind it, orange glow + flames, sparks fly up off the fibre',
      draw(lt, d, t) {
        plain(C.xnavy);
        const dive = eio(seg(lt, 0, 0.5));
        for (let k = 0; k < 14; k++) { const a = k * Math.PI / 7 + 0.2; ctx.save(); ctx.globalAlpha = 0.5 * (1 - seg(lt, 0.3, 0.7)); line([[540 + Math.cos(a) * 300, 640 + Math.sin(a) * 300], [540 + Math.cos(a) * 1100, 640 + Math.sin(a) * 1100]], C.cyan, 16); ctx.restore(); }
        const heat = eo(seg(lt, fu - 0.05, fu + 0.35));
        if (heat > 0) {   // furnace mouth behind the fibre
          ctx.save(); ctx.translate(540, 660); ctx.scale(heat, heat);
          rr(-430, -330, 860, 640, [300, 300, 40, 40]); ctx.fillStyle = C.ink; ctx.fill();
          rr(-400, -300, 800, 580, [280, 280, 30, 30]); ctx.fillStyle = '#C8642A'; ctx.fill();
          rr(-360, -260, 720, 520, [250, 250, 24, 24]); ctx.fillStyle = '#F08A3C'; ctx.fill();
          for (let i = 0; i < 7; i++) { const fx = -300 + i * 100, fh = 140 + 60 * Math.sin(t * 9 + i * 1.7); ctx.beginPath(); ctx.moveTo(fx - 50, 260); ctx.quadraticCurveTo(fx - 40, 260 - fh * 0.6, fx, 260 - fh); ctx.quadraticCurveTo(fx + 40, 260 - fh * 0.6, fx + 50, 260); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); }
          ctx.restore();
        }
        const burstOn = Math.sin(t * 13) > 0.1 ? 1 : 0;
        const sqz = 0.15 + 0.45 * burstOn * (lt > 0.4 ? 1 : 0) + 0.3 * seg(lt, sh, sh + 0.2);
        const sc = lerp(0.5, 1, dive) * (1 + 0.04 * blip(lt, we, 0.4) * Math.sin(lt * 40));
        ctx.save(); ctx.translate(540, 640); ctx.scale(sc, sc); ctx.translate(-540, -640);
        const jx = lt > sh ? Math.sin(t * 61) * 10 : 0;
        K.fiberBundle(540 + jx, 640, 700, sqz, t);
        ctx.restore();
        K.shakeLines(540, 640, 400, 160, t, seg(lt, sh, sh + 0.15), 14);
        if (heat > 0) {
          for (let i = 0; i < 12; i++) { const u = (t * 0.9 + i / 12) % 1, sx = 300 + (i * 97) % 480 + Math.sin(u * 7 + i) * 30, sy = 560 - u * 420; circle(sx, sy, (16 - 10 * u) * heat, C.yellow); }
          K.warmWaves(540, 470, 600, t, heat, { n: 5, h: 260 });
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.4 }); cue(st + we, 'boing', { gain: 0.3 }); cue(st + sh, 'alarm', { dur: 0.6, gain: 0.2 }); cue(st + fu, 'slam', { gain: 0.45 }); cue(st + fu + 0.05, 'sizzle', { dur: 0.6, gain: 0.3 });
  }

  // ── 7a · "The wasted effort becomes heat," ──
  {
    const st = at('the', 6), wa = Wx('wasted', 6) - st, ef = Wx('effort', 6) - st, he = Wx('heat,', 6) - st;
    const HS = { x: 400, y: 1200, s: 1.3 }, LN = [800, 430], LR = 150;
    add({ id: 'S09', at: st, cam: [560, 640], zoom: 0.06, note: 'back at the bus stop, the hero shivering (on screen at the cut) with a small lens top right on the twitching fibre bundle; on "wasted" the lens fibre throws sparks; on "effort" yellow ring on the lens; on "heat" orange heat waves rise off the hero + a yellow ring round him, the nearby snowflakes turn into drops',
      draw(lt, d, t) {
        stopWide(t, { board: false, bench: false });
        const warm = eo(seg(lt, he - 0.05, he + 0.4));
        const p = K.chHero({ ...HS, t, shiver: 1, chatter: 1, eyes: 'n', brow: 0.5 });
        K.warmWaves(HS.x, HS.y - 380 * HS.s, 420, t, warm, { n: 4, h: 300 });
        K.rnSnow(t, { n: 26, y1: 1180, skip: [[LN[0] - LR - 40, LN[1] - LR - 40, LN[0] + LR + 40, LN[1] + LR + 40], ...(warm > 0.5 ? [[HS.x - 330, 300, HS.x + 330, 1180]] : [])] });
        if (warm > 0.3) for (let k = 0; k < 5; k++) { const u = (t * 0.6 + k / 5) % 1; K.drop(HS.x - 280 + k * 140, 380 + u * 600, 0.4, 0, Math.sin(Math.PI * u)); }
        line([[LN[0] - LR, LN[1] + 60], [p.cheek[0] + 160, p.cheek[1] + 260]], C.ink, 8);
        K.lens(LN[0], LN[1], LR, pop(lt, 0.03, 0.2), () => {
          ctx.save(); ctx.scale(0.36, 0.36); K.fiberBundle(0, 0, 700, Math.sin(t * 13) > 0.1 ? 0.6 : 0.15, t); ctx.restore();
          if (lt > wa) for (let i = 0; i < 6; i++) { const u = (t * 1.2 + i / 6) % 1; circle(-90 + i * 36, -30 - u * 110, 10 * (1 - u), C.yellow); }
        }, C.xnavy);
        K.hiRing(LN[0], LN[1], LR + 30, LR + 30, blip(lt, ef, 0.6));
        K.hiRing(HS.x, HS.y - 300 * HS.s, 300, 330, blip(lt, he, 0.8));
      } });
    cue(st, 'whoosh'); cue(st + wa, 'sizzle', { dur: 0.5, gain: 0.25 }); cue(st + ef, 'pop', { gain: 0.4 }); cue(st + he, 'whoosh', { gain: 0.3 }); cue(st + he + 0.05, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 7b · "up to five times your resting burn." ──
  {
    const st = at('up', 6), fi = Wx('five', 6) - st, ti = Wx('times', 6) - st, re = Wx('resting', 6) - st, bu = Wx('burn.', 6) - st;
    const HS = { x: 360, y: 1200, s: 1.2 }, MT = [830, 600], MS = 0.85;
    add({ id: 'S10', at: st, cam: [560, 620], zoom: 0.05, note: 'the shivering hero (left) + a heat meter (right, flame on top) both on screen at the cut, sitting at 1X with a RESTING tag at lt 0.05; the fill climbs on "up to" and lands on 5X on "five" (yellow ring on 5X, UP TO 5X pill + tiny "PEAK, COLD-WATER STUDY" label); the 1X mark lights on "resting"; the flame flares on "burn"',
      draw(lt, d, t) {
        stopWide(t, { board: false, bench: false });
        const lv = lerp(1, 5, eo(seg(lt, 0.1, fi + 0.25)));
        const p = K.chHero({ ...HS, t, shiver: 1, chatter: 1, eyes: lt > fi ? 'wide' : 'n', brow: lt > fi ? 0.9 : 0.5 });
        K.warmWaves(HS.x, HS.y - 380 * HS.s, 360, t, clamp((lv - 1) / 4), { n: 4, h: 260 });
        K.rnSnow(t, { n: 22, y1: 1180, skip: [[560, 160, 960, 1000], [300, 100, 780, 250]] });
        const hiM = lt > re && lt < re + 0.9 ? 1 : (lt > fi && lt < re ? 5 : 0);
        K.chHeatMeter(MT[0], MT[1], MS * (1 + 0.06 * blip(lt, bu, 0.4)), { level: lv, t: t * (1 + blip(lt, bu, 0.5)), sc: 1, hi: hiM });
        K.tag('RESTING', 700, 965, MT[0] - 110, MT[1] + (300 - 120) * MS + 30, 36, pop(lt, 0.05, 0.25) * (1 + 0.1 * blip(lt, re, 0.4)));
        K.pill('UP TO 5X', 540, 150, 54, C.yellow, C.ink, pop(lt, fi));
        K.pill('PEAK, COLD-WATER STUDY', 490, 226, 30, C.ink, C.white, pop(lt, fi + 0.15));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + 0.1, 'slide', { dur: fi + 0.2, gain: 0.3 }); cue(st + fi, 'pop', { gain: 0.7 }); cue(st + re, 'pop', { gain: 0.4 }); cue(st + bu, 'sizzle', { dur: 0.4, gain: 0.3 });
  }

  // ── 8a · ANSWER "Answer: your brain." ──
  const CMT = [540, 150];
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, sc);
  {
    const st = at('answer:', 7), an = Wx('answer:', 7) - st, br = Wx('brain.', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.03, note: 'ANSWER: inside the head: a big x-ray lens on the brain with the hypothalamus spot glowing + both A/B pills on screen at the cut; COMMENT A OR B pill pops on "Answer" (never voiced, full size into S12 until ~24.7 s); pill A dims, B gets the green check + the spot pulses on "brain"',
      draw(lt, d, t) {
        plain('#26365C');
        K.chBrainInset(540, 560, 280, { t, glow: 0.6 + 0.4 * blip(lt, br, 0.6) });
        K.hiRing(540, 560, 310, 310, blip(lt, br, 0.7));
        pills([540, 958], [540, 1064], 42, { check: pop(lt, br, 0.3), dimA: eo(seg(lt, br, br + 0.3)), hb: blip(lt, br, 0.4) });
        comment(pop(lt, an + 0.05, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.45 }); cue(st + an + 0.05, 'pop', { gain: 0.4 }); cue(st + br, 'pop', { gain: 0.7 }); cue(st + br + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 8b · "Its thermostat, the hypothalamus, flips the switch." ──
  {
    const st = at('its', 7), th = Wx('thermostat,', 7) - st, hy = Wx('hypothalamus,', 7) - st, fl = Wx('flips', 7) - st, sw = Wx('switch.', 7) - st;
    const BX = 540, BY = 500, BS = 0.95, HP = [BX - 20 * BS, BY + 100 * BS];
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'big brain (on screen at the cut) with the hypothalamus spot glowing at its base; COMMENT A OR B pill carried over for the first ~0.55 s; the thermostat dial pops lower left on "thermostat" (cold side); HYPOTHALAMUS tag on "hypothalamus" pointing at the spot; on "flips" the switch (lower right) flips ON and the dial needle swings; + FOLLOW pill pops on "switch"',
      draw(lt, d, t) {
        plain('#26365C');
        K.brain(BX, BY, BS, { t, wob: blip(lt, fl, 0.5) });
        K.chHypo(HP[0], HP[1], 1.3, { glow: 0.6 + 0.4 * blip(lt, hy, 0.6), t, level: lerp(0.2, 0.8, eo(seg(lt, fl, fl + 0.3))) });
        K.hiRing(HP[0], HP[1], 90, 70, blip(lt, hy, 0.8));
        K.thermostatDial(290, 985, 0.5, { level: lerp(0.15, 0.6, eo(seg(lt, fl, fl + 0.4))), sc: pop(lt, th) });
        K.tag('HYPOTHALAMUS', 540, 825, HP[0], HP[1] + 40, 44, pop(lt, hy));
        K.toggleSwitch(790, 985, 0.4, { on: eo(seg(lt, fl, fl + 0.25)), sc: pop(lt, th + 0.25) });
        K.burst(790, 985, 2.2, blip(lt, fl + 0.15, 0.4));
        if (lt < 0.55) comment(1);
        K.followPill(540, 150, pop(lt, sw, 0.3), t, 42);
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.6 }); cue(st + th + 0.25, 'pop', { gain: 0.4 }); cue(st + hy, 'pop', { gain: 0.6 }); cue(st + fl, 'tock', { gain: 0.7 }); cue(st + fl + 0.15, 'slam', { gain: 0.35 }); cue(st + sw, 'pop', { gain: 0.5 });
  }

  // ── 9 · SHARE "Send this to whoever's always freezing." ──
  {
    const st = at('send', 8), se = Wx('send', 8) - st, wh = Wx("whoever's", 8) - st, al = Wx('always', 8) - st, fr = Wx('freezing.', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 560], zoom: 0.05, note: 'share: the chattering hero at the bus stop (left) holds up a big chat phone (right), both on screen at the cut, to a contact ALWAYS FREEZING (a friend wrapped in three scarves); the video card slides up into the chat on "Send"; SENT tag on "whoever\'s"; yellow ring round the contact on "always"; + FOLLOW pill pops on "freezing"',
      draw(lt, d, t) {
        stopWide(t, { board: false, bench: false });
        const HS = 1.4, hx = 350, hy = 1160, PX = 760, PY = 680, PS = 0.7;
        K.chHero({ x: hx, y: hy, s: HS, t, shiver: 0.6, chatter: 0.8, eyes: 'n', look: 1, brow: 0.6, armL: K.WH_HUG, arm: { e: [250, -10], h: [(PX - 165 - hx) / HS, (PY + 280 - hy) / HS] } });
        K.rnSnow(t, { n: 24, y1: 1180, skip: [[540, 300, 980, 1060], [300, 80, 780, 190]] });
        K.whChatPhone(PX, PY, PS, { name: '', slide: seg(lt, se, se + 0.35), sent: seg(lt, wh, wh + 0.3), ring: 0, t });
        K.chScarfAvatar(PX - 170 * PS, PY - 366 * PS, 46 * PS);
        ctx.save(); ctx.font = '900 22px Inter'; ctx.letterSpacing = '1px'; ctx.fillStyle = C.white; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
        ctx.fillText('ALWAYS FREEZING', PX - 98 * PS, PY - 364 * PS); ctx.restore();
        K.hiRing(PX + 10 * PS, PY - 366 * PS, 240 * PS, 74 * PS, blip(lt, al, 0.8));
        circle(PX - 180, PY + 272, 36, C.skinShade); circle(PX - 183, PY + 268, 32, C.skin);
        K.followPill(540, 135, pop(lt, fr, 0.3), t, 42);
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.6 }); cue(st + al, 'pop', { gain: 0.4 }); cue(st + fr, 'pop', { gain: 0.5 });
  }

  // ── 10a · TEASE "Next Body File: blood types." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, fi = Wx('file:', 9) - st, bl = Wx('blood', 9) - st, ty = Wx('types.', 9) - st;
    const SEAT = 900, DS = 0.9, DX = 540;
    const TAGS = [['A', 300, 560, -0.12], ['B', 780, 560, 0.1], ['AB', 250, 770, -0.08], ['O', 830, 770, 0.08]];
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.05, note: 'tease (cut on "Next"): the empty night bus stop (shelter + bench), a cute blood drop hovering under the roof and a yellow NEXT pill (both at lt 0.03); BODY FILES badge on "Body"; the drop falls and lands on the bench with a squash on "File"; four blood-type tags A / B / AB / O burst out of it on "blood"; the O tag glows on "types"',
      draw(lt, d, t) {
        stopWide(t, { board: false, top: 360, seat: SEAT, bx0: 180, bx1: 900 });
        K.rnSnow(t, { n: 22, y1: 1180, skip: [[160, 400, 920, 880], [300, 100, 780, 220]] });
        const fall = eio(seg(lt, fi - 0.1, fi + 0.22)), land = blip(lt, fi + 0.22, 0.3);
        const dy = lerp(560, SEAT - 70 * DS, fall);
        K.chBloodDrop(DX, dy + Math.sin(t * 3) * 6 * (1 - fall), DS, { sc: pop(lt, 0.03, 0.25), squash: land });
        TAGS.forEach(([txt, tx, tyy, rot], i) => {
          const u = eob(seg(lt, bl + i * 0.05, bl + i * 0.05 + 0.3));
          if (u <= 0) return;
          const x = lerp(DX, tx, u), y = lerp(SEAT - 60, tyy, u);
          K.chTypeTag(txt, x, y, 64, { sc: clamp(u * 1.2), rot, glow: txt === 'O' ? pop(lt, ty, 0.3) : 0 });
        });
        if (lt > ty) K.sparkle4(890, 700, 30, pop(lt, ty + 0.1, 0.3), t);
        K.pill('NEXT', 540, 160, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(540, 1085, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'pop', { gain: 0.4 }); cue(st + fi - 0.1, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + fi + 0.22, 'plop', { gain: 0.6 }); cue(st + bl, 'pop', { gain: 0.6 }); cue(st + bl + 0.1, 'pop', { gain: 0.5 }); cue(st + ty, 'sparkle', { dur: 0.4, gain: 0.35 });
  }

  // ── 10b · LOOP "One can go to almost anyone." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('one', 9), an = Wx('anyone.', 9) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 bus-stop close-up (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card from ~0.1 s top right over the glass: BODY FILES + FOLLOW, the blood-drop badge drops in and lands at the right + NEXT pill; the badge bounces on "anyone"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        badge(840, 100, pop(lt, 0.1, 0.3), 34);
        K.followPill(860, 185, pop(lt, 0.3), t, 36);
        const by = lerp(-120, 360, eo(seg(lt, 0.05, 0.4)));
        K.chBloodBadge(930, by, 0.42 * (1 + 0.08 * blip(lt, an, 0.35)), 1);
        K.pill('NEXT', 930, 470, 30, C.yellow, C.ink, pop(lt, 0.3, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.38, 'plop', { gain: 0.5 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + an, 'boing', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
