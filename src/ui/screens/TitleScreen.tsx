import { useState } from 'react';
import { SECT_LIST } from '../../data/sects';
import { resolveAssetUrl } from '../../game/render/assetLoader';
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
    <div
      className="relative w-full h-full overflow-y-auto allow-scroll text-amber-50 flex flex-col items-center justify-start sm:justify-center p-3 sm:p-6 bg-cover bg-center"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(16,12,10,0.68) 0%, rgba(16,12,10,0.84) 100%), url('${resolveAssetUrl('assets/bg_title.webp')}')`,
      }}
    >
      <div className="w-full max-w-5xl space-y-4 my-auto">
        {/* Top Language Switcher */}
        <div className="flex justify-end gap-1.5">
          {LOCALES.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setLocale(loc.id)}
              className={`px-3 py-1 rounded-full text-xs font-bold border transition-colors cursor-pointer backdrop-blur-sm ${
                locale === loc.id
                  ? 'bg-amber-500 text-stone-950 border-amber-200'
                  : 'bg-stone-950/75 text-amber-200 border-amber-300/35 hover:border-amber-300'
              }`}
            >
              {loc.nativeName}
            </button>
          ))}
        </div>

        {/* Hero Title */}
        <div className="text-center space-y-1">
          <div className="inline-block px-3.5 py-0.5 rounded-full border border-amber-400/55 bg-red-950/75 text-[11px] font-bold tracking-widest text-amber-200 uppercase shadow">
            {t(locale, 'app.subtitle')}
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold tracking-wider text-amber-100 drop-shadow-[0_6px_22px_rgba(0,0,0,0.95)]">
            {t(locale, 'app.title')}
          </h1>
        </div>

        {/* Continue Saved Hero Banner */}
        {savedPreview && (
          <div className="ink-scroll-panel rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <img
                src={resolveAssetUrl(`assets/heroes/${savedPreview.player.sect}.webp`)}
                alt={savedPreview.player.name}
                className="w-12 h-12 rounded-xl object-contain bg-stone-950/80 border border-amber-400/50 p-0.5"
              />
              <div>
                <div className="text-sm sm:text-base font-bold text-amber-200">
                  {savedPreview.player.name}
                </div>
                <div className="text-xs text-amber-100/80">
                  {t(locale, 'app.savedCharSummary', {
                    level: savedPreview.player.level,
                    sect: t(locale, `sect.${savedPreview.player.sect}.name`),
                    cp: savedCp,
                  })}
                </div>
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

        {/* Visual 5-Sect Creation Panel */}
        <div className="ink-scroll-panel rounded-2xl p-3.5 sm:p-5 backdrop-blur-md">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
            {/* Left: Large Illustrated Hero Portrait & Weapon Showcase */}
            <div className="md:col-span-5 relative rounded-2xl overflow-hidden bg-gradient-to-b from-stone-900/75 via-stone-950/85 to-black/95 border border-amber-400/35 p-3 flex flex-col items-center">
              <div
                className="absolute inset-0 opacity-25 pointer-events-none"
                style={{
                  background: `radial-gradient(circle at 50% 45%, ${ELEMENT_COLORS[sect.element].main}, transparent 68%)`,
                }}
              />
              <img
                src={resolveAssetUrl(sect.heroSprite)}
                alt={t(locale, sect.nameKey)}
                className="relative h-52 sm:h-64 w-auto object-contain drop-shadow-[0_14px_24px_rgba(0,0,0,0.85)]"
              />
              <div className="relative mt-2 flex items-center gap-2.5 w-full bg-stone-950/80 rounded-xl p-2 border border-amber-300/20">
                <img
                  src={resolveAssetUrl(`assets/weapons/${sect.defaultWeaponArt}.webp`)}
                  alt="weapon"
                  className="w-11 h-11 rounded-lg object-cover border border-amber-400/50 shrink-0"
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-sm text-amber-100">{t(locale, sect.nameKey)}</span>
                    <span
                      className="text-[10px] font-bold px-1.5 py-0.5 rounded text-stone-950"
                      style={{ backgroundColor: ELEMENT_COLORS[sect.element].main }}
                    >
                      {t(locale, `element.${sect.element}`)}
                    </span>
                  </div>
                  <div className="text-[11px] text-amber-200/80 truncate">{t(locale, sect.roleKey)}</div>
                </div>
              </div>
            </div>

            {/* Right: 5-Sect Portrait Selector + Skills + Enter CTA */}
            <div className="md:col-span-7 space-y-3">
              <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                {SECT_LIST.map((s) => {
                  const active = s.id === selectedSect;
                  const ec = ELEMENT_COLORS[s.element];
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setSelectedSect(s.id)}
                      className={`rounded-xl p-1.5 flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                        active
                          ? 'bg-stone-800/95 border-amber-400 shadow-lg scale-[1.04]'
                          : 'bg-stone-950/75 border-stone-800 hover:border-amber-300/50'
                      }`}
                    >
                      <img
                        src={resolveAssetUrl(s.heroSprite)}
                        alt={t(locale, s.nameKey)}
                        className="w-11 h-12 sm:w-14 sm:h-16 object-contain"
                      />
                      <span className="font-bold text-[10px] sm:text-xs text-amber-50 truncate max-w-full">
                        {t(locale, s.nameKey)}
                      </span>
                      <span
                        className="text-[9px] font-bold px-1.5 rounded text-stone-950"
                        style={{ backgroundColor: ec.main }}
                      >
                        {t(locale, `element.${s.element}`)}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Concise 4-Skill Badges */}
              <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                {(['basic', 's1', 's2', 'ult'] as const).map((slot) => (
                  <div key={slot} className="ink-paper-card rounded-xl px-2.5 py-2">
                    <div className="font-bold text-amber-300 truncate">{t(locale, sect.skills[slot].nameKey)}</div>
                    <div className="text-[10px] text-amber-100/75 line-clamp-2 mt-0.5">
                      {t(locale, sect.skills[slot].descKey)}
                    </div>
                  </div>
                ))}
              </div>

              {/* Name Input & Enter Button */}
              <div className="flex flex-col sm:flex-row gap-2 pt-1">
                <input
                  type="text"
                  maxLength={20}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t(locale, 'app.charNamePlaceholder')}
                  className="flex-1 px-3.5 py-2.5 rounded-xl bg-stone-950/90 border border-amber-300/35 text-sm text-amber-50 placeholder:text-stone-500 focus:outline-none focus:border-amber-400"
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
      </div>
    </div>
  );
}
