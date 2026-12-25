import {
  Backpack,
  BookMarked,
  BookOpen,
  Castle,
  Compass,
  Flame,
  Navigation,
  ScrollText,
  Settings,
  Sparkles,
  Store,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { DUNGEONS } from '../../data/dungeons';
import { SECTS } from '../../data/sects';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { Minimap } from './Minimap';

export function GameHud() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const audioSettings = useGameStore((s) => s.audioSettings);
  const toasts = useGameStore((s) => s.toasts);
  const activeBanter = useGameStore((s) => s.activeBanter);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const updateAudio = useGameStore((s) => s.updateAudio);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const startQuestAutoPath = useGameStore((s) => s.startQuestAutoPath);
  const toggleMount = useGameStore((s) => s.toggleMount);
  const summonBoss = useGameStore((s) => s.summonBoss);

  if (!hud) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const expPct = Math.max(0, Math.min(100, (hud.exp / Math.max(1, hud.expToNext)) * 100));
  const elemColor = ELEMENT_COLORS[hud.element].main;
  const heroSprite = SECTS[hud.sect].heroSprite;

  return (
    <div className="pointer-events-none fixed inset-0 z-10 safe-area-hud flex flex-col justify-between">
      {/* Top Bar */}
      <div className="flex items-start justify-between gap-2">
        {/* Top-Left: Illustrated Hero Portrait + Bars */}
        <div className="pointer-events-auto ink-scroll-panel rounded-xl px-2 py-1.5 sm:px-2.5 sm:py-2 w-[185px] sm:w-[272px] flex items-center gap-2">
          <div
            className="relative w-11 h-11 sm:w-14 sm:h-14 rounded-xl bg-stone-950 border-2 overflow-hidden shrink-0 flex items-center justify-center"
            style={{ borderColor: elemColor }}
          >
            <img
              src={resolveAssetUrl(heroSprite)}
              alt={hud.name}
              className="w-full h-full object-contain scale-110"
            />
            <span
              className="absolute bottom-0 right-0 px-1 text-[9px] font-bold text-stone-950 rounded-tl"
              style={{ backgroundColor: elemColor }}
            >
              {hud.level}
            </span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between gap-1">
              <span className="font-bold text-xs sm:text-sm text-amber-50 truncate">{hud.name}</span>
              <span className="text-[10px] font-bold text-amber-300 shrink-0">⚔ {hud.combatPower}</span>
            </div>

            {/* HP */}
            <div className="relative h-3 bg-stone-900 rounded-full overflow-hidden border border-stone-700 mt-1">
              <div
                className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-100"
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[8px] sm:text-[9px] font-bold text-white drop-shadow">
                {hud.hp}/{hud.maxHp}
              </span>
            </div>

            {/* MP */}
            <div className="relative h-2 bg-stone-900 rounded-full overflow-hidden border border-stone-700 mt-0.5">
              <div
                className="h-full bg-gradient-to-r from-sky-700 to-sky-400 transition-all duration-100"
                style={{ width: `${mpPct}%` }}
              />
            </div>

            {/* EXP */}
            <div className="h-1 bg-stone-900 rounded-full overflow-hidden mt-0.5">
              <div className="h-full bg-amber-400" style={{ width: `${expPct}%` }} />
            </div>

            <div className="flex items-center justify-between text-[9px] sm:text-[10px] text-amber-100/90 mt-1">
              <span>🪙{hud.silver}</span>
              <span>💎{hud.knb}</span>
              <span>🏮{hud.thongBao}</span>
              <span>☯{hud.chanKhi}</span>
            </div>
          </div>
        </div>

        {/* Top-Center: Boss Bar OR Tống Kim OR Dungeon Floor */}
        <div className="hidden md:flex flex-col items-center gap-1.5 max-w-[380px] w-full">
          {hud.dungeon.active && (
            <div className="ink-scroll-panel rounded-xl px-4 py-1.5 text-xs font-bold text-amber-200">
              {t(locale, 'dungeon.floorHud', {
                name: t(locale, DUNGEONS[hud.dungeon.dungeonId].nameKey),
                floor: hud.dungeon.floor,
                max: hud.dungeon.maxFloors,
                sec: Math.ceil(hud.dungeon.timeRemaining),
              })}
            </div>
          )}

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
            <div className="ink-scroll-panel rounded-xl px-3 py-2 w-full flex items-center gap-2.5">
              <img
                src={resolveAssetUrl(
                  hud.activeBoss.spriteKey.startsWith('hero_')
                    ? `assets/heroes/${hud.activeBoss.spriteKey.slice(5)}.webp`
                    : `assets/enemies/${hud.activeBoss.spriteKey}.webp`
                )}
                alt="boss"
                className="w-11 h-11 rounded-lg object-contain bg-stone-950 border border-amber-400/60 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-bold">
                  <span className="text-amber-200 truncate">{t(locale, hud.activeBoss.nameKey)}</span>
                  <span className="text-[11px] text-amber-100/80 shrink-0">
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
                        className={`h-full ${hud.activeBoss.staggered ? 'bg-red-500 animate-pulse' : 'bg-yellow-400'}`}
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
            </div>
          )}
        </div>

        {/* Top-Right: Minimap & Icon Action Bar */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <div className="flex items-center gap-1.5">
            <div className="hidden sm:block ink-scroll-panel rounded-lg px-2 py-1 text-right">
              <div className="text-[11px] font-bold text-amber-100">{t(locale, `map.${hud.mapId}.name`)}</div>
              <div className="text-[9px] text-amber-200/75">
                {hud.safeZone
                  ? t(locale, 'hud.safeZone')
                  : hud.dungeon.active
                    ? `Tầng ${hud.dungeon.floor}/${hud.dungeon.maxFloors}`
                    : t(locale, 'hud.bossMeter', { pct: hud.bossMeter })}
              </div>
            </div>
            <Minimap data={hud.minimap} onClick={() => togglePanel('map')} />
          </div>

          {/* Icon-First Feature Strip */}
          <div className="flex items-center gap-1 flex-wrap justify-end max-w-[190px] sm:max-w-none">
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
              {hud.unspentPotential > 0 && <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500" />}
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
              onClick={() => togglePanel('dungeon')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-amber-300 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.dungeon')} [P]`}
            >
              <Castle className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => togglePanel('mounts')}
              className="ink-paper-card px-1.5 py-1 sm:p-2 rounded-lg text-xs text-amber-100 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.mounts')} [H]`}
            >
              🐎
            </button>
            <button
              type="button"
              onClick={() => togglePanel('market')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-emerald-300 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.market')} [N]`}
            >
              <Store className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
            </button>
            <button
              type="button"
              onClick={() => togglePanel('story')}
              className="ink-paper-card p-1.5 sm:p-2 rounded-lg text-rose-300 hover:border-amber-300 cursor-pointer"
              title={`${t(locale, 'menu.story')} [O]`}
            >
              <BookMarked className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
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
              {audioSettings.muted ? <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-red-400" /> : <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />}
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

          {/* Quick Mount Toggle + Boss Token Summon */}
          <div className="flex items-center gap-1.5">
            {hud.activeMount && (
              <button
                type="button"
                onClick={() => toggleMount()}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border cursor-pointer ${
                  hud.mounted
                    ? 'bg-amber-500 border-amber-200 text-stone-950'
                    : 'ink-paper-card text-amber-100'
                }`}
                title="T"
              >
                🐎 {t(locale, hud.mounted ? 'mount.dismount' : 'mount.ride')}
              </button>
            )}
            {!hud.safeZone && !hud.tongKim.active && !hud.loiDai.active && !hud.dungeon.active && !hud.activeBoss && hud.bossTokens > 0 && (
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
      </div>

      {/* Mobile Compact Boss Bar */}
      {hud.activeBoss && (
        <div className="md:hidden mx-auto w-[88vw] max-w-[340px] ink-scroll-panel rounded-lg px-2.5 py-1.5 mt-1 flex items-center gap-2">
          <img
            src={resolveAssetUrl(
              hud.activeBoss.spriteKey.startsWith('hero_')
                ? `assets/heroes/${hud.activeBoss.spriteKey.slice(5)}.webp`
                : `assets/enemies/${hud.activeBoss.spriteKey}.webp`
            )}
            alt="boss"
            className="w-8 h-8 rounded object-contain bg-stone-950 border border-amber-400/60"
          />
          <div className="flex-1">
            <div className="flex justify-between text-[10px] font-bold text-amber-200">
              <span className="truncate">{t(locale, hud.activeBoss.nameKey)}</span>
              <span>{hud.activeBoss.hp}/{hud.activeBoss.maxHp}</span>
            </div>
            <div className="h-2 bg-stone-900 rounded-full overflow-hidden mt-0.5">
              <div
                className="h-full bg-gradient-to-r from-red-700 to-amber-500"
                style={{ width: `${(hud.activeBoss.hp / Math.max(1, hud.activeBoss.maxHp)) * 100}%` }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Left-Middle Interactive Story Quest Tracker with Auto-Path Button */}
      <div className="pointer-events-auto self-start mt-2 max-w-[205px] sm:max-w-[252px]">
        <div className="ink-scroll-panel rounded-xl px-2.5 py-2 space-y-1">
          <div className="flex items-center justify-between gap-1 text-[11px] font-bold text-amber-300">
            <span className="flex items-center gap-1 truncate">
              <ScrollText className="w-3.5 h-3.5 shrink-0" />
              <span className="px-1 rounded bg-red-900/80 text-[9px] text-amber-100">
                {t(locale, 'quest.chapterTag', { ch: hud.questChapter })}
              </span>
              <span className="truncate">{t(locale, hud.questTitleKey)}</span>
            </span>
            <span className="shrink-0">
              {t(locale, 'hud.questProgress', { cur: hud.questProgress, max: hud.questTarget })}
            </span>
          </div>
          <p className="text-[10px] text-amber-100/80 leading-snug line-clamp-2">
            {t(locale, hud.questGuideKey)}
          </p>
          <div className="flex gap-1.5 pt-0.5">
            {hud.questReady ? (
              <button
                type="button"
                onClick={() => claimQuest()}
                className="flex-1 seal-btn py-1 rounded text-[11px] font-bold text-amber-50 cursor-pointer"
              >
                {t(locale, 'hud.claimQuest')}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => startQuestAutoPath()}
                className="flex-1 py-1 px-2 rounded bg-amber-600/90 hover:bg-amber-500 text-stone-950 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
                title="G"
              >
                <Navigation className="w-3 h-3" />
                {t(locale, hud.autoPathActive ? 'quest.autoGoing' : 'quest.autoGo')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Live In-Battle Boss & Ally Banter Banner */}
      {activeBanter && (
        <div className="fixed left-1/2 -translate-x-1/2 top-24 sm:top-28 z-20 w-[90vw] max-w-md pointer-events-none">
          <div
            className={`ink-scroll-panel rounded-2xl px-3 py-2 flex items-center gap-2.5 border-2 shadow-xl ${
              activeBanter.tone === 'ally' ? 'border-sky-400/80' : 'border-amber-400/80'
            }`}
          >
            <img
              src={resolveAssetUrl(activeBanter.portrait)}
              alt={t(locale, activeBanter.speakerKey)}
              className="w-12 h-12 rounded-xl object-contain bg-stone-950 border border-amber-400/50 shrink-0"
            />
            <div className="min-w-0">
              <div
                className={`text-[11px] font-bold ${
                  activeBanter.tone === 'ally' ? 'text-sky-300' : 'text-amber-300'
                }`}
              >
                {t(locale, activeBanter.speakerKey)}
              </div>
              <p className="text-xs text-amber-50 leading-snug">
                “{t(locale, activeBanter.textKey)}”
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Floating Toasts */}
      <div className="fixed left-1/2 -translate-x-1/2 top-40 sm:top-44 z-30 flex flex-col items-center gap-1.5 pointer-events-none">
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
