// WHY CAN'T YOU KEEP SWALLOWING OVER AND OVER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero as a head-and-shoulders close-up (long neck) caught MID-SWALLOW: Adam's apple
// at the top of its bob, gulp marks, one hand resting on the side of his neck (feeling it), pressed lips; right: a side-view
// x-ray throat lens with the squeeze ring running down an EMPTY tube and the larynx riding up; a swallow counter "1" (mini
// stopwatch dial, no digits). "TRY IT: HOW MANY?" (owner 2026-12-25) from frame 0 at y 300 above his head (never over face/neck).
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 + end card + the silent
// TEST 14 arm A question "YOUR NUMBER?" in the hook pill's slot (last 2.5 s; never voiced; the hook pill is NOT re-shown).
// A/B: big "A MUSCLES" (muscle icon) / "B SENSOR" (sensor icon) pop on "muscles" / "sensor" in line 1 under the x-ray, shrink
// into a small top-left tracker (lines 2-5), grow back in line 6: B gets the check on "sensor", A a grey X + dims. Silent
// COMMENT A OR B pill (50 px, 1.5 s). The throat dots stay neutral cyan (pulse, grey when numbed) until "sensor" in line 6.
// Rewatch: the tiny cyan dots on the back wall of the throat are in the x-ray from frame 1 and dim a little with each count.
// words.json fixes (Whisper timing, set from the waveform energy onsets): L4 "But" 15.00-15.00 → 14.92-15.02; L5 "Scientists"
// 19.88-19.88 → 19.38-19.92 and "numbed" 19.88-20.78 → 19.96-20.78; L8 "Next" 30.10-30.10 → 29.84-30.08, "Body" → 30.12-30.34.
// script.json caps: line 7 re-chunked "*TROUBLE SWALLOWING | *FOOD? | GET IT *CHECKED." (the TROUBLE chunk alone was 0.26 s).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, line, circle, bigText } from './core/lib.js';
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
  const plain = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the swallow clock: count ticks (film time), a gulp peaks 0.2 s after its tick ──
  const TICK = [-0.2, 0.75, 2.05, Wx('swallow', 1), 4.6, 6.2, 7.7, Wx('eight', 2)];
  const count = (t, ticks = TICK) => ticks.filter((k) => k <= t).length;
  const gulpK = (tau) => tau < -0.3 ? 0 : tau < 0 ? eio((tau + 0.3) / 0.3) : tau < 0.15 ? 1 : tau < 0.55 ? 1 - eio((tau - 0.15) / 0.4) : 0;
  const bobAt = (t, peaks) => Math.max(0, ...peaks.map((p) => gulpK(t - p)));
  const waveAt = (t, peaks) => { for (const p of peaks) { const u = (t - p + 0.25) / 1.0; if (u >= 0 && u <= 1) return u; } return -1; };
  const PEAK = TICK.map((k) => k + 0.2);
  const tickBump = (t, ticks) => Math.max(0, ...ticks.map((k) => blip(t, k, 0.35)));
  const SW0 = Wx('swallow', 1), SW1 = Wx('seconds.', 2);
  const ang = (t) => TAU * seg(t, SW0, SW1);
  const dotsA = (n) => clamp(1 - 0.07 * (Math.max(1, n) - 1));

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('feel.', 6);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.rswJoltBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills: guess + reveal layout (side by side, low), tracker (top left); x = left edge, y = centre ──
  const PS = 54, TA = 'MUSCLES', TB = 'SENSOR';
  const wA = () => K.clAbWidth(TA, PS), wB = () => K.clAbWidth(TB, PS);
  const LAYB = (y) => { const g = 90, x0 = (W - (wA() + g + wB() + PS * 1.4)) / 2; return { a: [x0, y], b: [x0 + wA() + g, y], sc: 1 }; };
  const TRACK = { a: [40, 100], b: [40, 188], sc: 0.7 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK);
  const ABswap = (k, y, o = {}) => {   // k 0 = big pills at y, 1 = tracker
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(LAYB(y), { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, { sa: inn, sb: inn });
  };
  const HUD = [880, 130, 0.8];
  const hud = (t, sc = 1) => K.rswCounter(HUD[0], HUD[1], HUD[2], count(t), { ang: ang(t), bump: tickBump(t, TICK), sc });

  // ── HOOK close-up (frame-1 framing), on the hook clock tl (0 = frame 1) ──
  const HQ = [['TRY', 0], ['IT:', 0], ['HOW', 1], ['MANY?', 1]], QY = 300, QS = 70;
  const HOOK = { x: 330, y: 1200, s: 1.45 }, LENS0 = [790, 640, 215], CNT0 = [830, 1040, 0.85];
  const hookScene = (tl, loop = false) => {
    plain();
    const peaks = loop ? [0] : PEAK, ticks = loop ? [-0.2] : TICK;
    const n = count(tl, ticks), bob = bobAt(tl, peaks), wave = waveAt(tl, peaks);
    const R = K.rswGulper({ x: HOOK.x, y: HOOK.y + 3 * Math.sin(tl * 2.2), s: HOOK.s, ext: 70, bob, hand: 1, marks: 1, eyes: 'n', look: 0.4, brow: 0.55, mouth: 'press' });
    K.rswThroatX(LENS0[0], LENS0[1], LENS0[2], { bob, wave, dots: dotsA(n), t: tl });
    K.rswCounter(CNT0[0], CNT0[1], CNT0[2], loop && n === 0 ? '?' : n, { ang: loop ? 0 : ang(tl), bump: tickBump(tl, ticks) });
    return R;
  };

  // ── 1 · HOOK "Why can't you keep swallowing over and over?" ──
  {
    const SWg = Wx('swallowing', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.03, note: 'FRAME 1 = the swallow, big: hero close-up (long neck) MID-GULP, Adam\'s apple at the top of its bob + gulp marks, one hand resting on the side of his neck (feeling it), pressed lips; right: side x-ray throat lens, the squeeze ring running down the empty tube, larynx up, tiny cyan dots on the back wall (rewatch); swallow counter "1" (dial, no digits) lower right; TRY IT: HOW MANY? pill (y 300, above his head) from frame 0; gulps again at 0.95 s (on the 0.9 s grab: Adam\'s apple up, counter 2) and 2.25 s (3)',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => { K.clQPill(HQ, 540, QY, QS, 1 + 0.05 * blip(t, SWg, 0.35)); });
      } });
    cue(0.0, 'gulp', { gain: 0.35 }); cue(0.75, 'gulp', { gain: 0.35 }); cue(2.05, 'gulp', { gain: 0.35 }); cue(SWg, 'boing', { gain: 0.2 });
  }

  // ── 2 · "Swallow along." (tighter on his neck; the stopwatch starts; gulp → 3) ──
  {
    const st = at('swallow', 1), sw = Wx('swallow', 1) - st, al = Wx('along.', 1) - st;
    add({ id: 'S02', at: st, cam: [420, 900], zoom: 0.08, note: 'tighter close-up of the hero (on screen at the cut), hand on the side of his neck; gulp on "Swallow" (Adam\'s apple bobs up, gulp marks), the counter HUD (top right) ticks to 4 and its dial hand starts; small x-ray lens right shows the squeeze; on "along" he glances to camera (eyes to us, brows up)',
      draw(lt, d, t) {
        plain();
        const bob = bobAt(t, PEAK), wave = waveAt(t, PEAK);
        K.rswGulper({ x: 420, y: 1520, s: 2.0, ext: 70, bob, hand: 1, marks: 1, eyes: 'n', look: lt > al ? 0 : 0.4, brow: lt > al ? 0.9 : 0.55, mouth: lt > al + 0.3 ? 'smile' : 'press' });
        K.rswThroatX(870, 720, 150, { bob, wave, dots: dotsA(count(t)), t, sc: pop(lt, 0.03, 0.25) });
        scr(() => hud(t));
      } });
    cue(st, 'whoosh'); cue(st + sw, 'gulp', { gain: 0.4 }); cue(st + sw + 0.05, 'pop', { gain: 0.3 }); cue(st + al, 'tock', { gain: 0.3 });
  }

  // ── 3 · GUESS "What quits first: the muscles, or the sensor that fires them?" (big x-ray; big A / B pills) ──
  {
    const Le1 = T.lines[1].end, st = at('what', 1), qu = Wx('quits', 1) - st, fi = Wx('first:', 1) - st, mu = Wx('muscles,', 1) - st, se = Wx('sensor', 1) - st, fr = Wx('fires', 1) - st;
    const LX = [540, 540, 330];
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.05, note: 'guess: big side x-ray throat lens (on screen at the cut), squeeze rings on each gulp (neutral cyan dots, no labels); yellow "?" left on "quits"; big A MUSCLES (muscle icon) pops on "muscles", big B SENSOR (sensor icon) on "sensor" (side by side under the lens, y 1085; same size/style); the counter HUD top right ticks 5, 6; at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        plain();
        const bob = bobAt(t, PEAK), wave = waveAt(t, PEAK);
        K.rswThroatX(LX[0], LX[1], LX[2], { bob, wave, dots: dotsA(count(t)), t, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.25))) });
        bigText('?', 112, 520, 150, C.yellow, -0.12, pop(lt, qu - 0.03, 0.3) * (1 + 0.12 * blip(lt, fi, 0.4)));
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), L1 = LAYB(1085), iconK = 1 - eio(seg(k, 0, 0.4));
          const sa = pop(lt, mu - 0.03, 0.25), sb = pop(lt, se - 0.03, 0.25);
          K.plMuscleIcon(L1.a[0] + wA() / 2, 972, 0.72, { swell: blip(lt, mu + 0.1, 0.5), sc: sa * iconK });
          K.rswSensorIcon(L1.b[0] + wB() / 2, 972, 0.85, { sc: sb * iconK });
          ABswap(k, 1085, { sa, sb, ha: blip(lt, mu + 0.1, 0.4), hb: blip(lt, se + 0.1, 0.4) });
          hud(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + qu, 'boing', { gain: 0.35 }); cue(st + mu, 'pop', { gain: 0.5 }); cue(st + se, 'pop', { gain: 0.5 }); cue(st + fr, 'tock', { gain: 0.25 });
    cue(4.6, 'gulp', { gain: 0.3 }); cue(6.2, 'gulp', { gain: 0.3 });
  }

  // ── 4 · "In one study, healthy adults" (three adults; clipboard drops in on "study") ──
  {
    const st = at('in', 2), stu = Wx('study,', 2) - st, he = Wx('healthy', 2) - st, ad = Wx('adults', 2) - st;
    const AD = [[230, ['#8E6BBF', '#7656A6'], '#C9A26B'], [540, null, null], [850, K.RSW_GREEN, '#6B4A34']];
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.05, note: 'study (on screen at the cut): three adults side by side (purple / blue / green tees), each gulps with tiny gulp marks on the counter ticks; a clipboard drops in top centre on "study"; on "healthy" they bounce with a sparkle over each head; clipboard bounce on "adults"; tracker top left, counter HUD top right (7)',
      draw(lt, d, t) {
        plain();
        const bob = bobAt(t, PEAK);
        AD.forEach(([x, sh, hair], i) => {
          const hop = 26 * blip(lt, he + i * 0.06, 0.35), y = 770 - hop, s = 0.55;
          ctx.save(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(x, 1112, 120, 14, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
          const o = { x, y, s, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: bob > 0.3 ? 'flat' : 'smile', brow: 0.4 + 0.4 * bob, hairCol: hair || undefined };
          if (sh) K.wpMan(o, sh); else K.man(o);
          if (bob > 0.3) { ctx.save(); ctx.globalAlpha = clamp(bob * 1.6 - 0.4); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; for (const r0 of [30, 44]) { ctx.beginPath(); ctx.arc(x + 6, y - 225 * s, r0, -0.5, 0.5); ctx.stroke(); } ctx.restore(); }
          K.sparkle4(x + 70, y - 300, 26, blip(lt, he + i * 0.06, 0.5));
        });
        const cp = pop(lt, stu - 0.05, 0.35);
        if (cp > 0) K.clipboard(540, lerp(-200, 300, eo(seg(lt, stu - 0.05, stu + 0.25))), 0.36 * (1 + 0.08 * blip(lt, ad, 0.35)), 1, 0.04);
        scr(() => { tracker(); hud(t); });
      } });
    cue(st, 'whoosh'); cue(st + stu, 'thud', { gain: 0.35 }); cue(st + he, 'boing', { gain: 0.3 }); cue(st + ad, 'pop', { gain: 0.3 }); cue(7.7, 'gulp', { gain: 0.25 });
  }

  // ── 5 · "averaged about eight in thirty seconds." (big stopwatch + big counter; 8 lands on "eight") ──
  {
    const st = at('averaged', 2), av = Wx('averaged', 2) - st, ei = Wx('eight', 2) - st, th = Wx('thirty', 2) - st, se = Wx('seconds.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 650], zoom: 0.05, note: 'the number (on screen at the cut): big stopwatch (no digits) left, its red hand finishing a full turn on "thirty seconds"; big counter right (7 → 8 exactly on "eight", yellow burst); stopwatch bounce on "averaged"; AVERAGE pill over the counter pops with the 8 on "eight"; 30 SECONDS pill under the stopwatch on "thirty"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.stopwatch(330, 640, 0.78 * (1 + 0.05 * blip(lt, se, 0.4) + 0.04 * blip(lt, av, 0.35)), ang(t));
        if (lt > ei) K.burst(790, 640, 1.1, 1 - seg(lt, ei + 0.3, ei + 0.7));
        K.rswCounter(790, 640, 1.3, count(t), { dial: false, bump: blip(t, Wx('eight', 2), 0.4) });
        scr(() => {
          K.pill('AVERAGE', 790, 455, 50, C.ink, C.white, pop(lt, ei - 0.03, 0.3));
          K.pill('30 SECONDS', 330, 965, 54, C.ink, C.white, pop(lt, th - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + av, 'tock', { gain: 0.3 }); cue(st + ei, 'slam', { gain: 0.4 }); cue(st + th, 'pop', { gain: 0.35 }); cue(st + se + 0.2, 'tock', { gain: 0.4 });
  }

  // ── 6 · RELATABLE "Feel that? After a few," (big close-up, slow straining gulp, ring on the Adam's apple) ──
  {
    const st = at('feel', 3), fe = Wx('feel', 3) - st, fw = Wx('few,', 3) - st;
    const P6 = [st + 0.75];
    add({ id: 'S06', at: st, cam: [540, 860], zoom: 0.07, note: 'relatable (on screen at the cut): big close-up of the hero, hand resting on the side of his neck, brows up; ring round the Adam\'s apple on "Feel"; a slow straining gulp (the bob takes longer to start); on "few" he blinks, brows knit (it is getting harder); tracker top left',
      draw(lt, d, t) {
        plain();
        const tau = t - P6[0], bob = tau < -0.6 ? 0 : tau < 0 ? eio((tau + 0.6) / 0.6) : tau < 0.2 ? 1 : 1 - eio(seg(tau, 0.2, 0.6));
        const R = K.rswGulper({ x: 540, y: 1460, s: 1.9, ext: 70, bob, hand: 1, marks: 1, eyes: lt > fw && lt < fw + 0.15 ? 'closed' : 'n', look: 0, brow: 0.95, sad: lt > fw ? 0.6 : 0.2, mouth: 'press' });
        K.rswFeelTicks(R.apple[0] + 92, R.apple[1], blip(lt, fe, 0.7));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fe, 'pop', { gain: 0.35 }); cue(st + 0.6, 'gulp', { gain: 0.4 }); cue(st + fw, 'tock', { gain: 0.3 });
  }

  // ── 7 · "each swallow takes longer to kick in." (rhythm strip: ticks spread apart; hero gulps on each tick) ──
  {
    const st = at('each', 3), ea = Wx('each', 3) - st, lo = Wx('longer', 3) - st, ki = Wx('kick', 3) - st;
    const POS = [0.02, 0.13, 0.24, 0.35, 0.5, 0.7, 0.97], pAt = (lt) => lerp(0.3, 0.97, clamp(lt / ki));
    const tickT = POS.map((u) => (u <= 0.3 ? -9 : (u - 0.3) / 0.67 * ki));
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.05, note: 'the slowdown (strip + hero on screen at the cut): the hero (head + shoulders) above a white swallow-rhythm strip; a playhead sweeps right, a cyan gulp tick pops each time he gulps: the first ticks evenly spaced, then the gaps stretch; yellow double arrow marks the long gap on "longer"; the last tick lands on "kick"; tracker top left',
      draw(lt, d, t) {
        plain();
        const bob = bobAt(lt, tickT.map((k) => k + 0.15));
        K.rswGulper({ x: 540, y: 800, s: 1.1, ext: 70, bob, hand: 1, marks: 1, eyes: 'n', brow: 0.9, sad: 0.5, mouth: 'press' });
        K.rswRhythm(60, 840, 960, 210, { pos: POS, p: pAt(lt), hiGap: 4, hiA: pop(lt, lo - 0.03, 0.3), sc: 1 + 0.03 * blip(lt, ea, 0.35) + 0.03 * blip(lt, ki, 0.35) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); POS.forEach((u, i) => { if (tickT[i] > 0) cue(st + tickT[i], 'tock', { gain: 0.3 }); }); cue(st + lo, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + ki, 'thud', { gain: 0.35 });
  }

  // ── 8 · RE-HOOK "But here's the weird part:" (hard zoom: an x-ray lens opens on his neck and grows) ──
  const BIG = [540, 620, 380];
  {
    const st = at('but', 4), we = Wx('weird', 4) - st, pa = Wx('part:', 4) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.04, note: 'RE-HOOK, clear change (on screen at the cut): the big close-up of the hero; an x-ray lens pops on his neck at lt 0.04 and grows + rises into a big side x-ray while the camera zooms into his neck behind it of the throat (neutral cyan dots, nothing labelled); yellow "?" top right on "weird"; lens rim flashes on "part"; tracker top left',
      draw(lt, d, t) {
        plain();
        const g = eio(seg(lt, 0.04, 0.9)), x = BIG[0], y = lerp(1460 - 250 * 1.9, BIG[1], g), r = lerp(110, BIG[2], g);
        const AP = [540, 1460 - 250 * 1.9], z = lerp(1, 5, eio(seg(lt, 0.04, 1.0)));   // zoom into his neck: the neck stays under the lens
        ctx.save(); ctx.translate(x, y); ctx.scale(z, z); ctx.translate(-AP[0], -AP[1]);
        K.rswGulper({ x: 540, y: 1460, s: 1.9, ext: 70, bob: 0, hand: 1, eyes: 'wide', brow: 1, mouth: 'press' });
        ctx.restore();
        K.rswThroatX(x, y, r, { dots: 1, t, sc: pop(lt, 0.03, 0.25) });
        K.hiRing(x, y, r + 30, r + 30, blip(lt, pa, 0.5));
        scr(() => { bigText('?', 965, 250, 130, C.yellow, 0.12, pop(lt, we - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + 0.04, 'pop', { gain: 0.35 }); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + we, 'boing', { gain: 0.4 });
  }

  // ── 9 · "each swallow is a reflex your throat sets off." (dots pulse → spark up to the brainstem → back → squeeze) ──
  {
    const st = at('each', 4), ea = Wx('each', 4) - st, sw = Wx('swallow', 4) - st, re = Wx('reflex', 4) - st, th = Wx('throat', 4) - st, se = Wx('sets', 4) - st;
    const TG = K.rswLensPt(BIG[0], BIG[1], BIG[2], [-110, -232]), STEM = K.rswLensPt(BIG[0], BIG[1], BIG[2], [K.RSW_STEM[0] - 6, K.RSW_STEM[1] - 20]);
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.05, note: 'the reflex loop in the big side x-ray (on screen at the cut): the tiny dots on the back of the throat pulse (neutral cyan) on "each"; a white nerve line draws on "swallow"; a spark runs up to the brainstem, which flashes on "reflex" (REFLEX tag inside the lens, leader to the brainstem); the spark runs back down, ring round the throat on "throat"; the squeeze ring runs down the empty tube on "sets off" (larynx rides up); nothing labelled sensor; tracker top left',
      draw(lt, d, t) {
        plain();
        const wv = seg(lt, se - 0.1, se + 0.9), bob = gulpK(lt - (se + 0.15));
        K.rswThroatX(BIG[0], BIG[1], BIG[2], { dots: 1, glow: lt > ea && lt < re + 0.3 ? 1 : 0, nerve: eo(seg(lt, sw - 0.05, sw + 0.3)), up: lt < re ? seg(lt, sw + 0.25, re) : -1, stem: blip(lt, re, 0.6),
          down: lt > re + 0.1 ? seg(lt, re + 0.1, th) : -1, ring: 0, wave: lt > se - 0.1 && wv < 1 ? wv : -1, bob, t });
        scr(() => {
          K.tag('REFLEX', TG[0], TG[1], STEM[0], STEM[1], 52, pop(lt, re - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + ea, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + sw + 0.25, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + re, 'pop', { gain: 0.45 }); cue(st + th, 'pop', { gain: 0.3 }); cue(st + se, 'gulp', { gain: 0.4 });
  }

  // ── 10 · "Scientists numbed volunteers' throats," (lab: scientist sprays a mist toward a volunteer; inset x-ray dots go grey) ──
  {
    const st = at('scientists', 5), sci = Wx('scientists', 5) - st, nu = Wx('numbed', 5) - st, vo = Wx("volunteers'", 5) - st, th = Wx('throats,', 5) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.05, note: 'the experiment (both people on screen at the cut): pale lab wall; left a scientist (white lab coat, grey hair, glasses) holds a small spray bottle; right a volunteer (green tee); on "numbed" a soft mist puff drifts toward the volunteer\'s open mouth (schematic, no needle); volunteer bounce on "volunteers\'"; a small x-ray throat lens top centre: its dots go grey on "throats" + NUMBED pill under it; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = '#E3ECEF'; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = '#CFDCE1'; ctx.fillRect(-300, 1010, W + 600, 30);
        const mist = eo(seg(lt, nu - 0.05, nu + 0.25)) * (1 - seg(lt, th + 0.4, th + 0.9));
        K.rswGulper({ x: 250, y: 1150, s: 1.0, ext: 20, coat: true, hairCol: '#B9B2A6', glasses: true, handSd: 1, pose: { e: [240, -30], h: [330, -170] },
          holding: (hx, hy) => { K.rswSpray(hx + 6, hy - 46, 0.8, { dir: 1, mist, t, rot: -0.12 }); K.rswGripHand(hx + 4, hy - 4); }, eyes: 'n', look: 1, brow: 0.4 + 0.3 * blip(lt, sci, 0.4), mouth: 'smile' });
        const vb = 1 + 0.04 * blip(lt, vo, 0.35);
        K.rswGulper({ x: 840, y: 1150, s: 1.0 * vb, ext: 40, shirt: K.RSW_GREEN, hand: 0, eyes: lt > nu ? 'closed' : 'n', look: -1, brow: 0.5, mouth: lt > nu - 0.05 && lt < th + 0.5 ? 'o' : 'flat', hairCol: '#6B4A34' });
        K.rswThroatX(560, 330, 150, { dots: 1, grey: seg(lt, th - 0.05, th + 0.25), t, sc: pop(lt, 0.03, 0.25) });
        scr(() => { K.pill('NUMBED', 560, 548, 46, C.ink, C.white, pop(lt, th - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + nu, 'sizzle', { dur: 0.5, gain: 0.15 }); cue(st + vo, 'boing', { gain: 0.25 }); cue(st + th, 'pop', { gain: 0.35 });
  }

  // ── 11 · "and dry swallows got even harder." (the numbed volunteer strains; grey dots; the ticks spread further) ──
  {
    const st = at('and', 5), dr = Wx('dry', 5) - st, sw = Wx('swallows', 5) - st, ha = Wx('harder.', 5) - st;
    const POS = [0.05, 0.42, 0.95], pAt = (lt) => lerp(0.02, 0.96, clamp(lt / (ha + 0.1)));
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.05, note: 'the volunteer close-up (on screen at the cut): arms down, brows up, a sweat drop, slow effortful gulp (Adam\'s apple, gulp marks); right: x-ray lens with the GREY dots and a slow squeeze ring; under it a rhythm strip with grey ticks far apart (red double arrow on the long gap on "harder"); tracker top left',
      draw(lt, d, t) {
        plain();
        const bob = gulpK(lt - (sw + 0.35)) * 0.9, wv = seg(lt, sw, sw + 1.6);
        K.rswGulper({ x: 330, y: 1240, s: 1.5, ext: 70, shirt: K.RSW_GREEN, hand: 0, bob, marks: 1, eyes: 'n', look: 0.3, brow: lt > ha ? 1 : 0.8, sad: 0.6, sweat: 1, mouth: 'press', hairCol: '#6B4A34' });
        K.rswThroatX(820, 520, 170, { dots: 1, grey: 1, wave: lt > sw && wv < 1 ? wv : -1, bob, t });
        K.rswRhythm(565, 770, 455, 170, { pos: POS, p: pAt(lt), grey: 1, hiGap: 1, hiA: pop(lt, ha - 0.03, 0.3), col: C.red });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + dr, 'tock', { gain: 0.3 }); cue(st + sw + 0.35, 'gulp', { gain: 0.35 }); cue(st + ha, 'thud', { gain: 0.4 });
  }

  // ── 12 · ANSWER "Answer: the sensor." (big x-ray; grey dots light up yellow + SENSOR tag; B check, A grey X) ──
  const AL = [540, 610, 360];
  const CMT0 = Wx('sensor.', 6) + 0.3, CMT1 = CMT0 + 1.5;
  const comment = (t) => K.pill('COMMENT A OR B', 540, 170, 50, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 6), se = Wx('sensor.', 6) - st;
    const TG = K.rswLensPt(AL[0], AL[1], AL[2], [-80, -236]), DOT = K.rswLensPt(AL[0], AL[1], AL[2], K.RSW_DOTS[0]);
    add({ id: 'S12', at: st, cam: [540, 620], zoom: 0.03, note: 'ANSWER (72%): the big side x-ray (on screen at the cut) with the numbed GREY dots; the tracker grows back into the big A/B pills under the lens; on "sensor" the dots light up yellow (halo) + SENSOR tag inside the lens (leader to the dots), B SENSOR gets the green check, A MUSCLES a grey X + dims; silent COMMENT A OR B pill (50 px, 1.5 s) top centre from 0.3 s after "sensor"',
      draw(lt, d, t) {
        plain();
        const L = eo(seg(lt, se - 0.02, se + 0.2));
        K.rswThroatX(AL[0], AL[1], AL[2], { dots: 1, grey: 1 - L, lit: L, t });
        scr(() => {
          K.tag('SENSOR', TG[0], TG[1], DOT[0], DOT[1], 52, pop(lt, se - 0.02, 0.3));
          ABswap(1 - seg(lt, 0.02, 0.4), 1090, { check: pop(lt, se, 0.3), hb: blip(lt, se, 0.4), dimA: eo(seg(lt, se, se + 0.25)), wrong: pop(lt, se + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + se, 'slam', { gain: 0.45 }); cue(st + se + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 13 · "Dry swallows give it less to feel." (dry squeeze; the dots fade to one dim dot; a weak spark fizzles) ──
  {
    const st = at('dry', 6), dr = Wx('dry', 6) - st, le = Wx('less', 6) - st, fe = Wx('feel.', 6) - st;
    const TG = K.rswLensPt(AL[0], AL[1], AL[2], [-80, -236]), DOT = K.rswLensPt(AL[0], AL[1], AL[2], K.RSW_DOTS[0]);
    add({ id: 'S13', at: st, cam: [540, 620], zoom: 0.05, note: 'same big x-ray (on screen at the cut), dots yellow; a dry squeeze ring runs down the empty tube on "Dry swallows"; on "less" the dots fade out to one dim dot + LESS TO FEEL pill under the lens; on "feel" a weak spark starts up the nerve and fizzles halfway; COMMENT pill finishes top centre; + FOLLOW pops top left on "feel"',
      draw(lt, d, t) {
        plain();
        const wv = seg(lt, dr, dr + 1.0), few = eio(seg(lt, le - 0.05, le + 0.4));
        K.rswThroatX(AL[0], AL[1], AL[2], { dots: 1, lit: 1, few, wave: wv > 0 && wv < 1 ? wv : -1, bob: gulpK(lt - (dr + 0.3)), nerve: 0.45 * eo(seg(lt, fe - 0.2, fe)), up: lt > fe && lt < fe + 0.45 ? 0.45 * seg(lt, fe, fe + 0.45) : -1, t });
        scr(() => {
          K.tag('SENSOR', TG[0], TG[1], DOT[0], DOT[1], 52, 1 - eio(seg(lt, le - 0.05, le + 0.25)));
          K.pill('LESS TO FEEL', 540, 1080, 56, C.ink, C.white, pop(lt, le - 0.03, 0.3));
          comment(t); follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + dr + 0.3, 'gulp', { gain: 0.3 }); cue(st + le, 'pop', { gain: 0.4 }); cue(st + fe, 'zip', { gain: 0.25 });
  }

  // ── 14 · "Trouble swallowing food? Get it checked." (calm: throat lens + "?"; clipboard gets a check) ──
  {
    const st = at('trouble', 7), tr = Wx('trouble', 7) - st, ch = Wx('checked.', 7) - st;
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.05, note: 'calm check (on screen at the cut): left, the side x-ray throat lens (neutral, nothing in it); a yellow "?" pops above it on "Trouble"; right, a doctor\'s clipboard (red cross); on "checked" a big green check pops on the clipboard; + FOLLOW top left (no food, no choking)',
      draw(lt, d, t) {
        plain();
        K.rswThroatX(330, 650, 220, { dots: 1, t, sc: pop(lt, 0.03, 0.3) });
        bigText('?', 330, 330, 130, C.yellow, -0.1, pop(lt, tr - 0.03, 0.3));
        K.clipboard(790, 700, 0.62, 1, 0.06);
        K.checkMark(800, 820, 1.4, pop(lt, ch - 0.03, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.35 }); cue(st + ch, 'slam', { gain: 0.35 });
  }

  // ── 15 · TEASE "Next Body File: why you jolt" (evening sofa: the hero dozes off, a missed-step dream, JOLTS awake) ──
  {
    const st = at('next', 8), bo = Wx('body', 8) - st, wh = Wx('why', 8) - st, jo = Wx('jolt', 8) - st;
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"): evening living room (night window), the hero sits on the sofa dozing off (closed eyes, head nodding, Z z z) on screen at the cut; NEXT pill + jolt badge pop at lt 0.05; BODY FILES on "Body"; a thought bubble with a missed-step glyph pops on "why"; on "jolt" he jolts awake (wide eyes, small hop, shock lines), the bubble pops away; + FOLLOW stays',
      draw(lt, d, t) {
        K.rswEvening(1060, { win: [80, 300, 250, 290] });
        ctx.save(); ctx.globalAlpha = 0.25; ctx.beginPath(); ctx.ellipse(540, 1132, 380, 16, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        K.sofa(540, 930, 0.8);
        const jk = lt > jo ? 1 : 0, hop = 34 * blip(lt, jo, 0.4), nod = jk ? 0 : 0.06 + 0.05 * Math.sin(lt * 3.2);
        const hx = 470, hy = 930 - 240 * 0.8 + 40 - hop;
        ctx.save(); ctx.translate(hx, hy + 180 * 0.8); ctx.rotate(nod); ctx.translate(-hx, -(hy + 180 * 0.8));
        K.man({ x: hx, y: hy, s: 0.8, sit: true, noLegs: true, arm: jk ? K.armPose(K.ARM.down, K.ARM.wave, 0.35) : K.ARM.knee, armL: jk ? K.armPose(K.ARM.down, K.ARM.wave, 0.35) : K.ARM.knee, eyes: jk ? 'wide' : 'closed', brow: jk ? 1 : 0.1, mouth: jk ? 'o' : 'flat' });
        ctx.restore();
        K.rswSeatedLegs(hx, hy, 0.8);
        if (!jk) K.zzz(hx + 90, hy - 330, t, 1 - seg(lt, wh, wh + 0.2), 70);
        if (jk) K.shockLines(hx, hy - 360 * 0.8, 120, 1 - seg(lt, jo + 0.5, jo + 0.8));
        K.rswStepBubble(800, 470, 0.7, hx + 110, hy - 300, { sc: pop(lt, wh - 0.03, 0.3) * (1 - eio(seg(lt, jo, jo + 0.12))), t });
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3) * (1 + 0.1 * blip(lt, jo, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + wh, 'pop', { gain: 0.3 }); cue(st + jo, 'boing', { gain: 0.45 });
  }

  // ── 16 · LOOP "awake as you drift off." → the frame-1 close-up + end card + silent YOUR NUMBER? ──
  {
    const st = at('awake', 8), HOOK_CAM = [540, 760], Z = 0;
    const EQ = [['YOUR', 0], ['NUMBER?', 1]];
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up on clock t - T_LAST (punch cancelled, zoom 0): counter 0, then the gulp (counter 1) lands exactly on the last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + jolt badge (top right); the silent TEST 14 arm A question YOUR NUMBER? pops at lt 0.1 in the hook pill slot (y 300; never voiced; the hook pill is not re-shown)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, true);
        ctx.restore();
        scr(() => { K.clQPill(EQ, 540, QY, 70, pop(lt, 0.1, 0.3)); endCard(t); });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.3 }); cue(T_LAST - 0.25, 'gulp', { gain: 0.35 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
