// WHAT HAPPENS WHEN YOU STUB YOUR TOE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): floor-level macro of the hero's bare foot, big toe against a wooden desk leg, yellow
// impact burst, a red "IT'S BROKEN!" stamp with a small yellow "MYTH?" tag, and an x-ray lens on the toe where the two pain
// roads (thin bright + thick dim) are already drawn (rewatch detail). Scene clock: the last shot draws the hook with
// t - T_LAST, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S02): A BROKEN BONE / B JUST NERVES pills on "Broken" / "nerves". Re-hook (S07): hard cut + strong zoom into the
// x-ray leg's second road. Answer (S11): MYTH stamp slams on "Answer", check on B on "nerves", COMMENT A OR B pill;
// tiny A-DELTA / C FIBERS labels on the roads (rewatch). Tease (S14, from "Next"): leg bouncing under a desk, the foot swings
// toward the desk leg. Loop (S15, from "under"): the frame-1 picture + end card.
// words.json fixed by hand (Whisper zero-length glitches, checked on the waveform): Broken 2.32, bone 2.72, the 14.00,
// Next 30.36, Body 30.64.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle } from './core/lib.js';
import { T, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, i) => Wd(w, i) - 0.05;          // cut = the caption chunk's start
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame
  const fr = (u) => ((u % 1) + 1) % 1;

  // ── the hook set: foot macro against the desk leg + stamp + MYTH? tag + x-ray lens (frame 1 + loop) ──
  const HOOK_CAM = [540, 700];
  const FLOOR = 1010, LEGX = 860, LEGW = 130, FS = 1.15;
  const TOE = [LEGX - LEGW / 2 - 2, FLOOR - 56 * FS - 8];
  const LENS = [560, 660], LR = 158;
  const hookScene = (t, { squash = 0, hit = 0, ring = 0, lit = 0, wob = 0 } = {}) => {
    K.tbFloorRoom(FLOOR);
    K.tbDeskTop(LEGX - 260, W + 300, -120, 240);
    K.tbDeskLeg(LEGX, 100, FLOOR, LEGW);
    const sq = Math.max(squash, 0.35 + 0.15 * Math.sin(t * 9));
    K.tbFoot(TOE[0] - 6 * wob, TOE[1], FS, { red: 1, squash: sq, leg: -2.0, legLen: 1000 });
    K.burst(TOE[0] + 6, TOE[1] + 10, 1.1 + 0.4 * hit, 0.85 + 0.15 * Math.sin(t * 9));
    K.painZap(TOE[0] + 70, TOE[1] - 130, 0.8 + 0.3 * hit, 1, t);
    K.hiRing(TOE[0] - 55, TOE[1] + 10, 85, 80, ring);
    // x-ray lens on the toe: both roads already there (rewatch), the zap blip races (looping on the scene clock)
    ctx.save(); ctx.globalAlpha = 1; line([[LENS[0] + 70, LENS[1] + LR - 10], [TOE[0] - 60, TOE[1] - 40]], C.ink, 8); ctx.restore();
    K.lens(LENS[0], LENS[1], LR, 1, () => {
      K.tbFoot(115, 50, 0.48, { xr: true, leg: -2.0, legLen: 900, mesh: 1, meshLit: lit, fast: fr(t * 0.9) * 0.9, t });
    }, C.navy);
    K.stamp("IT'S BROKEN!", 410, 330, 64, -0.1, 1);
    K.pill('MYTH?', 760, 430, 44, C.yellow, C.ink, 1);
  };

  // ── 1 · HOOK "What happens when you stub your toe?" ──
  {
    const ha = Wd('happens', 0), sb = Wd('stub', 0), to = Wd('toe', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: floor-level macro, bare big toe against a wooden desk leg, yellow burst, red IT\'S BROKEN! stamp + yellow MYTH? tag, x-ray lens with both pain roads (rewatch), all from frame 0; toe squashes on "happens"; burst + shock lines grow on "stub" (foot recoils); yellow ring on the toe on "toe"',
      draw(lt, d, t) {
        hookScene(t, { squash: blip(lt, ha, 0.3), hit: blip(lt, sb, 0.5), wob: blip(lt, sb, 0.3), ring: blip(lt, to, 0.6), lit: blip(lt, sb, 0.8) });
      } });
    cue(0.0, 'thud', { gain: 0.5 }); cue(ha, 'boing', { gain: 0.25 }); cue(sb, 'slam', { gain: 0.5 }); cue(to, 'pop', { gain: 0.5 });
  }

  // option pills (guess + answer)
  const PA = [540, 940], PB = [540, 1062], PS = 46;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'BROKEN BONE', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'JUST NERVES', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2 · GUESS "Broken bone, or just screaming nerves? Take a guess." ──
  {
    const st = at('broken', 1), br = Wd('broken', 1) - st, sc = Wd('screaming', 1) - st, ne = Wd('nerves', 1) - st, gu = Wd('guess', 1) - st, ta = Wd('take', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.06, note: 'guess: two x-ray lenses on screen at the cut (left: toe bones, right: toe tip with the nerve-ending mesh); A BROKEN BONE pill pops on "Broken" with a red crack in the left lens; mesh flashes yellow + red zaps on "screaming"; B JUST NERVES pill on "nerves"; both pills bounce + "?" on "guess"',
      draw(lt, d, t) {
        plain();
        const crack = eo(seg(lt, br, br + 0.3));
        K.lens(300, 470, 220, lerp(0.9, 1, eob(seg(lt, 0, 0.2))), () => {
          K.tbFoot(250, 20, 1.3, { xr: true, leg: -2.0, legLen: 900, roads: false, t });
          if (crack > 0) { ctx.save(); ctx.globalAlpha = crack; const Q = [[48, -22], [62, -2], [46, 12], [60, 34]]; line(Q, C.ink, 18); line(Q, C.red, 10); ctx.restore(); }
        }, C.navy);
        const lit = clamp(eo(seg(lt, sc, sc + 0.25)));
        K.lens(780, 470, 220, lerp(0.9, 1, eob(seg(lt, 0, 0.2))), () => {
          K.tbFoot(150, 30, 1.2, { xr: true, leg: -2.0, legLen: 900, mesh: 1, meshLit: lit, fast: lt > sc ? fr((lt - sc) * 1.3) * 0.5 : -1, t });
        }, C.navy);
        if (lit > 0) K.painZap(930, 300, 0.75, lit, t);
        K.pill('?', 540, 230, 90, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        const bo = blip(lt, ta, 0.3) + blip(lt, gu, 0.3);
        pills({ a: pop(lt, br), b: pop(lt, ne), ha: blip(lt, br, 0.4) + bo, hb: blip(lt, ne, 0.4) + bo });
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.7 }); cue(st + br + 0.05, 'thud', { gain: 0.35 }); cue(st + sc, 'zip', { gain: 0.45 }); cue(st + ne, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · "First, a sharp zap shoots up the instant you hit." ──
  {
    const st = at('first', 2), za = Wd('zap', 2) - st, up = Wd('up', 2) - st, ins = Wd('instant', 2) - st, hi = Wd('hit', 2) - st;
    const M = [540, 610], MS = 0.85;
    // zap path in the man's local coords: right foot → hip → spine → neck → head
    const PATH = [[67, 610], [67, 420], [67, 200], [10, 150], [0, -80], [0, -235]];
    const toC = ([px, py]) => [M[0] + px * MS, M[1] + py * MS];
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.04, note: 'x-ray hero standing next to a desk leg (x-ray film), on screen at the cut; on "zap" a thin bright yellow bolt races from his right toe up the leg and spine to his head (reaches it on "up"); yellow burst at the toe on "instant"; eyes go wide + shock lines on "hit"',
      draw(lt, d, t) {
        K.xray(t);
        const shocked = lt > hi - 0.05;
        K.man({ x: M[0], y: M[1], s: MS, xray: true, eyes: shocked ? 'wide' : 'n', mouth: shocked ? 'o' : 'flat', brow: shocked ? 1 : 0 });
        const p = eio(seg(lt, za, up + 0.15));
        if (p > 0) {
          const pts = []; for (let i = 0; i <= 40; i++) { const u = i / 40 * p; pts.push(toC(polyAt(PATH, u))); }
          line(pts, C.ink, 16); line(pts, C.yellow, 8);
          const e = pts[pts.length - 1]; circle2(e[0], e[1], 22);
        }
        const toe = toC([67, 615]);
        K.burst(toe[0] + 30, toe[1], 0.9, blip(lt, za, 0.4) + blip(lt, ins, 0.5));
        K.shockLines(M[0], M[1] - 380 * MS, 110, blip(lt, hi, 0.6));
        if (lt > up) K.painZap(M[0] + 190, M[1] - 360 * MS, 0.7, eo(seg(lt, up, up + 0.2)), t);
      } });
    cue(st, 'whoosh'); cue(st + za, 'zip', { gain: 0.6 }); cue(st + up, 'pop', { gain: 0.45 }); cue(st + ins, 'thud', { gain: 0.4 }); cue(st + hi, 'slam', { gain: 0.4 });
  }
  function circle2(x, y, r) { ctx.beginPath(); ctx.arc(x, y, r + 7, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fillStyle = C.yellow; ctx.fill(); }
  function polyAt(P, u) {
    const L = []; let tot = 0; for (let i = 1; i < P.length; i++) { const l = Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]); L.push(l); tot += l; }
    let dd = clamp(u) * tot; for (let i = 0; i < L.length; i++) { if (dd <= L[i] || i === L.length - 1) { const f = clamp(dd / L[i]); return [lerp(P[i][0], P[i + 1][0], f), lerp(P[i][1], P[i + 1][1], f)]; } dd -= L[i]; }
    return P[P.length - 1];
  }

  // ── 4a · "Toes have lots of nerve endings" ──
  {
    const st = at('toes', 3), lo = Wd('lots', 3) - st, ne = Wd('nerve', 3) - st, en = Wd('endings', 3) - st;
    add({ id: 'S04', at: st, cam: [760, 760], zoom: 0.12, note: 'x-ray foot macro (whole foot + leg x-ray, both roads drawn), on screen at the cut; nerve-ending twigs sprout through the toe on "lots"; NERVE ENDINGS tag on "nerve"; twigs light up yellow on "endings"',
      draw(lt, d, t) {
        K.xray(t);
        const f = K.tbFoot(930, 840, 1.7, { xr: true, leg: -2.05, legLen: 900, mesh: eo(seg(lt, lo - 0.1, en + 0.2)), meshLit: eo(seg(lt, en, en + 0.25)), t });
        K.tag('NERVE ENDINGS', 560, 400, 800, 790, 50, pop(lt, ne));
      } });
    cue(st, 'whoosh'); cue(st + lo, 'sparkle', { dur: 0.6, gain: 0.35 }); cue(st + ne, 'pop', { gain: 0.6 }); cue(st + en, 'zip', { gain: 0.35 });
  }

  // ── 4b · "and little fat to cushion them." ──
  {
    const st = at('and', 3), fa = Wd('fat', 3) - st, cu = Wd('cushion', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 620], zoom: 0.08, note: 'toe cross-section lens (skin, thin pale fat ring, cyan bone, nerve dots) on screen at the cut; yellow ring on the fat layer + LITTLE FAT tag on "fat"; a thin flat cushion icon pops; a wooden desk-leg block pushes in from the right on "cushion": the skin dents and the nerve dots light up',
      draw(lt, d, t) {
        plain();
        const pr = eio(seg(lt, cu - 0.1, cu + 0.2));
        K.tbToeSection(500, 600, 330, { fat: blip(lt, fa, 0.9), press: pr, lit: pr, t, sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))) });
        const bx = lerp(1200, 815, pr);
        rr(bx, 380, 260, 440, 10); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(bx, 380, 170, 440, [10, 0, 0, 10]); ctx.fillStyle = '#B5653F'; ctx.fill();
        K.tbCushion(780, 1060, 0.8, 0.9, pop(lt, fa + 0.15));
        K.tag('LITTLE FAT', 300, 1060, 330, 820, 46, pop(lt, fa));
      } });
    cue(st, 'whoosh'); cue(st + fa, 'pop', { gain: 0.6 }); cue(st + cu, 'thud', { gain: 0.5 }); cue(st + cu + 0.15, 'zip', { gain: 0.3 });
  }

  // ── 5 · RELATABLE "Ever hop around holding your foot, sure the worst is over?" ──
  {
    const st = at('ever', 4), ho = Wd('hop', 4) - st, fo = Wd('foot', 4) - st, su = Wd('sure', 4) - st, ov = Wd('over', 4) - st;
    add({ id: 'S06', at: st, cam: [480, 620], zoom: 0.07, note: 'kitchen: the hero hops on one leg holding his red-toed foot, eyes squeezed, mouth "o" (on screen at the cut, hopping from lt 0); bigger hop on "hop"; yellow ring on the held foot on "foot"; relief face (eyes open, smile, hops settle) on "sure"; small sparkle on "over"',
      draw(lt, d, t) {
        K.tbKitchen(1050);
        const calm = eo(seg(lt, su, su + 0.4));
        const hop = Math.abs(Math.sin(lt * Math.PI * 2.6)) * (1 - 0.75 * calm) * (1 + 0.3 * blip(lt, ho, 0.4));
        const relief = lt > su;
        const toe = K.tbHopper(470, 520, 0.8, { hop, floor: 1050, eyes: relief ? 'n' : 'squeeze', mouth: relief ? 'smile' : 'o', brow: relief ? 0.6 : 0.2, red: 1 - 0.3 * calm });
        K.hiRing(toe[0] - 30, toe[1] + 8, 95, 80, blip(lt, fo, 0.7));
        if (!relief) K.painZap(toe[0] + 40, toe[1] - 60, 0.55, 1, t);
        K.sparkle4(640, 160, 40 * blip(lt, ov, 0.5), 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.25 }); cue(st + ho, 'boing', { gain: 0.4 }); cue(st + fo, 'pop', { gain: 0.5 }); cue(st + su, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + ov, 'pop', { gain: 0.3 });
  }

  // x-ray leg for the two-wave shots (S07, S08): vertical leg, toe bottom-right
  const xLeg = (t, o = {}) => { K.xray(t); return K.tbFoot(930, 1000, 1.05, { xr: true, leg: -1.72, legLen: 1300, mesh: 1, t, ...o }); };

  // ── 6a · RE-HOOK "But here's the weird part:" ──
  {
    const st = at('but', 5), he = Wd('here', 5) - st, we = Wd('weird', 5) - st;
    add({ id: 'S07', at: st, cam: [600, 1000], zoom: 0.3, note: 'RE-HOOK: hard cut to a new place, a full x-ray foot + leg with both pain roads (the thin yellow one already lit), camera crashes in toward the second, thick dim road; road B pulses on "here\'s"; yellow ring + yellow "?" pill on it on "weird"',
      draw(lt, d, t) {
        const f = xLeg(t, { slowLit: 0.25 * blip(lt, he, 0.5) });
        const p = f.roadB(0.4);
        K.hiRing(p[0], p[1], 90, 150, blip(lt, we, 0.9), -0.15);
        K.pill('?', p[0] + 190, p[1] - 60, 80, C.yellow, C.ink, pop(lt, we));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + we, 'pop', { gain: 0.6 });
  }

  // ── 6b · "a few seconds later, the pain hits twice." ──
  {
    const st = at('a', 5), fe = Wd('few', 5) - st, se = Wd('seconds', 5) - st, la = Wd('later', 5) - st, pa = Wd('pain', 5) - st, hi = Wd('hits', 5) - st, tw = Wd('twice', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 600], zoom: 0.06, note: 'same x-ray leg, wider; stopwatch pops at lt 0.03 and ticks on "few"/"seconds"; on "later" a fat red blob starts crawling up the thick road (slow); road B turns red; red pain zap at the top on "hits"; red x2 pill on "twice"',
      draw(lt, d, t) {
        const sp = eio(seg(lt, la, hi + 0.1));
        const f = xLeg(t, { slow: lt > la ? lerp(0.02, 0.45, sp) : -1, slowLit: sp });
        const ticks = Math.floor(clamp((lt - fe) / 0.3, 0, 4));
        const ws = pop(lt, 0.03, 0.25);
        if (ws > 0) K.stopwatch(800, 330, 0.36 * ws, ticks * Math.PI / 6 + (lt > fe ? 0.2 * blip(lt, fe + ticks * 0.3, 0.15) : 0));
        const top = f.roadB(0.45);
        K.painZap(top[0] + 40, top[1] - 20, 0.9, pop(lt, hi, 0.25), t);
        K.pill('x2', 800, 600, 90, C.red, C.white, pop(lt, tw));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.4 }); [0, 1, 2, 3].forEach((k) => cue(st + fe + k * 0.3, 'tock', { gain: 0.35 })); cue(st + la, 'slide', { dur: 0.8, gain: 0.35 }); cue(st + hi, 'slam', { gain: 0.5 }); cue(st + tw, 'pop', { gain: 0.6 });
  }

  // ── 7a · "It's a slow ache on a different nerve road," ──
  {
    const st = at("it's", 6), sl = Wd('slow', 6) - st, ac = Wd('ache', 6) - st, di = Wd('different', 6) - st, ro = Wd('road', 6) - st;
    const RA = 330, RB = 690, Y0 = 1040, Y1 = 330;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.03, note: 'two nerve "roads" from a toe (bottom) to a brain (top), on screen at the cut: a thin fast lane where a yellow spark zips over and over, a wide lane where a fat red blob crawls; SLOW ACHE label on "slow", blob bounces on "ache"; yellow ring round the wide road on "different"; road dashes flash yellow on "road"; ZAP label on the thin lane from lt 0.03',
      draw(lt, d, t) {
        plain();
        // roads
        rr(RA - 40, Y1, 80, Y0 - Y1, 40); ctx.fillStyle = C.ink; ctx.fill(); rr(RA - 30, Y1, 60, Y0 - Y1, 30); ctx.fillStyle = '#3A3A44'; ctx.fill();
        rr(RB - 110, Y1, 220, Y0 - Y1, 60); ctx.fillStyle = C.ink; ctx.fill(); rr(RB - 98, Y1, 196, Y0 - Y1, 52); ctx.fillStyle = '#3A3A44'; ctx.fill();
        const dash = lt > ro ? C.yellow : C.white;
        for (let y = Y1 + 60; y < Y0 - 60; y += 90) line([[RB, y], [RB, y + 40]], dash, 10);
        for (let y = Y1 + 50; y < Y0 - 50; y += 70) line([[RA, y], [RA, y + 26]], C.yellow, 5);
        K.hiRing(RB, (Y0 + Y1) / 2, 150, 420, blip(lt, di, 0.9));
        // ends: toe at the bottom, brain at the top
        K.brain(520, 215, 0.42, { t });
        K.lens(510, 1030, 86, 1, () => { K.tbFoot(60, 20, 0.36, { red: 1, leg: -2.0, legLen: 900 }); }, C.bg);
        // traffic: fast spark (loops), slow blob
        const u = fr(lt * 1.6);
        const sy = lerp(Y0 - 40, Y1 + 40, u); circle2(RA, sy, 20); K.speedLines(RA + 10, sy + 160, 0);
        const by = lerp(Y0 - 90, Y1 + 260, eio(clamp(lt / d)));
        const bb = 1 + 0.15 * blip(lt, ac, 0.35);
        K.tbPuff(RB, by, 62 * bb, t, 1);
        K.ache(RB, by, t, 0.0);
        K.pill('ZAP', RA, Y1 + 150, 44, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        K.pill('SLOW ACHE', RB, Y1 + 90, 44, C.red, C.white, pop(lt, sl));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.4 }); cue(st + sl, 'pop', { gain: 0.6 }); cue(st + ac, 'boing', { gain: 0.3 }); cue(st + di, 'pop', { gain: 0.45 }); cue(st + ro, 'sparkle', { dur: 0.3, gain: 0.25 });
  }

  // ── 7b · "boosted by inflammation." ──
  {
    const st = at('boosted', 6), bo = Wd('boosted', 6) - st, inf = Wd('inflammation', 6) - st;
    add({ id: 'S10', at: st, cam: [600, 700], zoom: 0.06, note: 'toe close-up (red big toe) + a pain knob labelled ACHE at low, both on screen at the cut; on "boosted" red inflammation puffs pop round the toe and the knob turns up; INFLAMMATION pill on "inflammation", the knob hits the top',
      draw(lt, d, t) {
        K.tbFloorRoom(1080);
        const f = K.tbFoot(760, 1000, 1.05, { red: 1, squash: 0.2, leg: -2.0, legLen: 1100 });
        const n = [[640, 900, 46], [800, 860, 52], [700, 1010, 40], [880, 980, 38], [560, 950, 34]];
        n.forEach(([px, py, r], i) => K.tbPuff(px, py, r, t, pop(lt, bo + i * 0.12, 0.3)));
        const lv = lerp(0.25, 0.65, eio(seg(lt, bo, bo + 0.4))) + 0.33 * eio(seg(lt, inf, inf + 0.4));
        K.tbKnob(760, 360, 0.95, lv, { sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))), label: 'ACHE' });
        K.pill('INFLAMMATION', 600, 700, 50, C.red, C.white, pop(lt, inf));
      } });
    cue(st, 'whoosh'); cue(st + bo, 'pop', { gain: 0.5 }); cue(st + bo + 0.1, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + inf, 'pop', { gain: 0.6 });
  }

  // ── 8a · ANSWER "Answer: usually just nerves." ──
  {
    const st = at('answer', 7), an = Wd('answer', 7) - st, us = Wd('usually', 7) - st, ne = Wd('nerves', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.05, note: 'ANSWER: IT\'S BROKEN! stamp + x-ray lens with both roads (tiny A-DELTA / C FIBERS labels = rewatch) + A/B pills on screen at the cut; a big red MYTH stamp slams over the stamp on "Answer"; COMMENT A OR B pill from "usually" (never voiced, full size 1.3 s); pill A dims, pill B gets the green check on "nerves"',
      draw(lt, d, t) {
        plain();
        K.stamp("IT'S BROKEN!", 400, 310, 60, -0.1, 1);
        const sl = lt > an ? lerp(2.2, 1, eo(seg(lt, an, an + 0.18))) : 0;
        K.lens(540, 690, 170, 1, () => {
          K.tbFoot(190, 60, 0.6, { xr: true, leg: -2.0, legLen: 900, mesh: 1, fast: fr(t * 0.9) * 0.9, slow: fr(t * 0.35) * 0.9, slowLit: 0.6, labels: ['A-DELTA', 'C FIBERS'], t });
        }, C.navy);
        K.stamp('MYTH', 700, 420, 84, 0.14, sl);
        pills({ check: pop(lt, ne, 0.3), dimA: eo(seg(lt, ne, ne + 0.3)), hb: blip(lt, ne, 0.4) });
        K.pill('COMMENT A OR B', 540, 165, 48, C.ink, C.yellow, pop(lt, us, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.6 }); cue(st + us, 'pop', { gain: 0.4 }); cue(st + ne, 'pop', { gain: 0.7 }); cue(st + ne + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 8b · "Gone in an hour or two? Likely not broken." ──
  {
    const st = at('gone', 7), ho = Wd('hour', 7) - st, tw = Wd('two', 7) - st, li = Wd('likely', 7) - st, br = Wd('broken', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 650], zoom: 0.06, note: 'wall clock + the red toe on screen at the cut; the clock sweeps a blue wedge to one hour on "hour" (AN HOUR OR TWO pill) and to two on "two"; the toe cools from red to normal; green check pops by the toe on "likely", bounces on "broken"',
      draw(lt, d, t) {
        plain();
        const h = lerp(0, 1, eio(seg(lt, ho - 0.1, ho + 0.3))) + eio(seg(lt, tw - 0.1, tw + 0.3));
        K.wallClock(540, 420, 200, { hour: h, from: 0, sc: lerp(0.9, 1, eob(seg(lt, 0, 0.2))) });
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1080, W + 600, 400);
        K.tbFoot(860, 1030, 0.62, { red: 1 - eio(seg(lt, ho, tw + 0.5)), leg: -2.95, legLen: 1600 });
        K.pill('AN HOUR OR TWO', 540, 715, 46, C.ink, C.white, pop(lt, ho));
        K.checkMark(940, 880, 0.9 * (1 + 0.12 * blip(lt, br, 0.3)), pop(lt, li));
      } });
    cue(st, 'whoosh'); cue(st + ho, 'tock', { gain: 0.5 }); cue(st + ho + 0.02, 'pop', { gain: 0.4 }); cue(st + tw, 'tock', { gain: 0.5 }); cue(st + li, 'pop', { gain: 0.6 }); cue(st + br, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 9 · SAFETY "Bent toe? Can't bear weight? Get it checked." ──
  {
    const st = at('bent', 8), be = Wd('bent', 8) - st, ca = Wd("can't", 8) - st, we = Wd('weight', 8) - st, ge = Wd('get', 8) - st, ch = Wd('checked', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 650], zoom: 0.05, note: 'calm card: BENT TOE? card pops at lt 0.03 (on screen at the cut), yellow flash on "Bent"; CAN\'T BEAR WEIGHT? card pops on "Can\'t", flashes on "weight"; doctor badge pops on "Get", bounces on "checked"',
      draw(lt, d, t) {
        plain();
        K.tbSafetyCard('bent', 280, 420, 1.15, { sc: pop(lt, 0.03, 0.25), hi: blip(lt, be + 0.05, 0.5), label: 'BENT TOE?', labelSize: 32 });
        K.tbSafetyCard('weight', 770, 420, 1.15, { sc: pop(lt, ca), hi: blip(lt, we, 0.5), label: "CAN'T BEAR WEIGHT?", labelSize: 32 });
        K.doctorBadge(540, 930, 1.0 * (1 + 0.1 * blip(lt, ch, 0.3)), pop(lt, ge));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.5 }); cue(st + ca, 'pop', { gain: 0.5 }); cue(st + ge, 'pop', { gain: 0.6 }); cue(st + ch, 'boing', { gain: 0.25 });
  }

  // ── 10a · TEASE "Next Body File: that leg bouncing" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  const TFL = 1060, TDX = 920;
  {
    const st = at('next', 9), bo = Wd('body', 9) - st, le = Wd('leg', 9) - st, bc = Wd('bouncing', 9) - st, d0 = at('under', 9) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.07, note: 'tease (cut on "Next"): under a desk, a seated leg with a bare foot on the floor near the desk leg, on screen at the cut, yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; the knee starts bouncing on "leg", fast on "bouncing"; in the last 0.3 s the foot swings forward toward the desk leg (hard cut to the frame-1 macro)',
      draw(lt, d, t) {
        K.tbFloorRoom(TFL);
        K.tbDeskTop(380, W + 300, 300, 80);
        K.tbDeskLeg(TDX, 380, TFL, 110);
        rr(-300, 380, 330, 60, 14); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(-300, 380, 330, 44, 14); ctx.fillStyle = '#B5653F'; ctx.fill();
        const amp = 0.45 * eo(seg(lt, le, le + 0.2)) + 0.55 * eo(seg(lt, bc, bc + 0.2));
        const b = amp * (0.5 + 0.5 * Math.sin((lt - le) * 24));
        const sw = eio(seg(lt, d0 - 0.32, d0));
        const kn = K.tbSitLeg(lerp(680, 800, sw), TFL, 0.85, { bounce: b * (1 - sw), thighLen: 900, shin: 420 }).knee;
        if (amp > 0.2) { ctx.save(); ctx.globalAlpha = clamp(amp); for (const k of [-1, 0, 1]) line([[kn[0] + 120, kn[1] + k * 44], [kn[0] + 170, kn[1] + k * 56]], C.ink, 12); ctx.restore(); }
        K.pill('NEXT', 760, 170, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(400, 170, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + le, 'boing', { gain: 0.3 }); cue(st + bc, 'boing', { gain: 0.4 }); cue(st + d0 - 0.3, 'zip', { gain: 0.4 });
  }

  // ── 10b · LOOP "under your desk." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('under', 9), de = Wd('desk', 9) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 picture (toe against the desk leg, burst, IT\'S BROKEN! stamp, MYTH? tag, x-ray lens; scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card from ~0.1 s: BODY FILES + FOLLOW top left, bouncing-knee badge + NEXT top right; knee badge bounces on "desk"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        K.tbKneeBadge(920, 155, 0.58, pop(lt, 0.1, 0.3) * (1 + 0.08 * blip(lt, de, 0.3)), t);
        K.pill('NEXT', 920, 278, 36, C.yellow, C.ink, pop(lt, 0.18, 0.3));
        badge(235, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(225, 180, pop(lt, 0.3), t, 36);
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + de, 'boing', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
