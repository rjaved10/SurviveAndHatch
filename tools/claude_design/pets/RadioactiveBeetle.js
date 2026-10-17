// META {"name":"Radioactive Beetle","rarity":"Cosmic","egg":"Wasteland","anim":"Slime","accent":"#8cff1a","bg":"#0e140a","cam":[0,4.4,16],"look":[0,2.4,0]}
// ==== MODEL START
// RADIOACTIVE BEETLE (COSMIC): a mutant nuclear beetle. A scorched obsidian carapace split by glowing toxic
// CRACKS, a row of rusted spikes down the seam, a jagged rusted rim dripping glowing ooze and a glowing radiation
// sign burned into each wing case. A low armoured head with a serrated rhino HORN, four narrow glowing eyes
// under a heavy brow, a glowing maw, and HUGE serrated mandibles dripping toxic drool. Spiked legs with rusted
// armour. Its radiation is visible: two tilted electron rings with glowing isotope shards orbit it, and a
// spinning crown of radiation blades hangs over its back.
const CAR = S(0x23291c), CAR2 = S(0x161a11), RUST = S(0x6e3c18), RUST2 = S(0x4a2810), INK = S(0x121410), INK2 = S(0x0b0c08);
const MET = S(0x3c4246), BONE = S(0xd8d2b0), MAW = P(0x050803);
const GT = G(0x8cff1a), GY = G(0xeaff3a);
const SC = [0, 2.2, 0.35], SR = [1.85, 1.5, 2.1]; // shell centre + radii
const TH = 1.95; // how far down the shell halves reach
const onShell = (d, out) => {
  const v = V(d[0], d[1], d[2]).normalize();
  const k = out || 1;
  return { p: [SC[0] + v.x * SR[0] * k, SC[1] + v.y * SR[1] * k, SC[2] + v.z * SR[2] * k], n: V(v.x / SR[0], v.y / SR[1], v.z / SR[2]).normalize() };
};
const lie = (m, n) => { m.quaternion.setFromUnitVectors(V(0, 1, 0), n); return m; };
const shard = (parent, p, r, mat, rot) => { const o = new T.OctahedronGeometry(r, 0); o.scale(0.5, 1.5, 0.5); return put(parent, o, mat, p, rot); };
// ---- SHELL HALVES (WingN / WingP: they burst open for tricks)
[-1, 1].forEach((sd) => {
  const w = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.05, SC[1] + 0.3, SC[2] + 0.6], { type: 'wing', sd });
  const g = new T.SphereGeometry(1, 14, 9, sd < 0 ? -Math.PI / 2 : Math.PI / 2, Math.PI, 0, TH);
  g.scale(SR[0], SR[1], SR[2]);
  put(w, g, CAR, [SC[0] + sd * 0.04, SC[1], SC[2]]);
  // a ridge down the seam with rusted spikes raking back
  const ridge = curvePts([[sd * 0.12, SC[1] + 0.6, SC[2] - 2.0], [sd * 0.12, SC[1] + SR[1] + 0.02, SC[2] - 0.2], [sd * 0.12, SC[1] + 1.0, SC[2] + 1.65], [sd * 0.12, SC[1] - 0.2, SC[2] + 2.05]], 10);
  chain(w, ridge, 0.12, 0.1, CAR2, 5);
  [[0.0, 0.92, -0.5], [0.0, 1.0, 0.05], [0.0, 0.88, 0.55], [0.0, 0.6, 0.85]].forEach((d, k) => {
    const s = onShell([sd * 0.1, d[1], d[2]], 1.0);
    spike(w, s.p, [sd * 0.25, s.n.y + 0.2, s.n.z + 0.7], 0.75 - k * 0.08, 0.17, k % 2 ? RUST : RUST2, 4);
  });
  // two rows of short knobbly spikes along the upper flank
  [[0.45, 0.85, -0.3], [0.5, 0.75, 0.35], [0.75, 0.5, -0.45], [0.8, 0.45, 0.3]].forEach((d) => {
    const s = onShell([sd * d[0], d[1], d[2]], 1.0);
    spike(w, s.p, [s.n.x, s.n.y, s.n.z + 0.3], 0.38, 0.12, CAR2, 4);
  });
  // the rusted JAGGED RIM: a lip + teeth pointing out and down
  const rimY = Math.cos(TH);
  const rim = new T.TorusGeometry(1, 0.09, 4, 24, Math.PI);
  rim.rotateX(Math.PI / 2); rim.rotateY(sd < 0 ? -Math.PI / 2 : Math.PI / 2);
  rim.scale(SR[0] * Math.sin(TH), 1, SR[2] * Math.sin(TH));
  put(w, rim, RUST2, [SC[0] + sd * 0.04, SC[1] + SR[1] * rimY, SC[2]]);
  for (let k = 0; k <= 8; k++) {
    const ph = -Math.PI / 2 + ((k + 0.5) / 9.5) * Math.PI;
    const d = [sd * Math.cos(ph) * Math.sin(TH), Math.cos(TH), Math.sin(ph) * Math.sin(TH)];
    const s = onShell(d, 1.0);
    spike(w, s.p, [sd * Math.cos(ph) * 0.8, -0.9, Math.sin(ph) * 0.8], k % 2 ? 0.32 : 0.46, 0.11, k % 3 ? RUST : MET, 4);
  }
  // GLOWING CRACKS: jagged fissures splitting the carapace
  const crack = (dirs, r) => {
    const pts = dirs.map((d) => onShell([sd * d[0], d[1], d[2]], 1.006).p);
    for (let i = 0; i < pts.length - 1; i++) { limb(w, pts[i], pts[i + 1], r, r * 0.8, GT, 4); if (i) put(w, ball(r, 0), GT, pts[i]); }
  };
  crack([[0.2, 0.95, -0.35], [0.38, 0.85, -0.55], [0.35, 0.7, -0.75], [0.6, 0.55, -0.7], [0.65, 0.35, -0.85], [0.9, 0.2, -0.6]], 0.075);
  crack([[0.38, 0.85, -0.55], [0.55, 0.82, -0.3], [0.72, 0.6, -0.25]], 0.055);
  crack([[0.25, 0.9, 0.4], [0.45, 0.78, 0.35], [0.5, 0.65, 0.6], [0.75, 0.45, 0.55], [0.8, 0.2, 0.75], [0.95, 0.1, 0.5]], 0.075);
  crack([[0.5, 0.65, 0.6], [0.4, 0.45, 0.88]], 0.055);
  crack([[0.92, 0.3, -0.1], [0.98, 0.15, 0.1], [0.9, 0.05, 0.3]], 0.06);
  // the RADIATION SIGN burned into the wing case (three glowing blades round a glowing core)
  const rs = onShell([sd * 0.66, 0.72, 0.0], 1.0);
  const badge = new T.Group();
  const bq = loc(w, rs.p);
  badge.position.set(bq[0], bq[1], bq[2]);
  badge.quaternion.setFromUnitVectors(V(0, 1, 0), rs.n);
  w.add(badge);
  put(badge, new T.CylinderGeometry(0.62, 0.62, 0.06, 14), INK2, [0, 0.0, 0]);
  for (let k = 0; k < 3; k++) put(badge, new T.CylinderGeometry(0.52, 0.52, 0.08, 5, 1, false, -0.48, 0.96), GY, [0, 0.04, 0], [0, k * (Math.PI * 2 / 3) + Math.PI / 2, 0]);
  put(badge, new T.CylinderGeometry(0.15, 0.15, 0.08, 8), INK2, [0, 0.06, 0]);
  put(badge, new T.CylinderGeometry(0.09, 0.09, 0.1, 8), GY, [0, 0.08, 0]);
  // glowing ooze dripping off the rim
  [[-1.0, 0.5], [0.2, 0.62], [1.15, 0.45]].forEach(([ph, len]) => {
    const d = [sd * Math.cos(ph) * Math.sin(TH), Math.cos(TH), Math.sin(ph) * Math.sin(TH)];
    const s = onShell(d, 1.0);
    put(w, blob(0.12, len, 0.12, 1), GT, [s.p[0], s.p[1] - len * 0.6, s.p[2]]);
    put(w, ball(0.15, 1), GT, [s.p[0], s.p[1] - len * 1.2, s.p[2]]);
  });
});
// underside + belly plates
put(root, blob(1.55, 0.75, 1.9, 1), INK, [0, 1.35, 0.4]);
for (let k = 0; k < 4; k++) put(root, blob(1.15 - k * 0.12, 0.2, 0.32, 1), k % 2 ? INK2 : MET, [0, 0.82, -0.6 + k * 0.55]);
// THORAX collar: armoured, with forward-raking spikes
put(root, blob(1.3, 0.85, 0.78, 1), INK, [0, 1.8, -1.6]);
put(root, blob(1.4, 0.28, 0.6, 1), RUST2, [0, 2.45, -1.6]);
[-1, 1].forEach((sd) => {
  spike(root, [sd * 1.1, 2.3, -1.6], [sd * 1, 0.5, -0.5], 0.75, 0.2, RUST, 4);
  spike(root, [sd * 0.5, 2.62, -1.7], [sd * 0.3, 1, -0.6], 0.5, 0.14, CAR2, 4);
  put(root, box(0.3, 0.08, 0.1), GT, [sd * 0.75, 2.42, -2.15]);
});
// ---- HEAD (nods): low and armoured, a serrated horn, four narrow glowing eyes, a glowing maw
const head = joint('Head', [0, 1.75, -1.95], { type: 'move', axis: [1, 0, 0], amp: 0.05, speed: 2.0 });
put(head, blob(1.2, 0.88, 0.95, 2), INK, [0, 1.75, -2.5]);
put(head, box(1.9, 0.3, 0.9), CAR2, [0, 2.38, -2.62], [0.32, 0, 0]); // heavy brow slab
[-1, 1].forEach((sd) => {
  put(head, box(0.7, 0.22, 0.5), RUST2, [sd * 0.62, 2.28, -3.02], [0.3, sd * 0.25, sd * 0.45]); // angry brow
  spike(head, [sd * 0.9, 2.45, -2.75], [sd * 1, 0.6, 0.3], 0.55, 0.13, RUST, 4); // brow horns
  // big slit eye + a small one below it
  put(head, box(0.12, 0.05, 0.18), MAW, [sd * 0.55, 2.04, -3.27], [0, sd * 0.3, sd * 0.42]);
  put(head, blob(0.3, 0.085, 0.08, 1), GT, [sd * 0.56, 2.06, -3.3], [0, sd * 0.3, sd * 0.42]);
  put(head, blob(0.17, 0.06, 0.06, 1), GY, [sd * 0.78, 1.8, -3.15], [0, sd * 0.5, sd * 0.3]);
  // cheek armour
  put(head, blob(0.4, 0.3, 0.55, 1), CAR2, [sd * 0.98, 1.55, -2.55]);
});
// glowing maw under the snout
put(head, blob(0.55, 0.3, 0.3, 1), MAW, [0, 1.25, -3.25]);
put(head, blob(0.42, 0.2, 0.22, 1), GT, [0, 1.22, -3.35]);
for (let k = -2; k <= 2; k++) spike(head, [k * 0.17, 1.48, -3.38], [0, -1, -0.1], 0.2, 0.05, BONE, 3);
// the serrated RHINO HORN with a glowing tip
const hp = curvePts([[0, 2.35, -2.9], [0, 3.1, -3.55], [0, 3.9, -3.75], [0, 4.45, -3.4]], 7);
chain(head, hp, 0.34, 0.1, CAR2, 6);
for (let i = 1; i < hp.length - 1; i++) spike(head, hp[i], [0, 0.35, 1], 0.32 - i * 0.025, 0.08, RUST, 4);
spike(head, hp[hp.length - 1], [0, 0.6, 0.8], 0.45, 0.1, GT, 4);
spike(head, [0, 3.0, -3.45], [0, 0.3, -1], 0.35, 0.09, RUST, 4); // (front prong)
// ---- MANDIBLES (pinch): huge, curved, serrated, glowing tips, dripping
[-1, 1].forEach((sd) => {
  const m = joint(sd < 0 ? 'MandN' : 'MandP', [sd * 0.6, 1.35, -3.0], { type: 'move', axis: [0, 1, 0], amp: 0.12, speed: 2.4, phase: sd });
  put(m, ball(0.32, 1), MET, [sd * 0.6, 1.35, -3.0]);
  const mp = curvePts([[sd * 0.6, 1.35, -3.0], [sd * 1.35, 1.3, -3.7], [sd * 1.3, 1.25, -4.55], [sd * 0.85, 1.3, -5.1], [sd * 0.4, 1.4, -5.2]], 9);
  chain(m, mp, 0.3, 0.11, INK2, 6);
  for (let i = 1; i < mp.length - 1; i++) {
    spike(m, mp[i], [-sd * 0.9, 0.15, i < 5 ? -0.3 : 0.3], i % 2 ? 0.42 : 0.3, 0.09, BONE, 4); // serrations (inner side)
    if (i % 3 === 1) spike(m, mp[i], [sd * 0.6, 0.8, 0], 0.3, 0.08, RUST, 4); // spurs on top
  }
  spike(m, mp[mp.length - 1], [-sd * 1, 0.1, 0.4], 0.4, 0.1, GT, 4);
  put(m, blob(0.1, 0.18, 0.1, 1), GT, [mp[6][0], mp[6][1] - 0.22, mp[6][2]]);
  put(m, ball(0.1, 1), GT, [mp[6][0], mp[6][1] - 0.48, mp[6][2]]);
});
// ---- SIX LEGS: spiked, rust-armoured, clawed
[[-1.1, 'F'], [0.3, ''], [1.6, 'B']].forEach(([z, fb]) => {
  [-1, 1].forEach((sd) => {
    const nm = fb === '' ? (sd < 0 ? 'LegN2' : 'LegP2') : 'Leg' + fb + (sd < 0 ? 'N' : 'P');
    const hip = [sd * 1.15, 1.25, z];
    const L = joint(nm, hip, { type: 'leg', phase: (fb === '' ? -sd : sd) });
    const dz = fb === 'F' ? -0.35 : fb === 'B' ? 0.35 : 0;
    const knee = [sd * 2.45, 1.95, z + dz * 1.3];
    const foot = [sd * 3.4, 0.18, z + dz * 2.4];
    put(L, ball(0.25, 1), INK, hip);
    limb(L, hip, knee, 0.28, 0.22, INK2, 6);
    put(L, blob(0.22, 0.13, 0.45, 1), RUST2, [(hip[0] + knee[0]) / 2, (hip[1] + knee[1]) / 2 + 0.2, (hip[2] + knee[2]) / 2]);
    put(L, ball(0.27, 1), CAR2, knee);
    spike(L, knee, [sd * 0.4, 1, 0.2], 0.55, 0.12, RUST, 4);
    limb(L, knee, foot, 0.22, 0.14, INK2, 6);
    [0.35, 0.65].forEach((t) => spike(L, [knee[0] + (foot[0] - knee[0]) * t, knee[1] + (foot[1] - knee[1]) * t, knee[2] + (foot[2] - knee[2]) * t], [sd * 1, 0.3, 0], 0.3, 0.07, BONE, 3));
    put(L, ball(0.06, 0), GT, [knee[0] + (foot[0] - knee[0]) * 0.5 + sd * 0.17, knee[1] + (foot[1] - knee[1]) * 0.5, knee[2] + (foot[2] - knee[2]) * 0.5]);
    put(L, blob(0.3, 0.18, 0.38, 1), INK, foot);
    for (let k = -1; k <= 1; k++) spike(L, [foot[0] + k * 0.14, 0.12, foot[2] - 0.25], [k * 0.3, -0.25, -1], 0.3, 0.07, BONE, 4);
  });
});
// ---- RADIATION RINGS: two tilted electron rings (counter-spinning) with glowing isotope shards
const orb = joint('Orbit', [0, 2.4, 0.2], { type: 'move', axis: [0, 1, 0], spin: 1.3 });
const R1 = new T.TorusGeometry(3.15, 0.06, 4, 48);
R1.rotateX(Math.PI / 2); R1.rotateZ(0.32);
put(orb, R1, GT, [0, 2.4, 0.2]);
[0, 2.1, 4.2].forEach((a, k) => {
  const p = V(Math.cos(a) * 3.15, 0, Math.sin(a) * 3.15).applyAxisAngle(V(0, 0, 1), 0.32);
  shard(orb, [p.x, 2.4 + p.y, 0.2 + p.z], 0.32, k === 1 ? GY : GT, [0.3, a, 0.5]);
  shard(orb, [p.x, 2.4 + p.y, 0.2 + p.z], 0.22, MET, [1.4, a, -0.3]);
});
const orb2 = joint('Orbit2', [0, 2.4, 0.2], { type: 'move', axis: [0, 1, 0], spin: -0.9 });
const R2 = new T.TorusGeometry(3.45, 0.05, 4, 52);
R2.rotateX(Math.PI / 2); R2.rotateX(-0.42);
put(orb2, R2, GY, [0, 2.4, 0.2]);
[Math.PI / 2, -Math.PI / 2, Math.PI].forEach((a) => {
  const p = V(Math.cos(a) * 3.45, 0, Math.sin(a) * 3.45).applyAxisAngle(V(1, 0, 0), -0.42);
  put(orb2, new T.OctahedronGeometry(0.24, 0), GY, [p.x, 2.4 + p.y, 0.2 + p.z]);
});
// ---- CROWN OF RADIATION BLADES (spins) over its back
const halo = joint('Halo', [0, 4.6, 0.3], { type: 'move', axis: [0, 1, 0], spin: 1.6 });
const HR = new T.TorusGeometry(0.95, 0.08, 5, 24);
HR.rotateX(Math.PI / 2);
put(halo, HR, GT, [0, 4.6, 0.3]);
for (let k = 0; k < 3; k++) { // three big trefoil blades
  const a = (k / 3) * Math.PI * 2;
  const bl = new T.CylinderGeometry(0.85, 0.85, 0.07, 5, 1, false, -0.5, 1.0);
  put(halo, bl, k % 2 ? GY : GT, [0, 4.6, 0.3], [0, a, 0]);
}
put(halo, new T.CylinderGeometry(0.2, 0.2, 0.12, 8), INK2, [0, 4.6, 0.3]);
for (let k = 0; k < 9; k++) {
  const a = (k / 9) * Math.PI * 2;
  spike(halo, [Math.cos(a) * 0.95, 4.6, 0.3 + Math.sin(a) * 0.95], [Math.cos(a), 0.5, Math.sin(a)], k % 3 ? 0.3 : 0.45, 0.08, k % 3 ? RUST : GY, 4);
}
// ---- VFX
fx('MandN', [-0.3, 1.2, -5.1], 'drip', { color: 0x8cff1a, color2: 0x3dbb1f, rate: 5 });
fx('MandP', [0.3, 1.2, -5.1], 'drip', { color: 0x8cff1a, color2: 0x3dbb1f, rate: 5 });
fx('body', [0, 3.6, 0.3], 'smoke', { color: 0x4a5a2a, color2: 0x1a2010, rate: 5, size: [0.6, 1.8] });
fx('body', [0, 2.2, 0.35], 'aura', { onPart: true, color: 0x7aff1a, color2: 0x2a6a0a, rate: 4 });
fx('Head', [0, 4.75, -3.15], 'sparks', { color: 0xd8ff3a, color2: 0xffffff, rate: 10, light: 6 });
// ---- ITS OWN TRICKS
act('Mandible Crush', 1.6, [
  { p: 'MandN', k: 'rot', ax: [0, 1, 0], a: 0.55, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'MandP', k: 'rot', ax: [0, 1, 0], a: -0.55, c: 'wave', f: 4, t0: 0, t1: 1.6 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.2, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.1, c: 'hold', t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 8, t0: 0.2, t1: 1.4 },
]);
act('Rage Charge', 1.8, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.22, c: 'hold', t0: 0, t1: 1.8 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.3, c: 'hold', t0: 0, t1: 1.4 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.7, c: 'bump', t0: 1.2, t1: 1.8 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.08, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegBN', k: 'rot', ax: [1, 0, 0], a: -0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'LegBP', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'wave', f: 7, t0: 0, t1: 1.2 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 1.2, t1: 1.8 },
]);
act('Meltdown', 2.6, [
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.9, c: 'hold', t0: 0.05, t1: 2.5 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: 0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: -0.1, c: 'wave', f: 12, t0: 0.4, t1: 2.2 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 10, t0: 0.3, t1: 2.3 },
  { p: 'body', k: 'lift', a: 0.6, c: 'bump', t0: 0.3, t1: 2.3 },
  { p: 'Orbit', k: 'rot', ax: [0, 1, 0], a: Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Orbit2', k: 'rot', ax: [0, 1, 0], a: -Math.PI * 4, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'rot', ax: [0, 1, 0], a: Math.PI * 6, c: 'ramp', t0: 0, t1: 2.6 },
  { p: 'Halo', k: 'lift', a: 0.8, c: 'bump', t0: 0, t1: 2.6 },
]);
act('Horn Toss', 1.5, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: -0.15, c: 'bump', t0: 0, t1: 0.5 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.4, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.7, c: 'bump', t0: 0.45, t1: 1.3 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'bump', t0: 0.45, t1: 1.2 },
  { p: 'MandN', k: 'rot', ax: [0, 1, 0], a: -0.4, c: 'hold', t0: 0.4, t1: 1.3 },
  { p: 'MandP', k: 'rot', ax: [0, 1, 0], a: 0.4, c: 'hold', t0: 0.4, t1: 1.3 },
]);
// ==== MODEL END
