const initHeaderSubmenus = () => {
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
};

const initHeaderSearchToggle = () => {
  const wrap = document.querySelector(".ps-header-tools [data-od-product-search], .ps-header-tools .od-product-search");
  if (!wrap) return;
  const col = wrap.closest(".ps-header-tools");
  if (!col || col.querySelector(".ps-search-trigger")) return;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "ps-search-trigger";
  btn.setAttribute("aria-label", "Mở tìm kiếm sản phẩm");
  btn.setAttribute("aria-expanded", "false");
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "18");
  svg.setAttribute("height", "18");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const circle = document.createElementNS(ns, "circle");
  circle.setAttribute("cx", "11");
  circle.setAttribute("cy", "11");
  circle.setAttribute("r", "7");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", "m20 20-3.5-3.5");
  svg.append(circle, path);
  btn.appendChild(svg);
  wrap.classList.add("ps-search-popover");
  col.insertBefore(btn, wrap);

  const setOpen = (open) => {
    wrap.classList.toggle("is-open", open);
    btn.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) {
      const inp = wrap.querySelector("input");
      if (inp) inp.focus();
    }
  };

  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    setOpen(!wrap.classList.contains("is-open"));
  });

  document.addEventListener("click", (e) => {
    if (!wrap.classList.contains("is-open")) return;
    if (e.target instanceof Element && !wrap.contains(e.target) && e.target !== btn) {
      setOpen(false);
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && wrap.classList.contains("is-open")) {
      setOpen(false);
      btn.focus();
    }
  });
};

const initHeroShowcases = () => {
  document.querySelectorAll("[data-ps-hero]").forEach((root) => {
    const slides = [...root.querySelectorAll("[data-ps-hero-slide]")];
    if (slides.length <= 1) return;
    let index = 0;
    const dots = [...root.querySelectorAll("[data-ps-hero-dot]")];
    const show = (next) => {
      index = ((next % slides.length) + slides.length) % slides.length;
      slides.forEach((s, i) => {
        const active = i === index;
        s.classList.toggle("is-active", active);
        if (active) {
          s.removeAttribute("aria-hidden");
        } else {
          s.setAttribute("aria-hidden", "true");
        }
      });
      dots.forEach((d, i) => {
        d.classList.toggle("is-active", i === index);
        d.setAttribute("aria-selected", i === index ? "true" : "false");
      });
    };
    root.querySelector("[data-ps-hero-prev]")?.addEventListener("click", () => show(index - 1));
    root.querySelector("[data-ps-hero-next]")?.addEventListener("click", () => show(index + 1));
    dots.forEach((d, i) => d.addEventListener("click", () => show(i)));
  });
};

const initWaterCalculator = () => {
  const form = document.querySelector("[data-ps-calc-form]");
  if (!form) return;
  const resultEl = form.querySelector("[data-ps-calc-result]");
  const litersEl = form.querySelector("[data-ps-calc-liters]");
  const cupsEl = form.querySelector("[data-ps-calc-cups]");
  const compute = () => {
    const weight = parseFloat(form.querySelector("[name='weight']")?.value || "60") || 60;
    const activity = parseFloat(form.querySelector("[name='activity']")?.value || "1") || 1;
    const weather = parseFloat(form.querySelector("[name='weather']")?.value || "0") || 0;
    const region = form.querySelector("[name='region']:checked")?.value || "vn";
    const baseMl = weight * (region === "intl" ? 35 : 33);
    const totalLiters = Math.max(1.2, Math.min(4.8, (baseMl * activity + weather) / 1000));
    const cups = Math.round((totalLiters * 1000) / 250);
    if (litersEl && cupsEl) {
      litersEl.replaceChildren(document.createTextNode(`${totalLiters.toFixed(2)} lít`));
      cupsEl.replaceChildren(document.createTextNode(`${cups} ly 250ml`));
    } else if (resultEl) {
      resultEl.replaceChildren(
        document.createTextNode(`Bạn nên uống ${totalLiters.toFixed(2)} lít nước mỗi ngày (tương đương khoảng ${cups} ly 250ml)`),
      );
    }
  };
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    compute();
  });
  form.querySelectorAll("input, select").forEach((el) => el.addEventListener("change", compute));
};

