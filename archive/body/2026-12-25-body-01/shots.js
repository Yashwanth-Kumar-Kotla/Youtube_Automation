// IS ONE SIDE OF YOUR NOSE BLOCKED RIGHT NOW?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): night, the hero lying on his side in bed (head on the pillow, face to camera), mid failed
// sniff: eyes squeezed, nose scrunched, the LOWER nostril pinched flat (pink, red slit), cyan air dashes going only into the upper
// one; a small x-ray lens top left shows the lower side's ridges swollen red, the other side open with airflow. Bedside clock on
// the wall shelf reads 2:00, the lamp is off. No text overlay. The loop shot draws the same scene on t - T_LAST (punch cancelled,
// zoom 0): his arm is up at the lamp's metal switch, a spark jumps on "fingertip", the lamp goes off, the arm drops back under the
// blanket, he sniffs (fails) → last frame = frame 1 apart from the end-card badges, the silent BLOCKED NOW? pill and the caption.
// Rewatch detail: the clock is 2:00 with the lower nostril blocked (frames 1, 5, loop) and 6:00 with the upper one blocked (line 8).
// Guess stays open: line 2 and the answer shot keep the x-ray neutral until "yes." (line 9). No whistling lines anywhere.
// Cuts sit on caption-chunk starts (word start - 0.05). words.json has no zero-length words (checked).
// TEST 14 arm A: silent "BLOCKED NOW?" pill in the last 3 s (never voiced). COMMENT A OR B pill (silent, 1.5 s) on the reveal.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle, bigText } from './core/lib.js';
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
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end card (screen coords) ──
  const EC = { next: [850, 78], spark: [900, 210], files: [215, 72], follow: [215, 150], ask: [560, 248] };
  const ANS = Wx('yes.', 8);
  const CMT0 = ANS + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 120];
  const comment = (t) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  const FOL = CMT1 + 0.25;
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const ASK = T.dur - 3;                                         // TEST 14 arm A: silent question, last 3 s
  const ask = (t) => K.pill('BLOCKED NOW?', EC.ask[0], EC.ask[1], 50, C.white, C.ink, pop(t, ASK, 0.3));

  // ── the hook scene (world coords) on its own clock tl (0 = frame 1) ──
  //    tl < SPK: arm up at the lamp switch (lamp on); SPK: spark → flinch, lamp off; arm back under the blanket; SN0: failed sniff
  const SPK = Wx('fingertip.', 10) - T_LAST, SN0 = -0.42;
  const LENS = [200, 500], LR = 112;
  const hookFace = (tl, { quit = 0 } = {}) => {
    if (tl < SPK) return { eyes: 'n', mouth: 'flat', brow: 0.4, sad: 0.3, look: 0.6 };
    if (tl < SPK + 0.75) return { eyes: 'wide', mouth: 'o', brow: 1, sad: 0 };
    if (tl < SN0 + 0.1) return { eyes: 'n', mouth: 'flat', brow: 0.6, sad: 0.6 };
    if (tl < 1.6 || quit > 0) return { eyes: 'squeeze', mouth: 'flat', brow: 0.7, sad: 0.6 };
    return { eyes: 'n', mouth: 'flat', brow: 0.7, sad: 0.8, look: 0.4 };
  };
  const hookScene = (tl, { ring = 0, quit = 0, lensRing = 0, hi = 0 } = {}) => {
    const lampOn = tl < SPK ? 1 : 0;
    K.ncBedroom(tl, { clock: '2:00', lamp: lampOn });
    const reach = tl < SPK ? lerp(0.86, 1, eo(seg(tl, SPK - 0.6, SPK))) : 1 - eio(seg(tl, SPK + 0.35, SPK + 0.8));
    const flinch = tl < SPK ? 0 : Math.sin(Math.PI * seg(tl, SPK, SPK + 0.45));
    const sniff = tl < SN0 ? 0 : (tl < 1.6 ? eo(seg(tl, SN0, 0)) : quit);
    const P = K.ncSleeper({ face: hookFace(tl, { quit }), block: 1, blockSd: -1, sniff, t: tl, reach, flinch, breathe: tl < SN0 ? 0.6 : 0 });
    if (tl >= SPK && tl < SPK + 0.3 && P.hand) {   // the spark: switch → fingertip
      const k = 1 - seg(tl, SPK + 0.1, SPK + 0.3);
      ctx.save(); ctx.globalAlpha = k; K.burst(K.NC_SWITCH[0] - 14, K.NC_SWITCH[1], 1.1, 1); ctx.restore();
    }
    if (tl >= SPK && tl < SPK + 0.22 && P.hand) {
      ctx.save(); ctx.globalAlpha = 1 - seg(tl, SPK + 0.12, SPK + 0.22);
      const a = [K.NC_SWITCH[0] - 22, K.NC_SWITCH[1]], b = P.hand;
      const pts = [a]; for (let i = 1; i < 5; i++) { const u = i / 5; pts.push([lerp(a[0], b[0], u) + (i % 2 ? 14 : -14), lerp(a[1], b[1], u) + (i % 2 ? -10 : 10)]); } pts.push(b);
      line(pts, C.ink, 16); line(pts, C.cyan, 9); line(pts, C.white, 3); ctx.restore();
    }
        const lsc = tl < 0 ? pop(tl, -0.32, 0.27) : 1;
    K.bnbNoseBadge(250, 460, 1.8, lsc * (1 + 0.08 * Math.max(ring, hi)), { swap: 0, t: tl });
    return P;
  };

  // ── sitting-up front scene (lines 2 + 9): the hero presses one nostril closed with a fingertip to test the other side ──
  const FH = { x: 360, y: 735, s: 0.85 }, BED = [360, 930, 0.7];
  const PRESS = { e: [215, -80], h: [98, -243] };
  const CL = [820, 360], CR = 125;
  const PSZ = 52, PA = [800, 640], PB = [800, 790];
  const frontScene = (t, { press = 1, sniff = 0, eyes = 'n', brow = 0.4, sad = 0.2, mouth = 'flat', look = 0 } = {}) => {
    K.ncBedroom(t, { shelf: false });
    K.hbBedBack(BED[0], BED[1], BED[2], { books: 0, pillows: 2 });
    const o = { ...FH, sit: true, arm: K.armPose(K.ARM.down, K.ARM.chin, press), finger: null, eyes, mouth, brow, sad, look };
    K.man(o);
    K.ncManNose(o, { block: 0, sniff, t, air: false });
    K.hbBedFront(BED[0], BED[1], BED[2]);
    return o;
  };
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0 } = {}) => {
    K.abPill('A', 'YES', PA[0], PA[1], PSZ, { sc: a, hi: ha, check });
    K.abPill('B', 'NO', PB[0], PB[1], PSZ, { sc: b, hi: hb, dim: dimB });
  };

  // ── 1 · HOOK "What happens when one nostril just quits?" (frame 1 = the failed sniff) ──
  {
    const no = Wx('nostril', 0), qu = Wx('quits?', 0);
    add({ id: 'S01', at: 0, cam: [380, 760], zoom: 0.04, note: 'FRAME 1 = the felt instant: night, lying on his side, mid failed sniff (eyes squeezed, nose scrunched), the LOWER nostril pinched flat, air dashes only into the upper one; x-ray lens top left: lower side ridges swollen red, other side open; clock 2:00. Ring on the pinched nostril on "nostril", second failed sniff + lens ridge flash on "quits". No text',
      draw(lt, d, t) {
        const q = t > qu - 0.05 ? Math.sin(Math.PI * seg(t, qu - 0.05, qu + 0.55)) : 0;
        hookScene(t, { ring: blip(t, no, 0.6), quit: q, hi: blip(t, qu, 0.5) });
      } });
    cue(0.02, 'zip', { gain: 0.25 }); cue(no, 'pop', { gain: 0.3 }); cue(qu, 'boing', { gain: 0.3 });
  }

  // ── 2 · GUESS "Check: is one side blocked? Yes or no?" (sitting up, finger presses one nostril; x-ray NEUTRAL) ──
  {
    const st = at('check:', 1), si = Wx('side', 1) - st, bl = Wx('blocked?', 1) - st, ye = Wx('yes', 1) - st, nn = Wx('no?', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 600], zoom: 0.05, note: 'guess: night, the hero sitting up in bed pressing one nostril closed with a fingertip (on screen at the cut); NEUTRAL x-ray lens (both sides the same) top right, ring on "side"; sniff scrunch on "blocked"; A YES pill on "Yes", B NO on "no"',
      draw(lt, d, t) {
        frontScene(t, { press: 1, sniff: lt > bl - 0.05 ? eo(seg(lt, bl - 0.05, bl + 0.2)) : 0, eyes: lt > bl - 0.05 && lt < bl + 0.6 ? 'squeeze' : 'n', brow: 0.6, look: 0.5 });
        scr(() => {
          K.ncCavityLens(CL[0], CL[1], CR, { sc: pop(lt, 0.03, 0.25), swL: 0.35, swR: 0.35, flow: 0.6, t, ring: blip(lt, si, 0.6) });
          pills({ a: pop(lt, ye - 0.03, 0.25), b: pop(lt, nn - 0.03, 0.25), ha: blip(lt, ye + 0.1, 0.4), hb: blip(lt, nn + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + si, 'pop', { gain: 0.3 }); cue(st + bl, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + ye, 'pop', { gain: 0.45 }); cue(st + nn, 'pop', { gain: 0.45 });
  }

  // ── 3 · "Inside: ridges lined with blood vessels." (zoom into the x-ray: front view of the cavity) ──
  const CV = [540, 690, 1.15];
  {
    const st = at('inside:', 2), ri = Wx('ridges', 2) - st, bl = Wx('blood', 2) - st, ve = Wx('vessels.', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 690], zoom: 0.06, note: 'zoom inside (front x-ray of the nasal cavity, septum + two airways; on screen at the cut, both sides equal); on "ridges" the three ridges per side bounce + flash yellow, RIDGES tag; from "blood" red vessels draw over the ridges, BLOOD VESSELS tag on "vessels"',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.ncCavity(CV[0], CV[1], CV[2] * lerp(0.88, 1, eo(seg(lt, 0, 0.3))), { swL: 0.35, swR: 0.35, ridges: 1 + 0.12 * blip(lt, ri, 0.4), ridgeHi: blip(lt, ri, 0.7), vessels: eio(seg(lt, bl - 0.05, ve + 0.3)), flow: 0.5, t });
        scr(() => {
          K.tag('RIDGES', 830, 1110, 680, 840, 50, pop(lt, ri - 0.03, 0.3));
          K.tag('BLOOD VESSELS', 330, 230, 470, 505, 50, pop(lt, ve - 0.03, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + ri, 'pop', { gain: 0.4 }); cue(st + bl, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ve, 'pop', { gain: 0.4 });
  }

  // ── 4 · "One side swells up while the other opens." (left ridges swell shut, right ones shrink open) ──
  {
    const st = at('one', 3), sw = Wx('swells', 3) - st, up = Wx('up', 3) - st, op = Wx('opens.', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 690], zoom: 0.05, note: 'same cavity (on screen at the cut); on "swells" the left ridges puff up red and close the airway (SWOLLEN tag), bump on "up"; on "opens" the right ridges shrink and white-cyan airflow arrows run up the open side (OPEN tag)',
      draw(lt, d, t) {
        K.xray(t);
        const s1 = eio(seg(lt, sw - 0.05, up + 0.25)), o1 = eio(seg(lt, op - 0.05, op + 0.35));
        K.ncCavity(CV[0], CV[1], CV[2], { swL: lerp(0.35, 1, s1), swR: lerp(0.35, 0, o1), vessels: 1, flow: lerp(0.5, 1, o1), t, ridges: 1 + 0.06 * blip(lt, up, 0.35) });
        scr(() => {
          K.tag('SWOLLEN', 260, 1110, 425, 830, 50, pop(lt, sw - 0.03, 0.3));
          K.tag('OPEN', 830, 1110, 590, 720, 50, pop(lt, op - 0.03, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + sw, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + up, 'boing', { gain: 0.3 }); cue(st + op, 'pop', { gain: 0.4 });
  }

  // ── 5 · RELATABLE "Ever lie on your side and the bottom one clogs?" (back in bed: the lower nostril clogs) ──
  {
    const st = at('ever', 4), si = Wx('side', 4) - st, bo = Wx('bottom', 4) - st, cl = Wx('clogs?', 4) - st;
    add({ id: 'S05', at: st, cam: [380, 760], zoom: 0.08, note: 'relatable: night bed close-up (on screen at the cut), eyes open, both nostrils open, clock 2:00; pillow flash ring on "side"; yellow ring on the LOWER nostril on "bottom"; on "clogs" it pinches flat and the x-ray lens pops (lower side swollen)',
      draw(lt, d, t) {
        K.ncBedroom(t, { clock: '2:00' });
        const c = eo(seg(lt, cl - 0.05, cl + 0.25));
        const P = K.ncSleeper({ face: { eyes: c > 0.5 ? 'squeeze' : 'n', mouth: 'flat', brow: lerp(0.3, 0.7, c), sad: lerp(0, 0.7, c), look: 0.5 }, block: c, blockSd: -1, sniff: c, t, breathe: 0.5 });
                        scr(() => K.bnbNoseBadge(250, 460, 1.8, pop(lt, bo - 0.03, 0.3), { swap: 0, t, blk: c }));
      } });
    cue(st, 'whoosh'); cue(st + si, 'tock', { gain: 0.3 }); cue(st + bo, 'pop', { gain: 0.35 }); cue(st + cl, 'boing', { gain: 0.35 });
  }

  // ── 6 · RE-HOOK "But here's the weird part: it's on a timer." (hard cut to a bright new scene: a kitchen timer over the nose) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, ti = Wx('timer.', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 600], zoom: 0.1, note: 'RE-HOOK, new place: bright cream scene, a big red kitchen timer ticking (on screen at the cut) above the one-blocked-nostril badge; bounce + burst on "weird"; the timer rings (bells shake, yellow dashes) on "timer"',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        const tick = Math.floor(lt * 2) * (Math.PI / 12);
        K.ncTimer(540, 590, 0.82 * (1 + 0.06 * blip(lt, we, 0.35) + 0.05 * blip(lt, ti, 0.3)), { ang: 0.6 + tick, ring: lt > ti - 0.03 ? 1 - seg(lt, ti + 0.6, ti + 0.9) : 0, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.25))), t });
        K.bnbNoseBadge(540, 1000, 1.5, 1, { swap: 0, t });
        K.burst(800, 330, 1.6, blip(lt, we, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.4 }); cue(st + ti, 'alarm', { dur: 0.6, gain: 0.25 });
    for (let k = 1; k * 0.5 < 2.4; k++) cue(st + k * 0.5, 'tock', { gain: 0.15 });
  }

  // ── 7a · "Every four to six hours," (asleep; the clock runs 2:00 → 6:00, a wall clock sweeps 4 hours) ──
  const HRS = ['2:00', '3:00', '4:00', '5:00', '6:00'];
  {
    const st = at('every', 6), fo = Wx('four', 6) - st, ho = Wx('hours,', 6) - st;
    add({ id: 'S07', at: st, cam: [600, 640], zoom: 0.06, note: 'night bed (on screen at the cut), the hero asleep, lower nostril still blocked; a big wall clock graphic pops top centre; from "four" its hand sweeps 2 → 6 o\'clock (blue wedge) while the shelf clock counts 2:00 → 6:00; ring on the shelf clock on "hours"',
      draw(lt, d, t) {
        const h = eio(seg(lt, fo - 0.05, ho + 0.3));
        K.ncBedroom(t, { clock: HRS[Math.min(4, Math.floor(h * 4.999))], clockHi: blip(lt, ho + 0.1, 0.6) });
        K.ncSleeper({ face: { eyes: 'closed', mouth: 'flat', brow: 0.2 }, block: 1, blockSd: -1, t, breathe: 1 });
        scr(() => K.wallClock(560, 330, 120, { hour: lerp(2, 6, h), from: 2, sc: pop(lt, 0.03, 0.25) }));
      } });
    cue(st, 'whoosh'); cue(st + fo, 'tock', { gain: 0.35 }); cue(st + fo + 0.3, 'tock', { gain: 0.3 }); cue(st + ho, 'tock', { gain: 0.35 });
  }

  // ── 7b · "your nervous system swaps sides." (x-ray: brain → nerve → the cavity; the swelling swaps sides) ──
  {
    const st = at('your', 6), ne = Wx('nervous', 6) - st, sy = Wx('system', 6) - st, sw = Wx('swaps', 6) - st, si = Wx('sides.', 6) - st;
    const NP = [[566, 468], [620, 520], [575, 575], [540, 610]];
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.05, note: 'x-ray (on screen at the cut): small pink brain top, the cavity below with the LEFT side swollen; on "nervous" a nerve draws from the brain down to the nose, a yellow signal runs down it on "system"; on "swaps" the swelling moves to the RIGHT side and the airflow hops to the left; ring on both sides on "sides"',
      draw(lt, d, t) {
        K.xray(t);
        K.brain(540, 330, 0.55 * lerp(0.85, 1, eo(seg(lt, 0, 0.3))), { t });
        K.nerve(NP, lt > sy ? seg(lt, sy, sw) : -1, eo(seg(lt, ne - 0.05, ne + 0.3)));
        const k = eio(seg(lt, sw - 0.02, sw + 0.4));
        const P = K.ncCavity(540, 870, 0.88, { swL: 1 - k, swR: k, vessels: 1, flow: 1, t });
        K.hiRing(P.L[0], P.L[1], 70, 120, blip(lt, si, 0.6)); K.hiRing(P.R[0], P.R[1], 70, 120, blip(lt, si, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + ne, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + sy, 'zip', { gain: 0.3 }); cue(st + sw, 'slide', { dur: 0.4, gain: 0.35 }); cue(st + si, 'pop', { gain: 0.35 });
  }

  // ── 8a · "Total airflow barely changes," (LEFT / RIGHT meters trade levels, TOTAL stays level) ──
  {
    const st = at('total', 7), to = 0, af = Wx('airflow', 7) - st, ba = Wx('barely', 7) - st, ch = Wx('changes,', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.04, note: 'x-ray: small cavity top (on screen at the cut), TOTAL meter pops at the cut; LEFT + RIGHT airflow meters pop on "airflow"; TOTAL flashes on "barely"; from "changes" the swelling swaps back and forth and LEFT/RIGHT trade levels while TOTAL stays on its dashed line',
      draw(lt, d, t) {
        K.xray(t);
        const osc = lt > ch ? 0.5 - 0.5 * Math.cos((lt - ch) * 4.2) : 0;   // 0 → 1 → 0 …: right swollen → left swollen
        const swR = lerp(1, 0, osc), swL = 1 - swR;
        K.ncCavity(540, 480, 0.62, { swL, swR, vessels: 1, flow: 1, t });
        scr(() => {
          K.bnbMeter(250, 1060, 300, lerp(0.25, 0.8, 1 - swL), { label: 'LEFT', col: C.cyan, sc: pop(lt, af - 0.03, 0.3) });
          K.bnbMeter(500, 1060, 300, lerp(0.25, 0.8, 1 - swR), { label: 'RIGHT', col: C.cyan, sc: pop(lt, af + 0.05, 0.3) });
          K.bnbMeter(810, 1060, 300, 0.85, { label: 'TOTAL', col: C.yellow, sc: pop(lt, to + 0.03, 0.3), hi: blip(lt, ba, 0.5), mark: 0.85, markA: pop(lt, ba, 0.25) });
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + af, 'pop', { gain: 0.35 }); cue(st + ba, 'tock', { gain: 0.35 }); cue(st + ch, 'slide', { dur: 1.2, gain: 0.2 });
  }

  // ── 8b · "so you rarely notice." (back in bed, asleep and calm; clock 6:00, now the UPPER nostril is the blocked one) ──
  {
    const st = at('so', 7), ra = Wx('rarely', 7) - st, no = Wx('notice.', 7) - st;
    add({ id: 'S10', at: st, cam: [380, 760], zoom: 0.05, note: 'night bed close-up (on screen at the cut), the hero asleep and smiling, Zs; rewatch: clock 6:00 and now the UPPER nostril is the blocked one, the lens shows the right side swollen; a gentle Z bounce on "rarely", lens ring on "notice"',
      draw(lt, d, t) {
        K.ncBedroom(t, { clock: '6:00' });
        K.ncSleeper({ face: { eyes: 'closed', mouth: 'smile', brow: 0.2 }, block: 1, blockSd: 1, t, breathe: 1 });
        K.zzz(560, 600, t, pop(lt, 0.03, 0.3) * (1 + 0.0 * blip(lt, ra)), 80 + 16 * blip(lt, ra, 0.5));
        scr(() => K.ncCavityLens(LENS[0], LENS[1], LR, { sc: pop(lt, 0.03, 0.25), swL: 0.12, swR: 1, flow: 1, vessels: 0.5, t, ring: blip(lt, no, 0.6) }));
      } });
    cue(st, 'whoosh'); cue(st + ra, 'tock', { gain: 0.25 }); cue(st + no, 'pop', { gain: 0.3 });
  }

  // ── 9a · ANSWER "Blocked right now? Probably yes." (the pills return; A YES gets the check; the x-ray shows one side swollen) ──
  {
    const st = at('blocked', 8), no = Wx('now?', 8) - st, pr = Wx('probably', 8) - st, ye = ANS - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.04, note: 'ANSWER (73%): the sitting-up front scene again (on screen at the cut), finger pressing one nostril, both pills back, x-ray lens still NEUTRAL; sniff on "now"; on "yes" A YES gets the green check, B dims, the lens LEFT side swells; silent COMMENT A OR B pill (1.5 s, 46 px) top centre',
      draw(lt, d, t) {
        const y1 = eio(seg(lt, ye, ye + 0.35));
        frontScene(t, { press: 1, sniff: lt > no - 0.05 ? eo(seg(lt, no - 0.05, no + 0.2)) : 0, eyes: lt > no - 0.05 && lt < ye ? 'squeeze' : 'n', brow: lt > ye ? 0.8 : 0.6, look: 0.5 });
        scr(() => {
          K.ncCavityLens(CL[0], CL[1], CR, { sc: 1, swL: lerp(0.35, 1, y1), swR: lerp(0.35, 0.12, y1), flow: 0.8, vessels: 0.5 * y1, t, ring: blip(lt, ye, 0.6) });
          pills({ check: pop(lt, ye, 0.3), ha: blip(lt, ye, 0.4), dimB: eo(seg(lt, ye, ye + 0.25)) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + no, 'slide', { dur: 0.3, gain: 0.25 }); cue(ANS, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 9b · "Most adults run this cycle." (the nose badge inside turning cycle arrows; three adults pop) ──
  {
    const st = at('most', 8), ad = Wx('adults', 8) - st, ru = Wx('run', 8) - st, cy = Wx('cycle.', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'bright cream (on screen at the cut): the big one-blocked-nostril badge, its blockage gliding side to side; three adult icons pop below on "adults"; yellow cycle arrows wrap round the nose from "run" and bounce on "cycle"; COMMENT pill finishes, + FOLLOW pops top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        const sw = 0.5 - 0.5 * Math.cos(lt * 3.2);
        K.ncCycleRing(540, 600, 265, { t, sc: pop(lt, ru - 0.03, 0.3) * (1 + 0.08 * blip(lt, cy, 0.4)) });
        K.bnbNoseBadge(540, 600, 2.1 * lerp(0.88, 1, eo(seg(lt, 0, 0.3))), 1, { swap: sw, t });
        [[300, C.shirt], [540, '#5BAE6A'], [780, C.pink]].forEach(([x, col], i) => K.personIcon(x, 1010, 0.85, col, pop(lt, ad - 0.03 + i * 0.07, 0.3)));
        scr(() => { comment(t); follow(t); });
      } });
    cue(st, 'whoosh'); cue(st + ad, 'pop', { gain: 0.4 }); cue(st + ru, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + cy, 'boing', { gain: 0.35 }); cue(FOL, 'pop', { gain: 0.3 });
  }

  // ── 10 · "Won't clear? See a doctor." (calm daytime room, worried; doctor badge) ──
  {
    const st = at("won't", 9), cl = Wx('clear?', 9) - st, se = Wx('see', 9) - st, dr = Wx('doctor.', 9) - st;
    const o = { x: 430, y: 660, s: 0.8, arm: K.ARM.chin, eyes: 'n', mouth: 'sad', brow: 0.6, sad: 0.8, look: 0.4 };
    add({ id: 'S13', at: st, cam: [540, 600], zoom: 0.04, note: 'calm daytime room (on screen at the cut): the hero standing, hand at his chin, worried, both nostrils pinched; ring on the nose on "clear"; doctor badge pops on "see", green check on "doctor"; + FOLLOW stays top left. No treatment shown',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1150, W + 600, H);
        rr2(640, 560, 320, 300, C.white); rr2(658, 578, 284, 264, C.sky);
        ctx.fillStyle = C.white; ctx.fillRect(793, 578, 14, 264); ctx.fillRect(658, 703, 284, 14);
        K.man(o); K.ncManNose(o, { block: 0.7, blockSd: -1, swap: 0.5, t });
                K.doctorBadge(820, 360, 0.75, pop(lt, se - 0.03, 0.3));
        K.checkMark(935, 470, 0.75, pop(lt, dr - 0.03, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + cl, 'tock', { gain: 0.3 }); cue(st + se, 'pop', { gain: 0.4 }); cue(st + dr, 'pop', { gain: 0.45 });
  }
  function rr2(x, y, w, h, col) { ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.fillStyle = col; ctx.fill(); }

  // ── 11a · TEASE "Next Body File: static shock." (cut on "Next": shuffling across the carpet in socks toward bed) ──
  const FLOOR = 1060, WS = 0.62;
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, sa = Wx('static', 10) - st, sh = Wx('shock.', 10) - st;
    add({ id: 'S14', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"): the night bedroom wide (on screen at the cut), lamp on, the hero shuffling across the carpet in white socks toward the bed; NEXT pill at lt 0.05; BODY FILES on "Body"; on "static" tiny cyan sparks crackle at his socks and the static-shock badge pops (finger + metal knob + spark), bounce on "shock"',
      draw(lt, d, t) {
        K.ncBedroom(t, { clock: '1:55', lamp: 1, floorY: FLOOR });
        K.ncCarpet(FLOOR);
        K.bed(870, FLOOR - 133, 0.7, {});
        const x = lerp(170, 400, lt / d), step = 0.2 * Math.sin(t * 8);
        const o = { x, y: FLOOR - 620 * WS, s: WS, step, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: 'flat', brow: 0.4, look: 0.6 };
        K.man(o); K.ncSocks(o);
        const cr = lt > sa - 0.05 ? 1 : 0;
        if (cr) for (const sd of [-1, 1]) K.btbSparks(x + sd * 50 * WS, FLOOR - 16, 40, 0.8 + 0.2 * Math.sin(t * 30 + sd), t + sd, { n: 4, a0: -2.8, a1: -0.4, w: 5, seed: sd + 2 });
        scr(() => {
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, pop(lt, bo - 0.03, 0.3));
          K.ncSparkBadge(EC.spark[0], EC.spark[1], 0.8 * (1 + 0.1 * blip(lt, sh, 0.4)), pop(lt, sa - 0.03, 0.3), { t });
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + sa, 'sizzle', { dur: 0.5, gain: 0.2 }); cue(st + sh, 'zip', { gain: 0.35 });
  }

  // ── 11b · "Thousands of volts," (close-up: his fingertip creeping toward the lamp's metal switch, charge crackling) ──
  {
    const st = at('thousands', 10), vo = Wx('volts,', 10) - st;
    add({ id: 'S15', at: st, cam: [600, 760], zoom: 0.06, note: 'close-up (on screen at the cut): the lamp base with its round metal switch, his hand coming in from the left, index finger out; tiny cyan sparks crackle at the fingertip, stronger on "volts"; end card stays; silent BLOCKED NOW? pill pops in the last 3 s (top centre, clear of everything)',
      draw(lt, d, t) {
        ctx.fillStyle = '#2E3A55'; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.ncSwitchClose(600, 760, 1, { reach: lerp(0.15, 0.85, eio(seg(lt, 0, d))), crackle: lerp(0.4, 1, seg(lt, vo - 0.1, vo + 0.2)), t });
        scr(() => {
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, 1);
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, 1);
          K.ncSparkBadge(EC.spark[0], EC.spark[1], 0.8, 1, { t });
          follow(t); ask(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'sizzle', { dur: 0.9, gain: 0.15 }); cue(st + vo, 'zip', { gain: 0.25 }); cue(ASK, 'pop', { gain: 0.3 });
  }

  // ── 11c · LOOP "one fingertip." → spark at the lamp switch, he drops his arm, failed sniff = frame 1, + end card ──
  {
    const st = at('one', 10), fi = Wx('fingertip.', 10) - st, HOOK_CAM = [380, 760], Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook scene on clock t - T_LAST (punch cancelled, zoom 0): in bed, lamp on, his arm up at the lamp switch; on "fingertip" a cyan spark jumps switch → fingertip (burst), he flinches wide-eyed, the lamp goes off, arm back under the blanket, then the failed sniff + x-ray lens → last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + spark badge (top right), silent BLOCKED NOW? pill (top centre)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => {
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, 1);
          follow(t);
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, 1);
          K.ncSparkBadge(EC.spark[0], EC.spark[1], 0.8 * (1 + 0.1 * blip(lt, fi, 0.4)), 1, { t });
          ask(t);
        });
      } });
    cue(st, 'whoosh'); cue(T_LAST + SPK, 'zip', { gain: 0.45 }); cue(T_LAST + SPK + 0.02, 'pop', { gain: 0.35 }); cue(T_LAST + SPK + 0.4, 'slide', { dur: 0.4, gain: 0.2 }); cue(T_LAST + SN0, 'slide', { dur: 0.35, gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
