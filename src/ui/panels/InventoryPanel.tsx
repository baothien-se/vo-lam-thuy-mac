import { Hammer, Sparkles, Trash2 } from 'lucide-react';
import { ELEMENT_COLORS, RARITY_COLORS } from '../../game/render/inkPalette';
import {
  ALL_EQUIP_SLOTS,
  EQUIP_ACTIVATOR_SLOT,
  GENERATED_BY_MAP,
  isHiddenStatActive,
} from '../../game/sim/elements';
import { getEnhanceCost } from '../../game/sim/loot';
import type { ItemStatKey, StatLine } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

function formatStat(stat: ItemStatKey, value: number, enhanceLevel = 0, isHidden = false): string {
  const mult = isHidden ? 1 + enhanceLevel * 0.05 : 1 + enhanceLevel * 0.1;
  const v = value * mult;
  if (stat === 'critRate' || stat === 'critDmg' || stat === 'lifesteal' || stat === 'elemRes' || stat === 'cdReduction') {
    return `+${Math.round(v * 100)}%`;
  }
  return `+${Math.round(v)}`;
}

export function InventoryPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const equipItem = useGameStore((s) => s.equipItem);
  const enhanceItem = useGameStore((s) => s.enhanceItem);
  const salvageLow = useGameStore((s) => s.salvageLow);

  if (!sim) return null;
  const p = sim.state.player;

  const renderStatLine = (line: StatLine, enhanceLevel: number, isHidden = false) => (
    <span>
      {t(locale, `stat.${line.stat}`)} {formatStat(line.stat, line.value, enhanceLevel, isHidden)}
    </span>
  );

  return (
    <PanelShell title={t(locale, 'panel.inventory.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      <div className="text-[11px] text-amber-200/80 bg-stone-900/70 rounded-lg px-3 py-2 border border-amber-300/15 flex flex-wrap justify-between gap-2">
        <span>{t(locale, 'element.generateHint')}</span>
        <span className="font-bold text-amber-300">
          🪙 {p.silver} • ✦ {p.huyenTinh}
        </span>
      </div>

      {/* Equipped 6 Slots with Kích Ẩn Indicators */}
      <div>
        <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
          {t(locale, 'panel.inventory.equipped')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {ALL_EQUIP_SLOTS.map((slot) => {
            const item = p.equipment[slot];
            const activatorSlot = EQUIP_ACTIVATOR_SLOT[slot];
            const hiddenOn = isHiddenStatActive(slot, p.equipment);
            const neededElem = item ? GENERATED_BY_MAP[item.element] : null;
            const cost = item && item.enhanceLevel < 12 ? getEnhanceCost(item.enhanceLevel) : null;

            return (
              <div
                key={slot}
                className={`ink-paper-card rounded-xl p-2.5 flex flex-col justify-between gap-1.5 ${
                  hiddenOn ? 'ring-1 ring-amber-400/70' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-1">
                  <span className="text-[10px] uppercase text-amber-200/65 font-bold">
                    {t(locale, `slot.${slot}`)}
                  </span>
                  {item && (
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded text-stone-950"
                      style={{ backgroundColor: ELEMENT_COLORS[item.element].main }}
                    >
                      {t(locale, `element.${item.element}`)}
                    </span>
                  )}
                </div>

                {item ? (
                  <>
                    <div className="font-bold text-xs sm:text-sm flex items-center gap-1" style={{ color: RARITY_COLORS[item.rarity] }}>
                      <span>{t(locale, item.nameKey)}</span>
                      {item.enhanceLevel > 0 && <span className="text-amber-300">+{item.enhanceLevel}</span>}
                    </div>
                    <div className="text-[11px] text-amber-50/90 space-y-0.5">
                      {item.mainStats.map((st, idx) => (
                        <div key={idx}>{renderStatLine(st, item.enhanceLevel)}</div>
                      ))}
                      <div
                        className={`flex items-center gap-1 pt-0.5 ${
                          hiddenOn ? 'text-amber-300 font-bold' : 'text-stone-500'
                        }`}
                      >
                        <Sparkles className="w-3 h-3 shrink-0" />
                        <span>{renderStatLine(item.hiddenStat, item.enhanceLevel, true)}</span>
                      </div>
                      <div className="text-[10px] text-amber-200/70">
                        {hiddenOn
                          ? `✦ ${t(locale, 'panel.inventory.hiddenActive')}`
                          : t(locale, 'panel.inventory.hiddenInactive', {
                              elem: t(locale, `element.${neededElem!}`),
                              slot: t(locale, `slot.${activatorSlot}`),
                            })}
                      </div>
                    </div>
                    {cost ? (
                      <div className="pt-1 border-t border-amber-200/10 flex items-center justify-between gap-2">
                        <span className="text-[10px] text-amber-100/70">
                          🪙{cost.silver} ✦{cost.tinh} ({Math.round(cost.baseRate * 100)}%)
                        </span>
                        <button
                          type="button"
                          onClick={() => enhanceItem(item.id)}
                          className="px-2 py-1 rounded bg-amber-600/85 hover:bg-amber-500 text-stone-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Hammer className="w-3 h-3" />
                          {t(locale, 'panel.inventory.enhance')}
                        </button>
                      </div>
                    ) : (
                      <div className="text-[10px] text-amber-400 font-bold">
                        {t(locale, 'panel.inventory.maxEnhance')}
                      </div>
                    )}
                  </>
                ) : (
                  <div className="text-xs text-stone-500 py-4 text-center">—</div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Bag Items */}
      <div>
        <div className="flex items-center justify-between gap-2 mb-2">
          <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider">
            {t(locale, 'panel.inventory.bag', { count: p.inventory.length })}
          </h3>
          {p.inventory.length > 0 && (
            <button
              type="button"
              onClick={() => salvageLow('rare')}
              className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 border border-amber-300/30 text-[11px] font-bold text-amber-200 flex items-center gap-1 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              {t(locale, 'panel.inventory.salvageLow')}
            </button>
          )}
        </div>

        {p.inventory.length === 0 ? (
          <p className="text-xs text-stone-400 py-4 text-center">{t(locale, 'panel.inventory.empty')}</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {p.inventory.map((item) => (
              <div key={item.id} className="ink-paper-card rounded-xl p-2.5 flex flex-col justify-between gap-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="font-bold text-xs" style={{ color: RARITY_COLORS[item.rarity] }}>
                    {t(locale, item.nameKey)}
                    {item.enhanceLevel > 0 ? ` +${item.enhanceLevel}` : ''}
                  </span>
                  <span
                    className="text-[10px] font-bold px-1.5 py-0.5 rounded text-stone-950"
                    style={{ backgroundColor: ELEMENT_COLORS[item.element].main }}
                  >
                    {t(locale, `element.${item.element}`)}
                  </span>
                </div>
                <div className="text-[10px] text-amber-100/75">
                  {t(locale, `slot.${item.slot}`)} • {t(locale, `rarity.${item.rarity}`)}
                </div>
                <div className="text-[11px] text-amber-50/90 space-y-0.5">
                  {item.mainStats.map((st, idx) => (
                    <div key={idx}>{renderStatLine(st, item.enhanceLevel)}</div>
                  ))}
                  <div className="text-amber-300/80 text-[10px]">
                    ✦ {renderStatLine(item.hiddenStat, item.enhanceLevel, true)}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => equipItem(item.id)}
                  className="mt-1 w-full py-1 rounded bg-emerald-700/80 hover:bg-emerald-600 text-xs font-bold text-white cursor-pointer"
                >
                  {t(locale, 'panel.inventory.equip')}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </PanelShell>
  );
}
