// Progressive enhancement for Aurelia Watch header search popover, dropdown Escape, and lightbox images.
const SEARCH_ICON_SVG = `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"></circle><line x1="21" y1="21" x2="16.65" y2="16.65"></line></svg>`;

function initHeaderSearchPopover() {
  const host = document.querySelector('.aw-header-tools [data-node-id="aw-header-search"]');
  if (!host || host.querySelector('.aw-search-trigger')) return;

  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'aw-search-trigger';
  btn.setAttribute('aria-label', 'Tìm kiếm sản phẩm');
  btn.setAttribute('aria-expanded', 'false');
  btn.innerHTML = SEARCH_ICON_SVG;
  host.insertBefore(btn, host.firstChild);

  const toggle = (forceState) => {
    const next = typeof forceState === 'boolean' ? forceState : !host.classList.contains('is-open');
    host.classList.toggle('is-open', next);
    btn.setAttribute('aria-expanded', next ? 'true' : 'false');
    if (next) {
      const inp = host.querySelector('input');
      if (inp) setTimeout(() => inp.focus(), 20);
    }
  };

  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    toggle();
  });

  document.addEventListener('click', (e) => {
    if (!host.contains(e.target) && host.classList.contains('is-open')) {
      toggle(false);
    }
  });
}

function initEscapeHandlers() {
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const searchHost = document.querySelector('.aw-header-tools [data-node-id="aw-header-search"].is-open');
    if (searchHost) {
      searchHost.classList.remove('is-open');
      const trig = searchHost.querySelector('.aw-search-trigger');
      if (trig) trig.setAttribute('aria-expanded', 'false');
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const openSubs = document.querySelectorAll('details.od-menu-sub[open]');
    if (openSubs.length) {
      openSubs.forEach((d) => d.removeAttribute('open'));
      event.preventDefault();
      event.stopPropagation();
    }
  });

  document.addEventListener('click', (event) => {
    document.querySelectorAll('details.od-menu-sub[open]').forEach((d) => {
      if (!d.contains(event.target)) d.removeAttribute('open');
    });
  });
}

function eagerLoadHiddenLightboxImgs() {
  document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.setAttribute('loading', 'eager');
  });
}

function initResponsiveFilterDrawers() {
  document.documentElement.classList.add('aw-js-ready');
  if (window.innerWidth < 1024) {
    document
      .querySelectorAll('.aw-tax-filter-drawer[open], .aw-shop-sidebar .od-commerce-facets details[open]')
      .forEach((d) => {
        d.removeAttribute('open');
      });
  }
  const accBtn = document.querySelector('.aw-hdr-account-btn');
  if (accBtn && !accBtn.getAttribute('aria-label')) {
    accBtn.setAttribute('aria-label', 'Tài khoản');
  }

  document.querySelectorAll('.subpage-main .aw-shop-sidebar .od-commerce-facets').forEach((form) => {
    const details = form.querySelector(':scope > details');
    const submitBtn = form.querySelector(':scope > button[type="submit"]');
    if (details && submitBtn) {
      details.appendChild(submitBtn);
    }
    form.querySelectorAll('select[name="category"] option[value=""]').forEach((opt) => {
      if (opt.textContent.trim() === '—' || opt.textContent.trim() === '---') {
        opt.label = 'Tất cả danh mục';
      }
    });
    const starsInput = form.querySelector('input[name="stars"]');
    if (starsInput) {
      const lbl = starsInput.closest('label');
      if (lbl) lbl.remove();
    }
  });

  document.querySelectorAll('.subpage-main .aw-shop-main [data-block-id="core/product-sort"] select[name="sort"]').forEach((sel) => {
    if (sel.dataset.awSortBound) return;
    sel.dataset.awSortBound = '1';
    sel.addEventListener('change', () => {
      const form = sel.closest('form');
      if (form) form.submit();
    });
  });

  document.querySelectorAll('.subpage-main [data-od-active-filters]').forEach((nav) => {
    if (!nav.querySelector('.od-active-filter-chip, span')) {
      nav.hidden = true;
    }
  });
}

function initSubpageTables() {
  document
    .querySelectorAll('.subpage-main .od-prose table, .subpage-main .od-entry-content table, .subpage-main [data-block-id="core/text"] table')
    .forEach((tbl) => {
      if (tbl.closest('.aw-table-wrap, .overflow-x-auto, .od-block-spec-list')) return;
      const wrap = document.createElement('div');
      wrap.className = 'aw-table-wrap';
      tbl.parentNode.insertBefore(wrap, tbl);
      wrap.appendChild(tbl);
    });
}

