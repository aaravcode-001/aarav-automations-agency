// ============================================================
// CONFIG — Edit your n8n webhook URL or social links here
// ============================================================
const CONFIG = {
  n8nWebhookUrl: "", // Paste your n8n Production Webhook URL here later
  socials: {
    whatsapp: "https://wa.me/919296161869",
    linkedin: "https://www.linkedin.com/in/aarav-fintech-892055457",
    youtube: "https://www.youtube.com/@AaravFintech",
    instagram: "https://instagram.com/aarav_b2b.growth",
    email: "mailto:aaravfintech@gmail.com",
    github: "https://github.com/aaravcode-001",
  },
};

document.querySelectorAll("[data-social]").forEach((el) => {
  const key = el.getAttribute("data-social");
  if (CONFIG.socials[key]) el.setAttribute("href", CONFIG.socials[key]);
});

const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// ===== Scroll Progress Bar =====
const scrollProg = document.getElementById("scrollProgress");
window.addEventListener("scroll", () => {
  const max = document.documentElement.scrollHeight - window.innerHeight;
  if (scrollProg && max > 0) scrollProg.style.width = `${(window.scrollY / max) * 100}%`;
}, { passive: true });

// ===== Reveal Observer + 750ms Safety Sweep =====
const reveals = document.querySelectorAll(".reveal");
const io = new IntersectionObserver((entries) => {
  entries.forEach((e) => { if (e.isIntersecting) e.target.classList.add("is-visible"); });
}, { threshold: 0.12 });
reveals.forEach((r) => io.observe(r));
setTimeout(() => reveals.forEach((r) => r.classList.add("is-visible")), 750);

// ===== Mobile Drawer & AR Menu =====
const hamburgerBtn = document.getElementById("hamburgerBtn");
const mobileDrawer = document.getElementById("mobileDrawer");
if (hamburgerBtn && mobileDrawer) {
  hamburgerBtn.addEventListener("click", () => {
    const open = !mobileDrawer.hidden;
    mobileDrawer.hidden = open;
    hamburgerBtn.setAttribute("aria-expanded", String(!open));
  });
  mobileDrawer.querySelectorAll("a").forEach((a) => {
    a.addEventListener("click", () => { mobileDrawer.hidden = true; });
  });
}

const arMenuBtn = document.getElementById("arMenuBtn");
const arDrawer = document.getElementById("arDrawer");
if (arMenuBtn && arDrawer) {
  arMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = !arDrawer.hidden;
    arDrawer.hidden = open;
    arMenuBtn.setAttribute("aria-expanded", String(!open));
  });
  document.addEventListener("click", () => { arDrawer.hidden = true; arMenuBtn.setAttribute("aria-expanded", "false"); });
  arDrawer.addEventListener("click", (e) => e.stopPropagation());
}

// ===== Lighting Mood Switcher =====
document.querySelectorAll(".mood-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".mood-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    document.documentElement.setAttribute("data-lighting", btn.dataset.mood);
  });
});

