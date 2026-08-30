import {
  GAME_HEIGHT, ROAD_X, ROAD_WIDTH, LANE_COUNT, LANE_WIDTH,
  PLAYER_WIDTH, PLAYER_HEIGHT, ENEMY_WIDTH, ENEMY_HEIGHT, COIN_RADIUS,
  INITIAL_SPEED, MAX_SPEED, SPEED_INCREMENT,
  COIN_SCORE, SURVIVAL_SCORE_RATE, NEAR_MISS_DISTANCE, NEAR_MISS_BONUS,
  OVERTAKE_BONUS, DRIFT_SCORE_RATE,
  NITRO_DURATION, NITRO_SPEED_MULTIPLIER, NITRO_COOLDOWN,
  SHIELD_DURATION, SLOWMO_DURATION, SLOWMO_FACTOR,
  MAGNET_DURATION, MAGNET_RADIUS,
  RAIN_DROP_COUNT,
  ENEMY_CAR_SRCS, UPGRADES, CAR_SKINS
} from "./constants";
import type {
  PlayerCar, EnemyCar, Coin, PowerUp, Obstacle, Particle, RoadStripe,
  GameStats, FloatingText, RainDrop, UpgradeLevels, WeatherMode, TrafficBehavior, GameMode
} from "./types";
import { audio } from "./audio";

let _idCounter = 0;
const uid = () => ++_idCounter;

export function laneX(lane: number): number {
  return ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2 - PLAYER_WIDTH / 2;
}

export function enemyLaneX(lane: number): number {
  return ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2 - ENEMY_WIDTH / 2;
}

function rectsOverlap(
  ax: number, ay: number, aw: number, ah: number,
  bx: number, by: number, bw: number, bh: number,
  margin = 0
): boolean {
  return ax < bx + bw - margin &&
    ax + aw > bx + margin &&
    ay < by + bh - margin &&
    ay + ah > by + margin;
}

function createParticles(
  x: number, y: number, count: number,
  colors: string[], spread = 4
): Particle[] {
  const out: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 1 + Math.random() * spread;
    out.push({
      x, y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed,
      alpha: 1,
      size: 3 + Math.random() * 5,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1,
      maxLife: 0.6 + Math.random() * 0.8,
    });
  }
  return out;
}

function createRainDrops(): RainDrop[] {
  return Array.from({ length: RAIN_DROP_COUNT }, () => ({
    x: ROAD_X + Math.random() * ROAD_WIDTH,
    y: Math.random() * GAME_HEIGHT,
    speed: 8 + Math.random() * 6,
    length: 8 + Math.random() * 12,
    alpha: 0.3 + Math.random() * 0.4,
  }));
}

function pickBehavior(gameSpeed: number): TrafficBehavior {
  const r = Math.random();
  if (gameSpeed < 7) {
    if (r < 0.6) return "normal";
    if (r < 0.8) return "slow";
    return "lanechange";
  } else if (gameSpeed < 12) {
    if (r < 0.35) return "normal";
    if (r < 0.55) return "slow";
    if (r < 0.7) return "aggressive";
    if (r < 0.85) return "lanechange";
    return "zigzag";
  } else {
    if (r < 0.2) return "normal";
    if (r < 0.35) return "slow";
    if (r < 0.55) return "aggressive";
    if (r < 0.7) return "lanechange";
    return "zigzag";
  }
}

export interface EngineState {
  player: PlayerCar;
  enemies: EnemyCar[];
  coins: Coin[];
  powerUps: PowerUp[];
  obstacles: Obstacle[];
  particles: Particle[];
  roadStripes: RoadStripe[];
  floatingTexts: FloatingText[];
  rainDrops: RainDrop[];
  stats: GameStats;
  gameSpeed: number;
  isGameOver: boolean;
  roadOffset: number;
  bgOffset: number;
  frameCount: number;
  enemySpawnTimer: number;
  coinSpawnTimer: number;
  powerUpSpawnTimer: number;
  obstacleSpawnTimer: number;
  screenShake: number;
  screenShakeTimer: number;
  weather: WeatherMode;
  upgrades: UpgradeLevels;
  magnetCoinsThisRun: number;
  comboCount: number;
  comboMultiplier: number;
  comboTimer: number;
  gameOverReason: "crash" | "time" | "finish" | null;
}

