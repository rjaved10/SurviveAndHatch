// META {"name":"Supercharged Dragon","rarity":"Mythic","egg":"Thunderstorm","anim":"Dragon","accent":"#22e6ff","bg":"#080c10","cam":[0,4.8,22],"look":[0,3.6,-0.4]}
// ==== MODEL START
// SUPERCHARGED DRAGON (MYTHIC, menacing): an OVERLOADED REACTOR DRAGON. A hulking knuckle-walker - huge
// armoured shoulders, long arms ending in heavy three-knuckled fists, short thick hind legs - built of gunmetal
// plates and copper. In its chest an exposed REACTOR CORE blazes cyan inside spinning containment rings; black
// cables run from it to three TESLA-COIL spines crackling on its back; radiator-fin "wings" vent heat; its armour
// is splitting with orange overload cracks. A low bulldog-dragon head with an underbite of copper tusks, a visor
// brow over narrow cyan slit eyes, a glowing throat and lightning-rod horns; a forked emitter on its tail.
const GUN = S(0x2b3036), GUN2 = S(0x1a1d22), GUN3 = S(0x3b424a), COP = S(0xb0602a), COP2 = S(0x7a3e1a);
const CAB = S(0x121417), TUSK = S(0xd8a060), CLAW = S(0x0e0f12), DARK = P(0x05070a);
const CY = G(0x22e6ff), CY2 = G(0xb8f8ff), WHT = G(0xeafdff), OVR = G(0xff6a1a);
const crack = (parent, pts, r) => { for (let i = 0; i < pts.length - 1; i++) limb(parent, pts[i], pts[i + 1], r || 0.05, r || 0.05, OVR, 4); };
// a tesla coil: a copper rod with stacked rings and a glowing ball on top
const coil = (parent, base, h, r) => {
  limb(parent, base, [base[0], base[1] + h, base[2]], r * 0.45, r * 0.35, COP2, 6);
  for (let k = 0; k < 4; k++) put(parent, new T.TorusGeometry(r * (1 - k * 0.15), r * 0.22, 4, 10), k % 2 ? COP : GUN3, [base[0], base[1] + h * (0.3 + k * 0.17), base[2]], [Math.PI / 2, 0, 0]);
  put(parent, ball(r * 0.7, 1), CY, [base[0], base[1] + h + r * 0.4, base[2]]);
  put(parent, ball(r * 0.35, 1), WHT, [base[0], base[1] + h + r * 0.4, base[2] - r * 0.4]);
  return [base[0], base[1] + h + r * 0.4, base[2]];
};

