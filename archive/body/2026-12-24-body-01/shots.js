// WHAT HAPPENS WHEN YOU BREAK A BONE?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero has just slipped on an icy sidewalk: legs kicked out, palm slammed flat on the
// ice, a cyan x-ray lens on his forearm shows a thin crack line across the wrist end of the radius (red ring), wince face. No bone
// through skin, no blood, no text. The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0): he wobbles on the
// ice, falls, the palm hits at T_LAST - 0.6 s, and the last frame = frame 1 apart from the end-card badges and the caption.
// Verdict stays hidden until "same." (line 8): the re-hook (line 6) really shows the patch stronger, line 7 the bone around it weaker.
// Cuts sit on caption-chunk starts (word start - 0.05). Whisper zero-length words fixed by hand in data/words.json from the
// waveform: "Does" 2.34 → 2.24-2.36, "Answer:" 23.38 → 23.02-23.34, "Months" 24.50 → 24.32-24.50, "Get" 28.04 → 27.96-28.04,
// "It" (line 10) 31.34 → 31.24-31.34. Line 8 caps re-chunked "*ANSWER: THE | *SAME." so "SAME" never shows before it is spoken.
// TEST 14 arm B (control): NO silent end question. COMMENT A OR B pill (silent, ~1.3 s) during the reveal.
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

  // ── end-card layout (screen coords) ──
  const EC = { next: [850, 78], nose: [900, 210], files: [215, 72], follow: [215, 150] };
  const SNOW_SKIP = [[60, 30, 370, 190], [740, 30, 1000, 310]];
  const FOL = Wx('leave', 8) + 0.1;                         // + FOLLOW pops after the COMMENT pill, stays to the end
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const SWAP = Wx('swaps', 10);
  const nose = (sc, t, bounce = 0) => K.bnbNoseBadge(EC.nose[0], EC.nose[1], 0.8 * (1 + 0.1 * bounce), sc, { swap: eio(seg(t, SWAP, SWAP + 0.4)), t });

  // ── the hook (world coords) on its own clock tl (0 = frame 1). tl < SNAP - FALL: wobbling on the ice; then he falls and the
  //    palm slams the ice at SNAP; lens + crack appear on impact ──
  const SNAP = -0.6, FALL = 0.38, FC = [400, 700], HS = 1.25, ICE_TOP = 860, LENS = [895, 720];
  const HOOK_CAM = [540, 700], HAND_AT = [800, 925];
  const hookScene = (tl, { zap = 0 } = {}) => {
    K.btbIceStreet(tl, { top: ICE_TOP, iceX: 640, iceW: 720 });
    K.rnSnow(tl + 20, { skip: SNOW_SKIP, y1: ICE_TOP - 30 });
    const p = eio(seg(tl, SNAP - FALL, SNAP)), a = tl - SNAP, hit = tl >= SNAP;
    const wob = Math.sin((tl + 3) * 9);
    const j = hit ? Math.exp(-a * 8) * Math.sin(Math.min(a, 0.12) / 0.12 * Math.PI / 2) : 0;   // landing jolt
    const x = lerp(FC[0] + 10 + 12 * wob, FC[0], p), y = lerp(FC[1] - 55 - 10 * wob, FC[1], p) + 22 * j;
    const hb = 1 - seg(tl - SNAP, 1.6, 2.4);
    if (hit) K.burst(HAND_AT[0], HAND_AT[1], 1.75, hb);
    const H0 = K.bnbFallHero({ x, y, s: HS, lean: lerp(0.4 + 0.04 * wob, 0.42, p), slam: p, kick: lerp(0.93 + 0.07 * wob, 1, p), flail: hit ? 0.3 : tl,
      eyes: hit ? 'squeeze' : 'wide', mouth: 'o', brow: hit ? 0.8 : 1, sad: hit ? 0.9 : 0.2,
      lens: hit ? pop(a, 0, 0.22) : 0, crack: hit ? seg(a, 0.03, 0.16) : 0, ring: hit ? pop(a, 0.12, 0.3) * (1 + 0.3 * zap) : 0,
      flash: hit ? Math.max(1 - seg(a, 0, 0.45), zap) : 0, lensR: 122, lensAt: LENS, t: tl });
    if (hit) {
      K.shockLines(FC[0] + 150, FC[1] - 380, 150, hb);
    } else {
      // wobble: little sweat-free slip marks under the boots + wide eyes; arms windmill (flail on tl)
      // (slip marks removed: they drew across the hero's legs and shirt)
    }
    return H0;
  };

  // ── x-ray forearm layout (lines 2, 7-9) + guess pills (screen coords) ──
  const FA = [350, 640, 1];
  const PSZ = 46, PA = [540, 180], PB = [540, 312];
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0 } = {}) => {
    K.abPill('A', 'STRONGER', PA[0], PA[1], PSZ, { sc: a, hi: ha, dim: dimA });
    K.abPill('B', 'THE SAME', PB[0], PB[1], PSZ, { sc: b, hi: hb, check });
  };
  // cast view (lines 7-9): forearm in a cast, the healed patch, two strength meters
  const CV = [340, 580, 1];
  const MA = [660, 1040], MB = [300, 1040], MH = 240;

  // ── 1 · HOOK "What happens when you break a bone?" (frame 1 = the slam) ──
  {
    const br = Wx('break', 0), bo = Wx('bone?', 0);
    add({ id: 'S01', at: 0, cam: [800, 700], zoom: 0.03, note: 'FRAME 1 = the felt instant: slipped on the icy sidewalk, legs kicked out, palm slammed flat on the ice (yellow impact burst), wince; cyan x-ray lens on the forearm with a thin crack across the radius at the wrist + red ring. The crack sparks again on "break", the ring pulses on "bone". No text, no blood',
      draw(lt, d, t) { hookScene(t, { zap: blip(t, br, 0.45) + 0.6 * blip(t, bo, 0.45) }); } });
    cue(0.02, 'slam', { gain: 0.3 }); cue(br, 'zip', { gain: 0.3 }); cue(bo, 'pop', { gain: 0.3 });
  }

  // ── 2 · GUESS "Does it grow back stronger, or just the same?" (x-ray forearm, neutral break) ──
  {
    const st = at('does', 1), gr = Wx('grow', 1) - st, sg = Wx('stronger,', 1) - st, sa = Wx('same?', 1) - st;
    add({ id: 'S02', at: st, cam: [800, 640], zoom: 0.05, note: 'guess: x-ray forearm (radius + ulna + hand; on screen at the cut), the radius cracked near the wrist, NEUTRAL (no hint); yellow ring on the break on "grow"; A STRONGER pill on "stronger", B THE SAME on "same" (top)',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.bnbForearm(FA[0], FA[1], FA[2], { gap: 0.14, t, sc: lerp(0.9, 1, eo(seg(lt, 0, 0.3))) });
        K.hiRing(P.brk[0], P.brk[1], 70, 62, blip(lt, gr, 0.8));
        scr(() => pills({ a: pop(lt, sg - 0.03, 0.25), b: pop(lt, sa - 0.03, 0.25), ha: blip(lt, sg + 0.1, 0.4), hb: blip(lt, sa + 0.1, 0.4) }));
      } });
    cue(st, 'whoosh'); cue(st + gr, 'tock', { gain: 0.3 }); cue(st + sg, 'pop', { gain: 0.45 }); cue(st + sa, 'pop', { gain: 0.45 });
  }

  // ── 3 · "First, blood clots around the break: the first bridge." (zoom into the break: the clot) ──
  const BN = [540, 640], BS = 0.75, BK = { len: 360, knobL: true, knobR: true };
  {
    const st = at('first,', 2), bl = Wx('blood', 2) - st, cl = Wx('clots', 2) - st, br = Wx('break:', 2) - st, bri = Wx('bridge.', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 640], zoom: 0.06, note: 'zoom into the break (big x-ray bone, jagged gap; on screen at the cut): from "blood" a dark-red clot fills the gap, BLOOD CLOT tag on "clots", bump on "break", on "bridge" the clot stretches over both bone ends (bounce). Flat, no wound',
      draw(lt, d, t) {
        K.xray(t);
        K.bnbBone(BN[0], BN[1], BS * (1 + 0.06 * blip(lt, br, 0.4)), { ...BK, gap: 0.32, clot: eio(seg(lt, bl - 0.1, cl + 0.35)), bridge: eob(seg(lt, bri - 0.03, bri + 0.4)), t, sc: lerp(0.85, 1, eo(seg(lt, 0, 0.3))) });
        scr(() => K.tag('BLOOD CLOT', 540, 1000, 540, 750, 50, pop(lt, cl - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + bl, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + cl, 'pop', { gain: 0.4 }); cue(st + br, 'tock', { gain: 0.3 }); cue(st + bri, 'boing', { gain: 0.35 });
  }

  // ── 4a · "Within days, soft cartilage" (time passes; soft cartilage strands replace the clot) ──
  {
    const st = at('within', 3), da = Wx('days,', 3) - st, so = Wx('soft', 3) - st, ca = Wx('cartilage', 3) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.05, note: 'same bone, the clot bridge in the gap (on screen at the cut); a clock pops top right and spins fast on "days" (time passing); from "soft" pale-blue cartilage strands weave across the gap while the clot fades; SOFT CARTILAGE tag on "cartilage"',
      draw(lt, d, t) {
        K.xray(t);
        K.bnbBone(BN[0], BN[1], BS, { ...BK, gap: 0.32, clot: 1, bridge: 1, cart: eio(seg(lt, so - 0.1, ca + 0.6)), bump: 0.6, t });
        K.wallClock(860, 300, 95, { hour: 1 + 14 * eio(seg(lt, da, da + 1.2)), sc: pop(lt, 0.04, 0.25) });
        scr(() => K.tag('SOFT CARTILAGE', 540, 1000, 540, 750, 50, pop(lt, ca - 0.03, 0.3)));
      } });
    cue(st, 'whoosh'); cue(st + da, 'tock', { gain: 0.35 }); cue(st + da + 0.4, 'tock', { gain: 0.25 }); cue(st + so, 'sparkle', { dur: 0.8, gain: 0.25 }); cue(st + ca, 'pop', { gain: 0.4 });
  }

  // ── 4b · "starts holding the pieces together." (closer: the strands pull the pieces in) ──
  {
    const st = at('starts', 3), ho = Wx('holding', 3) - st, pi = Wx('pieces', 3) - st, tg = Wx('together.', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.05, note: 'closer on the cartilage patch (on screen at the cut); on "holding" two white arrows push in from both pieces and the gap narrows; yellow rings on both pieces on "pieces"; a squeeze bounce on "together"',
      draw(lt, d, t) {
        K.xray(t);
        const pl = eio(seg(lt, ho, tg + 0.3)), sq = blip(lt, tg, 0.4);
        K.bnbBone(BN[0], BN[1], BS * (1 + 0.03 * sq), { ...BK, gap: 0.32, pull: pl, clot: 1, bridge: 1, cart: 1, bump: 0.6, t });
        const ar = pop(lt, ho - 0.03, 0.3) * (1 - seg(lt, tg + 0.4, tg + 0.7));
        K.btbArrow(BN[0] - 250 + 30 * pl, BN[1] - 170, 150, 0, ar); K.btbArrow(BN[0] + 250 - 30 * pl, BN[1] - 170, 150, Math.PI, ar);
        K.hiRing(BN[0] - 270, BN[1], 110, 95, blip(lt, pi, 0.6)); K.hiRing(BN[0] + 270, BN[1], 110, 95, blip(lt, pi, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + ho, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + pi, 'pop', { gain: 0.35 }); cue(st + tg, 'thud', { gain: 0.4 });
  }

  // ── 5 · RELATABLE "Ever had a cast itch where you can't reach?" (kitchen: arm in a cast, scratching the plaster) ──
  {
    const st = at('ever', 4), ca = Wx('cast', 4) - st, it = Wx('itch', 4) - st, wh = Wx('where', 4) - st, cn = Wx("can't", 4) - st, re = Wx('reach?', 4) - st;
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.05, note: 'relatable: the hero in the kitchen with his forearm in a white cast across his chest (on screen at the cut); cast bounces + ring on "cast"; red itch zigzags flicker on the cast on "itch"; his other hand scratches the plaster from "where", faster + squeezed eyes on "can\'t reach"',
      draw(lt, d, t) {
        K.srKitchen(t);
        const itch = lt > it - 0.03, frus = lt > cn - 0.03;
        const P = K.bnbCastHero({ x: 540, y: 820, s: 1.2, t: t * (frus ? 1.6 : 1), cast: 1, itch: itch ? pop(lt, it - 0.03, 0.25) : 0, scratch: lt > wh - 0.05 ? 1 : 0,
          eyes: frus ? 'squeeze' : 'n', mouth: itch ? 'flat' : 'smile', brow: itch ? 0.7 : 0.3, sad: itch ? 0.8 : 0, frown: false, look: 0 });
        K.srTable(1120);
        K.hiRing(P.cast[0], P.cast[1], 190, 90, blip(lt, ca, 0.6), -0.3);
        if (frus) K.shockLines(540, 820 - 390 * 1.2, 150, 1 - seg(lt, re + 0.4, re + 0.9));
      } });
    cue(st, 'whoosh'); cue(st + ca, 'pop', { gain: 0.35 }); cue(st + it, 'sizzle', { dur: 0.5, gain: 0.2 }); cue(st + wh, 'slide', { dur: 0.9, gain: 0.2 }); cue(st + cn, 'boing', { gain: 0.3 });
  }

  // ── 6 · "By about two to six weeks, it hardens into bone." (calendar 2 → 2-6 WEEKS; the patch turns to bone) ──
  {
    const st = at('by', 5), tw = Wx('two', 5) - st, si = Wx('six', 5) - st, ha = Wx('hardens', 5) - st, bo = Wx('bone.', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 640], zoom: 0.06, note: 'back on the bone (cartilage patch; on screen at the cut); calendar pops top right with "2" on "two", flips to "2-6" WEEKS on "six"; on "hardens" the blue patch turns into a white bone callus (a bump); sparkle + ring on "bone"',
      draw(lt, d, t) {
        K.xray(t);
        const h = eio(seg(lt, ha - 0.05, bo + 0.1));
        K.bnbBone(BN[0], BN[1], BS, { ...BK, gap: 0.32, pull: 1, clot: 1, bridge: 1, cart: 1, hard: h, bump: lerp(0.6, 1, h), t });
        const cs = pop(lt, tw - 0.03, 0.3), flip = lt > si - 0.03;
        if (cs > 0) { ctx.save(); ctx.translate(850, 300); ctx.scale(cs * (1 + 0.08 * blip(lt, si, 0.3)), cs); K.calendar(0, 0, 0.32, flip ? '2-6' : '2', 'WEEKS'); ctx.restore(); }
        K.sparkle4(BN[0] + 110, BN[1] - 130, 46, pop(lt, bo - 0.02, 0.25) * (1 - seg(lt, bo + 0.5, bo + 0.8)));
        K.hiRing(BN[0], BN[1], 160, 130, blip(lt, bo, 0.6));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'pop', { gain: 0.4 }); cue(st + si, 'tock', { gain: 0.4 }); cue(st + ha, 'sparkle', { dur: 0.6, gain: 0.3 }); cue(st + bo, 'thud', { gain: 0.35 });
  }

  // ── 7a · RE-HOOK "But here's the twist:" (zoom out: new place, the whole forearm in a cast on x-ray) ──
  const WEAK0 = 0.22;   // rewatch detail: the shaft away from the patch is already a shade paler (disuse) before line 7 says it
  {
    const st = at('but', 6), tw = Wx('twist:', 6) - st;
    add({ id: 'S08', at: st, cam: [800, 600], zoom: 0.08, note: 'RE-HOOK, new place: zoom out to the whole x-ray forearm inside a white cast (on screen at the cut), the healed bump on the radius; yellow burst + bump glow flash on "twist"',
      draw(lt, d, t) {
        K.xray(t);
        const P = K.bnbForearm(CV[0], CV[1], CV[2], { cast: 1, hard: 1, cart: 1, bump: 1, gap: 0.2, weak: WEAK0 * seg(lt, 0.3, 1.2), glow: 0.6 * blip(lt, tw, 0.6), t, sc: lerp(1.25, 1, eo(seg(lt, 0, 0.4))) });
        K.burst(P.brk[0] + 120, P.brk[1] - 170, 1.3, blip(lt, tw, 0.5));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.4 });
  }

  // ── 7b · "right then, that spot can be stronger." (the patch glows; its meter shoots up) ──
  {
    const st = at('right', 6), sp = Wx('spot', 6) - st, sg = Wx('stronger.', 6) - st;
    add({ id: 'S09', at: st, cam: [800, 600], zoom: 0.05, note: 'same cast x-ray (on screen at the cut); ring on the patch on "spot"; on "stronger" the patch glows yellow and a BREAK SITE strength meter shoots up high; rewatch: the shaft is a shade paler + tiny DISUSE tag',
      draw(lt, d, t) {
        K.xray(t);
        const g = pop(lt, sg - 0.03, 0.3);
        const P = K.bnbForearm(CV[0], CV[1], CV[2], { cast: 1, hard: 1, cart: 1, bump: 1, gap: 0.2, weak: WEAK0, glow: g, t });
        K.hiRing(P.brk[0], P.brk[1], 85, 70, blip(lt, sp, 0.7));
        scr(() => {
          K.bnbMeter(MA[0], MA[1], MH, lerp(0.55, 0.92, eob(seg(lt, sg, sg + 0.45))), { label: 'BREAK SITE', sc: pop(lt, sp - 0.03, 0.3), hi: blip(lt, sg, 0.5) });
          K.tag('DISUSE', 250, 330, P.shaft[0] - 30, P.shaft[1] - 30, 34, pop(lt, sg + 0.25, 0.25));
        });
      } });
    cue(st, 'whoosh'); cue(st + sp, 'pop', { gain: 0.35 }); cue(st + sg, 'slide', { dur: 0.4, gain: 0.3 }); cue(st + sg + 0.3, 'sparkle', { dur: 0.5, gain: 0.3 });
  }

  // ── 8 · "Meanwhile, the bone around it weakens in the cast." (the shaft turns pale + porous; its meter drops) ──
  {
    const st = at('meanwhile,', 7), bo = Wx('bone', 7) - st, ar = Wx('around', 7) - st, we = Wx('weakens', 7) - st, ca = Wx('cast.', 7) - st;
    add({ id: 'S10', at: st, cam: [800, 600], zoom: 0.05, note: 'same cast x-ray (on screen at the cut), the patch still glowing a little + its meter high; ring on the shaft on "bone"; AROUND IT meter pops on "around"; on "weakens" the shaft turns pale and porous and its meter drops; the cast rim flashes yellow on "cast"',
      draw(lt, d, t) {
        K.xray(t);
        const w = eio(seg(lt, we - 0.05, we + 0.5));
        const P = K.bnbForearm(CV[0], CV[1], CV[2], { cast: 1, castHi: blip(lt, ca, 0.6), hard: 1, cart: 1, bump: 1, gap: 0.2, weak: lerp(WEAK0, 1, w), glow: 0.5, t });
        K.hiRing(P.shaft[0], P.shaft[1], 230, 80, blip(lt, bo, 0.7));
        scr(() => {
          K.bnbMeter(MA[0], MA[1], MH, 0.92, { label: 'BREAK SITE' });
          K.bnbMeter(MB[0], MB[1], MH, lerp(0.6, 0.4, w), { label: 'AROUND IT', col: C.cyan, sc: pop(lt, ar - 0.03, 0.3), hi: blip(lt, we, 0.5) });
        });
      } });
    cue(st, 'whoosh'); cue(st + bo, 'pop', { gain: 0.3 }); cue(st + ar, 'pop', { gain: 0.35 }); cue(st + we, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + ca, 'tock', { gain: 0.35 });
  }

  // ── 9a · ANSWER "Answer: the same." (pills return; B gets the check) ──
  const ANS = Wx('same.', 8);
  const CMT0 = ANS + 0.15, CMT1 = CMT0 + 1.5, CMT = [540, 1000];
  const comment = (t) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 8), sa = ANS - st;
    add({ id: 'S11', at: st, cam: [800, 600], zoom: 0.04, note: 'ANSWER (72%): the pills back over the cast x-ray (on screen at the cut); on "same" B THE SAME gets the check, A dims; silent COMMENT A OR B pill (~1.5 s, 48 px) bottom',
      draw(lt, d, t) {
        K.xray(t);
        K.bnbForearm(CV[0], CV[1], CV[2], { cast: 1, hard: 1, cart: 1, bump: 1, gap: 0.2, weak: 1, glow: 0.4, t });
        scr(() => { pills({ check: pop(lt, sa, 0.3), hb: blip(lt, sa, 0.4), dimA: eo(seg(lt, sa, sa + 0.25)) }); comment(t); });
      } });
    cue(st, 'whoosh'); cue(ANS, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 9b · "Months of reshaping leave it as strong as before." (time-lapse: the bump smooths, both meters level) ──
  {
    const st = at('months', 8), rs = Wx('reshaping', 8) - st, le = Wx('leave', 8) - st, sg = Wx('strong', 8) - st, bf = Wx('before.', 8) - st;
    add({ id: 'S12', at: st, cam: [800, 600], zoom: 0.05, note: 'time-lapse (on screen at the cut): the cast comes off, a clock spins fast top centre; on "reshaping" the bump shrinks and smooths back into the shaft and the pale shaft fills back in; both meters pop on "strong" and settle at the SAME level; dashed BEFORE mark + check on "before". COMMENT pill ends, + FOLLOW pops top left',
      draw(lt, d, t) {
        K.xray(t);
        const r = eio(seg(lt, rs - 0.1, le + 0.4));
        K.bnbForearm(CV[0], CV[1], CV[2], { cast: 1 - eio(seg(lt, 0.05, 0.45)), hard: 1, cart: 1, bump: 1, gap: 0, broken: false, weak: 1 - r, remodel: r, glow: 0.4 * (1 - r), t });
        K.wallClock(540, 280, 95, { hour: 2 + 30 * eio(seg(lt, 0, 1.6)), sc: pop(lt, 0.04, 0.25) });
        const ms = pop(lt, sg - 0.03, 0.3), lv = eio(seg(lt, sg, sg + 0.4));
        scr(() => {
          K.bnbMeter(MA[0], MA[1], MH, lerp(0.92, 0.6, lv), { label: 'BREAK SITE', sc: ms, mark: 0.6, markA: pop(lt, bf - 0.03, 0.25) });
          K.bnbMeter(MB[0], MB[1], MH, lerp(0.4, 0.6, lv), { label: 'AROUND IT', col: C.cyan, sc: ms, mark: 0.6, markA: pop(lt, bf - 0.03, 0.25) });
          K.checkMark((MA[0] + MB[0]) / 2, MA[1] - MH * 0.6, 0.7, pop(lt, bf, 0.3));
          comment(t); follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'tock', { gain: 0.3 }); cue(st + rs, 'sparkle', { dur: 0.9, gain: 0.3 }); cue(st + sg, 'pop', { gain: 0.4 }); cue(st + bf, 'pop', { gain: 0.45 }); cue(FOL, 'pop', { gain: 0.3 });
  }

  // ── 10 · "Think it's broken? Get it checked." (calm kitchen: holding the wrist; doctor badge) ──
  {
    const st = at('think', 9), br = Wx('broken?', 9) - st, ge = Wx('get', 9) - st, ch = Wx('checked.', 9) - st;
    add({ id: 'S13', at: st, cam: [540, 640], zoom: 0.04, note: 'calm kitchen (on screen at the cut): the hero holding his wrist, worried (no cast, nothing shown); ring on the wrist on "broken"; doctor badge pops on "get", green check on "checked"; + FOLLOW stays top left',
      draw(lt, d, t) {
        K.srKitchen(t);
        const P = K.bnbCastHero({ x: 540, y: 820, s: 1.2, t, cast: 0, hold: 1, eyes: 'n', mouth: 'sad', brow: 0.6, sad: 0.8, look: 0 });
        K.srTable(1120);
        K.hiRing(P.wrist[0], P.wrist[1], 80, 70, blip(lt, br, 0.7));
        K.doctorBadge(860, 330, 0.7, pop(lt, ge - 0.03, 0.3));
        K.checkMark(950, 420, 0.75, pop(lt, ch - 0.03, 0.3));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + br, 'tock', { gain: 0.3 }); cue(st + ge, 'pop', { gain: 0.4 }); cue(st + ch, 'pop', { gain: 0.45 });
  }

  // ── icy-sidewalk walk (world coords): finger pressed to the side of his nose, sniffing ──
  const GROUND = 980, WS = 0.72;
  const walker = (x, tt) => {
    const fy = GROUND + 20;
    K.man({ x, y: fy - 620 * WS, s: WS, step: 0.32 * Math.sin(tt * 7), arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', mouth: 'flat', brow: 0.5, sad: 0.5, stuffy: 1, look: 0 });
  };

  // ── 11 · TEASE "Next Body File: one blocked nostril. It swaps" (cut on "Next") ──
  {
    const st = at('next', 10), bo = Wx('body', 10) - st, bl = Wx('blocked', 10) - st, no = Wx('nostril.', 10) - st, sw = SWAP - st;
    add({ id: 'S14', at: st, cam: [540, 640], zoom: 0.04, note: 'tease (cut on "Next"): the same icy sidewalk, the hero walks toward the ice patch with a stuffy red nose (on screen at the cut); NEXT pill at lt 0.05, BODY FILES on "Body"; the nose badge pops on "blocked" (left nostril swollen shut), bounces on "nostril", the blockage swaps sides on "swaps"',
      draw(lt, d, t) {
        K.btbIceStreet(t, { top: GROUND, iceX: 760, iceW: 460 });
        K.rnSnow(t + 20, { skip: SNOW_SKIP, y1: GROUND - 20 });
        walker(lerp(300, 560, lt / d), t);
        scr(() => {
          K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, pop(lt, bo - 0.03, 0.3));
          nose(pop(lt, bl - 0.03, 0.3), t, blip(lt, no, 0.4) + blip(lt, sw, 0.4));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + bl, 'pop', { gain: 0.45 }); cue(st + no, 'boing', { gain: 0.3 }); cue(st + sw, 'zip', { gain: 0.35 });
  }

  // ── 12 · LOOP "every few hours." → he wobbles on the ice, falls, palm slams = frame 1, + end card ──
  {
    const st = at('every', 10), hr = Wx('hours.', 10) - st, Z = 0;
    add({ id: 'S15', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook scene on clock t - T_LAST (punch cancelled, zoom 0): feet already flown out, arms windmilling in the air, drops, palm slams at T_LAST - 0.6 s, lens + crack appear → the last frame = frame 1; end card: BODY FILES + FOLLOW (top left), NEXT + nose badge (top right, bounces on "hours")',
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
          nose(1, t, blip(lt, hr, 0.4));
        });
      } });
    cue(st, 'whoosh'); cue(st + hr, 'boing', { gain: 0.3 }); cue(T_LAST + SNAP - FALL, 'slide', { dur: 0.35, gain: 0.3 }); cue(T_LAST + SNAP, 'slam', { gain: 0.5 }); cue(T_LAST + SNAP + 0.04, 'zip', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
