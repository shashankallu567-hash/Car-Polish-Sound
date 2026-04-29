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

export interface DailyChallenge {
  id: string;
  icon: string;
  title: string;
  desc: string;
  type: "coins" | "nearmisses" | "survive" | "nitro" | "combo" | "score";
  target: number;
  reward: number;
}

export const DAILY_CHALLENGES: DailyChallenge[] = [
  { id: "dc_coins_10",   icon: "🪙", title: "Warm-Up",       desc: "Collect 10 coins in one run",       type: "coins",      target: 10,   reward: 60  },
  { id: "dc_nm_3",       icon: "😈", title: "Daredevil",     desc: "Get 3 near-misses in one run",      type: "nearmisses", target: 3,    reward: 80  },
  { id: "dc_survive_30", icon: "⏱",  title: "Quick Dash",    desc: "Survive for 30 seconds",            type: "survive",    target: 30,   reward: 70  },
  { id: "dc_nitro_3",    icon: "🚀", title: "Nitro Fever",   desc: "Use nitro 3 times in one run",      type: "nitro",      target: 3,    reward: 90  },
  { id: "dc_combo3",     icon: "🔥", title: "Combo King",    desc: "Reach ×3 combo in one run",         type: "combo",      target: 3,    reward: 100 },
  { id: "dc_score_1000", icon: "⭐", title: "High Scorer",   desc: "Score 1,000 points",                type: "score",      target: 1000, reward: 150 },
  { id: "dc_coins_25",   icon: "💰", title: "Gold Harvest",  desc: "Collect 25 coins in one run",       type: "coins",      target: 25,   reward: 160 },
  { id: "dc_nm_5",       icon: "💥", title: "Edge Walker",   desc: "Get 5 near-misses in one run",      type: "nearmisses", target: 5,    reward: 130 },
  { id: "dc_survive_60", icon: "🎯", title: "Survivor",      desc: "Survive for 60 seconds",            type: "survive",    target: 60,   reward: 180 },
  { id: "dc_nitro_5",    icon: "⚡", title: "Rocket Rider",  desc: "Use nitro 5 times in one run",      type: "nitro",      target: 5,    reward: 175 },
  { id: "dc_combo5",     icon: "👑", title: "Combo Master",  desc: "Reach ×5 combo in one run",         type: "combo",      target: 5,    reward: 250 },
  { id: "dc_score_3000", icon: "🏆", title: "Score Legend",  desc: "Score 3,000 points",                type: "score",      target: 3000, reward: 300 },
  { id: "dc_coins_15",   icon: "🌟", title: "Coin Rush",     desc: "Collect 15 coins in one run",       type: "coins",      target: 15,   reward: 100 },
  { id: "dc_survive_90", icon: "💎", title: "Iron Grip",     desc: "Survive for 90 seconds",            type: "survive",    target: 90,   reward: 220 },
];

export function getTodaysChallenge(): DailyChallenge {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  return DAILY_CHALLENGES[dayOfYear % DAILY_CHALLENGES.length];
}
