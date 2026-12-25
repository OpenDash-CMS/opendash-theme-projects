export function initGlossDetailing(root = document) {
  // 1. Close open menu sub-dropdowns on Escape or outside click
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Escape') return;
    const openSubs = document.querySelectorAll('details.od-menu-sub[open]');
    if (!openSubs.length) return;
    openSubs.forEach((d) => d.removeAttribute('open'));
    event.preventDefault();
    event.stopPropagation();
  });

  document.addEventListener('click', (event) => {
    const openSubs = document.querySelectorAll('details.od-menu-sub[open]');
    openSubs.forEach((d) => {
      if (!d.contains(event.target)) {
        d.removeAttribute('open');
      }
    });
  });

  // 2. Interactive Before / After Comparison Sliders
  root.querySelectorAll('[data-gd-ba-stage]').forEach((stage) => {
    const handle = stage.querySelector('[data-gd-ba-handle]');
    if (!handle) return;

    const setPercent = (pct) => {
      const clamped = Math.max(5, Math.min(95, Math.round(pct)));
      stage.style.setProperty('--ba-pos', `${clamped}%`);
      handle.setAttribute('aria-valuenow', String(clamped));
    };

    const updateFromClientX = (clientX) => {
      const rect = stage.getBoundingClientRect();
      if (!rect.width) return;
      const pct = ((clientX - rect.left) / rect.width) * 100;
      setPercent(pct);
    };

    let dragging = false;
    stage.addEventListener('pointerdown', (e) => {
      dragging = true;
      updateFromClientX(e.clientX);
      if (handle.setPointerCapture) {
        try { handle.setPointerCapture(e.pointerId); } catch {}
      }
    });

    window.addEventListener('pointermove', (e) => {
      if (!dragging) return;
      updateFromClientX(e.clientX);
    });

    window.addEventListener('pointerup', () => {
      dragging = false;
    });

    handle.addEventListener('keydown', (e) => {
      const cur = Number(handle.getAttribute('aria-valuenow') || '50');
      if (e.key === 'ArrowLeft') {
        setPercent(cur - 5);
        e.preventDefault();
      } else if (e.key === 'ArrowRight') {
        setPercent(cur + 5);
        e.preventDefault();
      }
    });
  });

  // 3. Accessible ARIA Category Tabs for Care Products
  root.querySelectorAll('[data-gd-tabs-root]').forEach((tabsRoot) => {
    const tabs = [...tabsRoot.querySelectorAll('[role="tab"]')];
    const panels = [...tabsRoot.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;

    const activate = (targetTab) => {
      const targetId = targetTab.getAttribute('aria-controls');
      tabs.forEach((tab) => {
        const active = tab === targetTab;
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.tabIndex = active ? 0 : -1;
      });
      panels.forEach((panel) => {
        const show = panel.id === targetId;
        panel.hidden = !show;
      });
    };

    tabs.forEach((tab, idx) => {
      tab.addEventListener('click', () => activate(tab));
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowRight') {
          activate(tabs[(idx + 1) % tabs.length]);
          tabs[(idx + 1) % tabs.length].focus();
          e.preventDefault();
        } else if (e.key === 'ArrowLeft') {
          activate(tabs[(idx - 1 + tabs.length) % tabs.length]);
          tabs[(idx - 1 + tabs.length) % tabs.length].focus();
          e.preventDefault();
        }
      });
    });
  });

  // 4. Featured News Carousel Controls
  root.querySelectorAll('[data-gd-news-slider]').forEach((slider) => {
    const slides = [...slider.querySelectorAll('[data-gd-news-slide]')];
    if (slides.length <= 1) return;
    let current = 0;

    const showSlide = (nextIdx) => {
      current = (nextIdx + slides.length) % slides.length;
      slides.forEach((el, i) => {
        el.hidden = i !== current;
      });
    };

    slider.querySelectorAll('[data-gd-news-prev]').forEach((btn) => {
      btn.addEventListener('click', () => showSlide(current - 1));
    });
    slider.querySelectorAll('[data-gd-news-next]').forEach((btn) => {
      btn.addEventListener('click', () => showSlide(current + 1));
    });
  });

  // 3B. Category tabs < > prev/next arrow navigation
  root.querySelectorAll('[data-gd-tabs-root]').forEach((tabsRoot) => {
    const tabs = [...tabsRoot.querySelectorAll('[role="tab"]')];
    const panels = [...tabsRoot.querySelectorAll('[role="tabpanel"]')];
    if (!tabs.length || !panels.length) return;
    const prevBtn = tabsRoot.querySelector('[data-gd-tabs-prev]');
    const nextBtn = tabsRoot.querySelector('[data-gd-tabs-next]');
    const stepTab = (delta) => {
      const curIdx = Math.max(0, tabs.findIndex((t) => t.getAttribute('aria-selected') === 'true'));
      const nextIdx = (curIdx + delta + tabs.length) % tabs.length;
      tabs[nextIdx].click();
      tabs[nextIdx].scrollIntoView({ behavior: 'smooth', inline: 'nearest', block: 'nearest' });
    };
    if (prevBtn) prevBtn.addEventListener('click', () => stepTab(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepTab(1));
  });

  // 4B. Mobile footer accordion toggle (CSS collapses on <=767px unless .is-open)
  root.querySelectorAll('.gd-ftr-acc-col').forEach((col) => {
    const heading = col.querySelector('.gd-ftr-col-heading');
    if (!heading) return;
    heading.setAttribute('tabindex', '0');
    heading.setAttribute('role', 'button');
    heading.setAttribute('aria-expanded', 'false');
    const toggle = () => {
      const next = !col.classList.contains('is-open');
      col.classList.toggle('is-open', next);
      heading.setAttribute('aria-expanded', next ? 'true' : 'false');
    };
    heading.addEventListener('click', toggle);
    heading.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        toggle();
        e.preventDefault();
      }
    });
  });

  // 5. Eager-load all lazy images across pages so below-fold sections verify cleanly
  root.querySelectorAll('img[loading="lazy"]').forEach((img) => {
    img.loading = 'eager';
  });

  // 6. Collapsible filter drawer toggle button for products archive on Mobile
  root.querySelectorAll('.gd-prod-filter-col').forEach((col) => {
    const btn = col.querySelector('.gd-filter-drawer-btn');
    if (!btn || btn.dataset.gdBound) return;
    btn.dataset.gdBound = '1';
    btn.addEventListener('click', () => {
      const next = !col.classList.contains('is-open');
      col.classList.toggle('is-open', next);
      btn.setAttribute('aria-expanded', next ? 'true' : 'false');
    });
  });
}

if (typeof document !== 'undefined') {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => initGlossDetailing(), { once: true });
  } else {
    initGlossDetailing();
  }
}

document.querySelectorAll('.gd-proc-car-col img[loading="lazy"], .gd-pricing-icon img[loading="lazy"]').forEach((img) => {
  img.loading = 'eager';
});
