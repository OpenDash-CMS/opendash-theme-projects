function initEscapeMenus() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    if (document.body.getAttribute("data-ncl-filter-open") === "true") {
      document.body.removeAttribute("data-ncl-filter-open");
      const toggle = document.querySelector("[data-ncl-filter-toggle]");
      if (toggle) toggle.setAttribute("aria-expanded", "false");
    }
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
}

function initCarousels(root) {
  root.querySelectorAll("[data-ncl-carousel]").forEach((carousel) => {
    const track = carousel.querySelector("[data-ncl-track]");
    const dotsWrap = carousel.querySelector("[data-ncl-dots]");
    const slides = Array.from(carousel.querySelectorAll("[data-ncl-slide]"));
    if (!track || !dotsWrap || slides.length === 0) return;

    let pageIndex = 0;
    const perView = () => {
      if (window.innerWidth < 768) return 1;
      if (window.innerWidth < 1024) return 2;
      return Math.max(1, Number(carousel.dataset.nclCols || 3));
    };

    const renderDots = () => {
      const cols = perView();
      const totalPages = Math.max(1, slides.length - cols + 1);
      if (pageIndex >= totalPages) pageIndex = totalPages - 1;
      dotsWrap.replaceChildren();
      for (let i = 0; i < totalPages; i += 1) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "ncl-dot" + (i === pageIndex ? " is-active" : "");
        btn.setAttribute("aria-label", `Trang slide ${i + 1}`);
        btn.setAttribute("aria-pressed", i === pageIndex ? "true" : "false");
        btn.addEventListener("click", () => {
          pageIndex = i;
          updateTrack();
        });
        dotsWrap.appendChild(btn);
      }
      updateTrack();
    };

    const updateTrack = () => {
      const cols = perView();
      const gap = 24;
      const trackWidth = track.parentElement ? track.parentElement.clientWidth : 1170;
      const slideWidth = (trackWidth - gap * (cols - 1)) / cols;
      slides.forEach((s) => {
        s.style.flex = `0 0 ${slideWidth}px`;
      });
      const offset = pageIndex * (slideWidth + gap);
      track.style.transform = `translate3d(-${offset}px, 0, 0)`;
      dotsWrap.querySelectorAll(".ncl-dot").forEach((dot, idx) => {
        dot.classList.toggle("is-active", idx === pageIndex);
        dot.setAttribute("aria-pressed", idx === pageIndex ? "true" : "false");
      });
    };

    renderDots();
    window.addEventListener("resize", renderDots, { passive: true });
  });
}

function initFooterAccordions(root) {
  root.querySelectorAll(".ncl-footer-menu-col").forEach((col) => {
    const title = col.querySelector(".ncl-footer-col-title");
    if (!title) return;
    title.setAttribute("role", "button");
    title.setAttribute("tabindex", "0");
    if (window.innerWidth < 768) {
      col.classList.add("is-collapsed");
    }
    const syncAria = () => {
      if (window.innerWidth >= 768) {
        col.classList.remove("is-collapsed");
        title.setAttribute("aria-expanded", "true");
      } else {
        const expanded = !col.classList.contains("is-collapsed");
        title.setAttribute("aria-expanded", expanded ? "true" : "false");
      }
    };
    const toggle = () => {
      if (window.innerWidth >= 768) return;
      col.classList.toggle("is-collapsed");
      syncAria();
    };
    title.addEventListener("click", toggle);
    title.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
    syncAria();
    window.addEventListener("resize", syncAria, { passive: true });
  });
}

function initNewsletterPrefill(root) {
  const params = new URLSearchParams(window.location.search);
  const emailVal = params.get("newsletter_email");
  if (!emailVal) return;
  const emailInput = root.querySelector('.builder-contact-form input[type="email"]');
  if (emailInput) {
    emailInput.value = emailVal;
    emailInput.scrollIntoView({ behavior: "smooth", block: "center" });
  }
}

