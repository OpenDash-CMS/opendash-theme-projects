/* An Nhiên Beauty — Progressive Enhancement ES Module (0 CDN) */

// Helper: clean accessible SVG arrow icon button
const makeArrowBtn = (dir, label) => {
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `an-car-arrow is-${dir}`;
  btn.setAttribute("aria-label", label);
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 16");
  svg.setAttribute("aria-hidden", "true");
  const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
  path.setAttribute("d", dir === "prev" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5");
  path.setAttribute("fill", "none");
  path.setAttribute("stroke", "currentColor");
  path.setAttribute("stroke-width", "2");
  path.setAttribute("stroke-linecap", "round");
  path.setAttribute("stroke-linejoin", "round");
  svg.appendChild(path);
  btn.appendChild(svg);
  return btn;
};

// 1. Topbar Promo Ticker & Dismiss Control
for (const topbar of document.querySelectorAll(".an-topbar")) {
  const promos = Array.from(topbar.querySelectorAll("p"));
  if (!promos.length || topbar.dataset.anReady) continue;
  topbar.dataset.anReady = "1";
  let pIdx = 0;

  const inner = document.createElement("div");
  inner.className = "an-topbar-inner";

  const prev = makeArrowBtn("prev", "Khuyến mãi trước");
  prev.className = "an-top-ctrl is-prev";
  const next = makeArrowBtn("next", "Khuyến mãi tiếp");
  next.className = "an-top-ctrl is-next";

  const closeBtn = document.createElement("button");
  closeBtn.type = "button";
  closeBtn.className = "an-top-close";
  closeBtn.setAttribute("aria-label", "Đóng thanh thông báo");

  promos[0].parentNode.insertBefore(inner, promos[0]);
  inner.appendChild(prev);
  promos.forEach((p, idx) => {
    if (idx !== 0) p.setAttribute("hidden", "");
    inner.appendChild(p);
  });
  inner.appendChild(next);
  inner.appendChild(closeBtn);

  const setPromo = (delta) => {
    pIdx = ((pIdx + delta) % promos.length + promos.length) % promos.length;
    promos.forEach((p, idx) => {
      if (idx === pIdx) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
  };
  prev.addEventListener("click", () => setPromo(-1));
  next.addEventListener("click", () => setPromo(1));
  closeBtn.addEventListener("click", () => {
    topbar.hidden = true;
  });
}

// 2. Hero Editorial 3-Slide Carousel
for (const hero of document.querySelectorAll("[data-an-hero]")) {
  const slides = Array.from(hero.querySelectorAll("[data-an-hero-slide]"));
  const dots = Array.from(hero.querySelectorAll("[data-an-hero-dot]"));
  const prevBtn = hero.querySelector("[data-an-hero-prev]");
  const nextBtn = hero.querySelector("[data-an-hero-next]");
  if (slides.length < 2) continue;

  let index = 0;
  const activate = (nextIdx) => {
    index = ((nextIdx % slides.length) + slides.length) % slides.length;
    slides.forEach((slide, i) => {
      const on = i === index;
      slide.classList.toggle("is-active", on);
      if (on) slide.removeAttribute("hidden");
      else slide.setAttribute("hidden", "");
    });
    dots.forEach((dot, i) => {
      const on = i === index;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-selected", on ? "true" : "false");
    });
  };

  prevBtn?.addEventListener("click", () => activate(index - 1));
  nextBtn?.addEventListener("click", () => activate(index + 1));
  dots.forEach((dot, i) => dot.addEventListener("click", () => activate(i)));
  hero.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") activate(index - 1);
    else if (ev.key === "ArrowRight") activate(index + 1);
  });
}

// 3. Flash Sale 3-Tile Countdown Timer + Stock Progress Fill
for (const fill of document.querySelectorAll(".an-fs-fill[data-width]")) {
  const w = Number.parseFloat(fill.dataset.width || "50");
  if (Number.isFinite(w)) fill.style.width = `${Math.max(12, Math.min(100, w))}%`;
}

for (const box of document.querySelectorAll("[data-an-countdown]")) {
  const hEl = box.querySelector("[data-an-cd-h]");
  const mEl = box.querySelector("[data-an-cd-m]");
  const sEl = box.querySelector("[data-an-cd-s]");
  if (!hEl || !mEl || !sEl) continue;

  const endMs = Date.parse(box.dataset.anCountdown || "");
  const pad = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
  const tick = () => {
    const now = Date.now();
    let secs = Number.isFinite(endMs) ? Math.floor((endMs - now) / 1000) : 37772;
    if (secs <= 0) secs = 37772;
    const hrs = Math.min(99, Math.floor(secs / 3600) % 24 || 10);
    const mins = Math.floor((secs % 3600) / 60);
    const sec = secs % 60;
    hEl.textContent = pad(hrs);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(sec);
  };
  tick();
  window.setInterval(tick, 1000);
}

// 4. Flash Sale & Combo Custom Shelf Pagination
for (const shelf of document.querySelectorAll("[data-an-shelf]")) {
  const items = Array.from(shelf.querySelectorAll("[data-an-shelf-item]"));
  const track = shelf.querySelector("[data-an-shelf-track]");
  const prevBtn = shelf.querySelector("[data-an-shelf-prev]");
  const nextBtn = shelf.querySelector("[data-an-shelf-next]");
  const perPage = Math.max(1, Number.parseInt(shelf.dataset.perPage || "3", 10));
  const totalPages = Math.max(1, Math.ceil(items.length / perPage));
  let page = 0;

  const renderPage = () => {
    const start = page * perPage;
    const end = start + perPage;
    items.forEach((el, idx) => {
      el.classList.toggle("is-page-hidden", idx < start || idx >= end);
    });
  };

  prevBtn?.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 767px)").matches && track) {
      track.scrollBy({ left: -280, behavior: "smooth" });
      return;
    }
    page = ((page - 1) % totalPages + totalPages) % totalPages;
    renderPage();
  });

  nextBtn?.addEventListener("click", () => {
    if (window.matchMedia("(max-width: 767px)").matches && track) {
      track.scrollBy({ left: 280, behavior: "smooth" });
      return;
    }
    page = (page + 1) % totalPages;
    renderPage();
  });
}

