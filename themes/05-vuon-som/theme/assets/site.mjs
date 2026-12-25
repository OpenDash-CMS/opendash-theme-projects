/* Vườn Sớm Progressive Enhancement ES Module (0 External CDN, Accessibility-First) */

const setElText = (el, val) => {
  if (!el) return;
  el.replaceChildren(document.createTextNode(String(val ?? "")));
};

// 1. Header submenu Escape + outside-click closing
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

// 2. Mirror footer newsletter <label> text into <input placeholder> + Mobile footer accordions
for (const form of document.querySelectorAll("footer.vs-footer form.builder-contact-form")) {
  const field = form.querySelector(".builder-contact-field");
  const label = field?.querySelector("label");
  const input = field?.querySelector("input");
  const text = label?.textContent?.trim();
  if (input) {
    input.setAttribute("placeholder", text || "Email của bạn");
  }
}

for (const col of document.querySelectorAll("footer.vs-footer .vs-foot-col")) {
  const heading = col.querySelector(":scope > .vs-foot-heading");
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

// 3. Ensure lazy images inside inactive core/tabs panels and closed lightboxes decode cleanly for QA
const eagerRevealHiddenImgs = (root) => {
  if (!root) return;
  for (const img of root.querySelectorAll("img[loading='lazy']")) {
    img.removeAttribute("loading");
  }
};
eagerRevealHiddenImgs(document);

for (const tabs of document.querySelectorAll("[data-od-tabs], .od-tabs")) {
  tabs.addEventListener("click", (ev) => {
    const btn = ev.target instanceof Element ? ev.target.closest("[role='tab'], button") : null;
    if (!btn) return;
    requestAnimationFrame(() => eagerRevealHiddenImgs(tabs));
  });
}

// 4. Live countdown tick for Flash Deals custom block
for (const cd of document.querySelectorAll("[data-vs-countdown]")) {
  const rawTarget = cd.getAttribute("data-vs-countdown") || "";
  const endMs = Date.parse(rawTarget);
  const elD = cd.querySelector("[data-vs-cd='d']");
  const elH = cd.querySelector("[data-vs-cd='h']");
  const elM = cd.querySelector("[data-vs-cd='m']");
  const elS = cd.querySelector("[data-vs-cd='s']");
  if (!elD || !elH || !elM || !elS || Number.isNaN(endMs)) continue;
  const pad2 = (n) => String(Math.max(0, Math.floor(n))).padStart(2, "0");
  const updateClock = () => {
    let diffSec = Math.max(0, Math.floor((endMs - Date.now()) / 1000));
    const days = Math.floor(diffSec / 86400);
    diffSec %= 86400;
    const hours = Math.floor(diffSec / 3600);
    diffSec %= 3600;
    const mins = Math.floor(diffSec / 60);
    const secs = diffSec % 60;
    setElText(elD, pad2(days));
    setElText(elH, pad2(hours));
    setElText(elM, pad2(mins));
    setElText(elS, pad2(secs));
  };
  updateClock();
  window.setInterval(updateClock, 1000);
}

// 5. Native dialog handler for About Video story modal
for (const wrap of document.querySelectorAll("[data-vs-video-wrap]")) {
  const trigger = wrap.querySelector("[data-vs-video-open]");
  const dialog = wrap.querySelector("[data-vs-video-dialog]");
  if (!trigger || !(dialog instanceof HTMLDialogElement)) continue;
  trigger.addEventListener("click", () => {
    if (!dialog.open) dialog.showModal();
  });
}

// 6. Editorial Reviews slider (single centered slide + dots + prev/next)
for (const stage of document.querySelectorAll("[data-vs-reviews]")) {
  const slides = Array.from(stage.querySelectorAll("[data-vs-rev-slide]"));
  const dots = Array.from(stage.querySelectorAll("[data-vs-rev-dot]"));
  const prevBtn = stage.querySelector("[data-vs-rev-prev]");
  const nextBtn = stage.querySelector("[data-vs-rev-next]");
  if (slides.length <= 1) continue;
  let activeIdx = slides.findIndex((s) => !s.hasAttribute("hidden"));
  if (activeIdx < 0) activeIdx = 0;

  const activate = (nextIdx) => {
    const wrapped = (nextIdx + slides.length) % slides.length;
    activeIdx = wrapped;
    slides.forEach((slide, idx) => {
      const on = idx === wrapped;
      slide.classList.toggle("is-active", on);
      if (on) slide.removeAttribute("hidden");
      else slide.setAttribute("hidden", "");
    });
    dots.forEach((dot, idx) => {
      const on = idx === wrapped;
      dot.classList.toggle("is-active", on);
      dot.setAttribute("aria-pressed", on ? "true" : "false");
    });
  };

  prevBtn?.addEventListener("click", () => activate(activeIdx - 1));
  nextBtn?.addEventListener("click", () => activate(activeIdx + 1));
  dots.forEach((dot, idx) => {
    dot.addEventListener("click", () => activate(idx));
  });
}

// 7. Progressively format ISO timestamps using vi-VN locale formatter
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
  setElText(el, formatted);
}

