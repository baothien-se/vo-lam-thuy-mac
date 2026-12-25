import { useState } from 'react';
import { STORY_CUTSCENES } from '../../data/story';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

export function StoryCutsceneModal() {
  const activeCutsceneId = useGameStore((s) => s.activeCutsceneId);
  const locale = useGameStore((s) => s.locale);
  const closeCutscene = useGameStore((s) => s.closeCutscene);
  const [lineIdx, setLineIdx] = useState(0);

  if (!activeCutsceneId) return null;
  const scene = STORY_CUTSCENES[activeCutsceneId];
  if (!scene) return null;

  const currentLine = scene.lines[Math.min(lineIdx, scene.lines.length - 1)];

  const handleNext = () => {
    if (lineIdx + 1 < scene.lines.length) {
      setLineIdx(lineIdx + 1);
    } else {
      setLineIdx(0);
      closeCutscene();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-3 sm:p-6">
      <div className="ink-scroll-panel rounded-2xl w-full max-w-2xl overflow-hidden border-2 border-amber-400/50">
        <div className="px-4 py-2 bg-gradient-to-r from-red-950/90 via-stone-900 to-stone-950 border-b border-amber-400/30 flex items-center justify-between">
          <span className="text-xs sm:text-sm font-bold text-amber-300 tracking-wide">
            {t(locale, scene.titleKey)}
          </span>
          <button
            type="button"
            onClick={() => {
              setLineIdx(0);
              closeCutscene();
            }}
            className="text-[11px] text-amber-200/70 hover:text-amber-100 cursor-pointer"
          >
            {t(locale, 'story.skip')}
          </button>
        </div>

        <div className="p-4 flex flex-col sm:flex-row items-center gap-4">
          <div className="w-28 h-32 sm:w-36 sm:h-40 rounded-2xl bg-gradient-to-b from-stone-800/80 to-stone-950 border border-amber-400/40 p-1.5 flex items-center justify-center shrink-0">
            <img
              src={resolveAssetUrl(currentLine.portrait)}
              alt={t(locale, currentLine.speakerKey)}
              className="w-full h-full object-contain drop-shadow-lg"
            />
          </div>

          <div className="flex-1 space-y-3 text-center sm:text-left">
            <div className="inline-block px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-300">
              {t(locale, currentLine.speakerKey)}
            </div>
            <p className="text-sm sm:text-base text-amber-50 leading-relaxed">
              “{t(locale, currentLine.textKey)}”
            </p>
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
          </div>
        </div>
      </div>
    </div>
  );
}
