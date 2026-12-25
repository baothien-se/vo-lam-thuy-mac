import type { ItemInstance, MarketListing, MarketState } from '../types';
import { generateEquipment, generateGem } from './loot';

let marketSeq = 1;

export function generateMarketListings(playerLevel: number, rng: () => number = Math.random): MarketListing[] {
  const listings: MarketListing[] = [];
  const lv = Math.max(1, playerLevel);

  // 4 Equipment offers (Rare, Epic, Legendary with occasional Hot Deal!)
  const rarities: ('rare' | 'epic' | 'legendary')[] = ['rare', 'epic', 'epic', 'legendary'];
  for (const r of rarities) {
    const item = generateEquipment(lv + Math.floor(rng() * 3), r, undefined, undefined, rng);
    const isBargain = rng() < 0.35;
    const useKnb = r === 'legendary';
    const basePrice = useKnb ? 55 + lv * 2 : (r === 'epic' ? 580 : 280) + lv * 26;
    const price = Math.round(basePrice * (isBargain ? 0.72 : 1.0));
    listings.push({
      id: `mkt_${marketSeq++}`,
      kind: 'item',
      currency: useKnb ? 'knb' : 'silver',
      price,
      isBargain,
      item,
    });
  }

  // 2 Gems (Tier 1 or 2)
  for (let i = 0; i < 2; i++) {
    const tier = (lv >= 18 && i === 1 ? 2 : 1) as 1 | 2;
    const gem = generateGem(tier, undefined, rng);
    listings.push({
      id: `mkt_${marketSeq++}`,
      kind: 'gem',
      currency: 'silver',
      price: tier === 2 ? 780 : 260,
      isBargain: rng() < 0.3,
      gem,
    });
  }

  // High-tier Huyền Tinh, Mã Thảo, Đá Tẩy Luyện, Dungeon Key
  const tinhTier = Math.min(4, Math.max(1, Math.floor(lv / 10) + 1));
  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'tinh',
    currency: 'silver',
    price: tinhTier * 210,
    isBargain: rng() < 0.3,
    tinhTier,
    amount: 2,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'ma_thao',
    currency: 'silver',
    price: 340,
    isBargain: true,
    amount: 3,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'tay_luyen',
    currency: 'silver',
    price: 420,
    isBargain: false,
    amount: 3,
  });

  listings.push({
    id: `mkt_${marketSeq++}`,
    kind: 'dungeon_key',
    currency: 'silver',
    price: 260,
    isBargain: true,
    amount: 2,
  });

  return listings;
}

export function createInitialMarket(playerLevel: number): MarketState {
  return {
    listings: generateMarketListings(playerLevel),
    playerListings: [],
    refreshCooldown: 0,
  };
}

export function estimatePlayerSalePrice(item: ItemInstance): { price: number; currency: 'silver' | 'knb' } {
  if (item.rarity === 'legendary') {
    return { price: 32 + item.enhanceLevel * 6 + Math.floor(item.levelReq * 0.8), currency: 'knb' };
  }
  const mult = item.rarity === 'epic' ? 380 : item.rarity === 'rare' ? 190 : item.rarity === 'fine' ? 110 : 65;
  return { price: mult + item.enhanceLevel * 80 + item.levelReq * 12, currency: 'silver' };
}
