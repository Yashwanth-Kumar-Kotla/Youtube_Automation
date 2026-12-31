// WHY DO WINTER RUNS BURN YOUR THROAT?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): snowy dawn street, SIDE VIEW, the hero jogging right MID-STRIDE (long sleeves), mouth
// open, a big white breath cloud leaving it, his near hand pressed flat on the front of his neck, face wincing, a red burn mark
// at the throat; a round x-ray lens (tail to the throat) shows his airway glowing hot orange-red with pale dry crackle ticks.
// "WHY DOES IT BURN?" (owner 2026-12-25, meta onscreen_hook) at y 185 from frame 0, above his head. A lamp post (right) carries
// a round water-drop gauge, almost empty (rewatch detail; line 6a zooms into it). The hook scene runs on its own clock tl
// (0 = frame 1): jogging (stride + breath puffs on tl), hand rises to the throat (-0.9..-0.45), wince (-0.5), burn (-0.4..-0.15),
// lens pops (-0.35..-0.12). tl >= 0 holds the burn (stride + breath continue).
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus
// the end card. TEST 14 arm B (control): NO silent end question, no MYTH stamp, no share line.
// A/B: big "A COLD" (snowflake icon) / "B DRY" (slashed drop icon) pop on "cold," / "dryness?" in line 1 (same style), shrink into
// a small top-left tracker (lines 2-6, unchanged), grow back in line 7: B gets the check on the SECOND "Dryness" (Wx('dryness', 7, 1):
// Wx normalizes punctuation, so occurrence 0 is the question's "dryness?" at 24.26; the answer word starts 25.12), A a grey "partly" dash + dims (Ohio State: cold also narrows and irritates
// the airways: "mostly", never a second check, never an X). Silent COMMENT A OR B pill (48 px, 1.5 s) from 0.15 s after it.
// words.json fixes (Whisper zero-length / late onsets, set from the waveform energy): L1 "That" 2.48 → 2.42; L5 "cold" 18.00 →
// 17.90; L7 "Cold" 23.92-23.96 → 23.68-23.98, second "Dryness," 25.20 → 25.12; L8 "Chest" 27.48-27.48 → 27.25-27.58, "still"
// 27.48 → 27.62, "See" 29.22-29.26 → 29.10-29.32; L9 "Next" 30.18 → 30.10.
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
  const G = 1150;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('doctor.', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.caGlitchBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };
  const ecSkip = [[40, 30, 420, 190], [640, 40, 1040, 200]];

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 64, TA = 'COLD', TB = 'DRY';
  const wMax = () => Math.max(K.clAbWidth(TA, PS), K.clAbWidth(TB, PS));
  const TRACK = { a: [40, 82], b: [40, 162], sc: 0.55 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.tlChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, dash: (o.dash || 0) > 0.08 ? o.dash : 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.tlChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {   // k 0 = big pills (layout L1), 1 = tracker (with `to` marks)
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHY', 0], ['DOES', 0], ['IT', 0], ['BURN?', 1]], HQY = 185, HQS = 72;
  const HK = { x: 300, s: 0.76 }, LENS = { x: 690, y: 760, r: 165 };
  const PH0 = Math.PI / 2 - 0.25, RATE = TAU * 1.35;
  const breath = (R, tl, s = 1.9) => {   // two staggered breath puffs from the open mouth
    for (const o of [0, 0.5]) { const p = (((tl * 1.1 + 0.42 + o) % 1) + 1) % 1; K.caPuff(R.mouth[0] + 6, R.mouth[1] - 4, p, 1, s); }
  };
  const bigMouth = (R, s) => { ell(R.mouth[0] + 2 * s, R.mouth[1] + 2 * s, 15 * s, 19 * s, C.mouth); };
  const hookScene = (tl, { hookPill = false } = {}) => {
    K.caStreet(tl, { ground: G, lampX: 960, gaugeY: 560, level: 0.08 });
    K.rnSnow(tl, { n: 30, gust: -200, y1: 1120, skip: [[90, 110, 990, 260], ...ecSkip] });
    const th = tl >= 0 ? 1 : eio(seg(tl, -0.9, -0.45)), wince = tl >= -0.5;
    const bk = tl >= 0 ? 1 : eo(seg(tl, -0.4, -0.15));
    const lk = tl >= 0 ? 1 : eob(seg(tl, -0.35, -0.12));
    const JO = { x: HK.x, ground: G, s: HK.s, ph: PH0 + tl * RATE };
    if (lk > 0) {   // lens + tail BEHIND him: the tail tucks under his hand at the throat
      const tq = K.caJoggerThroat(JO);
      K.caTail(LENS.x, LENS.y, LENS.r * lk, tq[0] + 10, tq[1] + 6, clamp(lk));
      K.caThroatLens(LENS.x, LENS.y, LENS.r, { heat: 1, crack: 1, air: tl, n: 5, t: tl, sc: lk });
    }
    const R = K.caJogger({ ...JO, throat: th, burn: bk, ticks: false, burnS: 1.3, t: tl,
      eyes: wince ? 'wince' : 'n', mouth: 'o', brow: wince ? 0.2 : 0, pinch: wince ? 1 : 0 });
    bigMouth(R, HK.s);
    breath(R, tl);
    return R;
  };

  // ── 1 · HOOK "Why do winter runs burn your throat?" ──
  {
    const WI = Wx('winter', 0), BU = Wx('burn', 0), TH = Wx('throat?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the felt moment, big: snowy dawn street, side view, the hero jogging right MID-STRIDE, mouth open, a big breath cloud, near hand flat on the front of his neck, wince; red burn mark at the throat; x-ray lens (tail to the throat) = his airway glowing hot orange-red with pale crackle ticks, cold air dots going in; lamp-post water-drop gauge almost empty (rewatch); WHY DOES IT BURN? pill (y 185, above his head) from frame 0, bounces on "burn"',
      draw(lt, d, t) {
        hookScene(t, { hookPill: true });
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, BU, 0.35)));
      } });
    cue(0.0, 'sizzle', { dur: 0.5, gain: 0.25 }); cue(WI, 'slide', { dur: 0.4, gain: 0.15 }); cue(BU, 'sizzle', { dur: 0.35, gain: 0.3 }); cue(TH, 'pop', { gain: 0.25 });
  }

  // ── 2 · GUESS "That burn you feel: the cold, or the dryness?" (wider jogger; big A COLD / B DRY pills on their words) ──
  {
    const st = at('that', 1), bu = Wx('burn', 1) - st, co = Wx('cold,', 1) - st, dr = Wx('dryness?', 1) - st, Le1 = T.lines[1].end;
    const JS = 0.8, JX = 250;
    add({ id: 'S02', at: st, cam: [540, 900], zoom: 0.03, note: 'guess (jogger on screen at the cut, wider, lamp hidden): still jogging, hand on the throat, burn mark flares on "burn"; big A COLD (snowflake icon) pops on "cold", B DRY (slashed drop icon) on "dryness" (same size/style, right of his head, y 300 / 450); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        K.caStreet(t, { ground: G, lamp: false });
        K.rnSnow(t, { n: 26, gust: -200, y1: 1120, skip: [[440, 40, 1060, 340]] });
        const R = K.caJogger({ x: JX, ground: G, s: JS, ph: PH0 + t * RATE, throat: 1, burn: 1, ticks: false, burnS: 1.3 * (1 + 0.35 * blip(lt, bu, 0.45)), t, eyes: 'wince', mouth: 'o', brow: 0.2, pinch: 1 });
        bigMouth(R, JS);
        breath(R, t, 1.5);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), x0 = 470, iconK = 1 - eio(seg(k, 0, 0.4)), ix = x0 + wMax() + 100;
          const L1 = { a: [x0, 120], b: [x0, 260], sc: 1 };
          const sA = pop(lt, co - 0.03, 0.25), sB = pop(lt, dr - 0.03, 0.25);
          K.caIcon('cold', ix, 120, 0.78, sA * iconK, t); K.caIcon('dry', ix, 260, 0.78, sB * iconK, t);
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, co + 0.1, 0.4), hb: blip(lt, dr + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + bu, 'sizzle', { dur: 0.3, gain: 0.25 }); cue(st + co, 'pop', { gain: 0.5 }); cue(st + dr, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── big throat lens shots (lines 2, 6, 7) ──
  const xfilm = () => { ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── 3 · "On every breath, your airways have to warm and wet the air." (follow one breath down the x-ray throat) ──
  {
    const st = at('on', 2), br = Wx('breath,', 2) - st, aw = Wx('airways', 2) - st, wa = Wx('warm', 2) - st, we = Wx('wet', 2) - st, ai = Wx('air.', 2) - st;
    const LX = [470, 690, 360];
    add({ id: 'S03', at: st, cam: [470, 690], zoom: 0.05, note: 'warm + wet (lens on screen at the cut): x-ray film, a big side x-ray throat lens (lips right, airway down); cold blue air dots stream in from the lips on "breath"; the airway gets a yellow outline + AIRWAYS pill (above) on "airways"; on "warm" the dots turn orange as they go down + WARM pill; on "wet" they pick up water drops, drops bead on the lining + WET pill; tracker top left',
      draw(lt, d, t) {
        xfilm();
        const flow = lt > br - 0.25 ? (lt - br + 0.25) * 1.4 : -1;
        const r = K.caThroatLens(LX[0], LX[1], LX[2], { air: flow, n: 7, warm: eio(seg(lt, wa - 0.05, wa + 0.4)), wetAir: eio(seg(lt, we - 0.05, we + 0.3)),
          wet: eio(seg(lt, we, we + 0.6)), glow: blip(lt, aw, 0.6), t });
        scr(() => {
          K.pill('AIRWAYS', 540, 250, 52, C.ink, C.white, pop(lt, aw - 0.03, 0.3));
          K.pill('WARM', 700, 840, 44, C.yellow, C.ink, pop(lt, wa - 0.03, 0.3));
          K.pill('WET', 700, 950, 44, C.sky, C.ink, pop(lt, we - 0.03, 0.3) * (1 + 0.05 * blip(lt, ai, 0.35)));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + br, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + aw, 'pop', { gain: 0.35 }); cue(st + wa, 'pop', { gain: 0.35 }); cue(st + we, 'plop', { gain: 0.35 });
  }

  // ── 4 · "Running, you breathe through your mouth," (close-up jogger, wide-open mouth, cold air arrows in) ──
  {
    const st = at('running,', 3), br = Wx('breathe', 3) - st, mo = Wx('mouth,', 3) - st;
    const JS = 0.92, JX = 320, JG = 1150;
    add({ id: 'S04', at: st, cam: [480, 560], zoom: 0.05, note: 'mouth breathing (jogger close-up on screen at the cut, bobbing): side view chest-up, jogging right behind a foreground snowbank (legs hidden); on "breathe" white air arrows (blue edge) stream into his wide-open mouth from the right; on "mouth" the mouth opens wider; tracker top left',
      draw(lt, d, t) {
        K.caStreet(t, { ground: 1150, lamp: false, sun: false });
        K.rnSnow(t, { n: 22, gust: -260, y1: 1120, skip: [[30, 30, 330, 210]] });
        const R = K.caJogger({ x: JX, ground: JG, s: JS, ph: PH0 + t * RATE, t, eyes: 'n', mouth: 'o', brow: 0.3, armAmp: 0.45 });
        const wide = 1 + 0.25 * eo(seg(lt, mo - 0.05, mo + 0.2));
        ell(R.mouth[0] + 2 * JS, R.mouth[1] + 2 * JS, 15 * JS * wide, 19 * JS * wide, C.mouth);
        const ak = eo(seg(lt, br - 0.05, br + 0.3));
        if (ak > 0) for (let i = 0; i < 3; i++) {
          const u = ((t * 1.6 + i / 3) % 1), x = lerp(R.mouth[0] + 440, R.mouth[0] + 90, u), y = R.mouth[1] + 10 + i * 48 * (1 - u);
          K.flowArrow(x, y, 130, Math.PI, ak * Math.min(1, 2.5 * Math.sin(Math.PI * u)), C.white, 22, '#4A90B8');
        }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + br, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + mo, 'boing', { gain: 0.3 });
  }

  // ── 5 · "which can't humidify like your nose." (side x-ray head: mouth path straight down vs the misty nose path) ──
  {
    const st = at('which', 3), cn = Wx("can't", 3) - st, hu = Wx('humidify', 3) - st, no = Wx('nose.', 3) - st;
    const HX = [470, 650, 0.85];
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.04, note: 'mouth vs nose (head cut on screen at the cut): x-ray film, side x-ray head facing right; cold blue air dots run in through the open mouth straight down (MOUTH pill right of the lips at the cut); on "can\'t" a small red X pops beside the MOUTH pill; on "humidify" the pink nose shelves breathe white mist into the nasal cavity; on "nose" the nose path gets a yellow outline + NOSE pill (right of the nostril); no air goes through the nose; tracker top left',
      draw(lt, d, t) {
        xfilm();
        const r = K.caHeadCut(HX[0], HX[1], HX[2], { mouthAir: t * 1.2, mist: eio(seg(lt, hu - 0.05, hu + 0.4)), hiN: lt > no - 0.03 ? eo(seg(lt, no - 0.03, no + 0.2)) : 0, t });
        scr(() => {
          const mp = pop(lt, 0.03, 0.25);
          K.pill('MOUTH', 905, r.mouth[1] + 95, 44, C.ink, C.white, mp);
          if (lt > cn - 0.03) K.redX(905, r.mouth[1] + 190, 0.11 * pop(lt, cn - 0.03, 0.3), 1);
          K.pill('NOSE', 905, r.nose[1] - 20, 44, C.yellow, C.ink, pop(lt, no - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + cn, 'slam', { gain: 0.3 }); cue(st + hu, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(st + no, 'pop', { gain: 0.4 });
  }

  // ── bedroom (line 4) ──
  const bedScene = (t) => {
    K.caBedroom(t, { floorY: 1160, win: [600, 240, 360, 400] });
  };

  // ── 6 · RELATABLE "Ever woken up with a sore throat after" (warm bedroom, closed window: he sits up, hand to the throat) ──
  {
    const st = at('ever', 4), wo = Wx('woken', 4) - st, so = Wx('sore', 4) - st, th = Wx('throat', 4) - st;
    const BS = 1.05, HIP = [330, 905];
    add({ id: 'S06', at: st, cam: [480, 760], zoom: 0.04, note: 'relatable, clear location change (hero on screen at the cut): warm cream bedroom, a CLOSED window with morning sun, a radiator (no cold anywhere); he sits up in bed on "woken" (blanket over his legs), near hand goes flat to the front of his neck, wince; a red burn patch pops (and pulses) round his hand at the throat on "sore"; bounce on "throat"; tracker top left',
      draw(lt, d, t) {
        bedScene(t);
        // bed
        ctx.fillStyle = '#B5653F'; ctx.beginPath(); ctx.roundRect(70, 640, 56, 520, [22, 22, 8, 8]); ctx.fill();
        ctx.fillStyle = C.white; ctx.beginPath(); ctx.roundRect(100, 900, 900, 110, 26); ctx.fill(); ctx.fillStyle = C.gumEdge; ctx.beginPath(); ctx.roundRect(100, 980, 900, 30, [0, 0, 26, 26]); ctx.fill();
        ctx.fillStyle = '#B5653F'; ctx.beginPath(); ctx.roundRect(90, 1010, 920, 60, 14); ctx.fill(); ctx.fillStyle = '#9A5333'; ctx.beginPath(); ctx.roundRect(90, 1050, 920, 20, [0, 0, 14, 14]); ctx.fill();
        for (const lx of [110, 960]) { ctx.fillStyle = '#9A5333'; ctx.beginPath(); ctx.roundRect(lx, 1060, 30, 90, 8); ctx.fill(); }
        ctx.fillStyle = C.gumEdge; ctx.beginPath(); ctx.roundRect(130, 800, 220, 110, 50); ctx.fill(); ctx.fillStyle = C.white; ctx.beginPath(); ctx.roundRect(130, 792, 220, 106, 50); ctx.fill();
        const up = eio(seg(lt, wo - 0.1, wo + 0.45)), th0 = eio(seg(lt, so - 0.35, so)), bob = 6 * blip(lt, th, 0.35);
        const ln = lerp(-0.55, -0.02, up), tq = [46 * Math.cos(ln) + 290 * Math.sin(ln), 46 * Math.sin(ln) - 290 * Math.cos(ln)];
        const R = K.tlBody({ x: HIP[0], y: HIP[1] + bob, s: BS, lean: ln, nflex: lerp(0.25, 0, up), t,
          eyes: lt > so - 0.1 ? 'wince' : (up < 0.6 ? 'closed' : 'n'), mouth: lt > so - 0.1 ? 'sad' : 'flat', pinch: lt > so - 0.1 ? 1 : 0, brow: 0.2,
          far: { ankle: [600, 40], foot: -1.4, hand: [120, -20] }, near: { ankle: [610, 40], foot: -1.4, hand: [lerp(150, tq[0], th0), lerp(-30, tq[1], th0)], elbow: -1 } });
        // blanket over the legs + hip
        ctx.fillStyle = '#3F8A58'; ctx.beginPath(); ctx.moveTo(220, 1012); ctx.lineTo(230, 866); ctx.quadraticCurveTo(300, 830, 440, 836); ctx.lineTo(900, 816); ctx.quadraticCurveTo(1030, 820, 1040, 900); ctx.lineTo(1040, 1012); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#4FA36B'; ctx.beginPath(); ctx.moveTo(232, 1002); ctx.lineTo(240, 876); ctx.quadraticCurveTo(300, 846, 440, 850); ctx.lineTo(900, 830); ctx.quadraticCurveTo(1016, 834, 1026, 904); ctx.lineTo(1026, 1002); ctx.closePath(); ctx.fill();
        const thr = [R.hip[0] + (30 * Math.cos(ln) + 300 * Math.sin(ln)) * BS, R.hip[1] + (30 * Math.sin(ln) - 300 * Math.cos(ln)) * BS];
        if (lt > so - 0.03) K.caBurn(thr[0] + 4, thr[1], 1.15 * BS * (1 + 0.3 * blip(lt, so, 0.4)), clamp((lt - so + 0.03) * 8), t, 0.45, false);
        if (th0 > 0.5) K.caFlatHand(R.hand[0], R.hand[1] + 4 * BS, BS, ln + 0.05);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + wo, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + so, 'sizzle', { dur: 0.3, gain: 0.25 }); cue(st + th, 'boing', { gain: 0.25 });
  }

  // ── 7 · "sleeping with your mouth open?" (asleep on his side, mouth open, breathing through it; window shut) ──
  {
    const st = at('sleeping', 4), mo = Wx('mouth', 4) - st, op = Wx('open?', 4) - st;
    add({ id: 'S07', at: st, cam: [440, 800], zoom: 0.05, note: 'mouth open in his sleep (sleeper on screen at the cut): same warm bedroom, closed window; he lies in bed asleep (face on the pillow, blanket rising and falling), eyes closed, mouth open; the mouth opens wider on "open"; tracker top left',
      draw(lt, d, t) {
        bedScene(t);
        K.bed(650, 900, 1.35, { sleeper: { eyes: 'closed', mouth: lt > op - 0.05 ? 'yawn' : 'o' }, breathe: 0.5 + 0.5 * Math.sin(t * 2.4) });
        ctx.fillStyle = '#B5653F'; ctx.beginPath(); ctx.roundRect(130, 1018, 1200, 62, 14); ctx.fill(); ctx.fillStyle = '#9A5333'; ctx.fillRect(130, 1060, 1200, 20); for (const lx of [190, 960]) { ctx.beginPath(); ctx.roundRect(lx, 1074, 34, 80, 8); ctx.fill(); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + mo, 'slide', { dur: 0.5, gain: 0.15 }); cue(st + op, 'boing', { gain: 0.25 });
  }

  // ── 8 · RE-HOOK "But here's the twist:" (smash cut outside: zoom into the lamp-post gauge, the drop drains) ──
  {
    const st = at('but', 5), tw = Wx('twist:', 5) - st;
    add({ id: 'S08', at: st, cam: [560, 640], zoom: 0.12, note: 'RE-HOOK, clear change (smash cut back outside, gauge on screen at the cut): close on the lamp post: its round water-drop gauge big in the middle (the one from frame 1), snow blowing; on "twist" it shakes, the drop fill drains to almost empty and a yellow burst pops; tracker top left',
      draw(lt, d, t) {
        K.caStreet(t, { ground: 1150, lamp: false, sun: false });
        ctx.fillStyle = '#4A5566'; ctx.fillRect(540, -300, 40, 1450); ctx.fillStyle = '#363F4D'; ctx.fillRect(540, -300, 14, 1450);
        K.rnSnow(t, { n: 30, gust: -300, y1: 1120, skip: [[30, 30, 330, 210]] });
        const sh = blip(lt, tw, 0.5), lev = lerp(0.35, 0.05, eio(seg(lt, tw, tw + 0.5)));
        if (lt > tw - 0.03) K.burst(560, 640, 3.4 * eo(seg(lt, tw - 0.03, tw + 0.25)), clamp(1 - seg(lt, tw + 0.35, tw + 0.7)));
        K.caGauge(560 + 10 * Math.sin(t * 50) * sh, 640, 230 * lerp(0.9, 1, eo(seg(lt, 0, 0.25))), lev);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'thud', { gain: 0.3 }); cue(st + tw, 'slam', { gain: 0.4 });
  }

  // ── 9 · "cold air holds almost no moisture." (a big bubble of cold air: snowflakes, one tiny drop) ──
  {
    const st = at('cold', 5), al = Wx('almost', 5) - st, no = Wx('no', 5) - st, mo = Wx('moisture.', 5) - st;
    const BX = [540, 690, 300];
    add({ id: 'S09', at: st, cam: [540, 660], zoom: 0.05, note: 'almost no moisture (bubble on screen at the cut): snowy street, a big bubble of cold air (icy, two snowflakes) with a COLD AIR pill above; on "almost" ONE tiny water drop pops inside; on "no" the bubble shivers; on "moisture" a MOISTURE tag points at that single drop; tracker top left',
      draw(lt, d, t) {
        K.caStreet(t, { ground: 1150, lamp: false, sun: false });
        K.rnSnow(t, { n: 26, gust: -200, y1: 1120, skip: [[30, 30, 330, 210], [200, 260, 880, 1000]] });
        const sv = blip(lt, no, 0.4) * Math.sin(t * 60) * 8;
        K.caAirBubble(BX[0] + sv, BX[1], BX[2] * pop(lt, 0.0, 0.25), 'cold', { t, drops: pop(lt, al - 0.03, 0.3) });
        const dx = BX[0] + 60 * BX[2] / 200, dy = BX[1] + 90 * BX[2] / 200;
        scr(() => {
          K.pill('COLD AIR', 540, 262, 54, C.ink, C.white, pop(lt, 0.03, 0.25));
          if (lt > mo - 0.03) K.tag('MOISTURE', 780, 1040, dx + 18, dy + 34, 44, pop(lt, mo - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + al, 'plop', { gain: 0.35 }); cue(st + no, 'boing', { gain: 0.2 }); cue(st + mo, 'pop', { gain: 0.35 });
  }

  // ── 10 · "So your throat gives up its own water, breath after breath." (drops lift off the lining into each breath) ──
  {
    const st = at('so', 6), th = Wx('throat', 6) - st, gi = Wx('gives', 6) - st, wa = Wx('water,', 6) - st, b1 = Wx('breath', 6) - st, b2 = Wx('breath', 6, 1) - st;
    const LX = [470, 700, 350];
    add({ id: 'S10', at: st, cam: [470, 700], zoom: 0.05, note: 'the throat pays (lens on screen at the cut): the big x-ray throat lens, lining shiny with water drops, cold air dots flowing; airway yellow outline on "throat"; on "gives up" drops lift off the lining into the passing air and travel down; WATER pill on "water"; on each "breath" a faster pulse of air; the lining dulls and the drops run out; a water-drop gauge (top right) drains; tracker top left',
      draw(lt, d, t) {
        xfilm();
        const dryK = eio(seg(lt, gi, d - 0.2));
        K.caThroatLens(LX[0], LX[1], LX[2], { air: t * (1 + 0.6 * (blip(lt, b1, 0.4) + blip(lt, b2, 0.4))), n: 7, wet: 1 - dryK, lift: lt > gi - 0.05 ? (lt - gi + 0.05) * 1.3 : -1,
          dry: 0.85 * dryK, glow: blip(lt, th, 0.6), t });
        scr(() => {
          K.caGauge(905, 330, 85, lerp(0.8, 0.12, dryK), pop(lt, 0.03, 0.25));
          K.pill('WATER', 720, 980, 46, C.sky, C.ink, pop(lt, wa - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.3 }); cue(st + gi, 'bubbles', { dur: 1.2, gain: 0.2 }); cue(st + wa, 'plop', { gain: 0.35 }); cue(st + b1, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + b2, 'slide', { dur: 0.3, gain: 0.2 });
  }

  // ── 11 · ANSWER "Cold or dryness? Dryness, mostly, studies suggest." (big pills back over the dry throat lens) ──
  const CMT0 = Wx('dryness', 7, 1) + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 1100];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  {
    const st = at('cold', 7), co = Wx('cold', 7) - st, dq = Wx('dryness?', 7) - st, DR = Wx('dryness', 7, 1) - st, mo = Wx('mostly,', 7) - st;
    const LX = [540, 735, 280];
    add({ id: 'S11', at: st, cam: [540, 735], zoom: 0.03, note: 'ANSWER (past 70%; lens on screen at the cut): x-ray film, the throat lens dry (dull lining, crackle ticks, cold air dots); the tracker grows back into the big pills (A COLD y 210, B DRY y 360); A pulses on "Cold", B on "dryness?"; on the SECOND "Dryness" B gets the green check, the airway glows; A a grey partly dash + dims on "mostly" (never a second check / X); silent COMMENT A OR B (48 px, 1.5 s, y 1100) from 0.15 s after it',
      draw(lt, d, t) {
        xfilm();
        K.caThroatLens(LX[0], LX[1], LX[2], { air: t, n: 6, dry: 0.85, crack: 1, glow: lt > DR ? 0.7 * eo(seg(lt, DR, DR + 0.3)) : 0, t });
        scr(() => {
          const x0 = (W - wMax() - 90) / 2;
          ABswap(1 - seg(lt, 0.02, 0.35), { a: [x0, 210], b: [x0, 360], sc: 1 }, { check: pop(lt, DR, 0.3), hb: blip(lt, dq, 0.4) + blip(lt, DR, 0.4), ha: blip(lt, co, 0.4), dimA: eo(seg(lt, mo, mo + 0.25)), dash: pop(lt, mo - 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + co, 'pop', { gain: 0.3 }); cue(st + dq, 'pop', { gain: 0.3 }); cue(st + DR, 'slam', { gain: 0.45 }); cue(st + DR + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + mo, 'tock', { gain: 0.3 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 12 · "Chest still tight after you stop? See a doctor." (calm: he stands still, hands on knees; two pills; + FOLLOW) ──
  {
    const st = at('chest', 8), ti = Wx('tight', 8) - st, sp = Wx('stop?', 8) - st, dc = Wx('doctor.', 8) - st;
    const JS = 0.66, JX = 190;
    add({ id: 'S12', at: st, cam: [540, 900], zoom: 0.03, note: 'calm check (hero + first pill on screen at the cut): snowy street, the hero stopped, standing bent with hands on his knees, catching his breath (small puffs); pills right: CHEST STILL TIGHT? (at the cut, bounces on "tight"), AFTER YOU STOP? on "stop", SEE A DOCTOR (yellow) + green check on "doctor"; + FOLLOW pops top left on "doctor"',
      draw(lt, d, t) {
        K.caStreet(t, { ground: G, lamp: false });
        K.rnSnow(t, { n: 20, gust: -120, y1: 1120, skip: [[40, 100, 400, 200], [420, 220, 1060, 600]] });
        const R = K.tlBody({ x: JX, y: G - 560 * JS, s: JS, lean: 0.62, nflex: -0.35, t, long: true, eyes: 'n', mouth: 'o', brow: 0.3,
          far: { ankle: [30, 520], hand: [210, 230] }, near: { ankle: [70, 520], hand: [230, 250] } });
        const p = ((t * 0.8) % 1); K.csPuff(R.mouth[0] + 6, R.mouth[1], p, 1, 0.9);
        scr(() => {
          K.pill('CHEST STILL TIGHT?', 730, 290, 44, C.ink, C.white, pop(lt, 0.03, 0.25) * (1 + 0.05 * blip(lt, ti, 0.35)));
          K.pill('AFTER YOU STOP?', 745, 410, 44, C.ink, C.white, pop(lt, sp - 0.03, 0.3));
          K.pill('SEE A DOCTOR', 710, 540, 48, C.yellow, C.ink, pop(lt, dc - 0.04, 0.3));
          K.checkMark(990, 540, 0.62, pop(lt, dc + 0.1, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + sp, 'pop', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc + 0.1, 'slam', { gain: 0.3 });
  }

  // ── 13 · TEASE "Next Body File: body glitches, ranked. One can" (three glitch blocks, no order or durations) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, gl = Wx('glitches,', 9) - st, ra = Wx('ranked.', 9) - st, on = Wx('one', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"): sky card; NEXT pill + twitching-eye badge pop at lt 0.05, BODY FILES on "Body"; three equal white blocks with "?" pop in at the cut (a hiccup bubble, a twitching eye + small calendar, a "?" card) — no order, no durations; they bounce one by one on "glitches", they jiggle on "ranked"; on "One" the eye block bounces with a yellow burst behind it; + FOLLOW stays',
      draw(lt, d, t) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
        const pp = [0, 1, 2].map((i) => pop(lt, 0.03 + i * 0.1, 0.3) * (1 + 0.1 * blip(lt, gl - 0.03 + i * 0.12, 0.35) + 0.05 * blip(lt, ra + i * 0.08, 0.3)));
        pp[2] *= 1 + 0.18 * blip(lt, on, 0.45);
        if (lt > on - 0.03) K.burst(825, 560, 2.6 * eo(seg(lt, on - 0.03, on + 0.25)), clamp(1 - seg(lt, on + 0.3, on + 0.6)));
        K.caGlitchRow(540, 720, 0.95, { pop: pp, t });
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + 0.1, 'pop', { gain: 0.3 }); cue(st + gl, 'boing', { gain: 0.25 }); cue(st + on, 'boing', { gain: 0.3 });
  }

  // ── 14 · LOOP "last weeks." → the frame-1 street: he jogs on, hand to the throat, the burn = frame 1 + end card ──
  {
    const st = at('last', 9), HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 street on clock t - T_LAST (punch cancelled, zoom 0): the hero jogs right, breath puffs; his near hand rises to his throat, wince, the burn mark and the x-ray lens pop: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + eye badge (top right); no end question (TEST 14 arm B)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(T_LAST - 0.9, 'slide', { dur: 0.5, gain: 0.2 }); cue(T_LAST - 0.4, 'sizzle', { dur: 0.4, gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
