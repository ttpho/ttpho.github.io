// Giả thuyết Riemann · Riemann Pips (~55 s). window.render(t) draws the whole film by its own seconds.
// Every number on screen is computed here: μ(n) by sieve, M(n) = Σ μ(k) up to 10 000, and the ordinates of the first ten zeros of ζ (FACTS.md).
// Camera: S1 board-wide crane over the 10×10 grid → S2 low close-ups sliding 6 → 7 → 4 along the front row (the rule)
//      → S3 crane to overhead, the rule paints everyone → S4 the Pips walk into M(n), tracking → pull back, the ±√n corridor is printed
//      → S5 time-lapse to 10 000 from high above → S6 the strip; ten zeros pop up on Re(s) = ½, tracked low → pull back, hold.
import * as THREE from 'three';
import { makeStage, makeBoard, makeFloor, decal, W, H } from './stage.js';
import { Crowd, makeMats } from './blob.js';
import { PALETTE } from './palette.js';

export const DUR = 55;
export const CUE = {
  title: .3, titleOut: 4.4, cu0: 4.6, cu1: 6.4, act6: 10.75, slide7: 11.9, act7: 15.15, slide4: 16.1, act4: 19.3,
  crane0: 20.6, crane1: 22.3, wave0: 21.0, wave1: 23.0, walk0: 23.3, track0: 23.6, track1: 28.4, wide0: 28.4, wide1: 30.0, corridor: 29.4,
  lapse0: 33.3, lapse1: 34.8, roll0: 34.2, roll1: 37.6, strip0: 39.8, strip1: 40.5, z0: 41.0, zstep: .42, end0: 45.4, end1: 47.6, still: 49.0, endLine: 49.8,
};
export const VO = [
  { id: 'v01', t: .5 }, { id: 'v02', t: 4.5 }, { id: 'v03', t: 7.4 }, { id: 'v04', t: 12.3 }, { id: 'v05', t: 16.4 },
  { id: 'v06', t: 23.4 }, { id: 'v07', t: 30.2 }, { id: 'v08', t: 33.6 }, { id: 'v09', t: 40.6 }, { id: 'v10', t: 45.6 }, { id: 'v11', t: 48.6 },
];
// the first ten non-trivial zeros of ζ: ½ + i·γ (Odlyzko's tables / LMFDB)
export const ZEROS = [14.134725, 21.022040, 25.010858, 30.424876, 32.935062, 37.586178, 40.918719, 43.327073, 48.005151, 49.773832];

const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
const seg = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
const ss = u => u * u * (3 - 2 * u);
const eio = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
const eo = u => 1 - Math.pow(1 - u, 3);
const backOut = (u, k = 1.9) => 1 + (k + 1) * Math.pow(u - 1, 3) + k * Math.pow(u - 1, 2);
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
const angLerp = (a, b, u) => { let d = b - a; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return a + d * u; };
const L = (a, b, u) => a + (b - a) * u;
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const sph = (az, el) => V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el));
const fmtVI = x => String(x).replace('-', '−').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

// ———————— the mathematics: μ(n) by sieve, M(n) running sum ————————
const NMAX = 10000;
const MU = new Int8Array(NMAX + 1).fill(1), MS = new Int32Array(NMAX + 1);
{ const comp = new Uint8Array(NMAX + 1);
  for (let p = 2; p <= NMAX; p++) if (!comp[p]) { for (let k = 2 * p; k <= NMAX; k += p) comp[k] = 1; for (let k = p; k <= NMAX; k += p) MU[k] = -MU[k]; for (let k = p * p; k <= NMAX; k += p * p) MU[k] = 0; }
  MU[0] = 0; for (let n = 1; n <= NMAX; n++) MS[n] = MS[n - 1] + MU[n]; }
export const FACTS = { M100: MS[100], M10000: MS[NMAX], mu6: MU[6], mu7: MU[7], mu4: MU[4] };

