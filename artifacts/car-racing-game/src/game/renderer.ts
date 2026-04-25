import {
  GAME_WIDTH, GAME_HEIGHT, ROAD_X, ROAD_WIDTH, LANE_COUNT, LANE_WIDTH,
  COIN_RADIUS, CAR_SKINS, ENEMY_CAR_SRCS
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

export function renderGame(
  ctx: CanvasRenderingContext2D,
  state: EngineState,
  _timeMs: number
) {
  const { screenShake } = state;
  const shakeX = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;
  const shakeY = screenShake > 0 ? (Math.random() - 0.5) * screenShake : 0;

  ctx.save();
  if (screenShake > 0) ctx.translate(shakeX, shakeY);

  drawBackground(ctx, state);
  drawRoad(ctx, state);
  drawCoins(ctx, state, _timeMs);
  drawPowerUps(ctx, state, _timeMs);
  drawEnemies(ctx, state);
  drawPlayer(ctx, state, _timeMs);
  drawParticles(ctx, state);
  drawFloatingTexts(ctx, state);

  ctx.restore();
}

function drawBackground(ctx: CanvasRenderingContext2D, state: EngineState) {
  const grad = ctx.createLinearGradient(0, 0, 0, GAME_HEIGHT);
  grad.addColorStop(0, "#0a0a1a");
  grad.addColorStop(1, "#0d0d2b");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

  ctx.fillStyle = "rgba(60, 0, 120, 0.15)";
  ctx.fillRect(0, 0, ROAD_X, GAME_HEIGHT);
  ctx.fillRect(ROAD_X + ROAD_WIDTH, 0, GAME_WIDTH - ROAD_X - ROAD_WIDTH, GAME_HEIGHT);

  const numBuildings = 6;
  const bw = ROAD_X / numBuildings * 2;
  for (let side = 0; side < 2; side++) {
    const baseX = side === 0 ? 0 : ROAD_X + ROAD_WIDTH;
    const maxWidth = side === 0 ? ROAD_X : GAME_WIDTH - ROAD_X - ROAD_WIDTH;
    for (let i = 0; i < numBuildings; i++) {
      const seed = i * 137 + side * 999;
      const bx = baseX + (i / numBuildings) * maxWidth;
      const bh = 120 + (seed % 5) * 40;
      const by = ((seed * 73 + state.bgOffset * 0.2) % (GAME_HEIGHT + bh)) - bh;

      ctx.fillStyle = `hsl(${240 + (seed % 60)}, 30%, 8%)`;
      ctx.fillRect(bx, by, bw * 0.9, bh);

      const windowCols = 2 + (seed % 2);
      const windowRows = Math.floor(bh / 20);
      for (let wx = 0; wx < windowCols; wx++) {
        for (let wy = 0; wy < windowRows; wy++) {
          const lit = ((seed + wx * 7 + wy * 13) % 3) !== 0;
          if (lit) {
            ctx.fillStyle = `rgba(${200 + (seed % 50)}, ${150 + (seed % 80)}, 80, 0.7)`;
            ctx.fillRect(bx + 4 + wx * (bw * 0.9 - 8) / windowCols, by + 8 + wy * 18, 6, 8);
          }
        }
      }
    }
  }
}

function drawRoad(ctx: CanvasRenderingContext2D, state: EngineState) {
  const roadGrad = ctx.createLinearGradient(ROAD_X, 0, ROAD_X + ROAD_WIDTH, 0);
  roadGrad.addColorStop(0, "#1a1a2e");
  roadGrad.addColorStop(0.5, "#16213e");
  roadGrad.addColorStop(1, "#1a1a2e");
  ctx.fillStyle = roadGrad;
  ctx.fillRect(ROAD_X, 0, ROAD_WIDTH, GAME_HEIGHT);

  ctx.strokeStyle = "rgba(0, 200, 255, 0.4)";
  ctx.lineWidth = 3;
  ctx.shadowColor = "#00CCFF";
  ctx.shadowBlur = 8;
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
    ctx.fillStyle = "rgba(255, 255, 255, 0.25)";
    ctx.fillRect(stripe.x - 2, stripe.y, 4, stripe.height);
  }
}

