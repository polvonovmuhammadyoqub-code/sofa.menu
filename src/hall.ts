import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { HallId } from './config';

/** Kodda qurilgan 3D restoran: ko'cha eshigi va uchta zal. */
export type HallView = 'outside' | 'inside' | HallId;

const ROOM_X = { main: 0, vip: -60, banquet: 60 } as const;
type Room = keyof typeof ROOM_X;
const roomOf = (v: HallView): Room => (v === 'vip' || v === 'banquet' ? v : 'main');

const CAMERA: Record<HallView, { p: [number, number, number]; t: [number, number, number] }> = {
  outside: { p: [0, 1.75, 8.6], t: [0, 2.15, 0] },
  inside: { p: [0, 1.95, -2.6], t: [0, 1.55, -12] },
  main: { p: [2.6, 2.5, -2.2], t: [-1.1, 0.75, -9] },
  vip: { p: [-57.4, 2.35, 3.6], t: [-60.1, 0.95, -0.6] },
  banquet: { p: [62.7, 2.7, 4.8], t: [59.4, 0.75, -3.5] },
};
const LIGHTS: Record<Room, [number, number, number, number][]> = {
  main: [[-2.6, 2.7, -5.5, 16], [2.6, 2.7, -8.5, 16], [0, 2.6, -14, 26], [0, 3.6, 2.6, 15]],
  vip: [[-60, 2.6, 0, 22], [-62.6, 2, -2.6, 7], [-57.4, 2, -2.6, 7], [-60, 2.4, 3.4, 5]],
  banquet: [[60, 2.7, 1, 18], [60, 2.7, -3, 18], [60, 2.7, -7, 18], [63, 2.4, 3, 6]],
};

const ease = (t: number) => t * t * (3 - 2 * t);
const span = (t: number, a: number, b: number) => ease(THREE.MathUtils.clamp((t - a) / (b - a), 0, 1));

type MatKey = 'wall' | 'wood' | 'dark' | 'brass' | 'velvet' | 'curtain' | 'cloth' | 'plate' | 'bulb' | 'shade';

/** Shakllarni material bo'yicha bitta meshga yig'adi: telefonda ham yengil ishlaydi. */
class Builder {
  private parts = new Map<MatKey, THREE.BufferGeometry[]>();
  glows: number[] = [];
  pools: [number, number, number][] = [];

  add(key: MatKey, geo: THREE.BufferGeometry, x: number, y: number, z: number, ry = 0, rx = 0) {
    const g = geo.index ? geo.toNonIndexed() : geo;
    g.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')).setPosition(x, y, z));
    this.parts.set(key, [...(this.parts.get(key) ?? []), g]);
  }
  box(key: MatKey, w: number, h: number, d: number, x: number, y: number, z: number, ry = 0) { this.add(key, new THREE.BoxGeometry(w, h, d), x, y, z, ry); }
  tube(key: MatKey, r1: number, r2: number, h: number, x: number, y: number, z: number, seg = 24) { this.add(key, new THREE.CylinderGeometry(r1, r2, h, seg), x, y, z); }
  glow(x: number, y: number, z: number, size: number) { this.glows.push(x, y, z, size); }

