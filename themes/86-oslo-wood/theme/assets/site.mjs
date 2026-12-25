// Oslo Wood progressive UI enhancements (zero external dependencies)

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const openSpots = document.querySelectorAll('.ow-hotspot-dot[aria-expanded="true"]');
  if (openSpots.length) {
    openSpots.forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
      const pop = btn.parentElement?.querySelector(".ow-hotspot-pop");
      if (pop) pop.setAttribute("hidden", "");
    });
    event.preventDefault();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;

  // Close announcement bar cleanly
  const topbarClose = target.closest("[data-ow-topbar-close]");
  if (topbarClose instanceof HTMLButtonElement) {
    const bar = topbarClose.closest(".ow-topbar");
    if (bar) bar.setAttribute("hidden", "");
    return;
  }

  // Swatch variant selector on product cards
  const swatchBtn = target.closest(".ow-swatch-btn");
  if (swatchBtn instanceof HTMLButtonElement) {
    const card = swatchBtn.closest(".ow-pcard");
    if (card) {
      card.querySelectorAll(".ow-swatch-btn.is-active").forEach((b) => {
        b.classList.remove("is-active");
      });
      swatchBtn.classList.add("is-active");
      const nextImg = swatchBtn.getAttribute("data-ow-swatch-img");
      const imgEl = card.querySelector("[data-ow-card-img]");
      if (nextImg && imgEl instanceof HTMLImageElement) {
        imgEl.src = nextImg;
      }
      const nextPrice = swatchBtn.getAttribute("data-ow-swatch-price");
      const priceEl = card.querySelector("[data-ow-card-price]");
      if (nextPrice && priceEl) {
        priceEl.replaceChildren(document.createTextNode(nextPrice));
      }
      const nextCmp = swatchBtn.getAttribute("data-ow-swatch-compare") || "";
      const cmpEl = card.querySelector("[data-ow-card-compare]");
      if (cmpEl) {
        cmpEl.replaceChildren(document.createTextNode(nextCmp));
      }
    }
    return;
  }

  // Mobile footer link group accordion toggle
  const ftrHeading = target.closest(".ow-footer .ow-ftr-link-group > .od-heading");
  if (ftrHeading instanceof Element && window.matchMedia("(max-width: 767px)").matches) {
    const group = ftrHeading.closest(".ow-ftr-link-group");
    if (group) {
      const nextOpen = group.getAttribute("data-ow-open") !== "true";
      group.setAttribute("data-ow-open", nextOpen ? "true" : "false");
      ftrHeading.setAttribute("aria-expanded", nextOpen ? "true" : "false");
    }
    return;
  }

  // Close open header dropdowns on outside click
  if (!target.closest("details.od-menu-sub")) {
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
      d.removeAttribute("open");
    });
  }

  // Copy product-detail coupon chip codes without mutating text nodes
  const chip = target.closest(".ow-prd-coupon-chip");
  if (chip instanceof HTMLElement) {
    const code = (chip.textContent || "").trim();
    if (code && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    chip.classList.add("is-copied");
    window.setTimeout(() => chip.classList.remove("is-copied"), 1500);
    return;
  }

  // Coupon copy button (toggles pre-rendered spans without mutating copy strings)
  const copyBtn = target.closest("[data-ow-copy]");
  if (copyBtn instanceof HTMLButtonElement) {
    const code = copyBtn.getAttribute("data-ow-copy") || "";
    if (code && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(code).catch(() => {});
    }
    const idleEl = copyBtn.querySelector(".ow-copy-idle");
    const doneEl = copyBtn.querySelector(".ow-copy-done");
    if (idleEl && doneEl) {
      idleEl.setAttribute("hidden", "");
      doneEl.removeAttribute("hidden");
    }
    copyBtn.classList.add("is-copied");
    window.setTimeout(() => {
      if (idleEl && doneEl) {
        doneEl.setAttribute("hidden", "");
        idleEl.removeAttribute("hidden");
      }
      copyBtn.classList.remove("is-copied");
    }, 1800);
    return;
  }

  // Lookbook hotspot toggle
  const spotBtn = target.closest(".ow-hotspot-dot");
  if (spotBtn instanceof HTMLButtonElement) {
    const expanded = spotBtn.getAttribute("aria-expanded") === "true";
    document.querySelectorAll('.ow-hotspot-dot[aria-expanded="true"]').forEach((other) => {
      if (other !== spotBtn) {
        other.setAttribute("aria-expanded", "false");
        const p = other.parentElement?.querySelector(".ow-hotspot-pop");
        if (p) p.setAttribute("hidden", "");
      }
    });
    const pop = spotBtn.parentElement?.querySelector(".ow-hotspot-pop");
    spotBtn.setAttribute("aria-expanded", expanded ? "false" : "true");
    if (pop) {
      if (expanded) pop.setAttribute("hidden", "");
      else pop.removeAttribute("hidden");
    }
    return;
  }

  if (!target.closest(".ow-hotspot-wrap")) {
    document.querySelectorAll('.ow-hotspot-dot[aria-expanded="true"]').forEach((btn) => {
      btn.setAttribute("aria-expanded", "false");
      const pop = btn.parentElement?.querySelector(".ow-hotspot-pop");
      if (pop) pop.setAttribute("hidden", "");
    });
  }

  // Video reel / showcase preview modal
  const playBtn = target.closest("[data-ow-reel-title]");
  if (playBtn instanceof HTMLButtonElement) {
    const title = playBtn.getAttribute("data-ow-reel-title") || "";
    const url = playBtn.getAttribute("data-ow-reel-url") || "/shop";
    const card = playBtn.closest(".ow-reel-media, .ow-video-showcase");
    const imgSrc = card?.querySelector("img")?.getAttribute("src") || "";
    openShowcaseModal(title, url, imgSrc, playBtn);
  }
});