export async function build(QS) {
  const durs = await (await fetch('voice/dur.json')).json();
  const N = 100, SC = .5, RB = .52, GS = 1.25, DX = .52, DZ = .9;
  const gx = n => ((n - 1) % 10 - 4.5) * GS, gz = n => (4.5 - Math.floor((n - 1) / 10)) * GS;     // row 1–10 at the front (+z)
  const cx = n => (n - 50.5) * DX, cz = M => -M * DZ;                                              // the chart: M up = −z (away from camera)
  const ZX = g => -26 + g, ZZ = re => (.5 - re) * 4.8;                                             // the strip: Im along x, Re across

  // ———————— stage ————————
  const S = makeStage({ fov: 30, fog: [30, 90], bg: PALETTE.haze });
  const { scene, camera, post, g } = S;
  makeBoard(scene, { w: 62, d: 28, thick: .5, radius: .5, minor: 1, major: 5 });
  makeFloor(scene, PALETTE.floor, -.5);
  const mats = makeMats('C');
  const crowd = new Crowd(scene, mats, 160);
  S.setSun([-.5, .9, .45], V(0, 0, 0), 33);
  const C = h => new THREE.Color(h);
  const COL = { blank: C(PALETTE.fluff), 1: C(PALETTE.team.cobalt), [-1]: C(PALETTE.team.violet), 0: C(PALETTE.spent), zero: C(PALETTE.team.cobalt) };

  // ———————— printed matter ————————
  const ink = PALETTE.ink;
  const fontU = (g2, w, size, fam = 'Inter') => { g2.font = `${w} ${size}px ${fam}`; };
  // numbers printed in front of each Pip of the grid
  const numDecal = decal(scene, { w: 13, h: 13.2, x: 0, z: .55, px: 90, draw: (q, w, h) => {
    q.fillStyle = ink; q.textAlign = 'center'; fontU(q, 600, .34);
    for (let n = 1; n <= N; n++) { const x = gx(n) + w / 2, z = gz(n) + .5 - .55 + h / 2; q.globalAlpha = .72; q.fillText(String(n), x, z + .12); }
  } });
  // axes of the walk: n along x (z = 0), M across
  const AX = { w: 56, h: 22, x: 0, z: 0 };
  const toC = (x, z, d = AX) => [x - d.x + d.w / 2, z - d.z + d.h / 2];
  const axisDecal = decal(scene, { ...AX, px: 60, draw: q => {
    q.strokeStyle = ink; q.fillStyle = ink; q.lineWidth = .05; q.globalAlpha = .8;
    let [a0, b0] = toC(cx(0), 0), [a1] = toC(cx(100) + .6, 0); q.beginPath(); q.moveTo(a0, b0); q.lineTo(a1, b0); q.stroke();
    const [va, vt] = toC(cx(0), -10.2), [, vb] = toC(cx(0), 10.2); q.beginPath(); q.moveTo(va, vt); q.lineTo(va, vb); q.stroke();
    q.globalAlpha = .6; q.textAlign = 'right'; fontU(q, 600, .55);
    for (const m of [-8, -4, 4, 8]) { const [x, z] = toC(cx(0), cz(m)); q.fillRect(x - .2, z - .02, .4, .04); q.fillText(m > 0 ? '+' + m : '−' + -m, x - .35, z + .2); }
    q.textAlign = 'left'; fontU(q, 600, .62); { const [x, z] = toC(cx(0) + .3, -9.9); q.fillText('M(n)', x, z); }
  } });
  const tickDecal = scale => decal(scene, { ...AX, px: 60, y: .003, draw: q => {
    q.fillStyle = ink; q.globalAlpha = .62; q.textAlign = 'center'; fontU(q, 600, .55);
    for (let k = 1; k <= 10; k++) { const [x, z] = toC(cx(k * 10), 0); q.fillRect(x - .02, z - .2, .04, .4); q.fillText(fmtVI(k * 10 * scale), x, z + .9); }
    q.textAlign = 'left'; const [x, z] = toC(cx(100) + .9, 0); fontU(q, 600, .62); q.fillText('n', x, z + .2);
  } });
  const tick100 = tickDecal(1), tick10k = tickDecal(100);
  // the corridor ±√n (the same parabola at both scales: x = DX·n, z = DZ·√n; for 10 000 both shrink by 100 and 10)
  const corrDecal = decal(scene, { ...AX, px: 60, y: .0015, draw: q => {
    q.beginPath(); for (let n = 0; n <= 100; n += .5) { const [x, z] = toC(cx(n), -DZ * Math.sqrt(n)); n ? q.lineTo(x, z) : q.moveTo(x, z); }
    for (let n = 100; n >= 0; n -= .5) { const [x, z] = toC(cx(n), DZ * Math.sqrt(n)); q.lineTo(x, z); }
    q.closePath(); q.fillStyle = PALETTE.mint; q.globalAlpha = .13; q.fill();
    q.globalAlpha = .95; q.strokeStyle = PALETTE.mint; q.lineWidth = .12; q.lineCap = 'round';
    for (const s of [-1, 1]) { q.beginPath(); for (let n = 0; n <= 100; n += .5) { const [x, z] = toC(cx(n), s * DZ * Math.sqrt(n)); n ? q.lineTo(x, z) : q.moveTo(x, z); } q.stroke(); }
    q.fillStyle = ink; q.globalAlpha = .85; fontU(q, 700, .8);
    { const [x, z] = toC(cx(100) + .7, -DZ * 10); q.fillText('+√n', x, z + .3); } { const [x, z] = toC(cx(100) + .7, DZ * 10); q.fillText('−√n', x, z + .3); }
  } });
  // the walk to 10 000, printed progressively (x = DX·n/100, z = −M·DZ/10)
  const lapseCanvas = document.createElement('canvas'), LPX = 50; lapseCanvas.width = AX.w * LPX; lapseCanvas.height = AX.h * LPX;
  const lapseTex = new THREE.CanvasTexture(lapseCanvas); lapseTex.colorSpace = THREE.SRGBColorSpace; lapseTex.anisotropy = 16;
  const lapseMesh = new THREE.Mesh(new THREE.PlaneGeometry(AX.w, AX.h), new THREE.MeshStandardMaterial({ map: lapseTex, transparent: true, roughness: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }));
  lapseMesh.rotation.x = -Math.PI / 2; lapseMesh.position.set(AX.x, .004, AX.z); lapseMesh.receiveShadow = true; lapseMesh.renderOrder = 1; scene.add(lapseMesh);
  let lapseN = -1;
  function drawLapse(nn) {
    nn = Math.round(nn); if (nn === lapseN) return; lapseN = nn;
    const q = lapseCanvas.getContext('2d'); q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, lapseCanvas.width, lapseCanvas.height); q.scale(LPX, LPX);
    q.strokeStyle = PALETTE.team.cobalt; q.lineWidth = .09; q.lineJoin = 'round'; q.beginPath();
    for (let n = 0; n <= nn; n++) { const [x, z] = toC(cx(n / 100 + .5 - .5) - cx(0) + cx(0), -MS[n] * DZ / 10); n ? q.lineTo(x, z) : q.moveTo(x, z); }
    q.stroke();
    lapseTex.needsUpdate = true;
  }
  // the critical strip: Im(s) along x, Re(s) = 0 and 1 printed, Re(s) = ½ in mint
  const stripDecal = decal(scene, { ...AX, px: 60, y: .0025, draw: q => {
    const [x0, zt] = toC(ZX(0), ZZ(1)), [x1, zb] = toC(ZX(52), ZZ(0));
    q.fillStyle = PALETTE.team.cobalt; q.globalAlpha = .07; q.fillRect(x0, zt, x1 - x0, zb - zt);
    q.strokeStyle = ink; q.globalAlpha = .7; q.lineWidth = .05; for (const z of [zt, zb]) { q.beginPath(); q.moveTo(x0, z); q.lineTo(x1, z); q.stroke(); }
    const [, zh] = toC(0, ZZ(.5)); q.strokeStyle = PALETTE.mint; q.globalAlpha = 1; q.lineWidth = .16; q.lineCap = 'round'; q.beginPath(); q.moveTo(x0, zh); q.lineTo(x1, zh); q.stroke();
    q.fillStyle = ink; q.globalAlpha = .65; q.textAlign = 'center'; fontU(q, 600, .55);
    for (let k = 1; k <= 5; k++) { const [x] = toC(ZX(k * 10), 0); q.fillRect(x - .02, zb, .04, .35); q.fillText(String(k * 10), x, zb + 1.0); }
    q.textAlign = 'right'; fontU(q, 700, .62); q.globalAlpha = .8;
    q.fillText('Re(s) = 1', x0 - .4, zt + .22); q.fillText('Re(s) = 0', x0 - .4, zb + .22);
    q.textAlign = 'left'; const [xe] = toC(ZX(52) + .5, 0); q.fillText('Im(s)', xe, zb + .22);
  } });
  const halfDecal = decal(scene, { w: 5, h: 1.4, x: ZX(0) - 3.0, z: ZZ(.5), px: 120, y: .003, draw: (q, w, h) => {
    q.fillStyle = ink; q.textAlign = 'right'; fontU(q, 800, .9, 'Nunito'); q.fillText('Re(s) = ½', w - .2, h / 2 + .32);
  } });
  const zeroLabels = ZEROS.map((z, k) => decal(scene, { w: 2.4, h: .8, x: ZX(z), z: ZZ(.5) + (k % 2 ? -1.05 : 1.05), px: 120, y: .003, draw: (q, w, h) => {
    q.fillStyle = ink; q.textAlign = 'center'; fontU(q, 600, .5); q.globalAlpha = .82; q.fillText(z.toFixed(2).replace('.', ','), w / 2, h / 2 + .18);
  } }));
  const allDecals = [numDecal, axisDecal, tick100, tick10k, corrDecal, lapseMesh, stripDecal, halfDecal, ...zeroLabels];
  const setOp = (m, a) => { m.visible = a > .002; m.material.opacity = a; };
  // rings printed on the board: mint for a zero arriving, warm grey where a Pip went
  const ringGeo = new THREE.RingGeometry(.82, 1, 48); ringGeo.rotateX(-Math.PI / 2);
  const mkRing = col => { const m = new THREE.Mesh(ringGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -5 })); m.position.y = .006; m.visible = false; scene.add(m); return m; };
  const ringsZ = ZEROS.map(() => mkRing(PALETTE.mint)), ringsG = Array.from({ length: N }, () => mkRing(PALETTE.spent));
  function ringAt(m, x, z, t0, t, r0 = .25, r1 = .9) {
    const u = seg(t, t0, t0 + .7); m.visible = u > 0 && u < 1; if (!m.visible) return;
    const r = L(r0, r1, eo(u)); m.position.x = x; m.position.z = z; m.scale.set(r, 1, r); m.material.opacity = .9 * (1 - u);
  }

  // ———————— the cast: 100 integers ————————
  const HERO = { 6: CUE.act6, 7: CUE.act7, 4: CUE.act4 };
  const others = []; for (let n = 1; n <= N; n++) if (!HERO[n]) others.push(n);
  const pips = [];
  for (let n = 1; n <= N; n++) {
    const mu = MU[n];
    const paintT = HERO[n] ?? CUE.wave0 + others.indexOf(n) / (others.length - 1) * (CUE.wave1 - CUE.wave0);
    const sx = gx(n), sz = gz(n) - .5 * mu;                    // after the rule: +1 one step back (up the chart), −1 one step forward
    const ex = cx(n), ez = cz(MS[n]);
    const ws = CUE.walk0 + (n - 1) * .035, dist = Math.hypot(ex - sx, ez - sz), wd = clamp(dist / 7.5, 1.0, 2.6);
    const shrinkT = CUE.lapse0 + (N - n) / (N - 1) * .9;     // the last integers go first, back towards 1
    const tl = [[-1, 'neutral']];
    if (HERO[n]) tl.push([paintT - 2.4, 'keen']);
    tl.push([paintT + .02, mu === 1 ? 'happy' : mu === -1 ? 'surprised' : 'sleepy']);
    if (mu === -1) tl.push([paintT + 1.1, 'neutral']);
    if (mu !== 0) tl.push([ws - .3, 'determined']); else tl.push([ws - .3, 'sad']);
    tl.push([ws + wd + .1, mu === 1 ? 'happy' : 'neutral']);
    tl.push([shrinkT - .25, 'surprised']);
    pips.push({ n, mu, paintT, sx, sz, ex, ez, ws, wd, dist, stride: .3, shrinkT, tl, size: SC * (.97 + hash(n + 9) * .06), tilt: (hash(n + 5) - .5) * .08, ph: hash(n + 21) });
  }
  const exprAt = (tl, t) => {
    let k = 0; while (k + 1 < tl.length && tl[k + 1][0] <= t) k++;
    let fk = 1; for (let j = 1; j < tl.length; j++) { const d = Math.abs(t - tl[j][0]); if (d < .075) fk = Math.min(fk, d / .075); }
    return { e: tl[k][1], fk };
  };
  // where a Pip is at t, its yaw, how much it is moving, how far it has walked
  function pipState(p, t) {
    const stepU = seg(t, p.paintT + .05, p.paintT + .4);
    let x = p.sx, z = L(gz(p.n), p.sz, ss(stepU)), hop = p.mu ? Math.sin(Math.PI * stepU) * .12 * SC : 0, yaw = 0, mov = 0, d = 0;
    if (t >= p.ws) {
      const u = seg(t, p.ws, p.ws + p.wd), e = eio(u);
      x = L(p.sx, p.ex, e); z = L(p.sz, p.ez, e); d = p.dist * e;
      mov = ss(seg(u, 0, .12)) * (1 - ss(seg(u, .85, 1)));
      const dir = Math.atan2(p.ex - p.sx, p.ez - p.sz);
      yaw = angLerp(angLerp(0, dir, ss(seg(t, p.ws - .25, p.ws + .1))), 0, ss(seg(t, p.ws + p.wd - .05, p.ws + p.wd + .45)));
    } else yaw = angLerp(0, Math.atan2(p.ex - p.sx, p.ez - p.sz), ss(seg(t, p.ws - .25, p.ws)));
    return { x, z, hop, yaw, mov, d };
  }
  // the ten zeros
  const zeros = ZEROS.map((h, k) => ({ k, h, x: ZX(h), z: ZZ(.5), t0: CUE.z0 + k * CUE.zstep, size: SC * 1.12, ph: hash(k + 70),
    tl: [[-1, 'surprised'], [CUE.z0 + k * CUE.zstep + .5, 'happy'], [CUE.end1 + .3 + k * .05, 'neutral']] }));

  // ———————— camera: set-ups {look, dir, dist, fov, shift, aper}, joined by spherical interpolation ————————
  const camForm = (look, dir, dist, fov, shift = 0, aper = 20) => ({ look, dir: dir.clone().normalize(), dist, fov, shift, aper });
  const blend = (a, b, u, uL = u) => {
    const q = new THREE.Quaternion().setFromUnitVectors(a.dir, b.dir), dir = a.dir.clone().applyQuaternion(new THREE.Quaternion().slerp(q, u));
    return { look: a.look.clone().lerp(b.look, uL), dir, dist: Math.exp(L(Math.log(a.dist), Math.log(b.dist), u)), fov: L(a.fov, b.fov, u), shift: L(a.shift, b.shift, u), aper: L(a.aper, b.aper, u) };
  };
  const camS1 = t => { const u = ss(seg(t, 0, CUE.cu0 + 1)); return camForm(V(.3, 0, 1.0), sph(.28 - .14 * u, L(1.0, .8, u)), L(31, 25, u), 30, 290, 8); };
  const pipLook = (n, t) => { const p = pips[n - 1], s = pipState(p, t); return V(s.x, .2, s.z); };
  // low close-ups along the front row: 6, then a slide to 7, then to 4 (focus pulls hand the story over)
  const cuAt = (n, t) => camForm(pipLook(n, t), sph(.16 + .05 * Math.sin(t * .3), .3), 2.7, 28, 120, 58);
  function camCU(t) {
    const a6 = cuAt(6, t), a7 = cuAt(7, t), a4 = cuAt(4, t);
    if (t < CUE.slide7) return a6;
    if (t < CUE.slide4) { const u = eio(seg(t, CUE.slide7, CUE.slide7 + 1.0)); return blend(a6, a7, u); }
    const u = eio(seg(t, CUE.slide4, CUE.slide4 + 1.2)); return blend(a7, a4, u);
  }
  const TOP = t => camForm(V(-1.2, 0, .3), sph(.05 * Math.sin(t * .2), 1.4), 28, 32, 30, 6);
  const TRACK = t => camForm(V(L(-15, 15, ss(seg(t, CUE.track0, CUE.track1))), 0, .6), sph(-.42, .62), 17, 30, 60, 16);
  const WIDE = t => camForm(V(0, 0, .2), sph(.04 * Math.sin(t * .25), .98), 60, 30, 150, 4);
  const LAPSE = t => camForm(V(0, 0, -.6), sph(.05 * Math.sin(t * .25) + .03, L(1.12, 1.2, seg(t, CUE.lapse1, CUE.strip0))), 61, 30, 150, 4);
  const zLookX = t => { const k = clamp(Math.floor((t - CUE.z0) / CUE.zstep), 0, 9), a = ZX(ZEROS[k]), b = ZX(ZEROS[Math.min(9, k + 1)]), t0 = CUE.z0 + k * CUE.zstep; return t < CUE.z0 ? a : L(a, b, ss(seg(t, t0, t0 + CUE.zstep))); };
  const ZTRACK = t => camForm(V(zLookX(t) - 2.2, .2, ZZ(.5) - .3), sph(-.18, .42), 14, 30, 40, 22);
  const END = camForm(V(1.5, 0, 0), sph(-.22, .62), 50, 30, 170, 4);
  function cam(t) {
    if (t < CUE.cu0) return camS1(t);
    if (t < CUE.cu1) { const u = eio(seg(t, CUE.cu0, CUE.cu1)); return blend(camS1(t), camCU(t), u, ss(seg(t, CUE.cu0, CUE.cu1 - .3))); }
    if (t < CUE.crane0) return camCU(t);
    if (t < CUE.walk0) { const u = eio(seg(t, CUE.crane0, CUE.crane1)); return blend(camCU(t), TOP(t), u); }
    if (t < CUE.track0 + 1.2) { const u = eio(seg(t, CUE.walk0 - .2, CUE.track0 + 1.2)); return blend(TOP(t), TRACK(t), u); }
    if (t < CUE.wide0) return TRACK(t);
    if (t < CUE.lapse0) { const u = eio(seg(t, CUE.wide0, CUE.wide1)); return blend(TRACK(t), WIDE(t), u); }
    if (t < CUE.strip0) { const u = eio(seg(t, CUE.lapse0, CUE.lapse1)); return blend(WIDE(t), LAPSE(t), u); }
    if (t < CUE.end0) { const u = eio(seg(t, CUE.strip0, CUE.z0 + .2)); return blend(LAPSE(t), ZTRACK(t), u); }
    const u = eio(seg(t, CUE.end0, CUE.end1)); return blend(ZTRACK(Math.min(t, CUE.end0)), END, u);
  }
  function applyCam(c) {
    camera.position.copy(c.look).addScaledVector(c.dir, c.dist); camera.fov = c.fov; camera.far = 260;
    camera.setViewOffset(W, H, 0, -c.shift, W, H); camera.updateProjectionMatrix(); camera.lookAt(c.look); camera.updateMatrixWorld();
  }
  const project = (x, y, z) => { const v = V(x, y, z).project(camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z]; };

  // ———————— sound events (computed from the same motion the picture draws) ————————
  const EV = [];
  const evAt = (t, type, x, z, extra = {}) => { applyCam(cam(t)); const [sx, , vz] = project(x, .2, z), d = camera.position.distanceTo(V(x, .2, z)), on = sx > -100 && sx < W + 100 && vz < 1;
    EV.push({ t: +t.toFixed(3), type, pan: +clamp(sx / W * 2 - 1, -1, 1).toFixed(3), g: +(on ? clamp(3.0 / d, .05, 1) : .03).toFixed(3), ...extra }); };
  for (const p of pips) {
    evAt(p.paintT + .05, 'paint', p.sx, p.sz, { mu: p.mu, n: p.n, hero: !!HERO[p.n] });
    const nSteps = Math.floor(p.dist / p.stride);
    for (let k = 1; k <= nSteps; k++) { const target = k * p.stride / p.dist; let lo = 0, hi = 1; for (let i = 0; i < 30; i++) { const m = (lo + hi) / 2; if (eio(m) < target) lo = m; else hi = m; }
      if (k % 2 === 0 || p.n % 3 === 0) { const t = p.ws + lo * p.wd, s = pipState(p, t); evAt(t, 'step', s.x, s.z, { n: p.n }); } }
    evAt(p.ws + p.wd, 'land', p.ex, p.ez, { M: MS[p.n], n: p.n });
    evAt(p.shrinkT + .25, 'poof', p.ex, p.ez, { n: p.n });
  }
  for (const z of zeros) evAt(z.t0, 'zero', z.x, z.z, { k: z.k, h: z.h });
  for (let i = 0; i <= 24; i++) { const u = i / 24; EV.push({ t: +L(CUE.roll0, CUE.roll1, u).toFixed(3), type: 'tick', u: +u.toFixed(3) }); }
  for (const [k, v] of Object.entries(CUE)) EV.push({ t: v, type: 'cue', name: k });
  VO.forEach(v => EV.push({ t: v.t, type: 'vo', id: v.id, dur: durs[v.id] }));
  EV.sort((a, b) => a.t - b.t);
  window.EV = EV;

  // ———————— staging ————————
  function relax(pts) {
    for (let it = 0; it < 3; it++) for (let i = 0; i < pts.length; i++) for (let j = i + 1; j < pts.length; j++) {
      const a = pts[i], b = pts[j], dx = b.x - a.x, dz = b.z - a.z, need = a.r + b.r;
      if (Math.abs(dx) > need || Math.abs(dz) > need) continue;
      const d = Math.hypot(dx, dz); if (d >= need) continue;
      const nx = d > 1e-6 ? dx / d : 1, nz = d > 1e-6 ? dz / d : 0, push = (need - d) / 2;
      a.x -= nx * push; a.z -= nz * push; b.x += nx * push; b.z += nz * push;
    }
  }
  const lapseNAt = t => Math.round(L(100, NMAX, Math.pow(ss(seg(t, CUE.roll0, CUE.roll1)), 1.6)));
  function stage(t) {
    const still = t >= CUE.still;
    const pts = [];
    for (const p of pips) {
      if (t >= p.shrinkT + .55) { p._vis = false; continue; }
      p._vis = true; p._s = pipState(p, t);
      pts.push(p._pt = { x: p._s.x, z: p._s.z, r: RB * p.size * (t >= p.shrinkT ? 1 - seg(t, p.shrinkT + .1, p.shrinkT + .5) : 1) });
    }
    relax(pts);
    for (const p of pips) {
      if (!p._vis) continue;
      const st = p._s, ph = st.d / p.stride;
      let hop = st.hop + st.mov * Math.pow(Math.abs(Math.sin(Math.PI * ph)), 1.5) * .16 * SC, sq = 1 + st.mov * .08 * Math.cos(2 * Math.PI * ph), s = p.size;
      const lean = st.mov * .16;
      if (!still) sq *= 1 + .02 * (1 - st.mov) * Math.sin(2 * Math.PI * (t * .8 + p.ph));
      // the rule: a crouch before, a stretch on the step; 0 slumps
      { const u = seg(t, p.paintT - .25, p.paintT + .45); if (u > 0 && u < 1) sq *= p.mu === 0 ? 1 - .1 * ss(seg(u, .3, .7)) : 1 - .08 * Math.sin(Math.PI * seg(u, 0, .4)) + .08 * Math.sin(Math.PI * seg(u, .4, 1)); }
      if (p.mu === 0 && t > p.paintT + .2) sq *= .93;
      const cu = seg(t, p.paintT - .03, p.paintT + .12);
      const col = COL.blank.clone().lerp(COL[p.mu], ss(cu));
      // leaving for 10 000: stretch up once, shrink away
      if (t >= p.shrinkT) { const u = seg(t, p.shrinkT, p.shrinkT + .5); sq *= 1 + .16 * Math.sin(Math.PI * seg(u, 0, .35)); s *= 1 - Math.pow(seg(u, .2, 1), 1.6); }
      const { e, fk } = exprAt(p.tl, t);
      crowd.add({ x: p._pt.x, z: p._pt.z, yaw: st.yaw, s: Math.max(.001, s), color: col, expr: e, faceK: fk, lean, hop, squash: sq, tilt: p.tilt });
    }
    pips.forEach((p, i) => ringAt(ringsG[i], p.ex, p.ez, p.shrinkT + .2, t, .15, .5));
    for (const z of zeros) {
      ringAt(ringsZ[z.k], z.x, z.z, z.t0, t, .3, 1.2);
      if (t < z.t0) continue;
      const u = seg(t, z.t0, z.t0 + .4), wob = Math.sin(seg(t, z.t0 + .3, z.t0 + .7) * Math.PI);
      let sq = 1 + .08 * wob; if (!still) sq *= 1 + .02 * Math.sin(2 * Math.PI * (t * .8 + z.ph));
      const { e, fk } = exprAt(z.tl, t);
      crowd.add({ x: z.x, z: z.z, yaw: -.35, s: Math.max(.001, z.size * backOut(u, 2.2)), color: COL.zero, expr: e, faceK: fk, hop: .14 * SC * Math.sin(Math.PI * u), squash: sq });
    }
  }

  // ———————— type ————————
  const fadeIn = (t, t0, d = .4) => { const u = seg(t, t0, t0 + d); return { a: ss(u), dy: (1 - eo(u)) * 14 }; };
  const fadeOut = (t, t1, d = .3) => 1 - ss(seg(t, t1, t1 + d));
  let REC = null;
  function text(str, x, y, font, alpha, ls = 0, align = 'left', col = ink, pass = false) {
    if (alpha <= 0) return; g.font = font; g.letterSpacing = ls + 'px'; g.textAlign = align; g.globalAlpha = alpha; g.fillStyle = col; g.fillText(str, x, y);
    if (REC && alpha > .35) { const w = g.measureText(str).width, px = +font.match(/(\d+)px/)[1], x0 = align === 'right' ? x - w : align === 'center' ? x - w / 2 : x;
      REC.push({ id: font + '|' + align + '|' + (pass ? 'roll' : str), text: String(str), x0, y0: y - px, x1: x0 + w, y1: y + px * .3, ...(pass ? { pass: true } : {}) }); }
    g.letterSpacing = '0px'; g.textAlign = 'left';
  }
  const dot = (x, y, col, a) => { g.globalAlpha = a; g.fillStyle = col; g.beginPath(); g.arc(x, y, 11, 0, Math.PI * 2); g.fill(); };
  // subtitles: Vietnamese only, in the upper line's place and size, never wrapped (a long line is split in two cues by syllables)
  const LINES = await (await fetch('voice/lines.json')).json(), byId = Object.fromEntries(LINES.map(l => [l.id, l]));
  const SUBS = [];
  g.font = '500 36px Inter';
  VO.forEach((v, i) => {
    const txt = byId[v.id].text, d = durs[v.id], nx = VO[i + 1] ? VO[i + 1].t - .1 : DUR, t1 = Math.max(v.t + d + .6, v.t + 1.8), end = Math.min(Math.max(t1, Math.min(t1 + .5, nx)), nx);
    if (g.measureText(txt).width < 1500) { SUBS.push({ t0: v.t, t1: end, text: txt }); return; }
    const mid = txt.length / 2, sp = [...txt].map((c, i) => c === ' ' ? i : -1).filter(i => i > 0).sort((x, y) => Math.abs(x - mid) - Math.abs(y - mid)), cut = sp[0], a = txt.slice(0, cut).trim(), b = txt.slice(cut).trim();
    const tm = v.t + d * a.length / txt.length;
    SUBS.push({ t0: v.t, t1: tm + .05, text: a }, { t0: tm + .05, t1: end, text: b });
  });
  window.SUBS = SUBS;
  function subtitle(t) {
    const s = SUBS.find(s => t >= s.t0 && t < s.t1); if (!s) return;
    const a = ss(seg(t, s.t0, s.t0 + .18)) * (1 - ss(seg(t, s.t1 - .18, s.t1)));
    g.font = '500 36px Inter'; const w = g.measureText(s.text).width + 48, x = 120, y = H - 100;
    g.globalAlpha = a * .86; g.fillStyle = PALETTE.board; g.beginPath(); g.roundRect(x - 24, y - 50, w, 72, 18); g.fill();
    text(s.text, x, y, '500 36px Inter', a);
  }
  // the tag that travels with a Pip in the close-ups: its factorisation, then its μ in big type
  const FACT = { 6: '6 = 2 × 3', 7: '7 = 7', 4: '4 = 2 × 2' }, WORD = { 1: 'CHẴN', [-1]: 'LẺ', 0: 'LẶP' };
  function tag(n, t, a) {
    if (a <= 0) return; const p = pips[n - 1], s = pipState(p, t), [bx, by] = project(s.x, 0, s.z), [hx, hy] = project(s.x, .5, s.z), hp = Math.hypot(hx - bx, hy - by);
    const x = hx + hp * .75, y = hy + hp * .2;
    text(FACT[n], x, y - 120, '600 34px Inter', a * .9);
    const fa = a * ss(seg(t, p.paintT, p.paintT + .3));
    text(p.mu > 0 ? '+1' : p.mu < 0 ? '−1' : '0', x - 6, y + 30, '500 150px Fredoka', fa, 0, 'left', ink);
    text('μ(' + n + ') · ' + WORD[p.mu], x, y + 76, '600 18px Inter', fa * .6, 2);
  }
  function overlay(t) {
    g.clearRect(0, 0, W, H);
    // title
    { const f = fadeIn(t, CUE.title, .6), o = fadeOut(t, CUE.titleOut); const a = f.a * o;
      text('BLOB SIMULATION · 100 SỐ NGUYÊN ĐẦU TIÊN', 120, 128 + f.dy, '600 16px Inter', a * .6, 2);
      text('Giả thuyết Riemann', 116, 250 + f.dy, '800 124px Nunito', a); }
    // close-ups
    { const a6 = fadeIn(t, CUE.cu1 + 1.0).a * fadeOut(t, CUE.slide7 + 1.0), a7 = fadeIn(t, CUE.slide7 + 1.15).a * fadeOut(t, CUE.slide4 + 1.0), a4 = fadeIn(t, CUE.slide4 + 1.3).a * fadeOut(t, CUE.crane0 + .9);
      tag(6, t, a6); tag(7, t, a7); tag(4, t, a4); }
    // the rule, as a legend in the haze band
    { const f = fadeIn(t, CUE.crane1 - .6), a = f.a * fadeOut(t, CUE.wide0 - .3);
      text('LUẬT CHƠI · HÀM MÖBIUS μ(n)', 120, 112 + f.dy, '600 16px Inter', a * .6, 2);
      const rows = [[PALETTE.team.cobalt, '+1', 'số thừa số nguyên tố chẵn'], [PALETTE.team.violet, '−1', 'số thừa số nguyên tố lẻ'], [PALETTE.spent, '0', 'có thừa số lặp']];
      rows.forEach(([c, v, s], i) => { const y = 168 + i * 50 + f.dy; dot(131, y - 11, c, a); text(v, 160, y, '500 36px Fredoka', a); text(s, 222, y, '500 26px Inter', a * .8); }); }
    // the walk: M(n)
    { const f = fadeIn(t, CUE.wide1 - .2), a = f.a * fadeOut(t, CUE.lapse0 + .2);
      text('TỔNG DỒN · M(n) = μ(1) + μ(2) + … + μ(n)', 120, 112 + f.dy, '600 16px Inter', a * .6, 2);
      text('M(100) = ' + fmtVI(MS[100]), 116, 236 + f.dy, '500 120px Fredoka', a); }
    // the time-lapse: n rolls to 10 000, M lands on −23
    { const f = fadeIn(t, CUE.roll0 - .2), a = f.a * fadeOut(t, CUE.strip0 - .3), n = lapseNAt(t), done = t >= CUE.roll1;
      text('n = ' + fmtVI(n), 120, 112 + f.dy, '600 16px Inter', a * .6, 2, 'left', ink, !done);
      text(fmtVI(MS[n]), 116, 256 + f.dy, '500 150px Fredoka', a, 0, 'left', ink, !done);
      const g2 = fadeIn(t, CUE.roll0);
      text('M(n), n đến 10 000  ·  √10 000 = 100', 124, 306 + g2.dy, '500 28px Inter', a * g2.a * .75); }
    // the zeros
    { const f = fadeIn(t, CUE.z0 - .2), a = f.a;
      text('KHÔNG ĐIỂM KHÔNG TẦM THƯỜNG CỦA ζ(s)', 120, 112 + f.dy, '600 16px Inter', a * .6, 2);
      const k = clamp(Math.floor((t - CUE.z0) / CUE.zstep) + 1, 0, 10);
      text(k + ' / 10  trên đường', 120, 160 + f.dy, '600 26px Inter', a * .75 * (t >= CUE.z0 ? 1 : 0), 0, 'left', ink, k < 10);
      text('Re(s) = ½', 112, 286 + f.dy, '500 120px Fredoka', a); }
    // the end line (lower right)
    { const f = fadeIn(t, CUE.endLine, .6);
      text('Giả thuyết Riemann · 1859', W - 120, H - 236 + f.dy, '800 56px Nunito', f.a, 0, 'right');
      text('Đã kiểm tra hơn 10 000 tỷ không điểm. Vẫn chưa ai chứng minh.', W - 120, H - 186 + f.dy, '500 28px Inter', f.a * .75, 0, 'right'); }
    { const keep = REC; REC = null; subtitle(t); REC = keep; }
    g.globalAlpha = 1;
  }

  function render(t) {
    const c = cam(t); applyCam(c);
    post.dof.maxCoc = 9; post.dof.aper = c.aper; post.dof.focus = c.dist;
    const high = clamp((c.dist - 3) / 45, 0, 1);
    scene.fog.near = L(5, 60, high); scene.fog.far = L(22, 160, high);
    // printed matter
    setOp(numDecal, 1 - ss(seg(t, CUE.walk0, CUE.walk0 + 1.2)));
    const ax = ss(seg(t, CUE.walk0 + .4, CUE.walk0 + 1.4)) * (1 - ss(seg(t, CUE.strip0, CUE.strip0 + .4)));
    setOp(axisDecal, ax);
    setOp(tick100, ax * (1 - ss(seg(t, CUE.roll0 - .3, CUE.roll0 + .3))));
    setOp(tick10k, ax * ss(seg(t, CUE.roll0 - .3, CUE.roll0 + .3)));
    setOp(corrDecal, ss(seg(t, CUE.corridor, CUE.corridor + .5)) * (1 - ss(seg(t, CUE.strip0, CUE.strip0 + .4))));
    if (t >= CUE.roll0 - .1 && t < CUE.strip0 + .5) drawLapse(lapseNAt(t));
    setOp(lapseMesh, ss(seg(t, CUE.roll0 - .1, CUE.roll0 + .1)) * (1 - ss(seg(t, CUE.strip0, CUE.strip0 + .4))));
    const sa = ss(seg(t, CUE.strip0 + .2, CUE.strip1)); setOp(stripDecal, sa); setOp(halfDecal, sa);
    zeros.forEach(z => setOp(zeroLabels[z.k], ss(seg(t, z.t0 + .15, z.t0 + .45))));
    crowd.reset(); stage(t); crowd.done();
    post.composer.render();
    overlay(t);
  }
  window.TEXTS = t => { REC = []; render(t); const out = REC; REC = null; return out; };
  window.FACTS = FACTS;
  return { render, dur: DUR };
}