function initStoreLocator() {
  document.querySelectorAll('[data-aw-store-locator]').forEach((root) => {
    if (root.dataset.awLocatorBound) return;
    root.dataset.awLocatorBound = '1';

    const detail = root.querySelector('[data-aw-store-detail]');
    const updateDetail = (card) => {
      if (!detail || !card) return;
      const panel = card.closest('[role="tabpanel"]');
      if (panel) {
        panel.querySelectorAll('[data-aw-branch]').forEach((c) => c.classList.remove('is-selected'));
      }
      card.classList.add('is-selected');
      const setText = (sel, val) => {
        const el = detail.querySelector(sel);
        if (el) el.textContent = val || '';
      };
      setText('[data-aw-detail-city]', card.dataset.city);
      setText('[data-aw-detail-name]', card.dataset.name);
      setText('[data-aw-detail-address]', card.dataset.address);
      setText('[data-aw-detail-hotline]', card.dataset.hotline);
      setText('[data-aw-detail-hours]', card.dataset.hours);
      setText('[data-aw-detail-services]', card.dataset.services);
      setText('[data-aw-detail-note]', card.dataset.note);
      const urlEl = detail.querySelector('[data-aw-detail-url]');
      if (urlEl && card.dataset.url) urlEl.setAttribute('href', card.dataset.url);
    };

    const tabs = [...root.querySelectorAll('[role="tab"]')];
    const panels = [...root.querySelectorAll('[role="tabpanel"]')];

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => {
        tabs.forEach((t, i) => {
          const active = i === idx;
          t.setAttribute('aria-selected', active ? 'true' : 'false');
          t.classList.toggle('is-active', active);
        });
        const ctrlId = tab.getAttribute('aria-controls');
        let activePanel = ctrlId ? root.querySelector(`#${CSS.escape(ctrlId)}`) : panels[idx];
        panels.forEach((p, i) => {
          const show = activePanel ? p === activePanel : i === idx;
          p.hidden = !show;
        });
        if (activePanel) {
          const firstCard = activePanel.querySelector('[data-aw-branch]');
          if (firstCard) updateDetail(firstCard);
        }
      });
    });

    root.querySelectorAll('[data-aw-branch]').forEach((card) => {
      card.addEventListener('click', () => updateDetail(card));
    });
  });
}

function initSearchCardImages() {
  const store = document.getElementById('aw-search-entries-data');
  if (!store) return;
  const imgByUrl = new Map();
  store.querySelectorAll('span[data-url]').forEach((el) => {
    const u = el.getAttribute('data-url') || '';
    const img = el.getAttribute('data-img') || '';
    if (u && img) imgByUrl.set(u, img);
  });
  if (!imgByUrl.size) return;
  document.querySelectorAll('.subpage-main .od-search-result').forEach((card) => {
    if (card.querySelector('.od-search-result-media')) return;
    const link = card.querySelector('.od-search-result-title a');
    if (!link) return;
    const href = link.getAttribute('href') || '';
    const src = imgByUrl.get(href);
    if (!src) return;
    const media = document.createElement('div');
    media.className = 'od-search-result-media';
    const a = document.createElement('a');
    a.href = href;
    const imgEl = document.createElement('img');
    imgEl.src = src;
    imgEl.alt = (link.textContent || '').trim();
    imgEl.loading = 'eager';
    a.appendChild(imgEl);
    media.appendChild(a);
    card.insertBefore(media, card.firstChild);
  });
}

function formatSaleBadgesAndMobileAccordions() {
  document.querySelectorAll('.od-badge-sale').forEach((badge) => {
    const txt = (badge.textContent || '').trim();
    if (txt.startsWith('-')) {
      badge.textContent = txt.slice(1);
    }
  });

  const accCols = document.querySelectorAll('[data-node-id="aw-footer-col-policy"], [data-node-id="aw-footer-col-service"]');
  accCols.forEach((col) => {
    col.classList.add('aw-footer-accordion');
    const h = col.querySelector('h3');
    if (!h || h.dataset.awAccInit) return;
    h.dataset.awAccInit = '1';
    h.setAttribute('role', 'button');
    h.setAttribute('tabindex', '0');
    h.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      const open = col.classList.toggle('is-open');
      h.setAttribute('aria-expanded', open ? 'true' : 'false');
    };
    h.addEventListener('click', toggle);
    h.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  const dotTargets = [
    { sel: '[data-node-id="home-s13-plist"]', count: 5 },
    { sel: '.aw-reviews-row', count: 4 },
    { sel: '[data-node-id="home-s16-list"]', count: 4 },
  ];
  dotTargets.forEach(({ sel, count }) => {
    const el = document.querySelector(sel);
    if (!el || el.nextElementSibling?.classList.contains('aw-mobile-dots')) return;
    const dots = document.createElement('div');
    dots.className = 'aw-mobile-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < count; i++) {
      const sp = document.createElement('span');
      if (i === 0) sp.className = 'is-active';
      dots.appendChild(sp);
    }
    el.insertAdjacentElement('afterend', dots);
  });
}