function openShowcaseModal(title, url, imgSrc, triggerEl) {
  let dlg = document.querySelector("dialog.ow-showcase-dialog");
  if (!(dlg instanceof HTMLDialogElement)) {
    dlg = document.createElement("dialog");
    dlg.className = "ow-showcase-dialog";

    const modal = document.createElement("div");
    modal.className = "ow-showcase-modal";

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.className = "ow-modal-close";
    closeBtn.setAttribute("aria-label", triggerEl.getAttribute("aria-label") || "Close");
    closeBtn.replaceChildren(document.createTextNode("\u00d7"));

    const imgEl = document.createElement("img");
    imgEl.className = "ow-modal-img";

    const foot = document.createElement("div");
    foot.className = "ow-modal-foot";

    const heading = document.createElement("h3");
    heading.className = "ow-modal-title";

    const cta = document.createElement("a");
    cta.className = "ow-modal-cta";
    cta.href = "/shop";
    cta.replaceChildren(document.createTextNode("\u2192 /shop"));

    foot.replaceChildren(heading, cta);
    modal.replaceChildren(closeBtn, imgEl, foot);
    dlg.replaceChildren(modal);
    document.body.appendChild(dlg);
    dlg.addEventListener("click", (ev) => {
      if (ev.target === dlg || (ev.target instanceof Element && ev.target.closest(".ow-modal-close"))) {
        dlg.close();
      }
    });
  }
  const imgEl = dlg.querySelector(".ow-modal-img");
  const titleEl = dlg.querySelector(".ow-modal-title");
  const ctaEl = dlg.querySelector(".ow-modal-cta");
  if (imgEl instanceof HTMLImageElement) {
    imgEl.src = imgSrc;
    imgEl.alt = title;
  }
  if (titleEl) titleEl.replaceChildren(document.createTextNode(title));
  if (ctaEl instanceof HTMLAnchorElement) ctaEl.href = url;
  if (typeof dlg.showModal === "function") dlg.showModal();
}

