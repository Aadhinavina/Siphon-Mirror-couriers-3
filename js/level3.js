/**
 * Phase 15: Advanced Puzzle Challenge (Level 3).
 * Combines misaligned mirrors, oriented receivers, strict flow limits
 * (2 links / 140 flow), and moving blockers into a high-skill challenge.
 */
const Level3 = (() => {
  const TARGET_DELIVERIES = 6;
  const MAX_LINKS = 2;
  const MAX_BUDGET = 140;

  let active = false;
  let completed = false;

  function apply() {
    active = true;
    completed = false;

    if (typeof SiphonSystem.setLimits === "function") {
      SiphonSystem.setLimits(MAX_LINKS, MAX_BUDGET);
    }

    if (typeof SiphonSystem.addPresetLink === "function") {
      SiphonSystem.addPresetLink("c-0", "rx-mirror-intake");
    }

    if (typeof ReflectionSystem.flipMirrorByIndex === "function") {
      ReflectionSystem.flipMirrorByIndex(1);
      ReflectionSystem.flipMirrorByIndex(3);
    }
  }

  function deactivate() {
    active = false;
    completed = false;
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
      const msg = "CHALLENGE COMPLETE  •  PRESS [L] FOR LEVEL 1 OR [R] TO REPLAY";
      ctx.font = "700 13px 'Segoe UI', system-ui, sans-serif";
      const w = ctx.measureText(msg).width + 36;
      const x = width / 2 - w / 2;
      const y = height / 2 - 22;

      ctx.fillStyle = "rgba(120, 53, 15, 0.94)";
      ctx.fillRect(x, y, w, 44);
      ctx.strokeStyle = "#fbbf24";
      ctx.lineWidth = 2;
      ctx.strokeRect(x, y, w, 44);

      ctx.fillStyle = "#fef3c7";
      ctx.fillText(msg, width / 2, y + 22);
    } else {
      const done = DeliverySystem.getDeliveredCount();
      ctx.font = "600 11px 'Segoe UI', system-ui, sans-serif";
      ctx.fillStyle = "rgba(253, 230, 138, 0.92)";
      ctx.fillText(
        `LEVEL 3 CHALLENGE: ${done} / ${TARGET_DELIVERIES} DELIVERIES  •  LIMIT: ${MAX_LINKS} LINKS / ${MAX_BUDGET} FLOW`,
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
