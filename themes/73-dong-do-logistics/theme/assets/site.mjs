// Đông Đô Logistics Progressive Enhancements (ES Module)

document.addEventListener("DOMContentLoaded", () => {
  // 1. Escape & outside click close open submenu details and search popover
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (openSubs.length) {
      openSubs.forEach((d) => d.removeAttribute("open"));
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const popover = document.querySelector(".ddl-header-search-popover.is-open");
    if (popover) {
      popover.classList.remove("is-open");
      event.preventDefault();
    }
  });

  document.addEventListener("click", (event) => {
    const target = event.target;
    if (!(target instanceof Element)) return;
    document.querySelectorAll("details.od-menu-sub[open]").forEach((det) => {
      if (!det.contains(target)) det.removeAttribute("open");
    });
    const popover = document.querySelector(".ddl-header-search-popover.is-open");
    const toggleBtn = document.querySelector(".ddl-header-search-btn");
    if (popover && !popover.contains(target) && toggleBtn && !toggleBtn.contains(target)) {
      popover.classList.remove("is-open");
    }
  });

  // 2. Header search popover toggle
  const searchBtn = document.querySelector(".ddl-header-search-btn a, .ddl-header-search-btn button");
  const searchPopover = document.querySelector(".ddl-header-search-popover");
  if (searchBtn && searchPopover) {
    searchBtn.addEventListener("click", (event) => {
      event.preventDefault();
      const willOpen = !searchPopover.classList.contains("is-open");
      searchPopover.classList.toggle("is-open", willOpen);
      if (willOpen) {
        const input = searchPopover.querySelector("input");
        if (input) input.focus();
      }
    });
  }

  // 3. FAQ Video Showcase modal
  document.querySelectorAll("[data-ddl-video-box]").forEach((box) => {
    const trigger = box.querySelector("[data-ddl-video-trigger]");
    const dialog = box.querySelector("[data-ddl-video-dialog]");
    const closeBtn = box.querySelector("[data-ddl-dialog-close]");
    const posterSlot = box.querySelector("[data-ddl-video-poster]");
    const coverImg = box.querySelector("img.ddl-video-cover");
    if (!trigger || !dialog) return;

    trigger.addEventListener("click", () => {
      if (posterSlot && coverImg && !posterSlot.hasChildNodes()) {
        const img = document.createElement("img");
        img.src = coverImg.currentSrc || coverImg.src;
        img.alt = trigger.getAttribute("data-video-title") || "";
        img.className = "ddl-video-dialog-poster";
        posterSlot.appendChild(img);
      }
      if (!dialog.open) dialog.showModal();
    });

    if (closeBtn) {
      closeBtn.addEventListener("click", () => {
        if (dialog.open) dialog.close();
      });
    }
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog && dialog.open) dialog.close();
    });
  });

  // 4. Eager load closed lightbox gallery & subpage images
  document
    .querySelectorAll(
      "img[data-od-lb-img][loading='lazy'], .od-slider img[loading='lazy'], .ddl-blog-section img[loading='lazy'], .ddl-why-grid img[loading='lazy'], .ddl-team-grid img[loading='lazy'], .ddl-archive-section img[loading='lazy'], .ddl-single-section img[loading='lazy'], .ddl-about-page-section img[loading='lazy'], .ddl-library-page-section img[loading='lazy'], .ddl-history-page-section img[loading='lazy']"
    )
    .forEach((img) => {
      img.loading = "eager";
      img.removeAttribute("loading");
    });

  // 5. Mobile footer menu accordions
  document.querySelectorAll(".ddl-footer-menu-group .ddl-footer-heading").forEach((heading) => {
    heading.addEventListener("click", () => {
      const group = heading.closest(".ddl-footer-menu-group");
      if (group) group.classList.toggle("is-open");
    });
  });
});
