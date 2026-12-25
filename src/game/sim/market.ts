import type { ItemInstance, ListingTier, MarketListing, MarketState } from '../types';
import { generateEquipment, generateGem } from './loot';

let marketSeq = 1;

export function generateMarketListings(playerLevel: number, rng: () => number = Math.random): MarketListing[] {
  const listings: MarketListing[] = [];
  const lv = Math.max(1, playerLevel);

  // 4 Equipment offers (Rare, Epic, Legendary with occasional Hot Deal!)
  const rarities: ('rare' | 'epic' | 'legendary')[] = ['rare', 'epic', 'epic', 'legendary'];
  for (const r of rarities) {
    const item = generateEquipment(lv + Math.floor(rng() * 3), r, undefined, undefined, rng);
    const isBargain = rng() < 0.38;
    const useKnb = r === 'legendary';
    const basePrice = useKnb ? 52 + lv * 2 : (r === 'epic' ? 560 : 270) + lv * 25;
    const price = Math.round(basePrice * (isBargain ? 0.72 : 1.0));
    listings.push({
      id: `mkt_${marketSeq++}`,
      kind: 'item',
      category: useKnb ? 'rare' : 'equip',
      currency: useKnb ? 'knb' : 'silver',
      price,
      isBargain,
      item,
    });
  }

  // 1 Exclusive Prestige Coin (Thông Bảo 🏮) Legendary Weapon offer!
  const tbWeapon = generateEquipment(lv + 2, 'legendary', 'vu_khi', undefined, rng);
  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'item',
    category: 'rare',
    currency: 'thong_bao',
    price: 45,
    isBargain: true,
    item: tbWeapon,
  });

  // 2 Gems (Tier 1 or 2)
  for (let i = 0; i < 2; i++) {
    const tier = (lv >= 16 && i === 1 ? 2 : 1) as 1 | 2;
    const gem = generateGem(tier, undefined, rng);
    listings.push({
      id: `mkt_${marketSeq++}`,
      kind: 'gem',
      category: 'gem',
      currency: 'silver',
      price: tier === 2 ? 740 : 250,
      isBargain: rng() < 0.35,
      gem,
    });
  }

  // High-tier Huyền Tinh, Mã Thảo, Đá Tẩy Luyện, Dungeon Key
  const tinhTier = Math.min(4, Math.max(1, Math.floor(lv / 10) + 1));
  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'tinh',
    category: 'material',
    currency: 'silver',
    price: tinhTier * 200,
    isBargain: rng() < 0.32,
    tinhTier,
    amount: 2,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'ma_thao',
    category: 'material',
    currency: 'silver',
    price: 320,
    isBargain: true,
    amount: 3,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'tay_luyen',
    category: 'material',
    currency: 'silver',
    price: 400,
    isBargain: false,
    amount: 3,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'dungeon_key',
    category: 'material',
    currency: 'silver',
    price: 250,
    isBargain: true,
    amount: 2,
  });

  // Prestige Coin Tier-3 Refine Crystal pack
  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'tinh',
    category: 'rare',
    currency: 'thong_bao',
    price: 28,
    isBargain: false,
    tinhTier: 3,
    amount: 2,
  });

  return listings;
}

export function rollNextExchangeRate(
  currentRate: number,
  rng: () => number = Math.random
): { rate: number; trend: 'up' | 'down' | 'flat' } {
  const delta = Math.round((rng() - 0.5) * 20);
  const next = Math.max(85, Math.min(125, currentRate + delta));
  const trend = next > currentRate + 2 ? 'up' : next < currentRate - 2 ? 'down' : 'flat';
  return { rate: next, trend };
}

export function createInitialMarket(playerLevel: number): MarketState {
  return {
    listings: generateMarketListings(playerLevel),
    playerListings: [],
    refreshCooldown: 0,
    exchangeRateSilverPer10Knb: 100,
    exchangeTrend: 'flat',
  };
}

export function estimatePlayerSalePrice(
  item: ItemInstance,
  tier: ListingTier = 'standard'
): { price: number; currency: 'silver' | 'knb'; durationSec: number } {
  const tierMult = tier === 'fast' ? 0.9 : tier === 'auction' ? 1.28 : 1.0;
  const durationSec = tier === 'fast' ? 5 : tier === 'auction' ? 24 : 12;

  if (item.rarity === 'legendary') {
    const base = 32 + item.enhanceLevel * 6 + Math.floor(item.levelReq * 0.8);
    return { price: Math.max(10, Math.round(base * tierMult)), currency: 'knb', durationSec };
  }
  const mult =
    item.rarity === 'epic' ? 380 : item.rarity === 'rare' ? 190 : item.rarity === 'fine' ? 110 : 65;
  const base = mult + item.enhanceLevel * 80 + item.levelReq * 12;
  return { price: Math.max(30, Math.round(base * tierMult)), currency: 'silver', durationSec };
}
