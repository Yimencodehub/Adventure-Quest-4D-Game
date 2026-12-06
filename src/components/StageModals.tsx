import { ArrowRight, Award, Gauge, Home, Mic, Music, Play, RotateCcw, Skull, Star } from 'lucide-react';
import { MUSIC_TRACKS } from '../game/sound';
import { STAGES } from '../game3d/levels';
import type { HudSnapshot, MusicTrackId, RankGrade, SpeedMode } from '../game3d/types';

interface StageModalsProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestartStage: () => void;
  onNextStage: () => void;
  onSelectStage: (stageIdx: number) => void;
  onSelectSpeed: (mode: SpeedMode) => void;
  onSelectMusic: (trackId: MusicTrackId) => void;
  onToggleVoice: () => void;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
}

const SPEED_OPTIONS: { id: SpeedMode; label: string; tag: string }[] = [
  { id: 'normal', label: 'Normal', tag: '1.0x' },
  { id: 'fast', label: 'Fast', tag: '1.3x' },
  { id: 'turbo', label: 'Turbo', tag: '1.6x' },
];

const RANK_BADGE: Record<RankGrade, string> = {
  S: 'bg-amber-400/20 border-amber-400 text-amber-300',
  A: 'bg-sky-400/20 border-sky-400 text-sky-300',
  B: 'bg-emerald-400/20 border-emerald-400 text-emerald-300',
  C: 'bg-slate-800 border-slate-600 text-slate-200',
};

