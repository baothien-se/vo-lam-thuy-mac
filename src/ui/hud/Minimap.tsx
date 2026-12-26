import { Compass, Settings, Volume2, VolumeX } from 'lucide-react';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import type { HudSnapshot } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { useIsTouchMobile } from '../hooks/useIsTouchMobile';

export function Minimap({
  data,
  mapName,
  zoneLabel,
  onOpenWorldMap,
}: {
  data: HudSnapshot['minimap'];
  mapName: string;
  zoneLabel: string | null;
  onOpenWorldMap: () => void;
}) {
  const locale = useGameStore((s) => s.locale);
  const audioSettings = useGameStore((s) => s.audioSettings);
  const updateAudio = useGameStore((s) => s.updateAudio);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const navigateMinimap = useGameStore((s) => s.navigateMinimap);
  const isMobile = useIsTouchMobile();

  const w = isMobile ? 124 : 216;
  const h = isMobile ? 84 : 146;
  const sx = w / data.width;
  const sy = h / data.height;

  const handleMinimapClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const wx = ((e.clientX - rect.left) / rect.width) * data.width;
    const wy = ((e.clientY - rect.top) / rect.height) * data.height;
    navigateMinimap(wx, wy);
  };

  const deg = (data.playerFacing * 180) / Math.PI + 90;

  return (
    <div className="ink-scroll-panel rounded-2xl overflow-hidden border border-amber-400/45 shadow-2xl">
      {/* Crisp Map Header + Coords + Quick Audio/Settings */}
      <div className="px-2.5 py-1.5 bg-stone-950/90 border-b border-amber-400/25 flex items-center justify-between gap-2">
        <div className="min-w-0">
          <div className="text-xs sm:text-[13px] font-bold text-amber-100 truncate">{mapName}</div>
          <div className="text-[10px] sm:text-[11px] text-amber-300/80 truncate">
            {zoneLabel ? `${zoneLabel} • ` : ''}({Math.round(data.playerX / 10)}, {Math.round(data.playerY / 10)})
          </div>
        </div>
        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={onOpenWorldMap}
            className="p-1.5 rounded-lg bg-stone-800/90 hover:bg-amber-600/30 border border-amber-400/35 text-amber-200 cursor-pointer"
            title={`${t(locale, 'menu.map')} [M]`}
          >
            <Compass className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => updateAudio({ muted: !audioSettings.muted })}
            className="p-1.5 rounded-lg bg-stone-800/90 hover:bg-amber-600/30 border border-amber-400/35 text-amber-200 cursor-pointer"
            title={t(locale, 'panel.settings.mute')}
          >
            {audioSettings.muted ? (
              <VolumeX className="w-3.5 h-3.5 text-red-400" />
            ) : (
              <Volume2 className="w-3.5 h-3.5" />
            )}
          </button>
          <button
            type="button"
            onClick={() => togglePanel('settings')}
            className="p-1.5 rounded-lg bg-stone-800/90 hover:bg-amber-600/30 border border-amber-400/35 text-amber-200 cursor-pointer"
            title={t(locale, 'menu.settings')}
          >
            <Settings className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Interactive Detailed Map Viewport (Click anywhere to ride there!) */}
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
          backgroundImage: `linear-gradient(rgba(12,10,8,0.28), rgba(12,10,8,0.34)), url('${resolveAssetUrl(data.bgImage)}')`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
        title={t(locale, 'hud.minimapHint')}
      >
        {/* Multi-Level Monster Zones overlay */}
        {data.zones.map((z, idx) => (
          <div
            key={`z_${idx}`}
            className="absolute border border-dashed flex items-start justify-start p-0.5 pointer-events-none"
            style={{
              left: z.x * sx,
              top: z.y * sy,
              width: z.w * sx,
              height: z.h * sy,
              borderColor: z.isBossZone ? 'rgba(248, 113, 113, 0.7)' : 'rgba(251, 191, 36, 0.35)',
              backgroundColor: z.isBossZone ? 'rgba(220, 38, 38, 0.12)' : 'rgba(0,0,0,0.06)',
            }}
          >
            <span
              className={`text-[8px] sm:text-[9px] font-bold px-1 rounded leading-tight ${
                z.isBossZone ? 'bg-red-900/85 text-amber-200' : 'bg-stone-950/75 text-amber-100/90'
              }`}
            >
              {z.isBossZone ? `☠ Lv.${z.minLevel}-${z.maxLevel}` : `Lv.${z.minLevel}-${z.maxLevel}`}
            </span>
          </div>
        ))}

        {/* Treasure Chests */}
        {data.chests.map((c, i) => (
          <span
            key={`ch_${i}`}
            className={`absolute w-2 h-2 rounded-xs -translate-x-1/2 -translate-y-1/2 border ${
              c.tier === 'gold'
                ? 'bg-amber-300 border-amber-700'
                : 'bg-sky-300 border-sky-800'
            }`}
            style={{ left: c.x * sx, top: c.y * sy }}
          />
        ))}

        {/* NPC markers */}
        {data.npcs.map((n, i) => (
          <span
            key={`n_${i}`}
            className="absolute w-2.5 h-2.5 rounded-full bg-amber-300 ring-1 ring-stone-950 -translate-x-1/2 -translate-y-1/2"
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

        {/* Auto-Path Destination */}
        {data.autoPathTarget && (
          <span
            className="absolute w-3.5 h-3.5 rounded-full border-2 border-amber-300 animate-pulse -translate-x-1/2 -translate-y-1/2"
            style={{ left: data.autoPathTarget.x * sx, top: data.autoPathTarget.y * sy }}
          />
        )}

        {/* Directional Player Marker */}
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

      {/* Desktop Legend Footer */}
      {!isMobile && (
        <div className="px-2 py-1 bg-stone-950/92 border-t border-amber-400/20 text-[10px] text-amber-100/80 text-center">
          {t(locale, 'hud.minimapLegend')}
        </div>
      )}
    </div>
  );
}