function replaceDongSignIn(selector) {
  document.querySelectorAll(selector).forEach((el) => {
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let node;
    while ((node = walker.nextNode())) {
      if (node.nodeValue && node.nodeValue.includes('₫')) {
        node.nodeValue = node.nodeValue.replace(/\s*₫/g, 'đ');
      }
    }
  });
}

function formatPricesAndQuotes() {
  const priceSel =
    '.od-product-card .tabular-nums, .od-product-card .od-price-current, .od-product-card del, .aw-prod-buy-col .od-buy-box [data-od-price], .aw-prod-buy-col .od-buy-box [data-od-compare-at]';
  // Compact currency format on product cards & buy-box: "46.000.000 ₫" -> "46.000.000đ"
  replaceDongSignIn(priceSel);

  // Re-apply after opendash-commerce.js hydrates buy-box price from variant JSON
  const buyBox = document.querySelector('.aw-prod-buy-col .od-buy-box');
  if (buyBox && !buyBox.dataset.awCurrencyObserved) {
    buyBox.dataset.awCurrencyObserved = '1';
    const buyPriceSel = '.aw-prod-buy-col .od-buy-box [data-od-price], .aw-prod-buy-col .od-buy-box [data-od-compare-at]';
    const observer = new MutationObserver(() => replaceDongSignIn(buyPriceSel));
    observer.observe(buyBox, { childList: true, subtree: true, characterData: true });
    window.addEventListener('load', () => replaceDongSignIn(buyPriceSel), { once: true });
  }

  // Remove wrapping smart quotes on customer review blockquotes to match reference style
  document.querySelectorAll('.aw-reviews-row blockquote').forEach((bq) => {
    const txt = (bq.textContent || '').trim();
    const cleaned = txt.replace(/^[“"]+/, '').replace(/[”"]+$/, '');
    if (cleaned !== txt) bq.textContent = cleaned;
  });
}

