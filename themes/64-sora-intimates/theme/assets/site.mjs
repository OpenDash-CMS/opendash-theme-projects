/**
 * Sora Intimates — Interactive Front-End Behaviors
 */
(() => {
  const SWATCH_PALETTE = [
    ["đen", "#111111"],
    ["trắng", "#ffffff"],
    ["hồng pastel", "#f9b4c4"],
    ["kem", "#f3e4d2"],
    ["be", "#f4cb9c"],
    ["nâu", "#7c533c"],
    ["cam", "#e67e22"],
    ["tím", "#a855f7"],
    ["hồng đất", "#d93860"],
    ["vàng", "#eab308"],
    ["xanh mint", "#7dd3fc"],
    ["vàng nhạt", "#fde047"],
    ["đỏ", "#dc2626"],
    ["đỏ đô", "#8f1d2c"],
    ["xanh", "#2563eb"],
    ["ghi", "#d1d5db"],
    ["xám", "#9ca3af"],
    ["xanh rêu", "#64748b"],
    ["xanh navy", "#1e3a5f"],
    ["bạc", "#e5e7eb"],
  ];

  const colorHexFor = (label) => {
    const k = String(label || "").trim().toLowerCase();
    for (const [name, hex] of SWATCH_PALETTE) {
      if (k === name) return hex;
    }
    if (k.includes("hồng")) return "#f4a3b5";
    if (k.includes("kem") || k.includes("be") || k.includes("da")) return "#efe4d4";
    if (k.includes("đỏ")) return "#8f1d2c";
    if (k.includes("đen")) return "#222222";
    if (k.includes("trắng")) return "#ffffff";
    if (k.includes("xanh")) return "#23395d";
    return "#f7819b";
  };

  const initTabs = () => {
    document.querySelectorAll("[data-si-tabs]").forEach((root) => {
      const buttons = Array.from(root.querySelectorAll("[data-si-tab-btn]"));
      const panels = Array.from(root.querySelectorAll("[data-si-tab-panel]"));
      if (!buttons.length || !panels.length) return;

      const activate = (targetKey) => {
        buttons.forEach((btn) => {
          const isMatch = btn.getAttribute("data-si-tab-btn") === targetKey;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-selected", isMatch ? "true" : "false");
          btn.tabIndex = isMatch ? 0 : -1;
        });
        panels.forEach((panel) => {
          const isMatch = panel.getAttribute("data-si-tab-panel") === targetKey;
          panel.classList.toggle("is-active", isMatch);
          panel.hidden = !isMatch;
        });
      };

      buttons.forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-si-tab-btn");
          if (key) activate(key);
        });
        btn.addEventListener("keydown", (event) => {
          let nextIdx = -1;
          if (event.key === "ArrowDown" || event.key === "ArrowRight") {
            nextIdx = (idx + 1) % buttons.length;
          } else if (event.key === "ArrowUp" || event.key === "ArrowLeft") {
            nextIdx = (idx - 1 + buttons.length) % buttons.length;
          }
          if (nextIdx >= 0) {
            event.preventDefault();
            const targetBtn = buttons[nextIdx];
            const key = targetBtn.getAttribute("data-si-tab-btn");
            if (key) activate(key);
            targetBtn.focus();
          }
        });
      });
    });
  };

  const initSwatches = () => {
    document.addEventListener("click", (event) => {
      const btn = event.target.closest(".si-swatch");
      if (!btn) return;
      event.preventDefault();
      event.stopPropagation();
      const list = btn.closest(".si-swatches");
      const card = btn.closest(".si-prod-card, .od-product-card");
      if (list) {
        list.querySelectorAll(".si-swatch").forEach((el) => {
          el.classList.remove("is-active");
          el.setAttribute("aria-pressed", "false");
        });
      }
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");

      const variantImg = btn.getAttribute("data-variant-img");
      if (variantImg && card) {
        const img = card.querySelector(".si-prod-img, > div:first-child img");
        if (img && img.tagName === "IMG") {
          img.src = variantImg;
        }
      }
    });
  };

  const initCardSwatches = () => {
    const rawEl = document.getElementById("si-catalog-swatches");
    if (!rawEl) return;
    const catalog = {};
    rawEl.querySelectorAll(":scope > li[data-slug]").forEach((li) => {
      const slug = li.getAttribute("data-slug");
      if (!slug) return;
      const disc = li.getAttribute("data-disc") || "";
      const swatches = Array.from(li.querySelectorAll(":scope > span")).map((sp) => ({
        label: sp.getAttribute("data-label") || "",
        hex: sp.getAttribute("data-hex") || "#f7819b",
        img: sp.getAttribute("data-img") || "",
      }));
      catalog[slug] = { disc, swatches };
    });

    const cards = document.querySelectorAll(
      ".si-shop-main-col .od-product-card, .od-commerce-taxonomy-archive .od-product-card, .si-pdp-related-sec .od-product-card"
    );
    cards.forEach((card) => {
      const link = card.querySelector('a[href*="/product/"]');
      if (!link) return;
      const href = link.getAttribute("href") || "";
      const m = href.match(/\/product\/([^/?#]+)/);
      if (!m) return;
      const info = catalog[m[1]];
      if (!info) return;

      const mediaBox = card.querySelector(":scope > div:first-child");
      if (mediaBox && info.disc && !card.querySelector(".od-badge-sale")) {
        let badges = mediaBox.querySelector(".od-card-badges");
        if (!badges) {
          badges = document.createElement("div");
          badges.className = "od-card-badges";
          mediaBox.appendChild(badges);
        }
        const badge = document.createElement("span");
        badge.className = "od-badge-sale";
        badge.appendChild(document.createTextNode(info.disc));
        badges.appendChild(badge);
      }

      const body = card.querySelector(":scope > div:last-child");
      if (body && info.swatches.length && !body.querySelector(".si-swatches")) {
        const ul = document.createElement("ul");
        ul.className = "si-swatches";
        ul.setAttribute("aria-label", "Màu sắc");
        info.swatches.slice(0, 4).forEach((sw, idx) => {
          const li = document.createElement("li");
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = `si-swatch${idx === 0 ? " is-active" : ""}${sw.hex === "#ffffff" ? " is-light" : ""}`;
          btn.style.setProperty("--si-swatch-bg", sw.hex);
          btn.title = sw.label;
          btn.setAttribute("aria-label", sw.label || "Màu sắc");
          btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
          if (sw.img) btn.setAttribute("data-variant-img", sw.img);
          li.appendChild(btn);
          ul.appendChild(li);
        });
        body.insertBefore(ul, body.firstChild);
      }
    });
  };

  const initMenuEscape = () => {
    document.addEventListener(
      "keydown",
      (event) => {
        if (event.key !== "Escape") return;
        const openSubmenus = Array.from(
          document.querySelectorAll("details.od-menu-sub[open]")
        );
        if (openSubmenus.length > 0) {
          event.stopPropagation();
          openSubmenus.forEach((el) => {
            el.removeAttribute("open");
          });
        }
      },
      true
    );
  };

  const addMobileSortSelect = (bar, onChange) => {
    if (!bar || bar.querySelector(".si-sort-mobile-wrap")) return;
    const wrap = document.createElement("div");
    wrap.className = "si-sort-mobile-wrap";
    const sel = document.createElement("select");
    sel.className = "si-sort-mobile-select";
    sel.setAttribute("aria-label", "Sắp xếp theo");
    const opts = [
      ["default", "Sắp xếp theo"],
      ["alpha-asc", "Tên A → Z"],
      ["alpha-desc", "Tên Z → A"],
      ["price-asc", "Giá tăng dần"],
      ["price-desc", "Giá giảm dần"],
      ["newest", "Hàng mới nhất"],
      ["oldest", "Hàng cũ nhất"],
    ];
    opts.forEach(([val, lbl]) => {
      const o = document.createElement("option");
      o.value = val;
      o.textContent = lbl;
      sel.appendChild(o);
    });
    sel.addEventListener("change", () => onChange(sel.value));
    wrap.appendChild(sel);
    bar.appendChild(wrap);
  };

  const initCollectionCatalog = () => {
    const sidebars = Array.from(document.querySelectorAll("[data-si-collection-sidebar]"));
    sidebars.forEach((sb) => {
      if (window.innerWidth <= 900) {
        const acc = sb.querySelector("[data-si-sidebar-acc]");
        if (acc) acc.open = false;
      }
    });

    const grid = document.querySelector("[data-si-filterable]");
    if (!grid) return;
    const cards = Array.from(grid.querySelectorAll(".si-prod-card"));
    if (!cards.length) return;

    const sortBar = document.querySelector("[data-si-sort-bar]");
    const sidebar = sidebars[0] || null;
    const resetBtn = sidebar ? sidebar.querySelector("[data-si-filter-reset]") : null;

    const applyFilters = () => {
      const priceBoxes = sidebar
        ? Array.from(sidebar.querySelectorAll('input[data-si-filter="price"]:checked')).map((el) => el.value)
        : [];
      const catBoxes = sidebar
        ? Array.from(sidebar.querySelectorAll('input[data-si-filter="cat"]:checked')).map((el) => el.value)
        : [];
      const matBoxes = sidebar
        ? Array.from(sidebar.querySelectorAll('input[data-si-filter="material"]:checked')).map((el) => el.value)
        : [];
      const colorBtns = sidebar
        ? Array.from(sidebar.querySelectorAll("[data-si-color].is-active")).map((el) => el.getAttribute("data-si-color"))
        : [];

      const hasActive = priceBoxes.length > 0 || catBoxes.length > 0 || matBoxes.length > 0 || colorBtns.length > 0;
      if (resetBtn) resetBtn.hidden = !hasActive;

      cards.forEach((card) => {
        const price = Number(card.getAttribute("data-price") || "0");
        const cat = card.getAttribute("data-cat") || "";
        const mats = (card.getAttribute("data-material") || "").split(",").filter(Boolean);
        const colors = (card.getAttribute("data-colors") || "").split(",").filter(Boolean);

        let matchPrice = !priceBoxes.length;
        if (priceBoxes.length) {
          matchPrice = priceBoxes.some((range) => {
            const parts = range.split("-");
            const min = Number(parts[0] || "0");
            const max = Number(parts[1] || "999999999");
            return price >= min && price < max;
          });
        }

        const matchCat = !catBoxes.length || catBoxes.includes(cat);
        const matchMat = !matBoxes.length || matBoxes.some((m) => mats.includes(m));
        const matchColor = !colorBtns.length || colorBtns.some((c) => colors.includes(c));
        card.hidden = !(matchPrice && matchCat && matchMat && matchColor);
      });
    };

    const sortCards = (mode) => {
      const sortBtns = sortBar ? Array.from(sortBar.querySelectorAll("[data-si-sort]")) : [];
      sortBtns.forEach((b) => {
        const active = (b.getAttribute("data-si-sort") || "default") === mode;
        b.classList.toggle("is-active", active);
        b.setAttribute("aria-pressed", active ? "true" : "false");
      });
      const sorted = [...cards].sort((a, b) => {
        const ia = Number(a.getAttribute("data-idx") || "0");
        const ib = Number(b.getAttribute("data-idx") || "0");
        const pa = Number(a.getAttribute("data-price") || "0");
        const pb = Number(b.getAttribute("data-price") || "0");
        const ta = a.getAttribute("data-title") || "";
        const tb = b.getAttribute("data-title") || "";
        if (mode === "alpha-asc") return ta.localeCompare(tb, "vi");
        if (mode === "alpha-desc") return tb.localeCompare(ta, "vi");
        if (mode === "price-asc") return pa - pb;
        if (mode === "price-desc") return pb - pa;
        if (mode === "oldest") return ib - ia;
        return ia - ib;
      });
      sorted.forEach((el) => grid.appendChild(el));
    };

    if (sortBar) {
      const sortBtns = Array.from(sortBar.querySelectorAll("[data-si-sort]"));
      sortBtns.forEach((btn) => {
        btn.addEventListener("click", () => sortCards(btn.getAttribute("data-si-sort") || "default"));
      });
      addMobileSortSelect(sortBar, sortCards);
    }

    if (sidebar) {
      sidebar.addEventListener("change", (event) => {
        if (event.target.matches('input[data-si-filter]')) {
          applyFilters();
        }
      });
      sidebar.querySelectorAll("[data-si-color]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const next = !btn.classList.contains("is-active");
          btn.classList.toggle("is-active", next);
          btn.setAttribute("aria-pressed", next ? "true" : "false");
          applyFilters();
        });
      });
      if (resetBtn) {
        resetBtn.addEventListener("click", () => {
          sidebar.querySelectorAll('input[data-si-filter]:checked').forEach((el) => {
            el.checked = false;
          });
          sidebar.querySelectorAll("[data-si-color].is-active").forEach((el) => {
            el.classList.remove("is-active");
            el.setAttribute("aria-pressed", "false");
          });
          applyFilters();
        });
      }
    }
  };

  const makeSortPillsBar = (onSort) => {
    const bar = document.createElement("div");
    bar.className = "si-sort-bar si-commerce-sort-pills";
    bar.setAttribute("role", "group");
    bar.setAttribute("aria-label", "Sắp xếp sản phẩm");
    const items = [
      ["default", "Mặc định"],
      ["alpha-asc", "A → Z"],
      ["alpha-desc", "Z → A"],
      ["price-asc", "Giá tăng dần"],
      ["price-desc", "Giá giảm dần"],
      ["newest", "Hàng mới nhất"],
      ["oldest", "Hàng cũ nhất"],
    ];
    items.forEach(([mode, label], idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `si-sort-pill${idx === 0 ? " is-active" : ""}`;
      btn.setAttribute("data-si-sort", mode);
      btn.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
      btn.textContent = label;
      btn.addEventListener("click", () => {
        bar.querySelectorAll(".si-sort-pill").forEach((b) => {
          const active = b === btn;
          b.classList.toggle("is-active", active);
          b.setAttribute("aria-pressed", active ? "true" : "false");
        });
        onSort(mode);
      });
      bar.appendChild(btn);
    });
    return bar;
  };

  const sortOdCards = (gridContainer, mode) => {
    if (!gridContainer) return;
    const cards = Array.from(gridContainer.querySelectorAll(":scope > .od-product-card"));
    if (!cards.length) return;
    cards.forEach((c, idx) => {
      if (!c.hasAttribute("data-si-orig-idx")) c.setAttribute("data-si-orig-idx", String(idx));
    });
    const getPrice = (c) => {
      const el = c.querySelector(".tabular-nums");
      if (!el) return 0;
      const first = (el.textContent || "").split("₫")[0];
      return Number(first.replace(/\D/g, "")) || 0;
    };
    const getTitle = (c) => (c.querySelector("h2, h3")?.textContent || "").trim();
    cards.sort((a, b) => {
      const ia = Number(a.getAttribute("data-si-orig-idx") || "0");
      const ib = Number(b.getAttribute("data-si-orig-idx") || "0");
      if (mode === "alpha-asc") return getTitle(a).localeCompare(getTitle(b), "vi");
      if (mode === "alpha-desc") return getTitle(b).localeCompare(getTitle(a), "vi");
      if (mode === "price-asc") return getPrice(a) - getPrice(b);
      if (mode === "price-desc") return getPrice(b) - getPrice(a);
      if (mode === "oldest") return ib - ia;
      return ia - ib;
    });
    cards.forEach((c) => gridContainer.appendChild(c));
  };

  const buildTaxSidebar = () => {
    const wrap = document.createElement("div");
    wrap.className = "si-tax-sidebar-extra si-collection-sidebar";

    const catsGroup = document.createElement("div");
    catsGroup.className = "si-sidebar-group si-sidebar-group--cats";
    const catsH = document.createElement("h2");
    catsH.className = "si-sidebar-title";
    catsH.appendChild(document.createTextNode("Danh mục sản phẩm"));
    const catsUl = document.createElement("ul");
    catsUl.className = "si-sidebar-cat-list";
    [
      ["/product-category/ao-nguc", "Áo ngực"],
      ["/product-category/quan-lot", "Quần lót"],
      ["/product-category/do-mac-nha", "Đồ mặc nhà"],
      ["/product-category/do-ngu", "Đồ ngủ"],
    ].forEach(([href, lbl]) => {
      const li = document.createElement("li");
      const a = document.createElement("a");
      a.href = href;
      const s1 = document.createElement("span");
      s1.appendChild(document.createTextNode(lbl));
      const s2 = document.createElement("span");
      s2.className = "si-sidebar-dash";
      s2.setAttribute("aria-hidden", "true");
      s2.appendChild(document.createTextNode("-"));
      a.append(s1, s2);
      li.appendChild(a);
      catsUl.appendChild(li);
    });
    catsGroup.append(catsH, catsUl);
    wrap.appendChild(catsGroup);

    const filtGroup = document.createElement("div");
    filtGroup.className = "si-sidebar-group si-sidebar-group--filters";
    const headRow = document.createElement("div");
    headRow.className = "si-sidebar-head-row";
    const filtH = document.createElement("h2");
    filtH.className = "si-sidebar-title";
    filtH.appendChild(document.createTextNode("Bộ lọc"));
    headRow.appendChild(filtH);
    filtGroup.appendChild(headRow);

    const mkCheckBlock = (title, items) => {
      const blk = document.createElement("div");
      blk.className = "si-filter-block";
      const p = document.createElement("p");
      p.className = "si-filter-label";
      p.appendChild(document.createTextNode(title));
      blk.appendChild(p);
      items.forEach((lbl) => {
        const lab = document.createElement("label");
        lab.className = "si-filter-check";
        const inp = document.createElement("input");
        inp.type = "checkbox";
        const sp = document.createElement("span");
        sp.appendChild(document.createTextNode(lbl));
        lab.append(inp, sp);
        blk.appendChild(lab);
      });
      return blk;
    };

    filtGroup.appendChild(
      mkCheckBlock("Chọn khoảng giá", [
        "Dưới 250.000₫",
        "250.000₫ – 400.000₫",
        "400.000₫ – 600.000₫",
        "Trên 600.000₫",
      ])
    );
    filtGroup.appendChild(
      mkCheckBlock("Loại sản phẩm", ["Áo ngực", "Quần lót", "Đồ mặc nhà", "Đồ ngủ"])
    );

    const colorBlk = document.createElement("div");
    colorBlk.className = "si-filter-block";
    const cp = document.createElement("p");
    cp.className = "si-filter-label";
    cp.appendChild(document.createTextNode("Màu sắc"));
    const cgrid = document.createElement("div");
    cgrid.className = "si-filter-colors";
    SWATCH_PALETTE.forEach(([name, hex]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "si-filter-color";
      btn.setAttribute("data-si-color", name);
      btn.style.setProperty("--si-fc", hex);
      btn.title = name;
      btn.setAttribute("aria-label", name);
      btn.setAttribute("aria-pressed", "false");
      btn.addEventListener("click", () => {
        const next = !btn.classList.contains("is-active");
        btn.classList.toggle("is-active", next);
        btn.setAttribute("aria-pressed", next ? "true" : "false");
      });
      cgrid.appendChild(btn);
    });
    colorBlk.append(cp, cgrid);
    filtGroup.appendChild(colorBlk);

    filtGroup.appendChild(mkCheckBlock("Chất liệu", ["Cotton", "Su đúc", "Ren"]));
    wrap.appendChild(filtGroup);
    return wrap;
  };

  const initShopAndTaxonomyCatalogs = () => {
    const shopMain = document.querySelector(".si-shop-main-col");
    const shopGrid = shopMain ? shopMain.querySelector(".od-product-list > .grid") : null;
    if (shopMain && shopGrid && !shopMain.querySelector(".si-commerce-sort-pills")) {
      const bar = makeSortPillsBar((mode) => sortOdCards(shopGrid, mode));
      addMobileSortSelect(bar, (mode) => sortOdCards(shopGrid, mode));
      const prodList = shopMain.querySelector(".od-product-list");
      if (prodList) shopMain.querySelector(".od-stack")?.insertBefore(bar, prodList);

      const extraSide = document.querySelector("#main-content .si-shop-sidebar-col [data-si-collection-sidebar]");
      if (extraSide) {
        const filterCards = () => {
          const priceBoxes = Array.from(extraSide.querySelectorAll('input[data-si-filter="price"]:checked')).map((el) => el.value);
          const matBoxes = Array.from(extraSide.querySelectorAll('input[data-si-filter="material"]:checked')).map((el) => el.value);
          Array.from(shopGrid.querySelectorAll(".od-product-card")).forEach((c) => {
            const pText = (c.querySelector(".tabular-nums")?.textContent || "").split("₫")[0];
            const price = Number(pText.replace(/\D/g, "")) || 0;
            const title = (c.querySelector("h2, h3")?.textContent || "").toLowerCase();
            let mp = !priceBoxes.length;
            if (priceBoxes.length) {
              mp = priceBoxes.some((r) => {
                const [mn, mx] = r.split("-").map(Number);
                return price >= (mn || 0) && price < (mx || 999999999);
              });
            }
            const mm = !matBoxes.length || matBoxes.some((m) => title.includes(m));
            c.hidden = !(mp && mm);
          });
        };
        extraSide.addEventListener("change", filterCards);
      }
    }

    const taxRoot = document.querySelector(".od-commerce-taxonomy-archive");
    if (taxRoot) {
      const facetsForm = taxRoot.querySelector(":scope > [data-od-facets]");
      const taxGrid = taxRoot.querySelector(":scope > .grid");
      if (facetsForm && !taxRoot.querySelector(".si-tax-sidebar-extra")) {
        const sidebarWrap = document.createElement("div");
        sidebarWrap.className = "si-tax-sidebar-wrap";
        const acc = document.createElement("details");
        acc.className = "si-sidebar-acc";
        acc.setAttribute("data-si-sidebar-acc", "");
        if (window.innerWidth > 900) acc.open = true;
        const sum = document.createElement("summary");
        sum.className = "si-sidebar-acc-toggle";
        const s1 = document.createElement("span");
        s1.appendChild(document.createTextNode("Bộ lọc"));
        const s2 = document.createElement("span");
        s2.className = "si-sidebar-acc-caret";
        s2.setAttribute("aria-hidden", "true");
        s2.appendChild(document.createTextNode("▾"));
        sum.append(s1, s2);
        const body = document.createElement("div");
        body.className = "si-sidebar-acc-body";
        body.appendChild(buildTaxSidebar());
        acc.append(sum, body);
        sidebarWrap.appendChild(acc);
        facetsForm.insertAdjacentElement("afterend", sidebarWrap);
      }
      if (taxGrid && !taxRoot.querySelector(".si-commerce-sort-pills")) {
        const bar = makeSortPillsBar((mode) => sortOdCards(taxGrid, mode));
        addMobileSortSelect(bar, (mode) => sortOdCards(taxGrid, mode));
        taxRoot.insertBefore(bar, taxGrid);
      }
    }
  };

  const initProductDetailPage = () => {
    const buyCol = document.querySelector(".si-pdp-buy-col");
    if (!buyCol) return;

    const firstColorWrap = buyCol.querySelector('.space-y-1\\.5:has([data-od-opt-idx])');
    buyCol.querySelectorAll('.space-y-1\\.5').forEach((grp) => {
      const lbl = (grp.querySelector(".text-sm")?.textContent || "").toLowerCase();
      if (!lbl.includes("màu")) return;
      grp.classList.add("si-pdp-color-group");
      grp.querySelectorAll("button.od-opt-pill").forEach((btn) => {
        const text = (btn.getAttribute("data-od-opt-val") || "").trim();
        btn.classList.add("si-pdp-color-swatch");
        btn.style.setProperty("--si-opt-hex", colorHexFor(text));
        btn.setAttribute("title", text);
        btn.setAttribute("aria-label", text);
      });
    });

    const bullets = document.querySelector(".si-pdp-desc-bullets");
    if (bullets && firstColorWrap && firstColorWrap.parentElement) {
      firstColorWrap.parentElement.insertBefore(bullets, firstColorWrap);
    }

    const revForm = document.querySelector(".si-pdp-reviews-sec .od-product-reviews form");
    if (revForm && !revForm.closest("details.si-pdp-review-acc")) {
      const det = document.createElement("details");
      det.className = "si-pdp-review-acc";
      const sum = document.createElement("summary");
      sum.className = "si-pdp-review-toggle";
      sum.appendChild(document.createTextNode("Gửi đánh giá của bạn"));
      revForm.parentElement?.insertBefore(det, revForm);
      det.append(sum, revForm);
    }
  };

  const initSubpagePolish = () => {
    if (!document.body.classList.contains("si-subpage")) return;

    const twoWordPink = new Set(["tìm kiếm", "tin tức", "bài viết"]);
    document
      .querySelectorAll(".si-heading-floral, .si-arch-h1-floral .od-archive-title, .si-arch-h1-floral")
      .forEach((el) => {
        if (el.querySelector(".si-h-pink") || el.children.length > 0) return;
        const txt = (el.textContent || "").trim();
        if (!txt) return;
        const lower = txt.toLowerCase();
        if (
          lower === "cửa hàng" ||
          lower === "áo ngực" ||
          lower === "sản phẩm khuyến mãi" ||
          lower === "sản phẩm nổi bật" ||
          lower === "sản phẩm gợi ý" ||
          lower === "sản phẩm cùng danh mục"
        ) {
          el.classList.add("si-h-all-pink");
          return;
        }
        const words = txt.split(/\s+/);
        if (words.length < 2) return;
        const firstTwo = `${words[0]} ${words[1]}`.toLowerCase();
        const splitCount = twoWordPink.has(firstTwo) && words.length > 2 ? 2 : 1;
        const head = words.slice(0, splitCount).join(" ");
        const tail = words.slice(splitCount).join(" ");
        const sp1 = document.createElement("span");
        sp1.className = "si-h-pink";
        sp1.appendChild(document.createTextNode(head));
        const sp2 = document.createElement("span");
        sp2.appendChild(document.createTextNode(tail));
        el.replaceChildren(sp1, document.createTextNode(" "), sp2);
      });

    document
      .querySelectorAll(".si-suggested-sec .si-prod-grid, .si-pdp-related-sec .od-product-list > .grid")
      .forEach((grid) => {
        const parent = grid.parentElement;
        if (!parent || parent.querySelector(".si-carousel-arrow")) return;
        parent.classList.add("si-carousel-host");
        const mkBtn = (dir, ch) => {
          const b = document.createElement("button");
          b.type = "button";
          b.className = `si-carousel-arrow si-carousel-arrow--${dir}`;
          b.setAttribute("aria-label", dir === "prev" ? "Sản phẩm trước" : "Sản phẩm tiếp");
          b.textContent = ch;
          b.addEventListener("click", () => {
            grid.scrollBy({ left: dir === "prev" ? -320 : 320, behavior: "smooth" });
          });
          return b;
        };
        parent.appendChild(mkBtn("prev", "‹"));
        parent.appendChild(mkBtn("next", "›"));
      });
  };

  const initStoreLocator = () => {
    document.querySelectorAll("[data-si-locator]").forEach((root) => {
      const citySel = root.querySelector("[data-si-city]");
      const distSel = root.querySelector("[data-si-district]");
      const stores = Array.from(root.querySelectorAll("[data-si-store]"));
      const panels = Array.from(root.querySelectorAll("[data-si-store-panel]"));
      if (!stores.length) return;

      const selectStore = (targetKey) => {
        stores.forEach((btn) => {
          const isMatch = btn.getAttribute("data-si-store") === targetKey;
          btn.classList.toggle("is-active", isMatch);
          btn.setAttribute("aria-pressed", isMatch ? "true" : "false");
        });
        panels.forEach((panel) => {
          panel.hidden = panel.getAttribute("data-si-store-panel") !== targetKey;
        });
      };

      const filterStores = () => {
        const city = citySel ? citySel.value : "all";
        const dist = distSel ? distSel.value : "all";
        let firstVisible = null;

        if (distSel) {
          Array.from(distSel.querySelectorAll("option")).forEach((opt) => {
            if (opt.value === "all") return;
            const optCity = opt.getAttribute("data-city");
            opt.hidden = city !== "all" && optCity !== city;
          });
        }

        stores.forEach((btn) => {
          const sCity = btn.getAttribute("data-city");
          const sDist = btn.getAttribute("data-district");
          const show =
            (city === "all" || sCity === city) &&
            (dist === "all" || sDist === dist);
          btn.hidden = !show;
          if (show && !firstVisible) firstVisible = btn;
        });

        const activeVisible = stores.find((b) => !b.hidden && b.classList.contains("is-active"));
        if (!activeVisible && firstVisible) {
          selectStore(firstVisible.getAttribute("data-si-store"));
        }
      };

      stores.forEach((btn) => {
        btn.addEventListener("click", () => {
          const key = btn.getAttribute("data-si-store");
          if (key) selectStore(key);
        });
      });

      if (citySel) {
        citySel.addEventListener("change", () => {
          if (distSel) distSel.value = "all";
          filterStores();
        });
      }
      if (distSel) {
        distSel.addEventListener("change", filterStores);
      }
    });
  };

  const boot = () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.loading = "eager";
    });
    initTabs();
    initSwatches();
    initCardSwatches();
    initMenuEscape();
    initCollectionCatalog();
    initShopAndTaxonomyCatalogs();
    initProductDetailPage();
    initSubpagePolish();
    initStoreLocator();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