// ---- BODY: pitched up at the front - massive chest + shoulders, smaller hips
put(root, blob(1.75, 1.45, 1.4, 2), GUN, [0, 4.15, -0.8]); // chest
put(root, blob(1.35, 1.1, 1.3, 1), GUN, [0, 3.35, 0.65]); // waist
put(root, blob(1.15, 1.0, 1.0, 1), GUN3, [0, 2.95, 1.6]); // hips
// armour: chest plates around the reactor, a back carapace, all splitting with overload cracks
[-1, 1].forEach((sd) => {
  put(root, blob(0.9, 1.0, 0.35, 0), GUN3, [sd * 0.95, 4.05, -2.0], [0.15, sd * 0.4, 0]);
  crack(root, [[sd * 0.75, 4.75, -2.25], [sd * 1.0, 4.3, -2.3], [sd * 0.85, 3.85, -2.3], [sd * 1.15, 3.4, -2.15]], 0.05);
  // massive shoulder armour, copper-rimmed, spiked
  put(root, blob(1.0, 0.75, 1.0, 0), GUN3, [sd * 1.6, 5.0, -0.95], [0, 0, -sd * 0.35]);
  put(root, blob(1.05, 0.2, 1.05, 1), COP2, [sd * 1.75, 4.5, -0.95], [0, 0, -sd * 0.4]);
  crack(root, [[sd * 1.3, 5.6, -1.4], [sd * 1.75, 5.45, -1.0], [sd * 2.0, 5.15, -0.6]], 0.055);
  for (let k = 0; k < 3; k++) spike(root, [sd * (1.9 + k * 0.05), 5.35 - k * 0.12, -1.4 + k * 0.45], [sd * 0.8, 1, 0], 0.7 - k * 0.12, 0.16, GUN2, 4);
});
put(root, blob(1.35, 0.45, 1.6, 1), GUN3, [0, 4.75, 0.2], [-0.25, 0, 0]); // back carapace
crack(root, [[0.9, 5.05, -0.5], [0.4, 5.3, 0.0], [0.7, 5.1, 0.6], [0.3, 4.95, 1.1]], 0.055);
put(root, blob(0.9, 0.35, 0.8, 1), GUN3, [0, 3.7, 1.75], [-0.3, 0, 0]); // hip plate
// the reactor housing: a dark socket in the chest with a copper rim
put(root, new T.CylinderGeometry(0.75, 0.85, 0.5, 8), GUN2, [0, 3.55, -1.95], [Math.PI / 2, 0, 0]);
put(root, new T.TorusGeometry(0.75, 0.12, 4, 12), COP, [0, 3.55, -2.22]);
put(root, ball(0.55, 1), CY, [0, 3.55, -2.1]);
put(root, ball(0.3, 1), WHT, [0, 3.55, -2.52]);
// TESLA COILS along the spine, black cables down to the reactor
const coilTops = [];
[[-0.2, 5.3, 1.25], [0.6, 5.05, 1.05], [1.35, 4.35, 0.85]].forEach(([z, y, h]) => coilTops.push(coil(root, [0, y - 0.15, z], h, 0.32)));
[-1, 1].forEach((sd) => {
  const cab = curvePts([[sd * 0.25, 5.2, 0.4], [sd * 1.0, 5.1, -0.1], [sd * 1.25, 4.6, -1.6], [sd * 0.65, 3.85, -2.15]], 7);
  chain(root, cab, 0.11, 0.11, CAB, 5);
  [2, 4].forEach((i) => put(root, new T.TorusGeometry(0.13, 0.04, 4, 8), CY, cab[i], [0, Math.PI / 2, 0]));
});
// thick neck
put(root, blob(0.95, 0.8, 0.85, 1), GUN, [0, 4.85, -2.35]);

// ---- REACTOR RINGS: containment rings spinning round the chest core
const RC = [0, 3.55, -2.45];
const reactor = joint('Reactor', RC, { type: 'move', axis: [0, 0, 1], amp: 0, speed: 0, spin: 2.6 });
put(reactor, new T.TorusGeometry(0.95, 0.07, 4, 20), CY, RC);
put(reactor, new T.TorusGeometry(1.08, 0.08, 4, 20), GUN2, [RC[0], RC[1], RC[2] + 0.12]);
for (let k = 0; k < 4; k++) {
  const a = (k / 4) * Math.PI * 2 + Math.PI / 4;
  put(reactor, box(0.32, 0.32, 0.3), COP, [RC[0] + Math.cos(a) * 1.02, RC[1] + Math.sin(a) * 1.02, RC[2]], [0, 0, a]);
  put(reactor, box(0.14, 0.14, 0.32), CY2, [RC[0] + Math.cos(a) * 1.02, RC[1] + Math.sin(a) * 1.02, RC[2] - 0.05], [0, 0, a]);
}

