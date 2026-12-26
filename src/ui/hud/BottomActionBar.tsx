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

function SkillCooldownMask({ cd, max }: { cd: number; max: number }) {
  if (cd <= 0.05) return null;
  const pct = Math.min(100, Math.round((cd / Math.max(0.1, max)) * 100));
  return (
    <div className="absolute inset-0 rounded-md bg-black/75 flex items-center justify-center overflow-hidden">
      <div className="absolute bottom-0 left-0 right-0 bg-amber-400/25" style={{ height: `${pct}%` }} />
      <span className="relative text-sm font-extrabold text-amber-100">{cd.toFixed(1)}</span>
    </div>
  );
}

/**
 * Authentic Võ Lâm Chi Mộng Carved Jade-Dragon Bottom Action Console (PC Desktop):
 * - Left: Visual Red HP Flask [Q] + Blue MP Flask [R] + 5 Carved Square Skill Sockets (J / 1 / 2 / 3 / Shift)
 * - Center: Ornate Carved Jade Split HP/MP Dragon Globe crowned by a Rotating Yin-Yang Rage Orb [X]
 * - Right: Carved Square Character Function Sockets (Nhân Vật, Hành Trang, Bí Kíp, Phó Bản, Thú Cưỡi, Chợ, Ký Sự, Tự Đánh)
 * - Bottom Edge: Classic 10-Notch Full-Width Jade-Gold EXP Bar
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

  const rightDock: {
    id: Exclude<PanelId, null>;
    icon: React.ReactNode;
    labelKey: string;
    keyHint: string;
    badge?: boolean;
  }[] = [
    { id: 'character', icon: <Sparkles className="w-5 h-5 text-amber-300" />, labelKey: 'menu.character', keyHint: 'C', badge: hud.unspentPotential > 0 },
    { id: 'inventory', icon: <Backpack className="w-5 h-5 text-amber-200" />, labelKey: 'menu.inventory', keyHint: 'B' },
    { id: 'manuals', icon: <BookOpen className="w-5 h-5 text-cyan-300" />, labelKey: 'menu.manuals', keyHint: 'V' },
    { id: 'dungeon', icon: <Castle className="w-5 h-5 text-orange-300" />, labelKey: 'menu.dungeon', keyHint: 'P' },
    { id: 'mounts', icon: <span className="text-lg leading-none">🐎</span>, labelKey: 'menu.mounts', keyHint: 'H' },
    { id: 'market', icon: <Store className="w-5 h-5 text-emerald-300" />, labelKey: 'menu.market', keyHint: 'N' },
    { id: 'story', icon: <BookMarked className="w-5 h-5 text-rose-300" />, labelKey: 'menu.story', keyHint: 'O' },
    { id: 'map', icon: <Compass className="w-5 h-5 text-amber-200" />, labelKey: 'menu.map', keyHint: 'M' },
  ];

  return (
    <div className="pointer-events-none fixed left-1/2 -translate-x-1/2 bottom-1.5 z-20 flex flex-col items-center gap-1.5">
      {/* Context Action Pills above Bar */}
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
            className="px-4 py-1 rounded-full bg-gradient-to-r from-amber-500 via-orange-500 to-red-600 border-2 border-yellow-200 text-stone-950 text-xs font-extrabold flex items-center gap-1 shadow-lg animate-bounce cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            {t(locale, 'hud.rageReady')}
          </button>
        )}
        {hud.rageActiveTimer > 0 && (
          <span className="px-3.5 py-1 rounded-full bg-amber-500/95 text-stone-950 text-xs font-extrabold border border-yellow-100">
            ⚡ {t(locale, 'hud.rageOverdrive', { sec: Math.ceil(hud.rageActiveTimer) })}
          </span>
        )}
        {hud.alignmentBranch === 'righteous' && !hud.safeZone && (
          <button
            type="button"
            disabled={hud.companionCooldown > 0}
            onClick={() => summonCompanion()}
            className="vlcm-panel px-3 py-1 rounded-full text-xs font-bold text-sky-200 flex items-center gap-1 disabled:opacity-45 cursor-pointer"
          >
            <Users className="w-3.5 h-3.5" />
            {hud.companionCooldown > 0 ? `${Math.ceil(hud.companionCooldown)}s` : t(locale, 'hud.summonAlly')}
          </button>
        )}
      </div>

      {/* Main Carved Jade-Bronze VLCM Action Dock */}
      <div className="pointer-events-auto relative vlcm-bar-shell rounded-xl px-2.5 pt-2 pb-1.5 flex flex-col gap-1.5">
        <div className="flex items-center gap-1.5">
          {/* LEFT WING: Visual HP/MP Potion Flasks + 5 Carved Skill Slots */}
          <div className="flex items-center gap-1">
            {/* Visual Red HP Flask [Q] */}
            <button
              type="button"
              onClick={() => usePotion('hp')}
              className="relative w-12 h-12 rounded-lg vlcm-slot overflow-hidden flex flex-col items-center justify-center cursor-pointer active:scale-95"
              title={`${t(locale, 'hud.hpOrb')} (${hud.hp}/${hud.maxHp})`}
            >
              <div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-900 via-red-600 to-rose-400/90 transition-all"
                style={{ height: `${Math.max(12, hpPct)}%` }}
              />
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-200 drop-shadow">Q</span>
              <span className="relative text-base leading-none drop-shadow">🧪</span>
              <span className="relative text-[10px] font-extrabold text-white drop-shadow leading-none mt-0.5">
                ×{hud.hpPotions}
              </span>
            </button>

            {/* Visual Blue MP Flask [R] */}
            <button
              type="button"
              onClick={() => usePotion('mp')}
              className="relative w-12 h-12 rounded-lg vlcm-slot overflow-hidden flex flex-col items-center justify-center cursor-pointer active:scale-95"
              title={`${t(locale, 'hud.mpOrb')} (${hud.mp}/${hud.maxMp})`}
            >
              <div
                className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-950 via-sky-600 to-cyan-300/90 transition-all"
                style={{ height: `${Math.max(12, mpPct)}%` }}
              />
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-200 drop-shadow">R</span>
              <span className="relative text-base leading-none drop-shadow">💧</span>
              <span className="relative text-[10px] font-extrabold text-white drop-shadow leading-none mt-0.5">
                ×{hud.mpPotions}
              </span>
            </button>

            <div className="w-px h-10 bg-[#6aa59c]/40 mx-0.5" />

            {/* Skill Basic [J] */}
            <button
              type="button"
              onMouseDown={() => {
                audioManager.unlock();
                inputManager.setTouchBasic(true);
              }}
              onMouseUp={() => inputManager.setTouchBasic(false)}
              onMouseLeave={() => inputManager.setTouchBasic(false)}
              className="relative w-12 h-12 rounded-md vlcm-slot flex flex-col items-center justify-center cursor-pointer"
              title={`${t(locale, sect.skills.basic.nameKey)} [J]`}
            >
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-300">J</span>
              <Swords className="w-5 h-5" style={{ color: elemColor }} />
              <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5 truncate max-w-[44px]">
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
              className="relative w-12 h-12 rounded-md vlcm-slot flex flex-col items-center justify-center cursor-pointer"
              title={`${t(locale, sect.skills.s1.nameKey)} [1]`}
            >
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-300">1</span>
              <Flame className="w-5 h-5" style={{ color: elemColor }} />
              <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5 truncate max-w-[44px]">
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
              className="relative w-12 h-12 rounded-md vlcm-slot flex flex-col items-center justify-center cursor-pointer"
              title={`${t(locale, sect.skills.s2.nameKey)} [2]`}
            >
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-yellow-300">2</span>
              <ShieldAlert className="w-5 h-5 text-yellow-300" />
              <span className="text-[9px] font-bold text-yellow-200 leading-none mt-0.5">Phá</span>
              <SkillCooldownMask cd={hud.cooldowns.s2} max={hud.maxCooldowns.s2} />
            </button>

            {/* Ultimate [3] */}
            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                inputManager.triggerSkill('ult');
              }}
              className="relative w-12 h-12 rounded-md vlcm-slot flex flex-col items-center justify-center cursor-pointer border-amber-400/80"
              title={`${t(locale, sect.skills.ult.nameKey)} [3]`}
            >
              <span className="absolute top-0.5 left-1 text-[10px] font-extrabold text-amber-200">3</span>
              <Sparkles className="w-5 h-5 text-amber-300" />
              <span className="text-[9px] font-extrabold text-amber-200 leading-none mt-0.5">Tuyệt</span>
              <SkillCooldownMask cd={hud.cooldowns.ult} max={hud.maxCooldowns.ult} />
            </button>

            {/* Khinh Công [Shift] */}
            <button
              type="button"
              onClick={() => {
                audioManager.unlock();
                inputManager.triggerSkill('dash');
              }}
              className="relative w-12 h-12 rounded-md vlcm-slot flex flex-col items-center justify-center cursor-pointer"
              title={`${t(locale, 'skill.dash.name')} [Shift]`}
            >
              <span className="absolute top-0.5 left-1 text-[8px] font-extrabold text-sky-300">Shift</span>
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
          </div>

          {/* CENTERPIECE: ICONIC VLCM CARVED JADE SPLIT HP/MP GLOBE + YIN-YANG RAGE CROWN */}
          <div className="relative mx-1.5 -mt-6 flex flex-col items-center shrink-0">
            {/* Crown: Rotating Bát Quái Yin-Yang Nộ Khí [X] Button */}
            <button
              type="button"
              onClick={() => triggerRageOverdrive()}
              className={`relative z-20 -mb-2.5 w-8 h-8 rounded-full border-2 flex items-center justify-center text-sm font-bold shadow-lg cursor-pointer transition ${
                hud.rage >= 100 || hud.rageActiveTimer > 0
                  ? 'bg-gradient-to-br from-yellow-300 to-red-600 border-yellow-100 text-stone-950 animate-spin'
                  : 'bg-[#123133] border-[#9fd4ca] text-amber-200'
              }`}
              title={`Nộ Khí ${hud.rage}% [X]`}
            >
              ☯
            </button>

            {/* Carved Jade Split Vitality Globe (Left Red HP / Right Blue MP) */}
            <div className="relative w-20 h-20 rounded-full border-[3px] border-[#8fc8be] bg-[#0a1b1d] orb-glass overflow-hidden shadow-[0_0_18px_rgba(72,188,172,0.45)] flex">
              {/* Left Half: Red HP Liquid */}
              <button
                type="button"
                onClick={() => usePotion('hp')}
                className="relative w-1/2 h-full overflow-hidden border-r border-white/25 cursor-pointer"
                title={`${t(locale, 'hud.hpOrb')}: ${hud.hp}/${hud.maxHp}`}
              >
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-red-950 via-red-600 to-rose-400 transition-all duration-200"
                  style={{ height: `${Math.max(5, hpPct)}%` }}
                />
              </button>

              {/* Right Half: Blue MP Liquid */}
              <button
                type="button"
                onClick={() => usePotion('mp')}
                className="relative w-1/2 h-full overflow-hidden cursor-pointer"
                title={`${t(locale, 'hud.mpOrb')}: ${hud.mp}/${hud.maxMp}`}
              >
                <div
                  className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-blue-950 via-sky-600 to-cyan-300 transition-all duration-200"
                  style={{ height: `${Math.max(5, mpPct)}%` }}
                />
              </button>

              {/* Center Sculpted Yin-Yang / Dragon Crest Overlay */}
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[11px] font-extrabold text-white drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                  {Math.round(hpPct)}%
                </span>
                <span className="text-[9px] font-bold text-cyan-100 drop-shadow-[0_1px_3px_rgba(0,0,0,1)]">
                  {Math.round(mpPct)}%
                </span>
              </div>

              {/* Glass Highlight */}
              <div className="pointer-events-none absolute top-1.5 left-3 w-7 h-3 rounded-full bg-white/30 -rotate-20" />
            </div>
          </div>

          {/* RIGHT WING: 8 Carved Function Sockets + Auto/Mount Quick Switches */}
          <div className="flex items-center gap-1">
            {rightDock.map((item) => {
              const active = activePanel === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => togglePanel(item.id)}
                  className={`relative w-12 h-12 rounded-md flex flex-col items-center justify-center cursor-pointer transition ${
                    active ? 'bg-[#2a6260] border-2 border-amber-300' : 'vlcm-slot'
                  }`}
                  title={`${t(locale, item.labelKey)} [${item.keyHint}]`}
                >
                  {item.badge && (
                    <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 ring-1 ring-white" />
                  )}
                  {item.icon}
                  <span className="text-[9px] font-bold text-amber-100 leading-none mt-0.5 truncate max-w-[44px]">
                    {t(locale, item.labelKey)}
                  </span>
                </button>
              );
            })}

            <div className="w-px h-10 bg-[#6aa59c]/40 mx-0.5" />

            {/* Quick Auto-Fight & Mount mini column */}
            <div className="flex flex-col gap-1">
              <button
                type="button"
                onClick={() => toggleAuto()}
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border cursor-pointer ${
                  hud.autoCombat
                    ? 'bg-amber-400 border-yellow-100 text-stone-950'
                    : 'jade-btn text-amber-100'
                }`}
                title="Z"
              >
                {hud.autoCombat ? '⚔ ON' : '⚔ Auto'}
              </button>
              <button
                type="button"
                disabled={!hud.activeMount}
                onClick={() => toggleMount()}
                className={`px-2 py-0.5 rounded text-[10px] font-extrabold border cursor-pointer disabled:opacity-40 ${
                  hud.mounted
                    ? 'bg-emerald-500 border-emerald-200 text-stone-950'
                    : 'jade-btn text-amber-100'
                }`}
                title="T"
              >
                🐎 {hud.mounted ? 'Xuống' : 'Cưỡi'}
              </button>
            </div>
          </div>
        </div>

        {/* Classic VLCM 10-Notch Full-Width Jade-Gold EXP Bar along bottom edge */}
        <div className="relative h-2.5 bg-[#071416] rounded-full overflow-hidden border border-[#729c94]/70">
          <div
            className="h-full bg-gradient-to-r from-emerald-600 via-lime-400 to-amber-300 transition-all duration-200"
            style={{ width: `${expPct}%` }}
          />
          {/* 10 classical divider notches */}
          <div className="pointer-events-none absolute inset-0 grid grid-cols-10 divide-x divide-black/45">
            {Array.from({ length: 10 }).map((_, i) => (
              <div key={i} />
            ))}
          </div>
          <span className="absolute inset-0 flex items-center justify-center text-[9px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,1)]">
            EXP {hud.exp} / {hud.expToNext} ({Math.round(expPct)}%)
          </span>
        </div>
      </div>
    </div>
  );
}
