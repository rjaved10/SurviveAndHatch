// META {"name":"Lava Gear Box","rarity":"Gear Box","egg":"VolcanoBox","anim":"Egg","accent":"#ff7a1a","bg":"#1a1214","cam":[3.6,3.0,-6.2],"look":[0,1.2,0]}
// ==== MODEL START
// LAVA GEAR BOX (Config.Gear.Boxes.VolcanoBox - owner 2026-11-05: "treasure chest"): a chunky chest of dark volcanic
// rock, a rounded barrel lid, gold straps + corner caps, lava glowing out of the lid seam and through cracks, and a
// gold lock plate with a big lava gem. Bottom on y = 0, front = -Z. Static (no joints) - it's carried like an egg.
const PI = Math.PI;
const W = 2.5, DEP = 1.7, BH = 1.25, FOOT = 0.14; // body width (x), depth (z), body height, feet
const TOP = FOOT + BH; // where the lid sits
const R = DEP / 2; // lid radius (a half barrel along x)
const N = 9; // lid slabs round the arc
const ROCK = S(0x2b1d1a), ROCK2 = S(0x3a2722), ROCKD = S(0x1a110f);
const GOLD = S(0xd9962a), GOLDD = S(0x9a6414); // (antique warm gold: the lava is the star, not the gold)
const LAVA = G(0xff5a10), LAVA2 = G(0xffc04a), CORE = G(0xffe08a);

// --- FEET: 4 chunky rock blocks
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => put(root, box(0.42, FOOT + 0.02, 0.42), ROCKD, [sx * (W / 2 - 0.24), FOOT / 2, sz * (DEP / 2 - 0.24)]));

// --- BODY: a rock block, a slightly darker plinth band at the bottom
put(root, box(W, BH, DEP), ROCK, [0, FOOT + BH / 2, 0]);
put(root, box(W + 0.08, 0.2, DEP + 0.08), ROCKD, [0, FOOT + 0.1, 0]);
// rock "planks": raised slabs on the front + back faces between the straps (gives the chest its texture/shape)
[-1, 1].forEach((fz) => {
  [-0.98, 0, 0.98].forEach((x) => {
    [0.48, 0.92].forEach((y, i) => put(root, box(0.56, 0.36, 0.06), i ? ROCK2 : ROCK, [x, FOOT + y, fz * (DEP / 2 + 0.03)]));
  });
});
// side faces: two raised slabs + a gold handle ring
[-1, 1].forEach((sx) => {
  [0.48, 0.92].forEach((y, i) => put(root, box(0.06, 0.36, 1.1), i ? ROCK2 : ROCK, [sx * (W / 2 + 0.03), FOOT + y, 0]));
  // a HANGING RING HANDLE: two mount blocks, and a chunky ring swinging out from them (tilted away from the side)
  [-0.26, 0.26].forEach((z) => put(root, box(0.16, 0.2, 0.16), GOLDD, [sx * (W / 2 + 0.1), FOOT + 0.98, z]));
  const hx = sx * (W / 2 + 0.2), tilt = -sx * 0.35;
  const ring = (size, pos) => put(root, box(size[0], size[1], size[2]), GOLD, [hx + sx * (FOOT + 0.98 - pos[1]) * 0.36, pos[1], pos[2]], [0, 0, tilt]);
  ring([0.12, 0.12, 0.64], [0, FOOT + 0.52, 0]);
  ring([0.12, 0.44, 0.12], [0, FOOT + 0.72, -0.26]);
  ring([0.12, 0.44, 0.12], [0, FOOT + 0.72, 0.26]);
});

// --- LAVA CRACKS (owner: the even zig-zags "just look like a lightning bolt"): real fissures - an IRREGULAR
// wandering line, THICK in the middle and TAPERING to points, a couple of short BRANCHES, and a dark SCORCHED groove
// round the glow. face "z" = front/back at depth z (points [x, y]); face "x" = a side at x (points [z, y])
const SCORCH = S(0x120a08);
const seg = (face, at, a, b, w, mat, depth, off) => {
  const len = Math.hypot(b[0] - a[0], b[1] - a[1]) + w * 0.7, ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const um = (a[0] + b[0]) / 2, vm = (a[1] + b[1]) / 2, o = Math.sign(at) * (off || 0);
  if (face === "z") put(root, box(len, w, depth), mat, [um, vm, at + o], [0, 0, ang]);
  else put(root, box(depth, w, len), mat, [at + o, vm, um], [-ang, 0, 0]);
};
// pts = the main line; wMax = its thickest glow; branches = [[from point index, [u, v], [u, v]...], ...]
const fissure = (face, at, pts, wMax, branches) => {
  const line = (P, wm) => {
    const n = P.length - 1;
    for (let k = 0; k < n; k++) {
      const w = wm * (0.3 + 0.7 * Math.sin(PI * (k + 0.5) / n)); // thick middle, thin tips
      seg(face, at, P[k], P[k + 1], w + 0.07, SCORCH, 0.05, -0.012); // the scorched groove (behind, wider)
      seg(face, at, P[k], P[k + 1], w, LAVA, 0.07, 0); // the lava
    }
  };
  line(pts, wMax);
  (branches || []).forEach(([from, ...rest]) => line([pts[from], ...rest], wMax * 0.55));
};
const F = -(DEP / 2 + 0.07), BK = DEP / 2 + 0.07, Y0 = FOOT;
fissure("z", F, [[-1.12, Y0 + 0.24], [-1.0, Y0 + 0.4], [-0.96, Y0 + 0.62], [-0.86, Y0 + 0.74], [-0.9, Y0 + 0.98], [-0.84, Y0 + 1.12]], 0.15,
  [[2, [-1.1, Y0 + 0.74], [-1.16, Y0 + 0.86]], [3, [-0.76, Y0 + 0.66]]]); // front left panel
