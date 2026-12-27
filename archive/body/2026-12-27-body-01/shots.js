// WHY DO YOU GET SLEEPY WHEN IT GETS DARK EARLY?: the shot list.
// A shot: { id, at, cam: [cx, cy], zoom, note, draw(lt, d, t) }  · lt = time in shot, d = shot length, t = film time.
// HOOK framing (frame 1 + loop ending): the hero chest-up, big, at a dark early-evening office window (city lights, moon),
// MID-YAWN (one simple dark open mouth, no teeth), heavy lids + eye bags, mustard scarf. "WHY SO SLEEPY?" pill (y 300, above
// his head, never over the face) from frame 0 (owner directive 2026-12-25). The loop shot draws the same scene on t - T_LAST
// (punch cancelled, zoom 0): he stands at the window, the yawn opens → last frame = frame 1 (+ end card; the hook pill pops back
// in over the last 0.2 s so the seam matches; it is the hook text, not an end question).
// A/B: big "A JUST BRAIN" / "B EYES TOO" pills pop on "brain" / "eyes" in line 1 under the x-ray head, shrink into a small
// top-left tracker (lines 2-6), grow back in line 7: B gets the check on "eyes", A a grey X + dims. Silent COMMENT A OR B pill
// (44 px, 1.45 s) during the reveal. Nothing about the eyes being hit (no check, no glowing / dimming retina, no drops to the
// eye) before "eyes" in line 7. No MYTH stamp, no share line, no silent end question, no clock digits, no supplements.
// Rewatch: in line 2 faint cyan dots also run back along the eye↔clock path (the eyes are on the receiving end too).
// words.json fixes (Whisper zero-length glitches, set from the waveform energy onsets): L1 "Does" 3.14-3.14 → 3.04-3.14;
// L2 "First," 7.06-7.06 → 6.70-7.06, "your" 7.38-7.38 → 7.26-7.38; L3 "Less" 10.44 → 10.32; L7 "Answer:" 22.64-22.64 →
// 22.32-22.72, "eyes" 22.98-22.98 → 22.78-23.10, "too." 23.32 → 23.14; L8 "Morning" 26.24-26.24 → 25.98-26.22.
// Caps re-chunked: L4 "*READY FOR BED" was "*READY FOR | *BED" (BED alone was 0.26 s) → "READY FOR *BED".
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
  const plain = () => { ctx.fillStyle = C.bg; ctx.fillRect(-300, -300, W + 600, H + 600); };
  const T_LAST = (Math.ceil(T.dur * 30 - 1e-6) - 1) / 30;

  // ── end card (screen coords) ──
  const EC = { files: [215, 72], follow: [215, 150], next: [745, 118], badge: [940, 122] };
  const FOL = Wx('daylight', 8);
  const follow = (t) => K.followPill(EC.follow[0], EC.follow[1], pop(t, FOL, 0.3), t, 40);
  const endCard = (t, { files = 1, next = 1, badge = 1 } = {}) => {
    K.pill('NEXT', EC.next[0], EC.next[1], 44, C.yellow, C.ink, next);
    K.blisterBadge(EC.badge[0], EC.badge[1], 0.52, badge);
    K.filesBadge('BODY FILES', EC.files[0], EC.files[1], 36, files);
    follow(t);
  };

  // ── A/B pills: guess + reveal layout (side by side under the film panel), tracker (top left); x = left edge, y = centre ──
  const PS = 46, ABY = 1068, TA = 'JUST BRAIN', TB = 'EYES TOO';
  const wA = () => K.clAbWidth(TA, PS), wB = () => K.clAbWidth(TB, PS);
  const LAYB = () => { const g = 86, x0 = (W - (wA() + g + wB() + PS * 1.2)) / 2; return { a: [x0, ABY], b: [x0 + wA() + g, ABY], sc: 1 }; };
  const TRACK = { a: [40, 96], b: [40, 160], sc: 0.565 };
  const AB = (L1, o = {}) => {
    K.clChoice('A', TA, L1.a[0], L1.a[1], PS, { sc: L1.sc * (o.sa ?? 1), hi: o.ha || 0, dim: o.dimA || 0, wrong: o.wrong || 0 });
    K.clChoice('B', TB, L1.b[0], L1.b[1], PS, { sc: L1.sc * (o.sb ?? 1), hi: o.hb || 0, check: o.check || 0 });
  };
  const tracker = () => AB(TRACK);
  // k 0 = big pills, 1 = tracker (each pops out / in at its own place, no sliding across the scene)
  const ABswap = (k, o = {}) => {
    const out = 1 - eio(seg(k, 0, 0.5)), inn = eob(seg(k, 0.5, 1));
    if (out > 0.03) AB(LAYB(), { ...o, sa: (o.sa ?? 1) * out, sb: (o.sb ?? 1) * out });
    if (inn > 0.03) AB(TRACK, { sa: inn, sb: inn });
  };

  // ── x-ray film panel + head (lines 1, 2, 3, 6, 7) ──
  const FILM = [90, 236, 900, 664];
  const film = (inner) => K.dkFilm(FILM[0], FILM[1], FILM[2], FILM[3], inner);
  // melatonin drops welling out of the gland and drifting outward into the brain (pure function of t)
  const fountain = (g, t, a = 1, spread = 1, n = 7, s = 0.62) => {
    if (a <= 0) return;
    for (let i = 0; i < n; i++) {
      const u = (t * 0.55 + i / n) % 1, an = -Math.PI * 0.5 + (rnd(i + 3) - 0.5) * 2.6 * spread, d = 30 + u * 190 * spread;
      K.dkMelDrop(g[0] + Math.cos(an) * d, g[1] + Math.sin(an) * d * 0.8, s, { a: a * Math.min(1, u * 6, (1 - u) * 3) });
    }
  };

  // ── HOOK close-up (frame-1 framing), on the hook clock tl (0 = frame 1) ──
  const WIN = [140, 300, 800, 600], QY = 300;
  const HOOK_Q = [['WHY', 0], ['SO', 0], ['SLEEPY?', 1]];
  const DK0 = Wx('dark', 0), EA0 = Wx('early?', 0);
  const yawnK = (tl) => (tl < -1.0 ? 0 : tl < -0.35 ? eio(seg(tl, -1.0, -0.35)) : tl < 1.3 ? 1 : 1 - eio(seg(tl, 1.3, 1.75)));
  const hookScene = (tl, t) => {
    const mp = K.clDuskWindow(tl, { dark: 1, win: WIN });
    const k = yawnK(tl), blink = tl > 2.2 && tl < 2.5;
    const o = { x: 540 + 5 * Math.sin(tl * 1.6), y: 1420 - 14 * k, s: 1.8, arm: K.ARM.down, armL: K.ARM.down, eyes: blink ? 'closed' : 'n', tired: 1, brow: 0.15 + 0.25 * k, sad: 0.2, mouth: 'none' };
    K.man(o); K.clManScarf(o);
    K.dkYawn(o, k);
    K.hiRing(mp[0] + 6, mp[1], 74, 74, blip(tl, DK0, 0.6));
    return o;
  };

  // ── 1 · HOOK "What happens to you when it gets dark so early?" ──
  {
    add({ id: 'S01', at: 0, cam: [540, 900], zoom: 0.03, note: 'FRAME 1 = the sensation: hero chest-up big at a dark early-evening office window (city lights, moon), MID-YAWN (one dark open mouth, no teeth), heavy lids + eye bags; WHY SO SLEEPY? pill (y 300) from frame 0; yawn closes ~1.5 s; ring round the moon on "dark"; slow blink after "early"',
      draw(lt, d, t) {
        hookScene(t, t);
        scr(() => K.clQPill(HOOK_Q, 540, QY, 80, 1 + 0.05 * blip(t, EA0, 0.35)));
      } });
    cue(0.0, 'slide', { dur: 0.5, gain: 0.25 }); cue(DK0, 'pop', { gain: 0.3 }); cue(EA0, 'tock', { gain: 0.25 });
  }

  // ── 2 · GUESS "Does the sleepy hormone hit just your brain, or your eyes too?" (x-ray head; big A / B pills) ──
  const H2 = [470, 650, 1.0];
  const qDrop = (lt, sl, ho) => {   // the "sleepy hormone" drop hovering between brain and eye, with a "?"
    const s = pop(lt, sl - 0.03, 0.3); if (s <= 0) return;
    const bob = Math.sin(lt * 3) * 8;
    K.dkMelDrop(600, 430 + bob, 1.25, { sc: s * (1 + 0.15 * blip(lt, ho, 0.4)) });
    bigText('?', 676, 404 + bob, 92, C.yellow, 0.1, pop(lt, ho - 0.03, 0.3));
  };
  {
    const Le1 = T.lines[1].end, st = at('does', 1), sl = Wx('sleepy', 1) - st, ho = Wx('hormone', 1) - st, br = Wx('brain,', 1) - st, ey = Wx('eyes', 1) - st;
    add({ id: 'S02', at: st, cam: [540, 650], zoom: 0.04, note: 'guess: x-ray film panel with the hero\'s head in profile (brain, eye; on screen at the cut); a navy melatonin drop (yellow crescent) pops between brain and eye on "sleepy", a yellow "?" + bounce on "hormone"; brain ring + big A JUST BRAIN on "brain"; eye ring + big B EYES TOO on "eyes"; at the line end the pills shrink into the top-left tracker',
      draw(lt, d, t) {
        plain();
        film(() => { K.dkXrayHead(H2[0], H2[1], H2[2], { t, brainRing: blip(lt, br, 0.6), eyeRing: blip(lt, ey, 0.6) }); qDrop(lt, sl, ho); });
        scr(() => {
          const k = eio(seg(t, Le1 + 0.02, st + d - 0.02));
          ABswap(k, { sa: pop(lt, br - 0.03, 0.25), sb: pop(lt, ey - 0.03, 0.25), ha: blip(lt, br + 0.1, 0.4), hb: blip(lt, ey + 0.1, 0.4) });
        });
      } });
    cue(st, 'whoosh'); cue(st + sl, 'pop', { gain: 0.3 }); cue(st + ho, 'boing', { gain: 0.3 }); cue(st + br, 'pop', { gain: 0.5 }); cue(st + ey, 'pop', { gain: 0.5 });
  }

  // ── 3 · "First, your eyes report the light to your brain's master clock." (zoom on eye → clock; signal pulse) ──
  {
    const st = at('first,', 2), ey = Wx('eyes', 2) - st, re = Wx('report', 2) - st, li = Wx('light', 2) - st, br = Wx("brain's", 2) - st, ma = Wx('master', 2) - st;
    const HH = [330, 700, 1.5];
    add({ id: 'S03', at: st, cam: [600, 640], zoom: 0.06, note: 'closer x-ray head (on screen at the cut, yellow light rays already streaming into the eye from the right); eye ring on "eyes"; on "report" the cyan eye→clock path draws and a signal dot runs along it (faint dots also run back: rewatch); rays flash on "light"; brain ring on "brain\'s"; the white master-clock dot (no numbers) pops + glows on "master" with a MASTER CLOCK tag; tracker top left',
      draw(lt, d, t) {
        plain();
        film(() => {
          const pu = lt > re + 0.25 ? ((lt - re - 0.25) / 0.9) % 1.25 : -1;
          K.dkXrayHead(HH[0], HH[1], HH[2], { t, rays: 0.85 + 0.15 * blip(lt, li, 0.4), eyeRing: blip(lt, ey, 0.6), path: eo(seg(lt, re - 0.03, re + 0.3)), pulse: pu <= 1 ? pu : -1,
            back: eo(seg(lt, re + 0.6, re + 1.0)), brainRing: blip(lt, br, 0.6), clock: pop(lt, ma - 0.05, 0.3), clockLit: lt > ma ? 0.6 + 0.4 * Math.sin(lt * 6) : 0 });
        });
        scr(() => {
          const ck = [HH[0] + 96 * HH[2], HH[1] + 40 * HH[2]];
          K.tag('MASTER CLOCK', 330, 1030, ck[0], ck[1] + 40, 50, pop(lt, ma, 0.3));
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + ey, 'pop', { gain: 0.3 }); cue(st + re, 'slide', { dur: 0.9, gain: 0.3 }); cue(st + li, 'sparkle', { dur: 0.3, gain: 0.2 }); cue(st + ma, 'pop', { gain: 0.45 });
  }

  // ── 4 · "Less light, and a gland in your brain releases melatonin." (brain close: light fades, gland glows, drops well out) ──
  {
    const st = at('less', 3), li = Wx('light,', 3) - st, gl = Wx('gland', 3) - st, br = Wx('brain', 3) - st, re = Wx('releases', 3) - st, me = Wx('melatonin.', 3) - st;
    const HH = [510, 760, 1.65];
    add({ id: 'S04', at: st, cam: [480, 640], zoom: 0.05, note: 'brain close-up on the x-ray film (on screen at the cut, light rays into the eye at the right edge, master clock dot); the rays fade out on "less light"; the pine-cone gland glows + ring + PINEAL GLAND tag on "gland"; brain ring on "brain"; melatonin drops well out of the gland on "releases"; MELATONIN pill with a big drop on "melatonin"; tracker top left',
      draw(lt, d, t) {
        plain();
        let R = null;
        film(() => {
          R = K.dkXrayHead(HH[0], HH[1], HH[2], { t, rays: 1 - eio(seg(lt, 0.05, li + 0.4)), clock: 1, path: 1, gland: lt > gl ? eo(seg(lt, gl, gl + 0.3)) : 0, glandRing: blip(lt, gl, 0.6), brainRing: blip(lt, br, 0.6) });
          fountain(R.gland, t, eo(seg(lt, re - 0.05, re + 0.3)), 1, 8, 0.7);
        });
        scr(() => {
          K.tag('PINEAL GLAND', 330, 1030, R.gland[0], R.gland[1] + 50, 46, pop(lt, gl, 0.3) * (1 - eio(seg(lt, me - 0.2, me))));
          const ms = pop(lt, me - 0.03, 0.3);
          if (ms > 0) { K.pill('MELATONIN', 590, 1050, 54, C.ink, C.white, ms); K.dkMelDrop(300, 1046, 1.15, { sc: ms }); }
          tracker();
        });
      } });
    cue(st, 'whoosh'); cue(st + li, 'slide', { dur: 0.4, gain: 0.2 }); cue(st + gl, 'pop', { gain: 0.4 }); cue(st + re, 'bubbles', { dur: 0.8, gain: 0.25 }); cue(st + me, 'pop', { gain: 0.45 });
  }

  // ── 5 · RELATABLE "Ever felt totally ready for bed before dinner?" (home, coat still on, slumped on the sofa, yawning) ──
  {
    const st = at('ever', 4), to = Wx('totally', 4) - st, re = Wx('ready', 4) - st, be = Wx('bed', 4) - st, di = Wx('dinner?', 4) - st;
    add({ id: 'S05', at: st, cam: [520, 700], zoom: 0.06, note: 'relatable: evening at home (dark window, moon), the hero still in his puffer coat + scarf on the sofa, heavy lids (on screen at the cut); he slumps lower on "totally"; big yawn from "ready" through "bed"; untouched dinner plate on the side table bounces + ring on "dinner"; wall clock (no numbers); tracker top left',
      draw(lt, d, t) {
        K.nightHome();
        ctx.save(); ctx.translate(470, 1100); ctx.scale(1.1, 1.1); ctx.translate(-470, -1100);
        K.wallClock(250, 470, 80, { hour: 5 });
        K.sofa(500, 900, 0.78);
        const slump = eio(seg(lt, to - 0.05, to + 0.4));
        const o = { x: 500, y: 760 + 30 * slump, s: 0.8, sit: true, arm: K.ARM.down, armL: K.ARM.down, eyes: 'n', tired: 1, brow: 0.1, sad: 0.3, mouth: 'none', t };
        K.hfCoatMan(o); K.clManScarf(o);
        const yk = lt < re ? 0 : lt < be + 0.5 ? eio(seg(lt, re, re + 0.3)) : 1 - eio(seg(lt, be + 0.5, be + 0.8));
        K.dkYawn(o, yk);
        // side table + plate
        const pb = 1 + 0.08 * blip(lt, di, 0.4);
        ctx.fillStyle = '#9A5333'; ctx.fillRect(827, 980, 26, 150); ctx.fillStyle = '#B5653F'; ctx.fillRect(745, 960, 190, 28);
        K.mealPlate(840, 935, 0.42 * pb);
        K.hiRing(840, 920, 104, 80, blip(lt, di, 0.6));
        ctx.restore();
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + to, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + re, 'slide', { dur: 0.7, gain: 0.2 }); cue(st + di, 'pop', { gain: 0.35 });
  }

  // ── 6a · RE-HOOK "But here's the twist:" (new look: yellow ray burst, hero head close-up, eyes pop open, hard push in) ──
  const rays = (t) => {
    ctx.fillStyle = C.yellow; ctx.fillRect(-300, -300, W + 600, H + 600);
    ctx.save(); ctx.translate(540, 780); ctx.rotate(t * 0.25); ctx.fillStyle = '#FFE27A';
    for (let i = 0; i < 12; i++) { ctx.beginPath(); ctx.moveTo(0, 0); ctx.arc(0, 0, 2000, i * Math.PI / 6, i * Math.PI / 6 + Math.PI / 12); ctx.closePath(); ctx.fill(); }
    ctx.restore();
  };
  {
    const st = at('but', 5), tw = Wx('twist:', 5) - st;
    add({ id: 'S06', at: st, cam: [540, 820], zoom: 0.28, note: 'RE-HOOK, new look (on screen at the cut): turning yellow ray burst, the hero big (head + shoulders + scarf), sleepy heavy lids; on "twist" his eyes pop wide, brows up, small "o" mouth; hard push in; tracker top left (head top kept below it)',
      draw(lt, d, t) {
        rays(t);
        const w = lt > tw;
        const o = { x: 540, y: 820 + 350 * 2.2, s: 2.2, arm: K.ARM.down, armL: K.ARM.down, eyes: w ? 'wide' : 'n', tired: w ? 0 : 1, brow: w ? 1 : 0.2, mouth: w ? 'o' : 'flat' };
        K.man(o); K.clManScarf(o);
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + tw, 'boing', { gain: 0.45 });
  }

  // ── 6b · "the longer the night, the longer it flows." (day/night strip stretches; the melatonin flow tube stretches with it) ──
  {
    const st = at('the', 5, 1), l1 = Wx('longer', 5, 0) - st, ni = Wx('night,', 5) - st, l2 = Wx('longer', 5, 1) - st, fl = Wx('flows.', 5) - st;
    add({ id: 'S07', at: st, cam: [540, 700], zoom: 0.05, note: 'graphic (on screen at the cut): a day/night strip (sun | navy night with moon) and under it a melatonin flow tube with drops streaming; on "longer" the night part stretches across; NIGHT pill on "night"; on the second "longer" the melatonin stream stretches the same way; MELATONIN pill + drops speed up on "flows"; tracker top left',
      draw(lt, d, t) {
        plain();
        const night = lerp(0.36, 0.72, eio(seg(lt, l1 - 0.05, ni + 0.25)));
        const len = lerp(0.36, 0.72, eio(seg(lt, l2 - 0.05, fl + 0.1)));
        const nx = K.dkNightBar(540, 470, 880, { night });
        K.pill('NIGHT', (nx + 980) / 2, 610, 48, C.ink, C.white, pop(lt, ni - 0.03, 0.3));
        K.dkFlowTube(100, 830, 880, { len, t: t * (lt > fl ? 1.8 : 1) });
        K.pill('MELATONIN', 980 - 880 * len / 2, 980, 48, C.ink, C.white, pop(lt, l2 - 0.03, 0.3) * (1 + 0.08 * blip(lt, fl, 0.4)));
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + l1, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + ni, 'pop', { gain: 0.35 }); cue(st + l2, 'slide', { dur: 0.6, gain: 0.3 }); cue(st + fl, 'bubbles', { dur: 0.5, gain: 0.25 });
  }

  // ── 7 · "It tells your brain to wind down for the day." (drops reach the brain; it dims like a dimmer) ──
  {
    const st = at('it', 6), te = Wx('tells', 6) - st, br = Wx('brain', 6) - st, wi = Wx('wind', 6) - st, dn = Wx('down', 6) - st, dy = Wx('day.', 6) - st;
    const HH = [500, 720, 1.55];
    add({ id: 'S08', at: st, cam: [480, 600], zoom: 0.05, note: 'x-ray head, brain close (on screen at the cut, drops welling from the gland); on "tells" the drops spread wider through the brain; brain ring on "brain"; from "wind" the brain dims dark navy like a dimmer, deeper on "down" and "day"; the eye is left untouched; tracker top left',
      draw(lt, d, t) {
        plain();
        film(() => {
          const dim = 0.45 * eio(seg(lt, wi - 0.05, dn + 0.2)) + 0.35 * eio(seg(lt, dy - 0.05, dy + 0.3));
          const R = K.dkXrayHead(HH[0], HH[1], HH[2], { t, clock: 1, path: 1, gland: 0.7, brainRing: blip(lt, br, 0.6), brainDim: dim });
          fountain(R.gland, t, 1, lerp(0.8, 1.25, eo(seg(lt, te, te + 0.4))), 9, 0.68);
        });
        scr(() => tracker());
      } });
    cue(st, 'whoosh'); cue(st + te, 'bubbles', { dur: 0.5, gain: 0.2 }); cue(st + br, 'pop', { gain: 0.3 }); cue(st + wi, 'slide', { dur: 0.8, gain: 0.25 }); cue(st + dy, 'tock', { gain: 0.3 });
  }

  // ── 8a · ANSWER "Answer: eyes too." (same head as the guess; pills back; drops stream to the eye; B check on "eyes") ──
  const CMT0 = Wx('eyes', 7) + 0.3, CMT1 = CMT0 + 1.45;
  const comment = (t) => K.pill('COMMENT A OR B', 540, 168, 44, C.yellow, C.ink, pop(t, CMT0, 0.25) * (1 - eio(seg(t, CMT1, CMT1 + 0.2))));
  {
    const st = at('answer:', 7), ey = Wx('eyes', 7) - st;
    add({ id: 'S09', at: st, cam: [540, 650], zoom: 0.03, note: 'ANSWER (76%): the guess layout again (x-ray head, on screen at the cut); the tracker grows back into the big A/B pills; on "eyes" a stream of melatonin drops runs from the gland to the eye + eye ring, B EYES TOO gets the green check, A JUST BRAIN a grey X + dims; silent COMMENT A OR B pill (44 px, 1.45 s) top centre from 0.3 s after "eyes"',
      draw(lt, d, t) {
        plain();
        film(() => {
          const R = K.dkXrayHead(H2[0], H2[1], H2[2], { t, gland: 0.7, eyeRing: blip(lt, ey, 0.7) });
          if (lt > ey - 0.02) K.dkDropStream(R.gland, R.eye, { t, n: 5, span: eo(seg(lt, ey - 0.02, ey + 0.4)), s: 0.62, bend: -70, speed: 0.9 });
        });
        scr(() => {
          ABswap(1 - seg(lt, 0.02, 0.4), { check: pop(lt, ey, 0.3), hb: blip(lt, ey, 0.4), dimA: eo(seg(lt, ey, ey + 0.25)), wrong: pop(lt, ey + 0.05, 0.3) });
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.3, gain: 0.2 }); cue(st + ey, 'slam', { gain: 0.45 }); cue(CMT0, 'pop', { gain: 0.3 });
  }

  // ── 8b · "Your retinas get less responsive to light." (big eye cross-section: rays land, the retina goes dull) ──
  {
    const st = at('your', 7), re = Wx('retinas', 7) - st, le = Wx('less', 7) - st, rs = Wx('responsive', 7) - st, li = Wx('light.', 7) - st;
    add({ id: 'S10', at: st, cam: [540, 640], zoom: 0.05, note: 'big eye cross-section lens (on screen at the cut): yellow light rays enter through the pupil and land on the orange retina, which sparks; melatonin drops drift in from the left; RETINA tag + ring on "retinas"; on "less" / "responsive" the retina goes dull grey and the sparks die while the rays keep coming; rays pulse on "light"; COMMENT A OR B pill finishes top centre; check stays in a small B EYES TOO chip',
      draw(lt, d, t) {
        plain();
        const dim = 0.45 * eio(seg(lt, le - 0.05, le + 0.25)) + 0.4 * eio(seg(lt, rs, rs + 0.35));
        const E = K.dkEyeSection(540, 640, 360, { rays: 0.85 + 0.15 * blip(lt, li, 0.4), lit: 1, dim, ring: blip(lt, re, 0.6), t });
        K.dkDropStream([235, 800], [E.retina[0] + 40, E.retina[1] + 90], { t, n: 3, s: 0.7, bend: -30, speed: 0.5 });
        scr(() => {
          K.tag('RETINA', 300, 1080, E.retina[0] + 10, E.retina[1] + 150, 52, pop(lt, re - 0.03, 0.3));
          comment(t);
        });
      } });
    cue(st, 'whoosh'); cue(st + re, 'pop', { gain: 0.4 }); cue(st + le, 'slide', { dur: 0.6, gain: 0.25 }); cue(st + li, 'sparkle', { dur: 0.3, gain: 0.2 });
  }

  // ── 9 · "Morning daylight dials melatonin back down." (window: the sun rises; the dimmer dial turns melatonin down) ──
  {
    const st = at('morning', 8), da = Wx('daylight', 8) - st, di = Wx('dials', 8) - st, me = Wx('melatonin', 8) - st, ba = Wx('back', 8) - st;
    const MW = [140, 260, 800, 500];
    add({ id: 'S11', at: st, cam: [540, 640], zoom: 0.05, note: 'morning (on screen at the cut): the window sky goes from night to day as the sun rises over the skyline from "morning"; under it a dimmer dial (sun end ↔ moon end, no numbers) full at the cut; on "dials" the knob turns down, again on "back down"; MELATONIN pill beside it bounces on "melatonin"; + FOLLOW pops top left on "daylight"',
      draw(lt, d, t) {
        K.clDuskWindow(t, { dark: lerp(0.95, 0.05, eio(seg(lt, 0.05, da + 0.6))), win: MW });
        const lv = 1 - 0.5 * eio(seg(lt, di - 0.03, di + 0.5)) - 0.38 * eio(seg(lt, ba - 0.03, ba + 0.45));
        K.dkDial(330, 1000, 118, { level: lv, sc: 1 + 0.05 * blip(lt, di, 0.4) });
        K.pill('MELATONIN', 720, 1000, 50, C.ink, C.white, 1 + 0.1 * blip(lt, me, 0.4));
        scr(() => follow(t));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'slide', { dur: 0.6, gain: 0.2 }); cue(st + da, 'pop', { gain: 0.3 }); cue(st + di, 'slide', { dur: 0.5, gain: 0.3 }); cue(st + me, 'pop', { gain: 0.3 }); cue(st + ba, 'slide', { dur: 0.4, gain: 0.3 });
  }

  // ── 10a · TEASE "Next Body File: blisters, your skin's" (dark office window; he limps past in stiff shoes; heel blister lens) ──
  {
    const st = at('next', 9), bo = Wx('body', 9) - st, bl = Wx('blisters,', 9) - st, sk = Wx("skin's", 9) - st;
    add({ id: 'S12', at: st, cam: [540, 640], zoom: 0.04, note: 'tease (cut on "Next"): the dark office window (hook window), the hero in coat + scarf limping left→centre (bob, wince on the sore step; on screen at the cut); NEXT pill + blister badge pop at lt 0.05; BODY FILES on "Body"; on "blisters" a lens pops beside him: his heel in a stiff white shoe with a clear blister dome rising (leader to his foot); ring on the blister on "skin\'s"; + FOLLOW stays',
      draw(lt, d, t) {
        K.clDuskWindow(t, { dark: 1, win: WIN });
        const ph = lt * 7.5, x = lerp(230, 400, lt / d), sore = Math.max(0, Math.sin(ph)) ;
        const o = { x, y: 612 + 12 * Math.abs(Math.sin(ph)), s: 0.78, step: 0.2 * Math.sin(ph), arm: K.ARM.down, armL: K.ARM.down, eyes: sore > 0.7 ? 'squeeze' : 'n', tired: sore > 0.7 ? 0 : 0.8, brow: 0.4, sad: 0.6, mouth: 'flat', t };
        K.hfCoatMan(o); K.clManScarf(o);
        const ls = pop(lt, bl - 0.05, 0.3);
        if (ls > 0) {
          const foot = [x + 125 * o.s, o.y + 600 * o.s], LZ = [790, 800, 200];
          const dx = foot[0] - LZ[0], dy = foot[1] - LZ[1], dd = Math.hypot(dx, dy), e0 = [LZ[0] + dx / dd * (LZ[2] + 20) * ls, LZ[1] + dy / dd * (LZ[2] + 20) * ls];
          line([e0, foot], C.ink, 12); line([e0, foot], C.white, 5);
          K.dkHeelLens(LZ[0], LZ[1], LZ[2], { blister: lt > bl + 0.1 ? 0.55 + 0.45 * eo(seg(lt, bl + 0.1, bl + 0.6)) : 0, rub: 0.8, ring: blip(lt, sk, 0.6), t, sc: ls });
        }
        scr(() => endCard(t, { next: pop(lt, 0.05, 0.25), badge: pop(lt, 0.05, 0.3) * (1 + 0.1 * blip(lt, bl, 0.4)), files: pop(lt, bo - 0.03, 0.3) }));
      } });
    cue(st, 'whoosh'); cue(st + 0.05, 'pop', { gain: 0.5 }); cue(st + bo, 'thud', { gain: 0.35 }); cue(st + bl, 'pop', { gain: 0.4 }); cue(st + sk, 'boing', { gain: 0.3 });
  }

  // ── 10b · LOOP "own bandage." → the frame-1 close-up: he stands at the window, the yawn opens = frame 1, + end card ──
  {
    const st = at('own', 9), HOOK_CAM = [540, 900], Z = 0;
    add({ id: 'S13', at: st, cam: HOOK_CAM, zoom: Z, note: 'LOOP + END CARD: the hook close-up on clock t - T_LAST (punch cancelled, zoom 0): heavy-lidded at the dark window, the yawn opens over the last second → last frame = frame 1; WHY SO SLEEPY? pops back in over the last 0.2 s (seam match, not an end question); end card: BODY FILES + FOLLOW (top left), NEXT + blister badge (top right)',
      draw(lt, d, t) {
        const tl = t - T_LAST;
        const k = (1 + 0.13 * (1 - eo(clamp(lt / 0.32)))) * (1 + Z * eio(clamp(lt / d)));
        ctx.save(); ctx.translate(HOOK_CAM[0], HOOK_CAM[1]); ctx.scale(1 / k, 1 / k); ctx.translate(-HOOK_CAM[0], -HOOK_CAM[1]);
        hookScene(tl, t);
        ctx.restore();
        scr(() => { K.clQPill(HOOK_Q, 540, QY, 80, Math.min(1, eo(seg(tl, -0.2, -0.02)))); endCard(t); });
      } });
    cue(st, 'whoosh'); cue(T_LAST - 0.9, 'slide', { dur: 0.6, gain: 0.2 });
  }

  S.sort((a, b) => a.at - b.at).forEach((s, i) => { s.id = 'S' + String(i + 1).padStart(2, '0'); });
  return { shots: S, cues: CUES, loop: true };
}
