import { useState } from 'react';
import { DUNGEON_DIFF_MULT, DUNGEON_LIST } from '../../data/dungeons';
import { ENEMY_TEMPLATES } from '../../data/maps';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import type { DungeonDifficulty } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function DungeonPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const enterDungeon = useGameStore((s) => s.enterDungeon);
  const [difficulty, setDifficulty] = useState<DungeonDifficulty>('normal');

  if (!sim) return null;
  const p = sim.state.player;

  return (
    <PanelShell title={t(locale, 'dungeon.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      {/* Top Banner + Difficulty Selector */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-2 bg-stone-900/80 rounded-xl p-3 border border-amber-400/25">
        <span className="text-xs font-bold text-amber-200">
          🗝️ {t(locale, 'dungeon.keys', { count: p.dungeonKeys })}
        </span>
        <div className="flex gap-1.5">
          {(['normal', 'hard', 'hell'] as DungeonDifficulty[]).map((diff) => (
            <button
              key={diff}
              type="button"
              onClick={() => setDifficulty(diff)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border cursor-pointer ${
                difficulty === diff
                  ? diff === 'hell'
                    ? 'bg-red-700 border-red-400 text-white'
                    : diff === 'hard'
                      ? 'bg-amber-600 border-amber-300 text-stone-950'
                      : 'bg-emerald-700 border-emerald-400 text-white'
                  : 'bg-stone-950 text-amber-100/80 border-stone-700'
              }`}
            >
              {t(locale, DUNGEON_DIFF_MULT[diff].labelKey)}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Classic Illustrated Dungeons */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {DUNGEON_LIST.map((dg) => {
          const bossTpl = ENEMY_TEMPLATES[dg.bossTemplateId];
          const clears = p.dungeonClears[dg.id] ?? 0;
          return (
            <div
              key={dg.id}
              className="ink-paper-card rounded-2xl overflow-hidden flex flex-col justify-between border border-amber-400/30"
            >
              <div
                className="relative h-36 bg-cover bg-center flex items-end justify-between p-2.5"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(10,8,6,0.2) 0%, rgba(12,10,8,0.92) 100%), url('${resolveAssetUrl('assets/maps/dungeon.webp')}')`,
                }}
              >
                <div>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 font-bold">
                    Lv.{dg.minLevel}+
                  </span>
                  <div className="font-bold text-base text-amber-100 mt-1">{t(locale, dg.nameKey)}</div>
                </div>
                <img
                  src={resolveAssetUrl(`assets/enemies/${bossTpl.spriteKey}.webp`)}
                  alt={t(locale, bossTpl.nameKey)}
                  className="h-28 w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
                />
              </div>

              <div className="p-3 space-y-2 flex-1 flex flex-col justify-between">
                <p className="text-xs text-amber-100/80">{t(locale, dg.descKey)}</p>
                <div className="flex flex-wrap gap-1 text-[10px]">
                  <span className="px-1.5 py-0.5 rounded bg-purple-950/90 border border-purple-500/40 text-purple-200">
                    ✦ {t(locale, 'forge.tinhTier', { tier: DUNGEON_DIFF_MULT[difficulty].tinhTier })}
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-sky-950/90 border border-sky-500/40 text-sky-200">
                    💎 Gem
                  </span>
                  <span className="px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/40 text-emerald-200">
                    🌿 {t(locale, 'shop.ma_thao.name')}
                  </span>
                  {clears > 0 && (
                    <span className="px-1.5 py-0.5 rounded bg-amber-950/90 text-amber-300">
                      ✓ ×{clears}
                    </span>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => enterDungeon(dg.id, difficulty)}
                  className="seal-btn w-full py-2 rounded-xl text-xs font-bold text-amber-50 cursor-pointer"
                >
                  {t(locale, 'dungeon.enter')}
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
}
