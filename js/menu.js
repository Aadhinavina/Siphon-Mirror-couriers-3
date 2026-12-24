/**
 * Phase 18: Start Menu, Level Selection, Pause & Restart Menu.
 * Supports clickable canvas buttons and keyboard shortcuts (Enter, Esc, M).
 */
const GameMenu = (() => {
  let visible = true;
  let mode = "start"; // "start" | "pause"
  let selectedLevel = 1;
  let buttons = []; // { id, x, y, w, h, label, accent, action }

  function buildButtons(width, height) {
    const cx = width / 2;
    const cy = height / 2;
    buttons = [];

    // Level select row (2 complete levels)
    const lvlW = 128;
    const lvlGap = 16;
    const rowStart = cx - (lvlW * 2 + lvlGap) / 2;
    [1, 2].forEach((lvl, i) => {
      const isSelected = selectedLevel === lvl;
      buttons.push({
        id: `lvl-${lvl}`,
        x: rowStart + i * (lvlW + lvlGap),
        y: cy - 6,
        w: lvlW,
        h: 34,
        label: `LEVEL ${lvl}`,
        accent: isSelected ? "#38bdf8" : "#475569",
        fill: isSelected ? "rgba(14, 116, 144, 0.45)" : "rgba(15, 23, 42, 0.85)",
        action: () => {
          selectedLevel = lvl;
        },
      });
    });

    if (mode === "start") {
      buttons.push({
        id: "start",
        x: cx - 100,
        y: cy + 48,
        w: 200,
        h: 42,
        label: "START GAME",
        accent: "#34d399",
        fill: "rgba(6, 78, 59, 0.85)",
        action: () => ({ type: "start", level: selectedLevel }),
      });
    } else {
      buttons.push({
        id: "resume",
        x: cx - 154,
        y: cy + 48,
        w: 146,
        h: 40,
        label: "RESUME",
        accent: "#38bdf8",
        fill: "rgba(12, 74, 110, 0.85)",
        action: () => ({ type: "resume" }),
      });
      buttons.push({
        id: "restart",
        x: cx + 8,
        y: cy + 48,
        w: 146,
        h: 40,
        label: "RESTART LEVEL",
        accent: "#fbbf24",
        fill: "rgba(120, 53, 15, 0.85)",
        action: () => ({ type: "start", level: selectedLevel }),
      });
    }
  }

  function showStart(level = 1) {
    selectedLevel = level;
    mode = "start";
    visible = true;
  }

  function togglePause(level = 1) {
    if (visible && mode === "pause") {
      visible = false;
      return;
    }
    selectedLevel = level;
    mode = "pause";
    visible = true;
  }

  function hide() {
    visible = false;
  }

  function handleClick(x, y, width, height) {
    if (!visible) return null;
    buildButtons(width, height);
    for (const btn of buttons) {
      if (x >= btn.x && x <= btn.x + btn.w && y >= btn.y && y <= btn.y + btn.h) {
        const res = btn.action();
        if (res && (res.type === "start" || res.type === "resume")) {
          visible = false;
          return res;
        }
        return { type: "select" };
      }
    }
    return { type: "block" };
  }

  function render(ctx, width, height) {
    if (!visible) return;
    buildButtons(width, height);

    ctx.save();
    // Dim backdrop
    ctx.fillStyle = "rgba(5, 9, 18, 0.78)";
    ctx.fillRect(0, 0, width, height);

    const cardW = 420;
    const cardH = 236;
    const cardX = width / 2 - cardW / 2;
    const cardY = height / 2 - cardH / 2 - 6;

    ctx.fillStyle = "rgba(15, 23, 42, 0.96)";
    ctx.fillRect(cardX, cardY, cardW, cardH);
    ctx.strokeStyle = "#38bdf8";
    ctx.lineWidth = 2;
    ctx.strokeRect(cardX, cardY, cardW, cardH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(GAME_CONFIG.title, width / 2, cardY + 42);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(
      mode === "start"
        ? "Select a level and press START GAME (or Enter)"
        : "PAUSED  •  Select level, resume, or restart",
      width / 2,
      cardY + 74
    );

    // Draw buttons
    for (const btn of buttons) {
      ctx.fillStyle = btn.fill;
      ctx.fillRect(btn.x, btn.y, btn.w, btn.h);
      ctx.strokeStyle = btn.accent;
      ctx.lineWidth = 1.8;
      ctx.strokeRect(btn.x, btn.y, btn.w, btn.h);

      ctx.fillStyle = "#f8fafc";
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(btn.label, btn.x + btn.w / 2, btn.y + btn.h / 2);
    }

    ctx.fillStyle = "#64748b";
    ctx.font = "11px monospace";
    ctx.fillText("[Esc / M] Menu   [R] Restart   [L] Switch Level", width / 2, cardY + cardH - 18);

    ctx.restore();
  }

  return {
    showStart,
    togglePause,
    hide,
    handleClick,
    render,
    isVisible: () => visible,
    getSelectedLevel: () => selectedLevel,
  };
})();
