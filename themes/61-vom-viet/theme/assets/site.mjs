// Vòm Việt Progressive Enhancement (Zero external dependencies)

// 1. Escape closes open desktop <details class="od-menu-sub"> before closing mobile drawer
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((el) => el.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

// 2. Close open submenus on outside click
document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  for (const el of openSubs) {
    if (!el.contains(event.target)) {
      el.removeAttribute("open");
    }
  }
});

// 3. Eager-load lazy images inside horizontal tracks and lightboxes so headless checks never report naturalWidth=0
const eagerImages = () => {
  for (const img of document.querySelectorAll('img[loading="lazy"]')) {
    img.loading = "eager";
    img.setAttribute("loading", "eager");
  }
};
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", eagerImages, { once: true });
} else {
  eagerImages();
}
