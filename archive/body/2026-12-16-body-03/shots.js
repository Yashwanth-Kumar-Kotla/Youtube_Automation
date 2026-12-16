// WHAT HAPPENS WHEN YOU SHAVE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): big close-up of the hero's day-two stubbly face (bathroom tiles behind), two
// fingertips rubbing his right jaw, little scratch ticks, frowning; a cyan-ringed x-ray window (bottom left, tail into the
// jaw) shows follicles + pink roots under the skin and flat-topped stubble (rewatch: the tips are already blunt).
// The loop shot draws the same scene on t - T_LAST with the main.js punch-in cancelled, so the last frame = frame 0 apart
// from the end-card badges. Cuts sit on caption-chunk starts (word start - 0.05). No razor brands, no foam/products,
// no nicks, no technique. words.json: "Day", "the" (line 1) were zero-length and "Razors" (line 2) started 0.4 s early: fixed by hand.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, ell, bigText } from './core/lib.js';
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
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the hook set: face close-up ──
  const FC = [540, 600], FS = 2.8, MAN_Y = FC[1] + 338 * FS;
  const HOOK_CAM = [540, 700];
  const LENS = [250, 985], LR = 150, JAW = [420, 850];
  const TIP = [700, 790];
  const scratchTicks = (x, y, a) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(a);
    for (const [an, r0] of [[-2.2, 70], [-2.75, 64], [-1.7, 72]]) line([[x + Math.cos(an) * r0, y + Math.sin(an) * r0], [x + Math.cos(an) * (r0 + 34), y + Math.sin(an) * (r0 + 34)]], C.ink, 9);
    ctx.restore();
  };
  const hookScene = (t, { eyes = 'n', brow = 0.1, frown = true, mouth = 'wavy', tired = 0, rub = 1, drop = 0, scratch = 1, zap = 0 } = {}) => {
    K.thTiles();
    K.man({ x: FC[0], y: MAN_Y, s: FS, eyes, brow, frown, mouth, tired, look: -0.3 });
    K.svStubble(FC[0], FC[1], FS, { hole: mouth === 'flat' ? [0, 64, 36, 16] : [0, 66, 46, 20] });
    const rx = rub * 18 * Math.sin(t * 6.5), ry = rub * 7 * Math.sin(t * 13);
    const fx = TIP[0] + rx, fy = TIP[1] + ry + drop;
    K.svFingers(fx - 40, fy + 20, 1.05, { rot: -1.15 });
    scratchTicks(fx - 8, fy - 6, scratch * (0.55 + 0.45 * Math.abs(Math.sin(t * 9))) + zap);
    // x-ray window + tail into the jaw
    ctx.beginPath(); ctx.moveTo(LENS[0] + LR * 0.55, LENS[1] - LR * 0.8); ctx.lineTo(JAW[0], JAW[1]); ctx.lineTo(LENS[0] + LR * 0.85, LENS[1] - LR * 0.45); ctx.closePath();
    ctx.lineJoin = 'round'; ctx.lineWidth = 14; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.fillStyle = C.cyan; ctx.fill();
    K.svSkinLens(LENS[0], LENS[1], LR, {});
  };

  // ── 1 · HOOK "What happens when you shave?" ──
  {
    const sh = Wx('shave?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: big close-up of the hero\'s day-two stubbly face, two fingertips rubbing his right jaw with scratch ticks, frowning; cyan x-ray window (bottom left) with follicles, pink roots and flat-topped stubble; scratch flare on "shave"',
      draw(lt, d, t) { hookScene(t, { zap: blip(lt, sh, 0.4) }); } });
    cue(0.05, 'sizzle', { dur: 0.5, gain: 0.12 }); cue(sh, 'pop', { gain: 0.3 });
  }

  // ── 2 · "Day two, the stubble scratches like sandpaper." (side-view macro, fingertip dragging over the stubs) ──
  {
    const st = at('day', 1), tw = Wx('two,', 1) - st, sb = Wx('stubble', 1) - st, sc = Wx('scratches', 1) - st, sp = Wx('sandpaper.', 1) - st;
    const SURF = 800;
    add({ id: 'S02', at: st, cam: [540, 760], zoom: 0.06, note: 'side-view skin macro (on screen at the cut): a row of short blunt stubs on the skin surface, a giant fingertip dragging right-to-left across them, stubs bending under it; DAY 2 calendar (top left) on "two"; stubs bounce on "stubble"; scratch ticks + shock on "scratches"; sandpaper square pops (top right) on "sandpaper"',
      draw(lt, d, t) {
        plain(C.bg);
        K.svSkinBlock(-300, W + 300, SURF, H + 300, { epi: 60 });
        const fx = lerp(820, 300, eio(seg(lt, 0, d)));
        const bounce = blip(lt, sb, 0.35);
        for (let i = 0; i < 17; i++) {
          const x = 40 + i * 64 + (i % 3) * 6, under = x > fx - 10;
          K.svHair(x, SURF + 14, 1, { len: 62 + 14 * bounce, w: 30, blunt: true, ang: under ? -0.42 : 0.12 + (i % 2) * 0.06 });
        }
        K.svFingers(fx, SURF - 48 - 126, 1.6, { rot: -Math.PI / 2 });
        const sa = lt > sc ? 0.6 + 0.4 * Math.abs(Math.sin(t * 14)) : 0.35;
        ctx.save(); ctx.globalAlpha = sa;
        for (const [dx, dy] of [[-40, 26], [-70, -10], [-30, 60]]) line([[fx + dx, SURF - 70 + dy], [fx + dx - 34, SURF - 70 + dy - 10]], C.ink, 9);
        ctx.restore();
        K.shockLines(fx - 40, SURF - 70, 110, blip(lt, sc, 0.5));
        const cp = pop(lt, tw - 0.03);
        if (cp > 0) K.calendar(230, 330, 0.42 * cp, 'DAY 2', '', -0.06);
        K.svSandpaper(840, 330, 0.72, 0.08, pop(lt, sp - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.5 }); cue(st + sb, 'boing', { gain: 0.25 }); cue(st + sc, 'sizzle', { dur: 0.7, gain: 0.3 }); cue(st + sp, 'thud', { gain: 0.4 });
  }

  // option pills
  const PA = [370, 160], PB = [370, 270], PS = 42;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'THICKER HAIR', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'BLUNT CUT', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.svHair(690, PA[1] + 36, a, { len: 82, w: 30, taper: 34 }); ctx.restore(); }
    if (b > 0) K.svHair(690, PB[1] + 30, b, { len: 58, w: 26, blunt: true, topK: 0.95 });
    if (xA > 0) { const cx = PA[0] - wa / 2 + 36, k = 26 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 11); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 11); }
  };

  // ── 3 · GUESS "Thicker hair, or just a blunt cut? Guess." ──
  {
    const st = at('thicker', 1), th = Wx('thicker', 1) - st, bl = Wx('blunt', 1) - st, cu = Wx('cut?', 1) - st, gu = Wx('guess.', 1) - st;
    const HX = 560, HY = 1295, HS = 1.7;
    add({ id: 'S03', at: st, cam: [540, 650], zoom: 0.04, note: 'guess: hero in the bathroom (on screen at the cut) rubbing his stubbly jaw, looking up at the options; A THICKER HAIR (+ thick strand icon) pops on "Thicker", B BLUNT CUT (+ flat-top strand) on "blunt"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        K.thTiles();
        K.man({ x: HX, y: HY, s: HS, eyes: 'n', brow: 0.7, look: -0.5, mouth: 'flat', arm: K.ARM.svJaw });
        K.svStubble(HX, HY - 338 * HS, HS, { hole: [0, 64, 36, 16], avoid: [96, 92, 44, 40] });
        K.thCounter(1120, 300);
        const bb = blip(lt, gu, 0.3);
        pills({ a: pop(lt, th - 0.02), b: pop(lt, bl - 0.02), ha: blip(lt, th, 0.4) + bb, hb: blip(lt, cu, 0.4) + bb });
        K.pill('?', 900, 215, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.6 }); cue(st + bl, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── the big cross-section (lines 3a / 3b) ──
  const SURF = 430, MF = [620, SURF], MS = 1.7;
  const section = (lt, { cutX = -1e9, ring = 0 } = {}) => {
    plain(C.bg);
    K.svSkinBlock(-300, W + 300, SURF, H + 300, { epi: 70 });
    const cut = (x) => cutX > x;
    const r1 = K.svFollicle(MF[0], MF[1], MS, { depth: 330, out: cut(MF[0]) ? 3 : 120, w: 30, blunt: cut(MF[0]), topK: 1, taper: 100, ring });
    return r1;
  };

  // ── 4 · "Each hair grows from a root under your skin." ──
  {
    const st = at('each', 2), ha = Wx('hair', 2) - st, gr = Wx('grows', 2) - st, ro = Wx('root', 2) - st, sk = Wx('skin.', 2) - st;
    add({ id: 'S04', at: st, cam: [600, 640], zoom: 0.05, note: 'dive under the skin: big cross-section (on screen at the cut), one hair rising out of a deep follicle with a pink root bulb; HAIR pill on "hair", yellow ring + ROOT pill on "root", SKIN pill on "skin"',
      draw(lt, d, t) {
        const r = section(lt, { ring: lt > ro ? clamp((lt - ro) * 5) : 0 });
        K.pill('HAIR', 330, 250, 50, C.ink, C.white, pop(lt, ha - 0.03));
        K.pill('ROOT', 870, r.root[1], 50, C.yellow, C.ink, pop(lt, ro - 0.03));
        K.pill('SKIN', 300, 540, 50, C.white, C.ink, pop(lt, sk - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + ha, 'pop', { gain: 0.5 }); cue(st + ro, 'pop', { gain: 0.6 }); cue(st + sk, 'pop', { gain: 0.45 });
  }

  // ── 5 · "Razors never touch it." (razor glides along the surface, root untouched) ──
  {
    const st = at('razors', 2), ne = Wx('never', 2) - st, to = Wx('touch', 2) - st;
    add({ id: 'S05', at: st, cam: [600, 640], zoom: 0.04, note: 'same cross-section: a plain razor head (on screen at the cut) glides left to right along the skin surface, cutting the hair flush (the top flies off); on "never" a dotted gap arrow from the surface down to the root + ring; on "touch" NEVER TOUCHED pill (left)',
      draw(lt, d, t) {
        const rxp = lerp(170, 800, eio(seg(lt, 0, 1.3)));
        const r = section(lt, { cutX: rxp, ring: lt > ne ? clamp((lt - ne) * 5) : 0 });
        for (const [hx, len, s, cx0] of [[MF[0], 120 * MS, 1, MF[0]]]) {
          if (rxp < cx0) continue;
          const u = clamp((rxp - cx0) / 170);
          if (u >= 1) continue;
          ctx.save(); ctx.globalAlpha = 1 - u;
          ctx.translate(hx + 160 * u, SURF - 10 - 180 * u + 220 * u * u); ctx.rotate(1.4 * u);
          K.svHair(0, 0, 1, { len, w: 30 * (s === 1 ? MS : 1.2), taper: 100 * (s === 1 ? MS : 1.2) });
          ctx.restore();
        }
        K.svRazor(rxp, SURF - 2, 1.0);
        K.pill('ROOT', 870, r.root[1], 50, C.yellow, C.ink, 1);
        const g = eo(seg(lt, ne - 0.05, ne + 0.3));
        if (g > 0) {
          ctx.save(); ctx.setLineDash([18, 16]); line([[440, SURF + 20], [440, lerp(SURF + 20, r.root[1], g)]], C.ink, 9); ctx.restore();
          ctx.save(); ctx.globalAlpha = g;
          ctx.beginPath(); ctx.moveTo(420, SURF + 44); ctx.lineTo(440, SURF + 14); ctx.lineTo(460, SURF + 44); ctx.moveTo(420, r.root[1] - 30); ctx.lineTo(440, r.root[1]); ctx.lineTo(460, r.root[1] - 30);
          ctx.strokeStyle = C.ink; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        }
        K.pill('NEVER TOUCHED', 300, 300, 40, C.ink, C.white, pop(lt, to - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.0, gain: 0.35 }); cue(st + 0.35, 'zip', { gain: 0.3 }); cue(st + ne, 'pop', { gain: 0.5 }); cue(st + to, 'thud', { gain: 0.4 });
  }

  // ── 6 · RELATABLE "Ever touched a shaved spot and thought," (at the mirror) ──
  {
    const st = at('ever', 3), tc = Wx('touched', 3) - st, sh = Wx('shaved', 3) - st, th = Wx('thought,', 3) - st;
    const HX = 560, HY = 1330, HS = 1.8, FY = HY - 338 * HS;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.05, note: 'relatable: the hero at the bathroom mirror (on screen at the cut, we are the mirror), stubbly; hand rises to his jaw on "touched", yellow ring on the spot on "shaved", eyes narrow; thought cloud with a tiny flexing stubble hair pops (top left) on "thought"',
      draw(lt, d, t) {
        K.thTiles();
        const up = eo(seg(lt, tc - 0.15, tc + 0.2));
        K.man({ x: HX, y: HY, s: HS, eyes: lt > sh ? 'n' : 'n', brow: lt > sh ? 0.2 : 0.5, frown: lt > sh, mouth: 'flat', look: 0.2, arm: K.armPose(K.ARM.down, K.ARM.svJaw, up) });
        K.svStubble(HX, FY, HS, { hole: [0, 64, 36, 16], avoid: [96, 92, 44, 40] });
        K.thCounter(1120, 300);
        K.hiRing(HX + 70 * HS, FY + 80 * HS, 70, 60, lt > sh ? clamp((lt - sh) * 5) * (1 - seg(lt, th + 0.3, th + 0.6)) : 0);
        const tp = pop(lt, th - 0.03);
        K.fbThought(260, 290, 0.95, { sc: tp, t, tx: HX - 150, ty: FY - 200, text: '' });
        K.svFlexHair(260, 300, 0.36, { sc: tp, flex: 0.3, t });
      } });
    cue(st, 'whoosh'); cue(st + tc, 'pop', { gain: 0.3 }); cue(st + sh, 'sizzle', { dur: 0.4, gain: 0.2 }); cue(st + th, 'pop', { gain: 0.5 });
  }

  // ── 7 · "it's coming back angrier?" (into the thought cloud: the stubble hair flexes) ──
  {
    const st = at('coming', 3), ba = Wx('back', 3) - st, an = Wx('angrier?', 3) - st;
    add({ id: 'S07', at: st, cam: [540, 640], zoom: 0.06, note: 'into the thought cloud (on screen at the cut): a big angry stubble hair on a skin strip; it flexes both biceps on "back", shakes + shock lines on "angrier"',
      draw(lt, d, t) {
        K.thTiles();
        K.fbThought(540, 640, 2.4, { t, text: '' });
        const f = eo(seg(lt, ba - 0.1, ba + 0.25));
        K.svFlexHair(540, 650, 1.1, { flex: f, t, mad: 1 });
        K.shockLines(540, 560, 300, blip(lt, an, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + ba, 'boing', { gain: 0.35 }); cue(st + an, 'slam', { gain: 0.35 });
  }

  // ── 8 · RE-HOOK "But here's the twist: scientists tested it." (smash cut to a lab) ──
  {
    const st = at('but', 4), he = Wx("here's", 4) - st, tw = Wx('twist:', 4) - st, sc = Wx('scientists', 4) - st, te = Wx('tested', 4) - st;
    const BENCH = 1000;
    add({ id: 'S08', at: st, cam: [560, 700], zoom: 0.1, note: 'RE-HOOK, clear visual change: smash cut to a white lab (on screen at the cut): a scientist in a lab coat behind the bench, a microscope on it; yellow bursts on "here\'s" / "twist"; the scientist leans to the eyepiece on "scientists"; a clipboard with filled rows pops (right) on "tested"',
      draw(lt, d, t) {
        K.hgLab(BENCH);
        const lean = eio(seg(lt, sc - 0.1, sc + 0.3));
        K.doctor({ x: 330 + 40 * lean, y: 1090, s: 0.95, eyes: 'n', brow: 0.4, mouth: 'smile', look: 0.8, arm: K.ARM.point, finger: null });
        rr(-300, BENCH, W + 600, 900, 0); ctx.fillStyle = '#C3C8CF'; ctx.fill(); ctx.fillStyle = '#A7AEB8'; ctx.fillRect(-300, BENCH + 36, W + 600, 14);
        K.svMicroscope(640, BENCH + 4, 1.0);
        const cp = pop(lt, te - 0.03);
        K.clipboard(905, 780, 0.42 * cp, seg(lt, te, te + 0.6), 0.08);
        K.burst(860, 260, 1.4, blip(lt, he, 0.6));
        K.burst(200, 300, 1.2, blip(lt, tw, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'slam', { gain: 0.35 }); cue(st + tw, 'pop', { gain: 0.5 }); cue(st + te, 'thud', { gain: 0.45 });
  }

  // ── 9 · "Five men shaved one leg every week for months." ──
  {
    const st = at('five', 5), sh = Wx('shaved', 5) - st, le = Wx('leg', 5) - st, ev = Wx('every', 5) - st, mo = Wx('months.', 5) - st;
    const XS = [180, 360, 540, 720, 900], MS5 = 0.38, MY = 1140 - 648 * MS5;
    add({ id: 'S09', at: st, cam: [540, 800], zoom: 0.04, note: 'five men in shorts in a row in the lab (on screen at the cut, small bounce in); on "shaved" each one\'s left leg goes smooth (hair wipes away, white glint), one after another; yellow rings on those legs on "leg"; an EVERY WEEK calendar pops (top) on "every" and keeps flipping pages to "months"',
      draw(lt, d, t) {
        K.hgLab(1300); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1080, W + 600, 1200);
        XS.forEach((x, i) => {
          const b = 1 - 0.12 * blip(lt, 0.02 + i * 0.04, 0.3);
          const sv = seg(lt, sh + i * 0.08, sh + i * 0.08 + 0.3);
          K.svShortsMan({ x, y: MY, s: MS5 * b, eyes: 'n', mouth: 'smile', look: 0, hairL: 1 - sv, hairR: 1, shineL: sv, seed: i + 1 });
          K.hiRing(x - 67 * MS5, MY + 460 * MS5, 40, 74, lt > le + i * 0.05 ? clamp((lt - le - i * 0.05) * 5) * (1 - seg(lt, mo, mo + 0.3)) : 0);
        });
        const cp = pop(lt, ev - 0.03);
        if (cp > 0) {
          K.calendar(540, 380, 0.5 * cp, 'WEEK', '');
          const fl = (lt - ev) / 0.32, ph = fl - Math.floor(fl);
          if (fl > 0.5) { ctx.save(); ctx.globalAlpha = 1 - ph; ctx.translate(540, 245 - 200 * ph); ctx.rotate(-0.5 * ph); K.calendar(0, 0, 0.5, '', ''); ctx.restore(); }
        }
      } });
    cue(st, 'whoosh'); cue(st + sh, 'sparkle', { dur: 0.6, gain: 0.3 }); cue(st + le, 'pop', { gain: 0.4 }); cue(st + ev, 'tock', { gain: 0.4 }); cue(st + ev + 0.32, 'tock', { gain: 0.3 }); cue(st + ev + 0.64, 'tock', { gain: 0.3 }); cue(st + mo, 'tock', { gain: 0.4 });
  }

  // ── 10 · "The other leg was left alone." (leg close-up) ──
  {
    const st = at('the', 6), ot = Wx('other', 6) - st, al = Wx('alone.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 650], zoom: 0.05, note: 'close-up on one man\'s legs (on screen at the cut): left leg smooth + glint with a SHAVED pill (at lt 0.05), right leg hairy; on "other" the right leg\'s hairs wiggle + yellow ring; LEFT ALONE pill on "alone"',
      draw(lt, d, t) {
        K.hgLab(1300); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1060, W + 600, 1200);
        K.svLegPair(540, 330, 1.05, { hairL: 0, shineL: 1, hairR: 1, t, wig: blip(lt, ot, 0.8) });
        K.hiRing(685, 690, 150, 360, lt > ot ? clamp((lt - ot) * 5) : 0);
        K.pill('SHAVED', 390, 230, 40, C.white, C.ink, pop(lt, 0.05, 0.25));
        K.pill('LEFT ALONE', 695, 230, 40, C.yellow, C.ink, pop(lt, al - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + ot, 'boing', { gain: 0.25 }); cue(st + al, 'pop', { gain: 0.6 });
  }

  // ── 11 · ANSWER "Verdict: blunt cut. No thicker, darker, or faster." ──
  const bl8 = Wx('blunt', 7), cm0 = bl8 + 0.3, cm1 = cm0 + 1.5;
  {
    const st = at('verdict:', 7), ve = Wx('verdict:', 7) - st, bl = bl8 - st, th = Wx('thicker,', 7) - st, da = Wx('darker,', 7) - st, fa = Wx('faster.', 7) - st;
    const LY = 640, LRr = 180;
    const strand = (blunt) => () => {
      ctx.fillStyle = C.bg; ctx.fillRect(-LRr, -LRr, 2 * LRr, 2 * LRr);
      if (blunt) K.svHair(0, LRr + 20, 1, { len: LRr + 80, w: 66, blunt: true, topK: 0.96 });
      else K.svHair(0, LRr + 20, 1, { len: 900, w: 66, taper: 300 });
      line([[-62, 40], [62, 40]], C.ink, 16); line([[-58, 40], [58, 40]], C.yellow, 8);
      for (const sd of [-1, 1]) line([[sd * 62, 16], [sd * 62, 64]], C.ink, 9);
    };
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.03, note: 'ANSWER: two magnifier lenses (on screen at the cut) with a hair from each leg, SHAVED vs LEFT ALONE, the same width (yellow width bars), "=" between; A/B pills at lt 0.03; on "blunt" B gets the check, A dims + grey X; COMMENT A OR B pill (never voiced) 0.3 s after "blunt" for 1.5 s; NO THICKER / NO DARKER / NO FASTER pop on their words; tiny 1970 STUDY tag (rewatch)',
      draw(lt, d, t) {
        plain(C.bg);
        const ls = lerp(0.85, 1, eob(seg(lt, 0, 0.3)));
        K.lens(280, LY, LRr, ls, strand(true), C.bg);
        K.lens(800, LY, LRr, ls, strand(false), C.bg);
        bigText('=', 540, LY, 140, C.yellow, 0, 1 + 0.15 * blip(lt, th, 0.4));
        K.pill('SHAVED', 280, 885, 36, C.ink, C.white, ls);
        K.pill('LEFT ALONE', 800, 885, 36, C.ink, C.white, ls);
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, bl, 0.3), dimA: eo(seg(lt, bl, bl + 0.3)), hb: blip(lt, bl, 0.4) });
        K.pill('1970 STUDY', 900, 160, 30, C.white, C.ink, pop(lt, 0.1, 0.25));
        const tt = st + lt;
        K.pill('COMMENT A OR B', 540, 382, 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
        K.pill('NO THICKER', 225, 1010, 34, C.white, C.ink, pop(lt, th - 0.03));
        K.pill('NO DARKER', 540, 1010, 34, C.white, C.ink, pop(lt, da - 0.03));
        K.pill('NO FASTER', 855, 1010, 34, C.white, C.ink, pop(lt, fa - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + ve, 'slam', { gain: 0.3 }); cue(st + bl, 'pop', { gain: 0.7 }); cue(st + bl + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 });
    cue(st + th, 'pop', { gain: 0.45 }); cue(st + da, 'pop', { gain: 0.45 }); cue(st + fa, 'pop', { gain: 0.45 });
  }

  // ── 12 · "Hair tapers like a pencil." ──
  {
    const st = at('hair', 8), ta = Wx('tapers', 8) - st, pe = Wx('pencil.', 8) - st;
    const HXp = 330, PX = 730, TIPY = 290, SK = 1000;
    const guides = (x, w, yTop, yStart, a) => {
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = clamp(a);
      for (const sd of [-1, 1]) { line([[x + sd * (w / 2 + 22), yStart], [x + sd * 22, yTop + 10]], C.ink, 14); line([[x + sd * (w / 2 + 22), yStart], [x + sd * 22, yTop + 10]], C.yellow, 7); }
      ctx.restore();
    };
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'a long natural hair rising out of the skin (on screen at the cut), thick at the base, fine at the tip; yellow taper guides on "tapers"; a sharpened pencil pops beside it with matching guides on "pencil"; tiny SCI. AMERICAN 2014 source tag (rewatch)',
      draw(lt, d, t) {
        plain(C.bg);
        K.svSkinBlock(-300, W + 300, SK, H + 300, { epi: 60 });
        K.svHair(HXp, SK + 40, 1, { len: SK + 40 - TIPY, w: 62, taper: 420 });
        guides(HXp, 62, TIPY, SK - 420 + 40, eo(seg(lt, ta - 0.05, ta + 0.25)));
        const pp = pop(lt, pe - 0.03);
        K.svPencil(PX, TIPY, 0.85, { sc: pp });
        guides(PX, 75, TIPY, TIPY + 170 * 0.85, eo(seg(lt, pe + 0.1, pe + 0.35)));
        K.pill('SCI. AMERICAN 2014', 760, 190, 30, C.white, C.ink, pop(lt, 0.1, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + ta, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + pe, 'pop', { gain: 0.6 });
  }

  // ── 13 · "You're seeing the thick base." (cut slices the hair: the wide blunt base is what shows) ──
  {
    const st = at("you're", 8), se = Wx('seeing', 8) - st, tk = Wx('thick', 8) - st, ba = Wx('base.', 8) - st;
    const SK = 760, HS = 1.8, Wd0 = 44, CUTY = SK - 70;
    add({ id: 'S13', at: st, cam: [540, 620], zoom: 0.05, note: 'macro: one hair out of the skin (on screen at the cut, follicle + root below); on "seeing" a white dashed cut line slices it just above the skin, the tapered top flies off (faint dashed ghost stays); yellow width bar on the wide flat top on "thick"; THICK BASE pill (right) on "base"',
      draw(lt, d, t) {
        plain(C.bg);
        K.svSkinBlock(-300, W + 300, SK, H + 300, { epi: 70 });
        const cutP = seg(lt, se - 0.05, se + 0.15), cutDone = cutP >= 1;
        K.svFollicle(540, SK, HS, { depth: 110, out: cutDone ? 70 / HS : (SK - 170) / HS, w: Wd0, blunt: cutDone, topK: 1, taper: 230 });
        if (cutP > 0) {
          if (cutP < 1) { ctx.save(); ctx.setLineDash([26, 18]); line([[540 - 200 * cutP, CUTY], [540 + 200 * cutP, CUTY]], C.white, 12); ctx.restore(); }
          const u = seg(lt, se + 0.15, se + 0.75);
          if (cutDone && u < 1) { ctx.save(); ctx.globalAlpha = 1 - u; ctx.translate(540 + 260 * u, CUTY - 200 * u); ctx.rotate(0.6 * u);
            K.svHair(0, 0, HS, { len: (CUTY - 170) / HS, w: Wd0, taper: 230 }); ctx.restore(); }
          if (u >= 1 || (cutDone && u > 0.4)) {   // faint ghost outline of the tip that's gone
            ctx.save(); ctx.globalAlpha = 0.3 * clamp((u - 0.4) * 3); ctx.setLineDash([16, 14]);
            const w2 = Wd0 * HS / 2, tY = 170, sY = 170 + 230 * HS;
            ctx.beginPath(); ctx.moveTo(540 - w2, CUTY); ctx.lineTo(540 - w2, sY); ctx.lineTo(540, tY); ctx.lineTo(540 + w2, sY); ctx.lineTo(540 + w2, CUTY);
            ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke(); ctx.restore();
          }
        }
        if (lt > tk) {
          const a = clamp((lt - tk) * 5), w2 = Wd0 * HS / 2 + 18, yb = CUTY + 28;
          ctx.save(); ctx.globalAlpha = a; line([[540 - w2, yb], [540 + w2, yb]], C.ink, 18); line([[540 - w2 + 4, yb], [540 + w2 - 4, yb]], C.yellow, 9);
          for (const sd of [-1, 1]) line([[540 + sd * w2, yb - 22], [540 + sd * w2, yb + 22]], C.ink, 10); ctx.restore();
        }
        K.pill('THICK BASE', 820, 600, 44, C.yellow, C.ink, pop(lt, ba - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.4 }); cue(st + tk, 'pop', { gain: 0.5 }); cue(st + ba, 'thud', { gain: 0.4 });
  }

  // ── 14 · TEASE "Next Body File: sleeping five hours." (late-night bathroom, alarm in 5 hours) ──
  const badge = (x, y, sc, size = 40) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, sl = Wx('sleeping', 9) - st, fi = Wx('five', 9) - st, ho = Wx('hours.', 9) - st;
    const HX = 430, HY = 1300, HS = 1.6, FY = HY - 338 * HS;
    add({ id: 'S14', at: st, cam: [560, 700], zoom: 0.04, note: 'tease (cut on "Next"): late-night bathroom, the tired hero at the mirror rubbing his stubbly jaw (on screen at the cut), a phone on the counter; NEXT pill at lt 0.05 (top left); BODY FILES badge on "Body"; he yawns + Zzz on "sleeping"; the phone alarm lights up "IN 5 HOURS" on "five" and rings on "hours"',
      draw(lt, d, t) {
        K.svNightBath();
        const yawn = lt > sl && lt < ho + 0.5;
        K.man({ x: HX, y: HY, s: HS, eyes: yawn ? 'closed' : 'n', tired: 1, brow: 0, mouth: yawn ? 'yawn' : 'flat', arm: K.ARM.svJaw });
        K.svStubble(HX, FY, HS, { hole: yawn ? [0, 70, 34, 46] : [0, 64, 36, 16], avoid: [96, 92, 44, 40] });
        K.thCounter(1060, 300);
        K.zzz(HX - 230, FY - 60, t, yawn ? 1 : 0, 70);
        K.svPhoneAlarm(850, 896, 0.62, { glow: lt > fi ? 1 : 0, ring: lt > ho ? 1 - seg(lt, ho + 0.6, ho + 1.0) : blip(lt, fi, 0.3), t, lines: lt > fi - 0.03 ? ['ALARM', 'IN 5', 'HOURS'] : ['ALARM', '', ''] });
        K.pill('NEXT', 170, 210, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 110, pop(lt, bo));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + sl, 'boing', { gain: 0.2 }); cue(st + fi, 'pop', { gain: 0.5 }); cue(st + ho, 'alarm', { dur: 0.6, gain: 0.2 });
  }

  // ── 15 · LOOP "Your brain can nod off unnoticed." (frame-1 close-up: dozes mid-rub, snaps back) + end card ──
  {
    const st = at('your', 9), br = Wx('brain', 9) - st, no = Wx('nod', 9) - st, un = Wx('unnoticed.', 9) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); tired, his eyes close on "brain" and the rubbing hand stops + sags, Zzz on "nod"; on "unnoticed" he snaps awake and is back to the exact frame-1 rub; end card top: BODY FILES + FOLLOW (left), NEXT + alarm phone (right)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const doze = clamp(seg(lt, br - 0.1, br + 0.2) - seg(lt, un, un + 0.25)), awake = lt > un && lt < un + 0.45;
        const tired = 1 - seg(lt, un, un + 0.6);
        hookScene(tl, { eyes: doze > 0.5 ? 'closed' : awake ? 'wide' : 'n', brow: awake ? 0.8 : 0.1, frown: !awake && doze < 0.5, mouth: doze > 0.5 ? 'flat' : awake ? 'o' : 'wavy',
          tired, rub: 1 - doze, drop: 40 * doze, scratch: 1 - doze });
        K.zzz(170, 420, t, lt > no ? clamp((lt - no) * 4) * (1 - seg(lt, un, un + 0.2)) : 0, 70);
        badge(300, 92, pop(lt, 0.1, 0.3), 34);
        K.followPill(300, 172, pop(lt, 0.3), t, 36);
        K.pill('NEXT', 720, 112, 40, C.yellow, C.ink, pop(lt, 0.2, 0.3));
        K.svPhoneAlarm(905, 170, 0.45, { sc: pop(lt, 0.15, 0.3), t });
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + no, 'tock', { gain: 0.3 }); cue(st + un, 'boing', { gain: 0.35 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
