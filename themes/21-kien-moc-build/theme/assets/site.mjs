// Kiến Mộc Build — Client interactions (vanilla ES module, compatible with CMS core runtime)

function initMenuEnhancements() {
  const openDetails = () => Array.from(document.querySelectorAll('.kmb-site-header details[open]'));

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      openDetails().forEach((el) => {
        el.removeAttribute('open');
      });
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target;
    if (!(target instanceof Node)) return;
    openDetails().forEach((el) => {
      if (!el.contains(target)) {
        el.removeAttribute('open');
      }
    });
  });
}

function initCarousels() {
  document.querySelectorAll('[data-kmb-carousel]').forEach((shell) => {
    const track = shell.querySelector('[data-kmb-track]');
    const prevBtn = shell.querySelector('[data-kmb-prev]');
    const nextBtn = shell.querySelector('[data-kmb-next]');
    if (!track || !prevBtn || !nextBtn) return;

    const getStep = () => {
      const firstCard = track.firstElementChild;
      if (!firstCard) return 360;
      const styles = window.getComputedStyle(track);
      const gap = parseFloat(styles.columnGap || styles.gap || '24') || 24;
      return firstCard.getBoundingClientRect().width + gap;
    };

    const syncButtons = () => {
      const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth - 2);
      prevBtn.disabled = track.scrollLeft <= 2;
      nextBtn.disabled = track.scrollLeft >= maxScroll;
    };

    prevBtn.addEventListener('click', () => {
      track.scrollBy({ left: -getStep(), behavior: 'smooth' });
    });

    nextBtn.addEventListener('click', () => {
      track.scrollBy({ left: getStep(), behavior: 'smooth' });
    });

    track.addEventListener('scroll', syncButtons, { passive: true });
    window.addEventListener('resize', syncButtons, { passive: true });
    syncButtons();
  });
}

function initProductGalleries() {
  document.querySelectorAll('[data-kmb-gallery]').forEach((root) => {
    const buttons = Array.from(root.querySelectorAll('[data-kmb-gallery-btn]'));
    const panels = Array.from(root.querySelectorAll('[data-kmb-gallery-panel]'));
    if (!buttons.length || !panels.length) return;

    buttons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = btn.getAttribute('data-kmb-gallery-btn');
        buttons.forEach((b) => b.classList.toggle('is-active', b === btn));
        panels.forEach((panel) => {
          const match = panel.getAttribute('data-kmb-gallery-panel') === idx;
          panel.classList.toggle('is-active', match);
          panel.hidden = !match;
        });
      });
    });
  });
}

function initNewsletters() {
  document.querySelectorAll('[data-kmb-newsletter]').forEach((form) => {
    const wrapper = form.closest('.kmb-newsletter-block');
    const errorEl = wrapper ? wrapper.querySelector('[data-kmb-newsletter-error]') : null;
    const successEl = wrapper ? wrapper.querySelector('[data-kmb-newsletter-success]') : null;
    const input = form.querySelector('input[type="email"]');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!input || !errorEl || !successEl) return;
      const val = input.value.trim();
      const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
      errorEl.hidden = valid;
      successEl.hidden = !valid;
      if (!valid) {
        input.focus();
        return;
      }
      form.reset();
    });
  });
}

function initFooterAccordions() {
  const cols = document.querySelectorAll('.kmb-footer-acc-col');
  cols.forEach((col) => {
    const heading = col.querySelector('h3');
    const nav = col.querySelector('nav');
    if (!heading || !nav || heading.getAttribute('data-kmb-acc-bound') === '1') return;
    heading.setAttribute('data-kmb-acc-bound', '1');
    heading.classList.add('kmb-footer-acc-heading');
    heading.setAttribute('role', 'button');
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('aria-expanded', 'false');
    col.setAttribute('data-kmb-acc-ready', '1');

    const toggleAcc = () => {
      const nextOpen = !col.classList.contains('is-open');
      col.classList.toggle('is-open', nextOpen);
      heading.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    };

    heading.addEventListener('click', toggleAcc);
    heading.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        toggleAcc();
      }
    });
  });
}