// ===== Workflow Explorer Tabs =====
const WORKFLOWS = {
  lead: {
    tag: "Lead Automation",
    title: "Instant Website → WhatsApp & CRM",
    desc: "Every form inquiry hits an n8n webhook, logs cleanly to Google Sheets or your CRM, alerts you instantly on WhatsApp & Email, and sends the prospect a personalized booking link within seconds.",
    list: ["Webhook validation + spam honeypot protection", "Instant WhatsApp Business & Gmail auto-reply", "Zero lost leads with retry & error notifications"],
    nodes: ["Web Form", "n8n Webhook", "CRM / Sheets", "WhatsApp + Email"],
  },
  ai: {
    tag: "AI Qualification",
    title: "AI Lead Scoring & Auto-Booking",
    desc: "Incoming emails or DMs are classified by an LLM, scored for urgency and fit, replied to with a tailored draft, and routed straight onto your Google Calendar & Meet link.",
    list: ["Schema-validated structured AI extraction", "Context-aware qualification & routing", "Human-in-the-loop approval for VIP deals"],
    nodes: ["Email / DM", "AI Classifier", "Lead Score", "Calendar Booking"],
  },
  ops: {
    tag: "Operations",
    title: "Document & Invoice Pipelines",
    desc: "Extracts data from PDFs, invoices, and orders automatically, checks totals deterministically, and pushes verified records into your ERP, accounting tool, or spreadsheets.",
    list: ["Deterministic validation before writes", "Full audit trail & exception alerts", "Replaces hours of manual data entry"],
    nodes: ["PDF / Inbox", "Parser + n8n", "Validation Gate", "ERP / Sheets"],
  },
  reports: {
    tag: "Analytics",
    title: "Scheduled Executive Digests",
    desc: "Pulls daily or weekly metrics from your CRM, payments, and ad platforms, formats a crisp summary, and delivers it straight to WhatsApp, Slack, or Gmail every morning.",
    list: ["Automated cron scheduling in n8n", "Clean KPI digests with anomaly flags", "Zero spreadsheet wrangling every Monday"],
    nodes: ["CRM + Stripe", "n8n Schedule", "KPI Aggregator", "Morning Digest"],
  },
};

document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => { b.classList.remove("is-active"); b.setAttribute("aria-selected", "false"); });
    btn.classList.add("is-active");
    btn.setAttribute("aria-selected", "true");
    const wf = WORKFLOWS[btn.dataset.tab];
    if (!wf) return;
    document.getElementById("wfTag").textContent = wf.tag;
    document.getElementById("wfTitle").textContent = wf.title;
    document.getElementById("wfDesc").textContent = wf.desc;
    document.getElementById("wfList").innerHTML = wf.list.map((i) => `<li>${i}</li>`).join("");
    document.getElementById("wfNodes").innerHTML = wf.nodes.map((n, idx) =>
      `${idx > 0 ? '<div class="node-arrow">↓</div>' : ""}<div class="node-pill${idx === 1 ? " node-pill--accent" : ""}"><span>0${idx + 1}</span> ${n}</div>`
    ).join("");
  });
});

// ===== Billing Toggle =====
document.querySelectorAll(".toggle-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".toggle-btn").forEach((b) => b.classList.remove("is-active"));
    btn.classList.add("is-active");
    const mode = btn.dataset.billing;
    document.querySelectorAll(".tier-price").forEach((el) => {
      el.textContent = el.dataset[mode];
    });
  });
});

// ===== Subtle 3D Tilt on Cards (Pointer Devices) =====
if (window.matchMedia("(pointer: fine)").matches) {
  document.querySelectorAll(".tilt-card").forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      card.style.transform = `perspective(900px) rotateY(${x * 7}deg) rotateX(${-y * 7}deg) translateY(-2px)`;
    });
    card.addEventListener("mouseleave", () => { card.style.transform = ""; });
  });
}

// ===== Procedural Web Audio Ambient Synth =====
let audioCtx = null;
let audioGain = null;
let audioTimer = null;
let isPlaying = false;
const chords = [
  [146.83, 220.0, 261.63, 329.63], // Dm9-ish
  [116.54, 174.61, 220.0, 293.66], // Bbmaj7
  [174.61, 220.0, 261.63, 329.63], // Fmaj9-ish
  [130.81, 196.0, 246.94, 293.66], // Cadd9-ish
];
let chordIdx = 0;

function playChord() {
  if (!audioCtx || !isPlaying) return;
  const now = audioCtx.currentTime;
  chords[chordIdx % chords.length].forEach((freq) => {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.exponentialRampToValueAtTime(0.035, now + 0.8);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 3.8);
    osc.connect(g);
    g.connect(audioGain);
    osc.start(now);
    osc.stop(now + 4.0);
  });
  chordIdx++;
}