// ---- RADIATOR FIN "WINGS": three copper vent fins each side, glowing slots
[-1, 1].forEach((sd) => {
  const W = joint(sd < 0 ? 'WingN' : 'WingP', [sd * 0.9, 5.15, 0.3], { type: 'wing', sd });
  for (let k = 0; k < 3; k++) {
    const z = 0.0 + k * 0.5, len = 1.9 - k * 0.3;
    const c = [sd * (0.9 + len * 0.5), 5.55 + len * 0.25 - k * 0.1, z];
    put(W, box(len, 0.1, 0.42), k % 2 ? COP2 : COP, c, [0, 0, sd * 0.45]);
    put(W, box(len * 0.75, 0.13, 0.08), CY, [c[0], c[1], c[2]], [0, 0, sd * 0.45]);
    spike(W, [sd * (0.9 + len * 0.95), 5.55 + len * 0.47 - k * 0.1, z], [sd, 0.45, 0], 0.4, 0.09, GUN2, 4);
  }
  limb(W, [sd * 0.9, 5.25, -0.15], [sd * 0.9, 5.25, 1.25], 0.16, 0.16, GUN2, 6); // fin spar
});

// ---- TAIL: thick plated tail ending in a forked emitter
const tail = joint('Tail', [0, 2.95, 2.4], { type: 'move', axis: [0, 1, 0], amp: 0.22, speed: 1.4 });
const tp = curvePts([[0, 3.0, 2.35], [0, 2.4, 3.3], [0, 1.6, 4.1], [0, 1.25, 5.0]], 6);
chain(tail, tp, 0.5, 0.22, GUN, 6);
tp.forEach((p, i) => { if (i % 2 === 1) put(tail, new T.TorusGeometry(0.42 - i * 0.04, 0.07, 4, 10), COP, p, [0.6 + i * 0.12, 0, 0]); });
const TT = tp[tp.length - 1];
put(tail, blob(0.3, 0.3, 0.35, 0), GUN3, TT);
const tipEnds = [];
[-1, 1].forEach((sd) => {
  const e = [TT[0] + sd * 0.35, TT[1] + 0.05, TT[2] + 0.75];
  limb(tail, [TT[0] + sd * 0.12, TT[1], TT[2] + 0.1], e, 0.11, 0.08, COP, 5);
  put(tail, ball(0.12, 1), CY, e);
  tipEnds.push(e);
});

// ---- LEGS: long arms on huge knuckled fists (front), short thick hind legs
[-1, 1].forEach((sd) => {
  const A = joint(sd < 0 ? 'LegFN' : 'LegFP', [sd * 1.55, 4.55, -0.95], { type: 'leg', phase: sd });
  const el = [sd * 2.05, 2.55, -1.15], fist = [sd * 1.95, 0.55, -1.55];
  put(A, blob(0.75, 0.8, 0.75, 1), GUN, [sd * 1.6, 4.2, -0.95]);
  limb(A, [sd * 1.65, 4.0, -0.95], el, 0.55, 0.45, GUN, 7);
  put(A, blob(0.45, 0.45, 0.45, 0), COP2, el);
  spike(A, el, [sd * 0.4, 0.3, 1], 0.55, 0.13, GUN2, 4); // elbow spike
  limb(A, el, [fist[0], fist[1] + 0.35, fist[2]], 0.45, 0.42, GUN, 7);
  put(A, new T.CylinderGeometry(0.52, 0.55, 0.85, 7), GUN3, [sd * 2.0, 1.7, -1.35], [-0.15, 0, 0]); // gauntlet
  [-0.35, 0, 0.35].forEach((a) => put(A, box(0.08, 0.6, 0.05), CY, [sd * 2.0 + Math.sin(a) * 0.55, 1.7, -1.35 - Math.cos(a) * 0.52], [0, -a, 0]));
  put(A, blob(0.62, 0.52, 0.65, 1), GUN2, fist); // the fist
  [-1, 0, 1].forEach((c) => put(A, blob(0.2, 0.2, 0.22, 0), COP, [fist[0] + c * 0.3, fist[1] + 0.05, fist[2] - 0.55])); // copper knuckles
  [-1, 0, 1].forEach((c) => spike(A, [fist[0] + c * 0.3, fist[1] + 0.25, fist[2] - 0.5], [c * 0.2, 0.25, -1], 0.4, 0.1, CLAW, 4));
  // hind leg
  const L = joint(sd < 0 ? 'LegBN' : 'LegBP', [sd * 0.95, 2.75, 1.5], { type: 'leg', phase: -sd });
  put(L, blob(0.65, 0.75, 0.7, 1), GUN, [sd * 1.0, 2.55, 1.5]);
  limb(L, [sd * 1.05, 2.2, 1.5], [sd * 1.15, 1.1, 1.85], 0.5, 0.4, GUN, 7);
  limb(L, [sd * 1.15, 1.1, 1.85], [sd * 1.15, 0.35, 1.45], 0.38, 0.32, GUN, 7);
  put(L, new T.CylinderGeometry(0.4, 0.44, 0.45, 6), COP2, [sd * 1.15, 0.85, 1.6]);
  put(L, blob(0.5, 0.28, 0.65, 1), GUN2, [sd * 1.15, 0.28, 1.25]);
  [-1, 0, 1].forEach((c) => spike(L, [sd * 1.15 + c * 0.25, 0.25, 0.8], [c * 0.2, -0.25, -1], 0.4, 0.11, CLAW, 4));
});

