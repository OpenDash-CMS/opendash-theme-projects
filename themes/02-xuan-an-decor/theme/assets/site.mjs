// Xuân An Decor — Progressive Enhancement Script (Zero external libs, no DOM string writes)

function closeOpenSubmenus(exceptNode = null) {
  document.querySelectorAll("details.od-menu-sub[open]").forEach((detailsEl) => {
    if (exceptNode && detailsEl === exceptNode) return;
    detailsEl.removeAttribute("open");
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  closeOpenSubmenus();
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const target = event.target instanceof Element ? event.target : null;
  if (!target || !target.closest("details.od-menu-sub")) {
    closeOpenSubmenus();
  }
});

document.addEventListener(
  "toggle",
  (event) => {
    const target = event.target;
    if (
      target instanceof HTMLDetailsElement &&
      target.classList.contains("od-menu-sub") &&
      target.open
    ) {
      closeOpenSubmenus(target);
    }
  },
  true,
);

function eagerLoadLightboxImages() {
  document
    .querySelectorAll('img[data-od-lb-img][loading="lazy"]')
    .forEach((img) => {
      img.setAttribute("loading", "eager");
    });
}

function highlightActiveParentNav() {
  const path = window.location.pathname || "/";
  const menu = document.querySelector(".xad-primary-menu");
  if (!menu) return;
  if (
    path.startsWith("/shop") ||
    path.startsWith("/product/") ||
    path.startsWith("/product-category/")
  ) {
    const shopLink = menu.querySelector('details.od-menu-sub > summary > a[href="/shop"]');
    if (shopLink) {
      shopLink.setAttribute("aria-current", "page");
    }
  } else if (
    document.body.classList.contains("xad-single-post") ||
    path.startsWith("/category/")
  ) {
    const blogLink = menu.querySelector('a[href="/tin-tuc"]');
    if (blogLink) {
      blogLink.setAttribute("aria-current", "page");
    }
  }
}

function localizeVietnameseBreadcrumbs() {
  const lang = (document.documentElement.lang || "").toLowerCase();
  if (!lang.startsWith("vi")) return;
  document
    .querySelectorAll(".od-breadcrumbs ol > li:first-child > a")
    .forEach((link) => {
      for (const node of link.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim() === "Home") {
          node.nodeValue = node.nodeValue.replace("Home", "Trang chủ");
        }
      }
    });
  document
    .querySelectorAll('.od-breadcrumbs ol > li > a[href="/tin-tuc"], .od-breadcrumbs ol > li[aria-current="page"]')
    .forEach((el) => {
      for (const node of el.childNodes) {
        if (node.nodeType === Node.TEXT_NODE && node.nodeValue.trim() === "Bài viết") {
          node.nodeValue = node.nodeValue.replace("Bài viết", "Tin tức");
        }
      }
    });
}

function wireShopSortAutoSubmit() {
  document
    .querySelectorAll('.xad-shop-sort-bar form[data-od-facets] select[name="sort"]')
    .forEach((selectEl) => {
      selectEl.addEventListener("change", () => {
        const form = selectEl.form;
        if (!form) return;
        if (typeof form.requestSubmit === "function") {
          form.requestSubmit();
        } else {
          form.submit();
        }
      });
    });
}

function enhanceShopToolbarCount() {
  if (!document.body.classList.contains("xad-archive-product")) return;
  const slotLeft = document.querySelector('[data-node-id="xad-shop-toolbar-l"]');
  const grid = document.querySelector('[data-node-id="xad-shop-grid"]');
  if (!slotLeft || !grid) return;
  if (slotLeft.querySelector(".xad-shop-result-count")) return;
  const count = grid.querySelectorAll(".od-product-card").length;
  if (!count) return;
  const p = document.createElement("p");
  p.className = "xad-shop-result-count";
  p.textContent = `Hiển thị 1 – ${count} sản phẩm trong trang hiện tại`;
  slotLeft.appendChild(p);
}

