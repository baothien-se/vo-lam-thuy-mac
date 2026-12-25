import { useEffect, useState } from 'react';
import { STORY_CUTSCENES } from '../../data/story';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import type { StoryChoiceDef } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

export function StoryCutsceneModal() {
  const activeCutsceneId = useGameStore((s) => s.activeCutsceneId);
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  const closeCutscene = useGameStore((s) => s.closeCutscene);
  const unlockLoreShard = useGameStore((s) => s.unlockLoreShard);
  const chooseStoryOption = useGameStore((s) => s.chooseStoryOption);
  const [lineIdx, setLineIdx] = useState(0);

  useEffect(() => {
    setLineIdx(0);
  }, [activeCutsceneId]);

  const scene = activeCutsceneId ? STORY_CUTSCENES[activeCutsceneId] : null;
  const currentLine = scene ? scene.lines[Math.min(lineIdx, scene.lines.length - 1)] : null;

  useEffect(() => {
    if (currentLine?.grantShard) {
      unlockLoreShard(currentLine.grantShard);
    }
  }, [activeCutsceneId, lineIdx, currentLine?.grantShard, unlockLoreShard]);

  if (!activeCutsceneId || !scene || !currentLine) return null;

  const leftPortrait = currentLine.leftPortrait ?? currentLine.portrait;
  const rightPortrait = currentLine.rightPortrait;
  const activeSide = currentLine.side ?? 'left';
  const hasChoices = Boolean(currentLine.choices && currentLine.choices.length > 0);
  const canTieuDao = sim ? sim.canChooseEndingTieuDao() : false;

  const handleNext = () => {
    if (currentLine.nextIndex === -1) {
      setLineIdx(0);
      closeCutscene();
      return;
    }
    if (typeof currentLine.nextIndex === 'number') {
      setLineIdx(currentLine.nextIndex);
      return;
    }
    if (lineIdx + 1 < scene.lines.length) {
      setLineIdx(lineIdx + 1);
    } else {
      setLineIdx(0);
      closeCutscene();
    }
  };

  const handleChoice = (choice: StoryChoiceDef) => {
    const ok = chooseStoryOption(scene.id, choice.id);
    if (!ok) return;
    if (typeof choice.responseLineIndex === 'number' && choice.responseLineIndex < scene.lines.length) {
      setLineIdx(choice.responseLineIndex);
    } else {
      setLineIdx(0);
      closeCutscene();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-[3px] flex items-end sm:items-center justify-center p-2.5 sm:p-6">
      <div className="ink-scroll-panel rounded-2xl w-full max-w-3xl overflow-hidden border-2 border-amber-400/60 shadow-2xl">
        {/* Top Chapter Banner */}
        <div className="px-4 py-2.5 bg-gradient-to-r from-red-950/95 via-stone-900 to-stone-950 border-b border-amber-400/35 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px] font-bold">
              {t(locale, 'quest.chapterTag', { ch: scene.chapter })}
            </span>
            <span className="text-xs sm:text-sm font-bold text-amber-200 tracking-wide">
              {t(locale, scene.titleKey)}
            </span>
          </div>
          {!hasChoices && (
            <button
              type="button"
              onClick={() => {
                setLineIdx(0);
                closeCutscene();
              }}
              className="text-[11px] text-amber-200/75 hover:text-amber-100 cursor-pointer"
            >
              {t(locale, 'story.skip')}
            </button>
          )}
        </div>

        {/* Dual-Portrait Visual Novel Stage with Painted Map Backdrop */}
        <div
          className="relative h-44 sm:h-56 bg-cover bg-center flex items-end justify-between px-4 sm:px-10 pt-4 overflow-hidden"
          style={{
            backgroundImage: `linear-gradient(180deg, rgba(12,10,8,0.35) 0%, rgba(12,10,8,0.88) 100%), url('${resolveAssetUrl(scene.backdrop)}')`,
          }}
        >
          {/* Left Character */}
          <div
            className={`transition-all duration-300 flex flex-col items-center ${
              activeSide === 'left'
                ? 'scale-105 opacity-100 drop-shadow-[0_0_18px_rgba(251,191,36,0.45)]'
                : 'scale-90 opacity-50 grayscale-[35%]'
            }`}
          >
            <img
              src={resolveAssetUrl(leftPortrait)}
              alt="left-character"
              className="h-36 sm:h-48 w-auto object-contain"
            />
          </div>

          {/* Right Character (Dual Stage) */}
          {rightPortrait && (
            <div
              className={`transition-all duration-300 flex flex-col items-center ${
                activeSide === 'right'
                  ? 'scale-105 opacity-100 drop-shadow-[0_0_18px_rgba(239,68,68,0.45)]'
                  : 'scale-90 opacity-50 grayscale-[35%]'
              }`}
            >
              <img
                src={resolveAssetUrl(rightPortrait)}
                alt="right-character"
                className="h-36 sm:h-48 w-auto object-contain -scale-x-100"
              />
            </div>
          )}
        </div>

        {/* Dialogue & Interactive Branching Choices */}
        <div className="p-4 sm:p-5 bg-stone-950/95 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="px-3 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/50 text-xs font-bold text-amber-300">
              {t(locale, currentLine.speakerKey)}
            </span>
            {currentLine.roleKey && (
              <span className="text-[11px] text-amber-100/60">{t(locale, currentLine.roleKey)}</span>
            )}
          </div>

          <p className="text-sm sm:text-base text-amber-50 leading-relaxed min-h-[3rem]">
            “{t(locale, currentLine.textKey)}”
          </p>

          {hasChoices ? (
            <div className="space-y-2 pt-1">
              <div className="text-[11px] font-bold text-amber-300/90">{t(locale, 'story.chooseHint')}</div>
              <div className="grid grid-cols-1 gap-2">
                {currentLine.choices!.map((c) => {
                  const locked = c.triggerEnding === 'tieu_dao' && !canTieuDao;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      disabled={locked}
                      onClick={() => handleChoice(c)}
                      className={`text-left px-3.5 py-2.5 rounded-xl border transition cursor-pointer ${
                        locked
                          ? 'bg-stone-900/60 border-stone-700 text-stone-500 cursor-not-allowed'
                          : c.triggerEnding === 'tieu_dao'
                            ? 'bg-gradient-to-r from-amber-950/90 to-emerald-950/80 border-amber-400 hover:border-amber-200 text-amber-100'
                            : 'ink-paper-card hover:border-amber-300 text-amber-50'
                      }`}
                    >
                      <div className="text-xs sm:text-sm font-bold">{t(locale, c.labelKey)}</div>
                      <div className="text-[11px] text-amber-300/80 mt-0.5">
                        {locked ? t(locale, 'story.lockedChoice') : t(locale, c.hintKey)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-between pt-1">
              <span className="text-[11px] text-amber-200/60">
                {lineIdx + 1} / {scene.lines.length}
              </span>
              <button
                type="button"
                onClick={handleNext}
                className="seal-btn px-6 py-2 rounded-xl text-xs sm:text-sm font-bold text-amber-50 cursor-pointer"
              >
                {t(locale, 'story.next')}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