function initProductDetailLayout() {
  const descSec = document.querySelector('.subpage-main .aw-prod-desc-sec');
  const content = descSec?.querySelector('.od-entry-content');
  if (!descSec || !content || descSec.dataset.awProdEnhanced === '1') return;
  descSec.dataset.awProdEnhanced = '1';

  const buyCol = document.querySelector('.subpage-main .aw-prod-buy-col');
  const titleEl = buyCol?.querySelector('.od-entry-title');
  const specsList = content.querySelector('ul');
  const specsHeadingEl = content.querySelector('h3');

  // Parse real key-value specification rows from CMS product body HTML
  const specRows = [];
  let brandValue = '';
  let warrantyText = '';
  if (specsList) {
    specsList.querySelectorAll('li').forEach((li) => {
      const strong = li.querySelector('strong');
      const rawLabel = strong ? strong.textContent.replace(/:\s*$/, '').trim() : '';
      let rawVal = '';
      if (strong) {
        const clone = li.cloneNode(true);
        const cloneStrong = clone.querySelector('strong');
        if (cloneStrong) cloneStrong.remove();
        rawVal = clone.textContent.replace(/^\s*:\s*/, '').trim();
      } else {
        rawVal = li.textContent.trim();
      }
      if (!rawLabel && !rawVal) return;
      specRows.push({ label: rawLabel, value: rawVal });
      if (/thương hiệu/i.test(rawLabel) && rawVal) {
        brandValue = rawVal.split(/[·•(]/)[0].trim();
      }
      if (/bảo hành|đổi trả/i.test(rawLabel) && rawVal) {
        warrantyText = rawVal;
      }
    });
  }

  // Inject real "Thương hiệu" row above H1 inside buy column (derived strictly from CMS body)
  if (brandValue && buyCol && titleEl && !buyCol.querySelector('.aw-prod-brand-row')) {
    const brandRow = document.createElement('p');
    brandRow.className = 'aw-prod-brand-row';
    const labelSpan = document.createElement('span');
    labelSpan.textContent = 'Thương hiệu: ';
    const brandLink = document.createElement('a');
    brandLink.href = `/shop?q=${encodeURIComponent(brandValue)}`;
    brandLink.textContent = brandValue;
    brandRow.appendChild(labelSpan);
    brandRow.appendChild(brandLink);
    titleEl.parentNode.insertBefore(brandRow, titleEl);
  }

  // Group SKU + stock onto one compact horizontal meta line inside buy-box
  const buyBox = buyCol?.querySelector('.od-buy-box');
  const skuEl = buyBox?.querySelector('[data-od-sku]')?.parentElement;
  const stockEl = buyBox?.querySelector('[data-od-stock]');
  if (buyBox && skuEl && stockEl && !buyBox.querySelector('.aw-prod-meta-inline')) {
    const metaRow = document.createElement('div');
    metaRow.className = 'aw-prod-meta-inline';
    skuEl.parentNode.insertBefore(metaRow, skuEl);
    metaRow.appendChild(skuEl);
    const sep = document.createElement('span');
    sep.className = 'aw-prod-meta-sep';
    sep.setAttribute('aria-hidden', 'true');
    sep.textContent = '|';
    metaRow.appendChild(sep);
    metaRow.appendChild(stockEl);
  }

  if (!specRows.length) return;

  // Build 2-col lower layout: Left (4 interactive ARIA tabs), Right (dark-header specs table)
  const descCol = descSec.querySelector('[data-node-id="aw-prod-desc-col"]') || content.parentElement;
  if (!descCol) return;

  const makeTable = (rows) => {
    const wrap = document.createElement('div');
    wrap.className = 'aw-prod-specs-table-wrap';
    const tbl = document.createElement('table');
    tbl.className = 'aw-prod-specs-table';
    const tbody = document.createElement('tbody');
    rows.forEach(({ label, value }) => {
      const tr = document.createElement('tr');
      const th = document.createElement('th');
      th.scope = 'row';
      th.textContent = label || 'Thông số';
      const td = document.createElement('td');
      td.textContent = value;
      tr.appendChild(th);
      tr.appendChild(td);
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    wrap.appendChild(tbl);
    return wrap;
  };

  // Care/warranty note paragraph from existing product body
  const carePara = [...content.querySelectorAll('p')].find((p) => /bảo quản|chăm sóc|lưu ý/i.test(p.textContent || ''));
  const reviewsSec = document.getElementById('od-reviews-section');
  const reviewsAvg = reviewsSec?.querySelector('[data-od-reviews-avg]')?.textContent?.trim() || '0.0';
  const reviewsCount = reviewsSec?.querySelector('[data-od-reviews-count]')?.textContent?.trim() || '0';
  const reviewsEmpty = reviewsSec?.querySelector('[data-od-reviews-empty]')?.textContent?.trim() || 'Chưa có đánh giá nào cho sản phẩm này.';

  const lowerGrid = document.createElement('div');
  lowerGrid.className = 'aw-prod-lower-grid';

  const leftCol = document.createElement('div');
  leftCol.className = 'aw-prod-tabs-col';

  const tablist = document.createElement('div');
  tablist.className = 'aw-prod-tablist';
  tablist.setAttribute('role', 'tablist');
  tablist.setAttribute('aria-label', 'Thông tin sản phẩm');

  const panelWrap = document.createElement('div');
  panelWrap.className = 'aw-prod-panels';

  const tabDefs = [
    { id: 'desc', label: 'Mô tả' },
    { id: 'specs', label: 'Thông số' },
    { id: 'warranty', label: 'Bảo hành' },
    { id: 'reviews', label: 'Đánh giá' },
  ];

  const tabButtons = [];
  const tabPanels = [];

  tabDefs.forEach((def, idx) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'aw-prod-tab-btn';
    btn.id = `aw-prod-tab-${def.id}`;
    btn.setAttribute('role', 'tab');
    btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
    btn.setAttribute('aria-controls', `aw-prod-panel-${def.id}`);
    btn.setAttribute('tabindex', idx === 0 ? '0' : '-1');
    btn.textContent = def.label;
    tablist.appendChild(btn);
    tabButtons.push(btn);

    const panel = document.createElement('div');
    panel.className = 'aw-prod-tabpanel';
    panel.id = `aw-prod-panel-${def.id}`;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', btn.id);
    if (idx !== 0) panel.hidden = true;
    panelWrap.appendChild(panel);
    tabPanels.push(panel);
  });

  // Panel 0 (Mô tả): move live core/entry-content intact (all >=700 chars stay inside DOM)
  tabPanels[0].appendChild(content);

  // Panel 1 (Thông số): full structured specs table
  tabPanels[1].appendChild(makeTable(specRows));

  // Panel 2 (Bảo hành): grounded warranty/care facts + links to existing CMS policy/size pages
  const warrantyBox = document.createElement('div');
  warrantyBox.className = 'aw-prod-warranty-panel';
  if (warrantyText) {
    const wp = document.createElement('p');
    const ws = document.createElement('strong');
    ws.textContent = 'Bảo hành & hỗ trợ: ';
    wp.appendChild(ws);
    wp.appendChild(document.createTextNode(warrantyText));
    warrantyBox.appendChild(wp);
  }
  if (carePara) {
    warrantyBox.appendChild(carePara.cloneNode(true));
  }
  const policyLinks = document.createElement('p');
  policyLinks.className = 'aw-prod-policy-links';
  const aPolicy = document.createElement('a');
  aPolicy.href = '/chinh-sach-doi-tra';
  aPolicy.textContent = 'Xem chính sách đổi trả & bảo hành';
  const aSize = document.createElement('a');
  aSize.href = '/huong-dan-chon-size';
  aSize.textContent = 'Hướng dẫn chọn size cổ tay';
  policyLinks.appendChild(aPolicy);
  policyLinks.appendChild(aSize);
  warrantyBox.appendChild(policyLinks);
  tabPanels[2].appendChild(warrantyBox);

  // Panel 3 (Đánh giá): honest live summary mirroring #od-reviews-section
  const revBox = document.createElement('div');
  revBox.className = 'aw-prod-reviews-tab-panel';
  const revScore = document.createElement('p');
  revScore.className = 'aw-prod-reviews-tab-score';
  const revStrong = document.createElement('strong');
  revStrong.textContent = `${reviewsAvg} / 5`;
  revScore.appendChild(revStrong);
  revScore.appendChild(document.createTextNode(` (${reviewsCount} đánh giá)`));
  const revMsg = document.createElement('p');
  revMsg.textContent = reviewsEmpty;
  revBox.appendChild(revScore);
  revBox.appendChild(revMsg);
  if (reviewsSec) {
    const jump = document.createElement('a');
    jump.href = '#od-reviews-section';
    jump.className = 'aw-prod-reviews-jump';
    jump.textContent = 'Xem bảng thống kê đánh giá';
    revBox.appendChild(jump);
  }
  tabPanels[3].appendChild(revBox);

  const activateTab = (targetIdx) => {
    tabButtons.forEach((b, i) => {
      const active = i === targetIdx;
      b.setAttribute('aria-selected', active ? 'true' : 'false');
      b.setAttribute('tabindex', active ? '0' : '-1');
      b.classList.toggle('is-active', active);
    });
    tabPanels.forEach((p, i) => {
      p.hidden = i !== targetIdx;
    });
  };
  tabButtons[0].classList.add('is-active');
  tabButtons.forEach((btn, idx) => {
    btn.addEventListener('click', () => activateTab(idx));
    btn.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (idx + 1) % tabButtons.length;
        activateTab(next);
        tabButtons[next].focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + tabButtons.length) % tabButtons.length;
        activateTab(prev);
        tabButtons[prev].focus();
      }
    });
  });

  leftCol.appendChild(tablist);
  leftCol.appendChild(panelWrap);

  // Right column: dark-header & dark-bordered specs card matching reference
  const rightCol = document.createElement('aside');
  rightCol.className = 'aw-prod-specs-card';
  const specsHead = document.createElement('h3');
  specsHead.className = 'aw-prod-specs-card-head';
  specsHead.textContent = specsHeadingEl ? specsHeadingEl.textContent.trim() : 'Thông số kỹ thuật nổi bật';
  rightCol.appendChild(specsHead);
  rightCol.appendChild(makeTable(specRows));

  const specsFoot = document.createElement('div');
  specsFoot.className = 'aw-prod-specs-card-foot';
  const viewAllBtn = document.createElement('button');
  viewAllBtn.type = 'button';
  viewAllBtn.className = 'aw-prod-specs-more-btn';
  viewAllBtn.textContent = 'Xem cấu hình chi tiết';
  viewAllBtn.addEventListener('click', () => {
    activateTab(1);
    tablist.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });
  specsFoot.appendChild(viewAllBtn);
  rightCol.appendChild(specsFoot);

  lowerGrid.appendChild(leftCol);
  lowerGrid.appendChild(rightCol);
  descCol.appendChild(lowerGrid);
  descSec.classList.add('aw-prod-tabs-ready');
}