// ---- HEAD: low bulldog-dragon head, copper underbite tusks, visor brow, slit eyes, lightning-rod horns
const head = joint('Head', [0, 5.15, -2.6], { type: 'move', axis: [1, 0, 0], amp: 0.06, speed: 1.4 });
put(head, blob(0.95, 0.75, 0.9, 2), GUN3, [0, 4.75, -3.25]); // skull
put(head, blob(0.75, 0.48, 0.65, 1), GUN, [0, 4.5, -4.0]); // short blunt snout
put(head, blob(0.88, 0.32, 0.8, 1), GUN2, [0, 3.85, -3.6], [-0.2, 0, 0]); // big underslung jaw
put(head, box(0.95, 0.18, 0.9), CY, [0, 4.1, -3.65], [-0.12, 0, 0]); // glow in the open mouth
put(head, blob(0.4, 0.28, 0.3, 1), WHT, [0, 4.2, -3.1]); // white-hot throat
put(head, box(1.55, 0.3, 0.6), GUN2, [0, 5.18, -3.85], [-0.35, 0, 0]); // the visor brow
put(head, box(1.35, 0.09, 0.1), CY, [0, 5.05, -4.15], [-0.35, 0, 0]); // visor glow strip
crack(head, [[0.15, 5.45, -3.4], [-0.1, 5.4, -3.0], [0.1, 5.35, -2.65]], 0.05);
[-1, 1].forEach((sd) => {
  // copper underbite tusks, small fangs
  chain(head, curvePts([[sd * 0.62, 4.0, -4.1], [sd * 0.72, 4.5, -4.35], [sd * 0.62, 4.95, -4.25]], 3), 0.13, 0.04, TUSK, 5);
  for (let k = 0; k < 3; k++) {
    spike(head, [sd * (0.15 + k * 0.15), 4.2, -4.38 + k * 0.1], [0, 1, -0.1], 0.22, 0.05, TUSK, 3);
    spike(head, [sd * (0.2 + k * 0.15), 4.35, -4.4 + k * 0.1], [0, -1, 0], 0.22, 0.05, TUSK, 3);
  }
  styledEye('slit', head, [sd * 0.5, 4.88, -4.0], [sd * 0.45, 0.05, -1], 0.26, 0x22e6ff, GUN2);
  put(head, box(0.14, 0.06, 0.1), CY2, [sd * 0.22, 4.55, -4.66], [0, 0, -sd * 0.4]); // nostrils
  // lightning-rod horns swept back
  const hp = curvePts([[sd * 0.6, 5.3, -3.0], [sd * 0.95, 5.75, -2.6], [sd * 1.15, 6.25, -1.9]], 4);
  chain(head, hp, 0.2, 0.09, GUN2, 6);
  [1, 2, 3].forEach((i) => put(head, new T.TorusGeometry(0.2 - i * 0.03, 0.05, 4, 8), COP, hp[i], [0.9, 0, sd * 0.4]));
  spike(head, hp[hp.length - 1], [sd * 0.3, 0.9, 0.8], 0.55, 0.06, CY, 4);
  spike(head, [sd * 0.9, 4.6, -2.95], [sd, 0, 0.5], 0.6, 0.15, GUN2, 4); // cheek spikes
});

