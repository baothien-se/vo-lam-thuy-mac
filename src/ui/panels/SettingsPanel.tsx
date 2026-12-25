import { Download, RotateCcw, Save, Upload, Volume2 } from 'lucide-react';
import { useRef } from 'react';
import { audioManager } from '../../audio/audioManager';
import { LOCALES, t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function SettingsPanel() {
  const locale = useGameStore((s) => s.locale);
  const audio = useGameStore((s) => s.audioSettings);
  const setLocale = useGameStore((s) => s.setLocale);
  const updateAudio = useGameStore((s) => s.updateAudio);
  const setPanel = useGameStore((s) => s.setPanel);
  const saveNow = useGameStore((s) => s.saveNow);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const importSaveJson = useGameStore((s) => s.importSaveJson);
  const resetCharacter = useGameStore((s) => s.resetCharacter);
  const uploadCustomBgm = useGameStore((s) => s.uploadCustomBgm);
  const clearCustomBgm = useGameStore((s) => s.clearCustomBgm);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const mp3Ref = useRef<HTMLInputElement | null>(null);

  const handleExport = () => {
    const json = exportSaveJson();
    if (!json) return;
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `vo-lam-thuy-mac-save.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    importSaveJson(text);
    e.target.value = '';
  };

  return (
    <PanelShell title={t(locale, 'panel.settings.title')} onClose={() => setPanel(null)} maxWidth="max-w-xl">
      {/* Multi-Language Switcher */}
      <div className="ink-paper-card rounded-xl p-3">
        <h3 className="text-xs font-bold text-amber-300 uppercase mb-2">{t(locale, 'app.language')}</h3>
        <div className="grid grid-cols-3 gap-2">
          {LOCALES.map((loc) => (
            <button
              key={loc.id}
              type="button"
              onClick={() => setLocale(loc.id)}
              className={`py-2 rounded-lg text-xs font-bold border cursor-pointer ${
                locale === loc.id
                  ? 'bg-amber-500 text-stone-950 border-amber-300'
                  : 'bg-stone-900/80 text-amber-100 border-stone-700 hover:border-amber-400'
              }`}
            >
              {loc.nativeName}
            </button>
          ))}
        </div>
      </div>

      {/* Audio Mixer */}
      <div className="ink-paper-card rounded-xl p-3 space-y-2.5">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-bold text-amber-300 uppercase">{t(locale, 'panel.settings.audio')}</h3>
          <button
            type="button"
            onClick={() => audioManager.playAudioPreview()}
            className="px-2.5 py-1 rounded bg-amber-600/85 hover:bg-amber-500 text-stone-950 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5" />
            {t(locale, 'panel.settings.testAudio')}
          </button>
        </div>

        {(
          [
            ['master', 'panel.settings.master'],
            ['bgm', 'panel.settings.bgm'],
            ['sfx', 'panel.settings.sfx'],
          ] as const
        ).map(([key, labelKey]) => (
          <label key={key} className="block text-xs text-amber-100/90">
            <div className="flex justify-between mb-1">
              <span>{t(locale, labelKey)}</span>
              <span>{Math.round(audio[key] * 100)}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={100}
              value={Math.round(audio[key] * 100)}
              onChange={(e) => updateAudio({ [key]: Number(e.target.value) / 100, muted: false })}
              className="w-full accent-amber-500"
            />
          </label>
        ))}

        <label className="flex items-center gap-2 text-xs text-amber-100 cursor-pointer">
          <input
            type="checkbox"
            checked={audio.muted}
            onChange={(e) => updateAudio({ muted: e.target.checked })}
            className="accent-red-600"
          />
          {t(locale, 'panel.settings.mute')}
        </label>

        {/* Custom User MP3 Upload */}
        <div className="pt-2 border-t border-amber-300/15 flex flex-wrap items-center justify-between gap-2">
          {audio.customBgmName ? (
            <>
              <span className="text-[11px] text-emerald-300 truncate">
                🎵 {t(locale, 'audio.customActive', { name: audio.customBgmName })}
              </span>
              <button
                type="button"
                onClick={() => clearCustomBgm()}
                className="px-2.5 py-1 rounded bg-stone-800 text-[11px] text-amber-200 cursor-pointer"
              >
                {t(locale, 'audio.clearCustom')}
              </button>
            </>
          ) : (
            <button
              type="button"
              onClick={() => mp3Ref.current?.click()}
              className="w-full py-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 border border-amber-300/30 text-xs font-bold text-amber-200 cursor-pointer"
            >
              🎵 {t(locale, 'audio.customBgm')}
            </button>
          )}
          <input
            ref={mp3Ref}
            type="file"
            accept="audio/*"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0];
              if (f) uploadCustomBgm(f);
              e.target.value = '';
            }}
          />
        </div>
      </div>

      {/* Save / Export / Import */}
      <div className="ink-paper-card rounded-xl p-3 space-y-2.5">
        <h3 className="text-xs font-bold text-amber-300 uppercase">{t(locale, 'panel.settings.saveTitle')}</h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            type="button"
            onClick={() => saveNow(false)}
            className="py-2 px-2 rounded-lg bg-emerald-700/85 hover:bg-emerald-600 text-xs font-bold text-white flex items-center justify-center gap-1 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            {t(locale, 'panel.settings.saveNow')}
          </button>
          <button
            type="button"
            onClick={handleExport}
            className="py-2 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-bold text-amber-100 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            {t(locale, 'panel.settings.exportSave')}
          </button>
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="py-2 px-2 rounded-lg bg-stone-800 hover:bg-stone-700 text-xs font-bold text-amber-100 flex items-center justify-center gap-1 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            {t(locale, 'panel.settings.importSave')}
          </button>
          <button
            type="button"
            onClick={() => resetCharacter()}
            className="py-2 px-2 rounded-lg bg-red-900/80 hover:bg-red-800 text-xs font-bold text-red-100 flex items-center justify-center gap-1 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {t(locale, 'panel.settings.resetSave')}
          </button>
        </div>
        <input ref={fileRef} type="file" accept="application/json" onChange={handleImportFile} className="hidden" />
        <p className="text-[11px] text-amber-100/70 leading-relaxed">{t(locale, 'panel.settings.controls')}</p>
      </div>
    </PanelShell>
  );
}
