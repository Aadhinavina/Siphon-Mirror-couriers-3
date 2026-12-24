/**
 * Phase 11: Starter Level 1 configuration & objective tracker.
 * Calm single-screen intro with simple pre-wired container connections
 * and a clear delivery goal.
 */
const Level1 = (() => {
  const TARGET_DELIVERIES = 3;
  let completed = false;

  function apply() {
    completed = false;

    // Pre-wire two calm starter siphon links (container -> receiver / bay)
    // using the exact node IDs registered by SiphonSystem.
    if (typeof SiphonSystem.addPresetLink === "function") {
      SiphonSystem.addPresetLink("c-0", "rx-real-intake");
      SiphonSystem.addPresetLink("c-4", "rx-real-dock");
    }
  }

  function update() {
    if (!completed && DeliverySystem.getDeliveredCount() >= TARGET_DELIVERIES) {
      completed = true;
    }
  }

  function render(ctx, width, height) {
    // Subtle goal pill in top-center below subtitle
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (completed) {
      const msg = "LEVEL 1 COMPLETE  •  PRESS [R] TO REPLAY";
      ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
      const w = ctx.measureText(msg).width + 36;
      const x = width / 2 - w / 2;
      const y = height / 2 - 22;

      ctx.fillStyle = "rgba(6, 78, 59, 0.92)";
      ctx.fillRect(x, y, w, 44);
      ctx.strokeStyle = "#34d399";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, 44);

      ctx.fillStyle = "#ecfdf5";
      ctx.fillText(msg, width / 2, y + 22);
    } else {
      const done = DeliverySystem.getDeliveredCount();
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "rgba(186, 230, 253, 0.85)";
      ctx.fillText(
        `LEVEL 1 GOAL: ${done} / ${TARGET_DELIVERIES} DELIVERIES`,
        width / 2,
        54
      );
    }
    ctx.restore();
  }

  return {
    apply,
    update,
    render,
    isCompleted: () => completed,
  };
})();
