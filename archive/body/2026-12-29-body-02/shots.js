// WHY DOES YOUR NECK ACHE WHEN YOU SLOUCH?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): evening living room, SIDE VIEW close-up, the hero SITS on the terracotta sofa slumped over the
// phone in his lap (near hand on the phone), the far hand rubbing the back of his neck, wincing; a round cyan x-ray window on the neck
// shows the strained back-of-neck muscle glowing red; red ache zigzags behind. "NECK ACHING NOW?" (owner 2026-12-25) from frame 0 at
// y 165, above his head. The hook scene runs on its own clock tl (0 = frame 1): from -2.2 he is already bent over the phone,
// slumps further (-1.5..-0.5), the rub hand comes up (-0.75..-0.3), the window pops and he winces (-0.45..0). tl >= 0 holds the slumped rub.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus the end
// card and the silent TEST 14 arm A question "WHERE'S YOUR PHONE?" (from 31.45 s, y 272, between the end card and his head).
// A/B: big stacked "A SAME LOAD" / "B MORE THAN DOUBLE" (same weight-plate icon) pop on "same" / "double" in line 1, shrink into a
// small top-left tracker (lines 2-6, unchanged on "sixty pounds"), grow back in line 7: B gets the check on "More", A a grey X +
// dims. Silent COMMENT A OR B pill (46 px, 1.5 s) after "double". No "27" before "Twenty-seven" (23.90).
// Rewatch: the "10-12 LB" bowling ball of line 2 comes back as a ghost beside the 27 LB kettlebell in line 7; the protractor's
// 15° tick is planted in lines 5-6 before the answer stops there.
// words.json fixes (Whisper timing, set from the waveform energy onsets): L1 Glance/down/slightly 2.54/2.70/2.96 → 2.34/2.70/3.12
// (speech starts at 2.34); L2 "is" 6.92 → 7.20; L3 "your" 10.74-10.76 → 10.66-10.76; L5 "But" 15.64-15.68 → 15.58-15.70;
// L7 "Twenty-seven" 23.64 → 23.90 (silence 23.76-23.88); L7 "More" 25.20-25.20 (zero length) → 25.04-25.22; L9 "Next"
// 28.52-28.54 → 28.36-28.50; L9 "why" 29.78 → 29.68. Caps re-chunked (chunks under 0.3 s): L2 "YOUR HEAD ALONE | IS LIKE A |
// TEN TO", L5 "PHONE IN YOUR | LAP?", L7 "EVEN A SLIGHT | GLANCE?".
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
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;
  const NOWIN = { win: [-900, -900, 10, 10] };
  const room = (floor = 1300) => K.rswEvening(floor, NOWIN);
  const film = () => { ctx.fillStyle = C.xnavy; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('doctor.', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.nkSodaBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, reveal layout, tracker (top left) ──
  const PS = 52, TA = 'SAME LOAD', TB = 'MORE THAN DOUBLE';
  const wB = () => K.clAbWidth(TB, PS);
  const LAY = (yA, yB, extra) => { const x0 = (W - (wB() + extra)) / 2; return { a: [x0, yA], b: [x0, yB], sc: 1, x0 }; };
  const TRACK = { a: [40, 80], b: [40, 150], sc: 0.55 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: (o.wrong || 0) > 0.08 ? o.wrong : 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK);
  const ABswap = (k, L1, o = {}) => {   // k 0 = big pills (layout L1), 1 = tracker
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, { sa: inn, sb: inn });
  };

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['NECK', 0], ['ACHING', 1], ['NOW?', 0]], QY = 165, QS = 74;
  const HK = { x: 260, y: 1150, s: 1.55 };
  const hookScene = (tl) => {
    room(1300);
    K.nkSofaSide(HK.x, HK.y, HK.s, { len: 700, base: 800 });
    const sl = tl >= 0 ? 1 : lerp(0.8, 1, eio(seg(tl, -1.5, -0.5))), rub = tl >= 0 ? 1 : eio(seg(tl, -0.75, -0.3));
    const wince = tl >= 0 || tl > -0.3, wk = tl >= 0 ? 1 : eo(seg(tl, -0.45, -0.15));
    const ph = tl >= 0 ? tl : 0;
    const R = K.nkSideHero({ x: HK.x, y: HK.y, s: HK.s, lean: lerp(0.12, 0.32, sl), flex: lerp(0.3, 0.75, sl), rub, t: tl,
      rubAt: [-62, -30 + 8 * Math.sin(tl * 9)], win: 168 * wk, winAt: [-76, 4], strain: lerp(0.3, 1, wk),
      eyes: wince ? 'wince' : 'n', mouth: wince ? 'sad' : 'flat', pinch: wince ? 1 : 0, brow: 0, phoneAt: [240, -130], phoneRot: 0.9 });
    if (R.win && wk > 0.6) K.nkAche(R.win[0] - R.win[2] - 10, R.win[1] - 60, 1, Math.PI + 0.35, clamp((wk - 0.6) * 3), tl + 50);
    return R;
  };

  // ── 1 · HOOK "Why does your neck ache when you slouch?" ──
  {
    const AC = Wx('ache', 0), SL = Wx('slouch?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the ache, big: side-view close-up, the hero SITS slumped on the sofa over the phone in his lap (near hand on it), far hand rubbing the back of his neck, wincing; round cyan x-ray window on the neck: the back-of-neck muscle glowing red; red ache zigzags behind his neck; NECK ACHING NOW? pill (y 165, above his head) from frame 0, bounces on "ache"; held still (rub keeps going) through the 0.9 s grab',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, QY, QS, 1 + 0.05 * blip(t, AC, 0.35)));
      } });
    cue(0.0, 'boing', { gain: 0.3 }); cue(AC, 'pop', { gain: 0.3 }); cue(SL, 'tock', { gain: 0.25 });
  }

  // ── 2 · "Glance down slightly." (side view, sits upright with the phone, then glances down a little) ──
  const G = { x: 300, y: 1150, s: 1.15 };
  const glanceHero = (fl, o = {}) => K.nkSideHero({ x: G.x, y: G.y, s: G.s, lean: 0.04, flex: fl, phoneAt: [215, -230], phoneRot: 0.5, eyes: 'n', mouth: 'flat', ...o });
  {
    const st = at('glance', 1), dn = Wx('down', 1) - st, sli = Wx('slightly.', 1) - st;
    add({ id: 'S02', at: st, cam: [520, 900], zoom: 0.04, note: 'the try-it (hero on screen at the cut): side view, the hero sits upright on the sofa, phone held up in both hands; on "down" his head tips down a little (15°, eyes to the phone); a yellow "?" pops right of his head on "slightly"',
      draw(lt, d, t) {
        room(1300);
        K.nkSofaSide(G.x, G.y, G.s, { len: 700, base: 800 });
        const fl = 0.26 * eio(seg(lt, dn - 0.05, dn + 0.35));
        const R = glanceHero(fl, { look: 0 });
        bigText('?', R.head[0] + 250, R.head[1] - 120, 150, C.yellow, 0.12, pop(lt, sli - 0.03, 0.3));
      } });
    cue(st, 'whoosh'); cue(st + dn, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + sli, 'boing', { gain: 0.3 });
  }

  // ── 3 · GUESS "Same load on your neck, or more than double?" (big stacked A / B pills with the same plate icon) ──
  {
    const st = at('same', 1), sa = Wx('same', 1) - st, ne = Wx('neck,', 1) - st, db = Wx('double?', 1) - st, Le1 = T.lines[1].end;
    add({ id: 'S03', at: st, cam: [540, 900], zoom: 0.03, note: 'guess (hero on screen at the cut, head tipped down 15° at the phone): big stacked A SAME LOAD pops on "same", B MORE THAN DOUBLE on "double" (same size/style, same weight-plate icon, y 190 / 310); the back of his neck gets a small yellow pulse on "neck"; at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        room(1300);
        K.nkSofaSide(G.x, G.y, G.s, { len: 700, base: 800 });
        const R = glanceHero(0.26, { brow: 0.3 });
        if (lt > ne - 0.03) K.nkAche(R.back[0] - 20, R.back[1] - 10, 0.8, Math.PI + 0.5, blip(lt, ne - 0.03, 0.6) * 1.5, t);
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02)), L1 = LAY(190, 310, 188), iconK = 1 - eio(seg(k, 0, 0.4)), ix = L1.x0 + wB() + 132;
          const sA = pop(lt, sa - 0.03, 0.25), sB = pop(lt, db - 0.03, 0.25);
          K.nkPlate(ix, 190, 0.95, sA * iconK); K.nkPlate(ix, 310, 0.95, sB * iconK);
          ABswap(k, L1, { sa: sA, sb: sB, ha: blip(lt, sa + 0.1, 0.4), hb: blip(lt, db + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + sa, 'pop', { gain: 0.5 }); cue(st + ne, 'tock', { gain: 0.2 }); cue(st + db, 'pop', { gain: 0.5 }); cue(Le1 + 0.05, 'zip', { gain: 0.25 });
  }

  // ── 4 · "Your head alone is like a ten to twelve pound bowling ball." (head = bowling ball, 10-12 LB) ──
  const BALL = [745, 470, 128];
  {
    const st = at('your', 2), hd = Wx('head', 2) - st, li = Wx('like', 2) - st, te = Wx('ten', 2) - st, bo = Wx('bowling', 2) - st;
    const X = 250, Y = 1150, s = 1.35;
    add({ id: 'S04', at: st, cam: [520, 620], zoom: 0.05, note: 'the baseline (hero on screen at the cut): side view closer, sitting upright, phone low; his head bounces on "head"; a navy bowling ball pops right of his head on "like" with a "=" between; "10-12 LB" pill under the ball on "ten"; ball bounces on "bowling" (rewatch: same ball returns as a ghost in line 7); tracker top left',
      draw(lt, d, t) {
        room(1300);
        K.nkSofaSide(X, Y, s, { len: 700, base: 800 });
        ctx.save(); const b = 10 * blip(lt, hd, 0.35); ctx.translate(0, -b);
        const R = K.nkSideHero({ x: X, y: Y, s, lean: 0.02, flex: 0, phoneAt: [205, -150], phoneRot: 0.85, eyes: 'n', mouth: 'flat', brow: 0.2 + 0.6 * blip(lt, bo, 0.5) });
        ctx.restore();
        const bs = pop(lt, li - 0.03, 0.3) * (1 + 0.06 * blip(lt, bo, 0.35));
        bigText('=', 545, BALL[1], 120, C.white, 0, pop(lt, li + 0.05, 0.25));
        K.nkBall(BALL[0], BALL[1] - 14 * blip(lt, bo, 0.35), BALL[2], { sc: bs });
        scr(() => { K.pill('10-12 LB', BALL[0], 690, 54, C.ink, C.white, pop(lt, te - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); cue(st + hd, 'boing', { gain: 0.25 }); cue(st + li, 'thud', { gain: 0.4 }); cue(st + te, 'pop', { gain: 0.4 }); cue(st + bo, 'boing', { gain: 0.3 });
  }

  // ── 5 · "Held upright, your neck is built to carry it all day." (zoom into x-ray: calm muscles, spine stacked under the head) ──
  {
    const st = at('held', 3), up = Wx('upright,', 3) - st, ne = Wx('neck', 3) - st, bu = Wx('built', 3) - st, ca = Wx('carry', 3) - st, al = Wx('all', 3) - st;
    const X = 250, Y = 1150, s = 1.35;
    add({ id: 'S05', at: st, cam: [380, 620], zoom: 0.06, note: 'upright is fine (x-ray hero on screen at the cut): the same framing goes x-ray (whole body navy/cyan, head normal), sitting tall; the neck spine stacked straight under the head glows cyan on "neck"; the back-of-neck muscle is calm pink and gives a soft squeeze on "carry"; a small wall clock (no digits) pops right on "all" and its hand sweeps round; tracker top left',
      draw(lt, d, t) {
        film();
        K.nkSofaSide(X, Y, s, { len: 700, base: 600, xr: true });
        const sq = blip(lt, ca, 0.5);
        K.nkSideHero({ x: X, y: Y, s, lean: 0.0, flex: 0, xray: true, strain: 0.1 * sq, phoneAt: [205, -150], phoneRot: 0.85, eyes: 'n', mouth: lt > al ? 'smile' : 'flat', brow: 0.2 });
        K.wallClock(780, 560, 110, { hour: lerp(0, 12, eio(seg(lt, al, al + 0.8))), sc: pop(lt, al - 0.03, 0.3) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + ca, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + al, 'pop', { gain: 0.35 }); cue(st + al + 0.3, 'tock', { gain: 0.25 });
  }

  // ── 6 · RELATABLE "Ever looked up from scrolling with a stiff, sore neck?" (hunched scrolling → looks up → freezes, rubs) ──
  {
    const st = at('ever', 4), lo = Wx('looked', 4) - st, sc = Wx('scrolling', 4) - st, sf = Wx('stiff,', 4) - st, so = Wx('sore', 4) - st;
    const X = 280, Y = 1150, s = 1.4;
    add({ id: 'S06', at: st, cam: [560, 760], zoom: 0.04, note: 'relatable (hero on screen at the cut): side view, the hero hunched deep over his phone, thumb scrolling; on "looked" he starts to lift his head; on "stiff" it stops halfway with a judder + wince; on "sore" his far hand goes to the back of his neck and rubs, red ache zigzags; tracker top left',
      draw(lt, d, t) {
        room(1300);
        K.nkSofaSide(X, Y, s, { len: 700, base: 800 });
        const lift = eio(seg(lt, lo, sf)) * 0.55, jud = lt > sf && lt < sf + 0.35 ? 0.03 * Math.sin(lt * 70) : 0;
        const fl = 0.95 - lift + jud, stuck = lt > sf - 0.02;
        const rub = eio(seg(lt, so - 0.1, so + 0.25));
        const R = K.nkSideHero({ x: X, y: Y, s, lean: 0.24, flex: fl, phoneAt: [235, -140], phoneRot: 0.9, rub, t, rubAt: [-48, -52 + 8 * Math.sin(t * 9)],
          eyes: stuck ? 'wince' : 'n', mouth: stuck ? 'sad' : 'flat', pinch: stuck ? 1 : 0 });
        if (lt > sf - 0.02) K.nkAche(R.back[0] - 60, R.back[1] - 40, 1, Math.PI + 0.4, clamp((lt - sf) * 4), t);
        if (lt < sf) { const ph = R.phone; ctx.save(); ctx.globalAlpha = 0.8 * (1 - seg(lt, lo, sf)); for (const k of [0, 1]) line([[ph[0] + 70, ph[1] - 40 + k * 34 - ((lt * 120) % 34)], [ph[0] + 110, ph[1] - 40 + k * 34 - ((lt * 120) % 34)]], C.white, 8); ctx.restore(); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + sc, 'slide', { dur: 0.35, gain: 0.2 }); cue(st + sf, 'boing', { gain: 0.35 }); cue(st + so, 'tock', { gain: 0.3 });
  }

  // ── x-ray PROTRACTOR scene (lines 5-6): x-ray hero upright on the x-ray sofa, protractor round the base of the neck ──
  const PX = { x: 380, y: 860, s: 0.85, R: 272 };
  const protScene = (fl, strain, o = {}) => {
    film();
    K.nkSofaSide(PX.x, PX.y, PX.s, { len: 600, base: 150, xr: true });
    const R = K.nkSideHero({ x: PX.x, y: PX.y, s: PX.s, lean: 0, flex: fl, xray: true, strain, phoneAt: o.phoneAt || [215, -160], phoneRot: 0.85, eyes: o.eyes || 'n', mouth: o.mouth || 'flat', brow: o.brow || 0, pinch: o.pinch || 0 });
    return R;
  };

  // ── 7 · RE-HOOK "But here's the catch:" (hard cut to x-ray: upright hero, protractor pops round the neck) ──
  {
    const st = at('but', 5), he = Wx("here's", 5) - st, ca = Wx('catch:', 5) - st;
    add({ id: 'S07', at: st, cam: [440, 600], zoom: 0.05, note: 'RE-HOOK, clear change (hard cut to the x-ray film; on screen at the cut): the whole hero in x-ray, sitting upright on the x-ray sofa, phone in his lap; on "catch" a white neck-angle protractor slams in round the base of his neck (ticks every 15°, no numbers) with the yellow marker at 0; tracker top left',
      draw(lt, d, t) {
        const R = protScene(0, 0.1, { brow: 0.3 + 0.5 * blip(lt, ca, 0.5) });
        K.nkProtractor(R.c7[0], R.c7[1], PX.R, { mark: 0, sc: lt > ca - 0.03 ? lerp(1.4, 1, eo(seg(lt, ca - 0.03, ca + 0.15))) : 0 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + he, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + ca, 'slam', { gain: 0.45 });
  }

  // ── 8 · "phone in your lap? Upwards of sixty pounds." (head swings down to the lap angle; 60+ LB kettlebell; muscle red) ──
  {
    const st = at('phone', 5), la = Wx('lap?', 5) - st, upw = Wx('upwards', 5) - st, si = Wx('sixty', 5) - st, po = Wx('pounds.', 5) - st;
    add({ id: 'S08', at: st, cam: [480, 620], zoom: 0.05, note: 'tease payoff (x-ray hero + protractor on screen at the cut): his head swings down to the deep lap angle (60°) by "lap", the marker rides the arc; the back-of-neck muscle turns red; a 60+ LB kettlebell pops right of his head on "upwards" (no contact) + bounces on "sixty"; red ache zigzags on "pounds"; tracker top left UNCHANGED (no check)',
      draw(lt, d, t) {
        const k = eio(seg(lt, 0.05, la + 0.2)), fl = 1.05 * k;
        const R = protScene(fl, k, { eyes: 'n', mouth: lt > po ? 'sad' : 'flat', pinch: lt > po ? 1 : 0 });
        K.nkProtractor(R.c7[0], R.c7[1], PX.R, { mark: fl });
        K.nkBell(850, 500 - 16 * blip(lt, si, 0.35), 0.72, { sc: pop(lt, upw - 0.03, 0.3), text: '60+ LB', size: 64 });
        if (lt > po - 0.03) K.nkAche(R.back[0] - 30, R.back[1] - 30, 0.85, Math.PI + 0.9, clamp((lt - po) * 4), t);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: la, gain: 0.25 }); cue(st + upw, 'thud', { gain: 0.45 }); cue(st + si, 'boing', { gain: 0.25 }); cue(st + po, 'alarm', { dur: 0.4, gain: 0.2 });
  }

  // ── 9 · "Every fifteen degrees forward, your muscles work harder." (head clicks down 15° at a time; muscle warms each click) ──
  {
    const st = at('every', 6), fi = Wx('fifteen', 6) - st, de = Wx('degrees', 6) - st, fo = Wx('forward,', 6) - st, mu = Wx('muscles', 6) - st, ha = Wx('harder.', 6) - st;
    const CL = [fi, de, fo, mu];
    add({ id: 'S09', at: st, cam: [440, 600], zoom: 0.04, note: 'the 15° rule (on screen at the cut): back upright, then the head clicks down one 15° tick on "fifteen" (tick 1 flashes yellow + "15°" pill), "degrees", "forward", "muscles" (4 ticks, no other numbers); the back-of-neck muscle warms from pink toward red with each click; on "harder" it pulses + ache zigzags; tracker top left unchanged',
      draw(lt, d, t) {
        let n = 0; CL.forEach((c, i) => { n += eo(seg(lt, c - 0.04, c + 0.12)); });
        const fl = n * Math.PI / 12, str = n * 0.22 + 0.15 * blip(lt, ha, 0.5);
        const R = protScene(fl, str, { eyes: 'n', mouth: lt > ha ? 'sad' : 'flat', pinch: lt > ha ? 1 : 0 });
        const hi = CL.findIndex((c) => lt > c - 0.04 && lt < c + 0.4);
        K.nkProtractor(R.c7[0], R.c7[1], PX.R, { mark: fl, hi: hi >= 0 ? hi + 1 : -1 });
        const p15 = K.nkArcPt(R.c7[0], R.c7[1], PX.R + 46, Math.PI / 12);
        if (lt > ha - 0.03) K.nkAche(R.back[0] - 30, R.back[1] - 30, 0.85, Math.PI + 0.6, clamp((lt - ha) * 4), t);
        scr(() => { K.pill('EVERY 15°', 760, 200, 54, C.yellow, C.ink, pop(lt, fi - 0.03, 0.3)); tracker(); });
      } });
    cue(st, 'whoosh'); CL.forEach((c) => cue(st + c, 'tock', { gain: 0.35 })); cue(st + fi, 'pop', { gain: 0.3 }); cue(st + ha, 'boing', { gain: 0.3 });
  }

  // ── 10 · ANSWER "Even a slight glance? Twenty-seven pounds. More than double." ──
  const CMT0 = Wx('double.', 7) + 0.1, CMT1 = CMT0 + 1.5, CMT = [740, 420];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.05) K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, k); };
  {
    const st = at('even', 7), gl = Wx('glance?', 7) - st, tw = Wx('twenty-seven', 7) - st, mo = Wx('more', 7) - st;
    const X = 230, Y = 880, s = 0.8;
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.03, note: 'ANSWER (past 70%; x-ray hero on screen at the cut): head at the slight 15° glance, muscle warm; the tracker grows back into the big stacked pills (y 165 / 270); the ghost "10-12 LB" bowling ball from line 2 sits right; a 27 LB kettlebell pops beside it only on "Twenty-seven"; on "More" B MORE THAN DOUBLE gets the green check, A SAME LOAD a grey X + dims; silent COMMENT A OR B (46 px, 1.5 s) from 0.1 s after "double"',
      draw(lt, d, t) {
        film();
        K.nkSofaSide(X, Y, s, { len: 600, base: 150, xr: true });
        const fl = 0.26 * eo(seg(lt, 0.02, gl));
        K.nkSideHero({ x: X, y: Y, s, lean: 0, flex: fl, xray: true, strain: 0.55 * eo(seg(lt, 0.02, gl)) + 0.15 * blip(lt, tw, 0.5), phoneAt: [215, -190], phoneRot: 0.6, eyes: 'n', mouth: 'flat', brow: 0.4 });
        K.nkBall(650, 640, 92, { ghost: 1 });
        K.nkBell(895, 640 - 14 * blip(lt, mo, 0.35), 0.92, { sc: pop(lt, tw - 0.02, 0.3), text: '27 LB', size: 66 });
        scr(() => {
          K.pill('10-12 LB', 650, 790, 40, C.ink, C.white, 1);
          ABswap(1 - seg(lt, 0.02, 0.35), LAY(165, 270, 110), { check: pop(lt, mo, 0.3), hb: blip(lt, mo, 0.4), dimA: eo(seg(lt, mo, mo + 0.25)), wrong: pop(lt, mo + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + tw, 'thud', { gain: 0.45 }); cue(st + mo, 'slam', { gain: 0.45 }); cue(st + mo + 0.05, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 11 · "Weeks later, still stiff? See a doctor." (calendar days crossed off, the hero still rubbing; clipboard + check) ──
  {
    const st = at('weeks', 8), we = Wx('weeks', 8) - st, sf = Wx('stiff?', 8) - st, dc = Wx('doctor.', 8) - st;
    const X = 200, Y = 1150, s = 1.05;
    const LEN = 900;
    add({ id: 'S11', at: st, cam: [540, 700], zoom: 0.04, note: 'calm check (hero on screen at the cut): side view, the hero on the sofa (upright, phone down on his lap) still rubbing the back of his neck; a wall calendar (no numbers) right crosses off days through "weeks later" (a few weeks); a mild wince on "stiff"; a doctor\'s clipboard (red cross) pops top right on "doctor" + green check; + FOLLOW pops top left on "doctor"; COMMENT A OR B finishes (same spot)',
      draw(lt, d, t) {
        room(1300);
        K.nkSofaSide(X, Y, s, { len: LEN, base: 800 });
        K.nkSideHero({ x: X, y: Y, s, lean: 0.05, flex: 0.15, phoneAt: [215, -110], phoneRot: 1.25, rub: 1, t, rubAt: [-48, -52 + 8 * Math.sin(t * 7)],
          eyes: lt > sf - 0.03 ? 'wince' : 'n', mouth: lt > sf - 0.03 ? 'sad' : 'flat', pinch: lt > sf - 0.03 ? 0.7 : 0 });
        K.nkCalendar(790, 770, 0.62, { crossed: lerp(0, 21, eio(seg(lt, we, sf + 0.1))), sc: pop(lt, 0.02, 0.25) });
        const cs = pop(lt, dc - 0.05, 0.3);
        if (cs > 0) { ctx.save(); ctx.translate(800, 430); ctx.scale(cs, cs); K.clipboard(0, 0, 0.36, 1, 0.05); ctx.restore(); K.checkMark(860, 490, 0.9, pop(lt, dc + 0.12, 0.3)); }
        scr(() => { comment(t); follow(t); });
      } });
    cue(st, 'whoosh'); cue(st + we, 'tock', { gain: 0.25 }); cue(st + we + 0.3, 'tock', { gain: 0.2 }); cue(st + sf, 'tock', { gain: 0.2 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc, 'pop', { gain: 0.35 }); cue(st + dc + 0.12, 'slam', { gain: 0.3 });
  }

  // ── 12 · TEASE "Next Body File: why soda sets off your nose's" (fizzing soda can + nose with yellow sparks) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, so = Wx('soda', 9) - st, se = Wx('sets', 9) - st, no = Wx("nose's", 9) - st;
    add({ id: 'S12', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"; can on screen at the cut): bright card scene, a big pink soda can (no brand) left, fizzing; NEXT pill + soda badge pop at lt 0.05; BODY FILES on "Body"; the can bounces and fizzes harder on "soda"; a big cartoon nose pops right on "sets"; on "nose\'s" yellow spark ticks flash at the nose; + FOLLOW stays; no drinking, nothing near a mouth',
      draw(lt, d, t) {
        ctx.fillStyle = C.sky; ctx.fillRect(-300, -300, W + 600, H + 600);
        K.nkCan(330, 720 - 20 * blip(lt, so, 0.35), 1.45, { t, fizz: lt > so ? 1 : 0.4, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.25))) });
        K.cartoonNose(780, 760, 1.25, { sc: pop(lt, se - 0.03, 0.3) });
        if (lt > no - 0.03) { const a = clamp((lt - no) * 5) * (0.6 + 0.4 * Math.abs(Math.sin(t * 8))); ctx.save(); ctx.globalAlpha = a;
          for (const an of [-2.6, -2.1, -1.57, -1.04, -0.54]) { const P = [[780 + Math.cos(an) * 200, 650 + Math.sin(an) * 230], [780 + Math.cos(an) * 260, 650 + Math.sin(an) * 290]]; line(P, C.ink, 26); line(P, C.yellow, 13); } ctx.restore(); }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + so, 'bubbles', { dur: 0.8, gain: 0.3 }); cue(st + se, 'pop', { gain: 0.35 }); cue(st + no, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 13 · LOOP "horseradish sensors." → the frame-1 sofa: he reads the phone, slumps, rubs, winces = frame 1 + end card ──
  {
    const st = at('horseradish', 9), HOOK_CAM = [540, 760], Z = 0, Q0 = st + 0.12;
    add({ id: 'S13', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 sofa close-up on clock t - T_LAST (punch cancelled, zoom 0): the hero reads his phone bent over it, slumps further, his far hand comes up to rub the back of his neck, the x-ray window pops and he winces: the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + soda badge (top right); silent WHERE\'S YOUR PHONE? (TEST 14 arm A) from 31.45 s at y 272',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => { endCard(t); K.clQPill([['WHERE\'S', 0], ['YOUR', 0], ['PHONE?', 1]], 540, 262, 48, pop(t, Q0, 0.3)); });
      } });
    cue(st, 'whoosh'); cue(Q0, 'pop', { gain: 0.25 }); cue(T_LAST - 1.2, 'slide', { dur: 0.6, gain: 0.2 }); cue(T_LAST - 0.35, 'tock', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