function initCatalogFilterDrawer(root) {
  const toggleBtn = root.querySelector("[data-ncl-filter-toggle]");
  const closeBtn = root.querySelector("[data-ncl-filter-close]");
  if (!toggleBtn) return;

  const setOpen = (open) => {
    if (open) {
      document.body.setAttribute("data-ncl-filter-open", "true");
      toggleBtn.setAttribute("aria-expanded", "true");
    } else {
      document.body.removeAttribute("data-ncl-filter-open");
      toggleBtn.setAttribute("aria-expanded", "false");
    }
  };

  toggleBtn.addEventListener("click", () => {
    const isOpen = document.body.getAttribute("data-ncl-filter-open") === "true";
    setOpen(!isOpen);
  });
  if (closeBtn) {
    closeBtn.addEventListener("click", () => setOpen(false));
  }
}

function initGallerySwitcher(root) {
  const mainPhoto = root.querySelector(".ncl-main-photo img");
  const thumbs = Array.from(root.querySelectorAll(".ncl-thumbs-row .od-field-gallery img"));
  if (!mainPhoto || thumbs.length === 0) return;

  thumbs[0].classList.add("is-active");
  thumbs.forEach((thumb) => {
    thumb.setAttribute("tabindex", "0");
    thumb.setAttribute("role", "button");
    const activate = () => {
      const pic = thumb.closest("picture");
      const mainPic = mainPhoto.closest("picture");
      if (pic && mainPic) {
        const srcTag = pic.querySelector("source");
        const mainSrcTag = mainPic.querySelector("source");
        if (srcTag && mainSrcTag) {
          mainSrcTag.srcset = srcTag.srcset;
        }
      }
      mainPhoto.src = thumb.src;
      thumbs.forEach((t) => t.classList.remove("is-active"));
      thumb.classList.add("is-active");
    };
    thumb.addEventListener("click", activate);
    thumb.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        activate();
      }
    });
  });
}

function initBranchLocator(root) {
  root.querySelectorAll("[data-ncl-branch-locator]").forEach((wrap) => {
    const citySelect = wrap.querySelector("[data-ncl-branch-city]");
    const searchInput = wrap.querySelector("[data-ncl-branch-search]");
    const cards = Array.from(wrap.querySelectorAll("[data-ncl-branch-item]"));
    const panels = Array.from(wrap.querySelectorAll("[data-ncl-branch-panel]"));
    const emptyMsg = wrap.querySelector("[data-ncl-branch-empty]");

    const selectCard = (card) => {
      const idx = card.dataset.branchIdx;
      cards.forEach((c) => c.classList.remove("is-active"));
      card.classList.add("is-active");
      panels.forEach((p) => {
        p.hidden = p.dataset.nclBranchPanel !== idx;
      });
    };

    cards.forEach((card) => {
      card.addEventListener("click", () => selectCard(card));
    });

    const filterCards = () => {
      const city = (citySelect ? citySelect.value : "").trim().toLowerCase();
      const q = (searchInput ? searchInput.value : "").trim().toLowerCase();
      let visibleCount = 0;
      let firstVisible = null;
      cards.forEach((card) => {
        const cCity = (card.dataset.city || "").toLowerCase();
        const cText = (card.dataset.search || "").toLowerCase();
        const show = (!city || cCity === city) && (!q || cText.includes(q));
        card.hidden = !show;
        if (show) {
          visibleCount += 1;
          if (!firstVisible) firstVisible = card;
        }
      });
      if (emptyMsg) emptyMsg.hidden = visibleCount > 0;
      if (firstVisible && !cards.some((c) => !c.hidden && c.classList.contains("is-active"))) {
        selectCard(firstVisible);
      }
    };

    if (citySelect) citySelect.addEventListener("change", filterCards);
    if (searchInput) searchInput.addEventListener("input", filterCards);
  });
}

function initEagerImages(root) {
  root.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.loading = "eager";
  });
}

function initAll() {
  initEagerImages(document);
  initEscapeMenus();
  initCarousels(document);
  initFooterAccordions(document);
  initNewsletterPrefill(document);
  initCatalogFilterDrawer(document);
  initGallerySwitcher(document);
  initBranchLocator(document);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll, { once: true });
} else {
  initAll();
}
