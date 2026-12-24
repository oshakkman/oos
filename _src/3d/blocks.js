/* What we do: 120 solid blocks, one light, three builds.
   0 Risk: a globe of plates with a gold scan. 1 Digital: four floors with work moving through them. 2 Governance: a locked tower.
   Between two builds the parts come apart, turn, and fly back into the next one (the "exploded view"). p runs from 0 to 2. */
import { Camera, Geometry, Mesh, Program, Renderer, Transform, Torus, Sphere } from 'ogl';

const N = 120, TAU = Math.PI * 2, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x)), smo = x => (x = clamp(x), x * x * (3 - 2 * x));
const out = x => 1 - Math.pow(1 - clamp(x), 3);
const qAxis = (x, y, z, a) => { const s = Math.sin(a / 2); return [x * s, y * s, z * s, Math.cos(a / 2)]; };
const qMul = (a, b) => [a[3] * b[0] + a[0] * b[3] + a[1] * b[2] - a[2] * b[1], a[3] * b[1] - a[0] * b[2] + a[1] * b[3] + a[2] * b[0], a[3] * b[2] + a[0] * b[1] - a[1] * b[0] + a[2] * b[3], a[3] * b[3] - a[0] * b[0] - a[1] * b[1] - a[2] * b[2]];
const nlerp = (a, b, t) => { const d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3] < 0 ? -1 : 1, q = a.map((v, i) => v + (b[i] * d - v) * t), l = Math.hypot(...q); return q.map(v => v / l); };

/* a box whose edges stay equally round however far a block is stretched: each corner carries its own piece of a sphere */
function roundedBox(gl) {
  const pos = [], sgn = [], idx = [], S = [-1, -0.55, 0, 0, 0.55, 1], G = [-1, -1, -1, 1, 1, 1], n = S.length;
  for (let f = 0; f < 6; f++) {
    const ax = f >> 1, s = f & 1 ? 1 : -1, u = (ax + 1) % 3, v = (ax + 2) % 3, b = pos.length / 3;
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const d = [0, 0, 0], g = [0, 0, 0]; d[ax] = s; d[u] = S[i]; d[v] = S[j]; g[ax] = s; g[u] = G[i]; g[v] = G[j];
      const l = Math.hypot(...d); pos.push(d[0] / l, d[1] / l, d[2] / l); sgn.push(...g);
    }
    for (let j = 0; j < n - 1; j++) for (let i = 0; i < n - 1; i++) { const a = b + j * n + i, c = a + n; s > 0 ? idx.push(a, a + 1, c, a + 1, c + 1, c) : idx.push(a, c, a + 1, a + 1, c, c + 1); }
  }
  return { position: { size: 3, data: new Float32Array(pos) }, corner: { size: 3, data: new Float32Array(sgn) }, index: { data: new Uint16Array(idx) } };
}

function builds() {
  const A = [], B = [], C = [];
  for (let i = 0; i < N; i++) {
    const y = 1 - 2 * (i + 0.5) / N, r = Math.sqrt(1 - y * y), a = i * 2.399963, x = Math.cos(a) * r, z = Math.sin(a) * r, hot = i === 34 || i === 58 || i === 79;
    A.push({ p: [x, y, z], q: qMul(qAxis(0, 1, 0, Math.atan2(x, z)), qAxis(1, 0, 0, -Math.asin(y))), s: [0.185, 0.185, 0.055], y, hot });
  }
  for (let l = 0; l < 4; l++) for (let i = 0; i < 30; i++) { const c = i % 6, r = i / 6 | 0; B.push({ p: [(c - 2.5) * 0.29, (l - 1.5) * 0.5, (r - 2) * 0.348], q: [0, 0, 0, 1], s: [0.265, 0.05, 0.322], l, path: [[1, 1], [2, 1], [2, 2], [3, 2], [3, 3], [4, 3]].some(([a, b]) => a === c && b === r) ? c + r : -1 }); }
  const u = 0.185, h = 0.36; const add = (x, l, z, hid) => C.push({ p: [x * u, -0.8 + l * h, z * u], q: [0, 0, 0, 1], s: hid ? [0.02, 0.02, 0.02] : [0.174, h - 0.013, 0.174], l, spine: !hid && x === 0 && z === (4 - l) });
  const ring = (n, l) => { for (let x = -n; x <= n; x++) for (let z = -n; z <= n; z++) if (Math.max(Math.abs(x), Math.abs(z)) === n) add(x, l, z); };
  ring(4, 0); ring(3, 1); ring(2, 2); ring(1, 3); ring(2, 1); ring(1, 2); add(0, 4, 0); /* 32+24+16+8+16+8+1 = 105 */
  while (C.length < N) add(0, 1 + (C.length % 2), 0, true);
  return [A, B, C];
}