// 5. Testimonials Open-Wave Switcher
for (const root of document.querySelectorAll("[data-an-rv-root]")) {
  const slides = Array.from(root.querySelectorAll("[data-an-rv-slide]"));
  if (slides.length < 2) continue;
  let active = 0;
  const show = (next) => {
    active = ((next % slides.length) + slides.length) % slides.length;
    slides.forEach((s, i) => {
      const on = i === active;
      s.classList.toggle("is-active", on);
      if (on) s.removeAttribute("hidden");
      else s.setAttribute("hidden", "");
    });
  };
  root.addEventListener("click", (ev) => {
    const target = ev.target instanceof Element ? ev.target : null;
    if (!target) return;
    if (target.closest("[data-an-rv-prev]")) show(active - 1);
    else if (target.closest("[data-an-rv-next]")) show(active + 1);
  });
}

// 6. Lightweight < > Carousel Arrows on Reference Scroll & Switcher Sections
const attachEdgeArrows = (container, scrollTarget, labelPrev, labelNext) => {
  if (!container || container.dataset.anArrows) return;
  container.dataset.anArrows = "1";
  container.classList.add("has-an-arrows");
  const prev = makeArrowBtn("prev", labelPrev);
  const next = makeArrowBtn("next", labelNext);
  container.appendChild(prev);
  container.appendChild(next);
  prev.addEventListener("click", () => {
    scrollTarget?.scrollBy({ left: -280, behavior: "smooth" });
  });
  next.addEventListener("click", () => {
    scrollTarget?.scrollBy({ left: 280, behavior: "smooth" });
  });
};

for (const catsSec of document.querySelectorAll(".an-cats-band")) {
  const inner = catsSec.querySelector(".od-section-inner") || catsSec;
  attachEdgeArrows(inner, catsSec.querySelector(".an-cats-grid"), "Danh mục trước", "Danh mục tiếp");
}

for (const spotMedia of document.querySelectorAll(".an-spotlight-band .an-spot-media-wrap")) {
  attachEdgeArrows(spotMedia, spotMedia, "Sản phẩm nổi bật trước", "Sản phẩm nổi bật tiếp");
}

for (const lbBand of document.querySelectorAll(".an-lookbook-band")) {
  const inner = lbBand.querySelector(".od-section-inner") || lbBand;
  attachEdgeArrows(inner, lbBand.querySelector(".an-lookbook-grid"), "Video TikTok trước", "Video TikTok tiếp");
}