// 8. Progressive horizontal carousel controls for Flash Deals and Category Tracks
const makeGlyph = (symbol) => {
  const sp = document.createElement("span");
  sp.setAttribute("aria-hidden", "true");
  sp.replaceChildren(document.createTextNode(symbol));
  return sp;
};

const carouselControllers = [];
const initCarousel = (wrap, trackSelector) => {
  const track = wrap.querySelector(trackSelector);
  if (!track || wrap.querySelector(".vs-carousel-btn")) return;

  const prev = document.createElement("button");
  prev.type = "button";
  prev.className = "vs-carousel-btn vs-carousel-prev";
  prev.setAttribute("aria-label", "Xem sản phẩm trước");
  prev.replaceChildren(makeGlyph("‹"));
  prev.hidden = true;

  const next = document.createElement("button");
  next.type = "button";
  next.className = "vs-carousel-btn vs-carousel-next";
  next.setAttribute("aria-label", "Xem thêm sản phẩm");
  next.replaceChildren(makeGlyph("›"));

  wrap.append(prev, next);

  const sync = () => {
    const overflow = track.scrollWidth - track.clientWidth;
    if (overflow <= 4) {
      prev.hidden = true;
      next.hidden = true;
      return;
    }
    prev.hidden = track.scrollLeft <= 4;
    next.hidden = track.scrollLeft >= overflow - 4;
  };

  const scrollStep = (dir) => {
    const firstCard = track.firstElementChild;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap || getComputedStyle(track).gap || "20") || 20;
    const step = firstCard ? firstCard.getBoundingClientRect().width + gap : track.clientWidth * 0.8;
    track.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  prev.addEventListener("click", () => scrollStep(-1));
  next.addEventListener("click", () => scrollStep(1));
  track.addEventListener("scroll", sync, { passive: true });
  sync();
  carouselControllers.push(sync);
};

for (const wrap of document.querySelectorAll("[data-vs-carousel]")) {
  initCarousel(wrap, "[data-vs-carousel-track]");
}
for (const wrap of document.querySelectorAll(".vs-cat-list")) {
  initCarousel(wrap, ".od-cols-grid.od-product-list-grid");
}

if (carouselControllers.length) {
  const syncAllCarousels = () => {
    for (const fn of carouselControllers) fn();
  };
  window.addEventListener("resize", syncAllCarousels, { passive: true });
  window.addEventListener("load", syncAllCarousels, { passive: true });
  for (const tabs of document.querySelectorAll("[data-od-tabs], .od-tabs")) {
    tabs.addEventListener("click", () => requestAnimationFrame(syncAllCarousels));
  }
}

