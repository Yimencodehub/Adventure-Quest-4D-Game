import { useRef, useState } from 'react';
import {
  Award,
  Gauge,
  Medal,
  Mic,
  Music,
  Play,
  Shirt,
  Sparkles,
  Star,
  Trophy,
  Upload,
  Video,
} from 'lucide-react';
import { MUSIC_TRACKS } from '../game/sound';
import { ACHIEVEMENTS, STAGES } from '../game3d/levels';
import { HERO_SKINS } from '../game3d/models';
import type {
  AchievementId,
  HeroSkinId,
  HighScoreEntry,
  MusicTrackId,
  PlayerProgression,
  RankGrade,
  SpeedMode,
  StageRecord,
} from '../game3d/types';

interface TitleOverlayProps {
  unlockedStage: number;
  highScores: HighScoreEntry[];
  stageRecords: Record<number, StageRecord>;
  progression: PlayerProgression;
  speedMode: SpeedMode;
  heroSkin: HeroSkinId;
  musicTrack: MusicTrackId;
  musicTrackTitle: string;
  customMusicName: string | null;
  englishVoice: boolean;
  achievements: AchievementId[];
  onSelectSpeed: (mode: SpeedMode) => void;
  onSelectSkin: (skinId: HeroSkinId) => void;
  onSelectMusic: (trackId: MusicTrackId) => void;
  onPreviewStageMusic: (theme: string) => void;
  onUploadMusic: (file: File) => void;
  onToggleVoice: () => void;
  onStartGame: (stageIdx: number) => void;
  onStartDemo: (recordVideo: boolean, stageIdx: number) => void;
}

const SPEED_OPTIONS: { id: SpeedMode; label: string; tag: string }[] = [
  { id: 'normal', label: 'Normal', tag: '1.0x' },
  { id: 'fast', label: 'Fast', tag: '1.3x' },
  { id: 'turbo', label: 'Turbo', tag: '1.6x' },
];

const RANK_STYLE: Record<RankGrade, string> = {
  S: 'bg-amber-400/20 text-amber-300 border-amber-400/50',
  A: 'bg-sky-400/20 text-sky-300 border-sky-400/50',
  B: 'bg-emerald-400/20 text-emerald-300 border-emerald-400/50',
  C: 'bg-slate-700/60 text-slate-200 border-slate-600',
};

const THEME_BADGE: Record<string, { label: string; cls: string }> = {
  meadow: { label: 'Meadow', cls: 'text-emerald-300' },
  bamboo: { label: 'Bamboo', cls: 'text-green-300' },
  coral: { label: 'Coral', cls: 'text-teal-300' },
  sunset: { label: 'Canyon', cls: 'text-amber-300' },
  frost: { label: 'Glacier', cls: 'text-cyan-300' },
  clockwork: { label: 'Foundry', cls: 'text-yellow-300' },
  jungle: { label: 'Temple', cls: 'text-emerald-400' },
  storm: { label: 'Storm', cls: 'text-sky-300' },
  volcanic: { label: 'Volcanic', cls: 'text-orange-300' },
  crystal: { label: 'Prism', cls: 'text-fuchsia-300' },
  cyber: { label: 'Cyber', cls: 'text-cyan-400' },
  solar: { label: 'Solar', cls: 'text-amber-200' },
  twilight: { label: 'Twilight', cls: 'text-purple-300' },
  abyss: { label: 'Abyss', cls: 'text-rose-300' },
  aurora: { label: 'Aurora', cls: 'text-teal-200' },
  cosmic: { label: 'Cosmic', cls: 'text-sky-200' },
};

