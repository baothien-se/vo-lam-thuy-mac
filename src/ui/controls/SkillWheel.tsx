import { Flame, ShieldAlert, Sparkles, Swords, Users, Wind } from 'lucide-react';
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
      <div
        className="absolute bottom-0 left-0 right-0 bg-amber-500/20"
        style={{ height: `${pct}%` }}
      />
      <span className="relative text-xs font-bold text-amber-100">{cd.toFixed(1)}</span>
    </div>
  );
}

export function SkillWheel() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const toggleAuto = useGameStore((s) => s.toggleAutoCombat);
  const usePotion = useGameStore((s) => s.usePotion);
  const interactNearby = useGameStore((s) => s.interactNearby);
  const summonCompanion = useGameStore((s) => s.summonCompanion);

  if (!hud) return null;
  const sect = SECTS[hud.sect];
  const elemColor = ELEMENT_COLORS[sect.element].main;

  return (
    <div className="fixed right-3 bottom-3 sm:right-5 sm:bottom-5 z-20 flex flex-col items-end gap-2 touch-none">
      {/* Context action pills (Interact / Encounter / Righteous Companion) */}
      <div className="flex items-center gap-2">
        {(hud.nearbyNpc || hud.nearbyEncounter) && (
          <button
            type="button"
            onClick={() => interactNearby()}
            className="seal-btn px-3.5 py-2 rounded-full text-xs sm:text-sm font-bold text-amber-50 animate-pulse cursor-pointer"
          >
            {hud.nearbyEncounter
              ? t(locale, 'hud.encounterNearby')
              : `${t(locale, 'hud.interact')}: ${t(locale, hud.nearbyNpc!.nameKey)}`}
          </button>
        )}
        {hud.alignmentBranch === 'righteous' && !hud.safeZone && (
          <button
            type="button"
            disabled={hud.companionCooldown > 0}
            onClick={() => summonCompanion()}
            className="ink-paper-card px-2.5 py-1.5 rounded-full text-[11px] font-bold text-sky-200 flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {hud.companionCooldown > 0
              ? `${Math.ceil(hud.companionCooldown)}s`
              : t(locale, 'hud.summonAlly')}
          </button>
        )}
      </div>

      {/* Quick Utility Strip: HP Potion, MP Potion, Auto Toggle */}
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => usePotion('hp')}
          className="ink-paper-card px-2.5 py-1.5 rounded-full text-[11px] font-bold text-red-300 flex items-center gap-1 active:scale-95 cursor-pointer"
          title="Q"
        >
          <span className="w-2 h-2 rounded-full bg-red-500" />
          HP ×{hud.hpPotions}
        </button>
        <button
          type="button"
          onClick={() => usePotion('mp')}
          className="ink-paper-card px-2.5 py-1.5 rounded-full text-[11px] font-bold text-sky-300 flex items-center gap-1 active:scale-95 cursor-pointer"
          title="R"
        >
          <span className="w-2 h-2 rounded-full bg-sky-400" />
          MP ×{hud.mpPotions}
        </button>
        <button
          type="button"
          onClick={() => toggleAuto()}
          className={`px-2.5 py-1.5 rounded-full text-[11px] font-bold border active:scale-95 cursor-pointer ${
            hud.autoCombat
              ? 'bg-amber-600/90 border-amber-300 text-stone-950'
              : 'ink-paper-card text-amber-100/80'
          }`}
          title="Z"
        >
          {t(locale, hud.autoCombat ? 'hud.autoOn' : 'hud.autoOff')}
        </button>
      </div>

      {/* Ergonomic Thumb Fan Layout */}
      <div className="relative w-52 h-48 sm:w-56 sm:h-52">
        {/* Ultimate (Top-Right) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            audioManager.unlock();
            inputManager.triggerSkill('ult');
          }}
          className="absolute right-1 top-0 w-14 h-14 sm:w-15 sm:h-15 rounded-full border-2 border-amber-300/85 bg-gradient-to-br from-amber-600/90 to-red-900/95 shadow-lg flex flex-col items-center justify-center active:scale-90 cursor-pointer"
          title={`${t(locale, sect.skills.ult.nameKey)} [3 / U]`}
        >
          <Sparkles className="w-5 h-5 text-amber-100" />
          <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5">ULT</span>
          <CooldownOverlay cd={hud.cooldowns.ult} max={hud.maxCooldowns.ult} />
        </button>

        {/* Skill 2 — Break / Interrupt (Top-Middle) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            audioManager.unlock();
            inputManager.triggerSkill('s2');
          }}
          className="absolute right-[70px] top-3 w-13 h-13 sm:w-14 sm:h-14 rounded-full border-2 border-yellow-300/80 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90 cursor-pointer"
          title={`${t(locale, sect.skills.s2.nameKey)} [2 / L]`}
        >
          <ShieldAlert className="w-4 h-4 text-yellow-300" />
          <span className="text-[9px] font-bold text-yellow-200 leading-none mt-0.5">2•破</span>
          <CooldownOverlay cd={hud.cooldowns.s2} max={hud.maxCooldowns.s2} />
        </button>

        {/* Skill 1 (Left-Middle) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            audioManager.unlock();
            inputManager.triggerSkill('s1');
          }}
          className="absolute left-4 top-[66px] w-13 h-13 sm:w-14 sm:h-14 rounded-full border-2 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90 cursor-pointer"
          style={{ borderColor: elemColor }}
          title={`${t(locale, sect.skills.s1.nameKey)} [1 / K]`}
        >
          <Flame className="w-4 h-4" style={{ color: elemColor }} />
          <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5">1</span>
          <CooldownOverlay cd={hud.cooldowns.s1} max={hud.maxCooldowns.s1} />
        </button>

        {/* Khinh Công Dash (Bottom-Left) */}
        <button
          type="button"
          onPointerDown={(e) => {
            e.preventDefault();
            audioManager.unlock();
            inputManager.triggerSkill('dash');
          }}
          className="absolute left-0 bottom-1 w-14 h-14 rounded-full border-2 border-sky-300/75 bg-stone-900/90 shadow-lg flex flex-col items-center justify-center active:scale-90 cursor-pointer"
          title={`${t(locale, 'skill.dash.name')} [Shift / E]`}
        >
          <Wind className="w-5 h-5 text-sky-200" />
          <div className="flex gap-0.5 mt-0.5">
            {Array.from({ length: hud.maxDashCharges }).map((_, i) => (
              <span
                key={i}
                className={`w-1.5 h-1.5 rounded-full ${
                  i < hud.dashCharges ? 'bg-sky-300' : 'bg-stone-600'
                }`}
              />
            ))}
          </div>
        </button>

        {/* Basic Attack (Large Primary Thumb Anchor Bottom-Right) */}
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
          className="absolute right-1 bottom-1 w-20 h-20 sm:w-22 sm:h-22 rounded-full border-2 shadow-xl flex flex-col items-center justify-center active:scale-92 cursor-pointer"
          style={{
            borderColor: elemColor,
            background: 'radial-gradient(circle at 35% 30%, #3a3129, #171412)',
          }}
          title={`${t(locale, sect.skills.basic.nameKey)} [J / Space]`}
        >
          <Swords className="w-8 h-8" style={{ color: elemColor }} />
          <span className="text-[10px] font-bold text-amber-100/90 mt-0.5">J</span>
        </button>
      </div>
    </div>
  );
}
