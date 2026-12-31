// HOW LONG DO BODY GLITCHES ACTUALLY LAST? (RANKED): the shot list. One-off ranking format probe.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): plain warm wall, a big close-up of the hero's face (man s 2.7, neck + shirt run off the
// bottom), his screen-right LOWER eyelid flickering (head twitch option on the hook clock, phase chosen so 0.0 s and 0.9 s sit on
// a lid peak) with ink twitch ticks at the outer corner, his right index fingertip pressed just under that eye (arm from the
// lower right), a small looping music-note thought bubble by his left ear. "WHICH LASTS LONGEST?" (owner 2026-12-25, meta
// onscreen_hook) at y 170 from frame 0, above his head. No #1, no podium, no A/B in frame 1.
// The loop shot draws the same scene on t - T_LAST (punch cancelled, zoom 0) → last frame = frame 1 minus the hook pill, plus
// the end card (BODY FILES + FOLLOW top left, NEXT + gut badge top right).
// A/B: big stacked "A SONG STUCK" (note icon) / "B EYELID TWITCH" (eye icon) pop on "song" / "eyelid" in line 1 (same style),
// shrink into a small top-left tracker at the start of line 2 and stay unchanged through line 6 (fake-out leans A), grow back
// in line 7: B check + A grey X exactly on "eyelid" (line 7), the eye icon jumps onto podium #1, the note drops (grey) onto #2.
// Silent COMMENT A OR B pill (48 px, 1.6 s, y 500) from 0.15 s after that "eyelid". Podium #3 (awake-in-bed icon) fills on
// "three" (line 2). No #1 / #2 placement before line 7.
// Rewatch: the bedroom wall clock (lines 2-3) barely moves across the whole episode; frame 1's note bubble is the bubble line 5
// zooms into. (meta's "15-30 S" bar is left out: owner directive, numbers on screen only as voiced.)
// words.json fixes (Whisper zero-length / misplaced onsets, set from the waveform energy): L1 "Number" 3.12-3.12 → 2.88-3.10;
// L2 "Number" 6.34-6.36 → 6.20-6.50, "three:" 6.40 → 6.52; L3 "Sleep" 8.80-8.80 → 8.58-8.82, "paralysis:" 8.84 → 8.90,
// "scary," 10.24-10.24 → 9.94-10.26; L5 "twenty-seven" 18.94 → 19.02; L9 "pause." 32.82 → 32.92.
// Caps re-chunked (chunks under 0.3 s): L4 "*LOOP ALL | *AFTERNOON?", L9 "YOUR *GUT HITS | *PAUSE.".
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, line, circle, ell, bigText } from './core/lib.js';
import { T } from './core/timing.js';
import * as K from './core/kit.js';

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +t.toFixed(3), type, ...o });
  const norm = (w) => String(w).toLowerCase().replace(/[^a-z0-9'-]+/g, '');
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
  const FLOOR = 1150;
  const bg = (c = C.bg) => { ctx.fillStyle = c; ctx.fillRect(-300, -300, W + 600, H + 600); };

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('doctor', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.rkGutBadge(EC.badge[0], EC.badge[1], 0.62, badge, t);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills (stacked; x = left edge, y = centre): guess layout with icons, tracker (top left) ──
  const PS = 58, TA = 'SONG STUCK', TB = 'EYELID TWITCH';
  const wB = () => K.clAbWidth(TB, PS);
  const LAY = (yA, yB, extra) => { const x0 = (W - (wB() + extra)) / 2; return { a: [x0, yA], b: [x0, yB], sc: 1, x0 }; };
  const TRACK = { a: [40, 80], b: [40, 150], sc: 0.52 };
  const AB = (L1, o = {}) => {
    if (L1.sc * (o.sa ?? 1) > 0.01) K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: (o.wrong || 0) > 0.08 ? o.wrong : 0 });
    if (L1.sc * (o.sb ?? 1) > 0.01) K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const DONE = { check: 1, wrong: 1, dimA: 1 };
  const tracker = (o = {}) => AB(TRACK, o);
  const ABswap = (k, L1, o = {}, to = {}) => {   // k 0 = big pills (layout L1), 1 = tracker (with `to` marks)
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.01) AB(L1, { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.01) AB(TRACK, { ...to, sa: inn, sb: inn });
  };
  const GUESS = () => LAY(215, 352, 190);

  // ── HOOK scene (frame-1 framing) on the hook clock tl (0 = frame 1) ──
  const HQ = [['WHICH', 0], ['LASTS', 0], ['LONGEST?', 1]], HQY = 150, HQS = 64;
  const HK = { x: 540, s: 3.2, fy: 690 }; HK.y = HK.fy + 338 * HK.s;
  const CT0 = 0.562;   // twitch phase: |sin(31c) sin(13c+1)| is ~0.89 at c = CT0 and CT0 + 0.9 (lid up on the 0.0 and 0.9 s grabs)
  const HAND = [100, -240], TIP = [50, -318];   // man-local hand centre + fingertip (just under the screen-right eye)
  const hookScene = (tl) => {
    bg();
    K.man({ x: HK.x, y: HK.y, s: HK.s, eyes: 'n', mouth: 'flat', brow: 0.55, twitch: 1, ct: CT0 + tl, arm: { e: [235, -20], h: [HAND[0] + 14, HAND[1] + 8] } });
    const L = (p) => [HK.x + p[0] * HK.s, HK.y + p[1] * HK.s];
    const h = L(HAND), tp = L(TIP);
    K.rkPokeHand(h[0], h[1], tp[0], tp[1], HK.s, { press: 0 });
    const ey = L([40, -344]);
    K.rkNoteBubble(128, 440, 80, { t: tl, tail: [205, 590] });
  };

  // ── 1 · HOOK "How long do body glitches actually last?" ──
  {
    const LO = Wx('long', 0), GL = Wx('glitches', 0), LA = Wx('last?', 0);
    add({ id: 'S01', at: 0, cam: [540, 760], zoom: 0, note: 'FRAME 1 = the felt glitch, big: close-up of the hero\'s face, his screen-right lower eyelid flickering (lid peak on the 0.0 + 0.9 s grabs) with ink twitch ticks at the outer corner, his index fingertip pressed just under that eye (arm from the lower right), a small looping music-note bubble by his left ear; WHICH LASTS LONGEST? (y 170, above his head) from frame 0, bounces on "last"; no podium, no #1, no A/B',
      draw(lt, d, t) {
        hookScene(t);
        scr(() => K.clQPill(HQ, 540, HQY, HQS, 1 + 0.05 * blip(t, LA, 0.35)));
      } });
    cue(0.0, 'boing', { gain: 0.3 }); cue(LO, 'tock', { gain: 0.2 }); cue(GL, 'sparkle', { dur: 0.3, gain: 0.25 }); cue(LA, 'pop', { gain: 0.25 });
  }

  // ── podium (lines 1 + 7) ──
  const PD = { x: 540, base: 1135, s: 1.22 };
  const IC = 0.82;   // icon scale on the podium
  const podiumScene = (lt, t, slots, o = {}) => {
    bg(C.sky);
    ctx.fillStyle = '#A9D8EC'; ctx.fillRect(-300, PD.base, W + 600, H);
    const P = K.rkPodium(PD.x, PD.base, PD.s, { sc: o.sc ?? 1, glow1: o.glow1 || 0 });
    if (o.under) o.under(P);
    for (const k of [3, 2, 1]) { const sl = slots[k]; if (sl && (sl.sc ?? 1) > 0) K.rkIcon(sl.kind, P[k][0], P[k][1] - 92 + (sl.dy || 0), IC, { sc: sl.sc ?? 1, t, dim: sl.dim || 0 }); }
    return P;
  };

  // ── 2 · GUESS "Number one: a song stuck in your head, or a twitching eyelid?" (empty podium, "?" on #1, big A / B pills) ──
  {
    const st = at('number', 1), on = Wx('one', 1) - st, so = Wx('song', 1) - st, ey = Wx('eyelid', 1) - st, tw = Wx('twitching', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 800], zoom: 0.03, note: 'guess (podium on screen at the cut): a sky card with an empty three-step podium (1 centre, 2 left, 3 right); a yellow "?" disc pops on #1 on "one"; big stacked A SONG STUCK (note icon) pops on "song", B EYELID TWITCH (eye icon) on "eyelid" (same size/style, y 215 / 352); nothing placed',
      draw(lt, d, t) {
        podiumScene(lt, t, { 1: { kind: 'q', sc: pop(lt, on - 0.03, 0.3) } }, { sc: lerp(0.9, 1, eo(seg(lt, 0, 0.25))) });
        scr(() => {
          const L1 = GUESS(), ix = L1.x0 + wB() + 112;
          const sA = pop(lt, so - 0.03, 0.25), sB = pop(lt, ey - 0.03, 0.25);
          K.rkIcon('note', ix, 215, 0.62, { sc: sA, t }); K.rkIcon('eye', ix, 352, 0.62, { sc: sB, t });
          AB(L1, { sa: sA, sb: sB, ha: blip(lt, so + 0.1, 0.4), hb: blip(lt, tw, 0.3) + blip(lt, ey + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + on, 'pop', { gain: 0.35 }); cue(st + so, 'pop', { gain: 0.5 }); cue(st + ey, 'pop', { gain: 0.5 });
  }

  // ── bedroom (lines 2-3) ──
  const CLOCK = (t) => 3.0 + t * 0.0008;   // rewatch: the wall clock barely moves all episode
  const MP = { x: 215, y: 340, s: 0.9 };
  const miniPodium = (t, sc3 = 1, sc = 1) => K.rkMiniPodium(MP.x, MP.y, MP.s, { icons: { 3: 'bed' }, iconSc: { 3: sc3 }, t, sc });
  const BD = { x: 545, y: 930, s: 1.12 };

  // ── 3 · "Number three: you wake up, and can't move." (dark ordinary bedroom; he opens his eyes; mini podium #3 fills) ──
  {
    const st = at('number', 2), th = Wx('three', 2) - st, wa = Wx('wake', 2) - st, cn = Wx("can't", 2) - st, mv = Wx('move', 2) - st;
    add({ id: 'S03', at: st, cam: [540, 760], zoom: 0.04, note: 'number three (bedroom + bed on screen at the cut): dark ordinary bedroom (window with moon, round wall clock), the hero lying in bed, eyes closed; the big A/B pills shrink into the top-left tracker; mini podium card (left, under the tracker) pops at the cut and its #3 slot fills with the awake-in-bed icon on "three"; eyes open wide on "wake"; on "can\'t" his eyes dart left-right while the body stays still (blanket flat); no figures, no shadows',
      draw(lt, d, t) {
        K.spBedroom(FLOOR, t, { shelf: false });
        K.wallClock(520, 300, 70, { hour: CLOCK(t) });
        const open = lt > wa;
        const look = lt > cn ? Math.sin((lt - cn) * 9) : 0;
        K.rkBed(BD.x, BD.y, BD.s, { face: { eyes: open ? 'wide' : 'closed', mouth: 'flat', brow: open ? 0.7 : 0, look }, breathe: lt < wa ? 0.5 + 0.5 * Math.sin(t * 3) : 0 });
        scr(() => {
          miniPodium(t, pop(lt, th - 0.03, 0.3), pop(lt, 0.24, 0.2));
          ABswap(seg(lt, 0.02, 0.42), GUESS());
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'zip', { gain: 0.2 }); cue(st + th, 'pop', { gain: 0.45 }); cue(st + wa, 'boing', { gain: 0.25 }); cue(st + cn, 'tock', { gain: 0.3 }); cue(st + mv, 'tock', { gain: 0.25 });
  }

  // ── 4 · "Sleep paralysis: scary, not dangerous," (close on his face on the pillow: eyes open, still; SLEEP PARALYSIS pill) ──
  {
    const st = at('sleep', 3), pa = Wx('paralysis', 3) - st, sc = Wx('scary', 3) - st, da = Wx('dangerous', 3) - st;
    add({ id: 'S04', at: st, cam: [420, 620], zoom: 0.03, note: 'close-up (face on screen at the cut): his head on the pillow, eyes wide open, blanket to the chin, body still; SLEEP PARALYSIS pill pops top left on "paralysis"; brows lift on "scary", ease down on "dangerous" (calm); eyes slowly look around; tracker top left; no figures, no shadows',
      draw(lt, d, t) {
        K.spBedroom(FLOOR, t, { shelf: false });
        const br = lt < sc ? 0.6 : lt < da ? 1 : lerp(1, 0.3, eo(seg(lt, da, da + 0.4)));
        K.rkBed(980, 860, 2.6, { face: { eyes: 'wide', mouth: 'flat', brow: br, look: 0.8 * Math.sin(lt * 1.6) } });
        scr(() => { tracker(); K.pill('SLEEP PARALYSIS', 390, 268, 52, C.ink, C.white, pop(lt, pa - 0.03, 0.3)); });
      } });
    cue(st, 'whoosh'); cue(st + pa, 'pop', { gain: 0.4 }); cue(st + sc, 'tock', { gain: 0.25 }); cue(st + da, 'tock', { gain: 0.2 });
  }

  // ── 5 · "usually over in minutes." (wide bedroom again; a stopwatch runs and stops; he wriggles free) ──
  {
    const st = at('usually', 3), ov = Wx('over', 3) - st, mi = Wx('minutes', 3) - st;
    add({ id: 'S05', at: st, cam: [540, 760], zoom: 0.04, note: 'it passes (bed + stopwatch on screen at the cut): same bedroom (clock still at the same time); a stopwatch (no digits) right of the clock runs and stops with a bounce on "minutes"; on "over" he blinks and wriggles (blanket shifts, small smile); mini podium #3 pulses on "minutes"; tracker top left',
      draw(lt, d, t) {
        K.spBedroom(FLOOR, t, { shelf: false });
        K.wallClock(520, 300, 70, { hour: CLOCK(t) });
        const free = lt > ov, wr = free ? Math.sin((lt - ov) * 14) * clamp(1 - seg(lt, ov + 0.5, ov + 0.9)) : 0;
        K.rkBed(BD.x, BD.y + 4 * wr, BD.s, { face: { eyes: free && lt < ov + 0.12 ? 'closed' : 'wide', mouth: free ? 'smile' : 'flat', brow: free ? 0.2 : 0.7 }, breathe: free ? 0.5 + 0.5 * wr : 0 });
        const ang = lerp(0, TAU * 0.9, eio(seg(lt, 0.05, mi)));
        const sw = pop(lt, 0.03, 0.25) * (1 + 0.06 * blip(lt, mi, 0.3));
        if (sw > 0) { ctx.save(); ctx.translate(850, 640); ctx.scale(sw, sw); K.stopwatch(0, 0, 0.3, ang); ctx.restore(); }
        scr(() => { tracker(); miniPodium(t, 1 + 0.12 * blip(lt, mi, 0.35)); });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'tock', { gain: 0.2 }); cue(st + ov, 'boing', { gain: 0.25 }); cue(st + mi, 'thud', { gain: 0.35 });
  }

  // ── 6 · RELATABLE "Ever had a chorus loop all afternoon?" (at a desk mouthing along, notes circling, the window light shifts) ──
  {
    const st = at('ever', 4), ch = Wx('chorus', 4) - st, lp = Wx('loop', 4) - st, af = Wx('afternoon', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 640], zoom: 0.04, note: 'relatable (hero + desk on screen at the cut): the hero at a desk behind his laptop, mouthing along (mouth o / smile); a note pair pops beside his head on "chorus", three circle his head from "loop"; the window sky runs from afternoon blue toward orange on "afternoon"; tracker top left',
      draw(lt, d, t) {
        K.clDuskWindow(t, { dark: lerp(0, 0.2, eio(seg(lt, af - 0.2, d))), win: [140, 230, 800, 520] });
        ctx.fillStyle = '#E4DCCB'; ctx.fillRect(-300, FLOOR, W + 600, H);
        const sing = Math.sin(t * 8) > 0;
        K.man({ x: 540, y: 800, s: 0.78, noLegs: true, eyes: 'closed', mouth: sing ? 'o' : 'smile', brow: 0.4 });
        ctx.save(); ctx.beginPath(); ctx.rect(-300, -300, W + 600, FLOOR + 300); ctx.clip(); K.workDesk(540, 930, 1, { t }); ctx.restore();
        const n = lt > lp ? 3 : lt > ch ? 1 : 0, hc = [540, 800 - 338 * 0.78];
        for (let i = 0; i < n; i++) { const a = t * 2.2 + i * TAU / 3; K.rkNotes(hc[0] + Math.cos(a) * 205, hc[1] + Math.sin(a) * 120 - 20, 0.42 * pop(lt, (i ? lp : ch) - 0.03, 0.3), 0.2 * Math.sin(a)); }
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + ch, 'pop', { gain: 0.35 }); cue(st + lp, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + af, 'sparkle', { dur: 0.4, gain: 0.2 });
  }

  // ── 7 · RE-HOOK "But here's the twist: one study" (hard cut: zoom into the music-note bubble; ? on "twist"; ONE STUDY) ──
  const NB = { x: 560, y: 650, r: 330 }, NBT = [150, 1130];
  {
    const st = at('but', 5), tw = Wx('twist', 5) - st, su = Wx('study', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 680], zoom: 0.08, note: 'RE-HOOK, clear change (hard cut into the note bubble from frame 1, now huge on a sky card; bubble on screen at the cut): the note pair loops its figure-eight inside; a yellow "?" pops top right on "twist"; ONE STUDY pill pops under the bubble on "study" (y 1095); tracker top left',
      draw(lt, d, t) {
        bg(C.sky);
        K.rkNoteBubble(NB.x, NB.y, NB.r * lerp(0.8, 1, eo(seg(lt, 0, 0.3))), { t, note: 1 / 260, tail: NBT });
        bigText('?', 905, 340, 170, C.yellow, 0.12, pop(lt, tw - 0.03, 0.3));
        scr(() => { tracker(); K.pill('ONE STUDY', 640, 1100, 52, C.ink, C.white, pop(lt, su - 0.03, 0.3)); });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'boing', { gain: 0.25 }); cue(st + tw, 'pop', { gain: 0.4 }); cue(st + su, 'pop', { gain: 0.35 });
  }

  // ── 8 · "timed a typical earworm at about twenty-seven minutes." (a stopwatch in the bubble runs; 27 MIN) ──
  {
    const st = at('timed', 5), ew = Wx('earworm', 5) - st, ts = Wx('twenty-seven', 5) - st, mi = Wx('minutes', 5) - st;
    add({ id: 'S09', at: st, cam: [540, 680], zoom: 0.05, note: 'the earworm timed (bubble + stopwatch on screen at the cut): a stopwatch (no digits) inside the bubble, its hand sweeping round and round; the note pair keeps looping round it; EARWORM tag pops top right on "earworm"; 27 MIN yellow pill pops under the bubble on "twenty-seven" and bounces on "minutes", the hand stops; ONE STUDY gone; tracker top left',
      draw(lt, d, t) {
        bg(C.sky);
        K.rkNoteBubble(NB.x, NB.y, NB.r, { t: -10, note: 0, tail: NBT });
        const ang = TAU * 2.4 * eio(seg(lt, 0.02, ts + 0.1));
        ctx.save(); ctx.translate(NB.x, NB.y + 30); const k = pop(lt, 0.02, 0.25); ctx.scale(k, k); K.stopwatch(0, 0, 0.72, ang); ctx.restore();
        const a = t * 2.4; K.rkNotes(NB.x + Math.cos(a) * 250, NB.y + 30 + Math.sin(a) * 236, 0.45, 0.2 * Math.sin(a));
        scr(() => {
          tracker();
          if (lt < ts - 0.03) K.pill('ONE STUDY', 640, 1100, 52, C.ink, C.white, 1);
          K.pill('EARWORM', 790, 240, 48, C.white, C.ink, pop(lt, ew - 0.03, 0.3));
          K.pill('27 MIN', 640, 1100, 64, C.yellow, C.ink, pop(lt, ts - 0.03, 0.3) * (1 + 0.06 * blip(lt, mi, 0.35)));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'tock', { gain: 0.25 }); cue(st + 0.6, 'tock', { gain: 0.2 }); cue(st + 1.1, 'tock', { gain: 0.2 }); cue(st + ew, 'pop', { gain: 0.35 }); cue(st + ts, 'slam', { gain: 0.35 }); cue(st + mi, 'boing', { gain: 0.25 });
  }

  // ── 9 · "And a single eyelid twitch?" (smash to the eyelid macro: one twitch) ──
  const MAC = { s: 4.2, ex: 600, ey: 770 };
  const macro = (t, tw) => {
    bg();
    const x = MAC.ex - 40 * MAC.s, y = MAC.ey + 344 * MAC.s;
    K.man({ x, y, s: MAC.s, eyes: 'n', mouth: 'flat', brow: 0.4, twitch: tw, ct: CT0 + t });
    return [MAC.ex, MAC.ey];
  };
  {
    const st = at('and', 6), si = Wx('single', 6) - st, ey = Wx('eyelid', 6) - st, tw = Wx('twitch', 6) - st;
    add({ id: 'S10', at: st, cam: [560, 660], zoom: 0.07, note: 'macro (eye on screen at the cut): the hero\'s screen-right eye huge, lid still; on "single" the lower lid flickers once (ink ticks flash at the outer corner); on "twitch" a second flicker + ticks; nothing else (no check, no podium); tracker top left',
      draw(lt, d, t) {
        const f1 = blip(lt, si, 0.45), f2 = blip(lt, tw, 0.5);
        const e = macro(t, Math.max(f1, f2));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + si, 'tock', { gain: 0.3 }); cue(st + ey, 'pop', { gain: 0.2 }); cue(st + tw, 'boing', { gain: 0.3 });
  }

  // ── 10 · "Usually just seconds to minutes." (stopwatch flicks a tiny bit; SECONDS / TO MINUTES) ──
  {
    const st = at('usually', 6), ju = Wx('just', 6) - st, se = Wx('seconds', 6) - st, mi = Wx('minutes', 6) - st;
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.04, note: 'one twitch is short (eye icon + stopwatch on screen at the cut): the twitching-eye disc left, a stopwatch (no digits) right whose hand only flicks a short way on "seconds"; SECONDS pill pops on "seconds", TO MINUTES on "minutes"; fake-out leans A, no check, no podium change; tracker top left',
      draw(lt, d, t) {
        bg();
        K.rkIcon('eye', 300, 560, 1.25, { sc: pop(lt, 0.02, 0.25), t });
        const ang = lerp(0, 0.7, eo(seg(lt, se - 0.05, se + 0.25))) + lerp(0, 0.5, eo(seg(lt, mi - 0.05, mi + 0.3)));
        ctx.save(); ctx.translate(770, 580); const k = pop(lt, 0.02, 0.25) * (1 + 0.05 * blip(lt, ju, 0.3)); ctx.scale(k, k); K.stopwatch(0, 0, 0.5, ang); ctx.restore();
        scr(() => {
          tracker();
          K.pill('SECONDS', 540, 900, 60, C.ink, C.white, pop(lt, se - 0.03, 0.3));
          K.pill('TO MINUTES', 540, 1040, 60, C.ink, C.white, pop(lt, mi - 0.03, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + se, 'tock', { gain: 0.35 }); cue(st + se + 0.1, 'pop', { gain: 0.3 }); cue(st + mi, 'pop', { gain: 0.3 });
  }

  // ── comment pill (silent, during the reveal) ──
  const CMT0 = Wx('eyelid', 7) + 0.15, CMT1 = CMT0 + 1.6, CMT = [540, 505];
  const comment = (t) => { const k = pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))); if (k > 0.3) K.pill('COMMENT A OR B', CMT[0], CMT[1], 48, C.yellow, C.ink, k); };

  // ── 11 · ANSWER "Number one: the eyelid." (podium: eye jumps onto #1, note greys onto #2; B check, A grey X) ──
  {
    const st = at('number', 7), on = Wx('one', 7) - st, EY = Wx('eyelid', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 800], zoom: 0.03, note: 'ANSWER (past 70%; podium on screen at the cut, #3 = awake-in-bed icon, "?" on #1): the tracker grows back into the big pills; "?" bounces on "one"; on "eyelid": B gets the green check, A the grey X + dims, the eye disc jumps onto #1 (yellow step + burst), the note disc drops grey onto #2; silent COMMENT A OR B (48 px, 1.6 s, y 520) from 0.15 s after "eyelid"',
      draw(lt, d, t) {
        const rv = lt > EY - 0.02, j = eob(seg(lt, EY - 0.02, EY + 0.3));
        const P = podiumScene(lt, t, {
          3: { kind: 'bed' },
          1: rv ? { kind: 'eye', sc: j, dy: -60 * (1 - eo(seg(lt, EY - 0.02, EY + 0.25))) } : { kind: 'q', sc: 1 + 0.1 * blip(lt, on, 0.35) },
          2: rv ? { kind: 'note', dim: 1, sc: j, dy: -120 * (1 - eo(seg(lt, EY, EY + 0.3))) } : null,
        }, { glow1: rv ? 1 : 0, under: (Q) => { if (rv) K.burst(Q[1][0], Q[1][1] - 92, 1.0 * eo(seg(lt, EY - 0.02, EY + 0.25)), clamp(1 - seg(lt, EY + 0.3, EY + 0.6))); } });
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.35), GUESS(), { check: pop(lt, EY, 0.3), hb: blip(lt, EY, 0.4), dimA: eo(seg(lt, EY, EY + 0.25)), wrong: pop(lt, EY + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + on, 'pop', { gain: 0.3 }); cue(st + EY, 'slam', { gain: 0.45 }); cue(st + EY + 0.05, 'sparkle', { dur: 0.4, gain: 0.25 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 12 · "Most cases fade within days, or weeks." (calendar crossing days, then weeks; DAYS / WEEKS) ──
  {
    const st = at('most', 7), fa = Wx('fade', 7) - st, dy = Wx('days', 7) - st, wk = Wx('weeks', 7) - st;
    add({ id: 'S13', at: st, cam: [540, 760], zoom: 0.04, note: 'how long (calendar + eye disc on screen at the cut): a wall calendar (no numbers) left, days slashed one by one from "fade", fast from "weeks" (to 3 weeks); the twitching-eye disc right fades calmer on "fade"; DAYS pill pops on "days", WEEKS on "weeks" (right column); pills shrink back into the tracker (B check, A grey X); COMMENT A OR B finishes (y 520)',
      draw(lt, d, t) {
        bg();
        const cr = lt < fa ? 0 : lt < wk ? lerp(0, 7, seg(lt, fa, dy + 0.3)) : lerp(7, 21, eio(seg(lt, wk - 0.05, wk + 0.5)));
        K.nkCalendar(380, 840, 1.0, { crossed: cr, sc: pop(lt, 0.02, 0.25) });
        K.rkIcon('eye', 820, 720, 0.9, { sc: pop(lt, 0.02, 0.25), t: lt < fa ? t : t * 0.4 });
        scr(() => {
          K.pill('DAYS', 820, 900, 56, C.ink, C.white, pop(lt, dy - 0.03, 0.3));
          K.pill('WEEKS', 820, 1030, 56, C.yellow, C.ink, pop(lt, wk - 0.03, 0.3));
          ABswap(seg(lt, 0.02, 0.4), GUESS(), DONE, DONE);
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + fa, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + dy, 'pop', { gain: 0.35 }); cue(st + wk, 'pop', { gain: 0.4 }); cue(st + wk + 0.1, 'slide', { dur: 0.4, gain: 0.2 });
  }

  // ── 13 · "Past a few weeks? See a doctor." (calm: the hero stands; two pills + check; + FOLLOW) ──
  const DS = { x: 250, y: 1135 - 620 * 0.62, s: 0.62 };
  {
    const st = at('past', 8), wk = Wx('weeks', 8) - st, dc = Wx('doctor', 8) - st;
    add({ id: 'S14', at: st, cam: [540, 800], zoom: 0.02, note: 'calm check (hero + first pill on screen at the cut): the hero stands left, relaxed; PAST A FEW WEEKS? pill (right) at the cut, bounces on "weeks"; SEE A DOCTOR (yellow) + green check on "doctor"; + FOLLOW pops top left on "doctor"',
      draw(lt, d, t) {
        bg();
        ctx.fillStyle = C.floor; ctx.fillRect(-300, 1135, W + 600, H);
        K.man({ ...DS, eyes: 'n', mouth: 'smile', brow: 0.3, arm: K.ARM.down });
        scr(() => {
          K.pill('PAST A FEW WEEKS?', 700, 540, 46, C.ink, C.white, pop(lt, 0.03, 0.25) * (1 + 0.05 * blip(lt, wk, 0.35)));
          K.pill('SEE A DOCTOR', 660, 700, 50, C.yellow, C.ink, pop(lt, dc - 0.04, 0.3));
          K.checkMark(960, 700, 0.65, pop(lt, dc + 0.1, 0.3));
          follow(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.3 }); cue(st + wk, 'tock', { gain: 0.25 }); cue(FOL, 'pop', { gain: 0.3 }); cue(st + dc + 0.1, 'slam', { gain: 0.3 });
  }

  // ── 14 · TEASE "Next Body File: stomach butterflies. Your gut hits" (x-ray belly lens: flutter strokes, freeze on "hits") ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, sm = Wx('stomach', 9) - st, bu = Wx('butterflies', 9) - st, gu = Wx('gut', 9) - st, hi = Wx('hits', 9) - st;
    const HS = { x: 540, y: 820, s: 1.25 };
    add({ id: 'S15', at: st, cam: [540, 760], zoom: 0.04, note: 'tease (cut on "Next"; hero on screen at the cut): the hero waist-up, looking down at his belly; NEXT pill + gut badge pop at lt 0.05, BODY FILES on "Body"; an x-ray lens pops on his belly on "stomach" (pink stomach, wavy cyan flutter strokes, no insects), the strokes flutter harder on "butterflies", the lens bounces on "gut", strokes freeze grey on "hits"; + FOLLOW stays',
      draw(lt, d, t) {
        bg(C.sky);
        const P = { x: HS.x, y: HS.y, s: HS.s };
        ctx.fillStyle = C.pants; ctx.fillRect(P.x - 140 * P.s, P.y + 180 * P.s, 280 * P.s, 2000);
        ctx.fillStyle = C.pantsShade; ctx.fillRect(P.x + 6 * P.s, P.y + 180 * P.s, 40 * P.s, 2000);
        K.man({ ...P, noLegs: true, eyes: 'n', lookY: 1, mouth: lt > hi ? 'o' : 'smile', brow: lt > bu ? 0.8 : 0.3 });
        const lk = pop(lt, sm - 0.03, 0.3) * (1 + 0.06 * blip(lt, gu, 0.35));
        K.rkBellyLens(P.x, P.y + 95 * P.s, 150, { t: lt > bu ? t * 1.8 : t, freeze: eo(seg(lt, hi - 0.03, hi + 0.15)), sc: lk });
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.3 }); cue(st + sm, 'pop', { gain: 0.35 }); cue(st + bu, 'sparkle', { dur: 0.5, gain: 0.25 }); cue(st + hi, 'tock', { gain: 0.4 });
  }

  // ── 15 · LOOP "pause." → the frame-1 close-up: twitching lower lid, fingertip, note bubble = frame 1 + end card ──
  {
    const st = at('pause', 9), HOOK_CAM = [540, 760], Z = 0;
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 close-up on clock t - T_LAST (punch cancelled, zoom 0): lower lid flickering, ticks, fingertip under the eye, looping note bubble; the last frame = frame 1 minus the hook pill; end card: BODY FILES + FOLLOW (top left), NEXT + gut badge (top right)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl);
        ctx.restore();
        scr(() => endCard(t));
      } });
    cue(st, 'whoosh'); cue(T_LAST - 0.6, 'tock', { gain: 0.2 }); cue(T_LAST - 0.1, 'boing', { gain: 0.25 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
