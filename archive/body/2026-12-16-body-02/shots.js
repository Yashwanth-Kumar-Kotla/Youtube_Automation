// WHAT HAPPENS WHEN CONCERTS MAKE YOUR EARS RING?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): night street outside a concert venue (lit doorway + bulbs on the left, music notes
// drifting out), the hero just outside, wincing, right hand cupped over his right ear, a yellow wristband; yellow wavy whine
// rings fan out from that ear; a cyan-ringed x-ray window (left, tail into his head) shows the cochlea coil with its hair-cell
// tufts, three of them already bent + grey (rewatch: the damage the video reveals on line 6).
// The loop shot draws the same scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart
// from the end-card badges. Cuts sit on caption-chunk starts (word start - 0.05). No injury imagery, no earplug/brand advice.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, ell, bigText, TAU } from './core/lib.js';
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
  const zoomed = (Z, ZC, SC, fn) => { ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]); fn(); ctx.restore(); };
  const toScr = (Z, ZC, SC, p) => [SC[0] + (p[0] - ZC[0]) * Z, SC[1] + (p[1] - ZC[1]) * Z];

  // ── the hook set: night street, hero outside the venue ──
  const HX = 560, HY = 1150, HS = 1.45;
  const hp = (lx, ly, x = HX, y = HY, s = HS) => [x + lx * s, y + ly * s];     // man-local → screen
  const HOOK_CAM = [540, 760];
  const LENS = [215, 560], LR = 140, BENT = [5, 9, 12];
  const BAND = '#E0A040', BAND_D = '#C8862E';
  const RING_L = [180, -345];                                   // ring origin (man-local), just past the cupped right hand
  const wristband = (pose, x = HX, y = HY, s = HS, side = 1) => {
    const e = [pose.e[0] * side, pose.e[1]], h = [pose.h[0] * side, pose.h[1]];
    const w = [lerp(e[0], h[0], 0.74), lerp(e[1], h[1], 0.74)], ang = Math.atan2(h[1] - e[1], h[0] - e[0]);
    ctx.save(); ctx.translate(x + w[0] * s, y + w[1] * s); ctx.rotate(ang); ctx.scale(s, s);
    rr(-13, -27, 26, 54, 8); ctx.fillStyle = BAND_D; ctx.fill(); rr(-13, -27, 16, 54, [8, 0, 0, 8]); ctx.fillStyle = BAND; ctx.fill();
    ctx.restore();
  };
  // the hero on the street. arm = right arm pose (ear cup by default), armL = left arm
  const hero = (o = {}) => {
    const { x = HX, y = HY, s = HS, arm = K.ARM.ear, armL = K.ARM.down, eyes = 'squeeze', brow = 0.15, frown = true, mouth = 'wavy', look = 0, band = true } = o;
    K.man({ x, y, s, arm, armL, eyes, brow, frown, mouth, look });
    if (band) wristband(arm, x, y, s);
  };
  const lensTail = (L = LENS, R = LR, to = hp(-96, -380)) => {
    ctx.beginPath(); ctx.moveTo(L[0] + R * 0.8, L[1] - 50); ctx.lineTo(to[0], to[1]); ctx.lineTo(L[0] + R * 0.8, L[1] + 50); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.cyan; ctx.fill();
  };
  // frame-1 picture; extras (all 0 at frame 0): flare = whine spike
  const hookScene = (t, { flare = 0, armL = K.ARM.down, eyes, brow, frown, mouth } = {}) => {
    K.tnStreet(t, { door: 1, notes: 1 });
    hero({ armL, eyes, brow, frown, mouth });
    lensTail();
    K.tnCochleaLens(LENS[0], LENS[1], LR, { bent: BENT, t });
    const [rx, ry] = hp(...RING_L);
    K.tnRings(rx, ry, t, { ang: -0.1, spread: 0.6, reach: 185, flare, n: 4 });
  };

  // ── 1 · HOOK "What happens when concerts make your ears ring?" ──
  {
    const co = Wx('concerts', 0), ri = Wx('ring?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: night street outside the venue (lit door + bulbs left, music notes), hero wincing with his right hand cupped over his ear, yellow wristband, yellow whine rings fan out of that ear; x-ray window (left) shows the cochlea with 3 grey bent tufts (rewatch); notes swell on "concerts", rings flare on "ring"',
      draw(lt, d, t) { hookScene(t, { flare: blip(lt, ri, 0.5) }); } });
    cue(co, 'pop', { gain: 0.25 }); cue(ri, 'alarm', { dur: 0.4, gain: 0.12 });
  }

  // ── 2a · "Show's over, but the whine isn't." (doors shut behind him, the whine spikes) ──
  {
    const st = at("show's", 1), ov = Wx('over,', 1) - st, wh = Wx('whine', 1) - st, is = Wx("isn't.", 1) - st;
    const Z = 1.25, ZC = hp(0, -330), SC = [600, 700];
    add({ id: 'S02', at: st, cam: [600, 640], zoom: 0.04, note: 'closer on the hero (on screen at the cut), the venue door behind him on the left, hand down, eyes open; on "over" the doors slide shut, the light and notes go; on "whine" his hand flies to his ear, eyes squeeze, yellow rings flare + "EEEEE!"; bounce on "isn\'t"',
      draw(lt, d, t) {
        const shut = eio(seg(lt, ov - 0.1, ov + 0.3)), up = eo(seg(lt, wh - 0.15, wh + 0.1)), on = lt > wh;
        const arm = K.armPose(K.ARM.down, K.ARM.ear, up);
        zoomed(Z, ZC, SC, () => {
          K.tnStreet(t, { door: 1 - shut, notes: 1 - shut });
          hero({ arm, eyes: on ? 'squeeze' : 'n', brow: on ? 0.15 : 0.4, frown: on, mouth: on ? 'wavy' : 'flat', band: true });
        });
        const [rx, ry] = toScr(Z, ZC, SC, hp(...RING_L));
        K.tnRings(rx, ry, t, { ang: -0.75, spread: 0.45, reach: 95, a: eo(seg(lt, wh - 0.05, wh + 0.2)) * (0.35 + 0.65 * up), flare: blip(lt, is, 0.4) });
        if (on) bigText('EEEEE!', 760, 300, 104, C.yellow, -0.1, eob(seg(lt, wh, wh + 0.2)) * (1 + 0.06 * blip(lt, is, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + ov, 'thud', { gain: 0.5 }); cue(st + wh, 'alarm', { dur: 0.7, gain: 0.16 }); cue(st + is, 'pop', { gain: 0.3 });
  }

  // option pills (guess + answer): A REAL SOUND (speaker) / B FAKE (dotted ghost speaker)
  const PA = [300, 175], PB = [300, 290], PS = 40;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'REAL SOUND', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'FAKE', PB[0] - 95, PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.tnSpeakerIcon(PA[0] + wa / 2 + 66, PA[1] + 2, 0.72 * a); ctx.restore(); }
    if (b > 0) K.tnGhostSpeaker(PB[0] - 95 + wb / 2 + (check > 0 ? 118 : 62), PB[1] + 2, 0.72 * b);
    if (xA > 0) { const cx = PA[0] - wa / 2 + 34, k = 24 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 11); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 11); }
  };

  // ── 2b · GUESS "Real sound, or fake? Guess." ──
  {
    const st = at('real', 1), re = Wx('real', 1) - st, fa = Wx('fake?', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.15, ZC = hp(0, -300), SC = [560, 760];
    add({ id: 'S03', at: st, cam: [540, 620], zoom: 0.04, note: 'guess: medium on the hero (on screen at the cut), still cupping his ear with the rings, eyes up at the options; small A REAL SOUND (+ speaker icon) pops on "Real", B FAKE (+ dotted ghost speaker) on "fake"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        zoomed(Z, ZC, SC, () => { K.tnStreet(t, { door: 0, notes: 0 }); hero({ eyes: 'n', brow: 0.7, frown: false, mouth: 'flat', look: -0.6 }); });
        const [rx, ry] = toScr(Z, ZC, SC, hp(...RING_L));
        K.tnRings(rx, ry, t, { ang: -0.1, spread: 0.5, reach: 140 });
        const bb = blip(lt, gu, 0.3);
        pills({ a: pop(lt, re - 0.02), b: pop(lt, fa - 0.02), ha: blip(lt, re, 0.4) + bb, hb: blip(lt, fa, 0.4) + bb });
        K.pill('?', 900, 240, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.6 }); cue(st + fa, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · "Deep in your ear, a snail-shaped coil holds hair cells." (into the window: the cochlea) ──
  const COIL = [560, 640], COIL_S = 2.15;
  {
    const st = at('deep', 2), ea = Wx('ear,', 2) - st, sn = Wx('snail-shaped', 2) - st, co = Wx('coil', 2) - st, ha = Wx('hair', 2) - st, ce = Wx('cells.', 2) - st, SW = 0.42;
    add({ id: 'S04', at: st, cam: [560, 660], zoom: 0.05, note: 'the frame-1 street (on screen at the cut) crash-zooms into the x-ray window (0.42 s), then the cochlea coil fills the screen (x-ray film; 3 grey bent tufts = the rewatch damage); the coil bounces on "snail-shaped", turns a little on "coil"; tufts light up yellow + HAIR CELLS pill on "hair"',
      draw(lt, d, t) {
        if (lt < SW) {
          const z = lerp(1, 5.5, eio(seg(lt, 0, SW)));
          zoomed(z, LENS, [540, 760], () => hookScene(t));
        } else {
          K.xray(t);
          const s = COIL_S * lerp(1.25, 1, eo(seg(lt, SW, SW + 0.3))) * (1 + 0.08 * blip(lt, sn, 0.45));
          ctx.save(); ctx.translate(COIL[0], COIL[1]); ctx.rotate(0.18 * Math.sin(Math.PI * seg(lt, co, co + 0.6))); ctx.translate(-COIL[0], -COIL[1]);
          K.tnCochlea(COIL[0], COIL[1], s, { bent: BENT, lit: eo(seg(lt, ha - 0.05, ha + 0.25)), t, sway: 0.6 });
          ctx.restore();
          K.pill('HAIR CELLS', 540, 1060, 56, C.yellow, C.ink, pop(lt, ha - 0.03) * (1 + 0.06 * blip(lt, ce, 0.3)));
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.4 }); cue(st + SW, 'pop', { gain: 0.35 }); cue(st + sn, 'boing', { gain: 0.3 }); cue(st + ha, 'sparkle', { dur: 0.6, gain: 0.35 }); cue(st + ha + 0.05, 'pop', { gain: 0.5 });
  }

  // ── 4 · "Each wears a wispy bundle that sways with sound." (one hair cell, macro) ──
  {
    const st = at('each', 3), wi = Wx('wispy', 3) - st, bu = Wx('bundle', 3) - st, sw = Wx('sways', 3) - st, so = Wx('sound.', 3) - st;
    const CX = 560, CY = 740, CS = 1.5;
    add({ id: 'S05', at: st, cam: [560, 700], zoom: 0.05, note: 'macro of one hair cell (on screen at the cut; two smaller neighbours low left/right) on x-ray film; its white staircase bundle glows on "wispy", BUNDLE tag on "bundle"; white sound rings roll in from the left and the bundle sways in time from "sways"',
      draw(lt, d, t) {
        K.xray(t);
        rr(-300, 1040, W + 600, 60, 30); ctx.fillStyle = C.pinkDark; ctx.fill();
        const swing = eo(seg(lt, sw - 0.15, sw + 0.2)), wave = Math.sin(t * 7.5) * swing;
        for (const [x, y] of [[150, 910], [960, 910]]) K.tnHairCell(x, y, 0.8, { sway: wave * 0.8 });
        const top = K.tnHairCell(CX, CY, CS, { sway: wave, lit: blip(lt, wi, 0.6) });
        K.tnRings(90, CY - 130, t, { ang: 0, spread: 0.5, reach: 300, col: C.white, a: eo(seg(lt, sw - 0.3, sw)) });
        K.tag('BUNDLE', 820, 300, lerp(CX + 20, top[0], 0.5), CY - 160, 52, pop(lt, bu - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + bu, 'pop', { gain: 0.5 }); cue(st + sw, 'slide', { dur: 0.9, gain: 0.25 });
  }

  // ── 5 · RELATABLE "Ever said "What?" all night long?" (back seat of a car at night) ──
  {
    const st = at('ever', 4), wh = Wx('what', 4) - st, ni = Wx('night', 4) - st, lo = Wx('long?', 4) - st;
    const CXc = 430, CYc = 910, CSc = 1.5;
    const LEAN = { e: [250, -150], h: [150, -330] };
    add({ id: 'S06', at: st, cam: [600, 420], zoom: 0.05, note: 'relatable: side cutaway of a car at night (city lights through the windows), a friend (blond, glasses) talking in the front seat with grey muffled sound waves, the hero in the back seat leaning in, hand cupped at his ear (on screen at the cut); big WHAT? bubble on "What"; it bounces again on "long"',
      draw(lt, d, t) {
        K.chNightBg(H + 10, { city: 760 });
        ctx.fillStyle = '#2B2F3A'; ctx.fillRect(-300, 1000, W + 600, H);
        ctx.fillStyle = '#3A3F4C'; ctx.fillRect(-300, 1000, W + 600, 16);
        K.carInside(CXc, CYc, CSc);
        const f = K.carSeat(CXc, CYc, CSc, 'front'), b = K.carSeat(CXc, CYc, CSc, 'back');
        const talk = Math.sin(t * 13) > 0;
        K.man({ ...f, sit: true, hairCol: '#C8862E', glasses: true, look: 1, eyes: 'n', mouth: talk ? 'o' : 'smile', brow: 0.3 });
        const lean = eo(seg(lt, 0, 0.3));
        K.man({ x: b.x - 30 * lean, y: b.y, s: b.s, sit: true, armL: LEAN, eyes: lt > wh ? 'n' : 'n', brow: 0.8, frown: lt > wh, mouth: lt > wh && lt < wh + 0.5 ? 'o' : 'flat', look: -1 });
        wristband(LEAN, b.x - 30 * lean, b.y, b.s, -1);
        K.carBody(CXc, CYc, CSc, { t, handles: false });
        const fm = [f.x + 70 * f.s, f.y - 280 * f.s];
        K.soundWaves(fm[0] + 20, fm[1], 0, t, 1, 1, 0.55);
        K.textBubble('WHAT?', 800, 165, 290, 140, b.x + 40, b.y - 300 * b.s, pop(lt, wh - 0.03) * (1 + 0.1 * blip(lt, lo, 0.35)), 80);
      } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.6 }); cue(st + ni, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + lo, 'boing', { gain: 0.3 });
  }

  // the hair-cell row inside (re-hook + damage)
  const rowBase = (y) => { rr(-300, y, W + 600, 90, 30); ctx.fillStyle = C.pinkDark; ctx.fill(); rr(-300, y, W + 600, 22, 11); ctx.fillStyle = C.pink; ctx.fill(); };

  // ── 6a · RE-HOOK "But here's the catch: too loud, and" (inside: a speaker stack aims at the hair cells) ──
  const SPK = [215, 1120], SPK_S = 0.85, BLAST = [370, 660];
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, ca = Wx('catch:', 5) - st, to = Wx('too', 5) - st, lo = Wx('loud,', 5) - st;
    const cells = [[540, 820], [730, 820], [920, 820]];
    add({ id: 'S07', at: st, cam: [600, 700], zoom: 0.06, note: 'RE-HOOK, clear visual change: back inside on x-ray film, three hair cells swaying calmly on the right and a black speaker stack on the left (on screen at the cut, thump-bounce in 0.3 s); yellow burst on "here\'s"; red warning sign + red edge flash on "catch"; on "too"/"loud" the speaker pumps and red shock rings blast across at the cells',
      draw(lt, d, t) {
        K.xray(t);
        rowBase(1000);
        const blast = lt > to - 0.05 ? 1 : 0, beat = blast ? Math.max(0, Math.sin(t * 22)) : 0;
        for (const [i, [x, y]] of cells.entries()) K.tnHairCell(x, y, 0.82, { sway: Math.sin(t * 6 + i) * 0.5 + (blast ? 0.6 * eo(seg(lt, lo, lo + 0.3)) * (0.6 + 0.4 * Math.sin(t * 20 + i)) : 0) });
        K.tnSpeakerStack(SPK[0], SPK[1], SPK_S * lerp(0.9, 1, eob(seg(lt, 0.03, 0.3))), { beat });
        if (blast) K.tnRings(BLAST[0], BLAST[1], t * 1.6, { ang: 0.1, spread: 0.5, reach: 640, col: C.red, wob: 0, w: 1.3, a: eo(seg(lt, to - 0.05, to + 0.15)), flare: blip(lt, lo, 0.5) });
        K.burst(880, 330, 1.4, blip(lt, he, 0.5));
        if (lt > ca) {
          ctx.save(); ctx.globalAlpha = 0.35 * (1 - seg(lt, ca, ca + 0.4)); ctx.lineWidth = 60; ctx.strokeStyle = C.red; ctx.strokeRect(0, 0, W, H); ctx.restore();
          K.warning(560, 330, 0.62 * eob(seg(lt, ca, ca + 0.25)));
        }
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'thud', { gain: 0.5 }); cue(st + he, 'pop', { gain: 0.3 }); cue(st + ca, 'slam', { gain: 0.6 }); cue(st + to, 'alarm', { dur: 0.9, gain: 0.18 }); cue(st + lo, 'thud', { gain: 0.6 });
  }

  // ── 6b · "those bundles get damaged." (the blast knocks the bundles flat, two go limp + grey) ──
  {
    const st = at('those', 5), bu = Wx('bundles', 5) - st, ge = Wx('get', 5) - st, da = Wx('damaged.', 5) - st;
    const cells = [[230, 760], [540, 760], [850, 760]], LIMP = [0, 2];
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'closer on three hair cells (on screen at the cut), red shock rings still rolling in from the left; yellow rings round the bundles on "bundles"; on "get" they are knocked flat and splay; on "damaged" the outer two go limp + grey, red flash + red rings',
      draw(lt, d, t) {
        K.xray(t);
        rowBase(1010);
        const hit = eio(seg(lt, ge - 0.1, ge + 0.2)), dead = eo(seg(lt, da - 0.05, da + 0.4));
        for (const [i, [x, y]] of cells.entries()) {
          const lim = LIMP.includes(i) ? dead : 0;
          const top = K.tnHairCell(x, y, 1.12, { sway: (1 - hit) * (0.5 + 0.4 * Math.sin(t * 20 + i)), bend: hit, limp: lim });
          K.hiRing(x + 10, y - 90, 130, 120, blip(lt, bu, 0.5));
          if (lim > 0) { ctx.save(); ctx.globalAlpha = clamp(lim) * (1 - seg(lt, da + 0.6, da + 1.2) * 0.5); ctx.beginPath(); ctx.ellipse(x + 30, y - 70, 140, 110, 0, 0, TAU); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore(); }
        }
        K.tnRings(-60, 600, t * 1.6, { ang: 0.05, spread: 0.45, reach: 520, col: C.red, wob: 0, w: 1.3, a: 1 - seg(lt, da, da + 0.5) });
        if (lt > da) { ctx.save(); ctx.globalAlpha = 0.3 * (1 - seg(lt, da, da + 0.45)); ctx.fillStyle = C.red; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + bu, 'pop', { gain: 0.4 }); cue(st + ge, 'slam', { gain: 0.7 }); cue(st + da, 'alarm', { dur: 0.5, gain: 0.18 });
  }

  // ── 7 · "Birds regrow theirs. You can't. Gone for good." (split screen) ──
  {
    const st = at('birds', 6), bi = Wx('birds', 6) - st, re = Wx('regrow', 6) - st, yo = Wx('you', 6) - st, ca = Wx("can't.", 6) - st, go = Wx('gone', 6) - st, gd = Wx('good.', 6) - st;
    const TOPY = 130, TOPH = 470, BOTY = 640, BOTH = 480;
    const tops = [600, 750, 900];
    add({ id: 'S09', at: st, cam: [540, 620], zoom: 0.04, note: 'split screen (on screen at the cut): top panel a cartoon bird + its three hair cells, bottom panel the hero\'s head + his three flattened grey bundles (dimmed until "You"); on "regrow" the bird\'s bundles sprout back up with green sprout icons + green check; on "You" the bottom lights up, red X on "can\'t"; on "Gone" his grey bundles shrink away; tiny NIDCD tag',
      draw(lt, d, t) {
        plain(C.bg);
        rr(40, TOPY, 1000, TOPH, 40); ctx.fillStyle = '#E3F1DF'; ctx.fill();
        rr(40, BOTY, 1000, BOTH, 40); ctx.fillStyle = '#ECE6DC'; ctx.fill();
        // top: bird
        K.tnBird(230, 380, 0.85, { t, sc: pop(lt, 0.03, 0.25) });
        const grow = eo(seg(lt, re - 0.05, re + 0.6));
        for (const [i, x] of tops.entries()) {
          K.tnHairCell(x, 460, 0.5, { sprout: lerp(0.08, 1, clamp(grow * 1.3 - i * 0.15)), sway: Math.sin(t * 6 + i) * 0.3 * grow });
          K.tnSprout(x + 62, 560, 0.5, pop(lt, re + 0.1 + i * 0.1, 0.25));
        }
        K.checkMark(970, 200, 0.7, pop(lt, re + 0.35));
        // bottom: the hero
        const on = clamp(eo(seg(lt, yo - 0.1, yo + 0.15)) * 0.6 + 0.4);
        ctx.save(); ctx.globalAlpha = on;
        K.heroHead(230, 880, 0.95, { eyes: lt > ca ? 'wide' : 'n', brow: lt > ca ? 0.9 : 0.4, mouth: lt > ca ? 'o' : 'flat', frown: false });
        const gone = eo(seg(lt, go - 0.05, gd + 0.3));
        for (const [i, x] of tops.entries()) K.tnHairCell(x, 960, 0.5, { bend: 1, limp: 0.85, sprout: lerp(1, 0.12, gone) });
        ctx.restore();
        if (lt > ca) K.redX(970, 730, 0.17, eo(seg(lt, ca, ca + 0.15)));
        K.pill('NIDCD', 170, 1078, 30, C.ink, C.white, pop(lt, yo, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + re, 'sparkle', { dur: 0.6, gain: 0.35 }); cue(st + re + 0.35, 'pop', { gain: 0.5 }); cue(st + yo, 'pop', { gain: 0.3 }); cue(st + ca, 'slam', { gain: 0.5 }); cue(st + go, 'zip', { gain: 0.3 });
  }

  // ── 8 · "Damaged cells can't send sound to your brain." (the line to the brain goes quiet) ──
  {
    const st = at('damaged', 7), cs = Wx("can't", 7) - st, se = Wx('send', 7) - st, so = Wx('sound', 7) - st, br = Wx('brain.', 7) - st;
    const NV = [[440, 960], [640, 995], [840, 930], [890, 790], [800, 660]];
    const BR = [700, 470], BS = 0.72;
    add({ id: 'S10', at: st, cam: [560, 700], zoom: 0.05, note: 'x-ray film (on screen at the cut): two damaged grey hair cells bottom left, a nerve cord running from them up to the brain (top right); on "can\'t" a yellow signal blip leaves the cells, on "send" it fizzles out halfway (small grey puff) and the cord greys; on "sound" a grey crossed-out note; on "brain" the brain dims + red NO SIGNAL pill (left of the brain)',
      draw(lt, d, t) {
        K.xray(t);
        rowBase(1020);
        for (const [x, y] of [[160, 840], [370, 840]]) K.tnHairCell(x, y, 0.8, { bend: 1, limp: 0.85, sprout: 0.9 });
        const quiet = eo(seg(lt, se + 0.2, se + 0.5));
        const dim = eo(seg(lt, br - 0.05, br + 0.3));
        K.tnBrain(BR[0], BR[1], BS, { t, dim });
        const nAt = K.nerve(NV, lt > cs && lt < se + 0.25 ? lerp(0, 0.42, seg(lt, cs, se + 0.2)) : -1, 1);
        if (quiet > 0) { ctx.save(); ctx.globalAlpha = quiet; line(NV, '#5E5A55', 22); line(NV, '#8E877B', 9); ctx.restore(); }
        const fz = blip(lt, se + 0.2, 0.4);
        if (fz > 0) { const q = nAt(0.42); ctx.save(); ctx.globalAlpha = fz; for (let k = 0; k < 6; k++) { const an = k * TAU / 6; circle(q[0] + Math.cos(an) * 40 * fz, q[1] + Math.sin(an) * 40 * fz - 10, 10, '#8E877B'); } ctx.restore(); }
        const ns = pop(lt, so - 0.03);
        if (ns > 0) { ctx.save(); ctx.translate(560, 800); ctx.scale(ns, ns); K.tnNote(-10, 40, 1.7); line([[-70, -110], [90, 80]], C.ink, 30); line([[-70, -110], [90, 80]], C.red, 16); ctx.restore(); }
        K.pill('NO SIGNAL', 250, 470, 50, C.red, C.white, pop(lt, br - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + cs, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + se + 0.2, 'pop', { gain: 0.3 }); cue(st + so, 'pop', { gain: 0.4 }); cue(st + br, 'thud', { gain: 0.5 });
  }

  // ── 9a · ANSWER "Answer: fake. Nobody else hears it." (street: only he hears it) ──
  const CMT = [560, 430];
  const cm0 = Wx('fake.', 8) + 0.15, cm1 = cm0 + 1.42;          // COMMENT A OR B window (film time)
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, fk = Wx('fake.', 8) - st, nb = Wx('nobody', 8) - st, hr = Wx('hears', 8) - st;
    const H2 = [650, 1150, 1.3], F2 = [245, 1150, 1.2];
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.04, note: 'ANSWER: the street again (on screen at the cut): the hero (right) cupping his ringing ear, a calm friend (left, blond, overalls) beside him; A / B pills at lt 0.03; on "fake" B gets the green check, A dims with a grey X; COMMENT A OR B pill (never voiced) just after "fake" for ~1.4 s; on "Nobody" the friend looks over with a "?"; on "hears" the hero\'s rings flare, nothing at the friend\'s ear',
      draw(lt, d, t) {
        K.tnStreet(t, { door: 0, notes: 0 });
        K.man({ x: F2[0], y: F2[1], s: F2[2], hairCol: '#C8862E', glasses: true, overalls: true, look: lt > nb ? 1 : 0, eyes: 'n', brow: lt > nb ? 0.8 : 0.3, mouth: lt > nb ? 'flat' : 'smile' });
        hero({ x: H2[0], y: H2[1], s: H2[2] });
        const [rx, ry] = hp(...RING_L, ...H2);
        K.tnRings(rx, ry, t, { ang: -0.1, spread: 0.5, reach: 125, flare: blip(lt, hr, 0.5) });
        K.pill('?', 110, 520, 64, C.white, C.ink, pop(lt, nb - 0.03));
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, fk, 0.3), dimA: eo(seg(lt, fk, fk + 0.3)), xA: eo(seg(lt, fk + 0.05, fk + 0.3)), hb: blip(lt, fk, 0.4) });
        const tt = st + lt;
        K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.3 }); cue(st + fk, 'pop', { gain: 0.7 }); cue(st + fk + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 }); cue(st + nb, 'pop', { gain: 0.3 }); cue(st + hr, 'alarm', { dur: 0.35, gain: 0.12 });
  }

  // ── 9b · "Your brain makes it up." (the hearing area lights up and rings on its own) ──
  {
    const st = at('your', 8), br = Wx('brain', 8) - st, mk = Wx('makes', 8) - st, up = Wx('up.', 8) - st;
    const BR = [560, 640], BS = 1.15;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'x-ray film, a big brain (on screen at the cut); its hearing area lights up yellow + AUDITORY CORTEX pill (top) on "brain"; on "makes" it sends out its own yellow ring waves (no outside source); burst on "up"',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.tnBrain(BR[0], BR[1], BS, { t, lit: eo(seg(lt, br - 0.05, br + 0.2)), ring: eo(seg(lt, mk - 0.1, mk + 0.2)) });
        K.burst(P[0], P[1], 1.6, blip(lt, up, 0.45));
        K.pill('AUDITORY CORTEX', 540, 190, 54, C.yellow, C.ink, pop(lt, br - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.6 }); cue(st + mk, 'alarm', { dur: 0.6, gain: 0.14 }); cue(st + up, 'boing', { gain: 0.3 });
  }

  // ── 10 · "Hearing may bounce back. The damage may stay." (meter refills, one bundle stays bent) + FOLLOW ──
  {
    const st = at('hearing', 9), be = Wx('bounce', 9) - st, bk = Wx('back.', 9) - st, dm = Wx('damage', 9) - st, sy = Wx('stay.', 9) - st;
    const MX = [860, 530], LX = [800, 935], LRr = 165;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.04, note: 'next day, the hero at home (on screen at the cut) with a hearing meter beside him (low, red); on "bounce" it refills to green and he smiles; on "damage" an x-ray lens pops below the meter: four hair bundles, one still bent + grey; red ring on it on "stay"; + FOLLOW pill at lt 0.3 (~80%)',
      draw(lt, d, t) {
        plain(C.bg);
        rr(600, 200, 360, 300, 22); ctx.fillStyle = C.white; ctx.fill(); rr(620, 220, 320, 260, 12); ctx.fillStyle = C.sky; ctx.fill();
        ell(700, 300, 60, 24, C.white); ell(745, 288, 42, 28, C.white); ctx.fillStyle = C.white; ctx.fillRect(773, 220, 14, 260);
        rr(90, 330, 190, 140, 10); ctx.fillStyle = C.ink; ctx.fill(); rr(104, 344, 162, 112, 4); ctx.fillStyle = '#F7D88A'; ctx.fill();
        circle(230, 380, 22, C.yellow);
        const fill = eio(seg(lt, be - 0.1, bk + 0.25)), worried = lt > dm;
        K.man({ x: 380, y: 1150, s: 1.4, eyes: worried ? 'wide' : 'n', brow: worried ? 0.9 : 0.4, mouth: worried ? 'o' : fill > 0.5 ? 'smile' : 'flat', look: 1 });
        K.tnMeter(MX[0], MX[1], 0.82, { level: lerp(0.25, 1, fill), hi: blip(lt, bk, 0.4) });
        const ls = pop(lt, dm - 0.06, 0.3);
        if (ls > 0) {
          ctx.save(); ctx.translate(LX[0], LX[1]); ctx.scale(ls, ls);
          circle(0, 0, LRr + 24, C.ink); circle(0, 0, LRr + 13, C.cyan);
          ctx.save(); ctx.beginPath(); ctx.arc(0, 0, LRr, 0, TAU); ctx.clip(); ctx.fillStyle = C.xnavy; ctx.fillRect(-LRr, -LRr, 2 * LRr, 2 * LRr);
          rr(-LRr, 70, 2 * LRr, 120, 0); ctx.fillStyle = C.pinkDark; ctx.fill();
          for (let i = 0; i < 3; i++) K.tnHairCell(-96 + i * 96, 72, 0.8, { body: false, sway: Math.sin(t * 6 + i) * 0.3, bend: i === 1 ? 1 : 0, limp: i === 1 ? 0.85 : 0 });
          ctx.restore(); ctx.restore();
          const rg = lt > sy ? clamp((lt - sy) * 4) : 0;
          if (rg > 0) { ctx.save(); ctx.globalAlpha = rg; ctx.beginPath(); ctx.arc(LX[0] + 25, LX[1] - 5, 80, 0, TAU); ctx.lineWidth = 20; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 10; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore(); }
        }
        K.followPill(330, 1085, pop(lt, 0.3), t, 46);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'pop', { gain: 0.3 }); cue(st + be, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + bk, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + dm, 'pop', { gain: 0.5 }); cue(st + sy, 'thud', { gain: 0.4 });
  }

  // ── 11a · TEASE "Next Body File: shaving. Does" (morning mirror: stubble + razor) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, sh = Wx('shaving.', 10) - st;
    const MX0 = 70, MY0 = 60, MX1 = 1010, MY1 = 1100, MH = 520, MY = 1150;
    add({ id: 'S14', at: st, cam: [540, 600], zoom: 0.04, note: 'tease (cut on "Next"): next morning, we are the bathroom mirror: the hero (on screen at the cut) rubs his stubbly jaw, a razor held low at his chest (away from his face), a faint ring line still by his ear; razor badge + NEXT pill at lt 0.05 (top left), BODY FILES badge (top) on "Body"; on "shaving" the razor glints and the badge bounces',
      draw(lt, d, t) {
        K.thTiles();
        K.ppMirrorGlass(MX0, MY0, MX1, MY1);
        ctx.save(); ctx.beginPath(); ctx.rect(MX0, MY0, MX1 - MX0, MY1 - MY0); ctx.clip();
        const rub = Math.sin(t * 9) * 8;
        const jaw = { e: K.ARM.tnJaw.e, h: [K.ARM.tnJaw.h[0], K.ARM.tnJaw.h[1] + rub * 0.4] };
        K.man({ x: MH, y: MY, s: 1.45, armL: jaw, arm: K.ARM.tnHold, eyes: 'n', brow: 0.6, mouth: 'flat', look: 0,
          holding: (x, y) => K.tnRazor(x + 34, y + 14, 0.75, 0.9) });
        K.tnStubble(MH, MY - 350 * 1.45, 1.45);
        const [ex, ey] = hp(118, -336, MH, MY, 1.45);
        K.tnRings(ex + 10, ey, t, { ang: -0.2, spread: 0.45, reach: 120, a: 0.9, n: 2, w: 0.8 });
        ctx.restore();
        K.thMirrorFrame(MX0, MY0, MX1, MY1);
        const [gx, gy] = hp(190 + Math.sin(0.9) * 160, -70 - Math.cos(0.9) * 160, MH, MY, 1.45);
        K.sparkle4(gx, gy, 46 * blip(lt, sh, 0.5), 1, 0.3);
        K.tnRazorBadge(215, 330, 0.62, pop(lt, 0.03, 0.25) * (1 + 0.1 * blip(lt, sh, 0.35)), t);
        K.pill('NEXT', 215, 500, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(560, 150, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + sh, 'sparkle', { dur: 0.4, gain: 0.35 });
  }

  // ── 11b · LOOP "stubble grow back thicker?" (frame-1 street) + end card ──
  {
    const st = at('stubble', 10), sb = Wx('stubble', 10) - st, th = Wx('thicker?', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 street framing (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); on "stubble" his free left hand rubs his jaw, then drops back by ~0.8 s before the end = the exact frame-1 picture; end card top right from ~0.1 s: BODY FILES + FOLLOW, razor badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const rub = eio(seg(lt, sb - 0.2, sb + 0.15)) * (1 - eio(seg(lt, th - 0.05, th + 0.4)));
        const jaw = K.ARM.tnJaw, armL = K.armPose(K.ARM.down, { e: jaw.e, h: [jaw.h[0], jaw.h[1] + Math.sin(t * 9) * 6 * rub] }, rub);
        hookScene(tl, { armL });
        badge(800, 100, pop(lt, 0.1, 0.3), 34);
        K.followPill(800, 185, pop(lt, 0.3), t, 36);
        K.tnRazorBadge(655, 300, 0.42, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 840, 300, 36, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'thud', { gain: 0.3 }); cue(st + th, 'boing', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
