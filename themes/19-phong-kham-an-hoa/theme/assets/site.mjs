const initMenuEscapeAndOutsideClose = () => {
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
    document.querySelectorAll("details.od-menu-sub[open]").forEach((details) => {
      if (!details.contains(target)) {
        details.removeAttribute("open");
      }
    });
  });
};

const initSpecialtyTabs = () => {
  document.querySelectorAll("[data-ah-tabs]").forEach((root) => {
    const buttons = Array.from(root.querySelectorAll("[data-ah-tab-btn]"));
    const panels = Array.from(root.querySelectorAll("[data-ah-tab-panel]"));
    if (!buttons.length || !panels.length) return;

    const activate = (idx) => {
      buttons.forEach((btn, i) => {
        const active = i === idx;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-selected", active ? "true" : "false");
        btn.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel, i) => {
        const active = i === idx;
        panel.classList.toggle("is-active", active);
        if (active) {
          panel.removeAttribute("hidden");
        } else {
          panel.setAttribute("hidden", "");
        }
      });
    };

    buttons.forEach((btn, idx) => {
      btn.addEventListener("click", () => activate(idx));
      btn.addEventListener("keydown", (event) => {
        if (event.key === "ArrowRight") {
          event.preventDefault();
          const next = (idx + 1) % buttons.length;
          activate(next);
          buttons[next].focus();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          const prev = (idx - 1 + buttons.length) % buttons.length;
          activate(prev);
          buttons[prev].focus();
        }
      });
    });
  });
};

const initMobileServiceCarousel = () => {
  const wrap = document.querySelector(".ah-main-landing .ah-service-grid");
  const track = wrap?.querySelector(":scope > .grid");
  if (!wrap || !track) return;
  const cards = Array.from(track.children);
  if (cards.length <= 2) return;

  const slideCount = Math.ceil(cards.length / 2);
  const nav = document.createElement("div");
  nav.className = "ah-mobile-carousel-dots";
  nav.setAttribute("role", "tablist");
  nav.setAttribute("aria-label", "Chuyển trang sản phẩm y tế");

  const dots = [];
  for (let i = 0; i < slideCount; i++) {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = i === 0 ? "ah-carousel-dot is-active" : "ah-carousel-dot";
    dot.setAttribute("aria-label", `Trang ${i + 1}`);
    dot.addEventListener("click", () => {
      const slideW = track.clientWidth;
      track.scrollTo({ left: i * slideW, behavior: "smooth" });
    });
    nav.appendChild(dot);
    dots.push(dot);
  }
  wrap.appendChild(nav);

  let raf = 0;
  track.addEventListener("scroll", () => {
    if (raf) cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      const w = track.clientWidth || 1;
      const idx = Math.max(0, Math.min(slideCount - 1, Math.round(track.scrollLeft / w)));
      dots.forEach((d, k) => d.classList.toggle("is-active", k === idx));
    });
  }, { passive: true });
};

const initCatalogDrawer = () => {
  const btn = document.querySelector("[data-ah-filter-toggle]");
  const sidebar = document.querySelector(".ah-catalog-sidebar");
  if (!btn || !sidebar) return;

  if (!sidebar.id) {
    sidebar.id = "ah-catalog-sidebar-drawer";
  }
  btn.setAttribute("aria-controls", sidebar.id);

  let backdrop = document.querySelector(".ah-drawer-backdrop");
  if (!backdrop) {
    backdrop = document.createElement("div");
    backdrop.className = "ah-drawer-backdrop";
    backdrop.hidden = true;
    document.body.appendChild(backdrop);
  }

  if (!sidebar.querySelector(".ah-drawer-head")) {
    const head = document.createElement("div");
    head.className = "ah-drawer-head";
    const titleSpan = document.createElement("span");
    titleSpan.className = "ah-drawer-title";
    titleSpan.appendChild(document.createTextNode(btn.dataset.drawerTitle || ""));
    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ah-drawer-close";
    closeBtn.setAttribute("aria-label", btn.dataset.drawerCloseLabel || "Close");
    closeBtn.appendChild(document.createTextNode(String.fromCharCode(215)));
    closeBtn.addEventListener("click", () => setOpen(false, true));
    head.appendChild(titleSpan);
    head.appendChild(closeBtn);
    sidebar.prepend(head);
  }

  const setOpen = (open, restoreFocus = false) => {
    sidebar.classList.toggle("is-drawer-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    backdrop.hidden = !open;
    backdrop.classList.toggle("is-open", open);
    document.body.classList.toggle("ah-drawer-lock", open);
    if (!open && restoreFocus) {
      btn.focus();
    }
  };

  btn.addEventListener("click", () => {
    const open = !sidebar.classList.contains("is-drawer-open");
    setOpen(open, false);
  });
  backdrop.addEventListener("click", () => setOpen(false, true));
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && sidebar.classList.contains("is-drawer-open")) {
      event.preventDefault();
      setOpen(false, true);
    }
  });
};

