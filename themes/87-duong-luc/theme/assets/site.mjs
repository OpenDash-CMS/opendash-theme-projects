/* Dưỡng Lực — Progressive Enhancement ES Module (0 external dependencies) */

// 1. Close open header dropdown <details class="od-menu-sub[open]"> on Escape or outside click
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
    if (!d.contains(event.target)) d.removeAttribute("open");
  });
});

// 2. Eager-load images (including hidden tab panels & offscreen slider cards) for reliable decode
document.querySelectorAll("img[loading='lazy']").forEach((img) => {
  img.loading = "eager";
  img.setAttribute("loading", "eager");
});

// 3. Copy coupon code & show coupon condition dialog
let couponDialog = null;
function ensureCouponDialog() {
  if (couponDialog) return couponDialog;
  couponDialog = document.createElement("dialog");
  couponDialog.className = "dl-coupon-dialog";
  couponDialog.innerHTML = `
    <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
      <strong data-dl-dlg-title style="font-size:16px;color:#c94242;"></strong>
      <button type="button" data-dl-dlg-close aria-label="Đóng" style="border:0;background:#f3f4f6;border-radius:999px;width:32px;height:32px;cursor:pointer;font-weight:700;">&times;</button>
    </div>
    <p data-dl-dlg-body style="margin:0;font-size:14px;line-height:1.5;color:#333;"></p>
  `;
  document.body.appendChild(couponDialog);
  couponDialog.querySelector("[data-dl-dlg-close]")?.addEventListener("click", () => couponDialog.close());
  couponDialog.addEventListener("click", (e) => {
    if (e.target === couponDialog) couponDialog.close();
  });
  return couponDialog;
}

document.addEventListener("click", (event) => {
  const copyBtn = event.target.closest("[data-dl-copy-code]");
  if (copyBtn) {
    const code = copyBtn.getAttribute("data-dl-copy-code") || "";
    const defLabel = copyBtn.getAttribute("data-dl-copy-default") || "Sao chép mã";
    if (navigator.clipboard && code) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    const span = copyBtn.querySelector("span") || copyBtn;
    span.textContent = "Đã sao chép";
    copyBtn.classList.add("is-copied");
    window.setTimeout(() => {
      span.textContent = defLabel;
      copyBtn.classList.remove("is-copied");
    }, 1800);
    return;
  }

  const infoBtn = event.target.closest("[data-dl-coupon-info]");
  if (infoBtn) {
    const dlg = ensureCouponDialog();
    const code = infoBtn.getAttribute("data-dl-coupon-code") || "";
    const detail = infoBtn.getAttribute("data-dl-coupon-info") || "";
    dlg.querySelector("[data-dl-dlg-title]").textContent = `Điều kiện mã ${code}`;
    dlg.querySelector("[data-dl-dlg-body]").textContent = detail;
    if (typeof dlg.showModal === "function") dlg.showModal();
  }
});

// 4. BMI Calculator interactive logic
document.querySelectorAll("[data-dl-bmi-root]").forEach((root) => {
  const form = root.querySelector("[data-dl-bmi-form]");
  const heightEl = root.querySelector("[data-dl-bmi-height]");
  const weightEl = root.querySelector("[data-dl-bmi-weight]");
  const scoreEl = root.querySelector("[data-dl-bmi-score]");
  const commentEl = root.querySelector("[data-dl-bmi-comment]");
  const resetBtn = root.querySelector("[data-dl-bmi-reset]");

  if (!form || !heightEl || !weightEl || !scoreEl || !commentEl) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const h = parseFloat(heightEl.value);
    const w = parseFloat(weightEl.value);
    if (!Number.isFinite(h) || !Number.isFinite(w) || h <= 0 || w <= 0) {
      scoreEl.textContent = "00.00";
      commentEl.textContent = "Vui lòng nhập chiều cao (cm) và cân nặng (kg) hợp lệ.";
      return;
    }
    const hm = h / 100;
    const bmi = w / (hm * hm);
    scoreEl.textContent = bmi.toFixed(2);
    let label = "";
    if (bmi < 18.5) label = "Chỉ số của bạn: Gầy — nên bổ sung Mass Gainer & tập kháng lực.";
    else if (bmi < 25) label = "Chỉ số của bạn: Bình thường — tiếp tục duy trì Whey Protein & lịch tập.";
    else if (bmi < 30) label = "Chỉ số của bạn: Thừa cân — ưu tiên Cardio & hỗ trợ chuyển hóa mỡ.";
    else label = "Chỉ số của bạn: Béo phì — cần kiểm soát calo kết hợp tư vấn dinh dưỡng.";
    commentEl.textContent = label;
  });

  resetBtn?.addEventListener("click", () => {
    heightEl.value = "";
    weightEl.value = "";
    scoreEl.textContent = "00.00";
    commentEl.textContent = "";
  });
});

