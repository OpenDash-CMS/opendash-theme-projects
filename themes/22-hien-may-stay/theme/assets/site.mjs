// Progressive enhancements for Hiên Mây Stay (zero external dependencies)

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

// Eager-load gallery lightbox and horizontal carousel images so QA never reports lazy naturalWidth=0
document.querySelectorAll("img[data-od-lb-img][loading='lazy'], .hms-main img[loading='lazy']").forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Facility & custom tabs (accessible ARIA tablist controller)
document.querySelectorAll("[data-hms-tabs]").forEach((root) => {
  const tabs = [...root.querySelectorAll('[role="tab"]')];
  const panels = [...root.querySelectorAll('[role="tabpanel"]')];
  if (!tabs.length || !panels.length) return;

  const activate = (idx) => {
    tabs.forEach((tab, i) => {
      const selected = i === idx;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
      tab.classList.toggle("is-active", selected);
    });
    panels.forEach((panel, i) => {
      if (i === idx) {
        panel.removeAttribute("hidden");
        panel.classList.add("is-active");
      } else {
        panel.setAttribute("hidden", "");
        panel.classList.remove("is-active");
      }
    });
  };

  tabs.forEach((tab, idx) => {
    tab.addEventListener("click", () => activate(idx));
    tab.addEventListener("keydown", (e) => {
      let next = null;
      if (e.key === "ArrowRight") next = (idx + 1) % tabs.length;
      else if (e.key === "ArrowLeft") next = (idx - 1 + tabs.length) % tabs.length;
      else if (e.key === "Home") next = 0;
      else if (e.key === "End") next = tabs.length - 1;
      if (next !== null) {
        e.preventDefault();
        activate(next);
        tabs[next].focus();
      }
    });
  });
});

// Smooth scroll to top
document.querySelectorAll("[data-hms-scroll-top]").forEach((btn) => {
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
});

// Mobile footer accordion sections (Posts & Policies)
const mobileFooterMq = window.matchMedia("(max-width: 767px)");
const syncFooterAccordions = () => {
  const isMobile = mobileFooterMq.matches;
  document.querySelectorAll(".hms-footer-acc").forEach((col) => {
    const heading = col.querySelector("h4");
    if (!heading) return;
    if (isMobile) {
      heading.setAttribute("role", "button");
      heading.setAttribute("tabindex", "0");
      heading.setAttribute("aria-expanded", col.classList.contains("is-open") ? "true" : "false");
    } else {
      heading.removeAttribute("role");
      heading.removeAttribute("tabindex");
      heading.removeAttribute("aria-expanded");
    }
  });
};
document.querySelectorAll(".hms-footer-acc").forEach((col) => {
  const heading = col.querySelector("h4");
  if (!heading) return;
  const toggle = () => {
    if (!mobileFooterMq.matches) return;
    const open = col.classList.toggle("is-open");
    heading.setAttribute("aria-expanded", open ? "true" : "false");
  };
  heading.addEventListener("click", toggle);
  heading.addEventListener("keydown", (e) => {
    if ((e.key === "Enter" || e.key === " ") && mobileFooterMq.matches) {
      e.preventDefault();
      toggle();
    }
  });
});
syncFooterAccordions();
mobileFooterMq.addEventListener("change", syncFooterAccordions);

// Archive filter toggle on Mobile + active link highlight
document.querySelectorAll("[data-hms-filter]").forEach((bar) => {
  const btn = bar.querySelector(".hms-filter-toggle");
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  bar.querySelectorAll("[data-filter-path]").forEach((link) => {
    const target = (link.getAttribute("data-filter-path") || "").replace(/\/+$/, "") || "/";
    link.classList.toggle("is-active", target === path);
  });
  if (btn) {
    btn.addEventListener("click", () => {
      const open = bar.classList.toggle("is-open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
  }
});

// Blog sidebar category submenu toggles
document.querySelectorAll(".hms-sidebar-acc-toggle").forEach((btn) => {
  const targetId = btn.getAttribute("aria-controls");
  const panel = targetId ? document.getElementById(targetId) : null;
  if (!panel) return;
  btn.addEventListener("click", () => {
    const isHidden = panel.hasAttribute("hidden");
    if (isHidden) {
      panel.removeAttribute("hidden");
      btn.setAttribute("aria-expanded", "true");
    } else {
      panel.setAttribute("hidden", "");
      btn.setAttribute("aria-expanded", "false");
    }
  });
});

// Room detail gallery carousel controls
document.querySelectorAll("[data-hms-gallery]").forEach((gallery) => {
  const track = gallery.querySelector(".hms-room-gallery-track");
  const prev = gallery.querySelector("[data-gallery-prev]");
  const next = gallery.querySelector("[data-gallery-next]");
  if (!track || !prev || !next) return;
  const step = () => {
    const slide = track.querySelector(".hms-room-gallery-slide");
    return slide ? slide.getBoundingClientRect().width + 8 : 320;
  };
  prev.addEventListener("click", () => {
    if (track.scrollLeft <= 4) {
      track.scrollTo({ left: track.scrollWidth, behavior: "smooth" });
    } else {
      track.scrollBy({ left: -step(), behavior: "smooth" });
    }
  });
  next.addEventListener("click", () => {
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 4) {
      track.scrollTo({ left: 0, behavior: "smooth" });
    } else {
      track.scrollBy({ left: step(), behavior: "smooth" });
    }
  });
});

// Branch directory filter & spotlight selector (pure visibility toggling)
document.querySelectorAll("[data-hms-branches]").forEach((root) => {
  const citySel = root.querySelector("[data-branch-city]");
  const distSel = root.querySelector("[data-branch-district]");
  const items = [...root.querySelectorAll("[data-branch-item]")];
  const panels = [...root.querySelectorAll("[data-branch-panel]")];

  const selectIndex = (idx) => {
    items.forEach((b) => {
      const match = b.getAttribute("data-branch-item") === idx;
      b.classList.toggle("is-active", match);
      b.setAttribute("aria-selected", match ? "true" : "false");
    });
    panels.forEach((p) => {
      const match = p.getAttribute("data-branch-panel") === idx;
      if (match) p.removeAttribute("hidden");
      else p.setAttribute("hidden", "");
    });
  };

  const applyFilter = () => {
    const city = citySel ? citySel.value : "";
    const dist = distSel ? distSel.value : "";
    let firstVisible = null;
    items.forEach((btn) => {
      const okCity = !city || btn.dataset.city === city;
      const okDist = !dist || btn.dataset.district === dist;
      if (okCity && okDist) {
        btn.removeAttribute("hidden");
        if (!firstVisible) firstVisible = btn;
      } else {
        btn.setAttribute("hidden", "");
      }
    });
    const active = items.find((b) => b.classList.contains("is-active") && !b.hasAttribute("hidden"));
    if (!active && firstVisible) {
      selectIndex(firstVisible.getAttribute("data-branch-item"));
    }
  };

  items.forEach((btn) => btn.addEventListener("click", () => selectIndex(btn.getAttribute("data-branch-item"))));
  if (citySel) citySel.addEventListener("change", applyFilter);
  if (distSel) distSel.addEventListener("change", applyFilter);
});
