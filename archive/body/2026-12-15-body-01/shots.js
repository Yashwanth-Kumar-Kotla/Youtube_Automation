// WHAT HAPPENS WHEN YOU GET A SORE THROAT?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero at the breakfast table mid-swallow, wincing hard, left hand on his throat,
// a mug in the right hand, red pain zaps at the throat; a cyan-ringed throat window (left, with a tail into his neck) shows two
// red, puffy tonsils, labelled GERM TRAPS (the label wears a tiny guard cap = rewatch: the same cap sits on one white blood
// cell inside the tonsil on line 7). A wooden door behind him on the right (shut): it slams on the tease.
// The loop shot draws the same scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart
// from the end-card badges. Cuts sit on caption-chunk starts (word start - 0.05). No medicine / treatment visuals, no gore,
// cartoon throat only, no blood rushing in.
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

  // ── the hook set: breakfast kitchen, hero at the table ──
  const HX = 600, HY = 1200, HS = 1.55, TOP = 1120;
  const hp = (lx, ly) => [HX + lx * HS, HY + ly * HS];          // man-local → screen
  const HOOK_CAM = [540, 760];
  const LENS = [215, 880], LR = 140;
  const MUG = [450, 1108];
  const mug = (t, slosh = 0, hop = 0) => {
    K.dwMug(MUG[0], MUG[1] - hop, 0.6, t);
    if (slosh > 0) for (let i = 0; i < 4; i++) { const u = clamp(slosh * 1.3 - i * 0.1), an = -2.3 + i * 0.5; if (u <= 0 || u >= 1) continue; const r = 40 + 90 * u; circle(MUG[0] + Math.cos(an) * r, MUG[1] - 40 + Math.sin(an) * r + 120 * u * u, 9, '#6B4A33'); }
  };
  const hero = (t, { door = 0, slam = 0, jump = 0, eyes = 'squeeze', brow = 0.15, frown = true, mouth = 'wavy', arm = K.ARM.srThroat, slosh = 0, look = 0 } = {}) => {
    K.srKitchen(t, { door, slam });
    K.man({ x: HX, y: HY - jump, s: HS, sit: true, eyes, brow, frown, mouth, look, arm, armL: K.ARM.down });
    K.srTable(TOP);
    mug(t, slosh, slosh > 0 && slosh < 1 ? 14 * Math.sin(Math.PI * slosh) : 0);
  };
  const STARTLE = { e: [230, -40], h: [240, -260] };   // hand flung up beside the head (startled)
  const ZAP_ANGS = [-1.0, -0.25, 0.5];
  const lensTail = () => {
    const [nx, ny] = hp(-26, -226);
    ctx.beginPath(); ctx.moveTo(LENS[0] + LR * 0.8, LENS[1] - 50); ctx.lineTo(nx, ny); ctx.lineTo(LENS[0] + LR * 0.8, LENS[1] + 50); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.cyan; ctx.fill();
  };
  const germLabel = (sc = 1, tgt = null) => {
    const lx = 215, ly = 668;
    if (tgt) { ctx.save(); ctx.globalAlpha = clamp(sc); line([[lx, ly + 20], tgt], C.ink, 7); ctx.restore(); }
    K.pill('GERM TRAPS', lx, ly, 40, C.ink, C.white, sc);
    if (sc > 0) K.srCap(lx - 118 * sc, ly - 26 * sc, 0.55 * sc, -0.25);
  };
  // frame-1 picture; extras (all 0 at frame 0): zap = extra zap flare, throb = tonsil throb
  const hookScene = (t, { zap = 0, throb = 0, jump = 0, eyes, brow, frown, mouth, arm, slosh = 0 } = {}) => {
    hero(t, { jump, eyes, brow, frown, mouth, arm, slosh });
    lensTail();
    const [zx, zy] = hp(66, -188 - jump / HS);
    K.painZap(zx, zy, 0.75 + 0.35 * zap, 1, t, ZAP_ANGS);
    const v = K.srThroatLens(LENS[0], LENS[1], LR, { swell: 0.85 + 0.15 * throb, t });
    germLabel(1, [v.L[0] + 4, v.L[1] - 22]);
  };

  // ── 1 · HOOK "What happens when you get a sore throat?" ──
  {
    const so = Wx('sore', 0), th = Wx('throat?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: hero at the breakfast table mid-swallow, wincing (eyes squeezed), left hand on his throat, mug in the right hand, red zaps at the throat; cyan-ringed throat window (left, tail into his neck) with two red puffy tonsils, GERM TRAPS label with a tiny guard cap (rewatch); zaps flare on "sore", tonsils throb on "throat"',
      draw(lt, d, t) { hookScene(t, { zap: blip(lt, so, 0.5), throb: blip(lt, th, 0.5) }); } });
    cue(so, 'alarm', { dur: 0.35, gain: 0.12 }); cue(th, 'pop', { gain: 0.35 });
  }

  // ── 2 · "Every swallow stings." (close on face + neck: gulp travels down, then the sting) ──
  {
    const st = at('every', 1), sw = Wx('swallow', 1) - st, sg = Wx('stings.', 1) - st;
    const Z = 1.75, ZC = hp(10, -250), SC = [540, 720];
    add({ id: 'S02', at: st, cam: SC, zoom: 0.05, note: 'close on his face + neck (same kitchen, on screen at the cut), eyes open, left hand down; on "swallow" a gulp bump slides down his neck; on "stings" his hand flies to his throat, eyes squeeze, red zaps flare',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const hit = eo(seg(lt, sg - 0.12, sg + 0.08)), on = lt > sg;
        hero(t, { eyes: on ? 'squeeze' : 'n', brow: on ? 0.15 : 0.35, frown: on, mouth: on ? 'wavy' : 'flat', arm: K.armPose(K.ARM.down, K.ARM.srThroat, hit) });
        const g = seg(lt, sw, sw + 0.45);
        if (g > 0 && g < 1) { const [gx, gy] = hp(0, lerp(-262, -200, g)); ell(gx, gy, 22, 16, C.skinShade); ell(gx, gy - 2, 18, 12, C.skin); }
        const [zx, zy] = hp(66, -188);
        K.painZap(zx, zy, 0.6 + 0.4 * blip(lt, sg, 0.5), on ? eob(seg(lt, sg, sg + 0.2)) : 0, t, ZAP_ANGS);
        ctx.restore();
        K.shockLines(560, 420, 200, blip(lt, sg, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + sw, 'gulp', { gain: 0.6 }); cue(st + sg, 'slam', { gain: 0.35 }); cue(st + sg + 0.05, 'alarm', { dur: 0.4, gain: 0.15 });
  }

  // option pills (guess + answer): A BAD SIGN (warning) / B BODY AT WORK (shield)
  const PA = [320, 170], PB = [320, 285], PS = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'BAD SIGN', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'BODY AT WORK', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.warning(PA[0] + wa / 2 + 50, PA[1] + 4, 0.24 * a); ctx.restore(); }
    if (b > 0) K.pcShield(PB[0] + wb / 2 + (check > 0 ? 135 : 52), PB[1] + 2, 0.2 * b);
    if (xA > 0) { const cx = PA[0] - wa / 2 + 37, k = 26 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 11); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 11); }
  };

  // ── 3 · GUESS "Bad sign, or your body at work? Guess." ──
  {
    const st = at('bad', 1), bd = Wx('bad', 1) - st, bo = Wx('body', 1) - st, wk = Wx('work?', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.22, ZC = hp(0, -250), SC = [560, 790];
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: medium on the hero (on screen at the cut), hand on throat, looking up at the options; small A BAD SIGN (+ warning) pops on "Bad", B BODY AT WORK (+ shield) on "body"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        hero(t, { eyes: 'n', brow: 0.7, frown: false, mouth: 'flat', look: -0.6 });
        ctx.restore();
        const bb = blip(lt, gu, 0.3);
        pills({ a: pop(lt, bd - 0.02), b: pop(lt, bo - 0.02), ha: blip(lt, bd, 0.4) + bb, hb: blip(lt, wk, 0.4) + bb });
        K.pill('?', 900, 230, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + bd, 'pop', { gain: 0.6 }); cue(st + bo, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // the big open-mouth view (lines 2, 5, re-hook start)
  const TV = [540, 780], TVS = 1.12;
  const faceBg = () => plain(C.skin);

  // ── 4 · "Two germ traps sit in your throat: tonsils." (into the open mouth) ──
  {
    const st = at('two', 2), tr = Wx('traps', 2) - st, th = Wx('throat:', 2) - st, to = Wx('tonsils.', 2) - st;
    add({ id: 'S04', at: st, cam: TV, zoom: 0.05, note: 'zoom into the open mouth (on screen at the cut, growing from 0.8 to full in 0.5 s): uvula, two tonsils either side of the throat; GERM TRAPS label with lines to both tonsils on "traps"; tonsils bounce on "throat"; yellow TONSILS pill (in the palate area above the uvula) on "tonsils"',
      draw(lt, d, t) {
        faceBg();
        const s = lerp(0.8, TVS, eo(seg(lt, 0, 0.5)));
        const v = K.srThroatView(TV[0], TV[1] + lerp(60, 0, eo(seg(lt, 0, 0.5))), s, { t });
        const tp = pop(lt, tr - 0.03);
        if (tp > 0) { ctx.save(); ctx.globalAlpha = clamp(tp); line([[392, 205], [v.L[0], v.L[1] - 40]], C.ink, 8); line([[688, 205], [v.R[0], v.R[1] - 40]], C.ink, 8); ctx.restore(); }
        K.pill('GERM TRAPS', 540, 190, 52, C.ink, C.white, tp);
        for (const p of [v.L, v.R]) K.hiRing(p[0], p[1], 90, 125, blip(lt, th, 0.5));
        K.pill('TONSILS', 540, 600, 38, C.yellow, C.ink, pop(lt, to - 0.03));   // in the pale palate area, clear of both lines
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + tr, 'pop', { gain: 0.6 }); cue(st + th, 'boing', { gain: 0.3 }); cue(st + to, 'pop', { gain: 0.6 });
  }

  // ── 5 · "They filter germs from your nose and mouth." (x-ray side cut) ──
  {
    const st = at('they', 3), fi = Wx('filter', 3) - st, ge = Wx('germs', 3) - st, no = Wx('nose', 3) - st, mo = Wx('mouth.', 3) - st;
    const X5 = 470, Y5 = 720, S5 = 0.95;
    add({ id: 'S05', at: st, cam: [520, 700], zoom: 0.05, note: 'x-ray side cut of the head (on screen at the cut): nose passage + mouth both run back to the throat, the red tonsil where they meet; TONSIL tag at lt 0.05; yellow ring on the tonsil on "filter"; germ dots stream in through the nose and the mouth from "germs" and get snagged on the tonsil; red arrows + NOSE / MOUTH pills on "nose" / "mouth"',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.srSideCut(X5, Y5, S5, { flowN: eio(seg(lt, ge - 0.1, ge + 1.4)), flowM: eio(seg(lt, ge + 0.2, mo + 0.5)), ring: blip(lt, fi, 0.7), t });
        ctx.save(); ctx.translate(r.nose[0] + 150, r.nose[1] + 12); ctx.scale(0.55, 0.55); K.arrow(0, 0, 260, Math.PI, eo(seg(lt, no - 0.05, no + 0.15))); ctx.restore();
        ctx.save(); ctx.translate(r.mouth[0] + 150, r.mouth[1] + 4); ctx.scale(0.55, 0.55); K.arrow(0, 0, 260, Math.PI, eo(seg(lt, mo - 0.05, mo + 0.15))); ctx.restore();
        K.pill('NOSE', 900, r.nose[1] - 100, 48, C.white, C.ink, pop(lt, no - 0.03));
        K.pill('MOUTH', 900, r.mouth[1] + 100, 48, C.white, C.ink, pop(lt, mo - 0.03));
        K.tag('TONSIL', 240, 1090, r.tonsil[0] - 20, r.tonsil[1] + 50, 46, pop(lt, 0.04, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.4 }); cue(st + ge, 'slide', { dur: 1.2, gain: 0.3 }); cue(st + no, 'pop', { gain: 0.5 }); cue(st + mo, 'pop', { gain: 0.5 }); cue(st + mo + 0.3, 'thud', { gain: 0.3 });
  }

  // ── 6 · RELATABLE "Ever woken up with a throat like sandpaper?" (night, in bed) ──
  {
    const st = at('ever', 4), wo = Wx('woken', 4) - st, th = Wx('throat', 4) - st, sa = Wx('sandpaper?', 4) - st;
    const BX = 600, BY = 1250, BS = 1.7, BL = [215, 880], BR = 140;
    const bp = (lx, ly) => [BX + lx * BS, BY + ly * BS];
    add({ id: 'S07', at: st, cam: [540, 760], zoom: 0.05, note: 'relatable: night bedroom, the hero sitting up in bed half asleep (on screen at the cut), throat window at lt 0.05 (left); eyes snap open on "woken"; hand to his throat on "throat"; on "sandpaper" a tan sandpaper grain wipes across the window and he winces',
      draw(lt, d, t) {
        K.spBedroom(1700, t, { shelf: false });
        rr(250, 820, 700, 1200, 30); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(270, 840, 660, 1200, 22); ctx.fillStyle = '#B5653F'; ctx.fill();
        ell(600, 1000, 330, 110, C.white); ell(600, 1030, 320, 80, '#DCD6CB');
        const awake = lt > wo, wince = lt > sa;
        const hand = eo(seg(lt, th - 0.2, th + 0.1));
        K.man({ x: BX, y: BY, s: BS, eyes: wince ? 'squeeze' : awake ? 'wide' : 'closed', brow: awake ? 0.6 : 0.1, frown: wince, mouth: wince ? 'wavy' : awake ? 'o' : 'flat', tired: awake ? 0.4 : 0.8,
          arm: K.armPose(K.ARM.down, K.ARM.srThroat, hand), armL: K.ARM.down });
        ctx.beginPath(); ctx.moveTo(-300, 1330); ctx.quadraticCurveTo(200, 1250, 560, 1280); ctx.quadraticCurveTo(860, 1300, W + 300, 1250);
        ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = '#9DCBE0'; ctx.fill();
        // window + tail
        const ls = pop(lt, 0.04, 0.25);
        if (ls > 0) {
          const [nx, ny] = bp(-26, -226);
          ctx.save(); ctx.globalAlpha = clamp(ls);
          ctx.beginPath(); ctx.moveTo(BL[0] + BR * 0.8, BL[1] - 50); ctx.lineTo(nx, ny); ctx.lineTo(BL[0] + BR * 0.8, BL[1] + 50); ctx.closePath();
          ctx.lineJoin = 'round'; ctx.lineWidth = 16; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.cyan; ctx.fill(); ctx.restore();
        }
        K.srThroatLens(BL[0], BL[1], BR, { swell: 0.5, sand: eo(seg(lt, sa - 0.05, sa + 0.4)), t, sc: ls });
        if (wince) { const [zx, zy] = bp(66, -188); K.painZap(zx, zy, 0.7, eob(seg(lt, sa, sa + 0.2)), t, ZAP_ANGS); }
      } });
    cue(st, 'whoosh'); cue(st + wo, 'boing', { gain: 0.25 }); cue(st + th, 'pop', { gain: 0.35 }); cue(st + sa, 'sizzle', { dur: 0.5, gain: 0.25 });
  }

  // ── 7 · "That's usually a virus, like a cold or flu." (one virus drops into the throat) ──
  {
    const st = at("that's", 5), vi = Wx('virus,', 5) - st, co = Wx('cold', 5) - st, fl = Wx('flu.', 5) - st;
    add({ id: 'S08', at: st, cam: TV, zoom: 0.05, note: 'back in the open mouth (on screen at the cut, same framing as line 2); on "virus" one cartoon cold virus drops in from the top and lands on the right tonsil; COLD / FLU tag on "cold", bounces on "flu"',
      draw(lt, d, t) {
        faceBg();
        const v = K.srThroatView(TV[0], TV[1], TVS, { swell: 0, t });
        const p = eio(seg(lt, vi - 0.1, vi + 0.6));
        if (lt > vi - 0.1) {
          const vx = lerp(600, v.R[0] - 10, p), vy = lerp(260, v.R[1] - 95, p);
          K.virus(vx, vy, 0.55, { t, sc: pop(lt, vi - 0.1, 0.25) });
        }
        K.tag('COLD / FLU', 300, 260, v.R[0] - 70, v.R[1] - 120, 50, pop(lt, co - 0.03) * (1 + 0.08 * blip(lt, fl, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + vi - 0.1, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + vi + 0.5, 'plop', { gain: 0.45 }); cue(st + co, 'pop', { gain: 0.5 }); cue(st + fl, 'boing', { gain: 0.25 });
  }

  // ── 8a · RE-HOOK "But here's the twist:" (crash-zoom into the tonsil) ──
  const TB = [540, 800], INSIDE = '#4A1C24';
  const insideBg = (t) => { plain(INSIDE); for (let i = 0; i < 6; i++) circle(150 + i * 170 + Math.sin(t + i) * 10, 200 + (i % 2) * 1400, 150, '#5A2430'); };
  {
    const st = at('but', 6), he = Wx("here's", 6) - st, tw = Wx('twist:', 6) - st, SW = 0.42;
    add({ id: 'S09', at: st, cam: TB, zoom: 0.06, note: 'RE-HOOK, clear visual change: the open mouth (on screen at the cut) crash-zooms into the right tonsil (0.42 s), then we are INSIDE it: a big cut-away tonsil full of sleeping white blood cells pops up on a dark-red background; yellow bursts on "here\'s" and "twist"',
      draw(lt, d, t) {
        if (lt < SW) {
          faceBg();
          const z = lerp(1, 4.2, eio(seg(lt, 0, SW))), vR = [TV[0] + 160 * TVS, TV[1] + 40 * TVS];
          ctx.save(); ctx.translate(540, 800); ctx.scale(z, z); ctx.translate(-vR[0], -vR[1]);
          const v = K.srThroatView(TV[0], TV[1], TVS, { t });
          K.virus(v.R[0] - 10, v.R[1] - 95, 0.55, { t });
          ctx.restore();
        } else {
          insideBg(t);
          K.srTonsilBig(TB[0], TB[1], 0.85, { wake: 0, t, sc: lerp(0.7, 1, eob(seg(lt, SW, SW + 0.3))) });
        }
        K.burst(880, 300, 1.6, blip(lt, he, 0.6));
        K.burst(200, 320, 1.4, blip(lt, tw, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.4 }); cue(st + SW, 'pop', { gain: 0.4 }); cue(st + tw, 'slam', { gain: 0.45 });
  }

  // ── 8b · "tonsils are loaded with white blood cells." (the guards wake up) ──
  {
    const st = at('tonsils', 6), lo = Wx('loaded', 6) - st, wh = Wx('white', 6) - st, ce = Wx('cells.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.06, note: 'inside the tonsil (on screen at the cut): the white blood cells wake up one by one and light up from "loaded" to "cells"; one wears a tiny guard cap (rewatch, same cap as frame 1\'s label); WHITE BLOOD CELLS pill on "white"',
      draw(lt, d, t) {
        insideBg(t);
        K.srTonsilBig(TB[0], TB[1], 0.85, { wake: seg(lt, lo - 0.1, ce + 0.1), t });
        K.pill('WHITE BLOOD CELLS', 540, 250, 52, C.white, C.ink, pop(lt, wh - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + lo, 'sparkle', { dur: 1.1, gain: 0.35 }); cue(st + wh, 'pop', { gain: 0.6 });
  }

  // ── 9 · "They fight back, so your tonsils swell up." (swarm the virus, tonsil puffs up red) ──
  {
    const st = at('they', 7), fi = Wx('fight', 7) - st, ba = Wx('back,', 7) - st, sw = Wx('swell', 7) - st, up = Wx('up.', 7) - st;
    const T9 = [540, 790], S9 = 0.76, VAT = [0, -330];
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.04, note: 'same tonsil (on screen at the cut, guards lit) with the virus sitting on its top edge; on "fight" the guards rush the virus (angry brows), impact bursts on "back"; on "swell" the whole tonsil puffs up and turns red; on "up" the virus shrinks away',
      draw(lt, d, t) {
        insideBg(t);
        const swl = eo(seg(lt, sw - 0.1, up + 0.2));
        const pt = K.srTonsilBig(T9[0], T9[1], S9, { wake: 1, swarm: seg(lt, fi - 0.05, ba + 0.3), at: [VAT[0], VAT[1] + 60], swell: swl, t });
        const [vx, vy] = pt(VAT), vs = 1 - eo(seg(lt, up, up + 0.4));
        K.virus(vx, vy, 0.6 * vs, { t, sc: vs > 0.02 ? 1 : 0 });
        K.burst(vx - 90, vy + 40, 1.0, blip(lt, ba, 0.4)); K.burst(vx + 100, vy + 30, 1.0, blip(lt, ba + 0.15, 0.4));
        K.burst(vx, vy, 1.4, blip(lt, up, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'zip', { gain: 0.4 }); cue(st + ba, 'thud', { gain: 0.5 }); cue(st + sw, 'slide', { dur: 0.5, gain: 0.35 }); cue(st + up, 'pop', { gain: 0.5 });
  }

  // ── 10 · ANSWER "Answer: your body at work. The swelling is the fight." ──
  const CMT = [540, 400];
  const cm0 = Wx('work.', 8) + 0.15, cm1 = cm0 + 1.55;          // COMMENT A OR B window (film time)
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, wk = Wx('work.', 8) - st, sw = Wx('swelling', 8) - st, fi = Wx('fight.', 8) - st;
    const AL = [540, 770], AR = 250;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.04, note: 'ANSWER: pull back to the throat window (on screen at the cut) with both tonsils red and swollen; A / B pills at lt 0.03; on "work" B gets the green check, A dims with a grey X; COMMENT A OR B pill (never voiced) just after "work" for ~1.55 s; yellow rings round both tonsils + SWELLING = THE FIGHT pill on "swelling"; small bursts on "fight"',
      draw(lt, d, t) {
        plain(C.bg);
        const v = K.srThroatLens(AL[0], AL[1], AR, { swell: 1, t });
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, wk, 0.3), dimA: eo(seg(lt, wk, wk + 0.3)), xA: eo(seg(lt, wk + 0.05, wk + 0.3)), hb: blip(lt, wk, 0.4) });
        const tt = st + lt;
        K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
        for (const p of [v.L, v.R]) K.hiRing(p[0], p[1], 78, 105, lt > sw ? clamp((lt - sw) * 4) : 0);
        K.pill('SWELLING = THE FIGHT', 540, 1100, 44, C.ink, C.white, pop(lt, sw - 0.03));
        for (const p of [v.L, v.R]) K.burst(p[0], p[1] - 120, 0.8, blip(lt, fi, 0.4));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.3 }); cue(st + wk, 'pop', { gain: 0.7 }); cue(st + wk + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 }); cue(st + sw, 'pop', { gain: 0.45 }); cue(st + fi, 'thud', { gain: 0.35 });
  }

  // ── 11 · SAFETY "Can't swallow? Trouble breathing? Get help fast." ──
  {
    const st = at("can't", 9), ca = Wx("can't", 9) - st, tr = Wx('trouble', 9) - st, ge = Wx('get', 9) - st, fa = Wx('fast.', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 720], zoom: 0.03, note: 'safety: a calm red-bordered card (on screen at the cut, tiny NHS source tag); rows pop on "Can\'t", "Trouble", "Get" (red GET HELP FAST pill), bump on "fast"; + FOLLOW pill under the card at lt 0.3 (79%)',
      draw(lt, d, t) {
        plain(C.bg);
        K.srHelpCard(540, 720, 1, { sc: pop(lt, 0, 0.2), rows: [pop(lt, ca - 0.02), pop(lt, tr - 0.03), pop(lt, ge - 0.03)], hi: blip(lt, fa, 0.3) });
        K.followPill(540, 1100, pop(lt, 0.3), t, 46);
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.4 }); cue(st + tr, 'pop', { gain: 0.4 }); cue(st + ge, 'thud', { gain: 0.5 }); cue(st + 0.3, 'pop', { gain: 0.3 });
  }

  // ── 12a · TEASE "Next Body File: sudden scares." (door slams, he jumps) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, su = Wx('sudden', 10) - st, sc_ = Wx('scares.', 10) - st;
    const Z = 1.12, ZC = [700, 760], SC = [640, 760];
    add({ id: 'S14', at: st, cam: [600, 700], zoom: 0.04, note: 'tease (cut on "Next"): the kitchen a little closer on the hero + the OPEN door behind him (on screen at the cut), heart badge + NEXT pill at lt 0.05 (top left); BODY FILES badge (top centre) on "Body"; on "sudden" the door SLAMS shut (BANG!); on "scares" he jumps (eyes wide, mug sloshes, arms out) and the heart badge pounds',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const shut = eio(seg(lt, su - 0.15, su + 0.05)), jmp = lt > sc_ ? Math.sin(Math.PI * seg(lt, sc_, sc_ + 0.55)) : 0, scared = lt > sc_;
        hero(t, { door: 1 - shut, slam: lt > su ? 1 - seg(lt, su + 0.3, su + 0.8) : 0, jump: 70 * jmp, eyes: scared ? 'wide' : 'n', brow: scared ? 1 : 0.3, frown: false, mouth: scared ? 'o' : 'flat',
          arm: scared ? K.armPose(K.ARM.down, STARTLE, eo(seg(lt, sc_, sc_ + 0.15))) : K.ARM.down, slosh: seg(lt, sc_, sc_ + 0.6) });
        ctx.restore();
        if (scared) { ctx.save(); ctx.globalAlpha = clamp((lt - sc_) * 5); for (const an of [-2.45, -1.95, -1.4]) line([[600 + Math.cos(an) * 200, 470 + Math.sin(an) * 200], [600 + Math.cos(an) * 270, 470 + Math.sin(an) * 270]], C.ink, 14); ctx.restore(); }   // shock dashes on the head's left/top only, clear of BANG!
        // BANG! drawn after the shock dashes so no dash crosses the lettering
        if (lt > su) bigText('BANG!', 860, 250, 96, C.yellow, -0.12, eob(seg(lt, su, su + 0.18)) * (1 - seg(lt, su + 0.7, su + 0.9)));
        K.srHeartBadge(200, 320, 0.72, { beat: scared ? 1 : 0.15, sc: pop(lt, 0.03, 0.25), t });
        K.pill('NEXT', 200, 500, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 140, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + su, 'slam', { gain: 0.9 }); cue(st + sc_, 'boing', { gain: 0.4 }); cue(st + sc_ + 0.1, 'alarm', { dur: 0.6, gain: 0.15 });
  }

  // ── 12b · LOOP "You jump before you know why." (lands, gulps, winces = frame 1) + end card ──
  {
    const st = at('you', 10), ju = Wx('jump', 10) - st, kn = Wx('know', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 kitchen framing (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); he is still in the air, startled, and lands; on "jump" the heart badge pounds; on "know" he gulps and winces, hand back on his throat = the exact frame-1 picture; end card top right from ~0.1 s: BODY FILES + FOLLOW, heart badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const land = 50 * (1 - eo(seg(lt, 0, 0.35))), back = eio(seg(lt, kn - 0.25, kn + 0.05)), calm = lt > kn;
        hookScene(tl, { jump: land, eyes: calm ? 'squeeze' : 'wide', brow: calm ? 0.15 : 1, frown: calm, mouth: calm ? 'wavy' : 'o',
          arm: K.armPose(STARTLE, K.ARM.srThroat, back), slosh: lt < 0.4 ? 0.6 + lt : 0 });
        badge(800, 100, pop(lt, 0.1, 0.3), 34);
        K.followPill(800, 185, pop(lt, 0.3), t, 36);
        K.srHeartBadge(660, 300, 0.42, { beat: lt < kn + 0.3 ? 1 : 0.2, sc: pop(lt, 0.15, 0.3), t });
        K.pill('NEXT', 820, 300, 36, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'thud', { gain: 0.3 }); cue(st + ju, 'boing', { gain: 0.3 }); cue(st + kn, 'gulp', { gain: 0.6 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
