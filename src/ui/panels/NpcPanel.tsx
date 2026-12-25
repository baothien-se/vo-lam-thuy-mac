import { SHOP_ITEMS } from '../../data/progression';
import { SECT_LIST } from '../../data/sects';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { getActiveQuest } from '../../game/sim/quests';
import { getAlignmentBranch } from '../../game/sim/stats';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function NpcPanel() {
  const activeNpc = useGameStore((s) => s.activeNpc);
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const openNpc = useGameStore((s) => s.openNpc);
  const setPanel = useGameStore((s) => s.setPanel);
  const buyShopItem = useGameStore((s) => s.buyShopItem);
  const changeSect = useGameStore((s) => s.changeSect);
  const claimQuest = useGameStore((s) => s.claimQuest);

  if (!activeNpc || !sim) return null;
  const p = sim.state.player;
  const isRighteous = getAlignmentBranch(p.alignment) === 'righteous';
  const q = getActiveQuest(p);

  return (
    <PanelShell title={t(locale, `npc.${activeNpc}.name`)} onClose={() => openNpc(null)} maxWidth="max-w-xl">
      <p className="text-xs sm:text-sm italic text-amber-100/90 bg-stone-900/75 p-3 rounded-xl border border-amber-300/20">
        “{t(locale, `npc.${activeNpc}.greet`)}”
      </p>

      {activeNpc === 'da_tau' && (
        <div className="ink-paper-card rounded-xl p-3 space-y-2">
          <div className="flex items-center justify-between text-sm font-bold text-amber-200">
            <span>{t(locale, q.titleKey)}</span>
            <span>{p.questProgress}/{q.targetCount}</span>
          </div>
          <p className="text-xs text-amber-100/80">{t(locale, q.descKey)}</p>
          <div className="text-xs text-emerald-300">
            EXP +{q.rewardExp} • 🪙 +{q.rewardSilver} • ✦ +{q.rewardTinh} • ☯ +{q.rewardChanKhi}
          </div>
          <button
            type="button"
            disabled={p.questProgress < q.targetCount}
            onClick={() => claimQuest()}
            className="seal-btn w-full py-2 rounded-lg text-xs font-bold text-amber-50 disabled:opacity-40 cursor-pointer"
          >
            {t(locale, 'hud.claimQuest')}
          </button>
        </div>
      )}

      {activeNpc === 'tho_ren' && (
        <button
          type="button"
          onClick={() => setPanel('inventory')}
          className="seal-btn w-full py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
        >
          {t(locale, 'panel.inventory.title')}
        </button>
      )}

      {activeNpc === 'xa_phu' && (
        <button
          type="button"
          onClick={() => setPanel('map')}
          className="seal-btn w-full py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
        >
          {t(locale, 'panel.map.title')}
        </button>
      )}

      {activeNpc === 'duoc_su' && (
        <div className="space-y-2">
          <div className="flex justify-between text-xs text-amber-200">
            <span>🪙 {p.silver}</span>
            {isRighteous && <span className="text-sky-300 font-bold">{t(locale, 'panel.npc.discount')}</span>}
          </div>
          {SHOP_ITEMS.map((item) => {
            const price = Math.round(item.price * (isRighteous ? 0.85 : 1));
            return (
              <div key={item.id} className="ink-paper-card rounded-xl p-3 flex items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-bold text-amber-100">{t(locale, item.nameKey)}</div>
                  <div className="text-xs text-amber-100/75">{t(locale, item.descKey)}</div>
                </div>
                <button
                  type="button"
                  onClick={() => buyShopItem(item.id)}
                  className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold shrink-0 cursor-pointer"
                >
                  {t(locale, 'panel.npc.buy', { price })}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {activeNpc === 'chuong_mon' && (
        <div className="space-y-2">
          {SECT_LIST.map((sect) => {
            const cur = p.sect === sect.id;
            return (
              <div key={sect.id} className="ink-paper-card rounded-xl p-2.5 flex items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-1.5">
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded text-stone-950"
                      style={{ backgroundColor: ELEMENT_COLORS[sect.element].main }}
                    >
                      {t(locale, `element.${sect.element}`)}
                    </span>
                    <span className="text-sm font-bold text-amber-100">{t(locale, sect.nameKey)}</span>
                  </div>
                  <div className="text-[11px] text-amber-100/70 mt-0.5">{t(locale, sect.roleKey)}</div>
                </div>
                <button
                  type="button"
                  disabled={cur}
                  onClick={() => changeSect(sect.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    cur ? 'bg-stone-800 text-stone-400' : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                  }`}
                >
                  {t(locale, cur ? 'panel.npc.currentSect' : 'panel.npc.switchSect')}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </PanelShell>
  );
}
