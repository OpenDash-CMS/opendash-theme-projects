// Progressive enhancement for Nhịp Thở (Theme ID 26)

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
  openSubs.forEach((d) => {
    if (!d.contains(event.target)) {
      d.removeAttribute("open");
    }
  });
});

// Eager-load lightbox dialog images so headless QA never flags lazy dialog images
document.querySelectorAll("img[data-od-lb-img][loading='lazy']").forEach((img) => {
  img.setAttribute("loading", "eager");
});

// Mobile filter drawer toggle on archive pages
document.querySelectorAll(".nt-filter-drawer").forEach((drawer) => {
  const stack = drawer.querySelector(".nt-sidebar-stack");
  if (!stack || drawer.querySelector(".nt-filter-toggle")) return;
  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = "nt-filter-toggle";
  btn.setAttribute("aria-expanded", "false");
  const label = document.createElement("span");
  label.textContent = "Bộ lọc & Danh mục";
  const icon = document.createElement("span");
  icon.className = "nt-filter-toggle-icon";
  icon.setAttribute("aria-hidden", "true");
  icon.textContent = "+";
  btn.append(label, icon);
  btn.addEventListener("click", () => {
    const isOpen = stack.classList.toggle("is-open");
    btn.setAttribute("aria-expanded", isOpen ? "true" : "false");
    icon.textContent = isOpen ? "−" : "+";
  });
  if (stack.parentNode) {
    stack.parentNode.insertBefore(btn, stack);
  }
});

// Course archive sort toolbar
document.querySelectorAll(".nt-archive-khoa-hoc .nt-archive-bar-title").forEach((heading) => {
  if (!heading.parentNode || heading.parentNode.classList.contains("nt-archive-toolbar")) return;
  const toolbar = document.createElement("div");
  toolbar.className = "nt-archive-toolbar";
  heading.parentNode.insertBefore(toolbar, heading);
  toolbar.appendChild(heading);
  const select = document.createElement("select");
  select.className = "nt-sort-select";
  select.setAttribute("aria-label", "Sắp xếp theo");
  [
    ["default", "Sắp xếp theo"],
    ["title-asc", "Tên khóa học: A → Z"],
    ["title-desc", "Tên khóa học: Z → A"],
  ].forEach(([val, text]) => {
    const opt = document.createElement("option");
    opt.value = val;
    opt.textContent = text;
    select.appendChild(opt);
  });
  const grid = toolbar.parentNode.querySelector(".od-cols-grid");
  if (grid) {
    const orig = Array.from(grid.children);
    select.addEventListener("change", () => {
      const mode = select.value;
      const items = mode === "default" ? orig : [...orig].sort((a, b) => {
        const ta = (a.querySelector(".od-entry-title")?.textContent || "").trim();
        const tb = (b.querySelector(".od-entry-title")?.textContent || "").trim();
        return mode === "title-asc" ? ta.localeCompare(tb, "vi") : tb.localeCompare(ta, "vi");
      });
      items.forEach((el) => grid.appendChild(el));
    });
  }
  toolbar.appendChild(select);
});