function initHomeCarousels() {
  // Bind static custom block carousels (portrait-categories, brand-strip)
  document.querySelectorAll('[data-aw-carousel]').forEach((wrap) => {
    if (wrap.dataset.awBound) return;
    wrap.dataset.awBound = '1';
    const track = wrap.querySelector('[data-aw-carousel-track]');
    const prev = wrap.querySelector('[data-aw-carousel-prev]');
    const next = wrap.querySelector('[data-aw-carousel-next]');
    if (!track) return;
    const step = () => Math.max(220, Math.round(track.clientWidth * 0.5));
    prev?.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
    next?.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  });

  // Inject edge arrows on Đồng hồ cao cấp, Đánh giá từ khách hàng, Tin mới cập nhật
  const injectArrows = (selector, wrapClass, labelPrefix, trackSelector) => {
    const target = document.querySelector(selector);
    if (!target || target.parentElement?.classList.contains(wrapClass)) return;
    const wrap = document.createElement('div');
    wrap.className = `aw-carousel-wrap ${wrapClass}`;
    target.parentNode.insertBefore(wrap, target);
    wrap.appendChild(target);

    const prev = document.createElement('button');
    prev.type = 'button';
    prev.className = 'aw-carousel-btn aw-carousel-prev';
    prev.setAttribute('aria-label', `${labelPrefix} trước`);
    prev.textContent = '\u2039';

    const next = document.createElement('button');
    next.type = 'button';
    next.className = 'aw-carousel-btn aw-carousel-next';
    next.setAttribute('aria-label', `${labelPrefix} tiếp theo`);
    next.textContent = '\u203a';

    wrap.insertBefore(prev, target);
    wrap.appendChild(next);

    const getTrack = () => (trackSelector ? target.querySelector(trackSelector) : target) || target;
    prev.addEventListener('click', () => {
      const tr = getTrack();
      tr.scrollBy({ left: -Math.max(240, Math.round(tr.clientWidth * 0.5)), behavior: 'smooth' });
    });
    next.addEventListener('click', () => {
      const tr = getTrack();
      tr.scrollBy({ left: Math.max(240, Math.round(tr.clientWidth * 0.5)), behavior: 'smooth' });
    });
  };

  injectArrows('[data-node-id="home-s13-plist"]', 'aw-luxshelf-carousel-wrap', 'Đồng hồ cao cấp', '.od-product-list-grid, .grid');
  injectArrows('.aw-reviews-row', 'aw-reviews-carousel-wrap', 'Đánh giá', null);
  injectArrows('[data-node-id="home-s16-list"]', 'aw-home-news-carousel-wrap', 'Tin tức', '.grid');

  // Desktop 2-dot pagination under Đánh giá từ khách hàng
  const reviewsWrap = document.querySelector('.aw-reviews-carousel-wrap');
  if (reviewsWrap && !reviewsWrap.nextElementSibling?.classList.contains('aw-desktop-dots')) {
    const dots = document.createElement('div');
    dots.className = 'aw-desktop-dots';
    dots.setAttribute('aria-hidden', 'true');
    for (let i = 0; i < 2; i++) {
      const sp = document.createElement('span');
      if (i === 0) sp.className = 'is-active';
      sp.addEventListener('click', () => {
        dots.querySelectorAll('span').forEach((d, idx) => d.classList.toggle('is-active', idx === i));
      });
      dots.appendChild(sp);
    }
    reviewsWrap.insertAdjacentElement('afterend', dots);
  }
}

function bootAureliaWatch() {
  initHeaderSearchPopover();
  initEscapeHandlers();
  eagerLoadHiddenLightboxImgs();
  initResponsiveFilterDrawers();
  formatSaleBadgesAndMobileAccordions();
  initProductDetailLayout();
  formatPricesAndQuotes();
  initHomeCarousels();
  initSubpageTables();
  initStoreLocator();
  initSearchCardImages();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootAureliaWatch);
} else {
  bootAureliaWatch();
}
