import {
  ChevronDown,
  ChevronUp,
  Gift,
  Hourglass,
  Send,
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
  const gainFeed = useGameStore((s) => s.gainFeed);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const toggleAutoCombat = useGameStore((s) => s.toggleAutoCombat);
  const claimQuest = useGameStore((s) => s.claimQuest);
  const startQuestAutoPath = useGameStore((s) => s.startQuestAutoPath);
  const summonBoss = useGameStore((s) => s.summonBoss);
  const enterTongKim = useGameStore((s) => s.enterTongKim);
  const enterLoiDai = useGameStore((s) => s.enterLoiDai);
  const claimOnlineGift = useGameStore((s) => s.claimOnlineGift);
  const claimDailyCheckin = useGameStore((s) => s.claimDailyCheckin);
  const sendChatMessage = useGameStore((s) => s.sendChatMessage);
  const isMobile = useIsTouchMobile();

  const [questTab, setQuestTab] = useState<'active' | 'bond' | 'story'>('active');
  const [questCollapsed, setQuestCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 840 : false
  );
  const [chatTab, setChatTab] = useState<'all' | 'system' | 'world' | 'combat' | 'loot'>('all');
  const [chatInput, setChatInput] = useState('');

  if (!hud) return null;

  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const heroSprite = SECTS[hud.sect].heroSprite;

  const filteredLogs = combatLog.filter((entry) => chatTab === 'all' || entry.channel === chatTab);

  // Classic VLCM Glowing Activity Icon Strip (Real playable game features!)
  const activityRow1 = [
    {
      id: 'checkin',
      icon: '🎁',
      labelKey: 'vlcm.act.checkin',
      color: 'from-amber-400 to-red-600',
      pulse: !hud.dailyCheckinClaimed,
      onClick: () => claimDailyCheckin(),
    },
    {
      id: 'dungeon',
      icon: '🏯',
      labelKey: 'vlcm.act.dungeon',
      color: 'from-orange-400 to-red-700',
      onClick: () => togglePanel('dungeon'),
    },
    {
      id: 'boss',
      icon: '👹',
      labelKey: 'vlcm.act.boss',
      color: 'from-rose-500 to-red-900',
      onClick: () => (hud.safeZone ? togglePanel('map') : summonBoss()),
    },
    {
      id: 'tongkim',
      icon: '⚔️',
      labelKey: 'vlcm.act.tongkim',
      color: 'from-yellow-400 to-amber-700',
      onClick: () => enterTongKim(),
    },
    {
      id: 'loidai',
      icon: '🏆',
      labelKey: 'vlcm.act.loidai',
      color: 'from-amber-300 to-orange-600',
      onClick: () => enterLoiDai(1),
    },
    {
      id: 'story',
      icon: '📜',
      labelKey: 'vlcm.act.story',
      color: 'from-emerald-400 to-teal-700',
      onClick: () => togglePanel('story'),
    },
  ];

  const activityRow2 = [
    {
      id: 'market',
      icon: '💰',
      labelKey: 'vlcm.act.market',
      color: 'from-yellow-300 to-amber-600',
      onClick: () => togglePanel('market'),
    },
    {
      id: 'mounts',
      icon: '🐎',
      labelKey: 'vlcm.act.mounts',
      color: 'from-lime-400 to-emerald-700',
      onClick: () => togglePanel('mounts'),
    },
    {
      id: 'forge',
      icon: '🗡️',
      labelKey: 'vlcm.act.forge',
      color: 'from-sky-400 to-indigo-700',
      onClick: () => togglePanel('inventory'),
    },
    {
      id: 'meridian',
      icon: '☯',
      labelKey: 'vlcm.act.meridian',
      color: 'from-cyan-300 to-teal-700',
      onClick: () => togglePanel('character'),
    },
    {
      id: 'manuals',
      icon: '📘',
      labelKey: 'vlcm.act.manuals',
      color: 'from-purple-400 to-indigo-800',
      onClick: () => togglePanel('manuals'),
    },
  ];

  return (
    <div className="pointer-events-none fixed inset-0 z-10 safe-area-hud flex flex-col justify-between">
      {/* ==================== TOP ROW (VLCM LAYOUT) ==================== */}
      <div className="flex items-start justify-between gap-2">
        {/* TOP-LEFT: Ornate Hero Portrait + Online Gift Hourglass + VLCM Activity Icon Rows */}
        <div className="flex items-start gap-2.5">
          {/* Hero Portrait + Online Hourglass Column */}
          <div className="pointer-events-auto flex flex-col items-start gap-2">
            {/* VLCM Jade-Bronze Hero Status Box */}
            <div className="vlcm-panel rounded-lg p-1.5 w-[186px] sm:w-[258px] flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => togglePanel('character')}
                className="relative w-13 h-13 sm:w-14 sm:h-14 rounded-md bg-[#09191b] border-2 border-[#c6a45c] overflow-hidden shrink-0 cursor-pointer"
                title={`${t(locale, 'menu.character')} [C]`}
              >
                <img
                  src={resolveAssetUrl(heroSprite)}
                  alt={hud.name}
                  className="w-full h-full object-contain scale-115"
                />
                <span className="absolute bottom-0 left-0 px-1 bg-emerald-800/95 text-[9px] font-extrabold text-amber-100 leading-tight rounded-tr">
                  {t(locale, 'vlcm.combatMode')}
                </span>
              </button>

              <div className="flex-1 min-w-0 space-y-0.5">
                <div className="flex items-center justify-between gap-1 text-xs font-extrabold">
                  <span className="text-amber-100 truncate">
                    [{t(locale, `element.${hud.element}`)}] {hud.name}
                  </span>
                  <span className="text-yellow-300 shrink-0">LV:{hud.level}</span>
                </div>

                {/* Red HP Bar */}
                <div className="relative h-2.5 bg-[#09181a] rounded-xs overflow-hidden border border-red-900">
                  <div
                    className="h-full bg-gradient-to-r from-red-700 via-red-500 to-rose-400 transition-all"
                    style={{ width: `${hpPct}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow">
                    {hud.hp}/{hud.maxHp}
                  </span>
                </div>

                {/* Blue MP Bar */}
                <div className="relative h-2 bg-[#09181a] rounded-xs overflow-hidden border border-sky-900">
                  <div
                    className="h-full bg-gradient-to-r from-blue-700 via-sky-500 to-cyan-300 transition-all"
                    style={{ width: `${mpPct}%` }}
                  />
                </div>

                {/* Gold Rage Bar */}
                <div className="relative h-1.5 bg-[#09181a] rounded-xs overflow-hidden border border-amber-900">
                  <div
                    className="h-full bg-gradient-to-r from-amber-600 to-yellow-300 transition-all"
                    style={{ width: `${hud.rageActiveTimer > 0 ? (hud.rageActiveTimer / 8) * 100 : hud.rage}%` }}
                  />
                </div>

                {/* Bottom Row: Treo máy (Auto) badge + Combat Power + Currencies */}
                <div className="flex items-center justify-between gap-1 pt-0.5 text-[10px] font-bold">
                  <button
                    type="button"
                    onClick={() => toggleAutoCombat()}
                    className={`px-1.5 py-0.2 rounded border cursor-pointer ${
                      hud.autoCombat
                        ? 'bg-amber-400 border-yellow-100 text-stone-950'
                        : 'bg-[#123335] border-[#6ca69c] text-emerald-200'
                    }`}
                  >
                    {t(locale, 'vlcm.afkBadge')}
                  </button>
                  <span className="text-amber-300">⚔{hud.combatPower}</span>
                  <span className="text-yellow-300">🪙{hud.silver}</span>
                  <span className="text-sky-300">💎{hud.knb}</span>
                </div>
              </div>
            </div>

            {/* Classic VLCM Left Hourglass / Online Timed Gift Chest */}
            <button
              type="button"
              onClick={() => claimOnlineGift()}
              className={`vlcm-panel rounded-lg px-2.5 py-1.5 flex items-center gap-2 cursor-pointer transition ${
                hud.onlineGiftReady
                  ? 'border-yellow-300 animate-bounce bg-amber-950/85'
                  : 'opacity-90 hover:opacity-100'
              }`}
            >
              {hud.onlineGiftReady ? (
                <Gift className="w-5 h-5 text-yellow-300" />
              ) : (
                <Hourglass className="w-4 h-4 text-amber-300" />
              )}
              <div className="text-left">
                <div className="text-[11px] font-extrabold text-amber-200 leading-tight">
                  {hud.onlineGiftReady
                    ? t(locale, 'vlcm.onlineGiftReady')
                    : t(locale, 'vlcm.onlineGiftWait', { sec: hud.onlineGiftTimer })}
                </div>
                <div className="text-[9px] text-emerald-300 font-bold">
                  🏮 {hud.thongBao} • ☯ {hud.chanKhi}
                </div>
              </div>
            </button>
          </div>

          {/* VLCM Glowing 2-Row Activity Icon Strip (Desktop PC Only) */}
          {!isMobile && (
            <div className="pointer-events-auto flex flex-col gap-1.5 pt-0.5">
              {[activityRow1, activityRow2].map((row, rIdx) => (
                <div key={rIdx} className="flex items-center gap-2">
                  {row.map((act) => (
                    <button
                      key={act.id}
                      type="button"
                      onClick={act.onClick}
                      className="group relative flex flex-col items-center w-12 cursor-pointer hover:scale-110 transition-transform"
                    >
                      <div
                        className={`w-9 h-9 rounded-full bg-gradient-to-br ${act.color} border-2 border-amber-200/85 shadow-[0_3px_10px_rgba(0,0,0,0.75)] flex items-center justify-center text-lg ${
                          'pulse' in act && act.pulse ? 'animate-pulse ring-2 ring-yellow-300' : ''
                        }`}
                      >
                        {act.icon}
                      </div>
                      <span className="vlcm-activity-btn text-[10px] font-extrabold text-amber-200 group-hover:text-yellow-300 leading-tight mt-0.5 text-center whitespace-nowrap">
                        {t(locale, act.labelKey)}
                      </span>
                    </button>
                  ))}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* TOP-CENTER: Classic VLCM Carved Jade Target Unit Frame (Boss OR Targeted Mob) */}
        <div className="hidden md:flex flex-col items-center gap-2 max-w-[360px] w-full">
          {hud.dungeon.active && (
            <div className="vlcm-panel rounded-lg px-4 py-1.5 text-xs font-extrabold text-amber-200">
              {t(locale, 'dungeon.floorHud', {
                name: t(locale, DUNGEONS[hud.dungeon.dungeonId].nameKey),
                floor: hud.dungeon.floor,
                max: hud.dungeon.maxFloors,
                sec: Math.ceil(hud.dungeon.timeRemaining),
              })}
            </div>
          )}

          {hud.tongKim.active && (
            <div className="vlcm-panel rounded-lg px-4 py-1.5 w-full text-center">
              <div className="flex items-center justify-between text-xs font-bold text-amber-200">
                <span>{t(locale, 'hud.tongKimTimer', { sec: Math.ceil(hud.tongKim.timeRemaining) })}</span>
                <span>{t(locale, 'hud.tongKimMerit', { merit: hud.tongKim.merit })}</span>
              </div>
              <div className="text-xs font-extrabold text-sky-200 mt-0.5">
                {t(locale, 'hud.songVsJin', {
                  song: hud.tongKim.songScore,
                  jin: hud.tongKim.jinScore,
                })}
              </div>
            </div>
          )}

          {hud.activeBoss ? (
            <div className="vlcm-panel rounded-lg px-3 py-2 w-full flex items-center gap-2.5 border-amber-400">
              <img
                src={resolveAssetUrl(
                  hud.activeBoss.spriteKey.startsWith('hero_')
                    ? `assets/heroes/${hud.activeBoss.spriteKey.slice(5)}.webp`
                    : `assets/enemies/${hud.activeBoss.spriteKey}.webp`
                )}
                alt="boss"
                className="w-12 h-12 rounded-md object-contain bg-[#09181a] border-2 border-amber-400 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-amber-200 truncate">{t(locale, hud.activeBoss.nameKey)}</span>
                  <span className="text-yellow-300 shrink-0">BOSS</span>
                </div>
                <div className="relative h-3.5 bg-[#09181a] rounded-xs overflow-hidden border border-red-700 mt-1">
                  <div
                    className="h-full bg-gradient-to-r from-red-800 via-red-600 to-amber-500 transition-all"
                    style={{ width: `${(hud.activeBoss.hp / Math.max(1, hud.activeBoss.maxHp)) * 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-extrabold text-white drop-shadow">
                    {hud.activeBoss.hp}/{hud.activeBoss.maxHp}
                  </span>
                </div>
                {hud.activeBoss.maxPosture > 0 && (
                  <div className="mt-1 h-2 bg-[#09181a] rounded-xs overflow-hidden border border-yellow-600/60">
                    <div
                      className={`h-full ${hud.activeBoss.staggered ? 'bg-red-500 animate-pulse' : 'bg-yellow-400'}`}
                      style={{
                        width: hud.activeBoss.staggered
                          ? '100%'
                          : `${(hud.activeBoss.posture / hud.activeBoss.maxPosture) * 100}%`,
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          ) : hud.selectedTarget ? (
            <div className="vlcm-panel rounded-lg px-2.5 py-1.5 w-[270px] flex items-center gap-2">
              <img
                src={resolveAssetUrl(
                  hud.selectedTarget.spriteKey.startsWith('hero_')
                    ? `assets/heroes/${hud.selectedTarget.spriteKey.slice(5)}.webp`
                    : `assets/enemies/${hud.selectedTarget.spriteKey}.webp`
                )}
                alt="target"
                className="w-10 h-10 rounded-md object-contain bg-[#09181a] border border-[#c6a45c] shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between text-xs font-extrabold">
                  <span className="text-amber-100 truncate">{t(locale, hud.selectedTarget.nameKey)}</span>
                  <span className="text-yellow-300 shrink-0">LV:{hud.selectedTarget.level}</span>
                </div>
                <div className="relative h-3 bg-[#09181a] rounded-xs overflow-hidden border border-red-800 mt-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-red-700 to-rose-500 transition-all"
                    style={{ width: `${(hud.selectedTarget.hp / Math.max(1, hud.selectedTarget.maxHp)) * 100}%` }}
                  />
                  <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow">
                    {hud.selectedTarget.hp}/{hud.selectedTarget.maxHp}
                  </span>
                </div>
                <div className="flex items-center justify-between text-[10px] font-bold mt-0.5">
                  <span
                    className="px-1 rounded text-stone-950 leading-tight"
                    style={{ backgroundColor: ELEMENT_COLORS[hud.selectedTarget.element].main }}
                  >
                    {t(locale, `element.${hud.selectedTarget.element}`)}
                  </span>
                  {hud.selectedTarget.relation === 'counter' && (
                    <span className="text-emerald-300">▲ {t(locale, 'hud.targetCounter')}</span>
                  )}
                  {hud.selectedTarget.relation === 'countered' && (
                    <span className="text-red-300">▼ {t(locale, 'hud.targetCountered')}</span>
                  )}
                </div>
              </div>
            </div>
          ) : null}
        </div>

        {/* TOP-RIGHT COLUMN: VLCM Minimap + RIGHT-SIDE QUEST TRACKER DIRECTLY UNDERNEATH! */}
        <div className="pointer-events-auto flex flex-col items-end gap-1.5">
          <Minimap
            data={hud.minimap}
            mapName={t(locale, `map.${hud.mapId}.name`)}
            onOpenWorldMap={() => togglePanel('map')}
          />

          {/* CLASSIC VLCM RIGHT-SIDE QUEST PANEL ("Nhiệm Vụ") */}
          <div className={`vlcm-panel rounded-lg overflow-hidden ${isMobile ? 'w-[146px]' : 'w-[244px]'}`}>
            {/* Header */}
            <div className="px-2.5 py-1 bg-gradient-to-r from-[#133739] via-[#1f5355] to-[#123335] border-b border-[#8c7a4b] flex items-center justify-between">
              <span className="font-wuxia font-bold text-xs sm:text-sm text-amber-200 tracking-wide">
                {t(locale, 'vlcm.quest.header')}
              </span>
              <button
                type="button"
                onClick={() => setQuestCollapsed((v) => !v)}
                className="text-amber-200 hover:text-yellow-300 cursor-pointer"
                aria-label="Toggle Quest"
              >
                {questCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </button>
            </div>

            {!questCollapsed && (
              <>
                {/* 3 Classic Tabs: Đang làm | Nhân Duyên | Thành Tựu */}
                <div className="grid grid-cols-3 bg-[#0c2224] border-b border-[#5a8b84]/50 text-[10px] font-bold">
                  {(
                    [
                      ['active', 'vlcm.quest.tabActive'],
                      ['bond', 'vlcm.quest.tabBond'],
                      ['story', 'vlcm.quest.tabStory'],
                    ] as const
                  ).map(([id, key]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setQuestTab(id)}
                      className={`py-1 cursor-pointer ${
                        questTab === id
                          ? 'bg-[#1d4c4e] text-yellow-300 border-b-2 border-yellow-300'
                          : 'text-emerald-200/75 hover:text-amber-100'
                      }`}
                    >
                      {t(locale, key)}
                    </button>
                  ))}
                </div>

                {/* Quest Body */}
                <div className="p-2.5 space-y-2 text-xs">
                  {questTab === 'active' && (
                    <>
                      <div className="text-[11px] font-bold text-amber-300">
                        ▸ {t(locale, 'vlcm.quest.mainSection')}
                      </div>

                      {/* Clickable Underlined Auto-Path Objective (Iconic VLCM!) */}
                      <button
                        type="button"
                        onClick={() => (hud.questReady ? claimQuest() : startQuestAutoPath())}
                        className="w-full text-left space-y-1 group cursor-pointer"
                      >
                        <div className="font-bold text-emerald-300 group-hover:text-yellow-300 underline decoration-emerald-400/70 underline-offset-2">
                          [{t(locale, 'quest.chapterTag', { ch: hud.questChapter })}] {t(locale, hud.questTitleKey)}{' '}
                          <span className={hud.questReady ? 'text-yellow-300' : 'text-amber-200'}>
                            ({hud.questProgress}/{hud.questTarget})
                          </span>
                        </div>
                        <p className="text-[11px] text-amber-50/85 leading-snug">
                          {t(locale, hud.questGuideKey)}
                        </p>
                      </button>

                      {/* Reward Preview Line */}
                      <div className="flex flex-wrap gap-1.5 text-[10px] font-bold text-amber-200/95 bg-[#091a1c]/80 rounded px-2 py-1 border border-[#5a8b84]/35">
                        <span>EXP+{hud.questRewards.exp}</span>
                        <span className="text-yellow-300">🪙+{hud.questRewards.silver}</span>
                        <span className="text-purple-300">✦+{hud.questRewards.tinh}</span>
                        {hud.questRewards.mountId && (
                          <span className="text-emerald-300">🐎{t(locale, `mount.${hud.questRewards.mountId}.name`)}</span>
                        )}
                      </div>

                      {/* Completion Popup OR Auto-Path Button */}
                      {hud.questReady ? (
                        <div className="rounded-md bg-[#113133] border border-yellow-400/70 p-2 text-center space-y-1.5 shadow-inner">
                          <div className="text-[11px] font-extrabold text-yellow-300">
                            {t(locale, 'vlcm.quest.completePop', { title: t(locale, hud.questTitleKey) })}
                          </div>
                          <button
                            type="button"
                            onClick={() => claimQuest()}
                            className="seal-btn w-full py-1.5 rounded text-xs font-extrabold text-amber-50 cursor-pointer"
                          >
                            {t(locale, 'vlcm.quest.turnIn')}
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => startQuestAutoPath()}
                          className="jade-btn w-full py-1.5 rounded text-xs font-extrabold text-yellow-200 cursor-pointer"
                        >
                          {hud.autoPathActive ? t(locale, 'quest.autoGoing') : `${t(locale, 'quest.autoGo')} [G]`}
                        </button>
                      )}
                    </>
                  )}

                  {questTab === 'bond' && (
                    <div className="space-y-1.5">
                      <div className="text-[11px] font-bold text-rose-300">
                        ♥ {t(locale, 'journal.bondLabel', { val: hud.lucThanhYBond })}
                      </div>
                      {hud.activeSideQuests.length === 0 ? (
                        <button
                          type="button"
                          onClick={() => togglePanel('story')}
                          className="jade-btn w-full py-1.5 rounded text-xs font-bold text-amber-100 cursor-pointer"
                        >
                          + {t(locale, 'journal.sideQuestTitle')}
                        </button>
                      ) : (
                        hud.activeSideQuests.map((sq) => (
                          <button
                            key={sq.id}
                            type="button"
                            onClick={() => togglePanel('story')}
                            className="w-full flex items-center justify-between text-[11px] text-emerald-200 underline cursor-pointer"
                          >
                            <span className="truncate">{t(locale, sq.titleKey)}</span>
                            <span className="text-yellow-300">
                              ({sq.progress}/{sq.target})
                            </span>
                          </button>
                        ))
                      )}
                    </div>
                  )}

                  {questTab === 'story' && (
                    <div className="space-y-1.5 text-[11px] text-amber-100/90">
                      <div>📜 {t(locale, 'journal.tab.shards')}: <strong className="text-yellow-300">{hud.loreShardCount}/5</strong></div>
                      <div>🏆 {t(locale, 'journal.tab.endings')}: <strong className="text-emerald-300">{hud.unlockedEndings.length}/3</strong></div>
                      <div>🔥 {t(locale, 'hud.bossMeter', { pct: hud.bossMeter })}</div>
                      <button
                        type="button"
                        onClick={() => togglePanel('story')}
                        className="jade-btn w-full py-1 rounded text-xs font-bold text-amber-100 cursor-pointer"
                      >
                        {t(locale, 'journal.title').split('—')[0]}
                      </button>
                    </div>
                  )}
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* ==================== BOTTOM-LEFT (PC): CLASSIC VLCM MULTI-CHANNEL CHAT BOX ==================== */}
      {!isMobile && (
        <div className="pointer-events-auto self-start w-[340px] mb-1">
          <div className="vlcm-panel rounded-lg overflow-hidden opacity-92">
            {/* Scrollable Chat Messages */}
            <div className="p-2 h-28 overflow-y-auto allow-scroll space-y-1 text-[11px] leading-snug">
              {filteredLogs.slice(-10).map((entry) => (
                <div
                  key={entry.id}
                  className={
                    entry.tone === 'gold'
                      ? 'text-yellow-300 font-semibold'
                      : entry.tone === 'danger'
                        ? 'text-red-300'
                        : entry.tone === 'success'
                          ? 'text-emerald-300'
                          : entry.tone === 'story'
                            ? 'text-rose-200 italic'
                            : 'text-amber-50/90'
                  }
                >
                  <span className="text-teal-300/75 mr-1">[{entry.timeLabel}]</span>
                  {entry.text}
                </div>
              ))}
            </div>

            {/* Channel Filter Tabs (Tổng | Hệ thống | Thế giới | Chiến đấu | Rơi đồ) */}
            <div className="flex items-center bg-[#0a1d1f] border-t border-[#5a8b84]/50 px-1 py-0.5 gap-0.5 text-[10px] font-bold">
              {(
                [
                  ['all', 'vlcm.chat.all'],
                  ['system', 'vlcm.chat.system'],
                  ['world', 'vlcm.chat.world'],
                  ['combat', 'vlcm.chat.combat'],
                  ['loot', 'vlcm.chat.loot'],
                ] as const
              ).map(([ch, key]) => (
                <button
                  key={ch}
                  type="button"
                  onClick={() => setChatTab(ch)}
                  className={`px-2 py-0.5 rounded-xs cursor-pointer ${
                    chatTab === ch
                      ? 'bg-[#225a5c] text-yellow-300'
                      : 'text-emerald-200/75 hover:text-amber-100'
                  }`}
                >
                  {t(locale, key)}
                </button>
              ))}
            </div>

            {/* Chat Input Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!chatInput.trim()) return;
                sendChatMessage(chatInput);
                setChatInput('');
              }}
              className="flex items-center bg-[#071517] border-t border-[#5a8b84]/40 px-2 py-1 gap-1.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder={t(locale, 'vlcm.chat.placeholder')}
                className="flex-1 bg-transparent text-[11px] text-amber-50 placeholder:text-teal-200/45 outline-none"
              />
              <button
                type="submit"
                className="text-amber-300 hover:text-yellow-200 cursor-pointer"
                aria-label="Send"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* ==================== FLOATING CENTER CALLIGRAPHY: "Tự đánh...", ZONE BANNER, COMBO, GAIN FEED ==================== */}
      {hud.autoCombat && !hud.safeZone && (
        <div className="fixed left-1/2 -translate-x-1/2 top-[28%] z-15 pointer-events-none">
          <span className="font-wuxia text-2xl sm:text-3xl font-bold text-yellow-200 drop-shadow-[0_3px_8px_rgba(0,0,0,0.95)] tracking-wide">
            {t(locale, 'vlcm.autoFighting')}
          </span>
        </div>
      )}

      {hud.comboCount >= 2 && (
        <div className="fixed right-6 top-1/2 -translate-y-1/2 z-15 pointer-events-none text-right">
          <div className="font-wuxia text-4xl font-extrabold text-transparent bg-clip-text bg-gradient-to-b from-yellow-200 via-amber-400 to-red-600 drop-shadow-[0_3px_10px_rgba(0,0,0,0.95)]">
            {hud.comboCount}×
          </div>
          <div className="text-xs font-extrabold text-amber-200 drop-shadow">
            {t(locale, 'hud.comboLabel')} +{Math.min(25, hud.comboCount)}%
          </div>
        </div>
      )}

      {/* Bottom-Right Floating Golden Gain Ticker (Just like VLCM!) */}
      {!isMobile && gainFeed.length > 0 && (
        <div className="fixed right-4 bottom-20 z-15 pointer-events-none flex flex-col items-end gap-0.5">
          {gainFeed.map((g) => (
            <div
              key={g.id}
              className="text-xs font-extrabold text-yellow-300 drop-shadow-[0_2px_4px_rgba(0,0,0,0.98)]"
            >
              {g.text}
            </div>
          ))}
        </div>
      )}

      {zoneBanner && (
        <div className="fixed left-1/2 -translate-x-1/2 top-20 z-25 pointer-events-none">
          <div className="px-8 py-2 rounded-full bg-gradient-to-r from-transparent via-[#0a2224]/92 to-transparent border-y border-amber-400/70 text-center">
            <div className="font-wuxia text-xl sm:text-2xl font-bold text-yellow-200">
              {t(locale, zoneBanner.zoneNameKey)}
            </div>
            <div className="text-xs font-bold text-emerald-300">
              Lv.{zoneBanner.minLevel} – Lv.{zoneBanner.maxLevel}
            </div>
          </div>
        </div>
      )}

      {activeBanter && (
        <div className="fixed left-1/2 -translate-x-1/2 top-24 sm:top-28 z-25 w-[90vw] max-w-lg pointer-events-none">
          <div
            className={`vlcm-panel rounded-xl px-3.5 py-2.5 flex items-center gap-3 border-2 shadow-2xl ${
              activeBanter.tone === 'ally' ? 'border-sky-400' : 'border-amber-400'
            }`}
          >
            <img
              src={resolveAssetUrl(activeBanter.portrait)}
              alt={t(locale, activeBanter.speakerKey)}
              className="w-12 h-12 rounded-lg object-contain bg-[#09181a] border border-amber-400/60 shrink-0"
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

      <div className="fixed left-1/2 -translate-x-1/2 top-36 sm:top-40 z-30 flex flex-col items-center gap-1.5 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-bold shadow-xl border backdrop-blur-sm ${
              toast.tone === 'gold'
                ? 'bg-[#1a3326]/95 border-amber-400 text-yellow-200'
                : toast.tone === 'danger'
                  ? 'bg-red-950/95 border-red-400 text-red-200'
                  : toast.tone === 'success'
                    ? 'bg-emerald-950/95 border-emerald-400 text-emerald-200'
                    : 'bg-[#0c2224]/95 border-[#7ab2a8] text-amber-50'
            }`}
          >
            {toast.text}
          </div>
        ))}
      </div>
    </div>
  );
}
