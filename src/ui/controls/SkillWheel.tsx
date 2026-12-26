import {
  Backpack,
  BookMarked,
  BookOpen,
  Castle,
  Flame,
  ShieldAlert,
  Sparkles,
  Store,
  Swords,
  Users,
  Wind,
  Zap,
} from 'lucide-react';
import { audioManager } from '../../audio/audioManager';
import { SECTS } from '../../data/sects';
import { inputManager } from '../../game/input/inputManager';
import { ELEMENT_COLORS } from '../../game/render/inkPalette';
import { t } from '../../i18n';
import { useGameStore } from '../../store/useGameStore';

function CooldownOverlay({ cd, max }: { cd: number; max: number }) {
  if (cd <= 0.05) return null;
  const pct = Math.min(100, Math.round((cd / Math.max(0.1, max)) * 100));
  return (
    <div className="absolute inset-0 rounded-full bg-black/70 flex items-center justify-center overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 bg-amber-500/20" style={{ height: `${pct}%` }} />
      <span className="relative text-xs font-bold text-amber-100">{cd.toFixed(1)}</span>
    </div>
  );
}

/**
 * Mobile / Touch Ergonomic Controls:
 * Includes illustrated Glass HP/MP Potion Orbs beside skills + bottom-anchored character function strip.
 * (Hidden on PC Desktop, where BottomActionBar is used instead!)
 */
