// WHAT HAPPENS IN A FOOD COMA?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): after a holiday dinner, the hero slumped in his chair behind the table, eyelids half shut,
// head nodding, fork drooping in his hand; on the table a roast turkey (left), a bowl of mashed potatoes, his heaped plate, an
// untouched chicken drumstick on a side plate (rewatch: "nobody blames the chicken"), a pumpkin pie with one wedge gone (rewatch:
// the tease slice) and a WATER glass (no alcohol anywhere). An x-ray window (left, tail to his belly) shows a full stomach and a
// brain already slightly dimmed (rewatch: the answer explains it). The loop shot draws the same scene on t - T_LAST (main.js punch
// cancelled, zoom 0) so the last frame = frame 0 apart from the end-card badges + caption.
// Cuts sit on caption-chunk starts (word start - 0.05). No on-screen numbers. Brain label keeps the "may" hedge.
// words.json fixes (Whisper zero-length words, set from the waveform): L2 "Turkey" 6.04-6.30, L10 "the" 30.22-30.30.
// script.json: L10 caps re-chunked "*BABYLON BELIEVED | IN *IT." (the lone BABYLON chunk was 0.14 s).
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
  const zoomed = (Z, ZC, SC, fn) => { ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the dinner-table set ──
  const WALL = '#EFE8DA', TT = 960;
  const HX = 540, HY = 800, HS = 0.9, HOOK_CAM = [540, 700];
  const WIN = [215, 470], WR = 150, WTAIL = [468, 790];
  const P = { turkey: [190, 1000], potato: [350, 975], plate: [540, 1050], chick: [790, 985], pie: [880, 1068], glass: [935, 935] };
  const F0 = { lid: 0.62, dip: 0.42, dim: 0.3 };
  const nod = (tl) => F0.dip + 0.1 * Math.sin(tl * 2.4);
  const forkHold = (rot = 2.55) => (x, y) => K.fcFork(x + 6, y + 40, 0.75, rot);
  const sidePlate = (x, y, s = 1) => { ell(x, y + 10 * s, 92 * s, 24 * s, C.ink); ell(x, y + 6 * s, 86 * s, 20 * s, '#C9C2B5'); ell(x, y + 2 * s, 80 * s, 17 * s, '#F7F4EE'); };
  const table = ({ sides = true, plate = 'heap', pie = 1 } = {}) => {
    K.srTable(TT);
    if (sides) {
      K.outlinedGlass(P.glass[0], P.glass[1], 0.4, 0.75);
      K.fcTurkey(P.turkey[0], P.turkey[1], 0.5);
      K.fcBowl(P.potato[0], P.potato[1], 0.3, { kind: 'potato' });
      sidePlate(P.chick[0], P.chick[1] + 14, 0.8);
      K.fcDrumstick(P.chick[0] - 10, P.chick[1] - 4, 0.36, { rot: 0.1 });
      K.fcPie(P.pie[0], P.pie[1], 0.55, { cut: pie });
    }
    if (plate === 'heap') K.fcPlate(P.plate[0], P.plate[1], 0.7);
    if (plate === 'pie') K.fcPieSlice(P.plate[0], P.plate[1] + 10, 0.95, { bite: 1 });
  };
  const hero = (tl, f = {}) => {
    const o = { x: HX, y: HY, s: HS, sit: true, eyes: 'n', lid: F0.lid, dip: nod(tl), mouth: 'flat', brow: 0.15, arm: K.ARM.down, holding: forkHold(), ...f };
    K.mzHero(o);
  };
  const hookScene = (tl, { win = true, winSc = 1, sides = true, plate = 'heap', f = {}, dim = F0.dim } = {}) => {
    plain(WALL);
    hero(tl, f);
    table({ sides, plate });
    if (win) K.fcBodyWin(WIN[0], WIN[1], WR, { full: 1, dim, t: tl, sc: winSc, tail: WTAIL });
  };

  // ── 1 · HOOK "What happens in a food coma?" ──
  {
    const fo = Wx('food', 0), co = Wx('coma?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: hero slumped at the holiday table, eyelids half shut, head nodding, fork drooping; turkey, potatoes, heaped plate, untouched drumstick, pie, water glass; x-ray window (full stomach, brain slightly dim); on "food" the stomach swells; on "coma" his head dips deeper (heavy nod)',
      draw(lt, d, t) {
        const deep = blip(lt, co - 0.05, 0.8);
        hookScene(t, { f: { dip: nod(t) + 0.35 * deep, lid: F0.lid + 0.25 * deep } });
      } });
    cue(fo, 'gulp', { gain: 0.3 }); cue(co, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // close-up framing on the hero (plate only, no side dishes): keeps the plate's bottom above y 1160
  const CZ = 1.2, CZC = [540, 640], CSC = [540, 560];
  // ── 2 · "Dinner's done, and your eyelids get heavy." ──
  {
    const st = at("dinner's", 1), dn = Wx('done,', 1) - st, ey = Wx('eyelids', 1) - st, hv = Wx('heavy.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 560], zoom: 0.04, note: 'closer on the hero (on screen at the cut), awake-ish, fork raised over his plate; on "done" the fork drops onto the plate and he slumps back; from "eyelids" his lids sink; on "heavy" his head drops into a nod',
      draw(lt, d, t) {
        const drop = eo(seg(lt, dn - 0.05, dn + 0.25)), lid = lerp(0.1, 0.8, eio(seg(lt, ey - 0.05, hv + 0.2))), dip = lerp(0, 0.5, eio(seg(lt, hv - 0.05, hv + 0.4)));
        const arm = K.armPose({ e: [215, 20], h: [150, 60] }, K.ARM.down, drop);
        zoomed(CZ, CZC, CSC, () => hookScene(t, { win: false, sides: false, f: { lid, dip, arm, holding: forkHold(lerp(2.0, 2.55, drop)), mouth: drop > 0.5 ? 'flat' : 'smile' } }));
      } });
    cue(st, 'whoosh'); cue(st + dn, 'thud', { gain: 0.3 }); cue(st + ey, 'slide', { dur: 0.8, gain: 0.15 });
  }

  // option pills: A THE TURKEY (tiny turkey) / B YOUR PLATE (tiny plate)
  const PA = [400, 170], PB = [400, 282], PS = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'THE TURKEY', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'YOUR PLATE', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.fcTurkey(PA[0] + wa / 2 + (xA > 0 ? 170 : 80), PA[1] + 14, 0.17 * a); ctx.restore(); }
    if (b > 0) K.fcPlate(PB[0] + wb / 2 + (check > 0 ? 170 : 80), PB[1] + 8, 0.17 * b);
    if (xA > 0) { const cx = PA[0] + wa / 2 + 50, k = 22 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 12); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 12); }
  };
  // guess framing: the whole table a touch smaller and lower so the pills sit clear above his head
  const GZ = 0.92, GZC = [540, 700], GSC = [540, 660];
  const gp = (p) => [GSC[0] + (p[0] - GZC[0]) * GZ, GSC[1] + (p[1] - GZC[1]) * GZ];

  // ── 3 · GUESS "Blame the turkey, or your plate?" ──
  {
    const st = at('blame', 1), tu = Wx('turkey,', 1) - st, pl = Wx('plate?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.04, note: 'guess: the whole table (on screen at the cut), hero dozing; A THE TURKEY (+ tiny turkey) pops on "turkey" with a ring on the roast; B YOUR PLATE (+ tiny plate) on "plate" with a ring on his plate',
      draw(lt, d, t) {
        zoomed(GZ, GZC, GSC, () => hookScene(t, { win: false, f: { look: lt > pl ? 0.3 : -0.3 } }));
        scr(() => {
          const tp = gp(P.turkey), pp = gp(P.plate);
          K.hiRing(tp[0], tp[1] - 40, 150, 100, blip(lt, tu, 0.6));
          K.hiRing(pp[0], pp[1] - 30, 170, 90, blip(lt, pl, 0.6));
          pills({ a: pop(lt, tu - 0.03), b: pop(lt, pl - 0.03), ha: blip(lt, tu, 0.4), hb: blip(lt, pl, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + tu, 'pop', { gain: 0.6 }); cue(st + pl, 'pop', { gain: 0.6 });
  }

  // ── 4 · "Turkey really does carry tryptophan," (macro on a turkey slice, the molecule floats up) ──
  const MOL_END = [560, 400];
  const macroTable = () => { plain('#CFE6E3'); rr(-300, -300, W + 600, 330, 0); ctx.fillStyle = '#E3F0EE'; ctx.fill(); rr(-300, 30, W + 600, 14, 0); ctx.fillStyle = '#B9D6D2'; ctx.fill(); };
  {
    const st = at('turkey', 2), dz = Wx('does', 2) - st, tr = Wx('tryptophan,', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.06, note: 'zoom into a turkey slice on a plate (on screen at the cut); it bounces on "does"; on "tryptophan" a sleepy cartoon molecule floats up out of it + TRYPTOPHAN pill; small "Cleveland Clinic" source tag',
      draw(lt, d, t) {
        macroTable();
        const b = blip(lt, dz, 0.35);
        K.fcTurkey(540, 820 - 24 * b, 1.3);
        K.fcSlice(400, 900, 1.25, 0.12); K.fcSlice(680, 900, 1.25, -0.1); K.fcSlice(540, 925, 1.35, -0.02);
        const m = seg(lt, tr - 0.05, tr + 0.7);
        if (lt > tr - 0.05) K.fcMolecule(lerp(540, MOL_END[0], eo(m)), lerp(830, MOL_END[1], eo(m)), 1.15 * pop(lt, tr - 0.05, 0.35), { t });
        scr(() => {
          K.pill('TRYPTOPHAN', 540, 230, 52, C.yellow, C.ink, pop(lt, tr + 0.2, 0.3));
          K.pill('Cleveland Clinic', 540, 1090, 34, C.white, C.ink, pop(lt, 0.15, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + dz, 'boing', { gain: 0.3 }); cue(st + tr, 'sparkle', { dur: 0.6, gain: 0.3 });
  }

  // ── 5 · "which can make you drowsy." (the molecule drifts to his head, lids drop) ──
  {
    const st = at('which', 2), mk = Wx('make', 2) - st, dr = Wx('drowsy.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 560], zoom: 0.05, note: 'close on the hero (on screen at the cut) with the sleepy molecule at the top left (lt 0.03); it drifts to his head and fades in on "make"; on "drowsy" his lids drop shut, head dips, Z z z',
      draw(lt, d, t) {
        const lid = lerp(0.35, 1, eio(seg(lt, dr - 0.1, dr + 0.3))), dip = lerp(0.1, 0.55, eio(seg(lt, dr - 0.05, dr + 0.5)));
        zoomed(CZ, CZC, CSC, () => hookScene(t, { win: false, sides: false, f: { lid: Math.min(lid, 0.95), eyes: lid >= 0.98 ? 'closed' : 'n', dip } }));
        const m = eio(seg(lt, 0.05, mk + 0.1)), fade = 1 - seg(lt, mk, mk + 0.3);
        const hd = [540, 560 + (800 - 350 * HS - 640) * CZ];
        if (fade > 0) { ctx.save(); ctx.globalAlpha = fade; K.fcMolecule(lerp(230, hd[0] - 60, m), lerp(330, hd[1] - 60, m), lerp(0.62, 0.35, m) * pop(lt, 0.02, 0.2), { t }); ctx.restore(); }
        K.zzz(800, 420, t, clamp((lt - dr) * 3), 80);
      } });
    cue(st, 'whoosh'); cue(st + mk, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(st + dr, 'slide', { dur: 0.5, gain: 0.2 });
  }

  // ── 6 · RELATABLE "Ever crashed on the couch after a huge pasta dinner?" (no turkey in sight) ──
  {
    const st = at('ever', 3), cr = Wx('crashed', 3) - st, cu = Wx('couch', 3) - st, hu = Wx('huge', 3) - st, pa = Wx('pasta', 3) - st;
    const SY = 830, SS = 0.9, MX = 520, MY = 700, MS = 0.74, HIP = [MX, MY + 180 * MS];
    add({ id: 'S06', at: st, cam: [540, 760], zoom: 0.05, note: 'living room: the hero sitting on the sofa (on screen at the cut), a huge EMPTY pasta bowl on the coffee table in front, no turkey anywhere; on "crashed" he topples sideways onto the cushions, eyes shut (thud); "huge" the bowl bounces bigger; ring on the bowl on "pasta"',
      draw(lt, d, t) {
        plain('#E3E9EE'); ctx.fillStyle = '#D8CFBC'; ctx.fillRect(-300, 1140, W + 600, H);
        rr(-300, 1126, W + 600, 14, 0); ctx.fillStyle = '#C9C0AC'; ctx.fill();
        K.sofa(540, SY, SS);
        const fall = eob(seg(lt, cr - 0.05, cr + 0.4)), ang = -1.15 * Math.min(1, fall);
        ctx.save(); ctx.translate(HIP[0], HIP[1]); ctx.rotate(ang); ctx.translate(-HIP[0], -HIP[1]);
        K.mzHero({ x: MX, y: MY, s: MS, sit: true, eyes: fall > 0.3 ? 'closed' : 'n', lid: 0.5, mouth: fall > 0.3 ? 'flat' : 'smile', brow: 0.1, arm: K.ARM.belly, armL: K.ARM.down });
        ctx.restore();
        // coffee table + bowl (in front)
        rr(290, 985, 640, 40, 12); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(290, 985, 640, 14, [12, 12, 0, 0]); ctx.fillStyle = '#C97B52'; ctx.fill();
        for (const lx of [330, 864]) { rr(lx, 1020, 26, 112, 6); ctx.fillStyle = '#9A5333'; ctx.fill(); }
        const bb = 1 + 0.12 * blip(lt, hu, 0.4);
        ctx.save(); ctx.translate(610, 985); ctx.scale(bb, bb); K.fcBowl(0, -136 * 1.25, 1.25, { kind: 'empty' }); ctx.restore();
        K.hiRing(610, 900, 250, 120, blip(lt, pa, 0.6));
        K.zzz(230, 560, t, clamp((lt - cu) * 3), 70);
      } });
    cue(st, 'whoosh'); cue(st + cr + 0.2, 'thud', { gain: 0.5 }); cue(st + hu, 'boing', { gain: 0.3 }); cue(st + pa, 'pop', { gain: 0.45 });
  }

  // ── 7 · "Yet a single serving has about as much as chicken." (balance: turkey slice vs drumstick, level) ──
  {
    const st = at('yet', 4), si = Wx('single', 4) - st, ab = Wx('about', 4) - st, mu = Wx('much', 4) - st, ch = Wx('chicken.', 4) - st;
    const PV = [540, 470];
    add({ id: 'S08', at: st, cam: [540, 620], zoom: 0.04, note: 'balance scale (on screen at the cut, empty pans); a turkey slice drops on the left pan on "single" (tips left); a drumstick drops on the right pan on "about" and the beam wobbles level by "much"; ABOUT AS MUCH pill on "much"; TURKEY / CHICKEN labels under the pans (CHICKEN bounces on "chicken"); "Harvard Health" source tag',
      draw(lt, d, t) {
        plain(C.bg);
        const dl = seg(lt, si - 0.25, si), dr = seg(lt, ab - 0.25, ab);
        let tilt = -0.2 * eo(seg(lt, si, si + 0.25));
        if (lt > ab) { const u = lt - ab; tilt = -0.2 * Math.exp(-u * 4.5) * Math.cos(u * 14); }
        K.fcScale(PV[0], PV[1], 1.15, tilt, {
          left: (x, y) => { if (lt > si - 0.25) K.fcSlice(x, lerp(y - 300, y - 24, eio(dl)), 0.95, 0.05); },
          right: (x, y) => { if (lt > ab - 0.25) K.fcDrumstick(x - 10, lerp(y - 300, y - 44, eio(dr)), 0.55, { rot: 0.05 }); },
        });
        scr(() => {
          K.pill('TURKEY', 230, 900, 44, C.ink, C.white, 1);
          K.pill('CHICKEN', 850, 900, 44, C.ink, C.white, 1 + 0.12 * blip(lt, ch, 0.4));
          K.pill('ABOUT AS MUCH', 540, 1060, 50, C.yellow, C.ink, pop(lt, mu - 0.03));
          K.pill('Harvard Health', 540, 170, 34, C.white, C.ink, pop(lt, 0.15, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + si, 'thud', { gain: 0.45 }); cue(st + ab, 'thud', { gain: 0.45 }); cue(st + mu, 'pop', { gain: 0.5 });
  }

  // ── 8 · "And nobody ever blames the chicken." (innocent whistling drumstick) ──
  {
    const st = at('and', 5), ev = Wx('ever', 5) - st, bl = Wx('blames', 5) - st, ch = Wx('chicken.', 5) - st;
    add({ id: 'S09', at: st, cam: [540, 650], zoom: 0.05, note: 'the chicken drumstick on a side plate, big (on screen at the cut), innocent face, whistling notes; eyes glance side to side from "ever"; a halo pops over it on "blames"; it bounces on "chicken". Nobody points at it',
      draw(lt, d, t) {
        macroTable();
        sidePlate(540, 880, 3.4);
        const b = blip(lt, ch, 0.4), look = lt > ev ? Math.sin((lt - ev) * 7) : 0.6;
        K.fcDrumstick(500, 760 - 40 * b, 1.6, { rot: 0.08, face: 1, look, brow: 0.6 });
        K.fcNotes(700, 560, t, 1, 1.3, 1);
        K.fcHalo(450, 560 - 40 * b, 150, pop(lt, bl - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + bl, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(st + ch, 'boing', { gain: 0.35 });
  }

  // ── 9-10 · RE-HOOK "But here's the twist: / you'd need a mountain of turkey to feel it." ──
  const MB = [650, 1120], MH = 900, MW = 760, LH = [160, 1000], LS = 0.24;
  const outdoor = (t) => {
    plain(C.sky);
    ell(250, 300, 110, 34, C.white); ell(310, 285, 70, 34, C.white); ell(880, 420, 90, 28, C.white);
    ctx.fillStyle = '#8CCB7E'; ctx.fillRect(-300, 1120, W + 600, H); rr(-300, 1120, W + 600, 16, 0); ctx.fillStyle = C.leaf; ctx.fill();
  };
  const little = (t, f = {}) => K.man({ x: LH[0], y: LH[1], s: LS, eyes: 'wide', mouth: 'o', brow: 0.9, lookY: -1, arm: K.ARM.hip, holding: (x, y) => K.fcFork(x + 10, y - 60, 1.4, 0.1), ...f });
  {
    const st = at('but', 6), tw = Wx('twist:', 6) - st, yo = Wx("you'd", 6) - st;
    const Z = 2.4, SC = [430, 780];
    add({ id: 'S10', at: st, cam: [430, 700], zoom: 0.08, note: 'RE-HOOK smash cut to a new place (outdoors, on screen at the cut): tight on the hero, tiny, holding a big fork, staring up at a wall of turkey slices that runs off the top of the frame; burst + his brows jump on "twist"; he gulps on "you\'d"',
      draw(lt, d, t) {
        zoomed(Z, LH, SC, () => {
          outdoor(t);
          K.fcMountain(MB[0], MB[1], MH, { w: MW, t, flag: 0 });
          little(t, { mouth: lt > yo ? 'o' : 'flat', eyes: lt > tw - 0.05 ? 'wide' : 'n', sweat: lt > yo ? 1 : 0 });
        });
        K.burst(250, 420, 1.1, blip(lt, tw, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + 0.02, 'slam', { gain: 0.35 }); cue(st + tw, 'pop', { gain: 0.45 }); cue(st + yo, 'gulp', { gain: 0.35 });
  }
  {
    const st = at('a', 6), mo = Wx('mountain', 6) - st, tu = Wx('turkey', 6) - st, fe = Wx('feel', 6) - st;
    add({ id: 'S11', at: st, cam: [600, 640], zoom: 0.03, note: 'wide reveal (on screen at the cut): the towering mountain of turkey slices dwarfs the tiny hero with his fork; a flag pops on the summit on "mountain"; ring on the pile on "turkey"; on "feel it" a small Z z z over the hero',
      draw(lt, d, t) {
        outdoor(t);
        K.fcMountain(MB[0], MB[1], MH, { w: MW, t, flag: pop(lt, mo, 0.3) });
        little(t, { mouth: 'o', sweat: 1 });
        K.hiRing(MB[0], MB[1] - 300, 330, 200, blip(lt, tu, 0.6) * 0.8);
        K.zzz(220, 830, t, clamp((lt - fe) * 3), 46);
      } });
    cue(st, 'whoosh'); cue(st + mo, 'slam', { gain: 0.4 }); cue(st + tu, 'pop', { gain: 0.4 }); cue(st + fe, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 11 · "So what's really knocking you out?" (detective spotlight sweeps the table) ──
  const spotPath = [gp([P.turkey[0], P.turkey[1] - 40]), gp([P.pie[0], P.pie[1] - 20]), gp([P.potato[0] - 20, P.potato[1] - 30]), gp([P.chick[0], P.chick[1] - 10]), gp([P.plate[0], P.plate[1] - 30])];
  const spotAt = (u) => { const n = spotPath.length - 1, k = Math.min(n - 1, Math.floor(u * n)), f = eio(u * n - k); return [lerp(spotPath[k][0], spotPath[k + 1][0], f), lerp(spotPath[k][1], spotPath[k + 1][1], f)]; };
  const SPR = 165;
  {
    const st = at('so', 7), kn = Wx('knocking', 7) - st, ou = Wx('out?', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.03, note: 'the guess framing, room dark, a detective spotlight (on screen at the cut on the turkey) sweeps turkey → pie → potatoes → drumstick and heads for the plate; the A/B pills are back at the top (lt 0.03); yellow "?" on "knocking"',
      draw(lt, d, t) {
        zoomed(GZ, GZC, GSC, () => hookScene(t, { win: false, f: { eyes: 'closed', dip: 0.5 } }));
        scr(() => {
          const [sx, sy] = spotAt(0.75 * clamp(lt / d));
          K.fcSpotlight(sx, sy, SPR, 1);
          pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25) });
          K.pill('?', 940, 226, 80, C.yellow, C.ink, pop(lt, kn, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 1.5, gain: 0.2 }); cue(st + kn, 'boing', { gain: 0.3 });
  }

  // ── 12 · ANSWER "Blame the plate." (spotlight lands on the plate: B check, A grey X) ──
  const CMT = [540, 1110];
  const pl8 = Wx('plate.', 8), cm0 = Wx('your', 8) + 0.0, cm1 = cm0 + 1.5;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  {
    const st = at('blame', 8), pl = pl8 - st, sp0 = spotAt(0.75);
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.03, note: 'ANSWER (71%): same dark table, the spotlight (on screen at the cut) glides onto the heaped plate and lands on "plate" (yellow burst); B YOUR PLATE gets the check, a grey X beside A (A dims); hero still dozing',
      draw(lt, d, t) {
        zoomed(GZ, GZC, GSC, () => hookScene(t, { win: false, f: { eyes: 'closed', dip: 0.5 } }));
        scr(() => {
          const u = eio(seg(lt, 0, pl)), pp = spotPath[4];
          K.fcSpotlight(lerp(sp0[0], pp[0], u), lerp(sp0[1], pp[1], u), SPR + 8 * blip(lt, pl, 0.4), 1);
          K.burst(pp[0] + 150, pp[1] - 120, 0.9, blip(lt, pl, 0.5));
          pills({ a: 1, b: 1, dimA: eo(seg(lt, pl, pl + 0.3)), xA: eo(seg(lt, pl, pl + 0.25)), check: pop(lt, pl, 0.3), hb: blip(lt, pl, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(pl8, 'slam', { gain: 0.45 }); cue(pl8 + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 13 · "Your gut grabs blood. Your brain may get less." (big x-ray window) ──
  const BW = [430, 720], BR = 300, BK = BR / 150;
  const bwPt = (lx, ly) => [BW[0] + lx * BK, BW[1] + ly * BK];
  {
    const st = at('your', 8), gu = Wx('gut', 8) - st, gr = Wx('grabs', 8) - st, br = Wx('brain', 8) - st, le = Wx('less.', 8) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.03, note: 'x-ray body window (on screen at the cut): full stomach; YOUR GUT tag on "gut"; red blood arrows stream down into the stomach + BLOOD tag on "grabs blood"; ring on the brain on "brain"; it dims on "less" + MAY GET LESS tag (keeps the hedge); A/B pills stay at the top (checked); COMMENT A OR B (never voiced) from the cut for 1.5 s, then + FOLLOW',
      draw(lt, d, t) {
        plain(C.bg);
        const blood = eo(seg(lt, gr - 0.05, gr + 0.3)), dim = lerp(F0.dim, 0.85, eo(seg(lt, le - 0.05, le + 0.4)));
        K.fcBodyWin(BW[0], BW[1], BR, { full: 1, dim, blood, t, sc: 1 });
        const bp = bwPt(0, -86), sp = bwPt(-4, 46);
        K.hiRing(bp[0], bp[1], 100, 100, blip(lt, br, 0.6));
        scr(() => {
          pills({ a: 1, b: 1, dimA: 1, xA: 1, check: 1 });
          K.tag('MAY GET LESS', 840, 470, bp[0] + 70, bp[1] - 10, 38, pop(lt, le - 0.03));
          K.tag('BLOOD', 870, 690, bwPt(30, 0)[0] + 20, bwPt(30, 0)[1], 42, pop(lt, gr + 0.1));
          K.tag('YOUR GUT', 830, 930, sp[0] + 80, sp[1] + 30, 42, pop(lt, gu - 0.03));
          cmPill(st + lt);
          K.followPill(CMT[0], CMT[1], st + lt > cm1 ? pop(st + lt, cm1, 0.3) : 0, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(cm0 + 0.02, 'pop', { gain: 0.35 }); cue(st + gu, 'pop', { gain: 0.4 }); cue(st + gr, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + br, 'pop', { gain: 0.35 }); cue(st + le, 'tock', { gain: 0.4 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 14 · "Then carbs can crash your blood sugar." (sugar screen spikes then dips; lids drop with it) ──
  {
    const st = at('then', 9), ca = Wx('carbs', 9) - st, cr = Wx('crash', 9) - st, su = Wx('sugar.', 9) - st;
    const SX0 = 360, SY0 = 500, SW = 560, SH = 380;
    add({ id: 'S15', at: st, cam: [540, 640], zoom: 0.04, note: 'BLOOD SUGAR screen (left) + the hero at the table (right), both on screen at the cut; CARBS pill (+ potato bowl) on "carbs" and the red trace runs flat then spikes; on "crash" it dives below the resting line (ring) and his eyelids drop with it, head nods; + FOLLOW stays',
      draw(lt, d, t) {
        plain(WALL);
        const p = lt < ca ? 0.18 * seg(lt, 0, ca) : lerp(0.18, 1, eio(seg(lt, ca, su + 0.2)));
        const crash = eio(seg(lt, cr - 0.1, cr + 0.4));
        K.mzHero({ x: 820, y: 860, s: 0.62, sit: true, eyes: crash > 0.95 ? 'closed' : 'n', lid: lerp(0.2, 0.95, crash), dip: lerp(0, 0.55, crash), mouth: 'flat', brow: 0.1 });
        K.srTable(1010);
        K.fcPlate(870, 1075, 0.42);
        const scn = K.fcSugarScreen(SX0, SY0, SW, SH, { p });
        const dp = scn.at(0.6);
        K.hiRing(dp[0], dp[1], 70, 50, blip(lt, cr + 0.25, 0.6));
        scr(() => {
          K.pill('CARBS', SX0 - 40, 840, 50, C.ink, C.white, pop(lt, ca - 0.03));
          K.fcBowl(SX0 + 160, 850, 0.32 * pop(lt, ca, 0.3), { kind: 'potato' });
          K.followPill(CMT[0], CMT[1], 1, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.45 }); cue(st + ca + 0.2, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + cr, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + cr + 0.3, 'thud', { gain: 0.35 });
  }

  // ── 15 · TEASE "Next Body File: the tooth worm." (back at the table, a pie bite, he winces; x-ray tooth with a worm) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  const TW = [860, 470];
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, to = Wx('tooth', 10) - st, wo = Wx('worm.', 10) - st;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: 0.04, note: 'tease (cut on "Next"): the frame-1 table (on screen at the cut) at dessert, a bitten pie slice on his plate; he winces, hand to his cheek (nothing near his mouth); NEXT pill at lt 0.05, BODY FILES on "Body"; on "tooth" an x-ray tooth window pops (right, tail to his cheek); on "worm" a tiny cartoon worm peeks out of the tooth',
      draw(lt, d, t) {
        plain(WALL);
        hero(t, { eyes: 'squeeze', lid: 0, dip: 0, mouth: 'sad', brow: 0.9, arm: K.ARM.svJaw, holding: null });
        table({ plate: 'pie' });
        K.fcToothWin(TW[0], TW[1], 130, { worm: eo(seg(lt, wo - 0.05, wo + 0.35)), t, sc: pop(lt, to - 0.05, 0.3), tail: [650, 520] });
        scr(() => {
          K.pill('NEXT', 170, 160, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          badge(560, 160, pop(lt, bo), 40);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + to, 'pop', { gain: 0.45 }); cue(st + wo, 'boing', { gain: 0.3 });
  }

  // ── 16 · LOOP "Babylon believed in it." (back to the frame-1 slump) + end card ──
  {
    const st = at('babylon', 10), Z = 0, END = T_LAST - st - 0.1;
    add({ id: 'S17', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 scene (scene clock t - T_LAST, no push, punch cancelled); his eyelids sink and his head settles into the frame-1 nod, the x-ray window pops back; end card top right: BODY FILES + FOLLOW, tooth-worm badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST, u = eio(seg(lt, 0, END));
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { winSc: pop(lt, 0.05, 0.25), f: { lid: lerp(0.15, F0.lid, u), dip: lerp(0, 1, u) * nod(tl) } });
        ctx.restore();
        scr(() => {
          badge(810, 90, pop(lt, 0.1, 0.3), 34);
          K.followPill(810, 172, pop(lt, 0.3), t, 36);
          K.fcWormBadge(705, 285, 62, pop(lt, 0.15, 0.3), t);
          K.pill('NEXT', 855, 285, 40, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
