import {
  GAME_WIDTH, GAME_HEIGHT, ROAD_X, ROAD_WIDTH, LANE_COUNT, LANE_WIDTH,
  PLAYER_WIDTH, PLAYER_HEIGHT, ENEMY_WIDTH, ENEMY_HEIGHT, COIN_RADIUS,
  INITIAL_SPEED, MAX_SPEED, SPEED_INCREMENT,
  COIN_SCORE, SURVIVAL_SCORE_RATE, NEAR_MISS_DISTANCE, NEAR_MISS_BONUS,
  NITRO_DURATION, NITRO_SPEED_MULTIPLIER, NITRO_COOLDOWN,
  SHIELD_DURATION, SLOWMO_DURATION, SLOWMO_FACTOR,
  ENEMY_CAR_SRCS
} from "./constants";
import type {
  PlayerCar, EnemyCar, Coin, PowerUp, Particle, RoadStripe,
  GameStats, FloatingText
} from "./types";
import { audio } from "./audio";

let _idCounter = 0;
const uid = () => ++_idCounter;

function laneX(lane: number): number {
  return ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2 - PLAYER_WIDTH / 2;
}

function enemyLaneX(lane: number): number {
  return ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2 - ENEMY_WIDTH / 2;
}

function rectsOverlap(ax: number, ay: number, aw: number, ah: number,
                      bx: number, by: number, bw: number, bh: number,
                      margin = 0): boolean {
  return ax < bx + bw - margin &&
         ax + aw > bx + margin &&
         ay < by + bh - margin &&
         ay + ah > by + margin;
}

function createParticles(x: number, y: number, count: number, colors: string[], spread = 4): Particle[] {
  const particles: Particle[] = [];
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 1 + Math.random() * spread;
    particles.push({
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
  return particles;
}

export interface EngineState {
  player: PlayerCar;
  enemies: EnemyCar[];
  coins: Coin[];
  powerUps: PowerUp[];
  particles: Particle[];
  roadStripes: RoadStripe[];
  floatingTexts: FloatingText[];
  stats: GameStats;
  gameSpeed: number;
  isGameOver: boolean;
  roadOffset: number;
  bgOffset: number;
  frameCount: number;
  enemySpawnTimer: number;
  coinSpawnTimer: number;
  powerUpSpawnTimer: number;
  screenShake: number;
  screenShakeTimer: number;
}

export function createInitialState(skinIndex: number): EngineState {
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
      skinIndex,
    },
    enemies: [],
    coins: [],
    powerUps: [],
    particles: [],
    roadStripes,
    floatingTexts: [],
    stats: {
      score: 0,
      coins: 0,
      nearMisses: 0,
      nitroUses: 0,
      startTime: Date.now(),
    },
    gameSpeed: INITIAL_SPEED,
    isGameOver: false,
    roadOffset: 0,
    bgOffset: 0,
    frameCount: 0,
    enemySpawnTimer: 0,
    coinSpawnTimer: 0,
    powerUpSpawnTimer: 0,
    screenShake: 0,
    screenShakeTimer: 0,
  };
}

