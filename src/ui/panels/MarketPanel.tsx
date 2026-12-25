import { RefreshCw, Tag } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { ELEMENT_COLORS, RARITY_COLORS } from '../../game/render/inkPalette';
import { estimatePlayerSalePrice } from '../../game/sim/market';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function MarketPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  useGameStore((s) => s.hud);
  const setPanel = useGameStore((s) => s.setPanel);
  const refreshMarket = useGameStore((s) => s.refreshMarket);
  const buyMarketListing = useGameStore((s) => s.buyMarketListing);
  const listItemOnMarket = useGameStore((s) => s.listItemOnMarket);
  const claimMarketSale = useGameStore((s) => s.claimMarketSale);
  const [tab, setTab] = useState<'buy' | 'sell'>('buy');

  if (!sim) return null;
  const p = sim.state.player;
  const market = sim.state.market;

  return (
    <PanelShell title={t(locale, 'market.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/80 rounded-xl px-3 py-2 border border-amber-400/25">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setTab('buy')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'buy' ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100'
            }`}
          >
            {t(locale, 'market.buyTab')}
          </button>
          <button
            type="button"
            onClick={() => setTab('sell')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === 'sell' ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100'
            }`}
          >
            {t(locale, 'market.sellTab')} ({market.playerListings.length})
          </button>
        </div>
        <div className="flex items-center gap-3 text-xs font-bold">
          <span className="text-amber-300">🪙 {p.silver} • 💎 {p.knb}</span>
          {tab === 'buy' && (
            <button
              type="button"
              onClick={() => refreshMarket(true)}
              className="px-2.5 py-1 rounded-lg bg-stone-800 hover:bg-stone-700 text-amber-200 flex items-center gap-1 cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              {t(locale, 'market.refresh')}
            </button>
          )}
        </div>
      </div>

      {tab === 'buy' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {market.listings.map((l) => {
            const title =
              l.kind === 'item' && l.item
                ? t(locale, l.item.nameKey)
                : l.kind === 'gem' && l.gem
                  ? `${t(locale, `forge.gem.${l.gem.kind}`)} ${t(locale, 'forge.gemTier', { tier: l.gem.tier })}`
                  : l.kind === 'tinh'
                    ? `${t(locale, 'forge.tinhTier', { tier: l.tinhTier ?? 1 })} ×${l.amount}`
                    : l.kind === 'ma_thao'
                      ? `${t(locale, 'shop.ma_thao.name')} ×${l.amount}`
                      : l.kind === 'tay_luyen'
                        ? `${t(locale, 'shop.tay_luyen.name')} ×${l.amount}`
                        : `${t(locale, 'shop.dungeon_key.name')} ×${l.amount}`;

            return (
              <div key={l.id} className="ink-paper-card rounded-xl p-3 flex flex-col justify-between gap-2 relative">
                {l.isBargain && !l.sold && (
                  <span className="absolute top-2 right-2 px-1.5 py-0.5 rounded bg-red-600 text-[9px] font-bold text-white flex items-center gap-0.5">
                    <Tag className="w-2.5 h-2.5" />
                    {t(locale, 'market.bargain')}
                  </span>
                )}
                <div className="flex items-center gap-2.5">
                  {l.item?.weaponArt ? (
                    <img
                      src={resolveAssetUrl(`assets/weapons/${l.item.weaponArt}.webp`)}
                      alt={title}
                      className="w-12 h-12 rounded-lg object-cover border border-amber-400/40 shrink-0"
                    />
                  ) : (
                    <div className="w-12 h-12 rounded-lg bg-stone-900 border border-amber-300/25 flex items-center justify-center text-xl shrink-0">
                      {l.kind === 'gem' ? '💎' : l.kind === 'tinh' ? '✦' : l.kind === 'ma_thao' ? '🌿' : l.kind === 'dungeon_key' ? '🗝️' : '⚔️'}
                    </div>
                  )}
                  <div className="min-w-0 pr-10">
                    <div
                      className="font-bold text-xs truncate"
                      style={{ color: l.item ? RARITY_COLORS[l.item.rarity] : '#fde68a' }}
                    >
                      {title}
                    </div>
                    {l.item && (
                      <div className="flex items-center gap-1 mt-1">
                        <span
                          className="text-[9px] font-bold px-1.5 rounded text-stone-950"
                          style={{ backgroundColor: ELEMENT_COLORS[l.item.element].main }}
                        >
                          {t(locale, `element.${l.item.element}`)}
                        </span>
                        <span className="text-[10px] text-amber-100/70">Lv.{l.item.levelReq}</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={l.sold}
                  onClick={() => buyMarketListing(l.id)}
                  className={`w-full py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                    l.sold
                      ? 'bg-stone-800 text-stone-500'
                      : l.currency === 'knb'
                        ? 'seal-btn text-amber-50'
                        : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                  }`}
                >
                  {l.sold
                    ? t(locale, 'market.sold')
                    : `${t(locale, 'market.buy')} (${l.currency === 'knb' ? '💎' : '🪙'} ${l.price})`}
                </button>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-4">
          {/* Active Player Consignments */}
          {market.playerListings.length === 0 ? (
            <p className="text-xs text-stone-400 text-center py-2">{t(locale, 'market.noListings')}</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {market.playerListings.map((pl) => (
                <div key={pl.id} className="ink-paper-card rounded-xl p-2.5 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold" style={{ color: RARITY_COLORS[pl.item.rarity] }}>
                      {t(locale, pl.item.nameKey)} {pl.item.enhanceLevel > 0 ? `+${pl.item.enhanceLevel}` : ''}
                    </div>
                    <div className="text-[11px] text-amber-200">
                      {pl.currency === 'knb' ? '💎' : '🪙'} {pl.askPrice}
                    </div>
                  </div>
                  {pl.sold ? (
                    <button
                      type="button"
                      onClick={() => claimMarketSale(pl.id)}
                      className="seal-btn px-3 py-1.5 rounded-lg text-xs font-bold text-amber-50 cursor-pointer"
                    >
                      {t(locale, 'market.claimSale', { price: pl.askPrice })}
                    </button>
                  ) : (
                    <span className="text-[11px] text-amber-200/70">
                      {t(locale, 'market.selling', { sec: Math.ceil(pl.remainingSec) })}
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Bag items eligible to consign */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {p.inventory.map((item) => {
              const est = estimatePlayerSalePrice(item);
              return (
                <div key={item.id} className="ink-paper-card rounded-xl p-2.5 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate" style={{ color: RARITY_COLORS[item.rarity] }}>
                      {t(locale, item.nameKey)}
                    </div>
                    <div className="text-[10px] text-amber-100/70">
                      {t(locale, `element.${item.element}`)} • {t(locale, `rarity.${item.rarity}`)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => listItemOnMarket(item.id)}
                    className="px-2.5 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-[11px] font-bold text-white shrink-0 cursor-pointer"
                  >
                    {t(locale, 'market.listItem', { price: `${est.currency === 'knb' ? '💎' : '🪙'}${est.price}` })}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </PanelShell>
  );
}
