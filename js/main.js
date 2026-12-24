/**
 * Phase 1 entry point: Canvas setup, DPR scaling, game loop, and base 2D render.
 */
(() => {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");

  const state = {
    lastTime: 0,
    elapsed: 0,
    fps: 0,
    frameCount: 0,
    fpsTimer: 0,
    keys: new Set(),
  };

  function setupCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const { width, height } = GAME_CONFIG;

    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function bindEvents() {
    window.addEventListener("resize", setupCanvas);

    window.addEventListener("keydown", (event) => {
      state.keys.add(event.code);
    });

    window.addEventListener("keyup", (event) => {
      state.keys.delete(event.code);
    });
  }

  function update(dt) {
    state.elapsed += dt;
    state.frameCount += 1;
    state.fpsTimer += dt;

    if (state.fpsTimer >= 0.5) {
      state.fps = Math.round(state.frameCount / state.fpsTimer);
      state.frameCount = 0;
      state.fpsTimer = 0;
    }
  }

  function drawGrid(width, height, step) {
    ctx.strokeStyle = GAME_CONFIG.colors.grid;
    ctx.lineWidth = 1;
    ctx.beginPath();

    for (let x = step; x < width; x += step) {
      ctx.moveTo(x, 0);
      ctx.lineTo(x, height);
    }
    for (let y = step; y < height; y += step) {
      ctx.moveTo(0, y);
      ctx.lineTo(width, y);
    }

    ctx.stroke();
  }

  function render() {
    const { width, height, gridSize, colors, title, subtitle } = GAME_CONFIG;
    const midX = width / 2;
    const midY = height / 2;
    const pulse = 0.5 + 0.5 * Math.sin(state.elapsed * 2.5);

    // Split backdrop representing the physical & mirror planes
    ctx.fillStyle = colors.background;
    ctx.fillRect(0, 0, midX, height);

    ctx.fillStyle = colors.mirrorBackground;
    ctx.fillRect(midX, 0, midX, height);

    // Reference grid
    drawGrid(width, height, gridSize);

    // Center mirror plane divider
    ctx.strokeStyle = colors.axis;
    ctx.lineWidth = 2;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.moveTo(midX, 0);
    ctx.lineTo(midX, height);
    ctx.stroke();
    ctx.setLineDash([]);

    // Animated center beacon confirming the loop is active
    const radius = 14 + pulse * 6;
    ctx.beginPath();
    ctx.arc(midX, midY + 52, radius, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.25 + pulse * 0.45})`;
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(midX, midY + 52, 5, 0, Math.PI * 2);
    ctx.fillStyle = colors.accent;
    ctx.fill();

    // Title & status text
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";

    ctx.fillStyle = colors.textPrimary;
    ctx.font = "700 32px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, midX, midY - 24);

    ctx.fillStyle = colors.accentAlt;
    ctx.font = "500 15px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(subtitle, midX, midY + 12);

    // Minimal corner HUD for diagnostics
    ctx.textAlign = "left";
    ctx.textBaseline = "top";
    ctx.fillStyle = colors.textSecondary;
    ctx.font = "12px monospace";
    ctx.fillText(`CANVAS: ${width}x${height} | FPS: ${state.fps}`, 14, 12);
  }

  function loop(timestamp) {
    if (!state.lastTime) {
      state.lastTime = timestamp;
    }

    const dt = Math.min((timestamp - state.lastTime) / 1000, GAME_CONFIG.maxDelta);
    state.lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(loop);
  }

  function init() {
    setupCanvas();
    bindEvents();
    requestAnimationFrame(loop);
  }

  init();
})();
