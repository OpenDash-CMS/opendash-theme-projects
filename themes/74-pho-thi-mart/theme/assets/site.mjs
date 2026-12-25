/* Phố Thị Mart — Interactive UI helpers (ES Module) */

function initCouponControls() {
  document.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest("[data-ptm-copy]");
    if (copyBtn) {
      const code = copyBtn.getAttribute("data-ptm-copy") || "";
      if (code && navigator.clipboard && navigator.clipboard.writeText) {
        try {
          await navigator.clipboard.writeText(code);
        } catch {
          // Clipboard permission may be restricted on loopback contexts
        }
      }
      const idleEl = copyBtn.querySelector("[data-ptm-copy-idle]");
      const doneEl = copyBtn.querySelector("[data-ptm-copy-done]");
      if (idleEl && doneEl) {
        idleEl.setAttribute("hidden", "");
        doneEl.removeAttribute("hidden");
        copyBtn.classList.add("is-copied");
        window.setTimeout(() => {
          doneEl.setAttribute("hidden", "");
          idleEl.removeAttribute("hidden");
          copyBtn.classList.remove("is-copied");
        }, 1800);
      }
      return;
    }

    const condBtn = event.target.closest("[data-ptm-cond-toggle]");
    if (condBtn) {
      const card = condBtn.closest("[data-ptm-voucher]");
      const pop = card ? card.querySelector(".ptm-voucher-popover") : null;
      if (!pop) return;
      const opening = pop.hasAttribute("hidden");
      document.querySelectorAll(".ptm-voucher-popover").forEach((el) => {
        if (el !== pop) el.setAttribute("hidden", "");
      });
      document.querySelectorAll("[data-ptm-cond-toggle]").forEach((btn) => {
        if (btn !== condBtn) btn.setAttribute("aria-expanded", "false");
      });
      if (opening) {
        pop.removeAttribute("hidden");
        condBtn.setAttribute("aria-expanded", "true");
      } else {
        pop.setAttribute("hidden", "");
        condBtn.setAttribute("aria-expanded", "false");
      }
      return;
    }

    if (!event.target.closest("[data-ptm-voucher]")) {
      document.querySelectorAll(".ptm-voucher-popover").forEach((el) => el.setAttribute("hidden", ""));
      document.querySelectorAll("[data-ptm-cond-toggle]").forEach((btn) => btn.setAttribute("aria-expanded", "false"));
    }
  });
}

function initFlashSaleTimers() {
  const timers = document.querySelectorAll("[data-ptm-countdown]");
  if (!timers.length) return;
  timers.forEach((timer) => {
    let remaining = parseInt(timer.getAttribute("data-ptm-countdown") || "6300", 10);
    if (!Number.isFinite(remaining) || remaining <= 0) remaining = 6300;
    const hh = timer.querySelector("[data-ptm-hh]");
    const mm = timer.querySelector("[data-ptm-mm]");
    const ss = timer.querySelector("[data-ptm-ss]");
    const render = () => {
      const h = Math.floor(remaining / 3600);
      const m = Math.floor((remaining % 3600) / 60);
      const s = remaining % 60;
      if (hh) hh.replaceChildren(document.createTextNode(String(h).padStart(2, "0")));
      if (mm) mm.replaceChildren(document.createTextNode(String(m).padStart(2, "0")));
      if (ss) ss.replaceChildren(document.createTextNode(String(s).padStart(2, "0")));
    };
    render();
    window.setInterval(() => {
      remaining = remaining > 0 ? remaining - 1 : 6300;
      render();
    }, 1000);
  });
}

function initLazyDialogImages() {
  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-od-popup-trigger], [data-od-quick-view]");
    if (!trigger) return;
    window.requestAnimationFrame(() => {
      document.querySelectorAll("dialog[open] img[loading='lazy']").forEach((img) => {
        img.loading = "eager";
      });
    });
  });
}

function initMenuEscape() {
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (!openSubs.length) return;
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
  });
}

function initStoreCityFilter() {
  document.addEventListener("click", (event) => {
    const btn = event.target.closest("[data-ptm-city-filter]");
    if (!btn) return;
    const city = btn.getAttribute("data-ptm-city-filter") || "all";
    document.querySelectorAll("[data-ptm-city-filter]").forEach((el) => {
      const active = el === btn;
      el.classList.toggle("is-active", active);
      el.setAttribute("aria-pressed", active ? "true" : "false");
    });
    document.querySelectorAll("[data-ptm-store-city]").forEach((item) => {
      if (city === "all" || item.getAttribute("data-ptm-store-city") === city) {
        item.removeAttribute("hidden");
      } else {
        item.setAttribute("hidden", "");
      }
    });
  });
}

function initProductStickyBar() {
  const buybox = document.querySelector('[data-node-id="ptm-sp-buybox"]');
  if (!buybox) return;
  const stickyBar = buybox.querySelector("[data-od-sticky-buy-bar]");
  const mainAddBtn = buybox.querySelector("[data-od-add-to-cart]");
  if (!stickyBar || !mainAddBtn) return;

  const update = () => {
    const rect = mainAddBtn.getBoundingClientRect();
    stickyBar.classList.toggle("is-visible", rect.bottom < 0);
  };
  update();
  window.addEventListener("scroll", update, { passive: true });
  window.addEventListener("resize", update, { passive: true });
}

