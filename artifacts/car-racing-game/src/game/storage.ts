import type { UpgradeLevels, WeatherMode } from "./types";

const KEY_HIGH_SCORE = "rcg_high_score";
const KEY_TOTAL_COINS = "rcg_total_coins";
const KEY_SELECTED_SKIN = "rcg_selected_skin";
const KEY_UNLOCKED_SKINS = "rcg_unlocked_skins";
const KEY_ACHIEVEMENTS = "rcg_achievements";
const KEY_STATS = "rcg_stats";
const KEY_LAST_DAILY = "rcg_last_daily";
const KEY_LEADERBOARD = "rcg_leaderboard";
const KEY_UPGRADES = "rcg_upgrades";
const KEY_PROFILE = "rcg_profile";
const KEY_DAILY_CHALLENGE = "rcg_daily_challenge";
const KEY_WEATHER = "rcg_weather";

export interface GameStats {
  totalRuns: number;
  totalNitroUses: number;
  totalNearMisses: number;
  totalCoinsCollected: number;
  totalMagnetCoins: number;
}

export interface LeaderboardEntry {
  score: number;
  coins: number;
  date: string;
  playerName: string;
  flag: string;
  carId: number;
  isPlayer: boolean;
}

const AI_SEED: LeaderboardEntry[] = [
  { playerName:"ShadowRacer", flag:"🇮🇳", score:98765, coins:312, carId:4, isPlayer:false, date:"" },
  { playerName:"SpeedKing",   flag:"🇺🇸", score:87432, coins:281, carId:3, isPlayer:false, date:"" },
  { playerName:"NitroMaster", flag:"🇬🇧", score:76890, coins:255, carId:4, isPlayer:false, date:"" },
  { playerName:"RoadLegend",  flag:"🇧🇷", score:65321, coins:220, carId:2, isPlayer:false, date:"" },
  { playerName:"TurboKnight", flag:"🇩🇪", score:54987, coins:193, carId:3, isPlayer:false, date:"" },
  { playerName:"NeonDrift",   flag:"🇫🇷", score:48230, coins:170, carId:3, isPlayer:false, date:"" },
  { playerName:"AxleKing",    flag:"🇯🇵", score:42100, coins:155, carId:4, isPlayer:false, date:"" },
  { playerName:"RaceWolf",    flag:"🇨🇦", score:37800, coins:140, carId:2, isPlayer:false, date:"" },
  { playerName:"PhantomX",    flag:"🇰🇷", score:33500, coins:125, carId:2, isPlayer:false, date:"" },
  { playerName:"TurboAce",    flag:"🇦🇺", score:29900, coins:112, carId:1, isPlayer:false, date:"" },
  { playerName:"LaneGhost",   flag:"🇮🇳", score:26700, coins:100, carId:3, isPlayer:false, date:"" },
  { playerName:"DriftBoss",   flag:"🇷🇺", score:23400, coins:90,  carId:2, isPlayer:false, date:"" },
  { playerName:"UrbanRacer",  flag:"🇧🇷", score:20100, coins:82,  carId:1, isPlayer:false, date:"" },
  { playerName:"CrimsonV",    flag:"🇲🇽", score:17800, coins:74,  carId:1, isPlayer:false, date:"" },
  { playerName:"BladeSpeed",  flag:"🇺🇸", score:15600, coins:67,  carId:4, isPlayer:false, date:"" },
  { playerName:"RoadViper",   flag:"🇮🇩", score:13400, coins:60,  carId:2, isPlayer:false, date:"" },
  { playerName:"FastDuke",    flag:"🇩🇪", score:11300, coins:52,  carId:1, isPlayer:false, date:"" },
  { playerName:"ZeroShift",   flag:"🇬🇧", score: 9700, coins:45,  carId:3, isPlayer:false, date:"" },
  { playerName:"FastDriver",  flag:"🇯🇵", score: 8765, coins:38,  carId:2, isPlayer:false, date:"" },
  { playerName:"NightRider",  flag:"🇨🇦", score: 6432, coins:29,  carId:1, isPlayer:false, date:"" },
  { playerName:"AceRacer",    flag:"🇦🇺", score: 5321, coins:22,  carId:0, isPlayer:false, date:"" },
];