const musicToggle = document.getElementById("musicToggle");
if (musicToggle) {
  musicToggle.addEventListener("click", async () => {
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      audioGain = audioCtx.createGain();
      audioGain.gain.value = 0.65;
      audioGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") await audioCtx.resume();
    isPlaying = !isPlaying;
    document.documentElement.classList.toggle("is-playing", isPlaying);
    musicToggle.setAttribute("aria-pressed", String(isPlaying));
    if (isPlaying) {
      playChord();
      audioTimer = setInterval(playChord, 3800);
    } else {
      clearInterval(audioTimer);
    }
  });
}

// ===== Persistent AR Background Canvas (4 Scenes) =====
const bgCanvas = document.getElementById("ar-bg-canvas");
const bgCtx = bgCanvas ? bgCanvas.getContext("2d") : null;
let currentScene = localStorage.getItem("aarav_ar_scene") || "rubik";
let arPaused = false;
let tBg = 0;

function resizeBg() {
  if (!bgCanvas) return;
  bgCanvas.width = window.innerWidth;
  bgCanvas.height = window.innerHeight;
}
resizeBg();
window.addEventListener("resize", resizeBg);

document.querySelectorAll(".ar-opt").forEach((btn) => {
  if (btn.dataset.scene === currentScene) btn.classList.add("is-active");
  else btn.classList.remove("is-active");
  btn.addEventListener("click", () => {
    currentScene = btn.dataset.scene;
    localStorage.setItem("aarav_ar_scene", currentScene);
    document.querySelectorAll(".ar-opt").forEach((b) => b.classList.toggle("is-active", b === btn));
  });
});

const arPauseBtn = document.getElementById("arPauseBtn");
if (arPauseBtn) {
  arPauseBtn.addEventListener("click", () => {
    arPaused = !arPaused;
    arPauseBtn.textContent = arPaused ? "Resume Motion" : "Pause Motion";
  });
}

function drawBg() {
  if (bgCtx) {
    const w = bgCanvas.width, h = bgCanvas.height;
    bgCtx.clearRect(0, 0, w, h);
    const accent = getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "192, 132, 252";
    bgCtx.save();
    bgCtx.translate(w * 0.65, h * 0.48);

    if (currentScene === "rubik") {
      for (let i = -1; i <= 1; i++) {
        for (let j = -1; j <= 1; j++) {
          const x = i * 74 + Math.sin(tBg + j) * 14;
          const y = j * 74 + Math.cos(tBg * 0.9 + i) * 14;
          bgCtx.strokeStyle = `rgba(${accent}, 0.16)`;
          bgCtx.lineWidth = 1.2;
          bgCtx.save();
          bgCtx.translate(x, y);
          bgCtx.rotate(tBg * 0.18 + (i + j) * 0.25);
          bgCtx.strokeRect(-26, -26, 52, 52);
          bgCtx.restore();
        }
      }
    } else if (currentScene === "matrix") {
      for (let r = 1; r <= 5; r++) {
        bgCtx.beginPath();
        bgCtx.ellipse(0, 0, r * 68, r * 30, tBg * 0.12 * (r % 2 ? 1 : -1), 0, Math.PI * 2);
        bgCtx.strokeStyle = `rgba(${accent}, ${0.22 - r * 0.03})`;
        bgCtx.stroke();
      }
    } else if (currentScene === "hologram") {
      bgCtx.strokeStyle = `rgba(${accent}, 0.13)`;
      for (let i = -6; i <= 6; i++) {
        bgCtx.beginPath();
        bgCtx.moveTo(i * 60, -h * 0.6);
        bgCtx.lineTo(i * 95 + Math.sin(tBg) * 20, h * 0.6);
        bgCtx.stroke();
      }
    } else {
      for (let i = 0; i < 9; i++) {
        const s = ((i * 55 + tBg * 40) % 480);
        bgCtx.strokeStyle = `rgba(${accent}, ${0.2 * (1 - s / 480)})`;
        bgCtx.strokeRect(-s / 2, -s / 2, s, s);
      }
    }
    bgCtx.restore();
  }
  if (!arPaused) tBg += 0.012;
  requestAnimationFrame(drawBg);
}
drawBg();