function enhanceCategoryArchive() {
  const archive = document.querySelector(".od-commerce-taxonomy-archive");
  if (!archive) return;

  const header = archive.querySelector(":scope > header");
  if (header) {
    const nav = header.querySelector("nav:not([data-od-commerce-subnav])");
    const h1 = header.querySelector("h1");
    const catName = h1 ? h1.textContent.trim() : "";
    if (nav && catName && !nav.dataset.xadLocalized) {
      nav.dataset.xadLocalized = "1";
      nav.className = "xad-sub-crumb flex flex-wrap items-center gap-1.5 text-xs mb-2";
      nav.replaceChildren();
      const homeA = document.createElement("a");
      homeA.href = "/";
      homeA.textContent = "Trang chủ";
      const sep1 = document.createElement("span");
      sep1.setAttribute("aria-hidden", "true");
      sep1.textContent = "›";
      const shopA = document.createElement("a");
      shopA.href = "/shop";
      shopA.textContent = "Cửa hàng";
      const sep2 = document.createElement("span");
      sep2.setAttribute("aria-hidden", "true");
      sep2.textContent = "›";
      const curSpan = document.createElement("span");
      curSpan.textContent = catName;
      nav.append(homeA, sep1, shopA, sep2, curSpan);
    }
  }

  const form = archive.querySelector(":scope > form[data-od-facets]");
  if (form && !form.querySelector(".xad-cat-sidebar-nav")) {
    const rawLinks = Array.from(
      document.querySelectorAll('.xad-primary-menu > ul details.od-menu-sub > ul a[href^="/product-category/"]'),
    );
    const seen = new Set();
    const navLinks = rawLinks.filter((el) => {
      const href = el.getAttribute("href") || "";
      if (!href || seen.has(href)) return false;
      seen.add(href);
      return true;
    });
    if (navLinks.length) {
      const box = document.createElement("div");
      box.className = "xad-cat-sidebar-nav";
      const heading = document.createElement("h2");
      heading.className = "font-od-heading font-bold text-lg";
      heading.textContent = "Danh mục sản phẩm";
      const list = document.createElement("div");
      list.className = "od-cat-pills";
      const currentPath = window.location.pathname;
      const allLink = document.createElement("a");
      allLink.href = "/shop";
      allLink.className = "od-cat-pill";
      const allSpan = document.createElement("span");
      allSpan.textContent = "Tất cả sản phẩm";
      allLink.appendChild(allSpan);
      list.appendChild(allLink);

      navLinks.forEach((src) => {
        const href = src.getAttribute("href") || "";
        const pill = document.createElement("a");
        pill.href = href;
        pill.className = "od-cat-pill";
        if (currentPath === href || currentPath.startsWith(`${href}/`)) {
          pill.setAttribute("aria-current", "page");
        }
        const span = document.createElement("span");
        span.textContent = src.textContent.trim();
        pill.appendChild(span);
        list.appendChild(pill);
      });
      box.append(heading, list);
      form.prepend(box);
    }

    const formSort = form.querySelector('select[name="sort"]');
    if (formSort) {
      formSort.addEventListener("change", () => {
        if (typeof form.requestSubmit === "function") form.requestSubmit();
        else form.submit();
      });
    }
  }

  const grid = archive.querySelector(":scope > div.grid");
  if (grid && !archive.querySelector(".xad-cat-main-col")) {
    const mainCol = document.createElement("div");
    mainCol.className = "xad-cat-main-col";
    const toolbar = document.createElement("div");
    toolbar.className = "xad-cat-toolbar";
    const countP = document.createElement("p");
    countP.className = "xad-shop-result-count";
    const cardCount = grid.querySelectorAll(".od-product-card").length;
    countP.textContent = `Hiển thị 1 – ${cardCount} sản phẩm trong danh mục`;

    const sortWrap = document.createElement("div");
    sortWrap.className = "xad-cat-sort-mirror";
    const formSort = form ? form.querySelector('select[name="sort"]') : null;
    if (formSort) {
      const lbl = document.createElement("span");
      lbl.className = "xad-sort-label";
      lbl.textContent = "Sắp xếp:";
      const cloneSel = formSort.cloneNode(true);
      cloneSel.setAttribute("aria-label", "Sắp xếp sản phẩm");
      cloneSel.removeAttribute("id");
      cloneSel.value = formSort.value;
      cloneSel.addEventListener("change", () => {
        formSort.value = cloneSel.value;
        if (typeof form.requestSubmit === "function") form.requestSubmit();
        else form.submit();
      });
      sortWrap.append(lbl, cloneSel);
    }
    toolbar.append(countP, sortWrap);
    mainCol.appendChild(toolbar);

    const activeNav = archive.querySelector(":scope > nav[data-od-active-filters]");
    const pagNav = archive.querySelector(":scope > nav.od-commerce-pagination");
    archive.insertBefore(mainCol, grid);
    if (activeNav) mainCol.appendChild(activeNav);
    mainCol.appendChild(grid);
    if (pagNav) mainCol.appendChild(pagNav);
  }
}