const initCatalogSort = () => {
  const select = document.querySelector("select[data-ah-catalog-sort]");
  const loop = document.querySelector(".ah-catalog-grid .od-archive-loop");
  if (!select || !loop) return;

  const cards = Array.from(loop.children).filter((el) => el.classList.contains("ah-service-card"));
  if (!cards.length) return;
  cards.forEach((card, idx) => {
    card.dataset.ahOrder = String(idx);
  });

  const parsePrice = (card, asc) => {
    const raw = card.querySelector(".ah-price-current")?.textContent || "";
    const digits = raw.replace(/[^\d]/g, "");
    if (!digits) return asc ? Number.MAX_SAFE_INTEGER : -1;
    return Number(digits);
  };

  select.addEventListener("change", () => {
    const mode = select.value;
    const sorted = [...cards].sort((a, b) => {
      if (mode === "title-asc") {
        const ta = a.querySelector("h3")?.textContent?.trim() || "";
        const tb = b.querySelector("h3")?.textContent?.trim() || "";
        return ta.localeCompare(tb, "vi");
      }
      if (mode === "title-desc") {
        const ta = a.querySelector("h3")?.textContent?.trim() || "";
        const tb = b.querySelector("h3")?.textContent?.trim() || "";
        return tb.localeCompare(ta, "vi");
      }
      if (mode === "price-asc") {
        return parsePrice(a, true) - parsePrice(b, true);
      }
      if (mode === "price-desc") {
        return parsePrice(b, false) - parsePrice(a, false);
      }
      return Number(a.dataset.ahOrder || 0) - Number(b.dataset.ahOrder || 0);
    });
    sorted.forEach((card) => loop.appendChild(card));
  });
};

const initRelatedServiceCarousel = () => {
  const wrap = document.querySelector(".ah-related-grid-svc");
  const track = wrap?.querySelector(".od-related-grid");
  if (!wrap || !track || wrap.querySelector(".ah-rel-nav")) return;
  const cards = Array.from(track.children);
  if (cards.length < 2) return;

  const nav = document.createElement("div");
  nav.className = "ah-rel-nav";
  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "ah-rel-arrow ah-rel-prev";
  prev.setAttribute("aria-label", "Xem mục trước");
  prev.appendChild(document.createTextNode(String.fromCharCode(8249)));
  const next = document.createElement("button");
  next.type = "button";
  next.className = "ah-rel-arrow ah-rel-next";
  next.setAttribute("aria-label", "Xem mục tiếp theo");
  next.appendChild(document.createTextNode(String.fromCharCode(8250)));
  nav.appendChild(prev);
  nav.appendChild(next);
  wrap.appendChild(nav);

  const slideBy = (dir) => {
    const canScroll = track.scrollWidth > track.clientWidth + 4;
    if (canScroll) {
      const step = Math.max(track.clientWidth * 0.85, 220);
      track.scrollBy({ left: dir * step, behavior: "smooth" });
    } else if (dir > 0 && cards.length > 1) {
      track.appendChild(track.firstElementChild);
    } else if (dir < 0 && cards.length > 1) {
      track.prepend(track.lastElementChild);
    }
  };
  prev.addEventListener("click", () => slideBy(-1));
  next.addEventListener("click", () => slideBy(1));
};

const initRelatedPostNav = () => {
  const wrap = document.querySelector(".ah-related-grid");
  const track = wrap?.querySelector(".od-related-grid");
  if (!wrap || !track || wrap.querySelector(".ah-rel-nav")) return;
  const cards = Array.from(track.children);
  if (cards.length < 2) return;

  const nav = document.createElement("div");
  nav.className = "ah-rel-nav ah-rel-nav-mobile";
  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "ah-rel-arrow ah-rel-prev";
  prev.setAttribute("aria-label", "Bài viết trước");
  prev.appendChild(document.createTextNode(String.fromCharCode(8249)));
  const next = document.createElement("button");
  next.type = "button";
  next.className = "ah-rel-arrow ah-rel-next";
  next.setAttribute("aria-label", "Bài viết tiếp theo");
  next.appendChild(document.createTextNode(String.fromCharCode(8250)));
  nav.appendChild(prev);
  nav.appendChild(next);
  wrap.appendChild(nav);

  const slide = (dir) => {
    const step = track.clientWidth || 320;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  };
  prev.addEventListener("click", () => slide(-1));
  next.addEventListener("click", () => slide(1));
};

const eagerLoadImages = () => {
  document.querySelectorAll(".ah-service-grid img[loading='lazy'], .ah-detail-gallery img[loading='lazy'], .ah-detail-tab-img img[loading='lazy'], .ah-post-card img[loading='lazy'], img[data-od-lb-img][loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
    img.loading = "eager";
  });
};

eagerLoadImages();

document.addEventListener("DOMContentLoaded", () => {
  eagerLoadImages();
  initMenuEscapeAndOutsideClose();
  initSpecialtyTabs();
  initMobileServiceCarousel();
  initCatalogDrawer();
  initCatalogSort();
  initRelatedServiceCarousel();
  initRelatedPostNav();
});
