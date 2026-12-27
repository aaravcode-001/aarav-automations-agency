/* ==========================================================================
   Aarav Automations — Interactive Showcase Controller (v3.0)
   Wires socials, AR drawer, Web Audio, workflow simulator + JSON inspector,
   gallery lightbox, 3D holographic card forge + QR SVG, ROI calculator,
   sliding billing toggle, magnetic buttons, tilt glare & audit modal.
   ========================================================================== */
(function () {
  "use strict";

  const CONFIG = {
    n8nWebhookUrl: "", // Paste your n8n Production Webhook URL here when ready
    whatsappNumber: "919296161869",
    email: "aaravfintech@gmail.com",
    socials: {
      whatsapp: "https://wa.me/919296161869",
      linkedin: "https://www.linkedin.com/in/aarav-fintech-892055457",
      youtube: "https://www.youtube.com/@AaravFintech",
      instagram: "https://instagram.com/aarav_b2b.growth",
      x: "https://x.com/Aaravway5",
      email: "mailto:aaravfintech@gmail.com",
      github: "https://github.com/aaravcode-001",
    },
  };

  function sfx(type, arg) {
    if (!window.AaravAudio) return;
    if (type === "click") window.AaravAudio.playClick();
    else if (type === "ping") window.AaravAudio.playNodePing(arg);
    else if (type === "success") window.AaravAudio.playSuccess();
  }

  function normalizePhone(raw) {
    const digits = String(raw || "").replace(/\D/g, "");
    if (!digits) return "";
    if (digits.length === 11 && digits.startsWith("0")) return `+91${digits.slice(1)}`;
    if (digits.length === 10) return `+91${digits}`;
    return `+${digits}`;
  }

  // Hydrate social links & copyright year
  document.querySelectorAll("[data-social]").forEach((el) => {
    const key = el.getAttribute("data-social");
    if (CONFIG.socials[key]) el.setAttribute("href", CONFIG.socials[key]);
  });
  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Scroll Progress & Header Elevation ---------- */
  const scrollProg = document.getElementById("scrollProgress");
  const header = document.getElementById("siteHeader");
  window.addEventListener("scroll", () => {
    const max = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (scrollProg) scrollProg.style.width = `${(window.scrollY / max) * 100}%`;
    if (header) header.classList.toggle("is-scrolled", window.scrollY > 24);
  }, { passive: true });

  /* ---------- Reveal Observer + 750ms Safety Sweep ---------- */
  const reveals = document.querySelectorAll("[data-reveal]");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("is-visible");
        io.unobserve(e.target);
      }
    });
  }, { threshold: 0.1 });
  reveals.forEach((r) => io.observe(r));
  setTimeout(() => reveals.forEach((r) => r.classList.add("is-visible")), 750);

  /* ---------- Cursor Aura, Magnetic Buttons & Tilt Glare ---------- */
  const isFinePointer = window.matchMedia && window.matchMedia("(pointer: fine)").matches;
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (isFinePointer && !reducedMotion) {
    const aura = document.getElementById("cursor-aura");
    if (aura) {
      window.addEventListener("pointermove", (e) => {
        aura.style.transform = `translate3d(${e.clientX - 180}px, ${e.clientY - 180}px, 0)`;
      }, { passive: true });
    }

    document.querySelectorAll(".magnetic").forEach((btn) => {
      btn.addEventListener("mousemove", (e) => {
        const r = btn.getBoundingClientRect();
        const mx = (e.clientX - (r.left + r.width / 2)) * 0.14;
        const my = (e.clientY - (r.top + r.height / 2)) * 0.18;
        btn.style.setProperty("--mag-x", `${mx.toFixed(1)}px`);
        btn.style.setProperty("--mag-y", `${my.toFixed(1)}px`);
      });
      btn.addEventListener("mouseleave", () => {
        btn.style.setProperty("--mag-x", "0px");
        btn.style.setProperty("--mag-y", "0px");
      });
    });

    document.querySelectorAll(".tilt-card").forEach((card) => {
      const glare = card.querySelector(".tilt-glare");
      card.addEventListener("mousemove", (e) => {
        const r = card.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        card.style.transform = `perspective(1000px) rotateY(${(px - 0.5) * 6.5}deg) rotateX(${-(py - 0.5) * 6.5}deg) translateY(-2px)`;
        if (glare) {
          glare.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
          glare.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
        }
      });
      card.addEventListener("mouseleave", () => { card.style.transform = ""; });
    });
  }

  /* ---------- Header Controls: Audio, AR Drawer & Mobile Nav ---------- */
  const musicToggle = document.getElementById("musicToggle");
  if (musicToggle) {
    musicToggle.addEventListener("click", () => {
      if (window.AaravAudio) window.AaravAudio.toggleMusic();
    });
  }

  const arMenuBtn = document.getElementById("arMenuBtn");
  const arDrawer = document.getElementById("arDrawer");
  if (arMenuBtn && arDrawer) {
    arMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const willOpen = arDrawer.hidden;
      arDrawer.hidden = !willOpen;
      arMenuBtn.setAttribute("aria-expanded", String(willOpen));
      sfx("click");
    });
    document.addEventListener("click", () => {
      arDrawer.hidden = true;
      arMenuBtn.setAttribute("aria-expanded", "false");
    });
    arDrawer.addEventListener("click", (e) => e.stopPropagation());
  }

  // Hydrate initial AR drawer state from AaravAR
  if (window.AaravAR) {
    const st = window.AaravAR.getState();
    document.querySelectorAll(".ar-opt").forEach((b) => b.classList.toggle("is-active", b.dataset.scene === st.scene));
    document.querySelectorAll(".finish-opt").forEach((b) => b.classList.toggle("is-active", b.dataset.finish === st.cubeFinish));
  }
  document.querySelectorAll(".ar-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      if (window.AaravAR) window.AaravAR.setScene(btn.dataset.scene);
    });
  });
  document.querySelectorAll(".finish-opt").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      if (window.AaravAR) window.AaravAR.setCubeFinish(btn.dataset.finish);
    });
  });
  document.getElementById("arPauseBtn")?.addEventListener("click", () => {
    sfx("click");
    if (window.AaravAR) window.AaravAR.togglePause();
  });
  document.getElementById("arMusicBtn")?.addEventListener("click", () => {
    if (window.AaravAudio) window.AaravAudio.toggleMusic();
  });
  document.getElementById("arSfxBtn")?.addEventListener("click", () => {
    if (window.AaravAudio) window.AaravAudio.toggleSfx();
  });
  document.getElementById("arVolumeSlider")?.addEventListener("input", (e) => {
    if (window.AaravAudio) window.AaravAudio.setVolume(e.target.value);
  });

  const hamburgerBtn = document.getElementById("hamburgerBtn");
  const mobileDrawer = document.getElementById("mobileDrawer");
  if (hamburgerBtn && mobileDrawer) {
    hamburgerBtn.addEventListener("click", () => {
      const willOpen = mobileDrawer.hidden;
      mobileDrawer.hidden = !willOpen;
      hamburgerBtn.setAttribute("aria-expanded", String(willOpen));
    });
    mobileDrawer.querySelectorAll("a, button").forEach((el) => {
      el.addEventListener("click", () => {
        mobileDrawer.hidden = true;
        hamburgerBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* ---------- Lighting Moods & Hero 3D Presets ---------- */
  const savedMood = localStorage.getItem("aarav_lighting") || "violet";
  if (["violet", "overdrive", "eclipse"].includes(savedMood)) {
    document.documentElement.setAttribute("data-lighting", savedMood);
    document.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("is-active", b.dataset.mood === savedMood));
  }
  document.querySelectorAll(".mood-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      const m = btn.dataset.mood;
      document.documentElement.setAttribute("data-lighting", m);
      localStorage.setItem("aarav_lighting", m);
      document.querySelectorAll(".mood-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
    });
  });

  document.querySelectorAll(".preset-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      if (window.AaravAR) window.AaravAR.setHeroPreset(btn.dataset.preset);
    });
  });

  /* ---------- Interactive Workflow Explorer & Live Simulator ---------- */
  const WORKFLOWS = {
    lead: {
      tag: "Lead Automation",
      title: "Instant Website → WhatsApp & CRM",
      desc: "Every form inquiry hits an n8n webhook, logs cleanly to Google Sheets or your CRM, alerts you instantly on WhatsApp & Email, and sends the prospect a personalized booking link within seconds.",
      list: [
        "Webhook validation + spam honeypot protection",
        "Instant WhatsApp Business & Gmail auto-reply",
        "Zero lost leads with retry & error notifications",
      ],
      nodes: [
        { name: "Web Form Trigger", ms: 42 },
        { name: "n8n Webhook + Guard", ms: 88 },
        { name: "CRM / Sheets Upsert", ms: 164 },
        { name: "WhatsApp + Gmail Reply", ms: 290 },
      ],
      payload: {
        event: "lead.created",
        source: "aarav-automations-site",
        lead: { name: "Alex Rivera", email: "alex@apexlogistics.io", phone: "+1555014829" },
        routing: { crm_row: 142, whatsapp_sent: true, sla_ms: 584 },
      },
    },
    ai: {
      tag: "AI Qualification",
      title: "AI Lead Scoring & Auto-Booking",
      desc: "Incoming emails or DMs are classified by an LLM using strict JSON schemas, scored for urgency and budget fit, replied to with a tailored draft, and routed straight onto Google Calendar & Meet.",
      list: [
        "Schema-validated structured AI extraction",
        "Context-aware lead scoring & priority routing",
        "Human-in-the-loop approval for VIP deals",
      ],
      nodes: [
        { name: "Inbound Email / DM", ms: 55 },
        { name: "AI JSON Classifier", ms: 420 },
        { name: "Fit & Urgency Gate", ms: 34 },
        { name: "Google Meet Booking", ms: 210 },
      ],
      payload: {
        event: "lead.qualified",
        model: "gemini-structured-v2",
        score: 92,
        intent: "high_priority_pilot",
        calendar: { slot: "2026-12-29T16:00:00+05:30", meet_created: true },
      },
    },
    ops: {
      tag: "Operations",
      title: "Document & Invoice Pipelines",
      desc: "Extracts line items from PDFs, invoices, and orders automatically, verifies math deterministically in code before writes, and pushes approved records to your ERP or accounting suite.",
      list: [
        "Deterministic validation before any DB/ERP write",
        "Full audit trail & Slack/WhatsApp exception alerts",
        "Replaces hours of manual spreadsheet entry",
      ],
      nodes: [
        { name: "PDF / Email Attachment", ms: 90 },
        { name: "Extractor + n8n Code", ms: 380 },
        { name: "Math & Schema Check", ms: 28 },
        { name: "ERP / Sheets Sync", ms: 195 },
      ],
      payload: {
        event: "invoice.verified",
        doc_id: "INV-2026-8812",
        checks: { gst_match: true, duplicate: false, confidence: 0.994 },
        action: "auto_posted_erp",
      },
    },
    reports: {
      tag: "Analytics",
      title: "Scheduled Executive Digests",
      desc: "Pulls daily or weekly KPIs from your CRM, payments, and ad platforms, computes deltas and anomalies, and delivers a crisp executive summary to WhatsApp, Slack, or Gmail every morning.",
      list: [
        "Reliable cron scheduling inside n8n",
        "Clean KPI digests with anomaly alerts",
        "Zero Monday spreadsheet wrangling",
      ],
      nodes: [
        { name: "09:00 Cron Trigger", ms: 12 },
        { name: "CRM + Revenue Pull", ms: 245 },
        { name: "KPI Delta Aggregator", ms: 62 },
        { name: "WhatsApp / Gmail Digest", ms: 180 },
      ],
      payload: {
        event: "digest.dispatched",
        window: "last_7_days",
        metrics: { leads: 84, booked_calls: 19, response_sla_s: 38, pipeline_usd: 42500 },
        channel: "whatsapp_business_api",
      },
    },
  };

  let activeWfKey = "lead";
  let simRunning = false;
  const wfNodesEl = document.getElementById("wfNodes");
  const jsonInspector = document.getElementById("jsonInspector");

  function renderWorkflow(key) {
    activeWfKey = key;
    const wf = WORKFLOWS[key];
    if (!wf) return;

    document.querySelectorAll(".tab-btn").forEach((b) => {
      const active = b.dataset.tab === key;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-selected", String(active));
    });
    document.querySelectorAll(".iso-hotspot").forEach((h) => {
      h.classList.toggle("is-active", h.dataset.tab === key);
    });

    document.getElementById("wfTag").textContent = wf.tag;
    document.getElementById("wfTitle").textContent = wf.title;
    document.getElementById("wfDesc").textContent = wf.desc;
    document.getElementById("wfList").innerHTML = wf.list.map((item) => `<li>${item}</li>`).join("");

    if (wfNodesEl) {
      wfNodesEl.innerHTML = wf.nodes.map((n, idx) =>
        `${idx > 0 ? '<div class="node-arrow">↓</div>' : ""}` +
        `<div class="node-pill" data-node-idx="${idx}">` +
        `<span class="np-left"><span class="np-idx">0${idx + 1}</span><span>${n.name}</span></span>` +
        `<span class="np-ms">idle</span></div>`
      ).join("");
    }
    if (jsonInspector) {
      jsonInspector.textContent = JSON.stringify(wf.payload, null, 2);
    }
  }
  renderWorkflow("lead");

  document.querySelectorAll(".tab-btn, .iso-hotspot").forEach((el) => {
    el.addEventListener("click", () => {
      sfx("click");
      renderWorkflow(el.dataset.tab);
    });
  });

  const runSimBtn = document.getElementById("runSimBtn");
  if (runSimBtn) {
    runSimBtn.addEventListener("click", async () => {
      if (simRunning) return;
      simRunning = true;
      runSimBtn.disabled = true;
      runSimBtn.textContent = "Running…";

      const wf = WORKFLOWS[activeWfKey];
      const pills = wfNodesEl.querySelectorAll(".node-pill");
      pills.forEach((p) => {
        p.classList.remove("is-running", "is-done");
        p.querySelector(".np-ms").textContent = "queued";
      });

      for (let i = 0; i < pills.length; i++) {
        const pill = pills[i];
        pill.classList.add("is-running");
        pill.querySelector(".np-ms").textContent = "exec…";
        sfx("ping", i);
        await new Promise((r) => setTimeout(r, 380 + wf.nodes[i].ms * 0.45));
        pill.classList.remove("is-running");
        pill.classList.add("is-done");
        pill.querySelector(".np-ms").textContent = `${wf.nodes[i].ms}ms ✓`;
      }

      sfx("success");
      runSimBtn.textContent = "✓ Executed — Run Again";
      runSimBtn.disabled = false;
      simRunning = false;
      if (jsonInspector && jsonInspector.hidden) {
        jsonInspector.hidden = false;
        document.getElementById("toggleJsonBtn")?.setAttribute("aria-expanded", "true");
      }
    });
  }

  const toggleJsonBtn = document.getElementById("toggleJsonBtn");
  if (toggleJsonBtn && jsonInspector) {
    toggleJsonBtn.addEventListener("click", () => {
      sfx("click");
      const open = jsonInspector.hidden;
      jsonInspector.hidden = !open;
      toggleJsonBtn.setAttribute("aria-expanded", String(open));
      toggleJsonBtn.textContent = open ? "Hide JSON" : "Inspect JSON";
    });
  }

  /* ---------- Gallery Filter & Fullscreen Lightbox ---------- */
  const GALLERY_ITEMS = [
    {
      src: "assets/gallery-lead-engine.jpg",
      badge: "Lead Systems",
      title: "Sub-60s Lead Routing Conduit",
      desc: "High-speed webhook intake capturing web, IG, and ad leads into CRM + WhatsApp Business in under 60 seconds with full error handling.",
    },
    {
      src: "assets/gallery-ai-agent.jpg",
      badge: "AI Agents",
      title: "AI Qualification & Booking Core",
      desc: "Structured LLM classification extracts intent, budget, and timeline, then routes qualified buyers directly to a Google Meet slot.",
    },
    {
      src: "assets/gallery-ops-pipeline.jpg",
      badge: "Ops Pipelines",
      title: "Deterministic Ops & Invoice Pipeline",
      desc: "Extracts PDFs, invoices, and orders through strict validation gates before pushing clean records into your ERP or Google Sheets.",
    },
    {
      src: "assets/gallery-command-center.jpg",
      badge: "Command Suite",
      title: "Executive Automation Command Suite",
      desc: "Daily WhatsApp & Gmail KPI digests, uptime alerts, and exception-queue dashboards engineered for B2B operations teams.",
    },
  ];

  document.querySelectorAll(".filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      const cat = btn.dataset.filter;
      document.querySelectorAll(".filter-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".gallery-card").forEach((card) => {
        card.hidden = !(cat === "all" || card.dataset.category === cat);
      });
    });
  });

  const lightbox = document.getElementById("galleryLightbox");
  const lbImg = document.getElementById("lightbox-img");
  let lbIndex = 0;

  function showLightbox(idx) {
    lbIndex = (idx + GALLERY_ITEMS.length) % GALLERY_ITEMS.length;
    const item = GALLERY_ITEMS[lbIndex];
    lbImg.src = item.src;
    lbImg.alt = item.title;
    document.getElementById("lbBadge").textContent = item.badge;
    document.getElementById("lbTitle").textContent = item.title;
    document.getElementById("lbDesc").textContent = item.desc;
    lightbox.hidden = false;
    document.body.style.overflow = "hidden";
    sfx("click");
  }
  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll(".gallery-card").forEach((card) => {
    card.addEventListener("click", () => showLightbox(parseInt(card.dataset.index, 10) || 0));
  });
  document.getElementById("lbClose")?.addEventListener("click", closeLightbox);
  document.getElementById("lbPrev")?.addEventListener("click", () => showLightbox(lbIndex - 1));
  document.getElementById("lbNext")?.addEventListener("click", () => showLightbox(lbIndex + 1));
  lightbox?.addEventListener("click", (e) => { if (e.target === lightbox) closeLightbox(); });
  document.getElementById("lbRequestBtn")?.addEventListener("click", () => {
    const title = GALLERY_ITEMS[lbIndex]?.title || "";
    closeLightbox();
    openAuditModal({ notes: `Interested in a build similar to: ${title}` });
  });

  /* ---------- 3D Holographic Metal Audit Key Forge ---------- */
  const forgeName = document.getElementById("forgeName");
  const forgeCompany = document.getElementById("forgeCompany");
  const forgeTier = document.getElementById("forgeTier");
  const holoCardWrap = document.getElementById("holoCardWrap");
  const holoSheen = document.getElementById("holoSheen");

  function hashId(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return `ARV-${String(Math.abs(h) % 9000 + 1000)}`;
  }

  function renderQrSvg(seed) {
    const size = 11;
    let cells = "";
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const isCorner = (r < 3 && c < 3) || (r < 3 && c >= size - 3) || (r >= size - 3 && c < 3);
        const on = isCorner || (((r * 17 + c * 31 + h) & 7) > 3);
        if (on) cells += `<rect x="${c * 10}" y="${r * 10}" width="9" height="9" rx="1.5" fill="#0b0814"/>`;
      }
    }
    return `<svg viewBox="0 0 ${size * 10} ${size * 10}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${cells}</svg>`;
  }

  function syncCardForge() {
    const n = (forgeName?.value || "AARAV FOUNDER").trim().toUpperCase() || "YOUR NAME";
    const c = (forgeCompany?.value || "ACME B2B").trim().toUpperCase() || "YOUR COMPANY";
    const t = forgeTier?.value || "PILOT KEY";
    const id = hashId(`${n}|${c}|${t}`);
    document.getElementById("cardName").textContent = n;
    document.getElementById("cardCompany").textContent = c;
    document.getElementById("cardTier").textContent = t;
    document.getElementById("cardId").textContent = id;
    document.getElementById("cardIdBack").textContent = id;
    const qrBox = document.getElementById("cardQrBox");
    if (qrBox) qrBox.innerHTML = renderQrSvg(id);
  }
  syncCardForge();
  [forgeName, forgeCompany, forgeTier].forEach((el) => el?.addEventListener("input", syncCardForge));

  document.querySelectorAll(".metal-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      document.querySelectorAll(".metal-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      holoCardWrap?.setAttribute("data-metal", btn.dataset.metal);
    });
  });

  document.getElementById("flipCardBtn")?.addEventListener("click", () => {
    sfx("click");
    holoCardWrap?.classList.toggle("is-flipped");
  });

  if (holoCardWrap && isFinePointer && !reducedMotion) {
    holoCardWrap.addEventListener("mousemove", (e) => {
      const r = holoCardWrap.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      if (holoSheen) {
        holoSheen.style.setProperty("--hx", `${(px * 100).toFixed(1)}%`);
        holoSheen.style.setProperty("--hy", `${(py * 100).toFixed(1)}%`);
      }
      if (!holoCardWrap.classList.contains("is-flipped")) {
        holoCardWrap.style.transform = `rotateY(${(px - 0.5) * 18}deg) rotateX(${-(py - 0.5) * 14}deg)`;
      }
    });
    holoCardWrap.addEventListener("mouseleave", () => {
      if (!holoCardWrap.classList.contains("is-flipped")) holoCardWrap.style.transform = "";
    });
  }

  document.getElementById("claimPassBtn")?.addEventListener("click", () => {
    sfx("click");
    const id = document.getElementById("cardId").textContent;
    openAuditModal({
      name: forgeName?.value || "",
      notes: `Claimed engraved ${forgeTier?.value} pass (${id}) for ${forgeCompany?.value || ""}.`,
    });
  });

  /* ---------- Interactive ROI Calculator ---------- */
  const roiTeam = document.getElementById("roiTeam");
  const roiHours = document.getElementById("roiHours");
  const roiRate = document.getElementById("roiRate");
  const roiLeads = document.getElementById("roiLeads");

  function updateROI() {
    if (!roiTeam) return;
    const team = parseInt(roiTeam.value, 10);
    const hrs = parseInt(roiHours.value, 10);
    const rate = parseInt(roiRate.value, 10);
    const leads = parseInt(roiLeads.value, 10);

    document.getElementById("roiTeamVal").textContent = String(team);
    document.getElementById("roiHoursVal").textContent = `${hrs} hrs`;
    document.getElementById("roiRateVal").textContent = `$${rate}/hr`;
    document.getElementById("roiLeadsVal").textContent = leads.toLocaleString();

    const annualHours = team * hrs * 52;
    const reclaimed = Math.round(annualHours * 0.7);
    const saved = Math.round(reclaimed * rate + leads * 12 * 1.8); // includes faster lead response lift
    const pilotBenchmark = 2500;
    const paybackDays = Math.max(4, Math.round((pilotBenchmark / Math.max(saved, 1)) * 365));

    document.getElementById("roiSaved").textContent = `$${saved.toLocaleString()}`;
    document.getElementById("roiReclaimed").textContent = `${reclaimed.toLocaleString()} hrs`;
    document.getElementById("roiPayback").textContent = `${paybackDays} Days`;
  }
  [roiTeam, roiHours, roiRate, roiLeads].forEach((el) => el?.addEventListener("input", updateROI));
  updateROI();

  /* ---------- Sliding Billing Toggle w/ Eased Price Counter ---------- */
  const billingToggle = document.getElementById("billingToggle");
  function animatePrice(el, toMin, toMax, suffix) {
    const start = performance.now();
    const dur = 360;
    const fromMin = parseInt(el.dataset.curMin || toMin, 10);
    const fromMax = parseInt(el.dataset.curMax || toMax, 10);
    el.dataset.curMin = String(toMin);
    el.dataset.curMax = String(toMax);
    function step(now) {
      const u = Math.min(1, (now - start) / dur);
      const e = 1 - Math.pow(1 - u, 3);
      const cMin = Math.round(fromMin + (toMin - fromMin) * e);
      const cMax = Math.round(fromMax + (toMax - fromMax) * e);
      el.textContent = `$${cMin.toLocaleString()} – $${cMax.toLocaleString()}${suffix}`;
      if (u < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  document.querySelectorAll(".toggle-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      sfx("click");
      const mode = btn.dataset.billing;
      billingToggle?.setAttribute("data-mode", mode);
      document.querySelectorAll(".toggle-btn").forEach((b) => b.classList.toggle("is-active", b === btn));
      document.querySelectorAll(".tier-price").forEach((el) => {
        const min = parseInt(mode === "annual" ? el.dataset.minA : el.dataset.minM, 10);
        const max = parseInt(mode === "annual" ? el.dataset.maxA : el.dataset.maxM, 10);
        animatePrice(el, min, max, el.dataset.suffix || "");
      });
    });
  });

  /* ---------- Frictionless Audit Modal & Inline Contact Form ---------- */
  const auditModal = document.getElementById("auditModal");
  const auditForm = document.getElementById("auditForm");
  const auditFormView = document.getElementById("auditFormView");
  const auditSuccessView = document.getElementById("auditSuccessView");

  function openAuditModal(prefill = {}) {
    if (!auditModal) return;
    auditFormView.hidden = false;
    auditSuccessView.hidden = true;
    auditModal.hidden = false;
    document.body.style.overflow = "hidden";
    if (prefill.name) document.getElementById("auditName").value = prefill.name;
    if (prefill.notes) document.getElementById("auditNotes").value = prefill.notes;
    sfx("click");
  }
  function closeAuditModal() {
    if (!auditModal || auditModal.hidden) return;
    auditModal.hidden = true;
    document.body.style.overflow = "";
  }

  document.querySelectorAll("[data-open-audit]").forEach((el) => {
    el.addEventListener("click", () => {
      if (!el.hasAttribute("data-open-audit")) return; // Guard against hydrated handler races
      openAuditModal();
    });
  });
  document.getElementById("auditClose")?.addEventListener("click", closeAuditModal);
  document.getElementById("auditDoneBtn")?.addEventListener("click", closeAuditModal);
  auditModal?.addEventListener("click", (e) => { if (e.target === auditModal) closeAuditModal(); });

  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { closeLightbox(); closeAuditModal(); }
    if (!lightbox.hidden && e.key === "ArrowLeft") showLightbox(lbIndex - 1);
    if (!lightbox.hidden && e.key === "ArrowRight") showLightbox(lbIndex + 1);
  });

  async function submitLead(form, statusEl, isModal) {
    form.querySelectorAll(".is-invalid").forEach((el) => el.classList.remove("is-invalid"));
    const data = Object.fromEntries(new FormData(form).entries());
    if (data.website) { form.reset(); return; } // Silent honeypot drop

    const required = isModal ? ["name", "email"] : ["name", "email", "message"];
    let valid = true;
    required.forEach((k) => {
      if (!String(data[k] || "").trim()) {
        form.elements[k]?.classList.add("is-invalid");
        valid = false;
      }
    });
    if (!valid) {
      statusEl.style.color = "#fda4af";
      statusEl.textContent = "Please fill in the highlighted required fields.";
      return;
    }

    const normPhone = normalizePhone(data.phone);
    const forgedId = document.getElementById("cardId")?.textContent?.trim();
    const passCode = isModal && forgedId && forgedId.startsWith("ARV-")
      ? forgedId
      : `ARV-${Math.floor(1000 + Math.random() * 9000)}`;
    const payload = {
      ...data,
      phone: normPhone,
      passCode,
      source: isModal ? "aarav-audit-modal-v3" : "aarav-contact-form-v3",
    };

    if (CONFIG.n8nWebhookUrl) {
      statusEl.style.color = "#c2bad3";
      statusEl.textContent = "Sending to automation engine…";
      try {
        const res = await fetch(CONFIG.n8nWebhookUrl, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) throw new Error("Webhook error");
      } catch {
        statusEl.style.color = "#fda4af";
        statusEl.textContent = "Webhook unreachable right now—use WhatsApp or Email below.";
        return;
      }
    }

    sfx("success");
    if (isModal) {
      document.getElementById("confirmedPassCode").textContent = passCode;
      document.getElementById("confirmedSummary").textContent =
        `Thanks ${data.name}! Your inquiry for "${data.system}" is prepared. Send it straight on WhatsApp for the fastest reply.`;
      const waMsg = encodeURIComponent(
        `Hi Aarav! My Audit Pass ID is ${passCode}.\nName: ${data.name}\nEmail: ${data.email}\nSystem: ${data.system}\nNotes: ${data.notes || "-"}`
      );
      document.getElementById("confirmedWaLink").href = `https://wa.me/${CONFIG.whatsappNumber}?text=${waMsg}`;
      auditFormView.hidden = true;
      auditSuccessView.hidden = false;
      form.reset();
    } else {
      const subject = encodeURIComponent(`[${passCode}] Automation Inquiry — ${data.name}`);
      const body = encodeURIComponent(`Pass: ${passCode}\nName: ${data.name}\nEmail: ${data.email}\nPhone: ${normPhone || "-"}\n\n${data.message}`);
      window.location.href = `mailto:${CONFIG.email}?subject=${subject}&body=${body}`;
      statusEl.style.color = "#6ee7b7";
      statusEl.textContent = `Pass ${passCode} created! Opened your email draft (add CONFIG.n8nWebhookUrl in app.js for instant webhook automation).`;
      form.reset();
    }
  }

  document.getElementById("contactForm")?.addEventListener("submit", (e) => {
    e.preventDefault();
    submitLead(e.target, document.getElementById("formStatus"), false);
  });
  auditForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    submitLead(e.target, document.getElementById("auditStatus"), true);
  });
})();
