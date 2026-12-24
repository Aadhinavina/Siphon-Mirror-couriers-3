/**
 * Entry point: Canvas setup, DPR scaling, game loop, and room rendering.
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

  function renderHud() {
    const { width, colors, title, subtitle } = GAME_CONFIG;

    // Top bar title
    ctx.textAlign = "left";
    ctx.textBaseline = "middle";
    ctx.fillStyle = colors.textPrimary;
    ctx.font = "700 14px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(title, 34, 22);

    // Phase subtitle centered
    ctx.textAlign = "center";
    ctx.fillStyle = colors.textSecondary;
    ctx.font = "500 12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(subtitle, width / 2, 22);

    // FPS counter on the right
    ctx.textAlign = "right";
    ctx.fillStyle = colors.textSecondary;
    ctx.font = "12px monospace";
    ctx.fillText(`FPS: ${state.fps}`, width - 34, 22);
  }

  function render() {
    const { width, height } = GAME_CONFIG;

    GameEnvironment.render(ctx, width, height, state.elapsed);
    GameEntities.render(ctx, state.elapsed);
    renderHud();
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