fissure("z", F, [[1.08, Y0 + 0.2], [1.02, Y0 + 0.36], [0.92, Y0 + 0.5], [0.96, Y0 + 0.7], [1.06, Y0 + 0.86]], 0.14,
  [[2, [0.8, Y0 + 0.44]], [3, [1.12, Y0 + 0.66]]]); // front right panel
fissure("z", BK, [[-0.36, Y0 + 0.2], [-0.24, Y0 + 0.38], [-0.04, Y0 + 0.5], [0.0, Y0 + 0.74], [0.16, Y0 + 0.88], [0.12, Y0 + 1.1]], 0.16,
  [[2, [-0.2, Y0 + 0.66], [-0.3, Y0 + 0.8]], [4, [0.34, Y0 + 0.96]]]); // back
fissure("x", -(W / 2 + 0.07), [[0.46, Y0 + 0.2], [0.56, Y0 + 0.4], [0.72, Y0 + 0.52], [0.66, Y0 + 0.78], [0.72, Y0 + 1.04]], 0.14,
  [[2, [0.56, Y0 + 0.66]]]); // sides: the back half, clear of the handle
fissure("x", W / 2 + 0.07, [[0.7, Y0 + 0.22], [0.6, Y0 + 0.42], [0.66, Y0 + 0.62], [0.52, Y0 + 0.8], [0.58, Y0 + 1.04]], 0.14,
  [[2, [0.76, Y0 + 0.74]]]);

// --- THE LAVA SEAM: lava glowing out between the body and the lid, all the way round
put(root, box(W + 0.04, 0.09, DEP + 0.04), LAVA2, [0, TOP + 0.02, 0]);

