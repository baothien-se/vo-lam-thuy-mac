import {
  Backpack,
  BookOpen,
  Compass,
  Flame,
  ScrollText,
  Settings,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { Minimap } from './Minimap';

export function GameHud() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const audioSettings = useGameStore((s) => s.audioSettings);
  const toasts = useGameStore((s) => s.toasts);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const updateAudio = useGameStore((s) => s.updateAudio);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const summonBoss = useGameStore((s) => s.summonBoss);

  if (!hud) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const expPct = Math.max(0, Math.min(100, (hud.exp / Math.max(1, hud.expToNext)) * 100));
  const elemColor = ELEMENT_COLORS[hud.element].main;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 safe-area-hud flex flex-col justify-between">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Player Frame */}
        <div className="pointer-events-auto ink-scroll-panel rounded-xl px-2 py-1.5 sm:px-3 sm:py-2.5 w-[166px] sm:w-[255px]">
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold text-stone-950 shrink-0"
                style={{ backgroundColor: elemColor }}
              >
                {t(locale, `element.${hud.element}`).slice(0, 1)}
              </span>
              <span className="font-bold text-xs sm:text-sm text-amber-50 truncate">{hud.name}</span>
            </div>
            <span className="text-[11px] font-bold text-amber-300 shrink-0">
              {t(locale, 'hud.level', { level: hud.level })}
            </span>
          </div>

          <div className="flex items-center justify-between text-[10px] text-amber-200/75 mt-0.5">
            <span className="truncate">{t(locale, hud.realmNameKey)}</span>
            <span className="shrink-0">{t(locale, 'hud.cp', { cp: hud.combatPower })}</span>
          </div>

          {/* HP Bar */}
          <div className="relative h-3 bg-stone-900 rounded-full overflow-hidden border border-stone-700 mt-1.5">
            <div
              className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-100"
              style={{ width: `${hpPct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white drop-shadow">
              {hud.hp}/{hud.maxHp}
              {hud.shield > 0 ? ` (+${hud.shield})` : ''}
            </span>
          </div>

          {/* MP Bar */}
          <div className="relative h-2.5 bg-stone-900 rounded-full overflow-hidden border border-stone-700 mt-1">
            <div
              className="h-full bg-gradient-to-r from-sky-700 to-sky-400 transition-all duration-100"
              style={{ width: `${mpPct}%` }}
            />
            <span className="absolute inset-0 flex items-center justify-center text-[8px] font-bold text-white">
              {hud.mp}/{hud.maxMp}
            </span>
          </div>

          {/* EXP Thin Bar */}
          <div className="h-1 bg-stone-900 rounded-full overflow-hidden mt-1">
            <div className="h-full bg-amber-400" style={{ width: `${expPct}%` }} />
          </div>

          {/* Currency & Buff Chips */}
          <div className="flex items-center justify-between text-[10px] text-amber-100/85 mt-1.5 gap-1">
            <span>🪙 {hud.silver}</span>
            <span>✦ {hud.huyenTinh}</span>
            <span>☯ {hud.chanKhi}</span>
          </div>
          {(hud.counterBuffActive || hud.guaranteedCritActive) && (
            <div className="flex gap-1 mt-1">
              {hud.counterBuffActive && (
                <span className="px-1.5 py-0.5 rounded bg-red-700/80 text-[9px] font-bold text-amber-100">
                  +50% DMG
                </span>
              )}
              {hud.guaranteedCritActive && (
                <span className="px-1.5 py-0.5 rounded bg-amber-600/80 text-[9px] font-bold text-stone-950">
                  100% CRIT
                </span>
              )}
            </div>
          )}
        </div>

        {/* Top-Center: Boss Bar OR Tống Kim Scoreboard */}
        <div className="hidden md:flex flex-col items-center gap-1.5 max-w-[360px] w-full">
          {hud.tongKim.active && (
            <div className="ink-scroll-panel rounded-xl px-4 py-2 w-full text-center">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>{t(locale, 'hud.tongKimTimer', { sec: Math.ceil(hud.tongKim.timeRemaining) })}</span>
                <span>{t(locale, 'hud.tongKimMerit', { merit: hud.tongKim.merit })}</span>
              </div>
              <div className="text-xs text-sky-200 mt-0.5">
                {t(locale, 'hud.songVsJin', {
                  song: hud.tongKim.songScore,
                  jin: hud.tongKim.jinScore,
                })}
              </div>
            </div>
          )}

          {hud.activeBoss && (
            <div className="ink-scroll-panel rounded-xl px-3.5 py-2 w-full">
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-amber-200 flex items-center gap-1.5">
                  <span
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: ELEMENT_COLORS[hud.activeBoss.element].main }}
                  />
                  {t(locale, hud.activeBoss.nameKey)}
                  {hud.activeBoss.phase === 2 && (
                    <span className="px-1.5 py-0.5 rounded bg-red-700 text-[9px] text-white">
                      {t(locale, 'hud.phase2')}
                    </span>
                  )}
                </span>
                <span className="text-amber-100/80 text-[11px]">
                  {hud.activeBoss.hp}/{hud.activeBoss.maxHp}
                </span>
              </div>
              <div className="h-3 bg-stone-900 rounded-full overflow-hidden border border-amber-500/40 mt-1">
                <div
                  className="h-full bg-gradient-to-r from-red-800 via-red-600 to-amber-500 transition-all duration-100"
                  style={{ width: `${(hud.activeBoss.hp / Math.max(1, hud.activeBoss.maxHp)) * 100}%` }}
                />
              </div>
              {hud.activeBoss.maxPosture > 0 && (
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-[9px] text-yellow-300 font-bold shrink-0">
                    {hud.activeBoss.staggered ? t(locale, 'hud.staggered') : t(locale, 'hud.posture')}
                  </span>
                  <div className="flex-1 h-1.5 bg-stone-900 rounded-full overflow-hidden">
                    <div
                      className={`h-full transition-all ${
                        hud.activeBoss.staggered ? 'bg-red-500 animate-pulse' : 'bg-yellow-400'
                      }`}
                      style={{
                        width: hud.activeBoss.staggered
                          ? '100%'
                          : `${(hud.activeBoss.posture / hud.activeBoss.maxPosture) * 100}%`,
                      }}
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Top-Right: Map Info, Minimap & Action Menu Icons */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            <div className="ink-scroll-panel rounded-lg px-2 py-1 text-right">
              <div className="text-[11px] font-bold text-amber-100">
                {t(locale, `map.${hud.mapId}.name`)}
              </div>
              <div className="text-[9px] text-amber-200/75">
                {hud.safeZone
                  ? t(locale, 'hud.safeZone')
                  : hud.tongKim.active
                    ? t(locale, 'hud.tongKimTimer', { sec: Math.ceil(hud.tongKim.timeRemaining) })
                    : hud.loiDai.active
                      ? t(locale, 'hud.loiDaiTier', { tier: hud.loiDai.tier })
                      : t(locale, 'hud.bossMeter', { pct: hud.bossMeter })}
              </div>
            </div>
            <Minimap data={hud.minimap} onClick={() => togglePanel('map')} />
          </div>

          {/* Menu Bar */}
          <div className="flex items-center gap-1 justify-end">
            <button
              type="button"
              onClick={() => togglePanel('inventory')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.inventory')} [B]`}
            >
              <Backpack className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => togglePanel('character')}
              className="relative ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.character')} [C]`}
            >
              <Sparkles className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              {hud.unspentPotential > 0 && (
                <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => togglePanel('manuals')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.manuals')} [V]`}
            >
              <BookOpen className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => togglePanel('map')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.map')} [M]`}
            >
              <Compass className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => updateAudio({ muted: !audioSettings.muted })}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={t(locale, 'panel.settings.mute')}
            >
              {audioSettings.muted ? (
                <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" />
              ) : (
                <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              )}
            </button>
            <button
              type="button"
              onClick={() => togglePanel('settings')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-100 hover:border-amber-300 cursor-pointer"
              title={t(locale, 'menu.settings')}
            >
              <Settings className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
          </div>

          {/* Boss Token Summon Button in Field Maps */}
          {!hud.safeZone && !hud.tongKim.active && !hud.loiDai.active && !hud.activeBoss && hud.bossTokens > 0 && (
            <button
              type="button"
              onClick={() => summonBoss()}
              className="seal-btn px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-50 flex items-center gap-1 cursor-pointer"
            >
              <Flame className="w-3.5 h-3.5" />
              {t(locale, 'hud.summonBoss', { count: hud.bossTokens })}
            </button>
          )}
        </div>
      </div>

      {/* Mobile Compact Boss Bar */}
      {hud.activeBoss && (
        <div className="md:hidden mx-auto w-[86vw] max-w-[340px] ink-scroll-panel rounded-lg px-3 py-1.5 mt-1">
          <div className="flex justify-between text-[11px] font-bold text-amber-200">
            <span className="truncate">{t(locale, hud.activeBoss.nameKey)}</span>
            <span>{hud.activeBoss.hp}/{hud.activeBoss.maxHp}</span>
          </div>
          <div className="h-2 bg-stone-900 rounded-full overflow-hidden mt-1">
            <div
              className="h-full bg-gradient-to-r from-red-700 to-amber-500"
              style={{ width: `${(hud.activeBoss.hp / Math.max(1, hud.activeBoss.maxHp)) * 100}%` }}
            />
          </div>
        </div>
      )}

      {/* Left-Middle Quest Tracker */}
      <div className="pointer-events-auto self-start mt-2 max-w-[210px] sm:max-w-[245px]">
        <div className="ink-scroll-panel rounded-xl px-2.5 py-2">
          <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-amber-300">
            <span className="flex items-center gap-1 truncate">
              <ScrollText className="w-3.5 h-3.5 shrink-0" />
              {t(locale, hud.questTitleKey)}
            </span>
            <span className="shrink-0">
              {t(locale, 'hud.questProgress', { cur: hud.questProgress, max: hud.questTarget })}
            </span>
          </div>
          <p className="text-[10px] text-amber-100/75 mt-0.5 leading-snug line-clamp-2">
            {t(locale, hud.questDescKey)}
          </p>
          {hud.questReady && (
            <button
              type="button"
              onClick={() => claimQuest()}
              className="mt-1.5 w-full seal-btn py-1 rounded text-[11px] font-bold text-amber-50 cursor-pointer"
            >
              {t(locale, 'hud.claimQuest')}
            </button>
          )}
        </div>
      </div>

      {/* Floating Toasts */}
      <div className="fixed left-1/2 -translate-x-1/2 top-24 sm:top-28 z-30 flex flex-col items-center gap-1.5 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold shadow-lg border backdrop-blur-sm ${
              toast.tone === 'gold'
                ? 'bg-amber-950/90 border-amber-400 text-amber-200'
                : toast.tone === 'danger'
                  ? 'bg-red-950/90 border-red-400 text-red-200'
                  : toast.tone === 'success'
                    ? 'bg-emerald-950/90 border-emerald-400 text-emerald-200'
                    : 'bg-stone-900/90 border-stone-500 text-amber-50'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>

      <div />
    </div>
  );
}
