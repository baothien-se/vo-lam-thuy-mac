// Preloads and caches all illustrated WebP sprites & scenic maps for 60fps Canvas 2D rendering

export function resolveAssetUrl(relPath: string): string {
  const base = (import.meta as unknown as { env?: { BASE_URL?: string } }).env?.BASE_URL ?? '/';
  const cleanBase = base.endsWith('/') ? base : `${base}/`;
  return `${cleanBase}${relPath.replace(/^\/+/, '')}`;
}

class SpriteAssetCache {
  private cache = new Map<string, HTMLImageElement>();

  get(relPath: string): HTMLImageElement | null {
    if (typeof Image === 'undefined') return null;
    let img = this.cache.get(relPath);
    if (!img) {
      img = new Image();
      img.decoding = 'async';
      img.src = resolveAssetUrl(relPath);
      this.cache.set(relPath, img);
    }
    return img.complete && img.naturalWidth > 0 ? img : null;
  }

  preloadAll(): void {
    const paths = [
      'assets/heroes/thieu_lam.webp',
      'assets/heroes/duong_mon.webp',
      'assets/heroes/nga_mi.webp',
      'assets/heroes/cai_bang.webp',
      'assets/heroes/vo_dang.webp',
      'assets/enemies/boss_hac_phong.webp',
      'assets/enemies/boss_thiet_chuong.webp',
      'assets/enemies/boss_han_bang.webp',
      'assets/enemies/boss_doc_co.webp',
      'assets/enemies/mob_bandit.webp',
      'assets/enemies/mob_guard.webp',
      'assets/enemies/npc_elder.webp',
      'assets/enemies/npc_smith.webp',
      'assets/mounts/bach_long.webp',
      'assets/mounts/xich_tho.webp',
      'assets/mounts/o_van.webp',
      'assets/mounts/ky_lan.webp',
      'assets/mounts/hoa_phung.webp',
      'assets/maps/ba_lang.webp',
      'assets/maps/thanh_thanh.webp',
      'assets/maps/kiem_cac.webp',
      'assets/maps/truong_bach.webp',
      'assets/maps/hoa_son.webp',
      'assets/maps/tong_kim.webp',
      'assets/maps/dungeon.webp',
    ];
    for (const p of paths) this.get(p);
  }
}

export const assetCache = new SpriteAssetCache();
