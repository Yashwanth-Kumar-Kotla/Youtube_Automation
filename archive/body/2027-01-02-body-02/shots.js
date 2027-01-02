// WHY DOES SUNSHINE MAKE SOME PEOPLE SNEEZE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero close (face ~1/3 of the frame) just stepping out of a dark open doorway into
// daylight, head half against the dark hall, half against the sunlit wall; flat yellow beams from off-frame right (never a sun
// disc, he never looks up), yellow glare ticks at his face, eyes squeezed shut, mouth an open oval: the "ah-" of a sneeze.
// "DO YOU SNEEZE?" (owner 2026-12-25, meta onscreen_hook) at y 230 from frame 0. He sneezes on "sneeze?". The hook scene runs
// on its own clock tl (frame 1 = tl 0); the loop shot draws it on t - T_LAST (zoom 0, punch cancelled): the dizzy hero staggers
// in from the doorway (spiral eyes), the light hits him and his face scrunches at tl -0.5 → last frame = frame 1 minus the hook
// pill, plus the end card. No silent end question, no MYTH stamp, no share line.
// A/B: big "A  SUN'S HEAT" (thermometer icon) / "B  BRIGHTNESS" (light-burst icon, not a sun) pop on "heat" / "brightness" in
// line 1, shrink into a top-left tracker (lines 2-6, unchanged), grow back in line 7: B gets the check on "Brightness"
// (Wx('brightness:', 7), 25.20), A the grey X + dims. Silent COMMENT A OR B pill (48 px, 1.5 s) from 0.2 s after it.
// "Leading theory" → a "THEORY" pill (hedge). "10-35%" only as voiced. Driving line: no crash imagery.
// words.json fixes (Whisper glitches, checked against the narration's energy): "Do" 2.92→2.85 (zero-length), "the" (L1)
// 3.46→3.86 (it swallowed the pause after "Guess:"), "An" 5.76→5.69 (zero-length). Caps L1 re-chunked "DO YOU? *GUESS:".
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
  const tint = (a, col = '#0B1424') => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const COFFEE = ['#4A3222', '#6B4A33'];

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [945, 122] };
  const FOL = Wx('harmless,', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.psSpinBadge(EC.badge[0], EC.badge[1], 0.48, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 62, TA = "SUN'S HEAT", TB = 'BRIGHTNESS';
  const wMax = () => Math.max(K.clAbWidth(TA, PS), K.clAbWidth(TB, PS));
  const TRACK = { a: [40, 80], b: [40, 150], sc: 0.5 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };

  // ── hero helpers ──
  // draw a man() tilted by rot around his chest (head back / forward for the sneeze), + optional back-of-head
  const hero = (o, rot = 0) => {
    ctx.save(); ctx.translate(o.x, o.y); ctx.rotate(rot); ctx.translate(-o.x, -o.y);
    K.man(o);
    ctx.restore();
  };
  const mouthPt = (o, rot = 0) => { const s = o.s || 1, dx = 0, dy = -270 * s; return [o.x + dx * Math.cos(rot) - dy * Math.sin(rot), o.y + dx * Math.sin(rot) + dy * Math.cos(rot)]; };
  // sneeze state from two times: ah (start of the "ah-" scrunch) and ch ("-choo"). Returns { eyes, mouth, brow, rot, bob, spray }
  const sneeze = (lt, ah, ch, { rec = 0.7 } = {}) => {
    if (lt < ah) return { eyes: 'n', mouth: 'smile', brow: 0.2, rot: 0, bob: 0, spray: 0, pre: 0 };
    if (lt < ch - 0.02) { const k = eo(seg(lt, ah, ah + 0.2)); return { eyes: 'squeeze', mouth: 'o', brow: 0.9, rot: -0.05 * k + 0.006 * Math.sin(lt * 23), bob: -16 * k, spray: 0, pre: k }; }
    const k = eo(seg(lt, ch - 0.02, ch + 0.1)), back = seg(lt, ch + 0.3, ch + rec);
    return { eyes: lt < ch + rec ? 'squeeze' : 'closed', mouth: lt < ch + 0.45 ? 'o' : 'smile', brow: 0.5, rot: lerp(-0.05, 0.06, k) * (1 - back), bob: lerp(-16, 24, k) * (1 - back), spray: seg(lt, ch - 0.02, ch + 0.8), pre: 0 };
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['DO', 0], ['YOU', 0], ['SNEEZE?', 1]], HQY = 230, HQS = 84;
  const HM = { x: 600, y: 1440, s: 2.1 };
  const HDOOR = [20, 130, 700];
  const CH0 = Wx('sneeze?', 0);
  const hookScene = (tl) => {
    K.psHouse(tl, { door: HDOOR, floorY: 2050, beams: 1 });
    const ox = tl < -0.3 ? -430 * (1 - eo(seg(tl, -1.75, -0.3))) : 0;
    const dizzy = tl < -0.5;
    let st;
    if (dizzy) st = { eyes: 'spiral', mouth: 'wavy', brow: 0.5, rot: 0.07 * Math.sin(tl * 6.5), bob: 8 * Math.sin(tl * 9), spray: 0, pre: 0 };
    else st = sneeze(tl, -0.5, CH0, { rec: 0.55 });
    const o = { x: HM.x + ox, y: HM.y + st.bob, s: HM.s, arm: K.ARM.down, armL: K.ARM.down, eyes: st.eyes, mouth: st.mouth, brow: st.brow, spin: tl };
    hero(o, st.rot);
    const gl = dizzy ? 0 : clamp(seg(tl, -0.5, -0.35)) * (st.spray > 0.6 ? 1 - seg(st.spray, 0.6, 1) : 1);
    if (gl > 0) K.psGlare(o.x + 262, o.y - 350 * HM.s + 10, 1.15, gl, tl, 0);
    if (st.spray > 0) { const [mx, my] = mouthPt(o, st.rot); K.sneezeSpray(mx + 30, my, 2.0, st.spray, 1, { d0: 40, reach: 150, ang: 0.1 }); }
    // first puff of the "ah-choo": on screen in frame 1 / the thumbnail (and the loop's last frame)
    else if (!dizzy && tl > -0.3 && tl < 1.25) { const [mx, my] = mouthPt(o, st.rot); K.sneezeSpray(mx + 30, my, 2.0, 0.3 + 0.35 * clamp((tl - 0.6) / 0.65), 1, { d0: 40, reach: 150, ang: 0.1 }); }
  };

  // ── 1 · HOOK "Why does sunshine make some people sneeze?" ──
  {
    const SU = Wx('sunshine', 0);
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0, note: 'FRAME 1 = the hero close (face ~1/3 of the frame) just out of a dark open doorway into daylight: head half against the dark hall, half against the sunlit wall, flat yellow beams from off-frame right (no sun disc, no upward gaze), yellow glare ticks at his face, eyes squeezed shut, mouth an open oval ("ah-", trembling); DO YOU SNEEZE? pill (y 230) from frame 0, bounces on "sunshine" / "sneeze"; he sneezes on "sneeze?" (head forward, small pale spray puff to the right)',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, SU, 0.35) + 0.06 * blip(t, CH0, 0.35)));
      } });
    cue(0.0, 'thud', { gain: 0.25 }); cue(SU, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CH0, 'boing', { gain: 0.35 }); cue(CH0 + 0.05, 'pop', { gain: 0.3 });
  }

  // ── 2 · GUESS "Do you? Guess: the sun's heat, or the brightness?" (doorway, hero medium; big A/B pills above him) ──
  {
    const st = at('do', 1), gu = Wx('guess:', 1) - st, he = Wx('heat,', 1) - st, br = Wx('brightness?', 1) - st, Le1 = T.lines[1].end;
    const GM = { x: 620, y: 1420, s: 1.3 };
    add({ id: 'S02', at: st, cam: [560, 800], zoom: 0.04, note: 'guess (hero + doorway on screen at the cut): the hero medium in the sunlit doorway, glare ticks, brows up at the viewer on "Do you?", hand to chin on "Guess"; big A SUN\'S HEAT (thermometer icon) pops on "heat", B BRIGHTNESS (light-burst icon) on "brightness" (same size/style, y 300 / 450, above his head); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        K.psHouse(t, { door: HDOOR, floorY: 2050, beams: 1 });
        const th = eo(seg(lt, gu - 0.1, gu + 0.2));
        const o = { x: GM.x, y: GM.y, s: GM.s, arm: K.armPose(K.ARM.down, K.ARM.chin, th), armL: K.ARM.down, eyes: 'n', mouth: lt < gu ? 'smirk' : 'flat', brow: 0.8, look: -0.4 * th };
        hero(o);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), x0 = 60, iconK = 1 - eio(seg(k, 0, 0.4)), ix = x0 + wMax() + 110;
          const L1 = { a: [x0, 300], b: [x0, 450], sc: 1 };
          const sA = pop(lt, he - 0.03, 0.25), sB = pop(lt, br - 0.03, 0.25);
          if (iconK > 0.05) { K.psIcon('heat', ix, 300, 0.8, sA * iconK, t); K.psIcon('bright', ix, 450, 0.8, sB * iconK, t); }
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, he + 0.1, 0.4), hb: blip(lt, br + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + gu, 'tock', { gain: 0.25 }); cue(st + he, 'pop', { gain: 0.5 }); cue(st + br, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 3 · "An estimated ten to thirty-five percent do." (sunny street, ten people; a few light up and sneeze) ──
  {
    const st = at('an', 2), es = Wx('estimated', 2) - st, te = Wx('ten', 2) - st, th = Wx('thirty-five', 2) - st, pe = Wx('percent', 2) - st;
    const P = [], XS = [160, 350, 540, 730, 920];
    for (const y of [640, 985]) for (const x of XS) P.push([x, y]);
    const LIT = [[2, te], [5, th], [8, th + 0.12]];
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'who has it (ten people on screen at the cut): a sunny street, two rows of five navy person icons; they bounce on "estimated"; on "ten" one turns yellow (ink edge) with a tiny sneeze puff, on "thirty-five" two more (a few, no exact fraction voiced); EST. 10-35% OF PEOPLE pill (y 330) on "percent"; tracker top left',
      draw(lt, d, t) {
        K.psStreet(t, { ground: 1160, glare: 0.5 });
        P.forEach(([x, y], i) => {
          const li = LIT.find(([j]) => j === i), on = li ? pop(lt, li[1] - 0.03, 0.3) : 0;
          const bo = 1 + 0.05 * blip(lt, es + (i % 5) * 0.04, 0.3);
          if (on > 0.02) { K.personIcon(x, y, 1.05 * bo * 1.06, C.ink, 1); K.personIcon(x, y, 1.05 * bo, C.yellow, 1); }
          else K.personIcon(x, y, 1.05 * bo, C.pants, 1);
          if (on > 0.5) { const ph = ((lt - li[1]) * 0.9) % 1; K.sneezeSpray(x + 30, y - 80 * 1.05, 1.0, ph, 1, { d0: 50, reach: 70 }); }
        });
        scr(() => { K.pill('EST. 10-35% OF PEOPLE', 540, 330, 54, C.ink, C.white, pop(lt, pe - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + es, 'tock', { gain: 0.2 }); cue(st + te, 'pop', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.35 }); cue(st + th + 0.12, 'pop', { gain: 0.3 }); cue(st + pe, 'pop', { gain: 0.4 });
  }

  // ── 4 · "It runs in families." (dad + kid step out of the doorway together, both sneeze on "families") ──
  {
    const st = at('it', 2), ru = Wx('runs', 2) - st, in_ = Wx('in', 2) - st, fa = Wx('families.', 2) - st;
    const FL = 1160, DAD = { x: 400, s: 0.72 }, KID = { x: 700, s: 0.46 };
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.05, note: 'runs in families (dad + kid + doorway on screen at the cut): a mustached dad and a small kid step out of a dark doorway into daylight side by side; a yellow "passed down" arc arrow draws from the dad\'s head over to the kid\'s on "runs"; both scrunch on "in" and sneeze together on "families" (small puffs to the right); rewatch tag AKA ACHOO SYNDROME (small, top right); tracker top left',
      draw(lt, d, t) {
        K.psHouse(t, { door: [170, 300, 560], floorY: FL, beams: 1, plant: 920 });
        const sn = sneeze(lt, in_, fa, { rec: 0.5 });
        const step = 12 * Math.sin(Math.PI * clamp(lt / 0.5));
        for (const [M, ex] of [[DAD, { stache: true }], [KID, {}]]) {
          const o = { x: M.x + step, y: FL - 620 * M.s + sn.bob * M.s, s: M.s, arm: K.ARM.down, armL: K.ARM.down, eyes: sn.eyes, mouth: sn.mouth, brow: sn.brow, ...ex };
          hero(o, sn.rot);
          if (sn.spray > 0) { const [mx, my] = mouthPt(o, sn.rot); K.sneezeSpray(mx + 20, my, M.s * 1.6, sn.spray, 1, { d0: 50, reach: 160 }); }
        }
        // "passed down" arrow: a yellow arc (ink edge) from the dad's head over to the kid's
        const bk = eo(seg(lt, ru - 0.05, ru + 0.35));
        if (bk > 0) {
          const A = [DAD.x + step + 90, FL - 620 * DAD.s - 480 * DAD.s + 10], B = [KID.x + step + 10, FL - 620 * KID.s - 480 * KID.s - 30], Cc = [640, 240];
          const Q = (u) => [(1 - u) * (1 - u) * A[0] + 2 * (1 - u) * u * Cc[0] + u * u * B[0], (1 - u) * (1 - u) * A[1] + 2 * (1 - u) * u * Cc[1] + u * u * B[1]];
          const pts = []; for (let i = 0; i <= 24 * bk; i++) pts.push(Q(i / 24));
          if (pts.length > 1) { line(pts, C.ink, 26); line(pts, C.yellow, 13); }
          if (bk > 0.97) { const e = Q(1), p = Q(0.9), an = Math.atan2(e[1] - p[1], e[0] - p[0]);
            ctx.save(); ctx.translate(e[0], e[1]); ctx.rotate(an); ctx.beginPath(); ctx.moveTo(22, 0); ctx.lineTo(-24, -26); ctx.lineTo(-24, 26); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 7; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
        }
        scr(() => { K.pill('AKA ACHOO SYNDROME', 790, 200, 32, C.white, C.ink, pop(lt, 0.15, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + ru, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + fa, 'boing', { gain: 0.3 }); cue(st + fa + 0.05, 'pop', { gain: 0.25 });
  }

  // ── street hero with a coffee mug (lines 3a, 3b) ──
  const streetHero = (t, lt, { x, s, ah, ch, squint = 1e9, walk = 1, yc = null }) => {
    const sn = sneeze(lt, ah, ch, { rec: 0.6 });
    if (lt < ah && lt > squint) { sn.eyes = 'squeeze'; sn.mouth = 'flat'; sn.brow = 0.6; }
    const wb = walk * Math.sin(t * 7);
    const ARMC = { e: [205, 10], h: [120, -60] };
    const o = { x: x + 4 * wb, y: (yc ?? 1160 - 620 * s) + sn.bob * s - 5 * Math.abs(wb) * s, s, arm: ARMC, armL: K.ARM.down, eyes: sn.eyes, mouth: sn.mouth, brow: sn.brow, step: 0.1 * wb };
    hero(o, sn.rot);
    // mug in his right hand (hand drawn over the handle), sloshing on the sneeze
    const c = Math.cos(sn.rot), si = Math.sin(sn.rot), L = (px, py) => [o.x + (px * c - py * si) * s, o.y + (px * si + py * c) * s];
    const [hx, hy] = L(ARMC.h[0], ARMC.h[1]), slosh = sn.spray > 0 ? Math.sin(Math.PI * clamp(sn.spray * 1.6)) : 0;
    ctx.save(); ctx.translate(hx, hy); ctx.rotate(-0.22 * slosh); K.psCup(-44 * s, -30 * s, 0.95 * s, 0); ell(0, 0, 34 * s, 28 * s, C.skin); ell(-10 * s, -20 * s, 16 * s, 10 * s, C.skin, -0.5); ctx.restore();
    if (sn.spray > 0) { const [mx, my] = mouthPt(o, sn.rot); K.sneezeSpray(mx + 30 * s, my, 1.6 * s / 0.8, sn.spray, 1, { d0: 50, reach: 170 }); }
    return o;
  };

  // ── 5 · RELATABLE "Ever squinted into sunshine and sneezed," (sunny street, hero with coffee squints, sneezes) ──
  {
    const st = at('ever', 3), sq = Wx('squinted', 3) - st, su = Wx('sunshine', 3) - st, an = Wx('and', 3) - st, sn = Wx('sneezed,', 3) - st;
    add({ id: 'S05', at: st, cam: [480, 700], zoom: 0.06, note: 'relatable, new place (street + hero on screen at the cut): a sunny street, the hero walks with a coffee mug in his hand; he squints on "squinted", the light beams + warm wash swell on "sunshine" (from off-frame right: no sun disc, he never looks up), glare ticks; he scrunches on "and" and sneezes on "sneezed" (head forward, puff to the right, the coffee cup jolts); tracker top left',
      draw(lt, d, t) {
        K.psStreet(t, { ground: 1160, glare: 0.45 + 0.55 * eo(seg(lt, su - 0.05, su + 0.3)) });
        const o = streetHero(t, lt, { x: 430, s: 0.78, ah: an, ch: sn, squint: sq - 0.03, walk: lt < an ? 1 : 0 });
        K.psGlare(o.x + 140 * o.s, o.y - 350 * o.s, 0.7, lt > sq ? 1 : 0.4, t, 0);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sq, 'tock', { gain: 0.2 }); cue(st + su, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + sn, 'boing', { gain: 0.35 }); cue(st + sn + 0.1, 'plop', { gain: 0.2 });
  }

  // ── 6 · "then sneezed again?" (closer on the street: the second sneeze, bigger) ──
  {
    const st = at('then', 3), sn = Wx('sneezed', 3, 1) - st, ag = Wx('again?', 3) - st;
    add({ id: 'S06', at: st, cam: [470, 560], zoom: 0.08, note: 'closer (hero on screen at the cut, still recovering from sneeze 1): the same sunny street, the hero bigger; he scrunches again at once and sneezes again on "sneezed" (bigger puff, the cup jolts); a bounce on "again"; tracker top left',
      draw(lt, d, t) {
        K.psStreet(t, { ground: 1160, glare: 1 });
        const o = streetHero(t, lt, { x: 470, s: 1.2, ah: 0.02, ch: sn, walk: 0, yc: 1000 });
        K.psGlare(o.x + 140 * o.s, o.y - 350 * o.s, 0.9, 1, t, 0);
        if (lt > ag - 0.05) K.tlWobble(o.x, o.y - 350 * o.s, 1.5, t, 1 - seg(lt, ag + 0.3, ag + 0.6), [-1, 1]);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sn, 'boing', { gain: 0.4 }); cue(st + sn + 0.1, 'plop', { gain: 0.25 }); cue(st + ag, 'pop', { gain: 0.25 });
  }

  // ── 7 · "Camera flashes" (dim party: a tripod camera flashes, the hero sneezes) ──
  {
    const st = at('camera', 4), fl = Wx('flashes', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.05, note: 'clue vs heat (camera + hero on screen at the cut): a dim party (bunting, balloons), a tripod camera (left, lens at the hero; a small yellow bolt sticker on its flash = the rewatch clue: no sun anywhere) fires on "flashes" (white burst + room flash); the hero (right) scrunches and sneezes at once; tracker top left',
      draw(lt, d, t) {
        const f = lt > fl - 0.02 ? Math.max(0, 1 - seg(lt, fl + 0.05, fl + 0.3)) : 0;
        K.psParty(t, { floorY: 1160, flash: f });
        K.psCamera(250, 700, 1.0, { flash: f, legs: 450, t });
        const sn = sneeze(lt, fl + 0.02, fl + 0.3, { rec: 0.5 });
        const o = { x: 770, y: 1160 - 620 * 0.78 + sn.bob * 0.78, s: 0.78, arm: K.ARM.down, armL: K.ARM.down, eyes: lt < fl ? 'n' : sn.eyes, mouth: lt < fl ? 'smile' : sn.mouth, brow: sn.brow };
        hero(o, sn.rot);
        if (sn.spray > 0) { const [mx, my] = mouthPt(o, sn.rot); K.sneezeSpray(mx + 20, my, 1.7, sn.spray, 1, { d0: 50, reach: 120 }); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fl, 'pop', { gain: 0.5 }); cue(st + fl + 0.02, 'sparkle', { dur: 0.3, gain: 0.3 });
  }

  // ── 8 · "and bright lamps set some people off too." (night desk: the lamp clicks on, he squints and sneezes on "off") ──
  {
    const st = at('and', 4), la = Wx('lamps', 4) - st, se = Wx('set', 4) - st, of = Wx('off', 4) - st, to = Wx('too.', 4) - st;
    const DM = { x: 650, y: 880, s: 0.9 }, DESK = 1000;
    const ARMD = { e: [190, 40], h: [110, 118] };
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.05, note: 'night desk (hero + lamp on screen at the cut): a dark room, the hero reading at a desk, a desk lamp (left) off; on "lamps" it clicks on (yellow click ticks, flat light cone onto the book, room lifts), he squints; he scrunches on "set" and sneezes on "off" (puff to the right); tracker top left',
      draw(lt, d, t) {
        const on = lt > la - 0.03 ? 1 : 0;
        ctx.fillStyle = K.PSX.hall; ctx.fillRect(-300, -300, W + 600, H + 600);
        rr(690, 250, 300, 340, 10); ctx.fillStyle = '#2C3D58'; ctx.fill(); rr(706, 266, 268, 308, 6); ctx.fillStyle = '#0F1A2C'; ctx.fill();
        circle(900, 350, 40, '#F4EBC8'); circle(918, 338, 36, '#0F1A2C'); circle(760, 320, 5, '#F4EBC8'); circle(800, 500, 5, '#F4EBC8');
        ctx.fillStyle = '#142034'; ctx.fillRect(-300, 1160, W + 600, H);
        tint(0.22 * on, '#FFF3C4');
        K.psLamp(250, DESK, 0.95, { on, click: on ? 1 - seg(lt, la + 0.25, la + 0.6) : 0, ang: 1.0, len: 430, spread: 0.32 });
        const sn = sneeze(lt, se, of, { rec: 0.5 });
        if (lt < se && on) { sn.eyes = 'squeeze'; sn.mouth = 'flat'; }
        const o = { x: DM.x, y: DM.y + sn.bob * DM.s, s: DM.s, arm: ARMD, armL: ARMD, eyes: sn.eyes, mouth: sn.mouth, brow: sn.brow, noLegs: true, lookY: lt < la ? 1 : 0 };
        hero(o, sn.rot);
        K.psDesk(80, 1000, DESK, 1160);
        // open book in front of him
        rr(DM.x - 150, DESK - 34, 300, 40, 8); ctx.fillStyle = '#DCD6CB'; ctx.fill(); rr(DM.x - 146, DESK - 40, 142, 36, 6); ctx.fillStyle = C.white; ctx.fill(); rr(DM.x + 4, DESK - 40, 142, 36, 6); ctx.fill();
        for (const sd of [-1, 1]) { const hx = DM.x + sd * ARMD.h[0] * DM.s, hy = DM.y + ARMD.h[1] * DM.s; ell(hx, hy - 8, 34 * DM.s, 28 * DM.s, C.skin); }
        if (on && lt > la && lt < se) K.psGlare(DM.x - 110 * DM.s, DM.y - 350 * DM.s - 20, 0.7, 1, t, Math.PI);
        if (sn.spray > 0) { const [mx, my] = mouthPt(o, sn.rot); K.sneezeSpray(mx + 20, my, 1.8, sn.spray, 1, { d0: 50, reach: 140 }); }
        if (lt > to - 0.05) K.tlWobble(DM.x, DM.y - 350 * DM.s, 1.2, t, 1 - seg(lt, to + 0.2, to + 0.45), [-1, 1]);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + la, 'tock', { gain: 0.4 }); cue(st + la + 0.02, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + of, 'boing', { gain: 0.35 }); cue(st + to, 'pop', { gain: 0.2 });
  }

  // x-ray head placement (lines 5-6a)
  const XH = { x: 460, y: 820, s: 1.35 };
  const greyRing = (x, y, rx, ry, a) => { if (a <= 0) return; ctx.save(); ctx.globalAlpha = clamp(a); ctx.beginPath(); ctx.ellipse(x, y, rx, ry, -0.12, 0, TAU); ctx.lineWidth = 22; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 12; ctx.strokeStyle = '#9AA0A8'; ctx.stroke(); ctx.restore(); };

  // ── 9 · RE-HOOK "But here's the weird part:" (close on his face, push to the eye, a cyan iris-wipe into the x-ray head) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st;
    const FM = { x: 600, y: 1440, s: 2.1 }, EYE = [FM.x + 40 * FM.s, FM.y - 350 * FM.s + 6 * FM.s];
    add({ id: 'S09', at: st, cam: EYE, zoom: 0.3, note: 'RE-HOOK, clear change (face on screen at the cut): the hero close in the sunlit doorway, curious look to camera, the camera pushes into his eye; on "weird" a cyan-ringed circle wipes open from his eye to the x-ray view: a side x-ray head (navy, cyan outline, pink brain, eye, nose cavity); a soft bounce on "part"; tracker top left',
      draw(lt, d, t) {
        K.psHouse(t, { door: HDOOR, floorY: 2050, beams: 1 });
        hero({ x: FM.x, y: FM.y, s: FM.s, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: 'flat', brow: 0.9, look: 0.3 });
        const w = eio(seg(lt, we - 0.05, we + 0.4));
        scr(() => {
          if (w > 0) {
            const R = lerp(20, 1400, w);
            ctx.save(); ctx.beginPath(); ctx.arc(540, 760, R, 0, TAU); ctx.clip();
            ctx.fillStyle = C.xnavy; ctx.fillRect(0, 0, W, H);
            K.psXrayHead(XH.x, XH.y, XH.s * (1 + 0.03 * blip(lt, pa, 0.35)), { t });
            ctx.restore();
            if (w < 1) { ctx.beginPath(); ctx.arc(540, 760, R, 0, TAU); ctx.lineWidth = 26; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.lineWidth = 14; ctx.strokeStyle = C.cyan; ctx.stroke(); }
          }
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + we, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + pa, 'boing', { gain: 0.2 });
  }

  // ── 10 · "it starts in your brain, not your nose." (x-ray head: brain lights up + BRAIN tag; nose gets a grey ring + X) ──
  {
    const st = at('it', 5), sa = Wx('starts', 5) - st, br = Wx('brain,', 5) - st, no = Wx('nose.', 5) - st;
    add({ id: 'S10', at: st, cam: [420, 760], zoom: 0.03, note: 'brain not nose (x-ray head on screen at the cut): a yellow signal flickers in the brain on "starts"; the brain lights up (flat yellow glow + sparkles) with a BRAIN tag on "brain"; on "nose" the nose cavity gets a grey ring and a grey X (calm, not irritated); tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const lit = eo(seg(lt, br - 0.05, br + 0.25));
        const P = K.psXrayHead(XH.x, XH.y, XH.s, { t, brainLit: Math.max(lit, 0.35 * blip(lt, sa, 0.5)) });
        const nr = pop(lt, no - 0.03, 0.3);
        greyRing(P.nose[0], P.nose[1] + 8 * XH.s, 84 * XH.s, 32 * XH.s, nr);
        K.clXBadge(P.nose[0] + 150 * XH.s - 40, P.nose[1] - 30 * XH.s - 40, 0.8, nr);
        const nl = pop(lt, no - 0.03, 0.3);
        if (nl > 0) { line([[P.nose[0], 1040], [P.nose[0], P.nose[1] + 60]], C.white, 8); K.pill('NOSE', P.nose[0], 1070, 50, C.white, C.ink, nl); }
        const tg = pop(lt, br - 0.03, 0.3);
        if (tg > 0) { ctx.save(); ctx.globalAlpha = clamp(tg); line([[P.brain[0], 300], [P.brain[0], P.brain[1] - 150]], C.white, 8); ctx.restore(); K.pill('BRAIN', P.brain[0], 280, 50, C.yellow, C.ink, tg); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sa, 'tock', { gain: 0.2 }); cue(st + br, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(st + br + 0.02, 'pop', { gain: 0.3 }); cue(st + no, 'slam', { gain: 0.3 });
  }

  // ── 11 · "Leading theory:" (x-ray head, the camera pushes toward the eye + nose; THEORY pill) ──
  {
    const st = at('leading', 6), th = Wx('theory:', 6) - st;
    add({ id: 'S11', at: st, cam: [640, 800], zoom: 0.14, note: 'hedge (x-ray head on screen at the cut): the camera pushes toward the eye and nose; THEORY pill (white, y 300, screen coords) pops on "theory" (a theory, not a fact); tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.psXrayHead(XH.x, XH.y, XH.s, { t, eyeRing: blip(lt, th + 0.1, 0.6) * 0.0 });
        scr(() => { K.pill('THEORY', 560, 300, 64, C.white, C.ink, pop(lt, th - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.7, gain: 0.2 }); cue(st + th, 'pop', { gain: 0.4 });
  }

  // ── 12 · "eye and nose nerves get their signals crossed." (close-up nerve map: the two nerves, a signal, the cross-talk zap) ──
  {
    const st = at('eye', 6), ey = Wx('eye', 6) - st, no = Wx('nose', 6) - st, ne = Wx('nerves', 6) - st, si = Wx('signals', 6) - st, cr = Wx('crossed.', 6) - st;
    add({ id: 'S12', at: st, cam: [560, 700], zoom: 0.04, note: 'crossed signals (close-up inside the head on screen at the cut: brain left, eye upper right, nose cavity lower right, cyan face profile): the eye nerve draws from the eye to the brain on "eye" (EYE NERVE tag above it), the nose nerve from the nose to the brain on "nose" (NOSE NERVE tag below it); both bounce on "nerves"; a yellow signal runs down the eye nerve on "signals" and a yellow zap jumps across into the nose nerve on "crossed", whose signal then runs to the brain; THEORY pill stays (top); tracker top left',
      draw(lt, d, t) {
        const zap = eo(seg(lt, cr - 0.05, cr + 0.15));
        // map shrunk a little toward the nose so the lit brain keeps a >= 30 px left margin
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.save(); ctx.translate(945, 700); ctx.scale(0.95, 0.95); ctx.translate(-945, -700);
        const P = K.psNerveMap({ t, eyeN: eio(seg(lt, ey - 0.03, ey + 0.3)), noseN: eio(seg(lt, no - 0.03, no + 0.3)), eyeHi: seg(lt, ey - 0.03, ey + 0.35), noseHi: seg(lt, no - 0.03, no + 0.35),
          sigE: lt > si - 0.03 && lt < cr + 0.05 ? seg(lt, si - 0.03, cr) * 0.45 : -1, sigN: lt > cr + 0.1 ? Math.min(1, 0.36 + seg(lt, cr + 0.1, cr + 0.55) * 0.64) : -1,
          zap: zap * (lt < cr + 0.6 ? 1 : 1 - seg(lt, cr + 0.6, cr + 0.8)), brainLit: 0.6 * seg(lt, cr + 0.5, cr + 0.7) });
        const bo = 1 + 0.06 * blip(lt, ne, 0.35);
        K.pill('EYE NERVE', 570, 462, 38, C.pink, C.white, pop(lt, ey + 0.05, 0.3) * bo);
        K.pill('NOSE NERVE', 560, 905, 38, C.pink, C.white, pop(lt, no + 0.05, 0.3) * bo);
        ctx.restore();
        scr(() => { K.pill('THEORY', 560, 300, 64, C.white, C.ink, 1); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + ey, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + no, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + ne, 'boing', { gain: 0.2 }); cue(st + si, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + cr, 'slam', { gain: 0.35 }); cue(st + cr + 0.02, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 13 · ANSWER "The trigger? Brightness:" (doorway: big pills back; B check on "Brightness", A grey X) ──
  const CMT0 = Wx('brightness:', 7) + 0.2, CMT1 = CMT0 + 1.5, CMT = [540, 640];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  {
    const st = at('the', 7), tr = Wx('trigger?', 7) - st, BR = Wx('brightness:', 7) - st;
    const AM = { x: 640, y: 1440, s: 1.2 };
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.03, note: 'ANSWER (71%; pills + hero + doorway on screen at the cut): the sunlit doorway, the hero medium (low, right); the big pills grow back (A y 300, B y 450) and hold through "The trigger?" (both pulse once); on "Brightness" B gets the green check, A the grey X + dims, the beams flare and he scrunches; silent COMMENT A OR B (48 px, 1.5 s, y 640) from 0.2 s after "Brightness"',
      draw(lt, d, t) {
        K.psHouse(t, { door: HDOOR, floorY: 2050, beams: 1 + 0.6 * eo(seg(lt, BR, BR + 0.2)) });
        const sq = lt > BR + 0.05;
        const o = { x: AM.x, y: AM.y, s: AM.s, arm: K.ARM.down, armL: K.ARM.down, eyes: sq ? 'squeeze' : 'n', mouth: sq ? 'o' : 'flat', brow: sq ? 0.9 : 0.6, look: -0.5 };
        hero(o);
        if (sq) K.psGlare(o.x + 150 * AM.s, o.y - 350 * AM.s, 0.8, 1, t, 0);
        scr(() => {
          const x0 = (W - wMax() - 90) / 2, q = blip(lt, tr + 0.05, 0.4);
          AB({ a: [x0, 300], b: [x0, 450], sc: lerp(0.5, 1, eob(seg(lt, 0, 0.16))) }, { ha: q, hb: q, check: pop(lt, BR, 0.3), wrong: pop(lt, BR + 0.12, 0.3), dimA: eo(seg(lt, BR + 0.12, BR + 0.4)) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'tock', { gain: 0.2 }); cue(st + tr, 'tock', { gain: 0.25 }); cue(st + BR, 'slam', { gain: 0.45 }); cue(st + BR + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + BR + 0.12, 'tock', { gain: 0.3 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 14 · "a sudden jump from dark to light." (inside the dim hall: he walks to the bright door; the meter jumps dark → light) ──
  {
    const st = at('a', 7), ju = Wx('jump', 7) - st, da = Wx('dark', 7) - st, li = Wx('light.', 7) - st;
    const HD = [700, 330, 300];
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.05, note: 'dark → light (hall + hero + meter on screen at the cut): inside the dim hall, the hero walks toward the bright open door (right); a brightness meter (moon icon → light-burst icon, y 190) sits low; he steps up on "jump", the moon end bounces on "dark"; on "light" he reaches the door, daylight floods the hall, the meter jumps to full (yellow) and he scrunches ("ah-"); COMMENT A OR B stays until 1.5 s after the answer',
      draw(lt, d, t) {
        const fl = eo(seg(lt, li - 0.05, li + 0.15));
        K.psHall(t, { door: HD, floorY: 1160, flood: fl });
        const wk = eio(seg(lt, 0, li)), x = lerp(300, 700, wk), wb = lt < li ? Math.sin(t * 8) : 0, s = 0.8;
        const sq = lt > li + 0.02;
        const o = { x: x + 4 * wb, y: 1160 - 620 * s - 6 * Math.abs(wb) - 30 * blip(lt, ju - 0.03, 0.35), s, step: 0.12 * wb, arm: K.ARM.down, armL: K.ARM.down, eyes: sq ? 'squeeze' : 'n', mouth: sq ? 'o' : 'smile', brow: sq ? 0.9 : 0.3, look: 1 };
        hero(o);
        if (sq) K.psGlare(o.x + 150 * s, o.y - 350 * s, 0.6, 1, t, 0);
        scr(() => { K.psMeter(540, 190, 560, { v: lerp(0.06, 1, eo(seg(lt, li - 0.05, li + 0.15))), sc: pop(lt, 0.03, 0.2), hiL: seg(lt, da - 0.03, da + 0.35), hiR: seg(lt, li - 0.03, li + 0.35), t }); comment(t); });
      } });
    cue(st, 'whoosh'); cue(st + ju, 'boing', { gain: 0.2 }); cue(st + da, 'tock', { gain: 0.25 }); cue(st + li, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(st + li + 0.02, 'slide', { dur: 0.3, gain: 0.2 });
  }

  // ── 15 · SAFETY "Harmless, but risky behind the wheel." (driver out of a tunnel into daylight: squint; no crash) ──
  {
    const st = at('harmless,', 8), ha = Wx('harmless,', 8) - st, ri = Wx('risky', 8) - st, wh = Wx('wheel.', 8) - st;
    const DR = { x: 540, y: 880, s: 1.0 }, WHC = [540, 995], WR = 135;
    const ARMW = { e: [205, 40], h: [112, 52] };
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.04, note: 'safety (driver + wheel on screen at the cut): seen through the windshield, the hero drives calm through a tunnel (orange lamps stream past the windows), both hands on the wheel; HARMLESS pill + green check on "Harmless"; on "risky" the car leaves the tunnel: daylight floods in from the right, he squints hard, a red warning triangle pops (right); yellow ring on the wheel on "wheel"; + FOLLOW pops top left on "Harmless"; no crash, no accident imagery',
      draw(lt, d, t) {
        const out = eo(seg(lt, ri - 0.05, ri + 0.2));
        K.psCabin(t, { tunnel: 1 - out, flood: out, seatX: 540, seatY: 360 });
        const sq = lt > ri;
        const o = { x: DR.x, y: DR.y, s: DR.s, arm: ARMW, armL: ARMW, eyes: sq ? 'squeeze' : 'n', mouth: sq ? 'flat' : 'smile', brow: sq ? 0.9 : 0.2 };
        hero(o);
        K.psDash(1060);
        K.psWheel(WHC[0], WHC[1], WR, 0.03 * Math.sin(t * 2));
        for (const sd of [-1, 1]) { const hx = DR.x + sd * ARMW.h[0] * DR.s, hy = DR.y + ARMW.h[1] * DR.s; ell(hx, hy, 34, 28, C.skin); ell(hx - sd * 6, hy - 20, 16, 10, C.skin, sd * -0.5); }
        if (sq) K.psGlare(o.x + 150, o.y - 350, 0.8, 1, t, 0);
        K.hiRing(WHC[0], WHC[1], WR + 14, WR + 14, pop(lt, wh - 0.03, 0.3) * (1 - seg(lt, wh + 0.6, wh + 0.8)));
        const wk = pop(lt, ri - 0.03, 0.3);
        if (wk > 0) K.warning(880, 600, 0.45 * wk);
        scr(() => {
          const hp = pop(lt, ha - 0.03, 0.3);
          K.pill('HARMLESS', 520, 300, 56, C.white, C.ink, hp);
          K.checkMark(760, 300, 0.7, pop(lt, ha + 0.15, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + ha, 'pop', { gain: 0.35 }); cue(st + ha + 0.15, 'pop', { gain: 0.3 }); cue(FOL, 'pop', { gain: 0.25 }); cue(st + ri, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + ri + 0.05, 'alarm', { dur: 0.5, gain: 0.2 }); cue(st + wh, 'pop', { gain: 0.3 });
  }

  // ── 16 · TEASE "Next Body File: stop spinning, and you still feel like" (dim hall: swivel-chair spin, stop, dizzy) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, sp = Wx('stop', 9) - st, sl = Wx('still', 9) - st, fe = Wx('feel', 9) - st;
    const CX = 420, FL = 1160, CS = 0.8, HS = 0.8;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.05, note: 'tease (cut on "Next"; chair + hero on screen at the cut): the dim hall (bright door right), the hero spins fast on a swivel chair (squashing front/back views, ink swoosh arcs), slowing to a stop facing us on "stop"; dizzy: spiral eyes, wavy mouth, little yellow stars circling his head, he sways harder on "still" / "feel"; NEXT pill + spin badge pop at lt 0.05, BODY FILES on "Body"; + FOLLOW stays; no x-ray ear, no fluid',
      draw(lt, d, t) {
        K.psHall(t, { door: [760, 360, 260], floorY: FL, flood: 0 });
        const u = clamp(lt / sp), ang = 3 * TAU * (1 - (1 - u) * (1 - u)), c = Math.cos(ang), spinning = lt < sp;
        const sway = spinning ? 0 : (0.05 + 0.05 * seg(lt, sl - 0.1, sl + 0.3)) * Math.sin((lt - sp) * 6);
        ctx.save(); ctx.translate(CX, FL); ctx.rotate(sway); ctx.scale(spinning ? 0.85 + 0.15 * Math.abs(c) : 1, 1); ctx.translate(-CX, -FL);
        K.psChair(CX, FL, CS, 'back');
        K.psChair(CX, FL, CS, 'base');
        const o = { x: CX, y: FL - 300 * CS - 180 * HS + 8, s: HS, sit: true, arm: { e: [200, 60], h: [170, 150] }, armL: { e: [200, 60], h: [170, 150] }, eyes: spinning ? 'squeeze' : 'spiral', spin: t, mouth: spinning ? 'smile' : 'wavy', brow: spinning ? 0.6 : 0.4 };
        K.man(o);
        if (spinning && c < 0) K.psBackHead(o);
        ctx.restore();
        if (spinning) { ctx.save(); ctx.globalAlpha = 0.8 * (1 - seg(lt, sp - 0.4, sp)); ctx.lineCap = 'round'; ctx.strokeStyle = C.ink; ctx.lineWidth = 10;
          for (const sd of [-1, 1]) for (const r of [215, 260]) { const a = (sd > 0 ? 0 : Math.PI) + 0.25 * Math.sin(ang + r); ctx.beginPath(); ctx.ellipse(CX, 800, r, r, 0, a - 0.4, a + 0.4); ctx.stroke(); } ctx.restore(); }
        else {
          const hx = CX + Math.sin(sway) * (FL - (o.y - 350 * HS)), hy = o.y - 350 * HS - 150 * HS;
          for (let i = 0; i < 3; i++) { const a = (t * 4 + i * TAU / 3); K.sparkle4(hx + Math.cos(a) * 130, hy - 40 + Math.sin(a) * 26, 18, pop(lt, sp + 0.05, 0.3), t); }
          K.tlWobble(hx, o.y - 350 * HS, 1.1, t, seg(lt, fe - 0.1, fe + 0.2), [-1, 1]);
        }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + 0.1, 'slide', { dur: 1.1, gain: 0.25 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + sp, 'thud', { gain: 0.35 }); cue(st + sl, 'boing', { gain: 0.2 });
  }

  // ── 17 · LOOP "you're turning." → the frame-1 close-up: he staggers out of the doorway, the light hits, "ah-" = frame 1 + end card ──
  {
    const st = at("you're", 9), HOOK_CAM = [540, 900], Z = 0;
    add({ id: 'S17', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up on clock t - T_LAST (punch cancelled, zoom 0): the dizzy hero (spiral eyes, swaying) staggers in from the dark doorway (left) into the daylight; at tl -0.5 the light hits him: glare ticks, eyes squeeze, mouth opens ("ah-") = frame 1 (last frame = frame 1 minus the hook pill); end card: BODY FILES + FOLLOW (top left), NEXT + spin badge (top right); no end question',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.8, gain: 0.2 }); cue(T_LAST - 0.5, 'sparkle', { dur: 0.4, gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