function enhanceFaqSearch() {
  const wrap = document.querySelector(".xad-faq-tabs-wrap");
  if (!wrap) return;
  const panelsBox = wrap.querySelector(".od-tab-panels");
  if (!panelsBox || panelsBox.querySelector(".xad-faq-search-bar")) return;

  const bar = document.createElement("form");
  bar.className = "xad-faq-search-bar";
  bar.setAttribute("role", "search");
  const input = document.createElement("input");
  input.type = "search";
  input.placeholder = "Tìm kiếm câu hỏi (giao hàng, VAT, đổi trả, bao lì xì)...";
  input.setAttribute("aria-label", "Tìm kiếm câu hỏi thường gặp");
  const btn = document.createElement("button");
  btn.type = "submit";
  btn.textContent = "Tìm kiếm";
  const status = document.createElement("p");
  status.className = "xad-faq-search-status";
  status.hidden = true;
  bar.append(input, btn);

  const filterFaq = () => {
    const q = input.value.trim().toLowerCase();
    const panels = Array.from(panelsBox.querySelectorAll('[role="tabpanel"]'));
    if (!q) {
      panels.forEach((p) => {
        p.querySelectorAll(".od-accordion-item").forEach((item) => {
          item.hidden = false;
        });
      });
      status.hidden = true;
      status.textContent = "";
      return;
    }
    let matchedCount = 0;
    let firstPanelWithMatchIdx = -1;
    panels.forEach((panel, idx) => {
      let panelHits = 0;
      panel.querySelectorAll(".od-accordion-item").forEach((item) => {
        const hay = item.textContent.toLowerCase();
        const hit = hay.includes(q);
        item.hidden = !hit;
        if (hit) {
          panelHits += 1;
          matchedCount += 1;
          const detailsEl = item.tagName === "DETAILS" ? item : item.querySelector("details");
          if (detailsEl) detailsEl.open = true;
        }
      });
      if (panelHits > 0 && firstPanelWithMatchIdx === -1) {
        firstPanelWithMatchIdx = idx;
      }
    });
    if (firstPanelWithMatchIdx !== -1) {
      const targetTab = wrap.querySelector(`.od-tablist button[role="tab"][data-od-tab-index="${firstPanelWithMatchIdx}"]`);
      if (targetTab && targetTab.getAttribute("aria-selected") !== "true") {
        targetTab.click();
      }
    }
    status.hidden = false;
    status.textContent = matchedCount
      ? `Tìm thấy ${matchedCount} câu hỏi phù hợp với "${input.value.trim()}".`
      : `Không tìm thấy câu hỏi nào khớp "${input.value.trim()}".`;
  };

  bar.addEventListener("submit", (event) => {
    event.preventDefault();
    filterFaq();
  });
  input.addEventListener("input", filterFaq);

  panelsBox.prepend(status);
  panelsBox.prepend(bar);
}

