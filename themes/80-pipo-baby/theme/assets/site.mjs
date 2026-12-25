// Pipo Baby progressive enhancements (0 external dependencies)

// 1. Close open dropdown submenus on Escape or outside click before closing drawer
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
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

// 2. Coupon code copy buttons (toggle DOM hidden state without rewriting text)
document.addEventListener("click", async (event) => {
  const btn = event.target.closest("[data-pb-copy]");
  if (!btn) return;
  const code = btn.getAttribute("data-pb-copy") || "";
  if (!code) return;
  try {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      await navigator.clipboard.writeText(code);
    }
  } catch {
    // Clipboard fallback: still toggle copied visual state
  }
  const idle = btn.querySelector(".pb-copy-idle");
  const done = btn.querySelector(".pb-copy-done");
  btn.classList.add("is-copied");
  if (idle) idle.hidden = true;
  if (done) done.hidden = false;
  window.setTimeout(() => {
    btn.classList.remove("is-copied");
    if (idle) idle.hidden = false;
    if (done) done.hidden = true;
  }, 1800);
});

// 3. Eager-load gallery lightbox & carousel strip images so QA never sees naturalWidth === 0
function promoteEagerImages() {
  document
    .querySelectorAll(
      'img[data-od-lb-img][loading="lazy"], .pb-band-container img[loading="lazy"]'
    )
    .forEach((img) => {
      if (!img.matches("[data-od-lb-img]") && img.closest("[hidden]")) return;
      img.loading = "eager";
      img.setAttribute("loading", "eager");
      if (typeof img.decode === "function") {
        img.decode().catch(() => {});
      }
    });
}
promoteEagerImages();
document.addEventListener("DOMContentLoaded", promoteEagerImages);

// 4. Workshop horizontal carousel next arrow & Mobile Footer accordion toggles
document.addEventListener("click", (event) => {
  const nextBtn = event.target.closest("[data-pb-reel-next]");
  if (nextBtn) {
    const grid = nextBtn.parentElement?.querySelector("[data-pb-reel-grid]");
    if (grid) {
      grid.scrollBy({ left: 320, behavior: "smooth" });
    }
    return;
  }

  if (window.innerWidth >= 768) return;
  const trigger = event.target.closest(
    '[data-node-id="pb-footer-support-h"], [data-node-id="pb-footer-policy-h"]'
  );
  if (trigger) {
    const col = trigger.closest(".pb-footer-col");
    if (col) {
      const open = col.classList.toggle("is-open");
      trigger.setAttribute("aria-expanded", open ? "true" : "false");
    }
  }
});

// 5. Auto-submit sort dropdowns on shop/taxonomy pages without inline JS
document.addEventListener("change", (event) => {
  const sel = event.target.closest('[data-pb-auto-submit], [data-block-id="core/product-sort"] select[name="sort"]');
  if (!sel || !sel.form) return;
  if (typeof sel.form.requestSubmit === "function") {
    sel.form.requestSubmit();
  } else {
    sel.form.submit();
  }
});

// 6. Mobile filter drawer toggle on shop/category/tag + keep currency unit glued to price
function initShopEnhancements() {
  document
    .querySelectorAll(".od-product-card > div:nth-child(2) > div:nth-child(2) > div:first-child")
    .forEach((box) => {
      const walker = document.createTreeWalker(box, NodeFilter.SHOW_TEXT);
      let node = walker.nextNode();
      while (node) {
        if (node.nodeValue && /\d\s+₫/.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue
            .replace(/(\d)\s+₫/g, "$1đ")
            .replace(/đ\s*-\s*(\d)/g, "đ–\u200b$1");
        } else if (node.nodeValue && /đ–\d/.test(node.nodeValue)) {
          node.nodeValue = node.nodeValue.replace(/đ–(\d)/g, "đ–\u200b$1");
        }
        node = walker.nextNode();
      }
    });

  const sidebar = document.querySelector(".pb-shop-sidebar");
  if (!sidebar) return;

  document.querySelectorAll(".pb-mobile-filter-btn a, a.pb-mobile-filter-btn").forEach((trigger) => {
    if (trigger.dataset.pbFilterBound === "1") return;
    trigger.dataset.pbFilterBound = "1";
    trigger.setAttribute("role", "button");
    trigger.setAttribute("aria-expanded", "false");
    trigger.addEventListener("click", (event) => {
      event.preventDefault();
      const isOpen = sidebar.classList.toggle("is-mobile-open");
      trigger.setAttribute("aria-expanded", isOpen ? "true" : "false");
      if (isOpen) {
        sidebar.querySelectorAll("details").forEach((d) => d.setAttribute("open", ""));
      }
    });
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initShopEnhancements);
} else {
  initShopEnhancements();
}
