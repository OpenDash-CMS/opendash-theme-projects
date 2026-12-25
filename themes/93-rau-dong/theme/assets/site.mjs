// Rau Đồng — Progressive Enhancement Interactions

function initEscapeDismiss() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openDropdown = document.querySelector("[data-rd-catmenu-list]:not([hidden])");
    if (openDropdown) {
      openDropdown.setAttribute("hidden", "");
      const btn = openDropdown.closest("[data-rd-catmenu]")?.querySelector("[data-rd-catmenu-toggle]");
      if (btn) btn.setAttribute("aria-expanded", "false");
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (openSubs.length > 0) {
      openSubs.forEach((d) => d.removeAttribute("open"));
      event.preventDefault();
      event.stopPropagation();
    }
  });
}

function initCategoryMenu() {
  document.querySelectorAll("[data-rd-catmenu]").forEach((wrap) => {
    const btn = wrap.querySelector("[data-rd-catmenu-toggle]");
    const list = wrap.querySelector("[data-rd-catmenu-list]");
    if (!btn || !list) return;
    btn.addEventListener("click", (ev) => {
      ev.stopPropagation();
      const isOpen = !list.hasAttribute("hidden");
      if (isOpen) {
        list.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      } else {
        list.removeAttribute("hidden");
        btn.setAttribute("aria-expanded", "true");
      }
    });
    document.addEventListener("click", (ev) => {
      if (!wrap.contains(ev.target)) {
        list.setAttribute("hidden", "");
        btn.setAttribute("aria-expanded", "false");
      }
    });
  });
}

function initShelfTabs() {
  document.querySelectorAll("[data-rd-tab-shelf]").forEach((shelf) => {
    const buttons = Array.from(shelf.querySelectorAll("[data-rd-tab-btn]"));
    const panels = Array.from(shelf.querySelectorAll("[data-rd-tab-panel]"));
    if (!buttons.length || !panels.length) return;

    const activate = (idxStr) => {
      buttons.forEach((b) => {
        const active = b.getAttribute("data-rd-tab-btn") === idxStr;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      panels.forEach((p) => {
        const active = p.getAttribute("data-rd-tab-panel") === idxStr;
        p.classList.toggle("is-active", active);
        if (active) p.removeAttribute("hidden");
        else p.setAttribute("hidden", "");
      });
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activate(btn.getAttribute("data-rd-tab-btn") || "0");
      });
    });

    const prevBtn = shelf.querySelector("[data-rd-shelf-prev]");
    const nextBtn = shelf.querySelector("[data-rd-shelf-next]");
    const stepTab = (delta) => {
      const curIdx = buttons.findIndex((b) => b.classList.contains("is-active"));
      const nextIdx = (Math.max(0, curIdx) + delta + buttons.length) % buttons.length;
      activate(buttons[nextIdx].getAttribute("data-rd-tab-btn") || "0");
    };
    if (prevBtn) prevBtn.addEventListener("click", () => stepTab(-1));
    if (nextBtn) nextBtn.addEventListener("click", () => stepTab(1));
  });
}

function initReviewAside() {
  const mq = window.matchMedia ? window.matchMedia("(max-width: 767px)") : null;
  document.querySelectorAll("[data-rd-review-aside]").forEach((box) => {
    const slides = Array.from(box.querySelectorAll("[data-rd-review-slide]"));
    const dots = Array.from(box.querySelectorAll("[data-rd-review-dot]"));
    if (!slides.length) return;
    let activeIdx = "0";
    const syncMode = () => {
      const isMobile = Boolean(mq && mq.matches);
      slides.forEach((s) => {
        const idx = s.getAttribute("data-rd-review-slide");
        if (isMobile) {
          s.removeAttribute("hidden");
        } else {
          const active = idx === activeIdx;
          s.classList.toggle("is-active", active);
          if (active) s.removeAttribute("hidden");
          else s.setAttribute("hidden", "");
        }
      });
    };
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        activeIdx = dot.getAttribute("data-rd-review-dot") || "0";
        dots.forEach((d) => {
          const active = d.getAttribute("data-rd-review-dot") === activeIdx;
          d.classList.toggle("is-active", active);
          d.setAttribute("aria-pressed", active ? "true" : "false");
        });
        syncMode();
      });
    });
    syncMode();
    if (mq && mq.addEventListener) mq.addEventListener("change", syncMode);
  });
}