  chair(x: number, z: number, ry: number) {
    const local = (lx: number, lz: number) => [x + lx * Math.cos(ry) + lz * Math.sin(ry), z - lx * Math.sin(ry) + lz * Math.cos(ry)] as const;
    this.box('velvet', 0.46, 0.1, 0.46, x, 0.46, z, ry);
    const back = new THREE.CylinderGeometry(0.29, 0.26, 0.5, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76);
    const thick = new THREE.CylinderGeometry(0.25, 0.23, 0.5, 14, 1, true, Math.PI * 0.62, Math.PI * 0.76);
    this.add('velvet', back, x, 0.74, z, ry); this.add('velvet', thick, x, 0.74, z, ry);
    for (const [a, b] of [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]]) { const [px, pz] = local(a, b); this.tube('brass', 0.014, 0.01, 0.42, px, 0.21, pz, 6); }
  }
  setting(x: number, z: number, y: number) {
    this.tube('plate', 0.135, 0.09, 0.018, x, y + 0.01, z, 22);
  }
  candle(x: number, y: number, z: number) {
    this.tube('shade', 0.045, 0.04, 0.09, x, y + 0.045, z, 12);
    this.glow(x, y + 0.11, z, 0.55);
  }
  roundTable(x: number, z: number, r: number, seats: number, turn = 0) {
    const h = 0.76;
    this.tube('cloth', r, r * 1.02, 0.05, x, h, z, 40);
    this.tube('cloth', r * 1.02, r * 0.94, 0.32, x, h - 0.17, z, 40);
    this.tube('dark', 0.06, 0.06, 0.7, x, 0.35, z, 10); this.tube('brass', 0.3, 0.33, 0.03, x, 0.02, z, 24);
    for (let i = 0; i < seats; i++) {
      const a = turn + (i / seats) * Math.PI * 2;
      this.chair(x + Math.sin(a) * (r + 0.36), z + Math.cos(a) * (r + 0.36), a);
      this.setting(x + Math.sin(a) * (r - 0.22), z + Math.cos(a) * (r - 0.22), h + 0.025);
    }
    this.candle(x, h + 0.025, z);
    this.pools.push([x, z, r * 5.4]);
  }
  pendant(x: number, z: number, y: number, top: number) {
    this.tube('dark', 0.008, 0.008, top - y, x, (top + y) / 2, z, 5);
    this.add('brass', new THREE.CylinderGeometry(0.06, 0.32, 0.26, 28, 1, true), x, y, z);
    this.add('bulb', new THREE.SphereGeometry(0.085, 14, 10), x, y - 0.09, z);
    this.glow(x, y - 0.1, z, 1.7);
  }
  chandelier(x: number, z: number, y: number, r: number, top: number) {
    this.add('brass', new THREE.TorusGeometry(r, 0.018, 8, 60), x, y, z, 0, Math.PI / 2);
    this.add('brass', new THREE.TorusGeometry(r * 0.6, 0.014, 8, 48), x, y + 0.24, z, 0, Math.PI / 2);
    this.tube('dark', 0.01, 0.01, top - y, x, (top + y) / 2, z, 5);
    for (const [n, rr, dy] of [[14, r, 0.07], [8, r * 0.6, 0.31]] as const) for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2, px = x + Math.sin(a) * rr, pz = z + Math.cos(a) * rr;
      this.add('bulb', new THREE.SphereGeometry(0.035, 8, 6), px, y + dy, pz); this.glow(px, y + dy, pz, 0.42);
    }
  }
  /** Devor: pastida panel, ustida vertikal reykalar */
  slats(x: number, z0: number, z1: number, side: 1 | -1, height: number) {
    for (let z = z0; z > z1; z -= 0.3) this.box('wood', 0.09, height, 0.12, x - side * 0.05, height / 2, z);
  }
  slatsBack(z: number, x0: number, x1: number, height: number, skip: (x: number) => boolean = () => false) {
    for (let x = x0; x < x1; x += 0.3) if (!skip(x)) this.box('wood', 0.12, height, 0.09, x, height / 2, z + 0.05);
  }
  sconce(x: number, y: number, z: number) {
    this.tube('bulb', 0.045, 0.045, 0.34, x, y, z, 10); this.tube('brass', 0.06, 0.06, 0.04, x, y - 0.19, z, 12); this.tube('brass', 0.06, 0.06, 0.04, x, y + 0.19, z, 12);
    this.glow(x, y, z, 1.5);
  }
  curtain(w: number, h: number, x: number, z: number, ry: number) {
    const g = new THREE.PlaneGeometry(w, h, Math.round(w * 14), 1), p = g.attributes.position;
    for (let i = 0; i < p.count; i++) p.setZ(i, Math.sin(p.getX(i) * 11) * 0.075 + Math.sin(p.getX(i) * 4.3) * 0.04);
    g.computeVertexNormals();
    this.add('curtain', g, x, h / 2, z, ry);
  }
  build(mats: Record<MatKey, THREE.Material>) {
    const group = new THREE.Group();
    for (const [key, list] of this.parts) group.add(new THREE.Mesh(mergeGeometries(list)!, mats[key]));
    return group;
  }
}