export interface PlayerProfile {
  username: string;
  avatar: number;
}

function safeGet<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v !== null ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

function safeSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

const defaultUpgrades: UpgradeLevels = { speed: 0, handling: 0, nitro: 0, magnet: 0 };

export const storage = {
  getHighScore: () => safeGet<number>(KEY_HIGH_SCORE, 0),
  setHighScore: (v: number) => safeSet(KEY_HIGH_SCORE, v),

  getTotalCoins: () => safeGet<number>(KEY_TOTAL_COINS, 0),
  addCoins: (n: number) => safeSet(KEY_TOTAL_COINS, storage.getTotalCoins() + n),
  spendCoins: (n: number): boolean => {
    const c = storage.getTotalCoins();
    if (c < n) return false;
    safeSet(KEY_TOTAL_COINS, c - n);
    return true;
  },

  getSelectedSkin: () => safeGet<number>(KEY_SELECTED_SKIN, 0),
  setSelectedSkin: (id: number) => safeSet(KEY_SELECTED_SKIN, id),

  getUnlockedSkins: () => safeGet<number[]>(KEY_UNLOCKED_SKINS, [0]),
  unlockSkin: (id: number) => {
    const skins = storage.getUnlockedSkins();
    if (!skins.includes(id)) safeSet(KEY_UNLOCKED_SKINS, [...skins, id]);
  },

  getAchievements: () => safeGet<string[]>(KEY_ACHIEVEMENTS, []),
  unlockAchievement: (id: string) => {
    const ach = storage.getAchievements();
    if (!ach.includes(id)) safeSet(KEY_ACHIEVEMENTS, [...ach, id]);
    return !ach.includes(id);
  },

  getStats: (): GameStats =>
    safeGet<GameStats>(KEY_STATS, {
      totalRuns: 0,
      totalNitroUses: 0,
      totalNearMisses: 0,
      totalCoinsCollected: 0,
      totalMagnetCoins: 0,
    }),
  updateStats: (patch: Partial<GameStats>) => {
    const s = storage.getStats();
    safeSet(KEY_STATS, { ...s, ...patch });
  },

  getLastDailyReward: () => safeGet<string | null>(KEY_LAST_DAILY, null),
  setLastDailyReward: (date: string) => safeSet(KEY_LAST_DAILY, date),

  getLeaderboard: (): LeaderboardEntry[] => {
    const stored = safeGet<LeaderboardEntry[]>(KEY_LEADERBOARD, []);
    const isLegacy = stored.length > 0 && !("playerName" in stored[0]);
    if (stored.length === 0 || isLegacy) {
      safeSet(KEY_LEADERBOARD, AI_SEED);
      return AI_SEED;
    }
    return stored;
  },
  addLeaderboardEntry: (entry: LeaderboardEntry) => {
    const lb = storage.getLeaderboard();
    const existing = lb.filter(e => e.isPlayer);
    const ai = lb.filter(e => !e.isPlayer);
    const playerEntries = [...existing, entry]
      .sort((a, b) => b.score - a.score)
      .slice(0, 3);
    const updated = [...ai, ...playerEntries].sort((a, b) => b.score - a.score).slice(0, 100);
    safeSet(KEY_LEADERBOARD, updated);
  },

  getUpgrades: (): UpgradeLevels => safeGet<UpgradeLevels>(KEY_UPGRADES, defaultUpgrades),
  setUpgrades: (u: UpgradeLevels) => safeSet(KEY_UPGRADES, u),

  getDailyChallengeState: (): { date: string; completed: boolean } =>
    safeGet(KEY_DAILY_CHALLENGE, { date: "", completed: false }),
  setDailyChallengeState: (state: { date: string; completed: boolean }) =>
    safeSet(KEY_DAILY_CHALLENGE, state),

  getProfile: (): PlayerProfile => safeGet<PlayerProfile>(KEY_PROFILE, { username: "", avatar: 0 }),
  setProfile: (p: PlayerProfile) => safeSet(KEY_PROFILE, p),

  getWeather: (): WeatherMode => safeGet<WeatherMode>(KEY_WEATHER, "clear"),
  setWeather: (w: WeatherMode) => safeSet(KEY_WEATHER, w),
};
