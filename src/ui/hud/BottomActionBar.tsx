import {
  Backpack,
  BookMarked,
  BookOpen,
  Castle,
  Compass,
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
import { useGameStore, type PanelId } from '../../store/useGameStore';

function LiquidOrb({
  pct,
  current,
  max,
  potions,
  hotkey,
  label,
  variant,
  onClick,
  size = 'lg',
}: {
  pct: number;
  current: number;
  max: number;
  potions: number;
  hotkey: string;
  label: string;
  variant: 'hp' | 'mp';
  onClick: () => void;
  size?: 'lg' | 'sm';
}) {
  const isHp = variant === 'hp';
  const dim = size === 'lg' ? 'w-20 h-20' : 'w-14 h-14';
  const liquidStyle = isHp
    ? 'bg-gradient-to-t from-red-900 via-red-600 to-rose-400'
    : 'bg-gradient-to-t from-blue-950 via-sky-600 to-cyan-300';
  const borderCol = isHp ? 'border-red-400/80' : 'border-sky-400/80';

  return (
    <button
      type="button"
      onClick={onClick}
      className={`group relative ${dim} rounded-full border-2 ${borderCol} bg-stone-950/95 orb-glass overflow-hidden flex flex-col items-center justify-center shrink-0 active:scale-95 transition cursor-pointer`}
      title={label}
    >
      {/* Rising Liquid Fill */}
      <div
        className={`absolute bottom-0 left-0 right-0 ${liquidStyle} transition-all duration-200`}
        style={{ height: `${Math.max(4, pct)}%` }}
      >
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-white/35 blur-[1px]" />
      </div>

      {/* Glossy Glass Specular Highlight */}
      <div className="pointer-events-none absolute top-1.5 left-2.5 w-6 h-3 rounded-full bg-white/25 -rotate-25" />

      {/* Crisp Values inside Orb */}
      <span className="relative z-10 text-xs font-extrabold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.95)] leading-tight">
        {current}
      </span>
      {size === 'lg' && (
        <span className="relative z-10 text-[10px] font-semibold text-white/85 drop-shadow-[0_1px_2px_rgba(0,0,0,0.95)] leading-none">
          /{max}
        </span>
      )}

      {/* Potion Count & Hotkey Pill */}
      <span
        className={`relative z-10 mt-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold border ${
          isHp
            ? 'bg-red-950/90 border-red-300/60 text-red-100'
            : 'bg-sky-950/90 border-sky-300/60 text-sky-100'
        }`}
      >
        🧪×{potions} [{hotkey}]
      </span>
    </button>
  );
}

function SkillCooldownMask({ cd, max }: { cd: number; max: number }) {
  if (cd <= 0.05) return null;
  const pct = Math.min(100, Math.round((cd / Math.max(0.1, max)) * 100));
  return (
    <div className="absolute inset-0 rounded-xl bg-black/75 flex items-center justify-center overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 bg-amber-500/25" style={{ height: `${pct}%` }} />
      <span className="relative text-sm font-extrabold text-amber-100">{cd.toFixed(1)}</span>
    </div>
  );
}

/**
 * Classic PC Võ Lâm / Diablo MMORPG Bottom Action Console:
 * Left: Glass HP Orb [Q]
 * Center: Rage Overdrive Bar + EXP Bar + 5 Keyboard Skill Slots + Labeled Character Function Dock
 * Right: Glass MP Orb [R]
 */
export function BottomActionBar() {
  const hud = useGameStore((s) => s.hud);
  const locale = useGameStore((s) => s.locale);
  const activePanel = useGameStore((s) => s.activePanel);
  const togglePanel = useGameStore((s) => s.togglePanel);
  const usePotion = useGameStore((s) => s.usePotion);
  const toggleAuto = useGameStore((s) => s.toggleAutoCombat);
  const toggleMount = useGameStore((s) => s.toggleMount);
  const interactNearby = useGameStore((s) => s.interactNearby);
  const summonCompanion = useGameStore((s) => s.summonCompanion);
  const triggerRageOverdrive = useGameStore((s) => s.triggerRageOverdrive);

  if (!hud) return null;

  const sect = SECTS[hud.sect];
  const elemColor = ELEMENT_COLORS[sect.element].main;
  const hpPct = Math.max(0, Math.min(100, (hud.hp / Math.max(1, hud.maxHp)) * 100));
  const mpPct = Math.max(0, Math.min(100, (hud.mp / Math.max(1, hud.maxMp)) * 100));
  const expPct = Math.max(0, Math.min(100, (hud.exp / Math.max(1, hud.expToNext)) * 100));

  const dockItems: {
    id: Exclude<PanelId, null>;
    icon: React.ReactNode;
    labelKey: string;
    keyHint: string;
    badge?: boolean;
  }[] = [
    { id: 'character', icon: <Sparkles className="w-4 h-4 text-amber-300" />, labelKey: 'menu.character', keyHint: 'C', badge: hud.unspentPotential > 0 },
    { id: 'inventory', icon: <Backpack className="w-4 h-4 text-amber-200" />, labelKey: 'menu.inventory', keyHint: 'B' },
    { id: 'manuals', icon: <BookOpen className="w-4 h-4 text-sky-300" />, labelKey: 'menu.manuals', keyHint: 'V' },
    { id: 'dungeon', icon: <Castle className="w-4 h-4 text-orange-300" />, labelKey: 'menu.dungeon', keyHint: 'P' },
    { id: 'mounts', icon: <span className="text-sm leading-none">🐎</span>, labelKey: 'menu.mounts', keyHint: 'H' },
    { id: 'market', icon: <Store className="w-4 h-4 text-emerald-300" />, labelKey: 'menu.market', keyHint: 'N' },
    { id: 'story', icon: <BookMarked className="w-4 h-4 text-rose-300" />, labelKey: 'menu.story', keyHint: 'O' },
    { id: 'map', icon: <Compass className="w-4 h-4 text-amber-200" />, labelKey: 'menu.map', keyHint: 'M' },
  ];

  return (
    <div className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-2.5 z-20 flex flex-col items-center gap-2 max-w-[96vw]">
      {/* Context Action Pills above Action Bar (Interact NPC / Kỳ Ngộ / Righteous Companion / Rage Burst) */}
      <div className="pointer-events-auto flex items-center gap-2">
        {(hud.nearbyNpc || hud.nearbyEncounter) && (
          <button
            type="button"
            onClick={() => interactNearby()}
            className="seal-btn px-4 py-1.5 rounded-full text-sm font-bold text-amber-50 animate-pulse cursor-pointer"
          >
            [F] {hud.nearbyEncounter ? t(locale, 'hud.encounterNearby') : `${t(locale, 'hud.interact')}: ${t(locale, hud.nearbyNpc!.nameKey)}`}
          </button>
        )}
        {hud.rage >= 100 && hud.rageActiveTimer <= 0 && (
          <button
            type="button"
            onClick={() => triggerRageOverdrive()}
            className="px-4 py-1.5 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 border-2 border-yellow-200 text-stone-950 text-xs font-extrabold flex items-center gap-1 shadow-lg animate-bounce cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            {t(locale, 'hud.rageReady')}
          </button>
        )}
        {hud.rageActiveTimer > 0 && (
          <span className="px-3.5 py-1 rounded-full bg-amber-500/90 text-stone-950 text-xs font-extrabold border border-yellow-100">
            ⚡ {t(locale, 'hud.rageOverdrive', { sec: Math.ceil(hud.rageActiveTimer) })}
          </span>
        )}
        {hud.alignmentBranch === 'righteous' && !hud.safeZone && (
          <button
            type="button"
            disabled={hud.companionCooldown > 0}
            onClick={() => summonCompanion()}
            className="ink-paper-card px-3 py-1.5 rounded-full text-xs font-bold text-sky-200 flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <Users className="w-4 h-4" />
            {hud.companionCooldown > 0 ? `${Math.ceil(hud.companionCooldown)}s` : t(locale, 'hud.summonAlly')}
          </button>
        )}
      </div>

      {/* Main PC Võ Lâm Bottom Console */}
      <div className="pointer-events-auto flex items-end gap-2.5">
        {/* LEFT GLASS HP ORB */}
        <LiquidOrb
          variant="hp"
          pct={hpPct}
          current={hud.hp}
          max={hud.maxHp}
          potions={hud.hpPotions}
          hotkey="Q"
          label={t(locale, 'hud.hpOrb')}
          onClick={() => usePotion('hp')}
        />

        {/* CENTER SKILL BAR + EXP + RAGE + CHARACTER FUNCTION DOCK */}
        <div className="ink-scroll-panel rounded-2xl px-3.5 py-2 flex flex-col gap-2 min-w-[608px]">
          {/* Top Thin Bars: EXP + Rage */}
          <div className="flex items-center gap-2">
            <div className="flex-1 relative h-3 bg-stone-950 rounded-full overflow-hidden border border-amber-500/35">
              <div
                className="h-full bg-gradient-to-r from-amber-600 via-amber-400 to-yellow-200 transition-all duration-200"
                style={{ width: `${expPct}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-white drop-shadow">
                EXP {hud.exp} / {hud.expToNext} ({Math.round(expPct)}%)
              </span>
            </div>

            {/* Rage Gauge */}
            <button
              type="button"
              onClick={() => triggerRageOverdrive()}
              className="w-28 relative h-3 bg-stone-950 rounded-full overflow-hidden border border-orange-500/50 cursor-pointer"
              title="Nộ Khí [X]"
            >
              <div
                className={`h-full transition-all duration-150 ${
                  hud.rageActiveTimer > 0
                    ? 'bg-gradient-to-r from-yellow-300 to-red-500 animate-pulse'
                    : 'bg-gradient-to-r from-red-700 to-amber-400'
                }`}
                style={{ width: `${hud.rageActiveTimer > 0 ? (hud.rageActiveTimer / 8) * 100 : hud.rage}%` }}
              />
              <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow">
                🔥 {hud.rageActiveTimer > 0 ? `${Math.ceil(hud.rageActiveTimer)}s` : `${hud.rage}%`} [X]
              </span>
            </button>
          </div>

          {/* Middle Row: 5 PC Keyboard Skill Slots + Auto/Mount Quick Switches */}
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              {/* Basic [J] */}
              <button
                type="button"
                onMouseDown={() => {
                  audioManager.unlock();
                  inputManager.setTouchBasic(true);
                }}
                onMouseUp={() => inputManager.setTouchBasic(false)}
                onMouseLeave={() => inputManager.setTouchBasic(false)}
                className="relative w-14 h-14 rounded-xl border-2 bg-stone-900/95 hover:brightness-115 flex flex-col items-center justify-center cursor-pointer"
                style={{ borderColor: elemColor }}
                title={`${t(locale, sect.skills.basic.nameKey)} — ${t(locale, sect.skills.basic.descKey)}`}
              >
                <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-300">J</span>
                <Swords className="w-5 h-5" style={{ color: elemColor }} />
                <span className="text-[9px] font-bold text-amber-100 truncate max-w-[48px] mt-0.5">
                  {t(locale, sect.skills.basic.nameKey).split(' ')[0]}
                </span>
              </button>

              {/* Skill 1 [1] */}
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  inputManager.triggerSkill('s1');
                }}
                className="relative w-14 h-14 rounded-xl border-2 bg-stone-900/95 hover:brightness-115 flex flex-col items-center justify-center cursor-pointer"
                style={{ borderColor: elemColor }}
                title={`${t(locale, sect.skills.s1.nameKey)} — ${t(locale, sect.skills.s1.descKey)}`}
              >
                <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-300">1</span>
                <Flame className="w-5 h-5" style={{ color: elemColor }} />
                <span className="text-[9px] font-bold text-amber-100 truncate max-w-[48px] mt-0.5">
                  {t(locale, sect.skills.s1.nameKey).split(' ')[0]}
                </span>
                <SkillCooldownMask cd={hud.cooldowns.s1} max={hud.maxCooldowns.s1} />
              </button>

              {/* Skill 2 Break [2] */}
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  inputManager.triggerSkill('s2');
                }}
                className="relative w-14 h-14 rounded-xl border-2 border-yellow-400/85 bg-stone-900/95 hover:brightness-115 flex flex-col items-center justify-center cursor-pointer"
                title={`${t(locale, sect.skills.s2.nameKey)} — ${t(locale, sect.skills.s2.descKey)}`}
              >
                <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-yellow-300">2</span>
                <ShieldAlert className="w-5 h-5 text-yellow-300" />
                <span className="text-[9px] font-bold text-yellow-200 leading-none mt-0.5">Phá Chiêu</span>
                <SkillCooldownMask cd={hud.cooldowns.s2} max={hud.maxCooldowns.s2} />
              </button>

              {/* Ultimate [3] */}
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  inputManager.triggerSkill('ult');
                }}
                className="relative w-14 h-14 rounded-xl border-2 border-amber-300 bg-gradient-to-br from-amber-700/85 to-red-950/95 hover:brightness-115 flex flex-col items-center justify-center cursor-pointer"
                title={`${t(locale, sect.skills.ult.nameKey)} — ${t(locale, sect.skills.ult.descKey)}`}
              >
                <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-200">3</span>
                <Sparkles className="w-5 h-5 text-amber-100" />
                <span className="text-[9px] font-extrabold text-amber-100 leading-none mt-0.5">Tuyệt Kỹ</span>
                <SkillCooldownMask cd={hud.cooldowns.ult} max={hud.maxCooldowns.ult} />
              </button>

              {/* Khinh Công Dash [Shift] */}
              <button
                type="button"
                onClick={() => {
                  audioManager.unlock();
                  inputManager.triggerSkill('dash');
                }}
                className="relative w-14 h-14 rounded-xl border-2 border-sky-400/80 bg-stone-900/95 hover:brightness-115 flex flex-col items-center justify-center cursor-pointer"
                title={`${t(locale, 'skill.dash.name')} [Shift / E]`}
              >
                <span className="absolute top-0.5 left-1 text-[9px] font-extrabold text-sky-300">Shift</span>
                <Wind className="w-5 h-5 text-sky-200" />
                <div className="flex gap-1 mt-1">
                  {Array.from({ length: hud.maxDashCharges }).map((_, i) => (
                    <span
                      key={i}
                      className={`w-2 h-2 rounded-full ${i < hud.dashCharges ? 'bg-sky-300' : 'bg-stone-600'}`}
                    />
                  ))}
                </div>
              </button>
            </div>

            {/* Right Quick Switches: Auto-Fight [Z] & Mount [T] */}
            <div className="flex flex-col gap-1.5">
              <button
                type="button"
                onClick={() => toggleAuto()}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer ${
                  hud.autoCombat
                    ? 'bg-amber-500 border-amber-200 text-stone-950'
                    : 'bg-stone-900 border-stone-600 text-amber-100 hover:border-amber-400'
                }`}
              >
                ⚔ {t(locale, hud.autoCombat ? 'hud.autoOn' : 'hud.autoOff')} [Z]
              </button>
              <button
                type="button"
                disabled={!hud.activeMount}
                onClick={() => toggleMount()}
                className={`px-3 py-1 rounded-lg text-xs font-bold border cursor-pointer disabled:opacity-40 ${
                  hud.mounted
                    ? 'bg-emerald-600 border-emerald-300 text-white'
                    : 'bg-stone-900 border-stone-600 text-amber-100 hover:border-amber-400'
                }`}
              >
                🐎 {t(locale, hud.mounted ? 'mount.dismount' : 'mount.ride')} [T]
              </button>
            </div>
          </div>

          {/* Bottom Row: Labeled Character Function Dock (Clear for New Players!) */}
          <div className="grid grid-cols-8 gap-1 pt-1 border-t border-amber-400/20">
            {dockItems.map((item) => {
              const active = activePanel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePanel(item.id)}
                  className={`relative px-1.5 py-1.5 rounded-lg flex flex-col items-center justify-center gap-0.5 border transition cursor-pointer ${
                    active
                      ? 'bg-amber-500/25 border-amber-300 text-amber-100'
                      : 'bg-stone-900/85 border-stone-700/80 text-amber-100/90 hover:border-amber-400/70 hover:bg-stone-800/90'
                  }`}
                >
                  {item.badge && (
                    <span className="absolute top-0.5 right-0.5 w-2.5 h-2.5 rounded-full bg-red-500 ring-1 ring-white" />
                  )}
                  {item.icon}
                  <span className="text-[10px] font-bold leading-none truncate max-w-full">
                    {t(locale, item.labelKey)}
                  </span>
                  <span className="text-[9px] text-amber-300/75 leading-none">[{item.keyHint}]</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* RIGHT GLASS MP ORB */}
        <LiquidOrb
          variant="mp"
          pct={mpPct}
          current={hud.mp}
          max={hud.maxMp}
          potions={hud.mpPotions}
          hotkey="R"
          label={t(locale, 'hud.mpOrb')}
          onClick={() => usePotion('mp')}
        />
      </div>
    </div>
  );
}
