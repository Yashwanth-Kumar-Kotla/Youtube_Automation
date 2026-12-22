// WHAT HAPPENS WHEN FOOD GOES DOWN THE WRONG PIPE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero at the kitchen table, the sip has just gone wrong: body jerked forward into a
// cough, eyes squeezed and watering, plain open mouth (no teeth), a fan of clear water drops spraying out to the left, the glass
// pulled away in his hand; shock lines; an x-ray SIDE-VIEW neck lens (right) shows the flap half-open and a drop slipping into the
// FRONT pipe (rewatch detail: the answer is in frame 1). No text in the first 1.5 s. The loop shot draws the same scene on
// t - T_LAST (punch cancelled, zoom 0), so the last frame = frame 0 apart from the end-card badges and the caption.
// The front/back answer stays hidden until line 8: lines 2-7 use a FRONT-VIEW schematic (pipes side by side).
// Cuts sit on caption-chunk starts (word start - 0.05). Whisper glitch: "Two" (line 1) had zero length at 2.48; fixed by hand in
// data/words.json to 2.30-2.46 from the waveform. No first-aid imagery anywhere. TEST 14 control: no end question, no COMMENT pill.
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
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── the kitchen-table scene (world coords) ──
  const HX = 540, HY = 900, HS = 1.25, TABLE = 1000;
  const SIP = { e: [214, -40], h: [58, -262] };                 // glass at the lips
  const AWAY = { e: [236, -10], h: [196, -40] };                // glass pulled down and away (coughing)
  const CK = [-0.3, 0.95, 1.75], CKS = [1.15, 0.75, 0.55];      // cough times on the hook clock + spray sizes
  const LENS = [875, 560, 118];
  const jerkAt = (tl) => CK.reduce((a, c) => a + (tl >= c ? Math.exp(-(tl - c) * 5) * (tl < c + 0.06 ? (tl - c) / 0.06 : 1) : 0), 0);
  const glassAt = (rot, fill, k = 0) => (x, y) => K.glass(x + lerp(6, 10, k), y + lerp(-40, 50, k), 0.62, fill, 0, rot);   // k 1 = sip: glass below the eyes
  const kitchen = (t) => K.srKitchen(t);
  const tableFront = () => { K.srTable(TABLE); K.mealPlate(250, 1062, 0.55); };
  // the hook scene on its own clock tl (0 = frame 1). tl < -0.3: sipping while still flinching; then the sip goes wrong
  const hookScene = (tl, { lens = true } = {}) => {
    kitchen(tl);
    if (lens) K.jsTail(LENS[0], LENS[1], LENS[2], 600, 628);   // tail behind the hero: its tip tucks in at his neck
    const sipping = tl < CK[0], j = Math.min(1.2, jerkAt(tl));
    const away = sipping ? 0 : eo(seg(tl, CK[0], CK[0] + 0.14)), pose = K.armPose(SIP, AWAY, away);
    ctx.save(); ctx.translate(HX, HY + 120); ctx.scale(1 + 0.035 * j, 1 + 0.035 * j); ctx.translate(-HX, -HY - 120 + 16 * j);
    K.man({ x: HX, y: HY, s: HS, arm: pose, holding: glassAt(sipping ? -0.55 : lerp(-0.55, 0.35, seg(tl, CK[0], CK[0] + 0.15)), 0.5, 1 - away),
      eyes: 'squeeze', mouth: sipping ? 'flat' : 'o', brow: sipping ? 0.3 : 0.7, sad: sipping ? 0.6 : 0, cry: sipping ? 0 : 0.12, ct: tl });
    ctx.restore();
    const mx = HX, my = HY - 270 * HS * (1 + 0.035 * j) + 16 * j + 4;
    CK.forEach((c, k) => K.wpSpray(mx - 30, my, CKS[k], (tl - c) / 0.8, -1, { seed: k * 5 }));
    if (!sipping) K.shockLines(HX, HY - 350 * HS, 205, clamp(j));
    tableFront();
    if (lens) {
      const u = (tl + 1.5) / 2.6;
      K.wpSideNeck(LENS[0], LENS[1], LENS[2], { flap: 0.45 + 0.06 * Math.sin(tl * 9), drop: u <= 1 ? u : -1, wrong: tl > 1.6 ? 1 : 0, t: tl });
    }
  };
  const HOOK_CAM = [540, 620];

  // ── guess pills (screen coords) ──
  const PSZ = 44, PA = [540, 150], PB = [540, 275];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0, sc = 1 } = {}) => {
    K.abPill('A', 'AIR PIPE', PA[0], PA[1], PSZ, { sc: a * sc, hi: ha, check });
    K.abPill('B', 'FOOD PIPE', PB[0], PB[1], PSZ, { sc: b * sc, hi: hb, dim: dimB });
  };

  // ── 1 · HOOK "What happens when a sip goes wrong?" (frame 1 = the cough spray) ──
  {
    const si = Wx('sip', 0), wr = Wx('wrong?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt instant: kitchen table, the sip went wrong: body jerked forward, eyes squeezed + watering, plain open O mouth, water drops spraying out left, glass pulled away; shock lines; x-ray side-view neck lens (right): flap half-open, a drop slipping into the FRONT pipe (rewatch). Two more coughs at 0.95 / 1.75 s; the air pipe in the lens turns red at 1.6 s ("wrong"). No text.',
      draw(lt, d, t) { hookScene(t); } });
    cue(0.02, 'bubbles', { dur: 0.5, gain: 0.3 }); cue(0.03, 'thud', { gain: 0.35 }); cue(CK[1], 'thud', { gain: 0.3 }); cue(CK[1] + 0.02, 'bubbles', { dur: 0.4, gain: 0.2 });
    cue(si, 'plop', { gain: 0.25 }); cue(wr, 'alarm', { dur: 0.4, gain: 0.18 }); cue(CK[2], 'thud', { gain: 0.25 });
  }

  // ── 2 · "Two pipes share your throat." (zoom into the neck: front-view x-ray, two plain pipes) ──
  const GX = [540, 730, 320];
  {
    const st = at('two', 1), pi = Wx('pipes', 1) - st, th = Wx('throat.', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.05, note: 'zoom into his neck: x-ray film, big FRONT-VIEW throat lens (on screen at the cut, grows in): the throat funnel splits into two plain identical pipes (no clue which is in front); both pipes glow on "pipes"; ring round the shared funnel on "throat"',
      draw(lt, d, t) {
        K.xray(t);
        K.wpFrontThroat(GX[0], GX[1], GX[2], { neutral: true, hiA: blip(lt, pi, 0.7), hiB: blip(lt, pi, 0.7), t, sc: lerp(0.6, 1, eo(seg(lt, 0, 0.3))) });
        K.hiRing(GX[0], GX[1] - 190 * GX[2] / 300, 130, 150, blip(lt, th, 0.7));
      } });
    cue(st, 'whoosh'); cue(st + pi, 'pop', { gain: 0.35 }); cue(st + th, 'tock', { gain: 0.3 });
  }

  // ── 3 · GUESS "Which one's in front: air or food?" ──
  {
    const st = at('which', 1), fr = Wx('front:', 1) - st, ai = Wx('air', 1) - st, fo = Wx('food?', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 730], zoom: 0.04, note: 'guess: same front-view lens, plain pipes side by side (answer hidden); yellow "?" pops between the pipes on "front"; A AIR PIPE pill on "air", B FOOD PIPE pill on "food" (top, screen coords)',
      draw(lt, d, t) {
        K.xray(t);
        K.wpFrontThroat(GX[0], GX[1], GX[2], { neutral: true, q: pop(lt, fr - 0.03, 0.3), t });
        scr(() => pills({ a: pop(lt, ai - 0.03, 0.25), b: pop(lt, fo - 0.03, 0.25), ha: blip(lt, ai + 0.1, 0.4), hb: blip(lt, fo + 0.1, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + fr, 'boing', { gain: 0.3 }); cue(st + ai, 'pop', { gain: 0.45 }); cue(st + fo, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Every time you swallow," (calm sip + gulp) ──
  {
    const st = at('every', 2), sw = Wx('swallow,', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 600], zoom: 0.05, note: 'kitchen table, the hero calmly sipping water (on screen at the cut); on "swallow" the glass comes down, eyes close, GULP + a ripple on his throat',
      draw(lt, d, t) {
        kitchen(t);
        const g = eio(seg(lt, sw - 0.1, sw + 0.25));
        K.man({ x: HX, y: HY, s: HS, arm: K.armPose(SIP, AWAY, g), holding: glassAt(lerp(-0.45, 0.1, g), lerp(0.75, 0.6, g), 1 - g), eyes: lt > sw ? 'closed' : 'n', mouth: lt > sw ? 'flat' : 'smile', brow: 0.2 });
        tableFront();
        const b = blip(lt, sw, 0.45);
        if (b > 0) { ctx.save(); ctx.globalAlpha = b; ctx.lineCap = 'round'; for (const sd of [-1, 1]) line([[HX + sd * 52, 612], [HX + sd * 66, 640]], C.ink, 9); ctx.restore(); }
        bigText('GULP!', 790, 440, 96, C.yellow, -0.12, pop(lt, sw, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + sw, 'gulp', { gain: 0.55 });
  }

  // ── 5 · "your breathing pauses for a second or so." (breathing wave goes flat) ──
  {
    const st = at('your', 2), br = Wx('breathing', 2) - st, pa = Wx('pauses', 2), se = Wx('second', 2) - st, so = Wx('so.', 2);
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.04, note: 'breathing card (on screen at the cut): lungs icon + blue breathing wave; ring on "breathing"; the wave goes flat from "pauses" (yellow band) with a pause badge; ring round the flat stretch on "second"; breathing resumes on "so" (flat ~1.2 s, source: 1.0-1.5 s); the hero below mid-swallow, eyes closed',
      draw(lt, d, t) {
        plain();
        K.wpBreathCard(540, 520, 920, 400, { t, p0: pa, p1: so, sc: pop(lt, 0.02, 0.2) });
        K.hiRing(540, 520, 500, 236, blip(lt, br, 0.6));
        K.pauseIcon(900, 300, 0.5, lt > pa - st - 0.03 && t < so + 0.3 ? pop(lt, pa - st - 0.03, 0.3) * (1 - seg(t, so, so + 0.3)) : 0);
        K.hiRing(700, 520, 150, 150, blip(lt, se, 0.7));
        K.heroHead(540, 930, 0.85, { eyes: t > pa && t < so ? 'closed' : 'n', mouth: 'flat', brow: 0.2 });
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.3 }); cue(pa, 'tock', { gain: 0.45 }); cue(st + se, 'tock', { gain: 0.3 }); cue(so, 'slide', { dur: 0.4, gain: 0.25 });
  }

  // ── 6-7 · "A tiny flap, your epiglottis, / flips shut over your voice box." (front-view lens, the flap) ──
  const FL = [560, 650, 400];
  const flapPt = (k = FL[2] / 300) => [FL[0] + (-136 + 30) * k, FL[1] + (-48 - 60) * k];
  {
    const st = at('a', 3), ti = Wx('tiny', 3) - st, fl = Wx('flap,', 3) - st, ep = Wx('epiglottis,', 3) - st;
    add({ id: 'S06', at: st, cam: [420, 560], zoom: 0.06, note: 'front-view x-ray throat lens (on screen at the cut), air pipe with cyan rings on the left, food pipe right; the leaf-shaped flap stands up at the top of the air pipe, wobbling; ring round it on "flap"; EPIGLOTTIS tag on "epiglottis"',
      draw(lt, d, t) {
        K.xray(t);
        K.wpFrontThroat(FL[0], FL[1], FL[2], { flap: 0.04 + 0.04 * Math.sin(t * 7), hiFlap: blip(lt, fl, 0.8), t, sc: pop(lt, 0.02, 0.2) });
        const [fx, fy] = flapPt();
        K.tag('EPIGLOTTIS', 330, 180, fx - 10, fy - 70, 52, pop(lt, ep - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + ti, 'pop', { gain: 0.2 }); cue(st + fl, 'pop', { gain: 0.4 }); cue(st + ep, 'pop', { gain: 0.4 });
  }
  {
    const st = at('flips', 3), fp = Wx('flips', 3) - st, sh = Wx('shut', 3) - st, vo = Wx('voice', 3) - st;
    add({ id: 'S07', at: st, cam: [540, 640], zoom: 0.05, note: 'same lens: a food lump comes down the throat (on screen at the cut); the flap flips shut over the air pipe from "flips", lands on "shut"; the lump slides past into the food pipe; ring + VOICE BOX tag on the air pipe top on "voice box"',
      draw(lt, d, t) {
        K.xray(t);
        K.wpFrontThroat(FL[0], FL[1], FL[2], { flap: eob(seg(lt, fp + 0.1, sh + 0.05)), bolus: lerp(0.05, 1, seg(lt, 0, d - 0.1)), hiBox: blip(lt, vo, 0.9), t });
        const k = FL[2] / 300;
        K.tag('VOICE BOX', 330, 1090, FL[0] - 86 * k, FL[1] + 10 * k, 52, pop(lt, vo - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + fp, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + sh, 'thud', { gain: 0.45 }); cue(st + vo, 'pop', { gain: 0.4 }); cue(st + 1.2, 'gulp', { gain: 0.35 });
  }

  // ── 8 · RELATABLE "Ever laughed mid-drink?" (the friend's joke) ──
  const FR = [805, 960, 0.9], HR = [360, 950, 0.95];
  {
    const st = at('ever', 4), la = Wx('laughed', 4) - st, mi = Wx('mid-drink?', 4) - st;
    add({ id: 'S08', at: st, cam: [560, 640], zoom: 0.05, note: 'kitchen table wide: the friend (green tee, right) mid-joke with a squiggle joke bubble, the hero (left) already grinning (on screen at the cut); he cracks up on "laughed" (shaking, eyes squeezed, HA!); on "mid-drink" the glass goes up to his lips mid-laugh and water splashes at the rim',
      draw(lt, d, t) {
        kitchen(t);
        const laugh = lt > la, shake = laugh ? Math.sin(t * 40) * 5 : 0, up = eio(seg(lt, mi - 0.25, mi + 0.05));
        K.wpMan({ x: FR[0], y: FR[1], s: FR[2], hairCol: '#8A5A3A', eyes: 'n', mouth: 'o', brow: 0.6, arm: { e: [230, -30], h: [150, -150 + Math.sin(t * 6) * 12] } });
        K.man({ x: HR[0] + shake, y: HR[1], s: HR[2], arm: K.armPose(AWAY, SIP, up), holding: glassAt(lerp(0.1, -0.5, up), 0.7, up), eyes: laugh ? 'squeeze' : 'n', mouth: laugh ? 'o' : 'smile', brow: laugh ? 0.8 : 0.3 });
        K.srTable(TABLE); K.mealPlate(590, 1062, 0.5);
        K.wpJokeBubble(740, 310, 380, 200, 800, 520, pop(lt, 0.02, 0.25), t);
        bigText('HA!', 210, 450, 110, C.yellow, -0.15, pop(lt, la, 0.25));
        if (lt > mi) K.wpSpray(HR[0] + 40, HR[1] - 272 * HR[2] - 30, 0.55, (lt - mi) / 0.7, 1, { seed: 3, n: 9 });
      } });
    cue(st, 'whoosh'); cue(st + la, 'boing', { gain: 0.4 }); cue(st + mi, 'plop', { gain: 0.35 });
  }

  // ── 9 · "That's when a sip can sneak past." (the flap caught half-open, a drop sneaks into the air pipe) ──
  const SN = [540, 650, 380];
  {
    const st = at("that's", 4), wh = Wx('when', 4) - st, si = Wx('sip', 4) - st, sn = Wx('sneak', 4) - st, pa = Wx('past.', 4) - st;
    add({ id: 'S09', at: st, cam: [480, 560], zoom: 0.06, note: 'front-view lens (on screen at the cut): the flap caught half-open, jiggling with the laugh; ring on it on "when"; a water drop drops in at the top on "sip"; on "sneak" it slips past the half-open flap into the AIR pipe, which turns red on "past"',
      draw(lt, d, t) {
        K.xray(t);
        const u = lt < si ? -1 : lt < sn ? lerp(0, 0.4, eo(seg(lt, si, sn))) : lerp(0.4, 0.8, eio(seg(lt, sn, pa + 0.2)));
        K.wpFrontThroat(SN[0], SN[1], SN[2], { flap: 0.45 + 0.12 * Math.sin(t * 16), drop: u, path: 'air', red: lt > pa ? 1 : 0, hiFlap: blip(lt, wh, 0.6), t, sc: pop(lt, 0.02, 0.2) });
      } });
    cue(st, 'whoosh'); cue(st + wh, 'pop', { gain: 0.3 }); cue(st + si, 'plop', { gain: 0.4 }); cue(st + sn, 'slide', { dur: 0.5, gain: 0.35 }); cue(st + pa, 'alarm', { dur: 0.4, gain: 0.25 });
  }

  // ── 10 · RE-HOOK "But here's the weird part: the coughing fit often fixes it." (inside the windpipe) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, co = Wx('coughing', 5) - st, fi = Wx('fit', 5) - st, fx = Wx('fixes', 5) - st;
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.1, note: 'RE-HOOK, new place: hard cut INSIDE the windpipe (pink tunnel, cartilage rings rushing by) with the stray water drop clinging to the wall (on screen at the cut); yellow burst on "weird"; from "coughing" the tunnel shakes and white air streaks blast toward the camera, harder on "fit"; on "fixes" the drop is blown up and out of the frame, sparkle',
      draw(lt, d, t) {
        const g = lt < co ? 0 : lt < fi ? 0.6 : 1, sk = lt < co ? 0 : (lt < fx + 0.5 ? 10 : 4);
        K.wpTunnel(t, { shake: sk, gust: g * (1 - 0.6 * seg(lt, fx + 0.6, d)), clipY: 1090 });
        const f = eio(seg(lt, fx, fx + 0.45)), wob = Math.sin(t * 9) * 0.12 * (1 - f);
        K.drop(lerp(360, 120, f), lerp(930, 260, f), lerp(1.9, 3.6, f), wob + lerp(0, 0.5, f), 1 - seg(lt, fx + 0.3, fx + 0.45));
        K.burst(830, 300, 1.3, blip(lt, we, 0.5));
        K.burst(200, 380, 1.4, blip(lt, fx + 0.3, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.35 }); cue(st + co, 'zip', { gain: 0.35 }); cue(st + fi, 'thud', { gain: 0.4 }); cue(st + fx, 'zip', { gain: 0.45 }); cue(st + fx + 0.3, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 11 · "Your windpipe sounds the alarm," (front-view lens, alarm light on the air pipe) ──
  const AL = [560, 640, 380];
  {
    const st = at('your', 6), wi = Wx('windpipe', 6) - st, al = Wx('alarm,', 6) - st;
    add({ id: 'S11', at: st, cam: [480, 640], zoom: 0.05, note: 'front-view lens (on screen at the cut): the drop sits in the air pipe; ring round the air pipe + WINDPIPE tag on "windpipe"; red alarm light on its wall starts flashing on "alarm", walls go red',
      draw(lt, d, t) {
        K.xray(t);
        K.wpFrontThroat(AL[0], AL[1], AL[2], { flap: 0.35, drop: 0.62 + 0.01 * Math.sin(t * 8), path: 'air', red: lt > al ? 1 : 0, alarm: pop(lt, al - 0.03, 0.25), hiA: blip(lt, wi, 0.8), t, sc: pop(lt, 0.02, 0.2) });
        K.tag('WINDPIPE', 300, 1110, 450, 990, 52, pop(lt, wi - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + wi, 'pop', { gain: 0.4 }); cue(st + al, 'alarm', { dur: 0.9, gain: 0.35 });
  }

  // ── 12 · "and a cough fires automatically." (hero coughs; lens: the blast sends the drop back up) ──
  {
    const st = at('and', 6), co = Wx('cough', 6) - st, fi = Wx('fires', 6) - st, au = Wx('automatically.', 6) - st;
    const CL = [810, 420, 175];
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'kitchen: the hero mid-cough at the table (on screen at the cut), small lens top right shows the alarmed air pipe; on "cough" a big cough jolt with white air puffs; on "fires" white chevrons blast up the air pipe and carry the drop up and out; AUTOMATIC pill on "automatically"',
      draw(lt, d, t) {
        kitchen(t);
        const j = Math.max(0.3 * Math.abs(Math.sin(t * 5)), lt > co ? Math.exp(-(lt - co) * 4) : 0, lt > fi ? Math.exp(-(lt - fi) * 4) : 0);
        const hx = 420, hy = 960, hs = 1.1;
        ctx.save(); ctx.translate(hx, hy + 100); ctx.scale(1 + 0.04 * j, 1 + 0.04 * j); ctx.translate(-hx, -hy - 100 + 14 * j);
        K.man({ x: hx, y: hy, s: hs, arm: AWAY, holding: glassAt(0.2, 0.45), eyes: 'squeeze', mouth: 'o', brow: 0.7, cry: 0.12, ct: t });
        ctx.restore();
        const mo = [hx - 10, hy - 272 * hs + 10];
        for (const c0 of [co, fi]) for (let k = 0; k < 3; k++) { const p = (lt - c0 - k * 0.07) / 0.7; K.csPuff(mo[0] - 20, mo[1] + k * 18 - 10, p, -1, 1.2 - k * 0.2); }
        K.shockLines(hx, hy - 350 * hs, 190, j);
        K.srTable(TABLE); K.mealPlate(800, 1062, 0.5);
        const u = lt < fi ? 0.62 : lerp(0.62, 0, eio(seg(lt, fi, fi + 0.7)));
        K.jsTail(CL[0], CL[1], CL[2], hx + 60, hy - 240 * hs);
        K.wpFrontThroat(CL[0], CL[1], CL[2], { flap: 0.35, drop: u > 0.01 ? u : -1, path: 'air', red: lt < fi + 0.6 ? 1 : 0, alarm: 1 - seg(lt, fi + 0.5, fi + 0.8), squeeze: lt > co ? Math.abs(Math.sin((lt - co) * 9)) * (1 - seg(lt, fi + 0.6, fi + 1)) : 0, blast: lt > fi ? 1 - seg(lt, fi + 0.8, fi + 1.1) : 0, t, sc: pop(lt, 0.03, 0.2) });
        K.pill('AUTOMATIC', 540, 1075, 56, C.yellow, C.ink, pop(lt, au - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + co, 'thud', { gain: 0.5 }); cue(st + fi, 'zip', { gain: 0.45 }); cue(st + fi + 0.05, 'thud', { gain: 0.35 }); cue(st + au, 'pop', { gain: 0.4 });
  }

  // ── 13-14 · ANSWER "And in front? The air pipe. / Food slides past its door." (side view at last) ──
  const SV = [540, 730, 370], k13 = SV[2] / 300, air7 = Wx('air', 7);
  const svPt = (px, py) => [SV[0] + px * k13, SV[1] + py * k13];
  {
    const st = at('and', 7), fr = Wx('front?', 7) - st, ai = air7 - st;
    add({ id: 'S13', at: st, cam: [540, 730], zoom: 0.02, note: 'ANSWER (73%): first SIDE view, face profile looking left (= the front); pills on screen at the cut; ring round the face side on "front"; on "air" the front pipe (rings) glows yellow, A AIR PIPE gets the check, B dims',
      draw(lt, d, t) {
        plain('#EDE6D8');
        if (lt < ai - 0.05) K.wpFrontThroat(SV[0], SV[1], SV[2], { neutral: true, q: 1, hiA: blip(lt, fr, 0.7), hiB: blip(lt, fr, 0.7), t, sc: lerp(0.7, 1, eo(seg(lt, 0, 0.25))) });
        else {
          K.wpSideNeck(SV[0], SV[1], SV[2], { flap: 0.1 + 0.05 * Math.sin(t * 6), air: 1, t, sc: pop(lt, ai - 0.05, 0.2) });
          K.hiRing(460, 900, 70, 110, blip(lt, ai, 0.9));
        }
        scr(() => pills({ check: pop(lt, ai, 0.3), ha: blip(lt, ai, 0.4), dimB: eo(seg(lt, ai, ai + 0.25)) }));
      } });
    cue(st, 'whoosh'); cue(st + fr, 'pop', { gain: 0.35 }); cue(air7, 'slam', { gain: 0.45 });
  }
  {
    const st = at('food', 7), sl = Wx('slides', 7) - st, pa = Wx('past', 7) - st, dr = Wx('door.', 7) - st, fo = st + 0.85;
    add({ id: 'S14', at: st, cam: [560, 760], zoom: 0.04, note: 'same side view (on screen at the cut), front pipe still glowing; a food lump comes in at the mouth; the flap shuts like a door; the lump slides down the back (food) pipe past it from "slides"; ring round the shut flap on "door"; pills (A checked) shrink away at +0.85 s and + FOLLOW pops in at the top',
      draw(lt, d, t) {
        plain('#EDE6D8');
        K.wpSideNeck(SV[0], SV[1], SV[2], { flap: eob(seg(lt, 0.1, 0.4)), bolus: lerp(0, 1, seg(lt, 0.05, dr + 0.4)), air: 1, t });
        const [hx, hy] = svPt(-112 + 50, 20 - 6); K.hiRing(hx, hy, 90, 60, blip(lt, dr, 0.8));
        scr(() => {
          if (st + lt < fo + 0.25) pills({ check: 1, dimB: 1, sc: 1 - eio(seg(st + lt, fo, fo + 0.25)) });
          K.followPill(540, 190, pop(st + lt, fo + 0.2, 0.3), t, 52);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.35, 'thud', { gain: 0.35 }); cue(st + sl, 'slide', { dur: 0.8, gain: 0.35 }); cue(fo + 0.2, 'pop', { gain: 0.3 }); cue(st + dr, 'tock', { gain: 0.4 });
  }

  // ── 15 · "Coughing hours later? Call a doctor." (calm: clock runs on, doctor badge) ──
  {
    const st = at('coughing', 8), ho = Wx('hours', 8) - st, ca = Wx('call', 8) - st, dc = Wx('doctor.', 8) - st;
    add({ id: 'S15', at: st, cam: [540, 640], zoom: 0.04, note: 'calm kitchen (on screen at the cut): the hero at the table still coughing a little (small puffs), wall clock (right) with its hand sweeping on from "hours" (pale wedge = hours passed); on "call" a phone rings at left, the doctor badge pops on "doctor". No first-aid imagery',
      draw(lt, d, t) {
        kitchen(t);
        const hx = 540, hy = 960, hs = 1.1, cc = [0.15, 0.95];
        const j = cc.reduce((a, c) => a + (lt > c ? Math.exp(-(lt - c) * 5) * 0.6 : 0), 0);
        ctx.save(); ctx.translate(hx, hy + 100); ctx.scale(1 + 0.03 * j, 1 + 0.03 * j); ctx.translate(-hx, -hy - 100 + 10 * j);
        K.man({ x: hx, y: hy, s: hs, arm: AWAY, holding: glassAt(0.1, 0.4), eyes: j > 0.2 ? 'squeeze' : 'n', mouth: j > 0.2 ? 'o' : 'flat', brow: 0.5, sad: 0.5 });
        ctx.restore();
        for (const c of cc) for (let k = 0; k < 2; k++) K.csPuff(hx - 30, hy - 272 * hs + 10 + k * 16, (lt - c - k * 0.07) / 0.6, -1, 0.8);
        K.srTable(TABLE);
        K.wallClock(880, 250, 92, { hour: lerp(1, 4, eio(seg(lt, ho, ho + 0.8))), from: 1, sc: pop(lt, 0.03, 0.25) });
        const ps = pop(lt, ca - 0.03, 0.3);
        if (ps > 0) { ctx.save(); ctx.translate(200, 600); ctx.scale(ps, ps); ctx.translate(-200, -600); K.phone(200, 600, 0.3, '', Math.abs(Math.sin((lt - ca) * 8)), t); ctx.restore(); }
        K.doctorBadge(200, 300, 0.72, pop(lt, dc - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'thud', { gain: 0.2 }); cue(st + ho, 'tock', { gain: 0.4 }); cue(st + ho + 0.3, 'tock', { gain: 0.3 }); cue(st + ho + 0.6, 'tock', { gain: 0.3 }); cue(st + ca, 'pop', { gain: 0.35 }); cue(st + dc, 'pop', { gain: 0.45 });
  }

  // ── end-card pieces (screen coords) ──
  const badge = (x, y, sc, size = 40) => K.filesBadge('BODY FILES', x, y, size, sc);

  // ── 16 · TEASE "Next Body File: biting your tongue." ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, bi = Wx('biting', 9) - st, to = Wx('tongue.', 9) - st;
    add({ id: 'S16', at: st, cam: [480, 640], zoom: 0.05, note: 'tease (cut on "Next"): the hero at the table chewing a sandwich (on screen at the cut); NEXT pill at lt 0.05, BODY FILES on "Body"; on "biting" he chomps his tongue: wince (eyes squeezed), yellow spark at his mouth, shock lines; tongue lens pops on "tongue": yellow ouch spark + the nerve net starts lighting',
      draw(lt, d, t) {
        kitchen(t);
        const hx = 420, hy = 1000, hs = 1.3, ow = lt > bi;
        K.man({ x: hx, y: hy, s: hs, arm: ow ? K.armPose(SIP, AWAY, eo(seg(lt, bi + 0.05, bi + 0.3))) : SIP, holding: (x, y) => K.wpSandwich(x + 30, y - 10, 0.6, -0.15, 0.7),
          eyes: ow ? 'squeeze' : 'n', mouth: ow ? 'flat' : 'chew', chew: Math.abs(Math.sin(lt * 12)), brow: ow ? 0.9 : 0.2, sad: ow ? 0.7 : 0 });
        K.srTable(TABLE);
        if (ow) { K.burst(hx - 140, hy - 272 * hs, 0.8, blip(lt, bi, 0.5)); K.shockLines(hx, hy - 350 * hs, 190, 1 - seg(lt, bi + 0.6, bi + 1)); }
        K.jsTail(860, 640, 140, hx + 80, hy - 250 * hs, pop(lt, to - 0.03, 0.3));
        K.wpTongueLens(860, 640, 140, { zap: lt > to ? 1 : 0, nerves: seg(lt, to + 0.1, d + 1.2), t, sc: pop(lt, to - 0.03, 0.3) });
        scr(() => { K.pill('NEXT', 165, 130, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25)); badge(600, 130, pop(lt, bo - 0.03, 0.3), 42); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + bi, 'slam', { gain: 0.45 }); cue(st + to, 'pop', { gain: 0.4 }); cue(st + to + 0.1, 'sparkle', { dur: 0.6, gain: 0.25 });
  }

  // ── 17 · LOOP "It's packed with nerves." → the hero sips while still flinching, the sip goes wrong = frame 1 + end card ──
  {
    const st = at("it's", 9), pk = Wx('packed', 9) - st, ne = Wx('nerves.', 9) - st, Z = 0;
    add({ id: 'S17', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook scene on clock t - T_LAST (punch cancelled, zoom 0): he sips water while still flinching, the sip goes wrong at T_LAST - 0.3 s and the last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + bitten-tongue badge (top right; its nerve net pulses on "packed", glows on "nerves"). No end question (TEST 14 control)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => {
          badge(270, 105, pop(lt, 0.08, 0.3), 36);
          K.followPill(270, 190, pop(lt, 0.2), t, 40);
          K.pill('NEXT', 880, 150, 42, C.yellow, C.ink, pop(lt, 0.12, 0.3));
          K.wpTongueBadge(880, 290, 0.78 * (1 + 0.08 * blip(lt, pk, 0.3) + 0.1 * blip(lt, ne, 0.4)), pop(lt, 0.15, 0.3), t);
        });
      } });
    cue(st, 'whoosh'); cue(st + pk, 'pop', { gain: 0.35 }); cue(st + ne, 'sparkle', { dur: 0.5, gain: 0.3 }); cue(T_LAST + CK[0], 'thud', { gain: 0.35 }); cue(T_LAST + CK[0] + 0.02, 'bubbles', { dur: 0.3, gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
