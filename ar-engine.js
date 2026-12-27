/* ==========================================================================
   Aarav Automations — Raw WebGL 1.0 3D & AR Engine (Zero Three.js)
   1) #ar-bg-canvas        : Persistent full-viewport WebGL 1.0 AR Backdrop
      - rubik    : True 27-cubie 3x3x3 Rubik's Cube with animated 90° turns
      - matrix   : Concentric counter-rotating gyroscope rings + nodes
      - hologram : 3D perspective architectural grid + icosahedron + scan ring
      - vortex   : Depth-streaming octagonal prism tunnel
   2) #hero-3d-canvas      : Interactive Neural Automation Core (4 presets)
   3) #specimen-3d-canvas  : Section 01 draggable faceted Torus-Monolith
   ========================================================================== */
(function () {
  "use strict";

  const REDUCED_MOTION = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const SCENE_KEY = "aarav_ar_scene";
  const FINISH_KEY = "aarav_cube_finish";

  const state = {
    scene: localStorage.getItem(SCENE_KEY) || "rubik",
    cubeFinish: localStorage.getItem(FINISH_KEY) || "silver-white",
    paused: false,
    heroPreset: "core",
    pointerX: 0,
    pointerY: 0,
    scrollFrac: 0,
  };

  if (!["rubik", "matrix", "hologram", "vortex"].includes(state.scene)) state.scene = "rubik";
  if (!["silver-white", "obsidian"].includes(state.cubeFinish)) state.cubeFinish = "silver-white";

  window.addEventListener("pointermove", (e) => {
    state.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    state.pointerY = (e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1;
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    state.scrollFrac = Math.min(1, Math.max(0, window.scrollY / max));
  }, { passive: true });

  function getAccentRGB() {
    const raw = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "192, 132, 252";
    const parts = raw.split(",").map((n) => parseFloat(n.trim()));
    return [
      (Number.isFinite(parts[0]) ? parts[0] : 192) / 255,
      (Number.isFinite(parts[1]) ? parts[1] : 132) / 255,
      (Number.isFinite(parts[2]) ? parts[2] : 252) / 255,
    ];
  }

  /* ---------- Tiny Matrix Math Library (Column-Major Float32Array) ---------- */
  function mat4Identity() {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat4Mul(a, b) {
    const out = new Float32Array(16);
    for (let c = 0; c < 4; c++) {
      for (let r = 0; r < 4; r++) {
        out[c * 4 + r] =
          a[0 * 4 + r] * b[c * 4 + 0] +
          a[1 * 4 + r] * b[c * 4 + 1] +
          a[2 * 4 + r] * b[c * 4 + 2] +
          a[3 * 4 + r] * b[c * 4 + 3];
      }
    }
    return out;
  }
  function mat4Perspective(fovRad, aspect, near, far) {
    const f = 1.0 / Math.tan(fovRad / 2);
    const nf = 1 / (near - far);
    return new Float32Array([
      f / aspect, 0, 0, 0,
      0, f, 0, 0,
      0, 0, (far + near) * nf, -1,
      0, 0, (2 * far * near) * nf, 0,
    ]);
  }
  function mat4Translate(x, y, z) {
    return new Float32Array([1,0,0,0, 0,1,0,0, 0,0,1,0, x,y,z,1]);
  }
  function mat4Scale(x, y, z) {
    return new Float32Array([x,0,0,0, 0,y,0,0, 0,0,z,0, 0,0,0,1]);
  }
  function mat4RotateX(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([1,0,0,0, 0,c,s,0, 0,-s,c,0, 0,0,0,1]);
  }
  function mat4RotateY(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([c,0,-s,0, 0,1,0,0, s,0,c,0, 0,0,0,1]);
  }
  function mat4RotateZ(rad) {
    const c = Math.cos(rad), s = Math.sin(rad);
    return new Float32Array([c,s,0,0, -s,c,0,0, 0,0,1,0, 0,0,0,1]);
  }
  function mat3FromMat4(m) {
    return new Float32Array([m[0], m[1], m[2], m[4], m[5], m[6], m[8], m[9], m[10]]);
  }

  /* ---------- PBR / Fresnel / ACES Filmic Shader Pair ---------- */
  const PBR_VS = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uMVP;
    uniform mat4 uModel;
    uniform mat3 uNMat;
    varying vec3 vWorldNorm;
    varying vec3 vWorldPos;
    void main() {
      vec4 wp = uModel * vec4(aPos, 1.0);
      vWorldPos = wp.xyz;
      vWorldNorm = normalize(uNMat * aNorm);
      gl_Position = uMVP * vec4(aPos, 1.0);
    }
  `;
  const PBR_FS = `
    precision mediump float;
    varying vec3 vWorldNorm;
    varying vec3 vWorldPos;
    uniform vec3 uBaseColor;
    uniform vec3 uAccent;
    uniform float uMetallic;
    uniform float uRoughness;
    uniform float uRimStrength;
    uniform float uEmissive;
    uniform float uAlpha;
    void main() {
      vec3 N = normalize(vWorldNorm);
      vec3 V = normalize(vec3(0.0, 0.25, 6.2) - vWorldPos);
      vec3 L1 = normalize(vec3(4.5, 6.0, 5.2));
      vec3 L2 = normalize(vec3(-5.0, -2.0, 3.0));
      vec3 L3 = normalize(vec3(0.0, -5.0, -2.0));

      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float d3 = max(dot(N, L3), 0.0);

      vec3 H1 = normalize(L1 + V);
      vec3 H2 = normalize(L2 + V);
      float shin = mix(96.0, 14.0, uRoughness);
      float spec1 = pow(max(dot(N, H1), 0.0), shin) * mix(0.45, 1.25, uMetallic);
      float spec2 = pow(max(dot(N, H2), 0.0), shin * 0.7) * 0.55;

      float fresnel = pow(1.0 - max(dot(N, V), 0.0), 2.8);
      vec3 specTint = mix(vec3(1.0), uBaseColor, uMetallic);

      vec3 ambient = uBaseColor * 0.16;
      vec3 diff = uBaseColor * (1.0 - uMetallic * 0.55) * (d1 * 0.92 + d2 * 0.22 + d3 * 0.10);
      vec3 col = ambient + diff
               + specTint * spec1 * 1.1
               + uAccent * (spec2 * 0.85 + fresnel * uRimStrength + d2 * 0.28 + uEmissive);

      // ACES Filmic tone mapping
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      gl_FragColor = vec4(clamp(col, 0.0, 1.0), uAlpha);
    }
  `;

  function compileShader(gl, type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn("WebGL shader error:", gl.getShaderInfoLog(s));
    }
    return s;
  }

  function createPbrProgram(gl) {
    const prog = gl.createProgram();
    gl.attachShader(prog, compileShader(gl, gl.VERTEX_SHADER, PBR_VS));
    gl.attachShader(prog, compileShader(gl, gl.FRAGMENT_SHADER, PBR_FS));
    gl.linkProgram(prog);
    return {
      prog,
      aPos: gl.getAttribLocation(prog, "aPos"),
      aNorm: gl.getAttribLocation(prog, "aNorm"),
      uMVP: gl.getUniformLocation(prog, "uMVP"),
      uModel: gl.getUniformLocation(prog, "uModel"),
      uNMat: gl.getUniformLocation(prog, "uNMat"),
      uBaseColor: gl.getUniformLocation(prog, "uBaseColor"),
      uAccent: gl.getUniformLocation(prog, "uAccent"),
      uMetallic: gl.getUniformLocation(prog, "uMetallic"),
      uRoughness: gl.getUniformLocation(prog, "uRoughness"),
      uRimStrength: gl.getUniformLocation(prog, "uRimStrength"),
      uEmissive: gl.getUniformLocation(prog, "uEmissive"),
      uAlpha: gl.getUniformLocation(prog, "uAlpha"),
    };
  }

  function uploadMesh(gl, geom) {
    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geom.pos), gl.STATIC_DRAW);

    const normBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(geom.norm), gl.STATIC_DRAW);

    return { posBuf, normBuf, count: geom.pos.length / 3 };
  }

  function bindAndDraw(gl, p, mesh, mvp, model, baseRGB, accentRGB, opts = {}) {
    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.posBuf);
    gl.enableVertexAttribArray(p.aPos);
    gl.vertexAttribPointer(p.aPos, 3, gl.FLOAT, false, 0, 0);

    gl.bindBuffer(gl.ARRAY_BUFFER, mesh.normBuf);
    gl.enableVertexAttribArray(p.aNorm);
    gl.vertexAttribPointer(p.aNorm, 3, gl.FLOAT, false, 0, 0);

    gl.uniformMatrix4fv(p.uMVP, false, mvp);
    gl.uniformMatrix4fv(p.uModel, false, model);
    gl.uniformMatrix3fv(p.uNMat, false, mat3FromMat4(model));
    gl.uniform3f(p.uBaseColor, baseRGB[0], baseRGB[1], baseRGB[2]);
    gl.uniform3f(p.uAccent, accentRGB[0], accentRGB[1], accentRGB[2]);
    gl.uniform1f(p.uMetallic, opts.metallic ?? 0.35);
    gl.uniform1f(p.uRoughness, opts.roughness ?? 0.28);
    gl.uniform1f(p.uRimStrength, opts.rim ?? 0.65);
    gl.uniform1f(p.uEmissive, opts.emissive ?? 0.0);
    gl.uniform1f(p.uAlpha, opts.alpha ?? 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, mesh.count);
  }

  /* ---------- Procedural Geometry Builders ---------- */
  function pushTri(pos, norm, a, b, c, na, nb, nc) {
    pos.push(a[0], a[1], a[2], b[0], b[1], b[2], c[0], c[1], c[2]);
    if (na && nb && nc) {
      norm.push(na[0], na[1], na[2], nb[0], nb[1], nb[2], nc[0], nc[1], nc[2]);
    } else {
      const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
      const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
      const l = Math.hypot(nx, ny, nz) || 1;
      nx /= l; ny /= l; nz /= l;
      norm.push(nx, ny, nz, nx, ny, nz, nx, ny, nz);
    }
  }

  // Beveled Box (smoothly chamfered industrial edges)
  function buildBeveledBox(size = 1, bevel = 0.08) {
    const pos = [], norm = [];
    const h = size / 2;
    const i = h - bevel;
    const faces = [
      { n: [0,0,1],  p: [[-i,-i,h],[i,-i,h],[i,i,h],[-i,i,h]] },
      { n: [0,0,-1], p: [[i,-i,-h],[-i,-i,-h],[-i,i,-h],[i,i,-h]] },
      { n: [1,0,0],  p: [[h,-i,i],[h,-i,-i],[h,i,-i],[h,i,i]] },
      { n: [-1,0,0], p: [[-h,-i,-i],[-h,-i,i],[-h,i,i],[-h,i,-i]] },
      { n: [0,1,0],  p: [[-i,h,i],[i,h,i],[i,h,-i],[-i,h,-i]] },
      { n: [0,-1,0], p: [[-i,-h,-i],[i,-h,-i],[i,-h,i],[-i,-h,i]] },
    ];
    faces.forEach((f) => {
      const [a, b, c, d] = f.p;
      pushTri(pos, norm, a, b, c, f.n, f.n, f.n);
      pushTri(pos, norm, a, c, d, f.n, f.n, f.n);
    });
    // Outer chamfer strips connecting inner face edges
    const edges = [
      [[-i,i,h],[i,i,h],[i,h,i],[-i,h,i]],
      [[i,-i,h],[-i,-i,h],[-i,-h,i],[i,-h,i]],
      [[i,-i,h],[i,i,h],[h,i,i],[h,-i,i]],
      [[-i,i,h],[-i,-i,h],[-h,-i,i],[-h,i,i]],
      [[i,i,-h],[-i,i,-h],[-i,h,-i],[i,h,-i]],
      [[-i,-i,-h],[i,-i,-h],[i,-h,-i],[-i,-h,-i]],
      [[-i,-i,-h],[-i,i,-h],[-h,i,-i],[-h,-i,-i]],
      [[i,i,-h],[i,-i,-h],[h,-i,-i],[h,i,-i]],
      [[h,i,i],[h,i,-i],[i,h,-i],[i,h,i]],
      [[-h,i,-i],[-h,i,i],[-i,h,i],[-i,h,-i]],
      [[h,-i,-i],[h,-i,i],[i,-h,i],[i,-h,-i]],
      [[-h,-i,i],[-h,-i,-i],[-i,-h,-i],[-i,-h,i]],
    ];
    edges.forEach(([a, b, c, d]) => {
      pushTri(pos, norm, a, b, c);
      pushTri(pos, norm, a, c, d);
    });
    // 8 chamfer corners
    for (const sx of [-1, 1]) {
      for (const sy of [-1, 1]) {
        for (const sz of [-1, 1]) {
          const px = [sx * h, sy * i, sz * i];
          const py = [sx * i, sy * h, sz * i];
          const pz = [sx * i, sy * i, sz * h];
          if (sx * sy * sz > 0) pushTri(pos, norm, px, py, pz);
          else pushTri(pos, norm, px, pz, py);
        }
      }
    }
    return { pos, norm };
  }

  // Smooth Torus
  function buildTorus(R = 1.0, r = 0.08, segU = 56, segV = 18) {
    const pos = [], norm = [];
    for (let u = 0; u < segU; u++) {
      const u0 = (u / segU) * Math.PI * 2;
      const u1 = ((u + 1) / segU) * Math.PI * 2;
      for (let v = 0; v < segV; v++) {
        const v0 = (v / segV) * Math.PI * 2;
        const v1 = ((v + 1) / segV) * Math.PI * 2;
        const pt = (ua, va) => {
          const cx = Math.cos(ua), sx = Math.sin(ua);
          const cv = Math.cos(va), sv = Math.sin(va);
          const x = (R + r * cv) * cx;
          const y = (R + r * cv) * sx;
          const z = r * sv;
          return { p: [x, y, z], n: [cv * cx, cv * sx, sv] };
        };
        const a = pt(u0, v0), b = pt(u1, v0), c = pt(u1, v1), d = pt(u0, v1);
        pushTri(pos, norm, a.p, b.p, c.p, a.n, b.n, c.n);
        pushTri(pos, norm, a.p, c.p, d.p, a.n, c.n, d.n);
      }
    }
    return { pos, norm };
  }

  // Faceted Icosahedron (crisp sculptural monolith core)
  function buildIcosahedron(radius = 1.0) {
    const phi = (1 + Math.sqrt(5)) / 2;
    const raw = [
      [-1,phi,0],[1,phi,0],[-1,-phi,0],[1,-phi,0],
      [0,-1,phi],[0,1,phi],[0,-1,-phi],[0,1,-phi],
      [phi,0,-1],[phi,0,1],[-phi,0,-1],[-phi,0,1],
    ].map(([x, y, z]) => {
      const l = Math.hypot(x, y, z);
      return [(x / l) * radius, (y / l) * radius, (z / l) * radius];
    });
    const idx = [
      [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
      [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
      [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
      [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1],
    ];
    const pos = [], norm = [];
    idx.forEach(([a, b, c]) => pushTri(pos, norm, raw[a], raw[b], raw[c]));
    return { pos, norm };
  }

  // Octahedron (sleek satellite / data node)
  function buildOctahedron(r = 1.0) {
    const v = [[r,0,0],[-r,0,0],[0,r,0],[0,-r,0],[0,0,r],[0,0,-r]];
    const idx = [[2,4,0],[2,0,5],[2,5,1],[2,1,4],[3,0,4],[3,5,0],[3,1,5],[3,4,1]];
    const pos = [], norm = [];
    idx.forEach(([a, b, c]) => pushTri(pos, norm, v[a], v[b], v[c]));
    return { pos, norm };
  }

  // Thin Prism Ring (for Vortex tunnel)
  function buildPolyRing(R = 1.0, thick = 0.09, depth = 0.14, sides = 8) {
    const pos = [], norm = [];
    const rOut = R, rIn = R - thick, hz = depth / 2;
    for (let i = 0; i < sides; i++) {
      const a0 = (i / sides) * Math.PI * 2;
      const a1 = ((i + 1) / sides) * Math.PI * 2;
      const c0 = Math.cos(a0), s0 = Math.sin(a0);
      const c1 = Math.cos(a1), s1 = Math.sin(a1);
      const of0 = [rOut*c0, rOut*s0, hz], of1 = [rOut*c1, rOut*s1, hz];
      const if0 = [rIn*c0, rIn*s0, hz],   if1 = [rIn*c1, rIn*s1, hz];
      const ob0 = [rOut*c0, rOut*s0, -hz], ob1 = [rOut*c1, rOut*s1, -hz];
      const ib0 = [rIn*c0, rIn*s0, -hz],   ib1 = [rIn*c1, rIn*s1, -hz];
      // Front
      pushTri(pos, norm, of0, of1, if1); pushTri(pos, norm, of0, if1, if0);
      // Back
      pushTri(pos, norm, ob1, ob0, ib0); pushTri(pos, norm, ob1, ib0, ib1);
      // Outer
      pushTri(pos, norm, ob0, ob1, of1); pushTri(pos, norm, ob0, of1, of0);
      // Inner
      pushTri(pos, norm, if0, if1, ib1); pushTri(pos, norm, if0, ib1, ib0);
    }
    return { pos, norm };
  }

  function resizeCanvas(canvas, gl, maxDpr = 2) {
    const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    const w = Math.max(1, Math.floor(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.floor(canvas.clientHeight * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    gl.viewport(0, 0, w, h);
    return { w, h, aspect: w / h };
  }

  /* ========================================================================
     1. PERSISTENT FULL-VIEWPORT LIVING AR BACKDROP (#ar-bg-canvas)
     ======================================================================== */
  (function initBackdrop() {
    const canvas = document.getElementById("ar-bg-canvas");
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) return;

    const p = createPbrProgram(gl);
    const cubieMesh = uploadMesh(gl, buildBeveledBox(0.88, 0.095));
    const tileMesh = uploadMesh(gl, buildBeveledBox(0.76, 0.045));
    const ringMesh = uploadMesh(gl, buildTorus(1.0, 0.038, 64, 16));
    const coreMesh = uploadMesh(gl, buildIcosahedron(0.85));
    const octMesh = uploadMesh(gl, buildOctahedron(0.18));
    const gridBarMesh = uploadMesh(gl, buildBeveledBox(1.0, 0.0));
    const vortexMesh = uploadMesh(gl, buildPolyRing(1.85, 0.12, 0.18, 8));

    // 27 Rubik cubies with real orientation matrices
    const cubies = [];
    for (let x = -1; x <= 1; x++) {
      for (let y = -1; y <= 1; y++) {
        for (let z = -1; z <= 1; z++) {
          cubies.push({ ix: x, iy: y, iz: z, rot: mat4Identity() });
        }
      }
    }

    let move = null; // { axis: 'x'|'y'|'z', layer: -1|0|1, dir: 1|-1, progress: 0..1 }
    let moveCooldown = 0.7;

    function startNextMove() {
      const axes = ["x", "y", "z"];
      const axis = axes[Math.floor(Math.random() * 3)];
      const layer = Math.floor(Math.random() * 3) - 1;
      const dir = Math.random() > 0.5 ? 1 : -1;
      move = { axis, layer, dir, progress: 0 };
    }

    function commitMove(m) {
      const angle = m.dir * (Math.PI / 2);
      const rotMat = m.axis === "x" ? mat4RotateX(angle) : m.axis === "y" ? mat4RotateY(angle) : mat4RotateZ(angle);
      cubies.forEach((c) => {
        const match = (m.axis === "x" && c.ix === m.layer) ||
                      (m.axis === "y" && c.iy === m.layer) ||
                      (m.axis === "z" && c.iz === m.layer);
        if (!match) return;
        let nx = c.ix, ny = c.iy, nz = c.iz;
        if (m.axis === "x") { ny = -m.dir * c.iz; nz = m.dir * c.iy; }
        else if (m.axis === "y") { nx = m.dir * c.iz; nz = -m.dir * c.ix; }
        else { nx = -m.dir * c.iy; ny = m.dir * c.ix; }
        c.ix = Math.round(nx); c.iy = Math.round(ny); c.iz = Math.round(nz);
        c.rot = mat4Mul(rotMat, c.rot);
      });
    }

    let t = 0;
    let lastTs = performance.now();

    function draw(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!state.paused && !REDUCED_MOTION) t += dt;

      const { aspect } = resizeCanvas(canvas, gl, 1.5);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.useProgram(p.prog);

      const accent = getAccentRGB();
      const energy = window.AaravAudio ? window.AaravAudio.getEnergy() : 0;
      const proj = mat4Perspective((44 * Math.PI) / 180, aspect, 0.5, 45);
      // Offset backdrop slightly right on desktop for strong left-side headline legibility
      const xShift = window.innerWidth > 900 ? 1.85 : 0.0;
      const view = mat4Translate(
        xShift + state.pointerX * -0.45,
        state.pointerY * 0.28,
        -8.6
      );

      if (state.scene === "rubik") {
        if (!state.paused && !REDUCED_MOTION) {
          if (move) {
            move.progress += dt * 1.15;
            if (move.progress >= 1) {
              commitMove(move);
              move = null;
              moveCooldown = 0.55;
            }
          } else {
            moveCooldown -= dt;
            if (moveCooldown <= 0) startNextMove();
          }
        }

        let easeAng = 0;
        if (move) {
          const u = move.progress;
          const eased = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          easeAng = eased * move.dir * (Math.PI / 2);
        }
        const sliceMat = move
          ? (move.axis === "x" ? mat4RotateX(easeAng) : move.axis === "y" ? mat4RotateY(easeAng) : mat4RotateZ(easeAng))
          : mat4Identity();

        const globalRot = mat4Mul(
          mat4RotateX(0.48 + state.scrollFrac * 0.8 + state.pointerY * 0.14),
          mat4RotateY(-0.62 + t * 0.18 + state.pointerX * 0.2)
        );

        const isSilver = state.cubeFinish === "silver-white";
        const bodyColor = isSilver ? [0.84, 0.86, 0.92] : [0.09, 0.08, 0.14];
        const accentTile = isSilver ? [0.96, 0.97, 1.0] : accent;
        const rimVal = (isSilver ? 0.58 : 1.05) + energy * 0.45;

        cubies.forEach((c) => {
          const spacing = 0.95;
          let m = mat4Mul(mat4Translate(c.ix * spacing, c.iy * spacing, c.iz * spacing), c.rot);
          const inSlice = move && (
            (move.axis === "x" && c.ix === move.layer) ||
            (move.axis === "y" && c.iy === move.layer) ||
            (move.axis === "z" && c.iz === move.layer)
          );
          if (inSlice) m = mat4Mul(sliceMat, m);
          const model = mat4Mul(globalRot, m);
          const mvp = mat4Mul(proj, mat4Mul(view, model));
          const isCoreEdge = (Math.abs(c.ix) + Math.abs(c.iy) + Math.abs(c.iz)) >= 2;
          bindAndDraw(gl, p, cubieMesh, mvp, model, bodyColor, accent, {
            metallic: isSilver ? 0.55 : 0.72,
            roughness: isSilver ? 0.24 : 0.22,
            rim: rimVal,
            emissive: isCoreEdge ? energy * 0.08 : 0.0,
            alpha: 0.72,
          });
          // Subtle metallic center face inset highlight on outer-most cubies
          if ((Math.abs(c.ix) + Math.abs(c.iy) + Math.abs(c.iz)) === 1) {
            const innerModel = mat4Mul(model, mat4Scale(1.03, 1.03, 1.03));
            const innerMvp = mat4Mul(proj, mat4Mul(view, innerModel));
            bindAndDraw(gl, p, tileMesh, innerMvp, innerModel, accentTile, accent, {
              metallic: 0.85,
              roughness: 0.16,
              rim: rimVal + 0.35,
              emissive: 0.06 + energy * 0.18,
              alpha: 0.82,
            });
          }
        });
      } else if (state.scene === "matrix") {
        const base = mat4Mul(mat4RotateX(0.32 + state.pointerY * 0.18), mat4RotateY(t * 0.16 + state.pointerX * 0.2));
        const ringScales = [1.4, 2.05, 2.75, 3.35];
        ringScales.forEach((s, i) => {
          const rm = mat4Mul(
            base,
            mat4Mul(
              mat4RotateX(t * (0.28 + i * 0.07) * (i % 2 ? -1 : 1) + i * 0.65),
              mat4Mul(mat4RotateY(t * (0.22 + i * 0.05)), mat4Scale(s, s, s))
            )
          );
          bindAndDraw(gl, p, ringMesh, mat4Mul(proj, mat4Mul(view, rm)), rm,
            i % 2 === 0 ? [0.85, 0.87, 0.94] : [0.16, 0.13, 0.24],
            accent,
            { metallic: 0.88, roughness: 0.18, rim: 0.95 + energy * 0.5, emissive: energy * 0.08, alpha: 0.78 }
          );
        });
        for (let k = 0; k < 10; k++) {
          const ang = (k / 10) * Math.PI * 2 + t * 0.5;
          const r = 2.05 + Math.sin(t + k) * 0.65;
          const nm = mat4Mul(base, mat4Translate(Math.cos(ang) * r, Math.sin(ang * 1.4) * 1.4, Math.sin(ang) * r));
          bindAndDraw(gl, p, octMesh, mat4Mul(proj, mat4Mul(view, nm)), nm, [0.92, 0.93, 0.98], accent, {
            metallic: 0.65, roughness: 0.2, rim: 1.2 + energy * 0.6, emissive: 0.08, alpha: 0.85,
          });
        }
      } else if (state.scene === "hologram") {
        // Architectural floor grid + levitating icosahedron + sweeping scan ring
        const gridView = mat4Mul(mat4Translate(xShift * 0.55, -1.6, -7.8), mat4RotateX(0.24 + state.pointerY * 0.08));
        for (let i = -5; i <= 5; i++) {
          const mz = mat4Mul(gridView, mat4Mul(mat4Translate(i * 1.05, 0, 0), mat4Scale(0.025, 0.015, 11)));
          bindAndDraw(gl, p, gridBarMesh, mat4Mul(proj, mz), mz, [0.45, 0.42, 0.58], accent, {
            metallic: 0.6, roughness: 0.3, rim: 0.9, emissive: 0.14, alpha: 0.38,
          });
          const mx = mat4Mul(gridView, mat4Mul(mat4Translate(0, 0, i * 1.05), mat4Scale(11, 0.015, 0.025)));
          bindAndDraw(gl, p, gridBarMesh, mat4Mul(proj, mx), mx, [0.45, 0.42, 0.58], accent, {
            metallic: 0.6, roughness: 0.3, rim: 0.9, emissive: 0.14, alpha: 0.38,
          });
        }
        const coreM = mat4Mul(
          mat4Translate(xShift, Math.sin(t * 1.1) * 0.28 + 0.3, -8.2),
          mat4Mul(mat4RotateY(t * 0.38), mat4RotateX(t * 0.22))
        );
        bindAndDraw(gl, p, coreMesh, mat4Mul(proj, coreM), coreM, [0.88, 0.9, 0.96], accent, {
          metallic: 0.55, roughness: 0.22, rim: 1.1 + energy * 0.55, emissive: 0.06, alpha: 0.85,
        });
        const scanY = Math.sin(t * 1.6) * 1.35 + 0.3;
        const scanM = mat4Mul(
          mat4Translate(xShift, scanY, -8.2),
          mat4Mul(mat4RotateX(Math.PI / 2), mat4Scale(1.75, 1.75, 0.5))
        );
        bindAndDraw(gl, p, ringMesh, mat4Mul(proj, scanM), scanM, accent, accent, {
          metallic: 0.9, roughness: 0.1, rim: 1.6, emissive: 0.65 + energy * 0.4, alpha: 0.82,
        });
      } else {
        // Prism Vortex: depth-streaming octagonal rings
        for (let i = 0; i < 11; i++) {
          const zCycle = ((i * 2.1 + t * 2.4) % 23.1);
          const z = -22 + zCycle;
          const fade = Math.min(1, zCycle / 7) * Math.min(1, (23.1 - zCycle) / 5);
          const vm = mat4Mul(
            mat4Translate(xShift * 0.35 + Math.sin(t * 0.6 + i * 0.4) * 0.45, state.pointerY * 0.35, z),
            mat4Mul(mat4RotateZ(t * 0.22 + i * 0.28), mat4Scale(1.35, 1.35, 1.0))
          );
          bindAndDraw(gl, p, vortexMesh, mat4Mul(proj, vm), vm,
            i % 2 === 0 ? [0.82, 0.85, 0.93] : [0.22, 0.16, 0.36],
            accent,
            { metallic: 0.85, roughness: 0.18, rim: 1.0 + energy * 0.5, emissive: 0.12 + energy * 0.12, alpha: fade * 0.68 }
          );
        }
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  /* ========================================================================
     2. HERO INTERACTIVE 3D NEURAL CORE (#hero-3d-canvas)
     ======================================================================== */
  (function initHeroCore() {
    const canvas = document.getElementById("hero-3d-canvas");
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) {
      canvas.parentElement.classList.add("webgl-fallback");
      return;
    }

    const p = createPbrProgram(gl);
    const coreMesh = uploadMesh(gl, buildIcosahedron(0.76));
    const innerCubeMesh = uploadMesh(gl, buildBeveledBox(0.62, 0.1));
    const ringMesh = uploadMesh(gl, buildTorus(1.0, 0.042, 64, 18));
    const nodeMesh = uploadMesh(gl, buildOctahedron(0.16));

    let rx = 0.38, ry = -0.45, vx = 0, vy = 0.004;
    let dragging = false, axisDecided = false, dragAllowed = false, startX = 0, startY = 0, lastX = 0, lastY = 0;
    let surge = 0;
    let explodeAmt = 0;
    let isVisible = true;

    const io = new IntersectionObserver((entries) => {
      isVisible = entries[0]?.isIntersecting ?? true;
    }, { threshold: 0.01 });
    io.observe(canvas);

    // Touch-axis disambiguation so vertical scrolling never gets hijacked
    canvas.addEventListener("pointerdown", (e) => {
      dragging = true;
      axisDecided = e.pointerType === "mouse";
      dragAllowed = e.pointerType === "mouse";
      startX = lastX = e.clientX;
      startY = lastY = e.clientY;
    });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      if (!axisDecided) {
        const dx = Math.abs(e.clientX - startX);
        const dy = Math.abs(e.clientY - startY);
        if (dx + dy > 6) {
          axisDecided = true;
          dragAllowed = dx >= dy;
        }
      }
      if (!dragAllowed) return;
      const ddx = e.clientX - lastX;
      const ddy = e.clientY - lastY;
      ry += ddx * 0.0085;
      rx += ddy * 0.0075;
      vx = ddy * 0.0022;
      vy = ddx * 0.0026;
      lastX = e.clientX;
      lastY = e.clientY;
    }, { passive: true });
    window.addEventListener("pointerup", (e) => {
      if (dragging && Math.hypot(e.clientX - startX, e.clientY - startY) < 6) {
        surge = 1.0;
        if (window.AaravAudio) window.AaravAudio.playNodePing(Math.floor(Math.random() * 5));
      }
      dragging = false;
    });

    const hudAngle = document.getElementById("heroHudAngle");
    const hudPreset = document.getElementById("heroHudPreset");
    let t = 0;
    let lastTs = performance.now();

    function draw(ts) {
      const dt = Math.min(0.05, (ts - lastTs) / 1000);
      lastTs = ts;
      if (!isVisible) { requestAnimationFrame(draw); return; }

      t += dt;
      surge *= 0.94;
      const targetExplode = state.heroPreset === "explode" ? 1.0 : 0.0;
      explodeAmt += (targetExplode - explodeAmt) * 0.08;

      if (!dragging) {
        const baseSpin = state.heroPreset === "core" ? 0.009 : state.heroPreset === "mesh" ? 0.003 : 0.006;
        vy += (baseSpin - vy) * 0.04;
        vx *= 0.95;
        rx += vx;
        ry += vy;
      }

      const { aspect } = resizeCanvas(canvas, gl, 2);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.disable(gl.BLEND);
      gl.useProgram(p.prog);

      const accent = getAccentRGB();
      const energy = (window.AaravAudio ? window.AaravAudio.getEnergy() : 0) + surge * 0.85;
      const proj = mat4Perspective((42 * Math.PI) / 180, aspect, 0.5, 30);
      const view = mat4Translate(0, 0, -5.1 - explodeAmt * 0.55);
      const root = mat4Mul(mat4RotateX(rx), mat4RotateY(ry));

      // Central ceramic-white sculpted icosahedron
      const coreScale = 1.0 + surge * 0.08 + energy * 0.04;
      const coreModel = mat4Mul(root, mat4Mul(mat4RotateY(t * 0.4), mat4Scale(coreScale, coreScale, coreScale)));
      bindAndDraw(gl, p, coreMesh, mat4Mul(proj, mat4Mul(view, coreModel)), coreModel, [0.92, 0.93, 0.97], accent, {
        metallic: 0.25, roughness: 0.22, rim: 0.95 + energy * 0.65, emissive: energy * 0.08,
      });

      // Counter-rotating obsidian beveled inner cage
      const cageScale = 1.0 + explodeAmt * 0.42;
      const cageModel = mat4Mul(root, mat4Mul(mat4RotateX(-t * 0.55), mat4Mul(mat4RotateZ(t * 0.35), mat4Scale(cageScale, cageScale, cageScale))));
      bindAndDraw(gl, p, innerCubeMesh, mat4Mul(proj, mat4Mul(view, cageModel)), cageModel, [0.14, 0.12, 0.22], accent, {
        metallic: 0.85, roughness: 0.18, rim: 1.2 + energy * 0.5, emissive: 0.05,
      });

      // 3 Brushed-silver gimbal rings
      const rings = state.heroPreset === "mesh"
        ? [[1.28, 0, 0, 0], [1.56, Math.PI / 2, 0, 0], [1.84, 0, Math.PI / 2, 0]]
        : [[1.25, t * 0.72, 0.4, 0], [1.55, -0.5, t * 0.58, 0.6], [1.85, 0.7, -0.4, t * 0.46]];

      rings.forEach(([r, ax, ay, az], i) => {
        const rs = r + explodeAmt * (0.28 + i * 0.18);
        const speed = state.heroPreset === "agent" ? 1.35 : 1.0;
        const rm = mat4Mul(root, mat4Mul(mat4RotateX(ax * speed), mat4Mul(mat4RotateY(ay * speed), mat4Mul(mat4RotateZ(az * speed), mat4Scale(rs, rs, rs)))));
        bindAndDraw(gl, p, ringMesh, mat4Mul(proj, mat4Mul(view, rm)), rm,
          i === 1 ? [0.88, 0.90, 0.96] : [0.70, 0.74, 0.85],
          accent,
          { metallic: 0.94, roughness: 0.16, rim: 1.0 + energy * 0.55, emissive: i === 1 ? 0.04 + energy * 0.1 : 0 }
        );
      });

      // 6 Orbiting Satellite Workflow Nodes
      const orbitBase = (state.heroPreset === "core" ? 1.72 : 2.02) + explodeAmt * 0.58;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2 + t * (state.heroPreset === "core" ? 0.95 : 0.48);
        const nx = Math.cos(a) * orbitBase;
        const ny = Math.sin(a * 2 + i) * (state.heroPreset === "mesh" ? 0.0 : 0.68);
        const nz = Math.sin(a) * orbitBase;
        const nm = mat4Mul(root, mat4Mul(mat4Translate(nx, ny, nz), mat4RotateY(t * 1.4 + i)));
        bindAndDraw(gl, p, nodeMesh, mat4Mul(proj, mat4Mul(view, nm)), nm,
          i % 2 === 0 ? [0.95, 0.96, 1.0] : accent,
          accent,
          { metallic: 0.75, roughness: 0.15, rim: 1.35 + energy * 0.6, emissive: 0.14 + energy * 0.2 }
        );
      }

      if (hudAngle) {
        const deg = Math.round(((ry * 180) / Math.PI) % 360);
        hudAngle.textContent = `${deg >= 0 ? deg : deg + 360}°`;
      }
      if (hudPreset) {
        const labels = { core: "WORKFLOW CORE", agent: "AI AGENT CORE", mesh: "PIPELINE MESH", explode: "EXPLODE VIEW" };
        hudPreset.textContent = labels[state.heroPreset] || "CORE";
      }

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  /* ========================================================================
     3. SECTION 01 INTERACTIVE 3D SPECIMEN CARD (#specimen-3d-canvas)
     ======================================================================== */
  (function initSpecimen() {
    const canvas = document.getElementById("specimen-3d-canvas");
    if (!canvas) return;
    const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
    if (!gl) {
      canvas.style.display = "none";
      const fb = document.getElementById("specimenFallback");
      if (fb) fb.hidden = false;
      return;
    }

    const p = createPbrProgram(gl);
    const torusMain = uploadMesh(gl, buildTorus(1.02, 0.24, 52, 24));
    const core = uploadMesh(gl, buildOctahedron(0.62));
    const halo = uploadMesh(gl, buildTorus(1.52, 0.032, 56, 14));

    let rx = 0.52, ry = 0.3, dragging = false, lx = 0, ly = 0, isVisible = true;
    new IntersectionObserver((entries) => { isVisible = entries[0]?.isIntersecting ?? true; }, { threshold: 0.01 }).observe(canvas);

    canvas.addEventListener("pointerdown", (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      ry += (e.clientX - lx) * 0.009;
      rx += (e.clientY - ly) * 0.008;
      lx = e.clientX; ly = e.clientY;
    }, { passive: true });

    let t = 0;
    function draw() {
      if (!isVisible) { requestAnimationFrame(draw); return; }
      t += 0.012;
      if (!dragging) ry += 0.006;

      const { aspect } = resizeCanvas(canvas, gl, 2);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(p.prog);

      const accent = getAccentRGB();
      const proj = mat4Perspective((40 * Math.PI) / 180, aspect, 0.5, 25);
      const view = mat4Translate(0, Math.sin(t * 1.3) * 0.08, -4.6);
      const m = mat4Mul(mat4RotateX(rx), mat4RotateY(ry));

      bindAndDraw(gl, p, torusMain, mat4Mul(proj, mat4Mul(view, m)), m, [0.90, 0.91, 0.96], accent, {
        metallic: 0.32, roughness: 0.24, rim: 1.0,
      });
      const cm = mat4Mul(m, mat4Mul(mat4RotateY(-t * 1.2), mat4RotateX(t * 0.8)));
      bindAndDraw(gl, p, core, mat4Mul(proj, mat4Mul(view, cm)), cm, [0.12, 0.10, 0.20], accent, {
        metallic: 0.9, roughness: 0.15, rim: 1.3, emissive: 0.08,
      });
      const hm = mat4Mul(m, mat4RotateX(Math.PI / 2 + Math.sin(t) * 0.3));
      bindAndDraw(gl, p, halo, mat4Mul(proj, mat4Mul(view, hm)), hm, [0.85, 0.88, 0.95], accent, {
        metallic: 0.95, roughness: 0.12, rim: 1.15,
      });

      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  })();

  window.AaravAR = {
    getState: () => ({ ...state }),
    setScene(name) {
      if (!["rubik", "matrix", "hologram", "vortex"].includes(name)) return;
      state.scene = name;
      localStorage.setItem(SCENE_KEY, name);
      document.querySelectorAll(".ar-opt").forEach((b) => b.classList.toggle("is-active", b.dataset.scene === name));
    },
    setCubeFinish(finish) {
      if (!["silver-white", "obsidian"].includes(finish)) return;
      state.cubeFinish = finish;
      localStorage.setItem(FINISH_KEY, finish);
      document.querySelectorAll(".finish-opt").forEach((b) => b.classList.toggle("is-active", b.dataset.finish === finish));
    },
    togglePause() {
      state.paused = !state.paused;
      const btn = document.getElementById("arPauseBtn");
      if (btn) btn.textContent = state.paused ? "Resume Motion" : "Pause Motion";
      return state.paused;
    },
    setHeroPreset(preset) {
      if (!["core", "agent", "mesh", "explode"].includes(preset)) return;
      state.heroPreset = preset;
      document.querySelectorAll(".preset-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.preset === preset));
    },
  };
})();
