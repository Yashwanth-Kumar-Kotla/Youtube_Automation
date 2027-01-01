// WHY DO YOU GET BUTTERFLIES IN YOUR STOMACH?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): backstage a second before going on (red curtains, warm stage opening right), the hero
// waist-up behind a road case, one hand pressed flat on his belly, wide eyes, worried brows, sweat drop; ink flutter strokes at the
// belly; a big x-ray belly lens (tail to the belly under his hand) = the pink bag stomach with cyan flutter strokes (no insects).
// "WHY THE BUTTERFLIES?" (owner 2026-12-25, meta onscreen_hook) at y 190 from frame 0, above his head. The hook scene runs on its
// own clock tl (0 = frame 1): hand rises to the belly (-1.2..-0.75), worried face (-0.8), lens pops (-0.6..-0.3); tl >= 0 holds.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus the
// end card. No silent end question (TEST 14 complete), no MYTH stamp, no share line.
// A/B: big "A GUT" (stomach icon) / "B BRAIN" (plain brain icon) pop on "gut," / "brain?" in line 1, shrink into a small top-left
// tracker (lines 2-7, unchanged), grow back on "Brain." (line 7, the only other "brain"): B check, A grey X. Silent COMMENT A OR B
// (48 px, 1.5 s) from 0.15 s after it. No brain is drawn lit before line 7; line 6 shows only an unlabelled up arrow at the neck.
// words.json fixes (Whisper zero-length / late onsets, set from the waveform energy): L1 "Do" 2.52-2.52 → 2.44-2.52; L2 "Inside,"
// 5.08-5.08 → 4.56-5.10, "blood" 5.32 → 5.26; L7 "Brain." 23.42-23.46 → 23.22-23.56, "Its" 23.80 → 23.76; L8 "Stress" 27.02-27.02 →
// 26.74-27.04, "hurting" 27.02 → 27.10, "Talk" 28.42-28.44 → 28.28-28.46; L9 "Next" 29.60 → 29.48.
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
  const toS = (p) => { const m = ctx.getTransform(); return [m.a * p[0] + m.c * p[1] + m.e, m.b * p[0] + m.d * p[1] + m.f]; };
  const clipB = (y1 = 1158) => { const m = ctx.getTransform(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.beginPath(); ctx.rect(-60, -60, W + 120, y1 + 60); ctx.setTransform(m); ctx.clip(); };
  const xfilm = () => { ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('doctor', 8), RED = Wx('red', 9);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1, red = 0 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.bfFingerBadge(EC.badge[0], EC.badge[1], 0.62, badge, { white: 1, red });
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 64, TA = 'GUT', TB = 'BRAIN';
  const wMax = () => Math.max(K.clAbWidth(TA, PS), K.clAbWidth(TB, PS));
  const TRACK = { a: [40, 82], b: [40, 162], sc: 0.55 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: (o.wrong || 0) > 0.08 ? o.wrong : 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {   // k 0 = big pills (layout L1), 1 = tracker (with `to` marks)
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHY', 0], ['THE', 0], ['BUTTERFLIES?', 1]], HQY = 190, HQS = 66;
  const HK = { x: 460, y: 800, s: 1.05 };
  const worried = (on) => ({ eyes: on ? 'wide' : 'n', mouth: 'flat', sad: on ? 0.8 : 0, brow: on ? 0.35 : 0.15, sweat: on ? 1 : 0 });
  // hero with one hand pressed flat on his belly over an x-ray belly lens (k = hand 0 down .. 1 on the belly, lk = lens pop)
  const press = (P, { k = 1, lensR = 100, lk = 1, tt = 0, fl = 0, lensK = 1, face = worried(true), legs = false } = {}) => {
    const arm = K.armPose(K.ARM.down, K.ARM.belly, k);
    K.man({ ...P, noLegs: !legs, arm, ...face });
    if (lk > 0) {
      K.rkBellyLens(P.x - 25 * P.s, P.y + 38 * P.s, lensR, { t: tt * (1.4 + 1.2 * fl), sc: lk * lensK });
      const e = [P.x + arm.e[0] * P.s, P.y + arm.e[1] * P.s], h = [P.x + arm.h[0] * P.s, P.y + arm.h[1] * P.s], an = Math.atan2(h[1] - e[1], h[0] - e[0]);
      line([e, h], C.skinShade, 48 * P.s); line([e, h], C.skin, 42 * P.s);
      K.caFlatHand(h[0] + Math.cos(an) * 8 * P.s, h[1] + Math.sin(an) * 8 * P.s, P.s * 1.05, an + Math.PI / 2);
    }
  };
  const hookScene = (tl, { fl = 0, lensK = 1 } = {}) => {
    K.bfBackstage(tl);
    const hk = tl >= 0 ? 1 : eio(seg(tl, -1.2, -0.75)), wo = tl >= -0.8;
    const lk = tl >= 0 ? 1 : eob(seg(tl, -0.6, -0.3));
    press(HK, { k: hk, lensR: 138, lk, tt: tl, fl, lensK, face: worried(wo) });
    K.bfRoadCase(150, 1005, 620, 145);
  };

  // ── 1 · HOOK "Why do you get stomach butterflies?" ──
  {
    const ST = Wx('stomach', 0), BU = Wx('butterflies', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the felt moment, big: backstage (red curtains, warm stage opening right), hero waist-up behind a road case, right hand pressed flat on his belly, wide eyes, worried brows, sweat drop; ink flutter strokes round the belly; big x-ray belly lens (tail to the belly under his hand) = pink bag stomach + cyan flutter strokes (no insects); WHY THE BUTTERFLIES? (y 190, above his head) from frame 0, bounces on "butterflies"',
      draw(lt, d, t) {
        hookScene(t, { fl: 0.6 * blip(t, BU, 0.6) });
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, BU, 0.35)));
      } });
    cue(0.0, 'sparkle', { dur: 0.6, gain: 0.2 }); cue(ST, 'boing', { gain: 0.15 }); cue(BU, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 2 · GUESS "Do they start in your gut, or your brain?" (wider; big A GUT / B BRAIN pills on their words) ──
  {
    const st = at('do', 1), sa = Wx('start', 1) - st, gu = Wx('gut', 1) - st, br = Wx('brain', 1) - st, Le1 = T.lines[1].end;
    const P = { x: 240, y: 860, s: 0.8 };
    add({ id: 'S02', at: st, cam: [540, 1100], zoom: 0.03, note: 'guess (hero on screen at the cut, wider, same backstage): hand on the belly, worried face, flutter strokes (bigger on "start"); big A GUT (stomach icon) pops on "gut", B BRAIN (plain brain icon, not lit) on "brain" (same size/style, right of his head, y 300 / 440); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        K.bfBackstage(t);
        press(P, { lensR: 100, tt: t, fl: 0.8 * blip(lt, sa, 0.6) });
        K.bfRoadCase(30, 1010, 440, 140);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), x0 = 430, iconK = 1 - eio(seg(k, 0, 0.4));
          const L1 = { a: [x0, 300], b: [x0, 440], sc: 1 };
          const sA = pop(lt, gu - 0.03, 0.25), sB = pop(lt, br - 0.03, 0.25);
          K.bfIcon('gut', x0 + K.clAbWidth(TA, PS) + 80, 300, 0.78, sA * iconK); K.bfIcon('brain', x0 + K.clAbWidth(TB, PS) + 80, 440, 0.78, sB * iconK);
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, gu + 0.1, 0.4), hb: blip(lt, br + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + gu, 'pop', { gain: 0.5 }); cue(st + br, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── x-ray torso framing (lines 2, 5) ──
  const TO = { x: 430, y: 690, s: 0.78 };
  const label = (text, x, y, tgt, size, sc) => { if (sc <= 0) return; ctx.save(); ctx.globalAlpha = clamp(sc); line([[x, y], tgt], C.white, 8); ctx.restore(); K.pill(text, x, y, size, C.white, C.ink, sc); };

  // ── 3 · "Inside, blood flow to your stomach and intestines" (x-ray torso, red vessels feed the organs) ──
  {
    const st = at('inside', 2), bl = Wx('blood', 2) - st, fl = Wx('flow', 2) - st, so = Wx('stomach', 2) - st, it = Wx('intestines', 2) - st;
    add({ id: 'S03', at: st, cam: [430, 700], zoom: 0.05, note: 'inside (torso on screen at the cut): x-ray film, a front x-ray torso (spine, ribs, pink bag stomach, coiled intestines in the colon frame); on "blood" red vessel branches grow from the aorta into the organs, cells flowing; STOMACH tag + yellow ring on "stomach"; INTESTINES tag + ring on "intestines"; tracker top left',
      draw(lt, d, t) {
        xfilm();
        ctx.save(); clipB();
        const sc = lerp(1.08, 1, eo(seg(lt, 0, 0.35)));
        const R = K.bfTorso(TO.x, TO.y, TO.s * sc, { t, blood: eo(seg(lt, bl - 0.1, fl + 0.5)), flow: 1, hiS: blip(lt, so, 0.9) * 0.9 + (lt > so + 0.9 ? 0 : 0), hiG: lt > it - 0.03 ? eo(seg(lt, it - 0.03, it + 0.25)) : 0 });
        const sT = toS([R.stomach[0] + 150 * TO.s, R.stomach[1] + 20 * TO.s]), gT = toS([R.gut[0] + 250 * TO.s, R.gut[1]]);
        ctx.restore();
        scr(() => {
          label('STOMACH', 880, 560, sT, 44, pop(lt, so - 0.03, 0.3));
          label('INTESTINES', 870, 900, gT, 38, pop(lt, it - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + bl, 'slide', { dur: 0.7, gain: 0.2 }); cue(st + so, 'pop', { gain: 0.35 }); cue(st + it, 'pop', { gain: 0.35 });
  }

  // ── 4 · "suddenly drops," (the vessels thin and pale, the cells slow; BLOOD FLOW pill + red down arrow) ──
  {
    const st = at('suddenly', 2), dr = Wx('drops', 2) - st;
    add({ id: 'S04', at: st, cam: [430, 800], zoom: 0.1, note: 'drops (torso on screen at the cut, same framing): the red vessels thin out and turn pale, the cells slow to a trickle; BLOOD FLOW pill (right) at the cut, a big red down arrow slams on "drops"; tracker top left',
      draw(lt, d, t) {
        xfilm();
        ctx.save(); clipB();
        K.bfTorso(TO.x, TO.y, TO.s, { t, blood: 1, flow: 1 - eio(seg(lt, 0.05, dr + 0.35)) });
        ctx.restore();
        scr(() => {
          K.pill('BLOOD FLOW', 880, 470, 40, C.white, C.ink, pop(lt, 0.03, 0.25));
          if (lt > dr - 0.05) K.arrow(880, lerp(560, 660, eo(seg(lt, dr - 0.05, dr + 0.25))), 220, Math.PI / 2, clamp((lt - dr + 0.05) * 8));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + dr, 'slam', { gain: 0.4 });
  }

  // ── 5 · "and the gut's constant pulsing pauses." (gut close-up pulsing + monitor wave; both freeze on "pauses") ──
  {
    const st = at('and', 3), gu = Wx("gut's", 3) - st, pu = Wx('pulsing', 3) - st, pa = Wx('pauses', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 620], zoom: 0.05, note: 'gut pauses (gut close-up on screen at the cut): the x-ray intestines big, pulsing; ring on "gut\'s"; a monitor below shows a slow yellow wave (the pulsing, bigger on "pulsing"); on "pauses" the gut stops and the wave flattens, PULSING: PAUSED pill pops on the screen (rewatch detail); tracker top left',
      draw(lt, d, t) {
        xfilm();
        const fr = eio(seg(lt, pa - 0.05, pa + 0.25));
        ctx.save(); clipB();
        K.bfTorso(540, 190, 1.5, { t, blood: 0, flow: 0.15, pulse: 1 + 0.6 * blip(lt, pu, 0.5), pause: fr, hiG: blip(lt, gu, 0.7) });
        ctx.restore();
        scr(() => {
          K.bfGutMonitor(540, 1055, 560, 150, { t: lerp(t, pa, fr), flat: fr, sc: pop(lt, 0.02, 0.25) });
          if (lt > pa) K.pill('PULSING: PAUSED', 540, 1055, 38, C.white, C.ink, pop(lt, pa + 0.05, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + gu, 'pop', { gain: 0.3 }); cue(st + pu, 'bubbles', { dur: 0.6, gain: 0.2 }); cue(st + pa, 'tock', { gain: 0.45 });
  }

  // ── 6 · "Most likely, that's the flutter." (back to the backstage belly lens, close: flutter strokes race on "flutter") ──
  {
    const st = at('most', 3), li = Wx('likely', 3) - st, fl = Wx('flutter', 3) - st;
    add({ id: 'S06', at: st, cam: [640, 1100], zoom: 0.12, note: 'the flutter (hero + lens on screen at the cut): the frame-1 backstage scene, camera pushing in on the belly lens; on "flutter" the cyan strokes in the lens and the ink strokes at his belly race, lens bounces; tracker top left',
      draw(lt, d, t) {
        const f = lt > fl - 0.1 ? 1 : 0.2 * blip(lt, li, 0.5);
        hookScene(t, { fl: f, lensK: 1 + 0.06 * blip(lt, fl, 0.4) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fl, 'sparkle', { dur: 0.7, gain: 0.3 });
  }

  // ── 7 · RELATABLE "Ever felt it before a big speech," (stage: hero behind a lectern, hand on the belly) ──
  {
    const st = at('ever', 4), fe = Wx('felt', 4) - st, bi = Wx('big', 4) - st, sp = Wx('speech', 4) - st;
    const P = { x: 470, y: 690, s: 0.85 };
    add({ id: 'S07', at: st, cam: [540, 1100], zoom: 0.05, note: 'relatable, new place (hero on screen at the cut): a lit stage (spotlights, bulb row), the hero behind a wooden lectern with speech cards + mic, right hand on his belly, worried; flutter strokes on "felt"; spotlights brighten on "big", mic light on "speech"; tracker top left',
      draw(lt, d, t) {
        K.bfStage(t, { beat: eo(seg(lt, bi, bi + 0.3)), floorY: 1150 });
        press(P, { lensR: 100, tt: t, fl: lt > fe - 0.1 ? 0.6 + 0.6 * blip(lt, sp, 0.5) : 0, lensK: 1 + 0.06 * blip(lt, sp, 0.35) });
        K.bfLectern(540, 1150, 0.8, { mic: 0 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fe, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + sp, 'pop', { gain: 0.3 });
  }

  // ── 8 · "or a first day back?" (a front door, the hero beside it, hand on the belly) ──
  {
    const st = at('or', 4), fi = Wx('first', 4) - st, ba = Wx('back', 4) - st;
    const P = { x: 330, y: 1150 - 620 * 0.72, s: 0.72 };
    add({ id: 'S08', at: st, cam: [520, 1100], zoom: 0.05, note: 'relatable 2 (hero + door on screen at the cut): cream wall, a blue front door; the hero stands beside it, right hand on his belly, worried; flutter strokes on "first", a gulp bounce on "back"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1150, W + 600, H); ctx.fillStyle = '#D6CCB8'; ctx.fillRect(-300, 1132, W + 600, 18);
        K.bfDoor(760, 1150, 0.95);
        const bob = 6 * blip(lt, ba, 0.35);
        press({ ...P, y: P.y - bob }, { lensR: 86, tt: t, fl: lt > fi - 0.1 ? 0.8 : 0, legs: true });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fi, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + ba, 'gulp', { gain: 0.3 });
  }

  // ── 9 · RE-HOOK "But your gut didn't hit pause alone." (smash cut into the dark torso, zoom on the paused gut) ──
  {
    const st = at('but', 5), gu = Wx('gut', 5) - st, pa = Wx('pause', 5) - st, al = Wx('alone', 5) - st;
    add({ id: 'S09', at: st, cam: [430, 900], zoom: 0.22, note: 'RE-HOOK, clear change (torso on screen at the cut): smash cut to the x-ray torso, pale still gut, strong push-in on the intestines; ring on "gut"; a white PAUSE badge slams onto the gut on "pause"; on "alone" it shakes and a yellow burst pops; tracker top left',
      draw(lt, d, t) {
        xfilm();
        ctx.save(); clipB();
        const R = K.bfTorso(TO.x, TO.y, TO.s, { t, blood: 1, flow: 0.15, pause: 1, hiG: blip(lt, gu, 0.6) });
        ctx.restore();
        const g = R.gut, sh = blip(lt, al, 0.5) * Math.sin(t * 60) * 8;
        if (lt > al - 0.03) K.burst(g[0], g[1], 2.2 * eo(seg(lt, al - 0.03, al + 0.25)), clamp(1 - seg(lt, al + 0.35, al + 0.7)));
        K.bfPauseBadge(g[0] + sh, g[1], 0.9, pop(lt, pa - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'thud', { gain: 0.3 }); cue(st + pa, 'slam', { gain: 0.4 }); cue(st + al, 'boing', { gain: 0.3 });
  }

  // ── 10 · "Your nerves and adrenaline did." (nerves light up into the gut; adrenal glands squirt adrenaline into the blood) ──
  {
    const st = at('your', 5, 1), ne = Wx('nerves', 5) - st, ad = Wx('adrenaline', 5) - st, di = Wx('did', 5) - st;
    add({ id: 'S10', at: st, cam: [430, 690], zoom: 0.04, note: 'the culprits (torso on screen at the cut): on "nerves" light-cyan nerve lines grow from the spine into the stomach and gut with yellow signal blips + NERVES tag; on "adrenaline" the kidneys pop with yellow adrenal glands on top, squirting yellow adrenaline drops that ride the blood into the gut + ADRENALINE tag (to the gland); bounce on "did"; tracker top left',
      draw(lt, d, t) {
        xfilm();
        ctx.save(); clipB();
        const R = K.bfTorso(TO.x, TO.y, TO.s, { t, blood: 1, flow: 0.15, pause: 1, nerves: eo(seg(lt, ne - 0.05, ne + 0.45)), sig: 1, glands: seg(lt, ad - 0.05, ad + 0.25), adren: seg(lt, ad + 0.1, ad + 1.0) });
        ctx.restore();
        scr(() => {
          const b = 1 + 0.05 * blip(lt, di, 0.35);
          // colour-coded legend (no leaders: they would cross the stomach): light-cyan NERVES = the nerve lines, yellow ADRENALINE = the drops
          const pN = pop(lt, ne - 0.03, 0.3) * b, pA = pop(lt, ad - 0.03, 0.3) * b;
          K.pill('NERVES', 880, 330, 44, '#CFF7FF', C.ink, pN);
          if (pN > 0) { ctx.save(); ctx.globalAlpha = clamp(pN); line([[800, 392], [960, 392]], '#2A8FA8', 16); line([[800, 392], [960, 392]], '#CFF7FF', 7); ctx.restore(); }
          K.pill('ADRENALINE', 870, 820, 40, C.yellow, C.ink, pA);
          if (pA > 0) for (let i = 0; i < 3; i++) K.drop(820 + i * 50, 890, 0.5 * pA, 0, 1, ['#D9A91A', C.yellow]);
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + ne, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ad, 'pop', { gain: 0.4 }); cue(st + ad + 0.1, 'bubbles', { dur: 0.8, gain: 0.2 }); cue(st + di, 'boing', { gain: 0.25 });
  }

  // ── x-ray body (torso + head, one geometry: head centre = torso origin - 1130 s) for lines 6-7 ──
  const XS = 0.78, xBody = (yT, o = {}, h = {}) => {
    const R = K.bfTorso(540, yT, XS, { neckTop: -1000, ...o });
    K.bfXHead(540, yT - 1130 * XS, XS, h);
    return R;
  };

  // ── 11 · "Both take orders from one command center, higher up." (ride up the spinal cord to the neck; unlabelled up arrow) ──
  {
    const st = at('both', 6), bo = Wx('both', 6) - st, or = Wx('orders', 6) - st, co = Wx('command', 6) - st, hi = Wx('higher', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.03, note: 'orders from above (torso on screen at the cut): nerves + adrenaline blip on "both"; on "orders" the spinal cord lights and yellow signals run DOWN it from above while the view rides up the torso; on "command" an unlabelled yellow up arrow pops beside the neck; on "higher up" the view rises to the neck + chin (the brain stays off the top of the frame) and the arrow bounces up; tracker top left',
      draw(lt, d, t) {
        xfilm();
        const yT = 420 + 150 * eio(seg(lt, or - 0.1, co + 0.3)) + 110 * eio(seg(lt, hi - 0.1, hi + 0.4));
        ctx.save(); clipB();
        xBody(yT, { t, blood: 1, flow: 0.15, pause: 1, nerves: 1, sig: 1 + blip(lt, bo, 0.4), glands: 1, adren: 1, cord: eo(seg(lt, or - 0.05, or + 0.3)) }, { bell: 0, t });
        ctx.restore();
        const ak = pop(lt, co - 0.03, 0.3), ay = 330 - 40 * blip(lt, hi + 0.1, 0.45) - 30 * eio(seg(lt, hi, hi + 0.4));
        if (ak > 0) { ctx.save(); ctx.translate(880, ay); ctx.scale(ak, ak); K.flowArrow(0, 0, 230, -Math.PI / 2, 1, C.yellow, 40, C.ink); ctx.restore(); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + or, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + co, 'pop', { gain: 0.4 }); cue(st + hi, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + hi + 0.1, 'boing', { gain: 0.25 });
  }

  // ── 12 · ANSWER "Brain. Its alarm center" (tilt up: the x-ray head + brain; tracker grows, B check on "Brain", A grey X; alarm bell) ──
  const BR = Wx('brain', 7), CMT0 = BR + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 1100];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  const RV = { x0: () => (W - wMax() - 90) / 2, a: 150, b: 290 };
  {
    const st = at('brain', 7), br = BR - st, al = Wx('alarm', 7) - st, HY = 680;
    add({ id: 'S12', at: st, cam: [540, 680], zoom: 0.03, note: 'ANSWER (past 70%; head on screen at the cut): tilt up to the x-ray head (cyan head outline with ears + jaw, the pink brain inside, neck + shoulders below, spinal cord still lit); the tracker grows into the big pills (A GUT y 150, B BRAIN y 290); B gets the green check on "Brain", A a grey X + dims; on "alarm" a red alarm bell pops deep in the brain and rings (yellow glow); silent COMMENT A OR B (48 px, 1.5 s, y 1100) from 0.15 s after "Brain"',
      draw(lt, d, t) {
        xfilm();
        ctx.save(); clipB();
        ctx.translate(540, 390); ctx.scale(0.74, 0.74); ctx.translate(-540, -390);
        xBody(HY + 1130 * XS, { t, blood: 1, flow: 0.15, pause: 1, nerves: 1, sig: 1, cord: 1 }, { bell: pop(lt, al - 0.03, 0.3), ring: lt > al ? 0.6 + 0.4 * Math.sin(t * 8) : 0, t });
        ctx.restore();
        scr(() => {
          const x0 = RV.x0();
          const g = pop(lt, 0.0, 0.25); AB({ a: [x0, RV.a], b: [x0, RV.b], sc: 1 }, { sa: g, sb: g, check: pop(lt, br, 0.3), hb: blip(lt, br, 0.45), dimA: eo(seg(lt, br + 0.15, br + 0.4)), wrong: pop(lt, br + 0.15, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + br, 'slam', { gain: 0.45 }); cue(st + br + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 }); cue(st + al, 'alarm', { dur: 0.8, gain: 0.2 });
  }

  // ── 13 · "can treat excitement like danger." (brain lens with the alarm bell; a party popper and a danger sign both ring it) ──
  {
    const st = at('can', 7), tr = Wx('treat', 7) - st, ex = Wx('excitement', 7) - st, li = Wx('like', 7) - st, da = Wx('danger', 7) - st;
    const LB = [540, 420, 215];
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.04, note: 'same alarm (brain lens on screen at the cut): cream background, an x-ray brain lens (top) with the red alarm bell; on "excitement" a party popper pops confetti (left) + EXCITEMENT pill, an arrow shoots up to the lens and the bell rings; on "danger" a red warning sign (right) + DANGER pill, arrow, bell rings again; COMMENT A OR B finishes (gone before the pills); small tracker with the check top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        const rg = Math.max(blip(lt, ex + 0.2, 0.7), blip(lt, da + 0.2, 0.7), 0.3 * blip(lt, tr, 0.4));
        K.jsBrainLens(LB[0], LB[1], LB[2], { ring: rg, bell: 1, t, sc: 1 });
        const pE = pop(lt, ex - 0.03, 0.3), pD = pop(lt, da - 0.03, 0.3);
        K.bfPopper(230, 900, 0.9, { pop: seg(lt, ex, ex + 0.5), t, sc: pE, rot: 0.75 });
        if (pD > 0) K.warning(830, 880, 0.62 * pD);
        const aE = seg(lt, ex + 0.05, ex + 0.3), aD = seg(lt, da + 0.05, da + 0.3);
        if (aE > 0) K.flowArrow(345, 705, 150 * aE, -0.95, 1, C.yellow, 24, C.ink);
        if (aD > 0) K.flowArrow(735, 705, 150 * aD, -Math.PI + 0.95, 1, C.yellow, 24, C.ink);
        scr(() => {
          K.pill('EXCITEMENT', 250, 1090, 40, C.ink, C.white, pE);
          K.pill('DANGER', 830, 1090, 40, C.red, C.white, pD);
          tracker({ check: 1, wrong: 1, dimA: 1 });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + ex, 'pop', { gain: 0.4 }); cue(st + ex + 0.2, 'alarm', { dur: 0.5, gain: 0.2 }); cue(st + da, 'slam', { gain: 0.35 }); cue(st + da + 0.2, 'alarm', { dur: 0.5, gain: 0.2 });
  }

  // ── 14 · "Stress hurting daily life? Talk to a doctor." (calm hero backstage; plain pills; + FOLLOW) ──
  {
    const st = at('stress', 8), da = Wx('daily', 8) - st, ta = Wx('talk', 8) - st, dc = Wx('doctor', 8) - st;
    const P = { x: 240, y: 860, s: 0.8 };
    add({ id: 'S14', at: st, cam: [540, 1100], zoom: 0.03, note: 'calm check (hero + first pill on screen at the cut): backstage, the hero calm (soft smile, arms down) behind the road case; plain pills right: STRESS HURTING (at the cut), DAILY LIFE? on "daily", TALK TO A DOCTOR (yellow) on "talk", bounce on "doctor"; + FOLLOW pops top left on "doctor"; no medical imagery',
      draw(lt, d, t) {
        K.bfBackstage(t);
        K.man({ ...P, noLegs: true, eyes: 'n', mouth: 'smile', brow: 0.3 });
        K.bfRoadCase(30, 1010, 440, 140);
        scr(() => {
          K.pill('STRESS HURTING', 720, 330, 44, C.ink, C.white, pop(lt, 0.03, 0.25));
          K.pill('DAILY LIFE?', 720, 450, 44, C.ink, C.white, pop(lt, da - 0.03, 0.3));
          K.pill('TALK TO A DOCTOR', 720, 600, 44, C.yellow, C.ink, pop(lt, ta - 0.04, 0.3) * (1 + 0.05 * blip(lt, dc, 0.35)));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + da, 'pop', { gain: 0.3 }); cue(st + ta, 'pop', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 });
  }

  // ── 15 · TEASE "Next Body File: cold fingers that go white," (snowy street, a cold hand; fingertips go pale white) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, co = Wx('cold', 9) - st, fi = Wx('fingers', 9) - st, wh = Wx('white', 9) - st;
    add({ id: 'S15', at: st, cam: [560, 1100], zoom: 0.05, note: 'tease (cut on "Next"; hand on screen at the cut): snowy street, a big cold hand in an orange coat sleeve (arm from the left edge, palm up-right); NEXT pill + finger badge pop at lt 0.05, BODY FILES on "Body"; hand shivers on "cold", bounce on "fingers"; the fingertips turn pale white on "white" (badge tips are white); + FOLLOW stays',
      draw(lt, d, t) {
        K.caStreet(t, { ground: 1150, lamp: false });
        K.rnSnow(t, { n: 26, gust: -150, y1: 1120, skip: [[40, 30, 420, 190], [640, 40, 1040, 220]] });
        const b = 1 + 0.04 * blip(lt, fi, 0.35);
        K.bfColdHand(610, 600, 0.82 * b, { rot: 1.08, t, shiver: lt > co ? 1 : 0, white: eio(seg(lt, wh - 0.05, wh + 0.3)), red: eio(seg(t, RED - 0.05, RED + 0.25)) });
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3), red: eio(seg(t, RED - 0.05, RED + 0.25)) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + co, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + wh, 'pop', { gain: 0.35 });
  }

  // ── 16 · LOOP "then red." → the frame-1 backstage: hand to the belly, lens pops = frame 1 + end card (badge tips go red) ──
  {
    const st = RED + 0.5, HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 backstage on clock t - T_LAST (punch cancelled, zoom 0): the hero\'s hand rises to his belly, worried face, the flutter strokes and the belly lens pop: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + finger badge (top right) whose fingertips flush red on "red"; no end question',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t, { red: eio(seg(t, RED - 0.05, RED + 0.3)) }));
      } });
    cue(st, 'whoosh'); cue(RED, 'pop', { gain: 0.3 }); cue(T_LAST - 0.6, 'sparkle', { dur: 0.5, gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
