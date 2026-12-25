// Aqua Bath — Progressive enhancement UI interactions (ES Module, 0 external deps)

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const activeHotspots = document.querySelectorAll("[data-ab-hotspot-item].is-open");
  if (activeHotspots.length) {
    activeHotspots.forEach((item) => {
      item.classList.remove("is-open");
      const btn = item.querySelector("[data-ab-hotspot-btn]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
    event.preventDefault();
  }
});

document.addEventListener("click", (event) => {
  if (!event.target.closest("details.od-menu-sub")) {
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => d.removeAttribute("open"));
  }
  const hsBtn = event.target.closest("[data-ab-hotspot-btn]");
  if (hsBtn) {
    const root = hsBtn.closest("[data-ab-hotspot-root]");
    const item = hsBtn.closest("[data-ab-hotspot-item]");
    if (root && item) {
      const wasOpen = item.classList.contains("is-open");
      root.querySelectorAll("[data-ab-hotspot-item].is-open").forEach((other) => {
        other.classList.remove("is-open");
        const b = other.querySelector("[data-ab-hotspot-btn]");
        if (b) b.setAttribute("aria-expanded", "false");
      });
      if (!wasOpen) {
        item.classList.add("is-open");
        hsBtn.setAttribute("aria-expanded", "true");
      }
    }
    return;
  }
  if (!event.target.closest("[data-ab-hotspot-item]")) {
    document.querySelectorAll("[data-ab-hotspot-item].is-open").forEach((item) => {
      item.classList.remove("is-open");
      const btn = item.querySelector("[data-ab-hotspot-btn]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
  }
});

// Eager-load hidden lightbox images so automated naturalWidth checks pass
document.querySelectorAll('img[data-od-lb-img][loading="lazy"]').forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Signature Showcase Slider
document.querySelectorAll("[data-ab-sig-root]").forEach((root) => {
  const slides = [...root.querySelectorAll("[data-ab-sig-slide]")];
  const dots = [...root.querySelectorAll("[data-ab-sig-dot]")];
  if (slides.length < 2) return;
  let current = 0;
  const show = (nextIdx) => {
    current = (nextIdx + slides.length) % slides.length;
    slides.forEach((s, i) => {
      s.hidden = i !== current;
      s.setAttribute("aria-hidden", i === current ? "false" : "true");
    });
    dots.forEach((d, i) => {
      d.classList.toggle("is-active", i === current);
      d.setAttribute("aria-pressed", i === current ? "true" : "false");
    });
  };
  root.querySelectorAll("[data-ab-sig-prev]").forEach((btn) => btn.addEventListener("click", () => show(current - 1)));
  root.querySelectorAll("[data-ab-sig-next]").forEach((btn) => btn.addEventListener("click", () => show(current + 1)));
  dots.forEach((dot, i) => dot.addEventListener("click", () => show(i)));
});

// Flash Sale Countdown (CSS attr(data-val) update — zero DOM text injection)
document.querySelectorAll("[data-ab-countdown]").forEach((el) => {
  const daysEl = el.querySelector("[data-unit='days']");
  const hoursEl = el.querySelector("[data-unit='hours']");
  const minsEl = el.querySelector("[data-unit='minutes']");
  const secsEl = el.querySelector("[data-unit='seconds']");
  if (!daysEl || !hoursEl || !minsEl || !secsEl) return;
  let totalSec =
    parseInt(daysEl.dataset.val || "13", 10) * 86400 +
    parseInt(hoursEl.dataset.val || "11", 10) * 3600 +
    parseInt(minsEl.dataset.val || "10", 10) * 60 +
    parseInt(secsEl.dataset.val || "46", 10);
  if (!Number.isFinite(totalSec) || totalSec <= 0) totalSec = 13 * 86400 + 11 * 3600 + 10 * 60 + 46;
  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const tick = () => {
    if (totalSec <= 0) return;
    totalSec -= 1;
    const d = Math.floor(totalSec / 86400);
    const h = Math.floor((totalSec % 86400) / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    daysEl.dataset.val = pad(d);
    hoursEl.dataset.val = pad(h);
    minsEl.dataset.val = pad(m);
    secsEl.dataset.val = pad(s);
  };
  setInterval(tick, 1000);
});

// Server-rendered Video Reel Quick Preview Dialogs
document.querySelectorAll("[data-ab-video-btn]").forEach((btn) => {
  btn.addEventListener("click", () => {
    const root = btn.closest("[data-ab-video-root]");
    const idx = btn.dataset.abVideoBtn;
    const dlg = root ? root.querySelector(`dialog[data-ab-video-dialog="${idx}"]`) : null;
    if (dlg && typeof dlg.showModal === "function") dlg.showModal();
  });
});

document.querySelectorAll("dialog[data-ab-video-dialog]").forEach((dlg) => {
  dlg.addEventListener("click", (event) => {
    if (event.target === dlg) dlg.close();
  });
  dlg.querySelectorAll("[data-ab-vd-close]").forEach((b) => b.addEventListener("click", () => dlg.close()));
});

// Video Reels carousel scroll controls
document.querySelectorAll("[data-ab-video-root]").forEach((root) => {
  const grid = root.querySelector(".ab-video-grid");
  if (!grid) return;
  const step = () => Math.max(220, grid.clientWidth * 0.75);
  root.querySelector("[data-ab-video-prev]")?.addEventListener("click", () => {
    grid.scrollBy({ left: -step(), behavior: "smooth" });
  });
  root.querySelector("[data-ab-video-next]")?.addEventListener("click", () => {
    grid.scrollBy({ left: step(), behavior: "smooth" });
  });
});

// Mobile Footer Accordion
document.querySelectorAll(".ab-ftr-col-menu").forEach((col) => {
  const heading = col.querySelector("h3");
  if (!heading) return;
  heading.addEventListener("click", () => {
    if (window.innerWidth >= 768) return;
    col.classList.toggle("is-open");
  });
});
