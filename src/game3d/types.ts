export type GameState =
  | 'TITLE_MENU'
  | 'PLAYING'
  | 'PAUSED'
  | 'LEVEL_COMPLETE'
  | 'GAME_OVER'
  | 'VICTORY';

export type DimensionPhase = 'A' | 'B';

export type StageTheme =
  | 'meadow'
  | 'bamboo'
  | 'coral'
  | 'sunset'
  | 'frost'
  | 'clockwork'
  | 'jungle'
  | 'storm'
  | 'volcanic'
  | 'crystal'
  | 'cyber'
  | 'solar'
  | 'twilight'
  | 'abyss'
  | 'aurora'
  | 'cosmic';

export interface PlatformDef {
  id: string;
  x: number;
  y: number;
  z: number;
  w: number;
  h: number;
  d: number;
  kind: 'island' | 'bridge' | 'moving' | 'brick' | 'phase4d' | 'crumble' | 'conveyor' | 'pulse';
  phaseGroup?: DimensionPhase;
  hasWaterfall?: boolean;
  hasArch?: boolean;
  moveAxis?: 'x' | 'y' | 'z';
  moveRange?: number;
  moveSpeed?: number;
  conveyorX?: number;
  conveyorZ?: number;
  cycleOffset?: number;
  crumbleDuration?: number;
  pulsePeriod?: number;
}

export interface QuestionBlockDef {
  x: number;
  y: number;
  z: number;
  reward: 'coin' | 'star' | 'heart';
}

export interface CrateDef {
  x: number;
  y: number;
  z: number;
  coins: number;
}

export interface CoinDef {
  x: number;
  y: number;
  z: number;
}

export interface StarDef {
  id: number;
  x: number;
  y: number;
  z: number;
}

export interface EnemyDef {
  x: number;
  y: number;
  z: number;
  kind: 'mushroom' | 'koopa' | 'sentinel' | 'warden';
  patrolAxis: 'x' | 'z';
  patrolMin: number;
  patrolMax: number;
  speed: number;
  maxHp?: number;
}

export type PowerUpKind3D = 'shield' | 'magnet' | 'speed' | 'heart';

export interface PowerUpDef {
  x: number;
  y: number;
  z: number;
  kind: PowerUpKind3D;
}

export interface SpringPadDef {
  x: number;
  y: number;
  z: number;
}

export interface BoostRingDef {
  x: number;
  y: number;
  z: number;
}

export interface SpikeDef {
  x: number;
  y: number;
  z: number;
}

export interface BeamHazardDef {
  x: number;
  y: number;
  z: number;
  length: number;
  speed: number;
  startAngle?: number;
}

export interface UpdraftDef {
  x: number;
  y: number;
  z: number;
  height: number;
}

export interface PendulumDef {
  x: number;
  y: number;
  z: number;
  pivotHeight: number;
  axis: 'x' | 'z';
  maxAngle: number;
  speed: number;
  phaseOffset?: number;
}

export interface BumperDef {
  x: number;
  y: number;
  z: number;
  force?: number;
}

export interface StageMechanics {
  gravityScale: number;
  traction: number;
  windX: number;
  windZ?: number;
  jumpScale?: number;
  enemySpeedMult: number;
  propertyLabel: string;
}

export type AchievementId =
  | 'first_clear'
  | 's_rank'
  | 'star_hunter'
  | 'turbo_runner'
  | 'boss_slayer'
  | 'combo_master';

export interface AchievementDef {
  id: AchievementId;
  title: string;
  desc: string;
}

export interface StageConfig {
  id: number;
  name: string;
  subtitle: string;
  theme: StageTheme;
  skyTop: number;
  skyHorizon: number;
  mechanics: StageMechanics;
  spawn: { x: number; y: number; z: number };
  checkpoint: { x: number; y: number; z: number };
  castle: { x: number; y: number; z: number };
  platforms: PlatformDef[];
  questionBlocks: QuestionBlockDef[];
  crates: CrateDef[];
  coins: CoinDef[];
  stars: StarDef[];
  powerups: PowerUpDef[];
  springs: SpringPadDef[];
  boostRings: BoostRingDef[];
  spikes: SpikeDef[];
  beams: BeamHazardDef[];
  updrafts: UpdraftDef[];
  pendulums: PendulumDef[];
  bumpers: BumperDef[];
  enemies: EnemyDef[];
  demoPath?: string[];
}

