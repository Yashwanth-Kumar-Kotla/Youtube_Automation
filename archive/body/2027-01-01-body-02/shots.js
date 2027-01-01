// WHY DO FINGERS TURN WHITE IN THE COLD?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): a frosty car WINDSHIELD close-up; the hero's right hand (rust coat sleeve from the right
// edge) pushes a blue ice scraper up-left across the glass, fingers flat on the paddle, fingertips drained WHITE with a sharp line,
// flexing stiffly; a scraped clear band (dark interior) runs under the hand so the white tips pop; a small x-ray lens (bottom left,
// tail to the index fingertip) shows the fingertip's vessel pinched thin. "WHY SO WHITE?" (owner 2026-12-25, meta onscreen_hook)
// at y 225 from frame 0. The hook scene runs on its own clock tl (frame 1 = tl 0); the loop shot draws it on t - T_LAST (zoom 0,
// punch cancelled) → last frame = frame 1 minus the hook pill, plus the end card. No silent end question, no MYTH stamp, no share line.
// A/B: big "A COLD DAMAGE" (snowflake icon) / "B SAVING HEAT" (flame icon) pop on "damaging" / "saving" in line 1, shrink into a
// top-left tracker (lines 2-6, unchanged), grow back in line 7: B gets the check on the SECOND "saving" (Wx('saving', 7) = line 7's
// own word, 22.80), A the grey X + dims. Silent COMMENT A OR B pill (48 px, 1.5 s) from 0.15 s after it.
// words.json fixes (Whisper zero-length / late onsets, set from the waveform energy): L1 "Is" 2.68 → 2.62; L5 "White" 18.04 →
// 17.86, "Red" 19.64-19.64 → 19.44-19.66; L9 "Colors" 32.92-32.92 → 32.64-32.98, "vanish." 32.92 → 33.00.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, line, circle, ell, rr } from './core/lib.js';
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
  const FOL = Wx('doctor', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.wfEyeBadge(EC.badge[0], EC.badge[1], 0.62, badge);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };
  const ecSkip = [[40, 30, 420, 190], [640, 40, 1040, 200]];

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 60, TA = 'COLD DAMAGE', TB = 'SAVING HEAT';
  const wMax = () => Math.max(K.clAbWidth(TA, PS), K.clAbWidth(TB, PS));
  const TRACK = { a: [40, 80], b: [40, 156], sc: 0.52 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {   // k 0 = big pills (layout L1), 1 = tracker (with `to` marks)
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHY', 0], ['SO', 0], ['WHITE?', 1]], HQY = 225, HQS = 80;
  const HK = { x: 650, y: 800, s: 0.92, rot: -0.95 };
  const UF = [Math.sin(HK.rot), -Math.cos(HK.rot)];                 // finger direction (up-left)
  const LENS = { x: 212, y: 922, r: 142 };
  const handAt = (tl) => { const d = 16 * Math.sin(tl * 4.4); return [HK.x + UF[0] * d, HK.y + UF[1] * d]; };
  const hookScene = (tl, { lens = true, drain = null, white = 1 } = {}) => {
    const [hx, hy] = handAt(tl);
    const blade = [hx + UF[0] * 440 * HK.s, hy + UF[1] * 440 * HK.s];
    K.wfWindshield(tl, { band: { a: [hx - UF[0] * 900, hy - UF[1] * 900], b: blade, w: 350 } });
    K.rnSnow(tl, { n: 16, gust: -40, y1: 1120, skip: [[150, 140, 930, 310], ...ecSkip] });
    if (drain) drain();
    const R = K.wfGripHand(hx, hy, HK.s, { rot: HK.rot, wrist: 0.35, white, flex: 0.5 + 0.5 * Math.sin(tl * 3.1), arm: 1200 });
    if (lens) {
      K.caTail(LENS.x, LENS.y, LENS.r, R.tips[0][0] - 4, R.tips[0][1] + 18, 1, 0.3);
      K.wfTipLens(LENS.x, LENS.y, LENS.r, { narrow: 0.92, thread: 0.75, flow: (tl + 60) * 0.5 });
    }
    return R;
  };

  // ── 1 · HOOK "Why do fingers turn white in the cold?" ──
  {
    const FI = Wx('fingers', 0), WH = Wx('white', 0), CO = Wx('cold?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the sensation big: frosty windshield close-up, the hero\'s right hand (rust coat sleeve from the right edge) pushing a blue ice scraper up-left, fingers flat on the paddle, fingertips drained WHITE with a sharp line, stiff flex; scraped dark band under the hand; x-ray lens (bottom left, tail to the index tip) = vessel pinched thin; WHY SO WHITE? pill (y 225) from frame 0, bounces on "white"',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, WH, 0.35)));
      } });
    cue(0.0, 'slide', { dur: 0.6, gain: 0.2 }); cue(FI, 'pop', { gain: 0.2 }); cue(WH, 'pop', { gain: 0.35 }); cue(CO, 'slide', { dur: 0.4, gain: 0.15 });
  }

  // ── 2 · GUESS "Is the cold damaging them, or is your body saving heat?" (same hand, big A/B pills above it) ──
  {
    const st = at('is', 1), co = Wx('cold', 1) - st, da = Wx('damaging', 1) - st, sa = Wx('saving', 1) - st, Le1 = T.lines[1].end;
    add({ id: 'S02', at: st, cam: [560, 820], zoom: 0.04, note: 'guess (hand on screen at the cut): the hook hand + lens; big A COLD DAMAGE (snowflake icon) pops on "damaging", B SAVING HEAT (flame icon) on "saving" (same size/style, y 250 / 400, above the fingertips); on "cold" the frost sparkles; at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), x0 = 70, iconK = 1 - eio(seg(k, 0, 0.4)), ix = x0 + wMax() + 95;
          const L1 = { a: [x0, 215], b: [x0, 355], sc: 1 };
          const sA = pop(lt, da - 0.03, 0.25), sB = pop(lt, sa - 0.03, 0.25);
          K.caIcon('cold', ix, 215, 0.74, sA * iconK, t); K.wfFlameIcon(ix, 355, 0.74, sB * iconK, t);
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, da + 0.1, 0.4), hb: blip(lt, sa + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + co, 'sparkle', { dur: 0.3, gain: 0.15 }); cue(st + da, 'pop', { gain: 0.5 }); cue(st + sa, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 3 · "Have you seen this? Fingertips drained white, then numb." (push in on the pale fingertips) ──
  {
    const st = at('have', 2), th = Wx('this?', 2) - st, fi = Wx('fingertips', 2) - st, dr = Wx('drained', 2) - st, wh = Wx('white,', 2) - st, nu = Wx('numb.', 2) - st;
    const CU = { x: 900, y: 760, s: 1.35, rot: -1.2 }, UC = [Math.sin(CU.rot), -Math.cos(CU.rot)];
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.05, note: 'close-up (fingertips on screen at the cut): the same hand bigger, fingers pointing left across the frosty glass, the four white fingertips big; hand bounces on "this"; the hand bounces again on "Fingertips"; the pale goes a touch whiter with the sharp line on "drained"/"white"; on "numb" a NUMB pill (top) + ink fizz ticks by the tips; tracker top left',
      draw(lt, d, t) {
        const dd = 12 * Math.sin(t * 4.4), hx = CU.x + UC[0] * dd, hy = CU.y + UC[1] * dd, bo = 1 + 0.03 * blip(lt, th, 0.35);
        const blade = [hx + UC[0] * 440 * CU.s, hy + UC[1] * 440 * CU.s];
        K.wfWindshield(t, { band: { a: [hx - UC[0] * 900, hy - UC[1] * 900], b: blade, w: 500 } });
        K.rnSnow(t, { n: 12, gust: -40, y1: 1120, skip: [[30, 30, 330, 210], [560, 200, 960, 340]] });
        const GO = { rot: CU.rot, wrist: 0.35, white: 0.9 + 0.1 * eo(seg(lt, dr, dr + 0.4)), flex: 0.5 + 0.5 * Math.sin(t * 3.1), arm: 1200 };
        const R = K.wfGripHand(hx, hy, CU.s * (bo + 0.04 * blip(lt, fi, 0.4)), GO);
        if (lt > nu - 0.03) { const a = clamp((lt - nu + 0.03) * 6); R.tips.forEach(([x, y], i) => { for (let k = 0; k < 3; k++) { const an = 3.5 + (k - 1) * 0.3 + 0.08 * Math.sin(t * 17 + i + k), r0 = 62 + 6 * Math.sin(t * 23 + k * 2 + i); const f = 0.5 + 0.5 * Math.sin(t * 29 + k + i * 2);
          ctx.save(); ctx.globalAlpha = a * f; line([[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * (r0 + 22), y + Math.sin(an) * (r0 + 22)]], C.ink, 7); ctx.restore(); } }); }
        scr(() => {
          K.pill('NUMB', 760, 270, 56, C.ink, C.white, pop(lt, nu - 0.03, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + th, 'boing', { gain: 0.2 }); cue(st + fi, 'pop', { gain: 0.35 }); cue(st + dr, 'slide', { dur: 0.3, gain: 0.15 }); cue(st + nu, 'sparkle', { dur: 0.5, gain: 0.2 });
  }

  // ── wide street scene with the front-view car + the hero scraping (lines 3a, 3b) ──
  const G2 = 1090, CAR = { x: 720, s: 0.86 }, HERO = { x: 240, y: G2 - 496, s: 0.8 };
  const SCRAPE_ARM = (ph) => ({ e: [300, -118], h: [338 + 10 * Math.sin(ph), 10 + 34 * Math.sin(ph)] });
  const streetScrape = (t, lt, { scrape = 0, shiver = 0, band = 1, hi = 0 } = {}) => {
    K.caStreet(t, { ground: G2, lamp: false, sun: false });
    K.rnSnow(t, { n: 22, gust: -60, y1: 1060, skip: [[30, 30, 330, 210]] });
    const ph = t * 7 * scrape, arm = SCRAPE_ARM(ph), hx = HERO.x + arm.h[0] * HERO.s, hy = HERO.y + arm.h[1] * HERO.s;
    const lb = [(hx - CAR.x) / CAR.s + 70, (hy - G2) / CAR.s - 60];
    K.wfCarFront(CAR.x, G2, CAR.s, { band, blade: lb, t });
    K.hfCoatMan({ x: HERO.x, y: HERO.y, s: HERO.s, t, shiver, arm, armL: K.ARM.down, eyes: 'n', mouth: 'o', brow: 0.5, look: 1 });
    // scraper in the right hand (handle in the fist, blade on the glass), hand redrawn over the handle
    const rot = 0.95;
    K.wfScraper(hx - Math.sin(rot) * 100 * 0.2 * -1, hy - Math.cos(rot) * 100 * 0.2, 0.2, rot);
    ctx.save(); ctx.translate(hx, hy); ell(0, 0, 30 * HERO.s * 1.1, 26 * HERO.s * 1.1, C.skinShade); ell(-2, -2, 26 * HERO.s * 1.1, 22 * HERO.s * 1.1, C.skin); ctx.restore();
    const p = ((t * 0.9) % 1); K.caPuff(HERO.x + 8, HERO.y - 272 * HERO.s, p, 1, 0.8);
    if (hi > 0) K.hiRing(hx, hy, 52, 52, hi);
    return [hx, hy];
  };

  // ── 4 · RELATABLE "Ever had frozen hands scraping a windshield?" ──
  {
    const st = at('ever', 3), fr = Wx('frozen', 3) - st, ha = Wx('hands', 3) - st, sc = Wx('scraping', 3) - st, wi = Wx('windshield?', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 300], zoom: 0.05, note: 'relatable, new location (hero + car on screen at the cut): snowy street, a slate car seen from the front, frosted windshield; the hero in his rust puffer coat holds a blue scraper on the glass; he shivers on "frozen" (breath puffs), a yellow ring round his hand on "hands", he scrapes on "scraping" (a clear band grows on the glass), the car windshield bounces on "windshield"; tracker top left',
      draw(lt, d, t) {
        const sk = clamp((lt - sc + 0.05) * 3);
        streetScrape(t, lt, { scrape: sk, shiver: lt > fr ? 1 : 0, band: lerp(0.15, 1, eio(seg(lt, sc - 0.05, d))), hi: 0 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fr, 'sparkle', { dur: 0.4, gain: 0.15 }); cue(st + ha, 'pop', { gain: 0.3 }); cue(st + sc, 'slide', { dur: 0.9, gain: 0.25 }); cue(st + wi, 'boing', { gain: 0.2 });
  }

  // ── 5 · "Your skin's tiny blood vessels narrowed." (same street, lens on his hand: everyone's vessels narrow a little) ──
  {
    const st = at('your', 3), sk = Wx("skin's", 3) - st, ti = Wx('tiny', 3) - st, ve = Wx('vessels', 3) - st, na = Wx('narrowed.', 3) - st;
    const LX = [800, 880, 185];
    add({ id: 'S05', at: st, cam: [520, 330], zoom: 0.06, note: 'everyone\'s version (hero on screen at the cut): same street, still scraping; a fingertip x-ray lens pops (top right, tail to his hand) on "skin\'s"; the vessel gets a yellow ring on "vessels"; it narrows a little on "narrowed" (not all the way); tracker top left',
      draw(lt, d, t) {
        const [hx, hy] = streetScrape(t, lt, { scrape: 1, shiver: 1, band: 1 });
        const lk = pop(lt, sk - 0.05, 0.3);
        if (lk > 0) { K.caTail(LX[0], LX[1], LX[2] * lk, hx + 10, hy - 10, clamp(lk), 0.22);
          K.wfTipLens(LX[0], LX[1], LX[2], { narrow: 0.45 * eio(seg(lt, na - 0.05, na + 0.5)), flow: t * 0.8, hiV: blip(lt, ve, 0.7), sc: lk }); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sk, 'pop', { gain: 0.35 }); cue(st + ve, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + na, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 6 · RE-HOOK "But in some people, they clamp down way too hard." (smash cut into a big x-ray fingertip) ──
  {
    const st = at('but', 4), pe = Wx('people,', 4) - st, cl = Wx('clamp', 4) - st, dn = Wx('down', 4) - st, ha = Wx('hard.', 4) - st;
    const LX = [540, 740, 340];
    add({ id: 'S06', at: st, cam: [540, 740], zoom: 0.04, note: 'RE-HOOK, clear change (smash cut, big lens on screen at the cut): x-ray film, a big fingertip x-ray lens (vessel a little narrow, blood flowing); on "clamp" red arrows press in from both sides and the vessel squeezes to a thread on "down", the flow slows; on "hard" a red TOO HARD pill slams in (top right) and the lens shakes; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const sq = eio(seg(lt, cl - 0.05, dn + 0.2)), sh = blip(lt, ha, 0.5) * Math.sin(t * 60) * 10;
        const r = K.wfTipLens(LX[0] + sh, LX[1], LX[2], { narrow: lerp(0.45, 1, sq), thread: eio(seg(lt, dn - 0.1, dn + 0.3)), flow: t * lerp(0.9, 0.25, sq), sc: pop(lt, 0, 0.18) });
        const ak = eo(seg(lt, cl - 0.05, cl + 0.2));
        if (ak > 0) { const vx = r.vessel[0], vy = LX[1] - 40, gap = lerp(150, 70, sq);
          K.flowArrow(vx - gap - 60, vy, 120, 0, ak, C.red, 26, C.ink); K.flowArrow(vx + gap + 60, vy, 120, Math.PI, ak, C.red, 26, C.ink); }
        scr(() => {
          if (lt > ha - 0.03) K.pill('TOO HARD', 700, 275, 56, C.red, C.white, pop(lt, ha - 0.03, 0.25));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'thud', { gain: 0.3 }); cue(st + pe, 'pop', { gain: 0.2 }); cue(st + cl, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ha, 'slam', { gain: 0.45 });
  }

  // ── 7 · "White as blood's shut out. Red as it rushes back." (raised cold hand: tips white, then red; lens: blood stops, rushes back) ──
  {
    const st = at('white', 5), wh = Wx('white', 5) - st, sh = Wx('shut', 5) - st, re = Wx('red', 5) - st, ru = Wx('rushes', 5) - st, ba = Wx('back.', 5) - st;
    const HX = [350, 820, 0.78, 0.9], LX = [800, 330, 190];
    add({ id: 'S08x', at: st, cam: [540, 700], zoom: 0.05, note: 'white → red (hand + lens on screen at the cut): snowy street, a big raised cold hand (palm side, rust sleeve from the left edge); its fingertips drain WHITE on "White"; lens (top right, tail to the index tip): the narrowed vessel empties on "shut out" (blood stops); on "Red" the tips flush red and the vessel opens with blood rushing back in on "rushes"; hand bounces on "back"; tracker top left',
      draw(lt, d, t) {
        K.caStreet(t, { ground: G, lamp: false });
        K.rnSnow(t, { n: 20, gust: -60, y1: 1120, skip: [[30, 30, 330, 210]] });
        const rd = eio(seg(lt, re - 0.05, re + 0.25)), bo = 1 + 0.04 * blip(lt, ba, 0.35);
        K.wfColdHand(HX[0], HX[1], HX[2] * bo, { rot: HX[3], white: eo(seg(lt, 0.03, wh + 0.2)), red: rd, t });
        const tip = K.wfColdTip(HX[0], HX[1], HX[2] * bo, HX[3], 0);
        K.caTail(LX[0], LX[1], LX[2], tip[0] + 10, tip[1] - 10, 1, 0.22);
        const stop = eio(seg(lt, sh - 0.05, sh + 0.3)) * (1 - rd);
        const fl = lt < re ? 0.3 + lt * 0.3 * (1 - stop) : 0.3 + re * 0.3 + (lt - re) * 2.2;
        K.wfTipLens(LX[0], LX[1], LX[2], { narrow: lerp(1, 0, eio(seg(lt, re - 0.05, ru + 0.2))), thread: 1 - eio(seg(lt, re - 0.05, re + 0.3)), flow: fl, empty: stop, sc: pop(lt, 0, 0.2) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + sh, 'thud', { gain: 0.25 }); cue(st + re, 'pop', { gain: 0.4 }); cue(st + ru, 'slide', { dur: 0.5, gain: 0.25 });
  }

  // ── 8 · CLUE "Clue: stress can set it off too." (warm room, no snow: stressful message, fingertips go pale anyway) ──
  {
    const st = at('clue', 6), str = Wx('stress', 6) - st, se = Wx('set', 6) - st, to = Wx('too.', 6) - st;
    const HM = { x: 400, y: 860, s: 1.15 };
    const RA = { e: [170, 60], h: [60, -60] }, LA = { e: [170, 60], h: [40, -30] };
    add({ id: 'S09x', at: st, cam: [480, 760], zoom: 0.05, note: 'clue, clear location change (hero on screen at the cut): a warm cream room, closed sunny window + radiator (no cold anywhere); the hero (blue tee) sits behind a wooden table reading his phone; on "stress" a red notification dot pops on the phone, worried brows + ink stress zigzags; on "set it off" a big finger badge (right) pops with the fingertips going pale white; bounce on "too"; tracker top left',
      draw(lt, d, t) {
        K.caBedroom(t, { floorY: 1160, win: [600, 250, 360, 380] });
        const worried = lt > str - 0.03;
        K.man({ x: HM.x, y: HM.y, s: HM.s, noLegs: true, arm: RA, armL: K.ARM.down, eyes: 'n', lookY: 1, mouth: worried ? 'flat' : 'smile', brow: worried ? 0.9 : 0.2, sad: worried ? 0.6 : 0 });
        const ph = [HM.x + RA.h[0] * HM.s - 20, HM.y + RA.h[1] * HM.s - 60];
        K.tlPhone(ph[0], ph[1], 1.15, { rot: -0.12, scroll: t * 30, t });
        ctx.save(); ctx.translate(HM.x + RA.h[0] * HM.s, HM.y + RA.h[1] * HM.s); ell(0, 0, 36, 30, C.skinShade); ell(-2, -2, 32, 26, C.skin); ctx.restore();
        K.wfNotif(ph[0] + 52, ph[1] - 100, 30, pop(lt, str - 0.03, 0.25));
        K.wfStress(HM.x, HM.y - 360 * HM.s, HM.s, worried ? clamp((lt - str + 0.03) * 5) : 0, t, 135);
        // table in front (runs off the bottom)
        rr(-40, 1040, W + 80, 40, 14); ctx.fillStyle = '#B5653F'; ctx.fill(); ctx.fillStyle = '#9A5333'; ctx.fillRect(-40, 1070, W + 80, H);
        const bk = pop(lt, se - 0.03, 0.3) * (1 + 0.06 * blip(lt, to, 0.35));
        K.wfFingerBadge(800, 700, 1.55, bk, { white: eo(seg(lt, se + 0.1, se + 0.5)), bg: '#FCE6D6' });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + str, 'pop', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.35 }); cue(st + se + 0.1, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + to, 'boing', { gain: 0.25 });
  }

  // ── 9 · ANSWER "Saving heat." (big pills back: B check on "Saving"; x-ray hero keeps his core warm) ──
  const CMT0 = Wx('saving', 7) + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 1100];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  {
    const st = at('saving', 7), SA = Wx('saving', 7) - st, HE = Wx('heat.', 7) - st;
    add({ id: 'S10x', at: st, cam: [540, 760], zoom: 0.03, note: 'ANSWER (past 70%; pills + hero on screen at the cut): snowy street, the hero in x-ray behind a snowbank; the big pills are back (A y 210, B y 350); on "Saving" B gets the green check, A the grey X + dims; on "heat" his core glows warm (yellow) and pulses; silent COMMENT A OR B (48 px, 1.5 s, y 1100) from 0.15 s after "Saving"',
      draw(lt, d, t) {
        K.caStreet(t, { ground: G, lamp: false });
        K.rnSnow(t, { n: 18, gust: -60, y1: 1000, skip: [[40, 120, 1060, 440]] });
        const gk = eo(seg(lt, HE - 0.05, HE + 0.3));
        if (gk > 0) { ctx.save(); ctx.globalAlpha = 0.6 * gk * (0.85 + 0.15 * Math.sin(t * 6)); ell(540, 870, 250 * (0.9 + 0.1 * gk), 250 * (0.9 + 0.1 * gk), C.yellow); ctx.restore(); }
        K.man({ x: 540, y: 880, s: 0.85, xray: true, noGut: true, eyes: 'n', mouth: 'smile', brow: 0.3 });
        if (gk > 0) { const R = 105 * (1 + 0.06 * Math.sin(t * 6)), g2 = ctx.createRadialGradient(540, 850, 8, 540, 850, R); g2.addColorStop(0, 'rgba(255,212,59,0.95)'); g2.addColorStop(0.55, 'rgba(255,140,50,0.75)'); g2.addColorStop(1, 'rgba(255,120,40,0)'); ctx.save(); ctx.globalAlpha = gk; ctx.fillStyle = g2; ctx.beginPath(); ctx.arc(540, 850, R, 0, TAU); ctx.fill(); ctx.restore(); }
        K.caSnowbank(1000);
        scr(() => {
          const x0 = (W - wMax() - 90) / 2;
          AB({ a: [x0, 210], b: [x0, 350], sc: lerp(0.6, 1, eob(seg(lt, 0, 0.14))) }, { check: pop(lt, SA, 0.3), hb: blip(lt, SA, 0.4), wrong: pop(lt, SA + 0.12, 0.3), dimA: eo(seg(lt, SA + 0.12, SA + 0.4)) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + SA, 'slam', { gain: 0.45 }); cue(st + SA + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + SA + 0.12, 'tock', { gain: 0.3 }); cue(st + HE, 'pop', { gain: 0.3 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 10 · "It's the normal cold response, exaggerated." (gauge: NORMAL → EXAGGERATED; lens vessel narrows a little → to a thread) ──
  {
    const st = at("it's", 7), no = Wx('normal', 7) - st, co = Wx('cold', 7) - st, re = Wx('response,', 7) - st, ex = Wx('exaggerated.', 7) - st;
    const LX = [540, 820, 180];
    add({ id: 'S11x', at: st, cam: [540, 620], zoom: 0.04, note: 'normal vs exaggerated (gauge + lens on screen at the cut): x-ray film; a white COLD RESPONSE gauge card (top): the pointer slides to the NORMAL marker on "normal" (label pops), then on "exaggerated" shoots into the red zone to EXAGGERATED (label pops red, pointer shakes); below, the fingertip lens: vessel a little narrow at NORMAL, a thread at EXAGGERATED (rewatch detail: the two markers); tracker (B check, A grey X) top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const v = lt < ex - 0.05 ? lerp(0.08, 0.3, eio(seg(lt, no - 0.1, no + 0.3))) : lerp(0.3, 0.8, eob(seg(lt, ex - 0.05, ex + 0.35)));
        K.wfGauge(110, 300, 970, { v, bAt: 0.8, zoneAt: 0.58, labA: pop(lt, no - 0.03, 0.3), labB: pop(lt, ex - 0.03, 0.3), shake: lt > ex + 0.3 ? 1 : 0, t, sc: pop(lt, 0, 0.2) });
        const nr = lt < ex - 0.05 ? 0.45 * eio(seg(lt, no - 0.1, no + 0.3)) : lerp(0.45, 1, eio(seg(lt, ex - 0.05, ex + 0.35)));
        K.wfTipLens(LX[0], LX[1], LX[2], { narrow: nr, thread: lt > ex - 0.05 ? eio(seg(lt, ex - 0.05, ex + 0.35)) : 0, flow: t * lerp(0.8, 0.25, nr), sc: pop(lt, 0.03, 0.2) });
        scr(() => { tracker({ check: 1, wrong: 1, dimA: 1 }); comment(t); });
      } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.35 }); cue(st + re, 'tock', { gain: 0.2 }); cue(st + ex, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + ex + 0.3, 'boing', { gain: 0.25 });
  }

  // ── 11 · SAFETY "Usually not serious." + 12 · "Worse, or one side? See a doctor." (snowy street, calm hero, pills; FOLLOW) ──
  const calmHero = (t, { wave = 0, think = 0 } = {}) => {
    K.caStreet(t, { ground: 1110, lamp: false });
    K.rnSnow(t, { n: 16, gust: -40, y1: 1080, skip: [[30, 30, 430, 210], [440, 220, 1060, 760]] });
    const arm = wave > 0 ? K.armPose(K.ARM.down, K.ARM.wave, wave) : K.ARM.down;
    K.hfCoatMan({ x: 250, y: 1110 - 496, s: 0.8, t, arm, armL: K.ARM.down, eyes: 'n', mouth: think > 0 ? 'flat' : 'smile', brow: think > 0 ? 0.6 : 0.3, look: 1 });
  };
  {
    const st = at('usually', 8), se = Wx('serious.', 8) - st;
    add({ id: 'S12x', at: st, cam: [540, 760], zoom: 0.03, note: 'calm (hero + pill on screen at the cut): snowy street, the hero in his coat relaxed and smiling, waving a warm hand; USUALLY NOT SERIOUS pill (right) at the cut, green check on "serious"',
      draw(lt, d, t) {
        calmHero(t, { wave: eio(seg(lt, 0.05, 0.4)) });
        scr(() => {
          K.pill('USUALLY NOT SERIOUS', 760, 650, 40, C.ink, C.white, pop(lt, 0.03, 0.25));
          K.checkMark(760, 770, 0.75, pop(lt, se, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + se, 'pop', { gain: 0.4 });
  }
  {
    const st = at('worse,', 8), on = Wx('one', 8) - st, se = Wx('see', 8) - st, dc = Wx('doctor.', 8) - st;
    add({ id: 'S13x', at: st, cam: [540, 760], zoom: 0.03, note: 'see a doctor (hero + first pill on screen at the cut): same street, the hero thoughtful; pills right: WORSE? (at the cut), ONE SIDE? on "one", SEE A DOCTOR (yellow) on "see", green check on "doctor"; + FOLLOW pops top left on "doctor"',
      draw(lt, d, t) {
        calmHero(t, { think: 1 });
        scr(() => {
          K.pill('WORSE?', 740, 300, 48, C.ink, C.white, pop(lt, 0.03, 0.25));
          K.pill('ONE SIDE?', 740, 430, 48, C.ink, C.white, pop(lt, on - 0.03, 0.3));
          K.pill('SEE A DOCTOR', 700, 570, 50, C.yellow, C.ink, pop(lt, se - 0.04, 0.3));
          K.checkMark(990, 570, 0.6, pop(lt, dc + 0.05, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + on, 'pop', { gain: 0.35 }); cue(st + se, 'pop', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc + 0.05, 'slam', { gain: 0.3 });
  }

  // ── 13 · TEASE "Next Body File: eyes in the dark." (night falls: a big eye opens, the pupil widens) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, ey = Wx('eyes', 9) - st, dk = Wx('dark.', 9) - st;
    add({ id: 'S14x', at: st, cam: [540, 680], zoom: 0.05, note: 'tease (cut on "Next"; eye on screen at the cut): a night sky with a few stars; a big eye half open at the cut, opens wide on "eyes", the night deepens and the pupil widens on "dark"; NEXT pill + eye badge pop at lt 0.05, BODY FILES on "Body"; + FOLLOW stays',
      draw(lt, d, t) {
        ctx.fillStyle = '#22344A'; ctx.fillRect(-300, -300, W + 600, H + 600);
        for (let i = 0; i < 14; i++) { const x = 60 + ((i * 197) % 960), y = 300 + ((i * 131) % 760); if (y > 480 && y < 880 && x > 180 && x < 900) continue; circle(x, y, 5 + (i % 3) * 2, '#FFF3B8'); }
        const o = lerp(0.35, 1, eob(seg(lt, ey - 0.05, ey + 0.3)));
        K.wfEye(540, 680, 1.45, { open: o, pupil: eio(seg(lt, dk - 0.05, dk + 0.4)), sc: pop(lt, 0, 0.18) });
        const dark = 0.45 * eio(seg(lt, dk - 0.05, dk + 0.4));
        if (dark > 0) { ctx.save(); ctx.globalAlpha = dark; ctx.fillStyle = '#0E1A2B'; ctx.beginPath(); ctx.rect(-300, -300, W + 600, H + 600); ctx.ellipse(540, 680, 330, 220, 0, 0, TAU); ctx.fill('evenodd'); ctx.restore(); }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + ey, 'boing', { gain: 0.25 }); cue(st + dk, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 14 · LOOP "Colors vanish." → the frame-1 windshield: colours drain to grey at night, dawn brings them back = frame 1 + end card ──
  {
    const st = at('colors', 9), CV = Wx('colors', 9), HOOK_CAM = [540, 760], Z = 0;
    const D0 = CV, D1 = CV + 0.45, R0 = T.lines[9].end + 0.05, R1 = T_LAST - 0.3;
    add({ id: 'S15x', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 windshield on clock t - T_LAST (punch cancelled, zoom 0); on "Colors" the scene drains to grey in a night wash while the hand and its white fingertips stay lit; after the line dawn brings the colours back and it lands on frame 1 (last frame = frame 1 minus the hook pill); end card: BODY FILES + FOLLOW (top left), NEXT + eye badge (top right); no end question',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        const g = eio(seg(t, D0, D1)) * (1 - eio(seg(t, R0, R1)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { drain: g > 0 ? () => K.wfDrain(g, 0.5 * g) : null });
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(CV, 'slide', { dur: 0.5, gain: 0.2 }); cue(T_LAST - 0.9, 'sparkle', { dur: 0.6, gain: 0.15 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