function initCatalogFilters() {
  const root = document.querySelector('[data-kmb-catalog]');
  if (!root) return;

  const filterToggle = root.querySelector('[data-kmb-filter-toggle]');
  const filterClose = root.querySelector('[data-kmb-filter-close]');
  const filterPanel = root.querySelector('[data-kmb-filter-panel]');
  const grid = root.querySelector('[data-kmb-prod-grid]');
  const cards = grid ? Array.from(grid.querySelectorAll('[data-kmb-prod-card]')) : [];
  const priceBoxes = Array.from(root.querySelectorAll('[data-kmb-price-filter]'));
  const brandBoxes = Array.from(root.querySelectorAll('[data-kmb-brand-filter]'));
  const sortButtons = Array.from(root.querySelectorAll('[data-kmb-sort]'));
  const resetButtons = Array.from(root.querySelectorAll('[data-kmb-filter-reset]'));
  const countEl = root.querySelector('[data-kmb-catalog-count]');
  const emptyEl = root.querySelector('[data-kmb-filter-empty]');

  if (filterToggle && filterPanel) {
    filterToggle.addEventListener('click', () => {
      const open = !filterPanel.classList.contains('is-open');
      filterPanel.classList.toggle('is-open', open);
      filterToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  if (filterClose && filterPanel && filterToggle) {
    filterClose.addEventListener('click', () => {
      filterPanel.classList.remove('is-open');
      filterToggle.setAttribute('aria-expanded', 'false');
    });
  }

  const applyFilter = () => {
    const selectedRanges = priceBoxes
      .filter((cb) => cb.checked)
      .map((cb) => cb.value.split('-').map((n) => parseInt(n, 10)));
    const selectedBrands = brandBoxes
      .filter((cb) => cb.checked)
      .map((cb) => cb.value.toLowerCase());

    let visibleCount = 0;
    cards.forEach((card) => {
      const price = parseInt(card.dataset.price || '0', 10) || 0;
      const brand = (card.dataset.brand || '').toLowerCase();

      const priceOk =
        selectedRanges.length === 0 ||
        selectedRanges.some(([minP, maxP]) => price >= minP && price <= maxP);
      const brandOk =
        selectedBrands.length === 0 ||
        selectedBrands.some((b) => brand.includes(b));

      const show = priceOk && brandOk;
      card.hidden = !show;
      if (show) visibleCount += 1;
    });

    const hasFilters = selectedRanges.length > 0 || selectedBrands.length > 0;
    resetButtons.forEach((btn) => {
      if (btn.closest('[data-kmb-filter-empty]')) return;
      btn.hidden = !hasFilters;
    });
    if (emptyEl) emptyEl.hidden = visibleCount > 0;
    if (countEl) {
      const nextCount = String(visibleCount);
      countEl.textContent = nextCount;
    }
  };

  priceBoxes.forEach((cb) => cb.addEventListener('change', applyFilter));
  brandBoxes.forEach((cb) => cb.addEventListener('change', applyFilter));

  resetButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      priceBoxes.forEach((cb) => {
        cb.checked = false;
      });
      brandBoxes.forEach((cb) => {
        cb.checked = false;
      });
      applyFilter();
    });
  });

  if (grid && cards.length) {
    sortButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const mode = btn.getAttribute('data-kmb-sort') || 'default';
        sortButtons.forEach((b) => b.classList.toggle('is-active', b === btn));
        const sorted = [...cards].sort((a, b) => {
          if (mode === 'az') {
            return (a.dataset.title || '').localeCompare(b.dataset.title || '', 'vi');
          }
          if (mode === 'za') {
            return (b.dataset.title || '').localeCompare(a.dataset.title || '', 'vi');
          }
          if (mode === 'price-asc') {
            return (parseInt(a.dataset.price || '0', 10) || 0) - (parseInt(b.dataset.price || '0', 10) || 0);
          }
          if (mode === 'price-desc') {
            return (parseInt(b.dataset.price || '0', 10) || 0) - (parseInt(a.dataset.price || '0', 10) || 0);
          }
          return (parseInt(a.dataset.order || '0', 10) || 0) - (parseInt(b.dataset.order || '0', 10) || 0);
        });
        sorted.forEach((el) => grid.appendChild(el));
      });
    });
  }

  document.querySelectorAll('[data-kmb-seo-expand]').forEach((box) => {
    const more = box.querySelector('[data-kmb-seo-more]');
    const btn = box.querySelector('[data-kmb-seo-btn]');
    if (!more || !btn) return;
    btn.addEventListener('click', () => {
      const expanding = more.hidden;
      more.hidden = !expanding;
      btn.setAttribute('aria-expanded', expanding ? 'true' : 'false');
      const labelAttr = expanding ? 'data-expand-label' : 'data-collapse-label';
      const nextText = btn.getAttribute(labelAttr);
      if (nextText) btn.textContent = nextText;
    });
  });
}

