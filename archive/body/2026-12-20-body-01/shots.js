// WHAT HAPPENS WHEN YOU STOP GROWING TALLER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the plank video's kitchen, the hero standing beside the white door frame, a pencil laid
// flat on his head reaching the post where it makes a new mark just above the ladder of old pencil marks (they bunch up near the
// top: growth slowing = the answer is in frame 1); an x-ray knee lens shows the pink rubbery growth plates. The loop shot draws the
// same scene on t - T_LAST (main.js punch cancelled, zoom 0) so the last frame = frame 0 apart from the end-card badges + caption.
// Cuts sit on caption-chunk starts (word start - 0.05). On-screen numbers only as sourced: 13-15, 15-17, 18, 1 inch.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle } from './core/lib.js';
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
  const zoomed = (fx, fy, sx, sy, k, fn) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k); ctx.translate(-fx, -fy); const r = fn(); ctx.restore(); return r; };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the doorframe scene (world = plKitchen coords, floor 1130) ──
  const FLOOR = 1130, HS = 0.618, HX = 630, HY = FLOOR - 620 * HS, POST = 770;
  const ARM_PENCIL = { e: [250, -300], h: [70, -500] };            // LEFT arm (screen left): hand on the pencil's eraser end
  const KNEE = [HX - 40, HY + 400 * HS];
  const F1_FACE = { eyes: 'n', mouth: 'flat', brow: 0.6, look: 0.5 };
  // pencil laid flat on his head, tip on the post just above the top mark. wig = small back-and-forth (marking)
  const pencil = (wig = 0) => { const x0 = HX - 70 * HS - 24 + wig; K.gpPencil(x0, 440, POST - x0 + 4, { h: 22 }); };
  const doorScene = (tl, { face = F1_FACE, pen = true, wig = 0, hi = 0, marks = 1, s = HS } = {}) => {
    const tm = K.plKitchen(FLOOR, { marks, hi });
    const y = FLOOR - 620 * s;
    K.man({ x: HX, y, s, armL: pen ? ARM_PENCIL : K.ARM.down, ...face });
    if (pen) pencil(wig);
    return tm;
  };
  // frame-1 framing: the scene scaled 1.2 about the floor line (floor stays at y 1130)
  const F1 = (fn) => zoomed(700, FLOOR, 580, FLOOR, 1.2, fn);
  const F1K = [580 + 1.2 * (KNEE[0] - 700), FLOOR - 1.2 * (FLOOR - KNEE[1])];   // knee on screen in F1
  const F1_LENS = [200, 700, 125];
  const hookScene = (tl, o = {}, lensO = {}) => {
    F1(() => doorScene(tl, o));
    K.plKneeWin(F1_LENS[0], F1_LENS[1], F1_LENS[2], { bone: 0, t: tl, tail: F1K, ...lensO });
  };
  const HOOK_CAM = [540, 700];
  // wide framing (k = 1): pills over the door frame
  const WIDE_LENS = [250, 650, 130];
  // close-up on the top of the post (the mark ladder + his head)
  const CU = (k, fn, sx = 600, sy = 640) => zoomed(760, 450, sx, sy, k, fn);

  // ── guess pills (screen coords) ──
  const PSZ = 42, PA = [540, 235], PB = [540, 355];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0, xB = 0 } = {}) => {
    K.abPill('A', 'LOCKED IN', PA[0], PA[1], PSZ, { sc: a, hi: ha, check });
    const wb = K.abPill('B', 'STILL GROWING', PB[0], PB[1], PSZ, { sc: b, hi: hb, dim: dimB });
    if (xB > 0) { const cx = PB[0] + wb / 2 + 46, k = 20 * clamp(xB); line([[cx - k, PB[1] - k], [cx + k, PB[1] + k]], '#8E877B', 12); line([[cx + k, PB[1] - k], [cx - k, PB[1] + k]], '#8E877B', 12); }
  };
  const CMT = [540, 140];

  // ── 1 · HOOK "What happens when you stop growing taller?" ──
  {
    const sp = Wx('stop', 0), ta = Wx('taller?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: kitchen door frame, the hero standing beside the post with a pencil flat on his head making a new mark just above the ladder of old marks (bunched up near the top = rewatch); x-ray knee lens with pink rubbery growth plates; on "stop" the pencil scribbles the mark; on "taller" the knee plates wobble harder',
      draw(lt, d, t) {
        const wig = lt > sp ? Math.sin((lt - sp) * 40) * 7 * (1 - seg(lt, sp, sp + 0.5)) : 0;
        hookScene(t, { wig }, { t: t * (1 + 0.8 * blip(lt, ta, 0.6)) });
      } });
    cue(0.02, 'zip', { gain: 0.2 }); cue(sp, 'tock', { gain: 0.35 }); cue(ta, 'boing', { gain: 0.25 });
  }

  // ── 2 · "Pencil marks up the doorframe." (close-up on the post) ──
  {
    const st = at('pencil', 1), pe = Wx('pencil', 1) - st, ma = Wx('marks', 1) - st, dfr = Wx('doorframe.', 1) - st;
    add({ id: 'S02', at: st, cam: [560, 620], zoom: 0.05, note: 'close-up on his head + the pencil + the post (on screen at the cut); pencil scribbles on "Pencil"; on "marks" a yellow dot runs up the mark ladder bottom to top; on "doorframe" a ring on the top mark',
      draw(lt, d, t) {
        const wig = lt > pe ? Math.sin((lt - pe) * 40) * 7 * (1 - seg(lt, pe, pe + 0.45)) : 0;
        CU(2, () => {
          doorScene(t, { wig, hi: blip(lt, dfr, 0.8) });
          const u = seg(lt, ma, ma + 0.7);
          if (u > 0 && u < 1) { const i = Math.min(K.PL_MARKS.length - 1, Math.floor(u * K.PL_MARKS.length)); circle(757, K.PL_MARKS[i], 9, C.ink); circle(757, K.PL_MARKS[i], 6, C.yellow); }
        });
      } });
    cue(st, 'whoosh'); cue(st + pe, 'tock', { gain: 0.3 }); cue(st + ma, 'slide', { dur: 0.7, gain: 0.2 }); cue(st + dfr, 'pop', { gain: 0.35 });
  }

  // ── 3 · GUESS "Your height: locked in, or still growing?" (wide, pills) ──
  {
    const st = at('your', 1), he = Wx('height:', 1) - st, lo = Wx('locked', 1) - st, sti = Wx('still', 1) - st, gr = Wx('growing?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: wide doorframe (on screen at the cut), the hero looks at camera, knee lens; ring on the top mark on "height"; A LOCKED IN on "locked", B STILL GROWING on "still" (flash on "growing")',
      draw(lt, d, t) {
        doorScene(t, { face: { eyes: 'n', mouth: 'smile', brow: 0.5 }, hi: blip(lt, he, 0.7) });
        K.plKneeWin(WIDE_LENS[0], WIDE_LENS[1], WIDE_LENS[2], { bone: 0, t, tail: KNEE });
        scr(() => pills({ a: pop(lt, lo - 0.03, 0.25), b: pop(lt, sti - 0.03, 0.25), ha: blip(lt, lo + 0.1, 0.4), hb: blip(lt, gr, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + he, 'pop', { gain: 0.3 }); cue(st + lo, 'pop', { gain: 0.45 }); cue(st + sti, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Your long bones have growth plates: rubbery and bendy." (x-ray leg) ──
  {
    const st = at('your', 2), lo = Wx('long', 2) - st, gr = Wx('growth', 2) - st, pl = Wx('plates:', 2) - st, ru = Wx('rubbery', 2) - st, be = Wx('bendy.', 2) - st;
    const LX = 540, LY = 680, LS = 0.92;
    add({ id: 'S04', at: st, cam: [540, 680], zoom: 0.04, note: 'x-ray leg: thigh + shin bones (on screen at the cut); bones glow on "long"; pink growth plates pop in near each bone end on "growth" (rings on "plates", GROWTH PLATE tag); they wobble on "rubbery" and wobble big on "bendy"; KidsHealth source pill',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.gpLegBones(LX, LY, LS, { plates: eob(seg(lt, gr - 0.03, gr + 0.3)), wob: lt > ru ? 0.5 + 0.5 * seg(lt, be, be + 0.2) : 0, glow: blip(lt, lo, 0.6), t: t * (lt > be ? 1.8 : 1) });
        const rg = pop(lt, pl - 0.03, 0.25) * (1 - seg(lt, ru + 0.3, ru + 0.6));
        for (const [px, py] of P) K.hiRing(px, py, 115, 52, rg);
        scr(() => {
          K.tag('GROWTH PLATE', 840, 520, P[1][0] + 100, P[1][1] - 6, 38, pop(lt, pl - 0.03, 0.3));
          K.pill('KidsHealth', 540, 120, 34, C.white, C.ink, pop(lt, 0.1, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + lo, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + gr, 'pop', { gain: 0.45 }); cue(st + ru, 'boing', { gain: 0.3 }); cue(st + be, 'boing', { gain: 0.35 });
  }

  // ── 5 · "Ever bent the tip of your nose?" (face close-up, finger bends the nose tip) ──
  {
    const st = at('ever', 3), bn = Wx('bent', 3) - st, ti = Wx('tip', 3) - st, no = Wx('nose?', 3) - st;
    const FX = 520, FY = 620, FS = 2.5;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.05, note: 'close-up of his face (on screen at the cut), his index finger comes in from the right; on "bent" it pushes the nose tip sideways (it bends); ring on the tip on "tip"; on "nose" it springs back and bends again',
      draw(lt, d, t) {
        plain('#EDE6D8');
        K.man({ x: FX, y: FY + 338 * FS, s: FS, arm: { e: [200, 120], h: [230, 300] }, eyes: 'n', mouth: 'flat', brow: 0.7 });
        const press = eo(seg(lt, 0.03, bn));
        const bend = lt < no ? eio(seg(lt, bn, bn + 0.25)) : 0.5 + 0.5 * Math.cos((lt - no) * 16) * (1 - 0.5 * seg(lt, no, no + 0.8));
        K.gpNoseFace(FX, FY, FS, { bend, press, face: { eyes: lt > bn ? 'wide' : 'n', mouth: 'flat', brow: lt > bn ? 0.9 : 0.6, look: -0.6 } });
        K.hiRing(FX + (6 - 24 * bend) * FS, FY + 28 * FS, 72, 60, blip(lt, ti, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + bn, 'boing', { gain: 0.35 }); cue(st + ti, 'pop', { gain: 0.35 }); cue(st + no, 'boing', { gain: 0.3 });
  }

  // ── 6 · "Same stuff." (nose cartilage = growth plate) ──
  {
    const st = at('same', 3), sa = Wx('same', 3) - st, su = Wx('stuff.', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.04, note: 'two x-ray lenses side by side (on screen at the cut): the nose with its pink rubbery cartilage tip (left) = the knee with its pink growth plates (right); both wobble on "Same", the = sign pops; CARTILAGE pill on "stuff"',
      draw(lt, d, t) {
        plain();
        const w = 0.6 + 0.4 * blip(lt, sa, 0.6);
        K.gpNoseLens(290, 620, 190, { wob: w, t, sc: pop(lt, 0.02, 0.2) });
        K.plKneeWin(790, 620, 190, { bone: 0, t: t * (1 + w), sc: pop(lt, 0.04, 0.2) });
        const e = pop(lt, sa, 0.25);
        if (e > 0) { ctx.save(); ctx.translate(540, 620); ctx.scale(e, e); for (const dy of [-16, 16]) { line([[-26, dy], [26, dy]], C.ink, 22); line([[-26, dy], [26, dy]], C.yellow, 10); } ctx.restore(); }
        scr(() => K.pill('CARTILAGE', 540, 950, 60, C.ink, C.white, pop(lt, su - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + sa, 'pop', { gain: 0.35 }); cue(st + su, 'thud', { gain: 0.35 });
  }

  // ── 7 · "New bone fills in there," (growth-plate macro) ──
  {
    const st = at('new', 4), bo = Wx('bone', 4) - st, fi = Wx('fills', 4) - st, th = Wx('there,', 4) - st;
    const SX = 540, SY = 640, SW = 700, SH = 820;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'inside the growth plate (macro panel, on screen at the cut): bone cap on top, the pink cartilage scaffold (columns of cells), bone shaft below; from "bone" new white bone fills in under the scaffold row by row while the scaffold + cap move up (the bone gets longer); NEW BONE + CARTILAGE pills; up arrow on "there"; Cleveland Clinic source pill',
      draw(lt, d, t) {
        K.xray(t);
        const f = eio(seg(lt, bo, th + 0.2));
        const yb = K.gpScaffold(SX, SY, SW, SH, { fill: f, t, sc: pop(lt, 0.02, 0.2) });
        scr(() => {
          K.pill('CARTILAGE', SX - 120, yb - 110, 38, C.ink, C.white, pop(lt, 0.15, 0.3));
          K.pill('NEW BONE', SX + 130, (yb + SY + 70) / 2 + 2, 38, C.yellow, C.ink, pop(lt, fi - 0.03, 0.3));
          const a = pop(lt, th - 0.03, 0.3);
          if (a > 0) { ctx.save(); ctx.translate(960, 560); ctx.scale(a, a); const A = [[0, 120], [0, -90]]; line(A, C.ink, 34); line(A, C.yellow, 18); ctx.beginPath(); ctx.moveTo(-44, -60); ctx.lineTo(0, -130); ctx.lineTo(44, -60); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
          K.pill('Cleveland Clinic', 540, 120, 34, C.white, C.ink, pop(lt, 0.1, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + bo, 'slide', { dur: 0.9, gain: 0.25 }); cue(st + fi, 'pop', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.4 });
  }

  // ── 8 · "making bones longer." (growth montage at the door frame) ──
  {
    const st = at('making', 4), ma = Wx('making', 4) - st, lo = Wx('longer.', 4) - st;
    const s0 = (FLOOR - K.PL_MARKS[0]) / 1100;
    add({ id: 'S09', at: st, cam: [540, 760], zoom: 0.05, note: 'door frame (on screen at the cut, hero shorter: the first mark at his head); he grows taller and a new pencil mark appears each time his head passes one, up to the top mark; burst by his head on "longer"',
      draw(lt, d, t) {
        const g = eio(seg(lt, ma + 0.05, lo + 0.3)), s = lerp(s0, HS, g), top = FLOOR - 1100 * s;
        const n = K.PL_MARKS.filter((y) => y >= top - 2).length;
        F1(() => { doorScene(t, { face: { eyes: 'n', mouth: 'smile', brow: 0.4 }, pen: false, marks: n / K.PL_MARKS.length, s }); K.burst(HX - 140, top + 30, 0.9, blip(lt, lo, 0.5)); });
      } });
    cue(st, 'whoosh'); cue(st + ma + 0.05, 'slide', { dur: 1.1, gain: 0.25 }); cue(st + lo, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 9 · RE-HOOK "But here's the catch: rubbery plates turn to bone." (giant knee, time-lapse) ──
  {
    const st = at('but', 5), ca = Wx('catch:', 5) - st, ru = Wx('rubbery', 5) - st, tu = Wx('turn', 5) - st, bn = Wx('bone.', 5) - st;
    const KX = 540, KY = 690, KR = 370;
    add({ id: 'S10', at: st, cam: [540, 690], zoom: 0.04, note: 'RE-HOOK, new place: a giant x-ray knee lens on the film (on screen at the cut), pink rubbery plates wobbling; burst + lens bump on "catch"; wobble hard on "rubbery"; time-lapse stopwatch spins from "plates"; on "turn" the plates stiffen and fill in to solid bone, done + rings on "bone"',
      draw(lt, d, t) {
        plain('#EDE6D8');
        const b = eio(seg(lt, tu - 0.05, bn + 0.1));
        const k = 1 + 0.05 * blip(lt, ca, 0.4);
        K.plKneeWin(KX, KY, KR * k, { bone: b, t: t * (lt > ru && lt < tu ? 2 : 1), sc: 1 });
        const kk = KR / 200;
        for (const sd of [-1, 1]) K.hiRing(KX, KY + sd * 62 * kk, 200 * kk * 0.5 + 20, 50, blip(lt, bn, 0.6));
        K.burst(KX + KR * 0.72, KY - KR * 0.72, 1.1, blip(lt, ca, 0.5));
        scr(() => { const sw = pop(lt, ru + 0.3, 0.25); if (sw > 0) { ctx.save(); ctx.translate(900, 200); ctx.scale(sw, sw); K.stopwatch(0, 0, 0.3, (lt - ru) * 9 * (lt < bn + 0.1 ? 1 : 0) + (lt >= bn + 0.1 ? (bn + 0.1 - ru) * 9 : 0)); ctx.restore(); } });
      } });
    cue(st, 'whoosh'); cue(st + ca, 'boing', { gain: 0.35 }); cue(st + ru, 'boing', { gain: 0.25 }); cue(st + ru + 0.3, 'tock', { gain: 0.3 }); cue(st + tu, 'sparkle', { dur: 0.6, gain: 0.3 }); cue(st + bn, 'thud', { gain: 0.45 });
  }

  // ── 10-11 · "Girls usually at thirteen to fifteen, / boys fifteen to seventeen." (age cards) ──
  const CW = 420, CH = 760, CY = 690, GX = 305, BX = 775;
  const ages = (lt, t, g, b) => {
    K.gpAgeCard(GX, CY, CW, CH, { label: 'GIRLS', a: '13', b: '15', ...g, t });
    K.gpAgeCard(BX, CY, CW, CH, { label: 'BOYS', a: '15', b: '17', ...b, t });
  };
  const US = [540, 215];
  {
    const st = at('girls', 6), gi = Wx('girls', 6) - st, us = Wx('usually', 6) - st, th = Wx('thirteen', 6) - st, fi = Wx('fifteen,', 6) - st;
    add({ id: 'S11', at: st, cam: [400, 690], zoom: 0.04, note: 'age card GIRLS (on screen at the cut) with its knee lens; USUALLY pill on "usually"; "13" on "thirteen", "13-15" on "fifteen" while its plates turn to bone',
      draw(lt, d, t) {
        plain();
        K.gpAgeCard(GX, CY, CW, CH, { label: 'GIRLS', a: '13', b: '15', stage: lt > fi - 0.03 ? 2 : lt > th - 0.03 ? 1 : 0, bone: eio(seg(lt, th, fi + 0.4)), t, sc: pop(lt, 0.02, 0.2), hi: blip(lt, gi, 0.4) });
        scr(() => K.pill('USUALLY', US[0], US[1], 44, C.yellow, C.ink, pop(lt, us - 0.03, 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + us, 'pop', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.4 }); cue(st + fi, 'pop', { gain: 0.4 });
  }
  {
    const st = at('boys', 6), fi = Wx('fifteen', 6, 1) - st, se = Wx('seventeen.', 6) - st;
    add({ id: 'S12', at: st, cam: [600, 690], zoom: 0.04, note: 'both age cards: GIRLS 13-15 (done, solid bone) and BOYS pops in (on screen at the cut); "15" on "fifteen", "15-17" on "seventeen" while its plates turn to bone; USUALLY stays',
      draw(lt, d, t) {
        plain();
        ages(lt, t, { stage: 2, bone: 1 }, { stage: lt > se - 0.03 ? 2 : lt > fi - 0.03 ? 1 : 0, bone: eio(seg(lt, fi, se + 0.4)), sc: pop(lt, 0.02, 0.2) });
        scr(() => K.pill('USUALLY', US[0], US[1], 44, C.yellow, C.ink, 1));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.4 });
  }

  // ── 12 · "And the verdict?" (wide, both pills pulse) ──
  {
    const st = at('and', 7), ve = Wx('verdict?', 7) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.04, note: 'back to the wide doorframe (on screen at the cut), both guess pills (no lens yet); both pulse on "verdict", the hero raises his brows',
      draw(lt, d, t) {
        doorScene(t, { face: { eyes: lt > ve ? 'wide' : 'n', mouth: 'flat', brow: lt > ve ? 0.9 : 0.4 }, pen: false });
        scr(() => pills({ a: pop(lt, 0.02, 0.2), b: pop(lt, 0.04, 0.2), ha: blip(lt, ve, 0.45), hb: blip(lt, ve + 0.12, 0.45) }));
      } });
    cue(st, 'whoosh'); cue(st + ve, 'pop', { gain: 0.4 });
  }

  // ── 13 · ANSWER "Locked in. Solid bone can't grow longer." ──
  const lk8 = Wx('locked', 8), cm0 = lk8 + 0.45, cm1 = cm0 + 1.5;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  const follow = (tt, t) => K.followPill(CMT[0], CMT[1], tt > cm1 ? pop(tt, cm1, 0.3) : 0, t, 46);
  {
    const st = at('locked', 8), lk = lk8 - st, inn = Wx('in.', 8) - st, so = Wx('solid', 8) - st, lo = Wx('longer.', 8) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.04, note: 'ANSWER (72%): wide doorframe + pills (on screen at the cut); on "Locked" A gets the check, B dims with a grey X beside it, the knee lens pops showing solid bone and a padlock clicks shut on "in"; ring round the lens on "Solid"; ring on the top pencil mark on "longer" (the marks stop there); COMMENT A OR B (never voiced) 1.5 s, then + FOLLOW',
      draw(lt, d, t) {
        const r = eo(seg(lt, lk, lk + 0.25));
        doorScene(t, { face: { eyes: 'n', mouth: lt > lk ? 'smirk' : 'flat', brow: 0.5, smirk: lt > lk }, pen: false, hi: blip(lt, lo, 0.8) });
        K.plKneeWin(WIDE_LENS[0], WIDE_LENS[1], WIDE_LENS[2], { bone: 1, t, tail: KNEE, sc: pop(lt, lk - 0.02, 0.3) });
        K.hiRing(WIDE_LENS[0], WIDE_LENS[1], WIDE_LENS[2] + 30, WIDE_LENS[2] + 30, blip(lt, so, 0.6));
        K.gpPadlock(WIDE_LENS[0] + 118, WIDE_LENS[1] - 112, 0.9, { lock: eo(seg(lt, inn - 0.05, inn + 0.12)), sc: pop(lt, lk + 0.05, 0.25) });
        scr(() => { pills({ check: pop(lt, lk, 0.3), ha: blip(lt, lk, 0.4), dimB: r, xB: r }); cmPill(st + lt); follow(st + lt, t); });
      } });
    cue(st, 'whoosh'); cue(lk8, 'slam', { gain: 0.45 }); cue(st + inn, 'tock', { gain: 0.45 }); cue(cm0, 'pop', { gain: 0.3 }); cue(st + so, 'pop', { gain: 0.3 }); cue(st + lo, 'pop', { gain: 0.3 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 14-15 · "Growing past eighteen? / It's rare, usually an inch or less." (close-up on the top marks) ──
  {
    const st = at('growing', 9), ei = Wx('eighteen?', 9) - st;
    add({ id: 'S15', at: st, cam: [600, 640], zoom: 0.05, note: 'close-up of his head + the top of the mark ladder (on screen at the cut); PAST 18? pill + ring on the top mark on "eighteen"; + FOLLOW stays',
      draw(lt, d, t) {
        CU(2, () => doorScene(t, { face: { eyes: 'n', mouth: 'flat', brow: 0.7, look: 0.6 }, pen: false, hi: blip(lt, ei, 0.8) }));
        scr(() => { K.pill('PAST 18?', 800, 330, 56, C.ink, C.white, pop(lt, ei - 0.03, 0.3)); K.followPill(CMT[0], CMT[1], 1, t, 46); });
      } });
    cue(st, 'whoosh'); cue(st + ei, 'pop', { gain: 0.4 });
  }
  {
    const st = at("it's", 9), ra = Wx('rare,', 9) - st, inch = Wx('inch', 9) - st;
    const k = 2.6, top = K.PL_MARKS[K.PL_MARKS.length - 1], INCH = 10;   // 1 inch ≈ 10 px at the hero's scale (680 px ≈ 70 in)
    add({ id: 'S16', at: st, cam: [600, 640], zoom: 0.05, note: 'closer on the top mark + his head (on screen at the cut); RARE pill on "rare"; on "inch" a tiny yellow bracket adds one inch above the top mark (dashed new mark) + 1 INCH OR LESS pill; + FOLLOW stays',
      draw(lt, d, t) {
        CU(k, () => {
          doorScene(t, { face: { eyes: 'n', mouth: 'smile', brow: 0.5, look: 0.6 }, pen: false });
          const a = seg(lt, inch - 0.03, inch + 0.25);
          if (a > 0) {
            ctx.save(); ctx.globalAlpha = a; ctx.setLineDash([6, 5]); line([[745, top - INCH], [770, top - INCH]], '#8E877B', 4); ctx.setLineDash([]); ctx.restore();
            const yb = lerp(top, top - INCH, eo(a)); const B = [[782, top + 1], [800, top + 1], [800, yb - 1], [782, yb - 1]]; line(B, C.ink, 8); line(B, C.yellow, 4); K.hiRing(782, top - INCH / 2, 34, 24, a * 0.9);
          }
        });
        scr(() => {
          K.pill('RARE', 820, 340, 60, C.yellow, C.ink, pop(lt, ra - 0.03, 0.3));
          K.pill('1 INCH OR LESS', 790, 470, 44, C.ink, C.white, pop(lt, inch - 0.03, 0.3));
          K.followPill(CMT[0], CMT[1], 1, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + ra, 'pop', { gain: 0.4 }); cue(st + inch, 'pop', { gain: 0.4 });
  }

  // ── 16 · TEASE "Next Body File: cold showers." (towel hero by the cold shower) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, co = Wx('cold', 10) - st, sh = Wx('showers.', 10) - st;
    const TX = 470, TS = 0.8, TY = FLOOR - 620 * TS, SHX = 880, SHY = 520;
    add({ id: 'S17', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"): bathroom tiles, the wet-haired hero with a towel over his shoulders shivering (on screen at the cut), a shower head on the right; NEXT pill at lt 0.05, BODY FILES on "Body"; cold pale-blue spray + snowflake on "cold"; a cold drop hits his shoulder and he gasps on "showers"',
      draw(lt, d, t) {
        K.thTiles();
        ctx.fillStyle = C.floor; ctx.fillRect(-300, FLOOR, W + 600, H); ctx.fillStyle = '#D8CFBC'; ctx.fillRect(-300, FLOOR - 14, W + 600, 14);
        const fl = seg(lt, co - 0.05, co + 0.2);
        K.showerHead(SHX, SHY, 0.8, { flow: fl, t, fall: 400 });
        K.snowflake(SHX + 60, SHY + 230, 34 * pop(lt, co, 0.3), '#7FB0CC', 9, t * 0.8);
        const gasp = lt > sh;
        K.gpTowelHero({ x: TX, y: TY, s: TS, t, shiver: lt > co ? 1 : 0.35, eyes: gasp ? 'wide' : 'n', mouth: gasp ? 'o' : 'flat', brow: gasp ? 1 : 0.5 });
        const du = seg(lt, sh - 0.45, sh);
        if (du > 0 && du < 1) K.drop(lerp(SHX - 60, TX + 95, du), lerp(SHY + 40, TY - 175 * TS, du * du), 0.5, Math.PI, 1);
        K.shockLines(TX, TY - 338 * TS, 115, gasp ? clamp((lt - sh) * 5) : 0);
        scr(() => { K.pill('NEXT', 175, 130, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25)); badge(730, 130, pop(lt, bo), 40); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + co, 'bubbles', { dur: 0.8, gain: 0.25 }); cue(st + sh, 'boing', { gain: 0.35 });
  }

  // ── 17 · LOOP "The gasp you can't stop." → the frame-1 doorframe + end card ──
  {
    const st = at('the', 10), ga = Wx('gasp', 10) - st, Z = 0;
    add({ id: 'S18', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 doorframe (scene clock t - T_LAST, no push, punch cancelled) = frame 1; he gasps on "gasp" (wide eyes, open mouth) and settles back to the frame-1 face by "stop"; end card top: BODY FILES + FOLLOW (left), the cold-shower badge + NEXT (right)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const gasp = lt > ga && lt < ga + 0.85;
        hookScene(tl, { face: gasp ? { eyes: 'wide', mouth: 'o', brow: 1, look: 0.5 } : F1_FACE });
        ctx.restore();
        scr(() => {
          badge(290, 110, pop(lt, 0.08, 0.3), 34);
          K.followPill(290, 192, pop(lt, 0.25), t, 36);
          K.gpShowerBadge(810, 190, 0.6, { t, sc: pop(lt, 0.12, 0.3) * (1 + 0.1 * blip(lt, ga, 0.4)) });
          K.pill('NEXT', 810, 330, 40, C.yellow, C.ink, pop(lt, 0.2, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + ga, 'boing', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
