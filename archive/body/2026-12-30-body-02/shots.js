// WHY DO YOUR LEGS GO NUMB ON THE TOILET?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): tiled bathroom, SIDE VIEW, the hero (fully clothed) half-way up from a CLOSED toilet lid,
// far hand pushing off the lid, phone held out in his near hand, the near knee buckling (wobble marks, yellow pins-and-needles
// sparks round the shin and foot), face mid-"whoa"; a round x-ray window on the near thigh shows the yellow nerve pinched thin with
// fizzy tingles. "WHY SO NUMB?" (owner 2026-12-25, meta onscreen_hook) at y 185 from frame 0, above his head. The hook scene runs on
// its own clock tl (0 = frame 1): seated scrolling (tl < -1.0), rises (-1.0..-0.3), the knee buckles (-0.45..0), the window pops
// (-0.35..-0.15), sparks (-0.3..0). tl >= 0 holds the buckle (knee bob, sparks twinkle).
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus the
// end card and the silent TEST 14 arm A question "HOW MANY MINUTES?" (from T_LAST - 3, y 260, between the end card and his head).
// A/B: big stacked "A BLOOD CUT OFF" (red drop icon) / "B NERVES SQUASHED" (yellow nerve icon) pop on "blood" / "nerves" in line 1
// (same style), shrink into a small top-left tracker (lines 2-5, unchanged), grow back in line 6: B gets the check on the second
// "Nerves", A a grey "partly" dash + dims (blood flow is also mentioned by Cleveland Clinic: "mostly", never a second check).
// Silent COMMENT A OR B pill (48 px, 1.5 s) from 0.15 s after that "Nerves". No NERVE label or nerve glow before line 6.
// Rewatch: the phone in his hand in frame 1 shows the same timer dial that line 2 zooms into; in line 5 the leg's phone sits on
// the thigh where frame 1's x-ray window showed the pinched nerve.
// words.json fixes (Whisper zero-length / late onsets, set from the waveform energy): L1 "That" 2.58-2.58 → 2.42-2.54, "is"
// 3.56-3.56 → 3.43-3.56; L2 "Blame" 6.06 → 5.90; L5 "But" 17.16-17.16 → 17.07-17.20; L6 "Blood" 22.16 → 22.04, second "Nerves"
// 23.36 → 23.26, "they" 25.10-25.10 → 24.98-25.14, "stop" 25.12 → 25.17; L7 "Numb" 26.78-26.78 → 26.60-26.80; L8 "Next"
// 29.52 → 29.42, "Body" 29.64 → 29.70, "why" 30.78-30.78 → 30.63-30.80.
// Caps re-chunked (chunks under 0.3 s): L0 "WHY DO YOUR | LEGS GO NUMB", L2 "BLAME THE PHONE:", L3 "WITHOUT A | PHONE?",
// L6 "BLOOD OR | NERVES? | NERVES, MOSTLY:" (so the answer chunk starts on the SECOND "Nerves") and "THEY STOP SENDING | SIGNALS.", L7 "NUMB FOR A | LONG TIME,".
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, line, circle, ell, bigText } from './core/lib.js';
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
  const blip = (lt, a, d = 0.35) => (lt > a && lt < a + d ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const FLOOR = 1150;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('doctor.', 7);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.tlColdBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };
  const Q0 = T_LAST - 3.0, QY = 260;
  const endQ = (t) => K.clQPill([['HOW', 0], ['MANY', 0], ['MINUTES?', 1]], 540, QY, 48, pop(t, Q0, 0.3));

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 54, TA = 'BLOOD CUT OFF', TB = 'NERVES SQUASHED';
  const wB = () => K.clAbWidth(TB, PS);
  const LAY = (yA, yB, extra) => { const x0 = (W - (wB() + extra)) / 2; return { a: [x0, yA], b: [x0, yB], sc: 1, x0 }; };
  const TRACK = { a: [40, 80], b: [40, 150], sc: 0.55 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.tlChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, dash: (o.dash || 0) > 0.08 ? o.dash : 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.tlChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const DONE = { check: 1, dash: 1, dimA: 1 };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {   // k 0 = big pills (layout L1), 1 = tracker (with `to` marks)
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHY', 0], ['SO', 0], ['NUMB?', 1]], HQY = 185, HQS = 84;
  const HK = { x: 350, y: FLOOR - 330 * 0.78, s: 0.78 };
  const hookScene = (tl) => {
    K.tlTileWall(FLOOR);
    K.tlToiletSide(HK.x, HK.y, HK.s);
    const up = tl >= 0 ? 1 : eio(seg(tl, -1.0, -0.3));
    const bk = tl >= 0 ? 1 - 0.12 * Math.sin(tl * 7) ** 2 : eo(seg(tl, -0.45, -0.1));
    const P = K.tlRiserPose(HK.x, HK.y, HK.s, 0.68 * up, bk);
    const whoa = tl >= -0.4;
    const scroll = (tl < -1 ? tl : -1) * 90;
    const R = K.tlBody({ ...P, t: tl, eyes: whoa ? 'wide' : 'n', mouth: whoa ? 'o' : 'flat', brow: whoa ? 1 : 0, lookY: whoa ? 0 : 1,
      nflex: P.nflex + 0.35 * (1 - up),
      far: { ...P.far, hand: [lerp(200, -70 - P.hip[0], up), lerp(-20, -40 - P.hip[1], up)], open: up > 0.5, elbow: 1 },
      near: { ...P.near, hand: [lerp(250, 430, up), lerp(-70, 40, up)] }, phone: { rot: lerp(-0.6, -0.2, up), timer: 2.2, scroll } });
    const lk = tl >= 0 ? 1 : eob(seg(tl, -0.35, -0.15));
    if (lk > 0) {
      const c = R.nearThigh(0.45), ang = Math.atan2(R.nearKnee[1] - R.hip[1], R.nearKnee[0] - R.hip[0]);
      K.tlThighLens(c[0], c[1], 100, { rot: ang, squash: 1, tingle: 1, vessel: 0, sig: tl, block: 1, t: tl, sc: lk });
    }
    const sk = tl >= 0 ? 1 : seg(tl, -0.3, -0.05), a = R.nearAnkle, kn = R.nearKnee;
    if (sk > 0) K.tingles([[kn[0] + 150, kn[1] - 10, 'spark', 0, sk], [a[0] + 165, a[1] - 30, 'spark', 0, sk], [a[0] + 120, a[1] - 190, 'spark', 0, sk]], tl, 1.0);
    if (tl > -0.2) K.tlWobble(kn[0] - 30, kn[1] + 10, 0.9, tl, tl >= 0 ? 1 : seg(tl, -0.2, -0.05), [1]);
    return R;
  };

  // ── 1 · HOOK "Why do your legs go numb on the toilet?" ──
  {
    const LG = Wx('legs', 0), NU = Wx('numb', 0), TO = Wx('toilet?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the felt moment, big: side view, the clothed hero half-way up from a CLOSED toilet lid (far hand pushing off the lid), phone held out in his near hand, the near knee buckling (wobble marks), yellow pins-and-needles sparks on the shin and foot, face mid-"whoa"; x-ray window on the near thigh: the yellow nerve pinched thin with fizzy tingles; WHY SO NUMB? pill (y 185, above his head) from frame 0, bounces on "numb"; held (knee bob) through the 0.9 s grab',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, NU, 0.35)));
      } });
    cue(0.0, 'boing', { gain: 0.3 }); cue(LG, 'tock', { gain: 0.25 }); cue(NU, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(TO, 'pop', { gain: 0.25 });
  }

  // ── 2 · GUESS "That numb leg: is your blood cut off, or your nerves squashed?" (wider: big stacked A / B pills) ──
  const WS = { x: 330, y: FLOOR - 330 * 0.66, s: 0.66 };
  const wideHero = (t, o = {}) => {
    K.tlTileWall(FLOOR);
    K.tlToiletSide(WS.x, WS.y, WS.s);
    const bk = 0.85 - 0.15 * Math.sin(t * 7) ** 2;
    const P = K.tlRiserPose(WS.x, WS.y, WS.s, 0.68, bk);
    const R = K.tlBody({ ...P, t, eyes: 'wide', mouth: o.mouth || 'o', brow: o.brow ?? 0.8,
      far: { ...P.far, hand: [-70 - P.hip[0], -40 - P.hip[1]], open: true, elbow: 1 }, near: { ...P.near, hand: [430, 40] }, phone: { rot: -0.2, timer: 2.2 } });
    const a = R.nearAnkle, kn = R.nearKnee, sk = o.spark ?? 1;
    if (sk > 0) K.tingles([[kn[0] + 145, kn[1] - 15, 'spark', 0, sk], [a[0] + 140, a[1] - 30, 'spark', 0, sk], [a[0] + 100, a[1] - 160, 'spark', 0, sk]], t, 0.9 * (o.sparkS || 1));
    K.tlWobble(kn[0] - 24, kn[1] + 8, 0.75, t, 1, [1]);
    return R;
  };
  {
    const st = at('that', 1), nu = Wx('numb', 1) - st, bl = Wx('blood', 1) - st, ne = Wx('nerves', 1) - st, sq = Wx('squashed?', 1) - st, Le1 = T.lines[1].end;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.03, note: 'guess (hero on screen at the cut, wider, same wobble): sparks flare on "numb"; big stacked A BLOOD CUT OFF (red drop icon) pops on "blood", B NERVES SQUASHED (yellow nerve icon) on "nerves" (same size/style, y 200 / 322); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        wideHero(t, { sparkS: 1 + 0.4 * blip(lt, nu, 0.5) });
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), L1 = LAY(195, 338, 190), iconK = 1 - eio(seg(k, 0, 0.4)), ix = L1.x0 + wB() + 122;
          const sA = pop(lt, bl - 0.03, 0.25), sB = pop(lt, ne - 0.03, 0.25);
          K.tlIcon('drop', ix, 195, 0.72, sA * iconK, t); K.tlIcon('nerve', ix, 338, 0.72, sB * iconK, t);
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, bl + 0.1, 0.4), hb: blip(lt, ne + 0.1, 0.4) + blip(lt, sq + 0.05, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + nu, 'sparkle', { dur: 0.3, gain: 0.25 }); cue(st + bl, 'pop', { gain: 0.5 }); cue(st + ne, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 3 · "Blame the phone:" (close-up: the phone in his hand, feed scrolling, the timer dial in the status bar) ──
  {
    const st = at('blame', 2), ph = Wx('phone:', 2) - st;
    add({ id: 'S03', at: st, cam: [560, 650], zoom: 0.06, note: 'tease payoff starts (phone on screen at the cut): close-up of the phone in his hand (arm from the lower left), a generic feed scrolling, the no-digit timer dial in the status bar (same as frame 1); the phone bounces with a yellow burst on "phone"; tracker top left',
      draw(lt, d, t) {
        K.tlTileWall(FLOOR);
        const b = blip(lt, ph, 0.4);
        if (lt > ph - 0.03) K.burst(600, 640, 1.5 * eo(seg(lt, ph - 0.03, ph + 0.2)), clamp(1 - seg(lt, ph + 0.3, ph + 0.6)));
        K.tlHandPhone(600, 640 - 20 * b, 3.1 * (1 + 0.04 * b), { arm: [-80, 1080], rot: -0.1, scroll: t * 120, timer: 2.2 + t * 0.6 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.6, gain: 0.15 }); cue(st + ph, 'boing', { gain: 0.35 });
  }

  // ── bar chart (lines 2-3) ──
  const CH = { x0: 210, base: 960, w: 660, maxH: 1300 };
  const chart = (bars, o = {}) => K.tlBars(CH.x0, CH.base, CH.w, CH.maxH, bars, o);
  const chartBg = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── 4 · "in one study, thirty-seven percent" (left bar grows to 37% over a phone icon) ──
  {
    const st = at('in', 2), su = Wx('study,', 2) - st, th = Wx('thirty-seven', 2) - st, pe = Wx('percent', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.04, note: 'the study (chart on screen at the cut: baseline + phone icon): ONE STUDY pill pops on "study" (y 262); the left bar (phone icon under it) grows and "37%" pops on "thirty-seven"; the bar bounces on "percent"; right slot still empty; tracker top left',
      draw(lt, d, t) {
        chartBg();
        const g = eio(seg(lt, th - 0.03, th + 0.35));
        chart([{ v: 0.37, h: g * (1 + 0.04 * blip(lt, pe, 0.35)), label: 'phone', text: '37%', ta: pop(lt, th - 0.02, 0.3), ia: pop(lt, 0.03, 0.25) }, { v: 0, label: 'none', ia: 0 }]);
        scr(() => { K.pill('ONE STUDY', 540, 262, 50, C.ink, C.white, pop(lt, su - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.35 }); cue(st + th, 'slide', { dur: 0.35, gain: 0.3 }); cue(st + th + 0.3, 'thud', { gain: 0.35 }); cue(st + pe, 'boing', { gain: 0.25 });
  }

  // ── 5 · "of toilet scrollers sat over five minutes." (on the closed lid, scrolling; stopwatch; OVER 5 MIN) ──
  const SX = { x: 300, y: FLOOR - 330 * 0.8, s: 0.8 };
  {
    const st = at('toilet', 2), sc = Wx('scrollers', 2) - st, ov = Wx('over', 2) - st, fi = Wx('five', 2) - st, mi = Wx('minutes.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 1000], zoom: 0.04, note: 'toilet scrollers (hero on screen at the cut): side view, the clothed hero sits on the CLOSED lid hunched over his phone, scrolling; a stopwatch (no digits) top right, its hand sweeping from "over"; OVER 5 MIN pill pops on "five" under the stopwatch; tracker top left',
      draw(lt, d, t) {
        K.tlTileWall(FLOOR);
        K.tlToiletSide(SX.x, SX.y, SX.s);
        const P = K.tlRiserPose(SX.x, SX.y, SX.s, 0, 0);
        K.tlBody({ ...P, t, eyes: 'n', lookY: 1, mouth: 'flat', nflex: 0.42, lean: 0.3, far: { ...P.far, hand: [210, -10] }, near: { ...P.near, hand: [260, -80] },
          phone: { rot: -0.65, timer: 2.2 + t * 0.6, scroll: t * (lt > sc ? 160 : 70) } });
        const sw = pop(lt, 0.03, 0.25), ang = lerp(0, TAU * 1.4, eio(seg(lt, ov, mi + 0.3)));
        if (sw > 0) { ctx.save(); ctx.translate(810, 520); ctx.scale(sw, sw); K.stopwatch(0, 0, 0.36, ang); ctx.restore(); }
        scr(() => { K.pill('OVER 5 MIN', 810, 700, 52, C.yellow, C.ink, pop(lt, fi - 0.03, 0.3) * (1 + 0.05 * blip(lt, mi, 0.35))); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + sc, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + ov, 'tock', { gain: 0.3 }); cue(st + ov + 0.3, 'tock', { gain: 0.25 }); cue(st + fi, 'pop', { gain: 0.45 }); cue(st + mi, 'tock', { gain: 0.3 });
  }

  // ── 6 · "Without a phone? Only about seven percent did." (both bars: 37% vs a short 7% over a crossed-out phone) ──
  {
    const st = at('without', 3), ph = Wx('phone?', 3) - st, on = Wx('only', 3) - st, se = Wx('seven', 3) - st, pe = Wx('percent', 3) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.04, note: 'the comparison (chart + phone icon on screen at the cut): OVER 5 MIN header pill (y 262); the 37% bar stands left; a second phone icon pops right at the cut and gets a red slash on "phone"; on "seven" the right bar grows (short) and "7%" pops; bounce on "percent"; tracker top left',
      draw(lt, d, t) {
        chartBg();
        const g = eio(seg(lt, se - 0.03, se + 0.3));
        chart([{ v: 0.37, h: 1, label: 'phone', text: '37%', ta: 1, ia: 1 },
          { v: 0.07, h: g * (1 + 0.1 * blip(lt, pe, 0.35)), label: 'nophone', cross: eo(seg(lt, ph - 0.05, ph + 0.2)), text: '7%', ta: pop(lt, se - 0.02, 0.3), ia: pop(lt, 0.03, 0.25) * (1 + 0.08 * blip(lt, on, 0.35)), col: C.pink, colD: C.pinkDark }]);
        scr(() => { K.pill('OVER 5 MIN', 540, 262, 50, C.yellow, C.ink, 1); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + ph, 'slam', { gain: 0.3 }); cue(st + se, 'slide', { dur: 0.25, gain: 0.3 }); cue(st + se + 0.25, 'pop', { gain: 0.4 }); cue(st + pe, 'boing', { gain: 0.25 });
  }

  // ── 7 · RELATABLE "Ever stood up on a leg that felt numb and heavy?" (he stands; the leg wobbles, sparks, heavy arrows) ──
  const RS = { x: 300, y: FLOOR - 330 * 0.64, s: 0.64 };
  {
    const st = at('ever', 4), sd = Wx('stood', 4) - st, lg = Wx('leg', 4) - st, nu = Wx('numb', 4) - st, he = Wx('heavy?', 4) - st;
    add({ id: 'S08', at: st, cam: [560, 1000], zoom: 0.03, note: 'relatable (hero on screen at the cut, seated on the closed lid, phone in hand): he stands up on "stood"; on "leg" the near knee starts to buckle and wobble; on "numb" yellow sparks pop round the shin and foot; on "heavy" two red arrows push down beside the foot and the foot thuds; tracker top left',
      draw(lt, d, t) {
        K.tlTileWall(FLOOR);
        K.tlToiletSide(RS.x, RS.y, RS.s);
        const up = eio(seg(lt, sd - 0.05, sd + 0.55)), bk = eo(seg(lt, lg - 0.05, lg + 0.25)) * (0.8 - 0.2 * Math.sin(t * 8) ** 2);
        const thud = blip(lt, he, 0.3);
        const P = K.tlRiserPose(RS.x, RS.y, RS.s, up, bk);
        const R = K.tlBody({ ...P, y: P.y + 8 * thud, t, eyes: lt > lg ? 'wide' : 'n', mouth: lt > nu ? 'o' : 'flat', brow: lt > lg ? 0.8 : 0, lookY: lt < sd ? 1 : 0,
          numb: 0.6 * eo(seg(lt, nu, nu + 0.3)),
          far: { ...P.far, hand: lt < sd ? [200, -10] : [30, 300 - 20 * up] }, near: { ...P.near, hand: [lerp(260, 300, up), lerp(-80, 120, up)] }, phone: { rot: lerp(-0.6, -0.1, up), timer: 2.2 } });
        const a = R.nearAnkle, kn = R.nearKnee, sk = pop(lt, nu - 0.03, 0.3);
        if (sk > 0) K.tingles([[kn[0] + 145, kn[1] - 15, 'spark', 0, sk], [a[0] + 140, a[1] - 30, 'spark', 0, sk], [a[0] + 110, a[1] - 160, 'spark', 0, sk]], t, 0.9);
        if (lt > lg) K.tlWobble(kn[0] - 24, kn[1] + 8, 0.72, t, seg(lt, lg, lg + 0.2), [1]);
        const hv = pop(lt, he - 0.03, 0.25);
        if (hv > 0) { ctx.save(); ctx.translate(a[0] + 345, a[1] - 140 + 12 * Math.sin(t * 9)); ctx.scale(0.55 * hv, 0.55 * hv); K.arrow(0, 0, 300, Math.PI / 2, 1); ctx.restore(); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sd, 'slide', { dur: 0.45, gain: 0.25 }); cue(st + lg, 'boing', { gain: 0.3 }); cue(st + nu, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + he, 'thud', { gain: 0.5 });
  }

  // ── call diagram (line 5): brain + handset top right, the leg (thigh from the left edge) with its phone, dotted call line ──
  const BR = { x: 790, y: 420, s: 0.42 }, HS = [590, 500];
  const LEG = { hip: [-120, 930], knee: [600, 930], ank: [630, 1060] };
  const LPH = [300, 760];
  const legDiagram = () => {
    line([LEG.hip, LEG.knee], C.pantsShade, 158); line([LEG.knee, LEG.ank], C.pantsShade, 140);
    ell(LEG.ank[0] + 60, LEG.ank[1] + 22, 100, 38, '#5A4030');
    line([LEG.hip, LEG.knee], C.pants, 144); line([[LEG.knee[0] - 4, LEG.knee[1]], [LEG.ank[0] - 4, LEG.ank[1]]], C.pants, 126);
  };
  const callScene = (lt, t, o = {}) => {
    ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.fillStyle = '#A9D8EC'; ctx.fillRect(-300, FLOOR, W + 600, H);
    legDiagram();
    K.tlHandset(HS[0], HS[1], 0.55, { rot: -0.35, ring: o.hring || 0, t, sc: o.hsSc ?? 1 });
    K.brain(BR.x, BR.y, BR.s * (o.brainSc ?? 1), { t, wob: o.wob || 0 });
    const callPts = [[HS[0] - 70, HS[1] + 60], [470, 600], [LPH[0] + 20, LPH[1] - 125]];
    K.tlCallLine(callPts, { drawn: o.drawn ?? 1, sig: o.sig ?? -1, stopAt: o.stopAt ?? 1, a: o.lineA ?? 1 });
    K.tlPhone(LPH[0], LPH[1], 1.05, { ring: o.ring || 0, t, dim: o.dim || 0, sc: o.phoneSc ?? 1 });
  };

  // ── 8 · RE-HOOK "But here's the weird part:" (hard cut: a big cartoon brain; a phone handset pops and rings on "weird") ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st;
    add({ id: 'S09', at: st, cam: [600, 560], zoom: 0.07, note: 'RE-HOOK, clear change (hard cut to a sky-blue card; brain on screen at the cut): a big cartoon brain centre right, jiggling; on "weird" a classic phone handset pops left of it and starts ringing (ink ring arcs); a yellow "?" pops above on "part"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.brain(750, 640, 0.8 * lerp(0.85, 1, eo(seg(lt, 0, 0.25))), { t, wob: 1 });
        K.tlHandset(305, 600, 0.95, { rot: -0.5, ring: lt > we ? 0.8 + 0.2 * Math.sin(t * 20) : 0, t, sc: pop(lt, we - 0.03, 0.3) });
        bigText('?', 810, 330, 170, C.yellow, 0.12, pop(lt, pa - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.25 }); cue(st + we, 'pop', { gain: 0.4 }); cue(st + we + 0.1, 'alarm', { dur: 0.5, gain: 0.15 }); cue(st + pa, 'pop', { gain: 0.3 });
  }

  // ── 9 · "your brain keeps calling that leg," (pull back: brain + handset top right, call pulses run down to the leg's phone) ──
  {
    const st = at('your', 5), br = Wx('brain', 5) - st, ca = Wx('calling', 5) - st, lg = Wx('leg,', 5) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.04, note: 'the call (brain + leg on screen at the cut): brain top right with the ringing handset; a big side-view leg enters from the left edge with a phone standing on the thigh (where frame 1\'s x-ray window was); the brain bounces on "brain"; on "calling" yellow pulses run down the dotted call line; on "leg" the leg\'s phone rings; no NERVE label; tracker top left',
      draw(lt, d, t) {
        callScene(lt, t, { drawn: 1, sig: lt > ca - 0.05 ? (lt - ca) * 0.9 : -1, stopAt: 0.97, hring: 0.9, ring: lt > lg - 0.03 ? 1 : 0, brainSc: 1 + 0.06 * blip(lt, br, 0.35), wob: 0.5 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + br, 'boing', { gain: 0.25 }); cue(st + ca, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + lg, 'alarm', { dur: 0.4, gain: 0.15 });
  }

  // ── 10 · "and the leg can't answer." (pulses pile up before the phone; the phone greys, red X on "can't") ──
  {
    const st = at('and', 5), lg = Wx('leg', 5, 1) - st, cn = Wx("can't", 5) - st, an = Wx('answer.', 5) - st;
    add({ id: 'S11', at: st, cam: [420, 700], zoom: 0.05, note: 'no answer (same diagram on screen at the cut): the pulses keep coming but stop and pile up just above the leg\'s phone; the phone shakes on "leg"; on "can\'t" its screen greys and a red X pops beside it; the handset keeps ringing on "answer"; tracker top left',
      draw(lt, d, t) {
        const off = lt > cn - 0.03;
        callScene(lt, t, { drawn: 1, sig: (t - Wx('calling', 5)) * 0.9, stopAt: 0.82, hring: 0.9, ring: off ? 0 : 1, dim: off ? 1 : 0 });
        K.redX(LPH[0] + 150, LPH[1] + 10, 0.26 * pop(lt, cn - 0.03, 0.3), 1);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + lg, 'alarm', { dur: 0.3, gain: 0.15 }); cue(st + cn, 'slam', { gain: 0.4 }); cue(st + an, 'tock', { gain: 0.25 });
  }

  // ── x-ray thigh lens (line 6) ──
  const CMT0 = Wx('nerves', 6, 1) + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 1098];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  const xfilm = () => { ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── 11 · ANSWER "Blood or nerves? Nerves, mostly:" (big pills back over the x-ray thigh; B check, A partly dash) ──
  {
    const st = at('blood', 6), bl = Wx('blood', 6) - st, ne = Wx('nerves', 6, 0) - st, NE = Wx('nerves', 6, 1) - st, mo = Wx('mostly:', 6) - st;
    const LX = [540, 735, 262];
    add({ id: 'S12', at: st, cam: [540, 735], zoom: 0.03, note: 'ANSWER (past 70%; lens on screen at the cut): x-ray film, a big round thigh lens (femur, red blood vessel, yellow nerve, neutral); the tracker grows back into the big pills (y 190 / 305); "BLOOD" tag on the vessel + A pulses on "Blood", "NERVE" tag under the nerve + B pulses on "nerves"; on the second "Nerves" B gets the green check, A the grey partly dash + dims, the nerve glows; silent COMMENT A OR B (48 px, 1.5 s, y 1098) from 0.15 s after it',
      draw(lt, d, t) {
        xfilm();
        const r = K.tlThighLens(LX[0], LX[1], LX[2], { glow: eo(seg(lt, NE, NE + 0.3)), sig: t, vflow: t, t });
        scr(() => {
          K.pill('BLOOD', LX[0] + 120, LX[1] - 44, 36, C.red, C.white, pop(lt, bl - 0.02, 0.25));
          K.pill('NERVE', LX[0], LX[1] + 200, 36, C.yellow, C.ink, pop(lt, ne - 0.02, 0.25));
          ABswap(1 - seg(lt, 0.02, 0.35), LAY(185, 324, 110), { check: pop(lt, NE, 0.3), hb: blip(lt, ne, 0.4) + blip(lt, NE, 0.4), ha: blip(lt, bl, 0.4), dimA: eo(seg(lt, NE, NE + 0.25)), dash: pop(lt, NE + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + bl, 'pop', { gain: 0.3 }); cue(st + ne, 'pop', { gain: 0.3 }); cue(st + NE, 'slam', { gain: 0.45 }); cue(st + NE + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 12 · "squashed, they stop sending signals." (the lid edge presses up, the nerve flattens, the signal dots stop) ──
  {
    const st = at('squashed,', 6), sq = Wx('squashed,', 6) - st, sp = Wx('stop', 6) - st, si = Wx('signals.', 6) - st;
    const LX = [510, 700, 310];
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.05, note: 'the mechanism (lens on screen at the cut, bigger): the toilet-lid edge (white slab) pushes up into the thigh on "squashed", the yellow nerve pinches flat; white signal dots run along it and on "stop" they halt and pile up at the pinch; the piled dots stay stuck through "signals"; the red vessel keeps a faint flow ("mostly"); big pills shrink back into the tracker (B check, A dash); NERVE tag stays; COMMENT A OR B finishes',
      draw(lt, d, t) {
        xfilm();
        const sqk = eio(seg(lt, sq - 0.05, sq + 0.4)), blk = eio(seg(lt, sp - 0.05, sp + 0.25));
        const r = K.tlThighLens(LX[0], LX[1], LX[2], { squash: sqk, pad: sqk, glow: 0, sig: t, block: blk, vflow: t, slow: 0.6 * sqk, t });
        if (sqk > 0.6) K.pill('SEAT', LX[0], LX[1] + 255, 34, C.ink, C.white, eob(seg(sqk, 0.6, 1)));
        scr(() => {
          K.pill('NERVE', 958, r.nerve[1] + 4, 36, C.yellow, C.ink, 1);
          ABswap(seg(lt, 0.02, 0.4), LAY(185, 324, 110), DONE, DONE);
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + sq, 'thud', { gain: 0.4 }); cue(st + sp, 'tock', { gain: 0.35 }); cue(st + si, 'slam', { gain: 0.3 });
  }

  // ── 13 · "Numb for a long time, or weak? See a doctor." (calm: the hero stands; three pills; + FOLLOW) ──
  const DS = { x: 220, y: FLOOR - 330 * 0.64, s: 0.64 };
  {
    const st = at('numb', 7), lo = Wx('long', 7) - st, we = Wx('weak?', 7) - st, dc = Wx('doctor.', 7) - st;
    add({ id: 'S14', at: st, cam: [540, 1000], zoom: 0.04, note: 'calm check (hero + first pill on screen at the cut): the hero stands beside the closed lid, steady, phone lowered in his hand; pills right: NUMB FOR LONG? (at the cut, bounces on "long"), OR WEAK? on "weak", SEE A DOCTOR (yellow) + green check on "doctor"; + FOLLOW pops top left on "doctor"',
      draw(lt, d, t) {
        K.tlTileWall(FLOOR);
        K.tlToiletSide(DS.x, DS.y, DS.s);
        const P = K.tlRiserPose(DS.x, DS.y, DS.s, 1, 0);
        K.tlBody({ ...P, t, eyes: 'n', mouth: 'flat', brow: 0.3, far: { ...P.far, hand: [20, 290] }, near: { ...P.near, hand: [90, 230] }, phone: { rot: 0.1, timer: 2.2 } });
        scr(() => {
          K.pill('NUMB FOR LONG?', 790, 430, 46, C.ink, C.white, pop(lt, 0.03, 0.25) * (1 + 0.05 * blip(lt, lo, 0.35)));
          K.pill('OR WEAK?', 790, 570, 46, C.ink, C.white, pop(lt, we - 0.03, 0.3));
          K.pill('SEE A DOCTOR', 700, 720, 48, C.yellow, C.ink, pop(lt, dc - 0.04, 0.3));
          K.checkMark(995, 720, 0.65, pop(lt, dc + 0.1, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + we, 'pop', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc + 0.1, 'slam', { gain: 0.3 });
  }

  // ── 14 · TEASE "Next Body File: why winter runs burn" (jogging in the snow, breath puffs, hand to the throat on "burn") ──
  {
    const st = at('next', 8), bo = Wx('body', 8) - st, wi = Wx('winter', 8) - st, ru = Wx('runs', 8) - st, bu = Wx('burn', 8) - st;
    const G = 1120, JS = 0.6;
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.04, note: 'tease (cut on "Next"; jogger on screen at the cut): snowy street, snow blowing left, the hero jogging right in long sleeves, white breath puffs; NEXT pill + snowflake/breath badge pop at lt 0.05, BODY FILES on "Body"; snow thickens on "winter"; on "burn" he winces and red ache zigzags flash at his throat (front of the neck); + FOLLOW stays; silent HOW MANY MINUTES? from T_LAST - 3 (y 260); nothing near his mouth',
      draw(lt, d, t) {
        K.rnWinterBg(G, 1);
        K.rnSnow(t, { n: lt > wi ? 46 : 28, gust: -260, y1: 1100, skip: [[40, 30, 420, 190], [640, 40, 1040, 200], [180, 215, 900, 320]] });
        const ph = t * TAU * 1.5, bob = 14 * Math.abs(Math.sin(ph));
        const leg = (p) => [170 * Math.sin(p), 560 - 110 * Math.max(0, Math.cos(p)) ** 2];
        const arm = (p) => { const k = 0.5 + 0.5 * Math.sin(p); return [lerp(-60, 170, k), lerp(-50, -105, k)]; };
        const R = K.tlBody({ x: 470, y: G - 590 * JS - bob, s: JS, lean: 0.16, nflex: 0, t, long: true, eyes: lt > bu ? 'n' : 'n', mouth: lt > bu ? 'sad' : 'flat', pinch: lt > bu ? 1 : 0,
          far: { ankle: leg(ph + Math.PI), foot: -0.2 * Math.sin(ph + Math.PI), hand: arm(ph) },
          near: { ankle: leg(ph), foot: -0.2 * Math.sin(ph), hand: arm(ph + Math.PI) } });
        const pp = ((t * 1.1) % 1);
        K.csPuff(R.mouth[0] + 10, R.mouth[1], pp, 1, 1.1);
        if (lt > bu - 0.03) K.nkAche(R.neckFront[0] + 2, R.neckFront[1] + 34, 0.55, 0.15, clamp((lt - bu + 0.03) * 8), t);
        scr(() => { endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }); endQ(t); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + wi, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + bu, 'sizzle', { dur: 0.3, gain: 0.25 }); cue(Q0, 'pop', { gain: 0.25 });
  }

  // ── 15 · LOOP "your throat." → the frame-1 bathroom: scrolling on the lid, he rises, the knee buckles = frame 1 + end card ──
  {
    const st = at('your', 8), HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 bathroom on clock t - T_LAST (punch cancelled, zoom 0): the hero sits on the closed lid scrolling, pushes up off the lid, the near knee buckles, the x-ray window pops, sparks + wobble, "whoa" face: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + snowflake badge (top right); silent HOW MANY MINUTES? continues (y 260)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => { endCard(t); endQ(t); });
      } });
    cue(st, 'whoosh'); cue(T_LAST - 1.0, 'slide', { dur: 0.6, gain: 0.2 }); cue(T_LAST - 0.4, 'boing', { gain: 0.3 }); cue(T_LAST - 0.25, 'sparkle', { dur: 0.3, gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