// ===== Raw WebGL 1.0 Hero 3D Sculpture (Zero Three.js!) =====
(function initHeroWebGL() {
  const canvas = document.getElementById("hero-3d-canvas");
  if (!canvas) return;
  const gl = canvas.getContext("webgl", { alpha: true, antialias: true });
  if (!gl) return;

  const vs = `
    attribute vec3 aPos;
    attribute vec3 aNorm;
    uniform mat4 uMVP;
    uniform mat3 uNMat;
    varying vec3 vN;
    void main() {
      vN = normalize(uNMat * aNorm);
      gl_Position = uMVP * vec4(aPos, 1.0);
    }`;
  const fs = `
    precision mediump float;
    varying vec3 vN;
    uniform vec3 uAccent;
    void main() {
      vec3 N = normalize(vN);
      vec3 L1 = normalize(vec3(0.7, 0.8, 1.0));
      vec3 L2 = normalize(vec3(-0.8, -0.3, 0.5));
      float d1 = max(dot(N, L1), 0.0);
      float d2 = max(dot(N, L2), 0.0);
      float rim = pow(1.0 - max(dot(N, vec3(0.0, 0.0, 1.0)), 0.0), 2.4);
      vec3 ceramic = vec3(0.90, 0.91, 0.96);
      vec3 col = ceramic * (0.22 + 0.65 * d1) + uAccent * (0.35 * d2 + 0.72 * rim);
      // ACES-inspired filmic curve
      col = (col * (2.51 * col + 0.03)) / (col * (2.43 * col + 0.59) + 0.14);
      gl_FragColor = vec4(col, 1.0);
    }`;

  function compile(type, src) {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  }
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  // Build crisp beveled cube + inner core geometry (opaque faces with flat normals)
  const verts = [];
  const norms = [];
  function addCube(cx, cy, cz, s) {
    const h = s / 2;
    const faces = [
      [[0,0,1], [[-h,-h,h],[h,-h,h],[h,h,h],[-h,-h,h],[h,h,h],[-h,h,h]]],
      [[0,0,-1], [[h,-h,-h],[-h,-h,-h],[-h,h,-h],[h,-h,-h],[-h,h,-h],[h,h,-h]]],
      [[1,0,0], [[h,-h,h],[h,-h,-h],[h,h,-h],[h,-h,h],[h,h,-h],[h,h,h]]],
      [[-1,0,0], [[-h,-h,-h],[-h,-h,h],[-h,h,h],[-h,-h,-h],[-h,h,h],[-h,h,-h]]],
      [[0,1,0], [[-h,h,h],[h,h,h],[h,h,-h],[-h,h,h],[h,h,-h],[-h,h,-h]]],
      [[0,-1,0], [[-h,-h,-h],[h,-h,-h],[h,-h,h],[-h,-h,-h],[h,-h,h],[-h,-h,h]]],
    ];
    faces.forEach(([n, pts]) => {
      pts.forEach((p) => { verts.push(p[0]+cx, p[1]+cy, p[2]+cz); norms.push(n[0], n[1], n[2]); });
    });
  }
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        if (Math.abs(x) + Math.abs(y) + Math.abs(z) === 3) continue; // Sculpted kinetic lattice
        addCube(x * 0.48, y * 0.48, z * 0.48, 0.36);
      }
    }
  }

  const posBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, "aPos");
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, 0, 0);

  const normBuf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, normBuf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(norms), gl.STATIC_DRAW);
  const aNorm = gl.getAttribLocation(prog, "aNorm");
  gl.enableVertexAttribArray(aNorm);
  gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, 0, 0);

  const uMVP = gl.getUniformLocation(prog, "uMVP");
  const uNMat = gl.getUniformLocation(prog, "uNMat");
  const uAccent = gl.getUniformLocation(prog, "uAccent");

  let rx = 0.45, ry = -0.55, dragging = false, lx = 0, ly = 0;
  canvas.addEventListener("pointerdown", (e) => { dragging = true; lx = e.clientX; ly = e.clientY; });
  window.addEventListener("pointerup", () => { dragging = false; });
  window.addEventListener("pointermove", (e) => {
    if (!dragging) return;
    ry += (e.clientX - lx) * 0.008;
    rx += (e.clientY - ly) * 0.008;
    lx = e.clientX; ly = e.clientY;
  });

  function render() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.floor(canvas.clientWidth * dpr);
    const h = Math.floor(canvas.clientHeight * dpr);
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
    gl.viewport(0, 0, w, h);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);

    if (!dragging) ry += 0.006;
    const cx = Math.cos(rx), sx = Math.sin(rx), cy = Math.cos(ry), sy = Math.sin(ry);
    const aspect = w / Math.max(h, 1);
    const f = 1.65;
    const n = 0.5, far = 20;
    const zOff = -4.2;

    const r00 = cy, r01 = sy*sx, r02 = sy*cx;
    const r10 = 0,  r11 = cx,    r12 = -sx;
    const r20 = -sy, r21 = cy*sx, r22 = cy*cx;

    const mvp = new Float32Array([
      (f/aspect)*r00, f*r10, ((far+n)/(n-far))*r20, -r20,
      (f/aspect)*r01, f*r11, ((far+n)/(n-far))*r21, -r21,
      (f/aspect)*r02, f*r12, ((far+n)/(n-far))*r22, -r22,
      0, 0, ((far+n)/(n-far))*zOff + (2*far*n)/(n-far), -zOff
    ]);
    gl.uniformMatrix4fv(uMVP, false, mvp);
    gl.uniformMatrix3fv(uNMat, false, new Float32Array([r00,r10,r20, r01,r11,r21, r02,r12,r22]));

    const rgb = (getComputedStyle(document.documentElement).getPropertyValue("--accent-rgb").trim() || "192,132,252").split(",").map(Number);
    gl.uniform3f(uAccent, (rgb[0]||192)/255, (rgb[1]||132)/255, (rgb[2]||252)/255);

    gl.drawArrays(gl.TRIANGLES, 0, verts.length / 3);
    requestAnimationFrame(render);
  }
  render();
})();

