/**
 * Phase 17: Unified Win & Lose Conditions.
 * Tracks victory (all required oriented deliveries completed) and failure
 * (flow budget depleted or max misoriented deliveries exceeded).
 */
const GameStateManager = (() => {
  const MAX_MISSES = 5;

  let status = "playing"; // "playing" | "won" | "lost"
  let failReason = "";

  function getTarget(level) {
    if (level === 3) return 6;
    if (level === 2) return 5;
    return 3;
  }

  function reset() {
    status = "playing";
    failReason = "";
  }

  function update(level) {
    if (status !== "playing") return;

    const target = getTarget(level);
    const delivered = DeliverySystem.getDeliveredCount();
    const rejected = DeliverySystem.getRejectedCount();
    const budget = SiphonSystem.getBudget();

    if (delivered >= target) {
      status = "won";
      failReason = "";
      return;
    }

    if (budget <= 0) {
      status = "lost";
      failReason = "Flow budget depleted";
      return;
    }

    if (rejected >= MAX_MISSES) {
      status = "lost";
      failReason = `Too many misoriented deliveries (${rejected}/${MAX_MISSES})`;
    }
  }

  function render(ctx, width, height, level) {
    if (status === "playing") return;

    const isWin = status === "won";
    const accent = isWin ? "#34d399" : "#f87171";
    const bg = isWin ? "rgba(6, 40, 32, 0.94)" : "rgba(45, 16, 20, 0.94)";
    const title = isWin
      ? (level === 2 ? "GAME COMPLETE!" : `LEVEL ${level} VICTORY`)
      : "MISSION FAILED";
    const sub = isWin
      ? (level === 2
          ? "Both levels cleared — master siphon courier!"
          : `All ${getTarget(level)} symbols delivered correctly.`)
      : failReason;
    const hint = isWin
      ? (level === 2
          ? "Press [R] to Replay  •  [L] for Level 1"
          : "Press [L] for Level 2  •  [R] to Replay")
      : "Press [R] to Retry";

    ctx.save();
    // Dim backdrop
    ctx.fillStyle = "rgba(5, 8, 15, 0.55)";
    ctx.fillRect(0, 0, width, height);

    const cardW = 380;
    const cardH = 148;
    const x = width / 2 - cardW / 2;
    const y = height / 2 - cardH / 2;

    ctx.fillStyle = bg;
    ctx.fillRect(x, y, cardW, cardH);
    ctx.strokeStyle = accent;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(x, y, cardW, cardH);

    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = accent;
    ctx.font = "700 22px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, width / 2, y + 40);

    ctx.fillStyle = "#e2e8f0";
    ctx.font = "500 13px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(sub, width / 2, y + 76);

    ctx.fillStyle = "#94a3b8";
    ctx.font = "600 12px monospace";
    ctx.fillText(
      `OK:${DeliverySystem.getDeliveredCount()}  MISS:${DeliverySystem.getRejectedCount()}  FLOW:${SiphonSystem.getBudget()}`,
      width / 2,
      y + 102
    );

    ctx.fillStyle = "#cbd5e1";
    ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(hint, width / 2, y + 128);

    ctx.restore();
  }

  return {
    reset,
    update,
    render,
    getStatus: () => status,
    getMaxMisses: () => MAX_MISSES,
  };
})();
