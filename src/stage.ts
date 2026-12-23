import * as THREE from 'three';

/**
 * Taom suratini chuqurlik xaritasi (depth map) bo'yicha haqiqiy 3D relyefga aylantiradi.
 * Bir nechta taom berilsa, ular halqa bo'ylab joylashadi va aylanadi.
 */
export interface StageDish { id: string; hot: boolean }
export interface StageOptions {
  dishes: StageDish[];
  /** 'ring' da gorizontal surish taomni almashtiradi, 'single' da taomni buradi */
  mode: 'ring' | 'single';
  onSelect?: (index: number) => void;
  onReady?: () => void;
}

const W = 4, H = 3;

const reliefVert = /* glsl */ `
uniform sampler2D uDepth; uniform float uAmp;
varying vec2 vUv; varying float vD;
void main(){
  vUv = uv;
  float d = texture2D(uDepth, uv).r;
  vD = d;
  vec3 p = position;
  p.z += (d - .45) * uAmp;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
}`;

const reliefFrag = /* glsl */ `
uniform sampler2D uMap; uniform float uFocus, uShow; uniform vec2 uLight;
varying vec2 vUv; varying float vD;
void main(){
  vec2 q = (vUv - .5) * 2.;
  float r = length(q * vec2(.98, 1.));
  float a = (1. - smoothstep(.62, .98, r)) * uShow;
  if (a < .004) discard;
  vec3 c = texture2D(uMap, vUv).rgb;
  // Kursor ortidan yuradigan iliq nur
  float spot = exp(-dot(q - uLight, q - uLight) * 1.7);
  c *= mix(.42, 1., uFocus) * (1.14 + .4 * spot * uFocus);
  c += vec3(.95, .5, .16) * spot * c * .28 * uFocus;
  gl_FragColor = vec4(c, a);
  #include <colorspace_fragment>
}`;

const steamFrag = /* glsl */ `
uniform float uTime, uPower; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.-2.*f);
  return mix(mix(h(i), h(i+vec2(1,0)), f.x), mix(h(i+vec2(0,1)), h(i+vec2(1,1)), f.x), f.y); }
float fbm(vec2 p){ float v = 0., a = .5; for (int i = 0; i < 4; i++){ v += a*n(p); p = p*2.03 + 7.1; a *= .5; } return v; }
void main(){
  vec2 u = vUv; float t = uTime * .22;
  float w = fbm(vec2(u.x*2.5, u.y*1.6 - t*1.4)) - .5;
  float x = (u.x - .5) + w * .5 * u.y;
  float body = exp(-x*x*(26. - 17.*u.y));
  float s = smoothstep(.42, .85, fbm(vec2(x*7., u.y*2.6 - t*2.6)));
  float a = body * s * smoothstep(0., .18, u.y) * (1. - smoothstep(.45, 1., u.y));
  gl_FragColor = vec4(vec3(1., .95, .88), a * .34 * uPower);
}`;

const emberVert = /* glsl */ `
attribute vec3 seed; uniform float uTime, uScale; varying float vA;
void main(){
  float life = fract(seed.x + uTime * (.03 + seed.y * .05));
  vec3 p = position;
  p.y = -3. + life * 6.5;
  p.x += sin(uTime * (.4 + seed.z) + seed.x * 40.) * .35;
  vA = sin(life * 3.1416) * (.45 + .55 * sin(uTime * 3. * seed.y + seed.z * 30.));
  vec4 mv = modelViewMatrix * vec4(p, 1.);
  gl_PointSize = (1.6 + seed.z * 4.) * uScale / -mv.z;
  gl_Position = projectionMatrix * mv;
}`;
const emberFrag = /* glsl */ `
varying float vA;
void main(){
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(1., .56, .18, smoothstep(.5, .05, d) * max(vA, 0.) * .85);
}`;

type Relief = THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
const mod = (n: number, m: number) => ((n % m) + m) % m;

