// 作品的列表模式：寶箱下面的「用列表看」按鈕打開。
// 一載入就把 data/projects.json 排成卡片（先藏起來），搜尋引擎讀得到作品文字，按下按鈕也不用等。
(() => {
  const section = document.getElementById("project-list");
  const toggle = document.querySelector(".project-list-toggle");
  if (!section || !toggle) return;
  const groupsEl = section.querySelector(".plist-groups");
  const langNames = { python: "Python", dart: "Dart", react: "React", kotlin: "Kotlin", html: "HTML", java: "Java", unity: "Unity" };

  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text) e.textContent = text;
    return e;
  };

  function card(p) {
    const c = el("article", "plist-card");
    const head = el("div", "plist-head");
    const icon = el("img", "plist-icon");
    icon.src = p.icon || `images/lang/${p.lang}.svg`;
    icon.alt = "";
    icon.loading = "lazy";
    if (p.iconBg) icon.style.background = p.iconBg;
    if (!p.icon) icon.classList.add("is-lang");
    head.append(icon, el("h4", "", p.name));
    c.append(head, el("p", "plist-desc", p.desc));

    const foot = el("div", "plist-foot");
    const lang = el("span", "plist-lang");
    const langIcon = el("img");
    langIcon.src = `images/lang/${p.lang}.svg`;
    langIcon.alt = "";
    lang.append(langIcon, langNames[p.lang] || p.lang);
    const links = el("div", "plist-links");
    const noLink = p.note || (p.private && "程式碼暫不公開"); // 同 chest.js
    if (noLink) links.append(el("span", "plist-private", noLink));
    for (const link of p.links) {
      const a = el("a", "", link.label);
      a.href = link.url;
      a.target = "_blank";
      a.rel = "noopener";
      links.append(a);
    }
    foot.append(lang, links);
    c.append(foot);
    return c;
  }

  fetch("data/projects.json")
    .then((r) => r.json())
    .then((groups) => {
      groupsEl.replaceChildren(
        ...groups.map((g) => {
          const wrap = el("div", "plist-group");
          wrap.append(el("h3", "plist-category", `${g.category}`));
          const grid = el("div", "plist-grid");
          grid.append(...g.projects.map(card));
          wrap.append(grid);
          return wrap;
        })
      );
    })
    .catch(() => groupsEl.replaceChildren(el("p", "plist-error", "作品清單載入失敗，請重新整理再試一次。")));

  function setOpen(open, scroll) {
    section.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".label").textContent = open ? "收起列表" : "用列表看所有作品";
    if (open && scroll) {
      const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
      section.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "start" });
    }
  }

  // 網址 #project-list 直接打開列表（可以分享這個連結）
  const fromHash = () => location.hash === "#project-list" && setOpen(true, true);
  window.addEventListener("hashchange", fromHash);
  fromHash();

  toggle.addEventListener("click", () => setOpen(section.hidden, true));
  section.querySelector(".plist-close").addEventListener("click", () => {
    setOpen(false);
    toggle.focus({ preventScroll: true });
    document.getElementById("chest-section").scrollIntoView({ block: "start" });
  });
})();
