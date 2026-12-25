import { MOUNT_LIST } from '../../data/mounts';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function MountPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const unlockOrSelectMount = useGameStore((s) => s.unlockOrSelectMount);
  const trainMount = useGameStore((s) => s.trainMount);

  if (!sim) return null;
  const p = sim.state.player;

  return (
    <PanelShell title={t(locale, 'mount.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      <div className="flex flex-wrap justify-between gap-2 text-xs font-bold bg-stone-900/80 rounded-xl px-3 py-2 border border-amber-400/20">
        <span className="text-emerald-300">🌿 {t(locale, 'mount.maThao', { count: p.maThao })}</span>
        <span className="text-amber-300">🪙 {p.silver} • 💎 {p.knb} {t(locale, 'market.knb')}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {MOUNT_LIST.map((m) => {
          const owned = p.unlockedMounts.includes(m.id);
          const active = p.activeMount === m.id;
          const rank = p.mountRanks[m.id] ?? 1;
          const trainCost = rank * 3;
          const rScale = 1 + (rank - 1) * 0.18;

          return (
            <div
              key={m.id}
              className={`ink-paper-card rounded-2xl p-3 flex flex-col justify-between gap-2 ${
                active ? 'ring-2 ring-amber-400' : ''
              }`}
            >
              <div className="relative h-32 rounded-xl bg-gradient-to-b from-stone-800/70 to-stone-950/95 flex items-center justify-center overflow-hidden border border-amber-300/20">
                <img
                  src={resolveAssetUrl(m.image)}
                  alt={t(locale, m.nameKey)}
                  className="h-28 w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.85)]"
                />
                {owned && (
                  <span className="absolute top-1.5 right-1.5 px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold">
                    {t(locale, 'mount.rank', { rank })}
                  </span>
                )}
              </div>

              <div>
                <div className="font-bold text-sm text-amber-100">{t(locale, m.nameKey)}</div>
                <p className="text-[11px] text-amber-100/75 mt-0.5">{t(locale, m.descKey)}</p>
                <div className="grid grid-cols-2 gap-1 text-[11px] text-emerald-300 mt-2">
                  <span>⚡ +{Math.round((m.speedBonus + (rank - 1) * 0.025) * 100)}%</span>
                  <span>⚔ +{Math.round(m.atkBonus * rScale)}</span>
                  <span>♥ +{Math.round(m.hpBonus * rScale)}</span>
                  <span>★ +{Math.round(m.critBonus * (1 + (rank - 1) * 0.1) * 100)}%</span>
                </div>
              </div>

              <div className="flex gap-1.5 pt-1">
                {owned ? (
                  <>
                    <button
                      type="button"
                      disabled={active}
                      onClick={() => unlockOrSelectMount(m.id)}
                      className={`flex-1 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                        active ? 'bg-stone-800 text-amber-300' : 'bg-amber-600 text-stone-950'
                      }`}
                    >
                      {t(locale, active ? 'mount.active' : 'mount.select')}
                    </button>
                    {rank < 10 && (
                      <button
                        type="button"
                        onClick={() => trainMount(m.id)}
                        className="flex-1 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-[11px] font-bold text-white cursor-pointer"
                      >
                        {t(locale, 'mount.train', { cost: trainCost })}
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => unlockOrSelectMount(m.id)}
                    className="seal-btn w-full py-2 rounded-lg text-xs font-bold text-amber-50 cursor-pointer"
                  >
                    {t(locale, 'mount.unlock')} (
                    {m.unlockPriceSilver ? `🪙 ${m.unlockPriceSilver}` : `💎 ${m.unlockPriceKnb}`})
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </PanelShell>
  );
}
