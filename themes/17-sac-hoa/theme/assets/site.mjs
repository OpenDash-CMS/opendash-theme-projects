(() => {
  const closeOpenSubmenus = () => {
    const openSubs = document.querySelectorAll('details.od-menu-sub[open]');
    if (!openSubs.length) return false;
    openSubs.forEach((d) => d.removeAttribute('open'));
    return true;
  };

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    if (closeOpenSubmenus()) {
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    const searchPop = document.querySelector('.sh-header-search-pop[data-open="1"]');
    if (searchPop) {
      searchPop.setAttribute('data-open', '0');
      searchPop.hidden = true;
      const toggleBtn = document.querySelector('[data-sh-search-toggle]');
      if (toggleBtn) {
        toggleBtn.setAttribute('aria-expanded', 'false');
        toggleBtn.focus();
      }
      event.preventDefault();
      event.stopPropagation();
    }
  });

  document.addEventListener('click', (event) => {
    const target = event.target instanceof Element ? event.target : null;
    if (target && !target.closest('details.od-menu-sub')) {
      closeOpenSubmenus();
    }
    const searchToggle = target?.closest('[data-sh-search-toggle]');
    if (searchToggle) {
      const wrap = searchToggle.closest('.sh-header-tools');
      const pop = wrap?.querySelector('.sh-header-search-pop');
      if (pop) {
        const nextOpen = pop.getAttribute('data-open') !== '1';
        pop.setAttribute('data-open', nextOpen ? '1' : '0');
        pop.hidden = !nextOpen;
        searchToggle.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
        if (nextOpen) {
          const input = pop.querySelector('input[type="search"], input[type="text"], input');
          input?.focus();
        }
      }
      return;
    }
    if (target && !target.closest('.sh-header-search-wrap')) {
      const pop = document.querySelector('.sh-header-search-pop[data-open="1"]');
      if (pop) {
        pop.setAttribute('data-open', '0');
        pop.hidden = true;
        const btn = document.querySelector('[data-sh-search-toggle]');
        btn?.setAttribute('aria-expanded', 'false');
      }
    }
    const backTop = target?.closest('[data-sh-back-top]');
    if (backTop) {
      event.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  });

  // Ensure closed gallery lightbox, slider, and horizontal scroll strip images load eagerly.
  document.querySelectorAll('img[data-od-lb-img][loading="lazy"], .od-slider img[loading="lazy"], .sh-brands-sec img[loading="lazy"], .sh-sale-sec img[loading="lazy"]').forEach((img) => {
    img.setAttribute('loading', 'eager');
    img.loading = 'eager';
  });

  // Collapsible footer "Chính sách" section on mobile (<=767px) without mutating DOM text/HTML.
  document.querySelectorAll('.sh-footer-col-links').forEach((col) => {
    const heading = col.querySelector('h3');
    if (!heading || col.dataset.shAccReady) return;
    col.dataset.shAccReady = '1';
    col.classList.add('is-collapsed');
    heading.setAttribute('role', 'button');
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      const collapsed = col.classList.toggle('is-collapsed');
      heading.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
    };
    heading.addEventListener('click', toggle);
    heading.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });

  // Auto-submit Shop and Category sort selector on change while preserving button fallback.
  document.querySelectorAll('.sh-shop-main [data-block-id="core/product-sort"] select[name="sort"], select.sh-tax-sort-select[name="sort"]').forEach((sel) => {
    sel.addEventListener('change', () => {
      sel.form?.requestSubmit ? sel.form.requestSubmit() : sel.form?.submit();
    });
  });

  // Expand taxonomy filter details into sidebar panel on desktop without mutating DOM markup.
  if (window.matchMedia('(min-width: 1024px)').matches) {
    document.querySelectorAll('.od-commerce-taxonomy-archive [data-od-facets] details').forEach((det) => {
      det.open = true;
    });
  }

  // Keep /shop product-filters checkboxes expanded on mobile after commerce script runs.
  const openShopFilters = () => {
    document.querySelectorAll('.sh-sidebar-filter-box [data-block-id="core/product-filters"] details').forEach((det) => {
      det.open = true;
    });
  };
  openShopFilters();
  requestAnimationFrame(openShopFilters);
  window.addEventListener('load', openShopFilters);
})();
