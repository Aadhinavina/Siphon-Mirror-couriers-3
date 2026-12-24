/**
 * Phase 13: Advanced Level 2 configuration.
 * Tighter resource limits (2 max siphons, 180 flow budget),
 * higher delivery target (5), and a cross-plane starter link.
 */
const Level2 = (() => {
  const TARGET_DELIVERIES = 5;
  const MAX_LINKS = 2;
  const MAX_BUDGET = 180;

  let active = false;
  let completed = false;

  function apply() {
    active = true;
    completed = false;

    if (typeof SiphonSystem.setLimits === "function") {
      SiphonSystem.setLimits(MAX_LINKS, MAX_BUDGET);
    }

    // Start with a cross-mirror siphon link requiring careful budget use
    if (typeof SiphonSystem.addPresetLink === "function") {
      SiphonSystem.addPresetLink("c-4", "rx-mirror-dock");
    }

    // Flip mirrors 0 and 2 so the beam starts misaligned
    if (typeof ReflectionSystem.flipMirrorByIndex === "function") {
      ReflectionSystem.flipMirrorByIndex(0);
      ReflectionSystem.flipMirrorByIndex(2);
    }
  }

  function deactivate() {
    active = false;
    completed = false;
    if (typeof SiphonSystem.setLimits === "function") {
      SiphonSystem.setLimits(3, 300);
    }
  }

  function update() {
    if (!active) return;
    if (!completed && DeliverySystem.getDeliveredCount() >= TARGET_DELIVERIES) {
      completed = true;
    }
  }

  function render(ctx, width, height) {
    if (!active) return;

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    if (completed) {
      const msg = "LEVEL 2 COMPLETE  •  PRESS [L] FOR LEVEL 1 OR [R] TO REPLAY";
      ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
      const w = ctx.measureText(msg).width + 36;
      const x = width / 2 - w / 2;
      const y = height / 2 - 22;

      ctx.fillStyle = "rgba(46, 16, 101, 0.92)";
      ctx.fillRect(x, y, w, 44);
      ctx.strokeStyle = "#a78bfa";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, 44);

      ctx.fillStyle = "#f5f3ff";
      ctx.fillText(msg, width / 2, y + 22);
    } else {
      const done = DeliverySystem.getDeliveredCount();
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "rgba(221, 214, 254, 0.9)";
      ctx.fillText(
        `LEVEL 2 GOAL: ${done} / ${TARGET_DELIVERIES} DELIVERIES  •  LIMIT: ${MAX_LINKS} LINKS / ${MAX_BUDGET} FLOW`,
        width / 2,
        54
      );
    }
    ctx.restore();
  }

  return {
    apply,
    deactivate,
    update,
    render,
    isActive: () => active,
    isCompleted: () => completed,
  };
})();
