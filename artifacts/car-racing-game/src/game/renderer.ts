import {
  GAME_WIDTH, GAME_HEIGHT, ROAD_X, ROAD_WIDTH, LANE_COUNT, LANE_WIDTH,
  COIN_RADIUS, CAR_SKINS, ENEMY_CAR_SRCS, PLAYER_WIDTH, PLAYER_HEIGHT,
  MAX_SPEED
} from "./constants";
import type { EngineState } from "./engine";

const imageCache = new Map<string, HTMLImageElement>();

function loadImage(src: string): HTMLImageElement {
  if (imageCache.has(src)) return imageCache.get(src)!;
  const img = new Image();
  img.src = src;
  imageCache.set(src, img);
  return img;
}

export function preloadImages() {
  CAR_SKINS.forEach(s => loadImage(s.src));
  ENEMY_CAR_SRCS.forEach(s => loadImage(s));
}

let ghostCanvas: OffscreenCanvas | null = null;

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: EngineState,
  ghostFrames: { x: number; y: number; frame: number }[],
  ghostAlpha: number,
  _timeMs: number
) {
  const { screenShake, gameSpeed } = state;
  const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
  const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;

  const speedFactor = Math.min(1, (gameSpeed - 8) / 12);
  const zoomLevel = 1 + speedFactor * 0.04;

  ctx.save();

  if (zoomLevel > 1) {
    ctx.translate(GAME_WIDTH / 2, GAME_HEIGHT / 2);
    ctx.scale(zoomLevel, zoomLevel);
    ctx.translate(-GAME_WIDTH / 2, -GAME_HEIGHT / 2);
  }

  if (screenShake > 0) ctx.translate(shakeX, shakeY);

  drawBackground(ctx, state);
  drawRoad(ctx, state);
  drawCoins(ctx, state);
  drawPowerUps(ctx, state);
  drawGhost(ctx, ghostFrames, ghostAlpha, state.frameCount, CAR_SKINS[state.player.skinIndex]?.src ?? CAR_SKINS[0].src);
  drawEnemies(ctx, state);
  drawPlayer(ctx, state);
  drawParticles(ctx, state);

  if (state.weather === "rain") drawRain(ctx, state);

  drawFloatingTexts(ctx, state);

  if (speedFactor > 0.2) drawMotionBlur(ctx, speedFactor);

  if (state.weather === "night") drawNightOverlay(ctx);

  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, state: EngineState) {
  const isNight = state.weather === "night";
  const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  if (isNight) {
    grad.addColorStop(0, "#020210");
    grad.addColorStop(1, "#050515");
  } else {
    grad.addColorStop(0, "#0a0a1a");
    grad.addColorStop(1, "#0d0d2b");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = isNight ? "rgba(30, 0, 80, 0.2)" : "rgba(60, 0, 120, 0.15)";
  ctx.fillRect(0, 0, ROAD_X, GAME_HEIGHT);
  ctx.fillRect(ROAD_X + ROAD_WIDTH, 0, GAME_WIDTH - ROAD_X - ROAD_WIDTH, GAME_HEIGHT);

  const numBuildings = 7;
  for (let side = 0; side < 2; side++) {
    const baseX = side === 0 ? 0 : ROAD_X + ROAD_WIDTH;
    const maxWidth = side === 0 ? ROAD_X : GAME_WIDTH - ROAD_X - ROAD_WIDTH;
    const bw = maxWidth / numBuildings * 1.9;
    for (let i = 0; i < numBuildings; i++) {
      const seed = i * 137 + side * 999;
      const bx = baseX + (i / numBuildings) * maxWidth;
      const bh = 120 + (seed % 5) * 40;
      const by = ((seed * 73 + state.bgOffset * 0.2) % (GAME_HEIGHT + bh)) - bh;
      const hue = 240 + (seed % 60);
      ctx.fillStyle = `hsl(${hue}, 30%, ${isNight ? 5 : 8}%)`;
      ctx.fillRect(bx, by, bw * 0.9, bh);

      const windowCols = 2 + (seed % 2);
      const windowRows = Math.floor(bh / 20);
      for (let wx = 0; wx < windowCols; wx++) {
        for (let wy = 0; wy < windowRows; wy++) {
          const lit = ((seed + wx * 7 + wy * 13) % 3) !== 0;
          if (lit) {
            const r = 200 + (seed % 50), g = 150 + (seed % 80);
            ctx.fillStyle = isNight
              ? `rgba(${r}, ${g}, 80, 0.9)`
              : `rgba(${r}, ${g}, 80, 0.7)`;
            ctx.fillRect(bx + 4 + wx * (bw * 0.9 - 8) / windowCols, by + 8 + wy * 18, 6, 8);
          }
        }
      }

      if (isNight && (seed % 4 === 0)) {
        const neonColors = ["#FF00FF", "#00FFFF", "#FF4400", "#44FF00"];
        ctx.strokeStyle = neonColors[seed % neonColors.length];
        ctx.lineWidth = 2;
        ctx.shadowColor = ctx.strokeStyle;
        ctx.shadowBlur = 8;
        ctx.strokeRect(bx + 2, by + 2, bw * 0.85, bh - 4);
        ctx.shadowBlur = 0;
      }
    }
  }
}

function drawRoad(ctx: CanvasRenderingContext2D, state: EngineState) {
  const isNight = state.weather === "night";
  const roadGrad = ctx.createLinearGradient(ROAD_X, 0, ROAD_X + ROAD_WIDTH, 0);
  roadGrad.addColorStop(0, isNight ? "#0d0d1f" : "#1a1a2e");
  roadGrad.addColorStop(0.5, isNight ? "#101020" : "#16213e");
  roadGrad.addColorStop(1, isNight ? "#0d0d1f" : "#1a1a2e");
  ctx.fillStyle = roadGrad;
  ctx.fillRect(ROAD_X, 0, ROAD_WIDTH, GAME_HEIGHT);

  const edgeColor = isNight ? "rgba(0, 150, 255, 0.6)" : "rgba(0, 200, 255, 0.4)";
  ctx.strokeStyle = edgeColor;
  ctx.lineWidth = 3;
  ctx.shadowColor = isNight ? "#0088FF" : "#00CCFF";
  ctx.shadowBlur = isNight ? 12 : 8;
  ctx.beginPath();
  ctx.moveTo(ROAD_X, 0);
  ctx.lineTo(ROAD_X, GAME_HEIGHT);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(ROAD_X + ROAD_WIDTH, 0);
  ctx.lineTo(ROAD_X + ROAD_WIDTH, GAME_HEIGHT);
  ctx.stroke();
  ctx.shadowBlur = 0;

  for (const stripe of state.roadStripes) {
    ctx.fillStyle = "rgba(255, 255, 255, 0.2)";
    ctx.fillRect(stripe.x - 2, stripe.y, 4, stripe.height);
  }

  if (state.weather === "rain") {
    for (let i = 0; i < LANE_COUNT; i++) {
      const rx = ROAD_X + i * LANE_WIDTH;
      const pudGrad = ctx.createLinearGradient(rx, 0, rx + LANE_WIDTH, 0);
      pudGrad.addColorStop(0, "rgba(0,120,200,0)");
      pudGrad.addColorStop(0.5, "rgba(0,120,200,0.04)");
      pudGrad.addColorStop(1, "rgba(0,120,200,0)");
      ctx.fillStyle = pudGrad;
      ctx.fillRect(rx, 0, LANE_WIDTH, GAME_HEIGHT);
    }
  }
}

function drawCoins(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const coin of state.coins) {
    if (coin.collected) continue;
    const glow = 0.7 + 0.3 * Math.sin(coin.glowPhase);
    const isMagneted = state.player.isMagnetActive;
    ctx.save();
    ctx.shadowColor = isMagneted ? "#CC88FF" : "#FFD700";
    ctx.shadowBlur = (isMagneted ? 16 : 12) * glow;
    const grad = ctx.createRadialGradient(coin.x, coin.y, 0, coin.x, coin.y, COIN_RADIUS);
    grad.addColorStop(0, "#FFFDE7");
    grad.addColorStop(0.5, "#FFD700");
    grad.addColorStop(1, "#FF8F00");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(coin.x, coin.y, COIN_RADIUS * glow, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#FFF176";
    ctx.lineWidth = 1.5;
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.6)";
    ctx.font = "bold 9px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", coin.x, coin.y);
    ctx.restore();
  }
}

