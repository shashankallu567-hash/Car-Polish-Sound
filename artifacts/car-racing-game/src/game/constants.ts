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
export const MAX_SPEED = 22;
export const SPEED_INCREMENT = 0.0005;

export const COIN_SCORE = 10;
export const SURVIVAL_SCORE_RATE = 1;

export const NEAR_MISS_DISTANCE = 22;
export const NEAR_MISS_BONUS = 5;

export const NITRO_DURATION = 3000;
export const NITRO_SPEED_MULTIPLIER = 1.8;
export const NITRO_COOLDOWN = 8000;

export const SHIELD_DURATION = 5000;
export const SLOWMO_DURATION = 4000;
export const SLOWMO_FACTOR = 0.4;
export const MAGNET_DURATION = 6000;
export const MAGNET_RADIUS = 120;

export const PARTICLE_COUNT = 20;

export const RAIN_DROP_COUNT = 80;

export const CAR_SKINS = [
  { id: 0, name: "Crimson",  src: "/assets/car-player.png",  cost: 0,    speedMult: 1.0, handlingMult: 1.0, filterHue: 0,   desc: "Starter ride" },
  { id: 1, name: "Inferno",  src: "/assets/car-skin-2.png",  cost: 200,  speedMult: 1.2, handlingMult: 1.1, filterHue: 0,   desc: "+20% speed" },
  { id: 2, name: "Phantom",  src: "/assets/car-skin-3.png",  cost: 500,  speedMult: 1.3, handlingMult: 1.2, filterHue: 0,   desc: "+30% speed, better grip" },
  { id: 3, name: "NeonX",    src: "/assets/car-player.png",  cost: 800,  speedMult: 1.5, handlingMult: 1.3, filterHue: 180, desc: "+50% speed, sharp turns" },
  { id: 4, name: "ShadowGT", src: "/assets/car-skin-2.png",  cost: 1200, speedMult: 1.7, handlingMult: 1.4, filterHue: 270, desc: "Top speed, max control" },
];

export const ENEMY_CAR_SRCS = [
  "/assets/car-enemy-1.png",
  "/assets/car-enemy-2.png",
  "/assets/car-enemy-3.png",
  "/assets/car-enemy-4.png",
];

export const UPGRADES = {
  speed: {
    name: "Engine",
    icon: "⚡",
    desc: "Increases top speed",
    costs: [100, 200, 400, 800],
    bonuses: [0.5, 1.0, 1.5, 2.0],
  },
  handling: {
    name: "Handling",
    icon: "🔧",
    desc: "Smoother lane transitions",
    costs: [80, 160, 320, 640],
    bonuses: [0.04, 0.08, 0.12, 0.16],
  },
  nitro: {
    name: "Turbo",
    icon: "🚀",
    desc: "Longer nitro duration",
    costs: [150, 300, 600, 1200],
    bonuses: [1000, 2000, 3000, 4000],
  },
  magnet: {
    name: "Magnet",
    icon: "🧲",
    desc: "Bigger coin pull range",
    costs: [120, 240, 480, 960],
    bonuses: [40, 80, 120, 180],
  },
};

export const MAX_UPGRADE_LEVEL = 4;

export const ACHIEVEMENTS = [
  { id: "first_run", name: "First Ride", desc: "Complete your first run", icon: "🏁" },
  { id: "score_500", name: "Speeder", desc: "Reach 500 score", icon: "⚡" },
  { id: "score_2000", name: "Roadrunner", desc: "Reach 2000 score", icon: "🏆" },
  { id: "score_5000", name: "Legend", desc: "Reach 5000 score", icon: "👑" },
  { id: "coins_50", name: "Coin Collector", desc: "Collect 50 coins total", icon: "🪙" },
  { id: "near_miss_10", name: "Daredevil", desc: "10 near-miss bonuses", icon: "😈" },
  { id: "nitro_5", name: "Nitro Junkie", desc: "Use nitro 5 times", icon: "🔥" },
  { id: "shield_used", name: "Guardian", desc: "Use a shield powerup", icon: "🛡️" },
  { id: "survive_60", name: "Survivor", desc: "Survive for 60 seconds", icon: "⏱" },
  { id: "magnet_used", name: "Magnetized", desc: "Collect 5 coins with magnet", icon: "🧲" },
];

export const WEATHER_MODES = ["clear", "rain", "night"] as const;
