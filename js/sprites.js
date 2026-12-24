/**
 * Phase 3: Procedural 2D sprite generator using offscreen canvases.
 * Pre-renders crisp sprites for mirror couriers, reflective surfaces,
 * siphon symbols, and receiver pedestals.
 */
const SpriteAtlas = (() => {
  const cache = {};

  function createOffscreen(w, h) {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }

  function buildCourierSprite(plane) {
    const size = 64;
    const c = createOffscreen(size, size);
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const isReal = plane === "real";

    const primary = isReal ? "#38bdf8" : "#a78bfa";
    const light = isReal ? "#bae6fd" : "#ddd6fe";
    const dark = isReal ? "#0c4a6e" : "#3b0764";
    const hull = isReal ? "#1e3a5f" : "#2e1f5e";

    // Outer ambient ring
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.strokeStyle = isReal ? "rgba(56, 189, 248, 0.35)" : "rgba(167, 139, 250, 0.35)";
    ctx.lineWidth = 2;
    ctx.stroke();

    // Side thruster fins
    ctx.fillStyle = dark;
    ctx.beginPath();
    ctx.moveTo(cx - 14, cy - 8);
    ctx.lineTo(cx - 21, cy + 4);
    ctx.lineTo(cx - 12, cy + 12);
    ctx.closePath();
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(cx + 14, cy - 8);
    ctx.lineTo(cx + 21, cy + 4);
    ctx.lineTo(cx + 12, cy + 12);
    ctx.closePath();
    ctx.fill();

    // Main courier diamond hull
    ctx.beginPath();
    ctx.moveTo(cx, cy - 18);
    ctx.lineTo(cx + 15, cy);
    ctx.lineTo(cx, cy + 16);
    ctx.lineTo(cx - 15, cy);
    ctx.closePath();
    ctx.fillStyle = hull;
    ctx.fill();
    ctx.strokeStyle = primary;
    ctx.lineWidth = 2.2;
    ctx.stroke();

    // Siphon energy core visor
    ctx.beginPath();
    ctx.arc(cx, cy - 2, 7, 0, Math.PI * 2);
    ctx.fillStyle = primary;
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx - 2, cy - 4, 2.5, 0, Math.PI * 2);
    ctx.fillStyle = light;
    ctx.fill();

    // Rear pack indicator
    ctx.fillStyle = light;
    ctx.fillRect(cx - 5, cy + 9, 10, 3);

    return c;
  }

  function buildMirrorSurfaceSprite(angleDeg) {
    const size = 64;
    const c = createOffscreen(size, size);
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    ctx.translate(cx, cy);
    ctx.rotate((angleDeg * Math.PI) / 180);

    // Metallic backing bar
    ctx.fillStyle = "#1e293b";
    ctx.fillRect(-24, -6, 48, 12);
    ctx.strokeStyle = "#475569";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(-24, -6, 48, 12);

    // Reflective glass face
    const grad = ctx.createLinearGradient(-22, -4, 22, 4);
    grad.addColorStop(0, "#7dd3fc");
    grad.addColorStop(0.45, "#f0f9ff");
    grad.addColorStop(0.7, "#38bdf8");
    grad.addColorStop(1, "#c4b5fd");
    ctx.fillStyle = grad;
    ctx.fillRect(-22, -3, 44, 5);

    // End caps
    ctx.fillStyle = "#64748b";
    ctx.fillRect(-26, -7, 5, 14);
    ctx.fillRect(21, -7, 5, 14);

    return c;
  }

  function buildSymbolSprite(shape, color) {
    const size = 40;
    const c = createOffscreen(size, size);
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;

    // Soft halo
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(15, 23, 42, 0.72)";
    ctx.fill();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.8;
    ctx.stroke();

    // Inner glyph
    ctx.strokeStyle = "#f8fafc";
    ctx.fillStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();

    if (shape === "diamond") {
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 8, cy);
      ctx.lineTo(cx, cy + 8);
      ctx.lineTo(cx - 8, cy);
      ctx.closePath();
    } else if (shape === "triangle") {
      ctx.moveTo(cx, cy - 8);
      ctx.lineTo(cx + 8, cy + 6);
      ctx.lineTo(cx - 8, cy + 6);
      ctx.closePath();
    } else if (shape === "hex") {
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i - Math.PI / 6;
        const px = cx + Math.cos(a) * 8;
        const py = cy + Math.sin(a) * 8;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
    } else {
      // ring
      ctx.arc(cx, cy, 7, 0, Math.PI * 2);
    }

    ctx.fill();
    ctx.stroke();

    return c;
  }

  function buildReceiverSprite(plane) {
    const size = 64;
    const c = createOffscreen(size, size);
    const ctx = c.getContext("2d");
    const cx = size / 2;
    const cy = size / 2;
    const isReal = plane === "real";
    const accent = isReal ? "#38bdf8" : "#a78bfa";

    // Base pedestal shadow
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, 22, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(0, 0, 0, 0.45)";
    ctx.fill();

    // Outer armored ring
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = "#1f2d42";
    ctx.fill();
    ctx.strokeStyle = "#4b6587";
    ctx.lineWidth = 2.5;
    ctx.stroke();

    // 4 docking clamps
    ctx.fillStyle = accent;
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate((Math.PI / 2) * i);
      ctx.fillRect(-4, -24, 8, 5);
      ctx.restore();
    }

    // Recessed inner socket well
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#0b1220";
    ctx.fill();
    ctx.strokeStyle = accent;
    ctx.lineWidth = 1.6;
    ctx.stroke();

    return c;
  }

  function init() {
    if (cache.initialized) return;

    cache.courierReal = buildCourierSprite("real");
    cache.courierMirror = buildCourierSprite("mirror");

    cache.mirrorSlash = buildMirrorSurfaceSprite(-45);
    cache.mirrorBackslash = buildMirrorSurfaceSprite(45);

    cache.receiverReal = buildReceiverSprite("real");
    cache.receiverMirror = buildReceiverSprite("mirror");

    cache.symbolDiamond = buildSymbolSprite("diamond", "#38bdf8");
    cache.symbolTriangle = buildSymbolSprite("triangle", "#a78bfa");
    cache.symbolHex = buildSymbolSprite("hex", "#34d399");
    cache.symbolRing = buildSymbolSprite("ring", "#fbbf24");

    cache.initialized = true;
  }

  function get(name) {
    if (!cache.initialized) init();
    return cache[name];
  }

  return { init, get };
})();