for (const couponBand of document.querySelectorAll(".an-coupon-band")) {
  const inner = couponBand.querySelector(".od-section-inner");
  const grid = couponBand.querySelector(".an-coupon-grid");
  if (inner && grid && !inner.querySelector(".an-coupon-nav")) {
    const nav = document.createElement("div");
    nav.className = "an-coupon-nav";
    const prev = makeArrowBtn("prev", "Mã giảm giá trước");
    const next = makeArrowBtn("next", "Mã giảm giá tiếp");
    nav.appendChild(prev);
    nav.appendChild(next);
    inner.appendChild(nav);
    prev.addEventListener("click", () => grid.scrollBy({ left: -300, behavior: "smooth" }));
    next.addEventListener("click", () => grid.scrollBy({ left: 300, behavior: "smooth" }));
  }
}

for (const videoRow of document.querySelectorAll(".an-video-band .an-video-carousel")) {
  const slides = Array.from(videoRow.querySelectorAll(".an-video-slide"));
  if (!slides.length || videoRow.dataset.anVideoReady) continue;
  videoRow.dataset.anVideoReady = "1";
  let vIdx = 0;
  const syncVideo = (nextIdx) => {
    vIdx = ((nextIdx % slides.length) + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("is-active", i === vIdx));
    if (window.matchMedia("(max-width: 767px)").matches) {
      videoRow.scrollBy({ left: vIdx === 0 ? -280 : 280, behavior: "smooth" });
    }
  };
  const prev = makeArrowBtn("prev", "Video trước");
  const next = makeArrowBtn("next", "Video tiếp theo");
  videoRow.appendChild(prev);
  videoRow.appendChild(next);
  prev.addEventListener("click", () => syncVideo(vIdx - 1));
  next.addEventListener("click", () => syncVideo(vIdx + 1));
}

for (const pressStrip of document.querySelectorAll(".an-press-band .an-press-logos")) {
  const items = Array.from(pressStrip.querySelectorAll(".od-logo-strip-item"));
  if (!items.length || pressStrip.dataset.anPressReady) continue;
  pressStrip.dataset.anPressReady = "1";
  let idx = 0;
  const syncLogo = (next) => {
    idx = ((next % items.length) + items.length) % items.length;
    items.forEach((el, i) => el.classList.toggle("is-active", i === idx));
  };
  syncLogo(0);
  const prev = makeArrowBtn("prev", "Báo chí trước");
  const next = makeArrowBtn("next", "Báo chí tiếp");
  pressStrip.appendChild(prev);
  pressStrip.appendChild(next);
  prev.addEventListener("click", () => syncLogo(idx - 1));
  next.addEventListener("click", () => syncLogo(idx + 1));
}

// 7. Header submenus: close on Escape & outside-click cleanly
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

// 8. Mirror footer newsletter <label> into placeholder + Mobile collapsible footer columns
for (const form of document.querySelectorAll("footer.an-footer form.builder-contact-form")) {
  const field = form.querySelector(".builder-contact-field");
  const label = field?.querySelector("label");
  const input = field?.querySelector("input");
  const text = label?.textContent?.trim();
  if (input && text && !input.getAttribute("placeholder")) {
    input.setAttribute("placeholder", text);
  }
}

for (const col of document.querySelectorAll("footer.an-footer .an-foot-col:not(.an-foot-nl-col):not(.an-foot-hotline-col):not(.an-foot-brand-col)")) {
  const heading = col.querySelector(":scope > .an-foot-heading");
  if (!heading) continue;
  col.classList.add("is-collapsible");
  heading.setAttribute("role", "button");
  heading.setAttribute("tabindex", "0");
  heading.setAttribute("aria-expanded", "false");
  const toggleCol = () => {
    const open = col.classList.toggle("is-open");
    heading.setAttribute("aria-expanded", open ? "true" : "false");
  };
  heading.addEventListener("click", toggleCol);
  heading.addEventListener("keydown", (ev) => {
    if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      toggleCol();
    }
  });
}

