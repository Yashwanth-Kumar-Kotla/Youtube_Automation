// WHY DO YOU JERK AWAKE AS YOU FALL ASLEEP?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): evening living room, the hero SITS on the terracotta sofa under a pale-blue lap blanket,
// caught at the PEAK of a whole-body jolt: hopped off the seat, arms flung up, eyes snapped wide, "o" mouth, shock lines, the
// screen-right leg kicked out from under the blanket and the blanket corner flipped up; top-left a small dream bubble: a foot
// dropping through a MISSING (dashed) stair. "FELT THIS JOLT?" (owner 2026-12-25) from frame 0 at y 140, above his head.
// The hook scene runs on its own clock tl (0 = frame 1): tl < -0.25 dozing (slumped, eyes closed, Z z z; the bubble pops at
// -1.0 and the foot misses at -0.45), -0.25..0 the jolt ramps up, 0..1.35 peak hold (the 0.9 s grab = the peak), then he settles.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 + end card (TEST 14 arm B:
// NO end question, the hook pill is not re-shown).
// A/B: big stacked "A WARNING SIGN" (warning icon) / "B NORMAL TWITCH" (twitch icon) pop on "warning" / "normal" in line 1, shrink
// into a small top-left tracker (lines 2-6), grow back in line 7: B gets the check on "normal", A a grey X + dims. Silent
// COMMENT A OR B pill (50 px, 1.5 s) top centre after "twitch". The falling theory is labelled "ONE IDEA" on screen (lines 6).
// Rewatch: the missed-stair bubble in frame 1; the tiny "UP TO 70%" sleepers; the door-slam startle tile in line 4 glows with the
// same yellow ring as the startle spot in the x-ray head, and comes back on the doctors' NORMAL TWITCHES list in line 7.
// words.json fixes (Whisper timing, set from the waveform energy onsets): L7 "Answer:" 24.30 → 24.16 (speech starts at 24.16;
// the ANSWER caption chunk was 0.24 s); L9 "how" 31.50-31.52 (0.02 s glitch) → 31.44-31.54.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, line, circle, bigText } from './core/lib.js';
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
  const blip = (lt, a, d = 0.35) => (lt > a && lt < a + d ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };
  const plain = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const shadow = (x, y, rx, a = 0.22) => { ctx.save(); ctx.globalAlpha = a; ctx.beginPath(); ctx.ellipse(x, y, rx, 15, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore(); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const NOWIN = { win: [-900, -900, 10, 10] };
  const LAP = { e: [205, 30], h: [118, 112] }, FLOP = { e: [200, 20], h: [238, 150] };

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('regularly', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.hjNeckBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 62, TA = 'WARNING SIGN', TB = 'NORMAL TWITCH';
  const wA = () => K.clAbWidth(TA, PS), wB = () => K.clAbWidth(TB, PS);
  const LAY = (yA, yB, extra) => { const x0 = (W - (wB() + extra)) / 2; return { a: [x0, yA], b: [x0, yB], sc: 1, x0 }; };
  const TRACK = { a: [40, 92], b: [40, 170], sc: 0.55 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK);
  const ABswap = (k, L1, o = {}) => {   // k 0 = big pills (layout L1), 1 = tracker
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, { sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['FELT', 0], ['THIS', 0], ['JOLT?', 1]], QY = 140, QS = 72;
  const HK = { x: 560, seat: 900, s: 0.85 }, BUB = [190, 330, 0.6];
  const Jof = (tl) => tl < -0.25 ? 0 : tl < 0 ? eo((tl + 0.25) / 0.25) : tl < 1.35 ? 1 : 1 - eio(seg(tl, 1.35, 1.9));
  const hookScene = (tl, loop = false) => {
    K.rswEvening(1080, NOWIN);
    shadow(HK.x, 1128, 400, 0.25);
    K.sofa(HK.x, HK.seat, HK.s);
    const J = Jof(tl), peak = tl > -0.08 && tl < 1.35, settle = tl >= 1.35;
    const slump = tl < -0.25 ? 0.7 + 0.3 * Math.sin(tl * 3.1) : 0;
    const shake = tl > 0 && tl < 0.45 ? 4 * Math.sin(tl * 52) * (1 - tl / 0.45) : 0;
    const drowsy = !loop && tl > Wx('asleep?', 0) - 0.05;
    const R = K.hjCouchHero({ x: HK.x + shake, y: HK.seat - 190 * HK.s, s: HK.s, J, slump,
      eyes: J > 0.35 ? 'wide' : (settle ? (drowsy ? 'n' : 'wide') : 'closed'), tired: drowsy ? 0.75 : 0,
      mouth: J > 0.35 ? 'o' : (settle ? 'flat' : 'flat'), brow: J > 0.35 ? 1 : (settle ? 0.75 : 0.1) });
    if (peak || (tl >= 1.35 && tl < 1.6)) K.shockLines(R.head[0], R.head[1], 135, tl < 1.35 ? clamp((J - 0.5) * 2) : 1 - seg(tl, 1.35, 1.6));
    if (tl < -0.25) K.zzz(R.head[0] + 80, R.head[1] - 60, tl + 100, 1 - seg(tl, -1.1, -0.9), 60);
    const bsc = tl < 0 ? pop(tl, -1.0, 0.3) : 1 - eio(seg(tl, 1.75, 1.95));
    const miss = tl < 0 ? seg(tl, -0.45, -0.22) : 1;
    K.hjStairBubble(BUB[0], BUB[1], BUB[2], R.head[0] - 110, R.head[1] - 40, { sc: bsc, miss, t: tl });
    return R;
  };

  // ── 1 · HOOK "Why do you jerk awake as you fall asleep?" ──
  {
    const JK = Wx('jerk', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0.03, note: 'FRAME 1 = the jolt, big: the hero SITS on the evening sofa under a pale-blue lap blanket at the PEAK of a whole-body jolt (hopped off the seat, arms flung up, eyes wide, "o" mouth, shock lines), screen-right leg kicked out, blanket corner flipped up; top-left small dream bubble: a foot dropping through a missing (dashed) stair; FELT THIS JOLT? pill (y 140, above his head) from frame 0 (bounces on "jerk"); peak held to 1.35 s (0.9 s grab = peak), then he settles back, eyes wide; heavy lids on "asleep"',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => { K.clQPill(HQ, 540, QY, QS, 1 + 0.05 * blip(t, JK, 0.35)); });
      } });
    cue(0.0, 'boing', { gain: 0.4 }); cue(0.02, 'thud', { gain: 0.35 }); cue(JK, 'pop', { gain: 0.25 }); cue(1.4, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 2 · GUESS "That sudden kick: a warning sign, or a normal twitch?" (the kick replays; big stacked A / B pills) ──
  {
    const Le1 = T.lines[1].end, st = at('that', 1), ki = Wx('kick:', 1) - st, wa = Wx('warning', 1) - st, no = Wx('normal', 1) - st, tw = Wx('twitch?', 1) - st;
    const G = { x: 540, seat: 940, s: 0.7 };
    add({ id: 'S02', at: st, cam: [540, 1000], zoom: 0.03, note: 'guess: tighter on the hero on the sofa (on screen at the cut, eyes wide); on "kick" the jolt replays (hop, arms up, leg kicks, blanket corner flips) and settles; big stacked A WARNING SIGN (warning icon) pops on "warning", B NORMAL TWITCH (twitch icon) on "normal" (same size/style, y 222 / 352); yellow "?" right of his head on "twitch"; at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        K.rswEvening(1110, NOWIN);
        shadow(G.x, 1130, 330, 0.25);
        K.sofa(G.x, G.seat, 0.72);
        const J = lt < ki - 0.15 ? 0 : lt < ki + 0.05 ? eo(seg(lt, ki - 0.15, ki + 0.05)) : 1 - eio(seg(lt, ki + 0.45, ki + 0.85));
        const R = K.hjCouchHero({ x: G.x, y: G.seat - 190 * G.s, s: G.s, J, eyes: 'wide', mouth: J > 0.35 ? 'o' : 'flat', brow: J > 0.35 ? 1 : 0.7, look: lt > tw ? 1 : 0 });
        if (J > 0.5) K.shockLines(R.head[0], R.head[1], 115, clamp((J - 0.5) * 2));
        bigText('?', 880, 560, 150, C.yellow, 0.12, pop(lt, tw - 0.03, 0.3));
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), L1 = LAY(225, 365, 155), iconK = 1 - eio(seg(k, 0, 0.4)), ix = L1.x0 + wB() + 100;
          const sa = pop(lt, wa - 0.03, 0.25), sb = pop(lt, no - 0.03, 0.25);
          K.hjIcon('warn', ix, 225, 1.0, sa * iconK); K.hjIcon('twitch', ix, 365, 1.0, sb * iconK);
          ABswap(k, L1, { sa, sb });
        });
      } });
    cue(st, 'whoosh'); cue(st + ki, 'boing', { gain: 0.4 }); cue(st + wa, 'pop', { gain: 0.5 }); cue(st + no, 'pop', { gain: 0.5 }); cue(st + tw, 'boing', { gain: 0.25 });
  }

  // ── 3 · "Feels like falling?" (the dream plays big: the foot drops through the missing stair; the dozing hero dips) ──
  {
    const st = at('feels', 2), fe = Wx('feels', 2) - st, fa = Wx('falling?', 2) - st;
    add({ id: 'S03', at: st, cam: [560, 1000], zoom: 0.04, note: 'the falling feel (on screen at the cut): a big dream bubble (missing dashed stair, one foot on the top step, the other stepping forward) over the hero dozing on the sofa below (eyes closed); the foot drops through the missing step on "falling" (yellow down arrow, motion ticks) and the dozing hero dips 14 px with a twitch; tracker top left',
      draw(lt, d, t) {
        K.rswEvening(1110, NOWIN);
        shadow(540, 1135, 300, 0.25);
        K.sofa(540, 985, 0.6);
        const dip = 14 * blip(lt, fa, 0.45), sl = 0.8 + 0.2 * Math.sin(t * 3);
        const R = K.hjCouchHero({ x: 540, y: 985 - 190 * 0.5 + dip, s: 0.5, J: 0, slump: sl, eyes: 'closed', mouth: 'flat', brow: 0.1 + 0.6 * blip(lt, fa, 0.5), sad: 0.4 * blip(lt, fa, 0.5) });
        K.hjStairBubble(560, 440, 1.0, 560, 440, { sc: lerp(0.85, 1, eo(seg(lt, 0, 0.25))) * (1 + 0.04 * blip(lt, fe, 0.35)), miss: seg(lt, fa - 0.35, fa + 0.05), t });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + fe, 'pop', { gain: 0.3 }); cue(st + fa - 0.1, 'zip', { gain: 0.35 }); cue(st + fa + 0.1, 'thud', { gain: 0.3 });
  }

  // ── 4 · "Up to seventy percent of people experience these." (10 tiny sleepers; 7 jolt awake; UP TO 70% pill) ──
  {
    const st = at('up', 2), se = Wx('seventy', 2) - st, pe = Wx('percent', 2) - st, pp = Wx('people', 2) - st, ex = Wx('experience', 2) - st;
    const JOLT = [0, 1, 3, 4, 5, 7, 9], HAIR = [C.hair, '#C8734A', '#6B4A34', '#B9B2A6', '#E2B65A', '#3B2A20', '#6B4A34', '#C8734A', '#E2B65A', C.hair];
    const COV = [K.HJ.blanket, '#F2C14E', '#E57A8A', K.HJ.blanket, '#7CC487', '#E57A8A', K.HJ.blanket, '#7CC487', '#F2C14E', K.HJ.blanket];
    const COVD = { [K.HJ.blanket]: K.HJ.blanketD, '#F2C14E': '#D9A62E', '#E57A8A': '#C9566E', '#7CC487': '#5BAE6A' };
    add({ id: 'S04', at: st, cam: [540, 650], zoom: 0.05, note: 'how many (on screen at the cut): 10 tiny sleepers in little beds (2 rows of 5), all asleep; UP TO 70% pill (yellow 70%) pops on "seventy"; from "percent" to "people" 7 of the 10 pop up awake one after another (wide eyes, yellow startle dashes), 3 sleep on; on "experience" the 7 bounce together; tracker top left',
      draw(lt, d, t) {
        plain();
        for (let i = 0; i < 10; i++) {
          const x = 140 + (i % 5) * 200, y = i < 5 ? 595 : 895, k = JOLT.indexOf(i);
          const tj = k < 0 ? 99 : pe + k * (pp - pe) / 6, j = k < 0 ? 0 : eo(seg(lt, tj - 0.05, tj + 0.1));
          const b = k < 0 ? 0 : blip(lt, ex + k * 0.03, 0.35);
          K.hjMiniSleeper(x, y - 14 * b, 0.95, { jolt: j, hair: HAIR[i], cover: COV[i], coverD: COVD[COV[i]], sc: pop(lt, 0.02 + (i % 5) * 0.015, 0.25) });
        }
        scr(() => { K.clQPill([['UP', 0], ['TO', 0], ['70%', 1]], 540, 320, 84, pop(lt, se - 0.03, 0.3) * (1 + 0.05 * blip(lt, pe, 0.35))); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + se, 'slam', { gain: 0.35 }); JOLT.forEach((_, k) => cue(st + pe + k * (pp - pe) / 6, 'pop', { gain: 0.22 })); cue(st + ex, 'boing', { gain: 0.3 });
  }

  // ── 5 · RELATABLE "Ever kicked the blanket, or your partner, while drifting off?" (double bed from the foot end) ──
  {
    const st = at('ever', 3), ki = Wx('kicked', 3) - st, bl = Wx('blanket,', 3) - st, pa = Wx('partner,', 3) - st, dr = Wx('drifting', 3) - st;
    const B = [540, 720, 1.1];
    add({ id: 'S05', at: st, cam: [540, 900], zoom: 0.05, note: 'relatable (bed on screen at the cut): night bedroom, a double bed seen from the foot end, the hero (left) and his partner (right, ginger hair) asleep; on "kicked" the hero jolts (eyes wide, shock lines) and his kick flips the blanket\'s bottom-left corner up (bare foot pops out), blanket bounce on "blanket"; on "partner" her eyes pop open + yellow "!" (no contact, comic); on "drifting" he dozes off again (eyes closed) while she frowns at him; tracker top left',
      draw(lt, d, t) {
        K.rswEvening(1010, NOWIN);
        shadow(540, 1130, 440, 0.25);
        const fly = eo(seg(lt, ki - 0.05, ki + 0.2)) * (1 - 0.15 * blip(lt, bl, 0.4)), hz = lt > ki - 0.05 && lt < dr;
        const pz = lt > pa - 0.05;
        K.hjDoubleBed(B[0], B[1], B[2], { fly,
          hero: { eyes: hz ? 'wide' : 'closed', mouth: hz ? 'o' : 'flat', brow: hz ? 1 : 0.1 },
          partner: { eyes: pz ? (lt > dr ? 'n' : 'wide') : 'closed', look: lt > dr ? -1 : 0, mouth: pz ? (lt > dr ? 'flat' : 'o') : 'flat', brow: pz ? (lt > dr ? 0.2 : 1) : 0.1, frown: lt > dr } });
        const HH = [B[0] - 190 * B[2], B[1] - 212 * B[2]], PH = [B[0] + 190 * B[2], B[1] - 212 * B[2]];
        if (hz && lt < ki + 0.7) K.shockLines(HH[0], HH[1], 95, 1 - seg(lt, ki + 0.45, ki + 0.7));
        if (lt > dr) K.zzz(HH[0] + 90, HH[1] - 10, t, seg(lt, dr, dr + 0.2), 55);
        bigText('!', PH[0] + 105, PH[1] - 95, 120, C.yellow, 0.15, pop(lt, pa - 0.02, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ki, 'boing', { gain: 0.4 }); cue(st + bl, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + pa, 'pop', { gain: 0.45 }); cue(st + dr, 'tock', { gain: 0.25 });
  }

  // ── 6 · "It starts where your brain runs your startle reflex." (x-ray head: startle spot glows; door-slam tile glows the same) ──
  const LX = [400, 650, 300];
  {
    const st = at('it', 4), sa = Wx('starts', 4) - st, br = Wx('brain', 4) - st, ru = Wx('runs', 4) - st, stl = Wx('startle', 4) - st, re = Wx('reflex.', 4) - st;
    const SP = K.hjLensPt(LX[0], LX[1], LX[2], K.HJ_SPOT);
    add({ id: 'S06', at: st, cam: [SP[0], SP[1] + 60], zoom: 0.08, note: 'where it starts (lens on screen at the cut): big side x-ray head (profile facing left, pink brain, cyan spine); a yellow glow spot at the base of the brain pulses on "starts", rings out on "brain"; a yellow spark runs down the spine on "runs"; on "startle" a door-slam tile pops right (the hero jumps at a slamming door) whose rim lights up in the SAME yellow as the startle spot + STARTLE pill under it; tile jump + both glows pulse on "reflex"; no anatomy name on screen; tracker top left',
      draw(lt, d, t) {
        plain();
        const g = Math.max(0.6 * eo(seg(lt, sa - 0.05, sa + 0.2)), lt > br ? 0.8 : 0, blip(lt, re, 0.6));
        K.hjBrainLens(LX[0], LX[1], LX[2], { glow: g, ring: Math.max(blip(lt, br, 0.6), blip(lt, re, 0.6)), spark: seg(lt, ru, ru + 0.55) || -1, t, sc: pop(lt, 0.02, 0.25) });
        const tg = lt > stl ? Math.max(0.7, blip(lt, re, 0.6)) : 0;
        K.hjCard(850, 760, 240, 240, { sc: pop(lt, stl - 0.03, 0.3), hi: tg }, () => { ctx.scale(0.92, 0.92); K.hjSlamInner({ jump: eo(seg(lt, stl, stl + 0.15)) }); });
        K.pill('STARTLE', 850, 960, 46, C.ink, C.white, pop(lt, stl, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sa, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + br, 'pop', { gain: 0.4 }); cue(st + ru, 'slide', { dur: 0.5, gain: 0.25 }); cue(st + stl, 'pop', { gain: 0.4 }); cue(st + re, 'slam', { gain: 0.35 });
  }

  // ── 7 · RE-HOOK "But here's the weird part: scientists aren't sure why." (hard cut: dark case board) ──
  {
    const st = at('but', 5), we = Wx('weird', 5) - st, pa = Wx('part:', 5) - st, sc = Wx('scientists', 5) - st, su = Wx('sure', 5) - st;
    const SHRUG = { e: [232, -20], h: [302, -104] };
    add({ id: 'S07', at: st, cam: [540, 880], zoom: 0.05, note: 'RE-HOOK, clear change (hard cut to a dark case board; on screen at the cut): a pinned polaroid of the jolt (head popping off a pillow); big yellow "?" right on "weird", wobble on "part"; two scientists in lab coats pop up at the sides on "scientists" and shrug (brows up); red UNSOLVED stamp slams between them on "sure" (not over a face); tracker top left',
      draw(lt, d, t) {
        ctx.fillStyle = K.HJ.board; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.hjCard(540, 415, 300, 330, { rot: -0.05, sc: lerp(0.88, 1, eo(seg(lt, 0, 0.25))) }, () => {
          ctx.fillStyle = K.HJ.boardD; ctx.fillRect(-130, -145, 260, 245); K.rswJoltBadge(0, -22, 1.18, 1, t);
        });
        circle(540, 262, 14, C.ink); circle(540, 262, 10, C.red);
        bigText('?', 875, 420, 230, C.yellow, 0.12 + 0.08 * Math.sin(lt * 9) * blip(lt, pa, 0.6), pop(lt, we - 0.03, 0.3));
        const up = (i) => eo(seg(lt, sc - 0.05 + i * 0.06, sc + 0.25 + i * 0.06));
        [[230, '#B9B2A6', true], [850, '#6B4A34', false]].forEach(([x, hair, gl], i) => {
          const k = up(i); if (k <= 0) return;
          ctx.save(); ctx.globalAlpha = clamp(k * 3);
          shadow(x, 1128, 120, 0.3 * k);
          const sh = K.armPose(K.ARM.down, SHRUG, eo(seg(lt, sc + 0.25, sc + 0.5)));
          K.doctor({ x, y: lerp(960, 820, k), s: 0.5, hairCol: hair, glasses: gl, arm: sh, armL: sh, eyes: 'n', look: i ? -1 : 1, brow: 0.9, mouth: 'flat' });
          ctx.restore();
        });
        K.stamp('UNSOLVED', 540, 655, 58, -0.08, lt > su - 0.02 ? lerp(1.6, 1, eo(seg(lt, su - 0.02, su + 0.15))) : 0);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + we, 'boing', { gain: 0.4 }); cue(st + sc, 'pop', { gain: 0.35 }); cue(st + su, 'slam', { gain: 0.5 });
  }

  // ── 8 · "One idea: your muscles go slack," (ONE IDEA pill; a taut muscle goes slack; the dozing hero flops) ──
  const IDEA = (t, sc = 1) => K.pill('ONE IDEA', 640, 300, 66, C.yellow, C.ink, sc);
  {
    const st = at('one', 6), id = Wx('idea:', 6) - st, mu = Wx('muscles', 6) - st, sl = Wx('slack,', 6) - st;
    add({ id: 'S08', at: st, cam: [540, 950], zoom: 0.02, note: 'the hedged theory (hero on screen at the cut): the hero dozing on the sofa (left, eyes closed); yellow ONE IDEA pill pops top centre on "idea" (the hedge stays on screen); a taut pink muscle between two bone ends + MUSCLE pill pops right on "muscles"; on "slack" the muscle sags into a U and greys, and the hero slumps (arms flop to his sides, head lolls); tracker top left',
      draw(lt, d, t) {
        plain();
        shadow(335, 1128, 280, 0.2);
        K.sofa(335, 970, 0.6);
        const k = eio(seg(lt, sl - 0.05, sl + 0.4));
        K.hjCouchHero({ x: 335, y: 970 - 190 * 0.62, s: 0.62, J: 0, slump: 0.4 + 0.6 * k, arm: K.armPose(LAP, FLOP, k), armL: K.armPose(LAP, FLOP, k), eyes: lt > mu ? 'closed' : 'n', tired: lt > mu ? 0 : 0.8, mouth: 'flat', brow: 0.2 });
        K.hjMuscle(820, 640, 0.5, { slack: seg(lt, sl - 0.05, sl + 0.4), sc: pop(lt, mu - 0.03, 0.3), t });
        scr(() => { IDEA(t, pop(lt, id - 0.03, 0.3)); K.pill('MUSCLE', 820, 820, 48, C.ink, C.white, pop(lt, mu + 0.02, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + id, 'pop', { gain: 0.4 }); cue(st + mu, 'pop', { gain: 0.35 }); cue(st + sl, 'slide', { dur: 0.4, gain: 0.3 });
  }

  // ── 9 · "and your brain thinks you're falling." (brain + thought bubble of a tumbling figure; ONE IDEA stays) ──
  {
    const st = at('and', 6), br = Wx('brain', 6) - st, th = Wx('thinks', 6) - st, fa = Wx('falling.', 6) - st;
    add({ id: 'S09', at: st, cam: [540, 700], zoom: 0.05, note: 'the brain\'s mistake (brain on screen at the cut): a big pink brain bottom left (bounce on "brain"); a thought bubble with a tumbling figure + missed-step lines pops top right on "thinks"; on "falling" the brain jolts (wobble, shock lines, yellow burst); ONE IDEA pill stays top centre; tracker top left',
      draw(lt, d, t) {
        plain();
        const jo = blip(lt, fa, 0.5);
        if (lt > fa) K.burst(410, 790, 2.6, 1 - seg(lt, fa + 0.2, fa + 0.6));
        K.brain(410 + 6 * Math.sin(lt * 50) * jo, 800, 0.8 * (1 + 0.05 * blip(lt, br, 0.35)), { t, wob: lt > fa ? 1 : 0.3 });
        if (lt > fa) { ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, 860, 2400); ctx.clip(); K.shockLines(410, 790, 270, 1 - seg(lt, fa + 0.4, fa + 0.7)); ctx.restore(); }
        K.rswStepBubble(800, 540, 0.75, 560, 650, { sc: pop(lt, th - 0.03, 0.3), t });
        scr(() => { IDEA(t); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + br, 'pop', { gain: 0.35 }); cue(st + th, 'pop', { gain: 0.3 }); cue(st + fa, 'boing', { gain: 0.45 });
  }

  // ── 10 · ANSWER "Answer: normal twitch." (tracker grows back; B check, A grey X; the hero sleeps on, smiling) ──
  const CMT0 = Wx('twitch.', 7) + 0.1, CMT1 = CMT0 + 1.0;
  const comment = (t) => K.pill('COMMENT A OR B', 540, 172, 50, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 7), no = Wx('normal', 7) - st;
    add({ id: 'S11', at: st, cam: [540, 1000], zoom: 0.03, note: 'ANSWER (70%): the hero dozing peacefully on the sofa below (on screen at the cut); the tracker grows back into the big stacked pills (y 330 / 470); on "normal" B NORMAL TWITCH gets the green check, A WARNING SIGN a grey X + dims, and the sleeping hero smiles; silent COMMENT A OR B pill (50 px, 1.5 s) top centre from 0.1 s after "twitch"',
      draw(lt, d, t) {
        plain();
        shadow(540, 1135, 300, 0.2);
        K.sofa(540, 990, 0.58);
        K.hjCouchHero({ x: 540, y: 990 - 190 * 0.55, s: 0.55, J: 0, slump: 0.5 + 0.2 * Math.sin(t * 2.5), eyes: 'closed', mouth: lt > no + 0.1 ? 'smile' : 'flat', brow: 0.2 });
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.35), LAY(330, 470, 110), { check: pop(lt, no, 0.3), hb: blip(lt, no, 0.4), dimA: eo(seg(lt, no, no + 0.25)), wrong: pop(lt, no + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + no, 'slam', { gain: 0.45 }); cue(st + no + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 11 · "Doctors group it with hiccups." (a doctor points at the NORMAL TWITCHES list: jolt, startle, hiccups) ──
  {
    const st = at('doctors', 7), dc = Wx('doctors', 7) - st, gr = Wx('group', 7) - st, hi = Wx('hiccups.', 7) - st;
    const BX = 660, ROW = [535, 740, 945];
    add({ id: 'S12', at: st, cam: [600, 700], zoom: 0.04, note: 'the group (doctor + list on screen at the cut): a doctor (lab coat, grey hair, glasses) at the left points at a white board titled NORMAL TWITCHES; rows pop in: JOLT (head popping off a pillow) at the cut, STARTLE (the door-slam tile from line 4) on "group", HICCUPS (hero with a HIC! bubble) on "hiccups"; COMMENT A OR B finishes top centre',
      draw(lt, d, t) {
        plain();
        shadow(175, 1128, 110, 0.2);
        K.hjCard(BX, 690, 620, 760, { sc: lerp(0.9, 1, eo(seg(lt, 0, 0.25))) });
        K.pill('NORMAL TWITCHES', BX, 385, 46, C.ink, C.white, 1);
        const rows = [['JOLT', 0.03], ['STARTLE', gr - 0.03], ['HICCUPS', hi - 0.03]];
        rows.forEach(([lab, a], i) => {
          const sc = pop(lt, a, 0.3), y = ROW[i];
          K.hjCard(BX - 160, y, 150, 150, { sc }, () => {
            if (i === 0) { ctx.fillStyle = K.HJ.boardD; ctx.fillRect(-80, -80, 160, 160); K.rswJoltBadge(0, 0, 0.72, 1, t); }
            else if (i === 1) { ctx.scale(0.58, 0.58); K.hjSlamInner({ jump: 1 }); }
            else { ctx.fillStyle = '#EDE6D8'; ctx.fillRect(-80, -80, 160, 160); K.heroHead(-18, 22 - 8 * blip(lt, hi + 0.05, 0.3), 0.4, { eyes: 'wide', mouth: 'o', brow: 0.8 }); K.hicBubble(40, -40, 0.36, 1, 1, 0.1); }
          });
          K.pill(lab, BX + 105, y, 48, C.ink, C.white, sc);
        });
        const pt = K.armPose(K.ARM.down, { e: [230, -70], h: [330, -150] }, eo(seg(lt, 0.02, 0.3)));
        K.doctor({ x: 175, y: 830, s: 0.5, arm: pt, finger: lt > 0.2 ? 1.35 : null, eyes: 'n', look: 1, brow: 0.5 + 0.3 * blip(lt, dc, 0.4), mouth: 'smile' });
        scr(() => comment(t));
      } });
    cue(st, 'whoosh'); cue(st + gr, 'pop', { gain: 0.35 }); cue(st + hi, 'pop', { gain: 0.4 }); cue(st + hi + 0.1, 'boing', { gain: 0.25 });
  }

  // ── 12 · "Regularly keeping you awake? See a doctor." (night bed, the hero jolts again and again, clock runs; clipboard check) ──
  {
    const st = at('regularly', 8), re = Wx('regularly', 8) - st, aw = Wx('awake?', 8) - st, dc = Wx('doctor.', 8) - st;
    const HOPS = [re, re + 0.3, re + 0.6];
    add({ id: 'S13', at: st, cam: [560, 700], zoom: 0.04, note: 'calm check (bed on screen at the cut): night bedroom, the hero lying in bed; on "regularly" he jolts three times (head hops off the pillow, small shock lines) while the wall clock runs on (no digits); on "awake" he lies wide-eyed and tired; on "doctor" a doctor\'s clipboard (red cross) pops top centre + green check; + FOLLOW pops top left on "regularly"',
      draw(lt, d, t) {
        K.rswEvening(1080, { win: [70, 250, 230, 230] });
        shadow(560, 1068, 420, 0.25);
        const hop = Math.max(...HOPS.map((h) => blip(lt, h, 0.25)));
        ctx.save(); ctx.translate(0, -16 * hop);
        K.bed(560, 860, 1.0, { sleeper: { eyes: hop > 0.2 || lt > aw ? 'wide' : 'closed', tired: lt > aw ? 0.8 : 0, brow: hop > 0.2 ? 1 : 0.3, mouth: hop > 0.2 ? 'o' : 'flat' } });
        ctx.restore();
        if (hop > 0.2) K.shockLines(345, 760, 80, hop);
        K.wallClock(845, 390, 95, { hour: lerp(1, 3.2, eio(seg(lt, 0, aw + 0.3))), from: 1 });
        const cs = pop(lt, dc - 0.05, 0.3);
        if (cs > 0) { ctx.save(); ctx.translate(540, 390); ctx.scale(cs, cs); K.clipboard(0, 0, 0.42, 1, 0.04); ctx.restore(); K.checkMark(570, 450, 1.0, pop(lt, dc + 0.12, 0.3)); }
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); HOPS.forEach((h) => cue(st + h, 'tock', { gain: 0.3 })); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc, 'pop', { gain: 0.35 }); cue(st + dc + 0.12, 'slam', { gain: 0.3 });
  }

  // ── 13 · TEASE "Next Body File: how your phone can put sixty pounds on" (same sofa: hunched over the phone, 60 LB lands) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, ph = Wx('phone', 9) - st, si = Wx('sixty', 9) - st, po = Wx('pounds', 9) - st;
    const X = 540, SEAT = 920, s = 0.78;
    add({ id: 'S14', at: st, cam: [540, 1000], zoom: 0.04, note: 'tease (cut on "Next"): the same evening sofa + blanket, the hero (on screen at the cut) hunched over his phone (back to camera, both hands on it), head dropped forward; NEXT pill + neck badge pop at lt 0.05; BODY FILES on "Body"; the phone bounces on "phone" and his head sinks further; a 60 LB kettlebell pops beside his head (right, no contact) on "sixty"; on "pounds" it bounces, a red arrow points from it to his neck, his head sinks further and red ache zigzags appear beside the neck; + FOLLOW stays',
      draw(lt, d, t) {
        K.rswEvening(1080, NOWIN);
        shadow(X, 1130, 380, 0.25);
        K.sofa(X, SEAT, 0.8);
        const HY = SEAT - 190 * s, land = eo(seg(lt, po - 0.08, po + 0.05));
        K.hjLegs(X, HY, s, 0); K.hjLapBlanket(X, HY, s, 0);
        const drop = 0.35 + 0.25 * eio(seg(lt, ph, ph + 0.4)) + 0.4 * land;   // head sinks further on "pounds"
        const R = K.hjHunchHero({ x: X, y: HY, s, drop, eyes: 'n', mouth: 'flat', brow: 0.2 + 0.5 * land, sad: 0.6 * land });
        const ks = pop(lt, si - 0.03, 0.3), ar = pop(lt, po - 0.03, 0.3);
        K.hjKettlebell(800, 375 - 18 * blip(lt, po, 0.35), 0.6, { sc: ks });
        if (ar > 0) {
          ctx.save(); ctx.globalAlpha = clamp(ar);
          for (const [c, w] of [[C.ink, 22], [C.red, 11]]) { line([[740, 492], [660, 598]], c, w); line([[652, 562], [652, 608], [698, 608]], c, w); }
          line([[X - 120, R.neck[1] - 10], [X - 140, R.neck[1] + 6], [X - 120, R.neck[1] + 22], [X - 140, R.neck[1] + 38]], C.red, 9);
          ctx.restore();
        }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3) * (1 + 0.1 * blip(lt, po, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + ph, 'tock', { gain: 0.3 }); cue(st + si, 'pop', { gain: 0.35 }); cue(st + po, 'thud', { gain: 0.5 });
  }

  // ── 14 · LOOP "your neck." → the frame-1 sofa: he dozes (head drooping), dreams the missed stair, JOLTS = frame 1 + end card ──
  {
    const st = at('your', 9, 1), HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 sofa on clock t - T_LAST (punch cancelled, zoom 0): the hero dozes under the blanket (head drooping forward, Z z z), the missed-stair dream bubble pops, the foot drops through, he JOLTS: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + neck badge (top right); no end question (TEST 14 arm B)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, true);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(T_LAST - 0.95, 'pop', { gain: 0.25 }); cue(T_LAST - 0.35, 'zip', { gain: 0.3 }); cue(T_LAST - 0.1, 'boing', { gain: 0.35 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
