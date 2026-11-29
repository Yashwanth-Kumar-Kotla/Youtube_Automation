// WHAT HAPPENS WHEN YOU BURN YOUR TONGUE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): close-up of the hero's face, tongue out on a steaming spoon of soup, flat red patch on
// the tongue tip, UP TO 10,000 TASTE BUDS tag and the A FASTER / B SLOWER pills, all from frame 0. One bud near the tip is
// already regrowing (tiny yellow sparkle = rewatch detail). Scene clock: the last shot draws the hook with t - T_LAST, so the
// last frame = frame 0 (steam phase included) apart from the end-card badges (the steam never rises into the badge spots).
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S03): mouth vs skin lenses + A / B pills on "faster" / "slower". Re-hook (S08): new scene, hard zoom into one bump.
// Answer (S11): race, check on A on "faster", COMMENT A OR B. Rewatch: mouth racer's bib "HEALING GENES ALREADY ON" (S11-S12)
// + the regrowing bud in frame 1. Tease (S14, from "Next"): bare foot + table leg, first bolt on "pain". Loop (S15, from "that").
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, bigText } from './core/lib.js';
import { T, Wd } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const at = (w, i) => Wd(w, i) - 0.05;          // cut = the caption chunk's start
  const Wn = (w, i, n) => { const h = T.words.filter((x) => x.line === i && x.w.toLowerCase().replace(/[^a-z']/g, '').startsWith(w)); if (!h[n]) throw new Error(`no ${w} #${n} in line ${i}`); return h[n].s; };
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const out = (lt, a, d = 0.25) => 1 - eio(seg(lt, a, a + d));
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const enter = (lt) => lerp(0.86, 1, eob(seg(lt, 0, 0.25)));
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the hook set: tongue on a steaming spoon + 10,000 tag + A / B pills (frame 1 + loop) ──
  const HOOK_CAM = [540, 1000];   // push anchored low so the pills never drift toward the caption
  const FACE = [540, 530], FS = 2.3;
  const HA = [290, 1097], HB = [790, 1097], HS = 40;
  const hookScene = (t, { bump = 0, pulse = 0, ring = 0, shock = 0 } = {}) => {
    plain('#FBE3C8');
    const f = K.btTongueFace(FACE[0], FACE[1] - 16 * bump, FS, { t, eyes: 'wide', brow: 0.7 + 0.3 * bump, pulse });
    K.btSpoon(560, 935, 1, { rot: -0.12 });
    K.btSteam(640, 900, 1, t, 0.75, { n: 3, spread: 60, h: 260, lean: 0.25 });
    K.painZap(410, 735, 0.75, pulse, t);
    K.shockLines(FACE[0], FACE[1] - 60, 330, shock);
    K.hiRing(f.mid[0], f.mid[1] + 20, 110, 150, ring);
    K.tag('UP TO 10,000 TASTE BUDS', 390, 1015, 495, 830, 30, 1);
    return f;
  };
  const hookPills = () => { K.abPill('A', 'FASTER', HA[0], HA[1], HS); K.abPill('B', 'SLOWER', HB[0], HB[1], HS); };

  // ── 1 · HOOK "What happens when you burn your tongue?" ──
  {
    const ha = Wd('happens', 0), bu = Wd('burn', 0), to = Wd('tongue', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: face close-up, tongue out on a steaming spoon of soup, red patch on the tip, one bud near the tip regrowing (tiny sparkle), UP TO 10,000 TASTE BUDS tag, A FASTER / B SLOWER pills, all from frame 0; face bounces on "happens"; red patch pulses + red pain zap beside the tongue + shock lines on "burn"; yellow ring round the tongue on "tongue"',
      draw(lt, d, t) {
        hookScene(t, { bump: blip(lt, ha, 0.35), pulse: blip(lt, bu, 0.6), shock: blip(lt, bu, 0.5), ring: blip(lt, to, 0.6) });
        hookPills();
      } });
    cue(0.0, 'sizzle', { dur: 0.5, gain: 0.15 }); cue(ha, 'boing', { gain: 0.3 }); cue(bu, 'sizzle', { dur: 0.4, gain: 0.4 }); cue(bu + 0.02, 'pop', { gain: 0.35 }); cue(to, 'pop', { gain: 0.5 });
  }

  // ── 2a · "Some adults have ten thousand taste buds." ──
  {
    const st = at('some', 1), ad = Wd('adults', 1) - st, te = Wd('ten', 1) - st, ta = Wd('taste', 1) - st, bd = Wd('buds', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.07, note: 'big pink tongue with taste-bud bumps, on screen at the cut; three adult icons pop at lt 0.03 and bounce on "adults"; yellow 10,000 TASTE BUDS pill on "ten"; buds glow yellow on "taste", yellow ring on "buds"',
      draw(lt, d, t) {
        plain();
        const e = enter(lt);
        [380, 540, 700].forEach((x, i) => K.personIcon(x, 330 - 18 * blip(lt, ad + i * 0.06, 0.3), 0.62, [C.shirt, C.pot, C.leaf][i], pop(lt, 0.03 + i * 0.03, 0.25)));
        K.rnTongue(540, 730, 1.35 * e, { t, glow: lt > ta ? 0.55 + 0.45 * blip(lt, ta, 0.4) : 0 });
        K.hiRing(540, 730, 230, 270, blip(lt, bd, 0.6));
        K.pill('10,000 TASTE BUDS', 540, 1075, 56, C.yellow, C.ink, pop(lt, te));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.7 }); cue(st + ta, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + bd, 'pop', { gain: 0.4 });
  }

  // ── 2b · GUESS "Does your mouth heal faster than your skin, or slower?" ──
  const GA = [540, 1003], GB = [540, 1095], GS = 38;
  {
    const st = at('does', 1), mo = Wd('mouth', 1) - st, he = Wd('heal', 1) - st, fa = Wd('faster', 1) - st, sk = Wd('skin', 1) - st, sl = Wd('slower', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.07, note: 'GUESS: two lenses on screen at the cut: left = the tongue with a small red patch (MOUTH), right = arm skin with a small red patch (SKIN), VS between; ring on the mouth lens on "mouth"; stopwatch pops and ticks on "heal"; A FASTER pops on "faster"; ring on the skin lens on "skin"; B SLOWER pops on "slower"',
      draw(lt, d, t) {
        plain();
        const e = enter(lt);
        K.lens(290, 600, 210 * e, 1, () => { K.rnTongue(0, 20, 0.95, { t, burn: 1 }); }, '#FFF1E0');
        K.lens(790, 600, 210 * e, 1, () => {
          ctx.fillStyle = C.skin; ctx.fillRect(-230, -230, 460, 460); ctx.fillStyle = C.skinShade; ctx.fillRect(-230, 120, 460, 120);
          ctx.globalAlpha = 0.9; ctx.beginPath(); ctx.ellipse(10, -10, 70, 48, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#E2876F'; ctx.fill(); ctx.globalAlpha = 1;
          ctx.beginPath(); ctx.ellipse(10, -10, 44, 28, -0.2, 0, Math.PI * 2); ctx.fillStyle = '#E0485C'; ctx.fill();
        }, C.skin);
        bigText('VS', 540, 600, 96, C.yellow, 0, e);
        K.hiRing(290, 600, 228, 228, blip(lt, mo, 0.6));
        K.hiRing(790, 600, 228, 228, blip(lt, sk, 0.6));
        K.pill('MOUTH', 290, 885, 44, C.ink, C.white, e);
        K.pill('SKIN', 790, 885, 44, C.ink, C.white, e);
        const ss = pop(lt, he, 0.25);
        if (ss > 0) K.stopwatch(540, 300, 0.32 * ss, (lt - he) * 5);
        K.abPill('A', 'FASTER', GA[0], GA[1], GS, { sc: pop(lt, fa), hi: blip(lt, fa, 0.4) });
        K.abPill('B', 'SLOWER', GB[0], GB[1], GS, { sc: pop(lt, sl), hi: blip(lt, sl, 0.4) });
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.4 }); cue(st + he, 'tock', { gain: 0.4 }); cue(st + fa, 'pop', { gain: 0.65 }); cue(st + sk, 'pop', { gain: 0.4 }); cue(st + sl, 'pop', { gain: 0.65 });
  }

  // pizza helpers (relatable beat): a slice held by the hero's hand, bites taken out of the tip
  const bite = (x, y, s, rot, n) => {   // n 0..2 bites at the slice tip (local tip = (0, 230)), drawn in the background colour
    ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.fillStyle = '#FBE3C8';
    const B = [[[0, 236, 78], [-46, 196, 40], [46, 196, 40]], [[0, 140, 70], [-56, 116, 38], [56, 116, 38]]];
    for (let k = 0; k < 2; k++) { const a = clamp(n - k); if (a <= 0) continue; for (const [bx, by, r] of B[k]) { ctx.beginPath(); ctx.arc(bx, by, r * eob(a), 0, Math.PI * 2); ctx.fill(); } }
    ctx.restore();
  };

  // ── 3a · RELATABLE "Ever notice the first bite tastes fine," ──
  const PZ = [770, 650], PR = 1.3, PS = 0.9;
  {
    const st = at('ever', 2), no = Wd('notice', 2) - st, fi = Wd('first', 2) - st, bi = Wd('bite', 2) - st, fn = Wd('fine', 2) - st;
    add({ id: 'S04', at: st, cam: [600, 700], zoom: 0.07, note: 'RELATABLE: the hero\'s face (left) and a pizza slice in his hand (right), on screen at the cut; brows up on "notice"; slice bounces on "first"; a bite comes out of the tip on "bite" (chomp); smile + green-glass check on "fine"',
      draw(lt, d, t) {
        plain('#FBE3C8');
        const chew = lt > bi && lt < bi + 0.6 ? Math.abs(Math.sin((lt - bi) * 16)) : 0;
        K.heroHead(330, 560, 1.9, { eyes: 'n', brow: 0.15 + 0.6 * blip(lt, no, 0.5), mouth: chew > 0 ? 'chew' : (lt > fn ? 'smile' : 'flat'), chew, look: 1 });
        const b = 18 * blip(lt, fi, 0.3);
        K.reachArm(1200, 1150, 930, 640 - b, 1.2);
        K.rnPizza(PZ[0], PZ[1] - b, PS, { t, steam: 0.5, rot: PR });
        bite(PZ[0], PZ[1] - b, PS, PR, eo(seg(lt, bi, bi + 0.2)));
        K.checkMark(560, 900, 0.9, pop(lt, fn));
      } });
    cue(st, 'whoosh'); cue(st + no, 'pop', { gain: 0.3 }); cue(st + fi, 'boing', { gain: 0.3 }); cue(st + bi, 'thud', { gain: 0.4 }); cue(st + fn, 'pop', { gain: 0.6 });
  }

  // ── 3b · "but the next one scorches?" (closer: the hot core of the slice) ──
  {
    const st = at('but', 2), ne = Wd('next', 2) - st, on = Wd('one', 2) - st, sc = Wd('scorches', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.16, note: 'closer: the bitten slice in his hand (left, tip toward him, on screen at the cut) and the hero\'s face (right); a hidden red hot spot in the cheese pops up + steam burst on "next"; second bite on "one"; on "scorches" eyes wide, mouth O, yellow burst + shock lines at the mouth',
      draw(lt, d, t) {
        plain('#FBE3C8');
        const x = 380, y = 720, s = 1.1, r = -1.84;
        const hot = eo(seg(lt, ne, ne + 0.25));
        K.reachArm(-150, 1250, 230, 760, 1.2);
        K.rnPizza(x, y, s, { t, steam: 0.4, rot: r });
        ctx.save(); ctx.translate(x, y); ctx.rotate(r); ctx.scale(s, s);
        if (hot > 0) { ctx.beginPath(); ctx.ellipse(0, 30, 58 * hot, 44 * hot, 0, 0, Math.PI * 2); ctx.fillStyle = '#F08A5D'; ctx.fill(); ctx.beginPath(); ctx.ellipse(0, 32, 36 * hot, 26 * hot, 0, 0, Math.PI * 2); ctx.fillStyle = C.red; ctx.fill(); }
        ctx.restore();
        bite(x, y, s, r, 1 + eo(seg(lt, on, on + 0.2)));
        K.btSteam(x + 10, y - 120, 1, t * 1.6, hot, { n: 3, spread: 50, h: 300 });
        K.burst(x + 10, y - 60, 0.9, blip(lt, ne, 0.4));
        const ouch = lt > sc;
        K.heroHead(770, 540, 1.5, { eyes: ouch ? 'wide' : 'n', brow: ouch ? 1 : 0.2, mouth: ouch ? 'o' : 'chew', chew: Math.abs(Math.sin(lt * 14)), look: -1 });
        K.burst(770, 650, 1.1, blip(lt, sc, 0.5));
        K.shockLines(770, 500, 150, ouch ? clamp((lt - sc) * 5) : 0);
      } });
    cue(st, 'whoosh'); cue(st + ne, 'sizzle', { dur: 0.5, gain: 0.35 }); cue(st + on, 'thud', { gain: 0.4 }); cue(st + sc, 'slam', { gain: 0.6 }); cue(st + sc + 0.05, 'sizzle', { dur: 0.4, gain: 0.4 });
  }

  // ── 4a · "The heat hits the bumps holding your taste buds," (x-ray macro of the tongue surface) ──
  {
    const st = at('the', 3), he = Wd('heat', 3) - st, hi = Wd('hits', 3) - st, bm = Wd('bumps', 3) - st, bd = Wd('buds', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 700], zoom: 0.12, note: 'x-ray film macro of the tongue surface: a row of pink mushroom-shaped bumps, a taste bud inside each (on screen at the cut); three red heat waves fall from the top on "heat"; bump tops flash red (singed) + bursts on "hits"; BUMPS tag on "bumps"; buds go pale and a yellow ring + TASTE BUD tag land on the middle bud on "buds"',
      draw(lt, d, t) {
        const hit = eo(seg(lt, hi, hi + 0.25));
        K.btPapillae(t, { heat: hit * 0.85, old: 0.6 * seg(lt, hi + 0.2, bd + 0.2), bob: 0 });
        [340, 540, 740].forEach((x, i) => K.btHeatWave(x, 250, 300, eio(seg(lt, he - 0.05 + i * 0.05, hi + i * 0.05)), t, 1 - 0.6 * seg(lt, hi + 0.3, hi + 0.8)));
        K.BT_PAP.forEach(({ cap }, i) => K.burst(cap[0], cap[1] - 70, 0.6, blip(lt, hi + i * 0.03, 0.45)));
        K.tag('BUMPS', 170, 420, 140, 612, 50, pop(lt, bm));
        K.hiRing(540, 698, 64, 80, blip(lt, bd, 0.6) + (lt > bd + 0.3 ? 0.9 : 0) * (lt > bd ? 1 : 0));
        K.tag('TASTE BUD', 540, 1030, 540, 790, 50, pop(lt, bd));
      } });
    cue(st, 'whoosh'); cue(st + he, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + hi, 'sizzle', { dur: 0.6, gain: 0.45 }); cue(st + bm, 'pop', { gain: 0.55 }); cue(st + bd, 'pop', { gain: 0.55 });
  }

  // ── 4b · "so food can taste weirdly metallic." ──
  {
    const st = at('so', 3), fo = Wd('food', 3) - st, ta = Wn('taste', 3, 1) - st, we = Wd('weirdly', 3) - st, me = Wd('metallic', 3) - st;
    add({ id: 'S07', at: st, cam: [600, 640], zoom: 0.08, note: 'the hero\'s face (on screen at the cut), a spoon of soup beside him pops at lt 0.05 and bounces on "food"; wavy queasy mouth on "taste"; head tilts on "weirdly"; a thought bubble with a plain silver coin pops on "metallic"',
      draw(lt, d, t) {
        plain('#FBE3C8');
        const tilt = 0.12 * eio(seg(lt, we, we + 0.3));
        K.heroHead(420, 640, 2.0, { eyes: lt > me ? 'wide' : 'n', brow: lt > ta ? 0.8 : 0.3, mouth: lt > ta ? 'wavy' : 'flat', look: 1 }, tilt);
        const sp = pop(lt, 0.05, 0.25) * (1 + 0.12 * blip(lt, fo, 0.3));
        if (sp > 0) { ctx.save(); ctx.translate(640, 1010); ctx.scale(sp, sp); K.btSpoon(0, 0, 0.75, { rot: -0.2 }); ctx.restore(); }
        K.btSteam(640, 985, 0.8, t, 0.8 * sp, { n: 2, spread: 50, h: 200 });
        K.btThought(820, 330, 130, 640, 500, pop(lt, me - 0.05, 0.3));
        K.btCoin(820, 330, 0.95, pop(lt, me, 0.3), t);
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + fo, 'boing', { gain: 0.3 }); cue(st + ta, 'pop', { gain: 0.3 }); cue(st + me, 'pop', { gain: 0.6 }); cue(st + me + 0.05, 'sparkle', { dur: 0.5, gain: 0.35 });
  }

  // ── the bud factory (re-hook + replacement): one giant bump, its taste bud socket, a belt underneath ──
  const DOME = [480, 900], BELT = [70, 1010, 960];
  const factory = (t, { old = 1, swap = 0, run = 0, shake = 0, budRing = 0 } = {}) => {
    plain(C.pinkDark);
    const [sx, sy] = K.btDome(DOME[0] + shake, DOME[1], 320, 520, t);
    K.btBelt(BELT[0], BELT[1], BELT[2], run * 520);
    const u = clamp(swap);
    // old bud: drops out of the socket onto the belt, rides off to the left
    const ou = seg(u, 0, 0.5), ox = lerp(sx, -160, seg(u, 0.35, 1)), oy = lerp(sy, BELT[2] - 72, eio(ou));
    if (u < 1) K.btBud(ox, oy, 0.95, { old });
    // new bud: rides in from the right, then rises into the socket
    if (u > 0) { const nx = lerp(1240, sx, eio(seg(u, 0, 0.6))), ny = lerp(BELT[2] - 72, sy, eio(seg(u, 0.6, 1))); K.btBud(nx, ny, 0.95, { fresh: seg(u, 0.85, 1) }); }
    K.hiRing(sx, sy, 110, 135, budRing);
    return [sx, sy];
  };

  // ── 5a · RE-HOOK "But here's the weird part:" (new scene: hard zoom into one bump) ──
  {
    const st = at('but', 4), hr = Wd('here', 4) - st, we = Wd('weird', 4) - st;
    add({ id: 'S08', at: st, cam: [480, 400], zoom: 0.3, note: 'RE-HOOK, new scene with a strong push: one giant pink bump with a singed (pale) taste bud in its socket and an idle conveyor belt below, on screen at the cut; bud wiggles on "here\'s"; yellow burst + shock lines on "weird"',
      draw(lt, d, t) {
        factory(t, { old: 1, shake: 0 });
        const w = blip(lt, hr, 0.35);
        if (w > 0) K.btBud(DOME[0], DOME[1] - 520 * 0.58, 0.95, { old: 1, rot: Math.sin(lt * 30) * 0.1 * w });
        K.burst(700, 260, 1.4, blip(lt, we, 0.45));
        K.shockLines(DOME[0], DOME[1] - 302, 170, lt > we ? clamp((lt - we) * 4) : 0);
      } });
    cue(st, 'whoosh'); cue(st + hr, 'boing', { gain: 0.3 }); cue(st + we, 'slam', { gain: 0.45 });
  }

  // ── 5b · "taste buds get replaced about every ten days." (belt swaps the bud, calendar 10 DAYS) ──
  {
    const st = at('taste', 4), bd = Wd('buds', 4) - st, re = Wd('replaced', 4) - st, ev = Wd('every', 4) - st, te = Wd('ten', 4) - st, da = Wd('days', 4) - st;
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.06, note: 'bud factory (on screen at the cut): yellow ring on the old bud on "buds"; belt starts on "replaced": the singed bud drops onto the belt and rides off left while a fresh pink bud rides in from the right and rises into the socket (sparkle); calendar pops on "ten" with 10 DAYS, bounces on "days"',
      draw(lt, d, t) {
        const sw = seg(lt, re, re + 1.5), run = lt < re ? 0 : Math.min(lt - re, 1.5) * 1.1;
        factory(t, { old: 1, swap: sw, run, budRing: blip(lt, bd, 0.55) });
        const cs = pop(lt, te, 0.3) * (1 + 0.08 * blip(lt, da, 0.3));
        if (cs > 0) K.calendar(860, 330, 0.36 * cs, '10', 'DAYS', 0.06);
      } });
    cue(st, 'whoosh'); cue(st + bd, 'pop', { gain: 0.45 }); cue(st + re, 'slide', { dur: 1.4, gain: 0.3 }); cue(st + re + 0.6, 'plop', { gain: 0.3 }); cue(st + te, 'thud', { gain: 0.5 }); cue(st + da, 'tock', { gain: 0.4 }); cue(st + re + 1.45, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 6 · "Burned ones usually grow back." ──
  {
    const st = at('burned', 5), bu = Wd('burned', 5) - st, gr = Wd('grow', 5) - st, ba = Wd('back', 5) - st;
    add({ id: 'S10', at: st, cam: [540, 680], zoom: 0.08, note: 'big tongue, front buds pale (singed) with a faint red patch, on screen at the cut; yellow ring on the pale buds on "Burned"; buds pop back pink with sparkles on "grow"; tongue bounces + check on "back"',
      draw(lt, d, t) {
        plain();
        const g = eo(seg(lt, gr, gr + 0.5));
        const b = 1 + 0.07 * blip(lt, ba, 0.3);
        ctx.save(); ctx.globalAlpha = 0.55 * (1 - g); ctx.beginPath(); ctx.ellipse(540, 870, 190, 90, 0, 0, Math.PI * 2); ctx.fillStyle = '#F2C2B8'; ctx.fill(); ctx.restore();
        K.rnTongue(540, 690, 1.6 * enter(lt) * b, { t, burn: 1, grow: g });
        K.hiRing(540, 830, 230, 110, blip(lt, bu, 0.6));
        K.checkMark(860, 360, 1.1, pop(lt, ba));
      } });
    cue(st, 'whoosh'); cue(st + bu, 'pop', { gain: 0.4 }); cue(st + gr, 'sparkle', { dur: 0.6, gain: 0.4 }); cue(st + ba, 'pop', { gain: 0.6 });
  }

  // ── the race (answer): MOUTH lane vs ARM SKIN lane ──
  const LANE = [430, 760], FIN = 960, BIB = ['HEALING GENES', 'ALREADY ON'];
  const race = (t, mx, kx, { run = 1, ringK = 0 } = {}) => {
    plain();
    for (const y of LANE) K.stTrack(40, 1040, y, 120);
    K.btFinish(FIN, LANE[0] - 4, LANE[1] + 112, 28);
    K.pill('MOUTH', 150, LANE[0] + 54, 26, C.ink, C.white);
    K.pill('ARM SKIN', 150, LANE[1] + 54, 26, C.ink, C.white);
    K.btRacer(mx, LANE[0] + 60, 0.72, { kind: 'mouth', t, run, label: BIB, mood: 'grin' });
    K.btRacer(kx, LANE[1] + 60, 0.72, { kind: 'skin', t: t * 0.6, run, mood: 'puff' });
    K.hiRing(kx, LANE[1] - 60, 100, 125, ringK);
  };

  // ── 7a · ANSWER "Answer: faster. One study:" ──
  const RA = [290, 965], RB = [790, 965];
  {
    const st = at('answer', 6), an = Wd('answer', 6) - st, fa = Wd('faster', 6) - st, on = Wd('one', 6) - st, sd = Wd('study', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.06, note: 'ANSWER: race track, MOUTH lane vs ARM SKIN lane, both racers running from the cut (mouth racer\'s bib: HEALING GENES ALREADY ON = rewatch), A FASTER / B SLOWER pills; A flashes on "Answer"; check on A + B dims on "faster" and the mouth racer pulls away; COMMENT A OR B pill (not voiced, ~1.6 s); ONE STUDY pill on "One", bounce on "study"',
      draw(lt, d, t) {
        const u = clamp(lt / 2.1);
        race(t, lerp(330, 640, eio(seg(lt, 0, d + 0.4))), lerp(300, 400, u));
        K.abPill('A', 'FASTER', RA[0], RA[1], GS, { check: pop(lt, fa, 0.3), hi: blip(lt, an, 0.35) + blip(lt, fa, 0.45) });
        K.abPill('B', 'SLOWER', RB[0], RB[1], GS, { dim: seg(lt, fa, fa + 0.3) });
        K.pill('COMMENT A OR B', 540, 205, 48, C.ink, C.yellow, pop(lt, fa + 0.08, 0.25) * out(lt, d - 0.12, 0.1));
        K.pill('ONE STUDY', 540, 1085, 40, C.yellow, C.ink, pop(lt, on) * (1 + 0.06 * blip(lt, sd, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + an, 'tock', { gain: 0.4 }); cue(st + fa, 'pop', { gain: 0.8 }); cue(st + fa + 0.1, 'pop', { gain: 0.3 }); cue(st + fa + 0.05, 'zip', { gain: 0.3 }); cue(st + on, 'pop', { gain: 0.45 }); cue(st + sd, 'boing', { gain: 0.25 });
  }

  // ── 7b · "three times faster than arm skin." (3 laps of distance vs 1) ──
  {
    const st = at('three', 6), th = Wd('three', 6) - st, ti = Wd('times', 6) - st, fa = Wn('faster', 6, 1) - st, ar = Wd('arm', 6) - st, sk = Wd('skin', 6) - st;
    add({ id: 'S12', at: st, cam: [540, 660], zoom: 0.1, note: 'race continues (on screen at the cut): the mouth racer reaches the finish while the skin racer is a third of the way; yellow 3x pill on "three"; three yellow distance bars fill behind the mouth racer on "times" vs one behind the skin racer; mouth racer bounces on "faster"; yellow ring on the skin racer on "arm", it puffs on "skin"',
      draw(lt, d, t) {
        const mx = lerp(640, 830, eio(seg(lt, 0, fa + 0.2)));
        const kx = lerp(400, 420, clamp(lt / d));
        race(t, mx, kx, { ringK: blip(lt, ar, 0.6) });
        const seg3 = (y, n, p) => { const L0 = 230, Lw = (FIN - 40 - L0) / 3; for (let k = 0; k < n; k++) { const q = clamp(p * n - k); if (q <= 0) continue; ctx.fillStyle = C.ink; ctx.beginPath(); ctx.roundRect(L0 + k * Lw + 6, y + 82, (Lw - 12) * q, 22, 11); ctx.fill(); ctx.fillStyle = C.yellow; ctx.beginPath(); ctx.roundRect(L0 + k * Lw + 10, y + 85, Math.max(0, (Lw - 12) * q - 8), 16, 8); ctx.fill(); } };
        seg3(LANE[0], 3, eio(seg(lt, ti, ti + 0.6)));
        seg3(LANE[1], 1, eio(seg(lt, ti, ti + 0.6)));
        K.pill('3x', 540, 1010, 90, C.yellow, C.ink, pop(lt, th) * (1 + 0.06 * blip(lt, fa, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.8 }); cue(st + ti, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + fa, 'boing', { gain: 0.3 }); cue(st + ar, 'pop', { gain: 0.4 }); cue(st + sk, 'tock', { gain: 0.3 });
  }

  // ── 8 · SAFETY "Blisters or lasting pain? See a doctor." ──
  {
    const st = at('blisters', 7), la = Wd('lasting', 7) - st, pa = Wd('pain', 7) - st, se = Wd('see', 7) - st, dc = Wd('doctor', 7) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.05, note: 'calm card: blister badge pops at lt 0.03 (on screen at the cut); stopwatch pops and its hand sweeps on "lasting"; red pain zap on the stopwatch on "pain"; doctor badge pops on "See", bounces on "doctor"',
      draw(lt, d, t) {
        plain();
        K.blisterBadge(300, 520, 1.1, pop(lt, 0.03, 0.25));
        const ss = pop(lt, la, 0.25);
        if (ss > 0) K.stopwatch(780, 540, 0.5 * ss, (lt - la) * 4);
        K.painZap(920, 360, 1.0, pop(lt, pa, 0.25), t);
        K.doctorBadge(540, 940, 1.0 * (1 + 0.1 * blip(lt, dc, 0.3)), pop(lt, se));
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.5 }); cue(st + la, 'tock', { gain: 0.4 }); cue(st + pa, 'zip', { gain: 0.4 }); cue(st + se, 'pop', { gain: 0.6 }); cue(st + dc, 'boing', { gain: 0.25 });
  }

  // ── 9a · TEASE "Next Body File: stubbed toe, pain" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 8), bo = Wd('body', 8) - st, sb = Wd('stubbed', 8) - st, to = Wd('toe', 8) - st, pa = Wd('pain', 8) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.07, note: 'tease (cut on "Next"): a bare foot (pants leg from the top) on a floor beside a wooden table leg, on screen at the cut, yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; the foot slides and its big toe bumps the table leg on "stubbed" (burst); toe goes red + yellow ring on "toe"; first lightning bolt lands on "pain"',
      draw(lt, d, t) {
        plain();
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 900, W + 600, 120); ctx.fillStyle = '#D5CCB8'; ctx.fillRect(-300, 900, W + 600, 14);
        K.btTable(640, 1300, 560, 740, 905);
        const slide = eio(seg(lt, sb - 0.25, sb));
        const hitK = lt > sb ? Math.sin((lt - sb) * 40) * 6 * Math.max(0, 1 - (lt - sb) * 3) : 0;
        const tip = K.btFoot(lerp(300, 440, slide) - hitK, 816, 1, { red: eo(seg(lt, to, to + 0.3)), leg: 900 });
        K.burst(tip[0] + 10, tip[1] - 20, 1.0, blip(lt, sb, 0.45));
        K.hiRing(tip[0] - 30, tip[1], 70, 70, blip(lt, to, 0.6));
        const b1 = pop(lt, pa, 0.25);
        if (b1 > 0) K.lightningBolt(560, 400, 0.6 * b1, 1, -0.15);
        K.pill('NEXT', 790, 200, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(790, 320, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + sb, 'slam', { gain: 0.55 }); cue(st + to, 'pop', { gain: 0.45 }); cue(st + pa, 'zip', { gain: 0.5 });
  }

  // ── 9b · LOOP "that hits twice." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('that', 8), hi = Wd('hits', 8) - st, tw = Wd('twice', 8) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 picture (tongue on the steaming spoon, red tip, regrowing bud, 10,000 tag, A / B pills; scene clock t - T_LAST so the last frame = frame 1 incl. steam phase, no push, main.js punch-in cancelled); end card from ~0.1 s: BODY FILES + FOLLOW top left, stubbed-toe badge + NEXT top right (clear of the face and steam); first bolt in the badge on "hits", second on "twice"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl); hookPills();
        K.btToeBadge(915, 150, 0.52, pop(lt, 0.1, 0.3), { b1: pop(lt, hi, 0.25), b2: pop(lt, tw, 0.25) });
        K.pill('NEXT', 915, 262, 34, C.yellow, C.ink, pop(lt, 0.18, 0.3));
        badge(235, 95, pop(lt, 0.1, 0.3), 34);
        K.followPill(225, 180, pop(lt, 0.3), t, 36);
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + hi, 'zip', { gain: 0.45 }); cue(st + tw, 'zip', { gain: 0.5 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
