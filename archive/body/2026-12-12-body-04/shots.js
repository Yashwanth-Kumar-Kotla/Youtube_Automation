// WHAT HAPPENS IF YOU GO OUTSIDE WITH WET HAIR IN THE COLD?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the wet-haired hero has just stepped out of his front door into falling snow,
// shivering, arms hugging, drips falling from his soaked hair and one fat drip sliding down his neck, frosty breath; an x-ray
// window on his nose shows two red vessels with white-cell guards and a tiny napping virus tagged ALREADY HERE (rewatch).
// Scene clock: the last shot draws the hook with t - T_LAST, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S02): A MAKE A COLD / B WAKE ONE UP pills on "make" / "wake". Lab (S03-S04): Cardiff sign + FAMILY PRACTICE 2005
// label (rewatch), feet into cold-water bowls, then the empty-bowl row (90 | 90). Re-hook (S07): hard cut to a sky-blue
// calendar, crash zoom. Answer (S11): check on B on "wake", COMMENT A OR B pill (S11 → S12). Tease (S15, from "Next"): a cute
// gas buddy held in a corked jar. Loop (S16, from "Some"): the frame-1 picture + end card.
// words.json fixed by hand (Whisper glitches, checked on the waveform; original in data/words.orig.json): Does 2.60-2.70
// (was zero-length 2.72), Cardiff 5.48-5.78 + scientists 5.80 (Cardiff was zero-length 5.74), But 13.38, within 14.78,
// Answer 23.26-23.58 + wake 23.62-23.88 (Answer was zero-length 23.60), The (line 8) 24.32, Next 28.76, hold 29.82-29.98
// (was zero-length 29.96).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle } from './core/lib.js';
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

  // ── the hook set: doorstep, wet-haired hero, nose window (frame 1 + loop) ──
  const HOOK_CAM = [560, 640];
  const HERO = { x: 600, y: 1090, s: 1.55 };
  const LENS = [180, 600], LR = 100;
  const SKIP = [[LENS[0] - LR - 20, LENS[1] - LR - 20, LENS[0] + LR + 20, LENS[1] + LR + 70], [700, 50, 1040, 500]];
  const hookScene = (t0, { ring = 0, puff = 0, shiver = 1, lensRing = 0, tagSc = 1 } = {}) => {
    const t = t0 + 40;   // scene clock offset: the loop shot passes t - T_LAST (negative), periodic parts need t > 0
    K.whDoorstep({});
    const p = K.whWetHero({ ...HERO, t, shiver, eyes: 'n', mouth: 'wavy', brow: 0.5 });
    K.rnFog(p.mouth[0] + 20, p.mouth[1] + 6, 1.1 + 0.4 * puff, t, { ang: -0.22, len: 320 + 80 * puff, a: 1 });
    K.shakeLines(HERO.x, HERO.y - 170 * HERO.s, 175 * HERO.s, 60 * HERO.s, t, 0.8 * shiver, 12);
    K.rnSnow(t, { n: 40, skip: SKIP, y1: 1180 });
    // nose window + pointer
    ctx.save(); line([[p.nose[0] - 4, p.nose[1] + 2], [LENS[0] + LR + 10, LENS[1] + 10]], C.ink, 9); ctx.restore();
    circle(p.nose[0] + 6, p.nose[1] - 4, 14, C.ink); circle(p.nose[0] + 6, p.nose[1] - 4, 8, C.cyan);
    K.whNoseWindow(LENS[0], LENS[1], LR, { t });
    K.hiRing(LENS[0], LENS[1], LR + 30, LR + 30, lensRing);
    K.pill('ALREADY HERE', LENS[0], LENS[1] + LR + 46, 26, C.ink, C.white, tagSc);
    K.hiRing(p.head[0], p.head[1] - 40 * HERO.s, 190 * HERO.s, 130 * HERO.s, ring);
    return p;
  };

  // ── 1 · HOOK "What happens if you go out with wet hair?" ──
  {
    const ou = Wx('out', 0), we = Wx('wet', 0), ha = Wx('hair?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: wet-haired hero just out of his front door into falling snow, shivering, arms hugging, hair drips + one drip sliding down his neck, frosty breath; x-ray nose window (red vessels, white-cell guards, napping virus, ALREADY HERE tag = rewatch), all from frame 0; breath puffs bigger on "out"; yellow ring round the wet hair on "hair"',
      draw(lt, d, t) {
        hookScene(t, { puff: blip(lt, ou, 0.6), ring: blip(lt, ha, 0.7) + 0.5 * blip(lt, we, 0.3) });
      } });
    cue(0.0, 'plop', { gain: 0.25 }); cue(ou, 'whoosh', { gain: 0.2 }); cue(ha, 'pop', { gain: 0.5 });
  }

  // option pills (guess + answer)
  const pills = (PA, PB, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'MAKE A COLD', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'WAKE ONE UP', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2 · GUESS "Does the chill make a cold, or wake one up? Guess." ──
  {
    const st = at('does', 1), ch = Wx('chill', 1) - st, ma = Wx('make', 1) - st, wa = Wx('wake', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.22, ZC = [600, 520];
    add({ id: 'S02', at: st, cam: [600, 620], zoom: 0.04, note: 'guess: same doorstep, closer on the shivering hero (on screen at the cut); a gust of snow + bigger shiver on "chill"; A MAKE A COLD pill pops on "make", B WAKE ONE UP on "wake" (small, lower right, over his chest); both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(ZC[0], ZC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        K.whDoorstep({});
        const p = K.whWetHero({ ...HERO, t, shiver: 1 + blip(lt, ch, 0.6), eyes: lt > ch && lt < ch + 0.6 ? 'wide' : 'n', mouth: 'wavy', brow: 0.5 });
        K.rnFog(p.mouth[0] + 20, p.mouth[1] + 6, 1.1, t, { ang: -0.22, len: 320, a: 1 });
        K.shakeLines(HERO.x, HERO.y - 170 * HERO.s, 175 * HERO.s, 60 * HERO.s, t, 0.8 + 0.2 * blip(lt, ch, 0.6), 12);
        ctx.restore();
        K.rnSnow(t, { n: 34, y1: 1180, gust: 120 * blip(lt, ch - 0.1, 0.9) });
        const bo = blip(lt, gu, 0.3);
        pills([560, 960], [560, 1090], 46, { a: pop(lt, ma), b: pop(lt, wa), ha: blip(lt, ma, 0.4) + bo, hb: blip(lt, wa, 0.4) + bo });
        K.pill('?', 940, 300, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ma, 'pop', { gain: 0.7 }); cue(st + wa, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── the lab (Cardiff): wall, sign, bench, floor ──
  const FLOOR = 900;
  const lab = (floor = FLOOR, { sign = 1, ring = 0, label = 1, labelY = 975 } = {}) => {
    plain('#EEF3F2');
    ctx.fillStyle = '#DCE6E4'; for (let x = -300; x < W + 300; x += 120) ctx.fillRect(x, -300, 6, floor + 300);
    ctx.fillStyle = C.floor; ctx.fillRect(-300, floor, W + 600, H + 300); ctx.fillStyle = '#D6CDB9'; ctx.fillRect(-300, floor, W + 600, 12);
    if (sign > 0) {
      ctx.save(); ctx.translate(540, 150); ctx.scale(sign, sign);
      rr(-230, -62, 460, 124, 22); ctx.fillStyle = C.ink; ctx.fill(); rr(-220, -52, 440, 104, 16); ctx.fillStyle = C.white; ctx.fill();
      ctx.font = '900 64px Inter'; ctx.letterSpacing = '6px'; ctx.fillStyle = C.ink; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('CARDIFF', 0, 4); ctx.letterSpacing = '0px';
      ctx.restore();
      if (ring > 0) K.hiRing(540, 150, 270, 95, ring);
    }
    if (label > 0) K.pill('FAMILY PRACTICE 2005', 540, labelY, 24, C.white, C.ink, label);
  };
  const bench = (seat, x0 = -300, x1 = W + 300, s = 1) => {
    rr(x0, seat - 30 * s, x1 - x0, 40 * s, 10); ctx.fillStyle = K.WH_BENCH || '#A87A48'; ctx.fill();
    rr(x0, seat - 30 * s, x1 - x0, 26 * s, 10); ctx.fillStyle = '#C8955E'; ctx.fill();
  };
  const COLS = [C.shirt, C.pink, C.leaf];
  const COLS2 = ['#E0A040', '#8A6FD0', C.shirt];

  // ── 3a · "Cardiff scientists put ninety people's bare feet" ──
  {
    const st = at('cardiff', 2), ca = Wx('cardiff', 2) - st, sc = Wx('scientists', 2) - st, ni = Wx('ninety', 2) - st, ba = Wx('bare', 2) - st, fe = Wx('feet', 2) - st;
    const SEAT = 560, SS = 0.82, XS = [200, 540, 880];
    add({ id: 'S03', at: st, cam: [540, 560], zoom: 0.05, note: 'lab, on screen at the cut: CARDIFF sign (yellow ring on "Cardiff") + small FAMILY PRACTICE 2005 label (rewatch), a bench with 3 volunteers, trousers rolled up, bare feet hovering above bowls of cold water; 90 PEOPLE pill on "ninety"; the feet wiggle on "bare", lower toward the water on "feet"',
      draw(lt, d, t) {
        lab(FLOOR, { ring: blip(lt, ca, 0.6) });
        bench(SEAT);
        const dip = 0.15 * eo(seg(lt, fe, fe + 0.6));
        XS.forEach((x, i) => K.whSitter(x, SEAT, SS, { col: COLS[i], dip, water: 1, t: t + i, wiggle: blip(lt, ba, 0.6) + 0.3, mouth: 'smile' }));
        K.pill('90 PEOPLE', 540, 1060, 52, C.ink, C.white, pop(lt, ni) * (1 + 0.08 * blip(lt, fe, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.4 }); cue(st + ni, 'pop', { gain: 0.6 }); cue(st + ba, 'boing', { gain: 0.25 });
  }

  // ── 3b · "in cold water." (macro: one pair of feet dunks into the icy bowl) ──
  {
    const st = at('in', 2), co = Wx('cold', 2) - st, wa = Wx('water.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.07, note: 'macro, on screen at the cut: one volunteer\'s bare feet just above a big bowl of ice-blue water with floating ice; the feet plunge in on "cold" (ripple rings, splash drops, snowflakes rise, shiver lines), the volunteer\'s face goes wide-eyed + wavy mouth on "water"',
      draw(lt, d, t) {
        lab(1250, { sign: 0, label: 0 });
        bench(330, -300, W + 300, 2);
        const dip = 0.15 + 0.85 * eo(seg(lt, co - 0.05, co + 0.2));
        const cold = lt > co;
        K.whSitter(540, 360, 2.0, { col: COLS[1], dip, water: 1, t, shiver: cold ? 1 : 0, eyes: lt > wa ? 'wide' : 'n', mouth: lt > wa ? 'wavy' : 'smile' });
        const sp = seg(lt, co + 0.1, co + 0.6);
        if (sp > 0 && sp < 1) for (let k = 0; k < 6; k++) { const a = -Math.PI / 2 + (k - 2.5) * 0.35; K.drop(540 + Math.cos(a) * 240 * sp, 984 + Math.sin(a) * 200 * sp + 300 * sp * sp, 0.45, 0, 1 - sp); }
        if (cold) for (let k = 0; k < 4; k++) { const u = ((lt - co) * 0.8 + k / 4) % 1; ctx.save(); ctx.globalAlpha = Math.sin(Math.PI * u); K.snowflake(300 + k * 160, 900 - u * 260, 30, C.white, 9, t + k); ctx.restore(); }
        K.shakeLines(540, 860, 300, 70, t, cold ? 0.9 : 0, 12);
      } });
    cue(st, 'whoosh'); cue(st + co + 0.08, 'plop', { gain: 0.7 }); cue(st + co + 0.1, 'bubbles', { dur: 0.6, gain: 0.3 }); cue(st + wa, 'boing', { gain: 0.3 });
  }

  // two rows (chilled on top, empty bowls below)
  const ROWA = 330, ROWB = 790, XR = [180, 430, 680];
  const rows = (t, { aSc = 0.5, bSc = 0.66, bRing = 0, sniffA = 0, tissue = null } = {}) => {
    bench(ROWA, -300, 830, 0.7); bench(ROWB, -300, 830, 0.8);
    XR.forEach((x, i) => K.whSitter(x, ROWA, aSc, { col: COLS[i], water: 1, shiver: 1, t: t + i, sniff: sniffA }));
    XR.forEach((x, i) => K.whSitter(x, ROWB, bSc, { col: COLS2[i], water: 0, t: t + i * 1.3 }));
  };

  // ── 4 · "Ninety more got an empty bowl." ──
  {
    const st = at('ninety', 3), mo = Wx('more', 3) - st, em = Wx('empty', 3) - st, bo = Wx('bowl.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 620], zoom: 0.05, note: 'lab split in two rows, both on screen at the cut: top row shivering with feet in cold water, bottom row (new volunteers) feet in EMPTY bowls; right column: 90 pill per row (top from the cut, bottom pops on "more" with a bounce = the 90 | 90 split); yellow ring on the middle empty bowl on "empty"; EMPTY BOWL pill on "bowl"',
      draw(lt, d, t) {
        lab(1180, { sign: 0, label: 0 });
        rows(t);
        line([[60, 532], [1020, 532]], C.gumEdge, 8);
        K.pill('90', 920, 300, 64, C.sky, C.ink, pop(lt, 0.03, 0.25));
        K.snowflake(920, 190, 34, C.ink, 9, 0.2 * t);
        K.pill('90', 920, 760, 64, C.white, C.ink, pop(lt, 0.05, 0.25) * (1 + 0.12 * blip(lt, mo, 0.35)));
        K.hiRing(430, ROWB + 312 * 0.66 + 20, 120, 50, blip(lt, em, 0.9) + (lt > em + 0.45 ? 1 : 0));
        K.pill('EMPTY BOWL', 430, 1110, 44, C.ink, C.white, pop(lt, bo));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + mo, 'pop', { gain: 0.6 }); cue(st + em, 'pop', { gain: 0.4 }); cue(st + bo, 'thud', { gain: 0.4 });
  }

  // ── 5 · RELATABLE "Ever felt that icy drip down your neck?" ──
  {
    const st = at('ever', 4), ic = Wx('icy', 4) - st, dr = Wx('drip', 4) - st, ne = Wx('neck?', 4) - st;
    const MH = { x: 420, y: 1500, s: 3.0 };
    add({ id: 'S06', at: st, cam: [560, 700], zoom: 0.08, note: 'relatable macro: extreme close-up of the hero\'s wet hair, jaw and neck in the snow (on screen at the cut), a fat drip leaves the hair tip and slides down the side of his neck (timed: jaw on "drip", collar on "neck"); his shoulders jerk up + eyes wide + shock lines on "icy"; yellow ring round the drip on "neck"',
      draw(lt, d, t) {
        K.rnWinterBg(900, 1);
        const jolt = blip(lt, ic, 0.5);
        const u = eio(seg(lt, 0.15, ne + 0.2));
        const p = K.whWetHero({ ...MH, y: MH.y - 40 * jolt, t, drip: u, drips: 0.6, shiver: 0.4 + jolt, eyes: lt > ic ? 'wide' : 'n', mouth: lt > ic ? 'o' : 'wavy', brow: lt > ic ? 1 : 0.4, look: 1 });
        K.shockLines(MH.x, MH.y - 40 * jolt - 500 * MH.s / 1.3, 200, clamp((lt - ic) * 4) * (1 - seg(lt, ic + 0.8, ic + 1.1)));
        K.rnSnow(t, { n: 26, y1: 1180, s: 1.3 });
        K.hiRing(p.drip[0], p.drip[1], 80, 80, blip(lt, ne, 0.8));
      } });
    cue(st, 'whoosh'); cue(st + ic, 'boing', { gain: 0.45 }); cue(st + dr, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ne, 'pop', { gain: 0.5 });
  }

  // ── 6a · RE-HOOK "But here's the twist:" ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, tw = Wx('twist:', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 600], zoom: 0.22, note: 'RE-HOOK: hard cut to a sky-blue screen, a big calendar (DAY 1) slams in at the cut (on screen from lt 0), camera crashes in; it wobbles on "here\'s"; yellow burst + the page starts flipping on "twist"',
      draw(lt, d, t) {
        plain(C.sky);
        for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6 + lt * 0.3; ctx.save(); ctx.globalAlpha = 0.35; line([[540 + Math.cos(a) * 380, 600 + Math.sin(a) * 380], [540 + Math.cos(a) * 900, 600 + Math.sin(a) * 900]], C.white, 40); ctx.restore(); }
        const sl = eob(seg(lt, 0, 0.22)), wob = 0.06 * blip(lt, he, 0.4) * Math.sin(lt * 30);
        const fl = seg(lt, tw, tw + 0.5), day = 1 + Math.floor(fl * 2);
        K.calendar(540, 620, lerp(1.4, 0.95, sl), String(day), 'DAY', wob);
        K.burst(540, 620, 5, blip(lt, tw, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + 0.06, 'thud', { gain: 0.6 }); cue(st + tw, 'slam', { gain: 0.5 }); cue(st + tw + 0.1, 'tock', { gain: 0.35 });
  }

  // groups (S08 + S09): chilled (left) vs empty bowl (right), 3 small sitters each, tissue piles above
  const GSEAT = 830, GS = 0.44, GXA = [130, 270, 410], GXB = [670, 810, 950];
  const groups = (t, { ringA = 0, sniffA = 0, pileA = 0, pileB = 0, lab2 = 1, s = GS, seat = GSEAT, xa = GXA, xb = GXB, pillY = 1080 } = {}) => {
    bench(seat, 40, 500, 0.6); bench(seat, 580, 1040, 0.6);
    xa.forEach((x, i) => K.whSitter(x, seat, s, { col: COLS[i], water: 1, shiver: 0.6, t: t + i, sniff: sniffA }));
    xb.forEach((x, i) => K.whSitter(x, seat, s, { col: COLS2[i], water: 0, t: t + i * 1.3 }));
    const topY = seat - 380 * s;
    K.whTissuePile(xa[1], topY - 10, 1, pileA);
    K.whTissuePile(xb[1], topY - 10, 1, pileB);
    K.pill('CHILLED', (xa[0] + xa[2]) / 2, pillY, 44, C.sky, C.ink, lab2);
    K.pill('EMPTY BOWL', (xb[0] + xb[2]) / 2, pillY, 44, C.white, C.ink, lab2);
    K.hiRing((xa[0] + xa[2]) / 2, seat - 30, 240, 200, ringA);
  };

  // ── 6b · "within five days, the chilled group reported more colds." ──
  {
    const st = at('within', 5), fi = Wx('five', 5) - st, da = Wx('days,', 5) - st, ch = Wx('chilled', 5) - st, re = Wx('reported', 5) - st, mo = Wx('more', 5) - st, co = Wx('colds.', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'small calendar top centre flipping DAY 2 → 5 (lands on "five", reads 5 DAYS on "days"); the two groups below on screen at the cut (CHILLED = feet in water, EMPTY BOWL), labels from the cut; yellow ring round the chilled group on "chilled"; red noses + tissues pile up over the chilled group from "reported" (one tissue lands on the empty-bowl side on "colds"); no numbers yet',
      draw(lt, d, t) {
        lab(1180, { sign: 0, label: 0 });
        const fl = seg(lt, 0, fi), day = lt > fi ? 5 : 2 + Math.floor(fl * 3);
        K.calendar(540, 300, 0.36 * (1 + 0.1 * blip(lt, fi, 0.3)), String(day), lt > da ? 'DAYS' : 'DAY', 0);
        const pA = 3.2 * eo(seg(lt, re, co + 0.4)), pB = 1 * eo(seg(lt, co, co + 0.3));
        groups(t, { ringA: blip(lt, ch, 0.9), sniffA: seg(lt, re, re + 0.3), pileA: pA, pileB: pB });
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'tock', { gain: 0.3 }); cue(st + fi, 'tock', { gain: 0.5 }); cue(st + ch, 'pop', { gain: 0.4 }); cue(st + re, 'pop', { gain: 0.4 }); cue(st + mo, 'pop', { gain: 0.4 }); cue(st + co, 'pop', { gain: 0.5 });
  }

  // ── 7 · "Thirteen of them, versus five." ──
  {
    const st = at('thirteen', 6), th = Wx('thirteen', 6) - st, ve = Wx('versus', 6) - st, fi = Wx('five.', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 600], zoom: 0.05, note: 'same two groups + tissue piles (on screen at the cut); stat card 13 / OF 90 pops over the chilled pile on "Thirteen" (counts up), the empty-bowl card 5 / OF 90 pops on "five"; a yellow "VS" pill between on "versus"',
      draw(lt, d, t) {
        lab(1180, { sign: 0, label: 0 });
        groups(t, { sniffA: 1, pileA: 3.2, pileB: 1 });
        const nA = Math.round(13 * eo(seg(lt, th, th + 0.45))), nB = Math.round(5 * eo(seg(lt, fi, fi + 0.3)));
        K.rnStatCard(270, 280, 1.15, String(Math.max(1, nA)), 'OF 90', pop(lt, th - 0.02, 0.3));
        K.rnStatCard(810, 280, 1.15, String(Math.max(1, nB)), 'OF 90', pop(lt, fi - 0.02, 0.3));
        K.pill('VS', 540, 280, 54, C.yellow, C.ink, pop(lt, ve));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.7 }); cue(st + th + 0.05, 'tock', { gain: 0.3 }); cue(st + ve, 'pop', { gain: 0.4 }); cue(st + fi, 'pop', { gain: 0.7 });
  }

  // ── 8 · "Yet the NHS says colds only come from viruses." ──
  {
    const st = at('yet', 7), nh = Wx('nhs', 7) - st, co = Wx('colds', 7) - st, vi = Wx('viruses.', 7) - st;
    const HX = 420, HY = 560, HS = 0.9;
    const VIR = [[820, 560, 0.0], [930, 760, 1.3], [760, 860, 2.1], [960, 420, 3.0]];
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.05, note: 'x-ray film: x-ray profile of a head with the nasal cavity (on screen at the cut), green cold viruses floating in the air in front of the nose from lt 0.03; NHS pill pops on "NHS"; the viruses drift toward the nostril and bounce on "viruses" + COLDS = VIRUSES pill',
      draw(lt, d, t) {
        K.xray(t);
        K.rnNoseXray(HX, HY, HS, { t, flow: -1 });
        const nos = [HX + 300 * HS, HY + 118 * HS];
        VIR.forEach(([vx, vy, ph], i) => {
          const u = 0.25 * eio(seg(lt, co - 0.2, d));
          K.virus(lerp(vx, nos[0] + 40, u), lerp(vy, nos[1], u) + Math.sin(t * 2 + ph) * 12, 0.42 * (1 + 0.15 * blip(lt, vi + i * 0.05, 0.35)), { t: t + ph, sc: pop(lt, 0.03 + i * 0.03, 0.25) });
        });
        K.pill('NHS', 540, 190, 70, C.shirt, C.white, pop(lt, nh));
        K.pill('COLDS = VIRUSES', 540, 1100, 50, C.white, C.ink, pop(lt, vi));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + nh, 'pop', { gain: 0.6 }); cue(st + vi, 'pop', { gain: 0.6 }); cue(st + vi + 0.05, 'boing', { gain: 0.25 });
  }

  // ── 9a · ANSWER "Answer: wake." ──
  const CMT = [540, 140];
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, sc);
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, wa = Wx('wake.', 8) - st;
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.04, note: 'ANSWER: the x-ray nose window (big, the virus napping) + both A/B pills on screen at the cut; COMMENT A OR B pill pops on "Answer" (never voiced, full size into S12 until ~25.0 s); pill A dims, pill B gets the green check on "wake"',
      draw(lt, d, t) {
        plain();
        K.whNoseWindow(540, 520, 250, { t });
        pills([540, 925], [540, 1060], 52, { check: pop(lt, wa, 0.3), dimA: eo(seg(lt, wa, wa + 0.3)), hb: blip(lt, wa, 0.4) });
        comment(pop(lt, an + 0.05, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.45 }); cue(st + an + 0.05, 'pop', { gain: 0.4 }); cue(st + wa, 'pop', { gain: 0.7 }); cue(st + wa + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 9b · "The chill may rouse a hidden virus." ──
  {
    const st = at('the', 8), ch = Wx('chill', 8) - st, ro = Wx('rouse', 8) - st, hi = Wx('hidden', 8) - st, vi = Wx('virus.', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 620], zoom: 0.08, note: 'zoom into the x-ray nose window (big, centre, on screen at the cut): ALREADY HERE tag on the napping virus from the cut; snowflakes drift in + the red vessels squeeze narrow and the white-cell guards thin out on "chill"; the virus wakes (eyes open, wiggle) on "rouse"; yellow ring on it on "hidden"; it pops out copies on "virus"; COMMENT A OR B pill carried over from S11 for the first ~0.7 s',
      draw(lt, d, t) {
        plain();
        const sq = eo(seg(lt, ch, ch + 0.5));
        const vp = K.whNoseWindow(540, 640, 380, { t, squeeze: sq, chill: seg(lt, ch - 0.1, ch + 0.3), wake: seg(lt, ro, ro + 0.15), multiply: seg(lt, vi, vi + 0.5) });
        K.hiRing(vp[0], vp[1], 90, 90, blip(lt, hi, 0.7));
        K.tag('ALREADY HERE', 300, 1110, vp[0] - 30, vp[1] + 70, 40, pop(lt, 0.03, 0.25) * (1 - seg(lt, vi, vi + 0.2)));
        if (lt < 0.72) comment(1);
      } });
    cue(st, 'whoosh'); cue(st + ch, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + ro, 'boing', { gain: 0.45 }); cue(st + hi, 'pop', { gain: 0.4 }); cue(st + vi, 'pop', { gain: 0.6 }); cue(st + vi + 0.1, 'pop', { gain: 0.5 });
  }

  // ── 10 · SHARE "Send this to whoever nags about wet hair." ──
  {
    const st = at('send', 9), se = Wx('send', 9) - st, wh = Wx('whoever', 9) - st, na = Wx('nags', 9) - st, we = Wx('wet', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 560], zoom: 0.05, note: 'share: the wet-haired hero (left, snowy yard behind, smirking at the camera) holds up a big chat phone on the right (both on screen at the cut) to a contact named WET HAIR POLICE (stern avatar in a cap); the video card slides up into the chat on "Send"; SENT tag on "whoever"; yellow ring round the contact name on "nags"; + FOLLOW pill pops on "wet"',
      draw(lt, d, t) {
        K.rnWinterBg(1000, 1);
        const HS = 1.4, hx = 350, hy = 1160, PX = 760, PY = 680;
        K.whWetHero({ x: hx, y: hy, s: HS, t, shiver: 0.3, eyes: 'n', look: 1, mouth: 'smirk', brow: 0.6, smirk: true, armL: K.ARM.down, arm: { e: [250, -10], h: [(PX - 165 - hx) / HS, (PY + 280 - hy) / HS] } });
        K.rnSnow(t, { n: 24, y1: 1180, skip: [[560, 320, 960, 1040]] });
        K.whChatPhone(PX, PY, 0.7, { slide: seg(lt, se, se + 0.35), sent: seg(lt, wh, wh + 0.3), ring: blip(lt, na, 0.8), t });
        circle(PX - 180, PY + 272, 36, C.skinShade); circle(PX - 183, PY + 268, 32, C.skin);
        K.followPill(540, 130, pop(lt, we, 0.3), t, 42);
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.6 }); cue(st + na, 'pop', { gain: 0.4 }); cue(st + we, 'pop', { gain: 0.5 });
  }

  // ── 11a · TEASE "Next Body File: hold in a fart." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, ho = Wx('hold', 10) - st, fa = Wx('fart.', 10) - st;
    add({ id: 'S14', at: st, cam: [540, 620], zoom: 0.06, note: 'tease (cut on "Next"): soft yellow screen, a corked glass jar with a cute pale-green gas buddy inside (on screen at the cut, cork hovering), yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; the cork presses down + the buddy squeezes its eyes shut on "hold"; jar wobbles + little shake marks on "fart"',
      draw(lt, d, t) {
        plain('#FFF1B8');
        const sq = eo(seg(lt, ho, ho + 0.25));
        const wob = 0.05 * blip(lt, fa, 0.6) * Math.sin(lt * 34);
        ctx.save(); ctx.translate(540, 700); ctx.rotate(wob); ctx.translate(-540, -700);
        K.whGasJar(540, 700, 1.25, { lid: sq, squeeze: 0.2 + 0.8 * sq, t });
        ctx.restore();
        K.shakeLines(540, 700, 250, 140, t, blip(lt, fa, 0.8), 12);
        K.pill('NEXT', 540, 160, 70, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(540, 1080, pop(lt, bo), 46);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + ho, 'thud', { gain: 0.5 }); cue(st + fa, 'boing', { gain: 0.4 });
  }

  // ── 11b · LOOP "Some leaves on your breath." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('some', 10), le = Wx('leaves', 10) - st, br = Wx('breath.', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 doorstep picture (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); the frosty breath puffs bigger on "breath"; end card from ~0.1 s top right over the sky: BODY FILES + FOLLOW, fart-jar badge + NEXT below',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { puff: blip(lt, br, 0.7) });
        badge(845, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(855, 180, pop(lt, 0.3), t, 36);
        K.whFartBadge(890, 330, 0.56, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 890, 450, 36, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + br, 'whoosh', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
