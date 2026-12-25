// Progressive enhancements for Modu Living theme

document.addEventListener("DOMContentLoaded", () => {
  // 1. Eager-load lazy images inside main/footer/lightbox so naturalWidth > 0 across long mobile viewports
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.setAttribute("loading", "eager");
  });

  // 2. Mobile search drawer/bar toggle
  const searchBtn = document.querySelector(".ml-mobile-search-btn, .ml-mobile-search-btn a, .ml-mobile-search-btn button");
  const searchCol = document.querySelector(".ml-col-search");
  if (searchBtn && searchCol) {
    searchBtn.addEventListener("click", (ev) => {
      if (window.innerWidth <= 1023) {
        ev.preventDefault();
        const isOpen = searchCol.classList.toggle("is-open");
        searchBtn.setAttribute("aria-expanded", String(isOpen));
        if (isOpen) {
          const inp = searchCol.querySelector("input");
          if (inp) inp.focus();
        }
      }
    });
  }

  // 3. Interactive Product Spotlight hotspots
  const spotlights = document.querySelectorAll("[data-ml-spotlight]");
  spotlights.forEach((root) => {
    const btns = root.querySelectorAll("[data-ml-hotspot-btn]");
    const closeAll = () => {
      btns.forEach((b) => {
        b.setAttribute("aria-expanded", "false");
        const pop = b.parentElement?.querySelector(".ml-hotspot-popover");
        if (pop) pop.hidden = true;
      });
    };
    btns.forEach((btn) => {
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        const wasOpen = btn.getAttribute("aria-expanded") === "true";
        closeAll();
        if (!wasOpen) {
          btn.setAttribute("aria-expanded", "true");
          const pop = btn.parentElement?.querySelector(".ml-hotspot-popover");
          if (pop) pop.hidden = false;
        }
      });
    });
    document.addEventListener("click", closeAll);
  });

  // 4. Mobile footer single-column accordions (< 768px)
  const footerCols = document.querySelectorAll(".ml-footer-grid > .ml-ftr-col:not(:first-child)");
  const syncFooterAccordions = () => {
    const isMobile = window.innerWidth < 768;
    footerCols.forEach((col) => {
      const heading = col.querySelector(".od-heading");
      if (!heading) return;
      if (isMobile) {
        heading.setAttribute("role", "button");
        heading.setAttribute("tabindex", "0");
        heading.setAttribute("aria-expanded", String(col.classList.contains("is-open")));
      } else {
        heading.removeAttribute("role");
        heading.removeAttribute("tabindex");
        heading.removeAttribute("aria-expanded");
        col.classList.remove("is-open");
      }
    });
  };

  footerCols.forEach((col) => {
    const heading = col.querySelector(".od-heading");
    if (!heading) return;
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      const opened = col.classList.toggle("is-open");
      heading.setAttribute("aria-expanded", String(opened));
    };
    heading.addEventListener("click", toggle);
    heading.addEventListener("keydown", (ev) => {
      if ((ev.key === "Enter" || ev.key === " ") && window.innerWidth < 768) {
        ev.preventDefault();
        toggle();
      }
    });
  });

  syncFooterAccordions();
  window.addEventListener("resize", syncFooterAccordions);

  // 4. Mobile sticky buy-bar: hide at top/scroll=0, reveal only after passing primary CTA
  const stickyBar = document.querySelector("[data-od-sticky-buy-bar]");
  const primaryAddBtn = document.querySelector("[data-od-buy-box] [data-od-add-to-cart]");
  const syncStickyBar = () => {
    if (!stickyBar || !primaryAddBtn) return;
    const passed = window.innerWidth < 768 && primaryAddBtn.getBoundingClientRect().bottom < 16;
    stickyBar.classList.toggle("is-sticky-visible", passed);
  };
  if (stickyBar && primaryAddBtn) {
    syncStickyBar();
    window.addEventListener("scroll", syncStickyBar, { passive: true });
    window.addEventListener("resize", syncStickyBar);
  }

  // 5. Auto-submit sort select in Commerce facet forms
  document.querySelectorAll('form[data-od-facets] select[name="sort"]').forEach((sel) => {
    sel.addEventListener("change", () => {
      const form = sel.closest("form");
      if (!form) return;
      if (typeof form.requestSubmit === "function") form.requestSubmit();
      else form.submit();
    });
  });

  // 7. Split Flash Sale tab labels ("07:00 · Đang diễn ra") into 2-line hierarchy
  const fsTabs = document.querySelectorAll('.ml-fsale-sec [role="tab"] > span');
  fsTabs.forEach((span) => {
    if (span.dataset.mlSplit === "1") return;
    const raw = (span.textContent || "").trim();
    if (!raw.includes("·")) return;
    const parts = raw.split("·").map((s) => s.trim());
    if (parts.length < 2) return;
    span.textContent = "";
    const tEl = document.createElement("span");
    tEl.className = "ml-fs-tab-time";
    tEl.textContent = parts[0];
    const sEl = document.createElement("span");
    sEl.className = "ml-fs-tab-status";
    sEl.textContent = parts.slice(1).join(" · ");
    span.appendChild(tEl);
    span.appendChild(sEl);
    span.dataset.mlSplit = "1";
  });

  // 7b. Format header Hotlines into 2 lines ("Hotline 1" / "1800.67.50") and ensure icon-only Account aria-label
  document.querySelectorAll("a.ml-hotline-btn").forEach((link) => {
    if (link.dataset.mlSplit === "1") return;
    const svg = link.querySelector("svg");
    const raw = (link.textContent || "").trim();
    const parts = raw.split(":");
    if (parts.length < 2) return;
    const label = parts[0].trim();
    const num = parts.slice(1).join(":").trim();
    link.textContent = "";
    if (svg) link.appendChild(svg);
    const wrap = document.createElement("span");
    wrap.className = "ml-hl-copy";
    const lblEl = document.createElement("span");
    lblEl.className = "ml-hl-label";
    lblEl.textContent = label;
    const numEl = document.createElement("span");
    numEl.className = "ml-hl-num";
    numEl.textContent = num;
    wrap.appendChild(lblEl);
    wrap.appendChild(numEl);
    link.appendChild(wrap);
    link.dataset.mlSplit = "1";
  });

  document.querySelectorAll("a.ml-account-btn").forEach((link) => {
    if (!link.getAttribute("aria-label")) {
      link.setAttribute("aria-label", (link.textContent || "Tài khoản").trim());
    }
  });

  // 8. Horizontal carousel prev/next arrows for Blog (mobile), Instagram (D+M) and Vendor (mobile)
  const prefersReducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const scrollBehavior = prefersReducedMotion ? "auto" : "smooth";
  const attachCarouselArrows = (trackSelector, wrapClass) => {
    document.querySelectorAll(trackSelector).forEach((track) => {
      if (track.parentElement?.classList.contains("ml-carousel-frame")) return;
      const frame = document.createElement("div");
      frame.className = `ml-carousel-frame ${wrapClass}`;
      track.parentNode.insertBefore(frame, track);
      frame.appendChild(track);
      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "ml-carousel-btn ml-carousel-prev";
      prevBtn.setAttribute("aria-label", "Trước");
      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "ml-carousel-btn ml-carousel-next";
      nextBtn.setAttribute("aria-label", "Sau");
      const step = () => Math.max(200, Math.round(track.clientWidth * 0.8));
      prevBtn.addEventListener("click", () => {
        track.scrollBy({ left: -step(), behavior: scrollBehavior });
      });
      nextBtn.addEventListener("click", () => {
        track.scrollBy({ left: step(), behavior: scrollBehavior });
      });
      frame.appendChild(prevBtn);
      frame.appendChild(nextBtn);
    });
  };
  attachCarouselArrows(".ml-insta-sec .od-gallery > .grid", "ml-insta-carousel");
  attachCarouselArrows(".ml-blog-sec .od-loop-list, .ml-blog-sec [data-node-id='ml-blog-list'] > .grid", "ml-blog-carousel");
  attachCarouselArrows(".ml-vendor-sec .od-responsive-grid", "ml-vendor-carousel");

  // Keep active Flash Sale tab visible inside mobile horizontal tablist without scrolling the page
  const fsTabList = document.querySelector('.ml-fsale-sec [role="tablist"]');
  const fsActiveTab = fsTabList?.querySelector('[aria-selected="true"]');
  if (fsTabList && fsActiveTab && window.innerWidth < 768) {
    const targetLeft = Math.max(0, fsActiveTab.offsetLeft - (fsTabList.clientWidth - fsActiveTab.offsetWidth) / 2);
    fsTabList.scrollLeft = targetLeft;
  }

  // 9. Collapse product filters on mobile (< 768px) for both /shop and /product-category/*
  const filterDetailsList = document.querySelectorAll('.ml-shop-sidebar form[data-od-facets] details, section.od-commerce-taxonomy-archive > form[data-od-facets] details');
  if (filterDetailsList.length) {
    const syncFilters = () => {
      filterDetailsList.forEach((det) => {
        if (window.innerWidth >= 768) det.setAttribute("open", "");
        else det.removeAttribute("open");
      });
    };
    syncFilters();
    window.addEventListener("resize", syncFilters);
  }
  const taxFacetForm = document.querySelector("section.od-commerce-taxonomy-archive > form[data-od-facets]");
  if (taxFacetForm) {
    taxFacetForm.classList.add("ml-cat-sidebar");
  }
});

// 6. Close open submenus on Escape before closing mobile drawer
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
  }
});
