// WHY DO YOUR LIPS GET CHAPPED IN WINTER?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): snowy sky, the hero's head big and centred (mustard scarf), BIG chapped lips in a
// smile-stretch: the thin red crack on the lower lip opens and a yellow sting sparkle fires, he winces; tiny moisture wisps
// drift off his lips (rewatch detail, paid off by "evaporate" in line 3). The question pill "WHY DO LIPS CRACK?" is on screen
// from frame 0 (owner directive 2026-12-25), above his head (y 300), never over the face. The loop shot draws the same scene on
// t - T_LAST (punch cancelled, zoom 0): he licks his lips (tongue tip sweeps), then smiles, the crack spark fires at tl -0.04
// → last frame = frame 1 with "LICKED THEM TODAY?" (TEST 14 arm A, silent) in the question's slot + the end card.
// A/B: big "A FEWER" / "B ZERO" pills pop on their spoken words in line 2 under the cheek-vs-lip skin panels, shrink into a
// small top-left tracker (lines 3-7), grow back in line 8: B gets the check on "zero.", A a grey X + dims; the "?" in the lip
// panel turns into "0" on "zero." only. Silent COMMENT A OR B pill (44 px, 1.45 s) on the reveal. No MYTH stamp, no share line,
// no balms/products. Rewatch #2: the office thermostat reads HEAT ON (line 3).
// words.json fixes (Whisper glitches, checked against the waveform onset): L1 "Lips" 2.84 → 2.72; L2 "Dry" 6.08 → 5.95;
// L6 "Licking?" 19.36-19.38 → 19.12-19.44; L7 "Answer:" 24.10-24.10 (zero length) → 23.78-24.22.
// Caps re-chunked: L1 "*LIPS VERSUS | *CHEEKS:" (LIPS alone was 0.2 s).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, circle, bigText, rnd } from './core/lib.js';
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
  const EC = { files: [215, 72], follow: [215, 150], next: [770, 120], moon: [935, 125] };
  const FOL = Wx('see', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, moon = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.clMoonBadge(EC.moon[0], EC.moon[1], 0.7, moon);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills: guess + reveal layout (side by side under the panels), tracker (top left); x = left edge, y = centre ──
  const PS = 62, ABY = 1000;
  const wA = () => K.clAbWidth('FEWER', PS), wB = () => K.clAbWidth('ZERO', PS);
  const LAYB = () => { const g = 130, x0 = (W - (wA() + g + wB() + 80)) / 2; return { a: [x0, ABY], b: [x0 + wA() + g, ABY], sc: 1 }; };
  const TRACK = { a: [44, 100], b: [44, 170], sc: 0.5 };
  const AB = (L1, L2, k, o = {}) => {
    const lp = (p, q) => [lerp(p[0], q[0], k), lerp(p[1], q[1], k)];
    const A = lp(L1.a, L2.a), B = lp(L1.b, L2.b), sc = lerp(L1.sc, L2.sc, k);
    K.clChoice('A', 'FEWER', A[0], A[1], PS, { sc: sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    K.clChoice('B', 'ZERO', B[0], B[1], PS, { sc: sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK, TRACK, 0);
  // swap big pills <-> tracker without sliding across the scene: k 0 = big, 1 = tracker (each pops out / in at its own place)
  const ABswap = (k, o = {}) => {
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(LAYB(), LAYB(), 0, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, TRACK, 0, { sa: inn, sb: inn });
  };
  const lipsLens = () => K.lens(880, 290, 100, 1, () => { ctx.fillStyle = C.skin; ctx.fillRect(-120, -120, 240, 240); K.clBigLips(0, -4, 78, { dry: 1, crack: 0.6 }); }, C.skin);
  const keep = (() => { let b = 5; for (let i = 5; i < 10; i++) if (rnd(i + 2) > rnd(b + 2)) b = i; return b; })();
  const speckAt = (surf) => [60 + keep * 72 + (keep % 2) * 20, surf + 50 + (keep % 3) * 44];

  // ── skin panels (lines 2 + 8) ──
  const PAN = { y: 360, h: 440, l: [60, 450], r: [570, 450] };
  const panels = (t, o = {}) => {
    K.clSkinPanel(PAN.l[0], PAN.y, PAN.l[1], PAN.h, 'cheek', { glow: Math.max(o.glow || 0, o.ringC || 0), oil: o.oil || 0, t, sc: 1 + 0.04 * (o.bc || 0) });
    K.clSkinPanel(PAN.r[0], PAN.y, PAN.r[1], PAN.h, 'lip', { q: o.q || 0, zero: o.zero || 0, t, sc: 1 + 0.04 * (o.bl || 0) });
    K.hiRing(PAN.r[0] + PAN.r[1] / 2, PAN.y + PAN.h * 0.26 + (PAN.h * 0.74) * 0.5, 120, 120, o.ringL || 0);
    K.pill('CHEEK', PAN.l[0] + PAN.l[1] / 2, 300, 50, C.ink, C.white, 1 + 0.12 * (o.bc || 0));
    K.pill('LIP', PAN.r[0] + PAN.r[1] / 2, 300, 50, C.ink, C.white, 1 + 0.12 * (o.bl || 0));
  };

  // ── HOOK close-up (frame-1 framing), on the hook clock tl (0 = frame 1) ──
  const FX = 540, FY = 830, FS = 3.0, SPK = -0.04;
  const CR0 = Wx('cracks', 0), LI0 = Wx('lips?', 0);
  const hookState = (tl) => {
    let smile;
    if (tl < -0.7) smile = 0;
    else if (tl < SPK) smile = 0.55 * eio(seg(tl, -0.7, SPK));
    else if (tl < CR0 - 0.05) smile = lerp(0.55, 0.3, eio(seg(tl, 0.5, 1.2)));
    else smile = lerp(lerp(0.3, 1, eob(seg(tl, CR0 - 0.05, CR0 + 0.15))), 0.4, eio(seg(tl, 2.05, 2.5)));
    const sp1 = tl >= SPK && tl < 1.15 ? (1 - seg(tl, 0.95, 1.15)) * (0.85 + 0.15 * Math.sin(tl * 40)) : 0;
    const sp2 = tl >= CR0 - 0.03 ? (1 - seg(tl, 2.05, 2.3)) * (0.85 + 0.15 * Math.sin(tl * 40)) : 0;
    const wince = (tl >= SPK + 0.04 && tl < 1.05) || (tl >= CR0 && tl < 2.1);
    const lk = tl > -2.25 && tl < -1.0 ? 1 - seg(tl, -1.15, -1.0) : 0;
    return {
      smile, crack: 0.55 + 0.45 * smile, spark: Math.max(sp1, sp2), lick: lk, lickX: Math.sin((tl + 2.25) / 1.25 * Math.PI * 2 - Math.PI / 2) * 0.9,
      wet: tl > -2.1 && tl < -0.2 ? 1 - seg(tl, -0.9, -0.2) : 0,
      eyes: wince ? 'squeeze' : 'n', brow: wince ? 0.9 : 0.35, sad: wince ? 0.6 : 0.3, look: 0,
    };
  };
  const hookScene = (tl, { ring = 0 } = {}) => {
    K.rnWinterBg(1180, 1);
    K.rnSnow(tl + 40, { n: 40, skip: [[40, 200, 1040, 400], [30, 30, 1050, 210]], y1: 1150 });
    const st = hookState(tl);
    const sh = tl > SPK && tl < 0.45 ? Math.sin(tl * 46) * 5 * (1 - seg(tl, 0, 0.45)) : 0;
    const R = K.clFace(FX + sh, FY, FS, { ...st, dry: 1, evap: 0, lipK: 1.45, t: tl });
    K.hiRing(R.lips[0], R.lips[1] + 8, R.lips[2] + 70, 120, ring);
    return R;
  };
  const HOOK_Q = [['WHY', 0], ['DO', 0], ['LIPS', 0], ['CRACK?', 1]], END_Q = [['LICKED', 0], ['THEM', 0], ['TODAY?', 1]], QY = 300;

  // ── 1 · HOOK "What happens when winter cracks your lips?" ──
  {
    const wi = Wx('winter', 0);
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.03, note: 'FRAME 1 = the sting: hero head big (snowy sky), BIG chapped lips mid smile-stretch, thin red crack + yellow sting sparkle, wince (eyes squeezed); WHY DO LIPS CRACK? pill (y 300) from frame 0; moisture wisps off the lips; snow gust on "winter"; crack opens wider + sparkle again on "cracks"; ring round the lips on "lips"',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HOOK_Q, 540, QY, 72, 1 + 0.05 * blip(t, CR0, 0.35)));
      } });
    cue(0.0, 'zip', { gain: 0.4 }); cue(0.02, 'pop', { gain: 0.35 }); cue(wi, 'slide', { dur: 0.3, gain: 0.2 }); cue(CR0, 'zip', { gain: 0.35 }); cue(LI0, 'pop', { gain: 0.3 });
  }

  // ── 2 · GUESS "Lips versus cheeks: fewer oil glands, or zero?" (cheek vs lip skin panels; big A / B pills) ──
  {
    const Le1 = T.lines[1].end, st = at('lips', 1), li = Wx('lips', 1) - st, ch = Wx('cheeks:', 1) - st, fe = Wx('fewer', 1) - st, gl = Wx('glands,', 1) - st, ze = Wx('zero?', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 650], zoom: 0.04, note: 'guess: two skin cross-section panels (on screen at the cut): CHEEK (fine hairs, an oil gland by each) | LIP (thin pink skin); LIP bounces on "lips", CHEEK on "cheeks"; big A FEWER pops on "fewer"; the cheek glands flash + a "?" pops in the lip panel on "glands"; big B ZERO pops on "zero"; at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        panels(t, { bl: blip(lt, li, 0.4), bc: blip(lt, ch, 0.4), q: pop(lt, gl, 0.3), ringC: blip(lt, gl, 0.6) });
        scr(() => {
          const k = eio(seg(t, Le1 + 0.01, st + d - 0.02));
          ABswap(k, { sa: pop(lt, fe - 0.03, 0.25), sb: pop(lt, ze - 0.03, 0.25), ha: blip(lt, fe + 0.1, 0.4), hb: blip(lt, ze + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + li, 'pop', { gain: 0.3 }); cue(st + ch, 'pop', { gain: 0.3 }); cue(st + fe, 'pop', { gain: 0.5 }); cue(st + gl, 'tock', { gain: 0.3 }); cue(st + ze, 'pop', { gain: 0.5 });
  }

  // ── 3a · "Dry winter air," (outdoors: the hero walks through snow, cold gusts, wisps off his lips) ──
  const wind = (t, a, y0 = 520) => {
    if (a <= 0) return;
    ctx.save(); ctx.globalAlpha = clamp(a) * 0.9;
    for (let i = 0; i < 4; i++) {
      const u = (t * 0.8 + i / 4) % 1, x = lerp(-200, 1250, u), y = y0 + i * 130;
      ctx.beginPath(); ctx.moveTo(x - 220, y); ctx.quadraticCurveTo(x - 80, y - 30, x, y); ctx.arc(x, y - 30, 30, Math.PI / 2, -Math.PI * 0.6, true);
      ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.stroke();
    }
    ctx.restore();
  };
  {
    const st = at('dry', 2), wi = Wx('winter', 2) - st, ai = Wx('air,', 2) - st;
    add({ id: 'S03', at: st, cam: [480, 600], zoom: 0.06, note: 'outdoors (on screen at the cut): snowy street, the hero in his puffer coat + scarf walking, squinting; white wind gusts sweep across from "winter"; moisture wisps rise off his lips, stronger on "air"; tracker top left',
      draw(lt, d, t) {
        K.rnWinterBg(1100, 1);
        K.rnSnow(t, { n: 40, skip: [[30, 50, 330, 210]], y1: 1090, gust: 120 });
        const x = lerp(400, 520, lt / d);
        const o = { x, y: 640, s: 0.75, step: 0.16 * Math.sin(lt * 9), arm: K.ARM.down, armL: K.ARM.down, eyes: lt > wi ? 'squeeze' : 'n', brow: 0.5, sad: 0.4, mouth: 'none', t };
        wind(t, eo(seg(lt, wi - 0.05, wi + 0.3)), 760);
        K.hfCoatMan(o); K.clManScarf(o);
        const m = K.clManLips(o, { dry: 1, crack: 0.6, lipK: 1.25, t });
        K.clEvap(m.mouth[0] + 6, m.mouth[1] - 24, 0.8, t, 0.6 + 0.4 * eo(seg(lt, ai, ai + 0.3)), 1.4);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + wi, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + ai, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 3b · "indoors and out," (heated office: HEAT ON thermostat, radiator, snow outside the window; wisps still rise) ──
  {
    const st = at('indoors', 2), ou = Wx('out,', 2) - st;
    add({ id: 'S04', at: st, cam: [520, 640], zoom: 0.05, note: 'indoors (on screen at the cut): warm office, radiator with heat waves, wall thermostat HEAT ON (rewatch), snowy window; the hero (coat off, scarf on) by the radiator, wisps still rising off his lips; thermostat flash at the cut; ring round the snowy window on "out"',
      draw(lt, d, t) {
        K.clOffice(t, { win: [640, 300, 340, 380], th: [140, 560], rad: [800, 1000], ring: blip(lt, ou, 0.6) });
        K.hiRing(140, 560, 100, 85, blip(lt, 0.08, 0.5));
        const o = { x: 380, y: 650, s: 0.75, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', look: 0.6, brow: 0.4, sad: 0.4, mouth: 'none' };
        K.man(o); K.clManScarf(o);
        const m = K.clManLips(o, { dry: 1, crack: 0.6, lipK: 1.25, t });
        K.clEvap(m.mouth[0] + 6, m.mouth[1] - 24, 0.8, t, 1, 1.4);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.08, 'pop', { gain: 0.3 }); cue(st + ou, 'pop', { gain: 0.3 });
  }

  // ── 3c · "makes lip moisture evaporate faster." (lip surface section: moisture specks lift off, then faster) ──
  {
    const st = at('makes', 2), mo = Wx('moisture', 2) - st, ev = Wx('evaporate', 2) - st, fa = Wx('faster.', 2) - st;
    const SURF = 720;
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.05, note: 'lip cross-section (on screen at the cut): pink lip skin with pale-blue moisture specks in its top layer; MOISTURE tag (in the skin, leader up to a speck that stays) on "moisture"; specks start lifting off as wisps on "evaporate"; on "faster" more go and they rise much quicker; tracker top left',
      draw(lt, d, t) {
        const evap = lt < ev ? 0 : lerp(0, 0.35, eo(seg(lt, ev, ev + 0.4))) + (lt > fa ? 0.3 * eo(seg(lt, fa, fa + 0.4)) : 0);
        const fast = lt > fa ? lerp(1, 2.6, eo(seg(lt, fa, fa + 0.3))) : 1;
        K.clLipSection(SURF, { evap, fast, t });
        scr(() => { const sp = speckAt(SURF); K.tag('MOISTURE', 540, 1040, sp[0], sp[1] + 24, 52, pop(lt, mo - 0.03, 0.3)); lipsLens(); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.35 }); cue(st + ev, 'sparkle', { dur: 0.6, gain: 0.25 }); cue(st + fa, 'zip', { gain: 0.3 });
  }

  // ── 4 · "And lip skin is thinner and more sensitive than your other skin." (thickness blocks: lip vs other skin) ──
  {
    const st = at('and', 3), sk = Wx('skin', 3) - st, th = Wx('thinner', 3) - st, se = Wx('sensitive', 3) - st, ot = Wx('other', 3) - st;
    const BY = 380, BH = 500, LB = [70, 440], RB = [570, 440];
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.05, note: 'x-section blocks side by side (on screen at the cut): LIP SKIN (thin top layer) | OTHER SKIN (thick top layer), nerve endings reaching up in both; LIP SKIN bounces on "skin"; yellow thickness brackets on "thinner" (lip one flashes); the lip nerve tips light up yellow on "sensitive"; OTHER SKIN bounces on "other"; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        const bl = blip(lt, sk, 0.4), bo = blip(lt, ot, 0.4);
        const L = K.clThickBlock(LB[0], BY, LB[1], BH, 46, { lip: true, lit: lt > se ? eo(seg(lt, se, se + 0.3)) : 0, sc: 1 + 0.04 * bl });
        const R = K.clThickBlock(RB[0], BY, RB[1], BH, 150, { lip: false, sc: 1 + 0.04 * bo });
        const br = eo(seg(lt, th - 0.03, th + 0.25));
        if (br > 0) for (const [bx, B, hi] of [[LB[0] + LB[1] - 34, L, blip(lt, th, 0.6)], [RB[0] + RB[1] - 34, R, 0]]) {
          ctx.save(); ctx.globalAlpha = br;
          const col = hi > 0.2 ? C.white : C.yellow;
          line([[bx - 16, B.surf], [bx, B.surf], [bx, B.base], [bx - 16, B.base]], C.ink, 16); line([[bx - 16, B.surf], [bx, B.surf], [bx, B.base], [bx - 16, B.base]], col, 8);
          ctx.restore();
        }
        K.pill('LIP SKIN', LB[0] + LB[1] / 2, 318, 46, C.ink, C.white, 1 + 0.12 * bl);
        K.pill('OTHER SKIN', RB[0] + RB[1] / 2, 318, 46, C.ink, C.white, 1 + 0.12 * bo);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sk, 'pop', { gain: 0.3 }); cue(st + th, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + se, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + ot, 'pop', { gain: 0.3 });
  }

  // ── 5 · RELATABLE "Ever smiled and felt a crack sting?" (office: he grins, the crack splits, sting sparkle, wince; lens on the lips) ──
  {
    const st = at('ever', 4), sm = Wx('smiled', 4) - st, cr = Wx('crack', 4) - st, sg = Wx('sting?', 4) - st;
    const LZ = [810, 560, 170];
    add({ id: 'S07', at: st, cam: [480, 640], zoom: 0.06, note: 'relatable: office, the hero chest-up (on screen at the cut, neutral); big closed-mouth smile on "smiled" (eyes happy-closed); on "crack" the crack splits + yellow sting sparkle, he winces (eyes squeezed) + shock lines; a lens (right) magnifies his lips with the crack + sparkle, leader to his mouth; tracker top left',
      draw(lt, d, t) {
        K.clOffice(t, { win: [640, 250, 340, 380], th: [140, 560], rad: [860, 1040] });
        const wince = lt > cr;
        const smile = lt < sm ? 0 : (wince ? lerp(1, 0.35, eo(seg(lt, cr + 0.15, cr + 0.5))) : eob(seg(lt, sm, sm + 0.25)));
        const sh = wince && lt < cr + 0.4 ? Math.sin(lt * 46) * 5 : 0;
        const o = { x: 400 + sh, y: 1200, s: 1.5, arm: K.ARM.down, armL: K.ARM.down, eyes: wince ? 'squeeze' : (lt > sm ? 'closed' : 'n'), brow: wince ? 0.9 : 0.4, sad: wince ? 0.6 : 0, mouth: 'none' };
        K.man(o); K.clManScarf(o);
        const lo = { dry: 1, smile, crack: wince ? 1 : 0.55 + 0.4 * smile, spark: wince ? 1 - seg(lt, sg + 0.35, sg + 0.6) : 0, lipK: 1.2, t };
        const m = K.clManLips(o, lo);
        K.shockLines(o.x, o.y - 338 * o.s, 222, wince ? 1 - seg(lt, cr + 0.6, cr + 0.9) : 0);
        const ls = pop(lt, cr - 0.05, 0.3);
        if (ls > 0) {
          K.lens(LZ[0], LZ[1], LZ[2], ls, () => { ctx.fillStyle = C.skin; ctx.fillRect(-200, -200, 400, 400); K.clBigLips(0, -6, 130, lo); }, C.skin);
        }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sm, 'boing', { gain: 0.3 }); cue(st + cr, 'zip', { gain: 0.45 }); cue(st + sg, 'pop', { gain: 0.3 });
  }

  // ── 6a · RE-HOOK "But here's the weird part:" (new look: yellow ray burst, head close-up, hard push in toward the mouth) ──
  const rays = (t, a = 1) => {
    ctx.fillStyle = C.yellow; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.translate(540, 760); ctx.rotate(t * 0.25); ctx.fillStyle = '#FFE27A';
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2000, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  };
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 960], zoom: 0.3, note: 'RE-HOOK, new look (on screen at the cut): turning yellow ray burst, the hero\'s head close-up (scarf) with his chapped lips, hard push in toward the mouth; side-eye + brow raise on "weird"; the lips bounce on "part"; tracker top left (head top kept below it)',
      draw(lt, d, t) {
        rays(t);
        K.clFace(540, 800, 2.5, { eyes: 'n', look: lt > we ? -1 : 0, brow: lt > we ? 1 : 0.4, frown: false, dry: 1, crack: 0.6, lipK: 1 + 0.08 * blip(lt, pa, 0.35), t });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.4 }); cue(st + pa, 'pop', { gain: 0.3 });
  }

  // ── 6b · "your quick fix makes it worse." (lens macro: the tongue sweeps the lips, shine, then paler + more cracked) ──
  {
    const st = at('your', 5), qu = Wx('quick', 5) - st, fi = Wx('fix', 5) - st, ma = Wx('makes', 5) - st, wo = Wx('worse.', 5) - st, lk = Wx('licking?', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.05, note: 'big round lens on the lips (on screen at the cut, cracked, flaky): the tongue tip pops out on "quick" and sweeps across on "fix" (wet shine); on "makes" the shine dries off, on "worse" the lips blanch, crack opens wider + a red ring round it; tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        const lick = lt > qu - 0.05 && lt < ma ? 1 - seg(lt, ma - 0.15, ma) : (lt > lk - 0.04 ? eo(seg(lt, lk - 0.04, lk + 0.1)) : 0);
        const wet = lt > fi ? 1 - seg(lt, ma, ma + 0.35) : 0, worse = eo(seg(lt, wo - 0.05, wo + 0.25));
        let cp = null;
        K.lens(540, 700, 400, 1, () => {
          ctx.fillStyle = C.skin; ctx.fillRect(-420, -420, 840, 840);
          const R = K.clBigLips(0, 10, 300, { dry: 1, crack: 0.6 + 0.4 * worse, pale: worse * 0.8, lick, lickX: Math.sin((lt - qu) * 5.5) * 0.9, wet, spark: 0, t });
          cp = R.crack;
        }, C.skin);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + qu, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + ma, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + wo, 'slam', { gain: 0.35 });
  }

  // ── 7a · "Licking? Saliva dries lips faster," (lip section: saliva film rolls on, then evaporates fast, taking moisture) ──
  {
    const st = at('saliva', 6), sa = Wx('saliva', 6) - st, dr = Wx('dries', 6) - st, fa = Wx('faster,', 6) - st;
    const SURF = 720;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.05, note: 'lip cross-section (on screen at the cut): a pale-blue saliva layer rolls on on "licking" (from lt 0.05); SALIVA tag (leader up to the layer) on "saliva"; on "dries" the layer evaporates in fast wisps and the moisture specks go with it; on "faster" the surface turns rough and flaky; tracker top left',
      draw(lt, d, t) {
        const film = eo(seg(lt, 0.03, 0.35)), gone = eio(seg(lt, dr, dr + 0.7));
        const evap = lt > dr ? 0.55 * eo(seg(lt, dr + 0.1, fa + 0.3)) : 0;
        K.clLipSection(SURF, { film, filmGone: gone, evap, fast: 2.6, dry: eo(seg(lt, fa - 0.05, fa + 0.4)), t });
        scr(() => { lipsLens(); K.tag('SALIVA', 540, 1040, 610, SURF - 20, 52, pop(lt, sa - 0.03, 0.3) * (1 - eio(seg(lt, dr + 0.35, dr + 0.6)))); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + sa, 'pop', { gain: 0.35 }); cue(st + dr, 'sparkle', { dur: 0.7, gain: 0.3 }); cue(st + fa, 'zip', { gain: 0.3 });
  }

  // ── 7b · "and digestive enzymes can irritate." (enzyme chompers nibble the dry surface; red irritation) ──
  {
    const st = at('and', 6), di = Wx('digestive', 6) - st, en = Wx('enzymes', 6) - st, ir = Wx('irritate.', 6) - st;
    const SURF = 720, CH = [[200, 0], [420, 0.12], [640, 0.05], [860, 0.18]];
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.05, note: 'the same lip surface, dry and flaky (on screen at the cut); tiny pink enzyme chompers drop onto it on "digestive" and nibble; ENZYMES pill on "enzymes"; flat red irritation patches spread on "irritate"; tracker top left',
      draw(lt, d, t) {
        K.clLipSection(SURF, { dry: 1, evap: 0.55, red: eo(seg(lt, ir - 0.05, ir + 0.4)), t });
        CH.forEach(([x, dl], i) => {
          const a = lt - di + 0.05 - dl; if (a <= 0) return;
          const y = lerp(500, SURF - 46, eob(seg(a, 0, 0.35)));
          K.chomper(x, y + Math.abs(Math.sin(t * 9 + i)) * -6, 48, 0.12 + 0.5 * Math.abs(Math.sin(t * 10 + i)), i % 2 === 1);
        });
        scr(() => { K.pill('ENZYMES', 540, 1040, 52, C.ink, C.white, pop(lt, en - 0.03, 0.3)); lipsLens(); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + di, 'thud', { gain: 0.3 }); cue(st + en, 'pop', { gain: 0.35 }); cue(st + ir, 'sizzle', { dur: 0.5, gain: 0.2 });
  }

  // ── 8 · ANSWER "Answer: zero. Lips have no oil glands." (back to the panels; B check on "zero."; cheek glands coat the skin) ──
  {
    const st = at('answer:', 7), ze = Wx('zero.', 7) - st, li = Wx('lips', 7) - st, no = Wx('no', 7) - st, oi = Wx('oil', 7) - st, gl = Wx('glands.', 7) - st;
    const CMT0 = ze + 0.2, CMT1 = CMT0 + 1.45;
    add({ id: 'S12', at: st, cam: [540, 650], zoom: 0.03, note: 'ANSWER (72%): the cheek | lip panels again (on screen at the cut, "?" in the lip); the tracker grows back to the big A/B pills; on "zero." B ZERO gets the green check, A FEWER a grey X + dims, the "?" turns into a "0"; silent COMMENT A OR B pill (44 px, 1.45 s) top centre; LIP bounces on "lips"; NO OIL GLANDS pill under the lip panel on "no"; the cheek glands glow on "oil" and an oil sheen coats the cheek surface on "glands"',
      draw(lt, d, t) {
        ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600);
        panels(t, { q: 1, zero: pop(lt, ze, 0.3), bl: blip(lt, li, 0.4), glow: lt > oi ? eo(seg(lt, oi, oi + 0.3)) : 0, oil: lt > gl ? eo(seg(lt, gl, gl + 0.5)) : 0, ringL: blip(lt, ze, 0.6) });
        scr(() => {
          K.pill('NO OIL GLANDS', PAN.r[0] + PAN.r[1] / 2, 870, 40, C.ink, C.white, pop(lt, no - 0.03, 0.3));
          ABswap(1 - seg(lt, 0.02, 0.4), { check: pop(lt, ze, 0.3), hb: blip(lt, ze, 0.4), dimA: eo(seg(lt, ze, ze + 0.25)), wrong: pop(lt, ze + 0.05, 0.3) });
          K.pill('COMMENT A OR B', 540, 190, 44, C.yellow, C.ink, pop(lt, CMT0, 0.25) * (1 - eio(seg(lt, CMT1, CMT1 + 0.2))));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + ze, 'slam', { gain: 0.45 }); cue(st + CMT0, 'pop', { gain: 0.3 });
    cue(st + no, 'pop', { gain: 0.35 }); cue(st + gl, 'sparkle', { dur: 0.5, gain: 0.25 });
  }

  // ── 9 · "Still not healing? See a doctor." (plain wall, the hero with still-cracked lips, the clock spins; doctor badge) ──
  {
    const st = at('still', 8), he = Wx('healing?', 8) - st, se = Wx('see', 8) - st, dc = Wx('doctor.', 8) - st;
    add({ id: 'S13', at: st, cam: [480, 640], zoom: 0.05, note: 'plain warm wall (on screen at the cut): the hero chest-up, lips still cracked and flaky, sad; a wall clock (right) spins through hours from lt 0 (time passing, no numbers); he touches nothing, just frowns on "healing"; the see-a-doctor badge pops on "doctor" (below the clock); + FOLLOW pops top left on "see"',
      draw(lt, d, t) {
        K.sitOffice(1240);
        const o = { x: 380, y: 1200, s: 1.5, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', look: 0.7, brow: 0.6, sad: lt > he ? 0.8 : 0.5, mouth: 'none' };
        K.man(o); K.clManScarf(o);
        K.clManLips(o, { dry: 1, crack: 1, pale: 0.3, lipK: 1.2, t });
        K.wallClock(820, 400, 110, { hour: 2 + 14 * eio(seg(lt, 0, se)), from: 2 });
        K.doctorBadge(820, 800, 0.85, pop(lt, dc - 0.03, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'tock', { gain: 0.25 }); cue(st + 0.6, 'tock', { gain: 0.25 }); cue(st + he, 'tock', { gain: 0.25 }); cue(st + se, 'pop', { gain: 0.3 }); cue(st + dc, 'pop', { gain: 0.45 });
  }

  // ── 10a · TEASE "Next Body File:" (cut on "Next": the hero at a big window, late-afternoon sky turning dusk) ──
  const WIN = [140, 300, 800, 600];
  const windowHero = (t, dark, o2 = {}) => {
    K.clDuskWindow(t, { dark, win: WIN });
    const o = { x: 540, y: 1300, s: 1.5, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', look: 0, brow: 0.3, mouth: 'none', ...o2 };
    K.man(o); K.clManScarf(o);
    if (o.mouth === 'none') K.clManLips(o, { dry: 1, crack: 0.6, lipK: 1.2, t, ...(o2.lips || {}) });
    return o;
  };
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, fi = Wx('file:', 9) - st;
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.05, note: 'tease (cut on "Next"): the hero in front of a big office window, the sky already sliding from blue to dusk, sun sinking toward the skyline (on screen at the cut); NEXT pill + moon badge at lt 0.05; BODY FILES on "Body"; moon badge bounces on "File"; + FOLLOW stays',
      draw(lt, d, t) {
        windowHero(t, lerp(0.2, 0.45, lt / d));
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), moon: pop(lt, 0.05, 0.3) * (1 + 0.1 * blip(lt, fi, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + fi, 'boing', { gain: 0.3 });
  }

  // ── 10b · "sleepy when it gets dark early." (he yawns on "sleepy"; the sky drops to night on "dark"; moon ring on "early") ──
  {
    const st = at('sleepy', 9), sl = Wx('sleepy', 9) - st, dk = Wx('dark', 9) - st, ea = Wx('early.', 9) - st;
    add({ id: 'S15', at: st, cam: [540, 640], zoom: 0.06, note: 'same window, dusk (on screen at the cut): big yawn on "sleepy" (eyes closed, no teeth), heavy lids after; the sky drops to night navy on "dark" (sun gone, moon + stars + lit windows); ring round the moon on "early"; end card stays',
      draw(lt, d, t) {
        const yawn = lt > sl && lt < sl + 1.0;
        const dark = lerp(0.45, 0.6, seg(lt, 0, dk)) + 0.4 * eio(seg(lt, dk - 0.05, dk + 0.4));
        windowHero(t, dark, { eyes: yawn ? 'closed' : 'n', tired: lt > sl ? 0.8 : 0, brow: 0.2, mouth: yawn ? 'yawn' : 'none' });
        const mp = [WIN[0] + WIN[2] * 0.74, WIN[1] + WIN[3] * 0.26];
        K.hiRing(mp[0], mp[1], 90, 90, blip(lt, ea, 0.6));
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(st + sl, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + dk, 'slide', { dur: 0.4, gain: 0.25 }); cue(st + ea, 'pop', { gain: 0.3 });
  }

  // ── 10c · LOOP "Blame your sunset hormone." → the frame-1 close-up: lick, smile, crack sting = frame 1, + end card ──
  {
    const st = at('blame', 9), HOOK_CAM = [540, 900], Z = 0, EQ0 = st + 0.35;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook close-up on clock t - T_LAST (punch cancelled, zoom 0): tongue tip sweeps his dry lips (lick), wet shine fades, he smiles, the crack sting sparkle fires at tl -0.04 → last frame = frame 1; silent LICKED THEM TODAY? pill (TEST 14 arm A) in the question slot (y 300) from 0.35 s in (last ~2.1 s); end card: BODY FILES + FOLLOW (top left), NEXT + moon badge (top right)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => { K.clQPill(END_Q, 540, QY, 72, Math.min(1.02, pop(t, EQ0, 0.3))); endCard(t); });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 0.6, gain: 0.15 }); cue(EQ0, 'pop', { gain: 0.3 }); cue(T_LAST - 0.06, 'zip', { gain: 0.35 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
