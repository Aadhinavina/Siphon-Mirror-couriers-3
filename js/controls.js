/**
 * Phase 8: Unified keyboard & mouse controls.
 * - WASD / Arrow Keys: Move the Real Courier (Mirror Courier reflects X)
 * - 1..4: Flip Mirror 1..4 orientation ('/' <-> '\\')
 * - Tab: Cycle focused mirror; Space / E: Flip focused mirror
 * - Q: Clear all active siphon links
 * - R: Reset room state
 * - Mouse Left-Click: Flip mirror or connect siphon flow nodes
 * - Mouse Right-Click: Cancel selection
 */
const PlayerControls = (() => {
  const COURIER_SPEED = 180; // px/sec
  let focusedMirrorIdx = 0;

  function clamp(val, min, max) {
    return Math.max(min, Math.min(max, val));
  }

  function bind(canvas, keys, onReset) {
    window.addEventListener("keydown", (event) => {
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Tab"].includes(event.code)) {
        event.preventDefault();
      }
      keys.add(event.code);

      if (event.code === "KeyR") {
        onReset();
        return;
      }

      if (
        (typeof GameMenu !== "undefined" && GameMenu.isVisible()) ||
        (typeof GameStateManager !== "undefined" && GameStateManager.getStatus() !== "playing")
      ) {
        return;
      }

      if (event.code === "KeyQ") {
        if (typeof SiphonSystem.clearLinks === "function") {
          SiphonSystem.clearLinks();
        }
        return;
      }

      if (event.code === "Tab") {
        const count = ReflectionSystem.getMirrors().length;
        if (count > 0) {
          focusedMirrorIdx = (focusedMirrorIdx + 1) % count;
        }
        return;
      }

      if (event.code === "Space" || event.code === "KeyE") {
        ReflectionSystem.flipMirrorByIndex(focusedMirrorIdx);
        return;
      }

      if (event.code.startsWith("Digit")) {
        const idx = parseInt(event.code.replace("Digit", ""), 10) - 1;
        if (idx >= 0 && idx < ReflectionSystem.getMirrors().length) {
          focusedMirrorIdx = idx;
          ReflectionSystem.flipMirrorByIndex(idx);
        }
      }
    });

    window.addEventListener("keyup", (event) => {
      keys.delete(event.code);
    });

    canvas.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      if (typeof SiphonSystem.cancelSelection === "function") {
        SiphonSystem.cancelSelection();
      }
    });
  }

  function update(dt, keys) {
    let moveX = 0;
    let moveY = 0;

    if (keys.has("ArrowLeft") || keys.has("KeyA")) moveX -= 1;
    if (keys.has("ArrowRight") || keys.has("KeyD")) moveX += 1;
    if (keys.has("ArrowUp") || keys.has("KeyW")) moveY -= 1;
    if (keys.has("ArrowDown") || keys.has("KeyS")) moveY += 1;

    if (moveX === 0 && moveY === 0) return;

    const len = Math.hypot(moveX, moveY);
    moveX /= len;
    moveY /= len;

    const real = GameEntities.COURIERS[0];
    const mirror = GameEntities.COURIERS[1];
    if (!real) return;

    const r = GameEnvironment.ROOM;
    const minX = r.x + r.wallThickness + 20;
    const maxX = r.mirrorX - 24;
    const minY = r.y + r.wallThickness + 20;
    const maxY = r.y + r.h - r.wallThickness - 20;

    const radius = 16;
    const nextX = clamp(real.x + moveX * COURIER_SPEED * dt, minX, maxX);
    const nextY = clamp(real.y + moveY * COURIER_SPEED * dt, minY, maxY);

    function hitsWall(cx, cy) {
      for (const w of GameEnvironment.WALLS) {
        const nearestX = Math.max(w.x, Math.min(cx, w.x + w.w));
        const nearestY = Math.max(w.y, Math.min(cy, w.y + w.h));
        if ((cx - nearestX) ** 2 + (cy - nearestY) ** 2 < radius * radius) {
          return true;
        }
      }
      return false;
    }

    if (!hitsWall(nextX, real.y)) real.x = nextX;
    if (!hitsWall(real.x, nextY)) real.y = nextY;

    if (mirror) {
      mirror.x = r.mirrorX + (r.mirrorX - real.x);
      mirror.y = real.y;
    }
  }

  function render(ctx) {
    const mirrors = ReflectionSystem.getMirrors();
    const focused = mirrors[focusedMirrorIdx];
    if (!focused) return;

    ctx.save();
    ctx.beginPath();
    ctx.arc(focused.x, focused.y, 26, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(251, 191, 36, 0.7)";
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  return {
    bind,
    update,
    render,
    setFocusedMirror: (idx) => {
      focusedMirrorIdx = idx;
    },
  };
})();
