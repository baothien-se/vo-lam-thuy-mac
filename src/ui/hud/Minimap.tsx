import { Compass, Settings, Volume2, VolumeX } from 'lucide-react';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import type { HudSnapshot } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { useIsTouchMobile } from '../hooks/useIsTouchMobile';

export function Minimap({
  data,
  mapName,
  onOpenWorldMap,
}: {
  data: HudSnapshot['minimap'];
  mapName: string;
  onOpenWorldMap: () => void;
}) {
  const locale = useGameStore((s) => s.locale);
  const audioSettings = useGameStore((s) => s.audioSettings);
  const updateAudio = useGameStore((s) => s.updateAudio);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const navigateMinimap = useGameStore((s) => s.navigateMinimap);
  const isMobile = useIsTouchMobile();

  const w = isMobile ? 142 : 228;
  const h = isMobile ? 82 : 140;
  const sx = w / data.width;
  const sy = h / data.height;

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * data.width;
    const wy = ((e.clientY - rect.top) / rect.height) * data.height;
    navigateMinimap(wx, wy);
  };

  const deg = (data.playerFacing * 180) / Math.PI + 90;
  const cx = Math.round(data.playerX / 10);
  const cy = Math.round(data.playerY / 10);

  return (
    <div className="vlcm-panel rounded-lg overflow-hidden shadow-2xl" style={{ width: w + 4 }}>
      {/* Classic VLCM Coords + Map Name Header: "149:108 [Thanh Thành Sơn]" */}
      <div className="px-2 py-1 bg-gradient-to-r from-[#123335] via-[#1c4b4d] to-[#112f31] border-b border-[#8c7a4b] flex items-center justify-between gap-1.5">
        <div className="text-[11px] sm:text-xs font-bold text-amber-200 truncate">
          <span className="text-emerald-300 font-extrabold mr-1">
            {cx}:{cy}
          </span>
          [{mapName}]
        </div>
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => updateAudio({ muted: !audioSettings.muted })}
            className="p-1 rounded bg-[#0c2022] hover:bg-[#1e4a4c] border border-[#6ca69c]/50 text-amber-200 cursor-pointer"
            title={t(locale, 'panel.settings.mute')}
          >
            {audioSettings.muted ? (
              <VolumeX className="w-3 h-3 text-red-400" />
            ) : (
              <Volume2 className="w-3 h-3" />
            )}
          </button>
          <button
            type="button"
            onClick={() => togglePanel('settings')}
            className="p-1 rounded bg-[#0c2022] hover:bg-[#1e4a4c] border border-[#6ca69c]/50 text-amber-200 cursor-pointer"
            title={t(locale, 'menu.settings')}
          >
            <Settings className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Clickable Detailed Map Viewport */}
      <div
        role="button"
        tabIndex={0}
        onClick={handleMinimapClick}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onOpenWorldMap();
        }}
        className="relative overflow-hidden cursor-crosshair select-none"
        style={{
          width: w,
          height: h,
          backgroundImage: `url('${resolveAssetUrl(data.bgImage)}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        title={t(locale, 'hud.minimapHint')}
      >
        {/* Multi-Level Monster Zones */}
        {data.zones.map((z, idx) => (
          <div
            key={`z_${idx}`}
            className="absolute border border-dashed flex items-start justify-start p-0.5 pointer-events-none"
            style={{
              left: z.x * sx,
              top: z.y * sy,
              width: z.w * sx,
              height: z.h * sy,
              borderColor: z.isBossZone ? 'rgba(248, 113, 113, 0.78)' : 'rgba(253, 224, 71, 0.45)',
              backgroundColor: z.isBossZone ? 'rgba(185, 28, 28, 0.14)' : 'rgba(0,0,0,0.06)',
            }}
          >
            <span
              className={`text-[8px] sm:text-[9px] font-extrabold px-1 rounded leading-tight ${
                z.isBossZone ? 'bg-red-900/90 text-amber-200' : 'bg-[#091c1e]/80 text-emerald-200'
              }`}
            >
              {z.isBossZone ? `☠Lv.${z.minLevel}-${z.maxLevel}` : `Lv.${z.minLevel}-${z.maxLevel}`}
            </span>
          </div>
        ))}

        {/* Treasure Chests */}
        {data.chests.map((c, i) => (
          <span
            key={`ch_${i}`}
            className={`absolute w-2 h-2 rounded-xs -translate-x-1/2 -translate-y-1/2 border ${
              c.tier === 'gold' ? 'bg-amber-300 border-amber-800' : 'bg-cyan-300 border-cyan-900'
            }`}
            style={{ left: c.x * sx, top: c.y * sy }}
          />
        ))}

        {/* NPC markers */}
        {data.npcs.map((n, i) => (
          <span
            key={`n_${i}`}
            className="absolute w-2.5 h-2.5 rounded-full bg-yellow-300 ring-1 ring-stone-950 -translate-x-1/2 -translate-y-1/2"
            style={{ left: n.x * sx, top: n.y * sy }}
            title={t(locale, n.nameKey)}
          />
        ))}

        {/* Enemy / Elite / Boss / Ally dots */}
        {data.enemies.map((e, i) => (
          <span
            key={`e_${i}`}
            className={`absolute rounded-full -translate-x-1/2 -translate-y-1/2 ${
              e.faction === 'ally'
                ? 'w-2 h-2 bg-sky-400 ring-1 ring-white'
                : e.tier === 'boss' || e.tier === 'tong_kim_general' || e.tier === 'loi_dai_master'
                  ? 'w-3.5 h-3.5 bg-amber-400 ring-2 ring-red-600 animate-pulse'
                  : e.tier === 'elite' || e.tier === 'bounty'
                    ? 'w-2.5 h-2.5 bg-purple-400 ring-1 ring-stone-950'
                    : 'w-1.5 h-1.5 bg-red-500'
            }`}
            style={{ left: e.x * sx, top: e.y * sy }}
          />
        ))}

        {/* Kỳ Ngộ Beacon */}
        {data.encounter && (
          <span
            className="absolute w-3.5 h-3.5 rounded-full bg-yellow-300 animate-ping -translate-x-1/2 -translate-y-1/2"
            style={{ left: data.encounter.x * sx, top: data.encounter.y * sy }}
          />
        )}

        {/* Auto-Path Waypoint */}
        {data.autoPathTarget && (
          <span
            className="absolute w-3.5 h-3.5 rounded-full border-2 border-yellow-300 animate-pulse -translate-x-1/2 -translate-y-1/2"
            style={{ left: data.autoPathTarget.x * sx, top: data.autoPathTarget.y * sy }}
          />
        )}

        {/* Directional Player Arrow */}
        <span
          className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none"
          style={{
            left: data.playerX * sx,
            top: data.playerY * sy,
            transform: `translate(-50%, -50%) rotate(${deg}deg)`,
          }}
        >
          <span className="block w-0 h-0 border-l-[5px] border-r-[5px] border-b-[11px] border-l-transparent border-r-transparent border-b-emerald-300 drop-shadow-[0_0_4px_rgba(0,0,0,1)]" />
        </span>
      </div>

      {/* Classic VLCM Minimap Bottom Bar: Compact on mobile, full 3-tab on desktop */}
      {isMobile ? (
        <button
          type="button"
          onClick={onOpenWorldMap}
          className="w-full py-0.5 bg-[#0d2426] border-t border-[#8c7a4b]/70 text-[10px] font-bold text-amber-200 flex items-center justify-center gap-1 cursor-pointer"
        >
          <Compass className="w-3 h-3 text-emerald-300" />
          {t(locale, 'menu.map')}
        </button>
      ) : (
        <div className="grid grid-cols-3 divide-x divide-[#5a8b84]/40 bg-[#0d2426] border-t border-[#8c7a4b]/70 text-[11px] font-bold text-amber-200">
          <button
            type="button"
            onClick={onOpenWorldMap}
            className="py-1 hover:bg-[#1b4648] flex items-center justify-center gap-1 cursor-pointer"
          >
            <Compass className="w-3 h-3 text-emerald-300" />
            {t(locale, 'menu.map')}
          </button>
          <button
            type="button"
            onClick={() => togglePanel('dungeon')}
            className="py-1 hover:bg-[#1b4648] text-center cursor-pointer"
          >
            {t(locale, 'menu.dungeon')}
          </button>
          <button
            type="button"
            onClick={() => togglePanel('story')}
            className="py-1 hover:bg-[#1b4648] text-center cursor-pointer"
          >
            {t(locale, 'menu.story')}
          </button>
        </div>
      )}
    </div>
  );
}
