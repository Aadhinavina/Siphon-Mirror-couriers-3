/**
 * Phase 9: Smooth flow animations, reflection spark effects,
 * courier trails, and ambient energy motes.
 */
const EffectsSystem = (() => {
  let sparks = []; // { x, y, vx, vy, life, maxLife, color, size }
  let rings = [];  // { x, y, radius, alpha, color }
  let motes = [];  // { x, y, vy, alpha, size, plane }
  let trails = []; // { x, y, alpha, color }

  let lastRealPos = null;
  let trailTimer = 0;

  function init() {
    sparks = [];
    rings = [];
    trails = [];
    lastRealPos = null;
    trailTimer = 0;

    // Seed gentle ambient floating energy motes in the room
    const r = GameEnvironment.ROOM;
    motes = [];
    for (let i = 0; i < 24; i++) {
      const x = r.x + r.wallThickness + Math.random() * (r.w - r.wallThickness * 2);
      const y = r.y + r.wallThickness + Math.random() * (r.h - r.wallThickness * 2);
      motes.push({
        x,
        y,
        vy: -(8 + Math.random() * 14),
        alpha: 0.15 + Math.random() * 0.25,
        size: 1.5 + Math.random() * 1.8,
        plane: x < r.mirrorX ? "real" : "mirror",
      });
    }
  }

  const MAX_SPARKS = 80;
  const MAX_TRAILS = 48;

  function spawnReflectionBurst(x, y, color = "#bae6fd") {
    rings.push({ x, y, radius: 10, alpha: 0.85, color });
    for (let i = 0; i < 10; i++) {
      if (sparks.length >= MAX_SPARKS) break;
      const angle = (Math.PI * 2 * i) / 10 + Math.random() * 0.35;
      const speed = 45 + Math.random() * 75;
      sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.2,
        maxLife: 0.55,
        color,
        size: 2 + Math.random() * 1.5,
      });
    }
  }

  function spawnMirrorFlipRing(x, y) {
    rings.push({ x, y, radius: 14, alpha: 0.9, color: "#fbbf24" });
  }

  function update(dt) {
    const r = GameEnvironment.ROOM;
    const minY = r.y + r.wallThickness;
    const maxY = r.y + r.h - r.wallThickness;

    // Ambient motes drift upward and wrap around
    for (const m of motes) {
      m.y += m.vy * dt;
      if (m.y < minY) {
        m.y = maxY;
      }
    }

    // Sparks
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) sparks.splice(i, 1);
    }

    // Expanding rings
    for (let i = rings.length - 1; i >= 0; i--) {
      const ring = rings[i];
      ring.radius += 90 * dt;
      ring.alpha -= 2.2 * dt;
      if (ring.alpha <= 0) rings.splice(i, 1);
    }

    // Courier motion trails
    const real = GameEntities.COURIERS[0];
    const mirror = GameEntities.COURIERS[1];
    trailTimer += dt;
    if (real && trailTimer >= 0.045) {
      if (lastRealPos && Math.hypot(real.x - lastRealPos.x, real.y - lastRealPos.y) > 1.5) {
        if (trails.length < MAX_TRAILS) {
          trails.push({ x: real.x, y: real.y, alpha: 0.45, color: "#38bdf8" });
          if (mirror) {
            trails.push({ x: mirror.x, y: mirror.y, alpha: 0.45, color: "#a78bfa" });
          }
        }
      }
      lastRealPos = { x: real.x, y: real.y };
      trailTimer = 0;
    }

    for (let i = trails.length - 1; i >= 0; i--) {
      trails[i].alpha -= 1.4 * dt;
      if (trails[i].alpha <= 0) trails.splice(i, 1);
    }
  }

  function render(ctx) {
    ctx.save();

    // Ambient motes
    for (const m of motes) {
      ctx.beginPath();
      ctx.arc(m.x, m.y, m.size, 0, Math.PI * 2);
      ctx.fillStyle = m.plane === "real" ? "#38bdf8" : "#a78bfa";
      ctx.globalAlpha = m.alpha;
      ctx.fill();
    }

    // Courier trails
    for (const t of trails) {
      ctx.beginPath();
      ctx.arc(t.x, t.y, 7 * t.alpha + 2, 0, Math.PI * 2);
      ctx.fillStyle = t.color;
      ctx.globalAlpha = t.alpha;
      ctx.fill();
    }

    // Expanding rings
    for (const ring of rings) {
      ctx.beginPath();
      ctx.arc(ring.x, ring.y, ring.radius, 0, Math.PI * 2);
      ctx.strokeStyle = ring.color;
      ctx.lineWidth = 2.2;
      ctx.globalAlpha = Math.max(0, ring.alpha);
      ctx.stroke();
    }

    // Sparks
    for (const s of sparks) {
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fillStyle = s.color;
      ctx.globalAlpha = Math.max(0, s.life / s.maxLife);
      ctx.fill();
    }

    ctx.restore();
  }

  return {
    init,
    spawnReflectionBurst,
    spawnMirrorFlipRing,
    update,
    render,
  };
})();