function radial(stops: [number, string][]) {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const g = c.getContext('2d')!, r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  stops.forEach(([o, s]) => r.addColorStop(o, s));
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export interface HallOptions { view: HallView; sign: string; video?: string; onArrive?: () => void }

export class HallScene {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(50, 1, 0.05, 60);
  private rooms = {} as Record<Room, THREE.Group>;
  private facade = new THREE.Group();
  private doors: THREE.Group[] = [];
  private sign?: THREE.MeshBasicMaterial;
  private lights: THREE.PointLight[] = [];
  private glowMats: THREE.ShaderMaterial[] = [];
  private video?: HTMLVideoElement;
  private view: HallView;
  private from = { p: new THREE.Vector3(), t: new THREE.Vector3() };
  private at = { p: new THREE.Vector3(), t: new THREE.Vector3() };
  private moveT = 1; private moveDur = 1.6;
  private intro = -1;
  private arrived = false;
  private fade = 0;
  private push = 0; private pushing = false;
  private look = new THREE.Vector2(); private lookNow = new THREE.Vector2();
  private raf = 0; private last = 0; private time = 0;
  private visible = true; private paused = false; private disposed = false;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private trash: { dispose(): void }[] = [];
  private cleanups: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement, private opts: HallOptions) {
    this.view = opts.view;
    const small = innerWidth < 700;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 1.75 : 1.5));
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.25;
    this.scene.background = new THREE.Color('#0c0a09');
    this.scene.fog = new THREE.Fog('#0c0a09', 9, 30);
    const pm = new THREE.PMREMGenerator(this.renderer), env = new RoomEnvironment();
    const envMap = pm.fromScene(env, 0.05).texture;
    this.scene.environment = envMap; this.scene.environmentIntensity = 0.13;
    pm.dispose(); this.trash.push(envMap);
    this.scene.add(new THREE.HemisphereLight('#ffcf9a', '#1a0d06', 0.35));
    for (let i = 0; i < 4; i++) { const l = new THREE.PointLight('#ffa552', 10, 14, 1.7); this.lights.push(l); this.scene.add(l); }

    this.buildAll();
    this.enterRoom(roomOf(this.view));
    const c = CAMERA[this.view];
    this.at.p.set(...c.p); this.at.t.set(...c.t);
    this.fade = this.calm ? 1 : 0;
    if (this.view === 'outside') {
      if (this.calm) { this.view = 'inside'; this.at.p.set(...CAMERA.inside.p); this.at.t.set(...CAMERA.inside.t); this.facade.visible = false; queueMicrotask(() => this.arrive()); }
      else this.intro = 0;
    } else this.facade.visible = false;

    const move = (e: PointerEvent) => { this.look.set((e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1); };
    addEventListener('pointermove', move);
    const ro = new ResizeObserver(() => this.resize()); ro.observe(canvas);
    const io = new IntersectionObserver((es) => { this.visible = es[es.length - 1].isIntersecting; this.wake(); }); io.observe(canvas);
    const vis = () => this.wake(); document.addEventListener('visibilitychange', vis);
    this.cleanups.push(() => removeEventListener('pointermove', move), () => ro.disconnect(), () => io.disconnect(), () => document.removeEventListener('visibilitychange', vis));
    this.resize();
  }

  /** Kirish animatsiyasini darrov tugatadi */
  skip() { if (this.intro >= 0 && this.intro < 3.9) this.intro = 3.9; }

  goTo(view: HallView) {
    if (view === this.view) return;
    const jump = roomOf(view) !== roomOf(this.view);
    this.view = view;
    if (jump) { this.fade = this.calm ? 1 : 0; this.enterRoom(roomOf(view)); this.at.p.set(...CAMERA[view].p); this.at.t.set(...CAMERA[view].t); this.moveT = 1; }
    else { this.from.p.copy(this.at.p); this.from.t.copy(this.at.t); this.moveT = this.calm ? 1 : 0; if (this.calm) { this.at.p.set(...CAMERA[view].p); this.at.t.set(...CAMERA[view].t); } }
    this.wake();
    if (this.calm) this.frame(0);
  }

  /** Menyuga o'tishda kamera oldinga uchadi */
  leave() { this.pushing = true; this.wake(); }

  setPaused(p: boolean) { this.paused = p; this.wake(); }

  dispose() {
    this.disposed = true; cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    if (this.video) { this.video.pause(); this.video.removeAttribute('src'); this.video.load(); }
    this.scene.traverse((o) => { if (o instanceof THREE.Mesh || o instanceof THREE.Points) o.geometry.dispose(); });
    this.trash.forEach((t) => t.dispose());
    this.renderer.dispose();
  }

  private keep<T extends { dispose(): void }>(x: T) { this.trash.push(x); return x; }

  private buildAll() {
    const std = (color: string, roughness: number, metalness = 0, extra: THREE.MeshStandardMaterialParameters = {}) => this.keep(new THREE.MeshStandardMaterial({ color, roughness, metalness, ...extra }));
    const D = { side: THREE.DoubleSide };
    const mats: Record<MatKey, THREE.Material> = {
      wall: std('#3a2618', 0.92), wood: std('#694526', 0.55), dark: std('#17100c', 0.6),
      brass: std('#e0a04a', 0.28, 1, { ...D, envMapIntensity: 5 }), velvet: std('#642015', 0.85, 0, D), curtain: std('#3d150f', 0.9, 0, D),
      cloth: std('#e7d6bd', 0.85), plate: std('#fbf3e6', 0.3),
      bulb: this.keep(new THREE.MeshBasicMaterial({ color: '#ffd9a0' })), shade: this.keep(new THREE.MeshBasicMaterial({ color: '#ffb35c' })),
    };
    const glowTex = this.keep(radial([[0, 'rgba(255,190,110,1)'], [0.12, 'rgba(255,160,70,.5)'], [0.4, 'rgba(255,130,40,.13)'], [1, 'rgba(255,120,30,0)']]));
    const poolTex = this.keep(radial([[0, 'rgba(255,160,80,.5)'], [0.5, 'rgba(255,130,50,.16)'], [1, 'rgba(255,120,40,0)']]));
    const poolMat = this.keep(new THREE.MeshBasicMaterial({ map: poolTex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0.4, fog: false }));
    const floorMat = this.keep(new THREE.MeshStandardMaterial({ map: this.floorTexture(), roughness: 0.4, transparent: true, opacity: 0.86 }));

    const finish = (b: Builder, x: number, w: number, d: number, zc: number) => {
      const g = new THREE.Group(), body = b.build(mats);
      // Yaltiroq pol: zalning teskari nusxasi pol ostida ko'rinadi
      const mirror = body.clone(); mirror.scale.y = -1;
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-Math.PI / 2), floorMat);
      floor.position.set(0, 0, zc); floor.renderOrder = 1;
      g.add(body, mirror, floor, this.glowPoints(b.glows, glowTex));
      b.pools.forEach(([px, pz, s]) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), poolMat); m.position.set(px, 0.012, pz); m.renderOrder = 2; g.add(m); });
      g.position.x = x;
      this.scene.add(g);
      return g;
    };

    // Asosiy zal
    const m = new Builder(), H = 4.4, L = -18;
    m.box('wall', 0.2, H, 18, -5.6, H / 2, -9); m.box('wall', 0.2, H, 18, 5.6, H / 2, -9); m.box('dark', 11.4, 0.15, 18, 0, H, -9);
    m.slats(-5.48, -0.6, L, -1, 2.9); m.slats(5.48, -0.6, L, 1, 2.9);
    m.box('brass', 0.05, 0.04, 17.4, -5.4, 2.94, -9.2); m.box('brass', 0.05, 0.04, 17.4, 5.4, 2.94, -9.2);
    for (const z of [-3.6, -7.2, -10.8, -14.4]) { m.sconce(-5.3, 2.2, z); m.sconce(5.3, 2.2, z); m.box('wood', 11.2, 0.22, 0.26, 0, H - 0.2, z); }
    [[-3.1, -5], [3.1, -5], [-3.1, -8.6], [3.1, -8.6], [-3.1, -12.2], [3.1, -12.2]].forEach(([x, z], i) => { m.roundTable(x, z, 0.72, 4, i % 2 ? 0.5 : 0.2); m.pendant(x, z, 2.35, H); });
    // Ochiq oshxona: peshtaxta va arka
    m.box('wood', 5.4, 1.05, 0.7, 0, 0.525, -16); m.box('brass', 5.5, 0.05, 0.8, 0, 1.08, -16);
    for (const x of [-1.7, 0, 1.7]) m.pendant(x, -16, 2.6, H);
    m.slatsBack(L, -5.4, 5.4, H, (x) => Math.abs(x) < 2.6); m.box('wall', 11.2, H, 0.2, 0, H / 2, L - 0.12);
    this.rooms.main = finish(m, ROOM_X.main, 11.2, 18.2, -8.9);
    this.addKitchenScreen(this.rooms.main, L + 0.16);

    // VIP xona
    const v = new Builder();
    v.curtain(8.4, 3.8, 0, -3.9, 0); v.curtain(8.4, 3.8, -4.1, 0, Math.PI / 2); v.curtain(8.4, 3.8, 4.1, 0, -Math.PI / 2);
    v.box('brass', 8.2, 0.06, 0.06, 0, 3.75, -3.72); v.box('dark', 8.6, 0.12, 10, 0, 3.9, 0);
    v.roundTable(0, 0, 1.25, 8, 0.2); v.chandelier(0, 0, 2.55, 0.85, 3.9);
    v.sconce(-2.6, 2.1, -3.55); v.sconce(2.6, 2.1, -3.55); v.sconce(-3.85, 2.1, 0.4); v.sconce(3.85, 2.1, 0.4);
    this.rooms.vip = finish(v, ROOM_X.vip, 8.4, 11, 1);

    // Banket zali
    const q = new Builder();
    q.box('wall', 0.2, 4.6, 17, -4.6, 2.3, -2.6); q.box('wall', 0.2, 4.6, 17, 4.6, 2.3, -2.6); q.box('wall', 9.4, 4.6, 0.2, 0, 2.3, -10.4); q.box('dark', 9.4, 0.12, 17, 0, 4.6, -2.6);
    q.slats(-4.48, 5.4, -10.3, -1, 1.2); q.slats(4.48, 5.4, -10.3, 1, 1.2);
    for (const z of [2.6, -0.8, -4.2, -7.6]) { q.sconce(-4.35, 2.3, z); q.sconce(4.35, 2.3, z); q.curtain(1.3, 4.2, -4.4, z - 1.7, Math.PI / 2); q.curtain(1.3, 4.2, 4.4, z - 1.7, -Math.PI / 2); }
    q.curtain(8.8, 4.2, 0, -10.2, 0);
    q.box('cloth', 1.35, 0.05, 11, 0, 0.77, -3); q.box('cloth', 1.3, 0.42, 10.9, 0, 0.54, -3);
    for (let i = 0; i < 13; i++) {
      const z = 2 - i * 0.84;
      q.chair(-1.05, z, -Math.PI / 2); q.chair(1.05, z, Math.PI / 2); q.setting(-0.44, z, 0.795); q.setting(0.44, z, 0.795);
      if (i % 2) q.candle(0, 0.795, z);
    }
    for (const z of [0.9, -3, -6.9]) { q.chandelier(0, z, 2.75, 0.75, 4.6); q.pools.push([0, z, 6]); }
    this.rooms.banquet = finish(q, ROOM_X.banquet, 9.4, 17, -2.6);

    this.buildFacade(mats, glowTex, poolMat);
  }

  private buildFacade(mats: Record<MatKey, THREE.Material>, glowTex: THREE.Texture, poolMat: THREE.Material) {
    const b = new Builder(), W = 1.45, DH = 3.5;
    for (const s of [-1, 1]) {
      b.box('wall', 7, 8, 0.4, s * (W + 3.5), 4, 0.1);
      for (let x = W + 0.42; x < 8; x += 0.3) b.box('wood', 0.12, 8, 0.09, s * x, 4, 0.33);
      b.box('brass', 0.07, DH + 0.1, 0.5, s * (W + 0.035), DH / 2, 0.12);
      b.sconce(s * (W + 0.85), 2.3, 0.55);
      b.pools.push([s * (W + 0.85), 1.2, 3.6]);
      // Eshik yonidagi daraxtcha
      b.tube('dark', 0.26, 0.2, 0.5, s * 2.95, 0.25, 1.05, 20);
    }
    b.box('wall', W * 2, 4.5, 0.4, 0, DH + 2.25, 0.1); b.box('brass', W * 2 + 0.14, 0.07, 0.5, 0, DH + 0.03, 0.12);
    const body = b.build(mats);
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(18, 12).rotateX(-Math.PI / 2), this.keep(new THREE.MeshStandardMaterial({ color: '#1a120d', roughness: 0.45 })));
    ground.position.set(0, -0.01, 6.2);
    const leaf = this.keep(new THREE.MeshStandardMaterial({ color: '#39431f', roughness: 0.9, flatShading: true }));
    for (const s of [-1, 1]) [[0.95, 0.42], [1.45, 0.34], [1.85, 0.24]].forEach(([y, r]) => { const l = new THREE.Mesh(new THREE.IcosahedronGeometry(r, 1), leaf); l.position.set(s * 2.95, y, 1.05); l.rotation.set(y, s, 0); this.facade.add(l); });
    this.facade.add(body, ground, this.glowPoints(b.glows, glowTex));
    b.pools.forEach(([x, z, s]) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(s, s).rotateX(-Math.PI / 2), poolMat); p.position.set(x, 0.01, z); this.facade.add(p); });

    for (const s of [-1, 1]) {
      const d = new Builder(), c = -s * W / 2;
      d.box('dark', W - 0.02, DH - 0.02, 0.08, c, DH / 2, 0);
      for (let i = 0; i < 7; i++) d.box('wood', 0.13, DH - 0.24, 0.05, c - W / 2 + 0.17 + i * 0.185, DH / 2, 0.06);
      d.box('brass', W - 0.06, 0.05, 0.11, c, 0.12, 0.02); d.box('brass', W - 0.06, 0.05, 0.11, c, DH - 0.12, 0.02);
      const hx = -s * (W - 0.13);
      d.tube('brass', 0.024, 0.024, 1.5, hx, 1.45, 0.2, 12); d.tube('brass', 0.014, 0.014, 0.12, hx, 0.8, 0.13, 8);
      const g = new THREE.Group(); g.add(d.build(mats)); g.position.set(s * W, 0, 0.1);
      this.doors.push(g); this.facade.add(g);
    }
    this.scene.add(this.facade);
    void this.addSign();
  }

  private async addSign() {
    try { await document.fonts.load('200px Forum', this.opts.sign); } catch { /* zaxira shrift */ }
    if (this.disposed) return;
    const c = document.createElement('canvas'); c.width = 1024; c.height = 320;
    const g = c.getContext('2d')!;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    let size = 230;
    do { g.font = `${size}px Forum, serif`; size -= 8; } while (g.measureText(this.opts.sign).width > 900);
    g.shadowColor = '#ff8a24'; g.fillStyle = '#ffc06a';
    for (const blur of [70, 34]) { g.shadowBlur = blur; g.fillText(this.opts.sign, 512, 165); }
    g.shadowBlur = 0; g.fillStyle = '#ffe9c8'; g.fillText(this.opts.sign, 512, 165);
    const tex = this.keep(new THREE.CanvasTexture(c)); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    this.sign = this.keep(new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, fog: false, toneMapped: false, opacity: 0 }));
    const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1), this.sign);
    m.position.set(0, 4.25, 0.5); m.renderOrder = 5;
    this.facade.add(m);
  }

  private addKitchenScreen(room: THREE.Group, z: number) {
    const w = 4.6, h = 2.5, s = new THREE.Shape();
    s.moveTo(-w / 2, 0); s.lineTo(w / 2, 0); s.lineTo(w / 2, h - 1); s.absellipse(0, h - 1, w / 2, 1, 0, Math.PI, false); s.closePath();
    const geo = new THREE.ShapeGeometry(s, 40), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, 0.2 + (p.getY(i) / h) * 0.45);
    let map: THREE.Texture | null = null;
    if (this.opts.video) {
      const v = document.createElement('video');
      v.muted = true; v.loop = true; v.playsInline = true; v.preload = 'auto'; v.src = this.opts.video;
      this.video = v; map = this.keep(new THREE.VideoTexture(v)); map.colorSpace = THREE.SRGBColorSpace;
      v.addEventListener('playing', () => { mat.map = map; mat.color.set('#ffb98a'); mat.needsUpdate = true; }, { once: true });
    }
    const mat = this.keep(new THREE.MeshBasicMaterial({ color: '#5a2408', fog: false }));
    const mesh = new THREE.Mesh(geo, mat); mesh.position.set(0, 1.1, z); room.add(mesh);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(1, 0.022, 8, 60, Math.PI), this.keep(new THREE.MeshBasicMaterial({ color: '#ffb35c' })));
    rim.scale.set(w / 2, 1, 1); rim.position.set(0, 1.1 + h - 1, z + 0.02); room.add(rim);
  }

  private floorTexture() {
    const c = document.createElement('canvas'); c.width = c.height = 512;
    const g = c.getContext('2d')!;
    for (let i = 0; i < 8; i++) for (let j = -1; j < 3; j++) {
      const l = 15 + ((i * 7 + j * 5) % 5) * 1.6;
      g.fillStyle = `hsl(24 38% ${l}%)`; g.fillRect(i * 64, j * 256 + (i % 2) * 128, 62.5, 254);
      g.fillStyle = 'rgba(0,0,0,.13)'; for (let k = 0; k < 5; k++) g.fillRect(i * 64 + ((k * 13 + i * 5 + j * 9 + 9) % 60), j * 256 + (i % 2) * 128, 1, 254);
    }
    const t = this.keep(new THREE.CanvasTexture(c)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(6, 8); t.anisotropy = 8; t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }

  private glowPoints(data: number[], tex: THREE.Texture) {
    const n = data.length / 4, p = new Float32Array(n * 3), s = new Float32Array(n);
    for (let i = 0; i < n; i++) { p.set(data.slice(i * 4, i * 4 + 3), i * 3); s[i] = data[i * 4 + 3]; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(p, 3)); g.setAttribute('size', new THREE.BufferAttribute(s, 1));
    const m = this.keep(new THREE.ShaderMaterial({
      uniforms: { uTex: { value: tex }, uTime: { value: 0 }, uH: { value: 800 }, uPower: { value: 1 } },
      vertexShader: 'attribute float size; uniform float uTime, uH; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); float d = -mv.z; vA = (.86 + .14 * sin(uTime * 7. + position.x * 9. + position.z * 5.)) * smoothstep(.3, 1.6, d) * (1. - smoothstep(16., 30., d) * .7); gl_PointSize = size * uH / d; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D uTex; uniform float uPower; varying float vA; void main(){ vec4 c = texture2D(uTex, gl_PointCoord); gl_FragColor = vec4(c.rgb, c.a * vA * uPower * .8); }',
      transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
    }));
    this.glowMats.push(m);
    const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6;
    return pts;
  }

  private enterRoom(room: Room) {
    (Object.keys(this.rooms) as Room[]).forEach((k) => { this.rooms[k].visible = k === room; });
    this.lights.forEach((l, i) => { const [x, y, z, p] = LIGHTS[room][i]; l.position.set(x, y, z); l.userData.p = p; });
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.fov = w / h < 0.8 ? 66 : w / h < 1.3 ? 56 : 46;
    this.camera.updateProjectionMatrix();
    const px = (h * this.renderer.getPixelRatio()) / (2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2)));
    this.glowMats.forEach((m) => { m.uniforms.uH.value = px; });
    this.wake();
    if (this.calm) this.frame(0);
  }

  private arrive() { if (!this.arrived) { this.arrived = true; this.opts.onArrive?.(); } }

  private wake() {
    const run = this.visible && !this.paused && !document.hidden && !this.disposed;
    if (this.video) { if (run && !this.calm) void this.video.play().catch(() => {}); else this.video.pause(); }
    if (!run || this.raf) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.disposed || !this.visible || this.paused || document.hidden) return;
    const dt = Math.min(Math.max(now - this.last, 0) / 1000, 0.05); this.last = now;
    this.frame(dt);
    if (!this.calm) this.raf = requestAnimationFrame(this.tick);
  };

  private frame(dt: number) {
    this.time += dt;
    this.fade = Math.min(1, this.fade + dt * 1.6);
    let open = 1, lit = 1;
    if (this.intro >= 0) {
      this.intro += dt;
      const t = this.intro;
      // Yozuv miltillab yonadi, eshik ochiladi, kamera ichkariga kiradi
      lit = t < 0.35 ? 0 : t < 0.9 ? (Math.sin(t * 60) > -0.2 ? 0.75 : 0.15) : 1;
      open = span(t, 1.1, 3);
      const walk = span(t, 1.7, 5);
      const a = CAMERA.outside, b = CAMERA.inside;
      this.at.p.set(0, THREE.MathUtils.lerp(a.p[1], b.p[1], walk) + Math.sin(walk * Math.PI * 5) * 0.018, THREE.MathUtils.lerp(a.p[2], b.p[2], walk) - span(t, 0, 2) * 0.3 * (1 - walk));
      this.at.t.set(0, THREE.MathUtils.lerp(a.t[1], b.t[1], walk), THREE.MathUtils.lerp(a.t[2], b.t[2], walk));
      if (t > 4.1) this.arrive();
      if (t >= 5) { this.intro = -1; this.facade.visible = false; }
    } else if (this.moveT < 1) {
      this.moveT = Math.min(1, this.moveT + dt / this.moveDur);
      const k = ease(this.moveT), c = CAMERA[this.view];
      this.at.p.lerpVectors(this.from.p, new THREE.Vector3(...c.p), k); this.at.t.lerpVectors(this.from.t, new THREE.Vector3(...c.t), k);
    }
    this.doors.forEach((d, i) => { d.rotation.y = (i ? -1 : 1) * open * 1.75; });
    if (this.sign) this.sign.opacity = lit;
    if (this.pushing) this.push = Math.min(1, this.push + dt / 0.9);

    const drift = this.calm || this.intro >= 0 ? 0 : 1;
    this.lookNow.lerp(this.look, 1 - Math.exp(-dt * 3));
    const p = this.camera.position.copy(this.at.p);
    p.x += drift * (Math.sin(this.time * 0.23) * 0.3 + this.lookNow.x * 0.28);
    p.y += drift * (Math.sin(this.time * 0.31) * 0.06 - this.lookNow.y * 0.1);
    p.z -= ease(this.push) * 5;
    this.camera.lookAt(this.at.t);
    const flick = this.calm ? 1 : 0.95 + 0.05 * Math.sin(this.time * 9) * Math.sin(this.time * 5.3);
    this.lights.forEach((l) => { l.intensity = l.userData.p * flick; });
    this.glowMats.forEach((m) => { m.uniforms.uTime.value = this.calm ? 0 : this.time; });
    this.canvas.style.opacity = String(this.fade);
    this.renderer.render(this.scene, this.camera);
  }
}