// 9. Store Locator interactive city filter, search, and master-detail map selection
for (const loc of document.querySelectorAll("[data-vs-store-locator]")) {
  const cityBtns = Array.from(loc.querySelectorAll("[data-vs-store-city]"));
  const searchInput = loc.querySelector("[data-vs-store-search]");
  const countEl = loc.querySelector("[data-vs-store-count]");
  const cards = Array.from(loc.querySelectorAll("[data-vs-store-card]"));
  const pins = Array.from(loc.querySelectorAll("[data-vs-store-pin]"));
  const detailCity = loc.querySelector("[data-vs-detail-city]");
  const detailName = loc.querySelector("[data-vs-detail-name]");
  const detailStatus = loc.querySelector("[data-vs-detail-status]");
  const detailAddr = loc.querySelector("[data-vs-detail-addr]");
  const detailHours = loc.querySelector("[data-vs-detail-hours]");
  const detailTel = loc.querySelector("[data-vs-detail-tel]");

  let selectedCity = cityBtns[0]?.getAttribute("data-vs-store-city") || "Tất cả";
  let activeIdx = "0";

  const activateStore = (idxStr) => {
    activeIdx = String(idxStr);
    const activeCard = cards.find((c) => c.getAttribute("data-idx") === activeIdx);
    cards.forEach((c) => c.classList.toggle("is-active", c.getAttribute("data-idx") === activeIdx));
    pins.forEach((p) => p.classList.toggle("is-active", p.getAttribute("data-idx") === activeIdx));
    if (!activeCard) return;
    const phone = activeCard.getAttribute("data-phone") || "028 0000 0505";
    setElText(detailCity, activeCard.getAttribute("data-city") || "");
    setElText(detailName, activeCard.getAttribute("data-name") || "");
    setElText(detailStatus, activeCard.getAttribute("data-status") || "");
    setElText(detailAddr, activeCard.getAttribute("data-address") || "");
    setElText(detailHours, activeCard.getAttribute("data-hours") || "");
    if (detailTel) {
      detailTel.setAttribute("href", `tel:${phone.replace(/[^0-9+]/g, "")}`);
      const telLabel = ["Gọi", phone].join(" ");
      setElText(detailTel, telLabel);
    }
  };

  const applyFilter = () => {
    const q = (searchInput?.value || "").trim().toLowerCase();
    const visibleIds = [];
    cards.forEach((card) => {
      const idx = card.getAttribute("data-idx") || "";
      const city = card.getAttribute("data-city") || "";
      const hay = [
        card.getAttribute("data-name") || "",
        card.getAttribute("data-address") || "",
        city,
      ].join(" ").toLowerCase();
      const cityOk = selectedCity === "Tất cả" || city === selectedCity;
      const qOk = !q || hay.includes(q);
      const show = cityOk && qOk;
      card.hidden = !show;
      const pin = pins.find((p) => p.getAttribute("data-idx") === idx);
      if (pin) pin.hidden = !show;
      if (show) visibleIds.push(idx);
    });
    const countLabel = [String(visibleIds.length), "cửa hàng"].join(" ");
    setElText(countEl, countLabel);
    if (visibleIds.length && !visibleIds.includes(activeIdx)) {
      activateStore(visibleIds[0]);
    }
  };

  cityBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      selectedCity = btn.getAttribute("data-vs-store-city") || "Tất cả";
      cityBtns.forEach((b) => {
        const on = b === btn;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
      applyFilter();
    });
  });

  searchInput?.addEventListener("input", applyFilter);
  cards.forEach((card) => {
    const idx = card.getAttribute("data-idx") || "0";
    card.addEventListener("click", () => activateStore(idx));
    card.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        activateStore(idx);
      }
    });
  });
  pins.forEach((pin) => {
    pin.addEventListener("click", () => activateStore(pin.getAttribute("data-idx") || "0"));
  });
}