const initBranchFilter = () => {
  const root = document.querySelector("[data-ps-branches]");
  if (!root) return;
  const search = root.querySelector("[data-ps-branch-query]");
  const city = root.querySelector("[data-ps-branch-city]");
  const cards = [...root.querySelectorAll("[data-ps-branch-item]")];
  const apply = () => {
    const q = (search?.value || "").trim().toLowerCase();
    const c = (city?.value || "").trim().toLowerCase();
    cards.forEach((card) => {
      const text = (card.textContent || "").toLowerCase();
      const cardCity = (card.getAttribute("data-city") || "").toLowerCase();
      const ok = (!q || text.includes(q)) && (!c || cardCity === c);
      card.hidden = !ok;
    });
  };
  search?.addEventListener("input", apply);
  city?.addEventListener("change", apply);
};

const initFooterAccordions = () => {
  const pairs = [
    ["ps-footer-h2", "ps-footer-branches"],
    ["ps-footer-h3", "ps-footer-menu"],
  ];
  pairs.forEach(([headId, panelId]) => {
    const heading = document.querySelector(`[data-node-id="${headId}"]`);
    const panel = document.querySelector(`[data-node-id="${panelId}"]`);
    if (!heading || !panel) return;
    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.setAttribute("aria-expanded", "false");
    panel.classList.add("ps-footer-collapsible");
    const toggle = () => {
      const next = heading.getAttribute("aria-expanded") !== "true";
      heading.setAttribute("aria-expanded", next ? "true" : "false");
      panel.classList.toggle("is-open", next);
    };
    heading.addEventListener("click", toggle);
    heading.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        toggle();
      }
    });
  });
};

const upgradeLazyImages = () => {
  document.querySelectorAll("img[loading='lazy']").forEach((img) => {
    img.loading = "eager";
    img.removeAttribute("loading");
  });
};

const initStickyBuyBar = () => {
  const bar = document.querySelector("[data-od-sticky-buy-bar]");
  const buyBox = bar?.closest("[data-od-buy-box]") || document.querySelector("[data-od-buy-box]");
  const primaryCta = buyBox?.querySelector("[data-od-add-to-cart]");
  if (!bar || !primaryCta) return;
  const sync = () => {
    const rect = primaryCta.getBoundingClientRect();
    const passed = window.scrollY > 120 && rect.bottom < 0;
    bar.classList.toggle("is-visible", passed);
    bar.setAttribute("aria-hidden", passed ? "false" : "true");
  };
  sync();
  window.addEventListener("scroll", sync, { passive: true });
  window.addEventListener("resize", sync, { passive: true });
};

const initShopAutoSort = () => {
  document.querySelectorAll('form[data-od-facets] select[name="sort"]').forEach((sel) => {
    sel.addEventListener("change", () => {
      if (!sel.form) return;
      if (typeof sel.form.requestSubmit === "function") {
        sel.form.requestSubmit();
      } else {
        sel.form.submit();
      }
    });
  });
};

const initShopMobileFilters = () => {
  if (window.innerWidth >= 768) return;
  if (window.location.search.includes("=")) return;
  document.querySelectorAll(".ps-shop-sidebar details[open]").forEach((el) => {
    el.removeAttribute("open");
  });
};

const createArrowSvg = (dir) => {
  const ns = "http://www.w3.org/2000/svg";
  const svg = document.createElementNS(ns, "svg");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "16");
  svg.setAttribute("viewBox", "0 0 24 24");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "2.2");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS(ns, "path");
  path.setAttribute("d", dir === "prev" ? "m15 18-6-6 6-6" : "m9 18 6-6-6-6");
  svg.appendChild(path);
  return svg;
};

const initDeliveryVideoModal = () => {
  document.querySelectorAll("[data-ps-delivery-media]").forEach((root) => {
    const btn = root.querySelector("[data-ps-delivery-open]");
    const dlg = root.querySelector("[data-ps-delivery-dialog]");
    const closeBtn = root.querySelector("[data-ps-delivery-close]");
    if (!btn || !dlg) return;
    const closeModal = () => {
      if (dlg.open) dlg.close();
    };
    btn.addEventListener("click", () => {
      if (typeof dlg.showModal === "function") dlg.showModal();
    });
    closeBtn?.addEventListener("click", closeModal);
    dlg.addEventListener("click", (e) => {
      if (e.target === dlg) closeModal();
    });
  });
};

