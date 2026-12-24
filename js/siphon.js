/**
 * Phase 4: Interactive Siphon Flow System.
 * Allows transferring flow (0..100) between containers and receivers
 * by clicking a source node and then a target node.
 */
const SiphonSystem = (() => {
  const FLOW_RATE = 24; // units per second per active siphon link
  const CAPACITY = 100;
  let maxLinks = 3;
  let maxBudget = 300;

  let nodes = [];
  let links = []; // { fromId, toId }
  let selectedId = null;
  let hoveredId = null;
  let transferBudget = maxBudget;
  let statusMessage = "";
  let statusTimer = 0;

  function setLimits(newMaxLinks, newMaxBudget) {
    maxLinks = newMaxLinks;
    maxBudget = newMaxBudget;
    transferBudget = Math.min(transferBudget, maxBudget);
    if (transferBudget <= 0) transferBudget = maxBudget;
    else transferBudget = maxBudget;
  }

  function showStatus(msg) {
    statusMessage = msg;
    statusTimer = 1.6;
  }

  function init() {
    nodes = [];
    links = [];
    selectedId = null;
    hoveredId = null;
    transferBudget = maxBudget;
    statusMessage = "";
    statusTimer = 0;

    // Register containers from GameEnvironment as flow nodes
    GameEnvironment.CONTAINERS.forEach((box, idx) => {
      const cx = box.x + box.w / 2;
      const cy = box.y + box.h / 2;
      // Seed intake / tank nodes with starting energy
      const initialLevel =
        box.plane === "real"
          ? (box.type === "tank" ? 85 : 65)
          : (box.type === "tank" ? 50 : 30);

      nodes.push({
        id: `c-${idx}`,
        kind: "container",
        plane: box.plane,
        x: cx,
        y: cy,
        radius: 26,
        barX: box.x + 4,
        barY: box.y + box.h + 4,
        barW: box.w - 8,
        capacity: CAPACITY,
        level: initialLevel,
      });
    });

    // Register receivers from GameEntities as flow nodes (start low so you can fill them)
    GameEntities.RECEIVERS.forEach((rx) => {
      nodes.push({
        id: rx.id,
        kind: "receiver",
        plane: rx.plane,
        x: rx.x,
        y: rx.y,
        radius: 28,
        barX: rx.x - 20,
        barY: rx.y + 28,
        barW: 40,
        capacity: CAPACITY,
        level: 10,
      });
    });
  }

  function getNodeById(id) {
    return nodes.find((n) => n.id === id) || null;
  }

  function findNodeAt(x, y) {
    for (const node of nodes) {
      const dx = x - node.x;
      const dy = y - node.y;
      if (dx * dx + dy * dy <= node.radius * node.radius) {
        return node;
      }
    }
    return null;
  }

  function handlePointerMove(x, y) {
    const hit = findNodeAt(x, y);
    hoveredId = hit ? hit.id : null;
  }

  function handleClick(x, y) {
    const hit = findNodeAt(x, y);
    if (!hit) {
      selectedId = null;
      return;
    }

    if (!selectedId) {
      if (hit.level > 0) {
        selectedId = hit.id;
      }
      return;
    }

    if (selectedId === hit.id) {
      selectedId = null;
      return;
    }

    // Avoid duplicate link; if same link exists, toggle it off
    const existingIdx = links.findIndex(
      (l) => l.fromId === selectedId && l.toId === hit.id
    );
    if (existingIdx >= 0) {
      links.splice(existingIdx, 1);
    } else {
      if (transferBudget <= 0.01) {
        showStatus("FLOW BUDGET DEPLETED — [R] RESET");
        selectedId = null;
        return;
      }

      if (links.length >= maxLinks) {
        showStatus(`MAX ${maxLinks} SIPHONS ACTIVE — [Q] CLEAR`);
        selectedId = null;
        return;
      }

      // Remove any reverse link between the same pair
      const revIdx = links.findIndex(
        (l) => l.fromId === hit.id && l.toId === selectedId
      );
      if (revIdx >= 0) links.splice(revIdx, 1);

      links.push({ fromId: selectedId, toId: hit.id });
    }

    selectedId = null;
  }

  function update(dt) {
    if (statusTimer > 0) {
      statusTimer = Math.max(0, statusTimer - dt);
      if (statusTimer === 0) statusMessage = "";
    }

    for (let i = links.length - 1; i >= 0; i--) {
      const link = links[i];
      const from = getNodeById(link.fromId);
      const to = getNodeById(link.toId);
      if (!from || !to) {
        links.splice(i, 1);
        continue;
      }

      const available = from.level;
      const space = to.capacity - to.level;
      if (available <= 0.01 || space <= 0.01 || transferBudget <= 0.01) {
        if (transferBudget <= 0.01) {
          showStatus("FLOW BUDGET DEPLETED — [R] RESET");
        }
        links.splice(i, 1);
        continue;
      }

      const amount = Math.min(FLOW_RATE * dt, available, space, transferBudget);
      from.level -= amount;
      to.level += amount;
      transferBudget = Math.max(0, transferBudget - amount);
    }
  }

  function renderLinks(ctx, elapsed) {
    for (const link of links) {
      const from = getNodeById(link.fromId);
      const to = getNodeById(link.toId);
      if (!from || !to) continue;

      const midX = (from.x + to.x) / 2;
      const midY = (from.y + to.y) / 2 - 24;

      const colorA = from.plane === "real" ? "#38bdf8" : "#a78bfa";
      const colorB = to.plane === "real" ? "#38bdf8" : "#a78bfa";

      const grad = ctx.createLinearGradient(from.x, from.y, to.x, to.y);
      grad.addColorStop(0, colorA);
      grad.addColorStop(1, colorB);

      // Soft outer glow beam
      ctx.save();
      ctx.strokeStyle = grad;
      ctx.globalAlpha = 0.28;
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(from.x, from.y);
      ctx.quadraticCurveTo(midX, midY, to.x, to.y);
      ctx.stroke();

      // Animated dashed core
      ctx.globalAlpha = 0.92;
      ctx.lineWidth = 3;
      ctx.setLineDash([8, 8]);
      ctx.lineDashOffset = -elapsed * 48;
      ctx.stroke();
      ctx.setLineDash([]);

      // Multiple staggered traveling flow particles along quadratic curve
      for (let p = 0; p < 3; p++) {
        const t = (elapsed * 0.75 + p / 3) % 1;
        const inv = 1 - t;
        const px = inv * inv * from.x + 2 * inv * t * midX + t * t * to.x;
        const py = inv * inv * from.y + 2 * inv * t * midY + t * t * to.y;

        ctx.beginPath();
        ctx.arc(px, py, 7, 0, Math.PI * 2);
        ctx.fillStyle = colorB;
        ctx.globalAlpha = 0.28;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px, py, 3.6, 0, Math.PI * 2);
        ctx.fillStyle = "#f0f9ff";
        ctx.globalAlpha = 0.95;
        ctx.fill();
      }
      ctx.restore();
    }
  }

  function renderNodeIndicators(ctx, elapsed) {
    const pulse = 0.5 + 0.5 * Math.sin(elapsed * 5);

    for (const node of nodes) {
      const ratio = Math.max(0, Math.min(1, node.level / node.capacity));
      const color = node.plane === "real" ? "#38bdf8" : "#a78bfa";

      // Highlight ring for selected / hovered nodes
      if (node.id === selectedId || node.id === hoveredId) {
        ctx.beginPath();
        ctx.arc(
          node.x,
          node.y,
          node.radius + (node.id === selectedId ? 4 + pulse * 3 : 2),
          0,
          Math.PI * 2
        );
        ctx.strokeStyle = node.id === selectedId ? "#f8fafc" : color;
        ctx.lineWidth = node.id === selectedId ? 2.5 : 1.8;
        ctx.globalAlpha = node.id === selectedId ? 0.9 : 0.65;
        ctx.stroke();
        ctx.globalAlpha = 1;
      }

      // Compact fill level bar beneath node
      ctx.fillStyle = "rgba(9, 14, 26, 0.85)";
      ctx.fillRect(node.barX, node.barY, node.barW, 5);

      ctx.fillStyle = color;
      ctx.fillRect(node.barX + 1, node.barY + 1, (node.barW - 2) * ratio, 3);

      ctx.strokeStyle = "rgba(148, 163, 184, 0.35)";
      ctx.lineWidth = 1;
      ctx.strokeRect(node.barX, node.barY, node.barW, 5);
    }
  }

  function render(ctx, elapsed) {
    renderLinks(ctx, elapsed);
    renderNodeIndicators(ctx, elapsed);

    if (statusMessage) {
      ctx.save();
      ctx.font = "700 12px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const w = ctx.measureText(statusMessage).width + 28;
      const x = GAME_CONFIG.width / 2 - w / 2;
      const y = 62;
      ctx.fillStyle = "rgba(15, 23, 42, 0.92)";
      ctx.fillRect(x, y, w, 26);
      ctx.strokeStyle = "#f59e0b";
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, w, 26);
      ctx.fillStyle = "#fde68a";
      ctx.fillText(statusMessage, GAME_CONFIG.width / 2, y + 13);
      ctx.restore();
    }
  }

  function boostNode(id, amount) {
    const node = getNodeById(id);
    if (!node) return;
    node.level = Math.min(node.capacity, node.level + amount);
  }

  function getOutgoingTargets(fromId) {
    return links
      .filter((l) => l.fromId === fromId)
      .map((l) => getNodeById(l.toId))
      .filter(Boolean);
  }

  function addPresetLink(fromId, toId) {
    if (links.length >= maxLinks) return false;
    if (!getNodeById(fromId) || !getNodeById(toId)) return false;
    links.push({ fromId, toId });
    return true;
  }

  function clearLinks() {
    links = [];
    selectedId = null;
  }

  function cancelSelection() {
    selectedId = null;
  }

  return {
    init,
    handlePointerMove,
    handleClick,
    setLimits,
    addPresetLink,
    clearLinks,
    cancelSelection,
    update,
    render,
    boostNode,
    getOutgoingTargets,
    getActiveLinkCount: () => links.length,
    getMaxLinks: () => maxLinks,
    getBudget: () => Math.round(transferBudget),
    getMaxBudget: () => maxBudget,
    getSelectedId: () => selectedId,
  };
})();
