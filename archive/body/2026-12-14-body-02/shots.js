// WHAT HAPPENS IF YOU DON'T POP A PIMPLE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero's reflection in the bathroom mirror, face close, one red swollen pimple with
// a white tip on his chin, hands out of shot; a small x-ray lens (top right) cuts through the pimple: a plugged pore, oil
// drops at the bottom of a pale pocket with faint tiny round cells in it (the rewatch detail). The loop shot draws the same
// scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// FAMILY-SAFE: no squeezing, no fingers on the face (the "squeeze" is abstract red pressure arrows on the cross-section,
// the fingers are a separate hand icon), cartoon cells only, no how-to, no products.
// words.json fixed by hand (Whisper zero-length word; original in data/words.orig.json): L9 "the" 30.02-30.16 (was 30.16-30.16).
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
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame
  // draw fn() in screen pixels (cancels main.js's punch-in + push for this shot): labels near the frame edges
  const flat = (sh, lt, d, fn) => {
    const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + (sh.zoom ?? 0.06) * eio(clamp(lt / d)));
    const [cx, cy] = sh.cam;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(1 / k, 1 / k); ctx.translate(-cx, -cy); fn(); ctx.restore();
  };

  // ── the hook set: bathroom mirror reflection, chin pimple, x-ray lens ──
  const HOOK_CAM = [540, 640];
  const MIR = [70, 130, 1010, 1120];
  const FX = 470, FY = 610, FS = 2.6;
  const LENS = [840, 330], LR = 150;
  const LENS_STATE = { swell: 1, red: 0.55, tip: 1, cells: 0.55, plug: 1, oil: 1 };
  const hookScene = (t0, { frame = true, lens = 1, eyes = 'n', brow = 0.15, mouth = 'flat', pimple = 1, red = 1, tip = 1, look = 0 } = {}) => {
    const t = t0 + 40;
    K.thTiles();
    if (frame) { ctx.save(); rr(MIR[0], MIR[1], MIR[2] - MIR[0], MIR[3] - MIR[1], 30); ctx.clip(); K.ppMirrorGlass(MIR[0], MIR[1], MIR[2], MIR[3]); }
    else K.ppMirrorGlass(-300, -300, W + 300, H + 300);
    const f = K.ppFace(FX, FY, FS, { eyes, brow, mouth, look, pimple, red, tip });
    if (frame) { ctx.restore(); K.thMirrorFrame(MIR[0], MIR[1], MIR[2], MIR[3]); }
    if (lens > 0) {
      const [px, py] = f.pim, dx = px - LENS[0], dy = py - LENS[1], dl = Math.hypot(dx, dy);
      const sx = LENS[0] + dx / dl * (LR + 20), sy = LENS[1] + dy / dl * (LR + 20);
      ctx.save(); ctx.globalAlpha = clamp(lens);
      line([[sx, sy], [px + dx / dl * -(f.pr + 14), py + dy / dl * -(f.pr + 14)]], C.ink, 9);
      ctx.restore();
      K.ppPore(LENS[0], LENS[1], 700, 700, { round: true, sc: LR / 350 * lens, surf: -40, vy: 300, t, ...LENS_STATE });
    }
    return f;
  };

  // ── 1 · HOOK "What happens if you don't pop a pimple?" ──
  {
    const po = Wx('pop', 0), pi = Wx('pimple?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: the hero\'s reflection in the bathroom mirror, face close, a red swollen chin pimple with a white tip, no hands in shot; x-ray lens top right already cuts through it (plugged pore, oil drops + a pale pocket with faint tiny round cells = rewatch); on "pimple" his eyes widen + brows up, yellow ring on the pimple',
      draw(lt, d, t) {
        const wide = lt > pi - 0.05;
        const f = hookScene(t, { eyes: wide ? 'wide' : 'n', brow: wide ? 0.85 : 0.15, mouth: 'flat' });
        K.hiRing(f.pim[0], f.pim[1], f.pr * 2.4, f.pr * 2.1, blip(lt, pi, 0.7));
      } });
    cue(po, 'pop', { gain: 0.25 }); cue(pi, 'boing', { gain: 0.3 });
  }

  // close-up framing on the pimple (lines 2 + guess): mirror glass full bleed, no frame, no lens
  const CZ = 1.9, CP = [540, 640];
  const closeScene = (t, o = {}) => {
    const pim = [FX + K.PP_PIM[0] * FS, FY + K.PP_PIM[1] * FS];
    ctx.save(); ctx.translate(CP[0], CP[1]); ctx.scale(CZ, CZ); ctx.translate(-pim[0], -pim[1]);
    hookScene(t, { frame: false, lens: 0, ...o });
    ctx.restore();
    return { x: CP[0], y: CP[1], r: 13 * FS * CZ };
  };

  // ── 2 · "That white tip on top:" ──
  {
    const st = at('that', 1), ti = Wx('tip', 1) - st, to = Wx('top:', 1) - st;
    add({ id: 'S02', at: st, cam: CP, zoom: 0.06, note: 'close-up on the chin pimple in the mirror (on screen at the cut, eyes still wide above); yellow ring round the white tip on "tip"; a small ink arrow drops onto the tip on "top"',
      draw(lt, d, t) {
        const p = closeScene(t, { eyes: 'wide', brow: 0.7, mouth: 'flat' });
        K.hiRing(p.x + 2, p.y - p.r * 0.18, p.r * 0.75, p.r * 0.7, blip(lt, ti, 0.9));
        const a = pop(lt, to, 0.25);
        if (a > 0) K.flowArrow(p.x + 2, p.y - p.r - 120 - 30 * (1 - a), 150, Math.PI / 2, clamp(a), C.white, 26, C.ink);
      } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + to, 'thud', { gain: 0.3 });
  }

  // option pills (guess + answer) with their little icons
  const OPTA = 'TRAPPED OIL', OPTB = 'DEAD IMMUNE CELLS';
  const pills = (PA, PB, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, icons = true } = {}) => {
    const wa = K.abPill('A', OPTA, PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', OPTB, PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (icons) {
      if (a > 0) K.drop(PA[0] + wa / 2 + 46, PA[1] + 6, 0.8 * a, 0, 1, ['#D9A91A', C.yellow]);
      if (b > 0) for (const [dx, dy] of [[-22, 10], [20, 10], [0, -20]]) K.ppWbc(PB[0] + wb / 2 + 56 + dx * b, PB[1] + dy * b, 18 * b, { face: false });
    }
  };

  // ── 3 · GUESS "trapped oil, or dead immune cells? Guess." ──
  {
    const st = at('trapped', 1), tr = Wx('trapped', 1) - st, oi = Wx('oil,', 1) - st, de = Wx('dead', 1) - st, ce = Wx('cells?', 1) - st, gu = Wx('guess.', 1) - st;
    const PA = [470, 950], PB = [470, 1065];
    add({ id: 'S03', at: st, cam: CP, zoom: 0.03, note: 'guess: same pimple close-up (on screen at the cut); small A TRAPPED OIL pill (+ oil drop) pops on "trapped", B DEAD IMMUNE CELLS (+ three tiny cells) on "dead", over his neck below the chin; both bounce + yellow "?" by the pimple on "Guess"',
      draw(lt, d, t) {
        const p = closeScene(t, { eyes: 'wide', brow: 0.7, mouth: 'flat', look: lt > de ? 0.5 : -0.3 });
        const bo = blip(lt, gu, 0.3);
        pills(PA, PB, 40, { a: pop(lt, tr - 0.02), b: pop(lt, de), ha: blip(lt, oi, 0.4) + bo, hb: blip(lt, ce, 0.4) + bo });
        K.pill('?', p.x + 250, p.y - 10, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.7 }); cue(st + de, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── full-bleed pore cross-section (lines 3-4) ──
  const PS = 1.5, PSURF = (470 - 960) / PS;
  const fullPore = (t, o = {}) => K.ppPore(540, 960, 1500 / PS, 2600 / PS, { bare: true, sc: PS, surf: PSURF, epi: 170, vy: PSURF + 450, t, ...o });

  // ── 4 · "It starts when oil and dead skin clog a pore." ──
  const t4 = at('it', 2);
  {
    const st = t4, sta = Wx('starts', 2) - st, oi = Wx('oil', 2) - st, de = Wx('dead', 2) - st, sk = Wx('skin', 2) - st, cl = Wx('clog', 2) - st, po = Wx('pore.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 620], zoom: 0.05, note: 'inside the skin (full-bleed pore cross-section, on screen at the cut): a clean pore with its yellow oil gland; on "oil" yellow drops ooze from the gland up into the pore (OIL tag); pale dead-skin flakes fall into the opening from "dead skin" (DEAD SKIN tag); a cap seals it on "clog"; yellow ring + PORE tag on "pore"',
      draw(lt, d, t) {
        const r = fullPore(t, { oil: seg(lt, oi - 0.05, oi + 1.0), flakes: seg(lt, de - 0.05, cl + 0.2), plug: eo(seg(lt, cl, cl + 0.3)) });
        K.tag('OIL', 880, 700, r.gland[0] + 50, r.gland[1] - 30, 46, pop(lt, oi, 0.3));
        K.tag('DEAD SKIN', 300, 250, r.open[0] - 40, r.open[1] - 60, 46, pop(lt, sk, 0.3));
        K.hiRing(r.open[0], r.open[1] + 10, 110, 70, blip(lt, po, 0.8));
        K.pill('PORE', 820, 330, 50, C.ink, C.white, pop(lt, po, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + oi, 'bubbles', { dur: 0.8, gain: 0.25 }); cue(st + sk, 'pop', { gain: 0.45 }); cue(st + cl, 'thud', { gain: 0.45 }); cue(st + po, 'pop', { gain: 0.5 });
  }

  // ── 5 · "Then germs move in, and the bump swells red and sore." ──
  {
    const st = at('then', 3), ge = Wx('germs', 3) - st, mo = Wx('move', 3) - st, bu = Wx('bump', 3) - st, sw = Wx('swells', 3) - st, re = Wx('red', 3) - st, so = Wx('sore.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 560], zoom: 0.07, note: 'same cross-section (clogged pore on screen at the cut): cartoon germs pop in inside the pocket one by one from "germs" (GERMS tag); the pocket balloons and the skin domes up on "bump swells"; flat red rings bloom on "red"; red pain zaps on the bump on "sore"',
      draw(lt, d, t) {
        const swell = eo(seg(lt, bu - 0.1, re + 0.2));
        const r = fullPore(t, { oil: 1, flakes: 1, plug: 1, germs: seg(lt, ge - 0.05, bu), swell, red: eo(seg(lt, re - 0.05, re + 0.45)), tip: 0.45 * seg(lt, re, so + 0.3) });
        K.tag('GERMS', 860, 250, r.pocket[0] + 60, r.pocket[1] - 30, 46, pop(lt, ge, 0.3));
        K.painZap(r.apex[0] - 210, r.apex[1] + 30, 0.9, pop(lt, so, 0.3), t, [-2.6, -1.9, -3.4]);
        K.painZap(r.apex[0] + 210, r.apex[1] + 30, 0.9, pop(lt, so + 0.05, 0.3), t, [-0.5, -1.2, 0.25]);
      } });
    cue(st, 'whoosh'); cue(st + ge, 'pop', { gain: 0.5 }); cue(st + mo, 'bubbles', { dur: 0.6, gain: 0.2 }); cue(st + bu, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + re, 'alarm', { dur: 0.5, gain: 0.15 }); cue(st + so, 'slam', { gain: 0.35 });
  }

  // ── 6 · RELATABLE "Ever found one the morning of a big day?" ──
  {
    const st = at('ever', 4), fo = Wx('found', 4) - st, mo = Wx('morning', 4) - st, bi = Wx('big', 4) - st, da = Wx('day?', 4) - st;
    const HX = 470, HY = 760, HSC = 0.85, TOP = 1010;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.05, note: 'relatable: bedroom morning (on screen at the cut): the hero behind his dresser, an alarm clock ringing on it, a wall calendar; on "found" his eyes go wide + yellow ring on the chin pimple; the sun is up in the window ("morning"); on "big" the calendar square gets a red circle + BIG DAY (rewatch); he groans on "day"',
      draw(lt, d, t) {
        ctx.fillStyle = '#F6E7CF'; ctx.fillRect(-300, -300, W + 600, H + 600);
        // window with the morning sun
        rr(80, 210, 300, 360, 18); ctx.fillStyle = C.white; ctx.fill();
        ctx.save(); rr(100, 230, 260, 320, 10); ctx.clip(); ctx.fillStyle = C.sky; ctx.fillRect(100, 230, 260, 320);
        K.sun(230, lerp(560, 430, eo(seg(lt, 0, mo + 0.4))), 0.55, t); ctx.restore();
        ctx.fillStyle = C.white; ctx.fillRect(223, 230, 14, 320); ctx.fillRect(100, 383, 260, 14);
        K.ppCalendar(820, 430, 0.8, { ring: seg(lt, bi - 0.05, bi + 0.35), label: seg(lt, bi + 0.05, bi + 0.25) });
        const wide = lt > fo, groan = lt > da;
        K.man({ x: HX, y: HY, s: HSC, eyes: groan ? 'squeeze' : wide ? 'wide' : 'n', mouth: groan ? 'wavy' : 'flat', brow: wide ? 0.8 : 0.2, sad: groan ? 1 : 0, look: 0.3 });
        const pmx = HX + K.PP_PIM[0] * HSC, pmy = HY + (K.PP_PIM[1] - 338) * HSC;
        K.ppPimple(pmx, pmy, 13 * HSC, {});
        K.hiRing(pmx, pmy, 34, 30, blip(lt, fo, 0.8));
        // dresser + alarm clock
        ctx.fillStyle = '#B5653F'; ctx.fillRect(-300, TOP, W + 600, H); ctx.fillStyle = '#9A5333'; ctx.fillRect(-300, TOP + 40, W + 600, H);
        ctx.fillStyle = '#C9784F'; ctx.fillRect(-300, TOP, W + 600, 14);
        K.dhAlarmClock(840, TOP - 66, 0.42, { ring: lt < mo + 0.6 ? 1 : 0, t });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'alarm', { dur: 0.9, gain: 0.2 }); cue(st + fo, 'pop', { gain: 0.4 }); cue(st + bi, 'pop', { gain: 0.5 }); cue(st + da, 'boing', { gain: 0.3 });
  }

  // ── big x-ray lens on the pore (re-hook through the answer) ──
  const BL = [540, 700], BR = 320;
  const bigPore = (t, o = {}, k = 1) => K.ppPore(BL[0], BL[1], 700, 700, { round: true, sc: BR / 350 * k, surf: -40, vy: 260, t, oil: 1, plug: 1, germs: 1, swell: 1, red: 0.6, tip: 0.6, ...o });

  // ── 7 · RE-HOOK "But here's the catch:" ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, ca = Wx('catch:', 5) - st;
    add({ id: 'S07', at: st, cam: BL, zoom: 0.08, note: 'RE-HOOK: hard cut to the x-ray film, a big cyan-ringed lens crash-zooms in (on screen at the cut) on the swollen pimple cross-section (germs, red rings, pale pocket); red warning triangle + yellow bursts on "catch"',
      draw(lt, d, t) {
        K.xray(t);
        bigPore(t, {}, lerp(0.62, 1, eob(seg(lt, 0, 0.3))));
        K.warning(540, 250, 0.55 * pop(lt, ca, 0.3));
        K.burst(310, 250, 1.1, blip(lt, ca, 0.6)); K.burst(770, 250, 1.1, blip(lt, ca + 0.05, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + ca, 'slam', { gain: 0.45 });
  }

  // abstract pressure: red arrows press in on the bump's flanks (no hands, no fingers)
  const press = (t, a) => {
    if (a <= 0) return;
    const k = 0.5 + 0.5 * Math.sin(t * 12);
    for (const sd of [-1, 1]) K.flowArrow(BL[0] + sd * (250 - 20 * k), 590 - 10 * k, 130, sd > 0 ? Math.PI - 0.5 : 0.5, clamp(a), C.red, 22);
  };

  // ── 8 · "squeezing often pushes some of it deeper," ──
  {
    const st = at('squeezing', 5), sq = Wx('squeezing', 5) - st, of = Wx('often', 5) - st, pu = Wx('pushes', 5) - st, de = Wx('deeper,', 5) - st;
    const sh = add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.06, note: 'same lens (on screen at the cut): abstract red pressure arrows press on the bump from both sides from "squeezing" (surface wobbles; no hands); on "pushes" pale specks + two germs scatter DOWN through a gap in the pocket floor; white down-arrow + DEEPER pill on "deeper"',
      draw(lt, d, t) {
        K.xray(t);
        const pr = seg(lt, sq - 0.05, sq + 0.2) * (1 - 0.6 * seg(lt, de, de + 0.4));
        const r = bigPore(t, { ripple: pr, deep: seg(lt, pu - 0.05, pu + 0.8), swell: 1 - 0.08 * pr });
        press(t, pr);
        K.flowArrow(r.floor[0] + 120, r.floor[1] + 40, 140, Math.PI / 2, pop(lt, de, 0.3), C.white, 26, C.ink);
        flat(sh, lt, d, () => K.pill('DEEPER', 540, 1095, 46, C.ink, C.white, pop(lt, de, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sq, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + pu, 'bubbles', { dur: 0.6, gain: 0.25 }); cue(st + de, 'thud', { gain: 0.45 });
  }

  // ── 9 · "so it gets more inflamed," ──
  {
    const st = at('so', 6), ge = Wx('gets', 6) - st, mo = Wx('more', 6) - st, inf = Wx('inflamed,', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 720], zoom: 0.1, note: 'same lens pushing in (on screen at the cut, specks deep): the red rings swell wider and stronger from "more inflamed" + red INFLAMED pill; pain zaps on the bump',
      draw(lt, d, t) {
        K.xray(t);
        const q = eo(seg(lt, mo - 0.05, inf + 0.4));
        const r = bigPore(t, { deep: 1, red: lerp(0.6, 1, q), spread: q });
        K.painZap(r.apex[0] - 150, r.apex[1] + 10, 0.7, pop(lt, inf, 0.3), t, [-2.6, -1.9]);
        K.painZap(r.apex[0] + 150, r.apex[1] + 10, 0.7, pop(lt, inf + 0.05, 0.3), t, [-1.2, -0.5]);
        K.pill('INFLAMED', 540, 270, 54, C.red, C.white, pop(lt, inf, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + mo, 'alarm', { dur: 0.6, gain: 0.15 }); cue(st + inf, 'pop', { gain: 0.6 });
  }

  // ── 10 · "and germs from your fingers can get in." ──
  {
    const st = at('and', 6), ge = Wx('germs', 6) - st, fi = Wx('fingers', 6) - st, ge2 = Wx('get', 6) - st, inn = Wx('in.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.05, note: 'same lens (on screen at the cut, red + specks): a germy open-hand ICON (top left, separate from the face) pops on "germs" with its germs, bounces on "fingers"; a green arrow points from it to the lens and four germs drift into the lens and slip under the skin from "fingers" to "in"',
      draw(lt, d, t) {
        K.xray(t);
        bigPore(t, { deep: 1, red: 1, spread: 1, invade: seg(lt, fi - 0.1, inn + 0.25) });
        K.ppHandIcon(200, 260, 0.6 * (1 + 0.12 * blip(lt, fi, 0.35)), { germs: seg(lt, ge, ge + 0.4), t, sc: pop(lt, ge - 0.05, 0.3) });
        K.flowArrow(330, 400, 120, 0.75, pop(lt, fi, 0.3), C.leaf, 20, '#3E8A4E');
        K.hiRing(BL[0], BL[1] - 150, 150, 70, blip(lt, inn, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + ge, 'pop', { gain: 0.5 }); cue(st + fi, 'boing', { gain: 0.3 }); cue(st + fi + 0.1, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + inn, 'pop', { gain: 0.4 });
  }

  // ── 11 · ANSWER "Answer: dead immune cells." ──
  const AL = [540, 720], AR = 300, AL2 = [540, 690];
  const CMT = [540, 1100];
  const cm0 = Wx('cells.', 7) + 0.05, cm1 = cm0 + 1.5;              // COMMENT A OR B window (film time)
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.ink, C.yellow, sc);
  {
    const st = at('answer:', 7), an = Wx('answer:', 7) - st, de = Wx('dead', 7) - st, ce = Wx('cells.', 7) - st;
    const PA = [540, 165], PB = [540, 290];
    const sh = add({ id: 'S11', at: st, cam: [540, 720], zoom: 0.04, note: 'ANSWER: the swollen pore in the lens (on screen at the cut) with the A/B pills back at the top (from lt 0.03); on "dead" B gets the green check (A dims); on "cells" the tiny pale cells in the white pocket sharpen + yellow ring; COMMENT A OR B pill (never voiced) from just after "cells", full size ~1.5 s into S12',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.ppPore(AL[0], AL[1], 700, 700, { round: true, sc: AR / 350, surf: -40, vy: 260, t, oil: 1, plug: 1, germs: 1, swell: 1, red: 0.8, spread: 0.5, tip: lerp(0.6, 1, eo(seg(lt, de, ce + 0.3))), cells: eo(seg(lt, de, ce + 0.2)) });
        K.hiRing(r.pocket[0], r.pocket[1] - r.pry * 0.42, r.prx * 1.05, r.pry * 0.75, blip(lt, ce, 0.9));
        pills(PA, PB, 40, { a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, de, 0.3), dimA: eo(seg(lt, de, de + 0.3)), hb: blip(lt, de, 0.4), icons: false });
        const tt = st + lt; flat(sh, lt, d, () => comment(tt > cm0 ? pop(lt, cm0 - st, 0.2) : 0));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.35 }); cue(st + de, 'pop', { gain: 0.7 }); cue(st + de + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 });
  }

  // ── 12 · "That white tip is pus." ──
  {
    const st = at('that', 7), wh = Wx('white', 7) - st, ti = Wx('tip', 7) - st, pu = Wx('pus.', 7) - st;
    const sh = add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.07, note: 'zoom INTO the white tip: the lens is now full of pale, deflated cartoon white blood cells (x-x eyes, cartoon only; on screen at the cut, settling); WHITE BLOOD CELLS tag on "white"; yellow PUS pill on "pus" (after COMMENT A OR B leaves); FOLLOW pill pops at the top on "pus"',
      draw(lt, d, t) {
        K.xray(t);
        K.lens(AL2[0], AL2[1], AR, 1, () => {
          ctx.fillStyle = '#FFF4E4'; ctx.fillRect(-AR - 10, -AR - 10, 2 * AR + 20, 2 * AR + 20);
          ctx.save(); ctx.translate(-AL2[0], -AL2[1]);
          K.ppCellPile(AL2[0], AL2[1] + 40, 760, 640, { dead: 1, settle: seg(lt, -0.4, 0.35), t, r: 56 });
          ctx.restore();
        }, C.white);
        K.pill('WHITE BLOOD CELLS', 540, 300, 44, C.ink, C.white, pop(lt, wh - 0.05, 0.3));
        const tt = st + lt;
        flat(sh, lt, d, () => {
          comment(tt < cm1 ? (tt < cm1 - 0.15 ? 1 : 1 - seg(tt, cm1 - 0.15, cm1)) : 0);
          K.pill('PUS', 540, 1095, 60, C.yellow, C.ink, pop(lt, pu, 0.3));
          K.followPill(540, 160, pop(lt, pu + 0.1, 0.3), t, 44);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'bubbles', { dur: 0.4, gain: 0.2 }); cue(st + wh, 'pop', { gain: 0.45 }); cue(st + pu, 'pop', { gain: 0.7 }); cue(st + pu + 0.1, 'pop', { gain: 0.4 });
  }

  // ── 13 · "Left alone, it usually clears in three to seven days." ──
  {
    const st = at('left', 8), al = Wx('alone,', 8) - st, us = Wx('usually', 8) - st, cl = Wx('clears', 8) - st, th = Wx('three', 8) - st, se = Wx('seven', 8) - st, da = Wx('days.', 8) - st;
    const sh = add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.05, note: 'back at the mirror (no lens, hands still out of shot; on screen at the cut): LEFT ALONE pill + green check on "alone"; a DAY counter pill ticks DAY 1-2 then DAY 3 on "three" and up to DAY 7 on "days" while the pimple shrinks and fades; he smiles from "clears"',
      draw(lt, d, t) {
        const fade = eo(seg(lt, th, da + 0.25));
        hookScene(t, { lens: 0, pimple: 1 - 0.92 * fade, red: 1 - fade, tip: 1 - eo(seg(lt, th, se + 0.2)), mouth: lt > cl ? 'smile' : 'flat', brow: 0.3 });
        const n = lt < th ? 1 + Math.floor(2 * seg(lt, us, th)) : 3 + Math.round(4 * seg(lt, th + 0.1, da));
        flat(sh, lt, d, () => {
          const wa = 300;
          K.pill('LEFT ALONE', wa, 230, 44, C.ink, C.white, pop(lt, al - 0.05, 0.3));
          K.checkMark(wa + 205, 230, 0.6, pop(lt, al + 0.15, 0.3));
          K.pill('DAY ' + Math.min(7, n), 810, 230, 60, C.ink, C.yellow, pop(lt, us - 0.05, 0.3) * (1 + 0.08 * blip(lt, th, 0.25) + 0.08 * blip(lt, da, 0.25)));
        });
      } });
    cue(st, 'whoosh'); cue(st + al, 'pop', { gain: 0.5 }); cue(st + us, 'tock', { gain: 0.3 }); cue(st + th, 'tock', { gain: 0.35 }); cue(st + se, 'tock', { gain: 0.35 }); cue(st + da, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 14 · TEASE "Next Body File: the watermelon seed you swallowed." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, wa = Wx('watermelon', 9) - st, se = Wx('seed', 9) - st, sw = Wx('swallowed.', 9) - st;
    const HX = 420, HY = 780, HSC = 0.9, TOP = 1010;
    const HOLD = { e: [205, 70], h: [175, 10] };
    const sh = add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.05, note: 'tease (cut on "Next"): the bathroom, the hero behind the counter holding a watermelon slice down at chest height (nowhere near his mouth; on screen at the cut); seed badge (seed + sprout + "?") + yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; yellow ring on the slice\'s seeds on "seed"; eyes wide + brows up on "swallowed"',
      draw(lt, d, t) {
        K.thTiles();
        let seeds = [];
        const worried = lt > sw;
        K.man({ x: HX, y: HY, s: HSC, arm: HOLD, eyes: worried ? 'wide' : 'n', mouth: worried ? 'o' : 'smile', brow: worried ? 0.9 : 0.3, look: 0.6,
          holding: (x, y) => { seeds = K.ppMelonSlice(x + 10, y - 125, 0.62, 0).map(([a, b]) => [HX + a * HSC, HY + b * HSC]); } });
        K.thCounter(TOP, 760);
        K.ppSeedBadge(840, 380, 0.62, pop(lt, 0.03, 0.25) * (1 + 0.08 * blip(lt, sw, 0.3)), t);
        K.pill('NEXT', 840, 535, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        const sp = seeds.length ? seeds : [[HX, HY]];
        const mx = sp.reduce((a, p) => a + p[0], 0) / sp.length, my = sp.reduce((a, p) => a + p[1], 0) / sp.length;
        K.hiRing(mx, my, 95, 60, blip(lt, se, 0.8));
        flat(sh, lt, d, () => badge(540, 1090, pop(lt, bo), 40));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.4 }); cue(st + sw, 'gulp', { gain: 0.35 });
  }

  // ── 15 · LOOP "Will it sprout?" (back to the exact frame-1 picture) + end card ──
  {
    const st = at('will', 9), sp = Wx('sprout?', 9) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 mirror close-up (chin pimple, x-ray lens; scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card top left from ~0.1 s: BODY FILES + FOLLOW, seed badge + NEXT; the seed badge bounces on "sprout"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, {});
        badge(260, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(260, 180, pop(lt, 0.3), t, 36);
        K.ppSeedBadge(150, 335, 0.45, pop(lt, 0.15, 0.3) * (1 + 0.1 * blip(lt, sp, 0.35)), t);
        K.pill('NEXT', 300, 335, 34, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + sp, 'boing', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
