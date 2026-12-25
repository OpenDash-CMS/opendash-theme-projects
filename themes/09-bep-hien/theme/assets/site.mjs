/* Bếp Hiên — Progressive Enhancement ES Module (0 CDN) */

// 1. Eager image reveal & synchronous decode immediately (prevents below-fold blank tiles)
const eagerRevealHiddenImgs = (root) => {
  if (!root) return;
  for (const img of root.querySelectorAll("img")) {
    img.loading = "eager";
    img.removeAttribute("loading");
    img.decoding = "sync";
    if (typeof img.decode === "function") img.decode().catch(() => {});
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

// 2. Close desktop header submenus cleanly on Escape / outside click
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

// 3. Contact & footer form placeholder hints + active nav highlight + mobile footer accordions
for (const field of document.querySelectorAll("form.builder-contact-form .builder-contact-field")) {
  const label = field.querySelector("label");
  const ctrl = field.querySelector("input, textarea");
  const text = label?.textContent?.trim();
  if (ctrl && text && !ctrl.getAttribute("placeholder")) {
    ctrl.setAttribute("placeholder", text);
  }
}

const curPath = location.pathname.replace(/\/+$/, "") || "/";
for (const a of document.querySelectorAll(".bh-nav a[href]")) {
  const p = (a.getAttribute("href") || "").split("?")[0].replace(/\/+$/, "") || "/";
  if (p === curPath && !a.hasAttribute("aria-current")) {
    a.setAttribute("aria-current", "page");
  }
}

for (const col of document.querySelectorAll("footer.bh-footer .bh-foot-col:not(.bh-foot-nl-col):not(.bh-foot-brand-col)")) {
  const heading = col.querySelector(":scope > .bh-foot-heading");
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

// 4. Interactive Video Preview Dialog (bep-hien/video-stats)
for (const wrap of document.querySelectorAll(".bh-video-stats-wrap")) {
  const openBtn = wrap.querySelector("[data-bh-video-open]");
  const dlg = wrap.querySelector("[data-bh-video-dialog]");
  const closeBtn = dlg?.querySelector("[data-bh-dialog-close]");
  if (!openBtn || !dlg) continue;
  openBtn.addEventListener("click", () => {
    if (typeof dlg.showModal === "function") dlg.showModal();
    else dlg.setAttribute("open", "");
  });
  closeBtn?.addEventListener("click", () => {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  });
  dlg.addEventListener("click", (ev) => {
    if (ev.target === dlg && typeof dlg.close === "function") dlg.close();
  });
}

// 5. Interactive Two-Page Menu Flipbook (bep-hien/menu-flipbook)
for (const book of document.querySelectorAll("[data-bh-flipbook]")) {
  const panels = Array.from(book.querySelectorAll("[data-bh-spread-panel]"));
  const tabs = Array.from(book.querySelectorAll("[data-bh-spread-tab]"));
  const labelEl = book.querySelector("[data-bh-flip-label]");
  const playBtn = book.querySelector("[data-bh-flip-play]");
  if (!panels.length) continue;
  let activeIdx = 0;
  let timerId = null;

  const showSpread = (nextIdx) => {
    activeIdx = (nextIdx + panels.length) % panels.length;
    panels.forEach((p, idx) => {
      if (idx === activeIdx) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
    tabs.forEach((t, idx) => {
      const isAct = idx === activeIdx;
      t.classList.toggle("is-active", isAct);
      t.setAttribute("aria-selected", isAct ? "true" : "false");
    });
    const activeTab = tabs[activeIdx];
    const lbl = activeTab?.getAttribute("data-label") || "";
    if (labelEl && labelEl.firstChild) labelEl.firstChild.nodeValue = lbl;
    eagerRevealHiddenImgs(panels[activeIdx]);
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => showSpread(idx));
  });
  book.querySelectorAll("[data-bh-flip-prev]").forEach((btn) => {
    btn.addEventListener("click", () => showSpread(activeIdx - 1));
  });
  book.querySelectorAll("[data-bh-flip-next]").forEach((btn) => {
    btn.addEventListener("click", () => showSpread(activeIdx + 1));
  });
  playBtn?.addEventListener("click", () => {
    if (timerId) {
      clearInterval(timerId);
      timerId = null;
      playBtn.setAttribute("aria-pressed", "false");
    } else {
      playBtn.setAttribute("aria-pressed", "true");
      timerId = setInterval(() => showSpread(activeIdx + 1), 3200);
    }
  });
}

// 6. Interactive Gallery Albums Lightbox (bep-hien/gallery-albums)
for (const gal of document.querySelectorAll("[data-bh-albums]")) {
  const dlg = gal.querySelector("[data-bh-album-dialog]");
  const dlgTitle = dlg?.querySelector("[data-bh-album-dialog-title]");
  const dlgImg = dlg?.querySelector("[data-bh-album-dialog-img]");
  const closeBtn = dlg?.querySelector("[data-bh-dialog-close]");
  const prevBtn = dlg?.querySelector("[data-bh-album-prev]");
  const nextBtn = dlg?.querySelector("[data-bh-album-next]");
  const cards = Array.from(gal.querySelectorAll(".bh-album-card"));
  if (!dlg || !dlgImg || !cards.length) continue;
  let currentPhotos = [];
  let photoIdx = 0;

  const renderSlide = () => {
    if (!currentPhotos.length) return;
    photoIdx = (photoIdx + currentPhotos.length) % currentPhotos.length;
    dlgImg.src = currentPhotos[photoIdx].src;
    dlgImg.alt = currentPhotos[photoIdx].alt;
  };

  gal.querySelectorAll("[data-bh-album-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const card = btn.closest(".bh-album-card");
      if (!card) return;
      const titleText = card.querySelector(".bh-album-title")?.textContent?.trim() || "";
      if (dlgTitle && dlgTitle.firstChild) dlgTitle.firstChild.nodeValue = titleText;
      currentPhotos = Array.from(card.querySelectorAll("img")).map((im) => ({
        src: im.currentSrc || im.src,
        alt: im.alt || titleText,
      }));
      photoIdx = 0;
      renderSlide();
      if (typeof dlg.showModal === "function") dlg.showModal();
      else dlg.setAttribute("open", "");
    });
  });

  prevBtn?.addEventListener("click", () => { photoIdx -= 1; renderSlide(); });
  nextBtn?.addEventListener("click", () => { photoIdx += 1; renderSlide(); });
  closeBtn?.addEventListener("click", () => {
    if (typeof dlg.close === "function") dlg.close();
    else dlg.removeAttribute("open");
  });
  dlg.addEventListener("click", (ev) => {
    if (ev.target === dlg && typeof dlg.close === "function") dlg.close();
  });
}

