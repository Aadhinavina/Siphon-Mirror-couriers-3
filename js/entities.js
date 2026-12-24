/**
 * Phase 3: Entity definitions and renderer for Mirror Couriers,
 * reflective surfaces, floating siphon symbols, and receiver pedestals.
 */
const GameEntities = (() => {
  const INITIAL_COURIERS = [
    { x: 358, y: 274 },
    { x: 602, y: 274 },
  ];

  const COURIERS = [
    { id: "real-courier", plane: "real", x: 358, y: 274, sprite: "courierReal" },
    { id: "mirror-courier", plane: "mirror", x: 602, y: 274, sprite: "courierMirror" },
  ];

  const INITIAL_REFLECTOR_SPRITES = [
    "mirrorSlash",
    "mirrorBackslash",
    "mirrorBackslash",
    "mirrorSlash",
  ];

  const REFLECTORS = [
    { x: 358, y: 128, sprite: "mirrorSlash" },
    { x: 358, y: 420, sprite: "mirrorBackslash" },
    { x: 602, y: 128, sprite: "mirrorBackslash" },
    { x: 602, y: 420, sprite: "mirrorSlash" },
  ];

  function reset() {
    COURIERS.forEach((c, idx) => {
      c.x = INITIAL_COURIERS[idx].x;
      c.y = INITIAL_COURIERS[idx].y;
    });
    REFLECTORS.forEach((r, idx) => {
      r.sprite = INITIAL_REFLECTOR_SPRITES[idx];
    });
  }

  const RECEIVERS = [
    // acceptDir is the required incoming velocity vector (dx, dy) of the symbol pulse
    { id: "rx-real-dock", x: 149, y: 382, plane: "real", sprite: "receiverReal", symbol: "symbolDiamond", acceptDir: { dx: -1, dy: 0 } },
    { id: "rx-mirror-dock", x: 811, y: 382, plane: "mirror", sprite: "receiverMirror", symbol: "symbolTriangle", acceptDir: { dx: 1, dy: 0 } },
    { id: "rx-real-intake", x: 149, y: 162, plane: "real", sprite: "receiverReal", symbol: "symbolHex", acceptDir: { dx: 0, dy: -1 } },
    { id: "rx-mirror-intake", x: 811, y: 162, plane: "mirror", sprite: "receiverMirror", symbol: "symbolRing", acceptDir: { dx: 0, dy: 1 } },
  ];

  const SYMBOLS = [
    { x: 204, y: 274, sprite: "symbolDiamond" },
    { x: 756, y: 274, sprite: "symbolTriangle" },
  ];

  function drawCenteredSprite(ctx, spriteName, x, y, scale = 1) {
    const img = SpriteAtlas.get(spriteName);
    if (!img) return;
    const w = img.width * scale;
    const h = img.height * scale;
    ctx.drawImage(img, x - w / 2, y - h / 2, w, h);
  }

  function render(ctx, elapsed) {
    const bob = Math.sin(elapsed * 3) * 2.5;
    const pulse = 0.92 + 0.08 * Math.sin(elapsed * 4);

    // 1. Receiver pedestals + inlaid target symbol + accepted orientation gate
    for (const rx of RECEIVERS) {
      drawCenteredSprite(ctx, rx.sprite, rx.x, rx.y, 1);
      drawCenteredSprite(ctx, rx.symbol, rx.x, rx.y, 0.72);

      if (rx.acceptDir) {
        // Entry gate sits on the opposite side of incoming travel vector
        const gx = rx.x - rx.acceptDir.dx * 25;
        const gy = rx.y - rx.acceptDir.dy * 25;
        const angle = Math.atan2(rx.acceptDir.dy, rx.acceptDir.dx);

        ctx.save();
        ctx.translate(gx, gy);
        ctx.rotate(angle);
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-4, -5);
        ctx.lineTo(-4, 5);
        ctx.closePath();
        ctx.fillStyle = "#34d399";
        ctx.fill();
        ctx.strokeStyle = "#064e3b";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }
    }

    // 2. Reflective deflector surfaces
    for (const ref of REFLECTORS) {
      drawCenteredSprite(ctx, ref.sprite, ref.x, ref.y, 0.9);
    }

    // 3. Floating siphon symbols
    for (const sym of SYMBOLS) {
      drawCenteredSprite(ctx, sym.sprite, sym.x, sym.y + bob * 0.8, pulse);
    }

    // 4. Mirror couriers (with subtle shadow + hover bob)
    for (const courier of COURIERS) {
      const offset = courier.plane === "real" ? bob : -bob;

      // Ground shadow
      ctx.beginPath();
      ctx.ellipse(courier.x, courier.y + 18, 15, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(0, 0, 0, 0.4)";
      ctx.fill();

      drawCenteredSprite(ctx, courier.sprite, courier.x, courier.y + offset, 1);
    }
  }

  return {
    COURIERS,
    REFLECTORS,
    RECEIVERS,
    SYMBOLS,
    reset,
    render,
  };
})();