// --- THE LID: a solid half-barrel core + an outer shell of slabs round the arc (rock, alternating shades)
for (let j = 0; j < 5; j++) {
  const h0 = (j / 5) * (R - 0.1), h1 = ((j + 1) / 5) * (R - 0.1), hm = (h0 + h1) / 2;
  const d = 2 * Math.sqrt(Math.max((R - 0.12) ** 2 - hm * hm, 0.01));
  put(root, box(W - 0.06, h1 - h0 + 0.02, d), ROCK, [0, TOP + 0.08 + hm, 0]);
}
const arc = (mat, w, x, r, th, alt) => {
  const L = 2 * r * Math.tan(PI / (2 * N)) + 0.04;
  for (let k = 0; k < N; k++) {
    const a = ((k + 0.5) / N) * PI; // 0 = back, PI = front
    put(root, box(w, th, L), alt && k % 2 ? alt : mat, [x, TOP + 0.08 + r * Math.sin(a) - th / 2, r * Math.cos(a)], [PI / 2 - a, 0, 0]);
  }
};
arc(ROCK2, W, 0, R, 0.16, ROCK); // the lid's skin
// gold straps over the lid + down the body (front and back) at x = +-0.62
[-0.62, 0.62].forEach((x) => {
  arc(GOLD, 0.3, x, R + 0.05, 0.12);
  [-1, 1].forEach((fz) => put(root, box(0.3, BH - 0.1, 0.1), GOLD, [x, FOOT + BH / 2 + 0.05, fz * (DEP / 2 + 0.06)]));
  // rivets on the straps
  [0.42, 0.95].forEach((y) => [-1, 1].forEach((fz) => put(root, box(0.11, 0.11, 0.06), GOLDD, [x, FOOT + y, fz * (DEP / 2 + 0.13)], [0, 0, PI / 4])));
});
// gold rim along the lid's bottom edge (front + back) and its ends
[-1, 1].forEach((fz) => put(root, box(W + 0.1, 0.14, 0.12), GOLD, [0, TOP + 0.12, fz * (DEP / 2 + 0.02)]));
[-1, 1].forEach((sx) => arc(GOLDD, 0.1, sx * (W / 2 - 0.02), R + 0.02, 0.1));
// gold corner caps on the body
[[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(([sx, sz]) => {
  put(root, box(0.2, BH + 0.06, 0.2), GOLD, [sx * (W / 2 - 0.02), FOOT + BH / 2, sz * (DEP / 2 - 0.02)]);
  put(root, box(0.28, 0.12, 0.28), GOLDD, [sx * (W / 2 - 0.02), FOOT + 0.06, sz * (DEP / 2 - 0.02)]);
});
// lava drips oozing out of the seam (front)
[[-1.0, 0.26], [-0.25, 0.18], [0.35, 0.3], [1.0, 0.2]].forEach(([x, l]) => {
  put(root, box(0.12, l, 0.06), LAVA2, [x, TOP - l / 2, -(DEP / 2 + 0.05)]);
  put(root, box(0.14, 0.12, 0.08), LAVA, [x, TOP - l, -(DEP / 2 + 0.05)], [0, 0, PI / 4]);
});
// a lava FISSURE across the top of the lid (same look: wandering, tapering, branching, scorched edges)
{
  const yT = TOP + 0.08 + R + 0.01;
  const flatSeg = (a2, b2, w, mat, h, dy) => {
    const len = Math.hypot(b2[0] - a2[0], b2[1] - a2[1]) + w * 0.7;
    put(root, box(len, h, w), mat, [(a2[0] + b2[0]) / 2, yT + dy, (a2[1] + b2[1]) / 2], [0, -Math.atan2(b2[1] - a2[1], b2[0] - a2[0]), 0]);
  };
  const lidLine = (P, wm) => {
    for (let k = 0; k < P.length - 1; k++) {
      const w = wm * (0.3 + 0.7 * Math.sin(PI * (k + 0.5) / (P.length - 1)));
      flatSeg(P[k], P[k + 1], w + 0.07, SCORCH, 0.05, -0.012);
      flatSeg(P[k], P[k + 1], w, LAVA, 0.08, 0);
    }
  };
  const P = [[-1.14, 0.06], [-0.98, -0.02], [-0.86, 0.1], [-0.4, 0.0], [-0.22, -0.12], [0.24, -0.04], [0.4, 0.1], [0.86, 0.02], [1.12, 0.12]];
  lidLine(P, 0.17);
  lidLine([P[2], [-0.74, 0.3]], 0.09);
  lidLine([P[5], [0.1, -0.3], [0.04, -0.4]], 0.09);
}
// two OBSIDIAN spikes breaking out of the lid's back corners (volcanic), lava glowing at their roots
[-1, 1].forEach((sx) => {
  const bx = sx * (W / 2 - 0.3), bz = R * 0.55;
  put(root, box(0.3, 0.12, 0.3), LAVA, [bx, TOP + 0.08 + R * 0.84, bz]);
  spike(root, [bx, TOP + 0.08 + R * 0.78, bz], [sx * 0.35, 1, 0.45], 0.62, 0.17, ROCKD, 4);
  spike(root, [bx + sx * 0.14, TOP + 0.08 + R * 0.7, bz - 0.12], [sx * 0.8, 0.8, 0.2], 0.36, 0.1, ROCKD, 4);
});

// ...and a THIRD, biggest spike in the middle of the back: a crown-like silhouette (spiky chest = gear)
put(root, box(0.42, 0.14, 0.4), LAVA, [0, TOP + 0.08 + R * 0.86, R * 0.5]);
spike(root, [0, TOP + 0.08 + R * 0.8, R * 0.5], [0, 1, 0.42], 1.0, 0.25, ROCKD, 4);
spike(root, [0.16, TOP + 0.08 + R * 0.74, R * 0.4], [0.7, 0.9, 0.3], 0.42, 0.11, ROCKD, 4);
spike(root, [-0.16, TOP + 0.08 + R * 0.74, R * 0.4], [-0.7, 0.9, 0.3], 0.42, 0.11, ROCKD, 4);

// --- THE LOCK: a gold plate straddling the seam (front), a big lava gem, a keyhole under it
const LZ = -(DEP / 2 + 0.1);
put(root, box(0.78, 0.9, 0.1), GOLD, [0, TOP - 0.05, LZ]);
put(root, box(0.64, 0.76, 0.06), GOLDD, [0, TOP - 0.05, LZ - 0.06]);
put(root, box(0.5, 0.5, 0.16), LAVA, [0, TOP + 0.06, LZ - 0.13], [0, 0, PI / 4]); // the gem (a big diamond)
put(root, box(0.28, 0.28, 0.18), CORE, [0, TOP + 0.06, LZ - 0.18], [0, 0, PI / 4]);
put(root, box(0.1, 0.1, 0.05), ROCKD, [0, TOP - 0.34, LZ - 0.1]);
put(root, box(0.05, 0.12, 0.05), ROCKD, [0, TOP - 0.41, LZ - 0.1]);
// gold wings on the plate
[-1, 1].forEach((sx) => put(root, box(0.22, 0.14, 0.08), GOLD, [sx * 0.48, TOP + 0.12, LZ + 0.02], [0, 0, sx * 0.4]));
// ==== MODEL END
