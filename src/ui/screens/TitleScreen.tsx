import { useState } from 'react';
import { SECT_LIST } from '../../data/sects';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { computeDerivedStats } from '../../game/sim/stats';
import type { SectId } from '../../game/types';
import { LOCALES, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

export function TitleScreen() {
  const locale = useGameStore((s) => s.locale);
  const savedPreview = useGameStore((s) => s.savedPreview);
  const setLocale = useGameStore((s) => s.setLocale);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);

  const [selectedSect, setSelectedSect] = useState<SectId>('cai_bang');
  const [name, setName] = useState('');

  const sect = SECT_LIST.find((s) => s.id === selectedSect) ?? SECT_LIST[0];
  const savedCp = savedPreview ? computeDerivedStats(savedPreview.player).combatPower : 0;

  return (
    <div className="w-full h-full overflow-y-auto allow-scroll bg-[radial-gradient(circle_at_top,#2f261e_0%,#161412_70%)] text-amber-50 flex flex-col items-center justify-start sm:justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl space-y-5 my-auto">
        {/* Top Language Switcher */}
        <div className="flex justify-end gap-1.5">
          {LOCALES.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setLocale(loc.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                locale === loc.id
                  ? 'bg-amber-500 text-stone-950 border-amber-300'
                  : 'bg-stone-900/70 text-amber-200/80 border-amber-300/25 hover:border-amber-300'
              }`}
            >
              {loc.nativeName}
            </button>
          ))}
        </div>

        {/* Hero Calligraphy Header */}
        <div className="text-center space-y-1.5">
          <div className="inline-block px-3 py-0.5 rounded-full border border-red-500/50 bg-red-950/40 text-[11px] font-bold tracking-widest text-red-200 uppercase">
            {t(locale, 'app.subtitle')}
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-wider text-amber-100 drop-shadow-[0_4px_16px_rgba(200,62,43,0.4)]">
            {t(locale, 'app.title')}
          </h1>
          <p className="text-xs sm:text-sm text-amber-200/75">{t(locale, 'app.tagline')}</p>
        </div>

        {/* Continue Saved Hero Banner */}
        {savedPreview && (
          <div className="ink-scroll-panel rounded-2xl p-3.5 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
            <div>
              <div className="text-sm sm:text-base font-bold text-amber-200">
                {savedPreview.player.name}
              </div>
              <div className="text-xs text-amber-100/75">
                {t(locale, 'app.savedCharSummary', {
                  level: savedPreview.player.level,
                  sect: t(locale, `sect.${savedPreview.player.sect}.name`),
                  cp: savedCp,
                })}
              </div>
            </div>
            <button
              type="button"
              onClick={() => continueSavedGame()}
              className="seal-btn w-full sm:w-auto px-6 py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
            >
              {t(locale, 'app.continue')}
            </button>
          </div>
        )}

        {/* New Character & 5 Sects Showcase */}
        <div className="ink-scroll-panel rounded-2xl p-4 sm:p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <h2 className="text-sm font-bold text-amber-300 uppercase tracking-wider">
              {t(locale, 'app.chooseSect')}
            </h2>
            <span className="text-[11px] text-amber-200/70">{t(locale, 'element.counterHint')}</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
            {SECT_LIST.map((s) => {
              const active = s.id === selectedSect;
              const ec = ELEMENT_COLORS[s.element];
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSelectedSect(s.id)}
                  className={`rounded-xl p-2.5 text-left border transition-all cursor-pointer ${
                    active
                      ? 'bg-stone-800/95 border-amber-400 shadow-lg scale-[1.02]'
                      : 'bg-stone-950/60 border-stone-800 hover:border-amber-300/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-bold text-sm text-amber-50">{t(locale, s.nameKey)}</span>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded text-stone-950"
                      style={{ backgroundColor: ec.main }}
                    >
                      {t(locale, `element.${s.element}`)}
                    </span>
                  </div>
                  <div className="text-[10px] text-amber-200/75 mt-1">{t(locale, s.roleKey)}</div>
                </button>
              );
            })}
          </div>

          {/* Selected Sect Detail */}
          <div className="ink-paper-card rounded-xl p-3 space-y-2">
            <p className="text-xs sm:text-sm text-amber-100/90">{t(locale, sect.descKey)}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
              {(['basic', 's1', 's2', 'ult'] as const).map((slot) => (
                <div key={slot} className="bg-stone-950/60 rounded-lg px-2.5 py-1.5">
                  <span className="font-bold text-amber-300">{t(locale, sect.skills[slot].nameKey)}: </span>
                  <span className="text-amber-100/75">{t(locale, sect.skills[slot].descKey)}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Name Input + Enter Jianghu CTA */}
          <div className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              maxLength={20}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t(locale, 'app.charNamePlaceholder')}
              className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-950/85 border border-amber-300/30 text-sm text-amber-50 placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
            />
            <button
              type="button"
              onClick={() => startNewGame(name.trim() || t(locale, 'app.defaultCharName'), selectedSect)}
              className="seal-btn px-7 py-2.5 rounded-xl text-sm font-bold text-amber-50 cursor-pointer"
            >
              {t(locale, 'app.enterJianghu')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