export interface MinimapIsland {
  x: number;
  z: number;
  w: number;
  d: number;
  kind: PlatformDef['kind'];
  phaseGroup?: DimensionPhase;
}

export interface MinimapSnapshot {
  playerX: number;
  playerZ: number;
  playerYaw: number;
  castleX: number;
  castleZ: number;
  islands: MinimapIsland[];
  stars: { x: number; z: number; collected: boolean }[];
  enemies: { x: number; z: number; alive: boolean; isBoss: boolean }[];
}

export type SpeedMode = 'normal' | 'fast' | 'turbo';
export type RankGrade = 'S' | 'A' | 'B' | 'C';
export type HeroSkinId = 'crimson' | 'cyber' | 'emerald' | 'paladin' | 'shadow';
export type MusicTrackId = 'auto' | 'pop' | 'dance' | 'synthwave' | 'rock' | 'funk' | 'trap' | 'custom';

export interface HeroSkinDef {
  id: HeroSkinId;
  name: string;
  hoodie: number;
  trim: number;
  pants: number;
  pack: number;
  blade: number;
  hilt: number;
  swatchHex: string;
  accentHex: string;
}

export interface PlayerProgression {
  xp: number;
  level: number;
  heroRankTitle: string;
  xpIntoLevel: number;
  xpForNextLevel: number;
}

export interface StageSummary {
  stageId: number;
  stageName: string;
  scoreEarned: number;
  coinsCollected: number;
  starsCollected: number;
  totalStars: number;
  enemiesDefeated: number;
  timeSeconds: number;
  rank: RankGrade;
  xpGained: number;
  speedMode: SpeedMode;
}

export interface StageRecord {
  stars: number;
  bestScore: number;
  bestRank?: RankGrade;
  bestTime?: number;
}

export interface HudSnapshot {
  gameState: GameState;
  stageId: number;
  stageName: string;
  stageTheme: StageTheme;
  stageProperty: string;
  totalStages: number;
  lives: number;
  maxLives: number;
  score: number;
  coins: number;
  starsCollected: number;
  totalStars: number;
  dimension: DimensionPhase;
  hasPhasePlatforms: boolean;
  checkpointReached: boolean;
  hasShield: boolean;
  magnetSeconds: number;
  speedSeconds: number;
  speedMode: SpeedMode;
  heroSkin: HeroSkinId;
  currentSpeed: number;
  liveRank: RankGrade;
  playerLevel: number;
  heroRankTitle: string;
  xpProgress: number;
  boostEnergy: number;
  isSprinting: boolean;
  isGliding: boolean;
  chronoSeconds: number;
  chronoCooldownSeconds: number;
  isDemoMode: boolean;
  isRecording: boolean;
  recordingSeconds: number;
  castleDistance: number;
  bannerText: string | null;
  comboMultiplier: number;
  bossHp: number | null;
  bossMaxHp: number | null;
  muted: boolean;
  musicTrack: MusicTrackId;
  musicTrackTitle: string;
  customMusicName: string | null;
  englishVoice: boolean;
  elapsedSeconds: number;
  deathReason: string;
  lastSummary: StageSummary | null;
  minimap: MinimapSnapshot;
}

export interface HighScoreEntry {
  id: string;
  score: number;
  stageReached: number;
  stars: number;
  rank?: RankGrade;
  playerLevel?: number;
  speedMode?: SpeedMode;
  victory: boolean;
  dateIso: string;
}

export interface VirtualInputState {
  forward: boolean;
  backward: boolean;
  left: boolean;
  right: boolean;
  sprintHeld: boolean;
  jumpPressed: boolean;
  jumpHeld: boolean;
  attackPressed: boolean;
  slamPressed: boolean;
  phasePressed: boolean;
  chronoPressed: boolean;
  camLeft: boolean;
  camRight: boolean;
}
