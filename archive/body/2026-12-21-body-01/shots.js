// WHAT HAPPENS IN A COLD SHOWER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): steel-blue shower tiles, a tilted shower head (top left) blasting icy water streams onto
// the hero's back and shoulders, splashes flying off; the bare-shouldered hero jolts, shoulders snapped up, eyes wide, mouth a
// plain open O (no teeth); shock lines; frosted glass screen over his waist; an x-ray lung lens (right) swelling mid-gasp.
// Rewatch detail: the skin-temperature dial on the wall (left) with its needle swinging toward cold, and the mixer knob turned all
// the way to blue. No text in the first 1.5 s. The loop shot draws the same scene on t - T_LAST (main.js punch cancelled, zoom 0),
// so the last frame = frame 0 apart from the end-card badges, the silent HOT OR COLD? question and the caption.
// Cuts sit on caption-chunk starts (word start - 0.05). On-screen numbers only as sourced: 90 SEC (open water).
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
  const plain = (col = C.bg) => { ctx.fillStyle = col; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const pop = (lt, a, d = 0.3) => (lt > a ? eob(seg(lt, a, a + d)) : 0);
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const zoomed = (fx, fy, sx, sy, k, fn) => { ctx.save(); ctx.translate(sx, sy); ctx.scale(k, k); ctx.translate(-fx, -fy); const r = fn(); ctx.restore(); return r; };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const Q0 = T.dur - 3;                                     // silent "HOT OR COLD?" from here to the end (TEST 14 arm A)

  // ── the shower scene (world coords; frame 1 = k 1) ──
  const HX = 540, HY = 950, HS = 1.42, GLASS = 1060;
  const SHW = [250, 330, 0.85, -0.6];
  const DIAL = [150, 760, 80], KNOB = [150, 960, 0.55], LENS = [920, 640, 100];
  const GASP = { eyes: 'wide', mouth: 'o', brow: 1 };
  // stream targets: four land behind his left shoulder / neck (his back), two miss past his side onto the glass
  const TGT = [[290, GLASS - 8], [335, GLASS - 8], [372, 640], [410, 612], [455, 600], [495, 594]];
  const US = [-1, -0.6, -0.2, 0.2, 0.6, 1];
  const showerScene = (tl, { face = GASP, jolt = null, shiver = 1, breath = null, air = 1, xray = false, sensors = 0, dial = true,
    dialLevel = null, lens = true, knob = true, shock = 1, flow = 1, splash = 1, arm = null, armL = null } = {}) => {
    K.csTiles();
    if (dial) K.csSkinDial(DIAL[0], DIAL[1], DIAL[2], { level: dialLevel ?? (0.3 + 0.05 * Math.sin(tl * 5)) });
    if (knob) K.csKnob(KNOB[0], KNOB[1], KNOB[2], { level: 0 });
    const sh = K.csShowerHead(SHW[0], SHW[1], SHW[2], SHW[3]);
    K.csStreams(US.map((u) => sh.src(u)), TGT, tl, { a: flow, w: 20 });
    const j = jolt ?? (0.85 + 0.15 * Math.abs(Math.sin(tl * 9)));
    const hero = K.csHero({ x: HX, y: HY, s: HS, t: tl, shiver, jolt: j, face, xray, sensors, breath: breath ?? 0.8, arm: arm || undefined, armL: armL || undefined });
    K.csSplash(360, 614, 1, tl, { a: splash * flow, dir: -1 });
    K.csSplash(425, 602, 0.8, tl + 0.4, { a: splash * flow, dir: -1, seed: 2, n: 7 });
    K.csGlass(GLASS, tl);
    if (lens) { K.jsTail(LENS[0], LENS[1], LENS[2], 640, 800); K.csLungLens(LENS[0], LENS[1], LENS[2], { breath: breath ?? (0.8 + 0.2 * Math.sin(tl * 6)), air, t: tl }); }
    if (shock > 0) K.shockLines(540, 453, 215, shock);
    return hero;
  };
  const hookScene = (tl, o = {}) => showerScene(tl, o);
  const HOOK_CAM = [540, 600];
  // wide framing: the scene scaled 0.8 about the glass line, so the guess pills sit above his head
  const WIDE = (fn) => zoomed(540, 1160, 540, 1160, 0.8, fn);
  const wpt = (x, y) => [540 + (x - 540) * 0.8, 1160 - (1160 - y) * 0.8];

  // ── guess pills (screen coords) ──
  const PSZ = 42, PA = [540, 235], PB = [540, 355];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'LUNGS', PA[0], PA[1], PSZ, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'SKIN', PB[0], PB[1], PSZ, { sc: b, hi: hb, check });
    if (xA > 0) { const cx = PA[0] + wa / 2 + 46, k = 20 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 12); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 12); }
  };
  const CMT = [540, 140];

  // ── 1 · HOOK "What happens in a cold shower?" (frame 1 = the icy blast + the gasp) ──
  {
    const co = Wx('cold', 0), sw = Wx('shower?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt instant: icy water streams from the tilted shower head blasting his back and shoulders, splashes, body jolted (shoulders up), eyes wide, plain O mouth, shock lines; x-ray lung lens swelling; skin dial needle toward cold + knob on blue (rewatch). No text. On "cold" an extra shiver; on "shower" a bigger splash',
      draw(lt, d, t) {
        hookScene(t, { splash: 1 + 0.6 * blip(lt, sw, 0.5) });
        if (lt > co) K.csSplash(360, 614, 1.3, t + 0.2, { a: blip(lt, sw, 0.6), dir: -1, seed: 5 });
      } });
    cue(0.02, 'bubbles', { dur: 1.6, gain: 0.25 }); cue(0.05, 'boing', { gain: 0.25 }); cue(co, 'tock', { gain: 0.3 }); cue(sw, 'bubbles', { dur: 0.6, gain: 0.3 });
  }

  // ── 2 · "That gasp you can't stop:" (close-up of the gasp) ──
  {
    const st = at('that', 1), ga = Wx('gasp', 1) - st, sp = Wx('stop:', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 480], zoom: 0.02, note: 'close-up of his face + shoulders under the icy blast (on screen at the cut), mouth O; on "gasp" shoulders snap up hard + air chevrons rush into the lung lens (right) and it balloons; on "stop" a second jolt + shiver',
      draw(lt, d, t) {
        const kick = Math.max(blip(lt, ga, 0.35), blip(lt, sp, 0.35));
        zoomed(500, 540, 540, 440, 1.3, () => hookScene(t, { jolt: 0.7 + 0.3 * kick, lens: false, dial: false, knob: false, shock: 0 }));
        K.csLungLens(880, 760, 110, { breath: lt > ga ? 0.5 + 0.5 * eo(seg(lt, ga, ga + 0.3)) : 0.3, air: lt > ga ? 1 : 0.3, t, sc: pop(lt, 0.03, 0.2) });
      } });
    cue(st, 'whoosh'); cue(st + ga, 'gulp', { gain: 0.45 }); cue(st + sp, 'boing', { gain: 0.3 });
  }

  // ── 3 · GUESS "who pulls the trigger, your lungs or your skin?" (wide shower, pills) ──
  {
    const st = at('who', 1), tr = Wx('trigger,', 1) - st, lu = Wx('lungs', 1) - st, sk = Wx('skin?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: wide shower scene (on screen at the cut); yellow "?" pops over his chest on "trigger"; A LUNGS + ring on the lung lens on "lungs"; B SKIN + ring on his shoulder skin and the wall skin dial on "skin"',
      draw(lt, d, t) {
        WIDE(() => hookScene(t, { face: { eyes: 'wide', mouth: 'o', brow: 0.8 }, shock: 0 }));
        const q = pop(lt, tr - 0.03, 0.3) * (1 - seg(lt, lu - 0.1, lu + 0.1));
        if (q > 0) bigText('?', 540, 860, 150, C.yellow, 0, q);
        const [lx, ly] = wpt(LENS[0], LENS[1]); K.hiRing(lx, ly, LENS[2] * 0.8 + 34, LENS[2] * 0.8 + 34, blip(lt, lu, 0.7));
        const [dx, dy] = wpt(DIAL[0], DIAL[1]); K.hiRing(dx, dy, DIAL[2] * 0.8 + 30, DIAL[2] * 0.8 + 30, blip(lt, sk, 0.7));
        const [sx, sy] = wpt(380, 625); K.hiRing(sx, sy, 80, 50, blip(lt, sk + 0.1, 0.7));
        scr(() => pills({ a: pop(lt, lu - 0.03, 0.25), b: pop(lt, sk - 0.03, 0.25), ha: blip(lt, lu + 0.1, 0.4), hb: blip(lt, sk + 0.1, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + tr, 'pop', { gain: 0.3 }); cue(st + lu, 'pop', { gain: 0.45 }); cue(st + sk, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Icy water hits, and your skin temperature drops fast." (skin macro + dial) ──
  {
    const st = at('icy', 2), ic = Wx('icy', 2) - st, hi = Wx('hits,', 2) - st, sk = Wx('skin', 2) - st, te = Wx('temperature', 2) - st, dr = Wx('drops', 2) - st, fa = Wx('fast.', 2) - st;
    const TOP = 760, ex = (x) => { const s = (x + 300) / 1680; return [x, TOP + 90 - 360 * s * (1 - s) + 16]; };
    const HITS = [300, 450, 600, 760].map(ex), SRC = [[-80, 140], [0, 60], [90, -10], [190, -70]];
    const DL = [820, 320, 140];
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.05, note: 'macro of the skin on his shoulder/back (on screen at the cut), icy streams already falling; on "icy" the streams thicken, on "hits" splashes burst; SKIN tag + pale ice-blue cold patches spread out from the hits from "skin"; skin dial top right: ring + SKIN TEMP pill on "temperature", needle swings from warm to cold on "drops", ice-blue down arrow on "fast"',
      draw(lt, d, t) {
        K.csTiles();
        K.csSkinMacro(TOP, t, { chill: eio(seg(lt, sk, fa + 0.3)), hits: HITS });
        K.csStreams(SRC, HITS, t, { w: 24 + 8 * eo(seg(lt, ic, ic + 0.3)) });
        HITS.forEach(([x, y], i) => K.csSplash(x, y, 1.1, t + i * 0.3, { a: 0.6 + 0.4 * seg(lt, hi - 0.05, hi + 0.1), dir: 0, seed: i }));
        const lvl = lt < dr ? 0.78 : lerp(0.78, 0.08, eob(seg(lt, dr, dr + 0.45)));
        K.csSkinDial(DL[0], DL[1], DL[2], { level: lvl, sc: pop(lt, 0.03, 0.25) });
        K.hiRing(DL[0], DL[1], DL[2] + 40, DL[2] + 40, blip(lt, te, 0.7));
        K.tag('SKIN', 230, 1060, 330, 930, 48, pop(lt, sk - 0.03, 0.3));
        K.pill('SKIN TEMP', DL[0], DL[1] + DL[2] + 70, 36, C.ink, C.white, pop(lt, te - 0.03, 0.3));
        K.flowArrow(DL[0] - DL[2] - 70, DL[1] + 10, 170, Math.PI / 2, pop(lt, fa - 0.03, 0.25), '#A9DDF5', 26, '#3F8DBF');
      } });
    cue(st, 'whoosh'); cue(st + ic, 'bubbles', { dur: 1.2, gain: 0.3 }); cue(st + hi, 'plop', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.35 }); cue(st + dr, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + fa, 'zip', { gain: 0.3 });
  }

  // ── 5 · "You gasp, one huge breath, before you decide to." (giant lung lens + the slow "decide" bar) ──
  {
    const st = at('you', 3), ga = Wx('gasp,', 3) - st, on = Wx('one', 3) - st, hu = Wx('huge', 3) - st, br = Wx('breath,', 3) - st, be = Wx('before', 3) - st, de = Wx('decide', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.04, note: 'x-ray film, giant lung lens (on screen at the cut); on "gasp" air chevrons rush down the windpipe and the lungs balloon; REFLEX pill on "one"; bigger on "huge breath"; on "before" a small brain + loading bar pop in at the top, the bar only crawls (the gasp came first); ring on the bar on "decide"',
      draw(lt, d, t) {
        K.xray(t);
        const b = lt < ga ? 0 : 0.6 * eob(seg(lt, ga, ga + 0.35)) + 0.4 * eo(seg(lt, hu, br + 0.3));
        K.csLungLens(540, 700, 300, { breath: b, air: lt > ga && lt < br + 0.4 ? 1 : 0, t, sc: pop(lt, 0.02, 0.2) });
        const bs = pop(lt, be - 0.03, 0.3);
        if (bs > 0) { ctx.save(); ctx.translate(330, 215); ctx.scale(bs, bs); K.brain(0, 0, 0.3, { t }); ctx.restore(); }
        K.jsLoadBar(690, 215, 360, lerp(0.05, 0.3, seg(lt, be, d)), { t, sc: pop(lt, be + 0.05, 0.3) });
        K.hiRing(690, 215, 220, 60, blip(lt, de, 0.6));
        K.pill('REFLEX', 540, 1090, 46, C.yellow, C.ink, pop(lt, on - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + ga, 'gulp', { gain: 0.5 }); cue(st + on, 'pop', { gain: 0.35 }); cue(st + hu, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + be, 'pop', { gain: 0.35 }); cue(st + de, 'tock', { gain: 0.3 });
  }

  // ── 6 · RELATABLE "Then you're panting like you sprinted up the stairs." ──
  {
    const st = at('then', 4), pa = Wx('panting', 4) - st, spr = Wx('sprinted', 4) - st, sta = Wx('stairs.', 4) - st;
    const PX = 470, PY = 920, PSS = 1.15, BUB = [790, 250, 430, 300];
    add({ id: 'S06', at: st, cam: [540, 650], zoom: 0.05, note: 'the hero under the shower (on screen at the cut), arms hugged against the cold, chest heaving, breath puffs in a fast rhythm from "panting"; thought bubble top right pops on "sprinted": a runner bounding up a staircase; the handrail glows on "stairs"',
      draw(lt, d, t) {
        K.csTiles();
        ctx.fillStyle = '#6E98B1'; ctx.beginPath(); ctx.moveTo(850, -300); ctx.lineTo(W + 300, -300); ctx.lineTo(W + 300, H + 300); ctx.lineTo(850, H + 300); ctx.closePath(); ctx.fill();
        line([[850, -300], [850, H + 300]], '#A3C5D8', 10);
        const sh = K.csShowerHead(170, 330, 0.8, -0.6);
        K.csStreams([-1, -0.3, 0.4, 1].map((u) => sh.src(u)), [[230, 1042], [300, 640], [340, 620], [380, 610]], t, { w: 18 });
        const ph = lt > pa ? Math.abs(Math.sin((lt - pa) * 9.5)) : 0.3 * Math.abs(Math.sin(lt * 5));
        K.csHero({ x: PX, y: PY, s: PSS, t, shiver: 0.4, jolt: 0.25 + 0.5 * ph, face: { eyes: 'n', mouth: 'o', brow: 0.7 } });
        K.csSplash(330, 640, 0.9, t, { dir: -1 });
        K.csGlass(1050, t);
        const mouth = [PX, PY - 268 * PSS];
        if (lt > pa) for (let k = 0; k < 3; k++) { const u = ((lt - pa) * 3.0 + k / 3) % 1; if ((lt - pa) * 3.0 + k / 3 >= 1 || k === 0) K.csPuff(mouth[0] - 40, mouth[1], u, -1, 1.1); }
        const bs = pop(lt, spr - 0.05, 0.3);
        if (bs > 0) {
          K.bubble(BUB[0], BUB[1], BUB[2], BUB[3], 610, 420, bs);
          ctx.save(); ctx.translate(BUB[0], BUB[1]); ctx.scale(bs, bs); ctx.beginPath(); ctx.roundRect(-BUB[2] / 2 + 20, -BUB[3] / 2 + 20, BUB[2] - 40, BUB[3] - 40, 44); ctx.clip();
          ctx.scale(-0.42, 0.42); const st2 = K.smStairs(-380, -40, 130, 70, 6, 400, { railH: 190, hi: blip(lt, sta, 0.7) });
          const u = (lt - spr) * 2.2, i = Math.min(5, Math.floor(u)), [sx, sy] = st2.step(i);
          ctx.restore();
          ctx.save(); ctx.translate(BUB[0], BUB[1]); ctx.scale(bs, bs);
          K.athleteIcon(-sx * 0.42, sy * 0.42 - 54 - 18 * Math.abs(Math.sin(u * Math.PI)), 0.42);
          ctx.restore();
        }
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 5; k++) cue(st + pa + k * 0.33, 'pop', { gain: 0.12 }); cue(st + spr, 'pop', { gain: 0.4 }); cue(st + sta, 'boing', { gain: 0.3 });
  }

  // ── 7 · RE-HOOK "But here's the weird part: your heart joins in." (zoom into the chest: giant heart lens) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, he = Wx('heart', 5) - st, jo = Wx('joins', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 680], zoom: 0.06, note: 'RE-HOOK, new place: hard zoom into his chest, a giant x-ray heart lens grows in (on screen at the cut), heart beating calmly; burst on "weird"; big thump on "heart"; from "joins" it pounds fast with shock strokes',
      draw(lt, d, t) {
        K.xray(t);
        const r1 = 1.1, r2 = 2.8, ph = lt < jo ? lt * r1 : jo * r1 + (lt - jo) * r2;
        K.jsHeartLens(540, 680, 320, { t: ph, rate: 1, kick: blip(lt, he, 0.35), shock: lt > jo ? 1 : 0, sc: lerp(0.55, 1, eo(seg(lt, 0, 0.3))) });
        K.burst(880, 330, 1.2, blip(lt, we, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.35 }); cue(st + he, 'thud', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + jo + k * 0.36, 'thud', { gain: 0.3 });
  }

  // ── 8 · "Your heart rate and blood pressure can spike." (heartbeat trace + pressure dial) ──
  {
    const st = at('your', 6), ra = Wx('rate', 6) - st, pr = Wx('pressure', 6) - st, sp = Wx('spike.', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 640], zoom: 0.04, note: 'monitor card with a red heartbeat trace + small heart (on screen at the cut) and a pressure dial below; HEART RATE pill + faster trace on "rate"; BLOOD PRESSURE pill + needle climbs on "pressure"; on "spike" the trace races, the needle jumps into the red, burst; Cleveland Clinic source pill',
      draw(lt, d, t) {
        plain();
        const ph = lt < ra ? lt : lt < sp ? ra + (lt - ra) * 2 : ra + (sp - ra) * 2 + (lt - sp) * 3.2;
        const ca = pop(lt, 0.02, 0.2);
        ctx.save(); ctx.translate(540, 420); ctx.scale(ca, ca); ctx.translate(-540, -420);
        ctx.beginPath(); ctx.roundRect(110, 280, 860, 280, 36); ctx.fillStyle = C.ink; ctx.fill();
        ctx.beginPath(); ctx.roundRect(124, 294, 832, 252, 26); ctx.fillStyle = C.white; ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.roundRect(124, 294, 832, 252, 26); ctx.clip();
        K.ecg(630, 440, 600, ph * 1.3, 0.15, C.red);
        ctx.restore();
        K.heart(210, 420, 0.42, Math.pow(Math.abs(Math.sin(ph * Math.PI * 1.3)), 6));
        ctx.restore();
        const lv = lt < pr ? 0.3 : lt < sp ? lerp(0.3, 0.62, eo(seg(lt, pr, pr + 0.4))) : lerp(0.62, 0.92, eob(seg(lt, sp, sp + 0.3)));
        K.hfGauge(540, 880, 0.9, { level: lv, t, sc: pop(lt, 0.05, 0.25) });
        K.burst(760, 720, 1.1, blip(lt, sp, 0.5));
        K.pill('Cleveland Clinic', 540, 110, 34, C.white, C.ink, pop(lt, 0.1, 0.3));
        K.pill('HEART RATE', 540, 215, 44, C.ink, C.white, pop(lt, ra - 0.03, 0.3));
        K.pill('BLOOD PRESSURE', 540, 650, 44, C.ink, C.white, pop(lt, pr - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + ra, 'pop', { gain: 0.4 }); cue(st + pr, 'pop', { gain: 0.4 }); cue(st + sp, 'slam', { gain: 0.4 });
  }

  // ── 9-10 · "In open water, / this cold shock lasts about ninety seconds." (cold lake + 90 SEC clock) ──
  {
    const WAT = 860, LX = 330, s9 = at('in', 7), s10 = at('this', 7);
    const op = Wx('open', 7), sh = Wx('shock', 7), ab = Wx('about', 7), ni = Wx('ninety', 7);
    const lake = (t, d10) => {
      K.csLake(WAT, t);
      K.csHero({ x: LX, y: 1000, s: 1, t, shiver: 1, jolt: 0.6 + 0.4 * blip(t, sh, 0.4), face: { eyes: 'wide', mouth: 'o', brow: 0.9 }, drips: 0.6 });
      K.csLakeFront(WAT, LX, t, 1);
      K.pill('OPEN WATER', 330, 330, 44, C.ink, C.white, pop(t, op - 0.03, 0.3));
    };
    add({ id: 'S09', at: s9, cam: [400, 640], zoom: 0.05, note: 'new place: a cold lake, the hero chest-deep in front of the far-shore pines (on screen at the cut), shivering, mouth O, ripples round him; OPEN WATER pill on "open"',
      draw(lt, d, t) { lake(t); } });
    add({ id: 'S10', at: s10, cam: [700, 560], zoom: 0.06, note: 'same lake, push toward the clock side (on screen at the cut); COLD SHOCK pill + jolt on "shock"; ABOUT pill on "about"; the 90 SEC clock pops on "ninety" and starts draining; OPEN WATER stays',
      draw(lt, d, t) {
        lake(t);
        K.pill('COLD SHOCK', 790, 330, 44, C.yellow, C.ink, pop(t, sh - 0.03, 0.3));
        K.countdown(790, 580, 0.5, 1 - 0.15 * seg(t, ni, ni + 1.1), '90', pop(t, ni - 0.03, 0.3), 'SEC', 150);
        K.pill('ABOUT', 790, 800, 40, C.white, C.ink, pop(t, ab - 0.03, 0.3));
      } });
    cue(s9, 'whoosh'); cue(op, 'plop', { gain: 0.35 }); cue(s10, 'whoosh'); cue(sh, 'boing', { gain: 0.35 }); cue(ab, 'pop', { gain: 0.3 }); cue(ni, 'tock', { gain: 0.45 });
  }

  // ── 10 · ANSWER "Your skin. The sudden chill fires a reflex gasp." (x-ray hero in the shower, the reflex path) ──
  const sk8 = Wx('skin.', 8), cm0 = sk8 + 0.4, cm1 = cm0 + 1.5;
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  const follow = (tt, t) => K.followPill(CMT[0], CMT[1], tt > cm1 ? pop(tt, cm1, 0.3) : 0, t, 46);
  {
    const st = at('your', 8), sk = sk8 - st, ch = Wx('chill', 8) - st, fi = Wx('fires', 8) - st, re = Wx('reflex', 8) - st, ga = Wx('gasp.', 8) - st;
    const lp = (px, py) => [HX + px * HS, HY + py * HS];
    const NP = [lp(-140, -214), lp(-80, -238), lp(-24, -226), lp(-24, -150), lp(-60, -90)];
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.03, note: 'ANSWER (72%): wide shower, the hero\'s body now x-ray (head normal), icy streams still hitting his shoulder, pills on screen at the cut; on "Skin" B SKIN gets the check, A dims with a grey X, ring on the wall skin dial; yellow cold sensors flash along his shoulder skin on "chill"; on "fires" a signal runs from the shoulder skin along a nerve to the lungs; REFLEX pill on "reflex"; lungs balloon + mouth O on "gasp"; COMMENT A OR B (never voiced) 1.5 s, then + FOLLOW',
      draw(lt, d, t) {
        const g = lt > ga;
        WIDE(() => {
          hookScene(t, { xray: true, face: g ? GASP : { eyes: 'n', mouth: 'flat', brow: 0.6 }, jolt: g ? 0.9 : 0.3, shiver: 0.4, sensors: lt > ch ? 1 : 0.35 * pop(lt, ch - 0.3, 0.2), breath: g ? eob(seg(lt, ga, ga + 0.35)) : 0, lens: false, shock: 0, splash: 0.8 });
          K.hiRing(DIAL[0], DIAL[1], DIAL[2] + 34, DIAL[2] + 34, blip(lt, sk, 0.8));
          if (lt > fi - 0.05) K.nerve(NP, lt < ga + 0.1 ? seg(lt, fi, ga) : -1, eo(seg(lt, fi - 0.05, fi + 0.25)));
          K.pill('REFLEX', 760, 760, 46, C.yellow, C.ink, pop(lt, re - 0.03, 0.3));
        });
        const r = eo(seg(lt, sk, sk + 0.25));
        scr(() => { pills({ check: pop(lt, sk, 0.3), hb: blip(lt, sk, 0.4), dimA: r, xA: r }); cmPill(st + lt); follow(st + lt, t); });
      } });
    cue(st, 'whoosh'); cue(sk8, 'slam', { gain: 0.45 }); cue(cm0, 'pop', { gain: 0.3 }); cue(st + ch, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + fi, 'zip', { gain: 0.35 }); cue(st + re, 'pop', { gain: 0.35 }); cue(st + ga, 'gulp', { gain: 0.5 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 11 · "Heart condition? Cleveland Clinic says think twice." (calm heart card) ──
  {
    const st = at('heart', 9), co = Wx('condition?', 9) - st, cl = Wx('cleveland', 9) - st, th = Wx('think', 9) - st, tw = Wx('twice.', 9) - st;
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.04, note: 'calm: a big heart on a white disc beating slowly (on screen at the cut); HEART CONDITION? pill on "condition"; Cleveland Clinic source pill on "Cleveland"; pause badge on "think"; THINK TWICE pill on "twice"; + FOLLOW stays',
      draw(lt, d, t) {
        plain();
        const sc = pop(lt, 0.02, 0.2);
        circle(540, 600, 266 * sc, C.ink); circle(540, 600, 250 * sc, C.white);
        K.heart(540, 610, 1.5 * sc, Math.pow(Math.abs(Math.sin(t * Math.PI * 1.1)), 6));
        K.pill('HEART CONDITION?', 540, 280, 50, C.ink, C.white, pop(lt, co - 0.03, 0.3));
        K.pauseIcon(890, 830, 0.5, pop(lt, th - 0.03, 0.3));
        K.pill('Cleveland Clinic', 540, 940, 40, C.white, C.ink, pop(lt, cl - 0.03, 0.3));
        K.pill('THINK TWICE', 540, 1065, 56, C.yellow, C.ink, pop(lt, tw - 0.03, 0.3));
        scr(() => K.followPill(CMT[0], CMT[1], 1, t, 46));
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.4 }); cue(st + cl, 'pop', { gain: 0.35 }); cue(st + th, 'tock', { gain: 0.3 }); cue(st + tw, 'thud', { gain: 0.4 });
  }

  // ── question (screen coords, silent, last 3 s) ──
  const question = (t) => K.pill('HOT OR COLD?', 540, 1110, 56, C.yellow, C.ink, pop(t, Q0, 0.3));
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);

  // ── 12 · TEASE "Next Body File: down the wrong pipe. A tiny flap" (x-ray throat lens) ──
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, dn = Wx('down', 10) - st, wr = Wx('wrong', 10) - st, pi = Wx('pipe.', 10) - st, fl = Wx('flap', 10) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.04, note: 'tease (cut on "Next"): big x-ray throat lens, windpipe in front, food pipe behind, the flap pointing up (on screen at the cut); NEXT pill at lt 0.05, BODY FILES on "Body"; a water drop slides down the throat from "down" and stops above the open windpipe; the windpipe glows red on "wrong"; ring round the flap on "flap"; silent HOT OR COLD? from T-3 s',
      draw(lt, d, t) {
        plain('#EDE6D8');
        const u = lt < dn ? -1 : 0.5 * eio(seg(lt, dn, pi + 0.1));
        K.csFlapLens(540, 640, 330, { flap: 0.12 * Math.sin(Math.max(0, lt - fl) * 14) * (lt > fl ? 1 : 0), drop: u, wrong: lt > wr - 0.03 ? 1 : 0, hi: blip(lt, fl, 0.8), t, sc: pop(lt, 0.02, 0.2) });
        K.tag('WINDPIPE', 200, 1000, 392, 860, 36, pop(lt, wr - 0.03, 0.3));
        K.tag('FLAP', 200, 330, 362, 470, 44, pop(lt, fl - 0.03, 0.3));
        scr(() => { K.pill('NEXT', 175, 130, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25)); badge(730, 130, pop(lt, bo), 40); question(t); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + dn, 'slide', { dur: 0.7, gain: 0.25 }); cue(st + wr, 'alarm', { dur: 0.5, gain: 0.2 }); cue(st + fl, 'pop', { gain: 0.35 }); cue(Q0, 'pop', { gain: 0.25 });
  }

  // ── 13 · LOOP "flips shut." → the frame-1 gasp + end card ──
  {
    const st = at('flips', 10), fp = Wx('flips', 10) - st, sh = Wx('shut.', 10) - st, Z = 0;
    add({ id: 'S13', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 icy blast + gasp (scene clock t - T_LAST, no push, punch cancelled) = frame 1; end card: BODY FILES + FOLLOW (top left), the throat-flap badge (flap flips shut on "flips", the drop slides into the food pipe on "shut") + NEXT (right); silent HOT OR COLD? (bottom) to the end',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => {
          badge(300, 110, pop(lt, 0.08, 0.3), 34);
          K.followPill(300, 192, pop(lt, 0.2), t, 36);
          K.csFlapLens(885, 260, 105, { flap: eob(seg(lt, fp, fp + 0.3)), drop: lt < sh ? 0.5 : lerp(0.5, 1, seg(lt, sh, sh + 0.6)), t, sc: pop(lt, 0.03, 0.3) });
          K.pill('NEXT', 885, 425, 38, C.yellow, C.ink, pop(lt, 0.15, 0.3));
          question(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + fp, 'tock', { gain: 0.4 }); cue(st + sh, 'plop', { gain: 0.35 }); cue(st + 0.1, 'bubbles', { dur: 1.4, gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
