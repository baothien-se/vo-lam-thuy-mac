import { ENCOUNTERS } from '../../data/progression';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function EncounterModal() {
  const activeEncounterId = useGameStore((s) => s.activeEncounterId);
  const locale = useGameStore((s) => s.locale);
  const chooseEncounter = useGameStore((s) => s.chooseEncounter);

  if (!activeEncounterId) return null;
  const enc = ENCOUNTERS.find((e) => e.id === activeEncounterId);
  if (!enc) return null;

  return (
    <PanelShell title={t(locale, enc.titleKey)} onClose={() => chooseEncounter(1)} maxWidth="max-w-lg">
      <p className="text-sm text-amber-100/90 leading-relaxed">{t(locale, enc.descKey)}</p>
      <div className="space-y-2.5 pt-2">
        {enc.choices.map((c, idx) => (
          <button
            key={idx}
            type="button"
            onClick={() => chooseEncounter(idx as 0 | 1)}
            className="w-full text-left ink-paper-card hover:border-amber-400 rounded-xl p-3 transition-colors cursor-pointer"
          >
            <div className="text-sm font-bold text-amber-200">{t(locale, c.labelKey)}</div>
            <div className="text-xs text-amber-100/75 mt-0.5">{t(locale, c.hintKey)}</div>
          </button>
        ))}
      </div>
    </PanelShell>
  );
}