const attachTrackCarousel = (host, track, mode = "scroll") => {
  if (!host || !track || host.querySelector(":scope > .ps-carousel-arrow")) return;
  host.classList.add("ps-carousel-host");

  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "ps-carousel-arrow ps-carousel-prev";
  prev.setAttribute("aria-label", "Xem mục trước");
  prev.appendChild(createArrowSvg("prev"));

  const next = document.createElement("button");
  next.type = "button";
  next.className = "ps-carousel-arrow ps-carousel-next";
  next.setAttribute("aria-label", "Xem mục tiếp theo");
  next.appendChild(createArrowSvg("next"));

  if (mode === "rotate") {
    prev.addEventListener("click", () => {
      const last = track.lastElementChild;
      if (last) track.insertBefore(last, track.firstElementChild);
    });
    next.addEventListener("click", () => {
      const first = track.firstElementChild;
      if (first) track.appendChild(first);
    });
  } else {
    const getStep = () => Math.max(180, Math.round(track.clientWidth * 0.6));
    prev.addEventListener("click", () => {
      if (track.scrollLeft <= 2) {
        track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
      } else {
        track.scrollBy({ left: -getStep(), behavior: "smooth" });
      }
    });
    next.addEventListener("click", () => {
      if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) {
        track.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        track.scrollBy({ left: getStep(), behavior: "smooth" });
      }
    });
  }

  host.append(prev, next);
};

const initProductGalleryThumbs = () => {
  document.querySelectorAll("[data-od-product-gallery]").forEach((root) => {
    if (root.querySelector(".od-gallery-thumbs, .ps-gallery-thumbs, [data-od-gallery-thumb]")) return;
    const mainImg = root.querySelector("[data-od-gallery-main]");
    const script = root.querySelector("script[data-od-gallery-images]");
    if (!mainImg || !script) return;
    let urls = [];
    try {
      const parsed = JSON.parse(script.textContent || "[]");
      if (Array.isArray(parsed)) urls = parsed.filter((u) => typeof u === "string" && u.trim());
    } catch {
      return;
    }
    if (!urls.length) return;
    const strip = document.createElement("div");
    strip.className = "ps-gallery-thumbs";
    strip.setAttribute("role", "list");
    urls.forEach((url, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ps-gallery-thumb" + (idx === 0 ? " is-active" : "");
      btn.setAttribute("aria-label", `Xem ảnh sản phẩm ${idx + 1}`);
      btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
      const img = document.createElement("img");
      img.src = url;
      img.alt = mainImg.alt || `Ảnh sản phẩm ${idx + 1}`;
      img.loading = "eager";
      btn.appendChild(img);
      btn.addEventListener("click", () => {
        mainImg.src = url;
        strip.querySelectorAll(".ps-gallery-thumb").forEach((el, i) => {
          const active = i === idx;
          el.classList.toggle("is-active", active);
          el.setAttribute("aria-pressed", active ? "true" : "false");
        });
      });
      strip.appendChild(btn);
    });
    root.appendChild(strip);
  });
};

const initDesktopCarousels = () => {
  const svcList = document.querySelector("[data-node-id='home-services-list']");
  const svcGrid = svcList?.querySelector(":scope > .grid");
  if (svcList && svcGrid && svcGrid.children.length >= 6) {
    attachTrackCarousel(svcList, svcGrid, "rotate");
  }

  const newsList = document.querySelector("[data-node-id='home-news-list']");
  const newsGrid = newsList?.querySelector(":scope > .grid");
  if (newsList && newsGrid && newsGrid.children.length > 3) {
    newsGrid.classList.add("ps-news-track");
    attachTrackCarousel(newsList, newsGrid, "scroll");
  }

  const brandsBox = document.querySelector("[data-node-id='home-brands-box']");
  const brandsTrack = brandsBox?.querySelector(".od-block-logo-strip > div");
  if (brandsBox && brandsTrack && brandsTrack.children.length > 5) {
    brandsTrack.classList.add("ps-brands-track");
    attachTrackCarousel(brandsBox, brandsTrack, "rotate");
  }

  ["ps-prod-cross-list", "ps-prod-related"].forEach((id) => {
    const host = document.querySelector(`[data-node-id='${id}']`);
    const track = host?.querySelector(".od-product-list-grid, .od-cols-grid");
    if (host && track && track.children.length > 3) {
      track.classList.add("ps-prod-carousel-track");
      attachTrackCarousel(host, track, "scroll");
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  initHeaderSubmenus();
  initHeaderSearchToggle();
  initHeroShowcases();
  initWaterCalculator();
  initBranchFilter();
  initFooterAccordions();
  initStickyBuyBar();
  initProductGalleryThumbs();
  initShopAutoSort();
  initShopMobileFilters();
  initDeliveryVideoModal();
  initDesktopCarousels();
  upgradeLazyImages();
});