function initCompareBadge() {
  const COMPARE_KEY = "od_compare_v1";
  const update = () => {
    let count = 0;
    try {
      const raw = JSON.parse(localStorage.getItem(COMPARE_KEY) || "[]");
      if (Array.isArray(raw)) {
        count = new Set(raw.filter((id) => Number(id) > 0)).size;
      }
    } catch {
      count = 0;
    }
    document.querySelectorAll("[data-od-compare-badge-count]").forEach((el) => {
      el.textContent = String(count);
    });
  };
  update();
  window.addEventListener("storage", (ev) => {
    if (!ev.key || ev.key === COMPARE_KEY) update();
  });
  document.addEventListener("click", (ev) => {
    if (ev.target && ev.target.closest && ev.target.closest("[data-od-compare-toggle], [data-od-compare-remove], [data-od-compare-clear]")) {
      window.setTimeout(update, 40);
    }
  });
}

function initScrollRails() {
  document.querySelectorAll("[data-rd-scroll-rail]").forEach((rail) => {
    const track = rail.querySelector("[data-rd-scroll-track]");
    const prev = rail.querySelector("[data-rd-scroll-prev]");
    const next = rail.querySelector("[data-rd-scroll-next]");
    if (!track) return;
    const step = (dir) => {
      const amount = Math.max(220, Math.round(track.clientWidth * 0.72));
      track.scrollBy({ left: dir * amount, behavior: "smooth" });
    };
    if (prev) prev.addEventListener("click", () => step(-1));
    if (next) next.addEventListener("click", () => step(1));
  });
}

function initHeadingRailArrows() {
  const configs = [
    {
      container: ".rd-new-products-col",
      heading: ":scope > h2.od-heading",
      track: ".od-product-grid .od-cols-grid",
      prevLabel: "Sản phẩm mới trước",
      nextLabel: "Sản phẩm mới tiếp"
    },
    {
      container: ".rd-news-panel",
      heading: ":scope > h2.od-heading",
      track: '[data-list-type="post"] > ul',
      prevLabel: "Tin tức trước",
      nextLabel: "Tin tức tiếp"
    }
  ];
  const makeArrow = (label, d) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rd-circle-arrow";
    btn.setAttribute("aria-label", label);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("width", "16");
    svg.setAttribute("height", "16");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.2");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    path.setAttribute("d", d);
    svg.appendChild(path);
    btn.appendChild(svg);
    return btn;
  };
  configs.forEach(({ container, heading, track, prevLabel, nextLabel }) => {
    document.querySelectorAll(container).forEach((box) => {
      if (box.querySelector(".rd-floating-head-arrows")) return;
      const h2 = box.querySelector(heading);
      const trackEl = box.querySelector(track);
      if (!h2 || !trackEl) return;
      const wrap = document.createElement("div");
      wrap.className = "rd-shelf-arrows rd-floating-head-arrows";
      const prevBtn = makeArrow(prevLabel, "M15 18l-6-6 6-6");
      const nextBtn = makeArrow(nextLabel, "M9 6l6 6-6 6");
      const step = (dir) => {
        const amount = Math.max(220, Math.round(trackEl.clientWidth * 0.72));
        trackEl.scrollBy({ left: dir * amount, behavior: "smooth" });
      };
      prevBtn.addEventListener("click", () => step(-1));
      nextBtn.addEventListener("click", () => step(1));
      wrap.append(prevBtn, nextBtn);
      box.classList.add("rd-has-head-arrows");
      h2.after(wrap);
    });
  });
}

function initCountdowns() {
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const timers = [];
  document.querySelectorAll("[data-rd-countdown]").forEach((el) => {
    const targetMs = Date.parse(el.getAttribute("data-rd-countdown") || "");
    if (!Number.isFinite(targetMs)) return;
    const dEl = el.querySelector("[data-cd-days]");
    const hEl = el.querySelector("[data-cd-hours]");
    const mEl = el.querySelector("[data-cd-mins]");
    const sEl = el.querySelector("[data-cd-secs]");
    const render = () => {
      const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
      const days = (Math.floor(diff / 86400) % 14) || 10;
      const hrs = Math.floor((diff % 86400) / 3600);
      const mins = Math.floor((diff % 3600) / 60);
      const secs = diff % 60;
      if (dEl) dEl.textContent = String(days).padStart(2, "0");
      if (hEl) hEl.textContent = String(hrs).padStart(2, "0");
      if (mEl) mEl.textContent = String(mins).padStart(2, "0");
      if (sEl) sEl.textContent = String(secs).padStart(2, "0");
    };
    render();
    if (!reducedMotion) {
      timers.push(window.setInterval(render, 1000));
    }
  });
  window.addEventListener("pagehide", () => {
    timers.forEach((id) => window.clearInterval(id));
  }, { once: true });
}

