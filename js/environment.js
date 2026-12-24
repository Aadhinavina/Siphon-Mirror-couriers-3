/**
 * Phase 2: Single-screen game room layout and renderer.
 * Defines symmetric physical (left) and mirror (right) wings with
 * regions, pathways, walls, containers, and background elements.
 */
const GameEnvironment = (() => {
  const ROOM = {
    x: 32,
    y: 44,
    w: 896,
    h: 464,
    wallThickness: 18,
    mirrorX: 480,
  };

  // Floor regions (subtle zoned pads)
  const REGIONS = [
    // Left Wing (Real)
    { id: "real-intake", label: "INTAKE VAULT", x: 64, y: 76, w: 170, h: 120, plane: "real" },
    { id: "real-hub", label: "TRANSFER BAY", x: 266, y: 176, w: 184, h: 196, plane: "real" },
    { id: "real-dock", label: "DELIVERY DOCK", x: 64, y: 356, w: 170, h: 120, plane: "real" },
    // Right Wing (Mirror)
    { id: "mirror-intake", label: "ECHO INTAKE", x: 726, y: 76, w: 170, h: 120, plane: "mirror" },
    { id: "mirror-hub", label: "MIRROR BAY", x: 510, y: 176, w: 184, h: 196, plane: "mirror" },
    { id: "mirror-dock", label: "ECHO DOCK", x: 726, y: 356, w: 170, h: 120, plane: "mirror" },
  ];

  // Pathway polylines (corridor tracks)
  const PATHWAYS = [
    // Real wing loop
    { plane: "real", points: [[149, 196], [149, 274], [266, 274]] },
    { plane: "real", points: [[149, 356], [149, 274]] },
    { plane: "real", points: [[358, 176], [358, 128], [480, 128]] },
    { plane: "real", points: [[358, 372], [358, 420], [480, 420]] },
    // Mirror wing loop
    { plane: "mirror", points: [[811, 196], [811, 274], [694, 274]] },
    { plane: "mirror", points: [[811, 356], [811, 274]] },
    { plane: "mirror", points: [[602, 176], [602, 128], [480, 128]] },
    { plane: "mirror", points: [[602, 372], [602, 420], [480, 420]] },
  ];

  // Internal partition walls (solid obstacles)
  const WALLS = [
    // Perimeter walls
    { x: ROOM.x, y: ROOM.y, w: ROOM.w, h: ROOM.wallThickness },
    { x: ROOM.x, y: ROOM.y + ROOM.h - ROOM.wallThickness, w: ROOM.w, h: ROOM.wallThickness },
    { x: ROOM.x, y: ROOM.y, w: ROOM.wallThickness, h: ROOM.h },
    { x: ROOM.x + ROOM.w - ROOM.wallThickness, y: ROOM.y, w: ROOM.wallThickness, h: ROOM.h },

    // Left internal dividers
    { x: 248, y: 62, w: 16, h: 100 },
    { x: 248, y: 386, w: 16, h: 104 },
    { x: 50, y: 266, w: 56, h: 16 },

    // Right internal dividers (mirrored)
    { x: 696, y: 62, w: 16, h: 100 },
    { x: 696, y: 386, w: 16, h: 104 },
    { x: 854, y: 266, w: 56, h: 16 },
  ];

  // Containers (relay crates / siphon tanks)
  const CONTAINERS = [
    // Left wing
    { x: 84, y: 98, w: 46, h: 34, type: "crate", plane: "real" },
    { x: 168, y: 98, w: 46, h: 34, type: "crate", plane: "real" },
    { x: 88, y: 416, w: 52, h: 36, type: "tank", plane: "real" },
    { x: 170, y: 416, w: 44, h: 36, type: "crate", plane: "real" },
    { x: 300, y: 214, w: 44, h: 36, type: "tank", plane: "real" },
    { x: 374, y: 298, w: 44, h: 36, type: "tank", plane: "real" },

    // Right wing (mirrored)
    { x: 830, y: 98, w: 46, h: 34, type: "crate", plane: "mirror" },
    { x: 746, y: 98, w: 46, h: 34, type: "crate", plane: "mirror" },
    { x: 820, y: 416, w: 52, h: 36, type: "tank", plane: "mirror" },
    { x: 746, y: 416, w: 44, h: 36, type: "crate", plane: "mirror" },
    { x: 616, y: 214, w: 44, h: 36, type: "tank", plane: "mirror" },
    { x: 542, y: 298, w: 44, h: 36, type: "tank", plane: "mirror" },
  ];

  // Siphon gates bridging the central mirror seam
  const GATES = [
    { x: ROOM.mirrorX - 18, y: 108, w: 36, h: 40 },
    { x: ROOM.mirrorX - 18, y: 400, w: 36, h: 40 },
  ];

  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function drawFloorBackground(ctx, width, height) {
    // Outer frame backdrop
    ctx.fillStyle = "#080d16";
    ctx.fillRect(0, 0, width, height);

    // Split room floor
    const innerX = ROOM.x + ROOM.wallThickness;
    const innerY = ROOM.y + ROOM.wallThickness;
    const innerH = ROOM.h - ROOM.wallThickness * 2;
    const leftW = ROOM.mirrorX - innerX;
    const rightW = ROOM.x + ROOM.w - ROOM.wallThickness - ROOM.mirrorX;

    ctx.fillStyle = "#101a2c";
    ctx.fillRect(innerX, innerY, leftW, innerH);

    ctx.fillStyle = "#12152b";
    ctx.fillRect(ROOM.mirrorX, innerY, rightW, innerH);

    // Subtle floor tiles
    const tile = 32;
    ctx.strokeStyle = "rgba(148, 163, 184, 0.06)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (let x = innerX; x <= ROOM.x + ROOM.w - ROOM.wallThickness; x += tile) {
      ctx.moveTo(x, innerY);
      ctx.lineTo(x, innerY + innerH);
    }
    for (let y = innerY; y <= innerY + innerH; y += tile) {
      ctx.moveTo(innerX, y);
      ctx.lineTo(ROOM.x + ROOM.w - ROOM.wallThickness, y);
    }
    ctx.stroke();

    // Background ventilation grates in far corners
    drawVent(ctx, 276, 82, 52, 22);
    drawVent(ctx, 632, 82, 52, 22);
    drawVent(ctx, 276, 444, 52, 22);
    drawVent(ctx, 632, 444, 52, 22);
  }

  function drawVent(ctx, x, y, w, h) {
    ctx.fillStyle = "rgba(5, 10, 18, 0.55)";
    drawRoundedRect(ctx, x, y, w, h, 3);
    ctx.fill();
    ctx.strokeStyle = "rgba(148, 163, 184, 0.16)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.strokeStyle = "rgba(148, 163, 184, 0.18)";
    for (let sx = x + 6; sx < x + w - 4; sx += 6) {
      ctx.beginPath();
      ctx.moveTo(sx, y + 4);
      ctx.lineTo(sx, y + h - 4);
      ctx.stroke();
    }
  }

  function drawRegions(ctx) {
    for (const region of REGIONS) {
      const isReal = region.plane === "real";
      const fill = isReal ? "rgba(56, 189, 248, 0.06)" : "rgba(167, 139, 250, 0.07)";
      const stroke = isReal ? "rgba(56, 189, 248, 0.25)" : "rgba(167, 139, 250, 0.28)";
      const labelColor = isReal ? "rgba(125, 211, 252, 0.72)" : "rgba(196, 181, 253, 0.72)";

      ctx.fillStyle = fill;
      drawRoundedRect(ctx, region.x, region.y, region.w, region.h, 8);
      ctx.fill();

      ctx.strokeStyle = stroke;
      ctx.lineWidth = 1.5;
      ctx.setLineDash([6, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.fillStyle = labelColor;
      ctx.font = "600 10px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "bottom";
      ctx.fillText(region.label, region.x + region.w / 2, region.y + region.h - 6);
    }
  }

  function drawPathways(ctx, elapsed) {
    ctx.lineCap = "round";
    ctx.lineJoin = "round";

    for (const path of PATHWAYS) {
      const isReal = path.plane === "real";
      // Base recessed track
      ctx.strokeStyle = "rgba(15, 23, 42, 0.65)";
      ctx.lineWidth = 16;
      ctx.beginPath();
      path.points.forEach(([px, py], idx) => {
        if (idx === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      });
      ctx.stroke();

      // Animated dashed guide line
      ctx.strokeStyle = isReal ? "rgba(56, 189, 248, 0.38)" : "rgba(167, 139, 250, 0.4)";
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 10]);
      ctx.lineDashOffset = isReal ? -elapsed * 18 : elapsed * 18;
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }

  function drawMirrorSeam(ctx, elapsed) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 2.5);
    const top = ROOM.y + ROOM.wallThickness;
    const bottom = ROOM.y + ROOM.h - ROOM.wallThickness;

    // Soft glow band
    const grad = ctx.createLinearGradient(ROOM.mirrorX - 18, 0, ROOM.mirrorX + 18, 0);
    grad.addColorStop(0, "rgba(56, 189, 248, 0)");
    grad.addColorStop(0.5, `rgba(125, 211, 252, ${0.18 + pulse * 0.14})`);
    grad.addColorStop(1, "rgba(167, 139, 250, 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(ROOM.mirrorX - 18, top, 36, bottom - top);

    // Core seam line
    ctx.strokeStyle = `rgba(186, 230, 253, ${0.55 + pulse * 0.3})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ROOM.mirrorX, top);
    ctx.lineTo(ROOM.mirrorX, bottom);
    ctx.stroke();

    // Siphon gates
    for (const gate of GATES) {
      ctx.fillStyle = "#162338";
      drawRoundedRect(ctx, gate.x, gate.y, gate.w, gate.h, 6);
      ctx.fill();

      ctx.strokeStyle = "#38bdf8";
      ctx.lineWidth = 2;
      ctx.stroke();

      // Inner portal slit
      ctx.fillStyle = `rgba(167, 139, 250, ${0.35 + pulse * 0.4})`;
      ctx.fillRect(ROOM.mirrorX - 4, gate.y + 6, 8, gate.h - 12);
    }
  }

  function drawWalls(ctx) {
    for (const wall of WALLS) {
      // Drop shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.35)";
      ctx.fillRect(wall.x + 3, wall.y + 4, wall.w, wall.h);

      // Wall body
      ctx.fillStyle = "#223047";
      ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

      // Top bevel highlight
      ctx.strokeStyle = "#3c5273";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(wall.x + 0.75, wall.y + 0.75, wall.w - 1.5, wall.h - 1.5);
    }

    // Corner anchor pillars
    const corners = [
      [ROOM.x, ROOM.y],
      [ROOM.x + ROOM.w - 22, ROOM.y],
      [ROOM.x, ROOM.y + ROOM.h - 22],
      [ROOM.x + ROOM.w - 22, ROOM.y + ROOM.h - 22],
    ];
    for (const [cx, cy] of corners) {
      ctx.fillStyle = "#2f415e";
      ctx.fillRect(cx, cy, 22, 22);
      ctx.strokeStyle = "#52709e";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(cx + 1, cy + 1, 20, 20);
    }
  }

  function drawContainers(ctx, elapsed) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 3.2);

    for (const box of CONTAINERS) {
      const isReal = box.plane === "real";
      const accent = isReal ? "#38bdf8" : "#a78bfa";

      // Soft shadow
      ctx.fillStyle = "rgba(0, 0, 0, 0.42)";
      drawRoundedRect(ctx, box.x + 4, box.y + 5, box.w, box.h, 5);
      ctx.fill();

      // Container body
      ctx.fillStyle = box.type === "tank" ? "#1a2a40" : "#243246";
      drawRoundedRect(ctx, box.x, box.y, box.w, box.h, 5);
      ctx.fill();

      // Border
      ctx.strokeStyle = isReal ? "#3b82a6" : "#6d5ba6";
      ctx.lineWidth = 1.8;
      ctx.stroke();

      if (box.type === "crate") {
        // Diagonal brace detailing
        ctx.strokeStyle = "rgba(148, 163, 184, 0.25)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(box.x + 6, box.y + 6);
        ctx.lineTo(box.x + box.w - 6, box.y + box.h - 6);
        ctx.moveTo(box.x + box.w - 6, box.y + 6);
        ctx.lineTo(box.x + 6, box.y + box.h - 6);
        ctx.stroke();
      } else {
        // Cylindrical siphon tank cap
        ctx.beginPath();
        ctx.arc(box.x + box.w / 2, box.y + box.h / 2, 9, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(15, 23, 42, 0.75)`;
        ctx.fill();
        ctx.strokeStyle = accent;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      // Status LED
      ctx.beginPath();
      ctx.arc(box.x + box.w - 8, box.y + 8, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.globalAlpha = 0.45 + pulse * 0.55;
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }

  function render(ctx, width, height, elapsed) {
    drawFloorBackground(ctx, width, height);
    drawRegions(ctx);
    drawPathways(ctx, elapsed);
    drawMirrorSeam(ctx, elapsed);
    drawContainers(ctx, elapsed);
    drawWalls(ctx);
  }

  return {
    ROOM,
    REGIONS,
    PATHWAYS,
    WALLS,
    CONTAINERS,
    GATES,
    render,
  };
})();