export function createInitialState(
  skinIndex: number,
  upgrades: UpgradeLevels,
  weather: WeatherMode,
  mode: GameMode = "endless"
): EngineState {
  const startLane = 1;
  const roadStripes: RoadStripe[] = [];
  for (let i = 0; i < LANE_COUNT - 1; i++) {
    const stripeX = ROAD_X + (i + 1) * LANE_WIDTH;
    for (let j = 0; j < 12; j++) {
      roadStripes.push({ x: stripeX, y: j * 80 - 40, height: 40 });
    }
  }
  return {
    player: {
      x: laneX(startLane),
      y: GAME_HEIGHT - PLAYER_HEIGHT - 60,
      width: PLAYER_WIDTH,
      height: PLAYER_HEIGHT,
      targetX: laneX(startLane),
      lane: startLane,
      speed: INITIAL_SPEED,
      isNitroActive: false,
      nitroEndTime: 0,
      nitroCooldownEnd: 0,
      isShielded: false,
      shieldEndTime: 0,
      isSlowMo: false,
      slowMoEndTime: 0,
      isMagnetActive: false,
      magnetEndTime: 0,
      skinIndex,
      driftOffset: 0,
      isDrifting: false,
      smokeTimer: 0,
    },
    enemies: [],
    coins: [],
    powerUps: [],
    obstacles: [],
    particles: [],
    roadStripes,
    floatingTexts: [],
    rainDrops: weather === "rain" ? createRainDrops() : [],
    stats: {
      score: 0,
      coins: 0,
      nearMisses: 0,
      nitroUses: 0,
      shieldUses: 0,
      startTime: Date.now(),
      distance: 0,
      maxSpeed: 0,
      maxCombo: 1,
      overtakes: 0,
      driftTime: 0,
      mode,
    },
    gameSpeed: INITIAL_SPEED,
    isGameOver: false,
    roadOffset: 0,
    bgOffset: 0,
    frameCount: 0,
    enemySpawnTimer: 0,
    coinSpawnTimer: 0,
    powerUpSpawnTimer: 0,
    obstacleSpawnTimer: 6500,
    screenShake: 0,
    screenShakeTimer: 0,
    weather,
    upgrades,
    magnetCoinsThisRun: 0,
    comboCount: 0,
    comboMultiplier: 1,
    comboTimer: 0,
    gameOverReason: null,
  };
}

