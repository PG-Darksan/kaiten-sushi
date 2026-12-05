/* ==========================================================================
   回転寿司チェーン比較ナビ — Application Logic, Interactive Comparators & Visitor Counter
   ========================================================================== */

(function () {
  "use strict";

  const DATA = window.SUSHI_ATLAS_DATA;
  const CHARTS = window.SUSHI_ATLAS_CHARTS;

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  // Storage & Visitor Counter Config (Abacus Global API + Personal Visit Counter)
  const VISITOR_API_BASE = "https://abacus.jasoncameron.dev";
  const VISITOR_NAMESPACE = "kaiten-sushi-pg-darksan";
  const VISITOR_KEY = "visitors";
  const VISITOR_DAY_STORAGE = "kaiten-sushi.visitor-day.v1";
  const VISITOR_LAST_COUNT_STORAGE = "kaiten-sushi.visitor-last.v1";
  const PERSONAL_VISIT_STORAGE = "kaiten-sushi.personal-visits.v1";
  const SESSION_VISIT_FLAG = "kaiten-sushi.session-counted.v1";
  const THEME_STORAGE = "kaiten-sushi.theme.v1";

  const redrawRegistry = [];
  function registerRedraw(fn) {
    redrawRegistry.push(fn);
  }
  function redrawAllCharts() {
    for (const fn of redrawRegistry) {
      try {
        fn();
      } catch (_) {
        // Ignore transient zero-width layout states
      }
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getChainById(id) {
    return DATA.CHAINS.find((c) => c.id === id) || DATA.CHAINS[0];
  }

  /* ------------------------------------------------------------------------
     1. Theme Switcher & Navigation
     ------------------------------------------------------------------------ */
  function initTheme() {
    const btn = $("#theme-toggle-btn");
    const label = $("#theme-toggle-label");
    let saved = null;
    try {
      saved = window.localStorage.getItem(THEME_STORAGE);
    } catch (_) {}

    const prefersDark =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    const initial = saved || (prefersDark ? "dark" : "light");

    function applyTheme(mode) {
      document.documentElement.setAttribute("data-theme", mode);
      if (label) label.textContent = mode === "dark" ? "昼モード" : "夜モード";
      if (btn) btn.setAttribute("aria-pressed", String(mode === "dark"));
      redrawAllCharts();
    }

    applyTheme(initial);

    btn?.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme") || "light";
      const next = current === "dark" ? "light" : "dark";
      try {
        window.localStorage.setItem(THEME_STORAGE, next);
      } catch (_) {}
      applyTheme(next);
    });
  }

  function initNavigation() {
    const menuBtn = $("#mobile-menu-btn");
    const drawer = $("#mobile-nav-drawer");

    menuBtn?.addEventListener("click", () => {
      const isOpen = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", String(isOpen));
    });

    $$("a", drawer || document).forEach((link) => {
      if (drawer && drawer.contains(link)) {
        link.addEventListener("click", () => {
          drawer.classList.remove("is-open");
          menuBtn?.setAttribute("aria-expanded", "false");
        });
      }
    });

    // Resize listener with light debounce for crisp Canvas redraws
    let resizeTimer = 0;
    window.addEventListener("resize", () => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(redrawAllCharts, 110);
    });
  }

  /* ------------------------------------------------------------------------
     2. Master Comparison Matrix Table (View Switch + Filter + Sort)
     ------------------------------------------------------------------------ */
  let selectProfileExternal = () => {};
  let loadVsPairExternal = () => {};

  function initComparisonTable() {
    const thead = $("#comparison-thead");
    const tbody = $("#comparison-tbody");
    const footnoteEl = $("#comparison-footnote");
    const viewBtns = $$(".view-tab-btn");
    const filterBtns = $$(".filter-chip");

    const state = {
      view: "financial",
      filter: "all",
      sortKey: "revenue",
      sortDir: "desc"
    };

    const VIEW_CONFIG = {
      financial: {
        defaultSort: "revenue",
        columns: [
          { key: "rank", label: "#", sortable: false, align: "left" },
          { key: "name", label: "チェーン / 運営会社", sortable: false, align: "left" },
          { key: "revenue", label: "売上高", sortable: true, align: "right" },
          { key: "operatingProfit", label: "営業利益", sortable: true, align: "right" },
          { key: "operatingMargin", label: "営業利益率", sortable: true, align: "right" },
          { key: "netProfit", label: "純利益", sortable: true, align: "right" },
          { key: "roe", label: "ROE", sortable: true, align: "right" },
          { key: "equityRatio", label: "自己資本比率", sortable: true, align: "right" },
          { key: "action", label: "比較", sortable: false, align: "right" }
        ],
        footnote:
          "※各社の最新通期IR開示に基づく比較（スシロー＝2026/9期IFRS継続事業、はま寿司＝2026/3期ゼンショーHDセグメント開示、くら寿司＝2025/10期連結［26/10期通期予想は売上2,570億円・営利50億円］、魚べい・元気寿司＝2026/3期連結、かっぱ寿司＝2026/3期連結［デリカ事業139億円含む］、銚子丸＝2026/2期単体）。決算期・会計基準・集計範囲の違いにご留意ください。"
      },
      stores: {
        defaultSort: "storesTotal",
        columns: [
          { key: "rank", label: "#", sortable: false, align: "left" },
          { key: "name", label: "チェーン / 運営会社", sortable: false, align: "left" },
          { key: "storesTotal", label: "総店舗数", sortable: true, align: "right" },
          { key: "storesDomestic", label: "国内店舗数", sortable: true, align: "right" },
          { key: "storesOverseas", label: "海外店舗数", sortable: true, align: "right" },
          { key: "overseasRatio", label: "海外比率", sortable: true, align: "right" },
          { key: "overseasAreas", label: "主な海外展開・基準日", sortable: false, align: "left" },
          { key: "action", label: "比較", sortable: false, align: "right" }
        ],
        footnote:
          "※店舗数は各社の最新IR公表値（スシロー＝2026年9月末スシローブランド［杉玉等含むグループ計1,117店］、はま寿司＝2026年9月末、くら寿司＝2026年7月末直営計、魚べい・元気寿司＝2026年9月末［豪州Sushi Sushi含む直営＋FC］、かっぱ寿司＝2026年3月末国内回転寿司、銚子丸＝2026年2月末＋米国合弁1店）。"
      },
      service: {
        defaultSort: "minPrice",
        columns: [
          { key: "rank", label: "#", sortable: false, align: "left" },
          { key: "name", label: "チェーン", sortable: false, align: "left" },
          { key: "minPrice", label: "最低価格(税込)", sortable: true, align: "right" },
          { key: "laneSystem", label: "提供・注文方式", sortable: false, align: "left" },
          { key: "appSystem", label: "公式アプリ・ポイント", sortable: false, align: "left" },
          { key: "allYouCanEat", label: "食べ放題", sortable: false, align: "left" },
          { key: "specialty", label: "最大の推し・強み", sortable: false, align: "left" }
        ],
        footnote:
          "※最低価格帯は2026年時点の標準（郊外型）店舗ベース。スシロー・くら寿司・魚べい等は都市型店舗・準都市型店舗で別価格帯を採用しています。"
      }
    };

    function getSortValue(chain, key) {
      if (key === "overseasRatio") {
        if (chain.storesOverseas === null || !chain.storesTotal) return null;
        return (chain.storesOverseas / chain.storesTotal) * 100;
      }
      const val = chain[key];
      return val === undefined ? null : val;
    }

    function filterChains() {
      return DATA.CHAINS.filter((c) => {
        if (state.filter === "big3") return c.category === "big3";
        if (state.filter === "listed") return c.isListedPurePlay;
        if (state.filter === "budget") return c.minPrice <= 110;
        if (state.filter === "gourmet") return c.category === "gourmet" || c.minPrice >= 120;
        return true;
      });
    }

    function render() {
      const cfg = VIEW_CONFIG[state.view];
      const filtered = filterChains();

      const sorted = [...filtered].sort((a, b) => {
        const va = getSortValue(a, state.sortKey);
        const vb = getSortValue(b, state.sortKey);
        if (va === null && vb === null) return 0;
        if (va === null) return 1;
        if (vb === null) return -1;
        return state.sortDir === "desc" ? vb - va : va - vb;
      });

      // Render thead
      thead.innerHTML = `<tr>${cfg.columns
        .map((col) => {
          const isSorted = state.sortKey === col.key;
          const arrow = isSorted ? (state.sortDir === "desc" ? "▼" : "▲") : "⇅";
          const classes = [
            col.align === "right" ? "is-num" : "",
            col.sortable ? "is-sortable" : "",
            isSorted ? "is-sorted" : ""
          ]
            .filter(Boolean)
            .join(" ");
          return `<th class="${classes}" ${col.sortable ? `data-sort="${col.key}" tabindex="0"` : ""}>
            ${escapeHtml(col.label)}${col.sortable ? `<span class="sort-indicator">${arrow}</span>` : ""}
          </th>`;
        })
        .join("")}</tr>`;

      const maxRev = Math.max(...DATA.CHAINS.map((c) => c.revenue));
      const maxOp = Math.max(...DATA.CHAINS.map((c) => c.operatingProfit));
      const maxStores = Math.max(...DATA.CHAINS.map((c) => c.storesTotal));

      // Render tbody
      tbody.innerHTML = sorted
        .map((c, idx) => {
          const rankClass = idx < 3 ? `rank-${idx + 1}` : "";
          const nameCell = `
            <td>
              <div class="chain-cell">
                <span class="chain-badge-bar" style="background:${c.color};"></span>
                <div class="chain-name-wrap">
                  <button type="button" class="chain-name-link" data-jump-profile="${c.id}">
                    ${escapeHtml(c.name)}
                  </button>
                  <span class="chain-company-sub">${escapeHtml(c.company)} · ${escapeHtml(c.ticker)}</span>
                </div>
              </div>
            </td>`;

          const actionCell = `
            <td class="is-num">
              <button type="button" class="table-action-btn" data-add-vs="${c.id}">VS比較へ</button>
            </td>`;

          if (state.view === "financial") {
            const revPct = Math.min(100, (c.revenue / maxRev) * 100);
            const opPct = Math.min(100, (Math.max(0, c.operatingProfit) / maxOp) * 100);
            const netClass = c.netProfit === null ? "" : c.netProfit < 0 ? "is-negative" : "";
            const roeClass = c.roe === null ? "" : c.roe < 0 ? "is-negative" : c.roe >= 15 ? "is-positive" : "";
            return `<tr>
              <td><span class="rank-tag ${rankClass}">${idx + 1}</span></td>
              ${nameCell}
              <td class="is-num">
                <div class="metric-bar-cell">
                  <span class="metric-main">${escapeHtml(c.revenueExact)}</span>
                  <div class="inline-bar-track"><div class="inline-bar-fill" style="width:${revPct.toFixed(1)}%;background:${c.color};"></div></div>
                  <span class="metric-sub">前期比 ${escapeHtml(c.revenueYoY)}</span>
                </div>
              </td>
              <td class="is-num">
                <div class="metric-bar-cell">
                  <span class="metric-main">${escapeHtml(c.operatingProfitExact)}</span>
                  <div class="inline-bar-track"><div class="inline-bar-fill" style="width:${opPct.toFixed(1)}%;background:${c.color};"></div></div>
                  <span class="metric-sub">${escapeHtml(c.fiscalPeriod.split("（")[0])}</span>
                </div>
              </td>
              <td class="is-num">
                <span class="metric-main ${c.operatingMargin >= 8 ? "is-positive" : ""}">${c.operatingMargin.toFixed(1)}%</span>
              </td>
              <td class="is-num">
                <span class="metric-main ${netClass}">${escapeHtml(c.netProfitExact)}</span>
              </td>
              <td class="is-num">
                <span class="metric-main ${roeClass}">${c.roe !== null ? `${c.roe.toFixed(1)}%` : "—"}</span>
                ${c.roe === null ? `<span class="metric-sub" style="display:block;">親会社15.8%</span>` : ""}
              </td>
              <td class="is-num">
                <span class="metric-main">${c.equityRatio !== null ? `${c.equityRatio.toFixed(1)}%` : "—"}</span>
                ${c.equityRatio === null ? `<span class="metric-sub" style="display:block;">親会社35.9%</span>` : ""}
              </td>
              ${actionCell}
            </tr>`;
          }

          if (state.view === "stores") {
            const stPct = Math.min(100, (c.storesTotal / maxStores) * 100);
            const ovsRatio =
              c.storesOverseas !== null ? ((c.storesOverseas / c.storesTotal) * 100).toFixed(1) + "%" : "—";
            return `<tr>
              <td><span class="rank-tag ${rankClass}">${idx + 1}</span></td>
              ${nameCell}
              <td class="is-num">
                <div class="metric-bar-cell">
                  <span class="metric-main">${c.storesTotal.toLocaleString("ja-JP")}店</span>
                  <div class="inline-bar-track"><div class="inline-bar-fill" style="width:${stPct.toFixed(1)}%;background:${c.color};"></div></div>
                </div>
              </td>
              <td class="is-num"><span class="metric-main">${c.storesDomestic.toLocaleString("ja-JP")}店</span></td>
              <td class="is-num"><span class="metric-main">${c.storesOverseas !== null ? `${c.storesOverseas.toLocaleString("ja-JP")}店` : "一部展開"}</span></td>
              <td class="is-num"><span class="metric-main">${ovsRatio}</span></td>
              <td style="max-width:260px;">
                <div style="font-size:0.81rem;color:var(--text-secondary);line-height:1.5;">${escapeHtml(c.overseasAreas)}</div>
                <div class="metric-sub" style="margin-top:2px;">基準：${escapeHtml(c.storeAsOf)}</div>
              </td>
              ${actionCell}
            </tr>`;
          }

          // Service view
          return `<tr>
            <td><span class="rank-tag ${rankClass}">${idx + 1}</span></td>
            <td>
              <div class="chain-cell">
                <span class="chain-badge-bar" style="background:${c.color};"></span>
                <button type="button" class="chain-name-link" data-jump-profile="${c.id}">
                  ${escapeHtml(c.name)}
                </button>
              </div>
            </td>
            <td class="is-num"><span class="metric-main">${escapeHtml(c.minPriceLabel)}</span></td>
            <td style="max-width:200px;font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(c.laneSystem)}</td>
            <td style="max-width:200px;font-size:0.82rem;color:var(--text-secondary);">${escapeHtml(c.appSystem)}</td>
            <td style="font-size:0.82rem;font-weight:${c.allYouCanEat.startsWith("あり") ? "700" : "400"};color:${c.allYouCanEat.startsWith("あり") ? "var(--accent)" : "var(--text-muted)"};">${escapeHtml(c.allYouCanEat)}</td>
            <td style="max-width:230px;font-size:0.82rem;color:var(--text);">${escapeHtml(c.specialty)}</td>
          </tr>`;
        })
        .join("");

      if (footnoteEl) footnoteEl.textContent = cfg.footnote;

      // Bind sort headers
      $$("th[data-sort]", thead).forEach((th) => {
        const triggerSort = () => {
          const key = th.getAttribute("data-sort");
          if (state.sortKey === key) {
            state.sortDir = state.sortDir === "desc" ? "asc" : "desc";
          } else {
            state.sortKey = key;
            state.sortDir = key === "minPrice" ? "asc" : "desc";
          }
          render();
        };
        th.addEventListener("click", triggerSort);
        th.addEventListener("keydown", (e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            triggerSort();
          }
        });
      });

      // Bind row jump actions
      $$("[data-jump-profile]", tbody).forEach((btn) => {
        btn.addEventListener("click", () => {
          selectProfileExternal(btn.getAttribute("data-jump-profile"), true);
        });
      });

      $$("[data-add-vs]", tbody).forEach((btn) => {
        btn.addEventListener("click", () => {
          const picked = btn.getAttribute("data-add-vs");
          const opponent = picked === "sushiro" ? "hama" : "sushiro";
          loadVsPairExternal(picked, opponent, true);
        });
      });
    }

    viewBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        viewBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.view = btn.getAttribute("data-view");
        state.sortKey = VIEW_CONFIG[state.view].defaultSort;
        state.sortDir = state.sortKey === "minPrice" ? "asc" : "desc";
        render();
      });
    });

    filterBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        filterBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        state.filter = btn.getAttribute("data-filter");
        render();
      });
    });

    render();
  }

  /* ------------------------------------------------------------------------
     3. Interactive Visual Analytics Charts
     ------------------------------------------------------------------------ */
  function initChartsSection() {
    const barCanvas = $("#ranking-bar-canvas");
    const barBtns = $$(".bar-metric-btn");
    const barNote = $("#bar-chart-note");
    let currentBarMetric = "revenue";

    const BAR_NOTES = {
      revenue: "スシロー（F&LC）が2026年9月期に業界初の5,000億円を突破。はま寿司が3,203億円でくら寿司（2,451億円）を大きく引き離す2強体制へ。",
      operatingProfit: "スシロー（515億円）とはま寿司（268億円）の2社で圧倒的な利益創出力。はま寿司は親会社ゼンショー内で「すき家」を初めて上回りました。",
      operatingMargin: "スシロー10.0%・はま寿司8.4%・銚子丸6.7%・魚べい6.5%と高収益組が並ぶ一方、原材料・人件費高騰の吸収差で下位との開きが鮮明です。",
      stores: "国内店舗数ははま寿司（685店）とスシロー（671店）が接戦。海外展開はスシロー334店・魚べい（海外FC/豪州含む）444店・はま寿司293店が急伸中。",
      roe: "資本効率（ROE）ではスシロー31.4%・魚べい19.1%・銚子丸12.1%が優秀。規模の大きい、くら寿司（6.1%）を上回る魚べいの効率経営が際立ちます。",
      equityRatio: "グルメ回転寿司の銚子丸が自己資本比率71.9%と鉄壁の財務体質。大手チェーンの中ではくら寿司が40.0%でトップを維持しています。"
    };

    function drawBar() {
      if (!barCanvas) return;
      CHARTS.renderRankingBarChart(barCanvas, DATA.CHAINS, currentBarMetric);
      if (barNote) barNote.textContent = BAR_NOTES[currentBarMetric] || "";
    }

    barBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        barBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentBarMetric = btn.getAttribute("data-metric");
        drawBar();
      });
    });

    // 5-Year Trend Chart
    const trendCanvas = $("#trend-line-canvas");
    const trendTooltip = $("#trend-tooltip");
    const trendBtns = $$(".trend-metric-btn");
    const trendLegend = $("#trend-legend");
    let currentTrendMetric = "revenue";
    const activeTrendIds = new Set(DATA.CHAINS.map((c) => c.id));

    function renderTrendLegend() {
      if (!trendLegend) return;
      trendLegend.innerHTML = DATA.CHAINS.map(
        (c) => `
        <button type="button" class="legend-toggle ${activeTrendIds.has(c.id) ? "" : "is-muted"}" data-cid="${c.id}">
          <span class="chain-dot" style="background:${c.color};"></span>
          ${escapeHtml(c.shortName)}
        </button>`
      ).join("");

      $$(".legend-toggle", trendLegend).forEach((btn) => {
        btn.addEventListener("click", () => {
          const cid = btn.getAttribute("data-cid");
          if (activeTrendIds.has(cid)) {
            if (activeTrendIds.size > 1) activeTrendIds.delete(cid);
          } else {
            activeTrendIds.add(cid);
          }
          renderTrendLegend();
          drawTrend();
        });
      });
    }

    function drawTrend() {
      if (!trendCanvas || !trendTooltip) return;
      CHARTS.renderTrendLineChart(
        trendCanvas,
        trendTooltip,
        DATA.YEARS,
        DATA.CHAINS,
        currentTrendMetric,
        activeTrendIds
      );
    }

    trendBtns.forEach((btn) => {
      btn.addEventListener("click", () => {
        trendBtns.forEach((b) => b.classList.remove("is-active"));
        btn.classList.add("is-active");
        currentTrendMetric = btn.getAttribute("data-metric");
        drawTrend();
      });
    });

    // Bubble Chart
    const bubbleCanvas = $("#bubble-canvas");
    const bubbleTooltip = $("#bubble-tooltip");
    function drawBubble() {
      if (!bubbleCanvas || !bubbleTooltip) return;
      CHARTS.renderBubbleChart(bubbleCanvas, bubbleTooltip, DATA.CHAINS);
    }

    renderTrendLegend();
    registerRedraw(drawBar);
    registerRedraw(drawTrend);
    registerRedraw(drawBubble);
    drawBar();
    drawTrend();
    drawBubble();
  }

  /* ------------------------------------------------------------------------
     4. Head-to-Head VS Comparator
     ------------------------------------------------------------------------ */
  function initVsComparator() {
    const selA = $("#vs-select-a");
    const selB = $("#vs-select-b");
    const presetsEl = $("#vs-presets");
    const radarCanvas = $("#vs-radar-canvas");
    const barsEl = $("#vs-bars-list");
    const verdictGrid = $("#vs-verdict-grid");
    const summaryEl = $("#vs-summary-callout");

    if (!selA || !selB) return;

    const optionsHtml = DATA.CHAINS.map(
      (c) => `<option value="${c.id}">${escapeHtml(c.name)}（${escapeHtml(c.shortName)}）</option>`
    ).join("");
    selA.innerHTML = optionsHtml;
    selB.innerHTML = optionsHtml;
    selA.value = "sushiro";
    selB.value = "hama";

    if (presetsEl) {
      presetsEl.innerHTML =
        `<span class="vs-presets-label">注目の対戦カード：</span>` +
        DATA.VS_PRESETS.map(
          (p) =>
            `<button type="button" class="chip vs-preset-btn" data-a="${p.a}" data-b="${p.b}">${escapeHtml(p.label)}</button>`
        ).join("");
      $$(".vs-preset-btn", presetsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          selA.value = btn.getAttribute("data-a");
          selB.value = btn.getAttribute("data-b");
          renderVs();
        });
      });
    }

    function renderVs() {
      const a = getChainById(selA.value);
      const b = getChainById(selB.value);

      CHARTS.renderRadarChart(radarCanvas, a, b);

      const metrics = [
        {
          label: "売上高（億円）",
          va: a.revenue,
          vb: b.revenue,
          fa: a.revenueExact,
          fb: b.revenueExact
        },
        {
          label: "営業利益（億円）",
          va: Math.max(0, a.operatingProfit),
          vb: Math.max(0, b.operatingProfit),
          fa: a.operatingProfitExact,
          fb: b.operatingProfitExact
        },
        {
          label: "営業利益率（%）",
          va: Math.max(0, a.operatingMargin),
          vb: Math.max(0, b.operatingMargin),
          fa: `${a.operatingMargin.toFixed(1)}%`,
          fb: `${b.operatingMargin.toFixed(1)}%`
        },
        {
          label: "国内店舗数",
          va: a.storesDomestic,
          vb: b.storesDomestic,
          fa: `${a.storesDomestic.toLocaleString("ja-JP")}店`,
          fb: `${b.storesDomestic.toLocaleString("ja-JP")}店`
        },
        {
          label: "海外店舗数",
          va: a.storesOverseas || 0,
          vb: b.storesOverseas || 0,
          fa: a.storesOverseas !== null ? `${a.storesOverseas.toLocaleString("ja-JP")}店` : "一部展開",
          fb: b.storesOverseas !== null ? `${b.storesOverseas.toLocaleString("ja-JP")}店` : "一部展開"
        },
        {
          label: "最低価格帯（税込）",
          va: 220 - a.minPrice,
          vb: 220 - b.minPrice,
          fa: a.minPriceLabel,
          fb: b.minPriceLabel
        }
      ];

      barsEl.innerHTML = metrics
        .map((m) => {
          const maxV = Math.max(1, m.va, m.vb);
          const pctA = Math.min(100, (m.va / maxV) * 100);
          const pctB = Math.min(100, (m.vb / maxV) * 100);
          return `
            <div class="vs-metric-row">
              <div class="vs-metric-top">
                <span class="vs-val-a" style="color:${a.color};">${escapeHtml(m.fa)}</span>
                <span class="vs-metric-name">${escapeHtml(m.label)}</span>
                <span class="vs-val-b" style="color:${b.color};">${escapeHtml(m.fb)}</span>
              </div>
              <div class="vs-dual-track">
                <div class="vs-half-track is-left">
                  <div class="vs-half-fill" style="width:${pctA.toFixed(1)}%;background:${a.color};"></div>
                </div>
                <div class="vs-half-track">
                  <div class="vs-half-fill" style="width:${pctB.toFixed(1)}%;background:${b.color};"></div>
                </div>
              </div>
            </div>`;
        })
        .join("");

      verdictGrid.innerHTML = [a, b]
        .map(
          (c) => `
          <div class="vs-side-box">
            <div class="vs-side-head">
              <h3><span class="chain-dot" style="background:${c.color};"></span>${escapeHtml(c.name)}</h3>
              <span class="meta-pill">${escapeHtml(c.minPriceLabel)}</span>
            </div>
            <p style="margin:0 0 10px;font-size:0.83rem;color:var(--text-muted);">${escapeHtml(c.tagline)}</p>
            <ul class="vs-side-list">
              ${c.strengths.slice(0, 2).map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
            </ul>
          </div>`
        )
        .join("");

      if (a.id === b.id) {
        summaryEl.innerHTML = `同じチェーンが選択されています。別のチェーンを選ぶと、売上倍率・利益率差・店舗網の違いを自動で比較します。`;
      } else {
        const revRatio = (Math.max(a.revenue, b.revenue) / Math.min(a.revenue, b.revenue)).toFixed(1);
        const revLeader = a.revenue >= b.revenue ? a : b;
        const marginLeader = a.operatingMargin >= b.operatingMargin ? a : b;
        const marginDiff = Math.abs(a.operatingMargin - b.operatingMargin).toFixed(1);
        const domLeader = a.storesDomestic >= b.storesDomestic ? a : b;
        const domDiff = Math.abs(a.storesDomestic - b.storesDomestic);

        summaryEl.innerHTML = `<strong>自動比較サマリー：</strong>売上規模は<strong>${escapeHtml(
          revLeader.name
        )}</strong>が約<strong>${revRatio}倍</strong>大きく、営業利益率は<strong>${escapeHtml(
          marginLeader.name
        )}</strong>が<strong>+${marginDiff}pt</strong>優位。国内店舗網では<strong>${escapeHtml(
          domLeader.name
        )}</strong>が<strong>${domDiff}店</strong>上回っています。`;
      }
    }

    selA.addEventListener("change", renderVs);
    selB.addEventListener("change", renderVs);

    loadVsPairExternal = (idA, idB, shouldScroll) => {
      selA.value = idA;
      selB.value = idB;
      renderVs();
      if (shouldScroll) {
        $("#versus")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    registerRedraw(renderVs);
    renderVs();
  }

  /* ------------------------------------------------------------------------
     5. Company Deep-Dive Profiles
     ------------------------------------------------------------------------ */
  function initProfilesSection() {
    const tabsEl = $("#profile-tabs");
    const stageEl = $("#profile-stage");
    if (!tabsEl || !stageEl) return;

    let activeId = DATA.CHAINS[0].id;

    function renderProfile(id) {
      activeId = id;
      const c = getChainById(id);

      tabsEl.innerHTML = DATA.CHAINS.map(
        (item) => `
        <button type="button" class="profile-tab-btn ${item.id === activeId ? "is-active" : ""}" data-pid="${item.id}" role="tab" aria-selected="${item.id === activeId}">
          <span class="chain-dot" style="background:${item.color};"></span>
          ${escapeHtml(item.name)}
        </button>`
      ).join("");

      $$(".profile-tab-btn", tabsEl).forEach((btn) => {
        btn.addEventListener("click", () => renderProfile(btn.getAttribute("data-pid")));
      });

      const storeSummary =
        c.storesOverseas !== null
          ? `国内${c.storesDomestic}・海外${c.storesOverseas}`
          : `国内${c.storesDomestic}（海外一部）`;

      stageEl.innerHTML = `
        <div class="profile-top">
          <div class="profile-title-block">
            <h3>
              <span class="chain-dot" style="width:14px;height:14px;background:${c.color};"></span>
              ${escapeHtml(c.name)}
              <span style="font-family:var(--font-mono);font-size:0.86rem;font-weight:500;color:var(--text-muted);">${escapeHtml(c.english)}</span>
            </h3>
            <p class="profile-tagline">${escapeHtml(c.tagline)}</p>
            <div class="profile-meta-pills">
              <span class="meta-pill">${escapeHtml(c.company)}</span>
              <span class="meta-pill">${escapeHtml(c.ticker)}</span>
              <span class="meta-pill">創業 ${escapeHtml(c.founded)}</span>
              <span class="meta-pill">${escapeHtml(c.fiscalPeriod)}</span>
            </div>
          </div>
          <button type="button" class="btn btn-secondary btn-sm" id="profile-vs-btn">
            このチェーンをVS比較へ送る →
          </button>
        </div>

        <div class="profile-kpi-strip">
          <div class="kpi-tile">
            <div class="kpi-tile-label">売上高（前期比）</div>
            <div class="kpi-tile-val">${escapeHtml(c.revenueExact)}</div>
            <div class="kpi-tile-note">${escapeHtml(c.revenueYoY)}</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">営業利益（利益率）</div>
            <div class="kpi-tile-val">${escapeHtml(c.operatingProfitExact)}</div>
            <div class="kpi-tile-note">営業利益率 ${c.operatingMargin.toFixed(1)}%</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">総店舗数（${escapeHtml(c.storeAsOf.split("（")[0])}）</div>
            <div class="kpi-tile-val">${c.storesTotal.toLocaleString("ja-JP")}店</div>
            <div class="kpi-tile-note">${escapeHtml(storeSummary)}</div>
          </div>
          <div class="kpi-tile">
            <div class="kpi-tile-label">ROE / 自己資本比率</div>
            <div class="kpi-tile-val">${c.roe !== null ? `${c.roe.toFixed(1)}%` : "非開示"}</div>
            <div class="kpi-tile-note">${
              c.equityRatio !== null ? `自己資本比率 ${c.equityRatio.toFixed(1)}%` : "親会社ゼンショー 35.9%"
            }</div>
          </div>
        </div>

        <div class="profile-columns">
          <div class="profile-block">
            <h4>独自の強み・競争優位性</h4>
            <ul class="profile-list">
              ${c.strengths.map((s) => `<li>${escapeHtml(s)}</li>`).join("")}
            </ul>
          </div>
          <div class="profile-block">
            <h4>課題・注目すべきリスク</h4>
            <ul class="profile-list is-risk">
              ${c.challenges.map((r) => `<li>${escapeHtml(r)}</li>`).join("")}
            </ul>
          </div>
        </div>

        <div class="profile-topic-banner">
          <strong>2026年最新トピック＆今後の見通し：</strong>${escapeHtml(c.topic2026)}
          <div style="margin-top:6px;font-size:0.81rem;color:var(--text-secondary);">
            ${escapeHtml(c.nextForecast)}
          </div>
        </div>

        <div class="profile-consumer-strip">
          <div class="consumer-fact">
            <span class="consumer-fact-label">最低価格帯・価格設計</span>
            <span class="consumer-fact-val">${escapeHtml(c.minPriceLabel)}（${escapeHtml(c.priceDetail)}）</span>
          </div>
          <div class="consumer-fact">
            <span class="consumer-fact-label">レーン・注文体験</span>
            <span class="consumer-fact-val">${escapeHtml(c.laneSystem)}</span>
          </div>
          <div class="consumer-fact">
            <span class="consumer-fact-label">公式アプリ・特典</span>
            <span class="consumer-fact-val">${escapeHtml(c.appSystem)}</span>
          </div>
          <div class="consumer-fact">
            <span class="consumer-fact-label">店舗網・海外補足</span>
            <span class="consumer-fact-val">${escapeHtml(c.storeDetailNote)}</span>
          </div>
        </div>
      `;

      $("#profile-vs-btn", stageEl)?.addEventListener("click", () => {
        const opponent = c.id === "sushiro" ? "hama" : "sushiro";
        loadVsPairExternal(c.id, opponent, true);
      });
    }

    selectProfileExternal = (id, shouldScroll) => {
      renderProfile(id);
      if (shouldScroll) {
        $("#profiles")?.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    };

    renderProfile(activeId);
  }

  /* ------------------------------------------------------------------------
     6. Interactive Scene & Value Recommender (Chain Finder)
     ------------------------------------------------------------------------ */
  function initFinderSection() {
    const priorityEl = $("#finder-priority");
    const sceneEl = $("#finder-scene");
    const budgetEl = $("#finder-budget");
    const resultsEl = $("#finder-results");
    if (!priorityEl || !resultsEl) return;

    const picked = {
      priority: "quality",
      scene: "family",
      budget: "mid"
    };

    const WEIGHTS = {
      sushiro: {
        priority: { quality: 45, cospa: 24, family: 32, clean: 30, buffet: 10, artisan: 30 },
        scene: { solo: 26, family: 30, friends: 28, treat: 30, invest: 40 },
        budget: { low: 14, mid: 25, high: 22 },
        reason: "天然魚にこだわるネタ品質と年200種超のフェア、さらに大型画面「デジロー」によるエンタメ体験と業界首位・営業利益率10%の盤石な事業力が光ります。"
      },
      hama: {
        priority: { quality: 30, cospa: 46, family: 28, clean: 34, buffet: 16, artisan: 16 },
        scene: { solo: 34, family: 30, friends: 32, treat: 18, invest: 36 },
        budget: { low: 26, mid: 24, high: 14 },
        reason: "110円皿の圧倒的ラインナップと全国685店のアクセスの良さ、完全非回転ストレートレーンの快適さに加え、ゼンショー内で「すき家」を超えた急成長も魅力です。"
      },
      kura: {
        priority: { quality: 28, cospa: 32, family: 46, clean: 34, buffet: 12, artisan: 18 },
        scene: { solo: 22, family: 40, friends: 30, treat: 20, invest: 22 },
        budget: { low: 22, mid: 24, high: 16 },
        reason: "四大添加物不使用の安心品質と「鮮度くん」、子どもが夢中になる「ビッくらポン！」＆人気コラボでファミリー満足度が抜群。米国NASDAQ上場の海外展開も独自です。"
      },
      uobei: {
        priority: { quality: 32, cospa: 38, family: 24, clean: 46, buffet: 14, artisan: 20 },
        scene: { solo: 38, family: 24, friends: 28, treat: 18, invest: 34 },
        budget: { low: 25, mid: 23, high: 14 },
        reason: "全店「回転しない高速3段レーン」による握りたての清潔感とスピード提供が強み。神明グループの米調達とROE19.1%の高効率経営も高く評価されています。"
      },
      kappa: {
        priority: { quality: 22, cospa: 34, family: 26, clean: 26, buffet: 48, artisan: 12 },
        scene: { solo: 26, family: 26, friends: 38, treat: 14, invest: 14 },
        budget: { low: 22, mid: 24, high: 20 },
        reason: "大手唯一となる全店実施の食べ放題「食べホー」や1貫55円〜の注文しやすさ、有名店監修ラーメンなどお腹いっぱい楽しみたいシーンで唯一無二の存在です。"
      },
      choushimaru: {
        priority: { quality: 40, cospa: 12, family: 22, clean: 30, buffet: 8, artisan: 48 },
        scene: { solo: 24, family: 26, friends: 20, treat: 42, invest: 30 },
        budget: { low: 8, mid: 18, high: 28 },
        reason: "カウンター内の職人が目の前で本まぐろ等を握る「劇場型グルメ回転寿司」。自己資本比率71.9%の鉄壁財務と、100円系とは一線を画す満足感が強みです。"
      }
    };

    function renderGroup(container, groupKey, options) {
      container.innerHTML = options
        .map(
          (opt) => `
          <button type="button" class="finder-opt-btn ${picked[groupKey] === opt.id ? "is-selected" : ""}" data-group="${groupKey}" data-val="${opt.id}">
            ${escapeHtml(opt.label)}
          </button>`
        )
        .join("");

      $$(".finder-opt-btn", container).forEach((btn) => {
        btn.addEventListener("click", () => {
          picked[groupKey] = btn.getAttribute("data-val");
          renderAll();
        });
      });
    }

    function renderAll() {
      renderGroup(priorityEl, "priority", DATA.FINDER_QUESTIONS.priority);
      renderGroup(sceneEl, "scene", DATA.FINDER_QUESTIONS.scene);
      renderGroup(budgetEl, "budget", DATA.FINDER_QUESTIONS.budget);

      const scored = DATA.CHAINS.map((c) => {
        const w = WEIGHTS[c.id];
        const raw =
          w.priority[picked.priority] + w.scene[picked.scene] + w.budget[picked.budget];
        const pct = Math.min(99, Math.round((raw / 106) * 100));
        return { chain: c, pct, reason: w.reason };
      }).sort((a, b) => b.pct - a.pct);

      const top3 = scored.slice(0, 3);
      resultsEl.innerHTML = top3
        .map(
          (item, idx) => `
          <article class="finder-result-card ${idx === 0 ? "is-top" : ""}">
            <div class="finder-result-top">
              <div class="finder-result-name">
                <span class="rank-tag ${idx < 3 ? `rank-${idx + 1}` : ""}">${idx + 1}</span>
                <span class="chain-dot" style="background:${item.chain.color};"></span>
                <span>${escapeHtml(item.chain.name)}</span>
              </div>
              <span class="finder-score-pill">マッチ度 ${item.pct}%</span>
            </div>
            <p class="finder-result-reason">${escapeHtml(item.reason)}</p>
            <div class="finder-result-actions">
              <button type="button" class="btn btn-secondary btn-sm" data-finder-profile="${item.chain.id}">
                詳細データを見る
              </button>
              ${
                idx === 0
                  ? `<button type="button" class="btn btn-primary btn-sm" data-finder-vs="${item.chain.id}" data-finder-vs2="${top3[1].chain.id}">
                      1位 vs 2位を直接比較する
                    </button>`
                  : ""
              }
            </div>
          </article>`
        )
        .join("");

      $$("[data-finder-profile]", resultsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          selectProfileExternal(btn.getAttribute("data-finder-profile"), true);
        });
      });

      $$("[data-finder-vs]", resultsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          loadVsPairExternal(
            btn.getAttribute("data-finder-vs"),
            btn.getAttribute("data-finder-vs2"),
            true
          );
        });
      });
    }

    renderAll();
  }

  /* ------------------------------------------------------------------------
     7. Editorial Insights
     ------------------------------------------------------------------------ */
  function initInsights() {
    const grid = $("#insights-grid");
    if (!grid) return;
    grid.innerHTML = DATA.INDUSTRY_INSIGHTS.map(
      (ins) => `
      <article class="insight-card">
        <div class="insight-num">${escapeHtml(ins.num)}</div>
        <h3>${escapeHtml(ins.title)}</h3>
        <p>${escapeHtml(ins.body)}</p>
      </article>`
    ).join("");
  }

  /* ------------------------------------------------------------------------
     8. Quick Search Modal (Cmd+K / /)
     ------------------------------------------------------------------------ */
  function initQuickSearch() {
    const openBtn = $("#search-open-btn");
    const backdrop = $("#search-modal-backdrop");
    const closeBtn = $("#search-close-btn");
    const input = $("#search-modal-input");
    const resultsEl = $("#search-results-list");
    if (!backdrop || !input || !resultsEl) return;

    const index = [
      ...DATA.CHAINS.map((c) => ({
        title: `${c.name}（${c.company}）`,
        meta: `売上${c.revenueExact} · ${c.storesTotal}店`,
        searchText: [
          c.name,
          c.english,
          c.company,
          c.ticker,
          c.group,
          c.tagline,
          c.laneSystem,
          c.specialty,
          c.overseasAreas,
          c.topic2026
        ]
          .join(" ")
          .toLowerCase(),
        action: () => selectProfileExternal(c.id, true)
      })),
      ...DATA.VS_PRESETS.map((p) => ({
        title: `直接対決：${p.label}`,
        meta: "VS比較セクション",
        searchText: `${p.label} 比較 対決 vs レーダー`.toLowerCase(),
        action: () => loadVsPairExternal(p.a, p.b, true)
      })),
      {
        title: "総合比較マトリクス（売上・利益・店舗数一覧）",
        meta: "セクション",
        searchText: "総合 比較 表 ランキング 売上 営業利益 roe 自己資本比率".toLowerCase(),
        action: () => $("#ranking")?.scrollIntoView({ behavior: "smooth" })
      },
      {
        title: "グラフ分析（ランキング・5期推移・ポジショニングマップ）",
        meta: "セクション",
        searchText: "グラフ チャート 推移 バブル ポジショニング".toLowerCase(),
        action: () => $("#charts")?.scrollIntoView({ behavior: "smooth" })
      },
      {
        title: "あなたに最適な回転寿司チェーン診断",
        meta: "セクション",
        searchText: "診断 おすすめ コスパ 子連れ 食べ放題 ひとり".toLowerCase(),
        action: () => $("#finder")?.scrollIntoView({ behavior: "smooth" })
      }
    ];

    function renderResults(q) {
      const kw = q.trim().toLowerCase();
      const hits = index.filter((item) => !kw || item.searchText.includes(kw)).slice(0, 10);
      resultsEl.innerHTML = hits.length
        ? hits
            .map(
              (h, idx) => `
              <button type="button" class="search-result-item" data-sidx="${idx}">
                <span class="search-result-title">${escapeHtml(h.title)}</span>
                <span class="search-result-meta">${escapeHtml(h.meta)}</span>
              </button>`
            )
            .join("")
        : `<p style="padding:14px;margin:0;color:var(--text-muted);font-size:0.86rem;">該当するチェーンやキーワードがありません。</p>`;

      $$(".search-result-item", resultsEl).forEach((btn) => {
        btn.addEventListener("click", () => {
          const hit = hits[parseInt(btn.getAttribute("data-sidx"), 10)];
          closeModal();
          if (hit) hit.action();
        });
      });
    }

    function openModal() {
      backdrop.hidden = false;
      input.value = "";
      renderResults("");
      window.setTimeout(() => input.focus(), 20);
    }

    function closeModal() {
      backdrop.hidden = true;
    }

    openBtn?.addEventListener("click", openModal);
    closeBtn?.addEventListener("click", closeModal);
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeModal();
    });
    input.addEventListener("input", () => renderResults(input.value));

    document.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        openModal();
      } else if (
        e.key === "/" &&
        backdrop.hidden &&
        !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
      ) {
        e.preventDefault();
        openModal();
      } else if (e.key === "Escape" && !backdrop.hidden) {
        closeModal();
      }
    });
  }

  /* ------------------------------------------------------------------------
     9. Live Visitor Counter (Abacus Global API + Personal Visit Counter)
     ------------------------------------------------------------------------ */
  function initVisitorCounter() {
    const headerCountEl = $("#header-visitor-count");
    const headerDot = $("#header-vc-dot");
    const footerCountEl = $("#footer-visitor-count");
    const personalEl = $("#personal-visit-count");
    const statusDot = $("#vc-status-dot");
    const statusNote = $("#vc-status-note");

    // 1) Personal browser visit count (increment once per browser session)
    let personalVisits = 1;
    try {
      const prev = parseInt(window.localStorage.getItem(PERSONAL_VISIT_STORAGE) || "0", 10);
      const validPrev = Number.isFinite(prev) && prev >= 0 ? prev : 0;
      const alreadyInSession = window.sessionStorage.getItem(SESSION_VISIT_FLAG) === "1";
      personalVisits = alreadyInSession ? Math.max(1, validPrev) : validPrev + 1;
      if (!alreadyInSession) {
        window.localStorage.setItem(PERSONAL_VISIT_STORAGE, String(personalVisits));
        window.sessionStorage.setItem(SESSION_VISIT_FLAG, "1");
      }
    } catch (_) {
      personalVisits = 1;
    }
    if (personalEl) personalEl.textContent = personalVisits.toLocaleString("ja-JP");

    function renderGlobalCount(num, isLive, noteText) {
      const formatted = Math.max(1, Math.floor(num)).toLocaleString("ja-JP");
      if (headerCountEl) headerCountEl.textContent = formatted;
      if (footerCountEl) footerCountEl.textContent = formatted;
      if (statusDot) statusDot.classList.toggle("is-fallback", !isLive);
      if (headerDot) headerDot.classList.toggle("is-fallback", !isLive);
      if (statusNote) statusNote.textContent = noteText;
    }

    // 2) Global visitor counter via Abacus API (once per browser per day)
    const now = new Date();
    const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
    let lastDay = null;
    let cachedCount = null;
    try {
      lastDay = window.localStorage.getItem(VISITOR_DAY_STORAGE);
      const rawCache = parseInt(
        window.localStorage.getItem(VISITOR_LAST_COUNT_STORAGE) || "",
        10
      );
      if (Number.isFinite(rawCache) && rawCache > 0) cachedCount = rawCache;
    } catch (_) {
      lastDay = null;
    }

    const isLocalHost =
      !/^https?:$/.test(window.location.protocol) ||
      window.location.hostname === "localhost" ||
      window.location.hostname === "127.0.0.1";
    const alreadyCountedToday = lastDay === today;

    function applyFallback() {
      const fallbackVal = cachedCount ? Math.max(cachedCount, personalVisits) : personalVisits;
      renderGlobalCount(
        fallbackVal,
        false,
        isLocalHost ? "ローカル環境（公開後に全体集計）" : "オフライン記録（ローカル表示）"
      );
    }

    if (typeof window.fetch !== "function" || !/^https?:$/.test(window.location.protocol)) {
      applyFallback();
      return;
    }

    function callAbacus(mode) {
      const url = `${VISITOR_API_BASE}/${mode}/${VISITOR_NAMESPACE}/${VISITOR_KEY}`;
      const controller = typeof AbortController === "function" ? new AbortController() : null;
      const timer = controller ? window.setTimeout(() => controller.abort(), 7000) : 0;

      return window
        .fetch(url, {
          cache: "no-store",
          credentials: "omit",
          signal: controller ? controller.signal : undefined
        })
        .then((res) => {
          if (res.status === 404 && mode === "get" && !isLocalHost) {
            return callAbacus("hit");
          }
          if (!res.ok) return null;
          return res.json();
        })
        .then((data) => {
          if (!data) {
            applyFallback();
            return;
          }
          const raw = data.value !== undefined ? data.value : data.count;
          const n = Number(raw);
          if (!Number.isFinite(n) || n < 0) {
            applyFallback();
            return;
          }
          const displayNum = Math.max(1, Math.floor(n));
          renderGlobalCount(
            displayNum,
            true,
            isLocalHost ? "全体集計（ローカル閲覧は非加算）" : "全訪問者リアルタイム集計"
          );
          try {
            window.localStorage.setItem(VISITOR_LAST_COUNT_STORAGE, String(displayNum));
            if (mode === "hit" && !alreadyCountedToday) {
              window.localStorage.setItem(VISITOR_DAY_STORAGE, today);
            }
          } catch (_) {}
        })
        .catch(() => {
          applyFallback();
        })
        .finally(() => {
          if (timer) window.clearTimeout(timer);
        });
    }

    const initialMode = isLocalHost || alreadyCountedToday ? "get" : "hit";
    callAbacus(initialMode);
  }

  /* ------------------------------------------------------------------------
     Boot
     ------------------------------------------------------------------------ */
  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initNavigation();
    initComparisonTable();
    initChartsSection();
    initVsComparator();
    initProfilesSection();
    initFinderSection();
    initInsights();
    initQuickSearch();
    initVisitorCounter();
  });
})();