function initShelfControls() {
  document.addEventListener("click", (event) => {
    const nextBtn = event.target.closest("[data-ptm-shelf-next]");
    if (!nextBtn) return;
    const shelf = nextBtn.closest("[data-ptm-shelf]");
    const track = shelf ? shelf.querySelector("[data-ptm-shelf-track]") : null;
    if (!track) return;
    const step = Math.max(220, Math.round(track.clientWidth * 0.6));
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 8) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step, behavior: "smooth" });
    }
  });

  document.querySelectorAll("[data-ptm-shelf]").forEach((shelf) => {
    const track = shelf.querySelector("[data-ptm-shelf-track]");
    const bar = shelf.querySelector("[data-ptm-shelf-bar]");
    if (!track || !bar) return;
    const syncBar = () => {
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 1) {
        bar.style.width = "100%";
        bar.style.transform = "translateX(0%)";
        return;
      }
      const ratio = Math.min(1, Math.max(0.28, track.clientWidth / track.scrollWidth));
      const progress = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      const travel = (1 - ratio) * 100 / ratio;
      bar.style.width = `${(ratio * 100).toFixed(2)}%`;
      bar.style.transform = `translateX(${(progress * travel).toFixed(2)}%)`;
    };
    syncBar();
    track.addEventListener("scroll", syncBar, { passive: true });
    window.addEventListener("resize", syncBar, { passive: true });
  });
}

function initPromoDots() {
  document.querySelectorAll("[data-ptm-promo-carousel]").forEach((box) => {
    const track = box.querySelector("[data-ptm-promo-track]");
    const dots = Array.from(box.querySelectorAll("[data-ptm-promo-dot]"));
    if (!track || !dots.length) return;
    const setActive = (idx) => {
      dots.forEach((d, i) => {
        const active = i === idx;
        d.classList.toggle("is-active", active);
        d.setAttribute("aria-current", active ? "true" : "false");
      });
    };
    const visibleDots = () => dots.filter((d) => d.offsetParent !== null);
    dots.forEach((dot) => {
      dot.addEventListener("click", () => {
        const vis = visibleDots();
        const pos = vis.indexOf(dot);
        if (pos < 0 || vis.length <= 1) return;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const targetLeft = (maxScroll * pos) / (vis.length - 1);
        track.scrollTo({ left: targetLeft, behavior: "smooth" });
      });
    });
    const sync = () => {
      const vis = visibleDots();
      if (vis.length <= 1) return;
      const maxScroll = track.scrollWidth - track.clientWidth;
      if (maxScroll <= 1) {
        setActive(dots.indexOf(vis[0]));
        return;
      }
      const ratio = Math.min(1, Math.max(0, track.scrollLeft / maxScroll));
      const visIdx = Math.round(ratio * (vis.length - 1));
      setActive(dots.indexOf(vis[visIdx]));
    };
    sync();
    track.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync, { passive: true });
  });
}

function formatVndCompact(minor) {
  const n = Math.round(Number(minor) || 0);
  if (n <= 0) return "";
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".") + "đ";
}

function initProductSavingsSync() {
  const buybox = document.querySelector('[data-node-id="ptm-sp-buybox"]');
  const metaWrap = document.querySelector("[data-ptm-sp-savings]");
  const amtEl = document.querySelector("[data-ptm-sp-savings-amt]");
  if (!buybox || !metaWrap || !amtEl) return;
  const jsonEl = buybox.querySelector(".od-product-variants-json");
  if (!jsonEl) return;
  let data;
  try {
    data = JSON.parse(jsonEl.textContent || "{}");
  } catch {
    return;
  }
  const variants = Array.isArray(data.variants) ? data.variants : [];
  if (!variants.length) return;
  const updateFromVariant = (v) => {
    if (!v) return;
    const price = Number(v.price_minor || 0);
    const cmp = Number(v.compare_at_minor || 0);
    const save = cmp - price;
    if (save > 0) {
      amtEl.textContent = formatVndCompact(save);
      metaWrap.removeAttribute("hidden");
    } else {
      metaWrap.setAttribute("hidden", "");
    }
  };
  buybox.addEventListener("click", (ev) => {
    if (!ev.target.closest("[data-od-opt-idx]")) return;
    window.requestAnimationFrame(() => {
      const selected = Array.from(buybox.querySelectorAll(".od-opt-pill[aria-pressed='true'], .od-opt-pill.is-selected, .od-opt-pill.bg-od-primary"));
      const vals = selected.map((el) => el.getAttribute("data-od-opt-val")).filter(Boolean);
      const match = variants.find((v) => {
        const opts = [v.option1, v.option2, v.option3].filter(Boolean);
        return vals.length > 0 && vals.every((val) => opts.includes(val));
      });
      if (match) updateFromVariant(match);
    });
  });
}

initCouponControls();
initFlashSaleTimers();
initLazyDialogImages();
initMenuEscape();
initStoreCityFilter();
initProductStickyBar();
initShelfControls();
initPromoDots();
initProductSavingsSync();