export function tickEngine(state: EngineState, dt: number): EngineState {
  if (state.isGameOver) return state;

  const now = Date.now();
  const s = { ...state };
  s.frameCount++;
  const elapsedSeconds = Math.max(0, (now - s.stats.startTime) / 1000);

  const slowFactor = s.player.isSlowMo && s.player.slowMoEndTime > now ? SLOWMO_FACTOR : 1;

  if (s.player.isNitroActive && s.player.nitroEndTime <= now) {
    s.player = { ...s.player, isNitroActive: false };
  }
  if (s.player.isSlowMo && s.player.slowMoEndTime <= now) {
    s.player = { ...s.player, isSlowMo: false };
  }
  if (s.player.isShielded && s.player.shieldEndTime <= now) {
    s.player = { ...s.player, isShielded: false };
  }
  if (s.player.isMagnetActive && s.player.magnetEndTime <= now) {
    s.player = { ...s.player, isMagnetActive: false };
  }

  if (s.comboTimer > 0) {
    s.comboTimer = Math.max(0, s.comboTimer - dt);
    if (s.comboTimer === 0 && s.comboCount > 0) {
      s.comboCount = 0;
      s.comboMultiplier = 1;
    }
  }

  const upgrades = s.upgrades;
  const upgradeSpeedBonus = UPGRADES.speed.bonuses[upgrades.speed - 1] ?? 0;
  const upgradeHandlingBonus = UPGRADES.handling.bonuses[upgrades.handling - 1] ?? 0;
  const nitroDurationBonus = UPGRADES.nitro.bonuses[upgrades.nitro - 1] ?? 0;
  const magnetRangeBonus = UPGRADES.magnet.bonuses[upgrades.magnet - 1] ?? 0;
  const effectiveMagnetRadius = MAGNET_RADIUS + magnetRangeBonus;

  const car = CAR_SKINS[s.player.skinIndex] ?? CAR_SKINS[0];
  const carSpeedMult = car.speedMult;
  const carHandlingBonus = (car.handlingMult - 1) * 0.12;

  const speedMultiplier = s.player.isNitroActive ? NITRO_SPEED_MULTIPLIER : 1;
  const modeSpeedFactor = s.stats.mode === "rival" ? 1.08 : s.stats.mode === "survival" ? 1.04 : 1;
  const speedRamp = s.stats.mode === "rival" ? 1.45 : s.stats.mode === "survival" ? 1.2 : 1;
  s.gameSpeed = Math.min(
    (MAX_SPEED + upgradeSpeedBonus) * carSpeedMult * modeSpeedFactor,
    s.gameSpeed + SPEED_INCREMENT * carSpeedMult * speedRamp
  );
  const effectiveSpeed = s.gameSpeed * speedMultiplier * slowFactor;

  s.stats = {
    ...s.stats,
    score: s.stats.score + SURVIVAL_SCORE_RATE * effectiveSpeed * 0.02 * (s.stats.mode === "time_trial" ? 1.2 : 1),
    distance: s.stats.distance + effectiveSpeed * dt * 0.06,
    maxSpeed: Math.max(s.stats.maxSpeed, effectiveSpeed * 15),
  };

  s.roadOffset = (s.roadOffset + effectiveSpeed * 2) % 80;
  s.bgOffset = (s.bgOffset + effectiveSpeed * 0.3) % GAME_HEIGHT;

  s.roadStripes = s.roadStripes.map(stripe => ({
    ...stripe,
    y: (stripe.y + effectiveSpeed * 2 + GAME_HEIGHT + 40) % (GAME_HEIGHT + 40) - 40,
  }));

  const lerpRate = 0.16 + upgradeHandlingBonus + carHandlingBonus;
  const prevX = s.player.x;
  const newX = s.player.x + (s.player.targetX - s.player.x) * lerpRate;
  const drift = (newX - prevX) * 0.3;
    const isDrifting = Math.abs(newX - prevX) > 0.3;
    s.player = {
    ...s.player,
    x: newX,
    driftOffset: drift,
      isDrifting,
    smokeTimer: s.player.smokeTimer + dt,
  };
    if (isDrifting) {
      s.stats = {
        ...s.stats,
        driftTime: s.stats.driftTime + dt / 1000,
        score: s.stats.score + DRIFT_SCORE_RATE * dt / 1000 * Math.max(1, s.comboMultiplier),
      };
      if (s.frameCount % 18 === 0) audio.playDrift();
    }

  if (s.weather === "rain") {
    s.rainDrops = s.rainDrops.map(drop => ({
      ...drop,
      y: drop.y + drop.speed + effectiveSpeed * 0.5,
      x: drop.x + 1.5,
    })).map(drop => ({
      ...drop,
      y: drop.y > GAME_HEIGHT ? drop.y - GAME_HEIGHT - drop.length : drop.y,
      x: drop.x > ROAD_X + ROAD_WIDTH ? drop.x - ROAD_WIDTH : drop.x,
    }));
  }

  s.enemySpawnTimer -= dt;
  const spawnInterval = Math.max(500, 1800 - s.gameSpeed * 60);
  if (s.enemySpawnTimer <= 0) {
    s.enemySpawnTimer = spawnInterval * (0.8 + Math.random() * 0.4);
    const occupiedLanes = new Set(s.enemies.filter(e => e.y < 200).map(e => e.lane));
    const availableLanes = Array.from({ length: LANE_COUNT }, (_, i) => i).filter(l => !occupiedLanes.has(l));
    if (availableLanes.length > 0) {
      const lane = availableLanes[Math.floor(Math.random() * availableLanes.length)];
      const behavior = pickBehavior(s.gameSpeed);
      const baseSpeed = behavior === "slow"
        ? s.gameSpeed * 0.4 + Math.random() * 0.5
        : behavior === "aggressive"
          ? s.gameSpeed * 0.95 + Math.random() * 0.2
          : s.gameSpeed * 0.7 + Math.random() * s.gameSpeed * 0.3;

      s.enemies = [...s.enemies, {
        id: uid(),
        x: enemyLaneX(lane),
        y: -ENEMY_HEIGHT - 20,
        width: ENEMY_WIDTH,
        height: ENEMY_HEIGHT,
        speed: baseSpeed,
        lane,
        targetLane: lane,
        carSrcIndex: Math.floor(Math.random() * ENEMY_CAR_SRCS.length),
        wasNearMissed: false,
        wasOvertaken: false,
        behavior,
        behaviorTimer: 1000 + Math.random() * 2000,
        zigzagDir: Math.random() < 0.5 ? 1 : -1,
      }];
    }
  }

  s.coinSpawnTimer -= dt;
  if (s.coinSpawnTimer <= 0) {
    s.coinSpawnTimer = 1000 + Math.random() * 700;
    const count = Math.random() < 0.3 ? 3 : 1;
    const startLane = Math.floor(Math.random() * LANE_COUNT);
    for (let ci = 0; ci < count; ci++) {
      const lane = Math.min(LANE_COUNT - 1, Math.max(0, startLane + ci - 1));
      const cx = ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2;
      s.coins = [...s.coins, {
        id: uid(),
        x: cx,
        y: -COIN_RADIUS - 10 - ci * 40,
        radius: COIN_RADIUS,
        collected: false,
        glowPhase: Math.random() * Math.PI * 2,
      }];
    }
  }

  s.powerUpSpawnTimer -= dt;
  if (s.powerUpSpawnTimer <= 0) {
    s.powerUpSpawnTimer = 7000 + Math.random() * 5000;
    const types: PowerUp["type"][] = ["shield", "slowmo", "nitro", "magnet"];
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const px = ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2;
    s.powerUps = [...s.powerUps, {
      id: uid(),
      x: px,
      y: -30,
      type: types[Math.floor(Math.random() * types.length)],
      collected: false,
      glowPhase: Math.random() * Math.PI * 2,
    }];
  }

  s.obstacleSpawnTimer -= dt;
  if (s.obstacleSpawnTimer <= 0 && elapsedSeconds > 8) {
    const modeFactor = s.stats.mode === "survival" || s.stats.mode === "rival" ? 0.8 : 1;
    s.obstacleSpawnTimer = (8500 + Math.random() * 5000) * modeFactor;
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const width = Math.min(62, LANE_WIDTH - 10);
    s.obstacles = [...s.obstacles, {
      id: uid(),
      x: ROAD_X + lane * LANE_WIDTH + (LANE_WIDTH - width) / 2,
      y: -30,
      width,
      height: Math.random() < 0.45 ? 18 : 28,
      lane,
      speed: effectiveSpeed * (0.55 + Math.random() * 0.2),
      moving: Math.random() < 0.3,
      direction: Math.random() < 0.5 ? -1 : 1,
    }];
  }

  s.enemies = s.enemies
    .map(e => {
      let { x, y, speed, lane, targetLane, behavior, behaviorTimer, zigzagDir } = e;
      behaviorTimer -= dt;

      if (behavior === "lanechange" || behavior === "zigzag") {
        if (behaviorTimer <= 0) {
          behaviorTimer = 800 + Math.random() * 1200;
          if (behavior === "zigzag") {
            const nextLane = lane + zigzagDir;
            if (nextLane < 0 || nextLane >= LANE_COUNT) {
              zigzagDir = -zigzagDir;
              targetLane = lane + zigzagDir;
            } else {
              targetLane = nextLane;
            }
          } else {
            const candidates = [];
            if (lane > 0) candidates.push(lane - 1);
            if (lane < LANE_COUNT - 1) candidates.push(lane + 1);
            if (candidates.length > 0) {
              targetLane = candidates[Math.floor(Math.random() * candidates.length)];
            }
          }
        }
      }

      const targetEX = enemyLaneX(targetLane);
      x += (targetEX - x) * 0.06;
      if (Math.abs(x - enemyLaneX(targetLane)) < 2) lane = targetLane;

      y += speed * slowFactor;

      return { ...e, x, y, lane, targetLane, behaviorTimer, zigzagDir };
    })
    .filter(e => e.y < GAME_HEIGHT + 100);

  const px = s.player.x, py = s.player.y;
  const pw = s.player.width, ph = s.player.height;
  const pcx = px + pw / 2, pcy = py + ph / 2;
  const newParticles: Particle[] = [];
  const newFloatTexts: FloatingText[] = [];

  s.enemies = s.enemies.map(e => {
    if (!e.wasOvertaken && e.y > py + ph && e.y - e.speed * slowFactor <= py + ph) {
      const bonus = OVERTAKE_BONUS * s.comboMultiplier;
      s.stats = {
        ...s.stats,
        overtakes: s.stats.overtakes + 1,
        score: s.stats.score + bonus,
      };
      newFloatTexts.push({
        id: uid(),
        x: pcx,
        y: py - 4,
        text: `OVERTAKE +${bonus}`,
        color: "#00FFAA",
        alpha: 1,
        vy: -1.8,
        life: 1.1,
      });
      audio.playOvertake();
      return { ...e, wasOvertaken: true };
    }
    return e;
  });

  if (s.player.isMagnetActive) {
    s.coins = s.coins.map(c => {
      if (c.collected) return c;
      const dx = pcx - c.x;
      const dy = pcy - c.y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < effectiveMagnetRadius) {
        const force = (1 - dist / effectiveMagnetRadius) * 6;
        return { ...c, x: c.x + (dx / dist) * force, y: c.y + (dy / dist) * force };
      }
      return c;
    });
  }

  s.coins = s.coins
    .map(c => ({ ...c, y: c.y + effectiveSpeed * 1.5, glowPhase: c.glowPhase + 0.08 }))
    .filter(c => c.y < GAME_HEIGHT + 50 && !c.collected);

  s.powerUps = s.powerUps
    .map(p => ({ ...p, y: p.y + effectiveSpeed * 1.5, glowPhase: p.glowPhase + 0.06 }))
    .filter(p => p.y < GAME_HEIGHT + 50 && !p.collected);

  s.obstacles = s.obstacles.map(obstacle => {
    let x = obstacle.x;
    if (obstacle.moving) {
      x += obstacle.direction * 0.5;
      const minX = ROAD_X + obstacle.lane * LANE_WIDTH + 5;
      const maxX = ROAD_X + (obstacle.lane + 1) * LANE_WIDTH - obstacle.width - 5;
      if (x <= minX || x >= maxX) return { ...obstacle, x: Math.max(minX, Math.min(maxX, x)), y: obstacle.y + effectiveSpeed * 1.5, direction: -obstacle.direction };
    }
    return { ...obstacle, x, y: obstacle.y + effectiveSpeed * 1.5 };
  }).filter(obstacle => obstacle.y < GAME_HEIGHT + 60);

  let coinsCollected = 0;
  let magnetCoinsDelta = 0;

  s.coins = s.coins.map(c => {
    if (c.collected) return c;
    if (rectsOverlap(px + 4, py + 4, pw - 8, ph - 8, c.x - c.radius, c.y - c.radius, c.radius * 2, c.radius * 2)) {
      coinsCollected++;
      if (s.player.isMagnetActive) magnetCoinsDelta++;
      audio.playCoin();
      newParticles.push(...createParticles(c.x, c.y, 8, ["#FFD700", "#FFC107", "#FFEC6E"], 3));
      const coinScore = COIN_SCORE * s.comboMultiplier;
      const scoreLabel = s.comboMultiplier > 1 ? `+${coinScore} ×${s.comboMultiplier}` : `+${COIN_SCORE}`;
      newFloatTexts.push({ id: uid(), x: c.x, y: c.y, text: scoreLabel, color: s.comboMultiplier > 1 ? "#FF6600" : "#FFD700", alpha: 1, vy: -2, life: 1 });
      return { ...c, collected: true };
    }
    return c;
  });

  if (coinsCollected > 0) {
    s.stats = { ...s.stats, coins: s.stats.coins + coinsCollected, score: s.stats.score + coinsCollected * COIN_SCORE * s.comboMultiplier };
    s.magnetCoinsThisRun += magnetCoinsDelta;
  }

  s.powerUps = s.powerUps.map(p => {
    if (p.collected) return p;
    if (rectsOverlap(px + 4, py + 4, pw - 8, ph - 8, p.x - 22, p.y - 22, 44, 44)) {
      audio.playPowerup();
      newParticles.push(...createParticles(p.x, p.y, 12, ["#00FFFF", "#FF00FF", "#FFFFFF"], 4));
      if (p.type === "shield") {
        s.player = { ...s.player, isShielded: true, shieldEndTime: now + SHIELD_DURATION };
        s.stats = { ...s.stats, shieldUses: s.stats.shieldUses + 1 };
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "SHIELD!", color: "#00FFFF", alpha: 1, vy: -2, life: 1.2 });
      } else if (p.type === "slowmo") {
        s.player = { ...s.player, isSlowMo: true, slowMoEndTime: now + SLOWMO_DURATION };
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "SLOW-MO!", color: "#FF00FF", alpha: 1, vy: -2, life: 1.2 });
      } else if (p.type === "nitro") {
        s.player = {
          ...s.player,
          isNitroActive: true,
          nitroEndTime: now + NITRO_DURATION + nitroDurationBonus,
          nitroCooldownEnd: now + NITRO_DURATION + nitroDurationBonus + NITRO_COOLDOWN,
        };
        s.stats = { ...s.stats, nitroUses: s.stats.nitroUses + 1 };
        audio.playNitro();
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "NITRO!", color: "#FF6600", alpha: 1, vy: -2, life: 1.2 });
      } else if (p.type === "magnet") {
        s.player = { ...s.player, isMagnetActive: true, magnetEndTime: now + MAGNET_DURATION };
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "MAGNET!", color: "#CC88FF", alpha: 1, vy: -2, life: 1.2 });
      }
      return { ...p, collected: true };
    }
    return p;
  });

  let crashed = false;
  s.enemies = s.enemies.map(e => {
    if (rectsOverlap(px + 8, py + 8, pw - 16, ph - 16, e.x + 6, e.y + 6, e.width - 12, e.height - 12, 2)) {
      if (!s.player.isShielded) {
        crashed = true;
      } else {
        newParticles.push(...createParticles(px + pw / 2, py + ph / 2, 20, ["#00FFFF", "#0088FF"], 5));
        s.player = { ...s.player, isShielded: false };
        newFloatTexts.push({ id: uid(), x: px + pw / 2, y: py, text: "BLOCKED!", color: "#00FFFF", alpha: 1, vy: -2.5, life: 1.2 });
      }
    }

    if (!e.wasNearMissed) {
      const distX = Math.abs(pcx - (e.x + e.width / 2));
      const distY = Math.abs(pcy - (e.y + e.height / 2));
      const combW = (pw + e.width) / 2 + NEAR_MISS_DISTANCE;
      const combH = (ph + e.height) / 2 + NEAR_MISS_DISTANCE;
      if (distX < combW && distY < combH) {
        const innerW = (pw + e.width) / 2 + 4;
        const innerH = (ph + e.height) / 2 + 4;
        if (!(distX < innerW && distY < innerH)) {
          audio.playNearMiss();
          const newCombo = Math.min(s.comboCount + 1, 4);
          const newMult = newCombo + 1;
          const comboChanged = newMult !== s.comboMultiplier;
          s.comboCount = newCombo;
          s.comboMultiplier = newMult;
          s.comboTimer = 3500;
           s.stats = { ...s.stats, maxCombo: Math.max(s.stats.maxCombo, newMult) };
           if (comboChanged) audio.playCombo(newMult);
          const nearMissScore = NEAR_MISS_BONUS * newMult;
          s.stats = { ...s.stats, nearMisses: s.stats.nearMisses + 1, score: s.stats.score + nearMissScore };
          if (comboChanged) {
            newFloatTexts.push({ id: uid(), x: pcx, y: py - 28, text: `×${newMult} COMBO!`, color: "#FF6600", alpha: 1, vy: -2, life: 1.6 });
          }
          newFloatTexts.push({ id: uid(), x: pcx, y: py - 10, text: `NEAR MISS! +${nearMissScore}`, color: "#FF4500", alpha: 1, vy: -1.5, life: 1.4 });
          return { ...e, wasNearMissed: true };
        }
      }
    }
    return e;
  });

  s.obstacles = s.obstacles.filter(obstacle => {
    if (!rectsOverlap(px + 6, py + 6, pw - 12, ph - 12, obstacle.x, obstacle.y, obstacle.width, obstacle.height, 3)) {
      return true;
    }
    if (s.player.isShielded) {
      s.player = { ...s.player, isShielded: false };
      newParticles.push(...createParticles(obstacle.x + obstacle.width / 2, obstacle.y + obstacle.height / 2, 14, ["#00FFFF", "#FFFFFF"], 4));
      newFloatTexts.push({ id: uid(), x: obstacle.x + obstacle.width / 2, y: obstacle.y, text: "BLOCKED!", color: "#00FFFF", alpha: 1, vy: -2, life: 1.1 });
      return false;
    }
    crashed = true;
    return true;
  });

  if (crashed) {
    audio.playCrash();
    newParticles.push(...createParticles(px + pw / 2, py + ph / 2, 40, ["#FF4500", "#FF6600", "#FF0000", "#FFFF00", "#FFA500"], 8));
    newParticles.push(...createParticles(px + pw / 2, py + ph / 2, 15, ["#888888", "#AAAAAA", "#666666"], 4));
    s.screenShake = 20;
    s.screenShakeTimer = 600;
    s.comboCount = 0;
    s.comboMultiplier = 1;
    s.comboTimer = 0;
    s.gameOverReason = "crash";
    s.isGameOver = true;
  }

  if (!s.isGameOver && s.stats.mode === "time_trial" && elapsedSeconds >= 90) {
    s.gameOverReason = "time";
    s.isGameOver = true;
    audio.playFinish();
  }

  if (!s.isGameOver && s.stats.mode === "rival" && elapsedSeconds >= 75) {
    s.gameOverReason = "finish";
    s.isGameOver = true;
    audio.playFinish();
  }

  if (s.player.isNitroActive && s.frameCount % 2 === 0) {
    newParticles.push(...createParticles(
      px + pw / 2, py + ph,
      5, ["#FF6600", "#FF4400", "#FFAA00", "#FF2200"], 2.5
    ));
  }

  if (s.player.smokeTimer > 80 && !s.player.isNitroActive) {
    s.player = { ...s.player, smokeTimer: 0 };
    newParticles.push({
      x: px + pw / 2 - 6 + Math.random() * 12,
      y: py + ph + 4,
      vx: (Math.random() - 0.5) * 0.8,
      vy: effectiveSpeed * 0.15 + 0.5,
      alpha: 0.25,
      size: 6 + Math.random() * 6,
      color: "#888888",
      life: 0.5,
      maxLife: 0.5,
    });
  }

  if (s.player.isShielded && s.frameCount % 3 === 0) {
    const angle = (s.frameCount * 0.18) % (Math.PI * 2);
    newParticles.push({
      x: pcx + Math.cos(angle) * (pw / 2 + 10),
      y: pcy + Math.sin(angle) * (ph / 2 + 10),
      vx: 0, vy: 0, alpha: 0.8, size: 6, color: "#00FFFF", life: 0.5, maxLife: 0.5,
    });
  }

  if (s.player.isMagnetActive && s.frameCount % 4 === 0) {
    const angle = Math.random() * Math.PI * 2;
    const r = 20 + Math.random() * 30;
    newParticles.push({
      x: pcx + Math.cos(angle) * r,
      y: pcy + Math.sin(angle) * r,
      vx: (pcx - (pcx + Math.cos(angle) * r)) * 0.15,
      vy: (pcy - (pcy + Math.sin(angle) * r)) * 0.15,
      alpha: 0.7,
      size: 4,
      color: "#CC88FF",
      life: 0.4,
      maxLife: 0.4,
    });
  }

  s.particles = [
    ...s.particles.map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.08,
      alpha: p.alpha - (1 / (p.maxLife * 60)),
      life: p.life - (1 / (p.maxLife * 60)),
    })).filter(p => p.alpha > 0 && p.life > 0),
    ...newParticles,
  ].slice(-250);

  s.floatingTexts = [
    ...s.floatingTexts.map(t => ({
      ...t,
      y: t.y + t.vy,
      alpha: t.alpha - (1 / (t.life * 60)),
    })).filter(t => t.alpha > 0),
    ...newFloatTexts,
  ];

  if (s.screenShakeTimer > 0) {
    s.screenShakeTimer -= dt;
    s.screenShake = Math.max(0, s.screenShake * 0.88);
  }

  return s;
}