// 7. Interactive Branch Filter (bep-hien/branch-directory)
for (const dir of document.querySelectorAll("[data-bh-branches]")) {
  const citySel = dir.querySelector("[data-bh-branch-city]");
  const qInput = dir.querySelector("[data-bh-branch-q]");
  const cards = Array.from(dir.querySelectorAll("[data-bh-branch-card]"));
  const filterBranches = () => {
    const cityVal = (citySel?.value || "all").toLowerCase();
    const qVal = (qInput?.value || "").trim().toLowerCase();
    for (const c of cards) {
      const cCity = (c.getAttribute("data-city") || "").toLowerCase();
      const cText = c.getAttribute("data-search") || "";
      const show = (cityVal === "all" || cCity === cityVal) && (!qVal || cText.includes(qVal));
      if (show) c.removeAttribute("hidden");
      else c.setAttribute("hidden", "");
    }
  };
  citySel?.addEventListener("change", filterBranches);
  qInput?.addEventListener("input", filterBranches);
}

// 7.5. Blog 6-per-page client pager (pairs with core/archive-loop)
for (const pager of document.querySelectorAll("[data-bh-client-pager]")) {
  const mainCol = pager.closest(".bh-archive-main-col");
  const loop = mainCol?.querySelector(".od-archive-loop");
  if (!loop) continue;
  const items = Array.from(loop.children).filter((el) => el.matches("article, li, .od-loop-item"));
  const perPage = Math.max(1, parseInt(pager.getAttribute("data-per-page") || "6", 10));
  if (items.length <= perPage) {
    pager.setAttribute("hidden", "");
    continue;
  }
  const pageBtns = Array.from(pager.querySelectorAll("[data-bh-page]"));
  const nextBtn = pager.querySelector("[data-bh-page-next]");
  const totalPages = Math.ceil(items.length / perPage);
  let curPage = 1;
  const applyPage = (p) => {
    curPage = Math.max(1, Math.min(totalPages, p));
    const start = (curPage - 1) * perPage;
    const end = start + perPage;
    items.forEach((it, idx) => {
      if (idx >= start && idx < end) it.removeAttribute("hidden");
      else it.setAttribute("hidden", "");
    });
    pageBtns.forEach((b) => {
      const bp = parseInt(b.getAttribute("data-bh-page") || "1", 10);
      const act = bp === curPage;
      b.classList.toggle("is-current", act);
      b.setAttribute("aria-pressed", act ? "true" : "false");
    });
  };
  applyPage(1);
  pageBtns.forEach((b) => {
    b.addEventListener("click", () => applyPage(parseInt(b.getAttribute("data-bh-page") || "1", 10)));
  });
  nextBtn?.addEventListener("click", () => applyPage(curPage < totalPages ? curPage + 1 : 1));
}