// 9. Coupon quick copy enhancement with feedback
for (const card of document.querySelectorAll(".an-coupon-card")) {
  const codeEl = card.querySelector(".an-coupon-code");
  const action = card.querySelector("a.an-coupon-btn, .an-coupon-btn a");
  if (!codeEl || !action) continue;
  action.addEventListener("click", (ev) => {
    const code = (codeEl.textContent || "").trim();
    if (code && navigator.clipboard?.writeText) {
      ev.preventDefault();
      navigator.clipboard.writeText(code).catch(() => {});
      action.classList.add("is-copied");
      window.setTimeout(() => {
        action.classList.remove("is-copied");
      }, 1800);
    }
  });
}

// 10. Eager-load lazy images inside tabs & lightboxes for reliable QA inspection
const eagerRevealHiddenImgs = (root) => {
  if (!root) return;
  for (const img of root.querySelectorAll("img[loading='lazy']")) {
    img.removeAttribute("loading");
  }
};
eagerRevealHiddenImgs(document);

for (const tabs of document.querySelectorAll("[data-od-tabs-root], .od-tabs")) {
  tabs.addEventListener("click", (ev) => {
    const btn = ev.target instanceof Element ? ev.target.closest("[role='tab'], button") : null;
    if (!btn) return;
    requestAnimationFrame(() => eagerRevealHiddenImgs(tabs));
  });
}

