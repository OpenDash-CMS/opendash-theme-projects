// Máy Trạm progressive UI enhancements (0 external dependencies)
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (openSubs.length) {
    openSubs.forEach((d) => d.removeAttribute("open"));
    event.preventDefault();
    event.stopPropagation();
    return;
  }
  const openSidebar = document.querySelectorAll(".mt-cat-sidebar-item.is-open");
  if (openSidebar.length) {
    openSidebar.forEach((li) => li.classList.remove("is-open"));
    event.preventDefault();
  }
});

document.addEventListener("click", (event) => {
  const target = event.target;
  if (!(target instanceof Element)) return;
  if (!target.closest("details.od-menu-sub")) {
    document.querySelectorAll("details.od-menu-sub[open]").forEach((d) => {
      d.removeAttribute("open");
    });
  }
  if (!target.closest(".mt-cat-sidebar")) {
    document.querySelectorAll(".mt-cat-sidebar-item.is-open").forEach((li) => {
      li.classList.remove("is-open");
    });
  }
});

// Eager-load hidden tab/carousel/lightbox images so tab switches and mobile swipes never wait on lazy decode
const promoteDeferredImages = () => {
  document.querySelectorAll("img[loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
  });
};
if (document.readyState !== "loading") {
  promoteDeferredImages();
}

const formatVnd = (minor) => {
  const num = Number(minor) || 0;
  return `${num.toLocaleString("vi-VN")}₫`;
};

const initShowroomLocator = () => {
  document.querySelectorAll("[data-mt-showroom-root]").forEach((root) => {
    const select = root.querySelector("[data-mt-city-select]");
    const findBtn = root.querySelector("[data-mt-find-nearest]");
    const branches = [...root.querySelectorAll("[data-mt-branch-idx]")];
    const panels = [...root.querySelectorAll("[data-mt-map-panel]")];

    const activateBranch = (idx) => {
      branches.forEach((b) => {
        b.classList.toggle("is-active", b.getAttribute("data-mt-branch-idx") === idx);
      });
      panels.forEach((p) => {
        p.hidden = p.getAttribute("data-mt-map-panel") !== idx;
      });
    };

    const filterCity = (cityVal) => {
      let firstVisibleIdx = null;
      branches.forEach((b) => {
        const bCity = b.getAttribute("data-mt-branch-city") || "";
        const match = !cityVal || bCity === cityVal;
        b.hidden = !match;
        if (match && firstVisibleIdx === null) {
          firstVisibleIdx = b.getAttribute("data-mt-branch-idx");
        }
      });
      if (firstVisibleIdx !== null) {
        activateBranch(firstVisibleIdx);
      }
    };

    branches.forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = btn.getAttribute("data-mt-branch-idx");
        if (idx !== null) activateBranch(idx);
      });
    });

    if (select) {
      select.addEventListener("change", () => filterCity(select.value));
    }
    if (findBtn && select) {
      findBtn.addEventListener("click", () => filterCity(select.value));
    }
  });
};

