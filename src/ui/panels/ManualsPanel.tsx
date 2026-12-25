import { MANUAL_LIST } from '../../data/manuals';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { REACTION_LIST } from '../../game/sim/elements';
import { getAlignmentBranch } from '../../game/sim/stats';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function ManualsPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const equipManual = useGameStore((s) => s.equipManual);
  const unlockManualWithChanKhi = useGameStore((s) => s.unlockManualWithChanKhi);

  if (!sim) return null;
  const p = sim.state.player;
  const branch = getAlignmentBranch(p.alignment);

  return (
    <PanelShell title={t(locale, 'panel.manuals.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      {/* 2 Equipped Slots */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {([0, 1] as const).map((slotIdx) => {
          const mid = p.equippedManuals[slotIdx];
          const reqLv = slotIdx === 0 ? 3 : 10;
          const lockedByLv = p.level < reqLv;
          return (
            <div key={slotIdx} className="ink-paper-card rounded-xl p-3 flex items-center justify-between gap-2">
              <div>
                <div className="text-[11px] font-bold text-amber-300">
                  {t(locale, slotIdx === 0 ? 'panel.manuals.slot1' : 'panel.manuals.slot2')}
                </div>
                <div className="text-xs text-amber-50 mt-0.5">
                  {mid ? t(locale, `manual.${mid}.name`) : lockedByLv ? `🔒 Lv.${reqLv}` : '—'}
                </div>
              </div>
              {mid && (
                <button
                  type="button"
                  onClick={() => equipManual(slotIdx, null)}
                  className="px-2.5 py-1 rounded bg-stone-800 text-xs text-amber-200 cursor-pointer"
                >
                  {t(locale, 'panel.manuals.unequip')}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* 8 Collectible Manuals */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {MANUAL_LIST.map((m) => {
          const unlocked = p.unlockedManuals.includes(m.id);
          const inSlot0 = p.equippedManuals[0] === m.id;
          const inSlot1 = p.equippedManuals[1] === m.id;
          const alignOk =
            m.alignmentReq === 'any' ||
            (m.alignmentReq === 'righteous' && branch === 'righteous') ||
            (m.alignmentReq === 'demonic' && branch === 'demonic');

          return (
            <div key={m.id} className="ink-paper-card rounded-xl p-3 flex flex-col justify-between gap-2">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm text-amber-100">{t(locale, m.nameKey)}</span>
                  <span
                    className="text-[10px] font-bold px-2 py-0.5 rounded text-stone-950"
                    style={{ backgroundColor: ELEMENT_COLORS[m.element].main }}
                  >
                    {t(locale, `element.${m.element}`)}
                  </span>
                </div>
                <p className="text-xs text-amber-100/80 mt-1">{t(locale, m.descKey)}</p>
              </div>

              {unlocked ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    disabled={p.level < 3 || inSlot0}
                    onClick={() => equipManual(0, m.id)}
                    className="flex-1 py-1 rounded bg-amber-600/85 text-stone-950 text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {t(locale, 'panel.manuals.equipSlot1')}
                  </button>
                  <button
                    type="button"
                    disabled={p.level < 10 || inSlot1}
                    onClick={() => equipManual(1, m.id)}
                    className="flex-1 py-1 rounded bg-emerald-700/85 text-white text-xs font-bold disabled:opacity-40 cursor-pointer"
                  >
                    {t(locale, 'panel.manuals.equipSlot2')}
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-amber-200/10">
                  <span className="text-[10px] text-stone-400">
                    {t(locale, 'panel.manuals.locked', { source: t(locale, m.sourceKey) })}
                  </span>
                  {alignOk ? (
                    <button
                      type="button"
                      onClick={() => unlockManualWithChanKhi(m.id)}
                      className="px-2.5 py-1 rounded bg-amber-700/80 hover:bg-amber-600 text-[11px] font-bold text-amber-50 shrink-0 cursor-pointer"
                    >
                      {t(locale, 'panel.manuals.unlockWithChanKhi', { cost: 180 })}
                    </button>
                  ) : (
                    <span className="text-[10px] text-red-400 shrink-0">
                      {t(locale, 'panel.manuals.alignmentLocked')}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 10 Elemental Reactions Cheat Sheet */}
      <div>
        <h3 className="text-xs font-bold text-amber-300 uppercase tracking-wider mb-2">
          {t(locale, 'panel.manuals.reactionsGuide')}
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {REACTION_LIST.map((r) => (
            <div key={r.id} className="bg-stone-900/75 rounded-lg px-2.5 py-1.5 border border-amber-200/10">
              <div className="text-xs font-bold" style={{ color: r.color }}>
                {t(locale, r.nameKey)} ({t(locale, `element.${r.pair[0]}`)} + {t(locale, `element.${r.pair[1]}`)})
              </div>
              <div className="text-[10px] text-amber-100/75">{t(locale, r.descKey)}</div>
            </div>
          ))}
        </div>
      </div>
    </PanelShell>
  );
}
