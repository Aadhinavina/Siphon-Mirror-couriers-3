/**
 * Phase 12: Lightweight interactive Level 1 Tutorial.
 * Guides players through rotating mirrors, redirecting siphon flow,
 * and delivering symbols to properly oriented receivers.
 */
const TutorialSystem = (() => {
  const STEPS = [
    "STEP 1/3  •  Click any mirror (or press 1–4 / Space) to flip its orientation.",
    "STEP 2/3  •  Click a source container, then a receiver to redirect siphon flow.",
    "STEP 3/3  •  Align the reflected beam with a receiver's green chevron to deliver.",
  ];

  let stepIdx = 0;
  let completed = false;
  let fadeTimer = 0;
  let lastLinkCount = 0;

  function init() {
    stepIdx = 0;
    completed = false;
    fadeTimer = 0;
    lastLinkCount = SiphonSystem.getActiveLinkCount();
  }

  function onMirrorFlipped() {
    if (stepIdx === 0 && !completed) {
      stepIdx = 1;
      lastLinkCount = SiphonSystem.getActiveLinkCount();
    }
  }

  function update(dt) {
    if (completed) {
      if (fadeTimer > 0) fadeTimer = Math.max(0, fadeTimer - dt);
      return;
    }

    if (stepIdx === 1) {
      const currentLinks = SiphonSystem.getActiveLinkCount();
      if (currentLinks !== lastLinkCount) {
        stepIdx = 2;
      }
      lastLinkCount = currentLinks;
    }

    if (stepIdx === 2 && DeliverySystem.getDeliveredCount() >= 1) {
      completed = true;
      fadeTimer = 3.0;
    }
  }

  function render(ctx, width, height) {
    if (completed && fadeTimer <= 0) return;

    const text = completed
      ? "TUTORIAL COMPLETE  •  GREAT WORK!"
      : STEPS[stepIdx];

    ctx.save();
    ctx.globalAlpha = completed ? Math.min(1, fadeTimer) : 1;
    ctx.font = "600 12px 'Segoe UI', system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    const w = ctx.measureText(text).width + 32;
    const x = width / 2 - w / 2;
    const y = height - 66;

    ctx.fillStyle = completed ? "rgba(6, 78, 59, 0.9)" : "rgba(15, 23, 42, 0.9)";
    ctx.fillRect(x, y, w, 28);

    ctx.strokeStyle = completed ? "#34d399" : "#38bdf8";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(x, y, w, 28);

    ctx.fillStyle = completed ? "#d1fae5" : "#e0f2fe";
    ctx.fillText(text, width / 2, y + 14);
    ctx.restore();
  }

  return {
    init,
    onMirrorFlipped,
    update,
    render,
  };
})();