// Eager-load carousel and lightbox images so horizontal scroll / QA naturalWidth checks never fail
document.addEventListener("DOMContentLoaded", () => {
  document
    .querySelectorAll('img[data-od-lb-img][loading="lazy"], .ow-cat-strip img[loading="lazy"], .ow-room-grid img[loading="lazy"], .ow-reels-grid img[loading="lazy"], .ow-lookbook-peach img[loading="lazy"], .ow-blog-section img[loading="lazy"], .ow-pgrid img[loading="lazy"], [data-node-id="ow-home-sofa"] img[loading="lazy"], [data-node-id="ow-insta-gal"] img[loading="lazy"]')
    .forEach((img) => {
      img.setAttribute("loading", "eager");
    });

  document.querySelectorAll(".ow-footer .ow-ftr-link-group").forEach((group) => {
    const heading = group.querySelector(":scope > .od-heading");
    if (heading instanceof HTMLElement) {
      heading.setAttribute("role", "button");
      heading.setAttribute("tabindex", "0");
      heading.setAttribute("aria-expanded", "false");
      group.setAttribute("data-ow-open", "false");
      heading.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          heading.click();
        }
      });
    }
  });

  // Safeguard 1: Collapse filter accordion on mobile/tablet; open facets cleanly in desktop sidebar
  if (window.matchMedia("(max-width: 1023px)").matches) {
    document
      .querySelectorAll(
        ".ow-shop-sidebar [data-od-facets] details[open], .od-commerce-taxonomy-archive [data-od-facets] details[open]"
      )
      .forEach((detailsEl) => {
        detailsEl.removeAttribute("open");
      });
  } else {
    document
      .querySelectorAll(".od-commerce-taxonomy-archive [data-od-facets] details:not([open])")
      .forEach((detailsEl) => {
        detailsEl.setAttribute("open", "");
      });
  }

  // Safeguard 2: Wrap any bare prose tables in horizontal scroll container
  document
    .querySelectorAll(".ow-content-prose table, .od-tab-panels table")
    .forEach((tbl) => {
      if (tbl.parentElement && !tbl.parentElement.classList.contains("ow-table-wrap")) {
        const wrap = document.createElement("div");
        wrap.className = "ow-table-wrap";
        tbl.parentElement.insertBefore(wrap, tbl);
        wrap.appendChild(tbl);
      }
    });

  // Safeguard 3: Sticky mobile buy-bar hidden at scroll=0, revealed only after passing primary CTA
  const syncStickyBuyBar = () => {
    const bar = document.querySelector("[data-od-sticky-buy-bar]");
    if (!bar) return;
    const cta = document.querySelector("[data-od-buy-box] [data-od-add-to-cart]");
    if (!cta || window.scrollY <= 40) {
      bar.classList.remove("ow-sticky-visible");
      document.body.classList.remove("ow-has-sticky-buy");
      return;
    }
    const rect = cta.getBoundingClientRect();
    if (rect.bottom < 0) {
      bar.classList.add("ow-sticky-visible");
      document.body.classList.add("ow-has-sticky-buy");
    } else {
      bar.classList.remove("ow-sticky-visible");
      document.body.classList.remove("ow-has-sticky-buy");
    }
  };
  syncStickyBuyBar();
  window.addEventListener("scroll", syncStickyBuyBar, { passive: true });
  window.addEventListener("resize", syncStickyBuyBar, { passive: true });

  // Interactive store locator filter (toggles pre-rendered branch cards via hidden)
  const citySelect = document.querySelector("[data-ow-store-city]");
  const branchSelect = document.querySelector("[data-ow-store-branch]");
  const storeCards = [...document.querySelectorAll("[data-ow-store-card]")];
  const syncStoreBranch = () => {
    if (!(branchSelect instanceof HTMLSelectElement)) return;
    const val = branchSelect.value;
    storeCards.forEach((card) => {
      if (card.getAttribute("data-ow-store-card") === val) {
        card.removeAttribute("hidden");
      } else {
        card.setAttribute("hidden", "");
      }
    });
  };
  if (citySelect instanceof HTMLSelectElement && branchSelect instanceof HTMLSelectElement) {
    citySelect.addEventListener("change", () => {
      const city = citySelect.value;
      let firstVisible = null;
      [...branchSelect.querySelectorAll("option")].forEach((opt) => {
        const match = opt.getAttribute("data-city") === city;
        opt.hidden = !match;
        opt.disabled = !match;
        if (match && !firstVisible) firstVisible = opt.value;
      });
      if (firstVisible) branchSelect.value = firstVisible;
      syncStoreBranch();
    });
    branchSelect.addEventListener("change", syncStoreBranch);
  }

  // Mobile carousel dots & prev/next controls for product/lookbook horizontal strips
  document
    .querySelectorAll(".ow-prd-seg-sec .ow-pgrid-carousel-m, .ow-prd-rel-sec .ow-pgrid-carousel-m, .ow-bst-rel-sec .ow-room-grid")
    .forEach((track) => {
      const items = [...track.children].filter((el) => el instanceof HTMLElement);
      if (items.length < 2 || track.parentElement?.querySelector(".ow-carousel-ctrl")) return;
      const dotCount = Math.min(items.length, 4);
      const ctrl = document.createElement("div");
      ctrl.className = "ow-carousel-ctrl";

      const prevBtn = document.createElement("button");
      prevBtn.type = "button";
      prevBtn.className = "ow-carousel-arrow";
      prevBtn.setAttribute("aria-label", "Trước");
      prevBtn.replaceChildren(document.createTextNode("\u2039"));

      const dotsWrap = document.createElement("div");
      dotsWrap.className = "ow-carousel-dots";
      const dots = Array.from({ length: dotCount }, (_, i) => {
        const dot = document.createElement("button");
        dot.type = "button";
        dot.className = i === 0 ? "ow-carousel-dot is-active" : "ow-carousel-dot";
        dot.setAttribute("aria-label", `${i + 1}`);
        dot.addEventListener("click", () => {
          const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
          track.scrollTo({ left: dotCount > 1 ? (maxScroll * i) / (dotCount - 1) : 0, behavior: "smooth" });
        });
        dotsWrap.appendChild(dot);
        return dot;
      });

      const nextBtn = document.createElement("button");
      nextBtn.type = "button";
      nextBtn.className = "ow-carousel-arrow";
      nextBtn.setAttribute("aria-label", "Sau");
      nextBtn.replaceChildren(document.createTextNode("\u203a"));

      const step = () => Math.max(140, Math.round(track.clientWidth * 0.72));
      prevBtn.addEventListener("click", () => track.scrollBy({ left: -step(), behavior: "smooth" }));
      nextBtn.addEventListener("click", () => track.scrollBy({ left: step(), behavior: "smooth" }));

      const syncDots = () => {
        const maxScroll = Math.max(1, track.scrollWidth - track.clientWidth);
        const idx = Math.round((track.scrollLeft / maxScroll) * (dotCount - 1));
        dots.forEach((d, i) => d.classList.toggle("is-active", i === idx));
      };
      track.addEventListener("scroll", syncDots, { passive: true });
      ctrl.replaceChildren(prevBtn, dotsWrap, nextBtn);
      track.insertAdjacentElement("afterend", ctrl);
    });
});

// Auto-submit sort dropdown cleanly without extra Apply button
document.addEventListener("change", (event) => {
  const target = event.target;
  if (
    target instanceof HTMLSelectElement &&
    target.name === "sort"
  ) {
    const form = target.closest("form[data-od-facets]");
    if (form instanceof HTMLFormElement) {
      if (typeof form.requestSubmit === "function") form.requestSubmit();
      else form.submit();
    }
  } else if (
    target instanceof HTMLInputElement &&
    target.type === "radio" &&
    target.name === "tag"
  ) {
    const form = target.closest("form.ow-tax-facet-form");
    if (form instanceof HTMLFormElement) {
      if (typeof form.requestSubmit === "function") form.requestSubmit();
      else form.submit();
    }
  }
});
