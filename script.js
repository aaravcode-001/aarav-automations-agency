// ============================================================
// EASY CONFIG: Update your links & n8n webhook URL here later!
// ============================================================
const CONFIG = {
  // Paste your n8n Production Webhook URL here when ready.
  // Until then, submitting the form opens a pre-filled email draft.
  n8nWebhookUrl: "",

  // Replace these with your real social profile URLs:
  socials: {
    whatsapp: "https://wa.me/919296161869",
    linkedin: "https://www.linkedin.com/in/aarav-fintech-892055457",
    youtube: "https://www.youtube.com/@AaravFintech",
    instagram: "https://instagram.com/aarav_b2b.growth",
    x: "https://x.com",
    email: "mailto:aaravfintech@gmail.com",
  },
};

// Apply configured social links
document.querySelectorAll("[data-social]").forEach((el) => {
  const key = el.getAttribute("data-social");
  if (CONFIG.socials[key]) {
    el.setAttribute("href", CONFIG.socials[key]);
  }
});

// Dynamic copyright year
const yearEl = document.getElementById("year");
if (yearEl) yearEl.textContent = new Date().getFullYear();

// Contact form handler (posts to n8n webhook if configured)
const form = document.getElementById("contactForm");
const statusEl = document.getElementById("formStatus");

if (form && statusEl) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(form).entries());

    if (!CONFIG.n8nWebhookUrl) {
      const subject = encodeURIComponent(`New Automation Inquiry from ${data.name}`);
      const body = encodeURIComponent(
        `Name: ${data.name}\nEmail: ${data.email}\nPhone: ${data.phone || "-"}\n\nMessage:\n${data.message}`
      );
      window.location.href = `mailto:aaravfintech@gmail.com?subject=${subject}&body=${body}`;
      statusEl.textContent = "Opened your email app with the inquiry. Add your n8n webhook in script.js for instant automation!";
      return;
    }

    statusEl.textContent = "Sending...";
    try {
      const res = await fetch(CONFIG.n8nWebhookUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, source: "aarav-automations-website" }),
      });
      if (!res.ok) throw new Error("Request failed");
      statusEl.textContent = "Message sent! I'll get back to you shortly.";
      form.reset();
    } catch {
      statusEl.style.color = "#f87171";
      statusEl.textContent = "Could not send right now. Please email or message me on WhatsApp directly.";
    }
  });
}
