import {
  BookMarked,
  ChevronDown,
  ChevronUp,
  Flame,
  MapPin,
  MessageSquare,
  Navigation,
  ScrollText,
} from 'lucide-react';
import { useState } from 'react';
import { DUNGEONS } from '../../data/dungeons';
import { SECTS } from '../../data/sects';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { useIsTouchMobile } from '../hooks/useIsTouchMobile';
import { Minimap } from './Minimap';

export function GameHud() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const toasts = useGameStore((s) => s.toasts);
  const activeBanter = useGameStore((s) => s.activeBanter);
  const zoneBanner = useGameStore((s) => s.zoneBanner);
  const combatLog = useGameStore((s) => s.combatLog);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const startQuestAutoPath = useGameStore((s) => s.startQuestAutoPath);
  const summonBoss = useGameStore((s) => s.summonBoss);
  const isMobile = useIsTouchMobile();
  const [questCollapsed, setQuestCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 840 : false
  );

  if (!hud) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const elemColor = ELEMENT_COLORS[hud.element].main;
  const heroSprite = SECTS[hud.sect].heroSprite;
  const questPct = Math.min(100, Math.round((hud.questProgress / Math.max(1, hud.questTarget)) * 100));

  const alignColor =
    hud.alignmentBranch === 'righteous'
      ? 'text-sky-300 border-sky-400/40 bg-sky-950/70'
      : hud.alignmentBranch === 'demonic'
        ? 'text-red-300 border-red-400/40 bg-red-950/70'
        : 'text-amber-200 border-amber-400/35 bg-stone-900/80';

  return (
    <div className="pointer-events-none fixed inset-0 z-10 safe-area-hud flex flex-col justify-between">
      {/* ==================== TOP ROW ==================== */}
      <div className="flex items-start justify-between gap-2">
        {/* TOP-LEFT: Ornate Larger Hero Status Frame */}
        <div className="pointer-events-auto ink-scroll-panel rounded-2xl px-2.5 py-2 sm:px-3 sm:py-2.5 w-[205px] sm:w-[335px] flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={() => togglePanel('character')}
            className="relative w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-stone-950 border-2 overflow-hidden shrink-0 flex items-center justify-center cursor-pointer hover:brightness-110"
            style={{ borderColor: elemColor }}
            title={`${t(locale, 'menu.character')} [C]`}
          >
            <img
              src={resolveAssetUrl(heroSprite)}
              alt={hud.name}
              className="w-full h-full object-contain scale-110"
            />
            <span
              className="absolute bottom-0 right-0 px-1.5 py-0.5 text-[11px] font-extrabold text-stone-950 rounded-tl-lg leading-none"
              style={{ backgroundColor: elemColor }}
            >
              {hud.level}
            </span>
          </button>

          <div className="flex-1 min-w-0 space-y-1">
            <div className="flex items-center justify-between gap-1">
              <span className="font-wuxia font-bold text-sm sm:text-base text-amber-50 truncate">
                {hud.name}
              </span>
              <span className="text-xs font-extrabold text-amber-300 shrink-0">⚔ {hud.combatPower}</span>
            </div>

            {/* Realm + Sect + Alignment Badges */}
            <div className="flex flex-wrap items-center gap-1 text-[10px] sm:text-[11px] font-bold">
              <span
                className="px-1.5 py-0.5 rounded text-stone-950 leading-none"
                style={{ backgroundColor: elemColor }}
              >
                {t(locale, `element.${hud.element}`)}
              </span>
              <span className="px-1.5 py-0.5 rounded bg-amber-500/20 border border-amber-400/40 text-amber-200 leading-none truncate">
                {t(locale, hud.realmNameKey)}
              </span>
              {!isMobile && (
                <span className={`px-1.5 py-0.5 rounded border leading-none ${alignColor}`}>
                  {t(locale, `alignment.${hud.alignmentBranch}`)}
                </span>
              )}
            </div>

            {/* Crisp HP & MP Status Bars */}
            <div className="relative h-3.5 bg-stone-950 rounded-full overflow-hidden border border-red-500/40">
              <div
                className="h-full bg-gradient-to-r from-red-800 via-red-600 to-rose-500 transition-all duration-150"
                style={{ width: `${hpPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-white drop-shadow">
                {hud.hp} / {hud.maxHp}
              </span>
            </div>

            <div className="relative h-2.5 bg-stone-950 rounded-full overflow-hidden border border-sky-500/40">
              <div
                className="h-full bg-gradient-to-r from-blue-800 via-sky-500 to-cyan-400 transition-all duration-150"
                style={{ width: `${mpPct}%` }}
              />
              {!isMobile && (
                <span className="absolute inset-0 flex items-center justify-center text-[9px] font-bold text-white/95 drop-shadow">
                  {hud.mp} / {hud.maxMp}
                </span>
              )}
            </div>

            {/* 4-Currency Wallet */}
            <div className="flex items-center justify-between text-[11px] sm:text-xs font-bold text-amber-100/95 pt-0.5">
              <span className="text-amber-300">🪙 {hud.silver}</span>
              <span className="text-sky-300">💎 {hud.knb}</span>
              <span className="text-rose-300">🏮 {hud.thongBao}</span>
              <span className="text-emerald-300">☯ {hud.chanKhi}</span>
            </div>
          </div>
        </div>

        {/* TOP-CENTER: Boss Bar / Selected Target Info Plate / Tống Kim / Dungeon Floor */}
        <div className="hidden md:flex flex-col items-center gap-2 max-w-[420px] w-full">
          {hud.dungeon.active && (
            <div className="ink-scroll-panel rounded-xl px-4 py-2 text-sm font-bold text-amber-200">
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
              <div className="text-sm font-bold text-sky-200 mt-0.5">
                {t(locale, 'hud.songVsJin', {
                  song: hud.tongKim.songScore,
                  jin: hud.tongKim.jinScore,
                })}
              </div>
            </div>
          )}

          {hud.activeBoss ? (
            <div className="ink-scroll-panel rounded-2xl px-3.5 py-2.5 w-full flex items-center gap-3 border-amber-400/70">
              <img
                src={resolveAssetUrl(
                  hud.activeBoss.spriteKey.startsWith('hero_')
                    ? `assets/heroes/${hud.activeBoss.spriteKey.slice(5)}.webp`
                    : `assets/enemies/${hud.activeBoss.spriteKey}.webp`
                )}
                alt="boss"
                className="w-13 h-13 rounded-xl object-contain bg-stone-950 border-2 border-amber-400 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-sm font-bold">
                  <span className="text-amber-200 truncate">{t(locale, hud.activeBoss.nameKey)}</span>
                  <span className="text-xs text-amber-100/85 shrink-0">
                    {hud.activeBoss.hp}/{hud.activeBoss.maxHp}
                  </span>
                </div>
                <div className="h-3.5 bg-stone-900 rounded-full overflow-hidden border border-amber-500/50 mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-red-800 via-red-600 to-amber-500 transition-all duration-100"
                    style={{ width: `${(hud.activeBoss.hp / Math.max(1, hud.activeBoss.maxHp)) * 100}%` }}
                  />
                </div>
                {hud.activeBoss.maxPosture > 0 && (
                  <div className="mt-1 flex items-center gap-2">
                    <span className="text-[10px] text-yellow-300 font-bold shrink-0">
                      {hud.activeBoss.staggered ? t(locale, 'hud.staggered') : t(locale, 'hud.posture')}
                    </span>
                    <div className="flex-1 h-2 bg-stone-900 rounded-full overflow-hidden">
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
          ) : hud.selectedTarget ? (
            <div className="ink-scroll-panel rounded-xl px-3 py-2 w-[310px] flex items-center gap-2.5">
              <img
                src={resolveAssetUrl(
                  hud.selectedTarget.spriteKey.startsWith('hero_')
                    ? `assets/heroes/${hud.selectedTarget.spriteKey.slice(5)}.webp`
                    : `assets/enemies/${hud.selectedTarget.spriteKey}.webp`
                )}
                alt="target"
                className="w-10 h-10 rounded-lg object-contain bg-stone-950 border border-stone-600 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1 text-xs font-bold">
                  <span className="text-amber-100 truncate">
                    Lv.{hud.selectedTarget.level} {t(locale, hud.selectedTarget.nameKey)}
                  </span>
                  <span
                    className="px-1.5 py-0.5 rounded text-[10px] font-bold text-stone-950 shrink-0"
                    style={{ backgroundColor: ELEMENT_COLORS[hud.selectedTarget.element].main }}
                  >
                    {t(locale, `element.${hud.selectedTarget.element}`)}
                  </span>
                </div>
                <div className="h-2.5 bg-stone-950 rounded-full overflow-hidden border border-stone-700 mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-red-700 to-red-500 transition-all duration-100"
                    style={{ width: `${(hud.selectedTarget.hp / Math.max(1, hud.selectedTarget.maxHp)) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between text-[10px] mt-0.5">
                  <span className="text-amber-100/75">
                    {hud.selectedTarget.hp} / {hud.selectedTarget.maxHp}
                  </span>
                  {hud.selectedTarget.relation === 'counter' && (
                    <span className="text-emerald-400 font-bold">▲ {t(locale, 'hud.targetCounter')}</span>
                  )}
                  {hud.selectedTarget.relation === 'countered' && (
                    <span className="text-red-400 font-bold">▼ {t(locale, 'hud.targetCountered')}</span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* TOP-RIGHT: Large Interactive Detailed Minimap + Boss Summon */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <Minimap
            data={hud.minimap}
            mapName={t(locale, `map.${hud.mapId}.name`)}
            zoneLabel={
              hud.currentZone
                ? `${t(locale, hud.currentZone.nameKey)} (Lv.${hud.currentZone.minLevel}-${hud.currentZone.maxLevel})`
                : hud.safeZone
                  ? t(locale, 'hud.safeZone')
                  : null
            }
            onOpenWorldMap={() => togglePanel('map')}
          />

          {!hud.safeZone && !hud.tongKim.active && !hud.loiDai.active && !hud.dungeon.active && !hud.activeBoss && (
            <div className="flex items-center gap-1.5">
              <span className="ink-paper-card px-2.5 py-1 rounded-lg text-[11px] font-bold text-amber-200">
                🔥 {t(locale, 'hud.bossMeter', { pct: hud.bossMeter })}
              </span>
              {hud.bossTokens > 0 && (
                <button
                  type="button"
                  onClick={() => summonBoss()}
                  className="seal-btn px-2.5 py-1 rounded-lg text-xs font-bold text-amber-50 flex items-center gap-1 cursor-pointer"
                >
                  <Flame className="w-3.5 h-3.5" />
                  {t(locale, 'hud.summonBoss', { count: hud.bossTokens })}
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* ==================== MIDDLE ROW: DETAILED QUEST PANEL (LEFT) + COMBO STREAK (RIGHT) ==================== */}
      <div className="flex items-start justify-between gap-2 my-auto py-1">
        {/* Detailed Multi-Info Quest Tracker */}
        <div className="pointer-events-auto w-[212px] sm:w-[305px]">
          <div className="ink-scroll-panel rounded-2xl overflow-hidden border border-amber-400/45">
            {/* Quest Header Bar */}
            <div className="px-2.5 sm:px-3 py-1.5 sm:py-2 bg-gradient-to-r from-red-950/90 via-stone-900 to-stone-950 border-b border-amber-400/30 flex items-center justify-between gap-1.5">
              <div className="flex items-center gap-1.5 min-w-0">
                <ScrollText className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="px-1.5 py-0.5 rounded bg-amber-500 text-stone-950 text-[10px] font-extrabold shrink-0">
                  {t(locale, 'quest.chapterTag', { ch: hud.questChapter })}
                </span>
                <span className="text-xs sm:text-sm font-bold text-amber-100 truncate">
                  {t(locale, hud.questTitleKey)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setQuestCollapsed((v) => !v)}
                className="p-0.5 text-amber-200/80 hover:text-amber-100 cursor-pointer"
                aria-label="Toggle Quest Details"
              >
                {questCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {questCollapsed ? (
              <div className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                <span className="text-[11px] font-bold text-amber-200">
                  {t(locale, 'hud.questProgress', { cur: hud.questProgress, max: hud.questTarget })}
                </span>
                <button
                  type="button"
                  onClick={() => (hud.questReady ? claimQuest() : startQuestAutoPath())}
                  className="px-2.5 py-1 rounded-lg bg-amber-500 text-stone-950 text-[11px] font-extrabold cursor-pointer"
                >
                  {hud.questReady ? t(locale, 'hud.claimQuest') : t(locale, 'quest.autoGo')}
                </button>
              </div>
            ) : (
              <div className="p-3 space-y-2">
                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-amber-200/90 flex items-center gap-1">
                      {hud.questTargetMap && (
                        <>
                          <MapPin className="w-3.5 h-3.5 text-amber-400" />
                          {t(locale, 'hud.questTargetMap', { map: t(locale, `map.${hud.questTargetMap}.name`) })}
                        </>
                      )}
                    </span>
                    <span className={hud.questReady ? 'text-emerald-400' : 'text-amber-300'}>
                      {t(locale, 'hud.questProgress', { cur: hud.questProgress, max: hud.questTarget })}
                    </span>
                  </div>
                  <div className="h-2 bg-stone-950 rounded-full overflow-hidden border border-amber-500/30">
                    <div
                      className={`h-full transition-all duration-200 ${
                        hud.questReady ? 'bg-emerald-400' : 'bg-gradient-to-r from-amber-600 to-amber-300'
                      }`}
                      style={{ width: `${questPct}%` }}
                    />
                  </div>
                </div>

                {/* Clear Detailed Objective Guide */}
                <p className="text-xs text-amber-50/90 leading-relaxed">{t(locale, hud.questGuideKey)}</p>

                {/* Reward Preview Chips */}
                <div className="bg-stone-950/70 rounded-xl px-2.5 py-1.5 border border-amber-400/20">
                  <div className="text-[10px] font-bold text-amber-300/85 mb-1">
                    {t(locale, 'hud.questRewards')}
                  </div>
                  <div className="flex flex-wrap gap-1.5 text-[11px] font-bold">
                    <span className="text-amber-200">EXP +{hud.questRewards.exp}</span>
                    <span className="text-amber-300">🪙 +{hud.questRewards.silver}</span>
                    {hud.questRewards.knb && <span className="text-sky-300">💎 +{hud.questRewards.knb}</span>}
                    <span className="text-purple-300">✦ +{hud.questRewards.tinh}</span>
                    {hud.questRewards.mountId && (
                      <span className="text-emerald-300">🐎 {t(locale, `mount.${hud.questRewards.mountId}.name`)}</span>
                    )}
                    {hud.questRewards.manualId && (
                      <span className="text-rose-300">📜 {t(locale, `manual.${hud.questRewards.manualId}.name`)}</span>
                    )}
                  </div>
                </div>

                {/* Active Character Side Quests */}
                {hud.activeSideQuests.length > 0 && (
                  <div className="pt-1 border-t border-amber-400/20 space-y-1">
                    <div className="text-[10px] font-bold text-rose-300">
                      ♥ {t(locale, 'hud.sideQuestsActive')}
                    </div>
                    {hud.activeSideQuests.map((sq) => (
                      <button
                        key={sq.id}
                        type="button"
                        onClick={() => togglePanel('story')}
                        className="w-full flex items-center justify-between text-[11px] text-amber-100/90 hover:text-amber-200 cursor-pointer"
                      >
                        <span className="truncate">{t(locale, sq.titleKey)}</span>
                        <span className={sq.ready ? 'text-emerald-400 font-bold' : 'text-amber-300'}>
                          {sq.progress}/{sq.target}
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-1.5 pt-0.5">
                  {hud.questReady ? (
                    <button
                      type="button"
                      onClick={() => claimQuest()}
                      className="flex-1 seal-btn py-2 rounded-xl text-xs sm:text-sm font-extrabold text-amber-50 cursor-pointer"
                    >
                      ✓ {t(locale, 'hud.claimQuest')}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => startQuestAutoPath()}
                      className="flex-1 py-2 px-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs sm:text-sm font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                      title="G"
                    >
                      <Navigation className="w-4 h-4" />
                      {t(locale, hud.autoPathActive ? 'quest.autoGoing' : 'quest.autoGo')} [G]
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => togglePanel('story')}
                    className="px-2.5 py-2 rounded-xl bg-stone-800 hover:bg-stone-700 border border-amber-400/35 text-rose-300 cursor-pointer"
                    title={`${t(locale, 'menu.story')} [O]`}
                  >
                    <BookMarked className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right-Middle: Calligraphic Combo Counter */}
        {hud.comboCount >= 2 && (
          <div className="pr-2 sm:pr-4 text-right animate-pulse">
            <div className="font-wuxia text-3xl sm:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-red-600 drop-shadow-[0_3px_10px_rgba(0,0,0,0.9)]">
              {hud.comboCount}×
            </div>
            <div className="text-xs sm:text-sm font-extrabold tracking-widest text-amber-200 drop-shadow">
              {t(locale, 'hud.comboLabel')} • +{Math.min(25, hud.comboCount)}% DMG
            </div>
          </div>
        )}
      </div>

      {/* ==================== BOTTOM-LEFT (PC ONLY): CLASSIC JIANGHU CHAT & COMBAT LOG ==================== */}
      {!isMobile && (
        <div className="pointer-events-auto self-start w-[295px] mb-1">
          <div className="ink-scroll-panel rounded-2xl overflow-hidden border border-amber-400/30 opacity-92">
            <div className="px-3 py-1 bg-stone-950/90 border-b border-amber-400/20 flex items-center gap-1.5 text-[11px] font-bold text-amber-300">
              <MessageSquare className="w-3.5 h-3.5" />
              {t(locale, 'hud.combatLogTitle')}
            </div>
            <div className="p-2 h-24 overflow-y-auto allow-scroll space-y-1 text-[11px] leading-snug">
              {combatLog.slice(-8).map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.tone === 'gold'
                      ? 'text-amber-300 font-semibold'
                      : entry.tone === 'danger'
                        ? 'text-red-300'
                        : entry.tone === 'success'
                          ? 'text-emerald-300'
                          : entry.tone === 'story'
                            ? 'text-rose-200 italic'
                            : 'text-amber-50/85'
                  }
                >
                  <span className="text-stone-400 mr-1">[{entry.timeLabel}]</span>
                  {entry.text}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ==================== FLOATING OVERLAYS: ZONE BANNER, BOSS BANTER, TOASTS ==================== */}
      {zoneBanner && (
        <div className="fixed left-1/2 -translate-x-1/2 top-24 z-25 pointer-events-none">
          <div className="px-8 py-2.5 rounded-full bg-gradient-to-r from-transparent via-stone-950/92 to-transparent border-y border-amber-400/60 text-center">
            <div className="font-wuxia text-xl sm:text-2xl font-bold text-amber-200 tracking-wide">
              {t(locale, zoneBanner.zoneNameKey)}
            </div>
            <div className="text-xs font-bold text-amber-400">
              Lv.{zoneBanner.minLevel} – Lv.{zoneBanner.maxLevel}
            </div>
          </div>
        </div>
      )}

      {activeBanter && (
        <div className="fixed left-1/2 -translate-x-1/2 top-28 sm:top-32 z-25 w-[90vw] max-w-lg pointer-events-none">
          <div
            className={`ink-scroll-panel rounded-2xl px-3.5 py-2.5 flex items-center gap-3 border-2 shadow-2xl ${
              activeBanter.tone === 'ally' ? 'border-sky-400/85' : 'border-amber-400/85'
            }`}
          >
            <img
              src={resolveAssetUrl(activeBanter.portrait)}
              alt={t(locale, activeBanter.speakerKey)}
              className="w-13 h-13 rounded-xl object-contain bg-stone-950 border border-amber-400/50 shrink-0"
            />
            <div className="min-w-0">
              <div
                className={`text-xs font-extrabold ${
                  activeBanter.tone === 'ally' ? 'text-sky-300' : 'text-amber-300'
                }`}
              >
                {t(locale, activeBanter.speakerKey)}
              </div>
              <p className="text-xs sm:text-sm text-amber-50 leading-snug">
                “{t(locale, activeBanter.textKey)}”
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="fixed left-1/2 -translate-x-1/2 top-44 sm:top-48 z-30 flex flex-col items-center gap-1.5 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xl border backdrop-blur-sm ${
              toast.tone === 'gold'
                ? 'bg-amber-950/92 border-amber-400 text-amber-200'
                : toast.tone === 'danger'
                  ? 'bg-red-950/92 border-red-400 text-red-200'
                  : toast.tone === 'success'
                    ? 'bg-emerald-950/92 border-emerald-400 text-emerald-200'
                    : 'bg-stone-900/92 border-stone-500 text-amber-50'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
