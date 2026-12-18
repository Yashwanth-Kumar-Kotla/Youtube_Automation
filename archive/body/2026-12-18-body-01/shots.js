// WHAT HAPPENS WHEN YOU CATCH THE FLU?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): evening living room, the hero on the couch wrapped in a blanket, shivering (sweat drops,
// flushed); an x-ray window (left, tail to his shoulder) shows his sitting skeleton with red ache spots on shoulders, lower back
// and knees; a thermometer (right) climbing; a 7:00 PM clock on the wall (rewatch: the answer calendar freezes 2 days earlier on
// the bus cough); a coffee table in the foreground (mug + tissues) hides the couch base. The loop shot draws the same scene on
// t - T_LAST (main.js punch cancelled, zoom 0) so the last frame = frame 0 apart from the end-card badges + caption.
// Cuts sit on caption-chunk starts (word start - 0.05). On-screen numbers only from the sources: 2 DAYS AGO (CDC: about two),
// CDC 1 TO 4 DAYS, 1 DAY BEFORE (CDC: detected one day before symptoms). No medicine, vaccine, treatment or hospital visuals.
// words.json fixes (Whisper zero-length words, set from the waveform): L2 "says" 9.04-9.22, L7 "Days" 25.26-25.48, "ago." 25.50.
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
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const zoomed = (Z, ZC, SC, fn) => { ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the hook set ──
  const HX = 540, HY = 830, HS = 1.05, HOOK_CAM = [540, 700];
  const WIN = [200, 430], WR = 150, WTAIL = [395, 640];
  const CLK = [470, 150], TH = [930, 560];
  const F0 = { level: 0.45, ache: 0.85 };
  const face = { eyes: 'n', mouth: 'sad', brow: 0.7, sad: 0.8, sweats: 1, blush: 0.45, tired: 0.5 };
  const hookScene = (tl, { level = F0.level, ache = F0.ache, win = true, clock = true, therm = true, winSc = 1, layers = [0, 0], steam = 0, shiver = 1, props = true, f = {} } = {}) => {
    K.flLivingRoom(1080);
    if (clock) K.hbClock(CLK[0], CLK[1], 0.8, { text: '7:00', pm: 'PM' });
    K.sofa(540, 960, 1.05);
    K.flSickHero({ x: HX, y: HY, s: HS, ...face, ct: tl, ...f }, { shiver, t: tl, layers, steam });
    K.flCoffeeTable(1110, props ? { t: tl } : { t: tl, steam: 0, mugX: -900, boxX: -900 });
    if (therm) K.thermometer(TH[0], TH[1], 0.36, level);
    if (win) K.flAcheWin(WIN[0], WIN[1], WR, { ache, t: tl, sc: winSc, tail: WTAIL });
  };

  // ── 1 · HOOK "What happens when you catch the flu?" ──
  {
    const ca = Wx('catch', 0), fl = Wx('flu?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: hero on the couch under a blanket, shivering, sweat drops, flushed; x-ray window (left) with red ache spots on shoulders/back/knees; thermometer (right) climbing; clock 7:00 PM; on "catch" a hard shiver jolt; on "flu" the mercury jumps + yellow burst on the thermometer',
      draw(lt, d, t) {
        const level = lerp(F0.level, 0.8, eio(seg(lt, 0, d)));
        hookScene(t, { level, ache: F0.ache + 0.15 * blip(lt, ca, 0.5), f: { brow: 0.7 + 0.3 * blip(lt, ca, 0.5) } });
        K.burst(TH[0], K.thermoY(TH[1], 0.36, level), 0.9, blip(lt, fl, 0.5));
      } });
    cue(ca, 'slide', { dur: 0.3, gain: 0.25 }); cue(fl, 'pop', { gain: 0.5 });
  }

  // panels for the split (screen coords): clip a rounded box and map scene point ZC to the box centre at scale Z
  const panel = (y0, y1, Z, ZC, sc, fn) => {
    if (sc <= 0) return;
    const cx = 540, cy = (y0 + y1) / 2;
    ctx.save(); ctx.translate(cx, cy); ctx.scale(sc, sc); ctx.translate(-cx, -cy);
    rr(32, y0 - 8, 1016, y1 - y0 + 16, 46); ctx.fillStyle = C.ink; ctx.fill();
    ctx.save(); rr(40, y0, 1000, y1 - y0, 40); ctx.clip();
    zoomed(Z, ZC, [cx, cy], fn);
    ctx.restore(); ctx.restore();
  };
  const COUGHER = { cap: true, glasses: true };
  const lunchScene = (t) => {
    plain(C.bg);
    K.man({ x: 860, y: 640, s: 0.5, sit: true, ...COUGHER, eyes: 'n', mouth: 'flat' });   // rewatch: the bus cougher at the back
    rr(700, 760, 330, 30, 10); ctx.fillStyle = '#E9D8BA'; ctx.fill();
    K.man({ x: 470, y: 790, s: 0.8, sit: true, eyes: 'n', mouth: 'grin', brow: 0.3 });
    K.srTable(930);
    K.mealPlate(250, 930, 0.7);
    K.hbClock(250, 420, 0.75, { text: '12:00', pm: 'PM' });
  };

  // ── 2 · "Chills and aches, all at once." (split: fine at lunch / wrecked on the couch) ──
  {
    const st = at('chills', 1), ac = Wx('aches,', 1) - st, al = Wx('all', 1) - st, on = Wx('once.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 600], zoom: 0.02, note: 'split: top panel (on screen at the cut) the hero grinning at lunch, 12:00 PM clock, the capped bus cougher at the back table (rewatch); on "aches" the bottom panel slams in: the couch hero wrecked, shivering, ache spots; on "all at once" a red zigzag bolt between the panels + burst',
      draw(lt, d, t) {
        plain(C.bg);
        panel(70, 590, 0.7, [540, 640], 1, () => lunchScene(t));
        const b = pop(lt, ac - 0.05, 0.25);
        panel(630, 1110, 0.7, [540, 640], b, () => hookScene(t, { win: false, therm: false, clock: true, ache: 1 }));
        if (b > 0.5) scr(() => K.flAcheWin(870, 820, 110, { ache: 1, t, sc: pop(lt, ac + 0.05, 0.25) }));
        const z = pop(lt, on - 0.05, 0.2);
        if (z > 0) scr(() => { ctx.save(); ctx.translate(540, 615); ctx.scale(z, z);
          const P = [[-200, -18], [-90, 18], [0, -20], [90, 18], [200, -18]]; line(P, C.ink, 34); line(P, C.red, 18); ctx.restore(); });
      } });
    cue(st, 'whoosh'); cue(st + ac, 'slam', { gain: 0.35 }); cue(st + on, 'thud', { gain: 0.45 });
  }

  // option pills: A THIS MORNING (sun) / B DAYS AGO (calendar)
  const PA = [430, 170], PB = [430, 282], PS = 44;
  const pills = (lt, { a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'THIS MORNING', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'DAYS AGO', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.sun(PA[0] + wa / 2 + 62, PA[1], 0.26 * a, 0); ctx.restore(); }
    if (b > 0) K.calendar(PB[0] + wb / 2 + (check > 0 ? 150 : 62), PB[1] + 4, 0.1 * b, '', '');
    if (xA > 0) { const cx = PA[0] + wa / 2 + 150, k = 30 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 13); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 13); }
  };
  const GZ = 1.15, GZC = [540, 700], GSC = [540, 820];

  // ── 3 · GUESS "Did you catch it this morning, or days ago?" ──
  {
    const st = at('did', 1), mo = Wx('morning,', 1) - st, da = Wx('days', 1) - st, ag = Wx('ago?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 650], zoom: 0.04, note: 'guess: closer on the shivering couch hero (on screen at the cut), looking up; A THIS MORNING (+ sun) pops on "morning", B DAYS AGO (+ calendar) on "days"; yellow "?" on "ago"',
      draw(lt, d, t) {
        zoomed(GZ, GZC, GSC, () => hookScene(t, { win: false, clock: false, therm: false, props: false, f: { look: -0.3, brow: 0.9 } }));
        scr(() => {
          const bb = blip(lt, ag, 0.3);
          pills(lt, { a: pop(lt, mo - 0.03), b: pop(lt, da - 0.03), ha: blip(lt, mo, 0.4) + bb, hb: blip(lt, da, 0.4) + bb });
          K.pill('?', 950, 226, 80, C.yellow, C.ink, pop(lt, ag, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        });
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.6 }); cue(st + da, 'pop', { gain: 0.6 }); cue(st + ag, 'boing', { gain: 0.3 });
  }

  // ── 4-5 · "A cold creeps in. / Flu slams in, says the CDC." (two onset curves) ──
  const CV = { y: 520, w: 420, h: 440, xs: [290, 790] };
  const curves = (lt, pc, pf, cdc, hf) => {
    plain(C.bg);
    K.flCurve(CV.xs[0], CV.y, CV.w, CV.h, { kind: 'cold', p: pc });
    K.flCurve(CV.xs[1], CV.y, CV.w, CV.h, { kind: 'flu', p: pf });
    K.pill('COLD', CV.xs[0], 830, 54, C.ink, C.white, 1);
    K.pill('FLU', CV.xs[1], 830, 54, C.red, C.white, 1 + 0.1 * hf);
    K.heroHead(CV.xs[0], 990, 0.5, { eyes: 'n', mouth: 'flat', stuffy: 1, brow: 0.3 });
    K.heroHead(CV.xs[1], 990, 0.5, { eyes: 'n', mouth: 'sad', sad: 1, sweats: 1, blush: 0.5, tired: 0.6, ct: lt });
    K.pill('CDC', 540, 190, 42, C.white, C.ink, cdc);
  };
  {
    const st = at('a', 2), co = Wx('cold', 2) - st, cr = Wx('creeps', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 600], zoom: 0.04, note: 'two onset chart cards (on screen at the cut) with COLD / FLU pills + hero head icons (cold: stuffy nose; flu: wrecked); the COLD card gets a yellow ring on "cold" and its curve draws in as a slow gradual ramp from "creeps"',
      draw(lt, d, t) {
        curves(lt, eio(seg(lt, cr - 0.05, d + 0.1)), 0, 0, 0);
        K.hiRing(CV.xs[0], CV.y, 250, 260, blip(lt, co, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + cr, 'slide', { dur: 1.0, gain: 0.2 });
  }
  {
    const st = at('flu', 2), sl = Wx('slams', 2) - st, cd = Wx('cdc.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 600], zoom: 0.04, note: 'same cards (cold ramp complete); on "slams" the FLU curve runs flat then jumps up a cliff with a burst; CDC tag on "CDC"',
      draw(lt, d, t) {
        const pf = lt < sl - 0.1 ? 0.45 * eio(seg(lt, 0.05, sl - 0.1)) : lerp(0.45, 1, eo(seg(lt, sl - 0.1, sl + 0.35)));
        curves(lt, 1, pf, pop(lt, cd - 0.03), blip(lt, sl, 0.4));
        K.burst(CV.xs[1] + 10, CV.y - 160, 1.2, blip(lt, sl + 0.05, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + sl, 'slam', { gain: 0.45 }); cue(st + cd, 'pop', { gain: 0.5 });
  }

  // ── 6 · "Someone coughs, droplets land in your nose," (rewind to the bus) ──
  const BUS = { hx: 250, cx: 830, y: 740, s: 0.72 };
  const heroNose = [BUS.hx + 6, BUS.y - 312 * BUS.s], cMouth = [BUS.cx - 10, BUS.y - 272 * BUS.s];
  {
    const st = at('someone', 3), co = Wx('coughs,', 3) - st, dr = Wx('droplets', 3) - st, no = Wx('nose,', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 600], zoom: 0.05, note: 'REWIND to the bus (on screen at the cut): rewind icon + REWIND pill for 0.9 s; the capped cougher two seats right of the hero coughs on "coughs" (spray puff), small droplets drift across and reach the hero\'s nose on "nose" (yellow ring, his eyes go wide)',
      draw(lt, d, t) {
        K.flBus(t);
        const cough = lt > co - 0.05 && lt < co + 0.5;
        K.man({ x: BUS.cx, y: BUS.y - (cough ? 8 : 0), s: BUS.s, sit: true, ...COUGHER, eyes: cough ? 'squeeze' : 'n', mouth: cough ? 'o' : 'flat', look: -0.5 });
        const hit = lt > no - 0.03;
        K.man({ x: BUS.hx, y: BUS.y, s: BUS.s, sit: true, eyes: hit ? 'wide' : 'n', mouth: hit ? 'o' : 'smile', look: 0.6, brow: hit ? 1 : 0.2 });
        K.sneezeSpray(cMouth[0] - 30, cMouth[1], 0.6, seg(lt, co, co + 0.7), -1, { reach: 200 });
        K.flDroplets(cMouth[0] - 40, cMouth[1], heroNose[0], heroNose[1], seg(lt, co + 0.15, no), { t });
        K.hiRing(heroNose[0], heroNose[1], 34, 30, blip(lt, no, 0.6));
        scr(() => { const rw = lt < 1.0 ? pop(lt, 0.03, 0.2) * (1 - seg(lt, 0.85, 1.0)) : 0;
          K.mzRewind(150, 120, 0.75, rw); K.pill('REWIND', 330, 120, 44, C.yellow, C.ink, rw); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + co, 'pop', { gain: 0.45 }); cue(st + dr, 'slide', { dur: 1.0, gain: 0.2 }); cue(st + no, 'pop', { gain: 0.55 });
  }

  // ── 7 · "and the virus starts copying itself." (nose lining macro) ──
  {
    const st = at('and', 3), vi = Wx('virus', 3) - st, co = Wx('copying', 3) - st;
    const TG = [[250, 560], [420, 430], [660, 440], [830, 560], [330, 300], [760, 300]];
    add({ id: 'S07', at: st, cam: [540, 650], zoom: 0.05, note: 'inside the nose lining (macro, on screen at the cut): a row of pink cells, the green virus drifting down (pops at lt 0.03), docks on the middle cell on "virus" (ring); from "copying" the cell glows and pops out copies one by one; INSIDE YOUR NOSE pill',
      draw(lt, d, t) {
        const glow = seg(lt, co - 0.1, co + 0.1);
        const dk = K.flLining(t, { glow });
        const u = eio(seg(lt, 0, vi + 0.05));
        K.virus(lerp(300, dk[0], u), lerp(330, dk[1] - 40, u), 0.75, { t, sc: pop(lt, 0.02, 0.2) });
        K.hiRing(dk[0], dk[1] - 40, 110, 110, blip(lt, vi + 0.05, 0.5));
        TG.forEach(([x, y], i) => { const a = co + i * 0.14, p = eo(seg(lt, a, a + 0.4)); if (lt > a) K.virus(lerp(dk[0], x, p), lerp(dk[1] + 40, y, p), 0.5, { t: t + i, sc: pop(lt, a, 0.25) }); });
        scr(() => K.pill('INSIDE YOUR NOSE', 540, 160, 44, C.ink, C.white, pop(lt, 0.04, 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + vi, 'thud', { gain: 0.35 }); for (let i = 0; i < 6; i++) cue(st + co + i * 0.14, 'pop', { gain: 0.35 });
  }

  // ── 8 · RE-HOOK "But here's the twist: much of the misery is you." (smash cut into the bloodstream) ──
  const G = { x: 540, y: 640, r: 130 };
  {
    const st = at('but', 4), tw = Wx('twist:', 4) - st, mi = Wx('misery', 4) - st, yo = Wx('you.', 4) - st;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.06, note: 'RE-HOOK, new scene: smash cut into the bloodstream (on screen at the cut): red cells streaming, a white-blood-cell guard with a siren blaring; on "twist" two more guards wake up + yellow bursts; small viruses drift in on "misery"; on "you" a YOU tag points at the guard (the misery is your immune response)',
      draw(lt, d, t) {
        K.flBlood(t);
        const wake = lt > tw - 0.05;
        K.srGuardCell(220, 930, 90, { mood: wake ? 'angry' : 'sleep', t, seed: 1 });
        K.srGuardCell(860, 930, 90, { mood: wake ? 'angry' : 'sleep', t, seed: 2 });
        K.srGuardCell(G.x, G.y, G.r, { mood: 'angry', t, lit: blip(lt, yo, 0.6) });
        K.siren(G.x, G.y - G.r + 18, 0.55, { on: 1, t });
        [[260, 420], [900, 640], [690, 860]].forEach(([x, y], i) => K.virus(x, y, 0.45, { t: t + i, sc: pop(lt, mi - 0.05 + i * 0.08, 0.25) }));
        K.burst(170, 300, 1.1, blip(lt, tw, 0.6)); K.burst(910, 300, 1.1, blip(lt, tw + 0.05, 0.6));
        scr(() => K.tag('YOU', 850, 300, 660, 560, 64, pop(lt, yo - 0.03)));
      } });
    cue(st, 'whoosh'); cue(st + 0.02, 'slam', { gain: 0.35 }); cue(st + 0.05, 'alarm', { dur: 0.8, gain: 0.2 }); cue(st + tw, 'pop', { gain: 0.45 }); cue(st + yo, 'pop', { gain: 0.6 });
  }

  // ── 9 · "Your immune system fights back," (the guards swarm the viruses) ──
  {
    const st = at('your', 5), im = Wx('immune', 5) - st, fi = Wx('fights', 5) - st, ba = Wx('back,', 5) - st;
    const VS = [[470, 640], [610, 560], [590, 730]];
    const GS = [[[170, 620], [340, 640]], [[910, 560], [780, 560]], [[540, 1010], [560, 880]], [[600, 300], [560, 400]]];
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.05, note: 'same bloodstream: three viruses in the middle (on screen at the cut); IMMUNE SYSTEM pill on "immune"; four guards close in from all sides on "fights", bursts + the viruses shrink and fade on "back"',
      draw(lt, d, t) {
        K.flBlood(t);
        const hit = eo(seg(lt, ba - 0.05, ba + 0.4));
        VS.forEach(([x, y], i) => K.virus(x, y, 0.55 * (1 - 0.6 * hit), { t: t + i, sc: 1 - hit * 0.6 }));
        const m = eio(seg(lt, fi - 0.35, fi + 0.25));
        GS.forEach(([a, b], i) => K.srGuardCell(lerp(a[0], b[0], m), lerp(a[1], b[1], m), 95, { mood: 'angry', t, seed: i, look: i % 2 ? -1 : 1 }));
        VS.forEach(([x, y], i) => K.burst(x, y, 1, blip(lt, ba + i * 0.07, 0.45)));
        scr(() => K.pill('IMMUNE SYSTEM', 540, 170, 50, C.ink, C.white, pop(lt, im - 0.03)));
      } });
    cue(st, 'whoosh'); cue(st + im, 'pop', { gain: 0.45 }); cue(st + fi - 0.3, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ba, 'thud', { gain: 0.45 }); cue(st + ba + 0.05, 'pop', { gain: 0.4 });
  }

  // ── 10 · "and that brings fever and aches." (x-ray body: heat spreads, thermometer climbs, joints ache) ──
  {
    const st = at('and', 5, 0), br = Wx('brings', 5) - st, fe = Wx('fever', 5) - st, ac = Wx('aches.', 5) - st;
    const X = 440, Y = 640, s = 0.8;
    const SP = [[-120, -160], [120, -160], [0, 120], [-54, 330], [54, 330]];
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.03, note: 'x-ray film: the hero\'s whole body in x-ray (head normal, flushed, sweating), thermometer right (on screen at the cut); heat rings spread out from his chest on "brings"; mercury climbs on "fever"; red ache spots pop on shoulders, lower back and knees on "aches"',
      draw(lt, d, t) {
        K.xray(t);
        K.man({ x: X, y: Y, s, xray: true, eyes: 'n', mouth: 'sad', sad: 0.9, brow: 0.6, sweats: 1, blush: 0.5, tired: 0.5, ct: t });
        K.heatRings(X, Y - 60, eo(seg(lt, br - 0.05, br + 0.9)), t, 0.9);
        K.thermometer(880, 600, 0.42, lerp(0.3, 0.9, eio(seg(lt, fe - 0.05, fe + 0.5))));
        SP.forEach(([dx, dy], i) => K.flAcheSpot(X + dx * s, Y + dy * s, 26, t, pop(lt, ac - 0.03 + i * 0.05, 0.25), i * 1.3));
      } });
    cue(st, 'whoosh'); cue(st + br, 'sizzle', { dur: 0.6, gain: 0.2 }); cue(st + fe, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + ac, 'pop', { gain: 0.5 });
  }

  // ── 11 · RELATABLE "Ever shivered under three blankets, burning up?" ──
  {
    const st = at('ever', 6), sh = Wx('shivered', 6) - st, un = Wx('under', 6) - st, th = Wx('three', 6) - st, bu = Wx('burning', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 620], zoom: 0.05, note: 'close on the couch hero under one blanket (on screen at the cut), shivering harder on "shivered"; a yellow blanket drops on "under", a pink one on "three" (three in all); on "burning up" steam curls off his head, he flushes red',
      draw(lt, d, t) {
        const burn = eo(seg(lt, bu - 0.05, bu + 0.3));
        zoomed(1.2, [540, 640], [540, 720], () => hookScene(t, { win: false, clock: false, therm: false, props: false,
          layers: [seg(lt, un - 0.1, un + 0.2), seg(lt, th - 0.1, th + 0.2)], steam: burn, shiver: lt > sh - 0.05 ? 1 : 0.6,
          f: { blush: lerp(0.45, 1, burn), eyes: burn > 0.5 ? 'squeeze' : 'n' } }));
      } });
    cue(st, 'whoosh'); cue(st + un, 'thud', { gain: 0.35 }); cue(st + th, 'thud', { gain: 0.35 }); cue(st + bu, 'sizzle', { dur: 0.6, gain: 0.25 });
  }

  // ── 12 · ANSWER "Not this morning. Days ago. About two." ──
  const CMT = [540, 1090];
  const da7 = Wx('days', 7), cm0 = da7 + 0.25, cm1 = cm0 + 1.55;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  {
    const st = at('not', 7), mo = Wx('morning.', 7) - st, da = da7 - st, ab = Wx('about', 7) - st, tw = Wx('two.', 7) - st;
    add({ id: 'S13', at: st, cam: [540, 650], zoom: 0.03, note: 'ANSWER: the guess framing (on screen at the cut) with A/B pills at lt 0.03; on "morning" a grey X beside A (A dims); on "Days" B gets the check and a calendar slams in (right), flipping back; it lands on 2 / DAYS AGO on "two" with a lens freezing the bus cough (rewatch) + CDC 1 TO 4 DAYS tag on "about"; COMMENT A OR B (never voiced) ~1.55 s from just after "Days"',
      draw(lt, d, t) {
        zoomed(GZ, GZC, GSC, () => hookScene(t, { win: false, clock: false, therm: false, props: false, f: { look: 0.4, brow: lt > da ? 1 : 0.7 } }));
        scr(() => {
          pills(lt, { a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), dimA: eo(seg(lt, mo, mo + 0.3)), xA: eo(seg(lt, mo, mo + 0.25)), check: pop(lt, da, 0.3), hb: blip(lt, da, 0.4) });
          const cs = pop(lt, da - 0.02, 0.25);
          if (cs > 0) {
            const landed = lt > tw - 0.03, flip = landed ? 0 : Math.abs(Math.sin((lt - da) * 18));
            ctx.save(); ctx.translate(880, 600); ctx.scale(cs, cs * lerp(1, 0.8, flip));
            K.calendar(0, 0, 0.36, landed ? '2' : '?', landed ? 'DAYS AGO' : '');
            ctx.restore();
          }
          const lz = pop(lt, tw - 0.02, 0.25);
          if (lz > 0) K.lens(170, 640, 105, lz, () => {
            ctx.fillStyle = C.sky; ctx.fillRect(-120, -120, 240, 240);
            K.heroHead(10, 10, 0.55, { ...COUGHER, eyes: 'squeeze', mouth: 'o' });
            K.flDroplets(-30, 40, -110, 30, 0.4, { n: 4, s: 0.6 });
          });
          K.pill('CDC: 1 TO 4 DAYS', 740, 820, 34, C.white, C.ink, pop(lt, ab - 0.03));
          cmPill(st + lt);
        });
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.4 }); cue(st + da, 'slam', { gain: 0.45 }); cue(st + da + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + tw, 'thud', { gain: 0.45 }); cue(cm0, 'pop', { gain: 0.35 });
  }

  // ── 13 · "Tests often find it a day before you feel sick." ──
  {
    const st = at('tests', 8), fi = Wx('find', 8) - st, dy = Wx('day', 8) - st, si = Wx('sick.', 8) - st;
    const HXT = 820, HYT = 640, HST = 0.62;
    add({ id: 'S14', at: st, cam: [540, 600], zoom: 0.04, note: 'a test cassette (left) + the hero standing, fine and smiling (right), both on screen at the cut; on "find" the T line turns red + a FLU pill pops over the cassette; 1 DAY BEFORE pill on "day before"; on "sick" a thought bubble with the flu badge pops over him; COMMENT pill ends, then + FOLLOW pops (past 70%)',
      draw(lt, d, t) {
        plain(C.bg);
        K.flTestCard(300, 560, 0.85, { lit: eo(seg(lt, fi - 0.05, fi + 0.25)), sc: pop(lt, 0, 0.15) });
        K.man({ x: HXT, y: HYT, s: HST, eyes: 'n', mouth: 'smile', brow: 0.3 + 0.4 * blip(lt, si, 0.5) });
        const b = pop(lt, si - 0.03);
        if (b > 0) { circle(HXT + 60, HYT - 330, 12 * b, C.ink); circle(HXT + 85, HYT - 380, 18 * b, C.ink); K.mzFluBadge(HXT + 105, HYT - 480, 0.42, { sc: b, t }); }
        scr(() => {
          K.pill('FLU', 300, 230, 56, C.red, C.white, pop(lt, fi - 0.02));
          K.pill('1 DAY BEFORE', 300, 905, 46, C.yellow, C.ink, pop(lt, dy - 0.03));
          cmPill(st + lt);
          K.followPill(CMT[0], CMT[1], st + lt > cm1 ? pop(st + lt, cm1, 0.3) : 0, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + fi, 'pop', { gain: 0.55 }); cue(st + dy, 'pop', { gain: 0.45 }); cue(st + si, 'boing', { gain: 0.3 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 14 · TEASE "Next Body File: the food coma." (holiday table, roast turkey, he droops) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, fo = Wx('food', 9) - st, co = Wx('coma.', 9) - st;
    add({ id: 'S15', at: st, cam: [540, 650], zoom: 0.04, note: 'tease (cut on "Next"): a holiday table with a roast turkey (on screen at the cut), the hero seated behind it, full and happy; NEXT pill at lt 0.05, BODY FILES badge on "Body"; on "food coma" his eyelids sink and his head dips, a "z z z" floats up',
      draw(lt, d, t) {
        K.flLivingRoom(1080);
        const dip = eio(seg(lt, co - 0.2, d)), lid = eio(seg(lt, fo - 0.1, co + 0.3));
        K.mzHero({ x: 700, y: 900, s: 0.95, sit: true, eyes: dip > 0.7 ? 'closed' : 'n', lid, dip, mouth: 'smile', brow: 0.2 });
        K.srTable(1000);
        K.flTurkey(380, 1030, 0.72, { sc: pop(lt, 0, 0.15) });
        K.zzz(820, 420, t, clamp((lt - co) * 3), 70);
        scr(() => {
          K.pill('NEXT', 170, 160, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          badge(760, 160, pop(lt, bo), 40);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + co, 'slide', { dur: 0.6, gain: 0.2 });
  }

  // ── 15 · LOOP "Blame the turkey?" (back on the couch = frame 1) + end card ──
  {
    const st = at('blame', 9), Z = 0, END = T_LAST - st - 0.1;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 couch scene (scene clock t - T_LAST, no push, punch cancelled), shivering; the thermometer climbs back to its frame-1 level and the x-ray window pops in; end card top right: BODY FILES + FOLLOW, turkey badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, { level: lerp(0.2, F0.level, eio(seg(lt, 0, END))), winSc: pop(lt, 0.05, 0.25) });
        ctx.restore();
        scr(() => {
          badge(810, 90, pop(lt, 0.1, 0.3), 34);
          K.followPill(810, 172, pop(lt, 0.3), t, 36);
          K.flTurkeyBadge(705, 285, 62, pop(lt, 0.15, 0.3));
          K.pill('NEXT', 855, 285, 40, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