function drawPowerUps(ctx: CanvasRenderingContext2D, state: EngineState) {
  const colorMap: Record<string, string[]> = {
    shield: ["#00FFFF", "#0088CC"],
    slowmo: ["#FF00FF", "#8800CC"],
    nitro: ["#FF6600", "#FF2200"],
    magnet: ["#CC88FF", "#8844CC"],
  };
  const iconMap: Record<string, string> = {
    shield: "🛡",
    slowmo: "⏱",
    nitro: "⚡",
    magnet: "🧲",
  };

  for (const p of state.powerUps) {
    if (p.collected) continue;
    const glow = 0.7 + 0.3 * Math.sin(p.glowPhase);
    const colors = colorMap[p.type] || colorMap.shield;
    ctx.save();
    ctx.shadowColor = colors[0];
    ctx.shadowBlur = 16 * glow;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 22);
    grad.addColorStop(0, colors[0] + "CC");
    grad.addColorStop(1, colors[1] + "44");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x - 22, p.y - 22, 44, 44, 8);
    ctx.fill();
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(iconMap[p.type] || "?", p.x, p.y);
    ctx.restore();
  }
}

function drawGhost(
  ctx: CanvasRenderingContext2D,
  ghostFrames: { x: number; y: number; frame: number }[],
  alpha: number,
  currentFrame: number,
  playerSrc: string
) {
  if (!ghostFrames.length || alpha <= 0) return;
  const targetFrame = ghostFrames.find(f => f.frame >= currentFrame);
  if (!targetFrame) return;

  const img = loadImage(playerSrc);
  ctx.save();
  ctx.globalAlpha = alpha * 0.32;
  ctx.shadowColor = "#00FFFF";
  ctx.shadowBlur = 10;
  if (img.complete && img.naturalWidth > 0) {
    ctx.drawImage(img, targetFrame.x, targetFrame.y, PLAYER_WIDTH, PLAYER_HEIGHT);
  } else {
    ctx.strokeStyle = "#00FFFF";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(targetFrame.x, targetFrame.y, PLAYER_WIDTH, PLAYER_HEIGHT, 6);
    ctx.stroke();
  }
  ctx.restore();
}

