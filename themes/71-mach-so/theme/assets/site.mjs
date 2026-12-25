// Mạch Số — Progressive UI enhancement (no third-party libraries)
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

// Eager-load lightbox or mobile carousel lazy images so horizontal scroll cards render cleanly
document.querySelectorAll("img[data-od-lb-img][loading='lazy']").forEach((img) => {
  img.removeAttribute("loading");
});

if (window.matchMedia("(max-width: 1023px)").matches) {
  document.querySelectorAll(".od-product-list img[loading='lazy'], .ms-blog-grid img[loading='lazy'], .od-product-categories img[loading='lazy'], .ms-product-related-sec img[loading='lazy']").forEach((img) => {
    img.loading = "eager";
  });
}

// Desktop Tier 4 orange nav horizontal scroll arrows (< >)
(() => {
  const nav = document.querySelector(".ms-primary-nav");
  if (!nav) return;
  const list = nav.querySelector(":scope > ul");
  if (!list || nav.querySelector(".ms-nav-arrows")) return;

  const controls = document.createElement("div");
  controls.className = "ms-nav-arrows";

  const makeBtn = (dir, label, symbol) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `ms-nav-arrow is-${dir}`;
    btn.setAttribute("aria-label", label);
    btn.textContent = symbol;
    btn.addEventListener("click", () => {
      list.scrollBy({ left: dir === "prev" ? -240 : 240, behavior: "smooth" });
    });
    return btn;
  };

  controls.appendChild(makeBtn("prev", "Cuộn danh mục sang trái", "‹"));
  controls.appendChild(makeBtn("next", "Cuộn danh mục sang phải", "›"));
  nav.appendChild(controls);
})();

// Format "Ưu đãi dành cho bạn" tab buttons into 2 crisp lines (title + subtle subtitle)
document.querySelectorAll(".ms-navy-tabs [role='tab']").forEach((tab) => {
  if (tab.querySelector(".ms-tab-main")) return;
  const raw = (tab.textContent || "").trim();
  const parts = raw.split(/\s*·\s*/);
  if (parts.length < 2) return;
  tab.textContent = "";
  const main = document.createElement("span");
  main.className = "ms-tab-main";
  main.textContent = parts[0];
  const sub = document.createElement("span");
  sub.className = "ms-tab-sub";
  sub.textContent = parts.slice(1).join(" · ");
  tab.appendChild(main);
  tab.appendChild(sub);
});

// Product card polish: tighten "₫" spacing, add real DOM-derived savings badge & accessible labels
(() => {
  const formatVnd = (n) => n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const parseVnd = (txt) => {
    const digits = (txt || "").replace(/[^\d]/g, "");
    return digits ? parseInt(digits, 10) : 0;
  };
  const tightenCurrency = (el) => {
    if (!el) return;
    el.childNodes.forEach((node) => {
      if (node.nodeType === Node.TEXT_NODE && /\d\s+₫/.test(node.nodeValue || "")) {
        node.nodeValue = node.nodeValue.replace(/(\d)\s+₫/g, "$1₫");
      } else if (node.nodeType === Node.ELEMENT_NODE && node.tagName === "DEL") {
        tightenCurrency(node);
      }
    });
  };

  document.querySelectorAll(".od-product-card").forEach((card) => {
    const priceRow = card.querySelector(":scope > div:last-child > div:last-child > div:first-child");
    tightenCurrency(priceRow);

    if (card.closest(".ms-compact-product-col")) return;

    const saleBadge = card.querySelector(".od-badge-sale, .od-badge-flash");
    if (saleBadge) {
      const m = (saleBadge.textContent || "").trim().match(/^-\s*(\d+)\s*%$/);
      if (m) saleBadge.textContent = `Giảm ${m[1]}%`;
    }

    if (priceRow && /\d+₫\s*[-–]\s*\d/.test((priceRow.textContent || "").trim())) {
      priceRow.classList.add("is-price-range");
    }

    const titleLink = card.querySelector("h3 a");
    const titleTxt = titleLink ? titleLink.textContent.trim() : "";

    const quickBtn = card.querySelector("[data-od-quick-add]");
    if (quickBtn && !quickBtn.getAttribute("aria-label")) {
      const ariaTxt = titleTxt ? `Thêm ${titleTxt} vào giỏ hàng` : "Thêm nhanh vào giỏ hàng";
      quickBtn.setAttribute("aria-label", ariaTxt);
      quickBtn.setAttribute("title", ariaTxt);
    }

    const cmpBtn = card.querySelector("[data-od-compare-toggle]");
    if (cmpBtn && !cmpBtn.querySelector(".ms-cmp-txt")) {
      const txt = document.createElement("span");
      txt.className = "ms-cmp-txt";
      txt.textContent = "So sánh";
      cmpBtn.appendChild(txt);
      if (!cmpBtn.getAttribute("title")) {
        cmpBtn.setAttribute("title", titleTxt ? `So sánh ${titleTxt}` : "So sánh sản phẩm");
      }
    }

    const imgBox = card.querySelector(":scope > div:first-child");
    const imgTarget = imgBox ? (imgBox.querySelector(":scope > a") || imgBox) : null;
    const delEl = priceRow ? priceRow.querySelector("del") : null;
    if (!imgTarget || !priceRow || !delEl || imgTarget.querySelector(".ms-savings-badge")) return;
    const cmpVal = parseVnd(delEl.textContent);
    let saleTxt = "";
    for (const node of priceRow.childNodes) {
      if (node.nodeType === Node.TEXT_NODE) {
        saleTxt += node.nodeValue || "";
      }
    }
    const saleVal = parseVnd(saleTxt);
    if (cmpVal > saleVal && saleVal > 0) {
      const diff = cmpVal - saleVal;
      const badge = document.createElement("span");
      badge.className = "ms-savings-badge";
      badge.setAttribute("aria-hidden", "true");
      const lbl = document.createElement("span");
      lbl.className = "ms-sb-lbl";
      lbl.textContent = "Tiết kiệm";
      const val = document.createElement("span");
      val.className = "ms-sb-val";
      val.textContent = `${formatVnd(diff)}₫`;
      badge.appendChild(lbl);
      badge.appendChild(val);
      imgTarget.appendChild(badge);
    }
  });
})();