export function StageModals({
  hud,
  onResume,
  onRestartStage,
  onNextStage,
  onSelectStage,
  onSelectSpeed,
  onSelectMusic,
  onToggleVoice,
  onPlayAgain,
  onReturnToMenu,
}: StageModalsProps) {
  if (hud.gameState === 'PLAYING' || hud.gameState === 'TITLE_MENU') {
    return null;
  }

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/70 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md max-h-[92vh] overflow-y-auto rounded-2xl border border-white/15 bg-[#121a2b] p-6 sm:p-7 shadow-2xl">
        {hud.gameState === 'PAUSED' && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-2xl font-bold text-white">Game Paused</h2>
                <p className="mt-1 text-sm text-slate-300">
                  Stage {hud.stageId} · {hud.stageName}
                </p>
                <p className="text-xs text-sky-300 mt-0.5">{hud.stageProperty}</p>
              </div>
              <div className="text-right">
                <div className="font-mono-num text-xs font-bold text-amber-300">
                  Lv. {hud.playerLevel}
                </div>
                <div className="text-xs text-sky-300">{hud.heroRankTitle}</div>
              </div>
            </div>

            <div className="mt-4">
              <p className="text-xs font-medium text-slate-400 mb-2">Jump to Stage</p>
              <div className="grid grid-cols-4 gap-1.5">
                {STAGES.map((st, idx) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => onSelectStage(idx)}
                    title={`${st.name} (${st.mechanics.propertyLabel})`}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold transition-colors cursor-pointer ${
                      hud.stageId === st.id
                        ? 'bg-amber-400/20 border-amber-400 text-amber-200'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    L{st.id}
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 mb-2">
                <Gauge className="w-3.5 h-3.5 text-sky-400" />
                <span>Game Speed</span>
              </p>
              <div className="grid grid-cols-3 gap-2">
                {SPEED_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onSelectSpeed(opt.id)}
                    className={`px-2.5 py-2 rounded-lg border text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                      hud.speedMode === opt.id
                        ? 'bg-sky-500/20 border-sky-400 text-sky-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    <span>{opt.label}</span>
                    <span className="font-mono-num text-[11px] text-sky-300">{opt.tag}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="mt-4">
              <div className="flex items-center justify-between gap-2 mb-2">
                <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 truncate">
                  <Music className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span className="truncate">{hud.musicTrackTitle}</span>
                </p>
                <button
                  type="button"
                  onClick={onToggleVoice}
                  className={`px-2 py-0.5 rounded-lg border text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer transition-colors shrink-0 ${
                    hud.englishVoice
                      ? 'bg-sky-500/20 border-sky-400 text-sky-200'
                      : 'bg-slate-900 border-slate-700 text-slate-400'
                  }`}
                >
                  <Mic className="w-3 h-3" />
                  <span>Voice: {hud.englishVoice ? 'On' : 'Off'}</span>
                </button>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {MUSIC_TRACKS.map((trk) => (
                  <button
                    key={trk.id}
                    type="button"
                    onClick={() => onSelectMusic(trk.id)}
                    className={`${trk.id === 'auto' && !hud.customMusicName ? 'col-span-2 ' : ''}px-2 py-1.5 rounded-lg border text-[11px] font-semibold truncate transition-colors cursor-pointer ${
                      hud.musicTrack === trk.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {trk.label}
                  </button>
                ))}
                {hud.customMusicName && (
                  <button
                    type="button"
                    onClick={() => onSelectMusic('custom')}
                    title={hud.customMusicName}
                    className={`px-2 py-1.5 rounded-lg border text-[11px] font-semibold truncate transition-colors cursor-pointer ${
                      hud.musicTrack === 'custom'
                        ? 'bg-emerald-500/20 border-emerald-400 text-emerald-100'
                        : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500'
                    }`}
                  >
                    {hud.customMusicName}
                  </button>
                )}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Resume</span>
              </button>
              <button
                type="button"
                onClick={onRestartStage}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Stage</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'LEVEL_COMPLETE' && hud.lastSummary && (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-400 mb-1">Castle Reached</p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {hud.lastSummary.stageName}
                </h2>
                <div className="flex items-center gap-1 mt-2">
                  {[1, 2, 3].map((n) => (
                    <Star
                      key={n}
                      className={`w-5 h-5 ${
                        n <= hud.lastSummary!.starsCollected
                          ? 'text-yellow-400 fill-yellow-400'
                          : 'text-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>
              <div
                className={`px-3.5 py-2 rounded-xl border text-center shrink-0 ${RANK_BADGE[hud.lastSummary.rank]}`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider">Rank</div>
                <div className="font-display text-3xl font-bold leading-none mt-0.5">
                  {hud.lastSummary.rank}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Hero Level</span>
                <span className="font-mono-num text-amber-300">
                  Lv. {hud.playerLevel} · {hud.heroRankTitle} (+{hud.lastSummary.xpGained} XP)
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Clear Time & Speed</span>
                <span className="font-mono-num text-sky-300">
                  {hud.lastSummary.timeSeconds}s ({hud.lastSummary.speedMode})
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Coins</span>
                <span className="font-mono-num text-white">{hud.lastSummary.coinsCollected}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Stars</span>
                <span className="font-mono-num text-yellow-300">
                  {hud.lastSummary.starsCollected}/{hud.lastSummary.totalStars}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Total Score</span>
                <span className="font-mono-num font-bold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onNextStage}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                <span>Next Stage</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onRestartStage}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Stage</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'GAME_OVER' && (
          <>
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex items-center gap-2 text-rose-400 mb-1">
                  <Skull className="w-5 h-5" />
                  <span className="text-xs font-medium">Out of Hearts</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Game Over</h2>
                <p className="mt-1 text-sm text-slate-300">{hud.deathReason}</p>
              </div>
              <div
                className={`px-3 py-1.5 rounded-xl border text-center shrink-0 ${RANK_BADGE[hud.liveRank]}`}
              >
                <div className="text-[10px] font-semibold uppercase">Rank</div>
                <div className="font-display text-2xl font-bold leading-none">{hud.liveRank}</div>
              </div>
            </div>

            <div className="mt-5 space-y-2 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Hero Level</span>
                <span className="font-mono-num text-amber-300">
                  Lv. {hud.playerLevel} · {hud.heroRankTitle}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Stage</span>
                <span className="font-mono-num text-white">
                  {hud.stageId} · {hud.stageName}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Final Score</span>
                <span className="font-mono-num font-bold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onRestartStage}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retry Stage {hud.stageId}</span>
              </button>
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart from Stage 1</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800/70 rounded-xl transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'VICTORY' && (
          <>
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Award className="w-5 h-5" />
                  <span className="text-xs font-medium">Sky Kingdom Saved</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Victory!</h2>
                <p className="mt-1 text-sm text-slate-300">
                  You conquered the Sky Sovereign across all {hud.totalStages} unique sky worlds!
                </p>
              </div>
              <div
                className={`px-3.5 py-2 rounded-xl border text-center shrink-0 ${
                  RANK_BADGE[hud.lastSummary?.rank ?? hud.liveRank]
                }`}
              >
                <div className="text-[10px] font-semibold uppercase tracking-wider">Rank</div>
                <div className="font-display text-3xl font-bold leading-none mt-0.5">
                  {hud.lastSummary?.rank ?? hud.liveRank}
                </div>
              </div>
            </div>

            <div className="mt-5 space-y-2.5 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Hero Level</span>
                <span className="font-mono-num text-amber-300">
                  Lv. {hud.playerLevel} · {hud.heroRankTitle}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Final Score</span>
                <span className="font-mono-num text-lg font-bold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Hearts Left</span>
                <span className="font-mono-num text-white">
                  {hud.lives}/{hud.maxLives}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