// 5. Flash Sale live countdown
document.querySelectorAll("[data-dl-countdown]").forEach((el) => {
  const iso = el.getAttribute("data-dl-countdown");
  const dEl = el.querySelector("[data-dl-cd-d]");
  const hEl = el.querySelector("[data-dl-cd-h]");
  const mEl = el.querySelector("[data-dl-cd-m]");
  const sEl = el.querySelector("[data-dl-cd-s]");
  if (!iso || !dEl || !hEl || !mEl || !sEl) return;
  const targetMs = Date.parse(iso);
  if (!Number.isFinite(targetMs)) return;

  const pad = (n) => String(Math.max(0, n)).padStart(2, "0");
  const update = () => {
    const diff = Math.max(0, Math.floor((targetMs - Date.now()) / 1000));
    const days = Math.floor(diff / 86400);
    const hrs = Math.floor((diff % 86400) / 3600);
    const mins = Math.floor((diff % 3600) / 60);
    const secs = diff % 60;
    dEl.textContent = pad(days);
    hEl.textContent = pad(hrs);
    mEl.textContent = pad(mins);
    sEl.textContent = pad(secs);
  };
  update();
  window.setInterval(update, 1000);
});

// 6. Mobile footer accordions (< 768px) matching REF collapsed groups
const mobileFtrQuery = window.matchMedia("(max-width: 767px)");
document.querySelectorAll(".dl-ftr-col-menu").forEach((col) => {
  const heading = col.querySelector("h3");
  if (!heading) return;
  col.setAttribute("data-dl-acc-ready", "1");
  const syncA11y = () => {
    if (mobileFtrQuery.matches) {
      heading.setAttribute("role", "button");
      heading.setAttribute("tabindex", "0");
      heading.setAttribute("aria-expanded", col.classList.contains("is-open") ? "true" : "false");
    } else {
      heading.removeAttribute("role");
      heading.removeAttribute("tabindex");
      heading.removeAttribute("aria-expanded");
    }
  };
  const toggleAcc = () => {
    if (!mobileFtrQuery.matches) return;
    const isOpen = col.classList.toggle("is-open");
    heading.setAttribute("aria-expanded", isOpen ? "true" : "false");
  };
  heading.addEventListener("click", toggleAcc);
  heading.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleAcc();
    }
  });
  mobileFtrQuery.addEventListener("change", syncA11y);
  syncA11y();
});

// 7. Mobile Brands Carousel Prev/Next controls (prevents mid-word clipping at 390px)
document.querySelectorAll(".dl-brands-sec").forEach((sec) => {
  const track = sec.querySelector(".od-responsive-grid");
  const items = track ? Array.from(track.querySelectorAll(".od-logo-strip-item")) : [];
  if (!track || items.length < 2) return;
  let idx = 0;

  const makeArrow = (dir) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `dl-brand-arrow dl-brand-${dir}`;
    btn.setAttribute("aria-label", dir === "prev" ? "Thương hiệu trước" : "Thương hiệu tiếp");
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", dir === "prev" ? "M15 18l-6-6 6-6" : "M9 18l6-6-6-6");
    svg.appendChild(path);
    btn.appendChild(svg);
    btn.addEventListener("click", () => {
      idx = dir === "prev" ? (idx - 1 + items.length) % items.length : (idx + 1) % items.length;
      track.scrollTo({ left: items[idx].offsetLeft - track.offsetLeft, behavior: "smooth" });
    });
    return btn;
  };

  const wrap = document.createElement("div");
  wrap.className = "dl-brand-slider-wrap";
  track.parentNode.insertBefore(wrap, track);
  wrap.appendChild(makeArrow("prev"));
  wrap.appendChild(track);
  wrap.appendChild(makeArrow("next"));
});

