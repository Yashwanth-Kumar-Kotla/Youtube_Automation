// WHAT HAPPENS WHEN YOU GET A BLISTER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): macro of the hero's bare heel in a stiff, shiny new brown shoe mid-step; the shoe
// collar slides up and down on the heel (rub), the heel back is rubbed pink and a clear fluid dome swells on it; yellow sting
// bolts flash on each rub peak; a round lens (right) shows the hero wincing (head + shoulders, squeezed eyes, one down-turned
// mouth). "WHY THE BUBBLE?" (owner directive 2026-12-25) from frame 0 at y 300, over the pants, never over the heel/bubble.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 + end card + the silent
// TEST 14 arm A question "BLISTER THIS MONTH?" in the hook pill's slot (last 2.5 s; never voiced; the hook pill is NOT re-popped).
// A/B: big "A DAMAGE" / "B BANDAGE" pills pop on "damage" / "bandage" in line 1 under the heel, shrink into a small top-left
// tracker (lines 2-5), grow back in line 6: B gets the check on "bandage", A a grey X + dims. Silent COMMENT A OR B pill (48 px,
// 1.5 s). Nothing bandage-like (check, roof label, shield) before "bandage" in line 6. No popping/draining/dressings, no gore.
// Rewatch: a small white 4-point sparkle glints on the dome's roof from frame 1 (the roof is the answer).
// words.json fixes (Whisper timing, set from the waveform energy onsets): L6 "Answer:" 22.40-22.54 → 22.26-22.60 and
// "bandage." 22.58-23.20 → 22.66-23.18 (the ANSWER chunk was 0.18 s); L8 "Next" 28.48-28.52 → 28.35-28.50.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle, bigText, rnd } from './core/lib.js';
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
  const plain = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('healing', 6);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.blsLooBadge(EC.badge[0], EC.badge[1], 0.52, badge);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills: guess + reveal layout (side by side, low), tracker (top left); x = left edge, y = centre ──
  const PS = 50, TA = 'DAMAGE', TB = 'BANDAGE';
  const wA = () => K.clAbWidth(TA, PS), wB = () => K.clAbWidth(TB, PS);
  const LAYB = (y) => { const g = 100, x0 = (W - (wA() + g + wB() + PS * 1.4)) / 2; return { a: [x0, y], b: [x0 + wA() + g, y], sc: 1 }; };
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

  // ── HOOK macro (frame-1 framing), on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHY', 0], ['THE', 0], ['BUBBLE?', 1]], QY = 300, QS = 84;
  const HEEL0 = [370, 610, 1.6], WL = [858, 520, 112];
  const blis0 = (tl) => (tl <= 0 ? 0.62 : lerp(0.62, 0.8, eio(seg(tl, 0, 2.2))));
  const hookScene = (tl) => {
    plain();
    
    const R = K.blsHeel(HEEL0[0], HEEL0[1], HEEL0[2], { rub: 1, blister: blis0(tl), sting: 1, glint: 1, shine: 0.7, t: tl + 0.218, tilt: 0.1 });
    K.blsWinceLens(WL[0], WL[1], WL[2], { t: tl + 0.218 });
    return R;
  };
  function ell2(x, y, rx, ry) { ctx.save(); ctx.globalAlpha = 0.18; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); }

  // ── 1 · HOOK "What really happens when you get a blister?" ──
  {
    const BL0 = Wx('blister?', 0), HA0 = Wx('happens', 0);
    add({ id: 'S01', at: 0, cam: [420, 820], zoom: 0.03, note: 'FRAME 1 = the sensation: macro of the bare heel in a stiff shiny new brown shoe mid-step, the collar sliding up/down on the heel (rub), heel back rubbed pink, a clear fluid dome swelling on it (white sparkle glint on its roof = rewatch), yellow sting bolts on each rub peak; round lens right: the hero wincing (squeezed eyes on the rub peaks, one down-turned mouth, shoulders); WHY THE BUBBLE? pill (y 300, over the pants, not the heel) from frame 0; ring round the dome on "blister"',
      draw(lt, d, t) {
        const R = hookScene(t);
        K.hiRing(R.dome[0], R.dome[1], R.r + 30, R.r + 36, blip(t, BL0, 0.6));
        scr(() => K.clQPill(HQ, 540, QY, QS, 1 + 0.05 * blip(t, HA0, 0.35)));
      } });
    cue(0.0, 'slide', { dur: 0.5, gain: 0.25 }); cue(HA0, 'boing', { gain: 0.25 }); cue(BL0, 'pop', { gain: 0.35 });
  }

  // ── 2 · GUESS "That squishy bubble on your heel: is it damage, or a bandage?" (closer heel; big A / B pills) ──
  {
    const Le1 = T.lines[1].end, st = at('that', 1), sq = Wx('squishy', 1) - st, bu = Wx('bubble', 1) - st, he = Wx('heel:', 1) - st, da = Wx('damage,', 1) - st, ba = Wx('bandage?', 1) - st;
    add({ id: 'S02', at: st, cam: [380, 640], zoom: 0.05, note: 'guess: closer macro of the same heel + shoe (higher in frame; on screen at the cut), the dome swells to a squishy wobbling bubble on "squishy", ring on "bubble", heel bounce on "heel", a yellow "?" beside the dome; big A DAMAGE pops on "damage", big B BANDAGE on "bandage" (side by side under the shoe, y 1085); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        plain();

        const hb = 1 + 0.04 * blip(lt, he, 0.35);
        const R = K.blsHeel(380, 640, 1.3 * hb, { tilt: 0.1, rub: 0.7, blister: lerp(0.8, 1, eob(seg(lt, sq - 0.05, sq + 0.35))), wob: lt > sq ? 1 : 0, glint: 1, shine: 0.5, t, rate: 0.7 });
        K.hiRing(R.dome[0], R.dome[1], R.r + 30, R.r + 36, blip(lt, bu, 0.6));
        bigText('?', R.dome[0] - 170, R.dome[1] - 190, 120, C.yellow, -0.12, pop(lt, 0.04, 0.3) * (1 + 0.12 * blip(lt, da + 0.4, 0.5)));
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02));
          ABswap(k, 1085, { sa: pop(lt, da - 0.03, 0.25), sb: pop(lt, ba - 0.03, 0.25), ha: blip(lt, da + 0.1, 0.4), hb: blip(lt, ba + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + sq, 'boing', { gain: 0.3 }); cue(st + bu, 'pop', { gain: 0.3 }); cue(st + da, 'pop', { gain: 0.5 }); cue(st + ba, 'pop', { gain: 0.5 });
  }

  // ── 3a · "Tight new shoes rub the same spot of skin," (whole foot stepping; no blister yet) ──
  {
    const st = at('tight', 2), ne = Wx('new', 2) - st, sh = Wx('shoes', 2) - st, ru = Wx('rub', 2) - st, sp = Wx('spot', 2) - st, sk = Wx('skin,', 2) - st;
    add({ id: 'S03', at: st, cam: [520, 760], zoom: 0.06, note: 'the cause (on screen at the cut): the whole lower leg + new brown shoe smaller, mid-step, no blister yet; sparkles on the new leather on "new", shoe bounce on "shoes", up/down rub arrow + the collar sliding on the heel from "rub", ring on the heel back on "spot", the patch goes pinker on "skin"; tracker top left',
      draw(lt, d, t) {
        plain();
        ell2(670, 1040, 360, 20);
        const sb = 1 + 0.05 * blip(lt, sh, 0.35);
        const R = K.blsHeel(380, 820, 0.78 * sb, { rub: lt < ru ? 0.25 : lerp(0.4, 1, eo(seg(lt, sk - 0.05, sk + 0.4))), blister: 0, arrows: eo(seg(lt, ru - 0.03, ru + 0.25)), shine: pop(lt, ne - 0.03, 0.3), t, rate: lt > ru ? 1 : 0.2 });
        K.hiRing(R.dome[0] + 10, R.dome[1] + 10, 80, 96, blip(lt, sp, 0.6));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ne, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + sh, 'thud', { gain: 0.3 }); cue(st + ru, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + sp, 'pop', { gain: 0.35 });
  }

  // ── 3b · "again and again and again." (tight on the heel back: the collar rubs, a tally stroke per "again") ──
  {
    const st = at('again', 2, 0), a1 = 0.05, a2 = Wx('again', 2, 1) - st, a3 = Wx('again.', 2) - st;
    add({ id: 'S04', at: st, cam: [380, 760], zoom: 0.12, note: 'tight on the heel back + collar (on screen at the cut): the collar rubs fast, the patch deepens pink on each "again"; a white card (left of the leg) gets one pink dot per "again" (no numbers); sting bolts flash; tracker top left',
      draw(lt, d, t) {
        plain();
        const deep = 0.55 + 0.15 * (lt > a1) + 0.15 * (lt > a2) + 0.15 * (lt > a3);
        K.blsHeel(360, 760, 1.55, { rub: deep, blister: 0, sting: 0.8, t, rate: 1.4, tilt: -0.04, cuff: true });
        scr(() => {
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + a1, 'tock', { gain: 0.35 }); cue(st + a2, 'tock', { gain: 0.35 }); cue(st + a3, 'tock', { gain: 0.4 });
  }

  // ── street hero (lines 3a / 3b): limping, work bag in the left hand… drawn with the right arm holding the bag ──
  const walker = (x, y, s, t, { wince = 0 } = {}) => {
    const ph = t * 6.4, sore = Math.max(0, Math.sin(ph)), sq = wince > 1 || (sore > 0.25 && wince > 0);
    const o = { x, y: y + 10 * Math.abs(Math.sin(ph)) + 8 * sore, s, step: 0.22 * Math.sin(ph), arm: K.ARM.down, armL: K.ARM.down, eyes: sq ? 'squeeze' : 'n', tired: sq ? 0 : 0.6, brow: 0.3, sad: 0.7, mouth: sq ? 'sad' : 'flat',
      holding: (hx, hy) => K.blsBag(hx, hy, 0.9, 0.05 * Math.sin(ph)) };
    ctx.save(); ctx.translate(x, y + 600 * s); ctx.rotate(0.07 * sore); ctx.translate(-x, -(y + 600 * s)); K.man(o); ctx.restore();
    return { o, sore, sq, foot: [x + 70 * s + 30 * s * Math.sin(ph), y + 600 * s] };
  };

  // ── 4a · RELATABLE "Ever limped home after a long day," (dusk sidewalk, wide) ──
  {
    const st = at('ever', 3), li = Wx('limped', 3) - st, ho = Wx('home', 3) - st, dy = Wx('day,', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.05, note: 'relatable (on screen at the cut): dusk sidewalk (orange sky, purple houses, lit windows, street lamp), the hero walking right with his work bag, limping (bob, the street scrolls); limp dips deeper from "limped"; the low sun bounces on "day"; tracker top left',
      draw(lt, d, t) {
        K.blsStreet(t, { ground: 1010, shift: t * 60 });
        const W1 = walker(lerp(430, 560, lt / d), 640, 0.6, t, { wince: lt > li ? 1 : 0 });
        if (W1.sq) K.blsSting(W1.o.x - 135, W1.foot[1] - 25, 1.3, Math.PI, 1);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + li, 'thud', { gain: 0.25 }); cue(st + ho, 'pop', { gain: 0.25 }); cue(st + dy, 'tock', { gain: 0.3 });
  }

  // ── 4b · "wincing at every single step?" (closer: the wince on each step, sting at the heel) ──
  {
    const st = at('wincing', 3), wi = Wx('wincing', 3) - st, ev = Wx('every', 3) - st, sp = Wx('step?', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 420], zoom: 0.12, note: 'closer on the hero (knees up, on screen at the cut) on the dusk sidewalk: he winces (squeezed eyes, down-turned mouth) on every sore step, yellow sting bolts at his heel; on "step" a ring round the heel; tracker top left',
      draw(lt, d, t) {
        K.blsStreet(t, { ground: 1010, shift: t * 70 });
        const W1 = walker(540, 560, 0.75, t + 0.25, { wince: lt > sp - 0.05 ? 2 : 1 });
        if (W1.sq) { K.blsSting(W1.o.x - 170, W1.foot[1] - 30, 1.6, Math.PI, 1); K.shockLines(540, 560 - 350 * 0.75, 110, 0.9); }
        K.hiRing(W1.foot[0] - 40, W1.foot[1] - 20, 90, 50, blip(lt, sp, 0.6));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + wi, 'thud', { gain: 0.3 }); cue(st + ev, 'thud', { gain: 0.3 }); cue(st + sp, 'thud', { gain: 0.35 });
  }

  // ── 5a · RE-HOOK "But here's the weird part:" (hard zoom: a lens grows over the dome, skin layers inside) ──
  const SK = [110, 300, 860, 700];   // skin cross-section panel (x0, y0, w, h)
  {
    const st = at('but', 4), we = Wx('weird', 4) - st, pa = Wx('part:', 4) - st;
    add({ id: 'S07', at: st, cam: [330, 640], zoom: 0.34, note: 'RE-HOOK, clear change (on screen at the cut): the heel macro with the full dome; a magnifier lens pops over the dome at lt 0.04 and grows while the camera pushes hard in; inside: the skin layers (top layer + lower layer); a yellow "?" pops on "weird"; the lens rim flashes on "part"; tracker top left',
      draw(lt, d, t) {
        plain();
        const R = K.blsHeel(300, 600, 1.0, { rub: 0.6, blister: 1, glint: 1, t, rate: 0.5 });
        const ls = pop(lt, 0.04, 0.35), r = lerp(120, 200, eio(seg(lt, 0.2, d)));
        K.lens(R.dome[0] + 120, R.dome[1] - 10, r, ls, () => { K.blsSkin(-260, -250, 520, 500, { t, cx: 0 }); }, C.white);
        K.hiRing(R.dome[0] + 120, R.dome[1] - 10, r + 30, r + 30, blip(lt, pa, 0.5));
        bigText('?', R.dome[0] + 120 + r + 60, R.dome[1] - r - 30, 120, C.yellow, 0.12, pop(lt, we - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.04, 'pop', { gain: 0.35 }); cue(st + 0.2, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + we, 'boing', { gain: 0.4 });
  }

  // ── 5b · "a gap opens inside your skin, under the top layer," (cross-section: the top layer peels up off the layer below) ──
  {
    const st = at('a', 4, 0), ga = Wx('gap', 4) - st, op = Wx('opens', 4) - st, ins = Wx('inside', 4) - st, sk = Wx('skin,', 4) - st, to = Wx('top', 4) - st;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'skin cross-section panel (on screen at the cut): air, the top layer (skin tone, cell rows) over the pink lower layer, on "gap" a pocket opens under the top layer, it peels up on "opens"; ring round the pocket on "inside"; panel bounce on "skin"; TOP LAYER tag (below the panel, leader to the lifted layer) on "top"; tracker top left',
      draw(lt, d, t) {
        plain();
        const g = eio(seg(lt, ga - 0.05, ga + 0.3)) * 0.5 + eio(seg(lt, op, op + 0.45)) * 0.5;
        const R = K.blsSkin(SK[0], SK[1], SK[2], SK[3], { gap: g, dome: 0.35 * eio(seg(lt, op, op + 0.6)), t, sc: 1 + 0.025 * blip(lt, sk, 0.35) });
        K.hiRing(R.pocket[0], R.pocket[1], R.hw + 40, 70, blip(lt, ins, 0.6));
        scr(() => {
          const tp = pop(lt, to - 0.03, 0.3);
          if (tp > 0) K.tag('TOP LAYER', 770, 410, 770, R.surf + 40, 50, tp);
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + ga, 'pop', { gain: 0.3 }); cue(st + op, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + ins, 'pop', { gain: 0.3 }); cue(st + to, 'pop', { gain: 0.4 });
  }

  // ── 6 · "and clear fluid fills it, like a tiny water balloon." (fluid seeps in, the dome inflates, balloon icon) ──
  {
    const st = at('and', 5), cl = Wx('clear', 5) - st, fl = Wx('fluid', 5) - st, fi = Wx('fills', 5) - st, ti = Wx('tiny', 5) - st, wa = Wx('water', 5) - st, ba = Wx('balloon.', 5) - st;
    add({ id: 'S09', at: st, cam: [540, 600], zoom: 0.06, note: 'same cross-section (pocket open at the cut); clear pale-blue drops seep up from the lower layer into the pocket from "clear"; CLEAR FLUID tag on "fluid"; it fills from the bottom and the roof inflates into a dome on "fills"; on "balloon" a tiny water balloon icon pops (right) and the dome wobbles like one; tracker top left',
      draw(lt, d, t) {
        plain();
        const fill = eio(seg(lt, fi - 0.1, fi + 0.9));
        const R = K.blsSkin(SK[0], SK[1], SK[2], SK[3], { gap: 1, dome: lerp(0.35, 1, fill), fluid: lerp(0.08, 1, eio(seg(lt, fl, fi + 0.9))), seep: eo(seg(lt, cl - 0.05, cl + 0.3)) * (1 - 0.6 * seg(lt, ba, ba + 0.4)), wob: lt > wa ? 1 : 0, t });
        scr(() => {
          const tf = pop(lt, fl - 0.03, 0.3) * (1 - eio(seg(lt, ti - 0.15, ti + 0.1)));
          if (tf > 0) K.tag('CLEAR FLUID', R.floor[0], R.floor[1] + 190, R.floor[0], R.floor[1] - 14, 50, tf);
          K.blsBalloon(880, 420, 0.75, { wob: 1, t, sc: pop(lt, ba - 0.04, 0.3) });
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + cl, 'bubbles', { dur: 0.9, gain: 0.25 }); cue(st + fl, 'pop', { gain: 0.35 }); cue(st + fi, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + ba, 'boing', { gain: 0.4 });
  }

  // ── 7a · ANSWER "Answer: bandage." (same dome; pills grow back; B check on "bandage", A grey X) ──
  const CMT0 = Wx('bandage.', 6) + 0.3, CMT1 = CMT0 + 1.5;
  const comment = (t) => K.pill('COMMENT A OR B', 540, 170, 50, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 6), ba = Wx('bandage.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 600], zoom: 0.03, note: 'ANSWER (73%): the full fluid dome cross-section (on screen at the cut); the tracker grows back into the big A/B pills under the panel; on "bandage" B BANDAGE gets the green check, A DAMAGE a grey X + dims, the dome does a proud bounce; silent COMMENT A OR B pill (48 px, 1.5 s) top centre from 0.3 s after "bandage"',
      draw(lt, d, t) {
        plain();
        K.blsSkin(SK[0], SK[1], SK[2], SK[3], { gap: 1, dome: 1 + 0.08 * blip(lt, ba, 0.4), fluid: 1, t });
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.4), 1110, { check: pop(lt, ba, 0.3), hb: blip(lt, ba, 0.4), dimA: eo(seg(lt, ba, ba + 0.25)), wrong: pop(lt, ba + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + ba, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 7b · "Its roof shields the healing skin from germs." (roof tag, yellow shield line, heal glow, germs bounce off) ──
  {
    const st = at('its', 6), ro = Wx('roof', 6) - st, sh = Wx('shields', 6) - st, he = Wx('healing', 6) - st, sk = Wx('skin', 6) - st, ge = Wx('germs.', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 560], zoom: 0.06, note: 'the dome cross-section (on screen at the cut); ROOF tag (below the panel, leader to the dome top) on "roof"; a yellow outline runs along the roof on "shields"; the pocket floor glows soft yellow with sparkles on "healing" / "skin"; three green germs drift down and bounce off the roof from "shields", a bigger bounce on "germs"; COMMENT pill finishes top centre; + FOLLOW pops top left on "healing"',
      draw(lt, d, t) {
        plain();
        const R = K.blsSkin(SK[0], SK[1], SK[2], SK[3], { gap: 1, dome: 1, fluid: 1, shield: eo(seg(lt, sh - 0.03, sh + 0.3)), heal: eo(seg(lt, he - 0.05, he + 0.4)), t });
        // germs: fall toward the roof, bounce back up (pure function of time)
        const ga = eo(seg(lt, sh - 0.1, sh + 0.2));
        ctx.save(); ctx.beginPath(); ctx.rect(SK[0], SK[1], SK[2], SK[3]); ctx.clip();
        if (ga > 0) [[-270, 0], [-80, 0.33], [110, 0.66]].forEach(([dx, off], i) => {
          const u = ((lt - sh) * 1.1 + off) % 1, gx = R.roof[0] + dx, top = 350, hit = R.roof[1] - 60 + (Math.abs(dx) > 100 ? 50 : 0);
          const y = u < 0.5 ? lerp(top, hit, eio(u / 0.5)) : lerp(hit, top, eo((u - 0.5) / 0.5));
          K.bacterium(gx, y, 0.8, (i - 1) * 0.3 + Math.sin(t * 3 + i) * 0.15, t, ga * (1 + 0.15 * blip(lt, ge, 0.4)));
          if (u > 0.45 && u < 0.6) K.burst(gx, hit + 30, 0.5, 0.8);
        });
        ctx.restore();
        scr(() => {
          K.tag('ROOF', 885, 380, R.roof[0] + 150, R.roof[1] + 40, 52, pop(lt, ro - 0.03, 0.3));
          comment(t); follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + ro, 'pop', { gain: 0.4 }); cue(st + sh, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + he, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(st + ge, 'boing', { gain: 0.4 });
  }

  // ── 8 · "Looks infected? Then get it checked." (calm: magnifier + "?" over a heel lens; clipboard gets a check) ──
  {
    const st = at('looks', 7), inf = Wx('infected?', 7) - st, ch = Wx('checked.', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'calm check (on screen at the cut): left, a round lens with the heel + a small clear blister (no redness, nothing infected shown); a yellow "?" pops above it on "infected"; right, a doctor\'s clipboard (red cross); on "checked" a big green check pops on the clipboard; + FOLLOW top left',
      draw(lt, d, t) {
        plain();
        K.lens(330, 640, 230, pop(lt, 0.03, 0.3), () => { K.blsHeel(-40, -20, 0.55, { rub: 0, blister: 0.9, t, cuff: false, tilt: 0 }); }, C.white);
        bigText('?', 330, 330, 130, C.yellow, -0.1, pop(lt, inf - 0.03, 0.3));
        K.clipboard(790, 700, 0.62, 1, 0.06);
        K.checkMark(800, 820, 1.4, pop(lt, ch - 0.03, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + inf, 'pop', { gain: 0.35 }); cue(st + ch, 'slam', { gain: 0.35 });
  }

  // ── 9a · TEASE "Next Body File: can't poop?" (hallway: hero holds his belly, puzzled, by a closed bathroom door) ──
  {
    const st = at('next', 8), bo = Wx('body', 8) - st, ca = Wx("can't", 8) - st, po = Wx('poop?', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.04, note: 'tease (cut on "Next"): a hallway with a closed bathroom door (toilet-roll sign); the hero walks in from the left holding his belly, puzzled (on screen at the cut); NEXT pill + toilet-roll badge pop at lt 0.05; BODY FILES on "Body"; he stops and looks at the door on "can\'t"; ring on the sign on "poop"; + FOLLOW stays',
      draw(lt, d, t) {
        plain();
        ctx.fillStyle = '#EDE4D3'; ctx.fillRect(-300, -300, W + 600, 1420); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1120, W + 600, 900); ctx.fillStyle = '#D9CFBE'; ctx.fillRect(-300, 1100, W + 600, 20);
        const sp = K.blsLooDoor(790, 1110, 1.0, { ring: blip(lt, po, 0.6) });
        const walk = 1 - eo(seg(lt, ca - 0.3, ca + 0.1)), ph = lt * 6.4;
        const x = lerp(230, 380, eo(seg(lt, 0, ca + 0.1)));
        K.man({ x, y: 612 + 8 * Math.abs(Math.sin(ph)) * walk, s: 0.78, step: 0.2 * Math.sin(ph) * walk, arm: K.ARM.belly, armL: K.ARM.down, eyes: 'n', look: lt > ca ? 1 : 0.3, brow: lt > ca ? 0.9 : 0.4, sad: 0.4, mouth: lt > ca ? 'o' : 'flat' });
        bigText('?', x + 150, 300, 100, C.yellow, 0.12, pop(lt, ca, 0.3));
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3) * (1 + 0.1 * blip(lt, po, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + ca, 'boing', { gain: 0.3 }); cue(st + po, 'pop', { gain: 0.35 });
  }

  // ── 9b · LOOP "Under three a week is a sign." → the frame-1 heel macro + end card + silent BLISTER THIS MONTH? ──
  {
    const st = at('under', 8), HOOK_CAM = [420, 820], Z = 0;
    const EQ = [['BLISTER', 1], ['THIS', 0], ['MONTH?', 0]];
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 heel macro on clock t - T_LAST (punch cancelled, zoom 0): the new shoe rubs, the dome swells, the wince lens → last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + toilet-roll badge (top right); the silent TEST 14 arm A question BLISTER THIS MONTH? pops at lt 0.1 in the hook pill slot (y 300; never voiced)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => { K.clQPill(EQ, 540, QY, 70, pop(lt, 0.1, 0.3)); endCard(t); });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.3 }); cue(T_LAST - 1.2, 'slide', { dur: 0.6, gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