export function SkillWheel() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const toggleAuto = useGameStore((s) => s.toggleAutoCombat);
  const toggleMount = useGameStore((s) => s.toggleMount);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const usePotion = useGameStore((s) => s.usePotion);
  const interactNearby = useGameStore((s) => s.interactNearby);
  const summonCompanion = useGameStore((s) => s.summonCompanion);
  const triggerRageOverdrive = useGameStore((s) => s.triggerRageOverdrive);

  if (!hud) return null;
  const sect = SECTS[hud.sect];
  const elemColor = ELEMENT_COLORS[sect.element].main;
  const hpPct = Math.max(4, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(4, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));

  return (
    <>
      {/* Bottom-Center Mobile Character Function Bar */}
      <div className="fixed left-2 bottom-2 z-25 flex items-center gap-1 bg-stone-950/88 border border-amber-400/35 rounded-xl px-1.5 py-1">
        <button type="button" onClick={() => togglePanel('character')} className="p-1.5 rounded-lg bg-stone-900 text-amber-300" title={t(locale, 'menu.character')}>
          <Sparkles className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => togglePanel('inventory')} className="p-1.5 rounded-lg bg-stone-900 text-amber-100" title={t(locale, 'menu.inventory')}>
          <Backpack className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => togglePanel('manuals')} className="p-1.5 rounded-lg bg-stone-900 text-sky-300" title={t(locale, 'menu.manuals')}>
          <BookOpen className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => togglePanel('dungeon')} className="p-1.5 rounded-lg bg-stone-900 text-orange-300" title={t(locale, 'menu.dungeon')}>
          <Castle className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => togglePanel('mounts')} className="px-1.5 py-1 rounded-lg bg-stone-900 text-xs" title={t(locale, 'menu.mounts')}>
          🐎
        </button>
        <button type="button" onClick={() => togglePanel('market')} className="p-1.5 rounded-lg bg-stone-900 text-emerald-300" title={t(locale, 'menu.market')}>
          <Store className="w-4 h-4" />
        </button>
        <button type="button" onClick={() => togglePanel('story')} className="p-1.5 rounded-lg bg-stone-900 text-rose-300" title={t(locale, 'menu.story')}>
          <BookMarked className="w-4 h-4" />
        </button>
      </div>

      {/* Right Thumb Cluster */}
      <div className="fixed right-2.5 bottom-3 z-20 flex flex-col items-end gap-2 touch-none">
        {/* Context pills */}
        <div className="flex items-center gap-1.5">
          {(hud.nearbyNpc || hud.nearbyEncounter) && (
            <button
              type="button"
              onClick={() => interactNearby()}
              className="seal-btn px-3.5 py-1.5 rounded-full text-xs font-bold text-amber-50 animate-pulse cursor-pointer"
            >
              {hud.nearbyEncounter
                ? t(locale, 'hud.encounterNearby')
                : `${t(locale, 'hud.interact')}: ${t(locale, hud.nearbyNpc!.nameKey)}`}
            </button>
          )}
          {hud.rage >= 100 && hud.rageActiveTimer <= 0 && (
            <button
              type="button"
              onClick={() => triggerRageOverdrive()}
              className="px-3 py-1.5 rounded-full bg-amber-500 text-stone-950 text-xs font-extrabold flex items-center gap-1 animate-bounce"
            >
              <Zap className="w-3.5 h-3.5" />
              {t(locale, 'hud.rageReady')}
            </button>
          )}
          {hud.alignmentBranch === 'righteous' && !hud.safeZone && (
            <button
              type="button"
              disabled={hud.companionCooldown > 0}
              onClick={() => summonCompanion()}
              className="ink-paper-card px-2.5 py-1.5 rounded-full text-[11px] font-bold text-sky-200 flex items-center gap-1 disabled:opacity-45"
            >
              <Users className="w-3.5 h-3.5" />
              {hud.companionCooldown > 0 ? `${Math.ceil(hud.companionCooldown)}s` : t(locale, 'hud.summonAlly')}
            </button>
          )}
        </div>

        {/* Visual Glass HP & MP Orbs + Auto/Mount beside Skills */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => usePotion('hp')}
            className="relative w-12 h-12 rounded-full border-2 border-red-400/80 bg-stone-950 orb-glass overflow-hidden flex flex-col items-center justify-center active:scale-95"
          >
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-900 to-rose-400" style={{ height: `${hpPct}%` }} />
            <span className="relative text-[10px] font-extrabold text-white drop-shadow">🧪{hud.hpPotions}</span>
          </button>

          <button
            type="button"
            onClick={() => usePotion('mp')}
            className="relative w-12 h-12 rounded-full border-2 border-sky-400/80 bg-stone-950 orb-glass overflow-hidden flex flex-col items-center justify-center active:scale-95"
          >
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-950 to-cyan-300" style={{ height: `${mpPct}%` }} />
            <span className="relative text-[10px] font-extrabold text-white drop-shadow">🧪{hud.mpPotions}</span>
          </button>

          {hud.activeMount && (
            <button
              type="button"
              onClick={() => toggleMount()}
              className={`px-2 py-1.5 rounded-full text-[11px] font-bold border ${
                hud.mounted ? 'bg-emerald-600 border-emerald-300 text-white' : 'ink-paper-card text-amber-100'
              }`}
            >
              🐎
            </button>
          )}

          <button
            type="button"
            onClick={() => toggleAuto()}
            className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border active:scale-95 ${
              hud.autoCombat ? 'bg-amber-500 border-amber-200 text-stone-950' : 'ink-paper-card text-amber-100/85'
            }`}
          >
            {t(locale, hud.autoCombat ? 'hud.autoOn' : 'hud.autoOff')}
          </button>
        </div>

        {/* Ergonomic Thumb Fan Layout */}
        <div className="relative w-52 h-48">
          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioManager.unlock();
              inputManager.triggerSkill('ult');
            }}
            className="absolute right-1 top-0 w-14 h-14 rounded-full border-2 border-amber-300/85 bg-gradient-to-br from-amber-600/90 to-red-900/95 shadow-lg flex flex-col items-center justify-center active:scale-90"
          >
            <Sparkles className="w-5 h-5 text-amber-100" />
            <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5">ULT</span>
            <CooldownOverlay cd={hud.cooldowns.ult} max={hud.maxCooldowns.ult} />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioManager.unlock();
              inputManager.triggerSkill('s2');
            }}
            className="absolute right-[70px] top-3 w-13 h-13 rounded-full border-2 border-yellow-300/80 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90"
          >
            <ShieldAlert className="w-4 h-4 text-yellow-300" />
            <span className="text-[9px] font-bold text-yellow-200 leading-none mt-0.5">2•破</span>
            <CooldownOverlay cd={hud.cooldowns.s2} max={hud.maxCooldowns.s2} />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioManager.unlock();
              inputManager.triggerSkill('s1');
            }}
            className="absolute left-4 top-[66px] w-13 h-13 rounded-full border-2 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90"
            style={{ borderColor: elemColor }}
          >
            <Flame className="w-4 h-4" style={{ color: elemColor }} />
            <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5">1</span>
            <CooldownOverlay cd={hud.cooldowns.s1} max={hud.maxCooldowns.s1} />
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioManager.unlock();
              inputManager.triggerSkill('dash');
            }}
            className="absolute left-0 bottom-1 w-14 h-14 rounded-full border-2 border-sky-300/75 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90"
          >
            <Wind className="w-5 h-5 text-sky-200" />
            <div className="flex gap-0.5 mt-0.5">
              {Array.from({ length: hud.maxDashCharges }).map((_, i) => (
                <span
                  key={i}
                  className={`w-1.5 h-1.5 rounded-full ${i < hud.dashCharges ? 'bg-sky-300' : 'bg-stone-600'}`}
                />
              ))}
            </div>
          </button>

          <button
            type="button"
            onPointerDown={(e) => {
              e.preventDefault();
              audioManager.unlock();
              e.currentTarget.setPointerCapture(e.pointerId);
              inputManager.setTouchBasic(true);
            }}
            onPointerUp={() => inputManager.setTouchBasic(false)}
            onPointerCancel={() => inputManager.setTouchBasic(false)}
            className="absolute right-1 bottom-1 w-20 h-20 rounded-full border-2 shadow-xl flex flex-col items-center justify-center active:scale-92"
            style={{
              borderColor: elemColor,
              background: 'radial-gradient(circle at 35% 30%, #3a3129, #171412)',
            }}
          >
            <Swords className="w-8 h-8" style={{ color: elemColor }} />
            <span className="text-[10px] font-bold text-amber-100/90 mt-0.5">ATK</span>
          </button>
        </div>
      </div>
    </>
  );
}
