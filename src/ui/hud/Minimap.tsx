import type { HudSnapshot } from '../../game/types';

export function Minimap({ data, onClick }: { data: HudSnapshot['minimap']; onClick: () => void }) {
  const w = 96;
  const h = 64;
  const sx = w / data.width;
  const sy = h / data.height;

  return (
    <button
      type="button"
      onClick={onClick}
      className="relative rounded-lg border border-amber-300/40 bg-stone-950/80 overflow-hidden shadow-md cursor-pointer hover:border-amber-300"
      style={{ width: w, height: h }}
      aria-label="Minimap"
    >
      {/* NPC dots */}
      {data.npcs.map((n, i) => (
        <span
          key={`n_${i}`}
          className="absolute w-1.5 h-1.5 rounded-full bg-amber-300 -translate-x-1/2 -translate-y-1/2"
          style={{ left: n.x * sx, top: n.y * sy }}
        />
      ))}

      {/* Enemy / Ally dots */}
      {data.enemies.map((e, i) => (
        <span
          key={`e_${i}`}
          className={`absolute rounded-full -translate-x-1/2 -translate-y-1/2 ${
            e.faction === 'ally'
              ? 'w-1.5 h-1.5 bg-sky-400'
              : e.tier === 'boss' || e.tier === 'tong_kim_general' || e.tier === 'loi_dai_master'
                ? 'w-2.5 h-2.5 bg-amber-400 ring-1 ring-red-600'
                : e.tier === 'elite' || e.tier === 'bounty'
                  ? 'w-2 h-2 bg-purple-400'
                  : 'w-1.5 h-1.5 bg-red-500'
          }`}
          style={{ left: e.x * sx, top: e.y * sy }}
        />
      ))}

      {/* Kỳ Ngộ Beacon */}
      {data.encounter && (
        <span
          className="absolute w-2.5 h-2.5 rounded-full bg-yellow-300 animate-ping -translate-x-1/2 -translate-y-1/2"
          style={{ left: data.encounter.x * sx, top: data.encounter.y * sy }}
        />
      )}

      {/* Auto-Path Destination */}
      {data.autoPathTarget && (
        <span
          className="absolute w-2.5 h-2.5 rounded-full border-2 border-amber-300 animate-pulse -translate-x-1/2 -translate-y-1/2"
          style={{ left: data.autoPathTarget.x * sx, top: data.autoPathTarget.y * sy }}
        />
      )}

      {/* Player dot */}
      <span
        className="absolute w-2.5 h-2.5 rounded-full bg-emerald-300 ring-2 ring-white -translate-x-1/2 -translate-y-1/2"
        style={{ left: data.playerX * sx, top: data.playerY * sy }}
      />
    </button>
  );
}
