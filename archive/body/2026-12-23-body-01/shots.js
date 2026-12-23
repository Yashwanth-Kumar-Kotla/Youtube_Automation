// WHAT HAPPENS WHEN YOU BITE YOUR TONGUE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): big close-up of the hero outdoors in the snow, mid-chew with a sandwich: his teeth have
// just snapped shut on the tip of his tongue (a clean friendly tooth row above and below the pink tongue), eyes squeezed, rosy
// scrunched cheeks, cyan nerve sparks at the tongue tip. No blood, no wound, no text in the first 1.5 s. The loop shot draws the
// same scene on t - T_LAST (punch cancelled, zoom 0): he is mid-slip on the icy sidewalk, lands, the jaw snaps on his tongue at
// T_LAST - 0.7 s, and the last frame = frame 1 apart from the end-card badges and the caption.
// The forward/back answer stays hidden until "back." (line 6): lines 1-5 keep the tongue neutral (two equal arrows, a "down" dodge).
// Cuts sit on caption-chunk starts (word start - 0.05). Whisper glitches fixed by hand in data/words.json from the waveform:
// "Every" (line 1) had zero length at 2.48 → 2.26-2.48 ("chew," now starts 2.52); "See" (line 7) zero length at 27.88 → 27.70-27.88.
// TEST 14 arm A: silent "BITTEN THIS WEEK?" pill from T.dur - 3 s to the end (never voiced). COMMENT A OR B pill during line 6.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle, bigText } from './core/lib.js';
import { T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const Wx = (word, line, n = 0) => {
    const hits = T.words.filter((w) => w.line === line && norm(w.w) === norm(word));
    if (!hits[n]) throw new Error(`word "${word}" #${n} not in line ${line}`);
    return hits[n].s;
  };
  const at = (w, i, n = 0) => Wx(w, i, n) - 0.05;
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end-card layout (screen coords), shared by the tease + loop shots ──
  const EC = { next: [850, 78], bone: [900, 204], files: [215, 72], follow: [215, 148], ask: [520, 1112] };
  const SNOW_SKIP = [[70, 30, 370, 190], [740, 30, 990, 290], [240, 1060, 800, 1160]];
  const T_ASK = T.dur - 3 + 0.03;                         // silent end question: the last 3 s
  const ask = (t) => K.pill('BITTEN THIS WEEK?', EC.ask[0], EC.ask[1], 46, C.white, C.ink, pop(t, T_ASK, 0.3));
  const boneBadge = (sc, t, clot = 0, bounce = 0) => K.btbBoneBadge(EC.bone[0], EC.bone[1], 0.75 * (1 + 0.1 * bounce), sc, { clot, t });

  // ── the hook close-up (world coords) on its own clock tl (0 = frame 1). tl < SNAP: mid-slip (wobble, eyes wide, O mouth);
  //    at SNAP he lands and the teeth snap shut on the tongue tip ──
  const HS = 3.2, FC = [540, 620], SNAP = -0.7;
  const HAND = { e: [240, -40], h: [112, -216] }, FLAIL = { e: [250, -60], h: [128, -236] };
  const hookScene = (tl, { zapBoost = 0 } = {}) => {
    K.rnWinterBg(2400);
    K.rnSnow(tl + 20, { skip: SNOW_SKIP, y1: 1180 });
    const fall = tl < SNAP, a = tl - SNAP;
    const j = fall ? 0 : Math.exp(-a * 7) * Math.sin(Math.min(a, 0.2) / 0.2 * Math.PI / 2);   // landing jolt
    const rot = fall ? 0.035 * Math.sin((tl + 3) * 8) : 0.03 * j;
    const dy = fall ? -12 * Math.sin((tl + 3) * 5) : 40 * j;
    const flail = fall ? 0.5 + 0.5 * Math.sin((tl + 3) * 10) : clamp(1 - a / 0.25);
    ctx.save(); ctx.translate(FC[0], FC[1] + dy); ctx.rotate(rot); ctx.translate(-FC[0], -FC[1]);
    K.btbHero({ x: FC[0], y: FC[1] + 338 * HS, s: HS, arm: K.armPose(HAND, FLAIL, eo(flail)), holding: (x, y) => K.wpSandwich(x + 30, y - 20, 0.32, -0.3, 0.7),
      eyes: fall ? 'wide' : 'squeeze', mouth: 'o', brow: fall ? 1 : 0.8, sad: fall ? 0 : 0.8,
      bite: fall ? 0 : 1, snap: fall ? 0 : clamp(1 - a / 0.06), zap: fall ? 0 : clamp(a / 0.08) * (0.9 + 0.25 * zapBoost), scrunch: fall ? 0 : 1, t: tl });
    ctx.restore();
    if (!fall) { const sa = 1 - seg(a, 0.6, 1.6); if (sa > 0) { ctx.save(); ctx.globalAlpha = sa;
      for (const an of [-2.79, -Math.PI / 2, -0.35]) line([[540 + Math.cos(an) * 400, 560 + Math.sin(an) * 400], [540 + Math.cos(an) * 470, 560 + Math.sin(an) * 470]], C.ink, 14);
      ctx.restore(); } }
  };
  const HOOK_CAM = [540, 700];

  // ── side x-ray jaw (lines 1, 6) + guess pills (screen coords) ──
  const JW = [560, 920, 1];
  const PSZ = 44, PA = [540, 150], PB = [540, 275];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'FORWARD', PA[0], PA[1], PSZ, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'BACK', PB[0], PB[1], PSZ, { sc: b, hi: hb, check });
  };
  const chewOpen = (tt) => 0.5 - 0.5 * Math.cos(tt * 2 * Math.PI / 1.1);   // slow chew cycle (period 1.1 s)

  // ── 1 · HOOK "What happens when you bite your tongue?" (frame 1 = the bite) ──
  {
    const bi = Wx('bite', 0), to = Wx('tongue?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt instant: big close-up in the snow, mid-chew, teeth shut on the tongue tip (clean tooth rows, pink tongue), eyes squeezed, rosy wince, cyan nerve sparks; shock lines fading. Sparks flare again on "bite", the tongue-tip nerve lines pulse on "tongue". No text',
      draw(lt, d, t) { hookScene(t, { zapBoost: blip(t, bi, 0.5) + blip(t, to, 0.5) }); } });
    cue(0.02, 'slam', { gain: 0.3 }); cue(bi, 'zip', { gain: 0.3 }); cue(to, 'pop', { gain: 0.3 });
  }

  // ── 2 · "Every chew, your jaw clamps down." (side x-ray: the jaw chewing in slow motion, tongue neutral) ──
  {
    const st = at('every', 1), ch = Wx('chew,', 1) - st, ja = Wx('jaw', 1) - st, cl = Wx('clamps', 1) - st, dn = Wx('down.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 820], zoom: 0.06, note: 'cut to a SIDE x-ray of the head (face looking left; on screen at the cut): the jaw chews slowly (opens/closes), tongue resting neutral; yellow rim on the jaw bone + JAW tag on "jaw"; on "clamps" it swings shut, yellow clack where the teeth meet on "down"',
      draw(lt, d, t) {
        K.xray(t);
        const open = lt < cl - 0.4 ? chewOpen(lt + 0.55) * 0.8 : lt < cl ? lerp(chewOpen(cl - 0.4 + 0.55) * 0.8, 0.9, eio(seg(lt, cl - 0.4, cl))) : lerp(0.9, 0, eo(seg(lt, cl + 0.05, dn + 0.02)));
        const P = K.btbJaw(JW[0], JW[1], JW[2], { open, hiJaw: blip(lt, ja, 0.7), clack: blip(lt, dn, 0.45), t, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.3))) });
        K.tag('JAW', 250, 1110, 380, 1010, 50, pop(lt, ja - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'tock', { gain: 0.3 }); cue(st + ja, 'pop', { gain: 0.35 }); cue(st + dn, 'thud', { gain: 0.5 });
  }

  // ── 3 · GUESS "Does your tongue dodge forward or back?" ──
  {
    const st = at('does', 1), to = Wx('tongue', 1) - st, dg = Wx('dodge', 1) - st, fw = Wx('forward', 1) - st, bk = Wx('back?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 860], zoom: 0.04, note: 'guess: same side x-ray, jaw half open, tongue NEUTRAL (no clue); yellow rim on the tongue on "tongue"; two EQUAL white arrows (forward = left, back = right) + "?" on "dodge"; A FORWARD pill on "forward", B BACK on "back" (top, screen coords)',
      draw(lt, d, t) {
        K.xray(t);
        K.btbJaw(JW[0], JW[1], JW[2], { open: 0.55 + 0.05 * Math.sin(t * 3), hiTongue: blip(lt, to, 0.6), arrows: pop(lt, dg - 0.03, 0.3), q: pop(lt, dg + 0.1, 0.3), t });
        scr(() => pills({ a: pop(lt, fw - 0.03, 0.25), b: pop(lt, bk - 0.03, 0.25), ha: blip(lt, fw + 0.1, 0.4), hb: blip(lt, bk + 0.1, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + dg, 'boing', { gain: 0.3 }); cue(st + fw, 'pop', { gain: 0.45 }); cue(st + bk, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Your tongue is packed with nerve endings," (zoom into the tongue: the nerve net lights up) ──
  {
    const st = at('your', 2), to = Wx('tongue', 2) - st, pk = Wx('packed', 2) - st, ne = Wx('nerve', 2) - st, en = Wx('endings,', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.1, note: 'zoom into the tongue: big pink tongue on x-ray film (on screen at the cut), yellow ring on "tongue"; from "packed" a dense yellow nerve net spreads root → tip with many glowing endings; NERVE ENDINGS tag on "nerve"; all endings flash on "endings"',
      draw(lt, d, t) {
        K.xray(t);
        K.btbNerveTongue(540, 640, 0.95, { lit: eio(seg(lt, pk, en + 0.3)), pulse: blip(lt, en, 0.6), t, sc: lerp(0.8, 1, eo(seg(lt, 0, 0.3))) });
        K.hiRing(540, 650, 300, 400, blip(lt, to, 0.6));
        scr(() => K.tag('NERVE ENDINGS', 540, 1110, 610, 930, 50, pop(lt, ne - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + to, 'pop', { gain: 0.3 }); cue(st + pk, 'sparkle', { dur: 1.1, gain: 0.3 }); cue(st + ne, 'pop', { gain: 0.4 }); cue(st + en, 'zip', { gain: 0.25 });
  }

  // ── 5 · "more sensitive than most of your body." (dense tongue vs a body with only a few dots) ──
  {
    const st = at('more', 2), se = Wx('sensitive', 2) - st, th = Wx('than', 2) - st, mo = Wx('most', 2) - st, bo = Wx('body.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.04, note: 'comparison on x-ray film (both on screen at the cut): left the tongue packed with glowing endings (TONGUE pill), right a small x-ray body; the tongue flashes on "sensitive", a yellow ">" slams between them on "than", the body shows only a few sparse dots from "most" (MOST OF YOUR BODY pill), ring round the body on "body"',
      draw(lt, d, t) {
        K.xray(t);
        K.btbNerveTongue(290, 610, 0.5, { lit: 1, pulse: blip(lt, se, 0.6), t, sc: pop(lt, 0.02, 0.25) });
        K.btbSparseBody(790, 570, 0.55, { lit: pop(lt, mo, 0.3), sc: pop(lt, 0.04, 0.25) });
        bigText('>', 548, 620, 170, C.yellow, 0, pop(lt, th - 0.02, 0.3));
        K.hiRing(790, 600, 210, 380, blip(lt, bo, 0.7));
        K.pill('TONGUE', 290, 1040, 44, C.ink, C.white, pop(lt, 0.1, 0.25));
        K.pill('MOST OF YOUR BODY', 770, 1040, 40, C.ink, C.white, pop(lt, mo - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + se, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + th, 'slam', { gain: 0.35 }); cue(st + mo, 'pop', { gain: 0.35 }); cue(st + bo, 'tock', { gain: 0.3 });
  }

  // ── 6 · RELATABLE "Ever chomped it mid-sentence and had to stop talking for a second?" (office lunch) ──
  {
    const st = at('ever', 3), ch = Wx('chomped', 3) - st, mi = Wx('mid-sentence', 3) - st, sp = Wx('stop', 3) - st, ta = Wx('talking', 3) - st, se = Wx('second?', 3) - st;
    const HX = 360, HY = 900, HSc = 1.1, FX = 820;
    add({ id: 'S06', at: st, cam: [520, 620], zoom: 0.05, note: 'office lunch at a desk (on screen at the cut): the hero mid-sentence with a squiggle talk bubble, sandwich in hand, a colleague (green tee) listening; on "chomped" his teeth catch his tongue: wince + cyan sparks, the bubble breaks off into "..."; on "stop" his hand goes over his mouth and the bubble shrinks away; the colleague raises a brow on "talking"; he relaxes a little on "second"',
      draw(lt, d, t) {
        K.sitOffice(1180);
        const bit = lt > ch, cover = eio(seg(lt, sp - 0.15, sp + 0.15)), relax = lt > se;
        K.wpMan({ x: FX, y: 960, s: 0.95, hairCol: '#8A5A3A', eyes: 'n', mouth: lt > ta ? 'o' : 'smile', brow: lt > ta ? 0.9 : 0.3, look: -1, arm: { e: [230, -30], h: [150, 100] } });
        const talk = Math.abs(Math.sin(lt * 13));
        K.btbHero({ x: HX, y: HY, s: HSc, arm: K.armPose(K.ARM.mouth, { e: [240, 0], h: [215, -55] }, cover), holding: (x, y) => K.wpSandwich(x + 40, y + 20, 0.5, -0.15, 0.7),
          armL: K.armPose(K.ARM.down, { e: [220, -50], h: [220, -50] }, cover),
          eyes: bit ? (relax ? 'closed' : 'squeeze') : 'n', mouth: bit ? 'flat' : (talk > 0.5 ? 'o' : 'chew'), chew: talk, brow: bit ? 0.8 : 0.3, sad: bit ? 0.7 : 0,
          bite: bit && cover < 0.6 ? 1 : 0, zap: bit ? 1 - 0.5 * cover : 0, scrunch: bit ? 1 : 0, t });
        if (cover > 0) { const hx = lerp(-176, -14, cover), hy = lerp(138, -254, cover), ex = lerp(-172, -220, cover), ey = lerp(0, -50, cover);
          ctx.save(); ctx.translate(HX, HY); ctx.scale(HSc, HSc);
          line([[ex, ey], [hx, hy]], C.skinShade, 54); line([[ex, ey], [hx, hy]], C.skin, 44);
          ctx.translate(hx, hy); ctx.rotate(-0.3);
          const fingers = [[-22, 52], [-6, 62], [11, 60], [27, 48]];
          for (const [fy, len] of fingers) line([[0, fy], [len, fy]], C.skinShade, 23);
          circle(0, 2, 40, C.skinShade); circle(0, 2, 35, C.skin);
          for (const [fy, len] of fingers) line([[0, fy], [len, fy]], C.skin, 14);
          ctx.restore(); }
        K.hgDesk(560, 1060, 1, 1000);
        if (bit && cover < 0.6) K.shockLines(HX, HY - 380 * HSc, 150, 1 - seg(lt, ch + 0.5, ch + 1));
        const bsc = pop(lt, 0.03, 0.25) * (1 - eio(seg(lt, sp, sp + 0.3)));
        K.btbTalkBubble(700, 230, 430, 180, 520, 430, { prog: bit ? lerp(0.3, 0.75, seg(ch, 0, 1.2)) : lerp(0.3, 0.75, seg(lt, 0, 1.2)), cut: bit ? pop(lt, ch + 0.05, 0.2) : 0, sc: bsc });
      } });
    cue(st, 'whoosh'); cue(st + ch, 'slam', { gain: 0.45 }); cue(st + ch + 0.03, 'zip', { gain: 0.25 }); cue(st + sp, 'pop', { gain: 0.3 }); cue(st + ta, 'boing', { gain: 0.25 }); cue(st + se, 'tock', { gain: 0.25 });
  }

  // ── 7 · RE-HOOK "But here's the weird part: it's supposed to dodge every chew." (slow-mo near miss) ──
  {
    const st = at('but', 4), we = Wx('weird', 4) - st, dg = Wx('dodge', 4) - st, ev = Wx('every', 4) - st, P = 1.15;
    const meets = [0.5, 1.5, 2.5, 3.5].map((n) => n * P);   // teeth meet at these lt
    add({ id: 'S07', at: st, cam: [540, 680], zoom: 0.12, note: 'RE-HOOK, new place: hard cut to a slow-mo macro inside the mouth (on screen at the cut): clean molar rows close like a gate, the tongue edge slips DOWN out of the gap just in time (neutral, not forward/back) and comes back as they open; SLOW-MO pill; yellow burst on "weird"; a DODGED tally gets a green check at each near miss; ring on the gap on "dodge"; the "every chew" checks bounce',
      draw(lt, d, t) {
        plain(C.ink);
        K.btbGate(lt / P, { x0: 90, x1: 990, y0: 300, y1: 1100, t });
        K.burst(900, 330, 1.1, blip(lt, we, 0.5));
        K.hiRing(540, 700, 430, 150, blip(lt, dg, 0.7));
        scr(() => {
          K.pill('SLOW-MO', 250, 170, 44, C.yellow, C.ink, pop(lt, 0.03, 0.25));
          K.pill('DODGED', 640, 170, 44, C.ink, C.white, pop(lt, 0.08, 0.25));
          meets.forEach((m, i) => K.checkMark(800 + i * 82, 170, 0.6 * (1 + 0.15 * blip(lt, ev + i * 0.12, 0.4)), pop(lt, m, 0.25)));
        });
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.35 }); meets.forEach((m) => { if (m < 3.6) { cue(st + m, 'thud', { gain: 0.35 }); cue(st + m + 0.05, 'pop', { gain: 0.3 }); } });
  }

  // ── 8 · "In baby mice, Duke scientists" (cartoon lab: a nest of baby mice, two scientists) ──
  {
    const st = at('in', 5), mi = Wx('mice,', 5) - st, du = Wx('duke', 5) - st, sc2 = Wx('scientists', 5) - st, BENCH = 1000;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.06, note: 'cartoon lab (on screen at the cut): a cotton nest of three tiny lab mice on the bench, two scientists in lab coats behind it; BABY MICE tag on "mice"; DUKE UNIVERSITY pill on "Duke"; the scientists lean in on "scientists"',
      draw(lt, d, t) {
        K.hgLab(BENCH);
        const lean = eio(seg(lt, sc2, sc2 + 0.4)) * 14;
        K.doctor({ x: 230 + lean, y: 720, s: 0.75, eyes: 'n', mouth: 'smile', brow: 0.4, look: 1, arm: K.ARM.hip });
        K.doctor({ x: 850 - lean, y: 720, s: 0.75, hairCol: '#3B2A20', glasses: false, eyes: 'n', mouth: 'o', brow: 0.6, look: -1, arm: K.ARM.hip });
        ctx.save(); ctx.beginPath(); ctx.rect(-300, BENCH, W + 600, H); ctx.clip(); K.hgLab(BENCH); ctx.restore();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.ellipse(540, BENCH - 8, 240, 50, 0, Math.PI, 2 * Math.PI); ctx.fill();
        for (const [mx, fl, ph] of [[400, false, 0], [545, false, 1.3], [690, true, 2.1]]) K.labMouse(mx, BENCH - 66 + Math.sin(t * 5 + ph) * 3, 0.4, { t, flip: fl, sc: pop(lt, 0.03, 0.25) });
        for (const [cx, cy, r] of [[330, BENCH - 20, 40], [760, BENCH - 22, 44], [470, BENCH - 10, 34], [620, BENCH - 8, 36]]) circle(cx, cy, r, '#F7F4EE');
        K.tag('BABY MICE', 540, 760, 540, 930, 50, pop(lt, mi - 0.03, 0.3));
        scr(() => K.pill('DUKE UNIVERSITY', 540, 170, 50, C.ink, C.white, pop(lt, du - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + mi, 'pop', { gain: 0.4 }); cue(st + du, 'pop', { gain: 0.45 }); cue(st + sc2, 'tock', { gain: 0.25 });
  }

  // ── 9 · "found brain cells wired to both jaw and tongue." (the mouse wiring map; rewatch detail) ──
  const MM = [540, 620, 420];
  {
    const st = at('found', 5), ce = Wx('cells', 5) - st, wi = Wx('wired', 5) - st, bo = Wx('both', 5) - st, ja = Wx('jaw', 5) - st, to = Wx('tongue.', 5) - st;
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.06, note: 'zoom into a baby mouse head (x-ray lens, face to the left; on screen at the cut): pink brain, ONE brain cell glows on "cells" (BRAIN CELL tag); on "wired" two yellow wires grow out of it; the jaw muscle lights + JAW tag on "jaw", the muscle at the ROOT of the tongue lights + TONGUE tag on "tongue" (rewatch: the tongue wire ends at the back end of the tongue). Tiny label: TRACED WITH A DISABLED RABIES VIRUS',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.btbMouseMap(MM[0], MM[1], MM[2], { cell: lt > ce - 0.03 ? 0.35 + 0.65 * pop(lt, ce - 0.03, 0.3) : 0.35, wire: eio(seg(lt, wi, bo + 0.3)), jaw: pop(lt, ja - 0.03, 0.3), tongue: pop(lt, to - 0.03, 0.3), t, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.3))) });
        scr(() => {
          K.tag('BRAIN CELL', 300, 170, P.cell[0] - 20, P.cell[1] - 20, 46, pop(lt, ce - 0.03, 0.3));
          K.tag('JAW', 950, 960, P.jaw[0] + 20, P.jaw[1] + 40, 46, pop(lt, ja - 0.03, 0.3));
          K.tag('TONGUE', 160, 960, P.tongue[0] - 30, P.tongue[1] + 20, 46, pop(lt, to - 0.03, 0.3));
          K.pill('TRACED IN BABY MICE', 540, 1158 - 26, 34, C.white, C.ink, pop(lt, 0.15, 0.25));
        });
      } });
    cue(st, 'whoosh'); cue(st + ce, 'pop', { gain: 0.4 }); cue(st + wi, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ja, 'pop', { gain: 0.4 }); cue(st + to, 'pop', { gain: 0.45 });
  }

  // ── 10 · ANSWER "Answer: back." (side x-ray: the tongue slides back; B gets the check) ──
  const ANS = Wx('back.', 6);
  {
    const st = at('answer:', 6), bk = ANS - st;
    add({ id: 'S10', at: st, cam: [540, 860], zoom: 0.04, note: 'ANSWER (72%): back to the side x-ray with the pills (on screen at the cut), tongue still neutral; on "back" the tongue slides back toward the throat, a yellow BACK arrow points right, B BACK gets the check and A dims',
      draw(lt, d, t) {
        K.xray(t);
        const b = eio(seg(lt, bk, bk + 0.35));
        const P = K.btbJaw(JW[0], JW[1], JW[2], { open: 0.4, back: b, hiTongue: blip(lt, bk, 0.6), t });
        K.btbArrow(P.root[0] + 40, P.tongue[1] - 235, 190, 0, pop(lt, bk, 0.3), C.yellow);
        scr(() => pills({ check: pop(lt, bk, 0.3), hb: blip(lt, bk, 0.4), dimA: eo(seg(lt, bk, bk + 0.25)) }));
      } });
    cue(st, 'whoosh'); cue(ANS, 'slam', { gain: 0.45 }); cue(ANS + 0.05, 'slide', { dur: 0.35, gain: 0.3 });
  }

  // ── 11 · "As your jaw shuts, muscles pull your tongue back." (the jaw closes and the back muscle pulls the tongue back) ──
  const CMT0 = at('as', 6) + 0.12, CMT1 = CMT0 + 1.6, FOL = CMT1 + 0.25;
  {
    const st = at('as', 6), ja = Wx('jaw', 6) - st, sh = Wx('shuts,', 6) - st, mu = Wx('muscles', 6) - st, pu = Wx('pull', 6) - st, bk = Wx('back.', 6, 1) - st;
    add({ id: 'S11', at: st, cam: [600, 820], zoom: 0.06, note: 'same side x-ray (on screen at the cut): jaw open, tongue forward-ish; yellow rim on the jaw on "jaw"; on "shuts" the jaw swings shut and the tongue slides BACK at the same time; the back muscle (tongue root → skull base) glows yellow + MUSCLES tag on "muscles"; on "pull" it tugs; yellow BACK arrow on "back". COMMENT A OR B pill (silent, ~1.45 s) then + FOLLOW pops in, bottom left',
      draw(lt, d, t) {
        K.xray(t);
        const c = eio(seg(lt, sh - 0.05, sh + 0.3)), tug = blip(lt, pu, 0.4);
        const P = K.btbJaw(JW[0], JW[1], JW[2], { open: lerp(0.75, 0, c), back: clamp(c * 0.9 + 0.1 * tug + 0.1 * seg(lt, pu, pu + 0.3)), pull: lt > mu - 0.03 ? 0.6 + 0.4 * tug : 0, hiJaw: blip(lt, ja, 0.6), clack: blip(lt, sh + 0.25, 0.4), t });
        K.btbArrow(P.root[0] + 40, P.tongue[1] - 235, 190, 0, pop(lt, bk - 0.03, 0.3), C.yellow);
        scr(() => {
          pills({ check: 1, dimA: 1 });
          K.tag('MUSCLES', 860, 1060, P.muscle[0] + 10, P.muscle[1] + 10, 46, pop(lt, mu - 0.03, 0.3));
          const cs = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2)));
          K.pill('COMMENT A OR B', 215, 420, 32, C.yellow, C.ink, cs);
          K.followPill(250, 1108, pop(t, FOL, 0.3), t, 48);
        });
      } });
    cue(st, 'whoosh'); cue(CMT0, 'pop', { gain: 0.3 }); cue(st + ja, 'pop', { gain: 0.3 }); cue(st + sh + 0.25, 'thud', { gain: 0.5 }); cue(st + sh, 'slide', { dur: 0.35, gain: 0.3 }); cue(st + mu, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + pu, 'zip', { gain: 0.3 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + bk, 'pop', { gain: 0.4 });
  }

  // ── 12 · "Bleeding won't stop? See a doctor." (calm beat: stopwatch, phone, doctor badge; no blood shown) ──
  {
    const st = at('bleeding', 7), wo = Wx("won't", 7) - st, sp = Wx('stop?', 7) - st, se = Wx('see', 7) - st, dc = Wx('doctor.', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.04, note: 'calm kitchen (on screen at the cut): the hero holding his jaw, worried (mouth closed, nothing shown); a stopwatch (top left) keeps running from "won\'t" and ticks on "stop"; on "see" a phone pops (top right), the doctor badge pops on "doctor". No blood, no wound',
      draw(lt, d, t) {
        K.srKitchen(t);
        K.man({ x: 540, y: 1000, s: 1.15, armL: { e: [230, -60], h: [92, -232] }, eyes: 'n', mouth: 'sad', brow: 0.6, sad: 0.8, look: 0 });
        K.srTable(1120);
        const ss = pop(lt, 0.03, 0.25);
        if (ss > 0) { ctx.save(); ctx.translate(210, 330); ctx.scale(ss, ss); ctx.translate(-210, -330); K.stopwatch(210, 330, 0.42, lerp(0, Math.PI * 1.6, seg(lt, wo, d)) + 0.25 * blip(lt, sp, 0.3)); ctx.restore(); }
        const ps = pop(lt, se - 0.03, 0.3);
        if (ps > 0) { ctx.save(); ctx.translate(870, 330); ctx.scale(ps, ps); ctx.translate(-870, -330); K.phone(870, 330, 0.34, '', Math.abs(Math.sin((lt - se) * 8)) * (lt > se ? 1 : 0), t); ctx.restore(); }
        K.doctorBadge(870, 640, 0.7, pop(lt, dc - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + wo, 'tock', { gain: 0.3 }); cue(st + sp, 'tock', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.35 }); cue(st + dc, 'pop', { gain: 0.45 });
  }

  // ── icy-sidewalk walk (world coords) ──
  const GROUND = 980, WS = 0.72;
  const walker = (x, tt, { slip = 0 } = {}) => {
    const step = 0.32 * Math.sin(tt * 7);
    const fy = GROUND + 20;
    ctx.save(); ctx.translate(x, fy); ctx.rotate(-0.45 * slip); ctx.translate(-x, -fy);
    K.man({ x, y: fy - 620 * WS, s: WS, step: slip > 0 ? 0.5 : step, arm: slip > 0 ? K.armPose(K.ARM.mouth, K.ARM.wave, eo(slip)) : K.ARM.mouth, armL: slip > 0 ? K.armPose(K.ARM.down, K.ARM.wave, eo(slip)) : K.ARM.down,
      holding: (hx, hy) => K.wpSandwich(hx + 30, hy - 10, 0.6, -0.15, 0.7), eyes: slip > 0.2 ? 'wide' : 'n', mouth: slip > 0.2 ? 'o' : 'chew', chew: Math.abs(Math.sin(tt * 9)), brow: slip > 0.2 ? 1 : 0.2 });
    ctx.restore();
  };

  // ── 13 · TEASE "Next Body File: broken bones." (cut on "Next") ──
  {
    const st = at('next', 8), bo = Wx('body', 8) - st, br = Wx('broken', 8) - st, bn = Wx('bones.', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 600], zoom: 0.04, note: 'tease (cut on "Next"): a snowy sidewalk, the hero walks toward an ice patch eating his sandwich (on screen at the cut); NEXT pill at lt 0.05, BODY FILES on "Body"; the broken-bone badge pops on "broken" and bounces on "bones"; the silent BITTEN THIS WEEK? pill appears at T.dur - 3 s',
      draw(lt, d, t) {
        K.btbIceStreet(t, { top: GROUND, iceX: 640, iceW: 460 });
        K.rnSnow(t + 20, { skip: SNOW_SKIP, y1: GROUND - 20 });
        walker(lerp(330, 520, lt / d), t);
        scr(() => {
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, pop(lt, bo - 0.03, 0.3));
          boneBadge(pop(lt, br - 0.03, 0.3), t, 0, blip(lt, bn, 0.4));
          ask(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + br, 'pop', { gain: 0.45 }); cue(st + bn, 'boing', { gain: 0.3 }); cue(T_ASK, 'pop', { gain: 0.3 });
  }

  // ── 14 · "First bridge?" (the slip on the ice; the badge's bone gets its red clot bridge) ──
  {
    const st = at('first', 8), bri = Wx('bridge?', 8) - st;
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.05, note: 'the slip (on screen at the cut): his foot hits the ice patch, he tips over with arms up and an O mouth, speed lines; on "bridge" a small red clot grows across the gap in the bone badge (flat, no wound)',
      draw(lt, d, t) {
        K.btbIceStreet(t, { top: GROUND, iceX: 640, iceW: 460 });
        K.rnSnow(t + 20, { skip: SNOW_SKIP, y1: GROUND - 20 });
        const sl = eo(seg(lt, 0, 0.45));
        walker(lerp(560, 640, sl), t, { slip: 0.15 + 0.85 * sl });
        ctx.save(); ctx.translate(1080, 0); ctx.scale(-1, 1); K.speedLines(500, 420, 0.8 * sl); ctx.restore();
        scr(() => {
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, 1);
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, 1);
          boneBadge(1, t, eob(seg(lt, bri, bri + 0.3)), blip(lt, bri, 0.4));
          ask(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.4 }); cue(st + bri, 'pop', { gain: 0.4 });
  }

  // ── 15 · LOOP "A blood clot." → mid-slip close-up, he lands and bites his tongue = frame 1, + end card ──
  {
    const st = at('a', 8), bl = Wx('blood', 8) - st, cl = Wx('clot.', 8) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook close-up on clock t - T_LAST (punch cancelled, zoom 0): mid-slip wobble with wide eyes, lands at T_LAST - 0.7 s and the teeth snap on his tongue → the last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + bone badge (top right; the clot pulses on "clot"), silent BITTEN THIS WEEK? pill (bottom, over the shirt)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => {
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, 1);
          K.followPill(EC.follow[0], EC.follow[1], pop(lt, 0.15), t, 40);
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, 1);
          boneBadge(1, t, 1 + 0.25 * blip(lt, cl, 0.5), blip(lt, bl, 0.4));
          ask(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + bl, 'pop', { gain: 0.3 }); cue(st + cl, 'boing', { gain: 0.3 }); cue(T_LAST + SNAP, 'slam', { gain: 0.45 }); cue(T_LAST + SNAP + 0.03, 'zip', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