export function TitleOverlay({
  highScores,
  stageRecords,
  progression,
  speedMode,
  heroSkin,
  musicTrack,
  musicTrackTitle,
  customMusicName,
  englishVoice,
  achievements,
  onSelectSpeed,
  onSelectSkin,
  onSelectMusic,
  onPreviewStageMusic,
  onUploadMusic,
  onToggleVoice,
  onStartGame,
  onStartDemo,
}: TitleOverlayProps) {
  const [selectedIdx, setSelectedIdx] = useState(0);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const selectedStage = STAGES[selectedIdx];
  const xpPct = Math.min(
    100,
    Math.round((progression.xpIntoLevel / Math.max(1, progression.xpForNextLevel)) * 100)
  );

  return (
    <div className="absolute inset-0 z-20 flex items-center justify-center p-4 sm:p-6 bg-slate-950/60">
      <div className="w-full max-w-5xl max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#0f172a]/95 p-6 sm:p-7 shadow-2xl">
        <div className="grid md:grid-cols-12 gap-7 items-start">
          {/* Left: Title, Stage Picker & Speed Picker */}
          <div className="md:col-span-7 flex flex-col gap-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-amber-400 tracking-wide mb-1">
                  3D / 4D Sky Kingdom Platformer
                </p>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                  Adventure Quest 4D
                </h1>
              </div>

              {/* Hero Level & Rank Card */}
              <div className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-slate-700/80 min-w-[175px]">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono-num text-xs font-bold text-amber-300">
                    Lv. {progression.level}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-sky-300">
                    <Award className="w-3.5 h-3.5" />
                    <span>{progression.heroRankTitle}</span>
                  </span>
                </div>
                <div className="mt-1.5 h-1.5 w-full rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-amber-400 transition-all"
                    style={{ width: `${Math.max(5, xpPct)}%` }}
                  />
                </div>
                <div className="mt-1 font-mono-num text-[10px] text-slate-400 text-right">
                  {progression.xpIntoLevel}/{progression.xpForNextLevel} XP
                </div>
              </div>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              Progress through {STAGES.length} unique sky worlds—evolving from gentle meadows to
              conveyor foundries, pulse grids, spiral towers, and cosmic bosses.
            </p>

            {/* Stage Selector */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-300">
                  Select Stage (1–{STAGES.length} · Gradually Rising Difficulty)
                </span>
                <span className="text-xs text-slate-400">
                  {selectedStage.subtitle}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-[272px] overflow-y-auto pr-1">
                {STAGES.map((stage, idx) => {
                  const selected = selectedIdx === idx;
                  const record = stageRecords[stage.id];
                  const stars = record?.stars ?? 0;
                  const bestRank = record?.bestRank;
                  const themeMeta = THEME_BADGE[stage.theme] ?? THEME_BADGE.meadow;

                  return (
                    <button
                      key={stage.id}
                      type="button"
                      onClick={() => {
                        setSelectedIdx(idx);
                        onPreviewStageMusic(stage.theme);
                      }}
                      className={`p-2.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        selected
                          ? 'bg-amber-400/20 border-amber-400 text-amber-100'
                          : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-num text-[11px] font-semibold">
                          L{stage.id} · <span className={themeMeta.cls}>{themeMeta.label}</span>
                        </span>
                        {bestRank ? (
                          <span
                            className={`px-1.5 py-0.5 rounded border font-display text-[10px] font-bold leading-none ${RANK_STYLE[bestRank]}`}
                          >
                            {bestRank}
                          </span>
                        ) : (
                          <span className="text-[10px] text-slate-500">--</span>
                        )}
                      </div>
                      <div className="text-xs font-semibold truncate mt-1">{stage.name}</div>
                      <div className="text-[10px] text-slate-400 truncate mt-0.5">
                        {stage.mechanics.propertyLabel}
                      </div>
                      <div className="inline-flex items-center gap-0.5 mt-1">
                        {[1, 2, 3].map((n) => (
                          <Star
                            key={n}
                            className={`w-2.5 h-2.5 ${
                              n <= stars ? 'text-yellow-400 fill-yellow-400' : 'text-slate-700'
                            }`}
                          />
                        ))}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Game Speed Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Gauge className="w-3.5 h-3.5 text-sky-400" />
                  <span>Game Speed</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  Higher speed grants bonus clear score
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map((opt) => {
                  const active = speedMode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSelectSpeed(opt.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                        active
                          ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                          : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span>{opt.label}</span>
                      <span className="font-mono-num text-[11px] text-sky-300">{opt.tag}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Hero Skin Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Shirt className="w-3.5 h-3.5 text-amber-400" />
                  <span>Hero Outfit & Blade Skin</span>
                </span>
                <span className="text-[11px] text-slate-400">
                  {HERO_SKINS.find((s) => s.id === heroSkin)?.name}
                </span>
              </div>
              <div className="grid grid-cols-5 gap-1.5">
                {HERO_SKINS.map((skin) => {
                  const active = heroSkin === skin.id;
                  return (
                    <button
                      key={skin.id}
                      type="button"
                      onClick={() => onSelectSkin(skin.id)}
                      title={skin.name}
                      className={`px-2 py-2 rounded-xl border text-[11px] font-semibold flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                        active
                          ? 'bg-amber-400/20 border-amber-400 text-amber-100'
                          : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1">
                        <span
                          className="w-3 h-3 rounded-full border border-white/40"
                          style={{ backgroundColor: skin.swatchHex }}
                        />
                        <span
                          className="w-2.5 h-2.5 rounded-full border border-white/40"
                          style={{ backgroundColor: skin.accentHex }}
                        />
                      </span>
                      <span className="truncate w-full text-center text-[10px]">
                        {skin.name.split(' ')[1] ?? skin.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* English Music & Voice Selector */}
            <div>
              <div className="flex items-center justify-between mb-1.5 gap-2">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-300">
                  <Music className="w-3.5 h-3.5 text-emerald-400" />
                  <span>English Music ({musicTrackTitle})</span>
                </span>
                <button
                  type="button"
                  onClick={onToggleVoice}
                  className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 transition-colors cursor-pointer shrink-0 ${
                    englishVoice
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400 hover:border-slate-500'
                  }`}
                >
                  <Mic className="w-3 h-3" />
                  <span>Voice: {englishVoice ? 'On' : 'Off'}</span>
                </button>
              </div>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*"
                className="hidden"
                onChange={(ev) => {
                  const file = ev.target.files?.[0];
                  if (file) onUploadMusic(file);
                  ev.target.value = '';
                }}
              />
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                {MUSIC_TRACKS.map((trk) => {
                  const active = musicTrack === trk.id;
                  return (
                    <button
                      key={trk.id}
                      type="button"
                      onClick={() => onSelectMusic(trk.id)}
                      className={`px-2 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                          : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                      }`}
                    >
                      <div className="text-[11px] font-semibold truncate">{trk.label}</div>
                      <div className="text-[10px] text-slate-400 truncate">{trk.tag}</div>
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className={`px-2 py-1.5 rounded-xl border text-left transition-colors cursor-pointer ${
                    musicTrack === 'custom' && customMusicName
                      ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                      : 'bg-slate-900/75 border-slate-800 text-slate-300 hover:border-slate-600'
                  }`}
                  title="Play your own English MP3 / audio file"
                >
                  <div className="inline-flex items-center gap-1 text-[11px] font-semibold truncate w-full">
                    <Upload className="w-3 h-3 shrink-0" />
                    <span className="truncate">
                      {musicTrack === 'custom' && customMusicName ? customMusicName : 'Your MP3'}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 truncate">Upload Song</div>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onStartGame(selectedIdx)}
              className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer whitespace-nowrap"
            >
              <Play className="w-4 h-4 fill-slate-950" />
              <span>
                Start Stage {selectedStage.id}: {selectedStage.name}
              </span>
            </button>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onStartDemo(false, selectedIdx)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-sky-100 bg-sky-500/20 hover:bg-sky-500/30 border border-sky-400/50 rounded-xl transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-sky-300" />
                <span>Watch Auto-Play Demo</span>
              </button>
              <button
                type="button"
                onClick={() => onStartDemo(true, selectedIdx)}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-rose-100 bg-rose-500/20 hover:bg-rose-500/30 border border-rose-400/50 rounded-xl transition-colors cursor-pointer"
              >
                <Video className="w-4 h-4 text-rose-300" />
                <span>Record Demo Video (.webm)</span>
              </button>
            </div>
          </div>

          {/* Right: Controls & Best Runs */}
          <div className="md:col-span-5 flex flex-col gap-5 border-t md:border-t-0 md:border-l border-slate-800 pt-5 md:pt-0 md:pl-7">
            <div>
              <h2 className="font-display text-sm font-semibold text-white mb-2.5">Controls</h2>
              <div className="space-y-2 text-xs text-slate-300">
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>Move (3D)</span>
                  <span className="font-mono-num text-amber-300">WASD / Arrows</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>Jump, x2 & Sky Glide</span>
                  <span className="font-mono-num text-amber-300">Space (Hold)</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>Sword Slash & Wave</span>
                  <span className="font-mono-num text-sky-300">J</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>Sky Sprint Boost</span>
                  <span className="font-mono-num text-cyan-300">Shift</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>Air Ground Slam</span>
                  <span className="font-mono-num text-orange-300">C / Ctrl</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>4D Realm Shift</span>
                  <span className="font-mono-num text-purple-300">F / Tab</span>
                </div>
                <div className="flex justify-between border-b border-slate-800/80 pb-1.5">
                  <span>4D Chrono Slow</span>
                  <span className="font-mono-num text-purple-300">V</span>
                </div>
                <div className="flex justify-between">
                  <span>Orbit Camera</span>
                  <span className="font-mono-num text-slate-200">Drag or Q / E</span>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-sm font-semibold text-white">Best Runs & Ranks</h2>
                <Trophy className="w-4 h-4 text-amber-400" />
              </div>
              {highScores.length === 0 ? (
                <p className="text-xs text-slate-400">
                  Complete a stage to record your score, level, and rank.
                </p>
              ) : (
                <div className="space-y-1.5">
                  {highScores.slice(0, 3).map((entry, idx) => (
                    <div
                      key={entry.id}
                      className="flex items-center justify-between text-xs text-slate-300 border-b border-slate-800/60 pb-1.5 last:border-b-0"
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        {entry.rank && (
                          <span
                            className={`px-1.5 py-0.5 rounded border font-display text-[10px] font-bold leading-none shrink-0 ${RANK_STYLE[entry.rank]}`}
                          >
                            {entry.rank}
                          </span>
                        )}
                        <span className="truncate">
                          0{idx + 1}. S{entry.stageReached} · Lv.{entry.playerLevel ?? 1} ·{' '}
                          {entry.victory ? 'Cleared' : 'Fallen'}
                        </span>
                      </div>
                      <span className="font-mono-num font-semibold text-amber-300 ml-2 shrink-0">
                        {entry.score.toLocaleString()}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <h2 className="font-display text-sm font-semibold text-white">
                  Medals ({achievements.length}/{ACHIEVEMENTS.length})
                </h2>
                <Medal className="w-4 h-4 text-sky-400" />
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {ACHIEVEMENTS.map((ach) => {
                  const unlocked = achievements.includes(ach.id);
                  return (
                    <div
                      key={ach.id}
                      title={ach.desc}
                      className={`px-2 py-1.5 rounded-lg border text-[11px] truncate ${
                        unlocked
                          ? 'bg-amber-400/15 border-amber-400/40 text-amber-200 font-semibold'
                          : 'bg-slate-900/60 border-slate-800 text-slate-500'
                      }`}
                    >
                      {ach.title}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
