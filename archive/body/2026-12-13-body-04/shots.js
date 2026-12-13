// WHAT HAPPENS WHEN YOU GET A SPLINTER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): extreme macro of the hero's fingertip resting on a weathered wooden railing, a fresh
// wood splinter angled from the rail into the pad, and an x-ray lens (top right) already showing the splinter (with its wood
// grain) under the skin (rewatch). On "get" the finger slides on and the splinter slips deeper. The loop shot draws the same
// scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// No gore: no blood, no tweezers or needles; the pimple is a pink cartoon dome, the "infection" is flat red rings + germs.
// words.json fixed by hand (Whisper zero-length / misplaced words, checked on the waveform; original in data/words.orig.json):
// Wood 2.28-2.48 (was 2.48-2.48), which 3.14-3.22 (was 3.24-3.24), Ever 5.06-5.22 (was 5.24-5.24), But 14.82-14.92
// (was 14.88-14.90), Answer 22.28-22.76 (was 22.64-22.64), Dry 31.06-31.36 (was 31.28-31.30), eyes 31.40 (was 31.34),
// water 31.86 (was 31.98).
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

  // ── the hook set: macro fingertip on the weathered rail + x-ray lens ──
  const HOOK_CAM = [560, 640];
  const RAIL_TOP = 900, RAIL_H = 240, FS = 1.6, FR = 105 * FS;            // rail front-face top; finger scale / tip radius
  const LENS = [800, 320], LW = 330;
  const SPL_BASE = [905, RAIL_TOP - 26];                                    // where the sliver leaves the rail
  const hookScene = (t0, { push = 0, ring = 0, ouch = 0, lens = 1 } = {}) => {
    const t = t0 + 40;
    K.slPorchBg({ postX: null, winX: null });
    K.slRail(-300, W + 300, RAIL_TOP, RAIL_H, { seed: 1 });
    // the splinter: fresh wood sliver from the rail up-left into the pad (drawn before the finger: its end hides in the skin)
    const ang = Math.PI + 0.16, len = 330;
    K.slSplinter(SPL_BASE[0], SPL_BASE[1], len, 30, ang);
    const tx = 600 + 46 * push, ty = RAIL_TOP - 20 - FR;
    K.slFinger(tx, ty, FS);
    // the buried part, seen through the skin (faint)
    ctx.save(); ctx.beginPath(); ctx.arc(tx, ty, FR, 0, Math.PI * 2); ctx.rect(tx - 1400, ty - FR, 1400, 2 * FR); ctx.clip();
    K.slSplinter(SPL_BASE[0], SPL_BASE[1], len, 30, ang, 0.35); ctx.restore();
    const ey = RAIL_TOP - 44, ex = tx + Math.sqrt(Math.max(0, FR * FR - (ey - ty) ** 2)) - 6;     // entry point on the pad's curve
    K.shockLines(ex + 10, ey - 10, 90, ouch);
    K.hiRing(ex, ey, 80, 60, ring);
    if (lens > 0) {
      line([[LENS[0] - 70, LENS[1] + LW / 2 + 10], [ex + 4, ey - 6]], C.ink, 9); circle(ex + 4, ey - 6, 13, C.ink); circle(ex + 4, ey - 6, 7, C.cyan);
      K.slSkinSec(LENS[0], LENS[1], LW, LW, { round: true, surfK: 0.36, epi: 120, vy: 140, t, sc: lens,
        spl: { x: lerp(120, 60, push), y: lerp(2, 18, push), len: 190, rot: Math.PI - 0.32 } });
    }
    return { ex, ey, tx, ty };
  };

  // ── 1 · HOOK "What happens when you get a splinter?" ──
  {
    const ge = Wx('get', 0), sp = Wx('splinter?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: macro fingertip on a weathered wooden rail, a fresh wood splinter angled into the pad, x-ray lens top right already showing the splinter + its grain under the skin (rewatch), all from frame 0; on "get" the finger slides on and the splinter slips deeper (lens too); shock lines + yellow ring on the entry point on "splinter"',
      draw(lt, d, t) {
        hookScene(t, { push: eo(seg(lt, ge, sp + 0.25)), ouch: blip(lt, sp, 0.6), ring: blip(lt, sp + 0.05, 0.8) });
      } });
    cue(0.02, 'pop', { gain: 0.2 }); cue(ge, 'slide', { dur: 0.45, gain: 0.35 }); cue(sp, 'pop', { gain: 0.6 });
  }

  // option pills (guess + answer) with their little props
  const pills = (PA, PB, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0, icons = true } = {}) => {
    const wa = K.abPill('A', 'WOOD', PA[0], PA[1], PS, { sc: a, hi: ha, check });
    const wb = K.abPill('B', 'GLASS', PB[0], PB[1], PS, { sc: b, hi: hb, dim: dimB });
    if (icons) {
      if (a > 0) K.slSplinter(PA[0] + wa / 2 + 40, PA[1] + 4, 120 * a, 18 * a, -0.15);
      if (b > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimB; K.slShard(PB[0] + wb / 2 + 40, PB[1] + 4, 110 * b, -0.15); ctx.restore(); }
    }
  };

  // ── 2 · GUESS "Wood or glass: which is worse to leave in? Guess." ──
  {
    const st = at('wood', 1), wo = Wx('wood', 1) - st, gl = Wx('glass:', 1) - st, wo2 = Wx('worse', 1) - st, le = Wx('leave', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.2, ZC = [780, RAIL_TOP + RAIL_H];
    add({ id: 'S02', at: st, cam: [540, RAIL_TOP + RAIL_H], zoom: 0.04, note: 'guess: closer on the same fingertip + splinter (on screen at the cut, no lens); small A WOOD pill (+ splinter icon) pops on "Wood", B GLASS (+ glass shard icon) on "glass"; both flash on "worse"; the finger presses (splinter deeper) on "leave"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(ZC[0], ZC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        hookScene(t, { push: 1 + 0.25 * eo(seg(lt, le, le + 0.3)), lens: 0 });
        ctx.restore();
        const bo = blip(lt, gu, 0.3);
        pills([400, 200], [400, 330], 44, { a: pop(lt, wo - 0.02), b: pop(lt, gl), ha: blip(lt, wo, 0.4) + blip(lt, wo2, 0.35) + bo, hb: blip(lt, gl, 0.4) + blip(lt, wo2 + 0.1, 0.35) + bo });
        K.pill('?', 880, 265, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + wo, 'pop', { gain: 0.7 }); cue(st + gl, 'pop', { gain: 0.7 }); cue(st + le, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── porch hero set ──
  const GRIP = { e: [196, 36], h: [182, 128] };
  const LIFT = { e: [200, 10], h: [190, 60] };
  const YANK = { e: [236, -20], h: [262, -150] };

  // ── 3 · RELATABLE "Ever grabbed an old railing and felt that sting?" ──
  {
    const st = at('ever', 2), gr = Wx('grabbed', 2) - st, ol = Wx('old', 2) - st, ra = Wx('railing', 2) - st, fe = Wx('felt', 2) - st, sti = Wx('sting?', 2) - st;
    const HX = 420, HY = 700, HS = 0.95, PT = 840;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.05, note: 'relatable: wider porch shot, the hero behind a weathered porch rail (on screen at the cut), hand coming down; the hand lands + grips the rail on "grabbed"; yellow ring along the rail on "old railing"; brows up on "felt"; he yanks the hand up and shakes it, eyes squeezed, shock lines on "sting"',
      draw(lt, d, t) {
        K.slPorchBg({ postX: 960, winX: 160, winY: 330 });
        const land = eo(seg(lt, 0, gr + 0.05)), yk = eo(seg(lt, sti - 0.05, sti + 0.15));
        let pose = K.armPose(LIFT, GRIP, land);
        if (yk > 0) { pose = K.armPose(pose, YANK, yk); const sh = Math.sin(lt * 40) * 22 * yk; pose = { e: pose.e, h: [pose.h[0] + sh, pose.h[1]] }; }
        const ouch = lt > sti;
        K.man({ x: HX, y: HY, s: HS, arm: pose, eyes: ouch ? 'squeeze' : (lt > fe ? 'wide' : 'n'), mouth: ouch ? 'o' : 'flat', brow: lt > fe ? 0.8 : 0.2, look: 0.6 });
        K.slParapet(PT, { seed: 2 });
        if (land > 0.85 && yk < 0.2) K.slGrip(HX + GRIP.h[0] * HS, PT - 30, HS * 1.3);
        if (yk >= 0.2) { ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, PT - 34 + 300); ctx.clip(); K.man({ x: HX, y: HY, s: HS, arm: pose, eyes: 'squeeze', mouth: 'o', brow: 0.8, look: 0.6 }); ctx.restore(); }
        K.hiRing(720, PT - 10, 220, 56, blip(lt, ol, 0.9));
        K.shockLines(HX + pose.h[0] * HS, HY + pose.h[1] * HS, 110, blip(lt, sti + 0.05, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + gr, 'thud', { gain: 0.4 }); cue(st + ra, 'pop', { gain: 0.4 }); cue(st + sti, 'slam', { gain: 0.35 }); cue(st + sti + 0.08, 'boing', { gain: 0.3 });
  }

  // ── skin cross-section (full bleed) shared by lines 4-5 ──
  const SEC = { cx: 540, cy: 960, w: 1100, h: 1600, sc: 1.3, surfK: 0.27, epi: 400, vy: 560 };
  const t4 = at('a', 3), t5 = at('carried', 4), t6 = at('forty', 4);
  const flowAt = (t) => (t < t5 ? 0.3 * (t - t4) : 0.3 * (t5 - t4) + 1.9 * eio(seg(t, t5, t6 + 0.4)) * 1.0 + 0.4 * Math.max(0, t - t5));
  const splY = (t) => 150 - 44 * flowAt(t);
  const section = (t, o = {}) => K.slSkinSec(SEC.cx, SEC.cy, SEC.w, SEC.h, { bare: true, surfK: SEC.surfK, epi: SEC.epi, vy: SEC.vy, sc: SEC.sc, t, flow: flowAt(t), ...o });
  const SPLX = -150;

  // ── 4 · "A tiny, shallow one may work its way out on its own," ──
  {
    const st = t4, ti = Wx('tiny,', 3) - st, sh = Wx('shallow', 3) - st, wo = Wx('work', 3) - st, ou = Wx('out', 3) - st, ow = Wx('own,', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.06, note: 'inside the skin (full-bleed cross-section, on screen at the cut): rows of skin cells over pink dermis, a tiny wood splinter lying just under the surface; yellow ring on "tiny"; a depth bracket + SHALLOW pill on "shallow"; white up-arrow over it on "work"; the cell rows start to rise ("its way out"); the splinter wiggles on "own"',
      draw(lt, d, t) {
        const wig = blip(lt, ow, 0.4) * 0.08 * Math.sin(lt * 30);
        const r = section(t, { spl: { x: SPLX, y: splY(t), len: 170, rot: 0.08 + wig } });
        K.hiRing(r.sx, r.sy, 190, 90, blip(lt, ti, 0.8));
        const bs = pop(lt, sh, 0.3);
        if (bs > 0) {
          const bx = r.sx - 220; ctx.save(); ctx.globalAlpha = clamp(bs);
          line([[bx, r.surf + 4], [bx, r.sy]], C.ink, 10); line([[bx - 22, r.surf + 4], [bx + 22, r.surf + 4]], C.ink, 10); line([[bx - 22, r.sy], [bx + 22, r.sy]], C.ink, 10);
          ctx.restore();
          K.pill('SHALLOW', bx - 10, r.surf - 110, 44, C.ink, C.white, bs);
        }
        K.flowArrow(r.sx + 40, r.surf - 140, 150, -Math.PI / 2, pop(lt, wo, 0.3), C.white, 26, C.ink);
      } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.5 }); cue(st + sh, 'pop', { gain: 0.5 }); cue(st + wo, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + ow, 'boing', { gain: 0.25 });
  }

  // ── 5a · "carried out as your skin sheds" ──
  {
    const st = t5, ca = Wx('carried', 4) - st, sk = Wx('skin', 4) - st, sh = Wx('sheds', 4) - st;
    add({ id: 'S05', at: st, cam: [540, 520], zoom: 0.08, note: 'same cross-section (on screen at the cut), the cell rows now rise like a conveyor and carry the splinter up from "carried"; SKIN tag on "skin"; the top layer flakes off in drifting scraps and the splinter pokes out through the surface on "sheds"',
      draw(lt, d, t) {
        const r = section(t, { spl: { x: SPLX, y: splY(t), len: 170, rot: 0.08 - 0.25 * eo(seg(lt, sh, sh + 0.6)) } });
        K.pill('SKIN', 860, r.surf + 120, 46, C.ink, C.white, pop(lt, sk, 0.3));
        K.flowArrow(860, r.surf + 330, 170, -Math.PI / 2, pop(lt, ca, 0.3), C.white, 26, C.ink);
      } });
    cue(st, 'whoosh'); cue(st + ca, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + sk, 'pop', { gain: 0.45 }); cue(st + sh, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 5b · "about forty thousand cells a day." ──
  {
    const st = t6, fo = Wx('forty', 4) - st, th = Wx('thousand', 4) - st, ce = Wx('cells', 4) - st, da = Wx('day.', 4) - st;
    const HX = 540, HY = 800, HS = 0.9, PT = 920;
    add({ id: 'S06', at: st, cam: [540, 600], zoom: 0.05, note: 'porch: the hero behind the rail (on screen at the cut) with tiny pale skin flakes drifting off him; a big counter ticks 0 → 40,000 across "forty thousand"; CELLS A DAY pill on "cells"; he raises his brows + shrugs on "day"',
      draw(lt, d, t) {
        K.slPorchBg({ postX: 120, winX: 880, winY: 640 });
        K.man({ x: HX, y: HY, s: HS, eyes: lt > da ? 'wide' : 'n', mouth: lt > da ? 'o' : 'smile', brow: lt > th ? 0.8 : 0.3, arm: K.ARM.hip, armL: K.ARM.hip });
        // flakes: pale specks leaving the body outline and drifting down/out
        for (let i = 0; i < 26; i++) {
          const u = ((t * 0.35 + i * 0.137) % 1), side = i % 2 ? 1 : -1, y0 = HY - 380 + (i * 53) % 460;
          const x = HX + side * (150 + 260 * u + (i % 5) * 10), y = y0 + 220 * u;
          ctx.save(); ctx.globalAlpha = Math.min(1, u * 6, (1 - u) * 3); ell(x, y, 9, 5, '#FFFFFF', u * 3 + i); ctx.restore();
        }
        K.slParapet(PT, { seed: 3 });
        const n = Math.round(40000 * eo(seg(lt, fo, th + 0.5)) / 100) * 100;
        if (lt > 0.03) bigText(n.toLocaleString('en-US'), 540, 215, 140, C.yellow, 0, eob(seg(lt, 0.03, 0.3)) * (1 + 0.06 * blip(lt, th + 0.5, 0.3)));
        K.pill('CELLS A DAY', 540, 345, 46, C.ink, C.white, pop(lt, ce, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + fo, 'tock', { gain: 0.3 }); cue(st + th, 'tock', { gain: 0.3 }); cue(st + th + 0.5, 'pop', { gain: 0.5 }); cue(st + ce, 'pop', { gain: 0.5 });
  }

  // ── lens set for the re-hook (x-ray film + big round skin lens) ──
  const LZ = [540, 640], LZW = 700;
  const LSPL = { x: 10, y: 34, len: 170, rot: 0.3 };
  const bigLens = (t, o = {}, sc = 1) => K.slSkinSec(LZ[0], LZ[1], LZW, LZW, { round: true, surfK: 0.4, epi: 230, vy: 300, t, sc, spl: { ...LSPL, ...(o.spl || {}) }, ...o, spl: { ...LSPL, ...(o.spl || {}) } });

  // ── 6a · RE-HOOK "But here's the wild part:" ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, wi = Wx('wild', 5) - st, pa = Wx('part:', 5) - st;
    add({ id: 'S07', at: st, cam: LZ, zoom: 0.14, note: 'RE-HOOK: hard cut to the x-ray film, a big cyan-ringed skin lens crash-zooms in (on screen at the cut) on a splinter lying just under the surface; yellow bursts on "wild" and "part", the splinter twitches',
      draw(lt, d, t) {
        K.xray(t);
        bigLens(t, { spl: { rot: LSPL.rot + blip(lt, wi, 0.3) * 0.12 } }, lerp(0.86, 1, eob(seg(lt, 0, 0.3))));
        K.burst(LZ[0] + 330, LZ[1] - 330, 1.5, blip(lt, wi, 0.6));
        K.burst(LZ[0] - 330, LZ[1] - 320, 1.2, blip(lt, pa, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.35, gain: 0.3 }); cue(st + wi, 'slam', { gain: 0.45 }); cue(st + pa, 'pop', { gain: 0.4 });
  }

  // ── 6b · "your body can build a tiny pimple and spit it out." ──
  {
    const st = at('your', 5), bu = Wx('build', 5) - st, pi = Wx('pimple', 5) - st, sp = Wx('spit', 5) - st, ou = Wx('out.', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 560], zoom: 0.07, note: 'same lens (on screen at the cut): a pink dome swells round the splinter from "build", PIMPLE tag on "pimple"; on "spit" the dome pops the splinter out like a cork (spins up out of the skin), POP! word; the dome settles flat on "out"',
      draw(lt, d, t) {
        K.xray(t);
        const pim = 0.85 * eo(seg(lt, bu, pi + 0.3)) * (1 - 0.7 * eo(seg(lt, sp + 0.1, ou + 0.4)));
        const out = seg(lt, sp, sp + 0.55);
        bigLens(t, { pimple: pim, spl: { out: out > 0 ? out : 0, y: LSPL.y - 16 * eo(seg(lt, bu, sp)) } });
        K.pill('PIMPLE', LZ[0] - 250, LZ[1] - 200, 44, C.ink, C.white, pop(lt, pi, 0.3));
        if (lt > sp) bigText('POP!', LZ[0] + 230, LZ[1] - 230, 110, C.yellow, -0.15, eob(seg(lt, sp, sp + 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + bu, 'bubbles', { dur: 0.8, gain: 0.25 }); cue(st + pi, 'pop', { gain: 0.5 }); cue(st + sp, 'pop', { gain: 0.8 }); cue(st + sp + 0.05, 'zip', { gain: 0.35 });
  }

  // ── 7 · "Deeper ones can get walled off by tissue instead." ──
  {
    const st = at('deeper', 6), de = Wx('deeper', 6) - st, wa = Wx('walled', 6) - st, ti = Wx('tissue', 6) - st, ins = Wx('instead.', 6) - st;
    const DSEC = { cx: 540, cy: 960, w: 1100, h: 1600, sc: 1.3 };
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.06, note: 'cross-section again (on screen at the cut) with a longer splinter deep down in the pink dermis; depth bracket + DEEPER pill on "Deeper"; a cyan tissue capsule wraps round it from "walled" (WALLED OFF pill); TISSUE tag on "tissue"; the capsule pulses once on "instead"',
      draw(lt, d, t) {
        const wall = eo(seg(lt, wa - 0.05, ti + 0.1)) * (1 + 0.04 * blip(lt, ins, 0.4));
        const r = K.slSkinSec(DSEC.cx, DSEC.cy, DSEC.w, DSEC.h, { bare: true, surfK: 0.2, epi: 260, vy: 640, sc: DSEC.sc, t, flow: 0.3 * t, wall,
          spl: { x: -90, y: 360, len: 200, rot: 0.12 } });
        const bx = 160;
        line([[bx, r.surf + 4], [bx, r.sy]], C.ink, 10); line([[bx - 22, r.surf + 4], [bx + 22, r.surf + 4]], C.ink, 10); line([[bx - 22, r.sy], [bx + 22, r.sy]], C.ink, 10);
        K.pill('DEEPER', 230, r.surf - 90, 46, C.ink, C.white, pop(lt, 0.03, 0.25));
        K.pill('WALLED OFF', 700, r.surf - 90, 46, C.cyan, C.ink, pop(lt, wa, 0.3));
        K.tag('TISSUE', 820, r.sy - 230, r.sx + 150, r.sy - 60, 40, pop(lt, ti, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + wa, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + wa + 0.1, 'pop', { gain: 0.5 }); cue(st + ti, 'pop', { gain: 0.4 }); cue(st + ins, 'thud', { gain: 0.3 });
  }

  // ── 8 · ANSWER split screen: wood (left) vs glass (right) ──
  const CMT = [540, 140];
  const comment = (sc) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, sc);
  const split = (t, { inflame = 0, germs = 0, ring = 0 } = {}) => {
    const o = { bare: true, surfK: 0.346, epi: 300, vy: 560, sc: 1, t, flow: 0.3 * t };
    const L = K.slSkinSec(270, 960, 540, 2600, { ...o, inflame, germs, spl: { x: -110, y: 90, len: 200, rot: 0.1 } });
    const R = K.slSkinSec(810, 960, 540, 2600, { ...o, spl: { x: -100, y: 90, len: 190, rot: 0.1, kind: 'glass' } });
    ctx.fillStyle = C.ink; ctx.fillRect(532, -300, 16, 1160 + 300);   // divider stops above the caption
    return { L, R };
  };
  const PA = [250, 300], PB = [770, 300];
  const cm0 = Wx('wood.', 7) + 0.1, cm1 = cm0 + 1.45;          // COMMENT A OR B window (film time)
  {
    const st = at('answer:', 7), an = Wx('answer:', 7) - st, wo = Wx('wood.', 7) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.04, note: 'ANSWER: split screen (on screen at the cut): wood splinter in the skin (left) vs glass shard (right), A WOOD / B GLASS pills above; on "wood" A gets the green check (B dims) + yellow ring round the wood; COMMENT A OR B pill (never voiced) from just after "wood", full size ~1.45 s into S11',
      draw(lt, d, t) {
        const r = split(t);
        pills(PA, PB, 42, { check: pop(lt, wo, 0.3), dimB: eo(seg(lt, wo, wo + 0.3)), ha: blip(lt, wo, 0.4), icons: false });
        K.hiRing(r.L.sx, r.L.sy, 170, 80, blip(lt, wo + 0.05, 0.8));
        const tt = st + lt; comment(tt > cm0 ? pop(lt, cm0 - st, 0.2) : 0);
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.35 }); cue(st + wo, 'pop', { gain: 0.7 }); cue(st + wo + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 });
  }

  // ── 8b · "It's more likely to inflame and get infected." ──
  {
    const st = at("it's", 7), li = Wx('likely', 7) - st, inf = Wx('inflame', 7) - st, ge = Wx('get', 7) - st, ifc = Wx('infected.', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.06, note: 'same split (on screen at the cut, pills + check carried over): flat red swelling rings bloom round the wood from "inflame", three cartoon germs pop in round it on "infected"; the glass side stays calm with a small MILDER tag (rewatch, AAFP: glass is relatively inert); COMMENT A OR B pill carried until ~24.4 s, then the FOLLOW pill pops at the top on "infected"',
      draw(lt, d, t) {
        const r = split(t, { inflame: eo(seg(lt, inf, inf + 0.5)), germs: seg(lt, ifc - 0.05, ifc + 0.4) });
        pills(PA, PB, 42, { check: 1, dimB: 1, icons: false });
        K.pill('MILDER', 810, r.R.surf + 330, 36, C.white, C.ink, pop(lt, li, 0.3));
        const tt = st + lt; comment(tt < cm1 ? 1 : 0);
        K.followPill(540, 140, pop(lt, ifc, 0.3), t, 44);
      } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.3 }); cue(st + inf, 'alarm', { dur: 0.6, gain: 0.15 }); cue(st + ifc, 'pop', { gain: 0.6 }); cue(st + ifc + 0.1, 'boing', { gain: 0.25 });
  }

  // ── 9 · SAFETY "Deep, under a nail, or infected? See a doctor." ──
  {
    const st = at('deep,', 8), dp = Wx('deep,', 8) - st, na = Wx('nail,', 8) - st, ifc = Wx('infected?', 8) - st, se = Wx('see', 8) - st, dc = Wx('doctor.', 8) - st;
    const IY = 450, IR = 250, XS = [200, 540, 880];
    const disc = (x, sc, fn) => {
      if (sc <= 0) return;
      ctx.save(); ctx.translate(x, IY); ctx.scale(sc, sc); ctx.translate(-x, -IY);
      circle(x, IY, IR / 2 + 22, C.ink); circle(x, IY, IR / 2 + 14, C.white); circle(x, IY, IR / 2 + 4, C.ink);
      ctx.save(); ctx.beginPath(); ctx.arc(x, IY, IR / 2, 0, Math.PI * 2); ctx.clip(); fn(); ctx.restore();
      ctx.restore();
    };
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.04, note: 'safety: three round icons pop one by one: a splinter deep in the skin (from lt 0.03, "Deep"), a fingertip with a splinter under the nail ("nail"), red swollen skin with germs ("infected"), each with a label; the SEE A DOCTOR badge + pill on "See"',
      draw(lt, d, t) {
        plain(C.bg);
        disc(XS[0], pop(lt, 0.03, 0.25), () => K.slSkinSec(XS[0], IY, IR, IR, { bare: true, surfK: 0.18, epi: 70, vy: 100, t, sc: 1, flow: 0.3 * t, spl: { x: -50, y: 95, len: 110, rot: 0.15 } }));
        disc(XS[1], pop(lt, na, 0.3), () => { plain(C.sky); K.slFinger(XS[1] + 60, IY + 20, 0.62); K.slSplinter(XS[1] + 110, IY - 24, 90, 14, Math.PI + 0.12); });
        disc(XS[2], pop(lt, ifc, 0.3), () => K.slSkinSec(XS[2], IY, IR, IR, { bare: true, surfK: 0.3, epi: 70, vy: 100, t, sc: 1, flow: 0.3 * t, inflame: 1, germs: 1, spl: { x: -45, y: 25, len: 90, rot: 0.15 } }));
        K.pill('DEEP', XS[0], IY + 205, 36, C.ink, C.white, pop(lt, 0.05, 0.25));
        K.pill('UNDER A NAIL', XS[1], IY + 205, 36, C.ink, C.white, pop(lt, na, 0.3));
        K.pill('INFECTED', XS[2], IY + 205, 36, C.red, C.white, pop(lt, ifc, 0.3));
        K.doctorBadge(540, 875, 1.0, pop(lt, se, 0.3));
        K.pill('SEE A DOCTOR', 540, 1075, 46, C.ink, C.yellow, pop(lt, dc - 0.1, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + na, 'pop', { gain: 0.5 }); cue(st + ifc, 'pop', { gain: 0.5 }); cue(st + se, 'thud', { gain: 0.45 }); cue(st + dc, 'pop', { gain: 0.5 });
  }

  // ── 10a · TEASE "Next Body File: stop blinking. Dry eyes" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, sto = Wx('stop', 9) - st, bl = Wx('blinking.', 9) - st, dr = Wx('dry', 9) - st, ey = Wx('eyes', 9) - st;
    const HX = 420, HY = 820, HS = 1.25, PT = 990;
    const PHONE = { e: [205, -10], h: [150, -150] };
    const WIPE = { e: [200, -90], h: [40, -335] };
    add({ id: 'S13', at: st, cam: [540, 800], zoom: 0.05, note: 'tease (cut on "Next"): porch, the hero behind the rail staring wide-eyed at his phone (on screen at the cut); yellow NEXT pill + eye badge at lt 0.03; BODY FILES badge on "Body"; eye badge pulses on "blinking"; tears well up on "Dry" and he rubs one eye with his free hand on "eyes"',
      draw(lt, d, t) {
        K.slPorchBg({ postX: 980, winX: 130, winY: 240 });
        const wipe = eo(seg(lt, ey - 0.15, ey + 0.1));
        const armL = K.armPose(K.ARM.down, WIPE, wipe), rub = wipe * Math.sin(lt * 22) * 10;
        K.man({ x: HX, y: HY, s: HS, eyes: 'wide', look: 0.7, brow: 0.6, mouth: 'flat', arm: PHONE, armL: { e: armL.e, h: [armL.h[0] + rub, armL.h[1]] },
          cry: 0.7 * eo(seg(lt, dr, dr + 0.3)), ct: t, holding: (x, y) => K.phoneSmall(x + 20, y - 40, 0.3, -0.25) });
        K.slParapet(PT, { seed: 4 });
        K.slEyeBadge(850, 330, 0.6, pop(lt, 0.03, 0.25) * (1 + 0.1 * blip(lt, bl, 0.4)), t);
        K.pill('NEXT', 850, 470, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 1060, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + bl, 'pop', { gain: 0.4 }); cue(st + dr, 'bubbles', { dur: 0.4, gain: 0.2 }); cue(st + ey, 'slide', { dur: 0.3, gain: 0.2 });
  }

  // ── 10b · LOOP "can water." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('can', 9), wa = Wx('water.', 9) - st, Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 macro (fingertip on the rail, splinter, x-ray lens; scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card top left from ~0.1 s: BODY FILES + FOLLOW, eye badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, {});
        badge(250, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(250, 180, pop(lt, 0.3), t, 36);
        K.slEyeBadge(130, 330, 0.45, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 290, 330, 34, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + wa, 'pop', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