// ===== Contact Form (Honeypot + n8n Webhook / Email Fallback) =====
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

if (form && statusEl) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) { form.reset(); return; } // Honeypot

    if (!data.name?.trim() || !data.email?.trim() || !data.message?.trim()) {
      ["name", "email", "message"].forEach((k) => {
        if (!data[k]?.trim()) form.elements[k].classList.add("is-invalid");
      });
      statusEl.style.color = "#fda4af";
      statusEl.textContent = "Please fill in your name, email, and what you'd like to automate.";
      return;
    }

    if (!CONFIG.n8nWebhookUrl) {
      const subject = encodeURIComponent(`Automation Inquiry — ${data.name}`);
      const body = encodeURIComponent(`Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\n\n${data.message}`);
      window.location.href = `mailto:aaravfintech@gmail.com?subject=${subject}&body=${body}`;
      statusEl.style.color = "#6ee7b7";
      statusEl.textContent = "Opened your email app with your inquiry! Add your n8n webhook URL in script.js for instant automation.";
      return;
    }

    statusEl.style.color = "#c2bad3";
    statusEl.textContent = "Sending...";
    try {
      const res = await fetch(CONFIG.n8nWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "aarav-automations-v2" }),
      });
      if (!res.ok) throw new Error("Failed");
      statusEl.style.color = "#6ee7b7";
      statusEl.textContent = "Inquiry sent! I'll reply with your automation plan shortly.";
      form.reset();
    } catch {
      statusEl.style.color = "#fda4af";
      statusEl.textContent = "Could not send right now. Please message me on WhatsApp (+91 92961 61869) or email.";
    }
  });
}
