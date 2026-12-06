export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'VICTORY';

export type LevelTheme = 'emerald_valley' | 'twilight_canyon' | 'obsidian_temple';

export interface Vec2 {
  x: number;
  y: number;
}

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type PlatformKind = 'solid' | 'oneway' | 'moving' | 'bouncy';

export interface PlatformConfig {
  x: number;
  y: number;
  width: number;
  height: number;
  kind?: PlatformKind;
  moveRangeX?: number;
  moveRangeY?: number;
  moveSpeed?: number;
}

export type EnemyKind = 'slime' | 'beetle' | 'wisp' | 'warden';

export interface EnemyConfig {
  x: number;
  y: number;
  kind: EnemyKind;
  patrolMinX: number;
  patrolMaxX: number;
  speed?: number;
  amplitudeY?: number;
  maxHp?: number;
  isBoss?: boolean;
}

export type CollectibleKind = 'coin' | 'treasure';

export interface CoinConfig {
  x: number;
  y: number;
  kind?: CollectibleKind;
}

export type PowerUpKind = 'health_potion' | 'shield' | 'magnet';

export interface PowerUpConfig {
  x: number;
  y: number;
  kind: PowerUpKind;
}

export interface SpikeConfig {
  x: number;
  y: number;
  width: number;
  height?: number;
}

export interface CheckpointConfig {
  x: number;
  y: number;
}

export interface GoalConfig {
  x: number;
  y: number;
}

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  theme: LevelTheme;
  parTimeSeconds: number;
  worldWidth: number;
  worldHeight: number;
  spawn: Vec2;
  platforms: PlatformConfig[];
  enemies: EnemyConfig[];
  coins: CoinConfig[];
  powerups: PowerUpConfig[];
  spikes: SpikeConfig[];
  checkpoints: CheckpointConfig[];
  goal: GoalConfig;
}

export interface LevelSummary {
  levelId: number;
  levelName: string;
  scoreEarned: number;
  coinsCollected: number;
  totalCoins: number;
  enemiesDefeated: number;
  healthBonus: number;
  starsEarned: number;
  timeSeconds: number;
}

export interface StageRecord {
  stars: number;
  bestScore: number;
  bestTimeSeconds: number;
}

export interface HudSnapshot {
  gameState: GameState;
  levelId: number;
  levelName: string;
  totalLevels: number;
  health: number;
  maxHealth: number;
  lives: number;
  maxLives: number;
  score: number;
  coinsCollected: number;
  totalCoins: number;
  enemiesDefeated: number;
  elapsedSeconds: number;
  checkpointReached: boolean;
  muted: boolean;
  hasShield: boolean;
  magnetSeconds: number;
  dashReadyPct: number;
  comboMultiplier: number;
  comboTimerPct: number;
  bossName: string | null;
  bossHp: number | null;
  bossMaxHp: number | null;
  portalLocked: boolean;
  lastSummary: LevelSummary | null;
  deathReason: string;
}

export interface HighScoreEntry {
  id: string;
  score: number;
  levelReached: number;
  victory: boolean;
  dateIso: string;
}

export interface InputState {
  left: boolean;
  right: boolean;
  jumpHeld: boolean;
  jumpPressed: boolean;
  dashPressed: boolean;
}
