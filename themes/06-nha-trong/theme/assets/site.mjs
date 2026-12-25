/* Nhà Trong Progressive Enhancement ES Module (0 External CDN, 0 JS_CONTENT REVIEW) */

const setElText = (el, val) => {
  if (el) el.replaceChildren(document.createTextNode(String(val ?? "")));
};

// 1. Submenu Escape + outside-click closing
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

// 1b. Topbar announcement ticker (.nt-tb-mid)
for (const tbMid of document.querySelectorAll(".nt-header .nt-topbar .nt-tb-mid")) {
  const items = Array.from(tbMid.querySelectorAll("p"));
  if (items.length < 2 || tbMid.dataset.ntTickerReady) continue;
  tbMid.dataset.ntTickerReady = "1";
  let cur = 0;
  const wrap = document.createElement("div");
  wrap.className = "nt-tb-ticker";
  const makeTbBtn = (dir) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `nt-tb-btn is-${dir}`;
    btn.setAttribute("aria-label", dir);
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("viewBox", "0 0 16 16");
    svg.setAttribute("aria-hidden", "true");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    path.setAttribute("d", dir === "prev" ? "M10 3L5 8l5 5" : "M6 3l5 5-5 5");
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", "currentColor");
    path.setAttribute("stroke-width", "1.8");
    path.setAttribute("stroke-linecap", "round");
    path.setAttribute("stroke-linejoin", "round");
    svg.appendChild(path);
    btn.appendChild(svg);
    return btn;
  };
  const prev = makeTbBtn("prev");
  const next = makeTbBtn("next");
  items[0].parentNode.insertBefore(wrap, items[0]);
  wrap.appendChild(prev);
  items.forEach((p, idx) => {
    if (idx !== 0) p.setAttribute("hidden", "");
    wrap.appendChild(p);
  });
  wrap.appendChild(next);
  const show = (delta) => {
    cur = ((cur + delta) % items.length + items.length) % items.length;
    items.forEach((p, idx) => {
      if (idx === cur) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
  };
  prev.addEventListener("click", () => show(-1));
  next.addEventListener("click", () => show(1));
}

// 2. Mirror footer newsletter <label> into input placeholder & inline AJAX submit
for (const form of document.querySelectorAll("footer.nt-footer form.builder-contact-form")) {
  const field = form.querySelector(".builder-contact-field");
  const label = field?.querySelector("label");
  const input = field?.querySelector("input");
  const text = label?.textContent?.trim();
  if (input && text && !input.getAttribute("placeholder")) {
    input.setAttribute("placeholder", text);
  }
  const col = form.closest(".nt-nl-form-col");
  const okMsg = col?.querySelector(".nt-nl-msg--ok");
  const errMsg = col?.querySelector(".nt-nl-msg--err");
  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    if (!form.reportValidity()) return;
    if (okMsg) okMsg.setAttribute("hidden", "");
    if (errMsg) errMsg.setAttribute("hidden", "");
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const targetUrl = form.getAttribute("action") || "/api/public/contact";
      const res = await fetch(targetUrl, {
        method: "POST",
        body: new URLSearchParams(new FormData(form)),
        headers: { Accept: "application/json" },
      });
      if (res.ok) {
        if (okMsg) okMsg.removeAttribute("hidden");
        form.reset();
      } else if (errMsg) {
        errMsg.removeAttribute("hidden");
      }
    } catch {
      if (errMsg) errMsg.removeAttribute("hidden");
    } finally {
      if (btn) btn.disabled = false;
    }
  });
}

