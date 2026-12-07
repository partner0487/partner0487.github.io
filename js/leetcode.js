// 興趣頁的 LeetCode 區塊：讀 data/leetcode.json（scripts/leetcode.py 每天更新），
// 畫出難度圓環、提交熱力圖、標籤長條、可以篩選的題目列表
(() => {
  const root = document.getElementById("leetcode");
  if (!root) return;

  const DIFF = { Easy: ["easy", "簡單"], Medium: ["medium", "中等"], Hard: ["hard", "困難"] };
  const PAGE = 10; // 題目列表一開始顯示幾題
  const fmt = (n) => n.toLocaleString("en-US");
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text !== undefined) e.textContent = text;
    return e;
  };
  const $ = (sel) => root.querySelector(sel);

  fetch("data/leetcode.json")
    .then((r) => r.json())
    .then(render)
    .catch(() => {
      $(".lc-inner").replaceChildren(el("p", "lc-empty lc-wide", "LeetCode 資料載入失敗，請重新整理再試一次。"));
    });

  function render(d) {
    ring(d);
    stats(d);
    heatmap(d.calendar);
    const list = problems(d.problems);
    tags(d.tags, list);
  }

  // ---- 難度圓環：三段弧接在一起，中間寫總題數 ----
  function ring(d) {
    const NS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(NS, "svg");
    svg.setAttribute("viewBox", "0 0 120 120");
    svg.setAttribute("aria-hidden", "true");
    const r = 52;
    const C = 2 * Math.PI * r;
    const add = (cls, color, len, offset) => {
      const c = document.createElementNS(NS, "circle");
      c.setAttribute("cx", 60);
      c.setAttribute("cy", 60);
      c.setAttribute("r", r);
      c.setAttribute("class", cls);
      if (color) {
        c.style.stroke = color;
        c.setAttribute("stroke-dasharray", `${Math.max(len - 3, 0)} ${C}`); // 段和段之間留一點縫
        c.setAttribute("stroke-dashoffset", -offset);
        c.setAttribute("stroke-linecap", "round");
      }
      svg.append(c);
    };
    add("track");
    let offset = 0;
    for (const [key, [cls]] of Object.entries(DIFF)) {
      const len = (d.solved[cls] / d.solved.all) * C;
      if (len > 0) add("", `var(--${cls})`, len, offset);
      offset += len;
    }
    const center = el("div", "lc-ring-center");
    center.append(el("strong", "", d.solved.all), el("span", "", "題已解"));
    $(".lc-ring").replaceChildren(svg, center);

    const legend = $(".lc-legend");
    legend.replaceChildren(
      ...Object.entries(DIFF).map(([, [cls, name]]) => {
        const li = el("li");
        const bar = el("span", "bar");
        const fill = el("i");
        fill.style.width = `${(d.solved[cls] / d.solved.all) * 100}%`;
        fill.style.background = `var(--${cls})`;
        bar.append(fill);
        const num = el("span", "num");
        num.append(el("b", "", d.solved[cls]), ` / ${fmt(d.questions[cls])}`);
        li.append(el("span", `name lc-${cls}`, name), bar, num);
        return li;
      })
    );
  }

  function stats(d) {
    const items = [
      [`${d.acceptance}%`, "提交通過率"],
      [d.calendar.activeDays, "有寫題的天數"],
      [`${d.calendar.maxStreak} 天`, "最長連續"],
      [fmt(d.submissions), "總提交次數"],
    ];
    $(".lc-stats").replaceChildren(
      ...items.map(([value, label]) => {
        const s = el("div", "lc-stat");
        s.append(el("strong", "", value), el("span", "", label));
        return s;
      })
    );
    $(".lc-profile-link").href = `https://leetcode.com/u/${d.username}/`;
  }

  // ---- 熱力圖：最近 53 週，一欄一週（週日在最上面），最右邊是這週 ----
  function heatmap(cal) {
    const days = cal.days;
    const today = new Date();
    const key = (t) => t.toISOString().slice(0, 10);
    const end = new Date(Date.UTC(today.getFullYear(), today.getMonth(), today.getDate()));
    const start = new Date(end);
    start.setUTCDate(start.getUTCDate() - 52 * 7 - end.getUTCDay()); // 往回推到 53 週前的週日
    const level = (n) => (!n ? 0 : n <= 1 ? 1 : n <= 3 ? 2 : n <= 6 ? 3 : 4);

    const grid = $(".lc-heat");
    const cells = [];
    let lastMonth = -1;
    let total = 0;
    for (let t = new Date(start), col = 1; t <= end; col++) {
      // 每欄開頭：這週裡有換月份就標月份
      const m = t.getUTCMonth();
      if (m !== lastMonth && t.getUTCDate() <= 7) {
        const label = el("span", "m", `${m + 1}月`);
        label.style.gridColumn = col;
        cells.push(label);
        lastMonth = m;
      }
      for (let dow = 0; dow < 7 && t <= end; dow++) {
        const k = key(t);
        const n = days[k] || 0;
        total += n;
        const cell = el("i");
        cell.style.gridColumn = col;
        cell.style.gridRow = dow + 2;
        cell.dataset.l = level(n);
        cell.title = `${k}：${n ? `${n} 次提交` : "沒有提交"}`;
        cells.push(cell);
        t.setUTCDate(t.getUTCDate() + 1);
      }
    }
    grid.replaceChildren(...cells);
    $(".lc-heat-total").textContent = `最近一年提交 ${fmt(total)} 次`;
    const scroll = $(".lc-heat-scroll");
    scroll.scrollLeft = scroll.scrollWidth; // 手機放不下時，先看到最近的
  }

  // ---- 題目列表 ----
  function problems(all) {
    const state = { diff: "all", tag: "", q: "", shown: PAGE };
    const listEl = $(".lc-list");
    const more = $(".lc-more");
    const count = $(".lc-count");
    const tagSelect = $(".lc-tag-select");

    // 標籤下拉選單：依題數排
    const tagCount = {};
    all.forEach((p) => p.tags.forEach((t) => (tagCount[t] = (tagCount[t] || 0) + 1)));
    const opts = Object.entries(tagCount).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
    tagSelect.append(...opts.map(([t, n]) => new Option(`${t}（${n}）`, t)));

    function row(p) {
      const li = el("li", "lc-row");
      const main = el("div");
      const a = el("a", "title", p.title);
      a.href = `https://leetcode.com/problems/${p.slug}/`;
      a.target = "_blank";
      a.rel = "noopener";
      main.append(a);
      if (p.tags.length) {
        const tags = el("div", "tags");
        tags.append(...p.tags.map((t) => el("span", "", t)));
        main.append(tags);
      }
      const note = [p.approach, p.complexity && `複雜度 ${p.complexity}`].filter(Boolean).join("｜");
      if (note) main.append(el("p", "approach", note));
      const [cls, name] = DIFF[p.difficulty] || ["", p.difficulty];
      const code = el("a", "lc-code", "程式碼");
      code.href = p.code;
      code.target = "_blank";
      code.rel = "noopener";
      const side = el("div", "side");
      side.append(el("span", `lc-diff lc-${cls}`, name), code);
      li.append(el("span", "id", p.id), main, side);
      return li;
    }

    function update() {
      const q = state.q.trim().toLowerCase();
      const hits = all.filter(
        (p) =>
          (state.diff === "all" || p.difficulty === state.diff) &&
          (!state.tag || p.tags.includes(state.tag)) &&
          (!q || String(p.id) === q || p.title.toLowerCase().includes(q) || (p.approach || "").toLowerCase().includes(q))
      );
      listEl.replaceChildren(...hits.slice(0, state.shown).map(row));
      if (!hits.length) listEl.append(el("li", "lc-empty", "沒有符合的題目"));
      count.textContent = `${hits.length} 題`;
      more.hidden = hits.length <= state.shown;
      more.textContent = `顯示全部 ${hits.length} 題`;
      root.querySelectorAll(".lc-chip").forEach((c) => c.classList.toggle("on", c.dataset.diff === state.diff));
      root.querySelectorAll(".lc-tag").forEach((t) => t.classList.toggle("on", t.dataset.tag === state.tag));
      tagSelect.value = state.tag;
    }

    const set = (patch) => {
      Object.assign(state, { shown: PAGE }, patch);
      update();
    };
    root.querySelectorAll(".lc-chip").forEach((c) => c.addEventListener("click", () => set({ diff: c.dataset.diff })));
    tagSelect.addEventListener("change", () => set({ tag: tagSelect.value }));
    $(".lc-search").addEventListener("input", (e) => set({ q: e.target.value }));
    more.addEventListener("click", () => {
      state.shown = Infinity;
      update();
    });
    update();
    return { setTag: (tag) => set({ tag }) };
  }

  // ---- 標籤長條：前 10 名，點了篩選下面的題目（再點一次取消） ----
  function tags(list, problemList) {
    const top = list.slice(0, 10);
    const max = top[0] ? top[0].count : 1;
    $(".lc-tags").replaceChildren(
      ...top.map((t) => {
        const b = el("button", "lc-tag");
        b.type = "button";
        b.dataset.tag = t.name;
        b.title = `只看 ${t.name} 的題目`;
        const bar = el("span", "bar");
        bar.style.width = `${(t.count / max) * 100}%`;
        const track = el("span", "track");
        track.append(bar);
        b.append(el("span", "name", t.name), track, el("span", "num", t.count));
        b.addEventListener("click", () => {
          problemList.setTag(b.classList.contains("on") ? "" : t.name);
          if (!b.classList.contains("on")) return;
          $(".lc-problems").scrollIntoView({ behavior: "smooth", block: "start" });
        });
        return b;
      })
    );
  }
})();