// Sync mobile bottom nav & desktop topbar compare counts with real Commerce localStorage (`od_compare_v1`)
(() => {
  const navBtn = document.querySelector("[data-ms-compare-nav]");
  const countEl = document.querySelector("[data-ms-compare-count]");
  const topCmpLink = document.querySelector("a.ms-topbar-compare, .ms-topbar-compare a");
  if (!navBtn && !countEl && !topCmpLink) return;

  const readCompareCount = () => {
    try {
      const raw = localStorage.getItem("od_compare_v1");
      if (!raw) return 0;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.length : 0;
    } catch {
      return 0;
    }
  };

  const syncCompare = () => {
    const n = readCompareCount();
    if (countEl) {
      countEl.textContent = String(n);
      countEl.hidden = false;
    }
    if (topCmpLink) {
      topCmpLink.textContent = `So sánh sản phẩm (${n})`;
    }
  };

  syncCompare();
  document.addEventListener("click", (ev) => {
    if (ev.target.closest("[data-od-compare-toggle], [data-od-compare-clear], [data-od-compare-remove]")) {
      setTimeout(syncCompare, 30);
    }
  });
  window.addEventListener("storage", syncCompare);

  const openCompareIfReady = (ev) => {
    const openTrayBtn = document.querySelector("[data-od-compare-open]");
    if (openTrayBtn && readCompareCount() > 0) {
      ev.preventDefault();
      openTrayBtn.click();
    }
  };
  if (navBtn) navBtn.addEventListener("click", openCompareIfReady);
  if (topCmpLink) topCmpLink.addEventListener("click", openCompareIfReady);
})();

document.querySelectorAll(".ms-wide-banner-img img").forEach((img) => {
  img.loading = "eager";
});

// Progressive filtering on Showrooms page (zero JS-injected content strings)
(() => {
  const wrap = document.querySelector(".ms-showroom-branches");
  if (!wrap) return;
  const sel = wrap.querySelector("[data-ms-sr-province]");
  const inp = wrap.querySelector("[data-ms-sr-search]");
  const cards = [...wrap.querySelectorAll(".ms-showroom-branch-card")];
  if (!sel || !inp || !cards.length) return;
  const applyFilter = () => {
    const prov = (sel.value || "").toLowerCase();
    const q = (inp.value || "").trim().toLowerCase();
    cards.forEach((card) => {
      const txt = (card.textContent || "").toLowerCase();
      card.hidden = (prov && !txt.includes(prov)) || (q && !txt.includes(q));
    });
  };
  sel.addEventListener("change", applyFilter);
  inp.addEventListener("input", applyFilter);
})();
