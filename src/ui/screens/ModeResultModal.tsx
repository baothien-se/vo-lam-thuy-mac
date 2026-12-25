import { Trophy } from 'lucide-react';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from '../panels/PanelShell';

export function ModeResultModal() {
  const modeResult = useGameStore((s) => s.modeResult);
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const closeModeResult = useGameStore((s) => s.closeModeResult);

  if (!modeResult || !hud) return null;

  if (modeResult === 'tong_kim') {
    const tk = hud.tongKim;
    return (
      <PanelShell title={t(locale, 'result.tongKim.title')} onClose={() => closeModeResult(false)} maxWidth="max-w-md">
        <div className="text-center space-y-2">
          <Trophy className="w-10 h-10 text-amber-400 mx-auto" />
          <div className="text-lg font-bold text-amber-200">
            {tk.rankKey ? t(locale, tk.rankKey) : ''}
          </div>
          <div className="text-xs text-amber-100/80">
            {t(locale, 'hud.tongKimMerit', { merit: tk.merit })} • {t(locale, 'hud.songVsJin', { song: tk.songScore, jin: tk.jinScore })}
          </div>
          {tk.rewards && (
            <div className="ink-paper-card rounded-xl p-3 text-xs text-emerald-300 space-y-1">
              <div>EXP +{tk.rewards.exp} • 🪙 +{tk.rewards.silver} • ✦ +{tk.rewards.tinh} • ☯ +{tk.rewards.chanKhi}</div>
              {tk.rewards.item && (
                <div className="text-amber-300 font-bold">
                  + {t(locale, tk.rewards.item.nameKey)} ({t(locale, `rarity.${tk.rewards.item.rarity}`)})
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => closeModeResult(false)}
            className="seal-btn w-full py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
          >
            {t(locale, 'result.backToHub')}
          </button>
        </div>
      </PanelShell>
    );
  }

  if (modeResult === 'dungeon') {
    const dg = hud.dungeon;
    return (
      <PanelShell
        title={t(locale, dg.victory ? 'dungeon.victory' : 'dungeon.defeat')}
        onClose={() => closeModeResult(false)}
        maxWidth="max-w-md"
      >
        <div className="text-center space-y-3">
          <Trophy className={`w-10 h-10 mx-auto ${dg.victory ? 'text-amber-400' : 'text-stone-500'}`} />
          {dg.victory && dg.rank && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              <span className="px-3 py-0.5 rounded-full bg-amber-500 text-stone-950 text-xs font-bold">
                {t(locale, 'dungeon.rankLabel', { rank: dg.rank })}
              </span>
              {dg.rank === 'S' && (
                <span className="px-2 py-0.5 rounded-full bg-emerald-700 text-emerald-100 text-[11px] font-bold">
                  {t(locale, 'dungeon.sRankBonus')}
                </span>
              )}
              {dg.pityTriggered && (
                <span className="px-2 py-0.5 rounded-full bg-red-700 text-amber-100 text-[11px] font-bold">
                  ★ {t(locale, 'dungeon.pityHit')}
                </span>
              )}
            </div>
          )}
          {dg.rewards && (
            <div className="ink-paper-card rounded-xl p-3 text-xs text-emerald-300 space-y-1">
              <div>
                EXP +{dg.rewards.exp} • 🪙 +{dg.rewards.silver} • 💎 +{dg.rewards.knb} • 🏮 +{dg.rewards.thongBao} • ☯ +{dg.rewards.chanKhi}
              </div>
              <div>
                ✦ {t(locale, 'forge.tinhTier', { tier: dg.rewards.tinhTier })} ×{dg.rewards.tinhCount} • 🌿 +{dg.rewards.maThao} • 🪨 +{dg.rewards.tayLuyenDa}
              </div>
              {dg.rewards.gem && (
                <div className="text-sky-300 font-bold">
                  + 💎 {t(locale, `forge.gem.${dg.rewards.gem.kind}`)} Lv.{dg.rewards.gem.tier}
                </div>
              )}
              {dg.rewards.item && (
                <div className="text-amber-300 font-bold">
                  + {t(locale, dg.rewards.item.nameKey)} ({t(locale, `rarity.${dg.rewards.item.rarity}`)})
                </div>
              )}
              {dg.rewards.bonusItem && (
                <div className="text-rose-300 font-bold">
                  ★ [S] + {t(locale, dg.rewards.bonusItem.nameKey)} ({t(locale, `rarity.${dg.rewards.bonusItem.rarity}`)})
                </div>
              )}
            </div>
          )}
          <button
            type="button"
            onClick={() => closeModeResult(false)}
            className="seal-btn w-full py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
          >
            {t(locale, 'result.backToHub')}
          </button>
        </div>
      </PanelShell>
    );
  }

  const ld = hud.loiDai;
  return (
    <PanelShell
      title={t(locale, ld.victory ? 'result.loiDai.victory' : 'result.loiDai.defeat')}
      onClose={() => closeModeResult(false)}
      maxWidth="max-w-md"
    >
      <div className="text-center space-y-3">
        <Trophy className={`w-10 h-10 mx-auto ${ld.victory ? 'text-amber-400' : 'text-stone-500'}`} />
        {ld.rewards && (
          <div className="ink-paper-card rounded-xl p-3 text-xs text-emerald-300 space-y-1">
            <div>EXP +{ld.rewards.exp} • 🪙 +{ld.rewards.silver} • ✦ +{ld.rewards.tinh} • ☯ +{ld.rewards.chanKhi}</div>
            {ld.rewards.item && (
              <div className="text-amber-300 font-bold">+ {t(locale, ld.rewards.item.nameKey)}</div>
            )}
          </div>
        )}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => closeModeResult(false)}
            className="flex-1 py-2.5 rounded-xl bg-stone-800 text-xs font-bold text-amber-100 cursor-pointer"
          >
            {t(locale, 'result.backToHub')}
          </button>
          {ld.victory && (
            <button
              type="button"
              onClick={() => closeModeResult(true)}
              className="flex-1 seal-btn py-2.5 rounded-xl text-xs font-bold text-amber-50 cursor-pointer"
            >
              {t(locale, 'result.nextTier')}
            </button>
          )}
        </div>
      </div>
    </PanelShell>
  );
}