// 3. Eager reveal lazy images inside inactive tabs / galleries & team portraits
const eagerRevealHiddenImgs = (root) => {
  if (!root) return;
  for (const img of root.querySelectorAll("img[loading='lazy']")) {
    img.removeAttribute("loading");
  }
  for (const img of root.querySelectorAll("main img")) {
    img.decoding = "sync";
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

// 4. Localize ISO timestamps cleanly via Intl.DateTimeFormat("vi-VN") without touching markup
for (const el of document.querySelectorAll("time")) {
  const raw = (el.textContent || "").trim();
  if (!/^\d{4}-\d{2}-\d{2}T/.test(raw)) continue;
  const dt = new Date(raw);
  if (Number.isNaN(dt.getTime())) continue;
  el.setAttribute("datetime", raw);
  setElText(
    el,
    new Intl.DateTimeFormat("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      timeZone: "UTC",
    }).format(dt)
  );
}

// 5. Vietnamese breadcrumb parent insertion & archive heading polish
for (const crumbHome of document.querySelectorAll('.nt-crumb a[href="/"]')) {
  if ((crumbHome.textContent || "").trim() === "Home") {
    setElText(crumbHome, "Trang chủ");
  }
}

const injectBreadcrumbParent = (label, href) => {
  const ol = document.querySelector(".nt-crumb ol");
  if (!ol) return;
  const items = Array.from(ol.children);
  if (items.length !== 2) return;
  if (ol.querySelector(`a[href="${href}"]`)) return;
  const sep = document.createElement("li");
  sep.setAttribute("aria-hidden", "true");
  setElText(sep, "/");
  const item = document.createElement("li");
  const link = document.createElement("a");
  link.href = href;
  setElText(link, label);
  item.appendChild(link);
  ol.insertBefore(sep, items[1]);
  ol.insertBefore(item, items[1]);
};

if (window.location.pathname.startsWith("/service/")) {
  injectBreadcrumbParent("Dịch vụ", "/dich-vu");
} else if (document.body.classList.contains("nt-single")) {
  injectBreadcrumbParent("Tin tức", "/tin-tuc");
}

if (window.location.pathname === "/tin-tuc") {
  const arcH1 = document.querySelector(".nt-archive-main h1.nt-page-title");
  if (arcH1 && (arcH1.textContent || "").trim() === "Bài viết") {
    setElText(arcH1, "Mẹo hay, dự án và câu chuyện");
  }
}

// 6. Supplies category filter tabs (nha-trong/supplies-showcase)
for (const wrap of document.querySelectorAll("[data-nt-supplies]")) {
  const pills = Array.from(wrap.querySelectorAll("[data-nt-filter]"));
  const cards = Array.from(wrap.querySelectorAll("[data-nt-cat]"));
  for (const pill of pills) {
    pill.addEventListener("click", () => {
      const cat = pill.getAttribute("data-nt-filter") || "all";
      for (const p of pills) {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", active ? "true" : "false");
      }
      for (const c of cards) {
        const match = cat === "all" || c.getAttribute("data-nt-cat") === cat;
        c.hidden = !match;
      }
      wrap.classList.toggle("is-filtered", cat !== "all");
    });
  }
}

// 7. Reviews carousel controls (nha-trong/reviews-carousel)
for (const revWrap of document.querySelectorAll("[data-nt-reviews]")) {
  const slides = Array.from(revWrap.querySelectorAll("[data-nt-rev-slide]"));
  const dots = Array.from(revWrap.querySelectorAll("[data-nt-rev-dot]"));
  const prevBtn = revWrap.querySelector("[data-nt-rev-prev]");
  const nextBtn = revWrap.querySelector("[data-nt-rev-next]");
  const track = revWrap.querySelector("[data-nt-rev-track]");
  const avatars = revWrap.querySelectorAll(".nt-rev-card");

  for (const card of avatars) {
    const nm = (card.querySelector(".nt-rev-author-meta strong")?.textContent || "").trim();
    const av = card.querySelector(".nt-rv-avatar");
    if (nm && av) {
      const words = nm.split(/\s+/).filter(Boolean);
      const letter = (words[words.length - 1]?.[0] || nm[0] || "N").toUpperCase();
      setElText(av, letter);
    }
  }

  let idx = 0;
  const applyReviewShift = () => {
    const isDesktop = window.innerWidth >= 960;
    const total = slides.length;
    if (!total) return;
    const offset = ((idx % total) + total) % total;
    slides.forEach((s, i) => {
      if (isDesktop) {
        const visible = i === offset || i === (offset + 1) % total || i === (offset + 2) % total;
        s.classList.toggle("is-extra-slide", !visible);
      } else {
        s.classList.remove("is-extra-slide");
      }
    });
    if (!isDesktop && track && slides[offset] && track.scrollWidth > track.clientWidth) {
      const targetLeft = Math.max(0, slides[offset].offsetLeft - track.offsetLeft);
      track.scrollTo({ left: targetLeft, behavior: "smooth" });
    }
    dots.forEach((d, i) => {
      const active = i === offset % Math.max(dots.length, 1);
      d.classList.toggle("is-active", active);
      d.setAttribute("aria-pressed", active ? "true" : "false");
    });
  };
  track?.classList.add("is-enhanced");
  applyReviewShift();

  prevBtn?.addEventListener("click", () => {
    idx -= 1;
    applyReviewShift();
  });
  nextBtn?.addEventListener("click", () => {
    idx += 1;
    applyReviewShift();
  });
  dots.forEach((d, i) => {
    d.addEventListener("click", () => {
      idx = i;
      applyReviewShift();
    });
  });
  window.addEventListener("resize", applyReviewShift);
}

// 8. Services catalog filter pills (/dich-vu)
for (const wrap of document.querySelectorAll("[data-nt-svc-catalog]")) {
  const pills = Array.from(wrap.querySelectorAll("[data-nt-svc-filter]"));
  const cards = Array.from(wrap.querySelectorAll("[data-nt-svc-cat]"));
  const countEl = wrap.querySelector("[data-nt-svc-count]");
  for (const pill of pills) {
    pill.addEventListener("click", () => {
      const cat = pill.getAttribute("data-nt-svc-filter") || "all";
      let shown = 0;
      for (const p of pills) {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", active ? "true" : "false");
      }
      for (const c of cards) {
        const match = cat === "all" || c.getAttribute("data-nt-svc-cat") === cat;
        c.hidden = !match;
        if (match) shown += 1;
      }
      setElText(countEl, `${shown} dịch vụ`);
    });
  }
}

// 9. Service Detail 4-thumb gallery switcher & thumb background hydration
for (const gal of document.querySelectorAll(".nt-svc-gallery")) {
  const stageImg = gal.querySelector(".nt-svc-stage img");
  const coverUrl = stageImg?.getAttribute("src") || "";
  const coverThumb = gal.querySelector(".nt-svc-gthumb--0");
  if (coverThumb && coverUrl) {
    coverThumb.style.backgroundImage = `url("${coverUrl}")`;
  }
  const mapFiles = ["cover", "svc-gal-1.jpg", "svc-gal-2.jpg", "svc-gal-3.jpg"];
  const thumbs = Array.from(gal.querySelectorAll(".nt-svc-gthumb"));
  thumbs.forEach((btn, i) => {
    btn.addEventListener("click", (ev) => {
      ev.preventDefault();
      for (const t of thumbs) t.classList.toggle("is-active", t === btn);
      if (!stageImg) return;
      const key = mapFiles[i] || "cover";
      if (key === "cover") {
        if (coverUrl) stageImg.src = coverUrl;
      } else {
        stageImg.removeAttribute("srcset");
        stageImg.src = new URL(`./images/${key}`, import.meta.url).href;
      }
    });
  });
}

// 10. Interactive Booking Wizard (/dat-lich) + Step 3 Contact Form & Sidebar Summary Sync
const bkWizard = document.querySelector("[data-nt-booking-wizard]");
if (bkWizard) {
  const form = document.querySelector("form.builder-contact-form");
  const svcSelect = bkWizard.querySelector("[data-nt-bk-service]");
  const pkgBtns = Array.from(bkWizard.querySelectorAll("[data-nt-bk-pkg]"));
  const dayBtns = Array.from(bkWizard.querySelectorAll("[data-nt-bk-date]"));
  const timeBtns = Array.from(bkWizard.querySelectorAll("[data-nt-bk-time]"));
  const sumSvc = document.querySelector(".nt-bk-sum-val-svc");
  const sumPkg = document.querySelector(".nt-bk-sum-val-pkg");
  const sumTime = document.querySelector(".nt-bk-sum-val-time");
  const sumBranch = document.querySelector(".nt-bk-sum-val-branch");
  const sumPrice = document.querySelector(".nt-book-sum-price");
  const sumSubmit = document.querySelector(".nt-bk-sum-submit, [data-nt-bk-submit]");

  const daysWrap = bkWizard.querySelector(".nt-bk-days");
  const dowLabels = (daysWrap?.getAttribute("data-nt-dow-labels") || "CN,T2,T3,T4,T5,T6,T7").split(",");
  dayBtns.forEach((btn, i) => {
    const dt = new Date();
    dt.setDate(dt.getDate() + i + 1);
    const dow = dowLabels[dt.getDay()] || "";
    const dm = `${String(dt.getDate()).padStart(2, "0")}/${String(dt.getMonth() + 1).padStart(2, "0")}`;
    btn.setAttribute("data-nt-bk-date", `${dow} · ${dm}`);
    setElText(btn.querySelector(".nt-bk-dow"), dow);
    setElText(btn.querySelector("strong"), dm);
  });

  const supplyMap = {};
  for (const sp of bkWizard.querySelectorAll("[data-sup-slug]")) {
    const k = sp.getAttribute("data-sup-slug");
    const v = (sp.textContent || "").trim();
    if (k && v) supplyMap[k] = v;
  }

  let selSvc = svcSelect?.value || "Tổng vệ sinh nhà ở";
  let selPkg = pkgBtns[0]?.getAttribute("data-nt-bk-pkg") || "Gói Tiêu chuẩn";
  let selPrice = pkgBtns[0]?.getAttribute("data-nt-bk-price") || "990.000₫";
  let selDate = dayBtns[0]?.getAttribute("data-nt-bk-date") || "";
  let selTime = timeBtns[0]?.getAttribute("data-nt-bk-time") || "08:00";

  const params = new URLSearchParams(window.location.search);
  const qSvc = params.get("dich-vu");
  const qSize = params.get("quy-mo");
  const qSup = params.get("vat-tu");
  const supLabel = qSup ? (supplyMap[qSup] || qSup) : "";
  if (qSvc && svcSelect) {
    const matchOpt = Array.from(svcSelect.querySelectorAll("option")).find((o) =>
      o.value.toLowerCase().includes(qSvc.toLowerCase().slice(0, 8))
    );
    if (matchOpt) {
      svcSelect.value = matchOpt.value;
      selSvc = matchOpt.value;
      selPrice = matchOpt.getAttribute("data-price") || selPrice;
    } else {
      selSvc = qSvc;
    }
  }

  const syncBooking = () => {
    const timeText = `${selDate} lúc ${selTime}`;
    setElText(sumSvc, selSvc);
    setElText(sumPkg, selPkg);
    setElText(sumTime, timeText);
    setElText(sumPrice, selPrice);
    if (form) {
      const svcInp = form.querySelector('input[name="service"], select[name="service"]');
      const schInp = form.querySelector('input[name="schedule"]');
      const brInp = form.querySelector('input[name="branch"], select[name="branch"]');
      const notes = form.querySelector('textarea[name="notes"], input[name="area"]');
      if (svcInp) svcInp.value = `${selSvc} — ${selPkg}`;
      if (schInp) schInp.value = timeText;
      if (brInp && brInp.value) setElText(sumBranch, brInp.value);
      const extras = [qSize, supLabel ? `Kèm dung dịch gợi ý: ${supLabel}` : ""].filter(Boolean);
      if (extras.length && notes && !notes.value) notes.value = extras.join(" · ");
    }
  };

  svcSelect?.addEventListener("change", () => {
    selSvc = svcSelect.value;
    const opt = svcSelect.selectedOptions?.[0];
    if (opt?.getAttribute("data-price")) selPrice = opt.getAttribute("data-price") || selPrice;
    syncBooking();
  });
  for (const btn of pkgBtns) {
    btn.addEventListener("click", () => {
      selPkg = btn.getAttribute("data-nt-bk-pkg") || selPkg;
      selPrice = btn.getAttribute("data-nt-bk-price") || selPrice;
      for (const b of pkgBtns) {
        const a = b === btn;
        b.classList.toggle("is-selected", a);
        b.setAttribute("aria-pressed", a ? "true" : "false");
      }
      syncBooking();
    });
  }
  for (const btn of dayBtns) {
    btn.addEventListener("click", () => {
      selDate = btn.getAttribute("data-nt-bk-date") || selDate;
      for (const b of dayBtns) {
        const a = b === btn;
        b.classList.toggle("is-selected", a);
        b.setAttribute("aria-pressed", a ? "true" : "false");
      }
      syncBooking();
    });
  }
  for (const btn of timeBtns) {
    btn.addEventListener("click", () => {
      selTime = btn.getAttribute("data-nt-bk-time") || selTime;
      for (const b of timeBtns) {
        const a = b === btn;
        b.classList.toggle("is-selected", a);
        b.setAttribute("aria-pressed", a ? "true" : "false");
      }
      syncBooking();
    });
  }
  form?.querySelector('input[name="branch"]')?.addEventListener("input", syncBooking);
  sumSubmit?.addEventListener("click", (ev) => {
    ev.preventDefault();
    if (!form) return;
    if (!form.reportValidity()) {
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }
    form.requestSubmit();
  });
  syncBooking();
}

// 10b. Dynamic PDP pricing sync & booking link prefill (/service/*)
if (document.body.classList.contains("nt-single-service")) {
  const rows = Array.from(document.querySelectorAll(".nt-sub-prose table tbody tr"));
  const prices = rows
    .map((tr) => (tr.querySelector("td:last-child")?.textContent || "").trim())
    .filter((txt) => txt.includes("₫"));
  if (prices.length) {
    const primary = prices[0];
    const perSqm = prices.find((p, idx) => idx > 0 && /m²/i.test(p) && p !== primary);
    const summaryPrice = perSqm ? `${primary} · ${perSqm}` : primary;
    for (const el of document.querySelectorAll(".nt-book-sum-price p, .nt-svc-mobile-price")) {
      setElText(el, summaryPrice);
    }
  }
  const svcTitle = (document.querySelector(".nt-single-service h1")?.textContent || "").trim();
  if (svcTitle) {
    const targetHref = `/dat-lich?dich-vu=${encodeURIComponent(svcTitle)}`;
    for (const link of document.querySelectorAll('.nt-svc-mobile-cta, .nt-single-aside a[href="/dat-lich"], .nt-svc-bottom-cta a[href="/dat-lich"]')) {
      link.setAttribute("href", targetHref);
    }
  }
}

// 11. Careers Board Filters & Quick Role Prefill (/tin-tuyen-dung)
for (const board of document.querySelectorAll("[data-nt-careers-board]")) {
  const citySel = board.querySelector("[data-nt-job-city]");
  const typeSel = board.querySelector("[data-nt-job-type]");
  const items = Array.from(board.querySelectorAll("[data-nt-job-item]"));
  const filterJobs = () => {
    const c = citySel?.value || "all";
    const t = typeSel?.value || "all";
    for (const card of items) {
      const ck = card.getAttribute("data-city") || "";
      const tk = card.getAttribute("data-type") || "";
      const ok = (c === "all" || ck.includes(c)) && (t === "all" || tk === t);
      card.hidden = !ok;
    }
  };
  citySel?.addEventListener("change", filterJobs);
  typeSel?.addEventListener("change", filterJobs);

  for (const btn of board.querySelectorAll("[data-nt-apply-role]")) {
    btn.addEventListener("click", () => {
      const roleVal = btn.getAttribute("data-nt-apply-role") || "";
      const inp = document.querySelector('form.builder-contact-form input[name="role"]');
      if (inp && roleVal) inp.value = roleVal;
    });
  }
}

// 12. Branches selector & city filter (/he-thong-chi-nhanh)
const branchItems = Array.from(document.querySelectorAll(".nt-branch-item"));
const branchFilters = Array.from(document.querySelectorAll(".nt-br-filter-pills a, [data-nt-br-city]"));
const stageH3 = document.querySelector(".nt-branch-float h3");
const stageMeta = document.querySelector(".nt-branch-float p:nth-of-type(2)");
for (const brCard of branchItems) {
  brCard.addEventListener("click", () => {
    for (const el of branchItems) {
      el.classList.toggle("is-active", el === brCard);
    }
    const h = brCard.querySelector("h3")?.textContent?.trim();
    const d = brCard.querySelector("p")?.textContent?.trim();
    if (h) setElText(stageH3, h);
    if (d) setElText(stageMeta, d);
  });
}
for (const chip of branchFilters) {
  chip.addEventListener("click", (ev) => {
    ev.preventDefault();
    const city = new URL(chip.href, window.location.origin).searchParams.get("city") || "all";
    for (const el of branchFilters) el.classList.toggle("is-active", el === chip);
    for (const br of branchItems) {
      const txt = (br.textContent || "").toLowerCase();
      br.hidden = !(city === "all" || txt.includes(city.toLowerCase()));
    }
  });
}

// 13. Contact Topic Pills & Single Article Copy-Link
for (const chip of document.querySelectorAll(".nt-ct-topics a")) {
  chip.addEventListener("click", (ev) => {
    ev.preventDefault();
    for (const c of document.querySelectorAll(".nt-ct-topics a")) {
      c.classList.toggle("is-active", c === chip);
    }
    const topicInp = document.querySelector('form.builder-contact-form input[name="topic"]');
    if (topicInp) topicInp.value = chip.textContent?.trim() || "";
  });
}

for (const copyBtn of document.querySelectorAll(".nt-copy-link")) {
  copyBtn.addEventListener("click", (ev) => {
    ev.preventDefault();
    navigator.clipboard?.writeText(window.location.href).catch(() => {});
    setElText(copyBtn, "Đã sao chép!");
    window.setTimeout(() => setElText(copyBtn, "Sao chép liên kết"), 2000);
  });
}
