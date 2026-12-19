// WHAT HAPPENS WHEN YOU GET A TOOTHACHE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): close-up of the hero mid-bite into a chocolate ice-cream bar, eyes squeezed shut, hand on
// his cheek, a red pain zap at the jaw; an x-ray window (top left, tail to the cheek) shows the layered molar with a small dark hole
// and a red zap line that already starts at the PULP, not at the hole (rewatch: the answer is in frame 1). The loop shot draws the
// same scene on t - T_LAST (main.js punch cancelled, zoom 0) so the last frame = frame 0 apart from the end-card badges + caption.
// Cuts sit on caption-chunk starts (word start - 0.05). No on-screen numbers. No dental products, treatment or blood.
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

  // ── the frame-1 close-up ──
  const WALL = '#E6EEF0';
  const HX = 600, HY = 1380, HS = 2.1, HOOK_CAM = [580, 640];
  const ARM_BITE = { e: [240, -30], h: [173, -194] };          // right hand by the jaw, the bar tilted left into the mouth corner
  const ARM_HOLD = { e: [205, 20], h: [150, -40] };
  const ARM_CHEEK = { e: [225, -110], h: [100, -262] };          // left hand on the cheek / jaw (armL mirrors)
  const barAt = (bite = 1, rot = -1.05) => (x, y) => K.tkIceBar(x + 26, y + 20, 0.52, { rot, bite });
  const WIN = [240, 410], WR = 170, WTAIL = [430, 735];
  const ZAP = [404, 818];
  const hookFace = { eyes: 'squeeze', mouth: 'flat', brow: 0.9, sad: 0.6 };
  const hookScene = (tl, { winSc = 1, arm = ARM_BITE, armL = ARM_CHEEK, bite = 1, face = hookFace, zapK = 1, barRot = -1.05 } = {}) => {
    plain(WALL);
    rr(-300, 1180, W + 600, 30, 0); ctx.fillStyle = '#D5E0E3'; ctx.fill();
    K.man({ x: HX, y: HY, s: HS, arm, armL, ...face, holding: barAt(bite, barRot) });
    K.painZap(ZAP[0], ZAP[1], 1.1, zapK, tl);
    K.tkMolarWin(WIN[0], WIN[1], WR, { hole: 1, zap: 0.75 + 0.25 * Math.sin(tl * 9), nerve: 0.15, t: tl, sc: winSc, tail: WTAIL });
  };

  // ── 1 · HOOK "What happens when you get a toothache?" ──
  {
    const ta = Wx('toothache?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: close-up, the hero mid-bite into a chocolate ice-cream bar, eyes squeezed, hand on his cheek, red pain zap at the jaw; x-ray molar window (hole + zap line starting at the pulp); on "toothache" the jaw zap flares + shock lines',
      draw(lt, d, t) {
        const fl = blip(lt, ta - 0.03, 0.6);
        hookScene(t, { zapK: 1 + 0.45 * fl });
        K.shockLines(HX, HY - 340 * HS + 12 * HS, 250, fl);
      } });
    cue(0.02, 'zip', { gain: 0.25 }); cue(ta, 'slam', { gain: 0.35 });
  }

  // ── 2 · "One bite of ice cream, and zap!" (kitchen by the freezer, he bites, ZAP) ──
  {
    const st = at('one', 1), bi = Wx('bite', 1) - st, cr = Wx('cream,', 1) - st, za = Wx('zap!', 1) - st;
    const MX = 590, MY = 650, MS = 0.78;
    add({ id: 'S02', at: st, cam: [560, 900], zoom: 0.05, note: 'kitchen by the freezer (fridge left): the hero (on screen at the cut) holding a chocolate ice-cream bar, smiling; on "bite" he bites (bar to the mouth corner); on "cream" the bite shows; on "zap" eyes squeeze, his hand flies to his cheek, red pain zap + shock lines',
      draw(lt, d, t) {
        K.tbKitchen(1140);
        const up = eio(seg(lt, bi - 0.15, bi + 0.05)) * (1 - eio(seg(lt, cr, cr + 0.25))) + eio(seg(lt, za - 0.12, za + 0.02));
        const zp = lt > za - 0.03, hand = eo(seg(lt, za - 0.05, za + 0.12));
        const arm = K.armPose(ARM_HOLD, ARM_BITE, clamp(up));
        K.man({ x: MX, y: MY, s: MS, arm, armL: K.armPose(K.ARM.down, ARM_CHEEK, hand), eyes: zp ? 'squeeze' : 'n', mouth: zp ? 'flat' : (up > 0.5 ? 'flat' : 'smile'), brow: zp ? 0.9 : 0.2, sad: zp ? 0.6 : 0,
          holding: barAt(lt > bi + 0.02 ? 1 : 0, lerp(-0.25, -1.05, clamp(up))) });
        const jaw = [MX - 90 * MS, MY - 262 * MS + 10];
        K.painZap(jaw[0] - 20, jaw[1] + 10, 0.8, pop(lt, za - 0.02, 0.25), t);
        K.shockLines(MX, MY - 338 * MS, 120, blip(lt, za, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + bi + 0.03, 'pop', { gain: 0.35 }); cue(st + za, 'slam', { gain: 0.45 });
  }

  // ── guess framing: the big x-ray molar ──
  const MOL = [540, 700], MS2 = 2.1;
  const mp = (p) => [MOL[0] + p[0] * MS2, MOL[1] + p[1] * MS2];
  const xbg = () => { plain(C.xnavy); };
  const PA = [470, 170], PB = [470, 282], PSZ = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'THE HOLE', PA[0], PA[1], PSZ, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'DEEP INSIDE', PB[0], PB[1], PSZ, { sc: b, hi: hb, check });
    if (xA > 0) { const cx = PA[0] + wa / 2 + 50, k = 22 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 12); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 12); }
  };

  // ── 3 · GUESS "From the hole, or deep inside?" ──
  {
    const st = at('from', 1), ho = Wx('hole,', 1) - st, de = Wx('deep', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: big x-ray molar (on screen at the cut): white enamel, cream dentin, pink pulp with nerve lines, a dark hole; on "hole" ring on the hole + A THE HOLE pill; on "deep" ring on the pulp + B DEEP INSIDE pill',
      draw(lt, d, t) {
        xbg();
        K.tkMolar(MOL[0], MOL[1], MS2, { hole: 1, nerve: 0.1, t });
        const h = mp(K.TK_PT.hole), p = mp(K.TK_PT.pulp);
        K.hiRing(h[0], h[1], 70, 50, blip(lt, ho, 0.7));
        K.hiRing(p[0], p[1], 150, 115, blip(lt, de, 0.8));
        scr(() => pills({ a: pop(lt, ho - 0.03), b: pop(lt, de - 0.03), ha: blip(lt, ho, 0.4), hb: blip(lt, de, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.6 }); cue(st + de, 'pop', { gain: 0.6 });
  }

  // ── 4 · "Babylon blamed a worm." (clay tablet, a cute worm wriggles out) ──
  {
    const st = at('babylon', 2), bl = Wx('blamed', 2) - st, wo = Wx('worm.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 680], zoom: 0.05, note: 'smash cut to an old clay tablet with abstract marks (on screen at the cut) on a sand backdrop; "Babylonian spell" tag at lt 0.1; it shakes on "blamed"; on "worm" a cute pink worm wriggles out of the hole in the tablet',
      draw(lt, d, t) {
        plain('#EBDDC3');
        ell(540, 1080, 420, 40, '#DCCAA8');
        const hole = K.tkTablet(540, 690, 1.15, { shake: blip(lt, bl, 0.4), t });
        K.fcWorm(hole[0], hole[1], 1.7, { up: eo(seg(lt, wo - 0.08, wo + 0.35)), t });
        scr(() => K.pill('Babylonian spell', 540, 220, 40, C.ink, C.white, pop(lt, 0.1, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.35 }); cue(st + bl, 'thud', { gain: 0.35 }); cue(st + wo, 'boing', { gain: 0.35 });
  }

  // ── 5 · "In one spell, it asks to suck the tooth's blood." (worm between tooth and gum, tiny straw gag, no blood) ──
  {
    const st = at('in', 3), sp = Wx('spell,', 3) - st, su = Wx('suck', 3) - st, bl = Wx('blood.', 3) - st;
    const TX = 610, TY = 560, TS = 2.0, GL = TY + 30 * TS;
    add({ id: 'S05', at: st, cam: [480, 620], zoom: 0.05, note: 'inside the mouth: a big cute tooth set in the pink gum (on screen at the cut) and the worm peeking up from the gum line beside it (lt 0.03); "Univ. of Hamburg" tag on "spell"; on "suck" its tiny straw reaches the tooth (slurp marks, nothing in the straw); on "blood" the tooth goes wide-eyed',
      draw(lt, d, t) {
        plain('#7A2E3B');
        K.toothX(TX, TY, TS, { face: lt > bl - 0.03 ? 'wow' : 'smile' });
        ctx.beginPath(); ctx.moveTo(-300, GL + 10); for (let x = -300; x <= W + 300; x += 30) ctx.lineTo(x, GL + 6 + Math.sin(x * 0.012) * 10 + (Math.abs(x - TX) < 230 ? -20 : 0)); ctx.lineTo(W + 300, H + 300); ctx.lineTo(-300, H + 300); ctx.closePath(); ctx.fillStyle = C.pink; ctx.fill();
        ctx.fillStyle = C.pinkDark; ctx.fillRect(-300, 1180, W + 600, 20);
        const WX = 255, WY = GL + 12;
        ell(WX, WY, 34, 12, '#8F3347');
        const reach = lerp(0.35, 1, eo(seg(lt, su - 0.05, su + 0.25)));
        const tip = K.tkStrawWorm(WX, WY, 1.8, { up: eo(seg(lt, 0.03, 0.3)), t, straw: 1, len: 200 * reach, ang: 0.3 });
        const sl = blip(lt, su + 0.15, 0.6);
        if (sl > 0) { ctx.save(); ctx.globalAlpha = sl; for (const k of [-1, 1]) { ctx.beginPath(); ctx.arc(tip[0] + 10, tip[1], 26 + 12 * k + 10, -0.7, 0.7); ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore(); }
        scr(() => K.pill('Univ. of Hamburg', 540, 1100, 38, C.ink, C.white, pop(lt, sp - 0.03)));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.4 }); cue(st + su, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + bl, 'boing', { gain: 0.3 });
  }

  // ── 6 · RELATABLE "Ever chewed on one side to dodge a sore tooth?" (dinner table, one cheek packed) ──
  {
    const st = at('ever', 4), ch = Wx('chewed', 4) - st, si = Wx('side', 4) - st, dg = Wx('dodge', 4) - st, so = Wx('sore', 4) - st;
    const MX = 540, MY = 760, MS = 0.95, TT = 960;
    add({ id: 'S06', at: st, cam: [540, 560], zoom: 0.05, note: 'dinner table: the hero (on screen at the cut) with a fork and a heaped plate; from "chewed" he chews with ONE cheek packed (screen left); yellow ring on the packed cheek on "side"; on "dodge" his eyes slide to the other side; red sore spot on that cheek on "sore"',
      draw(lt, d, t) {
        plain('#EFE8DA');
        const chew = lt > ch - 0.05 ? 0.5 + 0.5 * Math.sin((lt - ch) * 14) : 0;
        K.man({ x: MX, y: MY, s: MS, arm: { e: [215, 20], h: [150, -40] }, eyes: 'n', look: lt > dg ? 0.9 : 0, mouth: 'chew', chew, brow: lt > dg ? 0.5 : 0.1, frown: lt > so ? 1 : 0,
          holding: (x, y) => K.fcFork(x + 6, y + 40, 0.75, 2.4) });
        const ck = [MX - 84 * MS, MY - 298 * MS];
        K.tkCheek(ck[0], ck[1] + 6 * chew, 58 * MS, eo(seg(lt, ch - 0.1, ch + 0.2)), chew);
        K.srTable(TT);
        K.fcPlate(540, 1050, 0.7);
        K.hiRing(ck[0] - 6, ck[1], 86, 80, blip(lt, si, 0.8));
        const sore = [MX + 66 * MS, MY - 300 * MS];
        K.flAcheSpot(sore[0] + 4, sore[1] + 14, 15, t, pop(lt, so - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + ch, 'slide', { dur: 0.6, gain: 0.15 }); cue(st + si, 'pop', { gain: 0.45 }); cue(st + so, 'tock', { gain: 0.4 });
  }

  // ── 7 · "No worm. Germs in plaque turn sugar into acid." (tooth-surface macro) ──
  {
    const st = at('no', 5), no = Wx('no', 5) - st, wo = Wx('worm.', 5) - st, ge = Wx('germs', 5) - st, pl = Wx('plaque', 5) - st, su = Wx('sugar', 5) - st, ac = Wx('acid.', 5) - st;
    const SURF = 800, GX = [250, 545, 830];
    add({ id: 'S08', at: st, cam: [540, 760], zoom: 0.05, note: 'macro on the tooth surface: the worm sits on it (on screen at the cut); red X on "No", it poofs on "worm"; three germs pop onto the surface on "germs"; plaque film + PLAQUE tag on "plaque"; sugar cubes drop to the germs on "sugar" (they munch); yellow acid blobs + ACID tag on "acid"; "Cleveland Clinic" source tag',
      draw(lt, d, t) {
        const sAt = K.tkSurface(t, { surf: SURF, plaque: eo(seg(lt, pl - 0.1, pl + 0.3)) });
        const gone = seg(lt, wo + 0.05, wo + 0.12);
        if (gone < 1) K.fcWorm(540, sAt(540) + 6, 2.2, { up: 1, t });
        K.redX(540, sAt(540) - 120, 0.38, no < lt ? clamp((lt - no) / 0.12) * (1 - gone) : 0);
        K.tkPoof(540, sAt(540) - 110, 150, seg(lt, wo + 0.02, wo + 0.6));
        GX.forEach((gx, i) => {
          const gy = sAt(gx) - 46, sc = pop(lt, ge - 0.03 + i * 0.06, 0.3);
          const munch = lt > su + 0.35 ? 1 + 0.06 * Math.sin((lt - su) * 20 + i) : 1;
          K.bacterium(gx, gy, 1.15 * munch, i === 1 ? -0.05 : (i ? -0.12 : 0.1), t + i, sc);
          const cf = seg(lt, su - 0.05 + i * 0.07, su + 0.3 + i * 0.07);
          if (cf > 0) K.jsCube(gx + 80, lerp(330, gy - 50, eio(cf)), 1.5 * (1 - 0.6 * seg(lt, su + 0.4, su + 1.2)), 0.2 + i);
          K.tkAcid(gx - 10, gy - 110 - 30 * seg(lt, ac, ac + 1), 34, t + i, pop(lt, ac - 0.03 + i * 0.07, 0.3));
        });
        scr(() => {
          K.tag('PLAQUE', 250, 1080, 250, SURF + 40, 44, pop(lt, pl - 0.03));
          K.tag('ACID', 830, 520, 830, 600, 44, pop(lt, ac - 0.03));
          K.pill('Cleveland Clinic', 540, 200, 34, C.white, C.ink, pop(lt, ge + 0.2, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + no, 'slam', { gain: 0.35 }); cue(st + wo + 0.05, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + ge, 'pop', { gain: 0.45 }); cue(st + su, 'thud', { gain: 0.3 }); cue(st + ac, 'sizzle', { dur: 0.6, gain: 0.3 });
  }

  // ── 8-9 · RE-HOOK "But here's the twist: that acid / eats through the hardest stuff in your body." (layer slab) ──
  const TOP = 560;
  {
    const st = at('but', 6), tw = Wx('twist:', 6) - st, ac = Wx('acid', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 620], zoom: 0.14, note: 'RE-HOOK: new place, the camera dives into the tooth wall (on screen at the cut): a cutaway slab, white enamel band on top, cream dentin, pink pulp with a yellow nerve; two germs on the surface; burst on "twist"; on "acid" a yellow acid blob drops onto the surface and sizzles',
      draw(lt, d, t) {
        K.tkLayers(t, { top: TOP });
        K.bacterium(250, TOP - 44, 1.1, 0.08, t, 1); K.bacterium(850, TOP - 44, 1.1, -0.1, t + 1, 1);
        const f = seg(lt, ac - 0.3, ac);
        if (lt > ac - 0.3) K.tkAcid(540, lerp(200, TOP - 30, eio(f)), 40, t, 1);
        K.burst(540, 330, 1.3, blip(lt, tw, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + 0.02, 'slam', { gain: 0.3 }); cue(st + tw, 'pop', { gain: 0.45 }); cue(st + ac, 'sizzle', { dur: 0.6, gain: 0.3 });
  }
  {
    const st = at('eats', 6), ea = Wx('eats', 6) - st, th = Wx('through', 6) - st, ha = Wx('hardest', 6) - st, bo = Wx('body.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.05, note: 'same slab closer (on screen at the cut, acid blob on the surface): from "eats" the acid digs a dark pit down through the white enamel by "through"; HARDEST IN YOUR BODY tag (pointer into the enamel) on "hardest", it bounces on "body"; "Cleveland Clinic" source tag',
      draw(lt, d, t) {
        const p = eio(seg(lt, ea - 0.05, th + 0.5));
        K.tkLayers(t, { top: TOP, pit: p, pitX: 560 });
        K.tkAcid(560, TOP - 30 + p * 260, 40 * (1 - 0.3 * p), t, 1);
        scr(() => {
          K.tag('HARDEST IN YOUR BODY', 540, 1040, 330, TOP + 150, 40, pop(lt, ha - 0.03) * (1 + 0.1 * blip(lt, bo, 0.35)));
          K.pill('Cleveland Clinic', 540, 200, 34, C.white, C.ink, pop(lt, 0.1, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + ea, 'sizzle', { dur: 0.9, gain: 0.3 }); cue(st + ha, 'pop', { gain: 0.45 }); cue(st + bo, 'boing', { gain: 0.25 });
  }

  // ── 10 · "Your enamel." (the whole molar, its enamel shell lights up) ──
  {
    const st = at('your', 7), en = Wx('enamel.', 7) - st;
    const M = [540, 700], MS = 2.35, ep = [M[0] + K.TK_PT.enamelR[0] * MS, M[1] + K.TK_PT.enamelR[1] * MS];
    add({ id: 'S11', at: st, cam: [540, 650], zoom: 0.05, note: 'pull back to the whole x-ray molar (on screen at the cut); on "enamel" its white enamel shell gets a yellow ring + ENAMEL tag',
      draw(lt, d, t) {
        xbg();
        K.tkMolar(M[0], M[1], MS, { hole: 1, enamelHi: eo(seg(lt, en - 0.05, en + 0.2)), t });
        scr(() => K.tag('ENAMEL', 820, 250, ep[0] + 10, ep[1] - 40, 50, pop(lt, en - 0.03)));
      } });
    cue(st, 'whoosh'); cue(st + en, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 11 · GUESS AGAIN "The hole, or deep inside?" ──
  {
    const st = at('the', 8), ho = Wx('hole,', 8) - st, de = Wx('deep', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.03, note: 'back to the guess framing (molar + both pills at lt 0.03); pill A + ring on the hole pulse on "hole", pill B + ring on the pulp pulse on "deep"',
      draw(lt, d, t) {
        xbg();
        K.tkMolar(MOL[0], MOL[1], MS2, { hole: 1, nerve: 0.1, t });
        const h = mp(K.TK_PT.hole), p = mp(K.TK_PT.pulp);
        K.hiRing(h[0], h[1], 70, 50, blip(lt, ho, 0.6));
        K.hiRing(p[0], p[1], 150, 115, blip(lt, de, 0.7));
        scr(() => pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), ha: blip(lt, ho, 0.4), hb: blip(lt, de, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.4 }); cue(st + de, 'pop', { gain: 0.4 });
  }

  // ── 12-13 · ANSWER "Deep inside. / The hole stays silent till it nears the nerves." ──
  const CMT = [540, 1110];
  const dp9 = Wx('deep', 9), cm0 = dp9 + 0.12, cm1 = cm0 + 1.55;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  {
    const st = at('deep', 9), de = dp9 - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.03, note: 'ANSWER (68%): same molar (on screen at the cut); on "Deep" B DEEP INSIDE gets the check, a grey X beside A (A dims); the pulp nerves glow and the red zap line runs from the pulp; COMMENT A OR B (never voiced) from just after "Deep" for 1.5 s',
      draw(lt, d, t) {
        xbg();
        const r = eo(seg(lt, de, de + 0.25));
        K.tkMolar(MOL[0], MOL[1], MS2, { hole: 1, nerve: lerp(0.1, 1, r), zap: r, zapShort: true, t });
        const p = mp(K.TK_PT.pulp);
        K.burst(p[0] + 230, p[1] - 140, 1, blip(lt, de, 0.5));
        scr(() => { pills({ a: 1, b: 1, dimA: r, xA: r, check: pop(lt, de, 0.3), hb: blip(lt, de, 0.4) }); cmPill(st + lt); });
      } });
    cue(st, 'whoosh'); cue(dp9, 'slam', { gain: 0.45 }); cue(dp9 + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.3 });
  }
  {
    const st = at('the', 9), ho = Wx('hole', 9) - st, si = Wx('silent', 9) - st, ne = Wx('nears', 9) - st, nv = Wx('nerves.', 9) - st;
    const hpt = mp(K.TK_PT.hole), ppt = mp(K.TK_PT.pulp);
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.04, note: 'same molar, the zap gone, nerves calm (on screen at the cut); ring on the hole on "hole"; SILENT tag on "silent"; the dark decay channel creeps down toward the pulp, reaching it on "nears"; on "nerves" the nerves flare + zap + NERVES tag; pills stay checked; COMMENT pill ends, + FOLLOW pops',
      draw(lt, d, t) {
        xbg();
        const fl = eo(seg(lt, nv - 0.05, nv + 0.2));
        K.tkMolar(MOL[0], MOL[1], MS2, { hole: 1, decay: eio(seg(lt, ho, ne + 0.25)), nerve: lerp(0.1, 1, fl), zap: fl, zapShort: true, t });
        K.hiRing(hpt[0], hpt[1], 70, 50, blip(lt, ho, 0.6));
        scr(() => {
          pills({ a: 1, b: 1, dimA: 1, xA: 1, check: 1 });
          K.tag('SILENT', 860, 470, hpt[0] + 40, hpt[1], 44, pop(lt, si - 0.03) * (1 - seg(lt, nv - 0.1, nv + 0.05)));
          K.tag('NERVES', 870, 880, ppt[0] + 70, ppt[1] + 30, 44, pop(lt, nv - 0.03));
          cmPill(st + lt);
          K.followPill(CMT[0], CMT[1], st + lt > cm1 ? pop(st + lt, cm1, 0.3) : 0, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + ho, 'pop', { gain: 0.35 }); cue(st + si, 'tock', { gain: 0.35 }); cue(st + ho + 0.1, 'slide', { dur: 1.2, gain: 0.2 }); cue(st + nv, 'slam', { gain: 0.4 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 14 · "Enamel can't grow back. See a dentist." (the pit stays a pit) ──
  {
    const st = at('enamel', 10), en = Wx('enamel', 10) - st, ca = Wx("can't", 10) - st, de = Wx('dentist.', 10) - st;
    add({ id: 'S15', at: st, cam: [540, 640], zoom: 0.04, note: 'back in the slab (on screen at the cut): the acid pit through the white enamel stays open, no regrowth; ring on the pit on "Enamel"; CAN\'T GROW BACK tag (pointer to the pit) on "can\'t"; on "dentist" SEE A DENTIST pill + a smiling tooth; + FOLLOW stays',
      draw(lt, d, t) {
        K.tkLayers(t, { top: TOP, pit: 1, pitX: 560 });
        K.hiRing(560, TOP + 140, 170, 170, blip(lt, en, 0.7));
        scr(() => {
          K.tag("CAN'T GROW BACK", 540, 990, 560, TOP + 300, 46, pop(lt, ca - 0.03));
          K.tooth(250, 330, 0.5, { t, sc: pop(lt, de - 0.03) });
          K.pill('SEE A DENTIST', 640, 330, 48, C.white, C.ink, pop(lt, de - 0.03));
          K.followPill(CMT[0], CMT[1], 1, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + en, 'pop', { gain: 0.35 }); cue(st + ca, 'tock', { gain: 0.4 }); cue(st + de, 'pop', { gain: 0.45 });
  }

  // ── 15 · TEASE "Next Body File: planking every day." (kitchen floor by the freezer, he planks; corset x-ray) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 11), bo = Wx('body', 11) - st, pk = Wx('planking', 11) - st, be = Wx('belly', 11) - st;
    const PX = 420, PS = 0.56;
    add({ id: 'S16', at: st, cam: [560, 1000], zoom: 0.04, note: 'tease (cut on "Next"): the kitchen by the freezer, the hero holding a forearm plank on the floor (on screen at the cut), the empty ice-cream wrapper with the tiny straw on the floor (rewatch); NEXT pill at lt 0.05, BODY FILES on "Body"; on "planking" an x-ray window pops (tail to his waist) showing a muscle band wrapped round the waist like a corset; it glows on "belly"',
      draw(lt, d, t) {
        K.tbKitchen(1140);
        K.tkWrapper(150, 1098, 0.8);
        const P = K.tkPlankHero(PX, 1140, PS, { face: { eyes: 'n', mouth: 'flat', brow: 0.4, frown: 1 }, t, shake: 1 });
        K.tkCorsetWin(720, 560, 150, { glow: blip(lt, be, 0.6) + (lt > be + 0.3 ? 0.4 : 0), t, sc: pop(lt, pk - 0.03, 0.3), tail: P.waist });
        scr(() => {
          K.pill('NEXT', 170, 160, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          badge(560, 160, pop(lt, bo), 40);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + pk, 'pop', { gain: 0.45 }); cue(st + be, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 16 · LOOP "Your belly hides a corset." → the frame-1 bite + end card ──
  {
    const st = at('hides', 11), co = Wx('corset.', 11) - st, Z = 0;
    add({ id: 'S17', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up (scene clock t - T_LAST, no push, punch cancelled): he brings the ice-cream bar up, bites, winces, hand flies to his cheek and the zap + x-ray window come back = frame 1; end card top right: BODY FILES + FOLLOW, plank badge + NEXT (badge pulses on "corset")',
      draw(lt, d, t) {
        const tl = t - T_LAST, up = eio(seg(lt, 0, 0.35)), hit = lt > 0.33, hand = eo(seg(lt, 0.33, 0.5));
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { winSc: pop(lt, 0.4, 0.25), arm: K.armPose(ARM_HOLD, ARM_BITE, up), armL: K.armPose(K.ARM.down, ARM_CHEEK, hand), bite: hit ? 1 : 0,
          face: hit ? hookFace : { eyes: 'n', mouth: 'smile', brow: 0.2, sad: 0 }, zapK: pop(lt, 0.33, 0.25), barRot: lerp(-0.25, -1.05, up) });
        ctx.restore();
        scr(() => {
          badge(810, 90, pop(lt, 0.1, 0.3), 34);
          K.followPill(810, 172, pop(lt, 0.3), t, 36);
          K.tkPlankBadge(705, 285, 62, pop(lt, 0.15, 0.3) * (1 + 0.12 * blip(lt, co, 0.4)), blip(lt, co, 0.5));
          K.pill('NEXT', 855, 285, 40, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.33, 'slam', { gain: 0.3 }); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + co, 'pop', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
