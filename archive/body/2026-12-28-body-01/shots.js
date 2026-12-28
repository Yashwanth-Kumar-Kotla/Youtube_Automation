// WHAT HAPPENS IF YOU DON'T POOP FOR DAYS?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero in side view, DOUBLED OVER, both hands on a round bloated belly, wincing
// (squeezed eye, one down-turned mouth, sweat drop, yellow sting bolts on each throb); a cyan x-ray window on the belly shows a
// cartoon colon packed with small grey lumps, tiny blue drops drifting out of its wall (rewatch: the answer's mechanism).
// "HOW MANY THIS WEEK?" (owner directive 2026-12-25) from frame 0 at y 160, above the head, never over face/belly. No toilet.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 + end card (TEST 14 arm B:
// no end question; the hook pill is NOT re-popped).
// A/B: big "A HARDER" (rock icon) / "B SOFTER" (pillow icon) pop on "harder" / "softer" in line 1, shrink into a small top-left
// tracker (lines 2-5), grow back in line 6: A gets the check on "harder", B a grey X + dims. Silent COMMENT A OR B pill (50 px,
// 1.5 s). The lump stays neutral grey/mid-size until "harder" is spoken (no cracks, no darkening, no shrinking before it).
// words.json fixes (Whisper timing, set from the waveform energy onsets): L1 "The" zero-length 2.64 → start 2.54; first words
// starting late: L2 "Count" 5.56 → 5.47, L3 "Leftover" 9.64 → 9.50, L4 "Ever" 14.66 → 14.60, L6 "Answer:" 22.42 → 22.30,
// L8 "Next" 27.88 → 27.76.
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
  const plain = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('out.', 6);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.cnSwallowBadge(EC.badge[0], EC.badge[1], 0.52, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills: guess + reveal layout (side by side, low), tracker (top left); x = left edge, y = centre ──
  const PS = 50, TA = 'HARDER', TB = 'SOFTER';
  const wA = () => K.clAbWidth(TA, PS), wB = () => K.clAbWidth(TB, PS);
  const LAYB = (y) => { const g = 110, x0 = (W - (wA() + g + wB() + PS * 1.4)) / 2; return { a: [x0, y], b: [x0 + wA() + g, y], sc: 1 }; };
  const TRACK = { a: [40, 100], b: [40, 188], sc: 0.7 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, check: o.check || 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, dim: o.dimB || 0, wrong: o.wrong || 0 });
  };
  const tracker = () => AB(TRACK);
  const ABswap = (k, y, o = {}) => {   // k 0 = big pills at y, 1 = tracker
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0) AB(LAYB(y), { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0) AB(TRACK, { sa: inn, sb: inn });
  };

  // ── HOOK (frame-1 framing), on the hook clock tl (0 = frame 1) ──
  const HQ = [['HOW', 0], ['MANY', 0], ['THIS', 0], ['WEEK?', 1]], QY = 170, QS = 62;
  const HERO0 = [300, 606, 1.0];
  const hookLumps = [[0.3, 1.5], [0.55, 1.5], [0.67, 1.4], [0.78, 1.55], [0.89, 1.4]];
  const inset = (cx, cy, r, ring = 0) => K.cnColon(cx + r * 0.02, cy + r * 0.02, r / 395, { lumps: hookLumps, drops: 1, t: 0, ring, w: 58 });
  const hookScene = (tl, { ring = 0 } = {}) => {
    plain();
    return K.cnBentHero(HERO0[0], HERO0[1], HERO0[2], { t: tl, inner: (cx, cy, r) => {
      K.cnColon(cx + r * 0.02, cy + r * 0.02, r / 415, { lumps: hookLumps, drops: 1, t: tl, ring, w: 58 });
    } });
  };

  // ── 1 · HOOK "What happens if you don't poop for days?" ──
  {
    const HA0 = Wx('happens', 0), PO0 = Wx('poop', 0), DA0 = Wx('days?', 0);
    add({ id: 'S01', at: 0, cam: [540, 640], zoom: 0.03, note: 'FRAME 1 = the sensation: the hero side-on, doubled over, both hands on a round bloated belly, wincing (squeezed eye, down-turned mouth, sweat drop), yellow sting bolts on each throb; cyan x-ray window on the belly: cartoon colon packed with grey lumps, tiny blue drops drifting out of its wall (rewatch); HOW MANY THIS WEEK? pill (y 160, above the head) from frame 0; ring round the colon on "poop"',
      draw(lt, d, t) {
        hookScene(t, { ring: blip(t, PO0, 0.6) });
        scr(() => K.clQPill(HQ, 540, QY, QS, 1 + 0.05 * blip(t, HA0, 0.35) + 0.04 * blip(t, DA0, 0.35)));
      } });
    cue(0.0, 'slide', { dur: 0.5, gain: 0.2 }); cue(HA0, 'boing', { gain: 0.25 }); cue(PO0, 'pop', { gain: 0.35 }); cue(DA0, 'tock', { gain: 0.3 });
  }

  // ── 2 · GUESS "The longer it waits, does it get harder, or softer?" (zoom into the x-ray colon; big A / B pills) ──
  const GP = [70, 290, 940, 610];     // guess x-ray panel
  {
    const Le1 = T.lines[1].end, st = at('the', 1), lo = Wx('longer', 1) - st, wa = Wx('waits,', 1) - st, ha = Wx('harder,', 1) - st, so = Wx('softer?', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 560], zoom: 0.05, note: 'guess: zoom into the x-ray colon (panel, on screen at the cut), ONE neutral mid-grey lump in the descending colon (same look the whole line); a small clock beside it starts ticking on "longer", hand jumps on "waits"; yellow "?"; big A HARDER (rock icon) pops on "harder", B SOFTER (pillow icon) on "softer" (side by side, y 1085, same size/weight); at the line end they shrink into the top-left tracker',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(GP[0], GP[1], GP[2], GP[3], () => {
          K.cnColon(540, 590, 0.7, { lumps: [[0.73, 1.35, { wob: lt > wa ? 0.4 : 0 }]], t, w: 58 });
          const hr = lt < lo ? 0 : 1 + (lt - lo) * 0.9 + 0.6 * eo(seg(lt, wa, wa + 0.2));
          K.wallClock(545, 600, 66, { hour: hr, sc: pop(lt, 0.03, 0.3) * (1 + 0.08 * blip(lt, wa, 0.35)) });
        });
        bigText('?', 880, 420, 110, C.yellow, 0.12, pop(lt, 0.05, 0.3) * (1 + 0.12 * blip(lt, ha - 0.3, 0.5)));
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02));
          const L1 = LAYB(1085), ia = pop(lt, ha - 0.03, 0.25) * (1 - eio(seg(k, 0, 0.5))), ib = pop(lt, so - 0.03, 0.25) * (1 - eio(seg(k, 0, 0.5)));
          K.cnRock(L1.a[0] + wA() / 2, 978, 0.8, ia); K.cnPillow(L1.b[0] + wB() / 2, 978, 0.76, ib);
          ABswap(k, 1085, { sa: pop(lt, ha - 0.03, 0.25), sb: pop(lt, so - 0.03, 0.25), ha: blip(lt, ha + 0.1, 0.4), hb: blip(lt, so + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + lo, 'tock', { gain: 0.3 }); cue(st + wa, 'tock', { gain: 0.35 }); cue(st + ha, 'pop', { gain: 0.5 }); cue(st + so, 'pop', { gain: 0.5 });
  }

  // ── 3a · "Count this week:" (wall calendar, two days ticked) ──
  {
    const st = at('count', 2), co = Wx('count', 2) - st, we = Wx('week:', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 620], zoom: 0.06, note: 'self-check (on screen at the cut): a big THIS WEEK wall calendar (7 day boxes, day letters, no dates); a green check pops in Monday on "count", a second in Thursday on "week"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.cnWeekCard(540, 640, 1.25, { ticks: [0, 3], tp: [pop(lt, co + 0.1, 0.3), pop(lt, we, 0.3)], sc: pop(lt, 0.0, 0.25) * (1 + 0.02 * blip(lt, we, 0.3)) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + co + 0.1, 'pop', { gain: 0.4 }); cue(st + we, 'pop', { gain: 0.4 });
  }

  // ── 3b · "under three is the classic sign of constipation." (three slots, two filled; UNDER 3) ──
  {
    const st = at('under', 2), th = Wx('three', 2) - st, cl = Wx('classic', 2) - st, si = Wx('sign', 2) - st, cn = Wx('constipation.', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.05, note: 'the count (on screen at the cut): the calendar smaller (top), three round slots below: two green checks + one empty dashed slot; UNDER 3 pill on "three"; yellow ring round the two ticked days on "classic"; red warning triangle on "sign"; a small x-ray lens with the lump-packed colon pops on "constipation"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.cnWeekCard(540, 470, 0.95, { ticks: [0, 3], ring: blip(lt, cl, 0.7) });
        K.cnSlots(540, 800, 1, { filled: 2, hiEmpty: lt > th ? 1 : 0, sc: 1 + 0.04 * blip(lt, th, 0.35) });
        K.pill('UNDER 3', 540, 1000, 74, C.yellow, C.ink, pop(lt, th - 0.03, 0.3));
        K.warning(880, 800, 0.42 * pop(lt, si - 0.03, 0.3));
        K.cnXWin(195, 800, 96, () => K.cnColon(197, 804, 96 / 395, { lumps: hookLumps, t, w: 58 }), pop(lt, cn - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.45 }); cue(st + cl, 'sparkle', { dur: 0.4, gain: 0.2 }); cue(st + si, 'thud', { gain: 0.35 }); cue(st + cn, 'pop', { gain: 0.4 });
  }

  // ── 4a · "Leftover food reaches your colon as wet mush," (x-ray colon: a wet lump enters and rides up) ──
  const FP = [70, 300, 940, 800];
  const CC = [540, 715, 0.86];
  {
    const st = at('leftover', 3), fo = Wx('food', 3) - st, re = Wx('reaches', 3) - st, co = Wx('colon', 3) - st, we = Wx('wet', 3) - st, mu = Wx('mush,', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.05, note: 'x-ray panel of the whole colon (on screen at the cut) with the small-gut end coming in at the bottom left; a grey food lump (pops at lt 0.05) slides out of it, into the colon on "reaches", and rides slowly up; COLON label (white pill, leader to the tube) on "colon"; on "wet" the lump turns glossy blue-grey and drips, wobbles on "mush"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(FP[0], FP[1], FP[2], FP[3], () => {
          // small-gut end feeding the cecum (short stub from the right, inside the colon frame)
          const ce = K.cnColonAt(0), cx0 = CC[0] + ce[0] * CC[2], cy0 = CC[1] + ce[1] * CC[2];
          line([[cx0 + 170, cy0 - 40], [cx0 + 90, cy0 - 10], [cx0 + 30, cy0]], '#C9566E', 60); line([[cx0 + 170, cy0 - 40], [cx0 + 90, cy0 - 10], [cx0 + 30, cy0]], C.pinkLight, 46);
          const at0 = K.cnColon(CC[0], CC[1], CC[2], { t, w: 56 });
          // the lump: along the small-gut end, then up the colon
          const u0 = eio(seg(lt, 0.05, re + 0.25)), u1 = lerp(0, 0.16, eio(seg(lt, re + 0.25, d)));
          let lx, ly;
          if (lt < re + 0.25) { lx = lerp(cx0 + 150, cx0 + 10, u0); ly = lerp(cy0 - 34, cy0, u0); } else { [lx, ly] = at0(u1); }
          const wet = eo(seg(lt, we - 0.03, we + 0.3));
          K.cnLump(lx, ly, 1.15 * pop(lt, 0.03, 0.25), { rot: -0.2, wet, wob: lt > mu ? 1 : 0.2 * wet, t });
        });
        scr(() => {
          const cp = pop(lt, co - 0.03, 0.3);
          if (cp > 0) { ctx.save(); ctx.globalAlpha = clamp(cp); line([[700, 400], [700, 455]], C.white, 8); ctx.restore(); K.pill('COLON', 700, 385, 50, C.white, C.ink, cp); }
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + re, 'plop', { gain: 0.35 }); cue(st + co, 'pop', { gain: 0.4 }); cue(st + we, 'bubbles', { dur: 0.6, gain: 0.25 }); cue(st + mu, 'boing', { gain: 0.3 });
  }

  // ── 4b · "and your colon pulls water out of it." (colon close-up: drops leave the wet lump through the wall) ──
  const CP = [70, 330, 940, 700], CY = 680, TH = 185;
  {
    const st = at('and', 3), co = Wx('colon', 3, 1) - st, pu = Wx('pulls', 3) - st, wa = Wx('water', 3) - st, ou = Wx('out', 3) - st;
    add({ id: 'S06', at: st, cam: [540, 680], zoom: 0.06, note: 'colon close-up (side cut, on screen at the cut): the glossy wet lump in the dark tube; the walls squeeze a little on "colon"; on "pulls" blue drops lift out of the lump up and down through the walls (cyan out-arrows), the lump loses its gloss (stays the same neutral grey, same size); a big drop icon pops top right on "water"; arrows bounce on "out"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(CP[0], CP[1], CP[2], CP[3], () => {
          K.cnColonCut(CP[0], CP[0] + CP[2], CY, TH, { lx: 540, ls: 1.9, wet: 1 - 0.85 * eio(seg(lt, pu, d)), wob: 0.3, drops: eo(seg(lt, pu - 0.05, pu + 0.3)), arrows: eo(seg(lt, pu, pu + 0.3)) * (1 + 0.15 * blip(lt, ou, 0.35)), t });
          K.hiRing(540, CY, 150, 110, blip(lt, co, 0.6));
        });
        K.drop(900, 220, 1.6 * pop(lt, wa - 0.03, 0.3), 0, 1);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + co, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + pu, 'bubbles', { dur: 1.0, gain: 0.3 }); cue(st + wa, 'pop', { gain: 0.4 }); cue(st + ou, 'zip', { gain: 0.25 });
  }

  // ── 5 · RELATABLE "Ever been blocked up for days on vacation, belly bloated?" (hotel room, bloated hero, closed door) ──
  const HOT = { floor: 1110, hero: [450, 640, 0.72], door: [840, 0.9], cal: [850, 385, 0.3], suit: [190, 0.72] };
  const hotelScene = (t, lt, { bloat = 1, ring = 0, calRing = 0, sunB = 0, look = 1, rub = 1, calA = 1 } = {}) => {
    K.cnHotel(HOT.floor, t, { bed: false });
    if (calA > 0) { ctx.save(); ctx.globalAlpha *= calA; K.cnWeekCard(HOT.cal[0], HOT.cal[1], HOT.cal[2], { ticks: [0, 3], ring: calRing }); ctx.restore(); }
    K.blsLooDoor(HOT.door[0], HOT.floor, HOT.door[1], { ring });
    K.cnSuitcase(HOT.suit[0], HOT.floor, HOT.suit[1] * (1 + 0.05 * sunB));
    ctx.save(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(HOT.hero[0], HOT.floor - 20, 170, 16, 0, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
    return K.cnBloatMan({ x: HOT.hero[0], y: HOT.hero[1], s: HOT.hero[2], armL: K.ARM.down, eyes: 'n', look, brow: 0.2, sad: 0.9, mouth: 'sad' }, { bloat, rub, t });
  };
  {
    const st = at('ever', 4), bl = Wx('blocked', 4) - st, da = Wx('days', 4) - st, va = Wx('vacation,', 4) - st, be = Wx('belly', 4) - st, bo = Wx('bloated?', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.05, note: 'relatable (on screen at the cut): hotel room on vacation (window with sea, sun and palm; orange suitcase with a sun sticker; a small THIS WEEK calendar on the wall with the SAME two ticks = rewatch), the hero rubbing a bloated belly, frowning at the closed bathroom door (toilet-roll sign, door shut); ring on the door sign on "blocked"; ring on the calendar on "days"; suitcase bounce on "vacation"; the belly puffs up on "bloated"; tracker top left',
      draw(lt, d, t) {
        hotelScene(t, lt, { bloat: lerp(0.55, 1, eob(seg(lt, bo - 0.05, bo + 0.3))), ring: blip(lt, bl, 0.6), calRing: blip(lt, da, 0.7), sunB: blip(lt, va, 0.35), look: lt > be ? 0 : 1 });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + bl, 'thud', { gain: 0.3 }); cue(st + da, 'tock', { gain: 0.3 }); cue(st + va, 'boing', { gain: 0.25 }); cue(st + bo, 'boing', { gain: 0.4 });
  }

  // ── 6a · RE-HOOK "But here's the catch:" (hard zoom: an x-ray lens opens on the belly and swallows the frame) ──
  {
    const st = at('but', 5), ca = Wx('catch:', 5) - st;
    add({ id: 'S08', at: st, cam: [450, 716], zoom: 0.42, note: 'RE-HOOK, clear change (on screen at the cut): the hotel hero; an x-ray lens pops on his belly at lt 0.04 and grows while the camera pushes hard in: inside, the colon close-up with the lump; yellow "!" on "catch"; tracker top left',
      draw(lt, d, t) {
        const b = hotelScene(t, lt, { look: 0, rub: 0.3, calA: 1 - seg(lt, 0, 0.2) });
        const r = lerp(70, 190, eio(seg(lt, 0.04, d))) * pop(lt, 0.03, 0.25);
        K.cnXWin(b[0], b[1], r, () => {
          const k = r / 230;
          ctx.save(); ctx.translate(b[0], b[1]); ctx.scale(k, k); ctx.translate(-540, -CY);
          K.cnColonCut(0, 1080, CY, TH, { lx: 540, ls: 1.9, wet: 0.15, t });
          ctx.restore();
        });
        bigText('!', b[0] + r + 40, b[1] - r - 10, 110, C.yellow, 0.12, pop(lt, ca - 0.03, 0.3));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + 0.04, 'pop', { gain: 0.35 }); cue(st + 0.1, 'slide', { dur: 0.9, gain: 0.3 }); cue(st + ca, 'boing', { gain: 0.4 });
  }

  // ── 6b · "the longer it sits there, the more water it loses." (lump parked; clock races; drops keep leaving; meter drains) ──
  const SP = [70, 440, 940, 600], SY = 740, ST = 165;
  {
    const st = at('the', 5, 1), lo = Wx('longer', 5) - st, si = Wx('sits', 5) - st, mo = Wx('more', 5) - st, wa = Wx('water', 5) - st, los = Wx('loses.', 5) - st;
    add({ id: 'S09', at: st, cam: [540, 640], zoom: 0.06, note: 'the catch (on screen at the cut): colon close-up (panel, low), the lump parked (same neutral grey, same size); above: a clock that races from "longer" and a water meter; the lump settles with a bump on "sits"; drops keep leaving it through the walls; the meter drains from "more", faster on "water"; ring on the low meter on "loses"; tracker top left',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(SP[0], SP[1], SP[2], SP[3], () => {
          K.cnColonCut(SP[0], SP[0] + SP[2], SY, ST, { lx: 540, ls: 1.75 * (1 + 0.04 * blip(lt, si, 0.3)), wet: 0.15, drops: 1, arrows: 0.7, t });
        });
        const hr = 1 + (lt < lo ? lt * 0.4 : lo * 0.4 + (lt - lo) * 4.5);
        K.wallClock(500, 290, 92, { hour: hr, sc: 1 + 0.06 * blip(lt, lo, 0.35) });
        K.cnWaterMeter(800, 300, 0.68, { level: lerp(0.9, 0.22, eio(seg(lt, mo - 0.1, los + 0.2))), t, ring: blip(lt, los, 0.7) });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + lo, 'tock', { gain: 0.3 }); cue(st + lo + 0.3, 'tock', { gain: 0.25 }); cue(st + si, 'thud', { gain: 0.3 }); cue(st + mo, 'bubbles', { dur: 1.2, gain: 0.25 }); cue(st + los, 'pop', { gain: 0.35 });
  }

  // ── 7a · ANSWER "Answer: harder." (tracker grows back; A check on "harder"; the lump turns into a dry pebble) ──
  const AP = [70, 330, 940, 640], AY = 650, ATH = 175;
  const CMT0 = Wx('harder.', 6) + 0.3, CMT1 = CMT0 + 1.5;
  const comment = (t) => K.pill('COMMENT A OR B', 540, 150, 50, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 6), ha = Wx('harder.', 6) - st;
    add({ id: 'S10', at: st, cam: [540, 650], zoom: 0.03, note: 'ANSWER (71%): the colon close-up (on screen at the cut), the lump still neutral grey; the tracker grows back into the big A/B pills under the panel; on "harder" the lump turns dark grey, smaller and cracked (dry pebble) with a burst, A HARDER gets the green check, B SOFTER a grey X + dims; silent COMMENT A OR B pill (50 px, 1.5 s) top centre from 0.3 s after "harder"',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(AP[0], AP[1], AP[2], AP[3], () => {
          K.cnColonCut(AP[0], AP[0] + AP[2], AY, ATH, { lx: 540, ls: 1.85, wet: lt < ha ? 0.15 : 0, dry: eo(seg(lt, ha - 0.02, ha + 0.25)), t });
          K.burst(540, AY, 1.6, blip(lt, ha, 0.4));
        });
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.35), 1085, { check: pop(lt, ha, 0.3), ha: blip(lt, ha, 0.4), dimB: eo(seg(lt, ha, ha + 0.25)), wrong: pop(lt, ha + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + ha, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 7b · "Dry, hard, tough to push out." (closer: the pebble; cracks; walls squeeze, it barely moves) ──
  {
    const st = at('dry,', 6), dr = Wx('dry,', 6) - st, hd = Wx('hard,', 6) - st, to = Wx('tough', 6) - st, pu = Wx('push', 6) - st, ou = Wx('out.', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 650], zoom: 0.03, note: 'closer colon close-up (on screen at the cut): the dry cracked pebble; white glints flash on "dry"; a burst on "hard"; on "tough" red arrows: the walls squeeze in behind it; white strain marks on "push"; it budges only a little on "out"; COMMENT pill finishes; + FOLLOW pops top left on "out" (after the comment pill is gone)',
      draw(lt, d, t) {
        plain();
        K.cnXPanel(AP[0], AP[1], AP[2], AP[3], () => {
          const sh = 18 * eo(seg(lt, ou, ou + 0.4)) + 3 * Math.sin(lt * 40) * blip(lt, pu, 0.5);
          K.cnColonCut(AP[0], AP[0] + AP[2], AY, ATH, { lx: 560 + sh, ls: 2.6 * (1 + 0.05 * blip(lt, hd, 0.3)), dry: 1, squeeze: eo(seg(lt, to - 0.05, to + 0.3)), strain: eo(seg(lt, pu - 0.05, pu + 0.2)), t });
          K.burst(560, AY, 1.8, blip(lt, hd, 0.4));
          for (const [dx, dy, k] of [[-60, -50, 0], [50, -30, 0.1], [10, 50, 0.2]]) K.blsSparkle(560 + dx, AY + dy, 24, blip(lt, dr + k, 0.4));
        });
        scr(() => { comment(t); follow(t); });
      } });
    cue(st, 'whoosh'); cue(st + dr, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + hd, 'thud', { gain: 0.45 }); cue(st + to, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + ou, 'boing', { gain: 0.3 });
  }

  // ── 8 · "Over three weeks, or blood? See a doctor." (calm checklist card) ──
  {
    const st = at('over', 7), th = Wx('three', 7) - st, bl = Wx('blood?', 7) - st, dc = Wx('doctor.', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 660], zoom: 0.05, note: 'calm checklist (on screen at the cut): a white card; row 1 calendar icon + OVER 3 WEEKS? on "three"; row 2 small red drop icon + BLOOD? on "blood"; row 3 doctor badge + SEE A DOCTOR with a green check on "doctor"; + FOLLOW top left',
      draw(lt, d, t) {
        plain();
        ctx.save(); rr2(110, 330, 860, 740, 46); ctx.fillStyle = C.white; ctx.fill(); ctx.lineWidth = 10; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore();
        K.cnCalIcon(230, 470, 1.35, pop(lt, 0.03, 0.3));
        K.pill('OVER 3 WEEKS?', 590, 470, 52, C.ink, C.white, pop(lt, th - 0.03, 0.3));
        K.drop(230, 705, 1.7 * pop(lt, bl - 0.25, 0.3), 0, 1, ['#A81E2D', C.red]);
        K.pill('BLOOD?', 470, 700, 52, C.ink, C.white, pop(lt, bl - 0.03, 0.3));
        K.doctorBadge(230, 930, 0.72, pop(lt, dc - 0.25, 0.3));
        K.pill('SEE A DOCTOR', 586, 930, 52, C.yellow, C.ink, pop(lt, dc - 0.03, 0.3));
        K.checkMark(898, 930, 0.74, pop(lt, dc + 0.15, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + th, 'pop', { gain: 0.4 }); cue(st + bl, 'pop', { gain: 0.4 }); cue(st + dc, 'slam', { gain: 0.3 });
  }
  function rr2(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }

  // ── 9a · TEASE "Next Body File: swallow for thirty seconds straight." (curious hero + a big stopwatch) ──
  {
    const st = at('next', 8), bo = Wx('body', 8) - st, sw = Wx('swallow', 8) - st, th = Wx('thirty', 8) - st, sr = Wx('straight.', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 660], zoom: 0.04, note: 'tease (cut on "Next"): the hero (front, curious, hand at chin; no object near the mouth, not swallowing) beside a big stopwatch (on screen at the cut); NEXT pill + swallow badge (side head, cyan arrow down the throat) pop at lt 0.05; BODY FILES on "Body"; badge bounces on "swallow"; 30 SECONDS pill under the stopwatch on "thirty", the hand sweeps from then; bounce on "straight"; + FOLLOW stays',
      draw(lt, d, t) {
        plain();
        ctx.save(); ctx.globalAlpha = 0.16; ctx.beginPath(); ctx.ellipse(300, 1100, 170, 16, 0, 0, Math.PI * 2); ctx.fillStyle = C.ink; ctx.fill(); ctx.restore();
        K.man({ x: 300, y: 660, s: 0.72, arm: K.ARM.chin, armL: K.ARM.down, eyes: 'n', look: 1, brow: 0.8, mouth: 'flat' });
        const ang = lt < th ? 0 : eio(seg(lt, th, d)) * Math.PI * 1.2;
        K.stopwatch(760, 720, 0.68 * pop(lt, 0.02, 0.25) * (1 + 0.04 * blip(lt, sr, 0.35)), ang);
        K.pill('30 SECONDS', 760, 1040, 54, C.yellow, C.ink, pop(lt, th - 0.03, 0.3));
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3) * (1 + 0.12 * blip(lt, sw, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + sw, 'gulp', { gain: 0.3 }); cue(st + th, 'pop', { gain: 0.4 }); cue(st + th + 0.2, 'tock', { gain: 0.25 }); cue(st + sr, 'boing', { gain: 0.3 });
  }

  // ── 9b · LOOP "Most adults hit about eight." → the frame-1 doubled-over hero + end card (no end question: TEST 14 arm B) ──
  {
    const st = at('most', 8), HOOK_CAM = [540, 640], Z = 0;
    add({ id: 'S14', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 doubled-over hero with the x-ray colon on clock t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + swallow badge (top right); no end question text (arm B)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(T_LAST - 1.2, 'slide', { dur: 0.6, gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