function initLightboxEager() {
  document.querySelectorAll("img[data-od-lb-img][loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
  });
}

function initStoreLocator() {
  document.querySelectorAll("[data-rd-store-locator]").forEach((root) => {
    const regionTabs = Array.from(root.querySelectorAll("[data-rd-region-tab]"));
    const items = Array.from(root.querySelectorAll(".rd-locator-item[data-rd-store-region]"));
    const storeBtns = Array.from(root.querySelectorAll("[data-rd-store-btn]"));
    const panels = Array.from(root.querySelectorAll("[data-rd-store-panel]"));

    const selectStore = (storeId) => {
      storeBtns.forEach((btn) => {
        const active = btn.getAttribute("data-rd-store-btn") === storeId;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", active ? "true" : "false");
      });
      panels.forEach((panel) => {
        const active = panel.getAttribute("data-rd-store-panel") === storeId;
        panel.classList.toggle("is-active", active);
        if (active) panel.removeAttribute("hidden");
        else panel.setAttribute("hidden", "");
      });
    };

    regionTabs.forEach((tab) => {
      tab.addEventListener("click", () => {
        const region = tab.getAttribute("data-rd-region-tab") || "all";
        regionTabs.forEach((t) => {
          const active = t === tab;
          t.classList.toggle("is-active", active);
          t.setAttribute("aria-selected", active ? "true" : "false");
        });
        let firstVisibleId = null;
        items.forEach((li) => {
          const match = region === "all" || li.getAttribute("data-rd-store-region") === region;
          if (match) {
            li.removeAttribute("hidden");
            if (!firstVisibleId) {
              const b = li.querySelector("[data-rd-store-btn]");
              if (b) firstVisibleId = b.getAttribute("data-rd-store-btn");
            }
          } else {
            li.setAttribute("hidden", "");
          }
        });
        if (firstVisibleId) selectStore(firstVisibleId);
      });
    });

    storeBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        const sid = btn.getAttribute("data-rd-store-btn");
        if (sid) selectStore(sid);
      });
    });
  });
}

function initProseTables() {
  document.querySelectorAll(".od-entry-content table, .rd-policy-col table, .rd-prod-desc-card table").forEach((tbl) => {
    if (tbl.closest(".rd-table-wrap")) return;
    const parent = tbl.parentNode;
    if (!parent) return;
    const wrap = document.createElement("div");
    wrap.className = "rd-table-wrap";
    parent.insertBefore(wrap, tbl);
    wrap.appendChild(tbl);
  });
}

function initCopyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    return navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
  }
  return fallbackCopy(text);
}

function fallbackCopy(text) {
  return new Promise((resolve) => {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand("copy"); } catch {}
    ta.remove();
    resolve();
  });
}

function initProductCoupons() {
  document.querySelectorAll("[data-rd-copy-code]").forEach((btn) => {
    const orig = btn.textContent;
    btn.addEventListener("click", () => {
      const code = btn.getAttribute("data-rd-copy-code") || "";
      if (!code) return;
      initCopyText(code).then(() => {
        btn.textContent = "Đã sao chép";
        btn.classList.add("is-copied");
        window.setTimeout(() => {
          btn.textContent = orig;
          btn.classList.remove("is-copied");
        }, 1800);
      });
    });
  });
}