export class DishStage {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
  private geo: THREE.PlaneGeometry;
  private reliefs: (Relief | undefined)[] = [];
  private requested = new Set<number>();
  private steam: THREE.Mesh<THREE.PlaneGeometry, THREE.ShaderMaterial>;
  private embers?: THREE.Points<THREE.BufferGeometry, THREE.ShaderMaterial>;
  private raf = 0;
  private last = 0;
  private time = 0;
  private target = 0;
  private pos = 0;
  private yaw = 0; private pitch = 0;
  private dragYaw = 0; private dragPitch = 0;
  private look = new THREE.Vector2();
  private drag: { x: number; y: number; pos: number; yaw: number; pitch: number; moved: boolean } | null = null;
  private dragging = false;
  private visible = true;
  private disposed = false;
  private readyFired = false;
  private calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  private cleanups: (() => void)[] = [];

  constructor(private canvas: HTMLCanvasElement, private opts: StageOptions) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
    const small = innerWidth < 700;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, small ? 2 : 1.75));
    this.geo = new THREE.PlaneGeometry(W, H, small ? 150 : 220, small ? 112 : 164);

    this.steam = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 2.8), new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uPower: { value: 0 } },
      vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: steamFrag, transparent: true, depthWrite: false, depthTest: false,
    }));
    this.steam.renderOrder = 100;
    this.scene.add(this.steam);
    if (!this.calm) this.addEmbers(opts.mode === 'ring' ? 70 : 28);

    const listen = <K extends keyof HTMLElementEventMap>(el: HTMLElement | Window, type: K, fn: (e: HTMLElementEventMap[K]) => void) => {
      el.addEventListener(type, fn as EventListener);
      this.cleanups.push(() => el.removeEventListener(type, fn as EventListener));
    };
    listen(canvas, 'pointerdown', this.onDown);
    listen(window, 'pointermove', this.onMove);
    listen(window, 'pointerup', this.onUp);
    listen(window, 'pointercancel', this.onUp);

    const ro = new ResizeObserver(() => this.resize());
    ro.observe(canvas);
    const io = new IntersectionObserver((es) => { this.visible = es[es.length - 1].isIntersecting; this.wake(); });
    io.observe(canvas);
    const vis = () => this.wake();
    document.addEventListener('visibilitychange', vis);
    this.cleanups.push(() => ro.disconnect(), () => io.disconnect(), () => document.removeEventListener('visibilitychange', vis));

    this.resize();
    this.load(0);
  }

  get index() { return mod(Math.round(this.target), this.opts.dishes.length); }

  go(step: number) { this.setTarget(Math.round(this.target) + step); }

  goTo(index: number) {
    const n = this.opts.dishes.length;
    let d = mod(index - this.target, n);
    if (d > n / 2) d -= n;
    this.setTarget(Math.round(this.target + d));
  }

  setPaused(paused: boolean) { this.visible = !paused; this.wake(); }

  dispose() {
    this.disposed = true;
    cancelAnimationFrame(this.raf);
    this.cleanups.forEach((f) => f());
    this.reliefs.forEach((m) => {
      if (!m) return;
      m.material.uniforms.uMap.value.dispose();
      m.material.uniforms.uDepth.value.dispose();
      m.material.dispose();
    });
    this.geo.dispose();
    this.steam.geometry.dispose(); this.steam.material.dispose();
    this.embers?.geometry.dispose(); this.embers?.material.dispose();
    this.renderer.dispose();
  }

  private setTarget(t: number) {
    this.target = t;
    this.load(this.index);
    this.opts.onSelect?.(this.index);
    this.wake();
  }

  private addEmbers(count: number) {
    const g = new THREE.BufferGeometry();
    const p = new Float32Array(count * 3), s = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      p.set([(Math.random() - 0.5) * 8, 0, (Math.random() - 0.7) * 5], i * 3);
      s.set([Math.random(), Math.random(), Math.random()], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(p, 3));
    g.setAttribute('seed', new THREE.BufferAttribute(s, 3));
    this.embers = new THREE.Points(g, new THREE.ShaderMaterial({
      uniforms: { uTime: { value: 0 }, uScale: { value: 1 } },
      vertexShader: emberVert, fragmentShader: emberFrag,
      transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    }));
    this.embers.frustumCulled = false;
    this.embers.renderOrder = 101;
    this.scene.add(this.embers);
  }

  private async load(i: number) {
    if (this.requested.has(i)) return;
    this.requested.add(i);
    const { id } = this.opts.dishes[i];
    const loader = new THREE.TextureLoader();
    try {
      const [map, depth] = await Promise.all([loader.loadAsync(`./dishes/${id}.webp`), loader.loadAsync(`./depth/${id}.webp`)]);
      if (this.disposed) { map.dispose(); depth.dispose(); return; }
      map.colorSpace = THREE.SRGBColorSpace;
      map.anisotropy = 4;
      depth.generateMipmaps = false;
      depth.minFilter = THREE.LinearFilter;
      const mesh: Relief = new THREE.Mesh(this.geo, new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: map }, uDepth: { value: depth }, uAmp: { value: 1.15 },
          uFocus: { value: 0 }, uShow: { value: 0 }, uLight: { value: this.look },
        },
        vertexShader: reliefVert, fragmentShader: reliefFrag, transparent: true,
      }));
      mesh.frustumCulled = false;
      this.reliefs[i] = mesh;
      this.scene.add(mesh);
      if (!this.readyFired) { this.readyFired = true; this.opts.onReady?.(); }
      this.wake();
    } catch {
      this.requested.delete(i);
      return;
    }
    // Qo'shni taomlar navbat bilan, birinchi ekranni sekinlashtirmasdan yuklanadi
    const n = this.opts.dishes.length;
    for (let k = 1; k < n; k++) {
      const next = [mod(i + k, n), mod(i - k, n)].find((j) => !this.requested.has(j));
      if (next !== undefined) { void this.load(next); break; }
    }
  }

  private resize() {
    const { clientWidth: w, clientHeight: h } = this.canvas;
    if (!w || !h) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // Taom kenglik bo'yicha ham, balandlik bo'yicha ham sig'adi
    const fit = this.opts.mode === 'ring' ? { w: 2.75, h: 4.1 } : { w: 3.1, h: 2.75 };
    const t = Math.tan(THREE.MathUtils.degToRad(this.camera.fov / 2));
    this.camera.position.z = Math.max(fit.h / (2 * t), fit.w / (2 * t * this.camera.aspect));
    this.camera.updateProjectionMatrix();
    if (this.embers) this.embers.material.uniforms.uScale.value = h * this.renderer.getPixelRatio() * 0.011;
    this.wake();
    if (this.calm) this.render(0.016);
  }

  private onDown = (e: PointerEvent) => {
    this.drag = { x: e.clientX, y: e.clientY, pos: this.target, yaw: this.dragYaw, pitch: this.dragPitch, moved: false };
    this.wake();
  };

  private onMove = (e: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    if (e.pointerType === 'mouse' || this.drag) {
      this.look.set(((e.clientX - r.left) / r.width) * 2 - 1, -(((e.clientY - r.top) / r.height) * 2 - 1)).clampScalar(-1.2, 1.2);
    }
    if (!this.drag) return;
    const dx = e.clientX - this.drag.x, dy = e.clientY - this.drag.y;
    if (Math.abs(dx) > 5) { this.drag.moved = true; this.dragging = true; }
    if (this.opts.mode === 'ring') {
      this.target = this.drag.pos - THREE.MathUtils.clamp(dx / Math.min(r.width * 0.75, 520), -1.4, 1.4);
    } else {
      this.dragYaw = THREE.MathUtils.clamp(this.drag.yaw + dx * 0.005, -0.62, 0.62);
      this.dragPitch = THREE.MathUtils.clamp(this.drag.pitch + dy * 0.004, -0.4, 0.4);
    }
    this.wake();
  };

  private onUp = () => {
    if (!this.drag) return;
    const { pos, moved } = this.drag;
    this.drag = null;
    this.dragging = false;
    if (this.opts.mode === 'ring' && moved) {
      const d = this.target - pos;
      this.setTarget(Math.abs(d) > 0.14 && Math.abs(d) < 0.5 ? pos + Math.sign(d) : Math.round(this.target));
    }
    this.wake();
  };

  private wake() {
    if (this.raf || this.disposed || !this.visible || document.hidden) return;
    this.last = performance.now();
    this.raf = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.raf = 0;
    if (this.disposed || !this.visible || document.hidden) return;
    const dt = Math.min(Math.max(now - this.last, 0) / 1000, 0.05);
    this.last = now;
    const moving = this.render(dt);
    if (!this.calm || moving) this.raf = requestAnimationFrame(this.tick);
  };

  /** Kadr chizadi; hali harakat tugamagan bo'lsa true qaytaradi. */
  private render(dt: number) {
    this.time += dt;
    const n = this.opts.dishes.length;
    const ease = this.calm ? 1 : 1 - Math.exp(-dt * (this.dragging ? 14 : 5));
    this.pos += (this.target - this.pos) * ease;
    let moving = Math.abs(this.target - this.pos) > 0.001;

    if (!this.dragging && !this.calm) {
      // Qo'yib yuborilganda taom asta o'z holatiga qaytadi
      const back = Math.exp(-dt * 0.9);
      this.dragYaw *= back; this.dragPitch *= back;
    }
    const sway = this.calm ? 0 : Math.sin(this.time * 0.55) * 0.2;
    const bob = this.calm ? 0 : Math.sin(this.time * 0.42) * 0.06;
    const follow = this.calm ? 1 : 1 - Math.exp(-dt * 6);
    const single = this.opts.mode === 'single';
    this.yaw += (sway * (this.drag ? 0.2 : 1) + this.dragYaw + (this.calm ? 0 : this.look.x * 0.12) - this.yaw) * follow;
    this.pitch += (bob + this.dragPitch - (this.calm ? 0 : this.look.y * 0.08) - this.pitch) * follow;

    let power = 0;
    for (let i = 0; i < n; i++) {
      const m = this.reliefs[i];
      if (!m) continue;
      let off = mod(i - this.pos, n);
      if (off > n / 2) off -= n;
      const a = (off / n) * Math.PI * 2, R = 3.6;
      const near = Math.max(0, 1 - Math.abs(off));
      m.position.set(single ? 0 : Math.sin(a) * R, single ? 0 : Math.abs(off) * 0.16, single ? 0 : (Math.cos(a) - 1) * R * 0.95);
      m.rotation.set(this.pitch * near, a * 0.45 + this.yaw * near, 0);
      m.scale.setScalar(0.72 + 0.28 * near);
      m.renderOrder = Math.round(m.position.z * 10) + 80;
      const u = m.material.uniforms;
      u.uFocus.value = near * near * (3 - 2 * near);
      u.uShow.value += (1 - u.uShow.value) * (this.calm ? 1 : 1 - Math.exp(-dt * 2.6));
      u.uAmp.value = 0.25 + 0.95 * u.uShow.value * (0.4 + 0.6 * near);
      m.visible = Math.abs(off) < 2.6;
      if (this.opts.dishes[i].hot) power = Math.max(power, near * near * u.uShow.value);
      if (u.uShow.value < 0.99) moving = true;
    }
    this.steam.position.set(this.yaw * 0.7, 1.05, 0.7);
    this.steam.material.uniforms.uTime.value = this.time;
    this.steam.material.uniforms.uPower.value = this.calm ? 0 : power;
    if (this.embers) this.embers.material.uniforms.uTime.value = this.time;
    this.renderer.render(this.scene, this.camera);
    return moving || this.drag !== null;
  }
}
