import { Flame, Gem, Hammer, RefreshCw, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { ELEMENT_COLORS, RARITY_COLORS } from '../../game/render/inkPalette';
import {
  ALL_EQUIP_SLOTS,
  EQUIP_ACTIVATOR_SLOT,
  GENERATED_BY_MAP,
  isHiddenStatActive,
} from '../../game/sim/elements';
import { getEnhanceCost } from '../../game/sim/loot';
import { getEnhanceMultiplier } from '../../game/sim/stats';
import type { EquipSlot, GemKind, ItemStatKey, StatLine } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

function formatStat(stat: ItemStatKey, value: number, enhanceLevel = 0, isHidden = false): string {
  const mult = isHidden ? 1 + enhanceLevel * 0.06 : getEnhanceMultiplier(enhanceLevel);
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
  const fuseHuyenTinh = useGameStore((s) => s.fuseHuyenTinh);
  const socketGem = useGameStore((s) => s.socketGem);
  const unsocketGem = useGameStore((s) => s.unsocketGem);
  const fuseGems = useGameStore((s) => s.fuseGems);
  const reforgeEquipment = useGameStore((s) => s.reforgeEquipment);
  const salvageLow = useGameStore((s) => s.salvageLow);

  const [tab, setTab] = useState<'enhance' | 'fuse' | 'gems' | 'reforge'>('enhance');
  const [selectedSlot, setSelectedSlot] = useState<EquipSlot>('vu_khi');

  if (!sim) return null;
  const p = sim.state.player;
  const selectedItem = p.equipment[selectedSlot] ?? p.equipment.vu_khi ?? null;

  const renderStatLine = (line: StatLine, enhanceLevel: number, isHidden = false) => (
    <span>
      {t(locale, `stat.${line.stat}`)} {formatStat(line.stat, line.value, enhanceLevel, isHidden)}
    </span>
  );

  return (
    <PanelShell title={t(locale, 'panel.inventory.title')} onClose={() => setPanel(null)} maxWidth="max-w-5xl">
      {/* Forge Sub-Navigation + Currency Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/80 rounded-xl p-2 border border-amber-400/20">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['enhance', 'forge.tab.enhance', Hammer],
              ['fuse', 'forge.tab.fuse', Flame],
              ['gems', 'forge.tab.gems', Gem],
              ['reforge', 'forge.tab.reforge', RefreshCw],
            ] as const
          ).map(([id, key, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
                tab === id ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100 hover:bg-stone-700'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {t(locale, key)}
            </button>
          ))}
        </div>
        <div className="text-xs font-bold text-amber-300">
          🪙 {p.silver} • 💎 {p.knb} • 🪨 {p.tayLuyenDa}
        </div>
      </div>

      {/* TAB 1: Equipped + Enhance (+15) + Bag */}
      {tab === 'enhance' && (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {ALL_EQUIP_SLOTS.map((slot) => {
              const item = p.equipment[slot];
              const activatorSlot = EQUIP_ACTIVATOR_SLOT[slot];
              const hiddenOn = isHiddenStatActive(slot, p.equipment);
              const neededElem = item ? GENERATED_BY_MAP[item.element] : null;
              const cost = item && item.enhanceLevel < 15 ? getEnhanceCost(item.enhanceLevel) : null;

              return (
                <div
                  key={slot}
                  className={`ink-paper-card rounded-xl p-2.5 flex flex-col justify-between gap-1.5 ${
                    hiddenOn ? 'ring-1 ring-amber-400/80' : ''
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    {item?.weaponArt ? (
                      <img
                        src={resolveAssetUrl(`assets/weapons/${item.weaponArt}.webp`)}
                        alt={t(locale, item.nameKey)}
                        className="w-14 h-14 rounded-xl object-cover border-2 shrink-0"
                        style={{ borderColor: RARITY_COLORS[item.rarity] }}
                      />
                    ) : (
                      <div className="w-12 h-12 rounded-xl bg-stone-950 border border-amber-300/25 flex items-center justify-center text-lg shrink-0">
                        {slot === 'vu_khi' ? '⚔️' : slot === 'y_phuc' ? '🥋' : slot === 'mu' ? '👑' : slot === 'ho_uyen' ? '🛡️' : slot === 'hai' ? '🥾' : '📿'}
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-[10px] uppercase text-amber-200/65 font-bold">
                          {t(locale, `slot.${slot}`)}
                        </span>
                        {item && (
                          <span
                            className="text-[10px] font-bold px-1.5 rounded text-stone-950"
                            style={{ backgroundColor: ELEMENT_COLORS[item.element].main }}
                          >
                            {t(locale, `element.${item.element}`)}
                          </span>
                        )}
                      </div>
                      {item ? (
                        <>
                          <div className="font-bold text-xs sm:text-sm truncate" style={{ color: RARITY_COLORS[item.rarity] }}>
                            {t(locale, item.nameKey)} {item.enhanceLevel > 0 ? `+${item.enhanceLevel}` : ''}
                          </div>
                          <div className="text-[11px] text-amber-50/90 space-y-0.5 mt-0.5">
                            {item.mainStats.map((st, idx) => (
                              <div key={idx}>{renderStatLine(st, item.enhanceLevel)}</div>
                            ))}
                            <div className={`flex items-center gap-1 ${hiddenOn ? 'text-amber-300 font-bold' : 'text-stone-500'}`}>
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>{renderStatLine(item.hiddenStat, item.enhanceLevel, true)}</span>
                            </div>
                          </div>
                        </>
                      ) : (
                        <div className="text-xs text-stone-500 py-2">—</div>
                      )}
                    </div>
                  </div>

                  {item && (
                    <>
                      {/* 3 Gem Socket Pips */}
                      <div className="flex items-center justify-between text-[10px] pt-1 border-t border-amber-200/10">
                        <div className="flex gap-1">
                          {(item.sockets ?? [null, null, null]).map((g, gi) => (
                            <span
                              key={gi}
                              className={`px-1.5 py-0.5 rounded border text-[9px] font-bold ${
                                g
                                  ? g.kind === 'ruby'
                                    ? 'bg-red-950 border-red-400 text-red-200'
                                    : g.kind === 'jade'
                                      ? 'bg-emerald-950 border-emerald-400 text-emerald-200'
                                      : 'bg-sky-950 border-sky-400 text-sky-200'
                                  : 'bg-stone-950 border-stone-700 text-stone-500'
                              }`}
                            >
                              {g ? `💎${g.tier}` : '○'}
                            </span>
                          ))}
                        </div>
                        <span className="text-amber-200/70 truncate">
                          {hiddenOn
                            ? `✦ ${t(locale, 'panel.inventory.hiddenActive')}`
                            : `${t(locale, `element.${neededElem!}`)}@${t(locale, `slot.${activatorSlot}`)}`}
                        </span>
                      </div>

                      {cost ? (
                        <div className="flex items-center justify-between gap-2 pt-1">
                          <span className="text-[10px] text-amber-100/75">
                            🪙{cost.silver} • ✦Lv{cost.tinhTier}×{cost.tinh} ({Math.round(cost.baseRate * 100)}%)
                          </span>
                          <button
                            type="button"
                            onClick={() => enhanceItem(item.id)}
                            className="px-2.5 py-1 rounded bg-amber-600 hover:bg-amber-500 text-stone-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                          >
                            <Hammer className="w-3 h-3" />
                            +{item.enhanceLevel + 1}
                          </button>
                        </div>
                      ) : (
                        <div className="text-[10px] text-amber-400 font-bold">MAX +15</div>
                      )}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {/* Bag Items */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-bold text-amber-300 uppercase">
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
                  <div key={item.id} className="ink-paper-card rounded-xl p-2.5 flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      {item.weaponArt && (
                        <img
                          src={resolveAssetUrl(`assets/weapons/${item.weaponArt}.webp`)}
                          alt={t(locale, item.nameKey)}
                          className="w-11 h-11 rounded-lg object-cover border shrink-0"
                          style={{ borderColor: RARITY_COLORS[item.rarity] }}
                        />
                      )}
                      <div className="min-w-0">
                        <div className="font-bold text-xs truncate" style={{ color: RARITY_COLORS[item.rarity] }}>
                          {t(locale, item.nameKey)} {item.enhanceLevel > 0 ? `+${item.enhanceLevel}` : ''}
                        </div>
                        <div className="text-[10px] text-amber-100/75">
                          {t(locale, `element.${item.element}`)} • {renderStatLine(item.mainStats[0], item.enhanceLevel)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => equipItem(item.id)}
                      className="px-2.5 py-1.5 rounded bg-emerald-700 hover:bg-emerald-600 text-xs font-bold text-white shrink-0 cursor-pointer"
                    >
                      {t(locale, 'panel.inventory.equip')}
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </>
      )}

      {/* TAB 2: Huyền Tinh Fusion (Lv 1 -> Lv 5) */}
      {tab === 'fuse' && (
        <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
          {([1, 2, 3, 4, 5] as const).map((tier) => {
            const count = p.huyenTinhTiers[tier - 1] ?? 0;
            return (
              <div key={tier} className="ink-paper-card rounded-xl p-3 text-center space-y-2">
                <div className="text-2xl">✦</div>
                <div className="text-xs font-bold text-purple-200">{t(locale, 'forge.tinhTier', { tier })}</div>
                <div className="text-xl font-bold text-amber-300">×{count}</div>
                {tier < 5 && (
                  <button
                    type="button"
                    disabled={count < 3}
                    onClick={() => fuseHuyenTinh(tier as 1 | 2 | 3 | 4)}
                    className="seal-btn w-full py-1.5 rounded-lg text-[11px] font-bold text-amber-50 disabled:opacity-35 cursor-pointer"
                  >
                    {t(locale, 'forge.fuseBtn', { next: tier + 1 })}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* TAB 3: Gem Socketing & Gem Fusion */}
      {tab === 'gems' && (
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {ALL_EQUIP_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={!p.equipment[s]}
                onClick={() => setSelectedSlot(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-30 ${
                  selectedSlot === s ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100'
                }`}
              >
                {t(locale, `slot.${s}`)}
              </button>
            ))}
          </div>

          {selectedItem && (
            <div className="ink-paper-card rounded-xl p-3 space-y-2.5">
              <div className="text-sm font-bold" style={{ color: RARITY_COLORS[selectedItem.rarity] }}>
                {t(locale, selectedItem.nameKey)} +{selectedItem.enhanceLevel}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {([0, 1, 2] as const).map((si) => {
                  const g = selectedItem.sockets[si];
                  return (
                    <div key={si} className="bg-stone-950/80 rounded-xl p-2.5 text-center border border-amber-300/20 space-y-1.5">
                      <div className="text-xs font-bold text-amber-200">
                        {g ? `💎 ${t(locale, `forge.gem.${g.kind}`)} ${t(locale, 'forge.gemTier', { tier: g.tier })}` : t(locale, 'forge.socketEmpty')}
                      </div>
                      {g ? (
                        <button
                          type="button"
                          onClick={() => unsocketGem(selectedItem.id, si)}
                          className="px-2.5 py-1 rounded bg-stone-800 text-[11px] text-red-300 cursor-pointer"
                        >
                          {t(locale, 'forge.socketRemove')}
                        </button>
                      ) : (
                        p.gems.length > 0 && (
                          <button
                            type="button"
                            onClick={() => socketGem(selectedItem.id, si, 0)}
                            className="px-2.5 py-1 rounded bg-emerald-700 text-[11px] font-bold text-white cursor-pointer"
                          >
                            {t(locale, 'forge.socketInsert')}
                          </button>
                        )
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Gem Pouch + 3->1 Fusion */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            {(['ruby', 'jade', 'sapphire'] as GemKind[]).map((kind) => {
              const t1Count = p.gems.filter((g) => g.kind === kind && g.tier === 1).length;
              const t2Count = p.gems.filter((g) => g.kind === kind && g.tier === 2).length;
              const allCount = p.gems.filter((g) => g.kind === kind).length;
              return (
                <div key={kind} className="ink-paper-card rounded-xl p-3 space-y-2">
                  <div className="text-xs font-bold text-amber-200">
                    💎 {t(locale, `forge.gem.${kind}`)} ({allCount})
                  </div>
                  <div className="text-[11px] text-amber-100/75">
                    Lv.1: {t1Count} • Lv.2: {t2Count}
                  </div>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      disabled={t1Count < 3}
                      onClick={() => fuseGems(kind, 1)}
                      className="flex-1 py-1 rounded bg-amber-600 text-stone-950 text-[11px] font-bold disabled:opacity-35 cursor-pointer"
                    >
                      3×Lv1 → Lv2
                    </button>
                    <button
                      type="button"
                      disabled={t2Count < 3}
                      onClick={() => fuseGems(kind, 2)}
                      className="flex-1 py-1 rounded bg-purple-700 text-white text-[11px] font-bold disabled:opacity-35 cursor-pointer"
                    >
                      3×Lv2 → Lv3
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 4: Reforge Element & Stats */}
      {tab === 'reforge' && (
        <div className="space-y-3">
          <div className="text-xs text-amber-200 font-bold">
            🪨 {t(locale, 'forge.tayLuyenCount', { count: p.tayLuyenDa })} • {t(locale, 'element.generateHint')}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {ALL_EQUIP_SLOTS.map((s) => (
              <button
                key={s}
                type="button"
                disabled={!p.equipment[s]}
                onClick={() => setSelectedSlot(s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer disabled:opacity-30 ${
                  selectedSlot === s ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100'
                }`}
              >
                {t(locale, `slot.${s}`)}
              </button>
            ))}
          </div>
          {selectedItem && (
            <div className="ink-paper-card rounded-xl p-4 space-y-3">
              <div className="flex items-center gap-3">
                {selectedItem.weaponArt && (
                  <img
                    src={resolveAssetUrl(`assets/weapons/${selectedItem.weaponArt}.webp`)}
                    alt="weapon"
                    className="w-16 h-16 rounded-xl object-cover border-2"
                    style={{ borderColor: RARITY_COLORS[selectedItem.rarity] }}
                  />
                )}
                <div>
                  <div className="font-bold text-base" style={{ color: RARITY_COLORS[selectedItem.rarity] }}>
                    {t(locale, selectedItem.nameKey)} +{selectedItem.enhanceLevel}
                  </div>
                  <div className="flex items-center gap-2 mt-1 text-xs">
                    <span
                      className="px-2 py-0.5 rounded font-bold text-stone-950"
                      style={{ backgroundColor: ELEMENT_COLORS[selectedItem.element].main }}
                    >
                      {t(locale, `element.${selectedItem.element}`)}
                    </span>
                    <span className="text-amber-100/80">
                      {selectedItem.mainStats.map((s) => `${t(locale, `stat.${s.stat}`)} ${formatStat(s.stat, s.value, selectedItem.enhanceLevel)}`).join(' • ')}
                    </span>
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => reforgeEquipment(selectedItem.id, 'element')}
                  className="py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold cursor-pointer"
                >
                  {t(locale, 'forge.reforgeElem')}
                </button>
                <button
                  type="button"
                  onClick={() => reforgeEquipment(selectedItem.id, 'stats')}
                  className="seal-btn py-2 rounded-xl text-xs font-bold text-amber-50 cursor-pointer"
                >
                  {t(locale, 'forge.reforgeStats')}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </PanelShell>
  );
}
