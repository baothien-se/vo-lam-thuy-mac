import { BookMarked, Heart, Lock, Play, Sparkles, Trophy } from 'lucide-react';
import { useState } from 'react';
import {
  CHAPTER_CUTSCENES,
  LORE_SHARDS,
  SIDE_QUEST_LIST,
  STORY_CHARACTERS,
  STORY_ENDINGS,
} from '../../data/story';
import { resolveAssetUrl } from '../../game/render/assetLoader';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';
import { PanelShell } from './PanelShell';

export function StoryJournalPanel() {
  const sim = useGameStore((s) => s.sim);
  const locale = useGameStore((s) => s.locale);
  useGameStore((s) => s.version);
  const setPanel = useGameStore((s) => s.setPanel);
  const openCutscene = useGameStore((s) => s.openCutscene);
  const acceptSideQuest = useGameStore((s) => s.acceptSideQuest);
  const claimSideQuest = useGameStore((s) => s.claimSideQuest);
  const [tab, setTab] = useState<'chapters' | 'chars' | 'shards' | 'endings'>('chapters');

  if (!sim) return null;
  const p = sim.state.player;

  return (
    <PanelShell title={t(locale, 'journal.title')} onClose={() => setPanel(null)} maxWidth="max-w-4xl">
      {/* Tabs */}
      <div className="flex flex-wrap gap-1.5 bg-stone-900/80 p-2 rounded-xl border border-amber-400/25">
        {(
          [
            ['chapters', 'journal.tab.chapters'],
            ['chars', 'journal.tab.chars'],
            ['shards', 'journal.tab.shards'],
            ['endings', 'journal.tab.endings'],
          ] as const
        ).map(([id, key]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
              tab === id ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-amber-100 hover:bg-stone-700'
            }`}
          >
            {t(locale, key)}
            {id === 'shards' ? ` (${p.loreShards.length}/5)` : ''}
            {id === 'endings' ? ` (${p.unlockedEndings.length}/3)` : ''}
          </button>
        ))}
      </div>

      {/* Tab 1: 5 Story Chapters Replay */}
      {tab === 'chapters' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {CHAPTER_CUTSCENES.map((ch) => {
            const seen = p.seenCutscenes.includes(ch.id);
            return (
              <div key={ch.id} className="ink-paper-card rounded-xl p-3 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-red-900/80 text-amber-100 font-bold">
                    {t(locale, 'quest.chapterTag', { ch: ch.chapter })}
                  </span>
                  <div className="text-xs sm:text-sm font-bold text-amber-100 mt-1 truncate">
                    {t(locale, ch.titleKey)}
                  </div>
                </div>
                {seen ? (
                  <button
                    type="button"
                    onClick={() => openCutscene(ch.id)}
                    className="seal-btn px-3 py-1.5 rounded-lg text-xs font-bold text-amber-50 flex items-center gap-1 shrink-0 cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5" />
                    {t(locale, 'journal.replay')}
                  </button>
                ) : (
                  <span className="text-[11px] text-stone-500 flex items-center gap-1 shrink-0">
                    <Lock className="w-3.5 h-3.5" />
                    {t(locale, 'journal.locked')}
                  </span>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 2: Characters, Lục Thanh Y Bond & Side Quests */}
      {tab === 'chars' && (
        <div className="space-y-4">
          {/* Lục Thanh Y Bond Meter */}
          <div className="ink-paper-card rounded-xl p-3 border border-rose-400/40 flex flex-col sm:flex-row items-center gap-3">
            <img
              src={resolveAssetUrl('assets/heroes/duong_mon.webp')}
              alt="Lục Thanh Y"
              className="w-16 h-16 rounded-xl object-contain bg-stone-950 border border-rose-400/50 shrink-0"
            />
            <div className="flex-1 w-full">
              <div className="flex items-center justify-between text-xs font-bold text-rose-300">
                <span className="flex items-center gap-1">
                  <Heart className="w-4 h-4 fill-rose-400 text-rose-400" />
                  {t(locale, 'journal.bondLabel', { val: p.lucThanhYBond })}
                </span>
                <span>{p.lucThanhYBond}%</span>
              </div>
              <div className="h-2.5 bg-stone-900 rounded-full overflow-hidden mt-1.5 border border-rose-500/30">
                <div
                  className="h-full bg-gradient-to-r from-rose-600 to-amber-400 transition-all"
                  style={{ width: `${p.lucThanhYBond}%` }}
                />
              </div>
            </div>
          </div>

          {/* 3 Character Side Quests */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4" />
              {t(locale, 'journal.sideQuestTitle')}
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
              {SIDE_QUEST_LIST.map((sq) => {
                const st = p.sideQuests[sq.id];
                const ready = st.accepted && !st.completed && st.progress >= sq.targetCount;
                return (
                  <div key={sq.id} className="ink-paper-card rounded-xl p-3 flex flex-col justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <img
                        src={resolveAssetUrl(sq.portrait)}
                        alt={t(locale, sq.characterKey)}
                        className="w-11 h-11 rounded-lg object-contain bg-stone-950 border border-amber-400/40 shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-amber-200 truncate">{t(locale, sq.titleKey)}</div>
                        <div className="text-[10px] text-amber-100/60">{t(locale, sq.characterKey)}</div>
                      </div>
                    </div>
                    <p className="text-[11px] text-amber-100/80">{t(locale, sq.descKey)}</p>
                    <div className="text-[10px] text-emerald-300">
                      🪙 +{sq.rewardSilver} • 💎 +{sq.rewardKnb} • 🏮 +{sq.rewardThongBao} • ♥ +{sq.rewardBond}
                    </div>
                    {st.completed ? (
                      <div className="text-center py-1 rounded bg-emerald-950/80 text-emerald-300 text-xs font-bold">
                        ✓ {t(locale, 'journal.sqDone')}
                      </div>
                    ) : !st.accepted ? (
                      <button
                        type="button"
                        onClick={() => acceptSideQuest(sq.id)}
                        className="seal-btn w-full py-1.5 rounded-lg text-xs font-bold text-amber-50 cursor-pointer"
                      >
                        {t(locale, 'journal.acceptSq')}
                      </button>
                    ) : ready ? (
                      <button
                        type="button"
                        onClick={() => claimSideQuest(sq.id)}
                        className="w-full py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white cursor-pointer"
                      >
                        {t(locale, 'journal.claimSq')}
                      </button>
                    ) : (
                      <div className="text-center py-1 rounded bg-stone-900 text-amber-200 text-[11px] font-bold">
                        {st.progress} / {sq.targetCount} — {t(locale, sq.guideKey)}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 6 Illustrated Character Bios */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {STORY_CHARACTERS.map((c) => (
              <div key={c.id} className="ink-paper-card rounded-xl p-2.5 flex items-center gap-3">
                <img
                  src={resolveAssetUrl(c.portrait)}
                  alt={t(locale, c.nameKey)}
                  className="w-16 h-16 rounded-xl object-contain bg-stone-950 border border-amber-400/35 shrink-0"
                />
                <div className="min-w-0">
                  <div className="text-xs font-bold text-amber-200">{t(locale, c.nameKey)}</div>
                  <div className="text-[10px] text-amber-400/80">{t(locale, c.roleKey)}</div>
                  <p className="text-[11px] text-amber-100/75 mt-1 leading-snug">{t(locale, c.bioKey)}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Tab 3: 5 Lore Shards */}
      {tab === 'shards' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {LORE_SHARDS.map((sh) => {
            const owned = p.loreShards.includes(sh.id);
            return (
              <div
                key={sh.id}
                className={`rounded-xl p-3 border ${
                  owned
                    ? 'ink-paper-card border-amber-400/50'
                    : 'bg-stone-900/60 border-stone-800 text-stone-400'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-200 flex items-center gap-1.5">
                    <BookMarked className="w-4 h-4 text-amber-400" />
                    {t(locale, sh.titleKey)}
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-800 text-amber-300">
                    {t(locale, 'quest.chapterTag', { ch: sh.chapter })}
                  </span>
                </div>
                <p className="text-xs mt-1.5 leading-relaxed text-amber-50/85">
                  {owned ? t(locale, sh.descKey) : `🔒 ${t(locale, sh.hintKey)}`}
                </p>
              </div>
            );
          })}
        </div>
      )}

      {/* Tab 4: 3 Endings */}
      {tab === 'endings' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {STORY_ENDINGS.map((end) => {
            const unlocked = p.unlockedEndings.includes(end.id);
            return (
              <div
                key={end.id}
                className={`rounded-2xl p-3.5 border flex flex-col justify-between gap-2.5 ${
                  unlocked
                    ? 'ink-paper-card border-amber-400/70'
                    : 'bg-stone-900/70 border-stone-700/70'
                }`}
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between">
                    <Trophy className={`w-5 h-5 ${unlocked ? 'text-amber-400' : 'text-stone-600'}`} />
                    {unlocked && (
                      <span className="px-2 py-0.5 rounded-full bg-amber-500 text-stone-950 text-[10px] font-bold">
                        {t(locale, 'journal.endingUnlocked')}
                      </span>
                    )}
                  </div>
                  <div className="text-sm font-bold text-amber-200">{t(locale, end.titleKey)}</div>
                  <div className="text-[11px] font-bold text-emerald-300">{t(locale, end.badgeKey)}</div>
                  <p className="text-xs text-amber-100/80 leading-relaxed">
                    {unlocked ? t(locale, end.descKey) : t(locale, end.reqKey)}
                  </p>
                </div>
                {unlocked && (
                  <button
                    type="button"
                    onClick={() => openCutscene(end.cutsceneId)}
                    className="seal-btn w-full py-1.5 rounded-xl text-xs font-bold text-amber-50 cursor-pointer"
                  >
                    {t(locale, 'journal.replay')}
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}
    </PanelShell>
  );
}
