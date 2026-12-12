// WHAT HAPPENS WHEN YOU GET A BRUISE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): side view, living room. The hero (towel round his neck, wet hair: the next topic is
// planted in frame 1) smacks his shin on the corner of a coffee table, mid-wince; yellow burst on the shin, BONK!, and an
// x-ray lens over the shin showing the vessel cracked and a purple blot pooling. Scene clock τ: S01 draws τ = t, the last
// shot draws τ = t - T_LAST (he walks in and hits the same corner on the last frame), so last frame = frame 0 + end card.
// Cuts sit on caption-chunk starts (word start - 0.05) so no caption runs past a cut.
// Guess (S03): A ROTTING / B EATEN pills on "rotting" / "eaten". Re-hook (S08): hard cut to a flipping calendar, then a
// crash zoom into the bruise turning green. Answer (S11): check on B on "eaten", COMMENT A OR B pill (22.67-24.3, never
// voiced). Rewatch: BILIVERDIN / BILIRUBIN tags on the pigment blobs (S12); HEME OXYGENASE book on the coffee table.
// Tease (S14, from "Next"): wet-haired hero at a frosty WINTER window, ice-cube foot icon on "Scientists".
// words.json fixed by hand (Whisper glitches, checked on the waveform): When 2.26-2.38, it 2.42, The 5.99-6.10,
// Answer 22.52-22.92, eaten 23.00-23.34, Cleanup 23.76-24.08, Next 28.25-28.46, Body 28.50, wet 29.37-29.52, hair 29.54,
// Scientists 30.60-31.08, chilled 31.22, people's 31.58, feet 32.06.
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
  const screen = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };   // draw in screen px (ignores the camera)
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the hook set: side-view living room, coffee table, the hero walking into its corner (τ < 0), impact at τ = 0 ──
  const HOOK_CAM = [540, 900], FLOOR = 1100, HS = 0.85, X0 = 330, Y0 = FLOOR - 503 * HS, TABLE_X = 486;
  const LENS = [790, 470], LR = 185;
  const lounge = (fl = FLOOR) => {
    K.tbFloorRoom(fl);
    rr(560, 150, 300, 200, 14); ctx.fillStyle = C.ink; ctx.fill(); rr(574, 164, 272, 172, 6); ctx.fillStyle = C.sky; ctx.fill();   // picture (behind the lens)
    ctx.beginPath(); ctx.moveTo(574, 336); ctx.lineTo(650, 250); ctx.lineTo(708, 300); ctx.lineTo(760, 262); ctx.lineTo(846, 336); ctx.closePath(); ctx.fillStyle = C.leaf; ctx.fill();
  };
  const hookPose = (tau) => {
    if (tau < 0) {   // walking in from the left, the near leg swinging forward into the corner at τ = 0
      const ph = Math.PI / 2 + 7.2 * tau, sn = Math.sin(ph), cs = Math.cos(ph);
      return { x: X0 + 120 * tau, y: Y0 + 10 * (1 - Math.abs(sn)),
        p: { nh: 0.16 + 0.44 * sn, nk: 0.3 + 0.25 * sn + 0.3 * Math.max(0, cs), fh: -0.06 - 0.22 * sn, fk: 0.05 + 0.45 * Math.max(0, -cs) * 0 + 0.3 * Math.max(0, -sn),
          na: -0.5 * sn, ne: 0.35, fa: 0.5 * sn, fe: 0.35, lean: 0.06, eyes: 'n', mouth: 'smile' } };
    }
    const sh = Math.sin(tau * 70) * 7 * Math.max(0, 1 - tau * 2.5), hunch = eio(seg(tau, 0.15, 0.6));
    return { x: X0 + sh, y: Y0,
      p: { nh: 0.6, nk: 0.55, fh: -0.28, fk: 0.05, na: lerp(-0.5, -1.2, hunch), ne: lerp(0.35, 1.2, hunch), fa: lerp(0.5, 1.1, hunch), fe: lerp(0.35, -0.2, hunch),
        lean: lerp(0.06, 0.22, hunch), eyes: 'squeeze', mouth: tau > 0.9 ? 'grit' : 'o', brow: 1 } };
  };
  const hookScene = (tau, { ring = 0, bump = 0 } = {}) => {
    lounge();
    const hp = hookPose(tau);
    const hit = tau >= 0;
    K.brTable(TABLE_X, FLOOR, HS, { len: 900, book: 'HEME OXYGENASE', bookX: 250, shake: hit ? Math.sin(tau * 80) * 5 * Math.max(0, 1 - tau * 4) : 0 });
    const r = K.brWalker(hp.x, hp.y, HS, { ...hp.p, towel: true, wet: 1, t: tau, bruise: { stage: lerp(0.4, 1, seg(tau, 1.3, 2)), a: hit ? eo(seg(tau, 1.2, 1.7)) : 0, size: 0.9 } });
    // x-ray lens over the shin: vessel cracked + blood pooling purple (intact before the hit)
    const sx = r.shin[0], sy = r.shin[1];
    ctx.save(); ctx.globalAlpha = 0.9; line([[sx - 4, sy - 10], [LENS[0] - LR * 0.72, LENS[1] + LR * 0.7]], C.ink, 7); line([[sx + 8, sy - 6], [LENS[0] - LR * 0.05, LENS[1] + LR + 10]], C.ink, 7); ctx.restore();
    circle(sx, sy - 6, 14, C.ink); circle(sx, sy - 6, 8, C.cyan);
    const leak = hit ? 0.3 + 0.7 * eo(seg(tau, 0, 2.0)) : 0;
    K.lens(LENS[0], LENS[1], LR, 1 + 0.06 * bump, () => {
      K.brXSkin(0, 30, 420, 470, { crack: hit ? 1 : 0, leak, purple: hit ? 0.55 + 0.45 * seg(tau, 0, 1.6) : 0, t: tau, flow: hit ? 0.3 : 1, tint: 0.8 });
    }, C.xnavy);
    ctx.save(); ctx.beginPath(); ctx.arc(LENS[0], LENS[1], LR + 8, 0, Math.PI * 2); ctx.lineWidth = 8; ctx.strokeStyle = C.cyan; ctx.stroke(); ctx.restore();
    K.hiRing(LENS[0], LENS[1], LR + 34, LR + 34, ring);
    if (hit) {
      const b = 1 - seg(tau, 0.45, 0.9);
      K.burst(sx + 10, sy - 8, 1.25, b);
      bigText('BONK!', 770, 745, 104, C.yellow, -0.1, lerp(1.15, 1, eo(seg(tau, 0, 0.2))) * (1 - seg(tau, 1.0, 1.25)));
    }
    return r;
  };

  // ── 1 · HOOK "What happens when you get a bruise?" ──
  {
    const ha = Wx('happens', 0), br = Wx('bruise?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = hook: side view, the towel + wet-hair hero smacks his shin on the coffee-table corner mid-wince (eyes squeezed, mouth O), yellow burst + BONK! + x-ray lens on the shin (cracked vessel, purple blot pooling) all at frame 0; lens bumps on "happens"; purple patch shows on the shin + yellow ring round the lens on "bruise"',
      draw(lt, d, t) { hookScene(t, { ring: blip(lt, br, 0.7), bump: blip(lt, ha, 0.3) }); } });
    cue(0.0, 'slam', { gain: 0.8 }); cue(0.05, 'thud', { gain: 0.5 }); cue(ha, 'pop', { gain: 0.3 }); cue(br, 'pop', { gain: 0.55 });
  }

  // bruise macro (skin close-up) helper
  const BZ = [540, 640];
  const macro = (stage, { rx = 300, ry = 250, cx = BZ[0], cy = BZ[1] } = {}) => { K.brSkinField(); K.brBruise(cx, cy, rx, ry, stage, { seed: 1.7 }); };

  // ── 2a · "When it turns green," ──
  {
    const st = at('when', 1), gr = Wx('green,', 1) - st;
    add({ id: 'S02', at: st, cam: BZ, zoom: 0.1, note: 'skin close-up: big purple bruise patch fills the upper frame at the cut; it turns green (rim first) on "green"',
      draw(lt) { macro(lerp(1, 2, eio(seg(lt, gr - 0.15, gr + 0.35)))); } });
    cue(st, 'whoosh'); cue(st + gr - 0.1, 'sparkle', { dur: 0.5, gain: 0.35 });
  }

  // option pills (guess + answer)
  const PA = [540, 880], PB = [540, 1010], PS = 50;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'ROTTING', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'EATEN', PB[0], PB[1], PS, { sc: b, hi: hb, check });
  };

  // ── 2b · GUESS "is your blood rotting, or being eaten? Guess." ──
  {
    const st = at('is', 1), ro = Wx('rotting,', 1) - st, ea = Wx('eaten?', 1) - st, gu = Wx('guess.', 1) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.05, note: 'guess: the green bruise patch (smaller, upper half) on screen at the cut; A ROTTING pops on "rotting" (wavy stink lines blip), B EATEN on "eaten" (a tiny bite notch blip); both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        macro(2, { rx: 230, ry: 190, cy: 470 });
        const sk = blip(lt, ro, 0.8);
        if (sk > 0) { ctx.save(); ctx.globalAlpha = sk; for (const k of [-1, 0, 1]) { ctx.beginPath(); for (let i = 0; i <= 12; i++) { const yy = 300 - i * 14, xx = 540 + k * 90 + Math.sin(i * 0.9 + t * 8) * 14; i ? ctx.lineTo(xx, yy) : ctx.moveTo(xx, yy); } ctx.strokeStyle = '#668F44'; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.stroke(); } ctx.restore(); }
        K.pill('?', 800, 330, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        const bo = blip(lt, gu, 0.3);
        pills({ a: pop(lt, ro), b: pop(lt, ea), ha: blip(lt, ro, 0.4) + bo, hb: blip(lt, ea, 0.4) + bo });
      } });
    cue(st, 'whoosh'); cue(st + ro, 'pop', { gain: 0.7 }); cue(st + ea, 'pop', { gain: 0.7 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // x-ray cross-section frame (S04-S06)
  const XS = { x: 540, y: 640, w: 860, h: 820 };
  // ── 3 · "The hit breaks blood vessels under your skin," ──
  let XR = null;
  {
    const st = at('the', 2), hi = Wx('hit', 2) - st, br = Wx('breaks', 2) - st, ve = Wx('vessels', 2) - st, sk = Wx('skin,', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.06, note: 'x-ray cross-section (skin lid on top, vessel with red cells flowing) on screen at the cut; yellow burst on the skin on "hit"; the vessel wall cracks open like a pipe on "breaks" and cells spill; BLOOD VESSEL tag on "vessels"; SKIN pill + yellow skin outline on "skin"',
      draw(lt, d, t) {
        K.xray(t);
        const cr = eo(seg(lt, br, br + 0.25));
        XR = K.brXSkin(XS.x, XS.y, XS.w, XS.h, { crack: cr, leak: 0.45 * eo(seg(lt, br + 0.1, br + 1.8)), flow: 1 - 0.6 * cr, t, lid: blip(lt, sk, 0.6) });
        K.burst(XS.x, XS.y - XS.h / 2 + 70, 1.3, blip(lt, hi, 0.45));
        K.pill('BLOOD VESSEL', 540, 1000, 48, C.red, C.white, pop(lt, ve));
        K.pill('SKIN', 840, 300, 48, C.ink, C.white, pop(lt, sk));
      } });
    cue(st, 'whoosh'); cue(st + hi, 'thud', { gain: 0.6 }); cue(st + br, 'slam', { gain: 0.6 }); cue(st + ve, 'pop', { gain: 0.5 }); cue(st + sk, 'pop', { gain: 0.5 });
  }

  // ── 4a · "and blood pools," ──
  {
    const st = at('and', 3), po = Wx('pools,', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 560], zoom: 0.1, note: 'same cross-section, pushing in: the pool spreads under the sealed skin on "pools" (skin lid flashes yellow: nothing gets out)',
      draw(lt, d, t) {
        K.xray(t);
        K.brXSkin(XS.x, XS.y, XS.w, XS.h, { crack: 1, leak: lerp(0.45, 1, eo(seg(lt, po - 0.2, po + 0.6))), flow: 0.4, t, lid: blip(lt, po + 0.1, 0.8), tint: 0.7 });
      } });
    cue(st, 'whoosh'); cue(st + po, 'slide', { dur: 0.6, gain: 0.35 });
  }

  // ── 4b · "turning purple as it loses oxygen." ──
  {
    const st = at('turning', 3), pu = Wx('purple', 3) - st, lo = Wx('loses', 3) - st, ox = Wx('oxygen.', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 900], zoom: 0.06, note: 'close on the pool (big, fills the frame) on screen at the cut: the pooled cells darken red → purple on "purple"; white O2 bubbles float up off them on "loses"; O2 pill on "oxygen"',
      draw(lt, d, t) {
        K.xray(t);
        K.brXSkin(540, 680, 1300, 1400, { crack: 1, leak: 1, flow: 0.3, t, purple: eio(seg(lt, pu - 0.1, pu + 0.8)), o2: eo(seg(lt, lo - 0.1, lo + 0.3)), tint: 0.9, frame: false, bub: 34 });
        K.pill('LOSING O2', 540, 1000, 50, C.white, C.ink, pop(lt, ox));
      } });
    cue(st, 'whoosh'); cue(st + pu, 'sparkle', { dur: 0.7, gain: 0.3 }); cue(st + lo, 'bubbles', { dur: 1.0, gain: 0.35 }); cue(st + ox, 'pop', { gain: 0.5 });
  }

  // ── 5 · RELATABLE "Ever found one with no clue where it came from?" ──
  {
    const st = at('ever', 4), fo = Wx('found', 4) - st, cl = Wx('clue', 4) - st, wh = Wx('where', 4) - st, fr = Wx('from?', 4) - st;
    const FL = 1140, MS = 0.78, MY = FL - 652 * MS;
    add({ id: 'S07', at: st, cam: [540, 1110], zoom: 0.05, note: 'relatable: living room later, the hero (front view, shorts) looks down at a purple bruise on his shin, on screen at the cut; yellow ring on it on "found"; big "?" over his head on "clue"; he looks left (coffee table "?") on "where", right (door "?") on "from"',
      draw(lt, d, t) {
        lounge(FL);
        K.brTable(110, FL, 0.55, { len: 260 });
        K.hrDoor(870, FL, 0.45);
        const look = lt < wh ? 0 : lt < fr ? -eo(seg(lt, wh, wh + 0.15)) : lerp(-1, 1, eo(seg(lt, fr, fr + 0.15)));
        const down = lt < cl ? 1 : 1 - eo(seg(lt, cl, cl + 0.2));
        const bz = K.brShortsMan({ x: 540, y: MY, s: MS, arm: K.ARM.hip, armL: K.ARM.hip, look, lookY: down, eyes: 'n', mouth: lt > cl ? 'o' : 'flat', brow: lt > cl ? 0.8 : 0.3, bruise: { stage: 1 } });
        K.hiRing(bz[0], bz[1], 62, 74, pop(lt, fo, 0.25));
        K.pill('?', 540, 170, 96, C.yellow, C.ink, pop(lt, cl) * (1 + 0.06 * Math.sin(lt * 9)));
        K.pill('?', 240, 900, 56, C.white, C.ink, pop(lt, wh, 0.25));
        K.pill('?', 870, 640, 56, C.white, C.ink, pop(lt, fr, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + fo, 'pop', { gain: 0.5 }); cue(st + cl, 'boing', { gain: 0.4 }); cue(st + wh, 'pop', { gain: 0.35 }); cue(st + fr, 'pop', { gain: 0.35 });
  }

  // ── 6a · RE-HOOK "But here's the weird part:" (hard cut to a flipping calendar) ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, we = Wx('weird', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 620], zoom: 0.08, note: 'RE-HOOK: hard cut to a yellow backdrop, a wall calendar on screen at the cut; its pages start flipping fast on "here\'s" (days crossed off); purple bruise sticker on the page corner; yellow-ink "?!" pops on "weird"',
      draw(lt, d, t) {
        plain(C.yellow);
        const fl = lt > he ? (lt - he) * 5 : 0;
        K.brCalPage(540, 700, 1.35, { flip: fl, marks: Math.min(14, Math.floor(fl)) });
        K.brBruise(790, 930, 64, 54, 1, { seed: 4 });
        K.pill('?!', 840, 300, 80, C.ink, C.yellow, pop(lt, we));
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(Wx("here's", 5) + k * 0.2, 'tock', { gain: 0.3 });
    cue(Wx('weird', 5), 'pop', { gain: 0.6 });
  }

  // ── 6b · "days later, it turns green." (crash zoom into the bruise) ──
  {
    const st = at('days', 5), da = Wx('days', 5) - st, gr = Wx('green.', 5) - st;
    add({ id: 'S09', at: st, cam: BZ, zoom: 0.22, note: 'crash zoom into the skin: big purple bruise on screen at the cut; DAYS LATER pill on "days"; it turns green (rim first) on "green"',
      draw(lt) {
        macro(lerp(1, 2, eio(seg(lt, gr - 0.2, gr + 0.4))));
        screen(() => K.pill('DAYS LATER', 540, 190, 60, C.ink, C.white, pop(lt, da, 0.25)));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + gr - 0.1, 'sparkle', { dur: 0.6, gain: 0.35 });
  }

  // ── 7 · "Then yellow, then gone, mostly within two weeks." ──
  {
    const st = at('then', 6), ye = Wx('yellow,', 6) - st, go = Wx('gone,', 6) - st, mo = Wx('mostly', 6) - st, tw = Wx('two', 6) - st, wk = Wx('weeks.', 6) - st;
    add({ id: 'S10', at: st, cam: BZ, zoom: 0.05, note: 'same skin close-up: green bruise on screen at the cut, turns yellow on "yellow", fades to clean skin on "gone" (sparkle); a two-week strip slides in on "mostly" and fills across; 2 WEEKS pill on "two"',
      draw(lt, d, t) {
        const sg = lt < go - 0.1 ? lerp(2, 3, eio(seg(lt, ye - 0.15, ye + 0.3))) : lerp(3, 4, eio(seg(lt, go - 0.1, go + 0.45)));
        macro(sg);
        const sp = blip(lt, go + 0.2, 0.6);
        if (sp > 0) for (const [dx, dy, r] of [[-160, -90, 40], [140, -40, 52], [10, 120, 34]]) K.sparkle4(BZ[0] + dx, BZ[1] + dy, r * sp, 1);
        const sl = eo(seg(lt, mo - 0.1, mo + 0.25));
        if (sl > 0) K.brWeekStrip(540, lerp(1400, 760, sl), 860, eio(seg(lt, mo, wk + 0.1)));
        K.pill('2 WEEKS', 540, 580, 72, C.yellow, C.ink, pop(lt, tw));
      } });
    cue(st, 'whoosh'); cue(st + ye - 0.1, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(st + go, 'sparkle', { dur: 0.6, gain: 0.45 }); cue(st + mo, 'slide', { dur: 0.3, gain: 0.3 });
    for (let k = 0; k < 7; k++) cue(st + mo + 0.1 + k * (wk - mo) / 7, 'tock', { gain: 0.2 }); cue(st + tw, 'pop', { gain: 0.6 });
  }

  // ── 8 · "So what's doing that?" (slow push, shadowy suspects inside the patch) ──
  {
    const st = at('so', 7), wh = Wx("what's", 7) - st, th = Wx('that?', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 600], zoom: 0.12, note: 'green-yellow bruise patch with a magnifier lens on it, on screen at the cut: inside the lens dark blob silhouettes crawl about (the suspects); lens bumps on "what\'s"; yellow "?" on "that"',
      draw(lt, d, t) {
        macro(2.5, { rx: 320, ry: 270 });
        K.lens(560, 600, 230, 1 + 0.05 * blip(lt, wh, 0.3), () => {
          ctx.fillStyle = K.brStageCol(2.5)[0]; ctx.fillRect(-240, -240, 480, 480);
          for (let i = 0; i < 4; i++) { const an = t * 0.9 + i * 1.6; K.brSilhouette(Math.cos(an) * 110, Math.sin(an * 1.3) * 90, 62 - i * 6, t + i, 0.75, i * 2); }
        }, C.white);
        K.pill('?', 830, 340, 90, C.yellow, C.ink, pop(lt, th));
      } });
    cue(st, 'whoosh'); cue(st + wh, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + th, 'boing', { gain: 0.4 });
  }

  const CMT = [540, 175];
  const comment = (t) => { const a = t - Wx('answer:', 8); if (a < 0.15 || t > 24.35) return; screen(() => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.ink, C.yellow, eob(seg(a, 0.15, 0.35)))); };
  // ── 9a · ANSWER "Answer: eaten." ──
  {
    const st = at('answer:', 8), ea = Wx('eaten.', 8) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.05, note: 'ANSWER: x-ray, a big cute cleanup cell (macrophage) + both A/B pills on screen at the cut; a purple blood cell drifts toward it; it gulps the cell and pill B gets the green check (A dims) on "eaten"; COMMENT A OR B pill from 22.67 to 24.35 (never voiced)',
      draw(lt, d, t) {
        K.xray(t);
        const g = lt < ea - 0.1 ? 0.6 * eo(seg(lt, 0.2, ea - 0.1)) : 1 - eo(seg(lt, ea + 0.15, ea + 0.4));
        const u = eio(seg(lt, 0.1, ea + 0.05));
        if (u < 1) K.brRBC(lerp(140, 400, u), lerp(420, 520, u), 46 * (1 - 0.5 * seg(u, 0.8, 1)), K.brStageCol(1)[0], lt);
        K.brMacro(560, 500, 220, { gulp: g, t, dir: -1, chew: lt > ea + 0.4 ? lt : 0, full: lt > ea ? K.brStageCol(1)[0] : null });
        pills({ check: pop(lt, ea, 0.3), dimA: eo(seg(lt, ea, ea + 0.3)), hb: blip(lt, ea, 0.4) });
        comment(t);
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.4 }); cue(st + ea, 'gulp', { gain: 0.6 }); cue(st + ea + 0.05, 'pop', { gain: 0.7 }); cue(st + ea + 0.1, 'sparkle', { dur: 0.4, gain: 0.3 });
  }

  // ── 9b · "Cleanup cells turn the blood green, then yellow." ──
  {
    const st = at('cleanup', 8), ce = Wx('cells', 8) - st, bl = Wx('blood', 8) - st, gr = Wx('green,', 8) - st, ye = Wx('yellow.', 8) - st;
    const M = [600, 600];
    add({ id: 'S13', at: st, cam: [560, 640], zoom: 0.05, note: 'x-ray (+ FOLLOW pill top centre from 24.6 s, after the COMMENT pill): the cleanup cell (centre) munching a line of purple blood cells drifting in from the left, two smaller cleanup cells beside it, on screen at the cut; CLEANUP CELLS pill on "cells"; green blobs tagged BILIVERDIN pop out of it on "green", yellow blobs tagged BILIRUBIN on "yellow" (rewatch detail)',
      draw(lt, d, t) {
        K.xray(t);
        for (let i = 0; i < 5; i++) { const u = ((lt * 0.55 + i / 5) % 1); if (u > 0.92) continue; K.brRBC(lerp(-60, M[0] - 170, u), M[1] + 30 + Math.sin(i * 2 + lt * 3) * 20, 38, K.brStageCol(1)[0], i + lt); }
        K.brMacro(830, 360, 100, { t: t + 2, dir: -1, seed: 3, chew: lt });
        K.brMacro(250, 930, 100, { t: t + 4, dir: 1, seed: 5, look: 1 });
        K.brMacro(M[0], M[1], 200, { gulp: 0.35 + 0.35 * Math.sin(lt * 7), t, dir: -1, full: K.brStageCol(1)[0] });
        K.pill('CLEANUP CELLS', 540, 1030, 50, C.white, C.ink, pop(lt, ce));
        const G = [[790, 700, 0], [880, 590, 0.12], [720, 820, 0.22]], Y = [[340, 330, 0], [470, 250, 0.12], [230, 430, 0.22]];
        G.forEach(([x, y, dl], i) => { const p = pop(lt, gr + dl, 0.35); if (p > 0) K.brPigment(lerp(M[0] + 80, x, clamp(p)), lerp(M[1], y, clamp(p)) + Math.sin(lt * 3 + i) * 6, 42, '#86B05E', { label: i === 0 ? 'BILIVERDIN' : '', size: 26, sc: p }); });
        Y.forEach(([x, y, dl], i) => { const p = pop(lt, ye + dl, 0.35); if (p > 0) K.brPigment(lerp(M[0] - 40, x, clamp(p)), lerp(M[1] - 80, y, clamp(p)) + Math.sin(lt * 3 + i) * 6, 42, C.yellow, { label: i === 0 ? 'BILIRUBIN' : '', size: 26, sc: p }); });
        comment(t);
        if (t > 24.6) screen(() => K.followPill(540, 175, pop(t, 24.6, 0.3), t, 44));
      } });
    cue(st, 'whoosh'); cue(st + ce, 'pop', { gain: 0.5 }); cue(24.6, 'pop', { gain: 0.35 }); cue(st + bl, 'gulp', { gain: 0.4 }); cue(st + gr, 'pop', { gain: 0.6 }); cue(st + gr + 0.12, 'pop', { gain: 0.4 }); cue(st + ye, 'pop', { gain: 0.6 }); cue(st + ye + 0.12, 'pop', { gain: 0.4 });
  }

  // ── 10 · SHARE "Send this to your clumsiest friend." ──
  {
    const st = at('send', 9), se = Wx('send', 9) - st, cl = Wx('clumsiest', 9) - st, fr = Wx('friend.', 9) - st;
    add({ id: 'S14', at: st, cam: [600, 700], zoom: 0.05, note: 'share: the hero (head + shoulders, smirking) holds his phone up, on screen at the cut: chat with CLUMSIEST FRIEND; he taps send on "Send" and a video bubble (bruise colours) slides up; the contact name flashes on "clumsiest"; SENT tick on "friend"',
      draw(lt, d, t) {
        plain(C.bg);
        rr(-300, 1000, W + 600, 1000, 0); ctx.fillStyle = C.floor; ctx.fill();
        K.heroHead(250, 470, 1.15, { eyes: 'n', look: 1, mouth: lt > fr ? 'grin' : 'smirk', smirk: true, brow: 0.3 });
        rr(80, 720, 360, 380, [120, 120, 0, 0]); ctx.fillStyle = C.shirt; ctx.fill(); rr(320, 720, 120, 380, [0, 120, 0, 0]); ctx.fillStyle = C.shirtShade; ctx.fill();
        K.brPhoneChat(720, 600, 1.0, { send: eo(seg(lt, se + 0.1, se + 0.5)), sent: eo(seg(lt, fr, fr + 0.2)), tap: blip(lt, se, 0.3), t });
        K.hiRing(750, 300, 180, 50, blip(lt, cl, 0.5));
        // hand gripping the phone bottom (arm from the shoulder)
        line([[380, 1000], [640, 940]], C.skin, 70); circle(650, 930, 56, C.skinShade); circle(646, 926, 52, C.skin); rr(600, 860, 50, 96, 24); ctx.fillStyle = C.skin; ctx.fill();
      } });
    cue(st, 'whoosh'); cue(st + se, 'pop', { gain: 0.5 }); cue(st + se + 0.1, 'zip', { gain: 0.4 }); cue(st + cl, 'boing', { gain: 0.3 }); cue(st + fr, 'pop', { gain: 0.6 });
  }

  // ── 11 · TEASE "Next Body File: wet hair in winter. Scientists chilled" (starts on "Next") ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, we = Wx('wet', 10) - st, wi = Wx('winter.', 10) - st, sc = Wx('scientists', 10) - st, ch = Wx('chilled', 10) - st;
    const FL = 1120, TS = 0.8, TY = FL - 503 * TS + 4;
    add({ id: 'S15', at: st, cam: [540, 900], zoom: 0.05, note: 'tease (cut on "Next"): the wet-haired hero (towel round his neck) stands by a frosty window with snow falling, on screen at the cut; yellow NEXT pill at lt 0.03; BODY FILES badge on "Body"; yellow ring round his dripping hair on "wet"; frost grows + WINTER pill on "winter"; ice-cube foot icon pops on "Scientists", CHILLED FEET pill on "chilled"',
      draw(lt, d, t) {
        K.tbFloorRoom(FL);
        K.brFrostWindow(680, 520, 420, 440, { frost: 0.25 + 0.75 * eo(seg(lt, wi - 0.1, wi + 0.6)), t });
        const r = K.brWalker(300, TY, TS, { nh: 0.04, nk: 0.04, fh: -0.04, fk: 0.04, na: 0.05 + 0.03 * Math.sin(t * 30) * seg(lt, wi, wi + 0.2), fa: 0.2, ne: 1.6, fe: 1.4, eyes: lt > wi ? 'wide' : 'n', mouth: lt > wi ? 'o' : 'flat', towel: true, wet: 1, t });
        K.hiRing(r.head[0] - 20, r.head[1] - 40, 120, 100, blip(lt, we, 0.7));
        K.pill('WINTER', 680, 330, 56, C.white, C.ink, pop(lt, wi));
        K.brIceFoot(800, 905, 0.75, { sc: pop(lt, sc, 0.3), t });
        K.pill('CHILLED FEET', 720, 1050, 44, C.ink, C.white, pop(lt, ch));
        K.pill('NEXT', 790, 150, 64, C.yellow, C.ink, pop(lt, 0.03, 0.25));
        badge(330, 150, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.6 }); cue(st + bo, 'thud', { gain: 0.4 }); cue(st + we, 'pop', { gain: 0.35 }); cue(st + wi, 'sparkle', { dur: 0.6, gain: 0.4 }); cue(st + sc, 'pop', { gain: 0.5 }); cue(st + ch, 'pop', { gain: 0.4 });
  }

  // ── 12 · LOOP "people's feet." → he walks into the same table corner; the last frame = frame 1 + end card ──
  {
    const st = at("people's", 10), fe = Wx('feet.', 10) - st, Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 living room, the wet-haired hero walks in from the left toward the coffee table (scene clock t - T_LAST: he hits the corner on the very last frame = frame 1, no push, main.js punch-in cancelled); BODY FILES + FOLLOW top left, wet-hair badge + NEXT top right; badge bounces on "feet"',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch: the cut lands on the exact frame-1 view
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        K.brWetHeadBadge(935, 130, 0.5, pop(lt, 0.1, 0.3) * (1 + 0.08 * blip(lt, fe, 0.3)), t);
        K.pill('NEXT', 935, 240, 34, C.yellow, C.ink, pop(lt, 0.18, 0.3));
        badge(220, 90, pop(lt, 0.1, 0.3), 34);
        K.followPill(560, 90, pop(lt, 0.3), t, 34);
        ctx.restore();
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + 0.3, 'pop', { gain: 0.5 }); cue(st + fe, 'boing', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
