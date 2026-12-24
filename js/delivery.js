/**
 * Phase 6: Symbol Delivery System.
 * Detects when the reflected symbol pulse reaches a receiver or crosses
 * into an active siphon link, spawns delivery burst effects, and tracks
 * delivered symbols.
 */
const DeliverySystem = (() => {
  const DELIVERY_RADIUS = 30;
  const COOLDOWN_SEC = 0.85;

  let deliveredCount = 0;
  let rejectedCount = 0;
  let lastTriggerByReceiver = {};
  let bursts = []; // { x, y, radius, alpha, color }

  function init() {
    deliveredCount = 0;
    rejectedCount = 0;
    lastTriggerByReceiver = {};
    bursts = [];
  }

  function spawnBurst(x, y, color) {
    bursts.push({ x, y, radius: 14, alpha: 0.95, color });
  }

  function isOrientationAccepted(rx, dx, dy) {
    if (!rx.acceptDir) return true;
    return Math.round(dx) === rx.acceptDir.dx && Math.round(dy) === rx.acceptDir.dy;
  }

  function deliverToReceiver(rx, pos, elapsed) {
    const last = lastTriggerByReceiver[rx.id] ?? -Infinity;
    if (elapsed - last < COOLDOWN_SEC) return;

    lastTriggerByReceiver[rx.id] = elapsed;

    if (!isOrientationAccepted(rx, pos.dx, pos.dy)) {
      rejectedCount += 1;
      spawnBurst(rx.x, rx.y, "#f87171");
      return;
    }

    deliveredCount += 1;

    const color = rx.plane === "real" ? "#38bdf8" : "#a78bfa";
    spawnBurst(rx.x, rx.y, color);

    // Reward the receiver with a siphon flow boost
    if (typeof SiphonSystem.boostNode === "function") {
      SiphonSystem.boostNode(rx.id, 12);
    }

    // Propagate symbol burst along any outgoing active siphon links
    if (typeof SiphonSystem.getOutgoingTargets === "function") {
      const targets = SiphonSystem.getOutgoingTargets(rx.id);
      for (const target of targets) {
        spawnBurst(
          target.x,
          target.y,
          target.plane === "real" ? "#38bdf8" : "#a78bfa"
        );
        SiphonSystem.boostNode(target.id, 8);
      }
    }
  }

  function update(dt, elapsed) {
    // Check if the current reflected symbol pulse is passing a receiver
    if (typeof ReflectionSystem.getPulsePosition === "function") {
      const pos = ReflectionSystem.getPulsePosition();
      if (pos) {
        for (const rx of GameEntities.RECEIVERS) {
          const dx = pos.x - rx.x;
          const dy = pos.y - rx.y;
          if (dx * dx + dy * dy <= DELIVERY_RADIUS * DELIVERY_RADIUS) {
            deliverToReceiver(rx, pos, elapsed);
          }
        }
      }
    }

    // Animate expanding delivery bursts
    for (let i = bursts.length - 1; i >= 0; i--) {
      const b = bursts[i];
      b.radius += 72 * dt;
      b.alpha -= 1.5 * dt;
      if (b.alpha <= 0) {
        bursts.splice(i, 1);
      }
    }
  }

  function render(ctx) {
    // Highlight receivers aligned with the active reflected beam path
    if (typeof ReflectionSystem.getPathPoints === "function") {
      const pts = ReflectionSystem.getPathPoints();
      for (const rx of GameEntities.RECEIVERS) {
        let aligned = false;
        for (let i = 0; i < pts.length - 1; i++) {
          const a = pts[i];
          const b = pts[i + 1];
          const segLenSq = (b.x - a.x) ** 2 + (b.y - a.y) ** 2;
          if (segLenSq < 1) continue;
          const t = Math.max(
            0,
            Math.min(1, ((rx.x - a.x) * (b.x - a.x) + (rx.y - a.y) * (b.y - a.y)) / segLenSq)
          );
          const projX = a.x + t * (b.x - a.x);
          const projY = a.y + t * (b.y - a.y);
          if (Math.hypot(rx.x - projX, rx.y - projY) <= DELIVERY_RADIUS) {
            aligned = true;
            break;
          }
        }

        if (aligned) {
          ctx.beginPath();
          ctx.arc(rx.x, rx.y, 26, 0, Math.PI * 2);
          ctx.strokeStyle = "rgba(52, 211, 153, 0.75)";
          ctx.lineWidth = 2.2;
          ctx.stroke();
        }
      }
    }

    // Render delivery burst rings
    for (const b of bursts) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.radius, 0, Math.PI * 2);
      ctx.strokeStyle = b.color;
      ctx.globalAlpha = Math.max(0, b.alpha);
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();
    }
  }

  return {
    init,
    update,
    render,
    getDeliveredCount: () => deliveredCount,
    getRejectedCount: () => rejectedCount,
  };
})();
