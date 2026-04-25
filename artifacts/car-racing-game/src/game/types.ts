export type GameState = "splash" | "home" | "playing" | "paused" | "gameover" | "shop" | "leaderboard" | "settings";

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
  skinIndex: number;
}

export interface EnemyCar {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
  speed: number;
  lane: number;
  carSrcIndex: number;
  wasNearMissed: boolean;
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
  type: "shield" | "slowmo" | "nitro";
  collected: boolean;
  glowPhase: number;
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
  startTime: number;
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