// (the head was drawn low: it rides higher on the neck, clear of the reactor)
head.children.forEach((o) => { o.position.y += 0.7; });

// ---- VFX
coilTops.slice(0, 2).forEach((c, i) => fx('body', c, 'lightning', { rate: 12, color: 0x22e6ff, color2: 0xffffff, light: i === 0 ? 6 : undefined }));
fx('Reactor', [RC[0], RC[1] + 1.2, RC[2]], 'sparks', { rate: 12, color: 0x8ff6ff, color2: 0xffffff, light: 4 });
fx('body', [0, 5.3, 0.6], 'smoke', { rate: 6, color: 0x3a3e44, color2: 0x15171a });
fx('body', [0, 3.8, -0.2], 'aura', { onPart: true, rate: 4, color: 0x1ab8ff, color2: 0x061a2a });

// ---- ITS OWN TRICKS
act('Overload', 2.4, [
  { p: 'Reactor', k: 'rot', ax: [0, 0, 1], a: Math.PI * 10, c: 'ramp', t0: 0, t1: 2.4 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 14, t0: 0.2, t1: 2.0 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.2, c: 'hold', t0: 0, t1: 2.2 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.45, c: 'hold', t0: 0.2, t1: 2.2 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.7, c: 'hold', t0: 0, t1: 2.3 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.7, c: 'hold', t0: 0, t1: 2.3 },
]);
act('Ground Pound', 2.0, [
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'lift', a: 0.5, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'LegFP', k: 'rot', ax: [1, 0, 0], a: 1.0, c: 'bump', t0: 0, t1: 1.0 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.07, c: 'wave', f: 12, t0: 0.95, t1: 1.7 },
  { p: 'Reactor', k: 'rot', ax: [0, 0, 1], a: Math.PI * 4, c: 'ramp', t0: 0.9, t1: 2.0 },
]);
act('Discharge Roar', 2.2, [
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'Head', k: 'rot', ax: [0, 0, 1], a: 0.09, c: 'wave', f: 10, t0: 0.4, t1: 1.9 },
  { p: 'body', k: 'rot', ax: [1, 0, 0], a: 0.25, c: 'hold', t0: 0, t1: 2.1 },
  { p: 'WingN', k: 'rot', ax: [0, 0, 1], a: -0.5, c: 'wave', f: 6, t0: 0.3, t1: 2.0 },
  { p: 'WingP', k: 'rot', ax: [0, 0, 1], a: 0.5, c: 'wave', f: 6, t0: 0.3, t1: 2.0 },
  { p: 'Tail', k: 'rot', ax: [1, 0, 0], a: -0.4, c: 'hold', t0: 0, t1: 2.1 },
]);
act('Shoulder Charge', 1.8, [
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: 0.35, c: 'hold', t0: 0, t1: 0.7 },
  { p: 'Head', k: 'rot', ax: [1, 0, 0], a: -0.25, c: 'hold', t0: 0, t1: 1.7 },
  { p: 'body', k: 'rot', ax: [0, 1, 0], a: -0.6, c: 'bump', t0: 0.6, t1: 1.3 },
  { p: 'body', k: 'lift', a: 0.4, c: 'bump', t0: 0.6, t1: 1.2 },
  { p: 'LegFN', k: 'rot', ax: [1, 0, 0], a: 0.6, c: 'wave', f: 3, t0: 0, t1: 1.6 },
  { p: 'body', k: 'rot', ax: [0, 0, 1], a: 0.05, c: 'wave', f: 12, t0: 1.25, t1: 1.8 },
]);
// ==== MODEL END