const initPcBuilder = () => {
  document.querySelectorAll("[data-mt-pc-builder]").forEach((root) => {
    const chosen = new Map();
    const emptyNote = root.querySelector("[data-mt-pcb-empty]");
    const sumList = root.querySelector("[data-mt-pcb-sum-list]");
    const totalEl = root.querySelector("[data-mt-pcb-total]");
    const addAllBtn = root.querySelector("[data-mt-pcb-add-all]");
    const printBtn = root.querySelector("[data-mt-pcb-print]");
    const statusEl = root.querySelector("[data-mt-pcb-status]");

    const syncSummary = () => {
      let total = 0;
      let count = 0;
      chosen.forEach((item) => {
        total += Number(item.price) || 0;
        count += 1;
      });
      if (emptyNote) emptyNote.hidden = count > 0;
      if (sumList) sumList.hidden = count === 0;
      if (totalEl) totalEl.textContent = formatVnd(total);
      if (addAllBtn) addAllBtn.disabled = count === 0;
    };

    root.querySelectorAll("[data-mt-pcb-open]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-mt-pcb-open");
        const dlg = root.querySelector(`[data-mt-pcb-dialog="${slot}"]`);
        if (dlg && typeof dlg.showModal === "function") dlg.showModal();
      });
    });

    root.querySelectorAll("[data-mt-pcb-close]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-mt-pcb-close");
        const dlg = root.querySelector(`[data-mt-pcb-dialog="${slot}"]`);
        if (dlg && dlg.open) dlg.close();
      });
    });

    root.querySelectorAll("[data-mt-pcb-pick]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-slot");
        const vid = Number(btn.getAttribute("data-vid") || "0");
        const price = Number(btn.getAttribute("data-price") || "0");
        const title = btn.getAttribute("data-title") || "";
        const priceFmt = btn.getAttribute("data-price-fmt") || formatVnd(price);
        if (!slot || !vid) return;

        chosen.set(slot, { vid, price, title, priceFmt });
        const pickedLabel = root.querySelector(`[data-mt-pcb-picked="${slot}"]`);
        const clearBtn = root.querySelector(`[data-mt-pcb-clear="${slot}"]`);
        const sumItem = root.querySelector(`[data-mt-pcb-sum-item="${slot}"]`);
        const sumName = root.querySelector(`[data-mt-pcb-sum-name="${slot}"]`);
        const sumPrice = root.querySelector(`[data-mt-pcb-sum-price="${slot}"]`);
        if (pickedLabel) {
          pickedLabel.textContent = title;
          pickedLabel.hidden = false;
        }
        if (clearBtn) clearBtn.hidden = false;
        if (sumName) sumName.textContent = title;
        if (sumPrice) sumPrice.textContent = priceFmt;
        if (sumItem) sumItem.hidden = false;

        const dlg = root.querySelector(`[data-mt-pcb-dialog="${slot}"]`);
        if (dlg && dlg.open) dlg.close();
        syncSummary();
      });
    });

    root.querySelectorAll("[data-mt-pcb-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const slot = btn.getAttribute("data-mt-pcb-clear");
        if (!slot) return;
        chosen.delete(slot);
        const pickedLabel = root.querySelector(`[data-mt-pcb-picked="${slot}"]`);
        const sumItem = root.querySelector(`[data-mt-pcb-sum-item="${slot}"]`);
        if (pickedLabel) pickedLabel.hidden = true;
        if (sumItem) sumItem.hidden = true;
        btn.hidden = true;
        syncSummary();
      });
    });

    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    if (addAllBtn) {
      addAllBtn.addEventListener("click", async () => {
        if (!chosen.size) return;
        addAllBtn.disabled = true;
        for (const item of chosen.values()) {
          await fetch("/api/public/commerce/cart/items", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ variant_id: item.vid, qty: 1 }),
          }).catch(() => null);
        }
        if (statusEl) {
          statusEl.textContent = statusEl.getAttribute("data-ok-text") || "";
          statusEl.hidden = false;
        }
        window.location.href = "/cart";
      });
    }
  });
};

document.addEventListener("DOMContentLoaded", () => {
  promoteDeferredImages();
  initShowroomLocator();
  initPcBuilder();

  // Sync top promo link clicks on banner wrapper
  document.querySelectorAll(".mt-top-promo-banner").forEach((banner) => {
    const link = banner.querySelector("a[href]");
    if (!link) return;
    banner.style.cursor = "pointer";
    banner.addEventListener("click", (ev) => {
      if (ev.target instanceof Element && ev.target.closest("a, button")) return;
      window.location.href = link.getAttribute("href") || "/gaming-deal";
    });
  });

  // Add subtle accessible support for mobile category horizontal scroll
  document.querySelectorAll(".mt-cat-sidebar-item.has-sub > a").forEach((a) => {
    a.addEventListener("focus", () => {
      const li = a.closest(".mt-cat-sidebar-item");
      document.querySelectorAll(".mt-cat-sidebar-item.is-open").forEach((other) => {
        if (other !== li) other.classList.remove("is-open");
      });
      if (li) li.classList.add("is-open");
    });
  });
});
