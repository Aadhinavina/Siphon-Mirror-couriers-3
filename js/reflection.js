/**
 * Phase 5: Mirror Reflection Mechanics.
 * Allows clicking reflective surfaces to flip orientation ('/' <-> '\\'),
 * traces the reflected beam path in real time, and moves a glowing symbol
 * pulse whose direction changes on each mirror hit.
 */
const ReflectionSystem = (() => {
  const MAX_BOUNCES = 8;
  const PULSE_SPEED = 200; // px/sec
  const HIT_RADIUS = 22;

  // Mirrors initialized from GameEntities.REFLECTORS
  let mirrors = [];
  // Cached polyline segments of the current reflected path
  let pathPoints = [];
  let pathLength = 0;
  let pulseDist = 0;

  // Emitter origins at the left Intake/Transfer hub pointing right toward the mirrors
  const EMITTER = { x: 204, y: 128, dx: 1, dy: 0 };

  function init() {
    mirrors = GameEntities.REFLECTORS.map((ref, idx) => ({
      id: `m-${idx}`,
      x: ref.x,
      y: ref.y,
      // '/' reflects (dx, dy) -> (-dy, -dx); '\\' reflects (dx, dy) -> (dy, dx)
      orientation: ref.sprite === "mirrorSlash" ? "/" : "\\",
    }));

    // Sync sprite references back to GameEntities.REFLECTORS
    syncSprites();
    recomputePath();
    pulseDist = 0;
  }

  function syncSprites() {
    mirrors.forEach((m, idx) => {
      if (GameEntities.REFLECTORS[idx]) {
        GameEntities.REFLECTORS[idx].sprite =
          m.orientation === "/" ? "mirrorSlash" : "mirrorBackslash";
      }
    });
  }

  function reflectVector(dx, dy, orientation) {
    if (orientation === "/") {
      return { dx: -dy, dy: -dx };
    }
    return { dx: dy, dy: dx };
  }

  function findNextMirror(x, y, dx, dy, ignoreId) {
    let best = null;
    let bestDist = Infinity;

    for (const m of mirrors) {
      if (m.id === ignoreId) continue;

      const rx = m.x - x;
      const ry = m.y - y;
      const proj = rx * dx + ry * dy;
      if (proj <= 6) continue; // behind or same position

      const perp = Math.abs(rx * -dy + ry * dx);
      if (perp <= 16 && proj < bestDist) {
        bestDist = proj;
        best = m;
      }
    }

    return best ? { mirror: best, dist: bestDist } : null;
  }

  function distanceToRoomBound(x, y, dx, dy) {
    const r = GameEnvironment.ROOM;
    const minX = r.x + r.wallThickness;
    const maxX = r.x + r.w - r.wallThickness;
    const minY = r.y + r.wallThickness;
    const maxY = r.y + r.h - r.wallThickness;

    if (dx > 0) return Math.max(0, maxX - x);
    if (dx < 0) return Math.max(0, x - minX);
    if (dy > 0) return Math.max(0, maxY - y);
    if (dy < 0) return Math.max(0, y - minY);
    return 0;
  }

  function recomputePath() {
    let x = EMITTER.x;
    let y = EMITTER.y;
    let dx = EMITTER.dx;
    let dy = EMITTER.dy;
    let lastMirrorId = null;

    pathPoints = [{ x, y, dx, dy }];
    pathLength = 0;

    for (let bounce = 0; bounce < MAX_BOUNCES; bounce++) {
      const hit = findNextMirror(x, y, dx, dy, lastMirrorId);
      const wallDist = distanceToRoomBound(x, y, dx, dy);

      if (hit && hit.dist < wallDist) {
        x = hit.mirror.x;
        y = hit.mirror.y;
        pathLength += hit.dist;

        const next = reflectVector(dx, dy, hit.mirror.orientation);
        dx = next.dx;
        dy = next.dy;
        lastMirrorId = hit.mirror.id;

        pathPoints.push({ x, y, dx, dy, reflected: true });
      } else {
        x += dx * wallDist;
        y += dy * wallDist;
        pathLength += wallDist;
        pathPoints.push({ x, y, dx, dy });
        break;
      }
    }
  }

  function flipMirrorByIndex(idx) {
    const m = mirrors[idx];
    if (!m) return false;
    m.orientation = m.orientation === "/" ? "\\" : "/";
    syncSprites();
    recomputePath();
    if (typeof EffectsSystem !== "undefined") {
      EffectsSystem.spawnMirrorFlipRing(m.x, m.y);
    }
    if (typeof TutorialSystem !== "undefined") {
      TutorialSystem.onMirrorFlipped();
    }
    return true;
  }

  function handleClick(x, y) {
    for (let i = 0; i < mirrors.length; i++) {
      const m = mirrors[i];
      const dx = x - m.x;
      const dy = y - m.y;
      if (dx * dx + dy * dy <= HIT_RADIUS * HIT_RADIUS) {
        flipMirrorByIndex(i);
        if (typeof PlayerControls !== "undefined") {
          PlayerControls.setFocusedMirror(i);
        }
        return true; // consumed click
      }
    }
    return false;
  }

  function samplePointAlongPath(dist) {
    if (pathPoints.length < 2) {
      return { x: EMITTER.x, y: EMITTER.y, dx: 1, dy: 0 };
    }

    let remaining = dist;
    for (let i = 0; i < pathPoints.length - 1; i++) {
      const a = pathPoints[i];
      const b = pathPoints[i + 1];
      const segLen = Math.hypot(b.x - a.x, b.y - a.y);
      if (remaining <= segLen || i === pathPoints.length - 2) {
        const t = segLen > 0 ? Math.min(1, remaining / segLen) : 0;
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          dx: a.dx,
          dy: a.dy,
        };
      }
      remaining -= segLen;
    }

    return pathPoints[pathPoints.length - 1];
  }

  function update(dt) {
    if (pathLength <= 0) return;
    pulseDist = (pulseDist + PULSE_SPEED * dt) % pathLength;
  }

  function render(ctx, elapsed) {
    if (pathPoints.length < 2) return;

    // 1. Soft reflected laser beam preview
    ctx.save();
    ctx.beginPath();
    pathPoints.forEach((pt, idx) => {
      if (idx === 0) ctx.moveTo(pt.x, pt.y);
      else ctx.lineTo(pt.x, pt.y);
    });
    ctx.strokeStyle = "rgba(56, 189, 248, 0.22)";
    ctx.lineWidth = 8;
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.stroke();

    ctx.strokeStyle = "rgba(186, 230, 253, 0.72)";
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -elapsed * 32;
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    // 2. Emitter node badge
    ctx.beginPath();
    ctx.arc(EMITTER.x, EMITTER.y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#0ea5e9";
    ctx.fill();
    ctx.strokeStyle = "#e0f2fe";
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // 3. Moving symbol pulse with direction arrow
    const pos = samplePointAlongPath(pulseDist);
    const angle = Math.atan2(pos.dy, pos.dx);

    ctx.save();
    ctx.translate(pos.x, pos.y);
    ctx.rotate(angle);

    // Direction chevron halo
    ctx.beginPath();
    ctx.moveTo(15, 0);
    ctx.lineTo(-4, -9);
    ctx.lineTo(-4, 9);
    ctx.closePath();
    ctx.fillStyle = "rgba(56, 189, 248, 0.45)";
    ctx.fill();
    ctx.restore();

    // Crisp symbol sprite riding the beam
    const sym = SpriteAtlas.get("symbolDiamond");
    if (sym) {
      ctx.drawImage(sym, pos.x - 14, pos.y - 14, 28, 28);
    }

    // 4. Mirror orientation badges
    ctx.font = "700 10px monospace";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (const m of mirrors) {
      ctx.fillStyle = "rgba(15, 23, 42, 0.85)";
      ctx.beginPath();
      ctx.arc(m.x, m.y - 26, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#bae6fd";
      ctx.fillText(m.orientation, m.x, m.y - 26);
    }
  }

  return {
    init,
    handleClick,
    flipMirrorByIndex,
    update,
    render,
    getMirrors: () => mirrors,
    getPathPoints: () => pathPoints,
    getPulsePosition: () => samplePointAlongPath(pulseDist),
  };
})();
