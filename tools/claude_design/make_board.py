"""python make_board.py pets/<Pet>.js <out.dc.html>
Wraps pet_lib.js + one pet's MODEL code into a Claude Design board: a three.js turntable with the stud shader,
the pet's own idle motion (legs step, wings lift, heads nod, tails flick) and a rarity colour badge."""
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
src, out = sys.argv[1], sys.argv[2]
code = open(src, encoding="utf-8").read()
meta = json.loads(re.search(r"// META (\{.*\})", code).group(1))
lib = open(os.path.join(HERE, "pet_lib.js"), encoding="utf-8").read()
RAR = {"Common": "#b8c2cc", "Uncommon": "#6ee36e", "Rare": "#4fa8ff", "Epic": "#c46bff", "Legendary": "#ffc23d",
       "Mythic": "#ff4f7a", "Cosmic": "#7d7bff", "Secret": "#ffffff", "Omega": "#ff2d2d"}
rc = RAR.get(meta["rarity"], "#ffffff")

html = r"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>%(name)s 3D model</title>
<script src="./support.js"></script>
<script src="/_blob/b9c8a47b0fa71237546442a6b93157b6"></script>
</head>
<body>
<x-dc>
<helmet>
<link href="https://fonts.googleapis.com/css2?family=Lilita+One&amp;family=Nunito:wght@600;800&amp;display=swap" rel="stylesheet">
<style>body{margin:0}</style>
</helmet>
<div style="width: 1000px; height: 760px; position: relative; overflow: hidden; background: %(bg)s; font-family: 'Nunito', sans-serif; color: #eef2f7">
<canvas ref="{{setCanvas}}" aria-label="%(name)s 3D model - drag to turn it" role="img" style="position: absolute; inset: 0; width: 1000px; height: 760px; display: block; cursor: grab; touch-action: none"></canvas>
<div style="position: absolute; left: 30px; top: 24px; display: flex; flex-direction: column; gap: 6px; pointer-events: none">
<h1 style="margin: 0; font-family: 'Lilita One', sans-serif; font-size: 46px; line-height: 1; color: #ffffff">%(name)s</h1>
<span style="font-family: 'Lilita One', sans-serif; font-size: 18px; color: %(rc)s">%(rarityU)s · %(eggU)s EGG · drag to turn</span>
</div>
<div style="position: absolute; right: 26px; bottom: 22px; display: flex; gap: 10px">
<button type="button" onClick="{{toggleSpin}}" style="all: unset; cursor: pointer; min-height: 44px; padding: 0 18px; display: flex; align-items: center; border-radius: 999px; background: %(accent)s; color: #141414; font-family: 'Lilita One', sans-serif; font-size: 18px">{{spinLabel}}</button>
<button type="button" onClick="{{nextAct}}" style="all: unset; cursor: pointer; min-height: 44px; padding: 0 18px; display: flex; align-items: center; border-radius: 999px; background: rgba(0,0,0,0.35); border: 2px solid %(accent)s; color: #ffffff; font-family: 'Lilita One', sans-serif; font-size: 18px">{{actLabel}}</button>
<button type="button" onClick="{{toggleWalk}}" style="all: unset; cursor: pointer; min-height: 44px; padding: 0 18px; display: flex; align-items: center; border-radius: 999px; background: rgba(0,0,0,0.35); border: 2px solid %(accent)s; color: %(accent)s; font-family: 'Lilita One', sans-serif; font-size: 18px">{{walkLabel}}</button>
</div>
</div>
</x-dc>
<script type="text/x-dc" data-dc-script data-props='{"studSize":{"editor":"range","default":2.4,"min":1.2,"max":4,"step":0.1},"$preview":{"width":1000,"height":760}}'>
class Component extends DCLogic {
  constructor(props) {
    super(props);
    this.state = { spin: true, walk: false, act: '' };
    this.spin = true; this.walk = false; this.auto = true;
    this.setCanvas = (el) => { if (el && el !== this.canvas) { this.canvas = el; this.tryInit(); } };
  }
  componentDidMount() { this.tryInit(); }
  componentWillUnmount() { this.dead = true; if (this.raf) cancelAnimationFrame(this.raf); if (this.renderer) this.renderer.dispose(); }
  componentDidUpdate() { if (this.studU) this.studU.value = this.props.studSize ?? 2.4; }
  tryInit() {
    if (this.ready || !this.canvas) return;
    if (!window.THREE) { setTimeout(() => this.tryInit(), 100); return; }
    this.ready = true;
    this.build();
  }
  build() {
    const T = window.THREE;
    const cv = this.canvas, W = 1000, H = 760;
    const r = new T.WebGLRenderer({ canvas: cv, antialias: true });
    r.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    r.setSize(W, H, false);
    r.outputEncoding = T.sRGBEncoding;
    r.toneMapping = T.ACESFilmicToneMapping;
    this.renderer = r;
    const scene = new T.Scene();
    scene.background = new T.Color('%(bg)s');
    const cam = new T.PerspectiveCamera(36, W / H, 0.1, 200);
    cam.position.set(%(cam)s);
    cam.lookAt(%(look)s);
    scene.add(new T.HemisphereLight(0xdfe8ff, 0x2a2a22, 0.85));
    const key = new T.DirectionalLight(0xffffff, 1.2); key.position.set(6, 12, 10); scene.add(key);
    const fill = new T.DirectionalLight(0xbcd0ff, 0.4); fill.position.set(-9, 5, 7); scene.add(fill);
    const rim = new T.PointLight('%(accent)s', 1.6, 30); rim.position.set(-5, 8, -6); scene.add(rim);
    this.studU = { value: this.props.studSize ?? 2.4 };
    const studU = this.studU;
    const studify = (mat) => {
      mat.flatShading = true;
      mat.onBeforeCompile = (sh) => {
        sh.uniforms.uStud = studU;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSP = position;');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vSP;\nuniform float uStud;').replace('#include <color_fragment>', [
          '#include <color_fragment>',
          'vec3 fnS = normalize(cross(dFdx(vSP), dFdy(vSP)));',
          'vec3 anS = abs(fnS);',
          'vec2 suv = (anS.x > anS.y && anS.x > anS.z) ? vSP.zy : ((anS.y > anS.z) ? vSP.xz : vSP.xy);',
          'suv *= uStud;',
          'vec2 fc = fract(suv); vec2 cell = fc - 0.5; float dS = length(cell);',
          'float disk = 1.0 - smoothstep(0.26, 0.30, dS);',
          'float edge = smoothstep(0.17, 0.27, dS) * disk;',
          'float lit = dot(cell / max(dS, 0.001), vec2(-0.707, 0.707));',
          'float seam = 1.0 - smoothstep(0.0, 0.035, min(min(fc.x, 1.0 - fc.x), min(fc.y, 1.0 - fc.y)));',
          'diffuseColor.rgb *= 1.0 + disk * 0.07 + edge * lit * 0.42 - seam * 0.16;',
        ].join('\n'));
      };
      return mat;
    };
    const lin = (hex) => new T.Color(hex).convertSRGBToLinear();
    const cache = {};
    const S = (hex) => cache['S' + hex] || (cache['S' + hex] = studify(new T.MeshStandardMaterial({ color: lin(hex), roughness: 0.45, metalness: 0.08 })));
    const P = (hex) => cache['P' + hex] || (cache['P' + hex] = new T.MeshStandardMaterial({ color: lin(hex), roughness: 0.25, metalness: 0.0, flatShading: false }));
    const G = (hex) => cache['G' + hex] || (cache['G' + hex] = new T.MeshBasicMaterial({ color: lin(hex) }));
    // (the pet's own code runs in its own scope: its names never clash with the board's)
    const { root, parts, acts, actEnv, fxs } = (() => {
%(lib)s
%(model)s
      return { root, parts, acts, actEnv, fxs };
    })();
    const turn = new T.Group(); scene.add(turn); turn.add(root);
    const bb = new T.Box3().setFromObject(root); const hc = (bb.min.y + bb.max.y) / 2;
    const flyer = bb.min.y > 0.6; // (hovers: moths, birds, jellies, ghosts)
    // a soft round floor shadow + rarity ring
    const fl = new T.Mesh(new T.CircleGeometry(4.2, 40), new T.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.22 }));
    fl.rotation.x = -Math.PI / 2; fl.position.y = 0.005; scene.add(fl);
    const ring = new T.Mesh(new T.TorusGeometry(4.0, 0.05, 6, 90), new T.MeshBasicMaterial({ color: '%(rc)s' }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.02; scene.add(ring);
    parts.forEach((p) => { p.rest = p.g.rotation.clone(); p.restPos = p.g.position.clone(); });
    // ---- VFX: the same numbers the game turns into ParticleEmitters (pet_lib.js fx / FX_PRESETS)
    const dotTex = (() => {
      const c = document.createElement('canvas'); c.width = c.height = 64;
      const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.35, 'rgba(255,255,255,0.7)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new T.CanvasTexture(c);
    })();
    const systems = (fxs || []).map((f) => {
      const holder = f.part === 'body' ? root : (parts.find((p) => p.name === f.part) || {}).g || root;
      const jp = holder.userData.joint || [0, 0, 0];
      const local = new T.Vector3(f.pos[0] - jp[0], f.pos[1] - jp[1], f.pos[2] - jp[2]);
      let box = null;
      if (f.onPart) { box = new T.Box3(); holder.updateMatrixWorld(true); const inv = new T.Matrix4().copy(holder.matrixWorld).invert(); holder.traverse((o) => { if (o.isMesh) { const b = new T.Box3().setFromObject(o).applyMatrix4(inv); box.union(b); } }); }
      const N = Math.min(120, Math.ceil(f.rate * f.life[1]) + 3);
      const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
      const geo = new T.BufferGeometry();
      geo.setAttribute('position', new T.BufferAttribute(pos, 3)); geo.setAttribute('color', new T.BufferAttribute(col, 3));
      const smoke = f.tex === 'smoke';
      const mat = new T.PointsMaterial({ map: dotTex, size: Math.max(f.size[0], f.size[1]) * 2.6 + 0.08, vertexColors: true, transparent: true, depthWrite: false, opacity: smoke ? 0.45 : 1, blending: smoke ? T.NormalBlending : T.AdditiveBlending });
      const pts = new T.Points(geo, mat); pts.frustumCulled = false; scene.add(pts);
      const ps = []; for (let i = 0; i < N; i++) ps.push({ age: 1e9, life: 1, p: new T.Vector3(), v: new T.Vector3() });
      return { f, holder, local, box, N, pos, col, geo, ps, acc: 0, c1: new T.Color(f.color), c2: new T.Color(f.color2 ?? f.color) };
    });
    this.systems = systems;
    const tmpV = new T.Vector3(), tmpC = new T.Color();
    const stepFx = (dt) => {
      systems.forEach((s) => {
        const f = s.f;
        s.acc += f.rate * dt;
        while (s.acc >= 1) {
          s.acc -= 1;
          const q = s.ps.find((x) => x.age >= x.life); if (!q) break;
          if (s.box) tmpV.set(s.box.min.x + Math.random() * (s.box.max.x - s.box.min.x), s.box.min.y + Math.random() * (s.box.max.y - s.box.min.y), s.box.min.z + Math.random() * (s.box.max.z - s.box.min.z));
          else tmpV.copy(s.local);
          q.p.copy(tmpV).applyMatrix4(s.holder.matrixWorld);
          const sp = f.speed[0] + Math.random() * (f.speed[1] - f.speed[0]);
          const a = (f.spread || 0) * Math.PI / 180;
          const th = Math.random() * a, ph = Math.random() * Math.PI * 2;
          q.v.set(Math.sin(th) * Math.cos(ph), Math.cos(th), Math.sin(th) * Math.sin(ph)).multiplyScalar(sp);
          q.age = 0; q.life = f.life[0] + Math.random() * (f.life[1] - f.life[0]);
        }
        s.ps.forEach((q, i) => {
          if (q.age < q.life) {
            q.age += dt;
            q.v.x += f.accel[0] * dt; q.v.y += f.accel[1] * dt; q.v.z += f.accel[2] * dt;
            q.p.addScaledVector(q.v, dt);
            const u = Math.min(1, q.age / q.life);
            const fade = (1 - u) * (1 - (f.alpha ? f.alpha[0] : 0));
            tmpC.copy(s.c1).lerp(s.c2, u).multiplyScalar(Math.max(0, fade));
            s.pos[i * 3] = q.p.x; s.pos[i * 3 + 1] = q.p.y; s.pos[i * 3 + 2] = q.p.z;
            s.col[i * 3] = tmpC.r; s.col[i * 3 + 1] = tmpC.g; s.col[i * 3 + 2] = tmpC.b;
          } else { s.pos[i * 3 + 1] = -999; }
        });
        s.geo.attributes.position.needsUpdate = true; s.geo.attributes.color.needsUpdate = true;
      });
    };
    let lastT = 0;
    let dragging = false, lastX = 0; this.yaw = -0.5; this.vel = 0;
    cv.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; this.yaw += dx * 0.008; this.vel = dx * 0.008; });
    const up = () => { dragging = false; }; cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
    const t0 = performance.now();
    this.now = () => (performance.now() - t0) / 1000;
    this.acts = acts; this.actI = -1; this.cur = null; this.nextAuto = 2.5;
    this.playAct = (i) => { if (!acts.length) return; this.actI = i %% acts.length; this.cur = { a: acts[this.actI], s: this.now() }; this.setState({ act: acts[this.actI].name }); };
    const qa = new T.Quaternion(), qe = new T.Quaternion(), ax = new T.Vector3(), eu = new T.Euler();
    const tick = () => {
      if (this.dead) return;
      const t = this.now();
      if (!dragging) { this.yaw += this.spin ? 0.005 : 0; this.yaw += this.vel; this.vel *= 0.92; }
      turn.rotation.y = this.yaw;
      const w = this.walk ? 1 : 0;
      // the trick being played (same curves as the game)
      let cur = this.cur;
      if (cur && t - cur.s > cur.a.dur) { this.cur = cur = null; this.nextAuto = t + 2.2; }
      if (!cur && this.auto && t > this.nextAuto) { this.playAct(this.actI + 1); cur = this.cur; }
      const at = cur ? t - cur.s : 0;
      const rotOf = (name) => {
        qa.identity(); let lift = 0;
        if (!cur) return lift;
        cur.a.tracks.forEach((tr) => {
          if (tr.p !== name) return;
          const v = tr.a * actEnv(tr, at);
          if (tr.k === 'lift') lift += v;
          else { ax.set(tr.ax[0], tr.ax[1], tr.ax[2]).normalize(); qe.setFromAxisAngle(ax, v); qa.multiply(qe); }
        });
        return lift;
      };
      const lift = rotOf('body');
      const bob = Math.abs(Math.sin(t * 6)) * 0.08 * w + Math.sin(t * 1.6) * 0.03;
      root.quaternion.copy(qa);
      const pv = new T.Vector3(0, -hc, 0).applyQuaternion(qa);
      root.position.set(pv.x, hc + pv.y + lift + bob, pv.z);
      parts.forEach((p) => {
        const m = p.motion, g = p.g;
        eu.copy(p.rest);
        if (m.type === 'leg') eu.x = p.rest.x + Math.sin(t * 7 + (m.phase || 0) * Math.PI / 2) * 0.6 * w;
        else if (m.type === 'wing') eu.z = p.rest.z - (m.sd || 1) * (flyer ? 0.18 + 0.42 * Math.sin(t * 7.5 + (m.phase || 0)) : 0.06 + 0.08 * Math.sin(t * 2.4 * (1 + w))); // (flyers really flap - same as the game)
        else if (m.type === 'move') {
          const a = Math.sin(t * (m.speed || 1) + (m.phase || 0)) * (m.amp || 0) + t * (m.spin || 0);
          eu.set(p.rest.x + a * (m.axis[0] || 0), p.rest.y + a * (m.axis[1] || 0), p.rest.z + a * (m.axis[2] || 0));
        }
        g.quaternion.setFromEuler(eu);
        const pl = rotOf(p.name); // (a lift on one part raises just that part)
        g.quaternion.multiply(qa);
        g.position.set(p.restPos.x, p.restPos.y + pl, p.restPos.z);
      });
      ring.rotation.z = t * 0.2;
      turn.updateMatrixWorld(true);
      { let left = Math.min(0.5, t - lastT); while (left > 1e-4) { const d = Math.min(0.05, left); stepFx(d); left -= d; } } lastT = t; // (sub-steps: a slow frame still looks right)
      r.render(scene, cam);
      this.raf = requestAnimationFrame(tick);
    };
    tick();
  }
  renderVals() {
    return {
      setCanvas: this.setCanvas,
      spinLabel: this.state.spin ? 'Stop spin' : 'Spin',
      walkLabel: this.state.walk ? 'Idle' : 'Walk',
      actLabel: this.state.act ? 'Trick: ' + this.state.act : 'Next trick',
      nextAct: () => { if (this.playAct) this.playAct(this.actI + 1); },
      toggleSpin: () => { this.spin = !this.state.spin; this.setState({ spin: this.spin }); },
      toggleWalk: () => { this.walk = !this.state.walk; this.setState({ walk: this.walk }); },
    };
  }
}
</script>
</body>
</html>
"""
model = code[code.index("// ==== MODEL START"):code.index("// ==== MODEL END") + len("// ==== MODEL END")]
ind = lambda s: "\n".join(("    " + l) if l.strip() else l for l in s.splitlines())
page = html % {
    "name": meta["name"], "bg": meta.get("bg", "#16201a"), "rc": rc, "rarityU": meta["rarity"].upper(),
    "eggU": meta["egg"].upper(), "accent": meta.get("accent", "#ffffff"),
    "cam": ", ".join(map(str, meta.get("cam", [0, 3, 10]))), "look": ", ".join(map(str, meta.get("look", [0, 1.5, 0]))),
    "lib": ind(lib), "model": ind(model),
}
open(out, "w", encoding="utf-8").write(page)
print("wrote", out)
# + a plain local preview page (same scene, a tiny stand-in for DCLogic) for quick checks in a browser
cls = page[page.index("class Component"):page.index("</script>", page.index("class Component"))]
prev = """<!doctype html><html><head><meta charset="utf-8"><title>%s preview</title>
<script src="https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js"></script></head>
<body style="margin:0;background:#111"><canvas id="c" style="width:100vw;height:76vw;max-height:100vh;object-fit:contain;display:block"></canvas>
<script>class DCLogic{constructor(p){this.props=p||{};this.state={}}setState(s){Object.assign(this.state,s)}}
%s
const c=new Component({});window.comp=c;c.setCanvas(document.getElementById('c'));
window.setYaw=(y)=>{c.spin=false;c.yaw=y;c.vel=0};window.play=(i)=>{c.auto=false;c.playAct(i)};window.noAuto=()=>{c.auto=false};</script></body></html>""" % (meta["name"], cls)
open(out.replace(".dc.html", ".preview.html"), "w", encoding="utf-8").write(prev)
