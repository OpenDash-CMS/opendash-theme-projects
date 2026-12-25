/* Progressive enhancement for Lò Bánh Nhỏ theme */

function initHeaderSubmenuEscape() {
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
    if (target.closest("details.od-menu-sub")) return;
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
      d.removeAttribute("open");
    });
  });
}

function initLightboxImageLoad() {
  document.querySelectorAll("#main-content img[loading='lazy'], img[data-od-lb-img][loading='lazy']").forEach((img) => {
    img.loading = "eager";
    img.removeAttribute("loading");
  });
}

function initStoreLocatorFilter() {
  const roots = document.querySelectorAll("[data-lbn-store-locator]");
  roots.forEach((root) => {
    const provinceSel = root.querySelector("[data-lbn-province]");
    const districtSel = root.querySelector("[data-lbn-district]");
    const cards = [...root.querySelectorAll("[data-lbn-store-card]")];
    const emptyNote = root.querySelector("[data-lbn-store-empty]");
    if (!provinceSel || !cards.length) return;

    const applyFilter = () => {
      const prov = provinceSel.value;
      const dist = districtSel ? districtSel.value : "";
      let visibleCount = 0;
      cards.forEach((card) => {
        const matchProv = !prov || card.dataset.province === prov;
        const matchDist = !dist || card.dataset.district === dist;
        const show = matchProv && matchDist;
        card.hidden = !show;
        if (show) visibleCount += 1;
      });
      if (emptyNote) emptyNote.hidden = visibleCount > 0;
    };

    provinceSel.addEventListener("change", () => {
      if (districtSel) districtSel.value = "";
      applyFilter();
    });
    if (districtSel) {
      districtSel.addEventListener("change", applyFilter);
    }
  });
}

function initMobileFilterDrawer() {
  const toggles = [...document.querySelectorAll("[data-lbn-filter-toggle]")];
  if (!toggles.length) return;
  toggles.forEach((btn) => {
    const targetId = btn.getAttribute("aria-controls");
    const panel = targetId
      ? (document.getElementById(targetId) || document.querySelector('[data-node-id="' + targetId + '"]'))
      : null;
    if (!panel) return;
    btn.addEventListener("click", () => {
      const next = !panel.classList.contains("is-open");
      panel.classList.toggle("is-open", next);
      btn.setAttribute("aria-expanded", next ? "true" : "false");
    });
  });
}

initHeaderSubmenuEscape();
initLightboxImageLoad();
initStoreLocatorFilter();
initMobileFilterDrawer();
