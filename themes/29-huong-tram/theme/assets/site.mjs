// Progressive enhancement for Hương Trầm theme
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

// Close open menu submenus on outside click
document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

// Eager-load hidden lightbox images to avoid lazy-load naturalWidth === 0 checks
document.querySelectorAll("img[data-od-lb-img][loading='lazy']").forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Brand showcase interactive tab switcher (Home brand banner)
document.querySelectorAll("[data-ht-brand-tabs]").forEach((root) => {
  const buttons = root.querySelectorAll("[data-ht-brand-btn]");
  const bgImg = root.querySelector("[data-ht-brand-bg]");
  const label = root.querySelector("[data-ht-brand-label]");
  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      buttons.forEach((b) => b.classList.remove("is-active"));
      btn.classList.add("is-active");
      const bg = btn.getAttribute("data-bg");
      const name = btn.getAttribute("data-name");
      if (bgImg && bg) bgImg.setAttribute("src", bg);
      if (label && name) label.textContent = name;
    });
  });
});

// Summer lookbook interactive hotspot switcher
document.querySelectorAll("[data-ht-lookbook]").forEach((root) => {
  const dots = root.querySelectorAll("[data-ht-hotspot]");
  const cards = root.querySelectorAll("[data-ht-lookbook-card]");
  dots.forEach((dot) => {
    dot.addEventListener("click", () => {
      const idx = dot.getAttribute("data-ht-hotspot");
      dots.forEach((d) => d.classList.remove("is-active"));
      dot.classList.add("is-active");
      cards.forEach((c) => {
        if (c.getAttribute("data-ht-lookbook-card") === idx) {
          c.removeAttribute("hidden");
        } else {
          c.setAttribute("hidden", "");
        }
      });
    });
  });
});