function drawEnemies(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const enemy of state.enemies) {
    const src = ENEMY_CAR_SRCS[enemy.carSrcIndex];
    const img = loadImage(src);
    const isZigzag = enemy.behavior === "zigzag";
    const isAggressive = enemy.behavior === "aggressive";

    if (isAggressive) {
      ctx.save();
      ctx.shadowColor = "#FF4400";
      ctx.shadowBlur = 10;
    }

    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
      ctx.rotate(Math.PI + (isZigzag ? Math.sin(Date.now() * 0.003) * 0.08 : 0));
      if (isAggressive) {
        ctx.shadowColor = "#FF4400";
        ctx.shadowBlur = 10;
      }
      ctx.drawImage(img, -enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
      ctx.restore();
    } else {
      const colors = ["#E6AC00", "#2244CC", "#DDDDDD", "#111111"];
      ctx.fillStyle = isAggressive ? "#FF4400" : colors[enemy.carSrcIndex % colors.length];
      ctx.beginPath();
      ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 6);
      ctx.fill();
    }

    if (isAggressive) ctx.restore();
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: EngineState) {
  const { player } = state;
  const skinSrc = CAR_SKINS[player.skinIndex]?.src || CAR_SKINS[0].src;
  const img = loadImage(skinSrc);

  if (player.isShielded) {
    const glow = 0.6 + 0.4 * Math.sin(Date.now() * 0.01);
    ctx.save();
    ctx.shadowColor = "#00FFFF";
    ctx.shadowBlur = 22 * glow;
    ctx.strokeStyle = `rgba(0, 255, 255, ${0.5 + 0.5 * glow})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(
      player.x + player.width / 2,
      player.y + player.height / 2,
      player.width / 2 + 12,
      player.height / 2 + 12,
      0, 0, Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  if (player.isMagnetActive) {
    const glow = 0.5 + 0.5 * Math.sin(Date.now() * 0.008);
    ctx.save();
    ctx.strokeStyle = `rgba(200, 136, 255, ${0.4 + 0.4 * glow})`;
    ctx.lineWidth = 2;
    ctx.shadowColor = "#CC88FF";
    ctx.shadowBlur = 16 * glow;
    ctx.beginPath();
    ctx.ellipse(
      player.x + player.width / 2,
      player.y + player.height / 2,
      player.width / 2 + 30,
      player.height / 2 + 30,
      0, 0, Math.PI * 2
    );
    ctx.setLineDash([4, 6]);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  }

  if (img.complete && img.naturalWidth > 0) {
    ctx.save();
    ctx.translate(player.x + player.width / 2, player.y + player.height / 2);
    const tiltAngle = (player.driftOffset / 3) * 0.06;
    ctx.rotate(tiltAngle);
    if (player.isNitroActive) {
      ctx.shadowColor = "#FF6600";
      ctx.shadowBlur = 24;
    }
    const skin = CAR_SKINS[player.skinIndex];
    if (skin && skin.filterHue > 0) {
      ctx.filter = `hue-rotate(${skin.filterHue}deg) saturate(1.4) brightness(1.1)`;
    }
    ctx.drawImage(img, -player.width / 2, -player.height / 2, player.width, player.height);
    ctx.restore();
  } else {
    ctx.save();
    ctx.fillStyle = player.isNitroActive ? "#FF6600" : "#FF2244";
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.width, player.height, 6);
    ctx.fill();
    ctx.restore();
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = p.color === "#888888" || p.color === "#AAAAAA" ? 0 : 5;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawRain(ctx: CanvasRenderingContext2D, state: EngineState) {
  ctx.save();
  for (const drop of state.rainDrops) {
    ctx.globalAlpha = drop.alpha;
    ctx.strokeStyle = "#88BBEE";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(drop.x, drop.y);
    ctx.lineTo(drop.x + 2, drop.y + drop.length);
    ctx.stroke();
  }
  ctx.restore();

  const splashPhase = (Date.now() % 300) / 300;
  if (splashPhase < 0.3) {
    ctx.save();
    ctx.globalAlpha = (0.3 - splashPhase) / 0.3 * 0.15;
    ctx.fillStyle = "rgba(100, 180, 255, 1)";
    ctx.fillRect(ROAD_X, 0, ROAD_WIDTH, GAME_HEIGHT);
    ctx.restore();
  }
}

function drawMotionBlur(ctx: CanvasRenderingContext2D, speedFactor: number) {
  const strength = Math.min(0.12, speedFactor * 0.12);
  ctx.save();
  ctx.fillStyle = `rgba(0, 0, 0, ${strength})`;
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(ROAD_X, i * (GAME_HEIGHT / 4), ROAD_WIDTH, GAME_HEIGHT / 4);
  }

  const lineCount = Math.floor(speedFactor * 8);
  ctx.strokeStyle = `rgba(255, 255, 255, ${speedFactor * 0.04})`;
  ctx.lineWidth = 1;
  for (let i = 0; i < lineCount; i++) {
    const lx = ROAD_X + Math.random() * ROAD_WIDTH;
    const ly = Math.random() * GAME_HEIGHT;
    const lh = 20 + Math.random() * 40;
    ctx.beginPath();
    ctx.moveTo(lx, ly);
    ctx.lineTo(lx, ly + lh);
    ctx.stroke();
  }
  ctx.restore();
}

function drawNightOverlay(ctx: CanvasRenderingContext2D) {
  const now = Date.now();
  ctx.save();

  ctx.fillStyle = "rgba(0, 0, 10, 0.25)";
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  const roadCenterX = ROAD_X + ROAD_WIDTH / 2;
  const headlightGrad = ctx.createRadialGradient(
    roadCenterX, GAME_HEIGHT - 80, 0,
    roadCenterX, GAME_HEIGHT - 80, 220
  );
  headlightGrad.addColorStop(0, "rgba(255, 255, 200, 0.12)");
  headlightGrad.addColorStop(0.4, "rgba(255, 255, 200, 0.05)");
  headlightGrad.addColorStop(1, "rgba(0,0,0,0)");
  ctx.fillStyle = headlightGrad;
  ctx.fillRect(ROAD_X, 0, ROAD_WIDTH, GAME_HEIGHT);

  const starPhase = (now * 0.0001) % 1;
  for (let i = 0; i < 12; i++) {
    const sx = (i * 71) % GAME_WIDTH;
    const sy = (i * 47) % 100;
    const alpha = 0.4 + 0.3 * Math.sin(starPhase * Math.PI * 2 + i);
    ctx.fillStyle = `rgba(255,255,255,${alpha})`;
    ctx.beginPath();
    ctx.arc(sx, sy, 1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const t of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, t.alpha);
    ctx.font = "bold 13px 'Orbitron', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(0,0,0,0.8)";
    ctx.lineWidth = 3;
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 8;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
}