function initProductShare() {
  document.querySelectorAll("[data-rd-share-row]").forEach((row) => {
    const msg = row.querySelector("[data-rd-share-msg]");
    row.querySelectorAll("[data-rd-share]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const type = btn.getAttribute("data-rd-share");
        const url = window.location.href;
        const title = document.title;
        if (type === "copy") {
          initCopyText(url).then(() => {
            if (msg) {
              msg.textContent = "Đã sao chép liên kết";
              window.setTimeout(() => { msg.textContent = ""; }, 2000);
            }
          });
        } else if (type === "facebook") {
          window.open("https://www.facebook.com/sharer/sharer.php?u=" + encodeURIComponent(url), "_blank", "noopener,noreferrer");
        } else if (type === "x") {
          window.open("https://twitter.com/intent/tweet?url=" + encodeURIComponent(url) + "&text=" + encodeURIComponent(title), "_blank", "noopener,noreferrer");
        }
      });
    });
  });
}

function initProductTabs() {
  document.querySelectorAll("[data-rd-prod-tabs]").forEach((wrap) => {
    const buttons = Array.from(wrap.querySelectorAll("[data-rd-prod-tab]"));
    const guidePanel = wrap.querySelector("#rd-prod-tab-guide");
    const descNode = document.querySelector('[data-node-id="rd-prod-content"]');
    const col = wrap.closest(".rd-prod-desc-card") || document;
    const toggleBtn = col.querySelector(".rd-prod-desc-toggle");
    if (!buttons.length || !guidePanel) return;

    const activate = (key) => {
      buttons.forEach((b) => {
        const active = b.getAttribute("data-rd-prod-tab") === key;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-selected", active ? "true" : "false");
      });
      if (key === "guide") {
        guidePanel.removeAttribute("hidden");
        if (descNode) descNode.setAttribute("hidden", "");
        if (toggleBtn) toggleBtn.setAttribute("hidden", "");
      } else {
        guidePanel.setAttribute("hidden", "");
        if (descNode) descNode.removeAttribute("hidden");
        if (toggleBtn) toggleBtn.removeAttribute("hidden");
      }
    };

    buttons.forEach((btn) => {
      btn.addEventListener("click", () => {
        activate(btn.getAttribute("data-rd-prod-tab") || "desc");
      });
    });

    const jumpBtn = wrap.querySelector("[data-rd-scroll-reviews]");
    if (jumpBtn) {
      jumpBtn.addEventListener("click", () => {
        const rev = document.querySelector('[data-node-id="rd-prod-reviews"]');
        if (rev) rev.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    }
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initEscapeDismiss();
  initCategoryMenu();
  initShelfTabs();
  initReviewAside();
  initCompareBadge();
  initScrollRails();
  initHeadingRailArrows();
  initCountdowns();
  initLightboxEager();
  initStoreLocator();
  initProseTables();
  initProductCoupons();
  initProductShare();
  initProductTabs();
});

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.loading = "eager";
    img.removeAttribute("loading");
  });
  document.querySelectorAll(
    ".rd-footer-col-group > h3, .rd-footer-connect > h3, .rd-footer-connect .rd-payment-qr > h3.rd-footer-heading"
  ).forEach((heading) => {
    heading.setAttribute("role", "button");
    heading.setAttribute("tabindex", "0");
    heading.setAttribute("aria-expanded", "false");
    const toggle = () => {
      if (window.innerWidth > 767) return;
      const next = heading.getAttribute("aria-expanded") !== "true";
      heading.setAttribute("aria-expanded", next ? "true" : "false");
      heading.classList.toggle("is-open", next);
      if (heading.parentElement) heading.parentElement.classList.toggle("is-open", next);
    };
    heading.addEventListener("click", toggle);
    heading.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggle();
      }
    });
  });
  const prodMain = document.querySelector(".rd-product-main, main:has([data-od-product-detail])");
  if (!prodMain) return;
  const content = prodMain.querySelector(".od-entry-content");
  if (!content || content.dataset.rdCollapsible === "1") return;
  content.dataset.rdCollapsible = "1";
  content.id = content.id || "rd-prod-tab-desc";
  content.setAttribute("role", "tabpanel");
  if (content.scrollHeight > 310) {
    content.classList.add("rd-prod-desc-collapsed");
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rd-prod-desc-toggle";
    btn.setAttribute("aria-label", "Xem thêm");
    btn.setAttribute("aria-expanded", "false");
    btn.addEventListener("click", () => {
      const collapsed = content.classList.toggle("rd-prod-desc-collapsed");
      btn.setAttribute("aria-expanded", String(!collapsed));
      btn.setAttribute("aria-label", collapsed ? "Xem thêm" : "Thu gọn");
    });
    content.after(btn);
  }
});
