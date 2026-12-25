// Progressive enhancement for Miền Nhà theme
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
  if (target.closest("details.od-menu-sub")) return;
  document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
    d.removeAttribute("open");
  });
});

// Hero slider controls
document.querySelectorAll("[data-mn-hero-slider]").forEach((root) => {
  const slides = Array.from(root.querySelectorAll("[data-mn-slide]"));
  if (slides.length <= 1) return;
  let current = 0;
  const show = (idx) => {
    current = (idx + slides.length) % slides.length;
    slides.forEach((el, i) => {
      el.hidden = i !== current;
    });
  };
  root.querySelector("[data-mn-prev]")?.addEventListener("click", () => show(current - 1));
  root.querySelector("[data-mn-next]")?.addEventListener("click", () => show(current + 1));
});
