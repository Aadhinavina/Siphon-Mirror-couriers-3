/**
 * Entry point: Canvas setup, DPR scaling, game loop, input, and rendering.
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

  function getCanvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = GAME_CONFIG.width / rect.width;
    const scaleY = GAME_CONFIG.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  let currentLevel = 1;

  function resetAll() {
    SiphonSystem.init();
    ReflectionSystem.init();
    DeliverySystem.init();
    EffectsSystem.init();
    MovingBlockers.init();
    GameStateManager.reset();
    if (currentLevel === 3) {
      Level2.deactivate();
      Level3.apply();
    } else if (currentLevel === 2) {
      Level3.deactivate();
      Level2.apply();
    } else {
      Level2.deactivate();
      Level3.deactivate();
      Level1.apply();
      TutorialSystem.init();
    }
  }

  function bindEvents() {
    window.addEventListener("resize", setupCanvas);
    window.addEventListener("keydown", (event) => {
      if (event.code === "Escape" || event.code === "KeyM") {
        GameMenu.togglePause(currentLevel);
        return;
      }
      if (event.code === "Enter" && GameMenu.isVisible()) {
        currentLevel = GameMenu.getSelectedLevel();
        GameMenu.hide();
        resetAll();
        return;
      }
      if (event.code === "KeyL") {
        currentLevel = (currentLevel % 3) + 1;
        resetAll();
      }
    });
    PlayerControls.bind(canvas, state.keys, resetAll);

    canvas.addEventListener("mousemove", (event) => {
      const pt = getCanvasPoint(event);
      SiphonSystem.handlePointerMove(pt.x, pt.y);
    });

    canvas.addEventListener("click", (event) => {
      const pt = getCanvasPoint(event);
      if (GameMenu.isVisible()) {
        const res = GameMenu.handleClick(pt.x, pt.y, GAME_CONFIG.width, GAME_CONFIG.height);
        if (res && res.type === "start") {
          currentLevel = res.level;
          resetAll();
        }
        return;
      }
      if (ReflectionSystem.handleClick(pt.x, pt.y)) return;
      SiphonSystem.handleClick(pt.x, pt.y);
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

    if (!GameMenu.isVisible() && GameStateManager.getStatus() === "playing") {
      PlayerControls.update(dt, state.keys);
      SiphonSystem.update(dt);
      ReflectionSystem.update(dt);
      MovingBlockers.update(dt);
      DeliverySystem.update(dt, state.elapsed);
      EffectsSystem.update(dt);
      if (currentLevel === 3) {
        Level3.update();
      } else if (currentLevel === 2) {
        Level2.update();
      } else {
        Level1.update();
        TutorialSystem.update(dt);
      }
      GameStateManager.update(currentLevel);
    }
  }

  function renderHud() {
    const { width, height, colors, title, subtitle } = GAME_CONFIG;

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

    // Active siphons, budget, deliveries & FPS on the right
    ctx.textAlign = "right";
    ctx.fillStyle = colors.textSecondary;
    ctx.font = "12px monospace";
    const active = SiphonSystem.getActiveLinkCount();
    const maxLinks = SiphonSystem.getMaxLinks();
    const budget = SiphonSystem.getBudget();
    const delivered = DeliverySystem.getDeliveredCount();
    const rejected = DeliverySystem.getRejectedCount();
    ctx.fillText(
      `OK:${delivered} MISS:${rejected} LINKS:${active}/${maxLinks} FLOW:${budget} FPS:${state.fps}`,
      width - 34,
      22
    );

    // Bottom interaction hint
    ctx.textAlign = "center";
    ctx.fillStyle = "rgba(148, 163, 184, 0.78)";
    ctx.font = "12px 'Segoe UI', system-ui, sans-serif";
    ctx.fillText(
      "WASD/Arrows: Move  •  Click/1-4/Space: Flip Mirror  •  Tab: Focus  •  Q: Clear Flow  •  R: Reset",
      width / 2,
      height - 16
    );
  }

  function render() {
    const { width, height } = GAME_CONFIG;

    GameEnvironment.render(ctx, width, height, state.elapsed);
    EffectsSystem.render(ctx);
    GameEntities.render(ctx, state.elapsed);
    ReflectionSystem.render(ctx, state.elapsed);
    MovingBlockers.render(ctx, state.elapsed);
    PlayerControls.render(ctx);
    SiphonSystem.render(ctx, state.elapsed);
    DeliverySystem.render(ctx);
    if (currentLevel === 3) {
      Level3.render(ctx, width, height);
    } else if (currentLevel === 2) {
      Level2.render(ctx, width, height);
    } else {
      Level1.render(ctx, width, height);
      TutorialSystem.render(ctx, width, height);
    }
    renderHud();
    GameStateManager.render(ctx, width, height, currentLevel);
    GameMenu.render(ctx, width, height);
  }

  function renderHud() {
    GameHUD.render(ctx, GAME_CONFIG.width, GAME_CONFIG.height, currentLevel, state.fps);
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
    SiphonSystem.init();
    ReflectionSystem.init();
    DeliverySystem.init();
    EffectsSystem.init();
    MovingBlockers.init();
    GameStateManager.reset();
    Level1.apply();
    TutorialSystem.init();
    bindEvents();
    requestAnimationFrame(loop);
  }

  init();
})();