export function movePlayerLeft(state: EngineState): EngineState {
  if (state.player.lane <= 0) return state;
  const newLane = state.player.lane - 1;
  return {
    ...state,
    player: { ...state.player, lane: newLane, targetX: laneX(newLane) },
  };
}

export function movePlayerRight(state: EngineState): EngineState {
  if (state.player.lane >= LANE_COUNT - 1) return state;
  const newLane = state.player.lane + 1;
  return {
    ...state,
    player: { ...state.player, lane: newLane, targetX: laneX(newLane) },
  };
}

export function activateNitro(state: EngineState, upgrades: UpgradeLevels): EngineState {
  const now = Date.now();
  if (state.player.isNitroActive || now < state.player.nitroCooldownEnd) return state;
  const bonus = UPGRADES.nitro.bonuses[upgrades.nitro - 1] ?? 0;
  audio.playNitro();
  return {
    ...state,
    player: {
      ...state.player,
      isNitroActive: true,
      nitroEndTime: now + NITRO_DURATION + bonus,
      nitroCooldownEnd: now + NITRO_DURATION + bonus + NITRO_COOLDOWN,
    },
    stats: { ...state.stats, nitroUses: state.stats.nitroUses + 1 },
  };
}

export { ROAD_X, ROAD_WIDTH };
