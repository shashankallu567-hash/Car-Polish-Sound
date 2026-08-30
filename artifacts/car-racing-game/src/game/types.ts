export type GameState = "splash" | "home" | "playing" | "paused" | "gameover" | "shop" | "leaderboard" | "settings" | "profile";
export type GameMode = "endless" | "time_trial" | "survival" | "daily" | "rival";

export interface Vector2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  alpha: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
}

export type TrafficBehavior = "normal" | "slow" | "aggressive" | "zigzag" | "lanechange";

export interface PlayerCar {
  x: number;
  y: number;
  width: number;
  height: number;
  targetX: number;
  lane: number;
  speed: number;
  isNitroActive: boolean;
  nitroEndTime: number;
  nitroCooldownEnd: number;
  isShielded: boolean;
  shieldEndTime: number;
  isSlowMo: boolean;
  slowMoEndTime: number;
  isMagnetActive: boolean;
  magnetEndTime: number;
  skinIndex: number;
  driftOffset: number;
  isDrifting: boolean;
  smokeTimer: number;
}

export interface EnemyCar {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  lane: number;
  targetLane: number;
  carSrcIndex: number;
  wasNearMissed: boolean;
  wasOvertaken: boolean;
  behavior: TrafficBehavior;
  behaviorTimer: number;
  zigzagDir: number;
}

export interface Coin {
  id: number;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
  glowPhase: number;
}

export interface PowerUp {
  id: number;
  x: number;
  y: number;
  type: "shield" | "slowmo" | "nitro" | "magnet";
  collected: boolean;
  glowPhase: number;
}

export interface Obstacle {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  lane: number;
  speed: number;
  moving: boolean;
  direction: number;
}

export interface RainDrop {
  x: number;
  y: number;
  speed: number;
  length: number;
  alpha: number;
}

export interface RoadStripe {
  x: number;
  y: number;
  height: number;
}

export interface GameStats {
  score: number;
  coins: number;
  nearMisses: number;
  nitroUses: number;
  shieldUses: number;
  startTime: number;
  distance: number;
  maxSpeed: number;
  maxCombo: number;
  overtakes: number;
  driftTime: number;
  mode: GameMode;
}

export interface FloatingText {
  id: number;
  x: number;
  y: number;
  text: string;
  color: string;
  alpha: number;
  vy: number;
  life: number;
}

export interface UpgradeLevels {
  speed: number;
  handling: number;
  nitro: number;
  magnet: number;
}

export type WeatherMode = "clear" | "rain" | "night";
