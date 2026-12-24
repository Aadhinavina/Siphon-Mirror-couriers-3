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
      // Victory card is rendered by GameStateManager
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
