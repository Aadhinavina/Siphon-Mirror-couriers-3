/**
 * Phase 14: Moving Blockers.
 * Patrols armored shield obstacles vertically along the corridors,
 * interrupting the reflected symbol pulse when they collide.
 */
const MovingBlockers = (() => {
  let blockers = [];
  let hitCooldown = 0;

  function init() {
    hitCooldown = 0;
    blockers = [
      {
        x: 282,
        y: 180,
        w: 18,
        h: 56,
        minY: 112,
        maxY: 428,
        speed: 78,
        dir: 1,
      },
      {
        x: 660,
        y: 360,
        w: 18,
        h: 56,
        minY: 112,
        maxY: 428,
        speed: 92,
        dir: -1,
      },
    ];
  }

  function isPointBlocked(x, y, pad = 6) {
    for (const b of blockers) {
      if (
        x >= b.x - pad &&
        x <= b.x + b.w + pad &&
        y >= b.y - pad &&
        y <= b.y + b.h + pad
      ) {
        return true;
      }
    }
    return false;
  }

  function update(dt) {
    if (hitCooldown > 0) {
      hitCooldown = Math.max(0, hitCooldown - dt);
    }

    for (const b of blockers) {
      b.y += b.speed * b.dir * dt;
      if (b.y <= b.minY) {
        b.y = b.minY;
        b.dir = 1;
      } else if (b.y + b.h >= b.maxY) {
        b.y = b.maxY - b.h;
        b.dir = -1;
      }
    }

    // Visual spark feedback if the moving symbol pulse hits a blocker
    if (
      hitCooldown <= 0 &&
      typeof ReflectionSystem !== "undefined" &&
      typeof ReflectionSystem.getPulsePosition === "function"
    ) {
      const pos = ReflectionSystem.getPulsePosition();
      if (pos && isPointBlocked(pos.x, pos.y, 4)) {
        hitCooldown = 0.35;
        if (typeof EffectsSystem !== "undefined") {
          EffectsSystem.spawnReflectionBurst(pos.x, pos.y, "#f87171");
        }
      }
    }
  }

  function render(ctx, elapsed) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 6);

    for (const b of blockers) {
      const cx = b.x + b.w / 2;

      // Subtle dashed patrol rail
      ctx.save();
      ctx.strokeStyle = "rgba(248, 113, 113, 0.18)";
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 6]);
      ctx.beginPath();
      ctx.moveTo(cx, b.minY);
      ctx.lineTo(cx, b.maxY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
      ctx.fillRect(b.x + 3, b.y + 4, b.w, b.h);

      // Blocker body
      ctx.fillStyle = "#332230";
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeStyle = "#f87171";
      ctx.lineWidth = 1.8;
      ctx.strokeRect(b.x, b.y, b.w, b.h);

      // Pulsing core hazard strip
      ctx.fillStyle = `rgba(251, 146, 60, ${0.45 + pulse * 0.45})`;
      ctx.fillRect(b.x + 5, b.y + 8, b.w - 10, b.h - 16);
      ctx.restore();
    }
  }

  return {
    init,
    update,
    render,
    isPointBlocked,
  };
})();