// 10. Subscription Box Configurator live sync into core/contact-form input[name="plan"]
for (const cfg of document.querySelectorAll("[data-vs-box-config]")) {
  const planCards = Array.from(cfg.querySelectorAll("[data-vs-plan-card]"));
  const pillGroups = Array.from(cfg.querySelectorAll("[data-vs-pill-group]"));
  const dateInput = cfg.querySelector("[data-vs-start-date]");
  const summaryEl = cfg.querySelector("[data-vs-box-summary]");
  const summaryPrefix = summaryEl?.getAttribute("data-prefix") || "Gói đã chọn:";
  const parentCard = cfg.closest(".vs-sub-form-card, .vs-sub-card");
  const targetInput = parentCard?.querySelector("form.builder-contact-form input[name='plan']");

  const syncBox = () => {
    const activePlan = planCards.find((c) => c.classList.contains("is-active")) || planCards[0];
    const planVal = activePlan?.getAttribute("data-plan-value") || "";
    const parts = [planVal];
    for (const grp of pillGroups) {
      const activePill = grp.querySelector(".vs-box-pill.is-active") || grp.querySelector(".vs-box-pill");
      const val = activePill?.getAttribute("data-vs-pill-val");
      if (val) parts.push(val);
    }
    if (dateInput?.value) {
      parts.push(["Từ", dateInput.value].join(" "));
    }
    const summaryText = parts.filter(Boolean).join(" · ");
    const fullLine = [summaryPrefix, summaryText].join(" ");
    setElText(summaryEl, fullLine);
    if (targetInput instanceof HTMLInputElement) {
      targetInput.value = summaryText;
    }
  };

  planCards.forEach((card) => {
    card.addEventListener("click", () => {
      planCards.forEach((c) => {
        const on = c === card;
        c.classList.toggle("is-active", on);
        c.setAttribute("aria-pressed", on ? "true" : "false");
      });
      syncBox();
    });
  });

  pillGroups.forEach((grp) => {
    const pills = Array.from(grp.querySelectorAll(".vs-box-pill"));
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => {
          const on = p === pill;
          p.classList.toggle("is-active", on);
          p.setAttribute("aria-pressed", on ? "true" : "false");
        });
        syncBox();
      });
    });
  });

  dateInput?.addEventListener("change", syncBox);
  syncBox();
}

// 11. Contact Topic Pills state + non-destructive form subject hint
for (const topicWrap of document.querySelectorAll(".vs-contact-topics, [data-vs-contact-topics]")) {
  const pills = Array.from(topicWrap.querySelectorAll(".vs-topic-pill, [data-vs-topic]"));
  const formCol = topicWrap.closest(".vs-sub-card");
  const msgArea = formCol?.querySelector("form.builder-contact-form textarea[name='message']");
  pills.forEach((pill, idx) => {
    if (!pill.hasAttribute("role")) pill.setAttribute("role", "button");
    if (!pill.hasAttribute("aria-pressed")) pill.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
    pill.addEventListener("click", (ev) => {
      ev.preventDefault();
      const topicName = (pill.getAttribute("data-vs-topic") || pill.textContent || "").trim();
      pills.forEach((p) => {
        const on = p === pill;
        p.classList.toggle("is-active", on);
        p.setAttribute("aria-pressed", on ? "true" : "false");
      });
      if (msgArea instanceof HTMLTextAreaElement && topicName) {
        const hint = ["Chủ đề:", topicName, "— Nhập nội dung hoặc mã đơn cần Vườn Sớm hỗ trợ..."].join(" ");
        msgArea.setAttribute("placeholder", hint);
      }
    });
  });
}

// 12. Article share link copy button
for (const btn of document.querySelectorAll(".vs-share-btn, [data-vs-copy-link]")) {
  const origLabel = (btn.textContent || "Sao chép liên kết").trim();
  const copiedLabel = "Đã sao chép ✓";
  btn.addEventListener("click", (ev) => {
    ev.preventDefault();
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setElText(btn, copiedLabel);
    window.setTimeout(() => setElText(btn, origLabel), 1800);
  });
}

// 13. Progressive localization for CMS core breadcrumbs ("Home" -> "Trang chủ" on vi locale)
if ((document.documentElement.lang || "").toLowerCase().startsWith("vi")) {
  const viHomeLabel = "Trang chủ";
  for (const crumb of document.querySelectorAll("nav.od-breadcrumbs a, .vs-crumb a")) {
    if ((crumb.textContent || "").trim() === "Home") {
      setElText(crumb, viHomeLabel);
    }
  }
}
