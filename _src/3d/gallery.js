/* CircularGallery: (OGL, bend, inertia, rounded planes, living surface), moved from React to
   plain JavaScript. The shaders, the bend maths, the inertia and the endless loop are the original ones.
   What differs, and why:
   - input is read on the gallery only, not on the whole window, so scrolling the page never turns it
   - sideways wheel only, and a sideways swipe only, so the page still scrolls over it
   - titles hold three lines (name, English, Arabic) and are drawn sharp
   - it stops drawing when it is off screen, and tells the page which project is in front */
import { Camera, Mesh, Plane, Program, Renderer, Texture, Transform } from 'ogl';

const lerp = (a, b, t) => a + (b - a) * t;

function createTextTexture(gl, lines, k) {
  const canvas = document.createElement('canvas'), c = canvas.getContext('2d');
  const W = 580 * k, top = 10 * k;
  canvas.width = W; canvas.height = lines.reduce((h, l) => h + l.lead * k, top * 2);
  c.textBaseline = 'middle'; c.textAlign = 'center';
  let y = top;
  for (const l of lines) {
    c.font = l.font.replace(/(\d+)px/, (_, n) => n * k + 'px'); c.fillStyle = l.color; c.direction = l.rtl ? 'rtl' : 'ltr';
    if ('letterSpacing' in c) c.letterSpacing = l.track ? l.track * k + 'px' : '0px';
    c.fillText(l.text, W / 2, y + l.lead * k / 2); y += l.lead * k;
  }
  const texture = new Texture(gl, { generateMipmaps: false, premultiplyAlpha: true });
  texture.image = canvas;
  return { texture, width: canvas.width, height: canvas.height };
}

