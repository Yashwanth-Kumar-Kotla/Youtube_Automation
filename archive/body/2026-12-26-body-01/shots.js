// WHAT HAPPENS WHEN YOU GET A STATIC SHOCK?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): warm hallway close-up, the hero (chest-up, left) has just reached his index finger to the
// brass doorknob (right): a cyan spark bridges the gap, he flinches wide-eyed, shock lines; the question pill "WHO ZAPPED YOU?"
// is on screen from frame 0 (owner directive 2026-12-25), top, clear of the face and the spark. The loop shot draws the same
// scene on t - T_LAST (punch cancelled, zoom 0): he licks his chapped lips, reaches for the knob, the spark fires at tl = -0.04
// → last frame = frame 1 minus the question pill, the end card and the caption.
// Rewatch: the wall humidity dial already points into the sand DRY zone in every hallway shot; three cyan charge dots cling to
// his sleeve/shirt in frame 1 (and his socks in line 2) before line 8 says the charge sits on YOU.
// A/B: big "A YOU" (pointing at the hero) / "B DOORKNOB" (pointing at the knob) on their spoken words in line 2, then a small
// tracker top left until line 8, where it grows back: A gets the check on "you.", B a grey X + dims. No answer before "you.".
// TEST 14 arm B: no silent end question, no MYTH stamp, no share line. COMMENT A OR B pill (silent, 44 px, 1.4 s) on the reveal.
// words.json fixes (Whisper glitches, checked against the waveform onset): L2 "The" 5.66-5.66 → 5.58; L5 "But" → 15.26;
// L7 "Metal" 24.72-24.74 → 24.50-24.76; L8 "Knuckle" 26.02 → 25.86; L9 "Licking" 31.22-31.26 → 31.06-31.28.
// Caps re-chunked: L1 "*YOU, OR | THE *DOORKNOB?" (YOU, alone was 0.16 s), L7 "*METAL LETS | IT *JUMP.".
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle } from './core/lib.js';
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
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const WALL = '#EADFCB';

  // ── end card (screen coords) ──
  const EC = { next: [850, 78], lips: [900, 218], files: [215, 72], follow: [215, 150] };
  const ANS = Wx('you.', 7);
  const CMT0 = ANS + 0.15, CMT1 = CMT0 + 1.4, CMT = [770, 480];
  const comment = (t) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 44, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  const FOL = at('knuckle', 8) + 0.1;
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);

  // ── A/B pills: guess layout (line 2), tracker (lines 3-7), reveal layout (line 8); positions = left edge + centre y ──
  const PS = 60;
  const LAY = {
    guess: { a: [0, 300], b: [465, 590], sc: 1 },
    track: { a: [50, 100], b: [50, 172], sc: 0.5 },
    reveal: { a: [60, 180], b: [60, 310], sc: 1 },
  };
  const AB = (L1, L2, k, o = {}) => {
    const lp = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const A = lp(L1.a, L2.a), B = lp(L1.b, L2.b), sc = lerp(L1.sc, L2.sc, k);
    K.ssChoice('A', 'YOU', A[0], A[1], PS, { sc: sc * (o.sa ?? 1), hi: o.ha || 0, check: o.check || 0, tail: o.tailA || null });
    K.ssChoice('B', 'DOORKNOB', B[0], B[1], PS, { sc: sc * (o.sb ?? 1), hi: o.hb || 0, dim: o.dimB || 0, wrong: o.wrong || 0, tail: o.tailB || null });
  };
  const tracker = () => AB(LAY.track, LAY.track, 0);

  // ── hallway close-up (frame-1 framing) ──
  const HC = { x: 325, y: 1180, s: 1.45 }, KC = [948, 805, 60];
  const closeHall = (t, { dial = true, knobHi = 0 } = {}) => K.ssHallway(t, { floor: 3000, door: [800, -300, 640], knob: KC, dial: dial ? [620, 430, 58] : null, dado: false, panels: false, knobHi });
  const H_REST = [197, -70], H_FULL = [262, -259], H_BACK = [177, -235];
  const SPK = -0.04;                                             // spark on the hook clock (0 = frame 1)
  const hookFace = (tl) => {
    if (tl < -1.0) return { eyes: 'n', look: 0.7, mouth: 'none', brow: 0.3, lips: true };
    if (tl < SPK) return { eyes: 'n', look: 1, mouth: 'flat', brow: 0.35 };
    if (tl < 1.35) return { eyes: 'wide', mouth: 'o', brow: 1 };
    return { eyes: 'n', look: 1, mouth: 'flat', brow: 0.7, sad: 0.5 };
  };
  const hookScene = (tl, { jolt = 0, ring = 0, lick = 0, evap = 0 } = {}) => {
    closeHall(tl);
    const r = tl < SPK ? eio(seg(tl, -1.0, SPK)) : 1;
    const f1 = tl < 0 ? 0 : 0.22 * eo(seg(tl, 0, 0.15));                 // small recoil while the spark holds
    const fl = tl < 0.95 ? 0 : eo(seg(tl, 0.95, 1.25));                  // full flinch
    const sh = tl > 0 ? Math.sin(tl * 34) * 5 * (1 - seg(tl, 0.0, 1.6)) + jolt * 9 * Math.sin(tl * 50) : 0;
    const hx0 = lerp(H_REST[0], H_FULL[0], r), hy0 = lerp(H_REST[1], H_FULL[1], r);
    const hx = lerp(lerp(hx0, H_BACK[0], f1), H_BACK[0], fl) + sh, hy = lerp(lerp(hy0, H_BACK[1], f1), H_BACK[1], fl);
    const fa = lerp(lerp(1.05, Math.PI / 2, r), 1.15, Math.max(f1, fl));
    const F = hookFace(tl);
    const o = { ...HC, arm: K.ssReachPose(hx, hy), finger: fa, ...F };
    K.man(o);
    if (F.lips) { const m = K.ssManLips(o, { dry: 1, lick, t: tl }); if (evap > 0) K.ssEvap(m[0], m[1] - 30, 1.1, tl, evap, 2); }
    K.ssBodyCharge(o, 3, { a: 0.9 * (tl < 0.05 ? 1 : 1 - seg(tl, 0.05, 0.35)), t: tl });
    const tip = K.ssTip(o);
    if (tl >= SPK && tl < 1.0) {                                          // the spark: knob → fingertip, flickers, then gone
      const k = 1 - seg(tl, 0.9, 1.0), fk = 0.75 + 0.25 * Math.sin(tl * 60);
      ctx.save(); ctx.globalAlpha = k;
      K.burst(KC[0] - KC[2] + 6, KC[1], 0.75, fk); K.ssBolt([KC[0] - KC[2] + 2, KC[1]], tip, Math.floor(tl * 15) / 15, 14, 5, 18);
      ctx.restore();
    }
    K.burst(tip[0], tip[1], 0.9, Math.max(tl >= 0.95 ? 1 - seg(tl, 1.1, 1.45) : 0, jolt));
    K.shockLines(HC.x, HC.y - 336 * HC.s, 178, tl >= SPK ? 1 - seg(tl, 1.4, 1.7) : 0);
    K.hiRing(tip[0], tip[1], 62, 62, ring);
    return { o, tip };
  };

  // ── frame-1 extreme close-up: giant fingertip, giant knob, giant spark ──
  const zapClose = (tl, { surge = 0 } = {}) => {
    ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#F8F3EA'; ctx.fillRect(712, -300, 28, H + 600); ctx.fillStyle = '#B87A4B'; ctx.fillRect(740, -300, 640, H + 600);
    const sh = Math.sin(tl * 34) * 4;
    K.ssKnob(850, 760, 130, {});
    ctx.save(); ctx.translate(W, 0); ctx.scale(-1, 1); K.pcFinger(W - 330 + sh, 760, 1.25, 0, { t: tl, len: 900 }); ctx.restore();
    const tip = [W - (W - 330 + sh - 104 * 1.25), 760];
    const a = [672, 760], fk = 0.8 + 0.2 * Math.sin(tl * 60);
    K.burst((tip[0] + a[0]) / 2, 760, 2.6 + 0.6 * surge, fk);
    K.ssBolt(a, tip, Math.floor(tl * 15) / 15, 34 + 10 * surge, 6, 70 + 25 * surge);
    K.burst(tip[0], tip[1], 0.9 + 0.5 * surge, 1);
  };

  // ── wide hallway (lines 2, 5, 8) ──
  const FL = 1110, WS = 0.62, KW = [700, 770, 30], HY = FL - 620 * WS;
  const wideHall = (t, { win = null, knobHi = 0 } = {}) => K.ssHallway(t, { floor: FL, door: [640, 300, 380], knob: KW, dial: [830, 190, 46], win, knobHi });
  const reachW = (o, tx, ty, f = Math.PI / 2) => {          // right-arm pose putting the fingertip at canvas (tx, ty)
    const hx = (tx - Math.sin(f) * 84 * o.s - o.x) / o.s, hy = (ty + Math.cos(f) * 84 * o.s - o.y) / o.s;
    return K.ssReachPose(hx, hy);
  };

  // ── 1 · HOOK "What happens when static zaps your finger?" (frame 1 = the zap) ──
  {
    const stc = Wx('static', 0), za = Wx('zaps', 0), fi = Wx('finger?', 0);
    add({ id: 'S01', at: 0, cam: [600, 760], zoom: 0.04, note: 'FRAME 1 = the zap: hallway close-up, finger at the brass knob, cyan spark bridging the gap, wide-eyed flinch + shock lines; WHO ZAPPED YOU? pill top from frame 0; humidity dial (DRY) on the wall; 3 charge dots on sleeve/shirt fade after the spark; crackle on "static", jolt + burst at the fingertip on "zaps", ring round the fingertip on "finger"',
      draw(lt, d, t) {
        if (t < fi - 0.3) zapClose(t, { surge: blip(t, za, 0.3) });
        else hookScene(t - 0.95, { ring: blip(t, fi, 0.6) });
        scr(() => K.ssQPill([['WHO', 0], ['ZAPPED', 1], ['YOU?', 0]], 540, 205, 80, 1 + 0.06 * blip(t, za, 0.35)));
      } });
    cue(0.0, 'zip', { gain: 0.45 }); cue(0.02, 'pop', { gain: 0.35 }); cue(stc, 'sizzle', { dur: 0.35, gain: 0.15 }); cue(za, 'zip', { gain: 0.3 }); cue(fi, 'pop', { gain: 0.3 });
  }

  // ── 2 · GUESS "Who's carrying the charge: you, or the doorknob?" (wide hallway: the hero eyes the knob; big A / B pills) ──
  {
    const Le1 = T.lines[1].end, st = at("who's", 1), ca = Wx('carrying', 1) - st, ch = Wx('charge:', 1) - st, yo = Wx('you,', 1) - st, dk = Wx('doorknob?', 1) - st;
    add({ id: 'S02', at: st, cam: [520, 650], zoom: 0.05, note: 'guess: wide hallway (on screen at the cut), the hero in socks, hands on hips, eyeing the knob; glance on "carrying"; tiny neutral crackles at his hand AND at the knob on "charge"; big A YOU pill (tail to his head) on "you", big B DOORKNOB pill (tail to the knob) + knob ring on "doorknob"; faint charge dots on the socks',
      draw(lt, d, t) {
        wideHall(t, { knobHi: blip(lt, dk, 0.6) });
        const o = { x: 290, y: HY, s: WS, arm: K.ARM.hip, armL: K.ARM.hip, eyes: 'n', look: lt > ca && lt < ch + 0.4 ? -0.6 : 1, mouth: 'flat', brow: 0.2, frown: true };
        K.man(o); K.ncSocks(o);
        K.ssBodyCharge(o, 0, { a: 0.55, t, sock: true, arm: false });
        scr(() => {
          const wA = K.ssAbWidth('YOU', PS); LAY.guess.a[0] = 290 - wA / 2;
          const k = 0;
          AB(LAY.guess, LAY.track, k, { sa: pop(lt, yo - 0.03, 0.25), sb: pop(lt, dk - 0.03, 0.25), ha: blip(lt, yo + 0.1, 0.4), hb: blip(lt, dk + 0.1, 0.4), tailA: k > 0 ? null : [290, 405], tailB: k > 0 ? null : [706, 722] });
        });
      } });
    cue(st, 'whoosh'); cue(st + ch, 'sizzle', { dur: 0.3, gain: 0.15 }); cue(st + yo, 'pop', { gain: 0.5 }); cue(st + dk, 'pop', { gain: 0.5 });
  }
  const wA0 = () => 290 - K.ssAbWidth('YOU', PS) / 2;

  // ── 3 · "The zap packs thousands of volts, but barely any energy." (freeze on the spark; VOLTS pins high, ENERGY barely moves) ──
  {
    const st = at('the', 2), th = Wx('thousands', 2) - st, vo = Wx('volts,', 2) - st, ba = Wx('barely', 2) - st, en = Wx('energy.', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.05, note: 'freeze-frame: big brass knob (left) and a big fingertip (right) with the frozen cyan spark between (on screen at the cut); the A/B pills shrink into the top-left tracker; VOLTS meter pops on "thousands" and shoots to the top, flash on "volts"; ENERGY meter pops on "barely" with a sliver of fill, flash on "energy". No numbers',
      draw(lt, d, t) {
        ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = '#F8F3EA'; ctx.fillRect(-300, -300, 668, H + 600); ctx.fillStyle = '#B87A4B'; ctx.fillRect(-300, -300, 640, H + 600);
        K.ssKnob(300, 480, 100, {});
        K.pcFinger(610, 480, 0.75, 0, { t, len: 900 });
        K.ssBolt([402, 480], [532, 478], 3.3, 18, 6, 22);
        K.burst(398, 480, 0.7, 1);
        scr(() => {
          K.bnbMeter(330, 1040, 320, lerp(0, 0.96, eob(seg(lt, th, th + 0.5))), { label: 'VOLTS', col: C.yellow, sc: pop(lt, th - 0.03, 0.3), hi: blip(lt, vo, 0.5), size: 44 });
          K.bnbMeter(750, 1040, 320, 0.05 * eo(seg(lt, ba, ba + 0.4)), { label: 'ENERGY', col: C.cyan, sc: pop(lt, ba - 0.03, 0.3), hi: blip(lt, en, 0.5), size: 44 });
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'sizzle', { dur: 0.4, gain: 0.15 }); cue(st + th, 'slide', { dur: 0.5, gain: 0.35 }); cue(st + vo, 'pop', { gain: 0.4 }); cue(st + ba, 'pop', { gain: 0.35 }); cue(st + en, 'tock', { gain: 0.35 });
  }

  // ── 4 · "It still stings: fingertips are filled with nerve endings." (x-ray fingertip, nerve endings packed in) ──
  {
    const st = at('it', 3), sti = Wx('stings:', 3) - st, fi = Wx('fingertips', 3) - st, fl = Wx('filled', 3) - st, ne = Wx('nerve', 3) - st, en = Wx('endings.', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 520], zoom: 0.06, note: 'x-ray: a big fingertip pointing up (on screen at the cut, a few nerve endings); endings flash yellow + burst on "stings"; ring round the tip on "fingertips"; endings fill in on "filled"; NERVE ENDINGS pill (over the finger) on "nerve", endings glow on "endings"; tracker top left',
      draw(lt, d, t) {
        K.xray(t);
        const lit = Math.max(blip(lt, sti, 0.7), lt > ne ? 0.8 * eo(seg(lt, ne, ne + 0.3)) : 0, 0.4 * blip(lt, en, 0.5));
        K.pcFingerX(540, 500, 1.45, Math.PI / 2, { packed: eio(seg(lt, fl - 0.05, fl + 0.5)), lit, t, len: 1100 });
        K.burst(540, 300, 1.6, blip(lt, sti, 0.5));
        K.hiRing(540, 470, 215, 215, blip(lt, fi, 0.7));
        scr(() => { K.pill('NERVE ENDINGS', 540, 1060, 52, C.ink, C.white, pop(lt, ne - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + sti, 'zip', { gain: 0.4 }); cue(st + fi, 'pop', { gain: 0.35 }); cue(st + fl, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + ne, 'pop', { gain: 0.4 });
  }

  // ── 5 · RELATABLE "Ever flinched before touching a doorknob in winter?" (coat on, hand hovers, flinches before touching) ──
  {
    const st = at('ever', 4), fl = Wx('flinched', 4) - st, be = Wx('before', 4) - st, dk = Wx('doorknob', 4) - st, wi = Wx('winter?', 4) - st;
    const WIN = [80, 360, 220, 290];
    add({ id: 'S05', at: st, cam: [560, 700], zoom: 0.07, note: 'relatable: wide hallway, snowy window left, the hero in his winter coat reaching for the knob (on screen at the cut); on "flinched" he jerks his hand back before touching (eyes squeezed); from "before" he creeps the finger back, trembling; knob ring on "doorknob"; window ring on "winter"',
      draw(lt, d, t) {
        wideHall(t, { win: WIN, knobHi: blip(lt, dk, 0.6) });
        const o0 = { x: 470, y: HY, s: WS };
        const r1 = eo(seg(lt, 0, fl)), back = lt > fl - 0.05 ? eo(seg(lt, fl - 0.05, fl + 0.15)) * (1 - eio(seg(lt, be, be + 1.0))) : 0;
        const ext = lerp(0.55, 0.85, r1) * (1 - back * 0.9) + (lt > be ? 0.08 * eio(seg(lt, be, be + 1.0)) : 0);
        const tx = lerp(540, 700 - KW[2] - 40, ext) + (lt > be + 0.3 ? Math.sin(t * 40) * 3 : 0), ty = lerp(850, 768, ext);
        const o = { ...o0, arm: reachW(o0, tx, ty), finger: Math.PI / 2, eyes: back > 0.4 && lt < be + 0.2 ? 'squeeze' : 'n', look: 1, mouth: 'flat', brow: 0.6, sad: 0.4, t };
        K.hfCoatMan(o);
        K.shockLines(o.x, o.y - 336 * WS, 110, back > 0.3 && lt < be + 0.3 ? 1 : 0);
        K.hiRing(WIN[0] + WIN[2] / 2, WIN[1] + WIN[3] / 2, 115, 180, blip(lt, wi, 0.6));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fl, 'boing', { gain: 0.35 }); cue(st + be, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + dk, 'pop', { gain: 0.35 }); cue(st + wi, 'tock', { gain: 0.3 });
  }

  // ── 6a · RE-HOOK "But here's the weird part:" (hard cut outside: the house in the snow) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.12, note: 'RE-HOOK, new place: outdoors, a warm house in falling snow (on screen at the cut), the camera pushes in; bounce + burst on "weird"; the windows flash on "part"; snow kept off the tracker',
      draw(lt, d, t) {
        K.rnWinterBg(1000, 1);
        K.ssHouse(540, 1000, 0.95 * (1 + 0.04 * blip(lt, we, 0.35)), { glow: 0.75 + 0.25 * blip(lt, pa, 0.5) });
        K.rnSnow(t, { n: 46, y1: 1150, skip: [[30, 50, 320, 210]] });
        K.burst(830, 420, 1.6, blip(lt, we, 0.5));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.4 }); cue(st + pa, 'pop', { gain: 0.3 });
  }

  // ── 6b · "the real culprit is dry air." (big humidity dial: the needle swings into DRY) ──
  {
    const st = at('the', 5, 1), cu = Wx('culprit', 5) - st, dr = Wx('dry', 5) - st, ai = Wx('air.', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.06, note: 'indoors: the wall humidity dial big (on screen at the cut, needle mid); yellow flash ring on "culprit"; the needle swings hard into the sand DRY zone on "dry"; bounce on "air"',
      draw(lt, d, t) {
        ctx.fillStyle = WALL; ctx.fillRect(-300, -300, W + 600, H + 600);
        const lv = lerp(0.5 + 0.03 * Math.sin(lt * 7), 0.8, eob(seg(lt, dr - 0.05, dr + 0.4)));
        K.ssHumidDial(540, 660, 280, { level: lv, labels: true, sc: lerp(0.9, 1, eo(seg(lt, 0, 0.25))) * (1 + 0.05 * blip(lt, ai, 0.35)), hi: blip(lt, cu, 0.6) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + cu, 'pop', { gain: 0.35 }); cue(st + dr, 'slide', { dur: 0.35, gain: 0.35 }); cue(st + ai, 'boing', { gain: 0.3 });
  }

  // ── 7a · "Humid air leaves a water film that leaks charge away." (humid: water film on the skin, charge slides off) ──
  const GAP = [380, 480];
  {
    const st = at('humid', 6), hu = Wx('humid', 6) - st, fi = Wx('film', 6) - st, le = Wx('leaks', 6) - st, aw = Wx('away.', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.05, note: 'humid air (pale blue, floating water drops) over a giant fingertip with cyan charge dots on its skin (on screen at the cut); HUMID AIR pill on "humid"; the water film shimmers in along the skin + WATER FILM tag on "film"; from "leaks" the dots slide off along the film and fade',
      draw(lt, d, t) {
        const R = K.ssFilmSkin(t, { humid: 1, film: eo(seg(lt, fi - 0.1, fi + 0.3)), leak: eio(seg(lt, le, aw + 0.4)), gap: GAP });
        scr(() => {
          K.pill('HUMID AIR', 540, 330, 56, C.ink, C.white, pop(lt, hu - 0.03, 0.3));
          K.tag('WATER FILM', 430, 560, 430, R.top - 12, 48, pop(lt, fi - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + hu, 'pop', { gain: 0.35 }); cue(st + fi, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + le, 'slide', { dur: 0.8, gain: 0.3 });
  }

  // ── 7b · "Dry air can't." (dry: no film, the charge piles up and stays) ──
  {
    const st = at('dry', 6), dr = Wx('dry', 6) - st, ca = Wx("can't.", 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.06, note: 'dry air (pale sand, no drops, no film) over the same fingertip, charge dots stuck and jittering (on screen at the cut), more pile on; DRY AIR pill on "dry"; on "can\'t" a dashed leak arrow appears with a red X on it',
      draw(lt, d, t) {
        const R = K.ssFilmSkin(t, { humid: 0, film: 0, leak: 0, stuck: eo(seg(lt, 0.05, ca + 0.2)), gap: null });
        const ax = pop(lt, ca - 0.05, 0.25);
        if (ax > 0) {
          ctx.save(); ctx.globalAlpha = clamp(ax); ctx.setLineDash([22, 16]); line([[470, R.top - 150], [790, R.top - 150]], C.ink, 10); ctx.setLineDash([]);
          ctx.beginPath(); ctx.moveTo(820, R.top - 150); ctx.lineTo(780, R.top - 176); ctx.lineTo(780, R.top - 124); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
          K.redX(640, R.top - 150, 0.22 * ax, 1);
        }
        scr(() => { K.pill('DRY AIR', 540, 330, 56, C.ink, C.white, pop(lt, dr - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + dr, 'pop', { gain: 0.35 }); cue(st + ca, 'slam', { gain: 0.4 });
  }

  // ── 8 · ANSWER "The charge sits on you. Metal lets it jump." (shuffling on the rug, dots pile on him; A check; spark to the knob) ──
  {
    const st = at('the', 7), si = Wx('sits', 7) - st, yo = ANS - st, me = Wx('metal', 7) - st, ju = Wx('jump.', 7) - st;
    const X0 = 180, X1 = 420;
    add({ id: 'S10', at: st, cam: [520, 700], zoom: 0.04, note: 'ANSWER (73%): wide hallway, the hero shuffling across the carpet in socks (on screen at the cut), cyan sparks at the socks, charge dots piling onto him from "sits"; the tracker grows back to big pills; on "you." the dots flash, A YOU gets the green check, B DOORKNOB dims with a grey X; silent COMMENT A OR B pill (44 px, 1.4 s) right, over the door; on "metal" he stops and reaches, knob ring; on "jump" the spark jumps finger → knob, the dots vanish, he flinches',
      draw(lt, d, t) {
        wideHall(t, { knobHi: blip(lt, me, 0.6) });
        const walk = clamp(lt / (me - 0.1)), x = lerp(X0, X1, eio(walk)), stepA = walk < 1 ? 0.16 * Math.sin(lt * 9) : 0;
        const o0 = { x, y: HY, s: WS };
        const rc = eio(seg(lt, me, me + 0.5)), fl = lt > ju ? eo(seg(lt, ju + 0.05, ju + 0.35)) : 0;
        const tgt = [lerp(560, 668, rc) - 90 * fl, lerp(900, 768, rc) - 60 * fl];
        const arm = rc > 0 ? reachW(o0, tgt[0], tgt[1], lerp(1.2, Math.PI / 2, rc) - 1.2 * fl) : K.ARM.down;
        const wide = lt > ju && lt < ju + 0.9;
        const o = { ...o0, step: stepA, arm, armL: K.ARM.down, finger: rc > 0 ? lerp(1.2, Math.PI / 2, rc) - 1.2 * fl : null, eyes: wide ? 'wide' : 'n', look: lt > me ? 1 : 0.5, mouth: wide ? 'o' : (lt > yo ? 'smirk' : 'flat'), brow: wide ? 1 : 0.4 };
        K.man(o); K.ncSocks(o);
        const n = lerp(2, 18, eo(seg(lt, si - 0.1, yo)));
        K.ssBodyCharge(o, n, { a: lt > ju ? 1 - seg(lt, ju + 0.05, ju + 0.3) : 1, t, flash: blip(lt, yo, 0.5), sock: true });
        if (rc > 0) {
          const tip = K.ssTip(o);
          if (lt > ju - 0.02 && lt < ju + 0.3) { ctx.save(); ctx.globalAlpha = 1 - seg(lt, ju + 0.18, ju + 0.3); K.burst(KW[0] - KW[2], KW[1], 0.8, 1); K.ssBolt([KW[0] - KW[2] + 2, KW[1]], tip, t, 9, 4, 9); ctx.restore(); }
          if (lt > ju) { ctx.save(); ctx.translate(o.x, o.y - 336 * WS); ctx.scale(0.6, 0.6); K.shockLines(0, 0, 115, 1 - seg(lt, ju + 0.6, ju + 0.9)); ctx.restore(); }
        }
        scr(() => {
          AB(LAY.track, LAY.reveal, eio(seg(lt, 0.02, 0.4)), { check: pop(lt, yo, 0.3), ha: blip(lt, yo, 0.4), dimB: eo(seg(lt, yo, yo + 0.25)), wrong: pop(lt, yo + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'sizzle', { dur: 1.2, gain: 0.12 }); cue(st + si, 'pop', { gain: 0.3 }); cue(ANS, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
    cue(st + me, 'pop', { gain: 0.3 }); cue(st + ju, 'zip', { gain: 0.45 });
  }

  // ── 9 · "Knuckle first: fewer nerve endings, smaller sting." (close-up: the knuckle touches the knob, a tiny spark; sparse x-ray) ──
  {
    const st = at('knuckle', 8), kn = Wx('knuckle', 8) - st, fi = Wx('first:', 8) - st, fe = Wx('fewer', 8) - st, ne = Wx('nerve', 8) - st, sm = Wx('smaller', 8) - st, sg = Wx('sting.', 8) - st;
    const LZ = [640, 430, 125];
    add({ id: 'S11', at: st, cam: [600, 760], zoom: 0.04, note: 'hallway close-up (frame-1 framing), the hero\'s FIST coming in knuckles-first (on screen at the cut); ring on the knuckles on "knuckle"; on "first" they touch the knob: a tiny spark, a small wince; x-ray lens with SPARSE nerve endings + leader to the knuckles + KNUCKLE pill on "fewer"; endings pulse on "nerve"; he smiles on "smaller"/"sting"; + FOLLOW pops top left',
      draw(lt, d, t) {
        closeHall(t, { dial: false });
        const r = eio(seg(lt, 0, fi)), fl = lt > fi ? 0.18 * Math.sin(Math.PI * seg(lt, fi, fi + 0.6)) : 0;
        const hx = lerp(212, 343, r) - 60 * fl, hy = lerp(-150, -259, r);
        const o = { ...HC, arm: K.ssReachPose(hx, hy), finger: null, eyes: lt > fi && lt < fi + 0.4 ? 'squeeze' : 'n', look: 1, mouth: lt > sm ? 'smile' : 'flat', brow: 0.4 };
        K.man(o);
        const kp = K.ssManFist(o);
        if (lt > fi - 0.02 && lt < fi + 0.22) { ctx.save(); ctx.globalAlpha = 1 - seg(lt, fi + 0.12, fi + 0.22); K.ssBolt([KC[0] - KC[2] + 2, KC[1]], kp, t, 6, 3, 5); ctx.restore(); }
        K.hiRing(kp[0] - 30, kp[1], 80, 80, blip(lt, kn, 0.6));
        scr(() => {
          const ls = pop(lt, fe - 0.03, 0.3);
          if (ls > 0) {
            ctx.save(); ctx.globalAlpha = clamp(ls); line([[LZ[0] + 92, LZ[1] + 100], [kp[0] - 16, kp[1] - 8]], C.ink, 8); ctx.restore();
            K.lens(LZ[0], LZ[1], LZ[2], ls, () => K.pcNerveMap(0, 0, 320, 320, { step: 100, seed: 3, t, lit: 0 }), C.xnavy);
            if (lt > ne) K.hiRing(LZ[0], LZ[1], 150, 150, blip(lt, ne, 0.6));
            K.pill('KNUCKLE', LZ[0], LZ[1] + 205, 40, C.ink, C.white, ls);
          }
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + kn, 'pop', { gain: 0.3 }); cue(st + fi, 'zip', { gain: 0.2 }); cue(st + fe, 'pop', { gain: 0.4 }); cue(st + ne, 'tock', { gain: 0.25 }); cue(st + sg, 'boing', { gain: 0.25 }); cue(FOL, 'pop', { gain: 0.3 });
  }

  // ── 10a · TEASE "Next Body File: chapped lips." (cut on "Next": at the bathroom mirror, chapped lips) ──
  const MO = { x: 540, y: 1020, s: 1.35 };
  const mirrorScene = (t, { lick = 0, flash = 0, evap = 0, ring = 0, mouthRing = 0 } = {}) => {
    let m = null;
    K.ssBathroom(150, 280, 930, 1050, () => {
      const o = { ...MO, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', look: 0, lookY: 0, mouth: 'none', brow: 0.5, sad: 0.3 };
      K.man(o);
      m = K.ssManLips(o, { dry: 1, lick, flash, t });
      if (evap > 0) for (const sd of [-1, 1]) K.ssEvap(m[0] + sd * 205, m[1], 1.1, t + sd, evap, 2.2);
    });
    K.hiRing(MO.x, MO.y - 274 * MO.s + 2, 66, 40, mouthRing);
    return m;
  };
  const endCard = (t, { files = 1, next = 1, lips = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.ssLipsBadge(EC.lips[0], EC.lips[1], 0.8, lips);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, ch = Wx('chapped', 9) - st, li = Wx('lips.', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'tease (cut on "Next"): the hero in the bathroom mirror with dry, cracked lips (on screen at the cut); NEXT pill at lt 0.05; BODY FILES on "Body"; lips badge pops on "chapped"; ring round his lips on "lips"; + FOLLOW stays',
      draw(lt, d, t) {
        mirrorScene(t, { mouthRing: blip(lt, li, 0.6) });
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), files: pop(lt, bo - 0.03, 0.3), lips: pop(lt, ch - 0.03, 0.3) * (1 + 0.1 * blip(lt, li, 0.4)) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + ch, 'pop', { gain: 0.4 }); cue(st + li, 'boing', { gain: 0.3 });
  }

  // ── 10b · "Licking them dries them" (closer on the mirror: a quick lick; the lips blanch + wisps on "dries") ──
  {
    const st = at('licking', 9), li = Wx('licking', 9) - st, dr = Wx('dries', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.12, note: 'mirror, pushing in on his face (on screen at the cut): the tongue tip slides along the lips on "licking"; on "dries" the lips blanch (pale, cracked); end card stays',
      draw(lt, d, t) {
        mirrorScene(t, { lick: lt > li - 0.05 ? 1 - seg(lt, dr, dr + 0.15) : 0, flash: lt > dr ? eo(seg(lt, dr, dr + 0.2)) : 0, evap: lt > dr ? eo(seg(lt, dr, dr + 0.2)) : 0 });
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(st + li, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + dr, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  // ── 10c · LOOP "them faster." → back in the hallway: lick, reach for the knob, ZAP = frame 1, + end card ──
  {
    const st = at('them', 9, 1), fa = Wx('faster.', 9), HOOK_CAM = [600, 760], Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook close-up on clock t - T_LAST (punch cancelled, zoom 0): he licks his chapped lips, reaches his index finger for the brass knob, the spark fires at tl -0.04 → last frame = frame 1 minus the question pill; end card: BODY FILES + FOLLOW (top left), NEXT + lips badge (top right). No end question',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        if (tl >= -0.35) zapClose(tl); else hookScene(tl, { lick: tl < -1.45 ? 1 : 0 });
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.25, gain: 0.15 }); cue(T_LAST - 0.9, 'slide', { dur: 0.6, gain: 0.2 }); cue(T_LAST - 0.35, 'zip', { gain: 0.4 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
