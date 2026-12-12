// WHAT HAPPENS IF YOU SWALLOW A SPIDER IN YOUR SLEEP?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): night bedroom close-up, the hero asleep on his pillow, mouth open mid-snore, a cute
// cartoon spider hanging on a thread high above his face (never on the face). Rewatch: the thread trembles on every exhale
// (the answer, vibrations, hidden in plain sight) + a tiny "BURKE MUSEUM: 0 CASES ON RECORD" book spine on the wall shelf.
// The "MYTH? 8 SPIDERS A YEAR" stamp slams on at 0.3 s (so frame 0 = the last frame's picture). Scene clock: the last
// shot draws the hook with t - T_LAST, so the last frame = frame 0 apart from the end-card badges.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S03): A COZY CAVE / B BREATHING MONSTER pills on "cozy" / "breathing". Re-hook (S07): hard cut to x-ray, top-down
// sleeper, crash zoom into the chest. Answer (S10): check on B on "monster", COMMENT A OR B pill. Tease (S13 from "Next"):
// the sleeper's foot kicks the footboard; S14 shin bruise turns purple; S15 loop = frame-1 picture + end card with the
// bruise badge turning green on "green", yellow on "yellow".
// words.json fixed by hand (zero-length Whisper words, checked on the waveform): Your (line 1) 3.00-3.12, or (line 1)
// 5.30-5.44, why (line 10) 31.80-31.96, then (line 10) 33.58-33.72.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, line, rr, circle, bigText } from './core/lib.js';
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
  const breath = (t) => 0.5 + 0.5 * Math.sin(t * 2.4);       // the sleeper's breathing (2.6 s cycle)
  const exhale = (t) => Math.max(0, -Math.cos(t * 2.4));     // > 0 while breathing out: the thread trembles

  // ── the hook set: night bedroom close-up, sleeper mouth open, spider on its thread (frame 1 + loop) ──
  const HOOK_CAM = [560, 640];
  const BED = [1090, 860], BS = 2.6;
  const R = -Math.PI / 2 + 0.12, HS = 0.62;
  const MOUTH = [BED[0] + (-215 - 68 * Math.sin(R) * HS) * BS, BED[1] + (-95 + 68 * Math.cos(R) * HS) * BS];
  const SPX = MOUTH[0] - 10, SPY = 300;
  const hookScene = (t, { spLook = 0, spLookY = 0.6, ring = 0, spBob = 0 } = {}) => {
    K.spBedroom(1150, t);
    const b = breath(t);
    K.spBed(BED[0], BED[1], BS, { face: { eyes: 'closed' }, open: 0.55 + 0.45 * b, breathe: b });
    K.spSpider(SPX, SPY + 6 * Math.sin(t * 1.3) - 14 * spBob, 1.1, { t, top: -300, tremble: exhale(t), look: spLook, lookY: spLookY });
    K.hiRing(MOUTH[0], MOUTH[1], 70, 70, ring);
  };

  // ── 1 · HOOK "What happens if you swallow a spider in your sleep?" ──
  {
    const sw = Wx('swallow', 0), sp = Wx('spider', 0), sl = Wx('sleep?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.025, note: 'FRAME 1 = hook: night bedroom close-up, hero asleep on the pillow, mouth open mid-snore, cute spider on a thread high above his face (thread trembles on each exhale = rewatch; tiny BURKE MUSEUM: 0 CASES ON RECORD book on the shelf), all from frame 0; red stamp MYTH? 8 SPIDERS A YEAR slams on at 0.3 s; stamp pulses on "swallow"; spider bobs on "spider"; Z z z on "sleep"',
      draw(lt, d, t) {
        hookScene(t, { spBob: blip(lt, sp, 0.4) });
        K.zzzStill(MOUTH[0] + 110, MOUTH[1] - 110, t, pop(lt, sl, 0.3), 54);
        const sc = lt > 0.3 ? lerp(1.8, 1, eo(seg(lt, 0.3, 0.45))) * (1 + 0.06 * blip(lt, sw, 0.3)) : 0;
        K.stamp('MYTH?\n8 SPIDERS A YEAR', 700, 960, 56, -0.1, sc);
      } });
    cue(0.3, 'slam', { gain: 0.6 }); cue(sw, 'pop', { gain: 0.35 }); cue(sp, 'boing', { gain: 0.35 }); cue(sl, 'pop', { gain: 0.3 });
  }

  // ── 2a · "Your mouth, to a spider:" ──
  {
    const st = at('your', 1), mo = Wx('mouth,', 1) - st, sp = Wx('spider:', 1) - st;
    const Z = [600, 520], ZK = 1.25;
    const zp = (p) => [Z[0] + (p[0] - Z[0]) * ZK, Z[1] + (p[1] - Z[1]) * ZK];
    add({ id: 'S02', at: st, cam: [620, 700], zoom: 0.02, note: 'closer on the same scene (face + spider on screen at the cut); yellow ring round the open mouth on "mouth"; spider looks down + dashed white sight line from spider to mouth on "spider"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(Z[0], Z[1]); ctx.scale(ZK, ZK); ctx.translate(-Z[0], -Z[1]);
        K.spBedroom(1150, t, { shelf: false });
        const b = breath(t);
        K.spBed(BED[0], BED[1], BS, { face: { eyes: 'closed' }, open: 0.55 + 0.45 * b, breathe: b });
        K.spSpider(SPX, SPY + 6 * Math.sin(t * 1.3) - 14 * blip(lt, sp, 0.4), 1.1, { t, top: -300, tremble: exhale(t), lookY: lt > sp ? 1 : 0.3 });
        // the blanket drapes over the bed's edge in this closer view (no mattress/rail edge near the caption)
        ctx.beginPath(); ctx.moveTo(-300, 2400); ctx.lineTo(-300, 950); ctx.quadraticCurveTo(300, 925, 700, 940); ctx.quadraticCurveTo(1000, 950, 1500, 935); ctx.lineTo(1500, 2400); ctx.closePath();
        ctx.fillStyle = '#BFE3F2'; ctx.fill(); ctx.fillStyle = '#9DCBE0'; ctx.fillRect(-300, 985, 1800, 30);
        ctx.restore();
        const m = zp(MOUTH), s0 = zp([SPX, SPY + 70]);
        const sl = seg(lt, sp, sp + 0.3);
        if (sl > 0) { ctx.save(); ctx.setLineDash([18, 16]); line([s0, [lerp(s0[0], m[0], sl), lerp(s0[1], m[1] - 90, sl)]], C.white, 8); ctx.restore(); }
        K.hiRing(m[0], m[1], 90, 90, pop(lt, mo, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + mo, 'pop', { gain: 0.5 }); cue(st + sp, 'boing', { gain: 0.3 });
  }

  // option pills (guess + answer)
  const PA = [540, 900], PB = [540, 1030], PS = 46;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'COZY CAVE', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'BREATHING MONSTER', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2b · GUESS "cozy cave, or breathing monster? Take a guess." ──
  {
    const st = at('cozy', 1), co = Wx('cozy', 1) - st, br = Wx('breathing', 1) - st, ta = Wx('take', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 600], zoom: 0.05, note: 'guess: big cute spider on its thread (on screen at the cut) looking down; A COZY CAVE pill pops on "cozy", B BREATHING MONSTER on "breathing"; both bounce + yellow "?" on "Take"/"guess"',
      draw(lt, d, t) {
        K.spBedroom(1150, t, { shelf: false, window: false });
        const lk = lt < br ? -0.6 : 0.6;
        K.spSpider(540, 430 + 8 * Math.sin(t * 1.5), 2.0, { t, top: -300, lookY: 0.7, look: lk });
        K.pill('?', 860, 260, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        const bo = blip(lt, ta, 0.3) + blip(lt, gu, 0.3);
        pills({ a: pop(lt, co), b: pop(lt, br), ha: blip(lt, co, 0.4) + bo, hb: blip(lt, br, 0.4) + bo });
      } });
    cue(st, 'whoosh'); cue(st + co, 'pop', { gain: 0.7 }); cue(st + br, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 3 · "You've heard it: we swallow eight spiders a year." ──
  {
    const st = at("you've", 2), he = Wx('heard', 2) - st, sw = Wx('swallow', 2) - st, ei = Wx('eight', 2) - st, ye = Wx('year.', 2) - st;
    const GRID = []; for (let r = 0; r < 2; r++) for (let c = 0; c < 4; c++) GRID.push([300 + c * 160, 600 + r * 140]);
    add({ id: 'S04', at: st, cam: [540, 620], zoom: 0.05, note: 'the rumour: hero head (smirking, bottom left) + big speech bubble on screen at the cut; bubble bounces on "heard"; 8 little spider icons pop one by one from "swallow" to "eight" with a counter 1..8; A YEAR? pill on "year"; small MYTH? stamp after "year"',
      draw(lt, d, t) {
        plain();
        K.heroHead(200, 1000, 0.62, { eyes: 'n', mouth: 'smirk', smirk: true, look: 1 });
        K.bubble(570, 590, 820, 560, 300, 920, lerp(0.9, 1, eob(seg(lt, 0, 0.2))) * (1 + 0.05 * blip(lt, he, 0.3)));
        const t0 = sw, t1 = ei - 0.05;
        let n = 0;
        GRID.forEach(([x, y], i) => {
          const a = lerp(t0, t1, i / 7), p = pop(lt, a, 0.22);
          if (p > 0) { n = i + 1; K.spSpider(x, y, 0.42, { t: t + i, sc: p }); }
        });
        if (lt < t0) bigText('?', 570, 590, 220, C.yellow, 0, 1 + 0.06 * blip(lt, he, 0.3));
        if (n > 0) bigText(String(n), 430, 420, 130, C.yellow, 0, 1 + 0.1 * blip(lt, lerp(t0, t1, (n - 1) / 7), 0.2));
        K.pill('A YEAR?', 680, 420, 56, C.ink, C.white, pop(lt, ye));
        K.stamp('MYTH?', 860, 900, 60, -0.15, lt > ye + 0.2 ? lerp(1.8, 1, eo(seg(lt, ye + 0.2, ye + 0.35))) : 0);
      } });
    cue(st, 'whoosh'); cue(st + he, 'pop', { gain: 0.4 });
    for (let i = 0; i < 8; i++) cue(st + lerp(sw, ei - 0.05, i / 7), 'pop', { gain: 0.25 });
    cue(st + ye, 'pop', { gain: 0.6 }); cue(st + ye + 0.2, 'slam', { gain: 0.5 });
  }

  // ── 4 · "Spiders follow bugs, and most beds have none." ──
  {
    const st = at('spiders', 3), bu = Wx('bugs,', 3) - st, be = Wx('beds', 3) - st, no = Wx('none.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.05, note: "spider's eye view: the bed as a huge white quilted plain to the horizon, the spider walking on it (on screen at the cut); thought bubble with a fly on \"bugs\"; BED pill + spider looks around on \"beds\"; NO BUGS signpost pops + red X on the fly on \"none\"",
      draw(lt, d, t) {
        K.spMattress(640);
        const walk = lt < be ? lt : be;
        const sx = 300 + 70 * walk;
        K.spSpider(sx, 980 + 4 * Math.sin(t * 12), 1.15, { t: walk * 1.6 + (lt < be ? 0 : t * 0.15), look: lt > be ? Math.sin((lt - be) * 6) : 0.6, lookY: -0.4 });
        const bp = pop(lt, bu, 0.25);
        K.bubble(640, 700, 340, 240, sx + 60, 880, bp);
        if (bp > 0) K.spFly(640 + 10 * Math.sin(t * 5), 700 + 8 * Math.sin(t * 7), 0.9, { t, sc: bp });
        if (lt > no) K.redX(640, 700, 0.3, 1);
        K.pill('BED', 880, 470, 54, C.ink, C.white, pop(lt, be));
        K.spSign('NO BUGS', 850, 1110, 0.85, pop(lt, no, 0.3), 0.04);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.15 }); cue(st + bu, 'pop', { gain: 0.6 }); cue(st + be, 'pop', { gain: 0.5 }); cue(st + no, 'thud', { gain: 0.6 });
  }

  // ── 5 · RELATABLE "Ever woken up sure something crawled on your face?" ──
  {
    const st = at('ever', 4), wo = Wx('woken', 4) - st, cr = Wx('crawled', 4) - st, fa = Wx('face?', 4) - st;
    const SLAP = { e: [230, -90], h: [96, -292] };
    add({ id: 'S06', at: st, cam: [600, 1110], zoom: 0.02, note: 'relatable: same bedroom, the hero sitting up in bed under the blanket (on screen at the cut, eyes shut); jolts awake (eyes wide, shock lines) on "woken"; a dashed tickle trail wiggles on his cheek on "crawled" (no bug drawn); he slaps his cheek on "face" + yellow "?" (nothing there)',
      draw(lt, d, t) {
        K.spBedroom(1150, t);
        K.spBed(BED[0], BED[1], BS, { sleeper: false });
        const awake = lt > wo, jolt = blip(lt, wo, 0.3);
        const slap = eo(seg(lt, fa - 0.12, fa + 0.05));
        const x = 600, y = 720 - 30 * jolt;
        const tickle = lt > cr && lt < fa ? 1 : 0;
        K.man({ x, y, s: 0.9, sit: true, eyes: awake ? 'wide' : 'closed', mouth: awake ? 'o' : 'flat', brow: awake ? 1 : 0, look: 0.3, arm: K.armPose(K.ARM.down, SLAP, slap) });
        // lap blanket over his legs
        ctx.beginPath(); ctx.moveTo(230, 1100); ctx.lineTo(230, 900); ctx.bezierCurveTo(300, 830, 560, 820, 700, 860); ctx.bezierCurveTo(820, 880, 980, 860, 1100, 840); ctx.lineTo(1100, 1100); ctx.closePath();
        ctx.fillStyle = '#BFE3F2'; ctx.fill(); rr(230, 1050, 870, 50, 0); ctx.fillStyle = '#9DCBE0'; ctx.fill();
        // tickle trail on the cheek (screen-left cheek, head coords (-62, 46))
        if (tickle) {
          const cx = x - 62 * 0.9, cy = y + (-350 + 46) * 0.9, ph = (lt - cr) * 3;
          ctx.save(); ctx.setLineDash([10, 12]); ctx.lineDashOffset = -ph * 40;
          ctx.beginPath(); for (let k = 0; k <= 12; k++) { const u = k / 12, px = cx - 30 + u * 50, py = cy - 40 + u * 70 + Math.sin(u * 9 + ph * 4) * 8; k ? ctx.lineTo(px, py) : ctx.moveTo(px, py); }
          ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); ctx.restore();
        }
        K.shockLines(x, y - 340 * 0.9, 150, awake ? clamp((lt - wo) * 5) * (1 - seg(lt, wo + 0.9, wo + 1.2)) : 0);
        if (lt > fa) K.burst(x + 96 * 0.9 + 20, y - 292 * 0.9, 0.9, 1 - seg(lt, fa + 0.2, fa + 0.5));
        K.pill('?', x + 230, y - 470, 80, C.yellow, C.ink, pop(lt, fa + 0.1, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + wo, 'boing', { gain: 0.45 }); cue(st + cr, 'sparkle', { dur: 0.5, gain: 0.15 }); cue(st + fa, 'slam', { gain: 0.45 }); cue(st + fa + 0.1, 'pop', { gain: 0.4 });
  }

  // x-ray top-down sleeper (lying on his back seen from above, head left): re-hook + vibrations
  const XB = [520, 760], XS = 0.66;
  const xPt = (lx, ly) => [XB[0] + ly * XS, XB[1] - lx * XS];   // man-local → screen
  const HEARTL = [36, -60], LUNGL = [0, -40], MOUTHL = [0, -270];
  const xSleeper = (t, { sq = null, beat = null } = {}) => {
    const b = breath(t), bt = beat ?? Math.pow(Math.max(0, Math.sin(t * 7)), 4);
    ctx.save(); ctx.translate(XB[0], XB[1]); ctx.rotate(-Math.PI / 2); ctx.scale(XS, XS);
    ctx.save(); ctx.globalAlpha = 0.18; rr(-200, -470, 400, 150, 60); ctx.fillStyle = C.white; ctx.fill(); ctx.restore();   // faint pillow
    K.man({ x: 0, y: 0, s: 1, xray: true, lungs: sq ?? (1 - b) * 0.6, eyes: 'closed', mouth: 'o' });
    K.heart(HEARTL[0], HEARTL[1], 0.38, bt);
    ctx.restore();
  };

  // ── 6 · RE-HOOK "But here's the weird part: sleepers are loud." ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, we = Wx('weird', 5) - st, sl = Wx('sleepers', 5) - st, lo = Wx('loud.', 5) - st;
    const ZC = [330, 760], ZY = 700;
    add({ id: 'S07', at: st, cam: [250, 700], zoom: 0.04, note: 'RE-HOOK: hard cut to x-ray film, the sleeper seen from above (whole body x-ray, head normal: eyes shut, mouth open), lungs breathing, heart beating; starts close on head + chest (legs cropped off the right edge), crash zoom further in from "here\'s" to "weird"; yellow "?" on "weird"; body pulses on "sleepers"; white sound rings burst from chest and mouth + 3 volume bars on "loud"',
      draw(lt, d, t) {
        K.xray(t);
        const zk = 1.85 + 0.35 * eio(seg(lt, he - 0.05, we + 0.2));
        ctx.save(); ctx.translate(ZC[0], ZY); ctx.scale(zk, zk); ctx.translate(-ZC[0], -ZC[1]);
        const L = lt > lo ? 1 : 0;
        K.spRipples(...xPt(...HEARTL), t * 1.4, { a: L, r0: 40, reach: 300, col: C.pinkLight, w: 9 });
        K.spRipples(...xPt(...MOUTHL), t * 1.4 + 0.3, { a: L, r0: 40, reach: 260, col: C.white, w: 9 });
        xSleeper(t, { beat: Math.max(Math.pow(Math.max(0, Math.sin(t * 7)), 4), blip(lt, sl, 0.35)) });
        ctx.restore();
        K.pill('?', 830, 260, 90, C.yellow, C.ink, pop(lt, we, 0.3));
        const vb = pop(lt, lo, 0.3);
        if (vb > 0) for (let i = 0; i < 3; i++) { const h = (50 + i * 40) * vb; rr(800 + i * 56, 1130 - h, 38, h, 8); ctx.fillStyle = i === 2 ? C.yellow : C.white; ctx.fill(); }
      } });
    cue(st, 'whoosh'); cue(st + he, 'zip', { gain: 0.35 }); cue(st + we, 'pop', { gain: 0.6 }); cue(st + sl, 'boing', { gain: 0.25 }); cue(st + lo, 'slam', { gain: 0.5 });
  }

  // ── 7 · "Your heartbeat, breathing and snoring send vibrations," ──
  {
    const st = at('your', 6), hb = Wx('heartbeat,', 6) - st, br = Wx('breathing', 6) - st, sn = Wx('snoring', 6) - st, vi = Wx('vibrations,', 6) - st;
    add({ id: 'S08', at: st, cam: [566, 760], zoom: 0.05, note: 'same x-ray sleeper, wider (on screen at the cut); pink rings pulse out from the heart + HEARTBEAT tag on "heartbeat", cyan rings from the lungs + BREATHING tag on "breathing", white rings from the mouth + SNORING tag on "snoring"; on "vibrations" all rings swell big and spread across the whole frame',
      draw(lt, d, t) {
        K.xray(t);
        const big = eo(seg(lt, vi, vi + 0.5));
        const reach = lerp(220, 700, big);
        K.spRipples(...xPt(...HEARTL), t * 1.2, { a: lt > hb ? 1 : 0, r0: 40, reach, col: C.pinkLight, w: 9 });
        K.spRipples(...xPt(...LUNGL), t * 1.0 + 0.4, { a: lt > br ? 1 : 0, r0: 60, reach: reach + 40, col: C.cyan, w: 9 });
        K.spRipples(...xPt(...MOUTHL), t * 1.3 + 0.2, { a: lt > sn ? 1 : 0, r0: 40, reach, col: C.white, w: 9 });
        xSleeper(t, { beat: Math.max(Math.pow(Math.max(0, Math.sin(t * 7)), 4), blip(lt, hb, 0.35)) });
        const hp = xPt(...HEARTL), lp = xPt(...LUNGL), mp = xPt(...MOUTHL);
        K.tag('HEARTBEAT', 760, 450, hp[0] + 10, hp[1] - 40, 46, pop(lt, hb));
        K.tag('BREATHING', 720, 1010, lp[0] + 40, lp[1] + 110, 46, pop(lt, br));
        K.tag('SNORING', 300, 450, mp[0], mp[1] - 60, 46, pop(lt, sn));
      } });
    cue(st, 'whoosh'); cue(st + hb, 'pop', { gain: 0.6 }); cue(st + br, 'pop', { gain: 0.6 }); cue(st + sn, 'pop', { gain: 0.6 }); cue(st + vi, 'slide', { dur: 0.6, gain: 0.35 });
  }

  // ── 8 · "and that's how spiders sense danger." ──
  {
    const st = at('and', 7), sp = Wx('spiders', 7) - st, se = Wx('sense', 7) - st, da = Wx('danger.', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 560], zoom: 0.07, note: 'big cute spider on its thread (on screen at the cut), white vibration arcs rolling up from below, the thread trembling; spider bobs on "spiders"; red bars light on every leg + eyes go wide on "sense"; red warning triangle pops on "danger"',
      draw(lt, d, t) {
        K.spBedroom(1150, t, { shelf: false, window: false });
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, 1420); ctx.clip();   // arcs stay above the caption
        K.spRipples(540, 1400, t * 0.9, { n: 4, r0: 260, reach: 800, col: C.white, w: 12, sy: 0.55, a: 0.9 });
        ctx.restore();
        const al = eo(seg(lt, se, se + 0.25));
        K.spSpider(540 + 6 * Math.sin(t * 40) * al, 520 - 16 * blip(lt, sp, 0.35), 2.1, { t, top: -300, tremble: 0.6 + 0.4 * al, alert: al, lookY: 0.8 });
        K.warning(850, 260, 0.55 * pop(lt, da, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + sp, 'boing', { gain: 0.3 }); cue(st + se, 'alarm', { dur: 0.6, gain: 0.25 }); cue(st + da, 'slam', { gain: 0.5 });
  }

  // ── 9a · ANSWER "Answer: breathing monster." ──
  const CMT = [540, 160];
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, br = Wx('breathing', 8) - st, mo = Wx('monster.', 8) - st;
    const FC = [540, 560], FS = 1.7;
    add({ id: 'S10', at: st, cam: [540, 620], zoom: 0.04, note: "ANSWER: the spider's view of the sleeping face, huge, mouth open, rumble lines + breath rings (on screen at the cut) with both A/B pills; small alarmed spider top right; COMMENT A OR B pill pops on \"Answer\" (never voiced, full size ~1.6 s); pill B flashes on \"breathing\"; on \"monster\" pill A dims, pill B gets the green check and the face rumbles harder",
      draw(lt, d, t) {
        K.spBedroom(1150, t, { shelf: false, window: false });
        const m = eo(seg(lt, mo, mo + 0.3)), b = breath(t), sh = (1 + 2 * m) * Math.sin(t * 38) * 3;
        K.spRipples(FC[0], FC[1] + 130, t * 1.3, { n: 3, r0: 160, reach: 260 + 120 * m, col: C.white, w: 10, a: 0.7 });
        K.heroHead(FC[0] + sh, FC[1], FS, { eyes: 'closed', mouth: 'none', frown: true });
        const o = 0.6 + 0.4 * b + 0.3 * m;
        ctx.save(); ctx.translate(FC[0] + sh, FC[1]); ctx.scale(FS, FS); ctx.translate(0, -12);
        ell2(0, 82, 22 + 6 * o, 12 + 24 * o, C.mouth); ell2(0, 90 + 12 * o, 12, 4 + 5 * o, C.pink);
        ctx.restore();
        K.shockLines(FC[0], FC[1] - 40, 270, 0.5 + 0.5 * m);
        K.spSpider(905, 345, 0.55, { t, alert: 1, lookY: 0.6, look: -0.6 });
        pills({ hb: blip(lt, br, 0.4) + blip(lt, mo, 0.4), check: pop(lt, mo, 0.3), dimA: eo(seg(lt, mo, mo + 0.3)) });
        K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, pop(lt, an + 0.1, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.45 }); cue(st + an + 0.1, 'pop', { gain: 0.4 }); cue(st + br, 'pop', { gain: 0.4 }); cue(st + mo, 'pop', { gain: 0.7 }); cue(st + mo + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 });
  }
  function ell2(x, y, rx, ry, col) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); ctx.fillStyle = col; ctx.fill(); }

  // ── 9b · "Spiders won't willingly come near." ──
  {
    const st = at('spiders', 8), wo = Wx("won't", 8) - st, wi = Wx('willingly', 8) - st, ne = Wx('near.', 8) - st;
    const B2 = [700, 900], S2 = 1.5;
    const M2 = [B2[0] + (-215 - 68 * Math.sin(R) * HS) * S2, B2[1] + (-95 + 68 * Math.cos(R) * HS) * S2];
    const H2 = [B2[0] - 215 * S2, B2[1] - 95 * S2];
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.05, note: 'wider bedroom, the hero asleep mouth open, breath rings rolling off him, the spider hanging above (on screen at the cut); spider zips up its thread to the ceiling on "won\'t"; looks back on "willingly"; red dashed keep-out ring round the sleeper\'s head on "near"',
      draw(lt, d, t) {
        K.spBedroom(1150, t, { shelf: false });
        const b = breath(t);
        K.spRipples(H2[0] + 60, H2[1], t * 1.2, { n: 3, r0: 160, reach: 220, col: C.white, w: 8, a: 0.6 });
        K.spBed(B2[0], B2[1], S2, { face: { eyes: 'closed' }, open: 0.55 + 0.45 * b, breathe: b });
        const up = eio(seg(lt, wo, wo + 0.4));
        const sy = lerp(470, 175, up);
        K.spSpider(M2[0], sy, 0.8, { t, top: -300, tremble: exhale(t), alert: up, lookY: lt > wi ? 1 : -1 });
                if (up > 0.05 && up < 0.95) { ctx.save(); ctx.globalAlpha = 0.8; for (const k of [-1, 1]) line([[M2[0] + k * 40, sy + 120], [M2[0] + k * 40, sy + 220]], C.white, 6); ctx.restore(); }
        const ring = pop(lt, ne, 0.3);
        if (ring > 0) { ctx.save(); ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 40; ctx.globalAlpha = clamp(ring); ctx.beginPath(); ctx.arc(H2[0] + 40, H2[1], 250 * ring, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = C.red; ctx.stroke(); ctx.restore(); }
      } });
    cue(st, 'whoosh'); cue(st + wo, 'zip', { gain: 0.5 }); cue(st + wi, 'pop', { gain: 0.3 }); cue(st + ne, 'thud', { gain: 0.5 });
  }

  // ── 10 · "And science has never recorded a single case." ──
  {
    const st = at('and', 9), sc = Wx('science', 9) - st, ne = Wx('never', 9) - st, re = Wx('recorded', 9) - st, ca = Wx('case.', 9) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.05, note: 'stack of medical clipboards (first one in place at the cut) deals in by "science"; a magnifier lens sweeps across the pages on "recorded" (they stay blank); big red 0 CASES stamp slams on "case"',
      draw(lt, d, t) {
        plain();
        K.studyStack(540, 660, 0.88, lerp(0.34, 1, seg(lt, 0, sc + 0.3)));
        const sw = seg(lt, re - 0.1, ca);
        if (sw > 0 && sw < 1) { const lx = lerp(330, 750, sw), ly = 720 + 60 * Math.sin(sw * 6); K.lens(lx, ly, 95, 1, null, C.white); line([[lx + 76, ly + 76], [lx + 150, ly + 150]], C.ink, 26); }
        K.stamp('0 CASES', 540, 640, 120, -0.12, lt > ca ? lerp(1.9, 1, eo(seg(lt, ca, ca + 0.16))) : 0);
        K.pill('NEVER', 540, 1080, 50, C.ink, C.white, pop(lt, ne));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'thud', { gain: 0.3 }); cue(st + sc, 'thud', { gain: 0.4 }); cue(st + ne, 'pop', { gain: 0.4 }); cue(st + re, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + ca, 'slam', { gain: 0.7 });
  }

  // ── 11a · TEASE "Next Body File:" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, fi = Wx('file:', 10) - st;
    const B3 = [500, 860], S3 = 1.08;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.05, note: 'tease (cut on "Next"): wide night bedroom, the hero asleep mouth open in the whole bed (on screen at the cut); yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; he rolls and his foot (under the blanket) kicks the footboard on "File" (yellow burst, thud)',
      draw(lt, d, t) {
        K.spBedroom(1150, t, { shelf: false });
        const b = breath(t), k = blip(lt, fi - 0.1, 0.45);
        K.spBed(B3[0], B3[1], S3, { face: { eyes: 'closed', frown: lt > fi }, open: 0.55 + 0.45 * b, breathe: b, foot: k });
        K.burst(B3[0] + 420 * S3, B3[1] - 100 * S3, 0.8, lt > fi ? 1 - seg(lt, fi + 0.15, fi + 0.5) : 0);
        K.pill('NEXT', 360, 200, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(360, 330, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'pop', { gain: 0.4 }); cue(st + fi, 'thud', { gain: 0.6 });
  }

  // ── 11b · "why bruises turn purple," ──
  {
    const st = at('why', 10), br = Wx('bruises', 10) - st, tu = Wx('turn', 10) - st, pu = Wx('purple,', 10) - st;
    add({ id: 'S14', at: st, cam: [560, 640], zoom: 0.06, note: 'close-up of his shin (on screen at the cut, faint red mark where it hit); the bruise spreads on "bruises"; three colour swatches (grey placeholders) pop on "turn"; the bruise + first swatch turn purple on "purple"',
      draw(lt, d, t) {
        plain();
        const g = eo(seg(lt, br, br + 0.35)), pp = eo(seg(lt, pu, pu + 0.3));
        K.spShin(560, 600, 0.75, { stage: pp, bruise: lerp(0.35, 1, g) });
        const sp = pop(lt, tu, 0.3);
        [340, 540, 740].forEach((x, i) => K.spSwatch(x, 960, 66, i + 1, i === 0 ? pp : 0, sp));
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.4 }); cue(st + tu, 'pop', { gain: 0.4 }); cue(st + pu, 'pop', { gain: 0.6 });
  }

  // ── 11c · LOOP "green, then yellow." (back to the exact frame-1 picture) + end card ──
  {
    const st = at('green,', 10), gr = Wx('green,', 10) - st, ye = Wx('yellow.', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 picture (sleeper + spider on its thread; scene clock t - T_LAST so the last frame = frame 1, no push, main.js punch-in cancelled); end card from ~0.05 s: BODY FILES + FOLLOW top left, bruise badge + NEXT top right; the badge bruise turns green on "green", yellow on "yellow"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        const stg = 1 + eo(seg(lt, gr, gr + 0.25)) + eo(seg(lt, ye, ye + 0.25));
        K.spBruiseBadge(900, 160, 0.55, pop(lt, 0.05, 0.3) * (1 + 0.08 * blip(lt, gr, 0.3) + 0.08 * blip(lt, ye, 0.3)), stg);
        K.pill('NEXT', 900, 285, 36, C.yellow, C.ink, pop(lt, 0.12, 0.3));
        badge(235, 95, pop(lt, 0.05, 0.3), 34);
        K.followPill(225, 180, pop(lt, 0.25), t, 36);
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + gr, 'pop', { gain: 0.4 }); cue(st + 0.25, 'pop', { gain: 0.4 }); cue(st + ye, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
