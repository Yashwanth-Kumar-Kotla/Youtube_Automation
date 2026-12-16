// WHAT HAPPENS WHEN YOU SLEEP FIVE HOURS?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): mid-afternoon office, the hero seated behind his desk (back of the laptop + a coffee mug),
// eyelids half sunk, head dipping forward; a cyan x-ray brain window (top left, tail into his head) with the front region dimmed
// like a light on a dimmer; a wall clock at 3:00 (rewatch: it reads 3 o'clock; the brain window flickers dark for a beat during the
// frame-1 dip = the microsleep revealed on line 8). The loop shot draws the same scene on t - T_LAST (main.js punch cancelled,
// zoom 0) so the last frame = frame 0 apart from the end-card badges. Cuts sit on caption-chunk starts (word start - 0.05).
// On-screen numbers only from the sources: 7+ HOURS + CDC, 8 H / 6 H / 4 H groups, 14 days (Van Dongen 2003, "Sleep 2003").
// Driving = a top-down schematic only (no crash). No sleep hacks, medication or supplements.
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
  const blip = (lt, a, d = 0.35) => (lt > a ? Math.sin(Math.PI * seg(lt, a, a + d)) : 0);
  const scr = (fn) => { ctx.save(); ctx.setTransform(1, 0, 0, 1, 0, 0); fn(); ctx.restore(); };   // draw in screen coords (no camera)
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;   // time of the film's last rendered frame

  // ── the hook set: office, hero seated behind his desk ──
  const HX = 540, HY = 1230, HS = 1.5;
  const HOOK_CAM = [540, 760];
  const LENS = [215, 330], LR = 130;
  const F0 = { dip: 0.5, lid: 0.65, dim: 0.55 };          // frame-1 state
  const hero = (t, { dip = 0, lid = 0, eyes = 'n', brow = 0.1, mouth = 'flat', tired = 0.5, arm = K.ARM.down, look = 0, frown = false, clock = true } = {}) => {
    K.sitOffice(1180);
    if (clock) K.wallClock(860, 560, 75, { hour: 3 });
    K.mzHero({ x: HX, y: HY, s: HS, sit: true, eyes, lid, dip, tired, brow, mouth, arm, armL: K.ARM.down, look, frown });
    K.workDesk(640, 1160, 1, { t });
    rr(230, 1690, 820, 600, 0); ctx.fillStyle = '#9A5333'; ctx.fill(); rr(250, 1690, 780, 600, 0); ctx.fillStyle = '#B5653F'; ctx.fill();   // desk front to the frame bottom (hides his feet)
  };
  const win = (t, { dip = 0, dim = 0, dark = 0, lit = 0, sc = 1 } = {}) => {
    const [hx, hy] = K.mzHeadAt(HX, HY, HS, dip);
    K.mzBrainWin(LENS[0], LENS[1], LR, { dim, dark, lit, t, sc, tail: [hx - 135, hy - 70] });
  };
  const hookScene = (t, o = {}) => { hero(t, o); win(t, o); };

  // ── 1 · HOOK "What happens when you sleep five hours?" ──
  const MINI = [700, 150];
  {
    const sl = Wx('sleep', 0), fi = Wx('five', 0), ho = Wx('hours?', 0);
    add({ id: 'S01', at: 0, cam: HOOK_CAM, zoom: 0.03, note: 'FRAME 1 = the felt moment: 3 PM office, hero behind his laptop + mug, eyelids half sunk, head mid-dip; cyan brain window (top left) with its front region dimmed; the head keeps sinking, eyes shut, the brain window flickers dark for a beat (rewatch: the microsleep); a mini hours bar pops on "sleep", fills 5 of 8 night cells on "five"; on "hours" his head jerks back up (eyes wide)',
      draw(lt, d, t) {
        const jerk = eo(seg(lt, ho - 0.04, ho + 0.1)), settle = eio(seg(lt, ho + 0.15, ho + 0.6));
        const sink = eio(seg(lt, 0, 1.15));
        const dip = lt < ho - 0.04 ? lerp(F0.dip, 1, sink) : lerp(lerp(1, -0.14, jerk), 0.1, settle);
        const up = lt > ho - 0.02;
        const lid = up ? 0.2 : lerp(F0.lid, 1, eio(seg(lt, 0, 0.8)));
        hookScene(t, { dip, lid, eyes: up ? (lt < ho + 0.45 ? 'wide' : 'n') : lid > 0.97 ? 'closed' : 'n', brow: up ? 1 : 0.1, mouth: up && lt < ho + 0.45 ? 'o' : 'flat',
          dim: up ? lerp(1, 0.2, jerk) : lerp(F0.dim, 1, sink), dark: 0.9 * blip(lt, 0.8, 0.45), lit: up ? jerk : 0 });
        if (up) { const [hx, hy] = K.mzHeadAt(HX, HY, HS, dip); K.shockLines(hx, hy - 40, 230, 1 - seg(lt, ho + 0.2, ho + 0.6)); }
        scr(() => K.mzHoursBar(MINI[0], MINI[1], 340, { fill: 5 * eio(seg(lt, fi - 0.02, fi + 0.3)), sc: pop(lt, sl - 0.03, 0.25) }));
      } });
    cue(sl, 'pop', { gain: 0.4 }); cue(fi, 'tock', { gain: 0.4 }); cue(ho, 'boing', { gain: 0.35 });
  }

  // ── 2 · "Your eyelids sink, your head dips, then jerks back." (close on the face) ──
  {
    const st = at('your', 1), ey = Wx('eyelids', 1) - st, sk = Wx('sink,', 1) - st, di = Wx('dips,', 1) - st, hd = Wx('head', 1) - st, je = Wx('jerks', 1) - st, ba = Wx('back.', 1) - st;
    const Z = 1.85, ZC = [HX, 700], SC = [540, 720];
    add({ id: 'S02', at: st, cam: SC, zoom: 0.05, note: 'close on his face (on screen at the cut, eyes open but heavy) + brain window top left at lt 0.04; eyelids sink on "eyelids"/"sink"; head drops + tilts on "head dips" (eyes shut, brain window goes dark); on "jerks" the head snaps up, eyes wide, brows up, shock lines, brain lights back up',
      draw(lt, d, t) {
        const jerk = eo(seg(lt, je - 0.05, je + 0.08)), settle = eio(seg(lt, ba, ba + 0.4));
        const dipIn = eio(seg(lt, hd - 0.05, di + 0.25));
        const dip = lt < je - 0.05 ? dipIn : lerp(lerp(1, -0.16, jerk), 0, settle);
        const lid = lerp(0.15, 0.85, eio(seg(lt, ey - 0.05, sk + 0.2)));
        const shut = dipIn > 0.5 && lt < je - 0.03, up = lt >= je - 0.03;
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        hero(t, { dip, lid: up ? 0 : lid, eyes: shut ? 'closed' : up ? 'wide' : 'n', brow: up ? 1 : 0.1, mouth: up ? 'o' : 'flat', clock: false });
        ctx.restore();
        const [hx, hy] = K.mzHeadAt(HX, HY, HS, dip), sx = SC[0] + (hx - ZC[0]) * Z, sy = SC[1] + (hy - ZC[1]) * Z;
        if (up) K.shockLines(sx, sy - 60, 400, 1 - seg(lt, je + 0.25, je + 0.7));
        scr(() => K.mzBrainWin(190, 250, 115, { dim: up ? lerp(1, 0.1, jerk) : lerp(0.3, 1, dipIn), dark: shut ? clamp((dipIn - 0.5) * 3) * (1 - jerk) : 0, lit: up ? jerk : 0, t, sc: pop(lt, 0.03, 0.2), tail: [330, 470] }));
      } });
    cue(st, 'whoosh'); cue(st + ey, 'slide', { dur: 0.5, gain: 0.2 }); cue(st + di, 'thud', { gain: 0.3 }); cue(st + je, 'boing', { gain: 0.45 }); cue(st + je + 0.02, 'zip', { gain: 0.3 });
  }

  // option pills (guess + answer): A LONG BLINK (eye) / B TINY SLEEP (z)
  const PA = [430, 150], PB = [430, 262], PS = 44;
  const pills = ({ a = 1, b = 1, ha = 0, hb = 0, check = 0, dimA = 0, xA = 0 } = {}) => {
    const wa = K.abPill('A', 'LONG BLINK', PA[0], PA[1], PS, { sc: a, hi: ha, dim: dimA });
    const wb = K.abPill('B', 'TINY SLEEP', PB[0], PB[1], PS, { sc: b, hi: hb, check });
    if (a > 0) { ctx.save(); ctx.globalAlpha = 1 - 0.55 * dimA; K.mzEyeIcon(PA[0] + wa / 2 + 68, PA[1], 0.5, { sc: a, lid: 0.45 }); ctx.restore(); }
    if (b > 0) { const zx = PB[0] + wb / 2 + (check > 0 ? 150 : 60); ctx.save(); ctx.translate(zx, PB[1]); ctx.scale(b, b); bigText('z', 0, 0, 70, C.white, -0.15, 1); ctx.restore(); }
    if (xA > 0) { const cx = PA[0] - wa / 2 + 37, k = 26 * clamp(xA); line([[cx - k, PA[1] - k], [cx + k, PA[1] + k]], '#8E877B', 11); line([[cx + k, PA[1] - k], [cx - k, PA[1] + k]], '#8E877B', 11); }
  };

  // ── 3 · GUESS "Long blink, or tiny sleep? Guess." ──
  {
    const st = at('long', 1), lo = Wx('long', 1) - st, bl = Wx('blink,', 1) - st, ti = Wx('tiny', 1) - st, sl = Wx('sleep?', 1) - st, gu = Wx('guess.', 1) - st;
    const Z = 1.2, ZC = [HX, 720], SC = [540, 790];
    add({ id: 'S03', at: st, cam: [540, 700], zoom: 0.04, note: 'guess: medium on the hero at his desk (on screen at the cut), heavy-lidded, looking up at the options; A LONG BLINK (+ eye icon) pops on "Long" and he does a slow blink on "blink"; B TINY SLEEP (+ z) pops on "tiny" and his head does a tiny dip on "sleep"; both bounce + yellow "?" on "Guess"',
      draw(lt, d, t) {
        const blink = blip(lt, bl - 0.05, 0.55), nod = blip(lt, sl - 0.05, 0.5);
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        hero(t, { dip: 0.55 * nod, lid: lerp(0.45, 1, blink), eyes: blink > 0.9 || nod > 0.6 ? 'closed' : 'n', brow: 0.6, look: -0.3, clock: false });
        ctx.restore();
        const bb = blip(lt, gu, 0.3);
        scr(() => {
          pills({ a: pop(lt, lo - 0.02), b: pop(lt, ti - 0.02), ha: blip(lt, bl, 0.4) + bb, hb: blip(lt, sl, 0.4) + bb });
          K.pill('?', 930, 205, 80, C.yellow, C.ink, pop(lt, gu, 0.3) * (1 + 0.08 * Math.sin(lt * 10)));
        });
      } });
    cue(st, 'whoosh'); cue(st + lo, 'pop', { gain: 0.6 }); cue(st + ti, 'pop', { gain: 0.6 }); cue(st + gu, 'boing', { gain: 0.3 });
  }

  // ── 4 · "Adults need seven hours or more," (clock + 7 night cells) ──
  const BARW = 780;
  {
    const st = at('adults', 2), ad = Wx('adults', 2) - st, se = Wx('seven', 2) - st, ho = Wx('hours', 2) - st, mo = Wx('more,', 2) - st;
    add({ id: 'S04', at: st, cam: [540, 640], zoom: 0.04, note: 'benchmark: a big clock + an 8-cell night bar (on screen at the cut, empty); on "seven" the clock wedge sweeps 7 hours while 7 cells fill; yellow 7+ HOURS pill on "seven"; the "+" bounces on "more"',
      draw(lt, d, t) {
        plain(C.bg);
        const f = 7 * eio(seg(lt, se - 0.05, ho + 0.35));
        K.wallClock(540, 360, 150, { hour: 10 + f, from: 10, sc: pop(lt, 0, 0.2) });
        K.mzHoursBar(540, 680, BARW, { fill: f, sc: pop(lt, 0.02, 0.22) });
        K.pill('7+ HOURS', 540, 880, 70, C.yellow, C.ink, pop(lt, se - 0.02) * (1 + 0.1 * blip(lt, mo, 0.35)));
      } });
    cue(st, 'whoosh'); cue(st + se, 'slide', { dur: 0.7, gain: 0.3 }); cue(st + se + 0.05, 'pop', { gain: 0.55 }); cue(st + mo, 'boing', { gain: 0.25 });
  }

  // ── 5 · "says the CDC. You got five." (your bar stops short) ──
  {
    const st = at('the', 2), cd = Wx('cdc.', 2) - st, yo = Wx('you', 2) - st, fi = Wx('five.', 2) - st;
    add({ id: 'S05', at: st, cam: [540, 640], zoom: 0.04, note: 'the 7-cell bar moves up (on screen at the cut) under its 7+ HOURS pill; small CDC tag on "CDC"; a second bar labelled YOU (+ his tired head) pops on "You", fills only 5 cells on "five" and a red dashed gap marks the 2 missing cells',
      draw(lt, d, t) {
        plain(C.bg);
        const mv = eio(seg(lt, 0, 0.35)), y1 = lerp(680, 440, mv);
        K.mzHoursBar(540, y1, BARW, { fill: 7 });
        K.pill('7+ HOURS', lerp(540, 470, mv), lerp(880, 290, mv), lerp(70, 54, mv), C.yellow, C.ink, 1);
        K.pill('CDC', 790, 290, 40, C.ink, C.white, pop(lt, cd - 0.02));
        const yb = pop(lt, yo - 0.03);
        K.pill('YOU', 470, 640, 54, C.ink, C.white, yb);
        if (yb > 0) K.heroHead(660, 640, 0.42 * yb, { eyes: 'n', tired: 0.9, mouth: 'flat' });
        K.mzHoursBar(540, 790, BARW, { fill: 5 * eio(seg(lt, fi - 0.1, fi + 0.25)), gap: [5, 7], gapA: seg(lt, fi + 0.2, fi + 0.4), sc: yb });
        K.pill('5 HOURS', 540, 980, 64, C.red, C.white, pop(lt, fi + 0.05));
      } });
    cue(st, 'whoosh'); cue(st + cd, 'pop', { gain: 0.5 }); cue(st + yo, 'pop', { gain: 0.5 }); cue(st + fi, 'slide', { dur: 0.3, gain: 0.3 }); cue(st + fi + 0.25, 'thud', { gain: 0.45 });
  }

  // ── 6 · RELATABLE "Ever read one line three times after a short night?" (over the shoulder) ──
  {
    const st = at('ever', 3), re = Wx('read', 3) - st, li = Wx('line', 3) - st, th = Wx('three', 3) - st, sh = Wx('short', 3) - st, ni = Wx('night?', 3) - st;
    const SW = [re, li + 0.05, th + 0.05];
    add({ id: 'S06', at: st, cam: [540, 640], zoom: 0.05, note: 'relatable, over his shoulder (on screen at the cut): the laptop screen with text rows, the back of his head bottom left; the same row gets a yellow marker sweep three times (on "read", "line", "three") with an x1 / x2 / x3 counter; on "short night" his head bobs down (nodding)',
      draw(lt, d, t) {
        plain('#E9E2D3');
        rr(-300, 900, W + 600, 1200, 0); ctx.fillStyle = '#B5653F'; ctx.fill();
        let n = 0; for (const s of SW) if (lt > s) n++;
        const cur = n ? SW[n - 1] : 0, sweep = n ? eio(seg(lt, cur, cur + 0.32)) : 0;
        K.mzLaptop(545, 560, 640, 460, { rows: 7, hiRow: 3, hi: sweep, hiA: 1 });
        if (n) K.pill('x' + n, 880, 200, 60, C.yellow, C.ink, eob(seg(lt, cur, cur + 0.25)));
        K.mzHeadBack(250, 1010, 1.25, { bob: 40 * eio(seg(lt, sh, ni + 0.3)) });
      } });
    cue(st, 'whoosh'); for (const s of SW) { cue(st + s, 'slide', { dur: 0.3, gain: 0.25 }); cue(st + s + 0.02, 'pop', { gain: 0.4 }); } cue(st + ni, 'thud', { gain: 0.25 });
  }

  // ── 7 · RE-HOOK "But here's the weird part: you stop noticing." (smash cut to a sleep lab) ──
  {
    const st = at('but', 4), we = Wx('weird', 4) - st, pa = Wx('part:', 4) - st, no = Wx('noticing.', 4) - st, sp = Wx('stop', 4) - st;
    add({ id: 'S07', at: st, cam: [540, 640], zoom: 0.08, note: 'RE-HOOK, new scene: smash cut to a sleep lab (on screen at the cut): a row of three beds with sleepers, a test monitor over each; SLEEP LAB pill at lt 0.05; yellow bursts on "weird" / "part"; a big eye icon pops on "stop" and its lid slides shut on "noticing"',
      draw(lt, d, t) {
        K.mzLab(t, { xs: [250, 540, 830], bs: 0.3 });
        K.burst(200, 230, 1.0, blip(lt, we, 0.6)); K.burst(880, 240, 1.0, blip(lt, pa, 0.6));
        scr(() => {
          K.pill('SLEEP LAB', 540, 165, 52, C.ink, C.white, pop(lt, 0.04, 0.25));
          const e = pop(lt, sp - 0.03);
          if (e > 0) { circle(540, 800, 150 * e, C.ink); circle(540, 800, 136 * e, C.white); K.mzEyeIcon(540, 800, 1.7, { sc: e, lid: lerp(0.1, 1, eio(seg(lt, no, no + 0.4))) }); }
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.02, 'slam', { gain: 0.35 }); cue(st + we, 'pop', { gain: 0.4 }); cue(st + sp, 'pop', { gain: 0.5 }); cue(st + no, 'slide', { dur: 0.4, gain: 0.25 });
  }

  // ── 8 · "In a two-week lab study," (14 days flip; 8 / 6 / 4 h groups) ──
  {
    const st = at('in', 5), tw = Wx('two-week', 5) - st, la = Wx('lab', 5) - st, su = Wx('study,', 5) - st;
    add({ id: 'S08', at: st, cam: [540, 600], zoom: 0.05, note: 'a tear-off calendar (on screen at the cut, DAY 1) flips day by day to DAY 14 from "two-week"; tiny "Sleep 2003" tag under it (rewatch); three group pills 8 H / 6 H / 4 H pop on "lab" / "study"',
      draw(lt, d, t) {
        plain(C.bg);
        const u = seg(lt, tw - 0.05, d - 0.15), n = 1 + Math.floor(13 * u + 1e-6), fl = (13 * u) % 1;
        const flip = n < 14 ? Math.abs(Math.cos(Math.PI * clamp(fl * 3))) : 1;
        ctx.save(); ctx.translate(540, 560); ctx.scale(1, lerp(0.85, 1, flip)); ctx.translate(-540, -560);
        K.calendar(540, 560, 0.72, String(n), 'DAY');
        ctx.restore();
        K.pill('Sleep 2003', 540, 845, 30, C.white, C.ink, pop(lt, 0.05, 0.2));
        [['8 H', 300], ['6 H', 540], ['4 H', 780]].forEach(([s, x], i) => K.pill(s, x, 980, 58, i ? C.ink : '#8E877B', C.white, pop(lt, (i < 2 ? la : su) - 0.03 + (i === 1 ? 0.15 : 0))));
      } });
    cue(st, 'whoosh'); cue(st + tw, 'tock', { gain: 0.3 }); for (let k = 1; k < 6; k++) cue(st + tw + k * 0.3, 'tock', { gain: 0.2 }); cue(st + la, 'pop', { gain: 0.5 }); cue(st + su, 'pop', { gain: 0.5 });
  }

  // ── 9 · "people on six hours or less kept getting worse," (score line slides down) ──
  {
    const st = at('people', 5), si = Wx('six', 5) - st, le = Wx('less', 5) - st, ke = Wx('kept', 5) - st, wo = Wx('worse,', 5) - st;
    const CX = 540, CY = 620, CW = 780, CH = 600;
    add({ id: 'S09', at: st, cam: [540, 620], zoom: 0.05, note: 'a test-score chart (on screen at the cut, DAY 1 to DAY 14): a grey 8 H line stays flat; the red line for the 6 H OR LESS group draws in and slides down day after day from "kept"; red pill on "six", red down arrow on "worse"; tiny "Sleep 2003" tag',
      draw(lt, d, t) {
        plain(C.bg);
        const p = eio(seg(lt, 0.1, wo + 0.3));
        const ch = K.mzChart(CX, CY, CW, CH, { p, fall: 0.8 * eio(seg(lt, ke - 0.3, wo + 0.3)) + 0.05 });
        K.pill('TEST SCORE', 540, 240, 50, C.ink, C.white, 1);
        ctx.font = '900 32px Inter'; ctx.fillStyle = C.ink; ctx.textBaseline = 'top';
        ctx.textAlign = 'left'; ctx.fillText('DAY 1', ch.L - 30, ch.B + 24); ctx.textAlign = 'right'; ctx.fillText('DAY 14', ch.R + 30, ch.B + 24);
        K.pill('8 H', 860, 240, 40, '#8E877B', C.white, pop(lt, 0.05, 0.2));
        K.pill('6 H OR LESS', 400, 1010, 46, C.red, C.white, pop(lt, si - 0.03) * (1 + 0.06 * blip(lt, le, 0.3)));
        const wa = eo(seg(lt, wo - 0.05, wo + 0.2));
        if (wa > 0) { ctx.save(); ctx.translate(850, 1000); ctx.scale(wa, wa); ctx.beginPath(); ctx.moveTo(-40, -60); ctx.lineTo(40, -60); ctx.lineTo(40, 0); ctx.lineTo(80, 0); ctx.lineTo(0, 80); ctx.lineTo(-80, 0); ctx.lineTo(-40, 0); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.lineWidth = 8; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore(); }
        K.pill('Sleep 2003', 860, 1110, 30, C.white, C.ink, pop(lt, 0.05, 0.2));
      } });
    cue(st, 'whoosh'); cue(st + si, 'pop', { gain: 0.5 }); cue(st + ke, 'slide', { dur: 0.8, gain: 0.3 }); cue(st + wo, 'thud', { gain: 0.45 });
  }

  // ── 10 · "and barely even felt it." (cheerful thumbs-up, the SLEEPY? meter barely moves) ──
  {
    const st = at('and', 6), ba = Wx('barely', 6) - st, fe = Wx('felt', 6) - st;
    const THUMB = { e: [235, -40], h: [250, -215] };
    add({ id: 'S10', at: st, cam: [540, 700], zoom: 0.05, note: 'the lab wall: the hero (tired lids, big grin) gives a cheerful thumbs-up (on screen at the cut) next to a SLEEPY? meter whose needle barely twitches on "barely"; the small chart behind still shows the red line low; the thumb bounces on "felt"',
      draw(lt, d, t) {
        K.mzLab(t, { xs: [], floor: 1180 });
        K.mzChart(300, 440, 320, 230, { p: 1, fall: 0.85, steady: false });
        const bn = blip(lt, fe, 0.35);
        K.man({ x: 330, y: 1250, s: 1.25, sit: true, eyes: 'n', tired: 0.85, mouth: 'grin', brow: 0.5, arm: THUMB, armL: K.ARM.down });
        K.mzThumb(330 + THUMB.h[0] * 1.25, 1250 + THUMB.h[1] * 1.25 - 20 - 20 * bn, 0.9, -0.1, 1);
        rr(-300, 1120, W + 600, 1000, 0); ctx.fillStyle = '#8E877B'; ctx.fill(); rr(-300, 1120, W + 600, 24, 0); ctx.fillStyle = C.gumEdge; ctx.fill();   // lab bench (hides his legs)
        K.mzSleepyMeter(790, 520, 0.9, { level: 0.14 + 0.05 * blip(lt, ba, 0.4) + 0.01 * Math.sin(t * 9), sc: pop(lt, 0.03, 0.22) });
      } });
    cue(st, 'whoosh'); cue(st + ba, 'tock', { gain: 0.35 }); cue(st + fe, 'boing', { gain: 0.3 });
  }

  // ── 11 · ANSWER "That head dip can be a microsleep:" (replay of the frame-1 dip, B gets the check) ──
  const CMT = [790, 1100];
  const ms = Wx('microsleep:', 7), cm0 = ms + 0.2, cm1 = cm0 + 1.55;          // COMMENT A OR B window (film time)
  const cmPill = (tt) => K.pill('COMMENT A OR B', CMT[0], CMT[1], 46, C.yellow, C.ink, tt > cm0 && tt < cm1 ? pop(tt, cm0, 0.2) : 0);
  {
    const st = at('that', 7), di = Wx('dip', 7) - st, ca = Wx('can', 7) - st, mi = ms - st;
    const Z = 1.2, ZC = [HX, 720], SC = [480, 820];
    add({ id: 'S11', at: st, cam: [480, 760], zoom: 0.04, note: 'ANSWER: REPLAY of the frame-1 dip (desk scene on screen at the cut, rewind icon top right for 0.6 s), A / B pills at lt 0.03; the head dips in slow motion from "head dip", the brain window (right) goes dark; on "microsleep" B gets the green check, A dims with a grey X, a stopwatch + MICROSLEEP tag pops; COMMENT A OR B pill (never voiced) from just after "microsleep" for ~1.55 s',
      draw(lt, d, t) {
        const dip = eio(seg(lt, 0.15, mi + 0.3)), shut = dip > 0.6;
        ctx.save(); ctx.translate(SC[0], SC[1]); ctx.scale(Z, Z); ctx.translate(-ZC[0], -ZC[1]);
        hero(t, { dip, lid: lerp(0.4, 1, dip), eyes: shut ? 'closed' : 'n', clock: false });
        ctx.restore();
        scr(() => {
          const [hx, hy] = K.mzHeadAt(HX, HY, HS, dip), sx = SC[0] + (hx - ZC[0]) * Z, sy = SC[1] + (hy - ZC[1]) * Z;
          K.mzBrainWin(850, 610, 125, { dim: lerp(0.4, 1, dip), dark: eo(seg(lt, mi - 0.1, mi + 0.2)), t, sc: pop(lt, 0.03, 0.2), tail: [sx + 150, sy - 60] });
          pills({ a: pop(lt, 0.03, 0.25), b: pop(lt, 0.05, 0.25), check: pop(lt, mi, 0.3), dimA: eo(seg(lt, mi, mi + 0.3)), xA: eo(seg(lt, mi + 0.05, mi + 0.3)), hb: blip(lt, mi, 0.4) });
          const rw = lt < 0.7 ? pop(lt, 0.02, 0.2) * (1 - seg(lt, 0.55, 0.7)) : 0;
          K.mzRewind(930, 380, 0.8, rw);
          const sw = pop(lt, mi - 0.03);
          if (sw > 0) K.stopwatch(92, 490, 0.19 * sw, t * 4);
          K.pill('MICROSLEEP', 335, 480, 42, C.yellow, C.ink, sw);
          cmPill(st + lt);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'zip', { gain: 0.35 }); cue(st + di, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + mi, 'pop', { gain: 0.7 }); cue(st + mi + 0.05, 'sparkle', { dur: 0.4, gain: 0.3 }); cue(cm0, 'pop', { gain: 0.35 });
  }

  // ── 12 · "a tiny sleep you might miss." (inside the window: the brain goes dark for a beat) ──
  {
    const st = at('a', 7, 1), ti = Wx('tiny', 7) - st, sl = Wx('sleep', 7) - st, mi = Wx('miss.', 7) - st;
    add({ id: 'S12', at: st, cam: [540, 680], zoom: 0.05, note: 'zoom into the brain window (big, on screen at the cut, brain dark); a tiny "Z" floats on "tiny sleep"; on "miss" the brain snaps back on (sparks, yellow ring) as if nothing happened; pills with the check stay top; COMMENT A OR B pill finishes, then + FOLLOW pops (past 70%)',
      draw(lt, d, t) {
        plain(C.bg);
        const on = eo(seg(lt, mi - 0.05, mi + 0.15));
        K.mzBrainWin(540, 690, 280, { dim: 1 - on, dark: 1 - on, lit: on, t, sc: lerp(0.75, 1, eo(seg(lt, 0, 0.3))) });
        if (lt > ti - 0.1 && on < 1) K.zzz(560, 640, t, clamp((lt - ti + 0.1) * 4) * (1 - on), 80);
        K.hiRing(540, 690, 310, 310, blip(lt, mi, 0.5));
        scr(() => {
          pills({ a: 1, b: 1, check: 1, dimA: 1, xA: 1 });
          cmPill(st + lt);
          K.followPill(540, CMT[1], st + lt > cm1 ? pop(st + lt, cm1, 0.3) : 0, t, 46);
        });
      } });
    cue(st, 'whoosh'); cue(st + ti, 'sparkle', { dur: 0.5, gain: 0.2 }); cue(st + mi, 'pop', { gain: 0.5 }); cue(cm1, 'pop', { gain: 0.3 });
  }

  // ── 13 · "Behind the wheel? Dangerous." (top-down schematic: a car drifts toward the lane line) ──
  {
    const st = at('behind', 8), wh = Wx('wheel?', 8) - st, da = Wx('dangerous.', 8) - st;
    add({ id: 'S13', at: st, cam: [540, 700], zoom: 0.04, note: 'schematic only: top-down road, a car (on screen at the cut) in the right lane slowly drifts toward the yellow centre line with a tiny "Z" over it from "wheel"; on "Dangerous" a red warning sign pops (no crash, no impact)',
      draw(lt, d, t) {
        K.mzRoadTop(t, { x0: 180, x1: 900 });
        const dr = eio(seg(lt, 0.1, da + 0.3));
        K.mzCarTop(lerp(735, 692, dr), 760, 0.9, -0.09 * dr);
        K.zzz(lerp(735, 692, dr) + 20, 600, t, clamp((lt - wh) * 4), 70);
        scr(() => K.warning(540, 300, pop(lt, da - 0.03) * 0.9));
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'slide', { dur: 1.2, gain: 0.2 }); cue(st + da, 'alarm', { dur: 0.5, gain: 0.25 }); cue(st + da + 0.02, 'slam', { gain: 0.35 });
  }

  // ── 14 · TEASE "Next Body File: the flu." (he sneezes into his elbow at the same desk) ──
  const badge = (x, y, sc, size = 44) => K.filesBadge('BODY FILES', x, y, size, sc);
  const ELBOW = { e: [130, -250], h: [30, -270] };   // forearm across the face (sneeze into the elbow)
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, fl = Wx('flu.', 9) - st;
    add({ id: 'S15', at: st, cam: [540, 700], zoom: 0.04, note: 'tease (cut on "Next"): the hook desk (on screen at the cut), hero awake; flu badge (thermometer + virus) + NEXT pill top left at lt 0.05; BODY FILES badge top right on "Body"; on "flu" he sneezes into his elbow (eyes squeezed, small spray puffs), the thermometer rises',
      draw(lt, d, t) {
        const brace = eio(seg(lt, fl - 0.45, fl - 0.1)), sn = lt > fl;
        hero(t, { eyes: sn ? 'squeeze' : brace > 0.3 ? 'closed' : 'n', mouth: brace > 0.3 && !sn ? 'o' : 'flat', brow: brace > 0.3 ? 0.9 : 0.3, tired: 0.4,
          arm: K.armPose(K.ARM.down, ELBOW, eio(seg(lt, fl - 0.4, fl - 0.05))) });
        if (sn) { K.sneezeSpray(HX - 160, HY - 350 * HS + 60, 1.2, seg(lt, fl, fl + 0.7), -1); bigText('ACHOO!', 250, 530, 90, C.white, -0.1, eob(seg(lt, fl, fl + 0.2)) * (1 - seg(lt, fl + 0.8, fl + 1))); }
        scr(() => {
          K.mzFluBadge(170, 330, 0.75, { sc: pop(lt, 0.03, 0.25), heat: lerp(0.35, 1, eo(seg(lt, fl, fl + 0.4))), t });
          K.pill('NEXT', 170, 160, 54, C.yellow, C.ink, pop(lt, 0.05, 0.25));
          badge(760, 150, pop(lt, bo), 40);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.04, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + fl, 'pop', { gain: 0.6 }); cue(st + fl + 0.02, 'zip', { gain: 0.35 });
  }

  // ── 15 · LOOP "It can hit all at once." (arm down, lids sink, head dips = frame 1) + end card ──
  {
    const st = at('it', 9), hi = Wx('hit', 9) - st, on = Wx('once.', 9) - st, Z = 0;
    const END = T_LAST - st - 0.12;           // every frame-1 value is reached by here
    add({ id: 'S16', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the frame-1 framing (scene clock t - T_LAST, no push, main.js punch cancelled); arm drops from the sneeze, his eyelids sink and his head dips into the exact frame-1 pose, the brain window pops back and dims; end card top right: BODY FILES + FOLLOW, flu badge + NEXT',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));   // cancel main.js's punch
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        const sink = eio(seg(lt, hi - 0.1, END));
        hookScene(tl, { dip: lerp(-0.05, F0.dip, sink), lid: lerp(0, F0.lid, eio(seg(lt, 0.25, END))), eyes: lt < 0.25 ? 'squeeze' : 'n', brow: lerp(0.4, 0.1, sink), tired: 0.5,
          arm: K.armPose(ELBOW, K.ARM.down, eio(seg(lt, 0, 0.3))), dim: lerp(0, F0.dim, sink), sc: pop(lt, 0.03, 0.25) });
        ctx.restore();
        scr(() => {
          badge(800, 95, pop(lt, 0.1, 0.3), 34);
          K.followPill(800, 178, pop(lt, 0.3), t, 36);
          K.mzFluBadge(640, 300, 0.42, { sc: pop(lt, 0.15, 0.3), t });
          K.pill('NEXT', 820, 300, 40, C.yellow, C.ink, pop(lt, 0.22, 0.3));
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + hi, 'slide', { dur: 0.8, gain: 0.2 }); cue(st + on, 'tock', { gain: 0.3 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