export function blocks(canvas, { still = false } = {}) {
  const renderer = new Renderer({ canvas, alpha: true, antialias: true, dpr: Math.min(window.devicePixelRatio || 1, 2) }), gl = renderer.gl;
  gl.clearColor(0, 0, 0, 0);
  const camera = new Camera(gl, { fov: 26, near: 1, far: 40 }), scene = new Transform(), rig = new Transform(); rig.setParent(scene);
  const iP = new Float32Array(N * 3), iS = new Float32Array(N * 3), iQ = new Float32Array(N * 4), iH = new Float32Array(N), box = roundedBox(gl);
  const geo = new Geometry(gl, { ...box, iP: { instanced: 1, size: 3, data: iP }, iS: { instanced: 1, size: 3, data: iS }, iQ: { instanced: 1, size: 4, data: iQ }, iH: { instanced: 1, size: 1, data: iH } });
  const LIGHT = `vec3 lit(vec3 n,vec3 base,float dep){vec3 L=normalize(vec3(-.45,.8,.62));float d=max(dot(n,L),0.);float f=max(dot(n,normalize(vec3(.8,.1,.35))),0.);
      vec3 c=base*(.17+.86*d+.12*f);return mix(vec3(.067,.071,.078),c,dep);}`;
  const program = new Program(gl, {
    cullFace: null,
    vertex: `precision highp float;attribute vec3 position,corner,iP,iS;attribute vec4 iQ;attribute float iH;uniform mat4 modelViewMatrix,projectionMatrix;varying vec3 vN;varying float vH,vD;
      vec3 rot(vec4 q,vec3 v){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
      void main(){float r=min(.02,min(iS.x,min(iS.y,iS.z))*.42);vec3 p=corner*(iS*.5-r)+position*r;p=rot(iQ,p)+iP;vec4 m=modelViewMatrix*vec4(p,1.);vN=mat3(modelViewMatrix)*rot(iQ,position);vH=iH;vD=m.z;gl_Position=projectionMatrix*m;}`,
    fragment: `precision highp float;varying vec3 vN;varying float vH,vD;uniform float uZ;${LIGHT}
      void main(){vec3 base=mix(vec3(.957,.949,.929),vec3(.98,.70,.05),vH);vec3 n=normalize(vN);float dep=clamp(1.05-(-vD-uZ+.9)*.27,.3,1.);gl_FragColor=vec4(lit(n,base,dep)+vec3(.886,.659,.067)*vH*.12,1.);}`,
    uniforms: { uZ: { value: 8 } }
  });
  const mesh = new Mesh(gl, { geometry: geo, program, frustumCulled: false }); mesh.setParent(rig);
  const solid = (col, k) => new Program(gl, { vertex: `attribute vec3 position,normal;uniform mat4 modelViewMatrix,projectionMatrix;uniform mat3 normalMatrix;varying vec3 vN;void main(){vN=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragment: `precision highp float;varying vec3 vN;uniform vec3 uC;uniform float uK;${LIGHT}void main(){vec3 n=normalize(vN);gl_FragColor=vec4(mix(uC,lit(n,uC,1.),uK),1.);}`, uniforms: { uC: { value: col }, uK: { value: k } } });
  const core = new Mesh(gl, { geometry: new Sphere(gl, { radius: 0.9, widthSegments: 48, heightSegments: 32 }), program: solid([0.16, 0.166, 0.18], 1) }); core.setParent(rig);
  const ringM = new Mesh(gl, { geometry: new Torus(gl, { radius: 1, tube: 0.011, radialSegments: 8, tubularSegments: 120 }), program: solid([0.886, 0.659, 0.067], 0) }); ringM.setParent(rig); ringM.rotation.x = Math.PI / 2;
  const SH = builds(), RND = Array.from({ length: N }, (_, i) => { const f = k => { const v = Math.sin((i + 1) * k) * 43758.5453; return v - Math.floor(v); }; const x = f(12.99) * 2 - 1, y = f(78.23) * 2 - 1, z = f(37.72) * 2 - 1, l = Math.hypot(x, y, z) || 1; return { a: [x / l, y / l, z / l], d: f(5.13) * 0.32, r: 0.6 + f(9.7) * 0.7 }; });
  let W = 0, H = 0, ox = 0, oy = 0, zoom = 8, ya = 0, yv = 0, tw = 0;
  function size(cx, cy, px) { /* centre of the object in the canvas and its radius, in pixels */
    canvas.style.width = canvas.style.height = ''; W = canvas.clientWidth; H = canvas.clientHeight; if (!W || !H) return; renderer.setSize(W, H); canvas.style.width = canvas.style.height = '';
    const half = Math.tan(13 * Math.PI / 180); zoom = H * 1.22 / (2 * half * px); camera.perspective({ aspect: W / H });
    ox = (cx - W / 2) / H * 2 * half * zoom; oy = -(cy - H / 2) / H * 2 * half * zoom; program.uniforms.uZ.value = zoom;
  }
  function draw(t, p) {
    if (!W) return; p = clamp(p, 0, 2); const s = Math.min(1, Math.floor(p)), u = p - s, F = SH[s], T = SH[s + 1], T0 = t * 0.001;
    const wt = [clamp(1 - p * 3), clamp(1 - Math.abs(p - 1) * 3), clamp(1 - (2 - p) * 3)], scan = still ? 0.12 : Math.sin(T0 * 0.8) * 0.96, flow = still ? 5 : (T0 * 2.4) % 11;
    for (let i = 0; i < N; i++) {
      const a = F[i], b = T[i], r = RND[i], e = clamp((u - r.d * 0.6) / (1 - 0.32 * 0.6 - 0.02)), m = smo(e), ex = Math.pow(Math.sin(Math.PI * smo(e)), 0.8) * (e > 0 && e < 1 ? 1 : 0);
      let x = a.p[0] + (b.p[0] - a.p[0]) * m, y = a.p[1] + (b.p[1] - a.p[1]) * m, z = a.p[2] + (b.p[2] - a.p[2]) * m;
      const l = Math.hypot(x, y, z) + 0.35; x += (x / l * 0.55 + r.a[0] * 0.5) * ex * r.r; y += (y / l * 0.55 + r.a[1] * 0.5) * ex * r.r; z += (z / l * 0.55 + r.a[2] * 0.5) * ex * r.r;
      let h = 0, q = nlerp(a.q, b.q, m); if (ex > 0.001) q = qMul(qAxis(...r.a, ex * 1.7), q);
      const A = SH[0][i], B = SH[1][i], C = SH[2][i];
      if (wt[0]) { const near = clamp(1 - Math.abs(A.y - scan) / 0.13); h = Math.max(h, wt[0] * (A.hot ? 1 : near * 0.85)); const up = (A.hot ? 0.2 : near * 0.05) * wt[0]; x += A.p[0] * up; y += A.p[1] * up; z += A.p[2] * up; }
      if (wt[1] && B.path >= 0) { const d = flow - (B.path - 2) * 0.5 - (3 - B.l) * 1.6, k = clamp(d * 2.2) * clamp((3.2 - d) * 1.2); h = Math.max(h, wt[1] * k); y += 0.07 * k * wt[1]; }
      if (wt[2] && C.spine) { const k = still ? 1 : clamp((T0 * 1.1 % 9) - C.l * 0.7) * clamp((8.6 - (T0 * 1.1 % 9)) * 2); h = Math.max(h, wt[2] * k); }
      iP.set([x, y, z], i * 3); iQ.set(q, i * 4); iH[i] = h; for (let k = 0; k < 3; k++) iS[i * 3 + k] = a.s[k] + (b.s[k] - a.s[k]) * m;
    }
    for (const k of ['iP', 'iS', 'iQ', 'iH']) geo.attributes[k].needsUpdate = true;
    const g = s ? 0 : out(1 - u * 4); core.scale.set(Math.max(0.001, g)); core.visible = g > 0.01; ringM.visible = g > 0.01; const rr = Math.sqrt(Math.max(0.02, 1 - scan * scan)) * 1.1 + 0.03; ringM.scale.set(rr * Math.max(0.001, g), rr * Math.max(0.001, g), Math.max(0.001, g)); ringM.position.y = scan * g;
    rig.rotation.y = 0.68 + 0.34 * Math.sin(tw) + ya; rig.position.set(ox, oy, 0); camera.position.set(0, 0, zoom); rig.rotation.order = 'XYZ'; rig.rotation.x = 0.42;
    renderer.render({ scene, camera });
  }
  return { size, draw, spin(dt) { tw += dt * 0.00035; ya += yv; yv *= 0.94; }, push(d) { yv = d * 0.006; ya += yv; } };
}