function enhanceStoresFilter() {
  const sec = document.querySelector(".xad-stores-sec");
  if (!sec) return;
  const row = sec.querySelector('[data-node-id="pg-ch-main-row"]');
  const listCol = sec.querySelector(".xad-stores-list");
  if (!row || !listCol || sec.querySelector(".xad-stores-filter-bar")) return;

  const bar = document.createElement("div");
  bar.className = "xad-stores-filter-bar";

  const qInput = document.createElement("input");
  qInput.type = "search";
  qInput.placeholder = "Tìm cửa hàng theo tên, tuyến đường, quận...";
  qInput.setAttribute("aria-label", "Tìm showroom");

  const citySel = document.createElement("select");
  citySel.setAttribute("aria-label", "Lọc theo tỉnh thành");
  [
    ["", "Tất cả tỉnh/thành"],
    ["hà nội", "Hà Nội"],
    ["tp.hcm", "TP. Hồ Chí Minh"],
  ].forEach(([val, lbl]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = lbl;
    citySel.appendChild(opt);
  });

  const typeSel = document.createElement("select");
  typeSel.setAttribute("aria-label", "Lọc theo loại cơ sở");
  [
    ["", "Tất cả loại hình"],
    ["showroom", "Showroom bán lẻ"],
    ["xưởng", "Xưởng & Kho B2B"],
  ].forEach(([val, lbl]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = lbl;
    typeSel.appendChild(opt);
  });

  bar.append(qInput, citySel, typeSel);
  row.parentElement.insertBefore(bar, row);

  const cards = Array.from(listCol.querySelectorAll(".xad-store-card"));
  const countP = listCol.querySelector(".xad-stores-count p");
  const defaultSummary = countP ? countP.textContent : "";

  const applyFilter = () => {
    const q = qInput.value.trim().toLowerCase();
    const city = citySel.value;
    const typ = typeSel.value;
    let visible = 0;
    cards.forEach((card) => {
      const text = card.textContent.toLowerCase();
      const hit =
        (!q || text.includes(q)) &&
        (!city || text.includes(city)) &&
        (!typ || text.includes(typ));
      card.hidden = !hit;
      if (hit) visible += 1;
    });
    if (countP) {
      countP.textContent =
        !q && !city && !typ && defaultSummary
          ? defaultSummary
          : `Đang hiển thị ${visible} cơ sở phù hợp.`;
    }
  };

  qInput.addEventListener("input", applyFilter);
  citySel.addEventListener("change", applyFilter);
  typeSel.addEventListener("change", applyFilter);
}

function enhancePdpGalleryNav() {
  const gal = document.querySelector(".xad-prod-gallery-col [data-od-product-gallery]");
  if (!gal) return;
  const thumbs = Array.from(gal.querySelectorAll("[data-od-gallery-thumb]"));
  const mainWrap = gal.querySelector("div.relative");
  if (thumbs.length < 2 || !mainWrap || mainWrap.querySelector(".xad-gal-arrow")) return;

  const move = (delta) => {
    let cur = thumbs.findIndex(
      (btn) =>
        btn.classList.contains("od-thumb-active") ||
        btn.getAttribute("aria-current") === "true" ||
        btn.getAttribute("aria-pressed") === "true",
    );
    if (cur < 0) cur = 0;
    const next = (cur + delta + thumbs.length) % thumbs.length;
    thumbs[next].click();
  };

  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "xad-gal-arrow xad-gal-arrow--prev";
  prev.setAttribute("aria-label", "Ảnh trước");
  prev.textContent = "‹";
  prev.addEventListener("click", () => move(-1));

  const next = document.createElement("button");
  next.type = "button";
  next.className = "xad-gal-arrow xad-gal-arrow--next";
  next.setAttribute("aria-label", "Ảnh tiếp theo");
  next.textContent = "›";
  next.addEventListener("click", () => move(1));

  mainWrap.append(prev, next);
}

function initSiteEnhancements() {
  eagerLoadLightboxImages();
  highlightActiveParentNav();
  localizeVietnameseBreadcrumbs();
  wireShopSortAutoSubmit();
  enhanceShopToolbarCount();
  enhanceCategoryArchive();
  enhanceFaqSearch();
  enhanceStoresFilter();
  enhancePdpGalleryNav();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initSiteEnhancements, {
    once: true,
  });
} else {
  initSiteEnhancements();
}
