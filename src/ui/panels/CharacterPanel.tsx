import { useState } from 'react';
import { MERIDIANS } from '../../data/progression';
import { getAlignmentBranch } from '../../game/sim/stats';
import type { MeridianId } from '../../game/types';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function CharacterPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const allocatePotential = useGameStore((s) => s.allocatePotential);
  const upgradeMeridian = useGameStore((s) => s.upgradeMeridian);
  const [selectedMeridian, setSelectedMeridian] = useState<MeridianId>('bach_hoi');

  if (!sim) return null;
  const p = sim.state.player;
  const d = sim.state.derived;
  const branch = getAlignmentBranch(p.alignment);
  const mDef = MERIDIANS.find((m) => m.id === selectedMeridian) ?? MERIDIANS[0];
  const mLevel = p.meridians[mDef.id] ?? 0;
  const mCost = Math.round(mDef.baseCost * (mLevel + 1));

  return (
    <PanelShell title={t(locale, 'panel.char.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Left: Stats, Potential & Chính-Tà Alignment */}
        <div className="space-y-3">
          <div className="ink-paper-card rounded-xl p-3">
            <h3 className="text-xs font-bold text-amber-300 uppercase mb-2">
              {t(locale, 'panel.char.stats')}
            </h3>
            <div className="grid grid-cols-2 gap-1.5 text-xs">
              <div>{t(locale, 'stat.atk')}: <b className="text-amber-200">{d.atk}</b></div>
              <div>{t(locale, 'stat.def')}: <b className="text-amber-200">{d.def}</b></div>
              <div>{t(locale, 'stat.maxHp')}: <b className="text-red-300">{d.maxHp}</b></div>
              <div>{t(locale, 'stat.maxMp')}: <b className="text-sky-300">{d.maxMp}</b></div>
              <div>{t(locale, 'stat.critRate')}: <b className="text-yellow-300">{Math.round(d.critRate * 100)}%</b></div>
              <div>{t(locale, 'stat.critDmg')}: <b className="text-yellow-300">{Math.round(d.critDmg * 100)}%</b></div>
              <div>{t(locale, 'stat.moveSpeed')}: <b>{d.moveSpeed}</b></div>
              <div>{t(locale, 'stat.lifesteal')}: <b className="text-emerald-300">{Math.round(d.lifesteal * 100)}%</b></div>
              <div>{t(locale, 'stat.elemRes')}: <b>{Math.round(d.elemRes * 100)}%</b></div>
              <div>{t(locale, 'stat.cdReduction')}: <b>{Math.round(d.cdReduction * 100)}%</b></div>
            </div>
          </div>

          {/* Potential Points */}
          <div className="ink-paper-card rounded-xl p-3">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-xs font-bold text-amber-300 uppercase">
                {t(locale, 'panel.char.potential', { pts: p.unspentPotential })}
              </h3>
              {p.unspentPotential > 0 && (
                <button
                  type="button"
                  onClick={() => allocatePotential('auto')}
                  className="px-2.5 py-1 rounded bg-amber-500 text-stone-950 text-[11px] font-bold cursor-pointer"
                >
                  {t(locale, 'potential.autoAssign')}
                </button>
              )}
            </div>
            <div className="grid grid-cols-2 gap-2">
              {(['sucManh', 'thanPhap', 'sinhKhi', 'noiCong'] as const).map((k) => (
                <div key={k} className="flex items-center justify-between bg-stone-900/70 rounded-lg px-2.5 py-1.5 text-xs">
                  <span>{t(locale, `potential.${k}`)}: <b>{p.potential[k]}</b></span>
                  <button
                    type="button"
                    disabled={p.unspentPotential <= 0}
                    onClick={() => allocatePotential(k)}
                    className="w-6 h-6 rounded bg-amber-600/90 text-stone-950 font-bold disabled:opacity-35 cursor-pointer"
                  >
                    +
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Chính - Tà Alignment */}
          <div className="ink-paper-card rounded-xl p-3">
            <div className="flex items-center justify-between text-xs font-bold mb-1.5">
              <span className={branch === 'righteous' ? 'text-sky-300' : branch === 'demonic' ? 'text-red-400' : 'text-amber-200'}>
                {t(locale, `alignment.${branch}`)}
              </span>
              <span>{p.alignment > 0 ? `+${p.alignment}` : p.alignment}</span>
            </div>
            <div className="relative h-2.5 rounded-full bg-gradient-to-r from-red-700 via-stone-600 to-sky-500 overflow-hidden">
              <div
                className="absolute top-0 bottom-0 w-2 bg-white shadow"
                style={{ left: `calc(${((p.alignment + 100) / 200) * 100}% - 4px)` }}
              />
            </div>
            <p className="text-[11px] text-amber-100/80 mt-2">{t(locale, `alignment.${branch}Perk`)}</p>
          </div>
        </div>

        {/* Right: Interactive 8-Node Meridian Body Chart */}
        <div className="ink-paper-card rounded-xl p-3 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-xs font-bold text-amber-300 uppercase">
              {t(locale, 'panel.char.meridians')}
            </h3>
            <span className="text-xs font-bold text-emerald-300">☯ {p.chanKhi}</span>
          </div>

          <div className="relative w-full h-64 rounded-xl bg-stone-950/75 border border-amber-300/20 overflow-hidden">
            {/* Subtle silhouette & energy meridian lines */}
            <svg viewBox="0 0 100 100" className="absolute inset-0 w-full h-full opacity-35">
              <circle cx="50" cy="14" r="8" fill="none" stroke="#d4af6a" strokeWidth="1" />
              <line x1="50" y1="22" x2="50" y2="62" stroke="#d4af6a" strokeWidth="1.2" />
              <line x1="20" y1="50" x2="80" y2="50" stroke="#d4af6a" strokeWidth="1" />
              <line x1="50" y1="62" x2="40" y2="90" stroke="#d4af6a" strokeWidth="1" />
              <line x1="50" y1="62" x2="60" y2="90" stroke="#d4af6a" strokeWidth="1" />
            </svg>

            {MERIDIANS.map((m) => {
              const lv = p.meridians[m.id] ?? 0;
              const selected = m.id === selectedMeridian;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMeridian(m.id)}
                  style={{ left: `${m.x}%`, top: `${m.y}%` }}
                  className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 flex flex-col items-center justify-center transition-transform cursor-pointer ${
                    selected
                      ? 'scale-110 border-amber-300 bg-amber-600/80 text-stone-950'
                      : lv > 0
                        ? 'border-emerald-400 bg-emerald-950/90 text-emerald-200'
                        : 'border-stone-500 bg-stone-900/90 text-stone-300'
                  }`}
                >
                  <span className="text-[9px] font-bold leading-none">{t(locale, m.nameKey).slice(0, 4)}</span>
                  <span className="text-[9px] leading-none mt-0.5">{lv}/{m.maxLevel}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 bg-stone-900/75 rounded-lg p-2.5 flex items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-amber-200">
                {t(locale, mDef.nameKey)} ({mLevel}/{mDef.maxLevel})
              </div>
              <div className="text-[11px] text-amber-100/75">{t(locale, mDef.descKey)}</div>
            </div>
            {mLevel < mDef.maxLevel ? (
              <button
                type="button"
                onClick={() => upgradeMeridian(mDef.id)}
                className="seal-btn px-3 py-1.5 rounded-lg text-xs font-bold text-amber-50 shrink-0 cursor-pointer"
              >
                {t(locale, 'panel.char.upgradeMeridian', { cost: mCost })}
              </button>
            ) : (
              <span className="text-xs font-bold text-emerald-400 shrink-0">
                {t(locale, 'panel.char.maxLevel')}
              </span>
            )}
          </div>
        </div>
      </div>
    </PanelShell>
  );
}
