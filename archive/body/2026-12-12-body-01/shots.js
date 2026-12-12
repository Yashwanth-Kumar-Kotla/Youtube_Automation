// WHAT HAPPENS WHEN YOU CAN'T STOP BOUNCING YOUR LEG?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): under-desk side view, the hero's seated leg bouncing hard (motion ticks), an x-ray
// lens on the soft spot behind the knee showing the calf muscle and the red artery with blood cells racing (rewatch: the
// bouncing leg's artery already flows fast and bright). Scene clock: the last shot draws the hook with t - T_LAST, so the
// last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S02): A BAD HABIT / B SECRETLY GOOD pills on "Bad" / "good". Split screen (S04) with the blinking ON 1 MIN /
// OFF 4 MIN tag (rewatch). Re-hook (S06): hard cut to x-ray film + crash zoom into both knees. Answer (S09): check on B on
// "good", COMMENT A OR B pill. Tease (S12, from "Next"): sleeping hero, foot bouncing under the blanket, a cute spider lowers
// on a thread (stops far above his head). Loop (S13, from "swallow"): the frame-1 picture + end card.
// words.json fixed by hand (Whisper glitches, checked on the waveform): Bad 3.04, Scientists 6.13-6.58 (was 6.56-6.58),
// Answer 21.35-21.64 (was zero-length at 21.66), the (line 9) 30.40.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle } from './core/lib.js';
import { T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  // exact word lookup (Wd() matches prefixes: "on" would hit "One", "leg" would hit "legs"); n = occurrence in the line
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
  const bnc = (t, k = 22) => 0.5 + 0.5 * Math.sin(t * k);   // the leg bounce (3.5 per second)

  // ── the hook set: under-desk side view, bouncing leg, x-ray lens behind the knee (frame 1 + loop) ──
  const HOOK_CAM = [540, 640];
  const FLOOR = 1090, TOEX = 860, LS = 0.9, SHIN = 480, THIGH = 1100;
  const KNEE0 = [TOEX - 400 * LS, FLOOR - (256 + SHIN) * LS];          // knee at bounce 0
  const LENS = [KNEE0[0] - 50, KNEE0[1] + 60], LR = 200, LZ = 1.0;
  const underDesk = (floor = FLOOR, deskY = 150, legX = 975) => {
    K.tbFloorRoom(floor);
    K.tbDeskTop(250, W + 300, deskY, 90);
    K.tbDeskLeg(legX, deskY + 90, floor, 120);
  };
  const chair = (kneeY, x1 = KNEE0[0] - 190, floor = FLOOR) => {
    rr(x1 - 150, kneeY + 96, 40, floor - kneeY - 96, 8); ctx.fillStyle = '#5E5E66'; ctx.fill();
    rr(-300, kneeY + 92, x1 + 300, 58, 16); ctx.fillStyle = '#4A4A52'; ctx.fill(); rr(-300, kneeY + 92, x1 + 300, 40, 16); ctx.fillStyle = '#6A6A74'; ctx.fill();
  };
  const hookScene = (t, { hit = 0, ring = 0 } = {}) => {
    underDesk();
    chair(KNEE0[1]);
    const b = bnc(t);
    const { knee } = K.tbSitLeg(TOEX, FLOOR, LS, { bounce: b, thighLen: THIGH, shin: SHIN });
    K.blTicks(Math.max(knee[0] + 120, LENS[0] + LR + 30), knee[1] - 30, 1 + 0.3 * hit, 1);
    // x-ray lens over the soft spot behind the knee (same leg, magnified round the lens centre)
    K.lens(LENS[0], LENS[1], LR, 1, () => {
      ctx.save(); ctx.scale(LZ, LZ); ctx.translate(-LENS[0], -LENS[1]);
      K.blLegX(TOEX, FLOOR, LS, { bounce: b, thighLen: THIGH, shin: SHIN, flow: 1.7, pump: b, t });
      ctx.restore();
    }, C.xnavy);
    K.hiRing(LENS[0], LENS[1], LR + 30, LR + 30, ring);
  };

  // ── 1 · HOOK "What happens when you can't stop bouncing your leg?" ──
  {
    const ha = Wx('happens', 0), bo = Wx('bouncing', 0), le = Wx('leg?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: under-desk side view, the hero\'s seated leg bouncing hard (ink motion ticks), x-ray lens on the soft spot behind the knee (calf muscle + red artery, blood cells racing = rewatch), all from frame 0; ticks swell on "bouncing"; yellow ring round the lens on "leg"',
      draw(lt, d, t) {
        hookScene(t, { hit: blip(lt, bo, 0.5) + 0.5 * blip(lt, ha, 0.3), ring: blip(lt, le, 0.6) });
      } });
    cue(0.0, 'boing', { gain: 0.3 }); cue(ha, 'boing', { gain: 0.25 }); cue(bo, 'boing', { gain: 0.4 }); cue(le, 'pop', { gain: 0.5 });
  }

  // option pills (guess + answer)
  const PA = [540, 905], PB = [540, 1035], PS = 48;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'BAD HABIT', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'SECRETLY GOOD', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2 · GUESS "Bad habit, or secretly good for you? Take a guess." ──
  {
    const st = at('bad', 1), ba = Wx('bad', 1) - st, go = Wx('good', 1) - st, ta = Wx('take', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'guess: closer under-desk view of the bouncing knee (on screen at the cut, upper half); A BAD HABIT pill pops on "Bad" (red tick flash), B SECRETLY GOOD on "good" (yellow sparkle); both pills bounce + yellow "?" on "Take"/"guess"',
      draw(lt, d, t) {
        K.tbFloorRoom(800);
        K.tbDeskTop(200, W + 300, 120, 80);
        const kn0 = [700 - 400 * 0.62, 800 - (256 + SHIN) * 0.62];
        chair(kn0[1], kn0[0] - 140, 800);
        const { knee } = K.tbSitLeg(700, 800, 0.62, { bounce: bnc(t), thighLen: 1200, shin: SHIN });
        K.blTicks(knee[0] + 90, knee[1] - 20, 0.8, 1);
        K.sparkle4(knee[0] + 260, knee[1] - 60, 46 * blip(lt, go, 0.5), 1);
        K.pill('?', 900, 300, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        const bo = blip(lt, ta, 0.3) + blip(lt, gu, 0.3);
        pills({ a: pop(lt, ba), b: pop(lt, go), ha: blip(lt, ba, 0.4) + bo, hb: blip(lt, go, 0.4) + bo });
      } });
    cue(st, 'whoosh'); cue(st + ba, 'pop', { gain: 0.7 }); cue(st + go, 'pop', { gain: 0.7 }); cue(st + go + 0.05, 'sparkle', { dur: 0.3, gain: 0.25 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · "Scientists sat eleven people down for three hours." ──
  {
    const st = at('scientists', 2), sa = Wx('sat', 2) - st, el = Wx('eleven', 2) - st, th = Wx('three', 2) - st, ho = Wx('hours.', 2) - st;
    const SEATS = []; for (let i = 0; i < 6; i++) SEATS.push([170 + i * 148, 760]); for (let i = 0; i < 5; i++) SEATS.push([244 + i * 148, 1010]);
    const COLS = [C.shirt, C.pink, C.leaf, '#E0A040', C.shirt, '#8A6FD0'];
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.05, note: 'lab: wall clock at 12 + 11 chairs, 11 small people pop in standing above the chairs at lt 0.03-0.25 (on screen at the cut) and drop into the seats on "sat" (staggered), 11 PEOPLE pill on "eleven"; the clock sweeps a blue wedge to 3 o\'clock over "three hours", 3 HOURS pill on "hours"',
      draw(lt, d, t) {
        K.sitOffice(1150);
        const hr = 3 * eio(seg(lt, th - 0.1, ho + 0.5));
        K.wallClock(540, 330, 150, { hour: hr, from: 0, sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))) });
        SEATS.forEach(([x, y], i) => {
          const p = 1, dn = eob(seg(lt, sa + i * 0.04, sa + i * 0.04 + 0.25));
          K.sitChairIcon(x, y, 0.62, 1);
          if (p > 0) K.sitMini(x, y - 70 * (1 - dn), 0.62, COLS[i % COLS.length], p);
        });
        K.pill('11 PEOPLE', 220, 520, 44, C.ink, C.white, pop(lt, el));
        K.pill('3 HOURS', 860, 520, 44, C.yellow, C.ink, pop(lt, ho));
      } });
    cue(st, 'whoosh'); cue(st + sa, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + el, 'pop', { gain: 0.6 }); cue(st + th, 'tock', { gain: 0.4 }); cue(st + ho, 'pop', { gain: 0.6 });
  }

  // ── 4 · SPLIT "One foot tapped on and off. The other stayed still." ──
  {
    const st = at('one', 3), ta = Wx('tapped', 3) - st, on = Wx('on', 3) - st, of = Wx('off.', 3) - st, ot = Wx('other', 3) - st, sl = Wx('still.', 3) - st;
    const PF = 1020, PS2 = 0.6, TX = 410;
    const panel = (x0, draw) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -300, 540, H + 600); ctx.clip(); ctx.translate(x0, 0); draw(); ctx.restore(); };
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.04, note: 'split screen down the middle (both legs on screen at the cut): LEFT leg bouncing under the desk with a blinking ON 1 MIN / OFF 4 MIN tag (rewatch), TAPPING pill on "tapped"; ON lights on "on", OFF lights on "off" and the leg pauses; RIGHT leg frozen, yellow ring on "other", STILL pill on "still"',
      draw(lt, d, t) {
        const paused = lt > of && lt < ot;
        const amp = paused ? 0 : 1;
        panel(0, () => {
          K.tbFloorRoom(PF); K.tbDeskTop(60, 600, 380, 70);
          const kn0 = [TX - 400 * PS2, PF - (256 + SHIN) * PS2]; chair(kn0[1], kn0[0] - 130, PF);
          const { knee } = K.tbSitLeg(TX, PF, PS2, { bounce: amp * bnc(t), thighLen: 1000, shin: SHIN });
          if (amp) K.blTicks(knee[0] + 80, knee[1] - 20, 0.7, 1);
        });
        panel(540, () => {
          K.tbFloorRoom(PF); K.tbDeskTop(60, 600, 380, 70);
          const kn0 = [TX - 400 * PS2, PF - (256 + SHIN) * PS2]; chair(kn0[1], kn0[0] - 130, PF);
          K.tbSitLeg(TX, PF, PS2, { bounce: 0, thighLen: 1000, shin: SHIN });
          K.hiRing(kn0[0], kn0[1] + 60, 120, 120, blip(lt, ot, 0.7));
        });
        line([[540, -300], [540, H + 300]], C.ink, 14);
        // ON / OFF tag (blinks between the two; lights on the spoken word)
        const onLit = lt < of ? (lt > on ? 1 : 0.5 + 0.5 * (Math.sin(lt * 9) > 0 ? 1 : 0)) : 0;
        const tg = pop(lt, 0.03, 0.25);
        K.pill('ON 1 MIN', 165, 230, 34, onLit > 0.6 ? C.yellow : C.white, C.ink, tg * (1 + 0.1 * blip(lt, on, 0.3)));
        K.pill('OFF 4 MIN', 400, 230, 34, lt > of && lt < ot ? C.yellow : C.white, C.ink, tg * (1 + 0.1 * blip(lt, of, 0.3)));
        K.pill('TAPPING', 270, 130, 50, C.ink, C.white, pop(lt, ta));
        K.pill('STILL', 810, 130, 50, C.ink, C.white, pop(lt, sl));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.35 }); cue(st + ta, 'pop', { gain: 0.6 }); cue(st + on, 'tock', { gain: 0.4 }); cue(st + of, 'tock', { gain: 0.4 }); cue(st + ot, 'pop', { gain: 0.45 }); cue(st + sl, 'pop', { gain: 0.6 });
  }

  // ── 5 · RELATABLE "Ever had someone grab your knee to make it stop?" ──
  {
    const st = at('ever', 4), so = Wx('someone', 4) - st, gr = Wx('grab', 4) - st, kn = Wx('knee', 4) - st, sp = Wx('stop?', 4) - st;
    add({ id: 'S05', at: st, cam: [460, 560], zoom: 0.1, note: 'relatable: same under-desk view, closer, the knee bouncing (on screen at the cut); a coworker\'s green-sleeved hand slides in from the right on "someone", clamps the knee on "grab" (bounce damped, knee still trying: small jitter + ticks); yellow ring on the knee on "knee"; knee breaks into a big bounce again on "stop"',
      draw(lt, d, t) {
        underDesk();
        chair(KNEE0[1]);
        const clamp1 = eo(seg(lt, gr - 0.05, gr + 0.15)), free = eo(seg(lt, sp, sp + 0.2));
        const amp = 1 - 0.85 * clamp1 + 0.85 * free;
        const b = amp * bnc(t) + (clamp1 > 0.5 && free < 0.5 ? 0.06 * Math.sin(t * 50) + 0.06 : 0);
        const { knee } = K.tbSitLeg(TOEX, FLOOR, LS, { bounce: b, thighLen: THIGH, shin: SHIN });
        const u = eio(seg(lt, so, gr + 0.05)), hx = lerp(1350, knee[0] + 20, u), hy = lerp(knee[1] - 420, knee[1] - 100, u);
        K.blTicks(knee[0] - 150, knee[1] - 40, 0.9, clamp1 > 0.5 && free < 0.5 ? 0.6 : 1, -1);
        K.blGrabHand(hx, hy, 0.9, { grip: eo(seg(lt, gr - 0.05, gr + 0.15)) * (1 - 0.6 * free), rot: -0.42 });
        K.hiRing(knee[0], knee[1], 150, 150, blip(lt, kn, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + so, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + gr, 'thud', { gain: 0.5 }); cue(st + kn, 'pop', { gain: 0.4 }); cue(st + sp, 'boing', { gain: 0.45 });
  }

  // x-ray split (re-hook + lenses): two x-ray seated legs side by side
  const XF = 1000, XS = 0.55, XT = 520;
  const xPanel = (x0, o, t) => { ctx.save(); ctx.beginPath(); ctx.rect(x0, -300, 540, H + 600); ctx.clip(); ctx.translate(x0, 0);
    const r = K.blLegX(XT, XF, XS, { thighLen: 1000, shin: SHIN, t, ...o }); ctx.restore(); return { knee: [r.knee[0] + x0, r.knee[1]], pit: [r.pit[0] + x0, r.pit[1]] }; };

  // ── 6a · RE-HOOK "But here's the weird part:" ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, we = Wx('weird', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.18, note: 'RE-HOOK: hard cut to x-ray film, BOTH legs in x-ray side by side (left one bouncing, right one still, both arteries red), camera crashes in toward the knees; arteries pulse on "here\'s"; yellow "?" over each knee on "weird"',
      draw(lt, d, t) {
        K.xray(t);
        const L1 = xPanel(0, { bounce: bnc(t), flow: 1, pump: blip(lt, he, 0.4) }, t);
        const R1 = xPanel(540, { bounce: 0, flow: 1, pump: blip(lt, he, 0.4) }, t);
        line([[540, -300], [540, H + 300]], C.cyan, 6);
        K.pill('?', L1.knee[0] + 40, L1.knee[1] - 200, 70, C.yellow, C.ink, pop(lt, we));
        K.pill('?', R1.knee[0] + 40, R1.knee[1] - 200, 70, C.yellow, C.ink, pop(lt, we + 0.08));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + he, 'pop', { gain: 0.35 }); cue(st + we, 'pop', { gain: 0.6 });
  }

  // ── 6b · "after three hours, the legs weren't equal." ──
  {
    const st = at('after', 5), th = Wx('three', 5) - st, ho = Wx('hours,', 5) - st, le = Wx('legs', 5) - st, we = Wx("weren't", 5) - st, eq = Wx('equal.', 5) - st;
    const legIcon = (b, t) => () => K.tbSitLeg(70, -6, 0.17, { bounce: b, thighLen: 700, shin: SHIN });
    add({ id: 'S07', at: st, cam: [540, 600], zoom: 0.06, note: 'balance scale with a leg on each pan (left bouncing, right still) + wall clock on screen at the cut; the clock wedge sweeps to 3 on "three hours"; pans bob on "legs"; yellow "≠" pill on "weren\'t"; the scale tips hard on "equal" (no winner shown yet)',
      draw(lt, d, t) {
        plain();
        const hr = 3 * eio(seg(lt, th - 0.15, ho + 0.3));
        K.wallClock(180, 230, 110, { hour: hr, from: 0, sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))) });
        K.pill('3 HOURS', 180, 420, 40, C.ink, C.white, pop(lt, ho));
        const tilt = 0.05 * Math.sin(lt * 5) * (1 - eo(seg(lt, eq, eq + 0.3))) + 0.08 * blip(lt, le, 0.4) * Math.sin(lt * 20) + 0.32 * eob(seg(lt, eq, eq + 0.35));
        K.sitScale(560, 600, 0.95, tilt, { left: legIcon(bnc(t), t), right: legIcon(0, t), sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))) });
        K.pill('≠', 560, 470, 80, C.yellow, C.ink, pop(lt, we));
      } });
    cue(st, 'whoosh'); cue(st + th, 'tock', { gain: 0.45 }); cue(st + ho, 'pop', { gain: 0.5 }); cue(st + le, 'boing', { gain: 0.3 }); cue(st + we, 'pop', { gain: 0.6 }); cue(st + eq, 'thud', { gain: 0.6 });
  }

  // two lenses behind the knees (S08 measure, S09 answer)
  const kneeLens = (x, y, r, o, t, z = 1.15) => {
    K.lens(x, y, r, 1, () => {
      // local coords: centre the soft spot behind the knee
      const s = 0.95 * z, kx = 0, ky = 0;
      const X = kx + 92 * s + 400 * s, F = ky - 72 * s + (256 + SHIN) * s;
      K.blLegX(X, F, s, { thighLen: 900, shin: SHIN, t, ...o });
    }, C.xnavy);
  };
  const LL = [290, 540], LRR = [790, 540], LRAD = 210;

  // ── 7 · "Then they measured the artery behind each knee." ──
  {
    const st = at('then', 6), me = Wx('measured', 6) - st, ar = Wx('artery', 6) - st, be = Wx('behind', 6) - st, ea = Wx('each', 6) - st, kn = Wx('knee.', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 600], zoom: 0.04, note: 'x-ray film, two big lenses on the soft spot behind each knee (left = tapping leg bouncing, right = still leg), on screen at the cut; a yellow scan line sweeps both on "measured"; ARTERY tag on "artery"; yellow rings on the left pit on "behind", right pit on "each", both bounce on "knee"; TAPPING / STILL labels under the lenses from lt 0.03',
      draw(lt, d, t) {
        K.xray(t);
        kneeLens(LL[0], LL[1], LRAD, { bounce: 0.5 * bnc(t) }, t);
        kneeLens(LRR[0], LRR[1], LRAD, { bounce: 0 }, t);
        const sc = seg(lt, me, me + 0.6);
        if (sc > 0 && sc < 1) for (const c of [LL, LRR]) { const y = c[1] - LRAD + 2 * LRAD * sc, hw = Math.sqrt(Math.max(0, LRAD * LRAD - (y - c[1]) ** 2)); line([[c[0] - hw, y], [c[0] + hw, y]], C.yellow, 8); }
        const kb = blip(lt, kn, 0.4);
        K.hiRing(LL[0], LL[1], 90 * (1 + 0.1 * kb), 90 * (1 + 0.1 * kb), Math.max(pop(lt, be, 0.3), 0) > 0 ? 1 : 0);
        K.hiRing(LRR[0], LRR[1], 90 * (1 + 0.1 * kb), 90 * (1 + 0.1 * kb), lt > ea ? 1 : 0);
        K.pill('TAPPING', LL[0], 830, 44, C.white, C.ink, pop(lt, 0.03, 0.25));
        K.pill('STILL', LRR[0], 830, 44, C.white, C.ink, pop(lt, 0.03, 0.25));
        const ta = pop(lt, ar); if (ta > 0) { ctx.save(); ctx.globalAlpha = clamp(ta); line([[540, 960], [LL[0] + 30, LL[1] + 70]], C.white, 8); ctx.restore(); }
        K.pill('ARTERY', 540, 980, 50, C.red, C.white, ta);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.35 }); cue(st + me, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ar, 'pop', { gain: 0.6 }); cue(st + be, 'pop', { gain: 0.4 }); cue(st + ea, 'pop', { gain: 0.4 }); cue(st + kn, 'boing', { gain: 0.25 });
  }

  // ── 8a · ANSWER "Answer: secretly good." ──
  const CMT = [540, 170];
  {
    const st = at('answer:', 7), an = Wx('answer:', 7) - st, se = Wx('secretly', 7) - st, go = Wx('good.', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.05, note: 'ANSWER: the two knee lenses (smaller) + both A/B pills on screen at the cut; COMMENT A OR B pill pops on "Answer" (never voiced, stays full size into S10 until 23.3 s); pill B flashes on "secretly"; pill A dims, pill B gets the green check on "good"; the left (tapping) artery runs fast, the right one dulls',
      draw(lt, d, t) {
        plain();
        const g = eo(seg(lt, go, go + 0.4));
        kneeLens(300, 470, 175, { bounce: 0.5 * bnc(t), flow: 1 + 0.8 * g }, t, 0.95);
        kneeLens(780, 470, 175, { bounce: 0, flow: 1 - 0.6 * g, dim: 0.6 * g }, t, 0.95);
        pills({ check: pop(lt, go, 0.3), dimA: eo(seg(lt, go, go + 0.3)), hb: blip(lt, se, 0.4) + blip(lt, go, 0.4) });
        K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, pop(lt, an + 0.1, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.45 }); cue(st + an + 0.1, 'pop', { gain: 0.4 }); cue(st + go, 'pop', { gain: 0.7 }); cue(st + go + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 8b · "Tapping kept blood flowing; the still leg's flow dropped." ──
  {
    const st = at('tapping', 7), ke = Wx('kept', 7) - st, bl = Wx('blood', 7) - st, fl = Wx('flowing;', 7) - st, si = Wx('still', 7) - st, fo = Wx('flow', 7) - st, dr = Wx('dropped.', 7) - st;
    const ROW1 = 470, ROW2 = 900;
    add({ id: 'S10', at: st, cam: [540, 680], zoom: 0.05, note: 'two artery strips across the frame, on screen at the cut: top = TAPPING LEG (label from lt 0.03), cells speed up + yellow up arrow on "flowing"; bottom = STILL LEG label on "still", the tube narrows and its cells thin out + red down arrow on "dropped"; COMMENT A OR B pill carried over from S09 for the first ~0.35 s',
      draw(lt, d, t) {
        K.xray(t);
        const up = eo(seg(lt, ke, fl + 0.2)), dn = eo(seg(lt, fo, dr + 0.3));
        const pts = (y) => [[-60, y], [300, y - 18], [700, y + 18], [1140, y]];
        K.blArtery(pts(ROW1), { w: 96, flow: 1 + 1.4 * up, pump: 0.5 + 0.5 * Math.sin(t * 9), t });
        K.blArtery(pts(ROW2), { w: 96, flow: lerp(1, 0.25, dn), dim: 0.8 * dn, thin: 0.8 * dn, t: t });
        K.pill('TAPPING LEG', 300, ROW1 - 150, 46, C.white, C.ink, pop(lt, 0.03, 0.25) * (1 + 0.1 * blip(lt, bl, 0.3)));
        K.pill('STILL LEG', 300, ROW2 - 150, 46, C.white, C.ink, pop(lt, si) * (1 + 0.1 * blip(lt, dr, 0.3)));
        K.pill('FLOW ↑', 820, ROW1 - 150, 50, C.yellow, C.ink, pop(lt, fl));
        K.pill('FLOW ↓', 820, ROW2 - 150, 50, C.red, C.white, pop(lt, dr));
        if (lt < 0.35) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, 1);
      } });
    cue(st, 'whoosh'); cue(st + bl, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + fl, 'pop', { gain: 0.6 }); cue(st + si, 'pop', { gain: 0.4 }); cue(st + dr, 'thud', { gain: 0.5 });
  }

  // bedroom (safety + tease)
  const BED = [600, 900], BS = 1.05;
  // ── 9 · SAFETY "Restless legs that wreck your sleep? See a doctor." ──
  {
    const st = at('restless', 8), re = Wx('restless', 8) - st, sl = Wx('sleep?', 8) - st, se = Wx('see', 8) - st, dc = Wx('doctor.', 8) - st;
    add({ id: 'S11', at: st, cam: [560, 640], zoom: 0.05, note: 'calm night bedroom, the hero in bed eyes open and tired, his foot twitching under the blanket (on screen at the cut, ticks on "Restless"); small "Z z z" crossed by a red slash on "sleep"; doctor badge pops on "See", bounces on "doctor"',
      draw(lt, d, t) {
        K.blBedroom(1110, t);
        const tw = Math.max(0, Math.sin(t * 13)) * (0.6 + 0.4 * Math.sin(t * 3.1));
        const foot = K.blSleepBed(BED[0], BED[1], BS, { bounce: tw, face: { eyes: 'n', mouth: 'flat', brow: 0.2, tired: true } });
        K.blTicks(foot[0] + 50, foot[1] - 10, 0.8, 0.7 + 0.3 * blip(lt, re, 0.5));
        const z = pop(lt, sl - 0.1, 0.25);
        if (z > 0) { K.zzzStill(420, 560, t, 1, 70); line([[380, 640], [560, 450]], C.ink, 22 * z); line([[380, 640], [560, 450]], C.red, 14 * z); }
        K.doctorBadge(820, 420, 0.9 * (1 + 0.1 * blip(lt, dc, 0.3)), pop(lt, se));
      } });
    cue(st, 'whoosh'); cue(st + re, 'boing', { gain: 0.25 }); cue(st + sl, 'pop', { gain: 0.5 }); cue(st + se, 'pop', { gain: 0.6 }); cue(st + dc, 'boing', { gain: 0.25 });
  }

  // ── 10a · TEASE "Next Body File: the eight spiders you supposedly" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, ei = Wx('eight', 9) - st, sp = Wx('spiders', 9) - st, su = Wx('supposedly', 9) - st;
    add({ id: 'S12', at: st, cam: [560, 620], zoom: 0.06, note: 'tease (cut on "Next"): same night bedroom, the hero asleep (eyes closed, mouth shut), his foot still bouncing under the blanket, on screen at the cut; yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; a cute spider lowers on a thread from the top on "spiders" and stops high above the bed (far from his face); 8 SPIDERS? pill on "eight"; spider wiggles + "?" on "supposedly"',
      draw(lt, d, t) {
        K.blBedroom(1110, t);
        const foot = K.blSleepBed(BED[0], BED[1], BS, { bounce: bnc(t), face: { eyes: 'closed', mouth: 'flat' }, breathe: 0.5 + 0.5 * Math.sin(t * 2) });
        K.blTicks(foot[0] + 50, foot[1] - 10, 0.8, 1);
        K.zzzStill(470, 640, t, 1, 60);
        const sy = lerp(-120, 470, eo(seg(lt, sp - 0.25, sp + 0.5))) + 10 * Math.sin(lt * 3);
        K.blSpider(560, sy, 1, { t, top: -300, look: lt > su ? 0.5 : 0 });
        K.pill('8 SPIDERS?', 830, 520, 46, C.white, C.ink, pop(lt, ei));
        K.pill('NEXT', 760, 160, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(330, 160, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + sp - 0.2, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ei, 'pop', { gain: 0.5 }); cue(st + su, 'boing', { gain: 0.3 });
  }

  // ── 10b · LOOP "swallow asleep." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('swallow', 9), as = Wx('asleep.', 9) - st, Z = 0;
    add({ id: 'S13', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 picture (under-desk bouncing leg + x-ray lens; scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card from ~0.1 s: BODY FILES + FOLLOW top left, spider badge + NEXT top right; spider badge bounces on "asleep"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        K.blSpiderBadge(920, 155, 0.58, pop(lt, 0.1, 0.3) * (1 + 0.08 * blip(lt, as, 0.3)), t);
        K.pill('NEXT', 920, 278, 36, C.yellow, C.ink, pop(lt, 0.18, 0.3));
        badge(235, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(225, 180, pop(lt, 0.3), t, 36);
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + as, 'boing', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
