import { Swords, Trophy } from 'lucide-react';
import { MAPS } from '../../data/maps';
import type { MapId } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

const TRAVEL_MAPS: MapId[] = ['ba_lang', 'thanh_thanh', 'kiem_cac', 'truong_bach', 'hoa_son'];

export function MapPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  const setPanel = useGameStore((s) => s.setPanel);
  const travelToMap = useGameStore((s) => s.travelToMap);
  const enterTongKim = useGameStore((s) => s.enterTongKim);
  const enterLoiDai = useGameStore((s) => s.enterLoiDai);

  if (!sim) return null;
  const p = sim.state.player;
  const nextLoiDaiTier = Math.max(1, p.loiDaiHighestTier + 1);

  return (
    <PanelShell title={t(locale, 'panel.map.title')} onClose={() => setPanel(null)} maxWidth="max-w-3xl">
      <div className="text-xs text-amber-200 bg-stone-900/80 rounded-lg px-3 py-2 border border-amber-300/20 flex items-center gap-2">
        <Trophy className="w-4 h-4 text-amber-400 shrink-0" />
        <span>
          {t(locale, 'panel.map.minhChuBadge', {
            tier: p.loiDaiHighestTier,
            merit: p.tongKimBestMerit,
          })}
        </span>
      </div>

      {/* Hub & 4 Field Maps */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {TRAVEL_MAPS.map((id) => {
          const m = MAPS[id];
          const isCur = sim.state.mapId === id;
          return (
            <div key={id} className="ink-paper-card rounded-xl p-3 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between">
                  <span className="font-bold text-sm text-amber-100">{t(locale, m.nameKey)}</span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-amber-300">
                    Lv.{m.minLevel}–{m.maxLevel}
                  </span>
                </div>
                <p className="text-xs text-amber-100/75 mt-1">{t(locale, m.descKey)}</p>
              </div>
              <button
                type="button"
                disabled={isCur}
                onClick={() => travelToMap(id)}
                className={`w-full py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                  isCur
                    ? 'bg-stone-800 text-stone-400'
                    : 'bg-amber-600/90 hover:bg-amber-500 text-stone-950'
                }`}
              >
                {t(locale, isCur ? 'panel.map.current' : 'panel.map.travel')}
              </button>
            </div>
          );
        })}
      </div>

      {/* Special Battlegrounds: Tống Kim & Hoa Sơn Luận Kiếm */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2 border-t border-amber-300/20">
        <div className="ink-paper-card rounded-xl p-3 border-red-500/40 flex flex-col justify-between gap-2">
          <div>
            <div className="font-bold text-sm text-red-300 flex items-center gap-1.5">
              <Swords className="w-4 h-4" />
              {t(locale, 'map.tong_kim.name')}
            </div>
            <p className="text-xs text-amber-100/75 mt-1">{t(locale, 'map.tong_kim.desc')}</p>
          </div>
          <button
            type="button"
            onClick={() => enterTongKim()}
            className="seal-btn w-full py-2 rounded-lg text-xs font-bold text-amber-50 cursor-pointer"
          >
            {t(locale, 'panel.map.enterTongKim')}
          </button>
        </div>

        <div className="ink-paper-card rounded-xl p-3 border-amber-400/40 flex flex-col justify-between gap-2">
          <div>
            <div className="font-bold text-sm text-amber-300 flex items-center gap-1.5">
              <Trophy className="w-4 h-4" />
              {t(locale, 'map.loi_dai.name')}
            </div>
            <p className="text-xs text-amber-100/75 mt-1">{t(locale, 'map.loi_dai.desc')}</p>
          </div>
          <div className="flex gap-2">
            {p.loiDaiHighestTier > 0 && (
              <button
                type="button"
                onClick={() => enterLoiDai(1)}
                className="px-2.5 py-2 rounded-lg bg-stone-800 text-xs font-bold text-amber-200 cursor-pointer"
              >
                B1
              </button>
            )}
            <button
              type="button"
              onClick={() => enterLoiDai(nextLoiDaiTier)}
              className="flex-1 py-2 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold cursor-pointer"
            >
              {t(locale, 'panel.map.enterLoiDai', { tier: nextLoiDaiTier })}
            </button>
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