// 8. Localize Core English breadcrumb/facet labels & format ISO dates dd/mm/yyyy
const viLabelMap = {
  home: "Trang chủ",
  dish: "Món ăn",
  dishes: "Món ăn",
};
if (document.documentElement.dataset.themeLocale === "vi") {
  for (const link of document.querySelectorAll('.bh-crumb a[href="/"]')) {
    const key = (link.textContent || "").trim().toLowerCase();
    if (viLabelMap[key] && link.firstChild && link.firstChild.nodeType === 3) {
      link.firstChild.nodeValue = viLabelMap[key];
    }
  }
  for (const el of document.querySelectorAll(".od-search-result-type")) {
    const key = (el.textContent || "").trim().toLowerCase();
    if (viLabelMap[key] && el.firstChild && el.firstChild.nodeType === 3) {
      el.firstChild.nodeValue = viLabelMap[key];
    }
  }
}

for (const el of document.querySelectorAll("time")) {
  const raw = (el.textContent || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) continue;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) continue;
  el.setAttribute("datetime", raw);
  const formatted = new Intl.DateTimeFormat("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(dt);
  if (el.firstChild && el.firstChild.nodeType === 3) {
    el.firstChild.nodeValue = formatted;
  }
}

// 9. Dish detail portion stepper (links honestly to /dat-ban with selected portion count)
for (const stepper of document.querySelectorAll("[data-bh-qty-stepper]")) {
  const input = stepper.querySelector("[data-bh-qty-input]");
  const dec = stepper.querySelector("[data-bh-qty-dec]");
  const inc = stepper.querySelector("[data-bh-qty-inc]");
  const slug = stepper.getAttribute("data-dish-slug") || "";
  const card = stepper.closest(".bh-dish-info-card");
  const links = card ? Array.from(card.querySelectorAll("a.bh-dish-book-link")) : [];
  if (!input) continue;

  const updateQty = (next) => {
    const val = Math.max(1, Math.min(20, next));
    input.value = String(val);
    for (const a of links) {
      a.setAttribute("href", `/dat-ban?mon=${encodeURIComponent(slug)}&so_phan=${val}`);
    }
  };

  dec?.addEventListener("click", () => updateQty((parseInt(input.value, 10) || 1) - 1));
  inc?.addEventListener("click", () => updateQty((parseInt(input.value, 10) || 1) + 1));
}
