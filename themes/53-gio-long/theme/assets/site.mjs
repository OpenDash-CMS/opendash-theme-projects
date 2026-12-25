document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => d.removeAttribute("open"));
  event.preventDefault();
  event.stopPropagation();
});

document.addEventListener("click", (event) => {
  const openSubs = document.querySelectorAll("details.od-menu-sub[open]");
  if (!openSubs.length) return;
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

const forceEagerSliderImages = () => {
  document.querySelectorAll("img[data-od-lb-img][loading='lazy'], .od-product-slider img[loading='lazy']").forEach((img) => {
    img.setAttribute("loading", "eager");
  });
};
forceEagerSliderImages();

document.addEventListener("DOMContentLoaded", () => {
  forceEagerSliderImages();

  document.querySelectorAll("[data-gl-spotlight]").forEach((root) => {
    const slides = [...root.querySelectorAll("[data-gl-spotlight-slide]")];
    const counters = [...root.querySelectorAll("[data-gl-spotlight-counter]")];
    const prevBtn = root.querySelector("[data-gl-spotlight-prev]");
    const nextBtn = root.querySelector("[data-gl-spotlight-next]");
    if (!slides.length) return;
    let idx = 0;
    const render = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((el, i) => {
        el.hidden = i !== idx;
      });
      counters.forEach((el, i) => {
        el.hidden = i !== idx;
      });
    };
    prevBtn?.addEventListener("click", () => render(idx - 1));
    nextBtn?.addEventListener("click", () => render(idx + 1));
  });

  document.querySelectorAll("[data-gl-cat-carousel]").forEach((root) => {
    const track = root.querySelector("[data-gl-cat-track]");
    const cards = [...root.querySelectorAll("[data-gl-cat-card]")];
    const dots = [...root.querySelectorAll("[data-gl-cat-dot]")];
    if (!track || !cards.length) return;
    const setActive = (activeIdx) => {
      cards.forEach((c, i) => c.classList.toggle("is-featured", i === activeIdx));
      dots.forEach((d, i) => d.setAttribute("aria-current", i === activeIdx ? "true" : "false"));
    };
    const centerFeatured = () => {
      if (window.innerWidth >= 768) return;
      const feat = cards.find((c) => c.classList.contains("is-featured"));
      if (!feat) return;
      const tRect = track.getBoundingClientRect();
      const cRect = feat.getBoundingClientRect();
      if (!tRect.width || !cRect.width) return;
      const delta = (cRect.left + cRect.width / 2) - (tRect.left + tRect.width / 2);
      const prevSnap = track.style.scrollSnapType;
      track.style.scrollSnapType = "none";
      track.scrollLeft = Math.max(0, track.scrollLeft + delta);
      requestAnimationFrame(() => {
        track.style.scrollSnapType = prevSnap;
      });
    };
    centerFeatured();
    requestAnimationFrame(centerFeatured);
    window.addEventListener("load", centerFeatured, { once: true });
    dots.forEach((dot, i) => {
      dot.addEventListener("click", () => {
        setActive(i);
        cards[i]?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" });
      });
    });
  });

  document.querySelectorAll("[data-gl-news-mosaic]").forEach((root) => {
    const slides = [...root.querySelectorAll("[data-gl-news-slide]")];
    if (!slides.length) return;
    let idx = 0;
    const render = (nextIdx) => {
      idx = (nextIdx + slides.length) % slides.length;
      slides.forEach((el, i) => {
        el.hidden = i !== idx;
      });
    };
    root.querySelectorAll("[data-gl-news-prev]").forEach((btn) => {
      btn.addEventListener("click", () => render(idx - 1));
    });
    root.querySelectorAll("[data-gl-news-next]").forEach((btn) => {
      btn.addEventListener("click", () => render(idx + 1));
    });
  });

  document.querySelectorAll("[data-gl-video-reels]").forEach((root) => {
    const prevBtn = root.querySelector("[data-gl-video-prev]");
    const nextBtn = root.querySelector("[data-gl-video-next]");
    const track = root.querySelector("[data-gl-video-track]");
    if (track && prevBtn && nextBtn) {
      prevBtn.addEventListener("click", () => track.scrollBy({ left: -280, behavior: "smooth" }));
      nextBtn.addEventListener("click", () => track.scrollBy({ left: 280, behavior: "smooth" }));
    }

    root.querySelectorAll("[data-gl-video-open]").forEach((trigger) => {
      trigger.addEventListener("click", (e) => {
        if (e.target.closest("button[data-gl-video-open]") && trigger.tagName !== "BUTTON") return;
        const card = trigger.closest("[data-gl-video-card]");
        const dialog = card?.querySelector("dialog[data-gl-video-dialog]");
        dialog?.showModal();
      });
    });

    root.querySelectorAll("dialog[data-gl-video-dialog]").forEach((dialog) => {
      const closeBtn = dialog.querySelector("[data-gl-vdlg-close]");
      closeBtn?.addEventListener("click", () => dialog.close());
      dialog.addEventListener("click", (e) => {
        if (e.target === dialog) dialog.close();
      });
    });
  });

  document.querySelectorAll("[data-gl-store-locator]").forEach((root) => {
    const select = root.querySelector("[data-gl-store-city]");
    const cards = [...root.querySelectorAll("[data-gl-store-card]")];
    const empty = root.querySelector("[data-gl-store-empty]");
    if (!select || !cards.length) return;
    select.addEventListener("change", () => {
      const val = select.value;
      let shown = 0;
      cards.forEach((c) => {
        const match = !val || c.dataset.city === val;
        c.hidden = !match;
        if (match) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  if (window.innerWidth < 768) {
    document.querySelectorAll(".gl-site-footer .gl-ftr-col-links").forEach((col) => {
      const h3 = col.querySelector("h3");
      const menu = col.querySelector(".od-menu");
      if (!h3 || !menu) return;
      col.classList.add("is-collapsed");
      h3.setAttribute("role", "button");
      h3.setAttribute("tabindex", "0");
      h3.setAttribute("aria-expanded", "false");
      const toggle = () => {
        const open = h3.getAttribute("aria-expanded") === "true";
        h3.setAttribute("aria-expanded", open ? "false" : "true");
        col.classList.toggle("is-collapsed", open);
      };
      h3.addEventListener("click", toggle);
      h3.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          toggle();
        }
      });
    });
  }
});
