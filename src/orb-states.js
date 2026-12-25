// SPDX-License-Identifier: GPL-3.0-only
// Extracted from Licy-0802/obsidian-prism, original Licy contribution.
// Compact 54-state catalog (all 53 Borealis gallery states + OP 'ready') for Obsidian Prism Power Suite.
// Zero dependencies, zero external URLs. All pulses <= 1.5Hz (WCAG 2.3.1 safe).
(function (root) {
  'use strict';
  const G = root || (typeof globalThis !== 'undefined' ? globalThis : null);
  if (!G) return;

  const TAU = Math.PI * 2, M = Math, S = M.sin, Co = M.cos, Ab = M.abs, Ex = M.exp, P = M.pow;
  const cl = (n, a, b) => (n < a ? a : n > b ? b : n), lr = (a, b, t) => a + (b - a) * t;
  const ss = (a, b, x) => { const t = cl((x - a) / (b - a || 1e-6), 0, 1); return t * t * (3 - 2 * t); };
  const wv = (t, hz) => 0.5 - 0.5 * Co(TAU * hz * t);
  const E = (o) => Object.assign({ w: 5.5, h: 9.6, round: 2.7, bend: 0, tl: 0, bl: 0, sl: 0, pi: 0 }, o || null);
  const Pr = (l, r) => ({ l: E(l), r: E(r ? Object.assign({}, l, r) : l) });
  const Po = (o) => {
    const e = o.e || Pr();
    return {
      x: o.x || 0, y: o.y || 0, rot: o.rot || 0, sx: o.sx ?? 1, sy: o.sy ?? 1, sc: o.sc ?? 1,
      mo: o.mo || 0, op: o.op ?? 1, tn: o.tn || 'w', yw: o.yw || 0, pt: o.pt || 0, rl: o.rl || 0,
      gp: o.gp ?? 0.34, l: e.l, r: e.r, bh: o.bh || 0, ov: o.ov || null,
      dt: o.dt || null, dp: o.dp || 0, pr: o.pr ?? null, gw: o.gw || 0, bu: o.bu || 0,
    };
  };
  const mo = (dt, dp) => Po({ mo: 1, op: 0, sc: 0.25, dt, dp });
  const hp = (c) => (c && typeof c.progress === 'number' && Number.isFinite(c.progress) ? cl(c.progress, 0, 1) : null);
  const SHOW_SEQ = ['idle', 'curious', 'happy', 'thinking', 'celebrate', 'proud'];

  // Format: [omega, zeta, allowBlink, allowGaze, sample(t, reduced, ctx)]
  const D = {
    // --- Lifecycle (17 + ready) ---
    idle: [14, 0.92, 1, 1, (t, r) => Po({ y: r ? 0 : S(t * 1.65) * 1.8, sc: r ? 1 : 1 + S(t * 1.65) * 0.015, yw: r ? 0 : S(t * 0.52) * 0.14, pt: r ? 0 : Co(t * 0.37) * 0.08, rl: r ? 0 : S(t * 0.45) * 0.04, e: Pr({ w: 5.6, h: 10.2, round: 2.8 }) })],
    ready: [18, 0.84, 1, 1, (t, r) => Po({ y: r ? -0.8 : -0.8 + S(t * 2.4) * 1.4, sc: r ? 1.03 : 1.03 + S(t * 2.4) * 0.02, tn: 'b', bh: 0.35, gw: 0.18, e: Pr({ w: 5.9, h: 10.8, round: 2.5, bend: 1.2 }) })],
    listening: [18, 0.82, 1, 1, (t, r) => { const p = r ? 0.4 : wv(t, 0.72); return Po({ y: r ? -1 : -1.4 - p * 1.8, sc: r ? 1.03 : 1.03 + p * 0.04, pt: 0.08 + (r ? 0 : S(t * 2.1) * 0.04), rl: r ? 0.05 : S(t * 1.3) * 0.08, yw: r ? 0 : S(t * 0.9) * 0.08, e: Pr({ w: 6.2, h: 11.4, round: 2.5 }), dt: 'halo', dp: r ? 0.3 : t, gw: 0.25 + p * 0.45 }); }],
    thinking: [13, 0.9, 0, 0, (t, r) => mo('dots', r ? 0.35 : t)],
    streaming: [20, 0.76, 1, 0, (t, r) => { const b = r ? 0.3 : Ab(S(t * 5.2)), sd = r ? 0 : S(t * 2.6); return Po({ y: r ? 0 : -b * 2.6, sx: 1 + (0.5 - b) * 0.055, sy: 1 - (0.5 - b) * 0.055, yw: r ? 0.05 : sd * 0.16, pt: r ? 0 : -0.05 + b * 0.09, rl: sd * 0.08, e: Pr({ w: 5.5, h: r ? 8.6 : 8.2 + S(t * 7.1) * 1.4, bend: 1.8, round: 2.6 }, { h: r ? 9.2 : 8.2 + S(t * 7.1 + 1.2) * 1.4 }), dt: 'str', dp: r ? 0.4 : t, gw: 0.18 + b * 0.16 }); }],
    searching: [14, 0.92, 0, 0, (t, r) => mo('radar', r ? 0.45 : t)],
    reading: [22, 0.88, 1, 0, (t, r) => { const c = r ? 0.35 : (t * 0.72) % 1, sc = c < 0.82 ? c / 0.82 : 1 - (c - 0.82) / 0.18, yw = lr(-0.34, 0.34, ss(0, 1, sc)); return Po({ y: r ? 0 : S(t * 2.4) * 1.1, yw, pt: lr(-0.14, 0.16, (r ? 1 : M.floor((t * 0.72) % 3)) / 2), rl: r ? 0 : yw * 0.12 - 0.04, gp: 0.32, e: Pr({ w: 5.1, h: 7.4, round: 2.5, tl: 0.2, bl: 0.08 }), dt: 'read', dp: r ? 0.35 : t }); }],
    working: [17, 0.86, 1, 0, (t, r) => { const bt = r ? 0 : S(t * 3.1); return Po({ y: bt * 1.8, rot: r ? -2 : -3 + S(t * 1.55) * 3, sx: 1 + Ab(bt) * 0.03, sy: 1 - Ab(bt) * 0.03, yw: r ? 0.06 : S(t * 1.2) * 0.18, pt: 0.06, e: Pr({ w: 5.4, h: 7.6, round: 2.4, tl: 0.22 }), dt: 'gear', dp: r ? 0.25 : t }); }],
    coding: [24, 0.78, 1, 0, (t, r) => { const tp = r ? 0 : M.max(0, S(t * 9.5) * S(t * 2.3 + 0.6)), gl = r ? 0.5 : S(t * 1.8); return Po({ y: tp * 2.2, sx: 1 + tp * 0.045, sy: 1 - tp * 0.045, yw: gl > 0.3 ? 0.24 : gl < -0.3 ? -0.22 : 0, pt: r ? 0.08 : S(t * 3.1) > 0.45 ? -0.18 : 0.14, rl: r ? 0 : S(t * 2.3) * 0.06, e: Pr({ w: 4.9, h: 7.8, round: 2.2, tl: 0.16, sl: 0.08 }, { sl: -0.08 }), dt: 'code', dp: r ? 0.3 : t }); }],
    running: [22, 0.72, 1, 0, (t, r) => { const st = r ? 0.2 : S(t * 7.8); return Po({ x: r ? 0 : S(t * 3.9) * 1.6, y: r ? -1 : -Ab(st) * 3.6, rot: 8 + (r ? 0 : st * 3), sx: 1.05 - Ab(st) * 0.04, sy: 0.96 + Ab(st) * 0.05, yw: 0.28, pt: 0.04, e: Pr({ w: 5.5, h: 8.4, round: 2.4, sl: 0.12 }, { sl: -0.12 }), dt: 'spd', dp: r ? 0.4 : t }); }],
    computing: [20, 0.92, 1, 0, (t, r) => { const tg = [[-0.22, -0.18], [0.22, -0.18], [0.22, 0.18], [-0.22, 0.18]][r ? 0 : M.floor(t * 2.2) % 4]; return Po({ y: r ? 0 : S(t * 2) * 1.0, yw: tg[0], pt: tg[1], gp: 0.36, e: Pr({ w: 4.5, h: 8.6, round: 3.1, tl: 0.08 }), dt: 'comp', dp: r ? 0.4 : t }); }],
    controlling: [18, 0.85, 1, 0, (t, r) => { const fx = r ? 0.25 : S(t * 1.45), fy = r ? -0.1 : S(t * 2.9) * 0.5; return Po({ x: fx * 2.4, y: fy * 2.2, rot: fx * 5, yw: fx * 0.34, pt: fy * 0.32, rl: fx * 0.1, e: Pr({ w: 5.8, h: 8.8, round: 2.3, tl: 0.12 }), dt: 'xhair', dp: r ? 0.35 : t }); }],
    waiting: [13, 0.92, 0, 0, (t, r) => mo('orb', r ? 0.5 : t * 1.15)],
    blocked: [20, 0.65, 0, 1, (t, r) => { const sh = r ? 0 : S(t * 6.5) * Ex(-((t % 3.2) * 1.8)); return Po({ x: sh * 4.5, rot: sh * 5, tn: 'm', yw: sh * 0.22, ov: 'x', e: Pr({ w: 3.4, h: 3.4, round: 2.0 }), dt: 'blk', dp: r ? 0.2 : t }); }],
    finished: [18, 0.62, 0, 0, (t, r) => { const u = r ? 0.35 : t % 2.4, hh = u < 0.7 ? S((u / 0.7) * M.PI) : 0; return Po({ y: -hh * 9.5, sx: 1 + (hh > 0.2 ? -0.06 : 0.04 * (u < 0.9 ? 1 : 0)), sy: 1 + (hh > 0.2 ? 0.08 : -0.03 * (u < 0.9 ? 1 : 0)), rot: r ? 3 : S(u * 4) * 5 * (1 - ss(0.9, 1.8, u)), tn: 'b', bh: 0.5, ov: 's', e: Pr({ w: 6.4, h: 4, bend: 6.2, round: 2.3 }), dt: 'sp', dp: u, bu: 1 }); }],
    failed: [22, 0.6, 0, 0, (t, r) => { const u = r ? 0.4 : t % 2.6, sh = u < 0.8 ? S(u * 22) * (1 - u / 0.8) : 0; return Po({ x: sh * 5.2, y: 2.4 * ss(0.3, 1, u), rot: sh * 6, tn: 'e', pt: 0.18 * ss(0.2, 0.9, u), e: Pr({ w: 5.8, h: 6.4, bend: -2.8, tl: 0.25, sl: -0.35, round: 2.4 }, { sl: 0.35 }), dt: 'fail', dp: u }); }],
    sleeping: [8, 1, 0, 0, (t, r) => { const b = r ? 0 : S(t * 1.15); return Po({ y: 2.5 + b * 2.1, sx: 1.03 + b * 0.035, sy: 0.96 - b * 0.035, rot: -5, tn: 'm', pt: 0.16, e: Pr({ w: 6.2, h: 1.15, bend: -2.2, round: 2 }), dt: 'zzz', dp: r ? 0.45 : t }); }],
    waking: [14, 0.78, 0, 0, (t, r) => { const u = r ? 0.55 : t % 2.4, op = ss(0.25, 1.05, u), st = S(cl(u / 1.1, 0, 1) * M.PI); return Po({ y: 2 - st * 4.5, sx: 1 - st * 0.08, sy: 1 + st * 0.11, rot: -4 * (1 - op), pt: lr(0.18, 0, op), e: Pr({ w: lr(6, 5.8, op), h: lr(1.2, 11.2, op), bend: lr(-2, 0.8, op), round: 2.6 }) }); }],

    // --- Reactions (17) ---
    happy: [16, 0.72, 0, 1, (t, r) => { const s = r ? 0.3 : S(t * 2.8); return Po({ y: r ? -1 : -Ab(s) * 3.2, rot: s * 6, sx: 1 + Ab(s) * 0.03, sy: 1 - Ab(s) * 0.02, bh: 0.65, tn: 'b', e: Pr({ w: 6.4, h: 4.1, bend: 6.2, round: 2.3 }) }); }],
    excited: [24, 0.56, 0, 1, (t, r) => { const h = r ? 0.5 : Ab(S(t * 5.8)); return Po({ y: -h * 7.5, sx: 1 + (0.5 - h) * 0.09, sy: 1 - (0.5 - h) * 0.09, rot: r ? 4 : S(t * 2.9) * 7, bh: 0.55, tn: 'b', ov: 's', e: Pr({ w: 6.4, h: 10.6, round: 2.3 }), dt: 'sp', dp: r ? 0.4 : t, bu: 1 }); }],
    laughing: [22, 0.6, 0, 0, (t, r) => { const c = r ? 0.4 : S(t * 10.5); return Po({ y: r ? 0 : -1.5 + c * 2.2, rot: r ? -5 : -6 + S(t * 2.6) * 5, sx: 1.04 + c * 0.04, sy: 0.95 - c * 0.04, pt: -0.16, bh: 0.8, e: Pr({ w: 6.8, h: 3.1, bend: 6.6, pi: 0.55, round: 2.1 }) }); }],
    proud: [14, 0.84, 0, 1, (t, r) => { const c = r ? 0.3 : S(t * 2); return Po({ y: -1.6 - c * 1.4, sc: 1.04 + c * 0.025, rot: r ? 6 : 5 + S(t * 1.1) * 3, pt: -0.2, yw: r ? 0.12 : S(t * 0.9) * 0.14, bh: 0.35, tn: 'b', e: Pr({ w: 6.1, h: 4.5, bend: 5, bl: 0.25, round: 2.4 }) }); }],
    curious: [18, 0.78, 1, 1, (t, r) => Po({ y: r ? -1 : -1 + S(t * 1.9) * 1.3, rot: 10 + (r ? 2.4 : S(t * 1.15) * 4), yw: 0.22 + (r ? 0 : S(t * 1.1) * 0.08), pt: -0.06, e: Pr({ w: 6.2, h: 11.4, round: 2.4 }, { w: 4.9, h: 7.4, round: 2.7 }) })],
    playful: [20, 0.68, 0, 1, (t, r) => { const w = r || S(t * 2.2) > -0.25, b = r ? 0 : S(t * 3.6); return Po({ x: r ? 0 : S(t * 1.8) * 2.4, y: -Ab(b) * 2.8, rot: -7 + (r ? 0 : S(t * 1.8) * 5), bh: 0.55, e: Pr({ w: 5.9, h: 10.2, round: 2.5 }, w ? { w: 6.4, h: 2.8, bend: 5.4, round: 2.2 } : null) }); }],
    shy: [14, 0.9, 1, 0, (t, r) => { const f = r ? 0 : S(t * 2.4); return Po({ y: 2.2, sc: 0.95, rot: -6 + f * 3, yw: -0.26 + f * 0.08, pt: 0.2, bh: 0.95, e: Pr({ w: 4.8, h: 6.8, round: 2.8, tl: 0.24, bend: 1.5 }) }); }],
    surprised: [28, 0.58, 0, 0, (t, r) => { const j = r ? 0.4 : Ex(-((t % 2.4) * 3.2)); return Po({ y: -4.2 - j * 4.5, sx: 0.94 - j * 0.05, sy: 1.07 + j * 0.06, pt: -0.08, gp: 0.36, e: Pr({ w: 6.2, h: 6.8, round: 1.8 }), dt: 'bang', dp: r ? 0.2 : t }); }],
    suspicious: [14, 0.92, 1, 1, (t, r) => { const sw = r ? 0.6 : S(t * 1.1); return Po({ y: 0.8, rot: -3, yw: sw * 0.34, pt: 0.02, e: Pr({ w: 6.4, h: 4.4, round: 2.8, tl: 0.45, bl: 0.25, sl: 0.08 }, { h: 5.4, tl: 0.35, bl: 0.15, sl: -0.14 }) }); }],
    angry: [24, 0.65, 0, 1, (t, r) => Po({ x: r ? 0 : S(t * 18) * 0.9, y: 1.2, sx: 1.04, sy: 0.96, tn: 'e', pt: 0.08, gw: 0.32, e: Pr({ w: 5.9, h: 6.8, round: 2.4, tl: 0.28, sl: 0.58 }, { sl: -0.58 }), dt: 'steam', dp: r ? 0.4 : t })],
    confused: [16, 0.8, 1, 1, (t, r) => Po({ rot: 11 + (r ? 0 : S(t * 1.4) * 3), yw: r ? 0.08 : S(t * 0.9) * 0.14, e: Pr({ w: 6.0, h: 9.8, round: 2.5, sl: -0.22 }, { w: 4.8, h: 5.8, tl: 0.2, sl: 0.28 }), dt: 'qmark', dp: r ? 0.35 : t })],
    sad: [10, 0.98, 0, 0, (t, r) => Po({ y: 3.6 + (r ? 0 : S(t * 1.25) * 1.4), sc: 0.94, pt: 0.22, tn: 'm', e: Pr({ w: 5.4, h: 7.2, round: 2.5, bend: -3.2, tl: 0.28, sl: -0.42 }, { sl: 0.42 }) })],
    drowsy: [8, 0.96, 0, 0, (t, r) => { const n = r ? 0.4 : P(wv(t, 0.32), 2); return Po({ y: 2 + n * 3, rot: -3 - n * 6, pt: 0.08 + n * 0.22, tn: 'm', e: Pr({ w: 5.8, h: lr(6, 2.2, n), tl: lr(0.45, 0.78, n), round: 2.4 }) }); }],
    bored: [10, 0.95, 1, 1, (t, r) => Po({ y: 1.8 + (r ? 0 : S(t * 1.1) * 1.1), sx: 1.03, sy: 0.97, yw: (r ? 0.4 : S(t * 0.68)) * 0.32, pt: 0.08, e: Pr({ w: 5.9, h: 5.2, round: 2.7, tl: 0.42 }) })],
    scared: [28, 0.65, 0, 0, (t, r) => Po({ x: r ? 0 : S(t * 24) * 1.1, y: 3, sc: 0.9, pt: -0.05, gp: 0.3, e: Pr({ w: 4.9, h: 8.6, round: 2, sl: -0.25 }, { sl: 0.25 }) })],
    celebrate: [20, 0.56, 0, 1, (t, r) => { const h = r ? 0.45 : Ab(S(t * 4.4)), sw = r ? 0.3 : S(t * 2.2); return Po({ x: sw * 3, y: -h * 8.5, rot: sw * 11, sx: 1 + (0.45 - h) * 0.08, sy: 1 - (0.45 - h) * 0.08, tn: 'b', bh: 0.72, ov: 's', e: Pr({ w: 6.5, h: 4.4, bend: 6.8, round: 2.3 }), dt: 'confetti', dp: r ? 0.5 : t, gw: 0.28 + h * 0.2, bu: 1 }); }],
    approving: [18, 0.78, 0, 1, (t, r) => { const u = r ? 0.35 : t % 2.1, n = u < 1.1 ? S(u * M.PI * 3.6) * (1 - u / 1.1) : 0; return Po({ y: n * 3.5, pt: n * 0.24, bh: 0.35, e: Pr({ w: 5.8, h: 6.2, bend: 4, round: 2.5 }), dt: 'ok', dp: u }); }],

    // --- Morphs & Decor (13) ---
    orbit: [14, 0.92, 0, 0, (t, r) => mo('orb', r ? 0.5 : t * 1.15)],
    radar: [14, 0.92, 0, 0, (t, r) => mo('radar', r ? 0.45 : t * 1.1)],
    progress: [16, 0.9, 1, 0, (t, r, c) => { const ep = hp(c), p = ep != null ? ep : r ? 0.65 : (t * 0.24) % 1; return Po({ sc: 0.84, yw: r ? 0 : S(t * 0.8) * 0.1, e: Pr({ w: 5.4, h: 8.4, round: 2.6 }), dt: 'ring', pr: p, dp: r ? 0.4 : t }); }],
    spawning: [18, 0.62, 1, 0, (t, r) => { const u = r ? 0.85 : t % 2.2, g = ss(0, 0.7, u), os = u < 0.95 ? S(cl(u / 0.95, 0, 1) * M.PI) * 0.14 : 0; return Po({ sc: 0.25 + g * 0.75 + os, op: cl(0.2 + g * 0.8, 0, 1), e: Pr({ w: 5.5 * g + 1.2, h: 9.8 * g + 0.5, round: 2.5 }), dt: 'spawn', dp: u }); }],
    loading: [16, 0.9, 1, 0, (t, r, c) => Po({ sc: 0.82, y: r ? 0 : S(t * 2) * 1.0, e: Pr({ w: 5.1, h: 7.4, round: 2.6 }), dt: 'ring', pr: hp(c), dp: r ? 0.3 : t })],
    dictating: [18, 0.85, 0, 0, (t, r) => mo('wave', r ? 0.45 : t)],
    sending: [24, 0.65, 0, 0, (t, r) => { const u = r ? 0.45 : t % 1.9; let y = 0, sx = 1, sy = 1; if (u < 0.28) { const k = u / 0.28; y = k * 5; sx = 1 + k * 0.1; sy = 1 - k * 0.1; } else if (u < 0.9) { const k = S(((u - 0.28) / 0.62) * M.PI); y = lr(5, -13, k); sx = 1 - k * 0.08; sy = 1 + k * 0.1; } return Po({ y, sx, sy, pt: u > 0.25 && u < 0.9 ? -0.35 : 0, e: Pr({ w: 5.4, h: 7.4, bend: 2.2, round: 2.5 }), dt: 'up', dp: u }); }],
    receiving: [20, 0.62, 1, 0, (t, r) => { const u = r ? 0.5 : t % 2, dr = ss(0, 0.45, u), sq = u > 0.4 && u < 0.95 ? S(((u - 0.4) / 0.55) * M.PI) : 0; return Po({ y: lr(-10, 0, dr) + sq * 3.5, sx: 1 + sq * 0.1, sy: 1 - sq * 0.1, pt: lr(-0.22, 0.05, dr), e: Pr({ w: 5.8, h: 9.2, bend: 1.2, round: 2.6 }), dt: 'dn', dp: u }); }],
    uploading: [16, 0.88, 1, 0, (t, r) => Po({ sc: 0.84, y: -1.5 + (r ? 0.2 : S(t * 2.4)) * 2.2, pt: -0.18, e: Pr({ w: 5.2, h: 8, bend: 1.8, round: 2.6 }), dt: 'up2', dp: r ? 0.35 : t })],
    writing: [20, 0.84, 1, 0, (t, r) => { const s = r ? 0 : S(t * 6); return Po({ x: r ? 0 : S(t * 1.4) * 3 + s * 0.8, y: r ? 0 : Co(t * 6) * 1.2, rot: r ? -4 : -6 + s * 4, yw: r ? 0.1 : S(t * 1.4) * 0.26, pt: 0.14, e: Pr({ w: 5.1, h: 7.4, round: 2.4, tl: 0.16 }), dt: 'write', dp: r ? 0.45 : t }); }],
    alerting: [22, 0.72, 0, 0, (t, r) => { const p = r ? 0.5 : wv(t, 0.9); return Po({ y: r ? -1 : -p * 2.5, sc: 0.94 + p * 0.05, tn: 'e', gw: 0.22 + p * 0.4, e: Pr({ w: 5.6, h: 10.6, round: 2.1 }), dt: 'alert', dp: r ? 0.35 : t }); }],
    bouncing: [24, 0.62, 1, 0, (t, r) => { const ph = r ? 0.3 : (t * 1.45) % 1, ar = 4 * ph * (1 - ph), im = ph < 0.14 ? 1 - ph / 0.14 : ph > 0.86 ? (ph - 0.86) / 0.14 : 0; return Po({ y: 6 - ar * 18, sx: 1 + im * 0.16 - ar * 0.08, sy: 1 - im * 0.15 + ar * 0.09, rot: r ? 0 : S(t * 2.9) * 4, e: Pr({ w: 5.7, h: lr(8.8, 5.2, im), bend: im * 2.4, round: 2.5 }), dt: 'dust', dp: ph }); }],
    'powering-down': [10, 0.96, 0, 0, (t, r) => { const u = r ? 0.55 : t % 2.6, dm = ss(0.2, 1.5, u); return Po({ y: dm * 4.5, sc: lr(1, 0.52, dm), op: lr(1, 0.38, dm), tn: 'm', e: Pr({ w: lr(5.6, 5, dm), h: lr(9.2, 0.9, dm), round: 2.2 }), dt: 'dim', dp: dm }); }],

    // --- Product (3) ---
    humming: [12, 0.9, 0, 1, (t, r) => { const sw = r ? 0.4 : S(t * 2.1); return Po({ x: sw * 2.6, y: -Ab(sw) * 2, rot: sw * 8, bh: 0.48, e: Pr({ w: 6.2, h: 2.8, bend: 4.8, round: 2.2 }), dt: 'notes', dp: r ? 0.45 : t }); }],
    notifying: [22, 0.64, 1, 1, (t, r) => { const cy = r ? 0.3 : (t * 0.62) % 1, po = cy < 0.32 ? S((cy / 0.32) * M.PI) : 0; return Po({ y: -po * 5, sc: 0.96 + po * 0.08, yw: 0.14, pt: -0.06, e: Pr({ w: 5.9, h: 10.6, round: 2.4 }), dt: 'rip', dp: cy }); }],
    dragging: [14, 0.68, 1, 1, (t, r) => { const sw = r ? 0.5 : S(t * 2.6); return Po({ x: sw * 4.5, y: -3.5 + (r ? 0 : Co(t * 5.2) * 1.4), rot: -sw * 14, sx: 0.96, sy: 1.04, yw: sw * 0.24, pt: -0.1, e: Pr({ w: 5.7, h: 10.2, round: 2.3 }) }); }],

    // --- Brand · OP Original (3) ---
    logo: [12, 0.9, 0, 0, (t, r) => Po({ y: r ? 0 : S(t * 1.4) * 1.8, sc: 0.96 + (r ? 0 : S(t * 1.4) * 0.02), tn: 'b', op: 0.96, gw: 0.22 + (r ? 0.1 : wv(t, 0.45) * 0.2), e: Pr({ w: 2.2, h: 2.2, round: 2 }), dt: 'prism', dp: r ? 0.4 : t })],
    showcase: [14, 0.78, 0, 1, (t, r, c) => { const sd = 2, id = r ? 1 : M.floor(t / sd) % SHOW_SEQ.length; return D[SHOW_SEQ[id]][4](r ? 0.5 : t % sd, r, c); }],
    turntable: [24, 0.95, 0, 0, (t, r) => Po({ y: r ? 0 : S(t * 1.7) * 1.6, yw: r ? 0.72 : (t * 1.35) % TAU, pt: r ? -0.06 : S(t * 0.9) * 0.14, rl: r ? 0 : S(t * 0.7) * 0.05, e: Pr({ w: 5.8, h: 10.6, round: 2.6 }) })],
  };

  const STATES = Object.freeze(Object.keys(D));
  const api = { D, STATES };
  G.__agPrismPowerSuiteOrbStates = api;
  if (typeof module === 'object' && module.exports) module.exports = api;
})(typeof globalThis !== 'undefined' ? globalThis : typeof window !== 'undefined' ? window : null);
