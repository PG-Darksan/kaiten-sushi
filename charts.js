/* ==========================================================================
   回転寿司チェーン比較ナビ — Custom HiDPI Canvas Visualization Engine
   Charts:
     1. Metric Ranking Bar Chart (with Stacked Domestic/Overseas Store Mode)
     2. 5-Year Financial Trend Line Chart (with interactive hover crosshair)
     3. Strategic Positioning Bubble Chart (Revenue vs Margin, size = Stores)
     4. Head-to-Head 6-Axis Radar Chart (Chain A vs Chain B)
   ========================================================================== */

window.SUSHI_ATLAS_CHARTS = (function () {
  "use strict";

  function getThemeColors() {
    const isDark = document.documentElement.getAttribute("data-theme") === "dark";
    return {
      isDark,
      text: isDark ? "#eef1f5" : "#1c232b",
      textSec: isDark ? "#bcc4cf" : "#495462",
      textMuted: isDark ? "#8b95a5" : "#687382",
      grid: isDark ? "rgba(238,241,245,0.09)" : "rgba(28,35,43,0.09)",
      axis: isDark ? "rgba(238,241,245,0.2)" : "rgba(28,35,43,0.22)",
      surface: isDark ? "#1d2229" : "#ffffff",
      quadBg: isDark ? "rgba(238,241,245,0.03)" : "rgba(28,35,43,0.025)",
      zeroLine: isDark ? "rgba(228,93,74,0.45)" : "rgba(200,62,43,0.4)",
      danger: isDark ? "#f28482" : "#b83232"
    };
  }

  function setupCanvas(canvas, heightPx) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const rect = canvas.parentElement.getBoundingClientRect();
    const width = Math.max(280, Math.floor(rect.width));
    const height = heightPx || Math.max(290, Math.floor(rect.height));
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return { ctx, width, height };
  }

  function drawRoundedRect(ctx, x, y, w, h, r) {
    const radius = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2);
    ctx.beginPath();
    if (w >= 0) {
      ctx.moveTo(x + radius, y);
      ctx.lineTo(x + w - radius, y);
      ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
      ctx.lineTo(x + w, y + h - radius);
      ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
      ctx.lineTo(x + radius, y + h);
      ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
      ctx.lineTo(x, y + radius);
      ctx.quadraticCurveTo(x, y, x + radius, y);
    } else {
      const left = x + w;
      const aw = Math.abs(w);
      ctx.moveTo(left + radius, y);
      ctx.lineTo(left + aw - radius, y);
      ctx.quadraticCurveTo(left + aw, y, left + aw, y + radius);
      ctx.lineTo(left + aw, y + h - radius);
      ctx.quadraticCurveTo(left + aw, y + h, left + aw - radius, y + h);
      ctx.lineTo(left + radius, y + h);
      ctx.quadraticCurveTo(left, y + h, left, y + h - radius);
      ctx.lineTo(left, y + radius);
      ctx.quadraticCurveTo(left, y, left + radius, y);
    }
    ctx.closePath();
  }

  /* ------------------------------------------------------------------------
     1. Metric Ranking Horizontal Bar Chart (with Stacked Store Mode)
     ------------------------------------------------------------------------ */
  function renderRankingBarChart(canvas, chains, metricKey) {
    const theme = getThemeColors();
    const { ctx, width, height } = setupCanvas(canvas, 330);
    ctx.clearRect(0, 0, width, height);

    const metricMeta = {
      revenue: {
        unit: "億円",
        getValue: (c) => c.revenue,
        format: (v) => `${v.toLocaleString("ja-JP")}億円`
      },
      operatingProfit: {
        unit: "億円",
        getValue: (c) => c.operatingProfit,
        format: (v) => `${v >= 100 ? Math.round(v).toLocaleString("ja-JP") : v.toFixed(1)}億円`
      },
      operatingMargin: {
        unit: "%",
        getValue: (c) => c.operatingMargin,
        format: (v) => `${v.toFixed(1)}%`
      },
      stores: {
        unit: "店",
        stacked: true,
        getValue: (c) => c.storesTotal,
        format: (v) => `${v.toLocaleString("ja-JP")}店`
      },
      roe: {
        unit: "%",
        getValue: (c) => c.roe,
        format: (v) => `${v.toFixed(1)}%`
      },
      equityRatio: {
        unit: "%",
        getValue: (c) => c.equityRatio,
        format: (v) => `${v.toFixed(1)}%`
      }
    }[metricKey];

    const sorted = [...chains].sort((a, b) => {
      const va = metricMeta.getValue(a);
      const vb = metricMeta.getValue(b);
      if (va === null && vb === null) return 0;
      if (va === null) return 1;
      if (vb === null) return -1;
      return vb - va;
    });

    const padL = width < 480 ? 86 : 112;
    const padR = metricMeta.stacked ? (width < 520 ? 132 : 176) : width < 480 ? 86 : 114;
    const padT = metricMeta.stacked ? 30 : 14;
    const padB = 26;
    const chartW = Math.max(80, width - padL - padR);
    const chartH = height - padT - padB;

    const validVals = sorted.map((c) => metricMeta.getValue(c)).filter((v) => v !== null);
    const minVal = Math.min(0, ...validVals);
    const maxVal = Math.max(1, ...validVals);
    const range = maxVal - minVal || 1;
    const zeroX = padL + ((0 - minVal) / range) * chartW;

    // Stacked store legend
    if (metricMeta.stacked) {
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillStyle = theme.textMuted;
      ctx.textAlign = "left";
      ctx.fillStyle = "#1E4D6B";
      ctx.fillRect(padL, 7, 12, 10);
      ctx.fillStyle = theme.textSec;
      ctx.fillText("国内店舗", padL + 17, 16);

      ctx.fillStyle = "#D97706";
      ctx.fillRect(padL + 84, 7, 12, 10);
      ctx.fillStyle = theme.textSec;
      ctx.fillText("海外店舗", padL + 101, 16);
    }

    // Vertical gridlines
    const ticks = 4;
    ctx.strokeStyle = theme.grid;
    ctx.lineWidth = 1;
    ctx.font = '500 11px "DM Mono", monospace';
    ctx.fillStyle = theme.textMuted;
    ctx.textAlign = "center";

    for (let i = 0; i <= ticks; i++) {
      const v = minVal + (range * i) / ticks;
      const x = padL + ((v - minVal) / range) * chartW;
      ctx.beginPath();
      ctx.moveTo(x, padT);
      ctx.lineTo(x, height - padB);
      ctx.stroke();

      const lbl =
        metricMeta.unit === "%" ? `${v.toFixed(0)}%` : Math.round(v).toLocaleString("ja-JP");
      ctx.fillText(lbl, x, height - 8);
    }

    if (minVal < 0) {
      ctx.strokeStyle = theme.zeroLine;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(zeroX, padT);
      ctx.lineTo(zeroX, height - padB);
      ctx.stroke();
    }

    // Bars
    const rowH = chartH / sorted.length;
    const barH = Math.min(28, rowH * 0.56);

    sorted.forEach((chain, i) => {
      const cy = padT + i * rowH + rowH / 2;
      const by = cy - barH / 2;
      const val = metricMeta.getValue(chain);

      // Chain label on left
      ctx.font = '700 12.5px "Noto Sans JP", sans-serif';
      ctx.fillStyle = theme.text;
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";
      ctx.fillText(chain.shortName, padL - 12, cy);

      if (val === null) {
        ctx.font = '500 11.5px "Noto Sans JP", sans-serif';
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "left";
        ctx.fillText("非開示（セグメント）", zeroX + 8, cy);
        return;
      }

      if (metricMeta.stacked) {
        const domW = (chain.storesDomestic / range) * chartW;
        const ovsW = ((chain.storesOverseas || 0) / range) * chartW;

        ctx.fillStyle = chain.color;
        drawRoundedRect(ctx, zeroX, by, Math.max(4, domW), barH, 5);
        ctx.fill();

        if (ovsW > 0) {
          ctx.fillStyle = theme.isDark ? "rgba(255,255,255,0.28)" : "rgba(28,35,43,0.22)";
          drawRoundedRect(ctx, zeroX + domW + 2, by, Math.max(4, ovsW - 2), barH, 5);
          ctx.fill();
          ctx.fillStyle = "#D97706";
          ctx.globalAlpha = 0.85;
          drawRoundedRect(ctx, zeroX + domW + 2, by, Math.max(4, ovsW - 2), barH, 5);
          ctx.fill();
          ctx.globalAlpha = 1;
        }

        ctx.font = '600 11.5px "DM Mono", monospace';
        ctx.fillStyle = theme.text;
        ctx.textAlign = "left";
        const breakdown =
          chain.storesOverseas !== null
            ? `${val.toLocaleString("ja-JP")}店 (${chain.storesDomestic}+${chain.storesOverseas})`
            : `${val.toLocaleString("ja-JP")}店 (国内)`;
        ctx.fillText(breakdown, zeroX + domW + ovsW + 8, cy);
      } else {
        const w = (val / range) * chartW;
        ctx.fillStyle = val < 0 ? theme.danger : chain.color;
        drawRoundedRect(ctx, zeroX, by, w, barH, 5);
        ctx.fill();

        ctx.font = '600 12px "DM Mono", monospace';
        ctx.fillStyle = val < 0 ? theme.danger : theme.text;
        ctx.textAlign = "left";
        const labelX = val >= 0 ? zeroX + w + 8 : zeroX + 8;
        ctx.fillText(metricMeta.format(val), labelX, cy);
      }
    });
  }

  /* ------------------------------------------------------------------------
     2. 5-Year Trend Multi-Line Chart (with Interactive Hover Tooltip)
     ------------------------------------------------------------------------ */
  function renderTrendLineChart(canvas, tooltipEl, years, chains, metricKey, activeIds) {
    const theme = getThemeColors();
    const { ctx, width, height } = setupCanvas(canvas, 340);

    const visibleChains = chains.filter((c) => activeIds.has(c.id));
    const allValues = [];
    visibleChains.forEach((c) => {
      c.history[metricKey].forEach((v) => {
        if (v !== null && v !== undefined) allValues.push(v);
      });
    });

    const minRaw = allValues.length ? Math.min(0, ...allValues) : 0;
    const maxRaw = allValues.length ? Math.max(10, ...allValues) : 100;
    const minY = minRaw < 0 ? Math.floor(minRaw * 1.15) : 0;
    const maxY = Math.ceil(maxRaw * 1.1);
    const rangeY = maxY - minY || 1;

    const padL = width < 480 ? 52 : 66;
    const padR = 26;
    const padT = 20;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const xAt = (idx) => padL + (idx / (years.length - 1)) * plotW;
    const yAt = (val) => padT + ((maxY - val) / rangeY) * plotH;

    function draw(hoverIndex) {
      ctx.clearRect(0, 0, width, height);

      // Horizontal gridlines
      const yTicks = 5;
      ctx.font = '500 11px "DM Mono", monospace';
      ctx.textAlign = "right";
      ctx.textBaseline = "middle";

      for (let i = 0; i <= yTicks; i++) {
        const v = minY + (rangeY * i) / yTicks;
        const y = yAt(v);
        ctx.strokeStyle = theme.grid;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(width - padR, y);
        ctx.stroke();

        ctx.fillStyle = theme.textMuted;
        ctx.fillText(`${Math.round(v).toLocaleString("ja-JP")}`, padL - 10, y);
      }

      // Zero line if negative values exist
      if (minY < 0) {
        const zy = yAt(0);
        ctx.strokeStyle = theme.zeroLine;
        ctx.lineWidth = 1.4;
        ctx.setLineDash([4, 4]);
        ctx.beginPath();
        ctx.moveTo(padL, zy);
        ctx.lineTo(width - padR, zy);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // X-axis year labels
      ctx.textAlign = "center";
      ctx.textBaseline = "top";
      ctx.font = '600 11.5px "DM Mono", monospace';
      years.forEach((yr, idx) => {
        const x = xAt(idx);
        ctx.fillStyle = hoverIndex === idx ? theme.text : theme.textMuted;
        ctx.fillText(`FY${yr}`, x, height - padB + 10);
      });

      // Vertical hover guide
      if (hoverIndex !== null && hoverIndex >= 0 && hoverIndex < years.length) {
        const hx = xAt(hoverIndex);
        ctx.strokeStyle = theme.axis;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 3]);
        ctx.beginPath();
        ctx.moveTo(hx, padT);
        ctx.lineTo(hx, height - padB);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Plot each active chain
      visibleChains.forEach((chain) => {
        const series = chain.history[metricKey];
        ctx.strokeStyle = chain.color;
        ctx.lineWidth = 2.6;
        ctx.lineJoin = "round";
        ctx.lineCap = "round";
        ctx.beginPath();

        let started = false;
        series.forEach((val, idx) => {
          if (val === null || val === undefined) {
            started = false;
            return;
          }
          const x = xAt(idx);
          const y = yAt(val);
          if (!started) {
            ctx.moveTo(x, y);
            started = true;
          } else {
            ctx.lineTo(x, y);
          }
        });
        ctx.stroke();

        // Data points
        series.forEach((val, idx) => {
          if (val === null || val === undefined) return;
          const x = xAt(idx);
          const y = yAt(val);
          const isHov = hoverIndex === idx;
          ctx.beginPath();
          ctx.arc(x, y, isHov ? 5.5 : 3.8, 0, Math.PI * 2);
          ctx.fillStyle = theme.surface;
          ctx.fill();
          ctx.lineWidth = isHov ? 2.8 : 2.2;
          ctx.strokeStyle = chain.color;
          ctx.stroke();
        });
      });
    }

    draw(null);

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      if (mx < padL - 12 || mx > width - padR + 12) {
        draw(null);
        tooltipEl.classList.remove("is-visible");
        return;
      }
      let bestIdx = 0;
      let bestDist = Infinity;
      years.forEach((_, idx) => {
        const d = Math.abs(mx - xAt(idx));
        if (d < bestDist) {
          bestDist = d;
          bestIdx = idx;
        }
      });
      draw(bestIdx);

      const rows = visibleChains
        .map((c) => {
          const val = c.history[metricKey][bestIdx];
          const textVal =
            val === null || val === undefined
              ? "非開示"
              : `${val >= 100 || val <= -100 ? Math.round(val).toLocaleString("ja-JP") : val.toFixed(1)}億円`;
          return `<div style="display:flex;justify-content:space-between;gap:12px;">
            <span><span style="display:inline-block;width:8px;height:8px;border-radius:50%;background:${c.color};margin-right:6px;"></span>${c.shortName}</span>
            <strong style="font-family:var(--font-mono);">${textVal}</strong>
          </div>`;
        })
        .join("");

      const metricLabel = metricKey === "revenue" ? "売上高" : "営業利益";
      tooltipEl.innerHTML = `<div class="chart-tooltip-title">FY${years[bestIdx]} ${metricLabel}</div>${rows}`;
      const tx = Math.min(width - 210, Math.max(12, xAt(bestIdx) + 14));
      tooltipEl.style.left = `${tx}px`;
      tooltipEl.style.top = `14px`;
      tooltipEl.classList.add("is-visible");
    };

    canvas.onmouseleave = () => {
      draw(null);
      tooltipEl.classList.remove("is-visible");
    };
  }

  /* ------------------------------------------------------------------------
     3. Strategic Positioning Bubble Chart (Revenue vs Operating Margin)
     ------------------------------------------------------------------------ */
  function renderBubbleChart(canvas, tooltipEl, chains) {
    const theme = getThemeColors();
    const { ctx, width, height } = setupCanvas(canvas, 340);

    const padL = 56;
    const padR = 26;
    const padT = 28;
    const padB = 42;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const maxRev = 6200;
    const maxMargin = 14;
    const xAt = (rev) => padL + (rev / maxRev) * plotW;
    const yAt = (m) => padT + ((maxMargin - m) / maxMargin) * plotH;
    const rAt = (stores) => 9.5 + Math.sqrt(stores) * 0.58;

    const points = chains.map((c) => ({
      chain: c,
      x: xAt(c.revenue),
      y: yAt(c.operatingMargin),
      r: rAt(c.storesTotal)
    }));

    function draw(hoverId) {
      ctx.clearRect(0, 0, width, height);

      // Subtle Quadrant Background (threshold: Rev 2000億, Margin 6%)
      const midX = xAt(2000);
      const midY = yAt(6);
      ctx.fillStyle = theme.quadBg;
      ctx.fillRect(midX, padT, width - padR - midX, midY - padT);

      // Grid lines
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      [0, 1000, 2000, 3000, 4000, 5000, 6000].forEach((rv) => {
        const x = xAt(rv);
        ctx.beginPath();
        ctx.moveTo(x, padT);
        ctx.lineTo(x, height - padB);
        ctx.stroke();

        ctx.font = '500 10.5px "DM Mono", monospace';
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillText(`${rv.toLocaleString("ja-JP")}`, x, height - padB + 8);
      });

      [0, 3, 6, 9, 12].forEach((mg) => {
        const y = yAt(mg);
        ctx.beginPath();
        ctx.moveTo(padL, y);
        ctx.lineTo(width - padR, y);
        ctx.stroke();

        ctx.font = '500 10.5px "DM Mono", monospace';
        ctx.fillStyle = theme.textMuted;
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        ctx.fillText(`${mg}%`, padL - 8, y);
      });

      // Quadrant labels (positioned comfortably above y=12% gridline)
      ctx.font = '600 10.5px "Noto Sans JP", sans-serif';
      ctx.fillStyle = theme.textMuted;
      ctx.textAlign = "right";
      ctx.textBaseline = "top";
      ctx.fillText("高収益・グローバル覇者ゾーン", width - padR - 8, padT + 4);
      ctx.textAlign = "left";
      ctx.fillText("高収益・特化型モデル", padL + 8, padT + 4);

      // Axis captions
      ctx.font = '600 11px "Noto Sans JP", sans-serif';
      ctx.fillStyle = theme.textSec;
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText("売上高（億円） →", padL + plotW / 2, height - 2);

      // Bubbles
      points.forEach((p) => {
        const isHov = p.chain.id === hoverId;
        ctx.beginPath();
        ctx.arc(p.x, p.y, isHov ? p.r + 3 : p.r, 0, Math.PI * 2);
        ctx.fillStyle = p.chain.color;
        ctx.globalAlpha = isHov ? 0.92 : 0.78;
        ctx.fill();
        ctx.globalAlpha = 1;
        ctx.lineWidth = isHov ? 2.5 : 1.6;
        ctx.strokeStyle = theme.surface;
        ctx.stroke();

        // Label placement with slight custom offsets to avoid overlap
        ctx.font = '700 11.5px "Noto Sans JP", sans-serif';
        ctx.fillStyle = theme.text;
        let lx = p.x;
        let ly = p.y - p.r - 8;
        let align = "center";
        if (p.chain.id === "choushimaru") {
          ly = p.y + p.r + 14;
        } else if (p.chain.id === "sushiro") {
          lx = p.x - p.r - 6;
          ly = p.y + 4;
          align = "right";
        } else if (p.chain.id === "uobei") {
          lx = p.x + p.r + 6;
          ly = p.y - 4;
          align = "left";
        }
        ctx.textAlign = align;
        ctx.textBaseline = "middle";
        ctx.fillText(p.chain.shortName, lx, ly);
      });
    }

    draw(null);

    canvas.onmousemove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left;
      const my = e.clientY - rect.top;
      let hit = null;
      for (const p of points) {
        const dist = Math.hypot(mx - p.x, my - p.y);
        if (dist <= p.r + 8) {
          hit = p;
          break;
        }
      }
      if (!hit) {
        draw(null);
        tooltipEl.classList.remove("is-visible");
        return;
      }
      draw(hit.chain.id);
      const c = hit.chain;
      tooltipEl.innerHTML = `
        <div class="chart-tooltip-title">${c.name}</div>
        <div>売上高：<strong>${c.revenueExact}</strong></div>
        <div>営業利益：<strong>${c.operatingProfitExact}</strong>（利益率 ${c.operatingMargin.toFixed(1)}%）</div>
        <div>店舗数：<strong>${c.storesTotal.toLocaleString("ja-JP")}店</strong></div>
      `;
      const tx = Math.min(width - 210, Math.max(12, hit.x + 16));
      const ty = Math.min(height - 96, Math.max(12, hit.y - 24));
      tooltipEl.style.left = `${tx}px`;
      tooltipEl.style.top = `${ty}px`;
      tooltipEl.classList.add("is-visible");
    };

    canvas.onmouseleave = () => {
      draw(null);
      tooltipEl.classList.remove("is-visible");
    };
  }

  /* ------------------------------------------------------------------------
     4. Head-to-Head 6-Axis Radar Chart
     ------------------------------------------------------------------------ */
  function renderRadarChart(canvas, chainA, chainB) {
    const theme = getThemeColors();
    const { ctx, width, height } = setupCanvas(canvas, 320);
    ctx.clearRect(0, 0, width, height);

    const axes = [
      { key: "scale", label: "売上規模" },
      { key: "profitability", label: "収益性" },
      { key: "domesticStores", label: "国内店舗網" },
      { key: "globalPower", label: "海外展開" },
      { key: "valuePrice", label: "コスパ" },
      { key: "dxExperience", label: "体験・DX" }
    ];

    const cx = width / 2;
    const cy = height / 2 + 8;
    const radius = Math.min(width, height) * 0.34;
    const levels = 4;

    // Concentric hex grids
    for (let lv = 1; lv <= levels; lv++) {
      const r = (radius * lv) / levels;
      ctx.beginPath();
      axes.forEach((_, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.strokeStyle = theme.grid;
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    // Spokes & labels
    axes.forEach((ax, i) => {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(x, y);
      ctx.strokeStyle = theme.grid;
      ctx.stroke();

      const lx = cx + Math.cos(angle) * (radius + 24);
      const ly = cy + Math.sin(angle) * (radius + 20);
      ctx.font = '600 11.5px "Noto Sans JP", sans-serif';
      ctx.fillStyle = theme.textSec;
      ctx.textAlign = Math.cos(angle) > 0.2 ? "left" : Math.cos(angle) < -0.2 ? "right" : "center";
      ctx.textBaseline = "middle";
      ctx.fillText(ax.label, lx, ly);
    });

    function drawPolygon(chain, dashed) {
      ctx.beginPath();
      axes.forEach((ax, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        const r = (radius * chain.radar[ax.key]) / 100;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      });
      ctx.closePath();
      ctx.fillStyle = chain.color;
      ctx.globalAlpha = 0.2;
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.strokeStyle = chain.color;
      ctx.lineWidth = 2.4;
      if (dashed) ctx.setLineDash([5, 3]);
      ctx.stroke();
      ctx.setLineDash([]);

      axes.forEach((ax, i) => {
        const angle = -Math.PI / 2 + (i * Math.PI * 2) / axes.length;
        const r = (radius * chain.radar[ax.key]) / 100;
        const x = cx + Math.cos(angle) * r;
        const y = cy + Math.sin(angle) * r;
        ctx.beginPath();
        ctx.arc(x, y, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = chain.color;
        ctx.fill();
      });
    }

    drawPolygon(chainA, false);
    if (chainB.id !== chainA.id) {
      drawPolygon(chainB, true);
    }

    // Compact legend at top
    ctx.font = '700 12px "Noto Sans JP", sans-serif';
    ctx.textBaseline = "middle";
    ctx.fillStyle = chainA.color;
    ctx.fillRect(14, 12, 14, 4);
    ctx.fillStyle = theme.text;
    ctx.textAlign = "left";
    ctx.fillText(chainA.name, 34, 14);

    ctx.fillStyle = chainB.color;
    ctx.fillRect(width - 130, 12, 14, 4);
    ctx.fillStyle = theme.text;
    ctx.fillText(chainB.name, width - 110, 14);
  }

  return {
    renderRankingBarChart,
    renderTrendLineChart,
    renderBubbleChart,
    renderRadarChart
  };
})();
