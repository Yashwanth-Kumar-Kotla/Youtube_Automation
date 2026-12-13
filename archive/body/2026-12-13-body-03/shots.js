// WHAT DOES YOUR BLOOD TYPE ACTUALLY MEAN?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): extreme macro of the hero's fingertip (pad up) at a finger-prick test, a tiny red
// bead of blood rising on the pad, a cyan-ringed lens "inside the bead" (top left) shows red cells wearing A / B / A+B name
// tags and one BARE cell (the O-negative answer, rewatch detail), the hero's head top right wincing (eyes squeezed).
// No needle or lancet on screen, no gore: a tiny cartoon bead only. The loop shot draws the same scene on t - T_LAST with
// main.js's punch-in cancelled, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess pills read "1 O" / "2 AB" (not A / B, which would clash with the blood types); comment pill "COMMENT 1 OR 2".
// words.json fixed by hand (Whisper glitches, checked on the waveform envelope; original in data/words.orig.json):
// One 2.46 (was zero-length 2.66), O, 4.50-4.70 (was zero-length 4.68), Tag 11.00 (was zero-length 11.20), A 11.18,
// tag 12.20 (was zero-length 12.40), Ever 6.08 (6.14), Your(L3) 8.74 (8.80), Answer 23.70 (23.76), None 25.12 (25.20),
// Body 29.30 (29.42), Your(L11) 30.94 (31.02).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, bigText } from './core/lib.js';
import { T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  // exact word lookup (Wd() matches prefixes); n = occurrence in the line
  const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
  const Wx = (word, line, n = 0) => {
    const hits = T.words.filter((w) => w.line === line && norm(w.w) === norm(word));
    if (!hits[n]) throw new Error(`word "${word}" #${n} not in line ${line}`);
    return hits[n].s;
  };
  const at = (w, i, n = 0) => Wx(w, i, n) - 0.05;          // cut = the caption chunk's start
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the hook set: fingertip macro + blood bead + lens + wincing hero head ──
  const HOOK_CAM = [540, 640];
  const FG = { x: 430, y: 690, s: 1.5, ang: 0.38 };
  const LENS = [262, 345], LR = 150;
  const HEAD = [858, 318], HS = 0.78;
  const BLOOD_W = 0.78;                                      // "blood" (line 0): the bead swells
  const hookScene = (t0, { ring = 0, splinter = null, push = 0, eyes = 'squeeze', mouth = 'flat' } = {}) => {
    const tc = t0 + 40;   // scene clock offset: periodic drift needs t > 0 (the loop shot passes t - T_LAST, negative)
    plain(C.bg);
    circle(560, 600, 470, '#EFEADF');
    const bead = 22 + 7 * eob(seg(t0, BLOOD_W, BLOOD_W + 0.35)) + 3 * eo(seg(t0, BLOOD_W + 0.35, 2.3));
    // hero bust (behind the finger): shoulders + neck, then the head, wincing
    rr(HEAD[0] - 170, HEAD[1] + 180, 340, 440, 90); ctx.fillStyle = C.shirt; ctx.fill(); rr(HEAD[0] + 70, HEAD[1] + 180, 100, 440, [0, 90, 0, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
    ctx.beginPath(); ctx.ellipse(HEAD[0], HEAD[1] + 186, 52, 30, 0, 0, Math.PI); ctx.fillStyle = C.skin; ctx.fill(); ctx.strokeStyle = C.shirtShade; ctx.lineWidth = 12; ctx.stroke();
    rr(HEAD[0] - 34, HEAD[1] + 60, 68, 140, 20); ctx.fillStyle = C.skin; ctx.fill();
    K.heroHead(HEAD[0], HEAD[1], HS, { eyes, mouth, brow: 0.9, sad: 0.6, look: -1 }, -0.12);
    const f = K.bgFinger(FG.x, FG.y, FG.s, FG.ang, { bead, prick: 1, splinter, push, t: tc });
    const [bx, by, br] = f.bead;
    // pointer from the bead to the lens ("what's inside the drop")
    line([[bx - br * 0.7, by - br * 0.5], [LENS[0] + LR * 0.72, LENS[1] + LR * 0.72]], C.ink, 8);
    circle(bx - br * 0.7, by - br * 0.5, 10, C.cyan);
    K.shockLines(bx + 6, by - 4, br + 22, 1);
    K.bgLens(LENS[0], LENS[1], LR, { t: tc, ring });
    return f;
  };

  // ── 1 · HOOK "What does your blood type actually mean?" ──
  {
    const bl = Wx('blood', 0), me = Wx('mean?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = felt moment: macro fingertip (pad up) with a tiny red bead rising on it, hero head top right wincing (eyes squeezed), cyan lens top left "inside the bead": red cells with A / B / A+B name tags + one bare cell (rewatch) all from frame 0; the bead swells on "blood"; yellow ring round the lens on "mean"',
      draw(lt, d, t) {
        hookScene(t, { ring: blip(lt, me, 0.7) });
      } });
    cue(0.02, 'pop', { gain: 0.25 }); cue(bl, 'plop', { gain: 0.45 }); cue(me, 'pop', { gain: 0.5 });
  }

  // option pills (guess + answer)
  const pills = (P1, P2, PS, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0 } = {}) => {
    K.abPill('1', 'O', P1[0], P1[1], PS, { sc: a, hi: ha, check });
    K.abPill('2', 'AB', P2[0], P2[1], PS, { sc: b, hi: hb, dim: dimB });
  };
  const PEOPLE = [[130, 0.0], [290, 0.0], [450, 0.0], [630, 0.0], [790, 0.0], [950, 0.0]];
  const PCOL = [C.shirt, C.leaf, C.pot, C.pinkDark, C.pants, C.shirtShade];

  // ── 2a · "One type can go to almost anyone." ──
  {
    const st = at('one', 1), ty = Wx('type', 1) - st, go = Wx('go', 1) - st, an = Wx('anyone.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 600], zoom: 0.05, note: 'a blood bag labelled "?" (on screen at the cut) bounces on "type"; six grey person icons + red arrows fan out from the bag on "go"; all six fill with colour on "anyone"',
      draw(lt, d, t) {
        plain(C.bg);
        K.bgBloodBag(540, 430, 0.9, { label: '?', swing: Math.sin(t * 2) * 0.03, sc: 1 + 0.08 * blip(lt, ty, 0.35) });
        PEOPLE.forEach(([x], i) => {
          const a = pop(lt, go + i * 0.04, 0.3);
          if (a <= 0) return;
          const ang = Math.atan2(880 - 720, x - 540), dist = Math.hypot(880 - 720, x - 540);
          K.flowArrow(540 + Math.cos(ang) * dist * 0.6, 720 + Math.sin(ang) * dist * 0.6, 110, ang, clamp(a), C.red, 12);
          const lit = eo(seg(lt, an + i * 0.05, an + 0.2 + i * 0.05));
          K.personIcon(x, 985, 0.85, lit > 0.5 ? PCOL[i] : '#C9C2B5', a * (1 + 0.1 * blip(lt, an + i * 0.05, 0.3)));
        });
      } });
    cue(st, 'whoosh'); cue(st + ty, 'boing', { gain: 0.3 }); cue(st + go, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + an, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 2b · GUESS "O, or AB? Guess." ──
  {
    const st = at('o,', 1), o = Wx('o,', 1) - st, ab = Wx('ab?', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.05, note: 'guess: the "?" blood bag (smaller, top) on screen at the cut; pill 1 O pops on "O" (lt 0.05), pill 2 AB on "AB"; both bounce + a yellow "?" on "Guess"',
      draw(lt, d, t) {
        plain(C.bg);
        K.bgBloodBag(540, 400, 0.72, { label: '?', swing: Math.sin(t * 2) * 0.03 });
        const bo = blip(lt, gu, 0.3);
        pills([540, 790], [540, 950], 60, { a: pop(lt, o - 0.02), b: pop(lt, ab), ha: blip(lt, o, 0.4) + bo, hb: blip(lt, ab, 0.4) + bo });
        K.pill('?', 830, 300, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + o, 'pop', { gain: 0.7 }); cue(st + ab, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · RELATABLE "Ever been asked your blood type and had no clue?" ──
  {
    const st = at('ever', 2), as = Wx('asked', 2) - st, bt = Wx('blood', 2) - st, no = Wx('no', 2) - st, cl = Wx('clue?', 2) - st;
    const HERO = { x: 320, y: 850, s: 0.9 };
    const FORM = [770, 640], FS = 0.78;
    add({ id: 'S04', at: st, cam: [560, 640], zoom: 0.05, note: 'relatable: clinic counter, the hero (left) holds a pen over a clipboard form (right) with an empty BLOOD TYPE box, all on screen at the cut; a "TYPE?" speech bubble from off screen on "asked"; yellow ring round the empty box on "blood type"; sweat drop on "no"; a red "?" fills the box + he shrugs with his free arm, wide eyes, on "clue"',
      draw(lt, d, t) {
        plain(C.bg);
        const box = K.bgForm(FORM[0], FORM[1], FS, { q: seg(lt, cl, cl + 0.3), rot: 0.04 });
        const shrug = eo(seg(lt, cl - 0.05, cl + 0.2));
        const hover = Math.sin(lt * 9) * 6 * (1 - shrug);
        K.man({ ...HERO, eyes: lt > cl ? 'wide' : 'n', mouth: lt > cl ? 'flat' : 'smile', brow: lt > no ? 1 : 0.3, sweat: lt > no ? 1 : 0, look: lt > cl ? 0 : 1,
          arm: { e: [300, -150], h: [411, -22] }, armL: K.armPose(K.ARM.down, { e: [240, -40], h: [230, -165] }, shrug),
          holding: () => K.bgPen(472, -83 + hover, 1, -2.36) });
        // counter in front (hides his legs)
        ctx.fillStyle = '#D6CDB9'; ctx.fillRect(-300, 1000, W + 600, H); ctx.fillStyle = C.floor; ctx.fillRect(-300, 1018, W + 600, H);
        K.hiRing(box[0], box[1], 150, 90, blip(lt, bt, 0.8));
        K.textBubble('TYPE?', 320, 250, 330, 130, 120, 150, pop(lt, as, 0.3), 64);
      } });
    cue(st, 'whoosh'); cue(st + as, 'pop', { gain: 0.5 }); cue(st + bt, 'pop', { gain: 0.4 }); cue(st + no, 'plop', { gain: 0.3 }); cue(st + cl, 'boing', { gain: 0.45 });
  }

  // ── 4 · "Your red cells wear tiny name tags." (zoom into the bead) ──
  {
    const st = at('your', 3), re = Wx('red', 3) - st, ti = Wx('tiny', 3) - st, na = Wx('name', 3) - st, tg = Wx('tags.', 3) - st;
    const LC = [540, 640], R = 400;
    const CELLS = [[-170, -110, ['A']], [180, -130, ['B']], [0, 170, ['A', 'B']]];
    add({ id: 'S05', at: st, cam: LC, zoom: 0.08, note: 'inside the bead: x-ray film + a big cyan lens of yellow plasma with three red cells (cute faces) on screen at the cut; the cells bounce on "red"; their name tags (A, B, A+B) pop on "tiny"; the tags wiggle on "name"; yellow ring round the A tag on "tags"',
      draw(lt, d, t) {
        K.xray(t);
        ctx.save(); ctx.translate(LC[0], LC[1]);
        circle(0, 0, R + 22, C.ink); circle(0, 0, R + 12, C.cyan);
        ctx.save(); ctx.beginPath(); ctx.arc(0, 0, R, 0, Math.PI * 2); ctx.clip();
        ctx.fillStyle = '#F6E3A1'; ctx.fillRect(-R - 10, -R - 10, 2 * R + 20, 2 * R + 20);
        for (let i = 0; i < 6; i++) { rr(((i * 173 + t * 60) % (2 * R + 300)) - R - 150, -R * 0.8 + i * R * 0.3, 200, 18, 9); ctx.fillStyle = '#FBF0C8'; ctx.fill(); }
        ctx.restore(); ctx.restore();
        CELLS.forEach(([cx, cy, tg0], i) => {
          const wig = Math.sin(lt * 14) * 0.12 * blip(lt, na, 0.5);
          K.bgCell(LC[0] + cx + Math.sin(t * 1.2 + i * 2) * 8, LC[1] + cy + Math.cos(t + i) * 8, 105, { tags: tg0, tagSc: [pop(lt, ti + i * 0.08, 0.25), pop(lt, ti + 0.05 + i * 0.08, 0.25)], face: 'n', rot: Math.sin(t * 0.8 + i) * 0.06 + wig, sc: 1 + 0.08 * blip(lt, re + i * 0.05, 0.3) });
        });
        const a0 = [LC[0] - 170 + Math.sin(t * 1.2) * 8 - 0.44 * 105, LC[1] - 110 + Math.cos(t) * 8 - 0.74 * 105];
        K.hiRing(a0[0], a0[1], 70, 76, blip(lt, tg, 0.8));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.35, gain: 0.25 }); cue(st + re, 'boing', { gain: 0.25 }); cue(st + ti, 'pop', { gain: 0.6 }); cue(st + ti + 0.16, 'pop', { gain: 0.4 }); cue(st + tg, 'pop', { gain: 0.4 });
  }

  // ── lineup helpers ──
  const FLOOR = 1090;
  const typePill = (text, x, y, sc, size = 34) => K.pill(text, x, y, size, C.ink, C.white, sc);

  // ── 5 · "Tag A means type A, tag B means type B." ──
  {
    const st = at('tag', 4), a1 = Wx('a', 4) - st, a2 = Wx('a,', 4) - st, b1 = Wx('b', 4) - st, b2 = Wx('b.', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.05, note: 'police lineup wall: two worried red cells on screen at the cut; an A tag slaps onto the left cell on "A", TYPE A pill on "type A"; a B tag onto the right cell on "B", TYPE B pill on "type B"',
      draw(lt, d, t) {
        K.bgLineupWall(FLOOR);
        K.bgCell(320, 700 + Math.sin(t * 2) * 6, 160, { tags: ['A'], tagSc: [pop(lt, a1, 0.25)], face: lt > a2 ? 'n' : 'worry', look: 0.3 });
        K.bgCell(760, 700 + Math.sin(t * 2 + 1) * 6, 160, { tags: ['B'], tagSc: [pop(lt, b1, 0.25)], face: lt > b2 ? 'n' : 'worry', look: -0.3 });
        typePill('TYPE A', 320, 950, pop(lt, a2), 44);
        typePill('TYPE B', 760, 950, pop(lt, b2), 44);
      } });
    cue(st, 'whoosh'); cue(st + a1, 'thud', { gain: 0.45 }); cue(st + a2, 'pop', { gain: 0.5 }); cue(st + b1, 'thud', { gain: 0.45 }); cue(st + b2, 'pop', { gain: 0.5 });
  }

  // ── 6 · "Both? You're AB. Neither? You're O." ──
  {
    const st = at('both?', 5), bo = Wx('both?', 5) - st, ab = Wx('ab.', 5) - st, ne = Wx('neither?', 5) - st, o = Wx('o.', 5) - st;
    const XS = [195, 415, 635, 855], Y = 720, R = 92;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.04, note: 'lineup widens to four cells (all on screen at the cut): A and B (tagged, TYPE A / TYPE B pills), then two bare cells; the third gets both tags on "Both", TYPE AB on "AB"; the fourth shows dashed empty slots + a smug face on "Neither", TYPE O on "O"',
      draw(lt, d, t) {
        K.bgLineupWall(FLOOR);
        const bob = (i) => Math.sin(t * 2 + i) * 5;
        K.bgCell(XS[0], Y + bob(0), R, { tags: ['A'], face: 'n' });
        K.bgCell(XS[1], Y + bob(1), R, { tags: ['B'], face: 'n' });
        K.bgCell(XS[2], Y + bob(2), R, { tags: ['A', 'B'], tagSc: [pop(lt, bo, 0.25), pop(lt, bo + 0.1, 0.25)], face: lt > bo ? 'happy' : 'worry' });
        const nn = lt > ne;
        K.bgCell(XS[3], Y + bob(3), R, { empty: nn ? [0, 1] : [], face: nn ? 'smug' : 'worry', sc: 1 + 0.06 * blip(lt, ne, 0.3) });
        typePill('TYPE A', XS[0], 900, 1, 30); typePill('TYPE B', XS[1], 900, 1, 30);
        typePill('TYPE AB', XS[2], 900, pop(lt, ab), 30); typePill('TYPE O', XS[3], 900, pop(lt, o), 30);
      } });
    cue(st, 'whoosh'); cue(st + bo, 'thud', { gain: 0.45 }); cue(st + ab, 'pop', { gain: 0.5 }); cue(st + ne, 'boing', { gain: 0.3 }); cue(st + o, 'pop', { gain: 0.5 });
  }

  // ── 7 · "Plus or minus? That's one more tag." ──
  {
    const st = at('plus', 6), pl = Wx('plus', 6) - st, mi = Wx('minus?', 6) - st, on = Wx('one', 6) - st, tg = Wx('tag.', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 660], zoom: 0.06, note: 'closer on two cells (on screen at the cut): left A cell, right bare O cell; a yellow "+" tag slaps onto the left cell on "Plus" (PLUS pill), the right cell shows a dashed empty third slot on "minus" (MINUS pill); yellow ring round the "+" tag on "one"; it bounces on "tag"',
      draw(lt, d, t) {
        K.bgLineupWall(FLOOR);
        const L = K.bgCell(320, 720 + Math.sin(t * 2) * 5, 160, { tags: ['A'], rh: '+', tagSc: [1, 1, pop(lt, pl, 0.25) * (1 + 0.15 * blip(lt, tg, 0.3))], face: lt > pl ? 'happy' : 'n' });
        K.bgCell(760, 720 + Math.sin(t * 2 + 1) * 5, 160, { empty: lt > mi ? [0, 1, 2] : [0, 1], face: 'smug' });
        K.pill('PLUS', 320, 960, 44, C.yellow, C.ink, pop(lt, pl, 0.3));
        K.pill('MINUS', 760, 960, 44, C.ink, C.white, pop(lt, mi, 0.3));
        const p = L.slot(2);
        K.hiRing(p[0], p[1], 80, 86, blip(lt, on, 0.8));
      } });
    cue(st, 'whoosh'); cue(st + pl, 'thud', { gain: 0.45 }); cue(st + mi, 'pop', { gain: 0.45 }); cue(st + on, 'pop', { gain: 0.4 }); cue(st + tg, 'boing', { gain: 0.3 });
  }

  // ── plasma helpers ──
  const youPill = (sc) => K.pill('YOU: TYPE A', 540, 255, 40, C.ink, C.white, sc);

  // ── 8a · RE-HOOK "But here's the twist:" (hard cut into the yellow plasma river) ──
  {
    const st = at('but', 7), tw = Wx('twist:', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 660], zoom: 0.16, note: 'RE-HOOK: hard cut from the pale lineup into the yellow PLASMA river between pink vessel walls, camera crashes in; two navy Y-shaped antibody guards already patrolling at the cut (PLASMA pill from lt 0.04); a third guard zooms in from the right + all turn angry + yellow burst on "twist"',
      draw(lt, d, t) {
        K.bgPlasma(t);
        const ang = lt > tw;
        K.bgGuard(300, 680 + Math.sin(t * 2.4) * 14, 1, { rot: -0.2, mood: ang ? 'angry' : 'n', look: 0.6, t });
        K.bgGuard(720, 820 + Math.sin(t * 2.1 + 1) * 14, 0.9, { rot: 0.25, mood: ang ? 'angry' : 'n', look: -0.6, t });
        const ix = lerp(1300, 820, eo(seg(lt, tw - 0.1, tw + 0.3)));
        K.bgGuard(ix, 470 + Math.sin(t * 2.7) * 12, 0.85, { rot: -0.4, mood: 'angry', look: -1, t });
        K.pill('PLASMA', 540, 255, 44, C.ink, C.white, pop(lt, 0.04, 0.25));
        K.burst(540, 620, 1.4, blip(lt, tw, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + tw - 0.1, 'zip', { gain: 0.35 }); cue(st + tw, 'slam', { gain: 0.45 });
  }

  // ── 8b · "your plasma attacks A or B tags you lack." ──
  {
    const st = at('your', 7), at_ = Wx('attacks', 7) - st, a = Wx('a', 7) - st, b = Wx('b', 7) - st, la = Wx('lack.', 7) - st;
    const AC = [280, 600], BC = [715, 600];
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.05, note: 'plasma river: an A-tag cell (left) and a B-tag cell (right) with three guards, all on screen at the cut; YOU: TYPE A pill at lt 0.03; guards turn angry + swim toward the B cell on "attacks"; the A cell bounces with a green check on "A" (yours = safe); red ring round the B tag on "B"; the guards clamp onto the B cell (it goes wide-eyed) on "lack"',
      draw(lt, d, t) {
        K.bgPlasma(t);
        const m = eio(seg(lt, at_, la)), g = eo(seg(lt, la, la + 0.25));
        K.bgCell(AC[0], AC[1] + Math.sin(t * 2) * 6, 120, { tags: ['A'], face: lt > a ? 'happy' : 'n', sc: 1 + 0.08 * blip(lt, a, 0.3) });
        const Bc = K.bgCell(BC[0] + Math.sin(t * 3) * 4 * g, BC[1], 120, { tags: ['B'], face: lt > la ? 'wide' : lt > b ? 'worry' : 'n' });
        const angry = lt > at_ ? 'angry' : 'n';
        const G = [[[230, 890], [BC[0] - 170, BC[1] + 150], -0.6], [[540, 950], [BC[0], BC[1] + 215], 0], [[860, 920], [BC[0] + 170, BC[1] + 150], 0.6]];
        G.forEach(([p0, p1, r1], i) => K.bgGuard(lerp(p0[0], p1[0], m), lerp(p0[1], p1[1], m) + Math.sin(t * 2.5 + i) * 10 * (1 - g), 0.62, { rot: lerp(0, r1, m), mood: angry, look: 0.5, grab: g, t }));
        K.checkMark(AC[0] - 125, AC[1] + 70, 0.6, pop(lt, a, 0.3));
        const bt = Bc.slot(0);
        K.hiRing(bt[0], bt[1], 64, 70, blip(lt, b, 0.7) + (lt > b + 0.35 ? 0 : 0), 0);
        if (lt > b) { ctx.save(); ctx.globalAlpha = clamp(seg(lt, b, b + 0.15)); ctx.beginPath(); ctx.ellipse(bt[0], bt[1], 62, 68, 0, 0, Math.PI * 2); ctx.lineWidth = 12; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore(); }
        youPill(pop(lt, 0.03, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + at_, 'alarm', { dur: 1.0, gain: 0.15 }); cue(st + a, 'pop', { gain: 0.5 }); cue(st + b, 'pop', { gain: 0.5 }); cue(st + la, 'thud', { gain: 0.5 });
  }

  // ── 9 · "Get the wrong type? It's war." ──
  {
    const st = at('get', 8), wr = Wx('wrong', 8) - st, ty = Wx('type?', 8) - st, wa = Wx('war.', 8) - st;
    const CC = [540, 640];
    add({ id: 'S11', at: st, cam: CC, zoom: 0.07, note: 'plasma: a B-tag cell (the wrong type) in the middle with four angry guards around it, all on screen at the cut (YOU: TYPE A pill carried over); red WRONG ring + warning on "wrong"; the guards close in + clamp on "type"; the cell pops into flying round fragments (schematic, no gore) under a yellow WAR! star on "war"',
      draw(lt, d, t) {
        K.bgPlasma(t);
        const close = eio(seg(lt, ty - 0.05, wa)), popd = lt > wa;
        const rr0 = lerp(300, 205, close);
        const GA = [Math.PI * 0.75, Math.PI * 0.25, -Math.PI * 0.25, -Math.PI * 0.75];
        GA.forEach((a, i) => {
          const gx = CC[0] + Math.cos(a) * rr0, gy = CC[1] + Math.sin(a) * rr0 + Math.sin(t * 3 + i) * 8;
          const away = popd ? eo(seg(lt, wa, wa + 0.4)) * 60 : 0;
          K.bgGuard(gx + Math.cos(a) * away, gy + Math.sin(a) * away, 0.6, { rot: a - Math.PI / 2, mood: 'angry', grab: eo(seg(lt, ty + 0.2, ty + 0.4)), t, look: 0 });
        });
        if (!popd) K.bgCell(CC[0] + Math.sin(t * 30) * 4 * close, CC[1], 125, { tags: ['B'], face: lt > wr ? 'wide' : 'worry' });
        K.bgPop(CC[0], CC[1], 150, seg(lt, wa, wa + 0.55));
        K.hiRing(CC[0], CC[1], 175, 165, blip(lt, wr, 0.6));
        if (lt > wr && !popd) { ctx.save(); ctx.globalAlpha = clamp(seg(lt, wr, wr + 0.15)); ctx.beginPath(); ctx.ellipse(CC[0], CC[1], 168, 158, 0, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore(); }
        K.warning(860, 420, 0.55 * pop(lt, wr, 0.3));
        K.popStar(CC[0], CC[1] - 20, 0.85, pop(lt, wa, 0.25), t, 'WAR!');
        youPill(1);
      } });
    cue(st, 'whoosh'); cue(st + wr, 'pop', { gain: 0.5 }); cue(st + wr, 'alarm', { dur: 0.8, gain: 0.18 }); cue(st + ty, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + wa, 'slam', { gain: 0.6 });
  }

  // ── 10a · ANSWER "Answer: O negative." ──
  const CMT = [540, 150];
  const comment = (sc) => K.pill('COMMENT 1 OR 2', CMT[0], CMT[1], 48, C.ink, C.yellow, sc);
  const CMT_IN = Wx('o', 9) + 0.1, CMT_OUT = Wx('none', 9) + 0.55;   // full size ~1.3 s, never in the first 3 s, never voiced
  const cmtSc = (t) => (t < CMT_IN ? 0 : t < CMT_OUT ? eob(seg(t, CMT_IN, CMT_IN + 0.2)) : 1 - eo(seg(t, CMT_OUT, CMT_OUT + 0.15)));
  {
    const st = at('answer:', 9), an = Wx('answer:', 9) - st, o = Wx('o', 9) - st, ng = Wx('negative.', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 620], zoom: 0.04, note: 'ANSWER: plasma river, the bare O-negative cell (smug, three dashed empty tag slots) in the middle, two guards at the sides and both guess pills, all on screen at the cut; pill 1 O gets the green check + pill 2 AB dims on "O"; COMMENT 1 OR 2 pill from ~0.1 s after "O" (full size ~1.3 s, into S13); O NEGATIVE label pops on "negative"',
      draw(lt, d, t) {
        K.bgPlasma(t);
        K.bgGuard(150, 620 + Math.sin(t * 2.4) * 12, 0.6, { rot: 0.3, mood: 'angry', look: 1, t });
        K.bgGuard(930, 600 + Math.sin(t * 2.1 + 1) * 12, 0.6, { rot: -0.3, mood: 'angry', look: -1, t });
        K.bgCell(540, 520 + Math.sin(t * 2) * 6, 140, { empty: [0, 1, 2], face: 'smug', sc: 1 + 0.08 * blip(lt, o, 0.3) });
        K.pill('O NEGATIVE', 540, 730, 40, C.red, C.white, pop(lt, ng, 0.3));
        pills([540, 850], [540, 990], 50, { check: pop(lt, o, 0.3), dimB: eo(seg(lt, o, o + 0.3)), ha: blip(lt, o, 0.4) });
        comment(cmtSc(t));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.35 }); cue(st + o, 'pop', { gain: 0.7 }); cue(st + o + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(CMT_IN, 'pop', { gain: 0.4 }); cue(st + ng, 'pop', { gain: 0.4 });
  }

  // ── 10b · "None of those tags to attack." ──
  {
    const st = at('none', 9), no = Wx('none', 9) - st, tg = Wx('tags', 9) - st, ak = Wx('attack.', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.05, note: 'the bare O-negative cell floats left to right past three guards (all on screen at the cut); its dashed empty slots get a yellow ring on "None"; the guards lean in and sniff on "tags", go puzzled with "?" pills on "attack" and let it pass; rewatch: a small air-ambulance helicopter top right with an O NEG ON BOARD tag (NHSBT) from lt 0.3; COMMENT 1 OR 2 pill still full size for the first ~0.5 s',
      draw(lt, d, t) {
        K.bgPlasma(t);
        const cx = lerp(300, 760, eio(seg(lt, 0, d))), cy = 640 + Math.sin(t * 2) * 8;
        const sniff = eo(seg(lt, tg - 0.1, tg + 0.2)), puz = lt > ak;
        const GP = [[220, 925, 0.25], [560, 960, 0], [880, 925, -0.25]];
        GP.forEach(([gx, gy, r], i) => K.bgGuard(gx, gy - 60 * sniff + Math.sin(t * 2.4 + i) * 8, 0.6, { rot: r, mood: puz ? 'puzzled' : 'angry', look: clamp((cx - gx) / 300, -1, 1), lookY: -1, t }));
        const C0 = K.bgCell(cx, cy, 130, { empty: [0, 1, 2], face: 'smug', look: 0.5 });
        const s1 = C0.slot(1);
        K.hiRing(s1[0], s1[1] + 10, 170, 100, blip(lt, no, 0.8));
        GP.forEach(([gx, gy], i) => K.pill('?', gx + 95, gy - 130, 46, C.yellow, C.ink, pop(lt, ak + i * 0.06, 0.25)));
        K.bgHeli(850, 330 + Math.sin(t * 3) * 6, 0.62, { t, sc: pop(lt, 0.3, 0.3) });
        K.pill('O NEG ON BOARD', 850, 420, 26, C.ink, C.white, pop(lt, 0.4, 0.3));
        comment(cmtSc(t));
      } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.25 }); cue(st + tg, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + ak, 'boing', { gain: 0.35 });
  }

  // ── 11 · SHARE "Send this to whoever doesn't know their type." ──
  {
    const st = at('send', 10), se = Wx('send', 10) - st, wh = Wx('whoever', 10) - st, dn = Wx("doesn't", 10) - st, kn = Wx('know', 10) - st, ty = Wx('type.', 10) - st;
    const SHRUG = { e: [250, -40], h: [310, -175] };
    add({ id: 'S14', at: st, cam: [560, 620], zoom: 0.05, note: 'share: a big chat phone (right) to a contact named NO IDEA and the friend (ginger hair) standing left, both on screen at the cut; the video card (red bead + A tag) slides up into the chat on "Send"; SENT tag on "whoever"; yellow ring round NO IDEA on "doesn\'t"; the friend shrugs with a "?" on "know"; + FOLLOW pill pops on "type"',
      draw(lt, d, t) {
        plain(C.bg);
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1090, W + 600, H); ctx.fillStyle = '#D6CDB9'; ctx.fillRect(-300, 1090, W + 600, 12);
        K.bgChatPhone(730, 620, 0.8, { slide: seg(lt, se, se + 0.35), sent: seg(lt, wh, wh + 0.3), ring: blip(lt, dn, 0.9), t });
        const sh = eo(seg(lt, kn - 0.05, kn + 0.2));
        K.man({ x: 265, y: 750, s: 0.55, hairCol: C.pot, eyes: 'n', mouth: lt > kn ? 'flat' : 'smile', brow: lt > kn ? 1 : 0.2, look: lt > kn ? 0 : 1,
          arm: K.armPose(K.ARM.down, SHRUG, sh), armL: K.armPose(K.ARM.down, SHRUG, sh) });
        K.pill('?', 265, 400, 60, C.yellow, C.ink, pop(lt, kn, 0.3));
        K.followPill(560, 150, pop(lt, ty, 0.3), t, 42);
      } });
    cue(st, 'whoosh'); cue(st + se, 'zip', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.6 }); cue(st + dn, 'pop', { gain: 0.35 }); cue(st + kn, 'boing', { gain: 0.35 }); cue(st + ty, 'pop', { gain: 0.45 });
  }

  // ── 12a · TEASE "Next Body File: splinters." (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 11), bo = Wx('body', 11) - st, sp = Wx('splinters.', 11) - st;
    const F2 = { x: 360, y: 660, s: 1.6, ang: 0.33 };
    add({ id: 'S15', at: st, cam: [560, 640], zoom: 0.06, note: 'tease (cut on "Next"): sky-blue screen, the same fingertip (pad up, no bead) with a tiny wood splinter at its pad, on screen at the cut; yellow NEXT pill at lt 0.03; the splinter slides in (shallow, no blood) by lt 0.4; BODY FILES badge on "Body"; yellow ring round the splinter + it wiggles on "splinters"',
      draw(lt, d, t) {
        plain(C.sky);
        const wig = blip(lt, sp, 0.5);
        const f = K.bgFinger(F2.x, F2.y, F2.s, F2.ang, { splinter: { k: 0.15 + 0.55 * eio(seg(lt, 0.05, 0.4)) - 0.08 * wig, out: 0, at: 170 }, t });
        const e = f.map(225, -170);
        K.hiRing(e[0], e[1], 150, 120, wig + (lt > sp + 0.25 ? 1 : 0), -0.4);
        K.pill('NEXT', 540, 190, 70, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(540, 1080, pop(lt, bo), 46);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + 0.1, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + sp, 'pop', { gain: 0.5 });
  }

  // ── 12b · LOOP "Your skin can spit them out." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('your', 11), sk = Wx('skin', 11) - st, sp = Wx('spit', 11) - st, ou = Wx('out.', 11) - st, Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 fingertip picture (scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled) with a splinter in the pad behind the bead; white skin-push arrows on "skin"; the splinter is nudged out on "spit" and flips away off the top by "out" (hero eyes pop open, back to the wince by the end); end card bottom left from ~0.1 s: BODY FILES + FOLLOW, splinter badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const out = seg(lt, sp, ou + 0.35);
        const surprised = lt > sp && lt < ou + 0.45;
        hookScene(tl, { splinter: out < 1 ? { k: 0.7, out, at: 230 } : null, push: blip(lt, sk, 0.9), eyes: surprised ? 'wide' : 'squeeze', mouth: surprised ? 'o' : 'flat' });
        badge(250, 935, pop(lt, 0.1, 0.3), 34);
        K.followPill(175, 1030, pop(lt, 0.3), t, 34);
        K.bgSplinterBadge(400, 1022, 0.5, pop(lt, 0.15, 0.3), t);
        K.pill('NEXT', 400, 1108, 30, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + sk, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + sp, 'boing', { gain: 0.45 }); cue(st + ou, 'zip', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
