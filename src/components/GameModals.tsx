import { ArrowRight, Award, Home, Play, RotateCcw, Skull, Star } from 'lucide-react';
import type { HudSnapshot } from '../game/types';

interface GameModalsProps {
  hud: HudSnapshot;
  onResume: () => void;
  onRestartLevel: () => void;
  onNextLevel: () => void;
  onPlayAgain: () => void;
  onReturnToMenu: () => void;
}

function StarRow({ count }: { count: number }) {
  return (
    <div className="flex items-center gap-1.5" aria-label={`Earned ${count} out of 3 stars`}>
      {[1, 2, 3].map((n) => (
        <Star
          key={n}
          className={`w-5 h-5 ${
            n <= count ? 'text-amber-400 fill-amber-400' : 'text-slate-700'
          }`}
        />
      ))}
    </div>
  );
}

export function GameModals({
  hud,
  onResume,
  onRestartLevel,
  onNextLevel,
  onPlayAgain,
  onReturnToMenu,
}: GameModalsProps) {
  if (hud.gameState === 'PLAYING' || hud.gameState === 'TITLE_MENU') {
    return null;
  }

  return (
    <div
      className="absolute inset-0 z-20 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="w-full max-w-md rounded-2xl border border-slate-700/80 bg-[#141b29] p-6 sm:p-7 shadow-2xl">
        {hud.gameState === 'PAUSED' && (
          <>
            <h2 className="font-display text-2xl font-bold text-white">Game Paused</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Stage {hud.levelId} · {hud.levelName}
            </p>
            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onResume}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Resume Game</span>
              </button>
              <button
                type="button"
                onClick={onRestartLevel}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restart Stage</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-300 hover:text-white bg-transparent hover:bg-slate-800/70 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'LEVEL_COMPLETE' && hud.lastSummary && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-medium text-emerald-400 mb-1">Stage Cleared</p>
                <h2 className="font-display text-2xl font-bold text-white">
                  {hud.lastSummary.levelName}
                </h2>
              </div>
              <StarRow count={hud.lastSummary.starsEarned} />
            </div>

            <div className="mt-5 space-y-2.5 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Coins & Relics</span>
                <span className="font-mono-num text-white">
                  {hud.lastSummary.coinsCollected}/{hud.lastSummary.totalCoins}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Enemies Defeated</span>
                <span className="font-mono-num text-white">{hud.lastSummary.enemiesDefeated}</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Clear Time</span>
                <span className="font-mono-num text-white">{hud.lastSummary.timeSeconds}s</span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Health Bonus</span>
                <span className="font-mono-num text-emerald-400">
                  +{hud.lastSummary.healthBonus}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Total Score</span>
                <span className="font-mono-num font-semibold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onNextLevel}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <span>Next Stage</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={onRestartLevel}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Replay Stage</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'GAME_OVER' && (
          <>
            <div className="flex items-center gap-2.5 text-rose-400 mb-1">
              <Skull className="w-5 h-5" />
              <span className="text-xs font-medium">Defeated</span>
            </div>
            <h2 className="font-display text-2xl font-bold text-white">Game Over</h2>
            <p className="mt-1.5 text-sm text-slate-300">
              {hud.deathReason || 'Your adventurer ran out of lives.'}
            </p>

            <div className="mt-5 space-y-2 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Stage Reached</span>
                <span className="font-mono-num text-white">
                  Stage {hud.levelId} · {hud.levelName}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Final Score</span>
                <span className="font-mono-num font-semibold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Main Menu</span>
              </button>
            </div>
          </>
        )}

        {hud.gameState === 'VICTORY' && (
          <>
            <div className="flex items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-amber-400 mb-1">
                  <Award className="w-5 h-5" />
                  <span className="text-xs font-medium">Quest Complete</span>
                </div>
                <h2 className="font-display text-2xl font-bold text-white">Victory!</h2>
              </div>
              {hud.lastSummary && <StarRow count={hud.lastSummary.starsEarned} />}
            </div>
            <p className="mt-1.5 text-sm text-slate-300">
              You defeated the Obsidian Warden and conquered all {hud.totalLevels} realms.
            </p>

            <div className="mt-5 space-y-2.5 border-y border-slate-800 py-4 text-sm">
              <div className="flex justify-between text-slate-300">
                <span>Final Score</span>
                <span className="font-mono-num text-lg font-bold text-amber-300">
                  {hud.score.toLocaleString()}
                </span>
              </div>
              <div className="flex justify-between text-slate-300">
                <span>Lives Remaining</span>
                <span className="font-mono-num text-white">
                  {hud.lives}/{hud.maxLives}
                </span>
              </div>
              {hud.lastSummary && (
                <div className="flex justify-between text-slate-300">
                  <span>Final Stage Coins</span>
                  <span className="font-mono-num text-white">
                    {hud.lastSummary.coinsCollected}/{hud.lastSummary.totalCoins}
                  </span>
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-col gap-2.5">
              <button
                type="button"
                onClick={onPlayAgain}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
              <button
                type="button"
                onClick={onReturnToMenu}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-slate-200 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl transition-colors whitespace-nowrap cursor-pointer"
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