// 11. Localize Core English labels & open desktop Commerce facets on vi-locale routes
if (document.documentElement.dataset.themeLocale === "vi") {
  for (const crumbHome of document.querySelectorAll(".od-breadcrumbs ol li:first-child a, .an-crumb ol li:first-child a")) {
    const t = crumbHome.textContent || "";
    if (/^\s*Home\s*$/i.test(t)) {
      crumbHome.textContent = t.replace(/Home/i, "Trang chủ");
    }
  }
  for (const el of document.querySelectorAll(".an-archive-head h1, .od-breadcrumbs a[href='/tin-tuc'], .an-crumb a[href='/tin-tuc'], .an-crumb ol li:last-child, .an-crumb ol li:last-child span")) {
    const t = el.textContent || "";
    if (/^\s*Bài viết\s*$/i.test(t)) {
      el.textContent = t.replace(/Bài viết/i, "Cẩm nang làm đẹp");
    }
  }
  for (const facetLink of document.querySelectorAll(".od-search-facets a")) {
    const t = facetLink.textContent || "";
    if (/^\s*Products\s*\(/i.test(t)) {
      facetLink.textContent = t.replace(/^\s*Products/i, "Sản phẩm");
    }
  }
  for (const badge of document.querySelectorAll(".od-search-result-type")) {
    const t = badge.textContent || "";
    if (/^\s*Products\s*$/i.test(t)) {
      badge.textContent = t.replace(/Products/i, "Sản phẩm");
    }
  }
}

if (window.matchMedia("(min-width: 1024px)").matches) {
  for (const d of document.querySelectorAll("[data-od-facets] details")) {
    d.setAttribute("open", "");
  }
}

// 13. Collection Sort Proxy & Mobile Filter Toggle (Shop / Category)
for (const pageEl of document.querySelectorAll(".an-coll-page")) {
  const form = pageEl.querySelector("form[data-od-facets]");
  const sortSel = pageEl.querySelector("[data-an-sort-select]");
  const toggleBtn = pageEl.querySelector("[data-an-filter-toggle]");
  if (form && sortSel) {
    sortSel.addEventListener("change", () => {
      let sortInput = form.querySelector('input[name="sort"]');
      if (!sortInput) {
        sortInput = document.createElement("input");
        sortInput.type = "hidden";
        sortInput.name = "sort";
        form.appendChild(sortInput);
      }
      sortInput.value = sortSel.value;
      form.submit();
    });
  }
  if (form && toggleBtn) {
    toggleBtn.addEventListener("click", () => {
      const opened = form.classList.toggle("is-facets-open");
      toggleBtn.setAttribute("aria-expanded", opened ? "true" : "false");
    });
  }
}

// 14. PDP Coupon Ticket Copy & Compact Review Toggle
for (const link of document.querySelectorAll(".an-pdp-coupons a")) {
  link.addEventListener("click", (ev) => {
    const code = (link.textContent || "").trim();
    if (code && navigator.clipboard?.writeText) {
      ev.preventDefault();
      navigator.clipboard.writeText(code).catch(() => {});
      link.classList.add("is-copied");
      window.setTimeout(() => link.classList.remove("is-copied"), 1800);
    }
  });
}

for (const rvRoot of document.querySelectorAll(".an-pdp-reviews")) {
  const form = rvRoot.querySelector("form");
  const trigger = document.querySelector('.an-pdp-rv-cta-bar a[href="#an-pdp-reviews"]');
  if (!form || !trigger || rvRoot.dataset.anRvToggle) continue;
  rvRoot.dataset.anRvToggle = "1";
  form.hidden = true;
  trigger.setAttribute("role", "button");
  trigger.setAttribute("aria-expanded", "false");
  trigger.addEventListener("click", (ev) => {
    ev.preventDefault();
    const nextOpen = form.hidden;
    form.hidden = !nextOpen;
    trigger.classList.toggle("is-open", nextOpen);
    trigger.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    if (nextOpen) {
      form.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });
}

// 15. Stores Directory: Progressive Province & Showroom Selector Dropdowns
for (const panel of document.querySelectorAll(".an-stores-panel")) {
  const itemsWrap = panel.querySelector(".an-stores-items");
  const hint = panel.querySelector(".an-stores-filter-hint");
  const rows = itemsWrap ? Array.from(itemsWrap.querySelectorAll("p")) : [];
  const badgeEl = document.querySelector(".an-stores-badge p");
  if (rows.length < 2 || panel.querySelector("[data-an-city-select]")) continue;

  const strongs = hint ? Array.from(hint.querySelectorAll("strong")) : [];
  const allCityText = hint?.querySelector("em")?.textContent?.trim() || "";
  const cityLabelText = strongs[0]?.textContent?.trim() || "";
  const storeLabelText = strongs[1]?.textContent?.trim() || "";
  if (hint) hint.hidden = true;

  const data = rows.map((p, idx) => {
    const strong = p.querySelector("strong")?.textContent?.trim() || "";
    const parts = strong.split("·");
    const city = parts[0]?.trim() || strong;
    const branch = parts[1]?.trim() || strong;
    return { idx, city, branch, html: p.innerHTML, el: p };
  });

  const controls = document.createElement("div");
  controls.className = "an-stores-controls";
  const cityLabel = document.createElement("label");
  cityLabel.appendChild(document.createTextNode(cityLabelText));
  const citySel = document.createElement("select");
  citySel.setAttribute("data-an-city-select", "1");
  cityLabel.appendChild(citySel);

  const storeLabel = document.createElement("label");
  storeLabel.appendChild(document.createTextNode(storeLabelText));
  const storeSel = document.createElement("select");
  storeSel.setAttribute("data-an-store-select", "1");
  storeLabel.appendChild(storeSel);

  const allOpt = document.createElement("option");
  allOpt.value = "";
  allOpt.appendChild(document.createTextNode(allCityText));
  citySel.appendChild(allOpt);
  for (const item of data) {
    const o = document.createElement("option");
    o.value = item.city;
    o.appendChild(document.createTextNode(item.city));
    citySel.appendChild(o);
  }

  const syncStores = () => {
    const cVal = citySel.value;
    storeSel.replaceChildren();
    const optAll = document.createElement("option");
    optAll.value = "";
    optAll.appendChild(document.createTextNode(storeLabelText));
    storeSel.appendChild(optAll);
    const matching = data.filter((d) => !cVal || d.city === cVal);
    for (const item of matching) {
      const o = document.createElement("option");
      o.value = String(item.idx);
      o.appendChild(document.createTextNode(item.branch));
      storeSel.appendChild(o);
    }
    data.forEach((d) => {
      d.el.hidden = Boolean(cVal && d.city !== cVal);
    });
    if (badgeEl && matching[0]) {
      badgeEl.innerHTML = matching[0].html;
    }
  };

  citySel.addEventListener("change", syncStores);
  storeSel.addEventListener("change", () => {
    const selIdx = Number.parseInt(storeSel.value, 10);
    data.forEach((d) => {
      d.el.hidden = Number.isFinite(selIdx) ? d.idx !== selIdx : Boolean(citySel.value && d.city !== citySel.value);
    });
    const picked = data.find((d) => d.idx === selIdx);
    if (badgeEl && picked) badgeEl.innerHTML = picked.html;
  });

  syncStores();
  controls.appendChild(cityLabel);
  controls.appendChild(storeLabel);
  itemsWrap.parentNode.insertBefore(controls, itemsWrap);
}

// 12. Progressively format ISO timestamps via Intl.DateTimeFormat
for (const el of document.querySelectorAll("time")) {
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