class Media {
  constructor(o) {
    Object.assign(this, o); this.extra = 0; this.speed = 0;
    const gl = this.gl, texture = new Texture(gl, { generateMipmaps: true, anisotropy: 8 });
    this.program = new Program(gl, {
      depthTest: false, depthWrite: false, transparent: true,
      vertex: `
        precision highp float;
        attribute vec3 position;
        attribute vec2 uv;
        uniform mat4 modelViewMatrix;
        uniform mat4 projectionMatrix;
        uniform float uTime;
        uniform float uSpeed;
        varying vec2 vUv;
        void main() {
          vUv = uv;
          vec3 p = position;
          p.z = (sin(p.x * 4.0 + uTime) * 1.5 + cos(p.y * 2.0 + uTime) * 1.5) * (0.1 + uSpeed * 0.5);
          gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
        }`,
      fragment: `
        precision highp float;
        uniform vec2 uImageSizes;
        uniform vec2 uPlaneSizes;
        uniform sampler2D tMap;
        uniform float uBorderRadius;
        uniform float uAlpha;
        varying vec2 vUv;
        float roundedBoxSDF(vec2 p, vec2 b, float r) {
          vec2 d = abs(p) - b;
          return length(max(d, vec2(0.0))) + min(max(d.x, d.y), 0.0) - r;
        }
        void main() {
          vec2 ratio = vec2(
            min((uPlaneSizes.x / uPlaneSizes.y) / (uImageSizes.x / uImageSizes.y), 1.0),
            min((uPlaneSizes.y / uPlaneSizes.x) / (uImageSizes.y / uImageSizes.x), 1.0));
          vec2 uv = vec2(vUv.x * ratio.x + (1.0 - ratio.x) * 0.5, vUv.y * ratio.y + (1.0 - ratio.y) * 0.5);
          vec4 color = texture2D(tMap, uv);
          float d = roundedBoxSDF(vUv - 0.5, vec2(0.5 - uBorderRadius), uBorderRadius);
          float edgeSmooth = 0.002;
          float alpha = 1.0 - smoothstep(-edgeSmooth, edgeSmooth, d);
          gl_FragColor = vec4(color.rgb, alpha * uAlpha);
        }`,
      uniforms: {
        tMap: { value: texture }, uPlaneSizes: { value: [1, 1] }, uImageSizes: { value: [1400, 1800] }, uSpeed: { value: 0 },
        uTime: { value: 100 * Math.random() }, uBorderRadius: { value: this.borderRadius }, uAlpha: { value: 0 }
      }
    });
    const img = new Image();
    img.onload = () => { texture.image = img; this.program.uniforms.uImageSizes.value = [img.naturalWidth, img.naturalHeight]; this.program.uniforms.uAlpha.value = 1; this.wake(); };
    img.src = this.image;
    this.plane = new Mesh(gl, { geometry: this.geometry, program: this.program }); this.plane.setParent(this.scene);
    this.makeTitle(); this.onResize();
  }
  makeTitle() {
    const gl = this.gl, t = createTextTexture(gl, this.lines, 2);
    const program = new Program(gl, {
      depthTest: false, depthWrite: false, transparent: true,
      vertex: `attribute vec3 position;attribute vec2 uv;uniform mat4 modelViewMatrix;uniform mat4 projectionMatrix;varying vec2 vUv;
        void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}`,
      fragment: `precision highp float;uniform sampler2D tMap;uniform float uA;varying vec2 vUv;void main(){gl_FragColor=texture2D(tMap,vUv)*uA;}`,
      uniforms: { tMap: { value: t.texture }, uA: { value: 1 } }
    });
    program.setBlendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    this.title = new Mesh(gl, { geometry: new Plane(gl), program }); this.title.setParent(this.plane); this.ta = t.width / t.height;
  }
  update(scroll, direction) {
    this.plane.position.x = this.x - scroll.current - this.extra;
    const x = this.plane.position.x, H = this.viewport.width / 2, B = Math.abs(this.bend);
    const R = (H * H + B * B) / (2 * B), ex = Math.min(Math.abs(x), H), arc = R - Math.sqrt(R * R - ex * ex);
    this.plane.position.y = this.lift - arc;
    this.plane.rotation.z = -Math.sign(x) * Math.asin(ex / R);
    this.speed = scroll.current - scroll.last;
    this.program.uniforms.uTime.value += 0.04; this.program.uniforms.uSpeed.value = this.speed;
    this.title.program.uniforms.uA.value = 1 - 0.55 * Math.min(1, Math.abs(x) / this.width);
    const po = this.plane.scale.x / 2, vo = this.viewport.width / 2;
    const before = x + po < -vo, after = x - po > vo;
    if (direction === 'right' && before) this.extra -= this.widthTotal;
    if (direction === 'left' && after) this.extra += this.widthTotal;
  }
  onResize(o) {
    if (o) { this.screen = o.screen; this.viewport = o.viewport; }
    const vh = this.viewport.height, ph = vh * this.fill;
    this.plane.scale.y = ph; this.plane.scale.x = ph * 7 / 9;
    this.program.uniforms.uPlaneSizes.value = [this.plane.scale.x, this.plane.scale.y];
    this.lift = vh * (1 - this.fill) / 2 - vh * 0.025;
    this.width = this.plane.scale.x * 1.2;
    this.widthTotal = this.width * this.length; this.x = this.width * this.index;
    /* the title sits under the plane; it is a child of the plane, so undo the plane's own stretch */
    const tw = this.plane.scale.x * 1.16, th = tw / this.ta;
    this.title.scale.set(tw / this.plane.scale.x, th / this.plane.scale.y, 1);
    this.title.position.y = -0.5 - (th / 2 + vh * 0.012) / this.plane.scale.y;
  }
}

