/**
 * Phase 16: Dedicated HUD module.
 * Displays level info, graphical resource meter, delivery progress bar,
 * receiver status indicators, and control instructions.
 */
const GameHUD = (() => {
  function getLevelMeta(currentLevel) {
    if (currentLevel === 3) return { label: "LVL 3", target: 6, color: "#fbbf24" };
    if (currentLevel === 2) return { label: "LVL 2", target: 5, color: "#a78bfa" };
    return { label: "LVL 1", target: 3, color: "#38bdf8" };
  }

  function renderTopBar(ctx, width, currentLevel, fps) {
    const meta = getLevelMeta(currentLevel);
    const budget = SiphonSystem.getBudget();
    const maxBudget = SiphonSystem.getMaxBudget();
    const budgetRatio = maxBudget > 0 ? Math.max(0, Math.min(1, budget / maxBudget)) : 0;

    const active = SiphonSystem.getActiveLinkCount();
    const maxLinks = SiphonSystem.getMaxLinks();
    const delivered = DeliverySystem.getDeliveredCount();
    const rejected = DeliverySystem.getRejectedCount();

    // Subtle header backdrop
    ctx.fillStyle = "rgba(8, 13, 22, 0.88)";
    ctx.fillRect(0, 0, width, 40);

    // Title
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#f1f5f9";
    ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(GAME_CONFIG.title, 32, 20);

    // Level badge pill
    ctx.fillStyle = "rgba(15, 23, 42, 0.95)";
    ctx.fillRect(236, 10, 56, 20);
    ctx.strokeStyle = meta.color;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(236, 10, 56, 20);
    ctx.fillStyle = meta.color;
    ctx.font = "700 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(meta.label, 264, 20);

    // Graphical Flow Resource Meter
    const meterX = 320;
    const meterY = 13;
    const meterW = 140;
    const meterH = 14;
    const meterColor =
      budgetRatio <= 0 ? "#f87171" : budgetRatio < 0.35 ? "#fbbf24" : "#38bdf8";

    ctx.fillStyle = "#0f172a";
    ctx.fillRect(meterX, meterY, meterW, meterH);
    ctx.fillStyle = meterColor;
    ctx.fillRect(meterX + 1, meterY + 1, (meterW - 2) * budgetRatio, meterH - 2);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 1;
    ctx.strokeRect(meterX, meterY, meterW, meterH);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "700 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(`FLOW ${budget}/${maxBudget}`, meterX + meterW / 2, meterY + 7);

    // Stats on the right
    ctx.textAlign = "right";
    ctx.fillStyle = "#94a3b8";
    ctx.font = "11px monospace";
    ctx.fillText(
      `OK:${delivered}/${meta.target}  MISS:${rejected}  LINKS:${active}/${maxLinks}  FPS:${fps}`,
      width - 32,
      20
    );

    // Thin level progress line beneath header
    const progress = Math.max(0, Math.min(1, delivered / meta.target));
    ctx.fillStyle = "rgba(30, 41, 59, 0.9)";
    ctx.fillRect(32, 40, width - 64, 3);
    ctx.fillStyle = progress >= 1 ? "#34d399" : meta.color;
    ctx.fillRect(32, 40, (width - 64) * progress, 3);
  }

  function renderBottomBar(ctx, width, height) {
    // Receiver status pips (left)
    const startX = 32;
    const y = height - 16;

    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.font = "600 10px monospace";
    ctx.fillStyle = "#64748b";
    ctx.fillText("RX:", startX, y);

    GameEntities.RECEIVERS.forEach((rx, idx) => {
      const px = startX + 32 + idx * 54;
      const color = rx.plane === "real" ? "#38bdf8" : "#a78bfa";
      ctx.beginPath();
      ctx.arc(px, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.fillStyle = "#94a3b8";
      ctx.fillText(`R${idx + 1}`, px + 9, y);
    });

    // Concise control instructions (right)
    ctx.textAlign = "right";
    ctx.fillStyle = "rgba(148, 163, 184, 0.8)";
    ctx.font = "11px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(
      "WASD Move  •  Click/1-4/Space Mirror  •  Q Clear Flow  •  L Level  •  R Reset",
      width - 32,
      y
    );
  }

  function render(ctx, width, height, currentLevel, fps) {
    ctx.save();
    renderTopBar(ctx, width, currentLevel, fps);
    renderBottomBar(ctx, width, height);
    ctx.restore();
  }

  return { render };
})();
