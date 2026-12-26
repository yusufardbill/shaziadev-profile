// Empat papan di layar pertama: satu aplikasi terpisah jadi tampilan, kode, database, dan server,
// lalu garis pemeriksa lewat dan baris yang salah menyala. Ukurannya sama dengan design/landing-v3/boards.py,
// supaya gambar diam dan versi hidupnya berimpit.
import { AmbientLight, BoxGeometry, CanvasTexture, Color, CylinderGeometry, DirectionalLight, Euler, Group, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, NoToneMapping, PCFShadowMap, PerspectiveCamera, PlaneGeometry, Raycaster, SRGBColorSpace, Scene, ShadowMaterial, TextureLoader, Vector2, Vector3, WebGLRenderer } from 'three';
import type { BufferGeometry, Material, Object3D, Texture } from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { tooSlow } from '../lib/pace';

export interface BoardsHandle {
  play(): void;
  /** Lompat ke posisi akhir. */
  finish(): void;
  /** Berhenti dan lepaskan memori GPU. */
  stop(): void;
}

const W = 4, H = 3.6, T = .16, D = .62;                       // sama dengan gambar diam dari Blender
const clamp = (x: number) => Math.min(1, Math.max(0, x));
const inOut = (x: number) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
const out = (x: number) => 1 - Math.pow(1 - x, 4);
const span = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
const END = 4.3;

