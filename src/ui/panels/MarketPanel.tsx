import { ArrowLeftRight, RefreshCw, Tag, X } from 'lucide-react';
import { useState } from 'react';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { ELEMENT_COLORS, RARITY_COLORS } from '../../game/render/inkPalette';
import { estimatePlayerSalePrice } from '../../game/sim/market';
import type { ListingTier, MarketCategory } from '../../game/types';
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
  const cancelMarketListing = useGameStore((s) => s.cancelMarketListing);
  const claimMarketSale = useGameStore((s) => s.claimMarketSale);
  const exchangeCurrency = useGameStore((s) => s.exchangeCurrency);
  const exchangeThongBao = useGameStore((s) => s.exchangeThongBao);

  const [tab, setTab] = useState<'buy' | 'sell' | 'exchange'>('buy');
  const [category, setCategory] = useState<MarketCategory>('all');
  const [sellTier, setSellTier] = useState<ListingTier>('standard');

  if (!sim) return null;
  const p = sim.state.player;
  const market = sim.state.market;
  const rate = market.exchangeRateSilverPer10Knb;

  const filteredListings = market.listings.filter(
    (l) => category === 'all' || l.category === category
  );

  return (
    <PanelShell title={t(locale, 'market.title')} onClose={() => setPanel(null)} maxWidth="max-w-5xl">
      {/* Top Tabs + 3 Currencies Wallet */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-stone-900/85 rounded-xl px-3 py-2 border border-amber-400/25">
        <div className="flex flex-wrap gap-1.5">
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
          <button
            type="button"
            onClick={() => setTab('exchange')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer ${
              tab === 'exchange' ? 'bg-emerald-500 text-stone-950' : 'bg-stone-800 text-emerald-200'
            }`}
          >
            <ArrowLeftRight className="w-3.5 h-3.5" />
            {t(locale, 'market.exchangeTab')}
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs font-bold">
          <span className="text-amber-300">🪙 {p.silver}</span>
          <span className="text-sky-300">💎 {p.knb}</span>
          <span className="text-rose-300">🏮 {p.thongBao}</span>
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

      {/* TAB 1: BUY MARKET WITH CATEGORY FILTERS */}
      {tab === 'buy' && (
        <div className="space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {(['all', 'equip', 'gem', 'material', 'rare'] as MarketCategory[]).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  category === cat
                    ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                    : 'bg-stone-900 border-stone-700 text-stone-300'
                }`}
              >
                {t(locale, `market.cat.${cat}`)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
            {filteredListings.map((l) => {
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

              const curIcon = l.currency === 'knb' ? '💎' : l.currency === 'thong_bao' ? '🏮' : '🪙';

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
                        <div className="flex flex-wrap items-center gap-1 mt-1">
                          <span
                            className="text-[9px] font-bold px-1.5 rounded text-stone-950"
                            style={{ backgroundColor: ELEMENT_COLORS[l.item.element].main }}
                          >
                            {t(locale, `element.${l.item.element}`)}
                          </span>
                          <span className="text-[10px] text-amber-100/75">Lv.{l.item.levelReq}</span>
                          {l.item.mainStats[0] && (
                            <span className="text-[10px] text-emerald-300">
                              +{Math.round(l.item.mainStats[0].value)}
                            </span>
                          )}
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
                        : l.currency === 'thong_bao'
                          ? 'bg-rose-700 hover:bg-rose-600 text-white'
                          : l.currency === 'knb'
                            ? 'seal-btn text-amber-50'
                            : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                    }`}
                  >
                    {l.sold ? t(locale, 'market.sold') : `${t(locale, 'market.buy')} (${curIcon} ${l.price})`}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: SELL / AUCTION WITH 3 PRICING TIERS + CANCEL */}
      {tab === 'sell' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-1.5 bg-stone-900/70 p-2 rounded-xl border border-stone-700">
            {(['fast', 'standard', 'auction'] as ListingTier[]).map((tr) => (
              <button
                key={tr}
                type="button"
                onClick={() => setSellTier(tr)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                  sellTier === tr ? 'bg-emerald-600 text-white' : 'bg-stone-800 text-amber-100/80'
                }`}
              >
                {t(locale, `market.tier.${tr}`)}
              </button>
            ))}
          </div>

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
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] text-amber-200/70">
                        {t(locale, 'market.selling', { sec: Math.ceil(pl.remainingSec) })}
                      </span>
                      <button
                        type="button"
                        onClick={() => cancelMarketListing(pl.id)}
                        className="px-2 py-1 rounded bg-stone-800 hover:bg-red-900/70 text-[10px] text-red-300 flex items-center gap-0.5 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                        {t(locale, 'market.cancelListing')}
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
            {p.inventory.map((item) => {
              const est = estimatePlayerSalePrice(item, sellTier);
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
                    onClick={() => listItemOnMarket(item.id, sellTier)}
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

      {/* TAB 3: TIỀN TRANG — LIVE CURRENCY EXCHANGE */}
      {tab === 'exchange' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          <div className="ink-paper-card rounded-2xl p-4 space-y-3 border border-amber-400/35">
            <div className="flex items-center justify-between">
              <div className="text-sm font-bold text-amber-200">
                {t(locale, 'market.rateLabel', { rate })}
              </div>
              <span
                className={`text-[11px] font-bold ${
                  market.exchangeTrend === 'down'
                    ? 'text-emerald-400'
                    : market.exchangeTrend === 'up'
                      ? 'text-red-400'
                      : 'text-amber-200/70'
                }`}
              >
                {t(locale, `market.trend.${market.exchangeTrend}`)}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => exchangeCurrency('silver_to_knb', 1)}
                className="py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-500 text-stone-950 text-xs font-bold cursor-pointer"
              >
                {t(locale, 'market.buyKnb', { silver: rate, knb: 10 })}
              </button>
              <button
                type="button"
                onClick={() => exchangeCurrency('silver_to_knb', 5)}
                className="py-2 px-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold cursor-pointer"
              >
                {t(locale, 'market.buyKnb', { silver: rate * 5, knb: 50 })}
              </button>
              <button
                type="button"
                onClick={() => exchangeCurrency('knb_to_silver', 1)}
                className="py-2 px-3 rounded-xl bg-sky-700 hover:bg-sky-600 text-white text-xs font-bold cursor-pointer"
              >
                {t(locale, 'market.sellKnb', { knb: 10, silver: Math.round(rate * 0.96) })}
              </button>
              <button
                type="button"
                onClick={() => exchangeCurrency('knb_to_silver', 5)}
                className="py-2 px-3 rounded-xl bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold cursor-pointer"
              >
                {t(locale, 'market.sellKnb', { knb: 50, silver: Math.round(rate * 0.96 * 5) })}
              </button>
            </div>
          </div>

          <div className="ink-paper-card rounded-2xl p-4 space-y-3 border border-rose-400/35">
            <div className="text-sm font-bold text-rose-300">
              {t(locale, 'market.thongBaoShop')} — 🏮 {p.thongBao}
            </div>
            <div className="space-y-2">
              <button
                type="button"
                onClick={() => exchangeThongBao('keys')}
                className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-rose-900/70 border border-rose-400/35 text-xs font-bold text-amber-100 text-left cursor-pointer"
              >
                🗝️ {t(locale, 'market.tbBuyKey')}
              </button>
              <button
                type="button"
                onClick={() => exchangeThongBao('gem2')}
                className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-rose-900/70 border border-rose-400/35 text-xs font-bold text-amber-100 text-left cursor-pointer"
              >
                💎 {t(locale, 'market.tbBuyGem')}
              </button>
              <button
                type="button"
                onClick={() => exchangeThongBao('tay_luyen')}
                className="w-full py-2 px-3 rounded-xl bg-stone-800 hover:bg-rose-900/70 border border-rose-400/35 text-xs font-bold text-amber-100 text-left cursor-pointer"
              >
                🪨 {t(locale, 'market.tbBuyTayLuyen')}
              </button>
            </div>
          </div>
        </div>
      )}
    </PanelShell>
  );
}
