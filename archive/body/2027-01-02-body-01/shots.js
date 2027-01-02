// HOW DO YOUR EYES ADJUST TO THE DARK?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the instant the bedroom light clicks off: navy wall, the hero close (face ~1/3 of the
// frame), his left hand still on the wall switch (yellow click ticks), the other hand groping forward, big wide straining eyes
// (pupils wide, darting); a cyan x-ray pupil lens (right, at eye level, no tail) shows the pupil wide open. "CAN YOU SEE YET?"
// (owner 2026-12-25, meta onscreen_hook) at y 200 from frame 0. The hook scene runs on its own clock tl (frame 1 = tl 0); the
// loop shot draws it on t - T_LAST (zoom 0, punch cancelled): lit room, the hero sneezes, the light clicks off at tl -0.25 →
// last frame = frame 1 minus the hook pill, plus the end card. No silent end question, no MYTH stamp, no share line.
// A/B: big "A  A FEW MINUTES" (short hourglass) / "B  THIRTY MINUTES" (tall hourglass) pop on "few" / "thirty" in line 1, shrink
// into a top-left tracker (lines 2-6, unchanged), grow back in line 7: B gets the check on "thirty" (Wx('thirty', 7), 24.68),
// A the grey X + dims. Silent COMMENT A OR B pill (48 px, 1.5 s) from 0.2 s after it. No clock reading / "30" before line 7.
// words.json: no zero-length words; "or"/"thirty" (L1) and "About"/"thirty" (L7) touch but are in the right order: no fixes.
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

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [945, 122] };
  const FOL = Wx('doctor.', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.sneezeBadge(EC.badge[0], EC.badge[1], 0.48, 0, t, badge);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 62, TA = 'A FEW MINUTES', TB = 'THIRTY MINUTES';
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

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['CAN', 0], ['YOU', 0], ['SEE', 1], ['YET?', 0]], HQY = 200, HQS = 74;
  const HM = { x: 520, y: 1430, s: 2.1 };
  const SW = [128, 700];                                              // wall switch
  const ARM_SW = { e: [235, -170], h: [176, -322] };                  // his left hand on the switch (mirrored by man())
  const ARM_GR = { e: [262, -40], h: [181, -236] };                   // right hand groping forward
  const LENS = { x: 912, y: 590, r: 100 };
  const eyeR = () => [HM.x + 40 * HM.s, HM.y - 350 * HM.s + 4 * HM.s];   // his screen-right eye centre
  // o: lit 0..1 (room light), on 0..1 (switch up), sneeze 0..1 ('ah' .. 'choo'), squeeze 0..1 (eyes shut), lens
  const hookScene = (tl, { lit = 0, on = 0, sneeze = 0, squeeze = 0, lens = true, calm = 0 } = {}) => {
    K.adRoom(lit, { floorY: 2000 });
    const click = tl < -0.25 ? 0 : tl < 0 ? seg(tl, -0.25, -0.15) : 1 - seg(tl, 0, 0.35);
    K.adSwitch(SW[0], SW[1], 1, { on, click });
    const bob = sneeze > 0 ? (sneeze < 0.5 ? -22 * Math.sin(Math.PI * sneeze * 2) : 30 * Math.sin(Math.PI * (sneeze - 0.5) * 2)) : 0;
    const gx = 6 * Math.sin(tl * 2.6), gy = 8 * Math.sin(tl * 3.4 + 1);
    const grope = { e: ARM_GR.e, h: [ARM_GR.h[0] + gx, ARM_GR.h[1] + gy] };
    const o = { x: HM.x, y: HM.y + bob, s: HM.s, arm: grope, armL: ARM_SW, eyes: squeeze > 0.5 ? 'squeeze' : calm ? 'n' : 'wide', mouth: calm ? 'smile' : 'o', brow: squeeze > 0.5 || calm ? 0.2 : 1 };
    K.man(o);
    if (squeeze <= 0.5 && !calm) K.adStrainEyes(o, { pupil: 1, look: 0.75 * Math.sin(tl * 2.2), lookY: 0.3 * Math.sin(tl * 1.3 + 0.6) });
    // open groping hand over his right mitten
    const hx = HM.x + grope.h[0] * HM.s, hy = HM.y + bob + grope.h[1] * HM.s;
    K.adOpenHand(hx + 8, hy - 40, 0.86, { rot: 0.32, t: tl, wig: 1 });
    tint(0.38 * (1 - lit));
    if (lens) {
      K.adPupilLens(LENS.x, LENS.y, LENS.r, { pupil: 1, sc: 1 - lit, t: tl });
    }
  };

  // ── 1 · HOOK "How do your eyes adjust to the dark?" ──
  {
    const EY = Wx('eyes', 0), AD = Wx('adjust', 0), DK = Wx('dark?', 0);
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0, note: 'FRAME 1 = the light just clicked off: navy bedroom wall, the hero close (face ~1/3 of the frame), left hand on the wall switch (yellow click ticks fading), right hand groping forward, big wide straining eyes darting; cyan x-ray pupil lens (right, at eye level, no tail) = pupil wide open; CAN YOU SEE YET? pill (y 200) from frame 0, bounces on "eyes"',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, EY, 0.35) + 0.04 * blip(t, DK, 0.35)));
      } });
    cue(0.0, 'thud', { gain: 0.25 }); cue(EY, 'pop', { gain: 0.3 }); cue(AD, 'slide', { dur: 0.4, gain: 0.15 }); cue(DK, 'pop', { gain: 0.2 });
  }

  // ── 2 · "Lights off tonight:" (wide bedroom: the hero at the switch, the light clicks off on "off") ──
  const G = 1130, HW = { x: 330, s: 0.78 }, HWy = G - 620 * 0.78;
  const ARM_W = { e: [205, -95], h: [196, 10] };
  {
    const st = at('lights', 1), of = Wx('off', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.05, note: 'wide bedroom (hero + room on screen at the cut, lit): the hero stands at the wall switch, hand on it; on "off" the switch flips, click ticks, the room drops to night navy (window moon, bed), his eyes go wide',
      draw(lt, d, t) {
        const dk = eo(seg(lt, of, of + 0.12)), lit = 1 - dk;
        K.adRoom(lit, { floorY: G, win: [640, 300, 300, 340], bed: [540, 500], t });
        K.adSwitch(150, HWy + 20, 0.62, { on: lt < of ? 1 : 0, click: lt > of ? 1 - seg(lt, of + 0.25, of + 0.6) : 0 });
        const o = { x: HW.x, y: HWy, s: HW.s, arm: K.ARM.down, armL: ARM_W, eyes: dk > 0.5 ? 'wide' : 'n', mouth: dk > 0.5 ? 'o' : 'smile', brow: dk > 0.5 ? 1 : 0.2 };
        K.man(o);
        if (dk > 0.5) K.adStrainEyes(o, { pupil: 1, look: 0.6 * Math.sin(t * 2.6) });
        tint(0.3 * dk);
      } });
    cue(st, 'whoosh'); cue(st + of, 'thud', { gain: 0.35 }); cue(st + of + 0.02, 'pop', { gain: 0.25 });
  }

  // ── 3 · GUESS "fully adjusted in a few minutes, or thirty minutes?" (dark, hero groping; big A/B pills above him) ──
  {
    const st = at('fully', 1), fe = Wx('few', 1) - st, th = Wx('thirty', 1) - st, Le1 = T.lines[1].end;
    const GM = { x: 540, y: 1300, s: 1.38 };
    const AL = { e: [250, -120], h: [214, -318] }, AR = { e: [250, -120], h: [214, -318] };
    add({ id: 'S03', at: st, cam: [540, 800], zoom: 0.04, note: 'guess (hero on screen at the cut): dark wall, the hero medium-close with both hands groping, wide eyes darting; big A A FEW MINUTES (short hourglass) pops on "few", B THIRTY MINUTES (tall hourglass) on "thirty" (same size/style, y 240 / 380, above his head); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        K.adRoom(0, { floorY: 2000 });
        const o = { x: GM.x, y: GM.y, s: GM.s, arm: { e: AR.e, h: [AR.h[0] + 6 * Math.sin(t * 2.4), AR.h[1]] }, armL: { e: AL.e, h: [AL.h[0] + 6 * Math.sin(t * 2.1 + 1), AL.h[1]] }, eyes: 'wide', mouth: 'o', brow: 1 };
        K.man(o);
        K.adStrainEyes(o, { pupil: 1, look: 0.8 * Math.sin(t * 2.3), lookY: 0.2 });
        for (const sd of [-1, 1]) { const a = sd < 0 ? o.armL : o.arm; K.adOpenHand(o.x + sd * a.h[0] * o.s, o.y + a.h[1] * o.s - 36, 0.62, { rot: sd * 0.3, t: t + sd, flip: sd < 0 }); }
        tint(0.38);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), x0 = 60, iconK = 1 - eio(seg(k, 0, 0.4)), ix = x0 + wMax() + 122;
          const L1 = { a: [x0, 300], b: [x0, 460], sc: 1 };
          const sA = pop(lt, fe - 0.03, 0.25), sB = pop(lt, th - 0.03, 0.25);
          if (iconK > 0.05) { K.adHourglass(ix, 300, 0.75, { long: false, sc: sA * iconK, t }); K.adHourglass(ix, 460, 0.75, { long: true, sc: sB * iconK, t }); }
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, fe + 0.1, 0.4), hb: blip(lt, th + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + fe, 'pop', { gain: 0.5 }); cue(st + th, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 4 · "First, your pupils widen to let in more light." (macro eye in the dark: pupil opens, moonlight pours in) ──
  {
    const st = at('first,', 2), pu = Wx('pupils', 2) - st, wi = Wx('widen', 2) - st, le = Wx('let', 2) - st, li = Wx('light.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 660], zoom: 0.06, note: 'macro (eye on screen at the cut): night navy with a few stars, a big cyan x-ray lens on the hero\'s eye (front view: iris + pupil), pupil small; bounce on "pupils"; the pupil opens wide on "widen"; pale yellow light beams pour into it on "let in" / "light"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = '#16233A'; ctx.fillRect(-300, -300, W + 600, H + 600);
        for (let i = 0; i < 12; i++) { const x = 70 + ((i * 211) % 940), y = 260 + ((i * 137) % 860); if (Math.hypot(x - 540, y - 660) < 400) continue; circle(x, y, 5 + (i % 3) * 2, '#F4EBC8'); }
        K.adPupilLens(540, 660, 340, { pupil: eio(seg(lt, wi - 0.05, wi + 0.4)), rays: eo(seg(lt, le - 0.05, li + 0.2)), t, sc: pop(lt, 0, 0.18) * (1 + 0.04 * blip(lt, pu, 0.35)) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + pu, 'pop', { gain: 0.3 }); cue(st + wi, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + le, 'sparkle', { dur: 0.6, gain: 0.2 });
  }

  // ── 5 · RELATABLE "Ever walked into a dark movie theater, totally blind?" ──
  {
    const st = at('ever', 3), wa = Wx('walked', 3) - st, da = Wx('dark', 3) - st, th = Wx('theater,', 3) - st, bl = Wx('blind?', 3) - st;
    const TM = { x: 540, s: 0.72 }, TG = 1120, TMy = TG - 620 * 0.72;
    const AP = { e: [240, -150], h: [200, -250] };
    add({ id: 'S05', at: st, cam: [540, 620], zoom: 0.06, note: 'relatable, new place (theater + hero on screen at the cut): a dark movie theater, pale screen up top, maroon seat rows, aisle step lights; the hero shuffles down the aisle toward us, both hands groping, wide eyes; the room darkens on "dark", bounce on "theater"; on "blind" his eyes dart fast and the gloom deepens (face stays readable); tracker top left',
      draw(lt, d, t) {
        K.adTheater(t, { light: 0 });
        tint(0.25 + 0.2 * eo(seg(lt, da - 0.05, da + 0.3)) + 0.12 * eo(seg(lt, bl - 0.05, bl + 0.2)), '#05080F');
        const walk = lt > wa - 0.1 ? 1 : 0.4, sh = Math.sin(t * 7) * walk, bo = 1 + 0.03 * blip(lt, th, 0.35);
        const o = { x: TM.x + 6 * sh, y: TMy - 6 * Math.abs(sh), s: TM.s * bo, step: 0.12 * sh, arm: { e: AP.e, h: [AP.h[0], AP.h[1] + 10 * sh] }, armL: { e: AP.e, h: [AP.h[0], AP.h[1] - 10 * sh] }, eyes: 'wide', mouth: 'o', brow: 1 };
        K.man(o);
        const fast = lt > bl - 0.05 ? 7 : 2.4;
        K.adStrainEyes(o, { pupil: 1, look: 0.85 * Math.sin(t * fast), lookY: 0.2 });
        for (const sd of [-1, 1]) { const a = sd < 0 ? o.armL : o.arm; K.adOpenHand(o.x + sd * a.h[0] * o.s, o.y + a.h[1] * o.s - 26, 0.36, { rot: sd * 0.25, t: t + sd, flip: sd < 0 }); }
        tint(0.18, '#05080F');
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + wa, 'slide', { dur: 0.8, gain: 0.15 }); cue(st + da, 'tock', { gain: 0.25 }); cue(st + th, 'boing', { gain: 0.2 }); cue(st + bl, 'thud', { gain: 0.3 });
  }

  // retina lens geometry (world coords; camera pushes gently)
  const RL = { x: 540, y: 700, r: 360 };
  const lensTag = (text, tx, ty, lx, ly, sc, size = 40, bg = C.ink) => { if (sc <= 0) return; ctx.save(); ctx.globalAlpha = clamp(sc); line([[tx, ly + size * 0.8], [tx, ty - 14]], C.white, 8); ctx.restore(); K.pill(text, lx, ly, size, bg, C.white, sc); };

  // ── 6 · "Your cones, the color cells, adapt over the first few minutes." (x-ray retina: cones flicker on in colour, settle) ──
  {
    const st = at('your', 4), co = Wx('cones,', 4) - st, cl = Wx('color', 4) - st, ad = Wx('adapt', 4) - st, fi = Wx('first', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.05, note: 'x-ray retina lens (on screen at the cut): a row of photoreceptors on a pink base layer: fat cones + slim grey rods (dim: the rods are the rewatch plant); cones bounce on "cones", tips light up red/green/blue on "color", flicker then settle on "adapt"; CONES: FIRST FEW MIN tag (inside the lens top, leader to the middle cone) on "first"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const R = K.adRetinaLens(RL.x, RL.y, RL.r, { pattern: 'rcrrcrrcr', coneLit: eo(seg(lt, cl - 0.05, cl + 0.3)) * 0.55 + eo(seg(lt, co - 0.05, co + 0.3)) * 0.45, flick: blip(lt, ad - 0.05, 0.9), hiC: seg(lt, co - 0.03, co + 0.4), t, sc: pop(lt, 0, 0.18) });
        lensTag('CONES: FIRST FEW MIN', R.cone[0], R.cone[1], 540, 470, pop(lt, fi - 0.03, 0.3), 36);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.35 }); cue(st + cl, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + ad, 'tock', { gain: 0.2 }); cue(st + fi, 'pop', { gain: 0.35 });
  }

  // ── 7 · RE-HOOK "But here's the twist:" (zoom out to the whole eye, then dive into the retina at the back) ──
  {
    const st = at('but', 5), tw = Wx('twist:', 5) - st;
    add({ id: 'S07', at: st, cam: [470, 700], zoom: 0.16, note: 'RE-HOOK, clear change (eye section on screen at the cut): the x-ray side view of the whole eyeball, the camera pushes in toward the retina lining the back wall (ring stays inside the frame); the retina lights up with sparkles on "twist"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.dkEyeSection(540, 700, 320, { lit: eo(seg(lt, tw - 0.05, tw + 0.2)), t, sc: pop(lt, 0, 0.16) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + tw, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 8 · "real night vision belongs to your slower rods." (deeper: many slim rods, asleep; moon badge; RODS tag) ──
  const RP = 'rrrcrrrrcrrr';
  {
    const st = at('real', 5), ni = Wx('night', 5) - st, be = Wx('belongs', 5) - st, sl = Wx('slower', 5) - st, ro = Wx('rods.', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 700], zoom: 0.05, note: 'rods (lens on screen at the cut): deeper retina lens: many slim grey rods, only two cones; a moon + stars icon pops in the lens top on "night"; rods bounce on "belongs", a faint slow glow on "slower"; RODS: LOW LIGHT tag (leader to the middle rod top) on "rods"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const R = K.adRetinaLens(RL.x, RL.y, RL.r, { pattern: RP, coneLit: 0.25, rodLit: 0.25 * eio(seg(lt, sl, d)), hiR: seg(lt, be - 0.03, be + 0.45), t, sc: pop(lt, 0, 0.16) });
        const mk = pop(lt, ni - 0.03, 0.3);
        if (mk > 0) { ctx.save(); ctx.translate(880, 300); ctx.scale(mk, mk); circle(0, 0, 44, '#F4EBC8'); circle(20, -12, 40, C.xnavy); for (const [dx, dy, r] of [[-70, -20, 7], [-50, 30, 5], [60, 40, 6]]) circle(dx, dy, r, '#F4EBC8'); ctx.restore(); }
        lensTag('RODS: LOW LIGHT', R.rod[0], R.rod[1], 540, 450, pop(lt, ro - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ni, 'pop', { gain: 0.3 }); cue(st + be, 'boing', { gain: 0.2 }); cue(st + sl, 'slide', { dur: 0.6, gain: 0.15 }); cue(st + ro, 'pop', { gain: 0.35 });
  }

  // ── 9 · "A protein, rhodopsin, switches them on." (pink rhodopsin blobs dock into the rods; the rods light up) ──
  {
    const st = at('a', 6), pr = Wx('protein,', 6) - st, rh = Wx('rhodopsin,', 6) - st, sw = Wx('switches', 6) - st, on = Wx('on.', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.05, note: 'rhodopsin (lens on screen at the cut): the same rod lens; pink protein blobs drop in and dock into the rods one by one from "protein"; RHODOPSIN tag on "rhodopsin" (leader to the first docked blob); on "switches" the docked rods glow pale with cyan stripes, sparkle on "on"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600);
        const dock = lerp(0.001, 1, seg(lt, pr - 0.05, on + 0.15));
        K.adRetinaLens(RL.x, RL.y, RL.r, { pattern: RP, coneLit: 0.25, rodLit: 0.2 + 0.8 * eo(seg(lt, sw - 0.05, sw + 0.35)), rhodo: dock, t, sc: 1 });
        // the first rod to dock = the middle one (index 5): tag leader straight down to its blob
        const pitch = (2 * RL.r * 0.86) / RP.length, bx = RL.x - RL.r * 0.86 + pitch / 2 + 5 * pitch, by = RL.y + RL.r * 0.5 - RL.r * 0.98 * 0.72 - 4;
        lensTag('RHODOPSIN', bx, by, 540, 450, pop(lt, rh - 0.03, 0.3), 44, C.pink);
        if (lt > on - 0.05) { const a = 1 - seg(lt, on + 0.4, on + 0.8); for (let i = 0; i < 4; i++) K.sparkle4(300 + i * 160, 560 + (i % 2) * 60, 26, a * (0.8 + 0.2 * Math.sin(t * 9 + i)), t + i); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + pr, 'bubbles', { dur: 1.2, gain: 0.15 }); cue(st + rh, 'pop', { gain: 0.35 }); cue(st + sw, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + on, 'pop', { gain: 0.3 });
  }

  // ── bedroom at night (medium): hero looking around; lines 7b, 8 ──
  const BR = { floorY: 1130, win: [600, 290, 300, 330], bed: [520, 520] };
  const nightHero = (t, lt, { look = 1, smile = 0, x = 300, s = 0.8 } = {}) => {
    const o = { x, y: 1130 - 620 * s, s, arm: K.ARM.down, armL: K.ARM.down, eyes: 'wide', mouth: smile > 0.5 ? 'smile' : 'o', brow: smile > 0.5 ? 0.4 : 0.9 };
    K.man(o);
    K.adStrainEyes(o, { pupil: 1, look: look * 0.8 * Math.sin(t * 1.8), lookY: 0 });
    return o;
  };

  // ── 10 · "But rods can't see color." (back in the bedroom, now readable in the dark; the colours drain to grey) ──
  {
    const st = at('but', 6), ro = Wx('rods', 6) - st, ca = Wx("can't", 6) - st, co = Wx('color.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 760], zoom: 0.04, note: 'bedroom (hero + room on screen at the cut): night, but the room now reads (dim): green blanket, orange curtains, blue shirt; he looks around, bounce on "rods"; on "color" every colour drains to grey (whole frame); tracker top left (in colour)',
      draw(lt, d, t) {
        K.adRoom(0.42, { ...BR, t });
        const o = nightHero(t, lt, {});
        tint(0.12);
        const g = eio(seg(lt, co - 0.08, co + 0.35));
        if (g > 0) K.wfDrain(g, 0);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ro, 'pop', { gain: 0.25 }); cue(st + co, 'slide', { dur: 0.5, gain: 0.2 });
  }

  // ── 11 · ANSWER "About thirty minutes to fully adjust." (big pills back: B check on "thirty"; minute clock sweeps to half past) ──
  const CMT0 = Wx('thirty', 7) + 0.2, CMT1 = CMT0 + 1.5, CMT = [710, 1070];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };
  {
    const st = at('about', 7), TH = Wx('thirty', 7) - st, MI = Wx('minutes', 7) - st, FU = Wx('fully', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.03, note: 'ANSWER (74%; pills + hero + clock on screen at the cut): the grey night bedroom, the hero relaxed; big pills back (A y 210, B y 345, above his head); on "thirty" B gets the green check, A the grey X + dims; a timer clock (right, one red hand, no digits) sweeps from 12 to half past from "thirty" to "minutes", ABOUT 30 MIN pill under it on "minutes"; he smiles on "fully"; silent COMMENT A OR B (48 px, 1.5 s, y 1095) from 0.2 s after "thirty"',
      draw(lt, d, t) {
        K.adRoom(0.42, { ...BR, win: null, t });
        nightHero(t, lt, { look: lt < FU ? 1 : 0.2, smile: lt > FU - 0.05 ? 1 : 0, x: 280, s: 0.62 });
        tint(0.12);
        K.wfDrain(1, 0);
        scr(() => {
          const mins = 30 * eio(seg(lt, TH, MI + 0.15));
          K.adMinuteClock(770, 700, 150, { min: mins, sc: pop(lt, 0, 0.18) });
          K.pill('ABOUT 30 MIN', 770, 935, 50, C.ink, C.white, pop(lt, MI - 0.03, 0.3));
          const x0 = (W - wMax() - 90) / 2;
          AB({ a: [x0, 210], b: [x0, 345], sc: lerp(0.6, 1, eob(seg(lt, 0, 0.14))) }, { check: pop(lt, TH, 0.3), hb: blip(lt, TH, 0.4), wrong: pop(lt, TH + 0.12, 0.3), dimA: eo(seg(lt, TH + 0.12, TH + 0.4)) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'tock', { gain: 0.2 }); cue(st + TH, 'slam', { gain: 0.45 }); cue(st + TH + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + TH + 0.12, 'tock', { gain: 0.3 }); cue(st + MI, 'pop', { gain: 0.3 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 12 · SAFETY "Always struggling in dim light? See an eye doctor." (calm hero, plain pills; FOLLOW on "doctor") ──
  {
    const st = at('always', 8), di = Wx('dim', 8) - st, se = Wx('see', 8) - st, dc = Wx('doctor.', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.03, note: 'see an eye doctor (hero + first pill on screen at the cut): dim evening bedroom, the hero calm and thoughtful (left); pills right: ALWAYS STRUGGLING (at the cut), IN DIM LIGHT? on "dim", SEE AN EYE DOCTOR (yellow) on "see", green check on "doctor"; + FOLLOW pops top left on "doctor"; no medical imagery',
      draw(lt, d, t) {
        K.adRoom(0.85, { floorY: 1130, bed: null, win: null, t });
        const o = { x: 250, y: 1130 - 620 * 0.8, s: 0.8, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: 'flat', brow: 0.6, look: 1 };
        K.man(o);
        scr(() => {
          K.pill('ALWAYS STRUGGLING', 700, 330, 46, C.ink, C.white, pop(lt, 0.03, 0.25));
          K.pill('IN DIM LIGHT?', 700, 460, 46, C.ink, C.white, pop(lt, di - 0.03, 0.3));
          K.pill('SEE AN EYE DOCTOR', 700, 610, 50, C.yellow, C.ink, pop(lt, se - 0.04, 0.3));
          K.checkMark(700, 740, 0.7, pop(lt, dc + 0.05, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + di, 'pop', { gain: 0.35 }); cue(st + se, 'pop', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc + 0.05, 'slam', { gain: 0.3 });
  }

  // ── 13 · TEASE "Next Body File: step into sunshine, and some people" (blinds roll up, sun blasts in, he squints) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, sp = Wx('step', 9) - st, su = Wx('sunshine,', 9) - st, pe = Wx('people', 9) - st;
    const TW = [110, 300, 440, 520];
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.05, note: 'tease (cut on "Next"; window + hero on screen at the cut): a bedroom window with the blinds down, the hero beside it (right); NEXT pill + sneeze badge pop at lt 0.05, BODY FILES on "Body"; he steps in on "step", the blinds roll up and the sun blasts in on "sunshine" (room warms), he squints; on "people" his nose twitches (eyes scrunched); + FOLLOW stays',
      draw(lt, d, t) {
        const op = eio(seg(lt, sp - 0.05, su + 0.2)), bl = eo(seg(lt, su - 0.05, su + 0.3));
        K.adRoom(lerp(0.55, 1, bl), { floorY: 1150 });
        K.adSunWindow(TW, { open: op, blast: bl, t });
        const stepX = lerp(0, -60, eio(seg(lt, sp - 0.05, sp + 0.4)));
        const sq = lt > su + 0.1, tw = lt > pe - 0.05;
        const o = { x: 800 + stepX, y: 1150 - 620 * 0.74, s: 0.74, arm: K.ARM.down, armL: K.ARM.down, eyes: tw || sq ? 'squeeze' : 'n', mouth: tw ? 'o' : 'smile', brow: tw ? 0.8 : 0.3, look: -1 };
        K.man(o);
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + sp, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + su, 'sparkle', { dur: 0.6, gain: 0.3 }); cue(st + pe, 'boing', { gain: 0.2 });
  }

  // ── 14 · LOOP "sneeze." → the frame-1 close-up: lit room, he sneezes, the light clicks off (tl -0.25) = frame 1 + end card ──
  {
    const st = at('sneeze.', 9), HOOK_CAM = [540, 900], Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up on clock t - T_LAST (punch cancelled, zoom 0), room lit warm, no lens: he sneezes on "sneeze" (ah- head back, -choo head forward, eyes squeezed), eyes open with a relieved smile, then his hand clicks the switch off at tl -0.25: room drops to night, lens back, click ticks = frame 1 (last frame = frame 1 minus the hook pill); end card: BODY FILES + FOLLOW (top left), NEXT + sneeze badge (top right); no end question',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        const sn = seg(lt, 0.02, 0.62), squeeze = lt < 0.75 ? 1 : 0;
        const off = seg(tl, -0.25, -0.13);
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { lit: 1 - off, on: tl < -0.25 ? 1 : 0, sneeze: lt < 0.62 ? sn : 0, squeeze, lens: true, calm: squeeze < 0.5 && tl < -0.22 ? 1 : 0 });
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'boing', { gain: 0.25 }); cue(T_LAST - 0.25, 'thud', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
