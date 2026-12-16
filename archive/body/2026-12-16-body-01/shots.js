// WHAT HAPPENS WHEN SOMETHING MAKES YOU JUMP?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// A slow-motion instant replay of one scare. HOOK framing (frame 1 + loop ending): the kitchen, the door behind him just
// SLAMMED (slam strokes, yellow SLAM!), the hero caught mid-leap (both feet off the floor, arms flung up, eyes huge), coffee
// arcing out of his mug, an x-ray heart lens (left) mid-thump. A green coat + hat hang on that door (rewatch: the same coat
// fools him in the night hallway on line 6). Everything in the kitchen runs on a LEAP CLOCK k (k = 0 is frame 1); the loop
// shot draws the same scene with k = t - T_LAST and main.js's punch-in cancelled, so the last frame = frame 0 apart from the
// end-card badges + caption. Cuts sit on caption-chunk starts (word start - 0.05). Funny, not frightening: no monsters,
// faces in the dark, blood or danger; the hero never copies anything risky.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rr, line, circle, ell, bigText } from './core/lib.js';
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
  const blip = (lt, a, d = 0.35) => (lt > a && lt < a + d ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the kitchen + the leap (leap clock k: 0 = frame 1) ──
  const HX = 560, HS = 0.72, FLOOR = 1130, HY0 = FLOOR - 620 * HS;
  const HOOK_CAM = [540, 700];
  const STARTLE = { e: [230, -40], h: [240, -260] };
  const MUGPOSE = { e: [225, 40], h: [215, 70] };   // mug held out beside the chest (left hand)
  const LENS = [200, 560], LR = 105;
  const leap = (k) => {
    const tau = k + 0.42;
    const crouch = k > -0.62 && k < -0.42 ? Math.sin(Math.PI * (k + 0.62) / 0.2) * 26 : 0;
    const air = tau > 0 && tau < 1;
    const lift = air ? 125 * Math.sin(Math.PI * tau) : 0;
    const arm = eo(seg(k, -0.62, -0.36));
    const step = air ? 0.3 * eo(seg(tau, 0, 0.25)) * (1 - seg(tau, 0.85, 1)) : 0;
    return { y: HY0 - lift + crouch, arm, step, scared: k > -0.66, tau };
  };
  const lHand = (k) => { const L = leap(k), p = K.armPose(MUGPOSE, STARTLE, L.arm); return [HX - p.h[0] * HS, L.y + p.h[1] * HS]; };
  const COF = '#6B4A33', COF_D = '#4E3524';
  const V0 = [-330, -520], GRAV = 500, K0 = -0.45;
  const cofPt = (k, f) => { const [hx, hy] = lHand(Math.min(k, 0.1)), tt = Math.max(0, k - K0); return [hx - 34 + V0[0] * f * tt, hy - 40 + V0[1] * f * tt + GRAV * tt * tt * (0.6 + 0.4 * f)]; };
  const coffee = (k) => {
    if (k <= K0) return;
    const [hx, hy] = lHand(Math.min(k, 0.1)), base = [hx - 30, hy - 42], tip = cofPt(k, 1);
    const dx = tip[0] - base[0], dy = tip[1] - base[1], len = Math.hypot(dx, dy) || 1;
    let nx = -dy / len, ny = dx / len; if (ny > 0) { nx = -nx; ny = -ny; }   // bulge upward
    const N = 18, pts = [];
    for (let i = 0; i <= N; i++) { const f = i / N, b = Math.sin(Math.PI * f) * len * 0.32; pts.push([base[0] + dx * f + nx * b, base[1] + dy * f + ny * b, f]); }
    const wd = (f) => (8 + 30 * Math.pow(f, 1.4)) * clamp(len / 60) + 4 * Math.sin(f * 11 + k * 7) * f;
    ctx.save(); ctx.lineCap = 'round';
    for (const [col, ex] of [[COF_D, 10], [COF, 0]]) {
      for (let i = 0; i < N; i++) line([[pts[i][0], pts[i][1]], [pts[i + 1][0], pts[i + 1][1]]], col, wd(pts[i][2]) + ex);
      const tw = wd(1) * 0.5 + 6 + ex / 2; circle(tip[0], tip[1], tw, col); circle(tip[0] + nx * tw * 0.6 - dx / len * 10, tip[1] + ny * tw * 0.6 - dy / len * 10, tw * 0.8, col);
    }
    ell(pts[N - 4][0] + nx * 8, pts[N - 4][1] + ny * 8, 12, 5, '#8A6A50', Math.atan2(dy, dx));
    ctx.restore();
    for (let j = 0; j < 6; j++) {   // droplets thrown off the crest
      const an = Math.atan2(dy, dx) + (j - 2.5) * 0.2, sp = 0.75 + (j % 3) * 0.1, tt = k - K0;
      const px = base[0] + Math.cos(an) * 560 * sp * tt + nx * 40 * tt * 3, py = base[1] + Math.sin(an) * 560 * sp * tt + ny * 40 * tt * 3 + GRAV * tt * tt * 0.6, r = 8 + (j % 3) * 3;
      circle(px, py, r + 5, COF_D); circle(px, py, r, COF);
    }
  };
  const mugAt = (k, rot, clk) => { const [hx, hy] = lHand(k); ctx.save(); ctx.translate(hx - 8, hy - 18); ctx.rotate(rot); K.dwMug(0, 0, 0.5, clk); ctx.restore(); };
  /** the hero in the kitchen at leap clock k. o overrides: { calm (standing, mug at chest, smiling), eyes, mouth, brow, look } */
  const kitchenHero = (k, o = {}) => {
    const L = leap(k), lift = HY0 - L.y;
    ell(HX, FLOOR + 4, 150 - 0.35 * Math.max(0, lift), 16, '#D6CCB8');
    const ra = K.armPose(K.ARM.down, STARTLE, L.arm), la = K.armPose(MUGPOSE, STARTLE, L.arm);
    K.man({ x: HX, y: L.y, s: HS, step: L.step || undefined, arm: ra, armL: la,
      eyes: o.eyes ?? (L.scared ? 'wide' : 'n'), mouth: o.mouth ?? (L.scared ? 'o' : 'smile'), brow: o.brow ?? (L.scared ? 1 : 0.2), look: o.look ?? 0, sweat: o.sweat ?? 0 });
    mugAt(k, -0.75 * L.arm, k);
    return L;
  };
  const doorAt = (k) => (k < -0.8 ? 0.7 : k < -0.68 ? 0.7 * (1 - eio(seg(k, -0.8, -0.68))) : 0);
  const slamAt = (k) => (k > -0.68 ? 1 : 0);
  /** the full frame-1 picture at leap clock k (beat clock b drives the heart lens). extras: shock, slamTxt, lens */
  const hookScene = (k, b, { lens = 1, slamTxt = 1, shock = 1, cof = 9 } = {}) => {
    K.jsKitchen(k, { door: doorAt(k), slam: slamAt(k) });
    const L = kitchenHero(k);
    if (cof > -1) coffee(Math.min(k, cof));
    if (L.scared) K.shockLines(HX, L.y - 350 * HS, 110, shock * clamp((k + 0.66) * 8));
    if (lens > 0) { K.jsTail(LENS[0], LENS[1], LR, HX - 60, L.y + 10, lens); K.jsHeartLens(LENS[0], LENS[1], LR, { t: b + 0.17, rate: 2.4, sc: lens }); }
    if (slamTxt > 0 && k > -0.68) bigText('SLAM!', 880, 300, 92, C.yellow, -0.1, slamTxt * (k < -0.5 ? eob(seg(k, -0.68, -0.55)) : 1));
    return L;
  };

  // ── 1 · HOOK "What happens when something makes you jump?" ──
  {
    const so = Wx('something', 0), ju = Wx('jump?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: kitchen, the door behind him just SLAMMED (strokes + yellow SLAM!), hero mid-leap (feet off the floor, arms flung up, eyes huge, mouth O), coffee arcing out of his mug, x-ray heart lens (left) mid-thump; green coat + hat on the door (rewatch); slow-motion drift; heart kicks on "something", shock lines flare on "jump"',
      draw(lt, d, t) {
        const k = 0.1 * lt;
        hookScene(k, t, { shock: 1 + 0.4 * blip(lt, ju, 0.4) });
        K.burst(HX, leap(k).y - 350 * HS, 2.4, 0.9 * blip(lt, ju, 0.45));
      } });
    cue(0.02, 'slam', { gain: 0.7 }); cue(so, 'boing', { gain: 0.25 }); cue(ju, 'thud', { gain: 0.35 });
  }

  // ── 2 · "Your coffee flies." (close on the mug + the coffee arc, still slow-mo) ──
  {
    const st = at('your', 1), fl = Wx('flies.', 1) - st;
    const Z = 1.6, ZC = [340, 300], SC = [540, 720];
    const kAt = (lt) => 0.26 + 0.05 * lt + 0.06 * eio(seg(lt, fl - 0.1, fl + 0.5));
    add({ id: 'S02', at: st, cam: [540, 700], zoom: 0.05, note: 'closer on the flying coffee + his face (kitchen, slow-mo continues, on screen at the cut); on "flies" the coffee ribbon surges on, speed lines behind it + a small burst at its tip',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const k = kAt(lt);
        hookScene(k, t, { lens: 0, slamTxt: 0 });
        ctx.restore();
        const [fx, fy] = cofPt(kAt(lt), 1), sx = SC[0] + (fx - ZC[0]) * Z, sy = SC[1] + (fy - ZC[1]) * Z;
        ctx.save(); ctx.translate(sx + 330, sy + 260); ctx.rotate(Math.atan2(V0[1], V0[0]) + Math.PI); ctx.translate(-(sx + 330), -(sy + 260)); ctx.restore();
        K.burst(sx, sy, 1.2, blip(lt, fl, 0.45));
      } });
    cue(st, 'whoosh'); cue(st + fl, 'slide', { dur: 0.5, gain: 0.35 });
  }

  // option pills (guess + answer): A SHARPER (crisp eye) / B BLURRY (smudged eye)
  const PA = [330, 170], PB = [330, 290], PS = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimB = 0, xB = 0 } = {}) => {
    const wa = K.abPill('A', 'SHARPER', PA[0], PA[1], PS, { sc: a, hi: ha, check });
    const wb = K.abPill('B', 'BLURRY', PB[0], PB[1], PS, { sc: b, hi: hb, dim: dimB });
    if (a > 0) K.jsEyeIcon(PA[0] + wa / 2 + (check > 0 ? 140 : 70), PA[1] + 2, 0.8, 'sharp', a);
    if (b > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimB; K.jsEyeIcon(PB[0] + wb / 2 + (xB > 0 ? 140 : 70), PB[1] + 2, 0.8, 'blur', b); ctx.restore(); }
    if (xB > 0) { const cx = PB[0] + wb / 2 + 50, q = 26 * clamp(xB); line([[cx - q, PB[1] - q], [cx + q, PB[1] + q]], '#8E877B', 11); line([[cx + q, PB[1] - q], [cx - q, PB[1] + q]], '#8E877B', 11); }
  };

  // ── 3 · GUESS "Do your eyes get sharper, or blurry? Guess." ──
  {
    const st = at('do', 1), ey = Wx('eyes', 1) - st, sh = Wx('sharper,', 1) - st, bl = Wx('blurry?', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 2.0, ZC = [560, 330], SC = [540, 780];
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.04, note: 'guess: close on his face mid-air (on screen at the cut, slow-mo); yellow ring round his eyes on "eyes"; small A SHARPER (crisp eye + sparkle) pops on "sharper", B BLURRY (smudged eye) on "blurry"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const k = 0.37 + 0.04 * lt;
        const L = hookScene(k, t, { lens: 0, slamTxt: 0, shock: 0, cof: -9 });
        ctx.restore();
        const ex = SC[0] + (HX - ZC[0]) * Z, eyy = SC[1] + (L.y - 344 * HS - ZC[1]) * Z;
        K.hiRing(ex, eyy, 120, 62, blip(lt, ey, 0.6));
        const bb = blip(lt, gu, 0.3);
        pills({ a: pop(lt, sh - 0.02), b: pop(lt, bl - 0.02), ha: blip(lt, sh, 0.4) + bb, hb: blip(lt, bl, 0.4) + bb });
        K.pill('?', 900, 230, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
      } });
    cue(st, 'whoosh'); cue(st + ey, 'pop', { gain: 0.3 }); cue(st + sh, 'pop', { gain: 0.6 }); cue(st + bl, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // replay overlay (bug top-left, scrub bar at the bottom)
  const replay = (lt, t, u, sc = 1) => { K.jsReplayBug(50, 140, 40, { sc, t }); K.jsScrub(70, 420, 215, u, sc); };
  const FREEZE = 0.5;

  // ── 4 · "Your eyes and ears rush it to your brain's alarm." (REPLAY, freeze, signals to the amygdala bell) ──
  {
    const st = at('your', 2), ey = Wx('eyes', 2) - st, ea = Wx('ears', 2) - st, ru = Wx('rush', 2) - st, al = Wx('alarm.', 2) - st;
    const Z = 1.2, ZC = [560, 316], SC = [340, 840], BL = [700, 470], BR = 230;
    add({ id: 'S04', at: st, cam: [540, 700], zoom: 0.04, note: 'REPLAY 0.25x bug + scrub bar (top left) at the cut, the leap FROZEN (closer on his head, kitchen); x-ray brain lens (top right, tail to his head) with a red alarm bell deep inside; dotted signal line from his eye on "eyes", from his ear on "ears"; yellow signal dots rush along both into the bell on "rush"; on "alarm" the bell pops + rings and the AMYGDALA pill appears under the lens',
      draw(lt, d, t) {
        plain('#F1E6D3');
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        const L = hookScene(FREEZE, 0, { lens: 0, slamTxt: 0, shock: 0, cof: -9 });
        ctx.restore();
        const sp = (lx, ly) => [SC[0] + (HX + lx * HS - ZC[0]) * Z, SC[1] + (L.y + ly * HS - ZC[1]) * Z];
        const eye = sp(40, -344), ear = sp(104, -336), bell = [BL[0] - 40 * BR / 330, BL[1] + 20 * BR / 330];
        const path = (a, b, show, flow) => {
          if (show <= 0) return;
          const n = 14;
          for (let i = 0; i <= n; i++) { const u = i / n; if (u > show) break; const px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u); circle(px, py, 10, C.ink); circle(px, py, 6, C.white); }
          if (flow > 0) for (let j = 0; j < 3; j++) { const u = (flow * 1.4 - j * 0.18); if (u <= 0 || u >= 1) continue; const px = lerp(a[0], b[0], u), py = lerp(a[1], b[1], u); circle(px, py, 21, C.ink); circle(px, py, 15, C.yellow); }
        };
        K.jsTail(BL[0], BL[1], BR, sp(0, -470)[0], sp(0, -470)[1], 1);
        K.jsBrainLens(BL[0], BL[1], BR, { ring: lt > al ? 1 : 0, bell: lt > al ? 1 + 0.35 * blip(lt, al, 0.3) : 0.85, bellS: 1.5, t });
        path(eye, bell, eo(seg(lt, ey - 0.05, ey + 0.35)), seg(lt, ru - 0.05, al));
        path(ear, bell, eo(seg(lt, ea - 0.05, ea + 0.3)), seg(lt, ru + 0.05, al + 0.1));
        K.hiRing(eye[0], eye[1], 50, 40, blip(lt, ey, 0.5)); K.hiRing(ear[0], ear[1], 40, 50, blip(lt, ea, 0.5));
        K.pill('AMYGDALA', 820, BL[1] + BR + 85, 40, C.ink, C.white, pop(lt, al - 0.03));
        replay(lt, t, 0.38, pop(lt, 0.02, 0.25));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'tock', { gain: 0.4 }); cue(st + ey, 'pop', { gain: 0.4 }); cue(st + ea, 'pop', { gain: 0.4 }); cue(st + ru, 'slide', { dur: 1.0, gain: 0.3 }); cue(st + al, 'alarm', { dur: 0.5, gain: 0.25 });
  }

  // ── 5 · "It fires before your brain has fully seen it." (bell rings, VISION still loading) ──
  {
    const st = at('it', 3), fi = Wx('fires', 3) - st, br = Wx('brain', 3) - st, se = Wx('seen', 3) - st;
    const BL = [540, 760], BR = 300, BAR = [700, 300];
    add({ id: 'S05', at: st, cam: [540, 700], zoom: 0.04, note: 'close on the brain lens (on screen at the cut, bell already in place); on "fires" the bell rings hard (yellow glow, ring arcs); VISION pill + loading bar (top) pop at lt 0.1 with a pointer to the back of the brain, the bar barely filled (rewatch: under 10%), spinner turning; brain jiggles on "brain"; the bar flashes on "seen" while still almost empty',
      draw(lt, d, t) {
        plain(C.bg);
        const backX = BL[0] + 250 * BR / 330, backY = BL[1] - 60 * BR / 330;
        const bp = pop(lt, 0.1, 0.3);
        if (bp > 0) { ctx.save(); ctx.globalAlpha = clamp(bp); line([[BAR[0] + 60, BAR[1] + 30], [backX, backY]], C.ink, 8); ctx.restore(); }
        K.jsTail(BL[0], BL[1], BR, BL[0] - 420, BL[1] + 360, 0);
        K.jsBrainLens(BL[0], BL[1], BR, { ring: lt > fi ? 1 : 0, bell: 1 + 0.3 * blip(lt, fi, 0.3), wob: blip(lt, br, 0.6), t });
        K.pill('VISION', 250, BAR[1], 44, C.ink, C.white, bp);
        K.jsLoadBar(BAR[0], BAR[1], 380, 0.03 + 0.03 * seg(lt, 0.1, d), { t, sc: bp * (1 + 0.1 * blip(lt, se, 0.4)) });
        K.hiRing(BAR[0], BAR[1], 220, 52, blip(lt, se, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + fi, 'alarm', { dur: 0.8, gain: 0.3 }); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + br, 'boing', { gain: 0.2 }); cue(st + se, 'pop', { gain: 0.35 });
  }

  // ── 6 · "So you jump before you know why." (replay scrubs forward: the legs go before the thought) ──
  {
    const st = at('so', 4), ju = Wx('jump', 4) - st, kn = Wx('know', 4) - st, wh = Wx('why.', 4) - st;
    add({ id: 'S06', at: st, cam: HOOK_CAM, zoom: 0.04, note: 'wide kitchen replay (REPLAY bug, on screen at the cut): the door has just slammed, he crouches, and on "jump" he is airborne; small VISION pill + bar (top) still nearly empty as his feet leave the floor (rewatch); on "know" a thought bubble "...?" pops by his head, bounces on "why"',
      draw(lt, d, t) {
        const k = -0.42 + (lt - ju) * 0.75;
        hookScene(k, t, { slamTxt: 0, cof: -0.3, shock: 0 });
        K.jsReplayBug(50, 140, 40, { sc: 1, t });
        K.pill('VISION', 548, 140, 32, C.ink, C.white, pop(lt, 0.03, 0.25));
        K.jsLoadBar(790, 140, 260, 0.05 + 0.02 * seg(lt, 0, d), { t, sc: pop(lt, 0.05, 0.25) });
        K.fbThought(850, 360, 0.62, { sc: pop(lt, kn - 0.03) * (1 + 0.1 * blip(lt, wh, 0.3)), t, tx: HX + 70, ty: leap(k).y - 330 * HS, text: '...?' });
      } });
    cue(st, 'whoosh'); cue(st + ju, 'boing', { gain: 0.4 }); cue(st + kn, 'pop', { gain: 0.5 }); cue(st + wh, 'boing', { gain: 0.2 });
  }

  // ── 7 · RELATABLE "Ever leapt away from a coat on a door?" (night hallway) ──
  {
    const st = at('ever', 5), le = Wx('leapt', 5) - st, co = Wx('coat', 5) - st, dr = Wx('door?', 5) - st;
    const X7 = 330, S7 = 0.72, Y7 = 1130 - 620 * S7;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.05, note: 'relatable: dark night hallway (on screen at the cut): hero walking in on the left, the coat + hat on the door read as a dark figure; on "leapt" he flinches back off the floor (eyes wide, arms up, shock lines); on "coat" the lamp clicks on and it is just the green coat; on "door" a sheepish grin + JUST A COAT pill',
      draw(lt, d, t) {
        const light = lt > co ? 1 : 0;
        K.jsHallway(t, { light });
        const fl = eo(seg(lt, le - 0.05, le + 0.2)), back = fl * (1 - 0.6 * eio(seg(lt, dr - 0.2, dr + 0.3)));
        const hop = lt > le - 0.05 && lt < le + 0.5 ? 70 * Math.sin(Math.PI * seg(lt, le - 0.05, le + 0.5)) : 0;
        const sheep = lt > dr;
        K.man({ x: X7 - 60 * back, y: Y7 - hop, s: S7, step: hop > 5 ? 0.25 : undefined, arm: K.armPose(K.ARM.down, STARTLE, back), armL: K.armPose(K.ARM.down, STARTLE, back),
          eyes: lt > le - 0.05 && !sheep ? 'wide' : 'n', mouth: sheep ? 'grin' : lt > le - 0.05 ? 'o' : 'flat', brow: sheep ? 0.6 : lt > le - 0.05 ? 1 : 0.3, look: 1, sweat: sheep ? 1 : 0 });
        K.jsNightTint(light);
        K.shockLines(X7 - 60 * back, Y7 - hop - 350 * S7, 110, lt > le && lt < co ? 1 : 0);
        K.pill('JUST A COAT', 800, 300, 48, C.yellow, C.ink, pop(lt, dr - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + le, 'boing', { gain: 0.45 }); cue(st + co, 'pop', { gain: 0.5 }); cue(st + dr, 'pop', { gain: 0.4 });
  }

  // ── 8 · RE-HOOK "It gets weirder:" (the frozen leap turns x-ray, crash-zoom to his kidneys) ──
  const KID = [0, 80];   // kidney zone, man-local
  {
    const st = at('it', 6), we = Wx('weirder:', 6) - st;
    const Y8 = 760, S8 = 0.8;
    add({ id: 'S08', at: st, cam: [540, 900], zoom: 0.02, note: 'RE-HOOK, clear visual change: x-ray film, the hero frozen mid-leap in full x-ray (head normal, on screen at the cut) with two small kidneys + yellow gland caps in his lower back; on "weirder" a yellow burst on the kidneys and the camera crash-zooms down into them',
      draw(lt, d, t) {
        K.xray(t);
        const z = 1 + 2.6 * eio(seg(lt, we - 0.05, d)), tx = 540 + KID[0] * S8, ty = Y8 + KID[1] * S8;
        ctx.save(); ctx.translate(lerp(tx, 540, seg(lt, we - 0.05, d)), lerp(ty, 880, eio(seg(lt, we - 0.05, d)))); ctx.scale(z, z); ctx.translate(-tx, -ty);
        K.man({ x: 540, y: Y8, s: S8, xray: true, lungs: 0, step: 0.3, arm: STARTLE, armL: STARTLE, eyes: 'wide', mouth: 'o', brow: 1 });
        for (const sd of [-1, 1]) { ctx.save(); ctx.translate(540 + sd * 62 * S8, ty); ctx.scale(0.17 * S8, 0.17 * S8); K.kidney(0, 0, 1, sd > 0); K.hgAdrenal(-sd * 10, -186, 1.2, 0, sd * 0.2); ctx.restore(); }
        ctx.restore();
        K.burst(540, 880, 1.8, blip(lt, we, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + we, 'zip', { gain: 0.45 }); cue(st + we + 0.05, 'slam', { gain: 0.3 });
  }

  // ── 9 · "glands on your kidneys dump adrenaline." ──
  {
    const st = at('glands', 6), gl = Wx('glands', 6) - st, ki = Wx('kidneys', 6) - st, du = Wx('dump', 6) - st, ad = Wx('adrenaline.', 6) - st;
    const KC = [540, 760], KS = 0.85;
    add({ id: 'S09', at: st, cam: [540, 720], zoom: 0.04, note: 'x-ray film: two kidneys with a hat-shaped yellow gland on each (on screen at the cut); glands glow + GLAND tags on "glands"; kidneys bump + KIDNEYS pill (lines to both) on "kidneys"; on "dump" the glands squirt yellow adrenaline drops that ride the vessel up; yellow ADRENALINE pill on "adrenaline"',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.jsKidneys(KC[0], KC[1], KS, { glow: eo(seg(lt, gl - 0.05, gl + 0.3)), squirt: seg(lt, du - 0.05, du + 0.6), bounceK: blip(lt, ki, 0.4), t });
        const gp = pop(lt, gl - 0.03), kp = pop(lt, ki - 0.03);
        if (kp > 0) { ctx.save(); ctx.globalAlpha = clamp(kp); line([[430, 1010], [r.kl[0] + 20, r.kl[1] + 90]], C.ink, 8); line([[650, 1010], [r.kr[0] - 20, r.kr[1] + 90]], C.ink, 8); ctx.restore(); }
        K.tag('GLAND', 200, 400, r.gl[0] - 30, r.gl[1] - 20, 40, gp);
        K.tag('GLAND', 880, 400, r.gr[0] + 30, r.gr[1] - 20, 40, gp);
        K.pill('KIDNEYS', 540, 1040, 46, C.ink, C.white, kp);
        K.pill('ADRENALINE', 790, 250, 46, C.yellow, C.ink, pop(lt, ad - 0.03));
      } });
    cue(st, 'whoosh'); cue(st + gl, 'pop', { gain: 0.5 }); cue(st + ki, 'boing', { gain: 0.3 }); cue(st + du, 'bubbles', { dur: 1.0, gain: 0.35 }); cue(st + ad, 'pop', { gain: 0.6 });
  }

  // ── 10 · "Your heart pounds." ──
  {
    const st = at('your', 7), he = Wx('heart', 7) - st, po = Wx('pounds.', 7) - st;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.05, note: 'x-ray film: a big heart (on screen at the cut) beating fast with an ECG line racing below; adrenaline drops arrive from the bottom; yellow ring on "heart"; on "pounds" it slams bigger with white shock strokes + bursts',
      draw(lt, d, t) {
        K.xray(t);
        for (let i = 0; i < 6; i++) { const u = (t * 0.8 + i / 6) % 1; K.drop(lerp(200 + i * 30, 470, u), lerp(1060, 760, u), 0.7, 0, Math.min(1, (1 - u) * 5, u * 8), ['#D9A91A', C.yellow]); }
        const rate = 3, b = Math.pow(Math.abs(Math.sin(t * Math.PI * rate)), 6), kick = 0.5 * blip(lt, po, 0.4);
        K.heart(560, 640, 2.4, clamp(b + kick));
        K.hiRing(560, 620, 330, 260, blip(lt, he, 0.5));
        ctx.save(); ctx.globalAlpha = 0.5 + 0.5 * b; for (const an of [-2.6, -2.0, -1.15, -0.55]) line([[560 + Math.cos(an) * 330, 630 + Math.sin(an) * 290], [560 + Math.cos(an) * 410, 630 + Math.sin(an) * 360]], C.white, 16); ctx.restore();
        K.burst(260, 420, 1.5, blip(lt, po, 0.45)); K.burst(850, 420, 1.5, blip(lt, po + 0.1, 0.45));
        K.ecg(540, 1040, 820, t * 2.6);
      } });
    cue(st, 'whoosh'); cue(st + he, 'thud', { gain: 0.4 }); cue(st + po, 'thud', { gain: 0.7 }); cue(st + po + 0.33, 'thud', { gain: 0.6 }); cue(st + po + 0.66, 'thud', { gain: 0.5 }); cue(st + po + 1.0, 'thud', { gain: 0.4 });
  }

  // ── 11 · "Stored sugar rushes out for fuel." ──
  {
    const st = at('stored', 7), su = Wx('sugar', 7) - st, ru = Wx('rushes', 7) - st, fu = Wx('fuel.', 7) - st;
    const LC = [520, 780];
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.04, note: 'x-ray film: the liver (wedge lobe, notch, gallbladder nub) with a crate of loose sugar cubes above-left of it, outside the liver (on screen at the cut), LIVER tag at lt 0.05; cubes bob + yellow SUGAR pill on "sugar"; from "rushes" the cubes hop from the crate into the blood vessel and stream right; on "fuel" the fuel gauge (top right) needle swings up to F',
      draw(lt, d, t) {
        K.xray(t);
        const r = K.jsLiverStore(LC[0], LC[1], 1, { out: seg(lt, ru - 0.1, d - 0.1), hi: blip(lt, su, 0.6), t });
        K.tag('LIVER', 230, 1090, r.liver[0] - 60, r.liver[1] + 110, 44, pop(lt, 0.05, 0.25));
        K.pill('SUGAR', 350, 340, 50, C.yellow, C.ink, pop(lt, su - 0.03));
        K.jsFuelGauge(800, 420, 0.75, lerp(0.42, 1, eob(seg(lt, fu - 0.1, fu + 0.4))), pop(lt, ru, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.35 }); cue(st + su, 'pop', { gain: 0.5 }); cue(st + ru, 'slide', { dur: 0.9, gain: 0.35 }); cue(st + fu, 'sparkle', { dur: 0.4, gain: 0.35 });
  }

  // ── 12 · ANSWER "Answer: sharper. Your pupils widen to let light in." ──
  const cm0 = Wx('sharper.', 8) + 0.45, cm1 = cm0 + 1.45;          // COMMENT A OR B window (film time)
  {
    const st = at('answer:', 8), an = Wx('answer:', 8) - st, sh = Wx('sharper.', 8) - st, pu = Wx('pupils', 8) - st, wi = Wx('widen', 8) - st, li = Wx('light', 8) - st;
    const EC = [540, 700], ER = 280;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.03, note: 'ANSWER: back on the frozen leap, close on his eye (on screen at the cut); A / B pills at lt 0.03; on "sharper" A gets the green check, B dims with a grey X; COMMENT A OR B pill (never voiced) for ~1.45 s from just after "sharper"; yellow ring on the pupil on "pupils"; the pupil widens on "widen"; yellow light beams pour into it on "light"',
      draw(lt, d, t) {
        plain(C.bg);
        const pc = K.jsEyeBig(EC[0], EC[1], ER, { pupil: eio(seg(lt, wi - 0.05, wi + 0.4)), rays: eo(seg(lt, li - 0.1, li + 0.35)), t });
        K.hiRing(pc[0], pc[1], 70 + 50 * eio(seg(lt, wi - 0.05, wi + 0.4)), 70 + 50 * eio(seg(lt, wi - 0.05, wi + 0.4)), blip(lt, pu, 0.5));
        pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, sh, 0.3), dimB: eo(seg(lt, sh, sh + 0.3)), xB: eo(seg(lt, sh + 0.05, sh + 0.3)), ha: blip(lt, sh, 0.4) });
        const tt = st + lt;
        K.pill('COMMENT A OR B', 540, 1100, 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
      } });
    cue(st, 'whoosh'); cue(st + an, 'slam', { gain: 0.3 }); cue(st + sh, 'pop', { gain: 0.7 }); cue(st + sh + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 }); cue(st + wi, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + li, 'sparkle', { dur: 0.6, gain: 0.35 });
  }

  // ── 13 · "Danger gone? A brake calms you down." (he lands, the brake pedal presses, the heart slows) ──
  {
    const st = at('danger', 9), go = Wx('gone?', 9) - st, br = Wx('brake', 9) - st, ca = Wx('calms', 9) - st, dn = Wx('down.', 9) - st;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: 0.04, note: 'kitchen wide (on screen at the cut): he has landed, mug in hand, coffee dripping into a little puddle, looking round on "Danger gone?"; the BRAKE pedal card (top right, clear of his head and the door) pops on "brake" and the pedal presses down; the heart lens slows from fast to calm on "calms"; eyes close + exhale puff on "down"; + FOLLOW pill at lt 0.5 (top left, ~78%)',
      draw(lt, d, t) {
        const MO = { e: [220, 40], h: [245, -20] };
        K.jsKitchen(t, { door: 0, slam: 0 });
        ell(HX + 231 * HS, 1128, 60, 11, '#6B4A33');
        const calm = lt > ca, rel = lt > dn - 0.1;
        K.man({ x: HX, y: HY0, s: HS, arm: MO, armL: K.ARM.down, holding: (x, y) => K.dwMug(x + 20, y - 10, 0.72, t), eyes: rel ? 'closed' : 'n', mouth: rel ? 'o' : calm ? 'smile' : 'flat', brow: calm ? 0.2 : 0.7, look: lt < go + 0.4 ? Math.sin(lt * 5) : 0 });
        const [hx, hy] = [HX + 231 * HS + 36, HY0 + 10 * HS];
        for (let i = 0; i < 2; i++) { const u = (t * 1.3 + i * 0.5) % 1; K.drop(hx - 36, lerp(hy + 30, 1120, u * u), 0.32, 0, Math.min(1, (1 - u) * 6), ['#4E3524', '#6B4A33']); }
        if (rel) { const u = seg(lt, dn - 0.1, dn + 0.6); ctx.save(); ctx.globalAlpha = 0.85 * (1 - u); ell(HX - 30 - 60 * u, HY0 - 290 * HS - 10, 34 + 30 * u, 20 + 12 * u, C.white); ctx.restore(); }
        K.jsTail(LENS[0], LENS[1], LR, HX - 60, HY0 + 10, 1);
        const rate = lerp(3, 0.9, eio(seg(lt, ca - 0.1, ca + 0.6)));
        const ph = lt < ca - 0.1 ? 3 * t : 3 * (st + ca - 0.1) + 0.9 * (t - st - ca + 0.1) + lerp(0, 0, 0);
        K.jsHeartLens(LENS[0], LENS[1], LR, { t: ph, rate: 1 });
        { const cs = eo(seg(lt, br - 0.08, br + 0.14)); if (cs > 0) {   // BRAKE card pops on "brake" (no overshoot: stays clear of the hat + his head)
          ctx.save(); ctx.translate(878, 230.5); ctx.scale(0.85 * cs, 0.85 * cs);
          rr(-170, -170, 340, 340, 30); ctx.fillStyle = C.ink; ctx.fill(); rr(-160, -160, 320, 320, 24); ctx.fillStyle = C.white; ctx.fill();
          K.jsPedal(30, -120, 0.55, { press: eob(seg(lt, br + 0.05, br + 0.3)), mv: 0 });
          ctx.restore(); } }
        K.followPill(250, 170, pop(lt, 0.5), t, 44);
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'thud', { gain: 0.35 }); cue(st + br - 0.06, 'pop', { gain: 0.45 }); cue(st + br + 0.12, 'thud', { gain: 0.6 }); cue(st + ca, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + 0.5, 'pop', { gain: 0.3 });
  }

  // ── 14 · TEASE "Next Body File: ears ringing" (concert) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  const crowdFront = (t) => { for (let i = 0; i < 9; i++) { const cx = -40 + i * 140, hy = 1090 + (i % 2) * 24 - Math.abs(Math.sin(t * 4 + i)) * 14; ell(cx, hy, 56, 62, '#141022'); rr(cx - 90, hy + 46, 180, 600, 60); ctx.fillStyle = '#141022'; ctx.fill(); } };
  const CX = 440, CS = 0.78, CY = 820;
  const concertHero = (t, { wince = 0, flinch = 0 } = {}) => {
    K.man({ x: CX - 20 * flinch, y: CY + 10 * Math.abs(Math.sin(t * 4.2)), s: CS, arm: K.armPose({ e: [250, -120], h: [300, -330] }, STARTLE, flinch), armL: K.ARM.down,
      eyes: wince > 0.5 || flinch > 0.5 ? 'squeeze' : 'n', mouth: flinch > 0.5 ? 'o' : wince > 0.5 ? 'wavy' : 'grin', brow: flinch > 0.5 ? 1 : 0.4 });
  };
  const earPt = (flinch = 0) => [CX - 20 * flinch + 104 * CS, CY + 14 * CS - 350 * CS];
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, ea = Wx('ears', 10) - st, ri = Wx('ringing', 10) - st;
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.04, note: 'TEASE (cut on "Next"): concert stage, speaker stack right, crowd, the hero dancing (on screen at the cut); NEXT pill + ear badge (top left) at lt 0.05; BODY FILES badge (top centre) on "Body"; yellow ring round his ear on "ears"; on "ringing" ring zig-zags fly off his ear and he winces',
      draw(lt, d, t) {
        K.jsConcert(t, { beat: Math.abs(Math.sin(t * 8.4)) });
        concertHero(t, { wince: lt > ri ? 1 : 0 });
        crowdFront(t);
        const [ex, ey] = earPt();
        K.hiRing(ex, ey, 46, 56, blip(lt, ea, 0.5));
        K.jsRingLines(ex + 10, ey, 1.1, { a: eo(seg(lt, ri - 0.05, ri + 0.25)), t, dir: 1 });
        K.jsEarBadge(180, 430, 0.62, { ring: 1, sc: pop(lt, 0.03, 0.25), t });
        K.pill('NEXT', 180, 600, 50, C.yellow, C.ink, pop(lt, 0.05, 0.25));
        badge(540, 140, pop(lt, bo), 40);
      } });
    cue(st, 'whoosh'); cue(st + 0.03, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + ea, 'pop', { gain: 0.4 }); cue(st + ri, 'alarm', { dur: 0.6, gain: 0.12 });
  }

  // ── 15 · "after a concert." (bass drop: he flinches, the inner-ear hairs bend) ──
  {
    const st = at('after', 10), co = Wx('concert.', 10) - st;
    const EL = [770, 470], ER = 200;
    add({ id: 'S16', at: st, cam: [540, 700], zoom: 0.05, note: 'same concert, closer (on screen at the cut); x-ray ear lens (top right, tail to his ear) with inner-ear hair cells swaying to the beat; on "concert" the BASS DROP: the speakers thump (burst), he flinches, the hair bundles bend hard over',
      draw(lt, d, t) {
        const drop = lt > co ? 1 : 0, fl = eo(seg(lt, co - 0.05, co + 0.15)) * (1 - 0.5 * seg(lt, co + 0.5, d));
        ctx.save(); ctx.translate(540, 700); ctx.scale(1.15, 1.15); ctx.translate(-540, -700);
        K.jsConcert(t, { beat: drop ? 1 : Math.abs(Math.sin(t * 8.4)) * 0.6 });
        concertHero(t, { flinch: fl });
        crowdFront(t);
        ctx.restore();
        const ep = earPt(fl), es = [540 + (ep[0] - 540) * 1.15, 700 + (ep[1] - 700) * 1.15];
        K.burst(880, 760, 1.8, blip(lt, co, 0.5));
        K.jsTail(EL[0], EL[1], ER, es[0] + 14, es[1] - 4, 1);
        K.jsEarLens(EL[0], EL[1], ER, { sway: 1, bend: eob(seg(lt, co - 0.03, co + 0.2)) * (1 - 0.4 * seg(lt, co + 0.4, d)), t });
      } });
    cue(st, 'whoosh'); cue(st + co, 'slam', { gain: 0.8 }); cue(st + co + 0.02, 'thud', { gain: 0.6 });
  }

  // ── 16 · LOOP "Tiny hairs can't regrow." (back in the kitchen: the door slams, he leaps = frame 1) + end card ──
  {
    const st = at('tiny', 10), ha = Wx('hairs', 10) - st, ca = Wx("can't", 10) - st, Z = 0;
    add({ id: 'S17', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 kitchen framing (leap clock k = t - T_LAST, no push, main.js punch-in cancelled): he stands at the counter sipping, the door ajar; end card at lt 0.05-0.3: ear badge + NEXT (over the counter, bottom left), BODY FILES + FOLLOW (top right); the ear badge rings on "hairs" and its zig-zags droop on "can\'t"; at ~33.4 s the door SLAMS and he leaps, landing exactly on the frame-1 picture',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, tl);
        K.jsEarBadge(165, 985, 0.55, { ring: lt > ca ? 0.5 : 1, sc: pop(lt, 0.05, 0.3) * (1 + 0.12 * blip(lt, ha, 0.4)), t });
        K.pill('NEXT', 165, 1108, 32, C.yellow, C.ink, pop(lt, 0.12, 0.3));
        badge(850, 95, pop(lt, 0.2, 0.3), 32);
        K.followPill(880, 175, pop(lt, 0.3), t, 32);
        ctx.restore();
      } });
    const slamT = T_LAST - 0.68;
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.4 }); cue(st + ha, 'pop', { gain: 0.3 }); cue(slamT, 'slam', { gain: 0.9 }); cue(slamT + 0.2, 'boing', { gain: 0.35 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
