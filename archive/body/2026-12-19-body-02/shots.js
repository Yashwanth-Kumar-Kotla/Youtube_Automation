// WHAT HAPPENS IF YOU PLANK EVERY DAY?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the kitchen by the freezer (where the tooth-worm tease left him), the hero mid forearm
// plank, trembling (shake lines), a sweat drop falling, strained face; tiny yellow nerve sparks race along his back faster than
// anything moves (rewatch: the answer is in frame 1); pencil height marks on the door frame behind him (the next video) and the
// ice-cream wrapper on the freezer (the last video). The loop shot draws the same scene on t - T_LAST (main.js punch cancelled,
// zoom 0) so the last frame = frame 0 apart from the end-card badges + caption.
// Cuts sit on caption-chunk starts (word start - 0.05). No numbers, timers, reps, scales or before/after bodies on screen.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, ell } from './core/lib.js';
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
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the plank scene ──
  const FLOOR = 1130, PX = 210, PS = 0.76, HOOK_CAM = [540, 900];
  const strain = { eyes: 'squeeze', mouth: 'wavy', brow: 0.9, frown: 1 };
  const plankScene = (tl, o = {}, kit = {}) => {
    K.plKitchen(FLOOR, kit);
    return K.plPlankHero(PX, FLOOR, PS, { face: strain, t: tl, shake: 1, sweat: 1, spark: 1, ...o });
  };
  // zoomed view of the scene: focus (fx, fy) lands on (sx, sy), scale k
  const zoomed = (fx, fy, sx, sy, k, fn) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k); ctx.translate(-fx, -fy); const r = fn(); ctx.restore(); return r; };

  // ── guess pills (screen coords) ──
  const PSZ = 50;
  const PA = [540, 300], PB = [540, 430];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0, pa = PA, pb = PB } = {}) => {
    const wa = K.abPill('A', 'BIGGER MUSCLES', pa[0], pa[1], PSZ, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'SMARTER NERVES', pb[0], pb[1], PSZ, { sc: b, hi: hb, check });
    if (xA > 0) { const cx = pa[0] + wa / 2 + 50, k = 22 * clamp(xA); line([[cx - k, pa[1] - k], [cx + k, pa[1] + k]], '#8E877B', 12); line([[cx + k, pa[1] - k], [cx - k, pa[1] + k]], '#8E877B', 12); }
  };
  const xbg = (t) => K.xray(t);

  // ── 1 · HOOK "What happens if you plank every day?" ──
  {
    const pk = Wx('plank', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: kitchen by the freezer, the hero mid forearm plank, trembling (shake lines), sweat drop falling, strained face; tiny yellow nerve sparks race along his back (rewatch); pencil height marks on the door frame (next video) and the ice-cream wrapper on the freezer (last video); on "plank" the shake lines flare',
      draw(lt, d, t) { plankScene(t, { shakeA: 1 + 0.6 * blip(t, pk - 0.03, 0.5) }); } });
    cue(0.02, 'zip', { gain: 0.2 }); cue(pk, 'boing', { gain: 0.25 });
  }

  // ── 2 · "Shaking already? Soon you'll hold longer." (close-up: head + shaking arm) ──
  {
    const st = at('shaking', 1), sk = Wx('shaking', 1) - st, so = Wx('soon', 1) - st, lo = Wx('longer.', 1) - st;
    add({ id: 'S02', at: st, cam: [360, 760], zoom: 0.06, note: 'close-up on the planking hero (on screen at the cut): face + trembling arm, big shake lines on "Shaking"; from "Soon" the shake settles, his face goes from strained to a determined smirk; small yellow burst by his head on "longer"',
      draw(lt, d, t) {
        const calm = eio(seg(lt, so, so + 0.5));
        const face = calm < 0.5 ? strain : { eyes: 'n', mouth: 'smirk', brow: 0.5, frown: 0.6 };
        const P = zoomed(PX + 150, 900, 620, 700, 1.75, () => plankScene(t, { face, shake: lerp(1, 0.25, calm), shakeA: lerp(1, 0.3, calm) + 0.8 * blip(lt, sk, 0.5), sweat: 1 - calm }));
        scr(() => K.burst(220, 420, 1.3, blip(lt, lo, 0.5)));
      } });
    cue(st, 'whoosh'); cue(st + sk, 'boing', { gain: 0.3 }); cue(st + so, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + lo, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 3 · GUESS "Bigger muscles, or smarter nerves?" ──
  {
    const st = at('bigger', 1), bi = Wx('bigger', 1) - st, mu = Wx('muscles,', 1) - st, sm = Wx('smarter', 1) - st, ne = Wx('nerves?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.04, note: 'guess: back to the wide plank (on screen at the cut); A BIGGER MUSCLES pill on "Bigger" (muscle icon swells on "muscles"), B SMARTER NERVES on "smarter" (nerve icon fires + his back sparks flare on "nerves")',
      draw(lt, d, t) {
        plankScene(t, { spark: 1 });
        scr(() => {
          pills({ a: pop(lt, bi - 0.03, 0.25), b: pop(lt, sm - 0.03, 0.25), ha: blip(lt, mu, 0.4), hb: blip(lt, ne, 0.4), pa: [470, 300], pb: [470, 450] });
          K.plMuscleIcon(925, 300, 0.62, { swell: blip(lt, mu, 0.5), sc: pop(lt, mu - 0.03, 0.25) });
          K.plNerveIcon(925, 450, 0.62, { fire: 1, t, sc: pop(lt, ne - 0.03, 0.25) });
        });
      } });
    cue(st, 'whoosh'); cue(st + bi, 'pop', { gain: 0.45 }); cue(st + sm, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Your belly hides a secret corset." (x-ray torso, the band laces up) ──
  {
    const st = at('your', 2), be = Wx('belly', 2) - st, se = Wx('secret', 2) - st, co = Wx('corset.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 720], zoom: 0.06, note: 'x-ray dive into his torso (on screen at the cut: cyan ribs, spine, pelvis); yellow ring round the belly on "belly"; on "secret" a pink muscle band grows in from both sides; on "corset" it laces up down the middle (white criss-cross) and glows',
      draw(lt, d, t) {
        xbg(t);
        K.plCorsetTorso(540, 720, 0.9, { band: eio(seg(lt, se - 0.05, se + 0.35)), lace: seg(lt, co - 0.03, co + 0.35), glow: blip(lt, co + 0.2, 0.6), t });
        K.hiRing(540, 740, 270, 170, blip(lt, be, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + be, 'pop', { gain: 0.35 }); cue(st + se, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + co, 'sparkle', { dur: 0.5, gain: 0.35 });
  }

  // ── 5 · "A deep muscle wraps around your sides and spine." (3/4 x-ray wrap ring) ──
  {
    const st = at('a', 3), mu = Wx('muscle', 3) - st, wr = Wx('wraps', 3) - st, si = Wx('sides', 3) - st, sp = Wx('spine.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.05, note: 'the torso as a see-through x-ray cylinder, spine at the back (on screen at the cut), the view turns slowly; the pink band patch on the belly on "muscle", it wraps round on "wraps", rings on both sides on "sides", the ends meet and tie on at the spine + ring on "spine"; "Cleveland Clinic" source pill',
      draw(lt, d, t) {
        xbg(t);
        const wrap = lt < wr ? lerp(0.04, 0.16, eo(seg(lt, mu - 0.05, mu + 0.25))) : lt < sp ? lerp(0.16, 0.8, eio(seg(lt, wr, si + 0.1))) : lerp(0.8, 1, eo(seg(lt, sp - 0.05, sp + 0.2)));
        K.plWrapRing(540, 700, 0.85, { wrap, rot: lerp(0.15, 0.55, eio(lt / d)), sides: lt > si - 0.03 ? Math.min(1, pop(lt, si - 0.03)) * (lt > sp ? 0.6 : 1) : 0, spine: pop(lt, sp + 0.05), t });
        scr(() => K.pill('Cleveland Clinic', 540, 170, 34, C.white, C.ink, pop(lt, 0.1, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + wr, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + si, 'pop', { gain: 0.35 }); cue(st + sp, 'thud', { gain: 0.4 });
  }

  // ── 6 · "Ever sucked in your stomach for a photo? That's it." (kitchen selfie) ──
  {
    const st = at('ever', 4), su = Wx('sucked', 4) - st, sto = Wx('stomach', 4) - st, ph = Wx('photo?', 4) - st, th = Wx("that's", 4) - st;
    const MX = 600, MS = 0.62, MY = FLOOR - 620 * MS;
    const ARM_SELFIE = { e: [250, -170], h: [330, -330] };
    add({ id: 'S06', at: st, cam: [560, 760], zoom: 0.05, note: 'kitchen: the hero standing (on screen at the cut), holding his phone up for a selfie, smiling; on "sucked" he puffs up holding his breath; belly x-ray window pops: the corset band cinches in on "stomach" (little inward chevrons at his waist); camera flash on "photo"; band glows + "ColumbiaDoctors" source pill on "That\'s"',
      draw(lt, d, t) {
        K.plKitchen(FLOOR);
        const sk = lt > su;
        K.man({ x: MX, y: MY, s: MS, arm: ARM_SELFIE, eyes: sk ? 'wide' : 'n', mouth: sk ? 'puff' : 'smile', brow: sk ? 0.7 : 0.2, holding: (x, y) => K.dyPhoneBack(x + 10, y - 60, 0.36, 0.1) });
        const sq = eo(seg(lt, sto - 0.05, sto + 0.3)), waist = [MX, MY + 120 * MS];
        if (sq > 0) for (const sd of [-1, 1]) { const cx = MX + sd * 175 * MS + sd * 60 * (1 - sq), cy = waist[1]; ctx.save(); ctx.globalAlpha = sq; line([[cx + sd * 30, cy - 34], [cx - sd * 4, cy], [cx + sd * 30, cy + 34]], C.ink, 22); line([[cx + sd * 30, cy - 34], [cx - sd * 4, cy], [cx + sd * 30, cy + 34]], C.yellow, 10); ctx.restore(); }
        K.plCorsetWin(250, 430, 150, { squeeze: sq, glow: lt > th - 0.03 ? 0.6 + 0.4 * blip(lt, th, 0.5) : 0, sc: pop(lt, su - 0.03, 0.3), tail: [MX - 40, waist[1]] });
        const fl = blip(lt, ph, 0.3);
        if (fl > 0) { const hx = MX + 330 * MS + 10, hy = MY - 330 * MS - 80; K.burst(hx, hy, 1.1, fl); ctx.save(); ctx.globalAlpha = 0.5 * fl; ctx.fillStyle = C.white; ctx.fillRect(-300, -300, W + 600, H + 600); ctx.restore(); }
        scr(() => K.pill('ColumbiaDoctors', 250, 680, 34, C.white, C.ink, pop(lt, th - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + su, 'pop', { gain: 0.35 }); cue(st + sto, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + ph, 'pop', { gain: 0.5 }); cue(st + th, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 7 · "A plank works muscles on your front, sides and back." (zones light up) ──
  {
    const st = at('a', 5), mu = Wx('muscles', 5) - st, fr = Wx('front,', 5) - st, si = Wx('sides', 5) - st, ba = Wx('back.', 5) - st;
    add({ id: 'S08', at: st, cam: [480, 900], zoom: 0.05, note: 'back in the plank, closer on his torso (on screen at the cut); yellow zones light up in turn and stay: underside on "front", middle on "sides", top on "back"; "Harvard Health" source pill',
      draw(lt, d, t) {
        zoomed(330, 960, 540, 900, 1.3, () => plankScene(t, { front: pop(lt, fr - 0.03, 0.25), sides: pop(lt, si - 0.03, 0.25), back: pop(lt, ba - 0.03, 0.25), shakeA: 0.6 }));
        scr(() => K.pill('Harvard Health', 540, 200, 34, C.white, C.ink, pop(lt, mu - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + fr, 'pop', { gain: 0.4 }); cue(st + si, 'pop', { gain: 0.4 }); cue(st + ba, 'pop', { gain: 0.4 });
  }

  // ── 8-9 · RE-HOOK "But here's the twist: / your core links your top and bottom halves." (split hero) ──
  const SX = 540, SY = 625, SS = 0.72;
  {
    const st = at('but', 6), tw = Wx('twist:', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.03, note: 'RE-HOOK, new scene: the x-ray hero standing front view on the x-ray film (on screen at the cut); on "twist" he splits into a top half and a bottom half (they pop apart) + burst',
      draw(lt, d, t) {
        xbg(t);
        const g = 100 * eob(seg(lt, tw - 0.05, tw + 0.3));
        K.plSplitHero(SX, SY, SS, { gap: g, t, eyes: g > 20 ? 'wide' : 'n', mouth: g > 20 ? 'o' : 'smile', brow: g > 20 ? 0.9 : 0.2 });
        K.burst(SX + 260, SY + 170 * SS, 1.2, blip(lt, tw, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.4 });
  }
  {
    const st = at('your', 6), co = Wx('core', 6) - st, li = Wx('links', 6) - st, to = Wx('top', 6) - st, bo = Wx('bottom', 6) - st, ha = Wx('halves.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.04, note: 'same split hero (on screen at the cut, halves apart); the pink core band appears in the gap on "core"; on "links" it pulls the halves together; dashed yellow outline round the top half on "top", the bottom half on "bottom"; on "halves" a yellow push wave runs from his shoulders through the core down to his feet',
      draw(lt, d, t) {
        xbg(t);
        const g = lerp(100, 24, eio(seg(lt, li, li + 0.4)));
        K.plSplitHero(SX, SY, SS, { gap: g, link: eo(seg(lt, co - 0.05, co + 0.25)), hiTop: pop(lt, to - 0.03, 0.25) * (1 - seg(lt, bo, bo + 0.2)), hiBot: pop(lt, bo - 0.03, 0.25) * (1 - seg(lt, ha + 0.1, ha + 0.3)), pulse: lt > ha - 0.03 ? seg(lt, ha - 0.03, ha + 0.6) : -1, t, eyes: 'n', mouth: 'smile', brow: 0.4 });
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.4 }); cue(st + li, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + to, 'pop', { gain: 0.3 }); cue(st + bo, 'pop', { gain: 0.3 }); cue(st + ha, 'slide', { dur: 0.6, gain: 0.3 });
  }

  // ── 10 · "So which wins?" (muscle vs nerve, both pills) ──
  const ICY = 600, PA2 = [540, 860], PB2 = [540, 1000];
  const duel = (t, { m = 1, n = 1, mDim = 0, nFire = 0.3, mSw = 0 } = {}) => {
    plain(C.bg);
    ctx.save(); ctx.globalAlpha = 1 - 0.55 * mDim; K.plMuscleIcon(280, ICY, 1.35, { swell: mSw, sc: m }); ctx.restore();
    K.plNerveIcon(800, ICY, 1.35, { fire: nFire, t, sc: n });
  };
  {
    const st = at('so', 7), wh = Wx('which', 7) - st, wi = Wx('wins?', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 760], zoom: 0.04, note: 'duel card: a pink muscle icon (left) vs a yellow nerve icon (right) + both guess pills (all on screen at the cut); muscle + pill A bounce on "which", nerve + pill B on "wins"',
      draw(lt, d, t) {
        duel(t, { mSw: blip(lt, wh, 0.4), nFire: 0.3 + 0.7 * blip(lt, wi, 0.4) });
        scr(() => pills({ a: pop(lt, 0.03, 0.2), b: pop(lt, 0.05, 0.2), ha: blip(lt, wh, 0.4), hb: blip(lt, wi, 0.4), pa: PA2, pb: PB2 }));
      } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.35 }); cue(st + wi, 'pop', { gain: 0.35 });
  }

  // ── 11 · ANSWER "Mostly nerves." ──
  const CMT = [540, 170];
  const ne8 = Wx('nerves.', 8), cm0 = ne8 + 0.15, cm1 = cm0 + 1.5;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  {
    const st = at('mostly', 8), ne = ne8 - st;
    add({ id: 'S12', at: st, cam: [540, 760], zoom: 0.04, note: 'ANSWER (72%): same duel card (on screen at the cut); on "nerves" B SMARTER NERVES gets the check, a grey X beside A (A + the muscle dim), the nerve icon fires + burst; COMMENT A OR B (never voiced) from just after "nerves" for 1.5 s',
      draw(lt, d, t) {
        const r = eo(seg(lt, ne, ne + 0.25));
        duel(t, { mDim: r, nFire: 0.3 + 0.7 * r });
        K.burst(800, ICY, 2, blip(lt, ne, 0.5));
        scr(() => { pills({ a: 1, b: 1, dimA: r, xA: r, check: pop(lt, ne, 0.3), hb: blip(lt, ne, 0.4), pa: PA2, pb: PB2 }); cmPill(st + lt); });
      } });
    cue(st, 'whoosh'); cue(ne8, 'slam', { gain: 0.45 }); cue(ne8 + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.3 });
  }

  // ── 12 · "The wiring upgrades first; muscles grow later." (spine → core wiring, LATER bar) ──
  {
    const st = at('the', 8), wi = Wx('wiring', 8) - st, up = Wx('upgrades', 8) - st, fi = Wx('first;', 8) - st, mu = Wx('muscles', 8) - st, gr = Wx('grow', 8) - st, la = Wx('later.', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.04, note: 'x-ray wiring diagram (on screen at the cut): the spine (left) and the pink core muscle (right), nerve stubs; the yellow nerves wire up on "wiring"; on "upgrades" they thicken and fire in sync; FIRST pill on "first"; from "muscles" the muscle grows slowly and a slow pink LATER bar fills under it (LATER pill on "later"); COMMENT pill ends, + FOLLOW pops in its place',
      draw(lt, d, t) {
        xbg(t);
        K.plWiring(230, 640, 1, { wire: lerp(0.25, 1, eo(seg(lt, wi - 0.05, wi + 0.35))), boost: eo(seg(lt, up, up + 0.35)), sync: eo(seg(lt, up, up + 0.3)), swell: seg(lt, mu, d + 0.6), t });
        scr(() => {
          K.pill('FIRST', 450, 330, 40, C.yellow, C.ink, pop(lt, fi - 0.03, 0.25));
          K.plLaterBar(330, 1090, 400, { fill: 0.08 + 0.3 * seg(lt, gr, d), sc: pop(lt, mu - 0.03, 0.25), swell: seg(lt, mu, d) * 0.6, size: 40 });
          cmPill(st + lt);
          K.followPill(CMT[0], CMT[1], st + lt > cm1 ? pop(st + lt, cm1, 0.3) : 0, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + wi, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + up, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(st + fi, 'pop', { gain: 0.4 }); cue(st + mu, 'pop', { gain: 0.3 }); cue(st + la, 'tock', { gain: 0.4 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 13 · "The shake? Tired muscles lose fine control." (plank + force trace) ──
  {
    const st = at('the', 9), sh = Wx('shake?', 9) - st, ti = Wx('tired', 9) - st, co = Wx('control.', 9) - st;
    add({ id: 'S14', at: st, cam: [540, 760], zoom: 0.04, note: 'back to the wide plank (on screen at the cut), shake lines flare on "shake"; on "Tired" a FORCE card pops and its trace runs left to right, steady at first and wobbling more and more; on "control" the trace is at its shakiest and his face goes tired; + FOLLOW stays',
      draw(lt, d, t) {
        const tired = lt > co - 0.03;
        plankScene(t, { face: tired ? { eyes: 'closed', mouth: 'wavy', brow: 0.2, frown: 1 } : strain, shakeA: 1 + 0.8 * blip(lt, sh, 0.5) + 0.5 * seg(lt, co, co + 0.3) });
        scr(() => {
          K.plForceCard(540, 360, 760, 240, { p: eio(seg(lt, ti, co + 0.3)), grow: seg(lt, ti, co + 0.3), t, sc: pop(lt, ti - 0.03, 0.3) });
          K.followPill(CMT[0], CMT[1], 1, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + sh, 'boing', { gain: 0.3 }); cue(st + ti, 'pop', { gain: 0.4 }); cue(st + ti + 0.1, 'slide', { dur: 1.2, gain: 0.2 }); cue(st + co, 'tock', { gain: 0.35 });
  }

  // ── 14 · TEASE "Next Body File: when you stop growing." (door frame height marks, x-ray knee) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, sp = Wx('stop', 10) - st, gw = Wx('growing.', 10) - st;
    const MS = 0.618, MX = 610, MY = FLOOR - 620 * MS;
    const ARM_HEAD = { e: [-250, -330], h: [-120, -500] };
    add({ id: 'S15', at: st, cam: [560, 760], zoom: 0.04, note: 'tease (cut on "Next"): the hero standing by the kitchen door frame (on screen at the cut), hand flat on his head at the top pencil height mark; NEXT pill at lt 0.05, BODY FILES on "Body"; yellow ring on the top mark on "stop"; on "growing" an x-ray knee window pops (tail to his knee): rubbery pink growth plates near the bone ends',
      draw(lt, d, t) {
        const tm = K.plKitchen(FLOOR, { hi: blip(lt, sp, 0.7) });
        K.man({ x: MX, y: MY, s: MS, armL: ARM_HEAD, eyes: 'n', mouth: 'smile', brow: 0.5, look: 0.4 });
        K.plKneeWin(270, 620, 150, { bone: 0, t, sc: pop(lt, gw - 0.03, 0.3), tail: [MX - 50, MY + 330 * MS] });
        scr(() => {
          K.pill('NEXT', 170, 160, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          badge(580, 160, pop(lt, bo), 40);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + sp, 'tock', { gain: 0.4 }); cue(st + gw, 'pop', { gain: 0.45 });
  }

  // ── 15 · LOOP "Rubbery plates turn to bone." → the frame-1 plank + end card ──
  {
    const st = at('rubbery', 10), ru = Wx('rubbery', 10) - st, bn = Wx('bone.', 10) - st, Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 plank by the freezer (scene clock t - T_LAST, no push, punch cancelled) = frame 1; end card top: BODY FILES + FOLLOW (left), the x-ray knee badge + NEXT (right): its pink plates wobble on "Rubbery" and turn to solid bone on "bone"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        plankScene(tl);
        ctx.restore();
        scr(() => {
          badge(290, 110, pop(lt, 0.08, 0.3), 34);
          K.followPill(290, 192, pop(lt, 0.25), t, 36);
          K.plKneeWin(780, 190, 100, { bone: eo(seg(lt, bn - 0.03, bn + 0.4)), t: t * (1 + 0.6 * blip(lt, ru, 0.6)), sc: pop(lt, 0.12, 0.3) * (1 + 0.1 * blip(lt, bn, 0.4)) });
          K.pill('NEXT', 780, 372, 40, C.yellow, C.ink, pop(lt, 0.2, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + ru, 'boing', { gain: 0.25 }); cue(st + bn, 'thud', { gain: 0.4 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
