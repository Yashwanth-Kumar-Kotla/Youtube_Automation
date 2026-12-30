// WHY DOES SODA STING YOUR NOSE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): tiled wall, SIDE VIEW close-up of the hero mid-gulp from the brandless pink can (held by
// his hand on a visible arm), head tipped back, eyes squeezed and watering, nose scrunched, fizz bubbles at the rim, yellow sting
// ticks at the nose tip, and a round cyan x-ray window on the cheek: tiny gas molecules run from the mouth up into the nasal
// airway and a sting spark flashes there. "WHY DOES IT STING?" (owner 2026-12-25, meta onscreen_hook) two-line pill at the top
// from frame 0, above his head. The hook scene runs on its own clock tl (0 = frame 1): the can rises from below (-1.6..-1.0),
// head tips back, fizz, the window pops (-0.6..-0.3), wince + tears + sting (-0.4..-0.1); tl >= 0 holds the sting.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus the
// end card (BODY FILES + FOLLOW top left, NEXT + toilet badge top right). TEST 14 arm B: no end question. No MYTH stamp, no share.
// A/B: big stacked "A POPPING BUBBLES" / "B GAS YOU CAN'T SEE" pop on "bubbles" / "gas" in line 1 (same style, bubble / molecule
// icons in the same disc), shrink into a small top-left tracker (lines 2-6, unchanged), grow back in line 7: B gets the check on
// the second "Gas", A a grey X + dims. Silent COMMENT A OR B pill (48 px, 1.5 s) 0.1 s after that "Gas".
// Rewatch: the can's inside (line 2) and the pressure-chamber glass (line 8) show only the mini gas molecules of pill B, no
// bubbles; a tiny horseradish root lies on the table in the laugh scene (line 4).
// words.json fixes (zero-length Whisper words, set from the waveform energy): L2 "Soda" 5.42-5.42 → 5.15-5.44 and "carries"
// 5.42 → 5.46; L7 second "Gas" 25.72-25.74 → 25.52-25.76; L8 "Zero" 26.86-26.86 → 26.54-26.86.
// Caps re-chunked: L9 "GO *NUMB WHEN | YOU *SCROLL ON | THE *TOILET." (so the loop cut sits on a chunk start).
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
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const bg = (col) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('same', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.sdLooBadge(EC.badge[0], EC.badge[1], 0.62, badge);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 54, TA = 'POPPING BUBBLES', TB = "GAS YOU CAN'T SEE";
  const wMax = () => Math.max(K.clAbWidth(TA, PS), K.clAbWidth(TB, PS));
  const LAY = (yA, yB, extra) => { const x0 = (W - (wMax() + extra)) / 2; return { a: [x0, yA], b: [x0, yB], sc: 1, x0 }; };
  const TRACK = { a: [40, 76], b: [40, 146], sc: 0.55 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: (o.wrong || 0) > 0.08 ? o.wrong : 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK);
  const ABswap = (k, L1, o = {}) => {   // k 0 = big pills (layout L1), 1 = tracker
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, { sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [[['WHY', 0], ['DOES', 0]], [['IT', 0], ['STING?', 1]]], QY = 192, QS = 92;
  const HK = { x: 405, y: 1064, s: 2.6 };
  const hookScene = (tl, ex = {}) => {
    K.sdTileWall();
    const on = (a, b) => (tl >= 0 ? 1 : seg(tl, a, b));
    const lift = on(-1.6, -1.0), tilt = lerp(0.05, -0.45, eio(on(-1.5, -0.9)));
    const wince = tl >= 0 || tl > -0.35, kick = ex.kick || 0;
    return K.sdDrinker({ x: HK.x, y: HK.y, s: HK.s, tilt, lift, low: [175, 40], t: tl,
      eyes: wince ? 'wince' : 'n', pinch: wince ? 1 : 0, mouth: 'flat', brow: 0,
      water: on(-0.4, -0.1), scrunch: on(-0.35, -0.15), up: on(-0.8, -0.5),
      spark: on(-0.3, -0.1) * (1 + 0.4 * kick), fizz: on(-1.0, -0.7), sting: on(-0.3, -0.1) * (1 + 0.3 * kick) });
  };

  // ── 1 · HOOK "Why does soda sting your nose?" ──
  {
    const SO = Wx('soda', 0), ST = Wx('sting', 0), NO = Wx('nose?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the sting, big: side-view close-up, the hero mid-gulp from the pink can (hand + arm), head tipped back, eyes squeezed + watering, nose scrunched, fizz at the rim, yellow sting ticks at the nose tip; cyan x-ray window on the cheek: gas molecules running from the mouth up into the nasal airway + sting spark; WHY DOES / IT STING? pill (y 192) from frame 0, bounces on "sting"; sting kicks on "sting" and "nose"',
      draw(lt, d, t) {
        hookScene(t, { kick: blip(t, ST, 0.4) + blip(t, NO, 0.4) });
        scr(() => K.sdQ2(HQ, 540, QY, QS, 1 + 0.05 * blip(t, ST, 0.35)));
      } });
    cue(0.0, 'bubbles', { dur: 1.6, gain: 0.25 }); cue(0.05, 'gulp', { gain: 0.3 }); cue(ST, 'pop', { gain: 0.3 }); cue(NO, 'sizzle', { dur: 0.4, gain: 0.2 });
  }

  // ── 2 · GUESS "That sting: popping bubbles, or the gas you can't see?" ──
  const GH = { x: 330, y: 1130, s: 2.25 };
  {
    const st = at('that', 1), bu = Wx('bubbles,', 1) - st, ga = Wx('gas', 1) - st, see = Wx('see?', 1) - st, Le1 = T.lines[1].end;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.03, note: 'guess (hero on screen at the cut): side view, he lowers the can from his lips, still wincing, eyes watering, sting ticks fading at the nose; big stacked A POPPING BUBBLES pops on "bubbles", B GAS YOU CAN\'T SEE on "gas" (same size/style, bubble / molecule icon in the same disc right of each, y 200 / 330); at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        K.sdTileWall();
        const R = K.sdDrinker({ x: GH.x, y: GH.y, s: GH.s, tilt: lerp(-0.1, 0.04, eio(seg(lt, 0, 0.5))), lift: 1 - seg(lt, 0, 0.45), low: [175, -60], t,
          eyes: lt < 1.4 ? 'wince' : 'n', pinch: lt < 1.4 ? 1 : 0.3, mouth: 'sad', brow: lt < 1.4 ? 0 : 0.5, water: 1, scrunch: 1 - seg(lt, 1.2, 1.6),
          sting: 1 - seg(lt, 0.8, 1.4) });
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), L1 = LAY(200, 330, 200), iconK = 1 - eio(seg(k, 0, 0.4)), ix = L1.x0 + wMax() + 110;
          const sA = pop(lt, bu - 0.03, 0.25), sB = pop(lt, ga - 0.03, 0.25);
          K.sdIcon('bub', ix, 200, 0.62, sA * iconK, { t }); K.sdIcon('gas', ix, 330, 0.62, sB * iconK, { t });
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, bu + 0.1, 0.4), hb: blip(lt, ga + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + bu, 'pop', { gain: 0.5 }); cue(st + ga, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 3 · "Soda carries carbon dioxide," (cutaway can: pale soda, mini gas molecules appear, CO2 tag) ──
  const CAN = [540, 720, 1.12];
  {
    const st = at('soda', 2), ca = Wx('carbon', 2) - st, di = Wx('dioxide,', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 720], zoom: 0.06, note: 'inside the can (can on screen at the cut): the pink can (no brand) with its front cut open: pale soda, NO bubbles; on "carbon" mini gas molecules appear floating dissolved in it (the pill-B look: rewatch detail); a CO2 tag points at one on "dioxide"; tracker top left',
      draw(lt, d, t) {
        bg(C.sky);
        const P = K.sdCanCut(CAN[0], CAN[1], CAN[2], { t, mol: seg(lt, ca - 0.03, ca + 0.6), sc: lerp(0.85, 1, eo(seg(lt, 0, 0.25))) });
        const m = P[3];
        if (lt > di - 0.03) { const k = pop(lt, di - 0.03, 0.3); ctx.save(); ctx.globalAlpha = clamp(k); line([[860, 420], [m[0] + 30, m[1] - 10]], C.ink, 8); ctx.restore(); K.pill('CO2', 860, 420, 60, C.ink, C.white, k); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ca, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + di, 'pop', { gain: 0.4 });
  }

  // ── 4 · "dissolved into the drink." (magnifier on the soda: molecules slip in between the water, no bubbles) ──
  {
    const st = at('dissolved', 2), dr = Wx('drink.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 760], zoom: 0.08, note: 'dissolved (can + lens on screen at the cut): a big magnifier lens over the can\'s soda: tiny water molecules jiggle, the mini gas molecules drift in from the top and settle in the gaps (no bubbles anywhere); lens bounces on "drink"; tracker top left',
      draw(lt, d, t) {
        bg(C.sky);
        K.sdCanCut(CAN[0], CAN[1], CAN[2], { t, mol: 1 });
        K.sdLiquidLens(540, 770, 320, { k: seg(lt, 0.05, dr + 0.1), t, sc: lerp(0.6, 1, eob(seg(lt, 0, 0.3))) * (1 + 0.04 * blip(lt, dr, 0.35)) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + dr, 'plop', { gain: 0.35 });
  }

  // ── x-ray PROFILE scene (lines 3 + 5): the nose cavity, gas rising from the throat, pain sensors on the cavity roof ──
  const XP = { x: 470, y: 690, s: 1 };
  const SENS = [[236, 60], [178, 16], [118, -6], [62, 4]];
  const sensPt = (i) => [XP.x + SENS[i][0] * XP.s, XP.y + SENS[i][1] * XP.s];
  const profScene = (t, { gas = 1, lit = 0, gasU0 = 1 } = {}) => {
    K.xray(t);
    K.rnNoseXray(XP.x, XP.y, XP.s, { fins: 0, t });
    if (gas > 0) for (let k = 0; k < 8; k++) {
      const u = (t * 0.32 + k / 8) % 1, cu = lerp(gasU0, 0.12, u), p = K.rnCavAt(XP.x, XP.y, XP.s, cu);
      K.sdMol(p[0] + Math.sin(t * 3 + k) * 6, p[1], 1.05, gas * Math.min(1, u * 6, (1 - u) * 5), k + t);
    }
    SENS.forEach((_, i) => { const [sx, sy] = sensPt(i), l = clamp(lit * 1.4 - i * 0.12);
      if (l > 0) { ctx.save(); ctx.globalAlpha = 0.45 * l; circle(sx, sy, 26 + 6 * Math.sin(t * 14 + i), C.yellow); ctx.restore(); }
      circle(sx, sy, 17, C.ink); circle(sx, sy, 12, l > 0.3 ? C.yellow : C.cyan); });
  };

  // ── 5 · "In your nose, it trips the same pain sensors" ──
  {
    const st = at('in', 3), tr = Wx('trips', 3) - st, pa = Wx('pain', 3) - st, se = Wx('same', 3) - st;
    add({ id: 'S05', at: st, cam: [600, 640], zoom: 0.06, note: 'the nose (x-ray profile on screen at the cut): cyan head outline, pink nasal cavity; mini gas molecules rise from the throat up into the cavity; on "trips" the four sensor dots on the cavity roof flash yellow one after another; PAIN SENSORS pill pops just above the sensors on "pain"; tracker top left',
      draw(lt, d, t) {
        profScene(t, { lit: seg(lt, tr - 0.03, tr + 0.4) + 0.3 * blip(lt, se, 0.35) });
        const k = pop(lt, pa - 0.03, 0.3);
        if (k > 0) K.pill('PAIN SENSORS', 560, 596, 50, C.ink, C.white, k);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + tr, 'sizzle', { dur: 0.4, gain: 0.25 }); cue(st + pa, 'pop', { gain: 0.4 });
  }

  // ── 6 · "as horseradish, just milder." (one sensor: horseradish zaps it hard, the soda zaps the same sensor softer) ──
  {
    const st = at('as', 3), ho = Wx('horseradish,', 3) - st, ju = Wx('just', 3) - st, mi = Wx('milder.', 3) - st;
    const SP = [540, 800];
    add({ id: 'S06', at: st, cam: [540, 720], zoom: 0.04, note: 'tease payoff (sensor + horseradish on screen at the cut): one pain sensor (nerve ending) in the middle; a horseradish root left zaps it with a BIG yellow bolt on "horseradish" (big halo); the pink can pops right on "just" and zaps the SAME sensor with a thinner bolt on "milder" (smaller halo), the horseradish dims; tracker top left',
      draw(lt, d, t) {
        bg(C.bg);
        const hrK = lt > ju ? lerp(1, 0.45, seg(lt, ju, ju + 0.3)) : 1;
        ctx.save(); ctx.globalAlpha = hrK; K.sdHorseradish(250, 690, 1.25, -0.2, lerp(0.8, 1, eob(seg(lt, 0, 0.3))) * (1 + 0.06 * blip(lt, ho, 0.35))); ctx.restore();
        K.nkCan(870, 640, 1.2, { t, fizz: 0.6, sc: pop(lt, ju - 0.03, 0.3) });
        const big = lt > ho - 0.02 && lt < ju ? 1 : (lt >= ju ? 1 - seg(lt, ju, ju + 0.2) : 0), small = lt > mi - 0.02 ? 1 : 0;
        if (big > 0) K.sdZap(320, 600, SP[0] - 50, SP[1] - 30, 28, big, t);
        if (small > 0) K.sdZap(750, 620, SP[0] + 50, SP[1] - 30, 10, small, t);
        K.sdSensor(SP[0], SP[1], 1.6, { lit: big > 0.5 ? 1 : (small ? 0.35 : 0), t });
      scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ho, 'slam', { gain: 0.4 }); cue(st + ju, 'pop', { gain: 0.35 }); cue(st + mi, 'sizzle', { dur: 0.3, gain: 0.2 });
  }

  // ── 7 · RELATABLE "Ever had soda fizz up your nose mid-laugh?" (side view at a table: laughing, the fizz snorts out of his nose) ──
  {
    const st = at('ever', 4), fz = Wx('fizz', 4) - st, no = Wx('nose', 4) - st, ml = Wx('mid-laugh?', 4) - st;
    const LX = 330, LY = 1010, LS = 1.6;
    add({ id: 'S08', at: st, cam: [540, 800], zoom: 0.04, note: 'relatable (hero on screen at the cut): room, side view, the hero at a table laughing (head back, eyes shut, smile, shaking, HA HA) with the pink can held low in his hand; on "fizz" a spray of fizz bubbles + drops snorts out of his nose to the right, eyes squeeze, tears, his nose flushes red; a tiny horseradish root lies on the table (rewatch); tracker top left',
      draw(lt, d, t) {
        K.room();
        const laugh = lt < fz, shake = laugh ? 5 * Math.sin(t * 34) : 0;
        const R = K.sdDrinker({ x: LX, y: LY + shake, s: LS, tilt: laugh ? -0.22 : lerp(-0.22, 0.05, eio(seg(lt, fz, fz + 0.3))), lift: 0, low: [200, 30], t,
          eyes: laugh ? 'closed' : 'wince', pinch: laugh ? 0 : 1, mouth: laugh ? 'smile' : 'o', brow: laugh ? 0.5 : 0,
          water: laugh ? 0 : seg(lt, fz, fz + 0.3), spark: laugh ? 0 : seg(lt, no - 0.05, no + 0.15) });
        if (lt > fz - 0.03) {
          const k = seg(lt, fz - 0.03, fz + 0.15), n0 = R.nostril;
          for (let i = 0; i < 14; i++) { const u = ((lt - fz) * 1.2 + i / 14) % 1; if (lt - fz < u / 1.2) continue;
            const an = 0.05 + 0.5 * ((i * 0.37) % 1);
            K.sdBub(n0[0] + Math.cos(an) * (20 + 330 * u), n0[1] + Math.sin(an) * (20 + 200 * u) + 60 * u * u, (12 + (i % 3) * 6) * (1 - 0.3 * u), k * Math.min(1, (1 - u) * 3)); }
          K.drop(n0[0] + 120 + 60 * seg(lt, fz, fz + 0.8), n0[1] + 60 + 80 * seg(lt, fz, fz + 0.8), 0.42, 0.5, k);
        }
        // table + tiny horseradish (rewatch)
        ctx.fillStyle = '#A85E3A'; ctx.fillRect(-300, 1124, W + 600, 1200); ctx.fillStyle = C.pot; ctx.fillRect(-300, 1110, W + 600, 40);
        K.sdHorseradish(880, 1096, 0.32, 1.45);
        if (laugh) { const k = pop(lt, 0.04, 0.3); bigText('HA HA', 800, 520 + 6 * Math.sin(t * 20), 110, C.yellow, 0.12, k); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.3 }); cue(st + fz, 'bubbles', { dur: 0.8, gain: 0.35 }); cue(st + no, 'sizzle', { dur: 0.35, gain: 0.25 }); cue(st + ml, 'boing', { gain: 0.25 });
  }

  // ── 8 · RE-HOOK "But here's the twist:" (back in the x-ray nose, the camera dives at one sensor; a lens shows a nerve cell) ──
  {
    const st = at('but', 5), tw = Wx('twist:', 5) - st, sp = sensPt(1);
    add({ id: 'S09', at: st, cam: [sp[0], sp[1]], zoom: 0.4, note: 'RE-HOOK, clear change (hard cut back to the x-ray nose, on screen at the cut): the camera dives hard at one lit pain sensor; on "twist" a round lens pops out of the sensor showing one nerve cell (pink, dendrites, axon); tracker top left (screen coords)',
      draw(lt, d, t) {
        profScene(t, { lit: 1 });
        const k = pop(lt, tw - 0.05, 0.3);
        if (k > 0) K.lens(sp[0] + 40, sp[1] - 120, 150, k, () => { K.sdNeuron(-40, 0, 70, { t }); }, C.xnavy);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + tw, 'slam', { gain: 0.4 });
  }

  // ── 9 · "the gas can seep into those nerve cells, turning them acidic." (big nerve cell: gas slips in, it turns acid, door opens) ──
  {
    const st = at('the', 5, 1), se = Wx('seep', 5) - st, ne = Wx('nerve', 5) - st, tu = Wx('turning', 5) - st, ac = Wx('acidic.', 5) - st;
    const NX = 450, NY = 770, NR = 200;
    const GAS = [[-1.1, 0], [-0.4, 0.08], [0.5, 0.16], [1.3, 0.24], [2.2, 0.3], [-2.0, 0.36], [3.0, 0.42]];
    add({ id: 'S10', at: st, cam: [470, 760], zoom: 0.05, note: 'inside: one big nerve cell (pink body, nucleus, dendrites, long axon right) on the x-ray navy; mini gas molecules float round it from the cut and slip through its wall on "seep"; NERVE CELL tag on "nerve"; from "turning" the inside tints to acid orange; on "acidic" a channel door in the wall swings open (yellow glow) and a yellow spark races down the axon; tracker top left',
      draw(lt, d, t) {
        bg(C.xnavy);
        const acid = eio(seg(lt, tu - 0.1, ac + 0.25)), door = eob(seg(lt, ac, ac + 0.3));
        const spk = lt > ac + 0.1 ? ((lt - ac - 0.1) * 1.4) % 1.25 : -1;
        const N = K.sdNeuron(NX, NY, NR, { acid, door, spark: spk, t });
        GAS.forEach(([an, dl], i) => {
          const u = eio(seg(lt, se - 0.05 + dl, se + 0.45 + dl)), r0 = NR + 170 + 30 * Math.sin(i * 2), r1 = NR * (0.35 + 0.1 * (i % 3));
          const r = lerp(r0, r1, u), a2 = an + 0.25 * Math.sin(t * 0.8 + i);
          K.sdMol(NX + Math.cos(a2) * r, NY + Math.sin(a2) * r, 1.4, 1, t * 0.7 + i);
        });
        const k = pop(lt, ne - 0.03, 0.3);
        if (k > 0) { ctx.save(); ctx.globalAlpha = clamp(k); line([[760, 470], [NX + 60, NY - 180]], C.white, 7); ctx.restore(); K.pill('NERVE CELL', 760, 470, 56, C.ink, C.white, k); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + se, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + ne, 'pop', { gain: 0.35 }); cue(st + tu, 'sizzle', { dur: 0.7, gain: 0.25 }); cue(st + ac, 'slam', { gain: 0.35 }); cue(st + ac + 0.1, 'zip', { gain: 0.25 });
  }

  // ── x-ray BODY scene (line 6): front hero in x-ray, a balloon stomach with a valve, gas molecules ──
  const BM = { x: 540, y: 930, s: 1.25 }, SB = { x: 565, y: 942, s: 1.1 };
  const mouthPt = [BM.x, BM.y - 220 * BM.s];   // the tube's visible top (just under the chin)
  const inBag = (B, i, t) => B.at(0.12 + ((i * 0.618) % 1) * 0.8, ((i * 0.37) % 1) * 2 - 1 + 0.15 * Math.sin(t * 2 + i));
  const bodyScene = (t, o) => {
    K.xray(t);
    K.man({ x: BM.x, y: BM.y, s: BM.s, xray: true, eyes: o.eyes || 'n', mouth: o.mouth || 'flat', brow: o.brow || 0 });
    const k = SB.s * (1 + 0.16 * clamp(o.inflate)), top = SB.y - 110 * k;
    return K.sdStomachB(SB.x, SB.y, SB.s, { inflate: o.inflate, valve: o.valve || 0, t, tube: (top - (BM.y - 214 * BM.s)) / SB.s });
  };
  const TUBE = (u) => { const jx = SB.x - 30 * SB.s, top = [jx, BM.y - 214 * BM.s]; return [lerp(mouthPt[0], jx, clamp(u * 2)), u < 0.5 ? lerp(mouthPt[1], top[1], u * 2) : lerp(top[1], SB.y - 100 * SB.s, (u - 0.5) * 2)]; };

  // ── 10 · "The leftover gas builds up in your stomach," ──
  {
    const st = at('the', 6), lg = Wx('leftover', 6) - st, bu = Wx('builds', 6) - st, sto = Wx('stomach,', 6) - st;
    add({ id: 'S11', at: st, cam: [570, 900], zoom: 0.1, note: 'the burp half (x-ray hero on screen at the cut): front view, whole body x-ray, head normal; mini gas molecules slide down the food tube into the stomach from "leftover"; on "builds" the stomach inflates like a balloon as they pile up; it bounces on "stomach"; tracker top left',
      draw(lt, d, t) {
        const infl = eio(seg(lt, bu - 0.05, sto + 0.2)) * (1 + 0.06 * blip(lt, sto, 0.35));
        const B = bodyScene(t, { inflate: infl });
        const nIn = Math.round(lerp(3, 14, seg(lt, lg, sto + 0.1)));
        for (let i = 0; i < nIn; i++) { const p = inBag(B, i, t); K.sdMol(p[0], p[1], 1.0, 1, t * 0.6 + i); }
        for (let k = 0; k < 3; k++) { const u = ((lt - lg) * 0.9 + k / 3) % 1; if (lt < lg) break; const p = TUBE(lerp(0.2, 1, u)); K.sdMol(p[0], p[1], 1.0, Math.min(1, u * 5, (1 - u) * 5), 1.57); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + lg, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + bu, 'bubbles', { dur: 0.9, gain: 0.25 }); cue(st + sto, 'boing', { gain: 0.3 });
  }

  // ── 11 · "then escapes: burp." (valve opens, gas runs up and out: BURP!) ──
  {
    const st = at('then', 6), es = Wx('escapes:', 6) - st, bp = Wx('burp.', 6) - st;
    add({ id: 'S12', at: st, cam: [600, 700], zoom: 0.04, note: 'burp (same x-ray hero, wider; on screen at the cut): on "escapes" the valve at the top of the stomach opens and the gas molecules race up the food tube to his mouth while the stomach shrinks; on "burp" his mouth opens and a BURP! speech bubble pops top right (tail ends just off his cheek); tracker top left',
      draw(lt, d, t) {
        const out = eio(seg(lt, es, bp + 0.1));
        const B = bodyScene(t, { inflate: 1 - 0.7 * out, valve: eob(seg(lt, es - 0.05, es + 0.25)), mouth: lt > bp - 0.05 ? 'o' : 'flat', eyes: lt > bp - 0.05 ? 'wide' : 'n', brow: lt > bp ? 0.6 : 0 });
        const nIn = Math.round(lerp(14, 4, out));
        for (let i = 0; i < nIn; i++) { const p = inBag(B, i, t); K.sdMol(p[0], p[1], 1.0, 1, t * 0.6 + i); }
        if (lt > es) for (let k = 0; k < 5; k++) { const u = ((lt - es) * 1.6 + k / 5) % 1; if (lt > bp + 0.4) break; const p = TUBE(1 - u); K.sdMol(p[0], p[1], 1.0, Math.min(1, u * 5, (1 - u) * 5), 1.57); }
        const bk = pop(lt, bp - 0.03, 0.3);
        if (bk > 0) { K.bubble(850, 400, 330, 170, 690, 560, bk); bigText('BURP!', 850, 400, 92 * bk, C.yellow, -0.06); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + es, 'zip', { gain: 0.3 }); cue(st + bp, 'boing', { gain: 0.45 });
  }

  // ── 12 · ANSWER "Bubbles or gas? Gas wins." ──
  const CMT0 = Wx('gas', 7, 1) + 0.1, CMT1 = CMT0 + 1.5, CMT = [540, 412];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  {
    const st = at('bubbles', 7), bu = Wx('bubbles', 7) - st, g1 = Wx('gas?', 7) - st, g2 = Wx('gas', 7, 1) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.03, note: 'ANSWER (past 70%; icons on screen at the cut): big bubble-cluster icon left vs gas-molecule icon right with VS; the tracker grows back into the big stacked pills (y 175 / 300); bubbles icon bounces on "Bubbles", gas icon on "gas?"; on the second "Gas" B gets the green check + yellow glow and the gas icon a yellow ring, A a grey X + dims and the bubbles icon greys; silent COMMENT A OR B (48 px, 1.5 s) from 0.1 s after that "Gas"',
      draw(lt, d, t) {
        bg(C.bg);
        const win = lt > g2 - 0.02;
        K.sdIcon('bub', 280, 760, 1.45 * (1 + 0.08 * blip(lt, bu, 0.35)), lerp(0.7, 1, eob(seg(lt, 0, 0.25))), { t, dim: win ? eo(seg(lt, g2, g2 + 0.25)) : 0 });
        K.sdIcon('gas', 800, 760, 1.45 * (1 + 0.08 * blip(lt, g1, 0.35) + 0.1 * blip(lt, g2, 0.4)), lerp(0.7, 1, eob(seg(lt, 0, 0.25))), { t });
        bigText('VS', 540, 760, 92, C.white, 0, lerp(0.7, 1, eob(seg(lt, 0, 0.25))));
        if (win) K.hiRing(800, 760, 158, 158, eo(seg(lt, g2, g2 + 0.2)));
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.35), LAY(175, 300, 120), { check: pop(lt, g2, 0.3), hb: blip(lt, g2, 0.45), dimA: win ? eo(seg(lt, g2, g2 + 0.25)) : 0, wrong: pop(lt, g2 + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + bu, 'boing', { gain: 0.25 }); cue(st + g1, 'boing', { gain: 0.25 }); cue(st + g2, 'slam', { gain: 0.45 }); cue(st + g2 + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 13 · "Zero bubbles, in a pressure chamber? Same bite." (lab pressure chamber, a tasting test: no bubbles, same bite) ──
  {
    const st = at('zero', 8), ze = Wx('zero', 8) - st, pr = Wx('pressure', 8) - st, ch = Wx('chamber?', 8) - st, sa = Wx('same', 8) - st, bi = Wx('bite.', 8) - st;
    const CX = 560, CY = 780, CS = 0.8;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.04, note: 'the test (chamber on screen at the cut): a steel pressure chamber (dial gauge, no digits) on a lab floor; through the porthole the hero sips a glass of soda that has NO bubbles (only the mini gas molecules, as in the can); a bubble icon with a red X pops left on "Zero"; the dial needle swings up on "pressure"; on "Same" a SAME BITE pill pops at the top and on "bite" yellow sting ticks flash at his mouth (a mouth/tongue test, not the nose); + FOLLOW pops top left on "Same"; COMMENT A OR B finishes (same spot)',
      draw(lt, d, t) {
        K.sdTileWall(1120);
        let mouth = null;
        K.sdChamber(CX, CY, CS, { level: lerp(0.05, 0.85, eio(seg(lt, pr - 0.05, ch + 0.2))), sc: lerp(0.9, 1, eob(seg(lt, 0, 0.25))),
          inside: (px, py, pr2) => {
            ctx.fillStyle = '#E4E8EC'; ctx.fillRect(px - pr2, py - pr2, 2 * pr2, 2 * pr2);
            const ms = 0.82, mx = px - 20, my = py + 262;
            K.man({ x: mx, y: my, s: ms, eyes: lt > bi - 0.05 ? 'squeeze' : 'n', mouth: 'flat', brow: lt > bi - 0.05 ? 0.3 : 0.1,
              arm: { e: [215, -20], h: [52, -148] },
              holding: (hx, hy) => {
                K.sdGlass(hx - 6, hy - 46, 0.5, { t, rot: -0.3 });
                ctx.save(); ctx.translate(hx + 6, hy - 18);
                for (const fy of [-12, 2, 16]) { ctx.beginPath(); ctx.roundRect(-36, fy - 6, 50, 13, 6.5); ctx.fillStyle = C.skin; ctx.fill(); }
                ctx.restore();
              } });
            mouth = [mx, my - 272 * ms];
            if (lt > bi - 0.05) K.sdSting(mouth[0] - 30, mouth[1] + 4, 56, 100, seg(lt, bi - 0.05, bi + 0.1), t, [2.4, 2.9, 3.4, 3.9]);
          } });
        const zk = pop(lt, ze - 0.03 + 0.05, 0.3);
        K.sdIcon('bub', 150, 640, 0.66, zk, { t });
        if (zk > 0) K.redX(150, 640, 0.3 * zk, 1);
        scr(() => { comment(t); follow(t); K.pill('SAME BITE IN MOUTH', 540, 386, 60, C.yellow, C.ink, pop(lt, sa - 0.03, 0.3) * (1 + 0.05 * blip(lt, bi, 0.35))); });
      } });
    cue(st, 'whoosh'); cue(st + ze, 'pop', { gain: 0.35 }); cue(st + pr, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ch, 'thud', { gain: 0.3 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + sa, 'pop', { gain: 0.35 }); cue(st + bi, 'sizzle', { dur: 0.35, gain: 0.25 });
  }

  // ── 14 · TEASE "Next Body File: why your legs go numb when you scroll on" (side view: on a CLOSED toilet lid, scrolling) ──
  const TX = 360, TY = 850, TS = 0.9;
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, le = Wx('legs', 9) - st, nu = Wx('numb', 9) - st, sc = Wx('scroll', 9) - st;
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.04, note: 'tease (cut on "Next"; hero on screen at the cut): tiled bathroom, side view, the hero fully clothed sits on a CLOSED toilet lid, hunched over his phone scrolling (white scroll lines); NEXT pill + toilet badge pop at lt 0.05, BODY FILES on "Body"; his legs bob on "legs"; yellow pins-and-needles sparkles on his legs on "numb"; the scroll lines speed up on "scroll"; + FOLLOW stays; nothing near his mouth',
      draw(lt, d, t) {
        K.sdTileWall(1150);
        K.sdToiletSide(TX, TY, TS);
        const R = K.nkSideHero({ x: TX, y: TY, s: TS, lean: 0.22, flex: 0.55, phoneAt: [215, -150], phoneRot: 0.9, eyes: 'n', mouth: 'flat', brow: lt > nu ? 0.5 : 0 });
        const ph = R.phone, sp = lt > sc ? 260 : 110;
        ctx.save(); ctx.globalAlpha = 0.85; for (const k of [0, 1]) { const yy = ph[1] - 40 + k * 34 - ((lt * sp) % 34); line([[ph[0] + 52, yy], [ph[0] + 92, yy]], C.white, 7); } ctx.restore();
        if (lt > nu - 0.03) { const k = seg(lt, nu - 0.03, nu + 0.2); K.tingles([[R.knee[0] - 120, R.knee[1] - 20, 'spark', 0, k], [R.knee[0] + 20, R.knee[1] + 120, 'spark', 0, k], [R.knee[0] + 30, R.knee[1] + 250, 'spark', 0, k]], t, 1.1); }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + nu, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + sc, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 15 · LOOP "the toilet." → the frame-1 close-up: the can comes up, gulp, fizz, the window pops, wince = frame 1 + end card ──
  {
    const st = at('the', 9), HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up on clock t - T_LAST (punch cancelled, zoom 0): the can rises into frame in his hand, head tips back, gulp, fizz, the x-ray window pops, wince + tears + sting: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + toilet badge (top right); no end question (TEST 14 arm B)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(T_LAST - 1.5, 'slide', { dur: 0.5, gain: 0.2 }); cue(T_LAST - 0.95, 'gulp', { gain: 0.3 }); cue(T_LAST - 0.6, 'bubbles', { dur: 0.6, gain: 0.25 }); cue(T_LAST - 0.3, 'sizzle', { dur: 0.3, gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
