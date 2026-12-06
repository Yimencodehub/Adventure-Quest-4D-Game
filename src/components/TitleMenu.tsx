import { useState } from 'react';
import { Compass, Play, Star, Trophy } from 'lucide-react';
import { LEVELS } from '../game/levels';
import type { HighScoreEntry, StageRecord } from '../game/types';

interface TitleMenuProps {
  unlockedLevel: number;
  highScores: HighScoreEntry[];
  stageRecords: Record<number, StageRecord>;
  onStartGame: (startLevelIndex: number) => void;
}

const COVER_IMAGE_PATH = '/src/assets/images/adventure_quest_cover_1796538304994.jpg';

export function TitleMenu({
  unlockedLevel,
  highScores,
  stageRecords,
  onStartGame,
}: TitleMenuProps) {
  const [selectedLevelIdx, setSelectedLevelIdx] = useState(0);
  const [imgError, setImgError] = useState(false);

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#131926] shadow-2xl">
        <div className="grid lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-7 relative min-h-[280px] sm:min-h-[380px] lg:min-h-[460px] bg-slate-900">
            {!imgError ? (
              <img
                src={COVER_IMAGE_PATH}
                alt="Hooded adventurer leaping across mossy ancient ruins toward a golden temple portal"
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-slate-900 via-emerald-950 to-amber-950 p-8 text-center">
                <Compass className="w-12 h-12 text-amber-400 mb-3" />
                <p className="font-display text-xl font-semibold text-slate-100">Adventure Quest</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#131926] via-[#131926]/25 to-transparent lg:bg-gradient-to-r lg:from-transparent lg:via-transparent lg:to-[#131926]" />
          </div>

          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6">
            <div>
              <p className="text-xs font-medium text-amber-400 tracking-wide mb-2">
                3-Stage 2D Action Platformer
              </p>
              <h1 className="font-display text-3xl sm:text-4xl font-bold text-white tracking-tight text-balance">
                Adventure Quest
              </h1>
              <p className="mt-3 text-sm sm:text-base text-slate-300 leading-relaxed">
                Master double jumps and air dashes across ancient ruins, canyon spires, and the
                Obsidian Sanctum. Chain combos, collect arcane power-ups, and defeat the Warden.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-medium text-slate-400">Select Starting Stage</span>
                <span className="text-xs text-slate-400">
                  Unlocked {unlockedLevel}/{LEVELS.length}
                </span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {LEVELS.map((lvl, idx) => {
                  const isUnlocked = lvl.id <= unlockedLevel;
                  const isSelected = selectedLevelIdx === idx;
                  const record = stageRecords[lvl.id];
                  const earnedStars = record?.stars ?? 0;

                  return (
                    <button
                      key={lvl.id}
                      type="button"
                      disabled={!isUnlocked}
                      onClick={() => setSelectedLevelIdx(idx)}
                      className={`px-3 py-2.5 rounded-lg border text-left transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-amber-400 ${
                        isSelected
                          ? 'bg-amber-500/15 border-amber-400 text-amber-200'
                          : 'bg-slate-900/70 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono-num text-xs font-semibold whitespace-nowrap">
                          Stage {lvl.id}
                        </span>
                        <span className="inline-flex items-center gap-0.5" aria-label={`${earnedStars} of 3 stars`}>
                          {[1, 2, 3].map((starNum) => (
                            <Star
                              key={starNum}
                              className={`w-2.5 h-2.5 ${
                                starNum <= earnedStars
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-slate-700'
                              }`}
                            />
                          ))}
                        </span>
                      </div>
                      <div className="text-xs truncate opacity-90 mt-1">{lvl.name}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="pt-1">
              <button
                type="button"
                onClick={() => onStartGame(selectedLevelIdx)}
                className="w-full inline-flex items-center justify-center gap-2.5 px-6 py-3.5 text-sm font-semibold text-slate-950 bg-amber-400 hover:bg-amber-300 rounded-xl transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-white"
              >
                <Play className="w-4 h-4 fill-slate-950" />
                <span>Start Game</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-6 mt-6">
        <section className="md:col-span-7 rounded-xl border border-slate-800/90 bg-[#131926] p-6">
          <h2 className="font-display text-lg font-semibold text-white mb-4">
            Abilities, Controls & Power-Ups
          </h2>
          <div className="grid sm:grid-cols-2 gap-4 text-sm text-slate-300">
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 pb-2.5">
              <span>Move Left / Right</span>
              <span className="font-mono-num text-xs text-amber-300 whitespace-nowrap">
                A / D or ← / →
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 pb-2.5">
              <span>Jump & Double Jump</span>
              <span className="font-mono-num text-xs text-amber-300 whitespace-nowrap">
                Space / W / ↑ (x2)
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 pb-2.5">
              <span>Air / Ground Dash</span>
              <span className="font-mono-num text-xs text-sky-300 whitespace-nowrap">
                Shift or K
              </span>
            </div>
            <div className="flex items-baseline justify-between gap-4 border-b border-slate-800/80 pb-2.5">
              <span>Pause / Restart</span>
              <span className="font-mono-num text-xs text-amber-300 whitespace-nowrap">
                P or Esc / R
              </span>
            </div>
          </div>
          <p className="mt-4 text-xs text-slate-400 leading-relaxed">
            Grab Heart Elixirs (+35 HP), Arcane Shields (block 1 hit), and Coin Magnets (10s).
            Chain coins and enemy stomps quickly to build up to a 5x score multiplier.
          </p>
        </section>

        <section className="md:col-span-5 rounded-xl border border-slate-800/90 bg-[#131926] p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-semibold text-white">Best Runs</h2>
            <Trophy className="w-4 h-4 text-amber-400" />
          </div>
          {highScores.length === 0 ? (
            <p className="text-sm text-slate-400">
              No completed runs recorded yet. Start an adventure to set your first high score.
            </p>
          ) : (
            <div className="space-y-2.5">
              {highScores.slice(0, 4).map((entry, idx) => (
                <div
                  key={entry.id}
                  className="flex items-center justify-between text-sm border-b border-slate-800/70 pb-2 last:border-b-0 last:pb-0"
                >
                  <div className="flex items-center gap-2.5 text-slate-300">
                    <span className="font-mono-num text-xs text-slate-500">0{idx + 1}.</span>
                    <span>
                      Stage {entry.levelReached} · {entry.victory ? 'Cleared' : 'Fallen'}
                    </span>
                  </div>
                  <span className="font-mono-num font-semibold text-amber-300">
                    {entry.score.toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