// 8. Hide mobile sticky buy-bar at scroll=0; reveal ONLY after scrolling past primary CTA
const stickyBuyBar = document.querySelector("[data-od-sticky-buy-bar]");
const primaryCta = document.querySelector("[data-od-buy-box] [data-od-add-to-cart]");
if (stickyBuyBar && primaryCta) {
  const syncStickyBar = () => {
    const rect = primaryCta.getBoundingClientRect();
    const pastCta = window.scrollY > 120 && rect.bottom < 0;
    stickyBuyBar.classList.toggle("is-revealed", pastCta);
  };
  window.addEventListener("scroll", syncStickyBar, { passive: true });
  window.addEventListener("resize", syncStickyBar, { passive: true });
  syncStickyBar();
}

// 9. Auto-submit sort dropdowns (eliminates redundant submit button beside sort select)
document.querySelectorAll('[data-od-facets] select[name="sort"], [data-dl-auto-sort] select[name="sort"]').forEach((sel) => {
  sel.addEventListener("change", () => {
    const form = sel.form;
    if (!form) return;
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.submit();
  });
});

// 10. Flash Sale mobile carousel next arrow
document.querySelectorAll("[data-dl-flash-next]").forEach((btn) => {
  const wrap = btn.closest(".dl-flash-cards-wrap");
  const track = wrap ? wrap.querySelector("[data-dl-flash-track]") : null;
  if (!track) return;
  btn.addEventListener("click", () => {
    const card = track.querySelector(".dl-prod-card");
    const step = card ? card.getBoundingClientRect().width + 10 : Math.round(track.clientWidth * 0.72);
    const maxScroll = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= maxScroll - 8) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step, behavior: "smooth" });
    }
  });
});

// 11. Shop/Category price tier radios, auto-submit filters & mobile filter drawer
document.querySelectorAll("[data-dl-side-filter-form]").forEach((form) => {
  const minInput = form.querySelector("[data-dl-hidden-min]");
  const maxInput = form.querySelector("[data-dl-hidden-max]");
  const submitForm = () => {
    if (minInput && !minInput.value) minInput.disabled = true;
    if (maxInput && !maxInput.value) maxInput.disabled = true;
    if (typeof form.requestSubmit === "function") form.requestSubmit();
    else form.submit();
  };
  form.querySelectorAll('input[name="_price_tier"]').forEach((radio) => {
    radio.addEventListener("change", () => {
      if (!radio.checked) return;
      if (minInput) {
        minInput.disabled = false;
        minInput.value = radio.getAttribute("data-dl-price-min") || "";
      }
      if (maxInput) {
        maxInput.disabled = false;
        maxInput.value = radio.getAttribute("data-dl-price-max") || "";
      }
      radio.disabled = true;
      submitForm();
    });
  });
  form.querySelectorAll("[data-dl-auto-filter]").forEach((inp) => {
    inp.addEventListener("change", () => {
      submitForm();
    });
  });
});

const filterAside = document.querySelector("[data-dl-filter-aside]");
const filterBackdrop = document.querySelector(".dl-filter-backdrop");
const setFilterDrawer = (open) => {
  if (!filterAside) return;
  filterAside.classList.toggle("is-drawer-open", open);
  if (filterBackdrop) filterBackdrop.hidden = !open;
  document.body.style.overflow = open ? "hidden" : "";
};
document.querySelectorAll("[data-dl-filter-open]").forEach((btn) => {
  btn.addEventListener("click", () => setFilterDrawer(true));
});
document.querySelectorAll("[data-dl-filter-close]").forEach((el) => {
  el.addEventListener("click", () => setFilterDrawer(false));
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && filterAside?.classList.contains("is-drawer-open")) {
    setFilterDrawer(false);
  }
});

// 12. Interactive city filter on Stores Locator page (declarative hidden toggle, no JS content)
const storeCitySel = document.querySelector("[data-dl-store-city]");
if (storeCitySel) {
  const storeCards = Array.from(document.querySelectorAll(".dl-store-card[data-city]"));
  storeCitySel.addEventListener("change", () => {
    const city = storeCitySel.value;
    storeCards.forEach((card) => {
      card.hidden = Boolean(city && card.getAttribute("data-city") !== city);
    });
  });
}
