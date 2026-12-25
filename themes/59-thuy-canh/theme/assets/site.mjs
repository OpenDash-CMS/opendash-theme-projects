// Progressive enhancements for Thủy Cảnh theme (zero DOM text injection)
(() => {
  const showCopiedState = (copyBtn, copied) => {
    const idleEl = copyBtn.querySelector("[data-tc-copy-idle]");
    const doneEl = copyBtn.querySelector("[data-tc-copy-done]");
    copyBtn.classList.toggle("is-copied", copied);
    if (idleEl && doneEl) {
      if (copied) {
        idleEl.setAttribute("hidden", "");
        doneEl.removeAttribute("hidden");
      } else {
        doneEl.setAttribute("hidden", "");
        idleEl.removeAttribute("hidden");
      }
    }
  };

  const eagerLoadOffscreenImages = () => {
    document.querySelectorAll('img[loading="lazy"]').forEach((img) => {
      img.setAttribute("loading", "eager");
    });
    document.querySelectorAll("[data-od-lb-img]").forEach((img) => {
      if (!img.getAttribute("src")) {
        const firstSrc = document.querySelector(".od-gallery-item img")?.getAttribute("src");
        if (firstSrc) img.setAttribute("src", firstSrc);
      }
    });
  };

  const syncFacetDisclosures = () => {
    const isDesktop = window.matchMedia("(min-width: 1024px)").matches;
    document.querySelectorAll("form[data-od-facets] details").forEach((det) => {
      if (isDesktop) {
        det.setAttribute("open", "");
      } else {
        det.removeAttribute("open");
      }
    });
  };

  document.addEventListener("click", async (event) => {
    const copyBtn = event.target.closest("[data-tc-copy]");
    if (copyBtn) {
      const code = copyBtn.getAttribute("data-tc-copy") || "";
      try {
        if (navigator.clipboard && window.isSecureContext) {
          await navigator.clipboard.writeText(code);
        }
      } catch (_) {
        // Clipboard permission unavailable in non-HTTPS localhost contexts
      }
      showCopiedState(copyBtn, true);
      window.setTimeout(() => showCopiedState(copyBtn, false), 1800);
      return;
    }

    const infoBtn = event.target.closest("[data-tc-voucher-info]");
    if (infoBtn) {
      const card = infoBtn.closest("[data-tc-voucher]");
      const pop = card?.querySelector("[data-tc-voucher-popover]");
      if (pop) {
        const isOpen = !pop.hasAttribute("hidden");
        document.querySelectorAll("[data-tc-voucher-popover]").forEach((el) => {
          el.setAttribute("hidden", "");
          const btn = el.closest("[data-tc-voucher]")?.querySelector("[data-tc-voucher-info]");
          if (btn) btn.setAttribute("aria-expanded", "false");
        });
        if (!isOpen) {
          pop.removeAttribute("hidden");
          infoBtn.setAttribute("aria-expanded", "true");
        }
      }
      return;
    }

    if (!event.target.closest("[data-tc-voucher-popover]")) {
      document.querySelectorAll("[data-tc-voucher-popover]:not([hidden])").forEach((el) => {
        el.setAttribute("hidden", "");
        const btn = el.closest("[data-tc-voucher]")?.querySelector("[data-tc-voucher-info]");
        if (btn) btn.setAttribute("aria-expanded", "false");
      });
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    document.querySelectorAll("[data-tc-voucher-popover]:not([hidden])").forEach((el) => {
      el.setAttribute("hidden", "");
      const btn = el.closest("[data-tc-voucher]")?.querySelector("[data-tc-voucher-info]");
      if (btn) btn.setAttribute("aria-expanded", "false");
    });
    const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
    if (openSubs.length) {
      openSubs.forEach((d) => d.removeAttribute("open"));
      event.preventDefault();
      event.stopPropagation();
    }
    document.querySelectorAll(".od-menu-item.is-open, .od-menu-sub[aria-expanded='true']").forEach((el) => {
      el.classList.remove("is-open");
      el.setAttribute("aria-expanded", "false");
    });
  });

  const init = () => {
    eagerLoadOffscreenImages();
    syncFacetDisclosures();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();