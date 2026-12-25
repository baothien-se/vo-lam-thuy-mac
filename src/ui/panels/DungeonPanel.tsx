import { Sparkles } from 'lucide-react';
import { useState } from 'react';
import {
  DUNGEON_DIFF_MULT,
  DUNGEON_LIST,
  DUNGEON_MAP_ORDER,
  getDungeonDropOdds,
} from '../../data/dungeons';
import { ENEMY_TEMPLATES, MAPS } from '../../data/maps';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { RARITY_COLORS } from '../../game/render/inkPalette';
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
  const [selectedMap, setSelectedMap] = useState<'thanh_thanh' | 'kiem_cac' | 'truong_bach' | 'hoa_son'>('thanh_thanh');
  const [difficulty, setDifficulty] = useState<DungeonDifficulty>('normal');

  if (!sim) return null;
  const p = sim.state.player;
  const mapDungeons = DUNGEON_LIST.filter((d) => d.mapId === selectedMap);

  return (
    <PanelShell title={t(locale, 'dungeon.title')} onClose={() => setPanel(null)} maxWidth="max-w-5xl">
      {/* Top Bar: Keys, Pity Counter & Difficulty */}
      <div className="space-y-2 bg-stone-900/85 rounded-xl p-3 border border-amber-400/25">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-3 text-xs font-bold">
            <span className="text-amber-200">🗝️ {t(locale, 'dungeon.keys', { count: p.dungeonKeys })}</span>
            <span className="text-amber-400 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5" />
              {t(locale, 'dungeon.pityBar', { cur: p.dungeonPity })}
            </span>
          </div>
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

        {/* 4 Field Map Tabs (2 Unique Dungeons per Map!) */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 pt-1">
          {DUNGEON_MAP_ORDER.map((mId) => {
            const mDef = MAPS[mId];
            const active = selectedMap === mId;
            return (
              <button
                key={mId}
                type="button"
                onClick={() => setSelectedMap(mId)}
                className={`relative rounded-xl overflow-hidden border text-left px-2.5 py-2 transition cursor-pointer ${
                  active ? 'border-amber-300 ring-1 ring-amber-400' : 'border-stone-700 opacity-80 hover:opacity-100'
                }`}
                style={{
                  backgroundImage: `linear-gradient(90deg, rgba(12,10,8,0.88), rgba(12,10,8,0.55)), url('${resolveAssetUrl(mDef.bgImage)}')`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div className="text-xs font-bold text-amber-100 truncate">{t(locale, mDef.nameKey)}</div>
                <div className="text-[10px] text-amber-300/80">
                  Lv.{mDef.minLevel}–{mDef.maxLevel} • 2 {t(locale, 'menu.dungeon')}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2 Signature Dungeons for the Selected Map */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {mapDungeons.map((dg) => {
          const bossTpl = ENEMY_TEMPLATES[dg.bossTemplateId];
          const clears = p.dungeonClears[dg.id] ?? 0;
          const odds = getDungeonDropOdds(dg.id, difficulty);
          const mapBg = MAPS[dg.mapId].bgImage;

          return (
            <div
              key={dg.id}
              className="ink-paper-card rounded-2xl overflow-hidden flex flex-col justify-between border border-amber-400/35"
            >
              {/* Scenic Header + Boss Art */}
              <div
                className="relative h-36 bg-cover bg-center flex items-end justify-between p-3"
                style={{
                  backgroundImage: `linear-gradient(180deg, rgba(10,8,6,0.2) 0%, rgba(12,10,8,0.94) 100%), url('${resolveAssetUrl(mapBg)}')`,
                }}
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 font-bold">
                      Lv.{dg.minLevel}+
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-900/90 border border-emerald-400/50 text-emerald-200 font-bold">
                      {t(locale, dg.focusTagKey)}
                    </span>
                  </div>
                  <div className="font-bold text-base text-amber-100">{t(locale, dg.nameKey)}</div>
                  {clears > 0 && (
                    <span className="inline-block text-[10px] text-amber-300 font-bold">✓ ×{clears}</span>
                  )}
                </div>
                <img
                  src={resolveAssetUrl(`assets/enemies/${bossTpl.spriteKey}.webp`)}
                  alt={t(locale, bossTpl.nameKey)}
                  className="h-32 w-auto object-contain drop-shadow-[0_6px_12px_rgba(0,0,0,0.9)]"
                />
              </div>

              <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                <p className="text-xs text-amber-100/80">{t(locale, dg.descKey)}</p>

                {/* Unique Dungeon Mechanic Box */}
                <div className="rounded-xl bg-red-950/40 border border-amber-500/30 px-2.5 py-2">
                  <div className="text-[11px] font-bold text-amber-300">
                    ⚡ {t(locale, dg.mechanicNameKey)}
                  </div>
                  <div className="text-[10px] text-amber-100/75 mt-0.5">{t(locale, dg.mechanicDescKey)}</div>
                </div>

                {/* Transparent Rarity Drop-Rate Table */}
                <div className="space-y-1">
                  <div className="text-[10px] font-bold text-amber-200/80 uppercase tracking-wide">
                    {t(locale, 'dungeon.dropRates')}
                  </div>
                  <div className="grid grid-cols-4 gap-1 text-center text-[10px] font-bold">
                    {(['fine', 'rare', 'epic', 'legendary'] as const).map((r) => (
                      <div
                        key={r}
                        className="rounded-lg bg-stone-950/90 border py-1 px-1"
                        style={{ borderColor: `${RARITY_COLORS[r]}66`, color: RARITY_COLORS[r] }}
                      >
                        <div className="truncate">{t(locale, `rarity.${r}`)}</div>
                        <div className="text-xs">{odds[r]}%</div>
                      </div>
                    ))}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => enterDungeon(dg.id, difficulty)}
                  className="seal-btn w-full py-2.5 rounded-xl text-xs font-bold text-amber-50 cursor-pointer"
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
