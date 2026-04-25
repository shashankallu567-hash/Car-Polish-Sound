const KEY_HIGH_SCORE = "rcg_high_score";
const KEY_TOTAL_COINS = "rcg_total_coins";
const KEY_SELECTED_SKIN = "rcg_selected_skin";
const KEY_UNLOCKED_SKINS = "rcg_unlocked_skins";
const KEY_ACHIEVEMENTS = "rcg_achievements";
const KEY_STATS = "rcg_stats";
const KEY_LAST_DAILY = "rcg_last_daily";
const KEY_LEADERBOARD = "rcg_leaderboard";

export interface GameStats {
  totalRuns: number;
  totalNitroUses: number;
  totalNearMisses: number;
  totalCoinsCollected: number;
}

export interface LeaderboardEntry {
  score: number;
  coins: number;
  date: string;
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
    }),
  updateStats: (patch: Partial<GameStats>) => {
    const s = storage.getStats();
    safeSet(KEY_STATS, { ...s, ...patch });
  },

  getLastDailyReward: () => safeGet<string | null>(KEY_LAST_DAILY, null),
  setLastDailyReward: (date: string) => safeSet(KEY_LAST_DAILY, date),

  getLeaderboard: () => safeGet<LeaderboardEntry[]>(KEY_LEADERBOARD, []),
  addLeaderboardEntry: (entry: LeaderboardEntry) => {
    const lb = storage.getLeaderboard();
    const updated = [...lb, entry].sort((a, b) => b.score - a.score).slice(0, 10);
    safeSet(KEY_LEADERBOARD, updated);
  },
};
