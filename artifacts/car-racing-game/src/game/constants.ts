export const GAME_WIDTH = 420;
export const GAME_HEIGHT = 700;

export const ROAD_X = 40;
export const ROAD_WIDTH = 340;
export const LANE_COUNT = 4;
export const LANE_WIDTH = ROAD_WIDTH / LANE_COUNT;

export const PLAYER_WIDTH = 48;
export const PLAYER_HEIGHT = 80;

export const ENEMY_WIDTH = 44;
export const ENEMY_HEIGHT = 78;

export const COIN_RADIUS = 12;

export const INITIAL_SPEED = 4;
export const MAX_SPEED = 20;
export const SPEED_INCREMENT = 0.0005;

export const COIN_SCORE = 10;
export const SURVIVAL_SCORE_RATE = 1;

export const NEAR_MISS_DISTANCE = 20;
export const NEAR_MISS_BONUS = 5;

export const NITRO_DURATION = 3000;
export const NITRO_SPEED_MULTIPLIER = 1.8;
export const NITRO_COOLDOWN = 8000;

export const SHIELD_DURATION = 5000;
export const SLOWMO_DURATION = 4000;
export const SLOWMO_FACTOR = 0.4;

export const PARTICLE_COUNT = 20;

export const CAR_SKINS = [
  { id: 0, name: "Crimson", src: "/assets/car-player.png", cost: 0 },
  { id: 1, name: "Inferno", src: "/assets/car-skin-2.png", cost: 200 },
  { id: 2, name: "Phantom", src: "/assets/car-skin-3.png", cost: 500 },
];

export const ENEMY_CAR_SRCS = [
  "/assets/car-enemy-1.png",
  "/assets/car-enemy-2.png",
  "/assets/car-enemy-3.png",
  "/assets/car-enemy-4.png",
];

export const ACHIEVEMENTS = [
  { id: "first_run", name: "First Ride", desc: "Complete your first run", icon: "🏁" },
  { id: "score_500", name: "Speeder", desc: "Reach 500 score", icon: "⚡" },
  { id: "score_2000", name: "Roadrunner", desc: "Reach 2000 score", icon: "🏆" },
  { id: "coins_50", name: "Coin Collector", desc: "Collect 50 coins total", icon: "🪙" },
  { id: "near_miss_10", name: "Daredevil", desc: "10 near-miss bonuses", icon: "😈" },
  { id: "nitro_5", name: "Nitro Junkie", desc: "Use nitro 5 times", icon: "🔥" },
  { id: "shield_used", name: "Guardian", desc: "Use a shield powerup", icon: "🛡️" },
];