function initBranchLocator() {
  document.querySelectorAll('[data-kmb-branch-locator]').forEach((root) => {
    const citySelect = root.querySelector('[data-kmb-branch-city]');
    const searchInput = root.querySelector('[data-kmb-branch-search]');
    const cards = Array.from(root.querySelectorAll('[data-kmb-branch-card]'));
    const emptyEl = root.querySelector('[data-kmb-branch-empty]');

    const activeName = root.querySelector('[data-kmb-active-name]');
    const activeAddress = root.querySelector('[data-kmb-active-address]');
    const activeHours = root.querySelector('[data-kmb-active-hours]');
    const activeCoords = root.querySelector('[data-kmb-active-coords]');
    const activePhone = root.querySelector('[data-kmb-active-phone]');
    const activePhoneLink = root.querySelector('[data-kmb-active-phone-link]');

    if (citySelect) {
      const seen = new Set(['']);
      Array.from(citySelect.querySelectorAll('option')).forEach((opt) => {
        if (seen.has(opt.value)) {
          if (opt.value !== '') opt.remove();
        } else {
          seen.add(opt.value);
        }
      });
    }

    const selectCard = (card) => {
      cards.forEach((c) => c.classList.toggle('is-selected', c === card));
      const nm = card.getAttribute('data-name') || '';
      const ad = card.getAttribute('data-address') || '';
      const hr = card.getAttribute('data-hours') || '';
      const lt = card.getAttribute('data-lat') || '';
      const lg = card.getAttribute('data-lng') || '';
      const co = [lt, lg].filter(Boolean).join(', ');
      if (activeName) activeName.textContent = nm;
      if (activeAddress) activeAddress.textContent = ad;
      if (activeHours) activeHours.textContent = hr;
      if (activeCoords) activeCoords.textContent = co;
      const ph = card.getAttribute('data-phone') || '1900 8868';
      if (activePhone) activePhone.textContent = ph;
      if (activePhoneLink) activePhoneLink.setAttribute('href', `tel:${ph.replace(/\s+/g, '')}`);
    };

    const filterCards = () => {
      const city = (citySelect ? citySelect.value : '').trim().toLowerCase();
      const q = (searchInput ? searchInput.value : '').trim().toLowerCase();
      let shown = 0;
      cards.forEach((card) => {
        const cCity = (card.dataset.city || '').toLowerCase();
        const cName = (card.dataset.name || '').toLowerCase();
        const cAddr = (card.dataset.address || '').toLowerCase();
        const okCity = !city || cCity === city;
        const okSearch = !q || cName.includes(q) || cAddr.includes(q) || cCity.includes(q);
        const match = okCity && okSearch;
        card.hidden = !match;
        if (match) shown += 1;
      });
      if (emptyEl) emptyEl.hidden = shown > 0;
    };

    cards.forEach((card) => {
      const btn = card.querySelector('[data-kmb-select-branch]');
      if (btn) {
        btn.addEventListener('click', () => selectCard(card));
      }
      card.addEventListener('click', (event) => {
        if (event.target instanceof Element && event.target.closest('a')) return;
        selectCard(card);
      });
    });

    if (citySelect) citySelect.addEventListener('change', filterCards);
    if (searchInput) searchInput.addEventListener('input', filterCards);
  });
}

function initEagerHiddenMedia() {
  document.querySelectorAll('main img[loading="lazy"]').forEach((img) => {
    img.loading = 'eager';
  });
}

function initAll() {
  initEagerHiddenMedia();
  initMenuEnhancements();
  initCarousels();
  initProductGalleries();
  initNewsletters();
  initFooterAccordions();
  initCatalogFilters();
  initBranchLocator();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAll);
} else {
  initAll();
}