export function gallery(el, { items, bend = 3, borderRadius = 0.05, scrollSpeed = 2, scrollEase = 0.05, fill = 0.68, still = false, onFront }) {
  const renderer = new Renderer({ alpha: true, antialias: true, dpr: Math.min(window.devicePixelRatio || 1, 2) }), gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0); el.appendChild(gl.canvas);
  const camera = new Camera(gl); camera.fov = 45; camera.position.z = 20;
  const scene = new Transform(), geometry = new Plane(gl, { heightSegments: 50, widthSegments: 100 });
  const scroll = { ease: scrollEase, current: 0, target: 0, last: 0 };
  let screen, viewport, medias = [], raf = 0, on = false, front = -1;
  const measure = () => {
    screen = { width: el.clientWidth, height: el.clientHeight }; renderer.setSize(screen.width, screen.height);
    camera.perspective({ aspect: screen.width / screen.height });
    const height = 2 * Math.tan(camera.fov * Math.PI / 360) * camera.position.z; viewport = { width: height * camera.aspect, height };
  };
  measure();
  const all = items.concat(items), wake = () => { if (still && on) draw(); };
  medias = all.map((d, index) => new Media({ geometry, gl, image: d.image, lines: d.lines, index, length: all.length, scene, screen, viewport, bend, borderRadius, fill, wake }));
  const w = () => medias[0].width;
  const snap = () => { scroll.target = Math.round(scroll.target / w()) * w(); };
  const mod = (a, n) => ((a % n) + n) % n;
  function tell() { const i = mod(Math.round(scroll.target / w()), items.length); if (i !== front) { front = i; onFront && onFront(i); } }
  function draw() {
    if (still) scroll.current = scroll.target;
    scroll.current = lerp(scroll.current, scroll.target, scroll.ease);
    const dir = scroll.current > scroll.last ? 'right' : 'left';
    medias.forEach(m => m.update(scroll, dir));
    if (scroll.current === scroll.last || still) medias.forEach(m => { m.update(scroll, 'right'); m.update(scroll, 'left'); });
    renderer.render({ scene, camera }); scroll.last = scroll.current;
  }
  const loop = () => { if (!on) return; draw(); raf = requestAnimationFrame(loop); };
  const go = d => { scroll.target = (Math.round(scroll.target / w()) + d) * w(); tell(); if (still) draw(); };
  /* drag, with the original feel */
  let down = false, x0 = 0, p0 = 0, moved = 0, lx = 0, lt = 0, vel = 0;
  const unit = () => viewport.width / screen.width;
  el.addEventListener('pointerdown', e => { if (e.button) return; down = true; x0 = lx = e.clientX; lt = e.timeStamp; p0 = scroll.target; moved = 0; vel = 0; });
  addEventListener('pointermove', e => { if (!down) return; const d = x0 - e.clientX; moved = Math.max(moved, Math.abs(d)); vel = (lx - e.clientX) / Math.max(1, e.timeStamp - lt); lx = e.clientX; lt = e.timeStamp; scroll.target = p0 + d * unit() * scrollSpeed * 0.6; if (still) draw(); });
  const up = () => { if (!down) return; down = false; if (moved > 6) { if (Math.abs(vel) > 0.35 && Math.abs(scroll.target - p0) < w() * 0.5) scroll.target = p0 + Math.sign(vel) * w(); snap(); tell(); if (still) draw(); } };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);
  let wt = 0; el.addEventListener('wheel', e => { if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return; e.preventDefault(); scroll.target += (e.deltaX > 0 ? scrollSpeed : -scrollSpeed) * 0.2; clearTimeout(wt); wt = setTimeout(() => { snap(); tell(); if (still) draw(); }, 200); }, { passive: false });
  /* a press: on a side card it comes to the front, on the front card it opens */
  el.addEventListener('click', e => {
    if (moved > 6) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left - r.width / 2) * unit(), i = Math.round(x / w());
    if (i) go(i); else el.dispatchEvent(new CustomEvent('open', { detail: front }));
  });
  new ResizeObserver(() => { const i = Math.round(scroll.target / w()); measure(); medias.forEach(m => { m.extra = 0; m.onResize({ screen, viewport }); }); scroll.target = scroll.current = scroll.last = i * w(); draw(); }).observe(el);
  new IntersectionObserver(es => { const v = es[es.length - 1].isIntersecting; if (v === on) return; on = v; if (on) { if (still) draw(); else loop(); } else cancelAnimationFrame(raf); }, { rootMargin: '80px' }).observe(el);
  tell(); draw();
  return { go, busy: () => down };
}