function drawCoins(ctx: CanvasRenderingContext2D, state: EngineState, _t: number) {
  for (const coin of state.coins) {
    if (coin.collected) continue;
    const glow = 0.7 + 0.3 * Math.sin(coin.glowPhase);
    ctx.save();
    ctx.shadowColor = "#FFD700";
    ctx.shadowBlur = 12 * glow;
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

function drawPowerUps(ctx: CanvasRenderingContext2D, state: EngineState, _t: number) {
  const powerUpColors: Record<string, string[]> = {
    shield: ["#00FFFF", "#0088CC"],
    slowmo: ["#FF00FF", "#8800CC"],
    nitro: ["#FF6600", "#FF2200"],
  };
  const powerUpIcons: Record<string, string> = {
    shield: "🛡",
    slowmo: "⏱",
    nitro: "⚡",
  };

  for (const p of state.powerUps) {
    if (p.collected) continue;
    const glow = 0.7 + 0.3 * Math.sin(p.glowPhase);
    const colors = powerUpColors[p.type];
    ctx.save();
    ctx.shadowColor = colors[0];
    ctx.shadowBlur = 16 * glow;
    const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 20);
    grad.addColorStop(0, colors[0] + "CC");
    grad.addColorStop(1, colors[1] + "44");
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(p.x - 20, p.y - 20, 40, 40, 8);
    ctx.fill();
    ctx.strokeStyle = colors[0];
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.font = "20px Arial";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(powerUpIcons[p.type], p.x, p.y);
    ctx.restore();
  }
}

function drawEnemies(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const enemy of state.enemies) {
    const src = ENEMY_CAR_SRCS[enemy.carSrcIndex];
    const img = loadImage(src);
    if (img.complete && img.naturalWidth > 0) {
      ctx.save();
      ctx.translate(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2);
      ctx.rotate(Math.PI);
      ctx.drawImage(img, -enemy.width / 2, -enemy.height / 2, enemy.width, enemy.height);
      ctx.restore();
    } else {
      const colors = ["#E6AC00", "#2244CC", "#DDDDDD", "#111111"];
      ctx.fillStyle = colors[enemy.carSrcIndex % colors.length];
      ctx.beginPath();
      ctx.roundRect(enemy.x, enemy.y, enemy.width, enemy.height, 6);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.6)";
      ctx.fillRect(enemy.x + 4, enemy.y + 8, enemy.width - 8, 12);
      ctx.fillRect(enemy.x + 4, enemy.y + enemy.height - 20, enemy.width - 8, 12);
    }
  }
}

function drawPlayer(ctx: CanvasRenderingContext2D, state: EngineState, _t: number) {
  const { player } = state;
  const skinSrc = CAR_SKINS[player.skinIndex]?.src || CAR_SKINS[0].src;
  const img = loadImage(skinSrc);

  if (player.isShielded) {
    const glow = 0.6 + 0.4 * Math.sin(Date.now() * 0.01);
    ctx.save();
    ctx.shadowColor = "#00FFFF";
    ctx.shadowBlur = 20 * glow;
    ctx.strokeStyle = `rgba(0, 255, 255, ${0.5 + 0.5 * glow})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(
      player.x + player.width / 2,
      player.y + player.height / 2,
      player.width / 2 + 10,
      player.height / 2 + 10,
      0, 0, Math.PI * 2
    );
    ctx.stroke();
    ctx.restore();
  }

  if (player.isSlowMo) {
    ctx.save();
    ctx.shadowColor = "#FF00FF";
    ctx.shadowBlur = 15;
    ctx.restore();
  }

  if (img.complete && img.naturalWidth > 0) {
    ctx.save();
    if (player.isNitroActive) {
      ctx.shadowColor = "#FF6600";
      ctx.shadowBlur = 20;
    }
    ctx.drawImage(img, player.x, player.y, player.width, player.height);
    ctx.restore();
  } else {
    ctx.fillStyle = player.isNitroActive ? "#FF6600" : "#FF2244";
    ctx.beginPath();
    ctx.roundRect(player.x, player.y, player.width, player.height, 6);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.5)";
    ctx.fillRect(player.x + 4, player.y + 8, player.width - 8, 14);
  }
}

function drawParticles(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const p of state.particles) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, p.alpha);
    ctx.fillStyle = p.color;
    ctx.shadowColor = p.color;
    ctx.shadowBlur = 6;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.size / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawFloatingTexts(ctx: CanvasRenderingContext2D, state: EngineState) {
  for (const t of state.floatingTexts) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, t.alpha);
    ctx.font = "bold 14px 'Orbitron', sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.strokeStyle = "rgba(0,0,0,0.7)";
    ctx.lineWidth = 3;
    ctx.strokeText(t.text, t.x, t.y);
    ctx.fillStyle = t.color;
    ctx.shadowColor = t.color;
    ctx.shadowBlur = 8;
    ctx.fillText(t.text, t.x, t.y);
    ctx.restore();
  }
}
