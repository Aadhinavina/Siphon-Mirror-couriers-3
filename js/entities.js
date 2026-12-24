/**
 * Phase 3: Entity definitions and renderer for Mirror Couriers,
 * reflective surfaces, floating siphon symbols, and receiver pedestals.
 */
const GameEntities = (() => {
  const COURIERS = [
    { id: "real-courier", plane: "real", x: 358, y: 274, sprite: "courierReal" },
    { id: "mirror-courier", plane: "mirror", x: 602, y: 274, sprite: "courierMirror" },
  ];

  const REFLECTORS = [
    { x: 358, y: 128, sprite: "mirrorSlash" },
    { x: 358, y: 420, sprite: "mirrorBackslash" },
    { x: 602, y: 128, sprite: "mirrorBackslash" },
    { x: 602, y: 420, sprite: "mirrorSlash" },
  ];

  const RECEIVERS = [
    { id: "rx-real-dock", x: 149, y: 382, plane: "real", sprite: "receiverReal", symbol: "symbolDiamond" },
    { id: "rx-mirror-dock", x: 811, y: 382, plane: "mirror", sprite: "receiverMirror", symbol: "symbolTriangle" },
    { id: "rx-real-intake", x: 149, y: 162, plane: "real", sprite: "receiverReal", symbol: "symbolHex" },
    { id: "rx-mirror-intake", x: 811, y: 162, plane: "mirror", sprite: "receiverMirror", symbol: "symbolRing" },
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

    // 1. Receiver pedestals + inlaid target symbol
    for (const rx of RECEIVERS) {
      drawCenteredSprite(ctx, rx.sprite, rx.x, rx.y, 1);
      drawCenteredSprite(ctx, rx.symbol, rx.x, rx.y, 0.72);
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
    render,
  };
})();