export function tickEngine(state: EngineState, dt: number): EngineState {
  if (state.isGameOver) return state;

  const now = Date.now();
  const s = { ...state };
  s.frameCount++;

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

  const speedMultiplier = s.player.isNitroActive ? NITRO_SPEED_MULTIPLIER : 1;
  s.gameSpeed = Math.min(MAX_SPEED, s.gameSpeed + SPEED_INCREMENT);
  const effectiveSpeed = s.gameSpeed * speedMultiplier * slowFactor;

  s.stats = {
    ...s.stats,
    score: s.stats.score + SURVIVAL_SCORE_RATE * effectiveSpeed * 0.02,
  };

  s.roadOffset = (s.roadOffset + effectiveSpeed * 2) % 80;
  s.bgOffset = (s.bgOffset + effectiveSpeed * 0.3) % GAME_HEIGHT;

  s.roadStripes = s.roadStripes.map(stripe => ({
    ...stripe,
    y: (stripe.y + effectiveSpeed * 2 + GAME_HEIGHT + 40) % (GAME_HEIGHT + 40) - 40,
  }));

  s.player = {
    ...s.player,
    x: s.player.x + (s.player.targetX - s.player.x) * 0.18,
  };

  s.enemySpawnTimer -= dt;
  const spawnInterval = Math.max(600, 1800 - s.gameSpeed * 60);
  if (s.enemySpawnTimer <= 0) {
    s.enemySpawnTimer = spawnInterval * (0.8 + Math.random() * 0.4);
    const occupiedLanes = new Set(s.enemies.filter(e => e.y < 200).map(e => e.lane));
    const availableLanes = Array.from({ length: LANE_COUNT }, (_, i) => i).filter(l => !occupiedLanes.has(l));
    if (availableLanes.length > 0) {
      const lane = availableLanes[Math.floor(Math.random() * availableLanes.length)];
      s.enemies = [...s.enemies, {
        id: uid(),
        x: enemyLaneX(lane),
        y: -ENEMY_HEIGHT - 20,
        width: ENEMY_WIDTH,
        height: ENEMY_HEIGHT,
        speed: s.gameSpeed * 0.7 + Math.random() * s.gameSpeed * 0.5,
        lane,
        carSrcIndex: Math.floor(Math.random() * ENEMY_CAR_SRCS.length),
        wasNearMissed: false,
      }];
    }
  }

  s.coinSpawnTimer -= dt;
  if (s.coinSpawnTimer <= 0) {
    s.coinSpawnTimer = 1200 + Math.random() * 800;
    const lane = Math.floor(Math.random() * LANE_COUNT);
    const cx = ROAD_X + lane * LANE_WIDTH + LANE_WIDTH / 2;
    s.coins = [...s.coins, {
      id: uid(),
      x: cx,
      y: -COIN_RADIUS - 10,
      radius: COIN_RADIUS,
      collected: false,
      glowPhase: Math.random() * Math.PI * 2,
    }];
  }

  s.powerUpSpawnTimer -= dt;
  if (s.powerUpSpawnTimer <= 0) {
    s.powerUpSpawnTimer = 8000 + Math.random() * 6000;
    const types: PowerUp["type"][] = ["shield", "slowmo", "nitro"];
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

  s.enemies = s.enemies
    .map(e => ({ ...e, y: e.y + e.speed * slowFactor }))
    .filter(e => e.y < GAME_HEIGHT + 100);

  s.coins = s.coins
    .map(c => ({ ...c, y: c.y + effectiveSpeed * 1.5, glowPhase: c.glowPhase + 0.08 }))
    .filter(c => c.y < GAME_HEIGHT + 50 && !c.collected);

  s.powerUps = s.powerUps
    .map(p => ({ ...p, y: p.y + effectiveSpeed * 1.5, glowPhase: p.glowPhase + 0.06 }))
    .filter(p => p.y < GAME_HEIGHT + 50 && !p.collected);

  const px = s.player.x, py = s.player.y;
  const pw = s.player.width, ph = s.player.height;

  const newParticles: Particle[] = [];
  const newFloatTexts: FloatingText[] = [];
  let coinsCollected = 0;

  s.coins = s.coins.map(c => {
    if (c.collected) return c;
    if (rectsOverlap(px + 6, py + 6, pw - 12, ph - 12, c.x - c.radius, c.y - c.radius, c.radius * 2, c.radius * 2)) {
      coinsCollected++;
      audio.playCoin();
      newParticles.push(...createParticles(c.x, c.y, 8, ["#FFD700", "#FFC107", "#FFEC6E"], 3));
      newFloatTexts.push({ id: uid(), x: c.x, y: c.y, text: `+${COIN_SCORE}`, color: "#FFD700", alpha: 1, vy: -2, life: 1 });
      return { ...c, collected: true };
    }
    return c;
  });

  if (coinsCollected > 0) {
    s.stats = { ...s.stats, coins: s.stats.coins + coinsCollected, score: s.stats.score + coinsCollected * COIN_SCORE };
  }

  s.powerUps = s.powerUps.map(p => {
    if (p.collected) return p;
    if (rectsOverlap(px + 4, py + 4, pw - 8, ph - 8, p.x - 20, p.y - 20, 40, 40)) {
      audio.playPowerup();
      newParticles.push(...createParticles(p.x, p.y, 12, ["#00FFFF", "#FF00FF", "#FFFFFF"], 4));
      if (p.type === "shield") {
        s.player = { ...s.player, isShielded: true, shieldEndTime: now + SHIELD_DURATION };
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "SHIELD!", color: "#00FFFF", alpha: 1, vy: -2, life: 1.2 });
      } else if (p.type === "slowmo") {
        s.player = { ...s.player, isSlowMo: true, slowMoEndTime: now + SLOWMO_DURATION };
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "SLOW-MO!", color: "#FF00FF", alpha: 1, vy: -2, life: 1.2 });
      } else if (p.type === "nitro") {
        s.player = {
          ...s.player,
          isNitroActive: true,
          nitroEndTime: now + NITRO_DURATION,
          nitroCooldownEnd: now + NITRO_DURATION + NITRO_COOLDOWN,
        };
        s.stats = { ...s.stats, nitroUses: s.stats.nitroUses + 1 };
        audio.playNitro();
        newFloatTexts.push({ id: uid(), x: p.x, y: p.y, text: "NITRO!", color: "#FF6600", alpha: 1, vy: -2, life: 1.2 });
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
      const distX = Math.abs(px + pw / 2 - (e.x + e.width / 2));
      const distY = Math.abs(py + ph / 2 - (e.y + e.height / 2));
      const combinedHalfW = (pw + e.width) / 2 + NEAR_MISS_DISTANCE;
      const combinedHalfH = (ph + e.height) / 2 + NEAR_MISS_DISTANCE;
      if (distX < combinedHalfW && distY < combinedHalfH) {
        const innerW = (pw + e.width) / 2 + 4;
        const innerH = (ph + e.height) / 2 + 4;
        if (!(distX < innerW && distY < innerH)) {
          audio.playNearMiss();
          s.stats = { ...s.stats, nearMisses: s.stats.nearMisses + 1, score: s.stats.score + NEAR_MISS_BONUS };
          newFloatTexts.push({ id: uid(), x: px + pw / 2, y: py - 10, text: `NEAR MISS! +${NEAR_MISS_BONUS}`, color: "#FF4500", alpha: 1, vy: -1.5, life: 1.4 });
          return { ...e, wasNearMissed: true };
        }
      }
    }
    return e;
  });

  if (crashed) {
    audio.playCrash();
    newParticles.push(...createParticles(px + pw / 2, py + ph / 2, 30, ["#FF4500", "#FF6600", "#FF0000", "#FFFF00"], 7));
    s.screenShake = 18;
    s.screenShakeTimer = 500;
    s.isGameOver = true;
  }

  if (s.player.isNitroActive) {
    if (s.frameCount % 2 === 0) {
      newParticles.push(...createParticles(
        px + pw / 2, py + ph,
        4, ["#FF6600", "#FF4400", "#FFAA00"], 2
      ));
    }
  }

  if (s.player.isShielded && s.frameCount % 3 === 0) {
    const angle = (s.frameCount * 0.2) % (Math.PI * 2);
    newParticles.push({
      x: px + pw / 2 + Math.cos(angle) * (pw / 2 + 8),
      y: py + ph / 2 + Math.sin(angle) * (ph / 2 + 8),
      vx: 0, vy: 0, alpha: 0.8, size: 6, color: "#00FFFF", life: 0.5, maxLife: 0.5,
    });
  }

  s.particles = [
    ...s.particles.map(p => ({
      ...p,
      x: p.x + p.vx,
      y: p.y + p.vy,
      vy: p.vy + 0.1,
      alpha: p.alpha - (1 / (p.maxLife * 60)),
      life: p.life - (1 / (p.maxLife * 60)),
    })).filter(p => p.alpha > 0 && p.life > 0),
    ...newParticles,
  ];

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
    s.screenShake = Math.max(0, s.screenShake * 0.9);
  }

  return s;
}

export function movePlayerLeft(state: EngineState): EngineState {
  if (state.player.lane <= 0) return state;
  const newLane = state.player.lane - 1;
  return {
    ...state,
    player: {
      ...state.player,
      lane: newLane,
      targetX: laneX(newLane),
    },
  };
}

export function movePlayerRight(state: EngineState): EngineState {
  if (state.player.lane >= LANE_COUNT - 1) return state;
  const newLane = state.player.lane + 1;
  return {
    ...state,
    player: {
      ...state.player,
      lane: newLane,
      targetX: laneX(newLane),
    },
  };
}

export function activateNitro(state: EngineState): EngineState {
  const now = Date.now();
  if (state.player.isNitroActive || now < state.player.nitroCooldownEnd) return state;
  audio.playNitro();
  return {
    ...state,
    player: {
      ...state.player,
      isNitroActive: true,
      nitroEndTime: now + NITRO_DURATION,
      nitroCooldownEnd: now + NITRO_DURATION + NITRO_COOLDOWN,
    },
    stats: {
      ...state.stats,
      nitroUses: state.stats.nitroUses + 1,
    },
  };
}

export { ROAD_X, ROAD_WIDTH, laneX, enemyLaneX };
