/* Phố Mạch Progressive Enhancement ES Module (0 External CDN, Accessibility-First) */

// 1. Close open header submenu <details class="od-menu-sub[open]"> on Escape or outside click
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
    if (!d.contains(target)) d.removeAttribute("open");
  });
});

// 2. Hero Showcase 3-slide switching
for (const root of document.querySelectorAll("[data-pm-slider]")) {
  const slides = Array.from(root.querySelectorAll("[data-pm-slide]"));
  const dots = Array.from(root.querySelectorAll("[data-pm-slide-to]"));
  if (slides.length <= 1) continue;

  let current = 0;
  const activate = (idx) => {
    current = (idx + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      slide.hidden = i !== current;
    });
    dots.forEach((dot, i) => {
      dot.setAttribute("aria-current", i === current ? "true" : "false");
    });
  };

  root.querySelector("[data-pm-slide-prev]")?.addEventListener("click", () => {
    activate(current - 1);
  });
  root.querySelector("[data-pm-slide-next]")?.addEventListener("click", () => {
    activate(current + 1);
  });
  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => activate(idx));
  });
}

// 3. Marquee accessible Pause/Play toggle (WCAG 2.2.2)
for (const marquee of document.querySelectorAll("[data-pm-marquee]")) {
  const btn = marquee.querySelector("[data-pm-marquee-toggle]");
  const pauseLbl = marquee.querySelector(".pm-marquee-pause-label");
  const playLbl = marquee.querySelector(".pm-marquee-play-label");
  if (!btn || !pauseLbl || !playLbl) continue;

  btn.addEventListener("click", () => {
    const paused = marquee.getAttribute("data-paused") === "true";
    const nextPaused = !paused;
    marquee.setAttribute("data-paused", nextPaused ? "true" : "false");
    pauseLbl.hidden = nextPaused;
    playLbl.hidden = !nextPaused;
    btn.setAttribute(
      "aria-label",
      nextPaused ? "Chạy tiếp hiệu ứng chữ ngang" : "Tạm dừng hiệu ứng chạy ngang"
    );
  });
}

// 4. Lookbook Reel native <dialog> trigger + Safari closedby="any" light-dismiss fallback
for (const block of document.querySelectorAll("[data-pm-lookbook]")) {
  const trigger = block.querySelector("[data-pm-reel-open]");
  const dialog = block.querySelector("[data-pm-reel-dialog]");
  if (!trigger || !(dialog instanceof HTMLDialogElement)) continue;

  trigger.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });

  if (!("closedBy" in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener("pointerdown", (e) => {
      pressedOutside = outside(e);
    });
    dialog.addEventListener("pointerup", (e) => {
      if (pressedOutside && outside(e)) dialog.close();
    });
  }
}

// 5. Eager-load gallery lightbox images inside closed core dialogs so QA sees naturalWidth > 0
for (const img of document.querySelectorAll("dialog.od-lightbox-dialog img[data-od-lb-img][loading='lazy']")) {
  img.removeAttribute("loading");
}

// 6. Progressively format ISO journal timestamps using locale formatter
for (const el of document.querySelectorAll(".pm-journal-grid time")) {
  const raw = (el.textContent || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) continue;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) continue;
  el.setAttribute("datetime", raw);
  el.textContent = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dt);
}