export async function createBoards(
  canvas: HTMLCanvasElement,
  textures: { ui: string; code: string; db: string; bad: string },
  labels: string[],
): Promise<BoardsHandle> {
  const tall = matchMedia('(max-width: 60rem)').matches;
  const G = tall ? 5 : 3.7, yaw = (tall ? -30 : 52) * Math.PI / 180, el = (tall ? 36 : 13) * Math.PI / 180;
  const ys = [0, G, 2 * G, 3 * G];
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace; renderer.toneMapping = NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();

  const loader = new TextureLoader(), aniso = renderer.capabilities.getMaxAnisotropy();
  const tex = async (u: string) => { const t = await loader.loadAsync(u); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso; return t; };
  const [tUi, tCode, tDb, tBad] = await Promise.all([textures.ui, textures.code, textures.db, textures.bad].map(tex));
  await document.fonts.load('800 100px "Rethink Sans Variable"');

  const std = (c: string, r = .5) => new MeshStandardMaterial({ color: c, roughness: r, metalness: 0 });
  const M = { edge: std('#f7fbf8'), mint: std('#7fe3ac'), dark: std('#8db3a0'), bay: std('#cfe5d9'), slot: std('#abccba'), vent: std('#1c4d38'), line: std('#cfe5d9') };
  const picture = (map: Texture) => new MeshStandardMaterial({ map, color: new Color(.36, .36, .38), emissive: '#ffffff', emissiveMap: map, emissiveIntensity: .66, roughness: 1 });
  const add = (p: Object3D, g: BufferGeometry, m: Material, x: number, y: number, z: number, shadow = true) => { const o = new Mesh(g, m); o.position.set(x, y, z); o.castShadow = shadow; o.receiveShadow = true; p.add(o); return o; };

  const boards = [0, 1, 2, 3].map((i) => { const g = new Group(); g.userData.i = i; scene.add(g); return g; });
  const faceGeo = new PlaneGeometry(W - .09, H - .09).rotateX(Math.PI / 2);
  [[M.edge, tUi], [M.mint, tCode], [M.edge, tDb]].forEach(([m, t], i) => {
    add(boards[i], new RoundedBoxGeometry(W, T, H, 3, .03), m, 0, 0, H / 2);
    add(boards[i], faceGeo, picture(t), 0, -T / 2 - .006, H / 2, false);
  });
  // Baris yang salah: potongan gambar yang sama dalam warna merah, dibuka dari kiri di atas yang polos.
  const h = H - .09, sh = h * 60 / 900, sz = H - .045 - h * (405 + 30) / 900;
  const bad = add(boards[1], new PlaneGeometry(W - .09, sh).rotateX(Math.PI / 2), picture(tBad), 0, -T / 2 - .012, sz, false);
  const wipe = (p: number) => { p = Math.max(.0001, p); bad.visible = p > .001; bad.scale.x = p; bad.position.x = -(W - .09) / 2 * (1 - p); tBad.repeat.x = p; };

  // Rangka server.
  const S = boards[3], f = -T / 2, leds: { m: MeshBasicMaterial; r: number; k: number }[] = [];
  add(S, new RoundedBoxGeometry(W, D, H, 3, .05), M.dark, 0, D / 2 - T / 2, H / 2);
  for (let r = 0; r < 6; r++) {
    const z = .34 + r * .585;
    add(S, new RoundedBoxGeometry(W - .36, .1, .47, 2, .025), M.bay, 0, f - .02, z);
    if (r % 3 === 2) for (let k = 0; k < 26; k++) add(S, new BoxGeometry(.052, .05, .3), M.vent, -1.52 + k * .098, f - .075, z, false);
    else for (let k = 0; k < 5; k++) add(S, new RoundedBoxGeometry(.5, .06, .33, 2, .02), M.slot, -1.42 + k * .57, f - .07, z, false);
    for (let k = 0; k < 2; k++) { const m = new MeshBasicMaterial({ color: '#f6cf3c' }); add(S, new BoxGeometry(.09, .05, .09), m, 1.45 + k * .18, f - .08, z, false); leds.push({ m, r, k }); }
  }

  // Batang penghubung antarpapan.
  const rodGeo = new CylinderGeometry(.018, .018, 1, 12), rods: { o: Mesh; i: number }[] = [];
  for (const [x, z] of [[tall ? W / 2 - .09 : -W / 2 + .09, H - .09], [W / 2 - .09, .09], [-W / 2 + .09, .09]])
    for (let i = 0; i < 3; i++) { const o = add(scene, rodGeo, M.line, x, 0, z); rods.push({ o, i }); }

  // Nama di lantai, digambar dari teks halaman supaya ikut bahasanya.
  const names = labels.map((n, i) => {
    const px = 256, c = document.createElement('canvas'), x = c.getContext('2d')!, font = `800 ${px}px "Rethink Sans Variable"`;
    x.font = font; if ('letterSpacing' in x) x.letterSpacing = '-7px';
    const w = Math.ceil(x.measureText(n).width) + 40; c.width = w; c.height = 340;
    x.font = font; if ('letterSpacing' in x) x.letterSpacing = '-7px'; x.fillStyle = '#f7fbf8'; x.textBaseline = 'alphabetic'; x.fillText(n, 16, 256);
    const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace; t.anisotropy = aniso;
    const k = (tall ? .6 : .74) / px, m = new MeshBasicMaterial({ map: t, transparent: true, opacity: 0, depthWrite: false });
    const o = new Mesh(new PlaneGeometry(w * k, 340 * k), m);
    const bx = tall ? -W / 2 + .3 + (w * k) / 2 : W / 2 - .45 - (w * k) / 2;
    o.position.set(bx, ys[i] - T / 2 - .86 + (256 - 170) * k, .006); o.renderOrder = 2; scene.add(o); return o;
  });

  // Garis pemeriksa: bidang tipis yang berjalan menembus semua lapisan.
  const beam = new Group(); scene.add(beam);
  const sheet = new Mesh(new PlaneGeometry(W + .34, H + .1).rotateX(Math.PI / 2), new MeshBasicMaterial({ color: '#78e4a8', transparent: true, opacity: 0, side: 2, depthWrite: false }));
  sheet.position.z = (H + .1) / 2; sheet.renderOrder = 3; beam.add(sheet);
  const rim = new MeshBasicMaterial({ color: '#d6ffe6', transparent: true, opacity: 0 });
  [[W + .34, .03, 0, H + .1], [W + .34, .03, 0, .02], [.03, H + .1, -(W + .34) / 2, (H + .1) / 2], [.03, H + .1, (W + .34) / 2, (H + .1) / 2]].forEach(([w, hh, x, z]) => { const o = new Mesh(new BoxGeometry(w, .03, hh), rim); o.position.set(x, 0, z); beam.add(o); });

  const floor = new Mesh(new PlaneGeometry(80, 80), new ShadowMaterial({ opacity: .42, color: '#03140c' }));
  floor.receiveShadow = true; scene.add(floor);
  scene.add(new AmbientLight('#fff8ee', 1.35));
  const sun = new DirectionalLight('#ffffff', 2.2), rad = Math.PI / 180, mid = new Vector3(0, ys[3] / 2, 0);
  const dir = new Vector3(0, 0, 1).applyEuler(new Euler(50 * rad, (tall ? -14 : 14) * rad, (tall ? -28 : 24) * rad, 'ZYX'));
  sun.position.copy(mid).addScaledVector(dir, 25); sun.target.position.copy(mid); scene.add(sun, sun.target);
  sun.castShadow = true; const R = tall ? 11 : 9; Object.assign(sun.shadow.camera, { left: -R, right: R, top: R, bottom: -R, near: 1, far: 60 });
  sun.shadow.mapSize.set(2048, 2048); sun.shadow.radius = 5; sun.shadow.bias = -.0006; sun.shadow.normalBias = .02;

  const cam = new PerspectiveCamera(27, 1, 1, 90); cam.up.set(0, 0, 1);
  const target = new Vector3(0, ys[3] / 2, H / 2), d = new Vector3(Math.sin(yaw) * Math.cos(el), -Math.cos(yaw) * Math.cos(el), Math.sin(el));
  cam.position.copy(target).addScaledVector(d, 30); cam.lookAt(target); cam.updateMatrixWorld();
  // Aturan bingkai yang sama dengan gambar diam.
  function fit() {
    const w = canvas.clientWidth, hh = canvas.clientHeight; if (!w) return;
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2)); renderer.setSize(w, hh, false);
    cam.aspect = w / hh; cam.updateProjectionMatrix();
    let a = 9, b = -9, c = 9, e = -9; const v = new Vector3();
    for (const y of [ys[0] - .9, ys[3] + .5]) for (const x of [-W / 2, W / 2]) for (const z of [0, H]) { v.set(x, y, z).project(cam); a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.y); e = Math.max(e, v.y); }
    const k = .965 / Math.max((b - a) / 2, (e - c) / 2);
    cam.projectionMatrix.premultiply(new Matrix4().set(k, 0, 0, -k * (a + b) / 2, 0, k, 0, -k * (c + e) / 2, 0, 0, 1, 0, 0, 0, 0, 1)); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert();
  }

  const lift = [0, 0, 0, 0]; let hover = -1;
  const yellow = new Color('#f6cf3c'), red = new Color('#f04a22'), off = new Color('#7d8f5a');
  function pose(t: number, wall: number) {
    const y = ys.map((v, i) => { const p = inOut(span(t, .45 + (3 - i) * .1, 1.75 + (3 - i) * .1)); return i * (T + .02) + (v - i * (T + .02)) * p; });
    boards.forEach((g, i) => { g.position.y = y[i]; g.position.z = lift[i]; });
    rods.forEach(({ o, i }) => { const a = y[i] + T / 2, b = y[i + 1] - T / 2, l = Math.max(.001, b - a); o.position.y = (a + b) / 2; o.scale.y = l; o.visible = l > .05; });
    names.forEach((o, i) => { o.material.opacity = out(span(t, 1.35 + i * .12, 1.85 + i * .12)); });
    const s = span(t, 2.1, 3.9), by = ys[0] - 1 + (ys[3] + 1.4 - ys[0]) * (s * .85 + inOut(s) * .15), on = Math.sin(Math.PI * clamp(s)) ** .4;
    beam.position.y = by; beam.visible = s > 0 && s < 1; sheet.material.opacity = .16 * on; rim.opacity = on;
    const hit = (yy) => 2.1 + 1.8 * ((yy + 1) / (ys[3] + 1.4));
    wipe(out(span(t, hit(ys[1]), hit(ys[1]) + .5)));
    const bad3 = t > hit(ys[3]);
    leds.forEach(({ m, r, k }) => { const blink = Math.sin(wall * (1.3 + r * .37) + k * 2.1 + r) > .55 && t >= END; m.color.copy(r === 4 && bad3 ? red : blink ? off : yellow); });
  }

  let playing = false, visible = false, stopped = false, now = 0, last = 0, raf = 0, idle = 0;
  const gaps: number[] = [];
  const draw = (wall: number) => { pose(now, wall); renderer.render(scene, cam); };
  function finish() {
    if (stopped) return;
    playing = false; now = END; canvas.dataset.state = 'done'; draw(0);
  }
  function wake() {
    cancelAnimationFrame(raf); clearTimeout(idle);
    if (visible && !stopped) raf = requestAnimationFrame((ms) => { last = ms; raf = requestAnimationFrame(frame); });
  }
  function frame(ms: number) {
    if (stopped || !visible) return;
    const gap = ms - last; last = ms;
    if (playing) {
      gaps.push(gap); now += Math.min(50, gap) / 1000;
      if (now >= END || tooSlow(gaps)) finish();
    }
    let moving = false;
    lift.forEach((v, i) => { const g = i === hover ? .22 : 0; if (Math.abs(g - v) > .001) { lift[i] += (g - v) * Math.min(1, gap / 100); moving = true; } });
    draw(ms / 1000);
    // Setelah selesai cukup sekitar 6 gambar per detik untuk lampu server.
    if (playing || moving) raf = requestAnimationFrame(frame); else idle = window.setTimeout(wake, 160);
  }

  const ray = new Raycaster(), mouse = new Vector2();
  const setHover = (i: number) => { if (i !== hover) { hover = i; wake(); } };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType === 'touch' || playing) return;
    const r = canvas.getBoundingClientRect();
    mouse.set((e.clientX - r.left) / r.width * 2 - 1, -((e.clientY - r.top) / r.height * 2 - 1)); ray.setFromCamera(mouse, cam);
    let g: Object3D | null = ray.intersectObjects(boards, true)[0]?.object ?? null;
    while (g && g.userData.i === undefined) g = g.parent;
    setHover(g ? g.userData.i : -1);
  };
  const onLeave = () => setHover(-1);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerleave', onLeave);
  canvas.addEventListener('boards:finish', finish);
  const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; wake(); });
  const sized = new ResizeObserver(() => { fit(); draw(0); });

  fit(); draw(0);
  seen.observe(canvas); sized.observe(canvas);
  return {
    play() { now = 0; playing = true; canvas.dataset.state = 'playing'; wake(); },
    finish,
    stop() {
      stopped = true; playing = false; cancelAnimationFrame(raf); clearTimeout(idle);
      seen.disconnect(); sized.disconnect();
      canvas.removeEventListener('pointermove', onMove); canvas.removeEventListener('pointerleave', onLeave); canvas.removeEventListener('boards:finish', finish);
      renderer.dispose();
    },
  };
}
