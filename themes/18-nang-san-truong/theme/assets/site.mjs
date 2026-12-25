// Progressive enhancement for Nắng Sân Trường theme (zero external libs)

function initMenuEscapeAndOutsideClick() {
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
      if (!d.contains(target)) {
        d.removeAttribute("open");
      }
    });
  });
}

function initTestimonialCarousel() {
  document.querySelectorAll("[data-nst-testi-root]").forEach((root) => {
    const slides = Array.from(root.querySelectorAll("[data-nst-testi-slide]"));
    const prevBtn = root.querySelector("[data-nst-testi-prev]");
    const nextBtn = root.querySelector("[data-nst-testi-next]");
    if (!slides.length || !prevBtn || !nextBtn) return;

    let idx = 0;
    const update = () => {
      slides.forEach((s, i) => {
        s.classList.toggle("is-active", i === idx);
        s.hidden = i !== idx;
      });
      prevBtn.disabled = idx === 0;
      nextBtn.disabled = idx >= slides.length - 1;
    };

    prevBtn.addEventListener("click", () => {
      if (idx > 0) {
        idx -= 1;
        update();
      }
    });
    nextBtn.addEventListener("click", () => {
      if (idx < slides.length - 1) {
        idx += 1;
        update();
      }
    });
    update();
  });
}

function initProgramTabs() {
  document.querySelectorAll("[data-nst-tabs-root]").forEach((root) => {
    const tabs = Array.from(root.querySelectorAll("[data-nst-tab-target]"));
    const panels = Array.from(root.querySelectorAll("[data-nst-tab-panel]"));
    if (!tabs.length || !panels.length) return;

    const activate = (targetId) => {
      tabs.forEach((t) => {
        const active = t.getAttribute("data-nst-tab-target") === targetId;
        t.classList.toggle("is-active", active);
        t.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((p) => {
        const active = p.id === targetId;
        p.hidden = !active;
      });
    };

    tabs.forEach((t) => {
      t.addEventListener("click", () => {
        const targetId = t.getAttribute("data-nst-tab-target");
        if (targetId) activate(targetId);
      });
    });
  });
}

function buildChevronBtn(className, attrName, label, pathD) {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = className;
  btn.setAttribute(attrName, "");
  btn.setAttribute("aria-label", label);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.5");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", pathD);
  svg.appendChild(path);
  btn.appendChild(svg);
  return btn;
}

function attachHorizontalTrackControls(wrap, track, classBase, prevLabel, nextLabel) {
  if (!wrap || !track || wrap.querySelector(`[data-${classBase}-prev]`)) return;
  const prevBtn = buildChevronBtn(
    `nst-circle-arrow ${classBase} ${classBase}--prev`,
    `data-${classBase}-prev`,
    prevLabel,
    "m15 18-6-6 6-6",
  );
  const nextBtn = buildChevronBtn(
    `nst-circle-arrow ${classBase} ${classBase}--next`,
    `data-${classBase}-next`,
    nextLabel,
    "m9 18 6-6-6-6",
  );
  wrap.appendChild(prevBtn);
  wrap.appendChild(nextBtn);

  const step = (dir) => {
    const stepPx = Math.max(200, track.clientWidth * 0.85);
    if (dir < 0 && track.scrollLeft <= 4) {
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    } else if (dir > 0 && track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: dir * stepPx, behavior: "smooth" });
    }
  };
  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
}

function initPartnerCarousel() {
  document.querySelectorAll('.nst-partners [data-block-id="core/logo-strip"], .nst-partners .od-block-logo-strip').forEach((strip) => {
    const track = strip.querySelector(":scope > div");
    if (!track) return;
    track.querySelectorAll("img[loading='lazy']").forEach((img) => {
      img.setAttribute("loading", "eager");
    });

    const wrap = strip.parentElement;
    if (!wrap) return;
    wrap.classList.add("nst-partners-wrap");
    attachHorizontalTrackControls(wrap, track, "nst-partner-arrow", "Đối tác trước", "Đối tác tiếp theo");
  });
}

function initTipsMobileCarousel() {
  document.querySelectorAll(".nst-tips-list").forEach((wrap) => {
    const track = wrap.querySelector(":scope > div, .od-cols-grid");
    if (!track) return;
    track.querySelectorAll("img[loading='lazy']").forEach((img) => {
      img.setAttribute("loading", "eager");
    });
  });
}

function eagerLoadLightboxImages() {
  document.querySelectorAll("img[data-od-lb-img][loading='lazy'], .nst-partners img[loading='lazy'], .nst-services-photo img[loading='lazy'], .nst-tips img[loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
  });
}

eagerLoadLightboxImages();

function initProgramCatalogToolbar() {
  document.querySelectorAll("[data-nst-catalog-toolbar]").forEach((toolbar) => {
    const scope = toolbar.closest(".nst-catalog-main-col") || document;
    const loop = scope.querySelector(".nst-program-loop");
    if (!loop) return;

    const cards = Array.from(loop.querySelectorAll(":scope > .nst-program-card"));
    cards.forEach((card, idx) => {
      if (!card.hasAttribute("data-nst-orig-idx")) {
        card.setAttribute("data-nst-orig-idx", String(idx));
      }
    });

    const parseFee = (card) => {
      const text = card.querySelector(".nst-program-price")?.textContent || "";
      const digits = text.replace(/[^\d]/g, "");
      return digits ? Number(digits) : Number.MAX_SAFE_INTEGER;
    };
    const parseTitle = (card) =>
      (card.querySelector(".nst-program-title")?.textContent || "").trim();

    const select = toolbar.querySelector("[data-nst-sort-select]");
    if (select) {
      select.addEventListener("change", () => {
        const mode = select.value;
        const sorted = Array.from(loop.querySelectorAll(":scope > .nst-program-card")).sort((a, b) => {
          if (mode === "price-asc") return parseFee(a) - parseFee(b);
          if (mode === "price-desc") return parseFee(b) - parseFee(a);
          if (mode === "title-asc") return parseTitle(a).localeCompare(parseTitle(b), "vi");
          if (mode === "title-desc") return parseTitle(b).localeCompare(parseTitle(a), "vi");
          return Number(a.getAttribute("data-nst-orig-idx") || 0) - Number(b.getAttribute("data-nst-orig-idx") || 0);
        });
        sorted.forEach((card) => loop.appendChild(card));
      });
    }

    const viewBtns = Array.from(toolbar.querySelectorAll("[data-nst-view]"));
    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const mode = btn.getAttribute("data-nst-view") === "list" ? "list" : "grid";
        loop.classList.toggle("nst-program-loop--list", mode === "list");
        viewBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
      });
    });
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initMenuEscapeAndOutsideClick();
  initTestimonialCarousel();
  initPartnerCarousel();
  initTipsMobileCarousel();
  initProgramTabs();
  initProgramCatalogToolbar();
  eagerLoadLightboxImages();
});
