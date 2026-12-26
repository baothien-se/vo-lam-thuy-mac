import { MANUAL_LIST } from '../../data/manuals';
import { ENCOUNTERS, MAIN_QUESTS, REPEATABLE_QUEST } from '../../data/progression';
import type { GameEvent, ManualId, MountId, PlayerState, QuestDef, WorldState } from '../types';
import { expForLevel } from '../persistence/save';
import { generateEquipment } from './loot';
import { computeDerivedStats } from './stats';

export function getActiveQuest(player: PlayerState): QuestDef {
  if (player.questIndex < MAIN_QUESTS.length) {
    return MAIN_QUESTS[player.questIndex];
  }
  return REPEATABLE_QUEST;
}

export function grantPlayerExp(world: WorldState, amount: number, events: GameEvent[]): void {
  const p = world.player;
  if (p.level >= 60) return;
  p.exp += amount;
  while (p.exp >= p.expToNext && p.level < 60) {
    p.exp -= p.expToNext;
    p.level += 1;
    p.unspentPotential += 5;
    p.expToNext = expForLevel(p.level);
    world.derived = computeDerivedStats(p);
    p.hp = world.derived.maxHp;
    p.mp = world.derived.maxMp;
    world.playerMotion.levelUpPillarTimer = 2.8;
    events.push({ type: 'level_up', level: p.level, x: p.x, y: p.y });
    if (p.level === 10 || p.level === 20 || p.level === 35 || p.level === 50) {
      events.push({
        type: 'toast',
        key: 'toast.milestoneAura',
        params: { level: p.level },
        tone: 'gold',
      });
    }
  }
}

export function unlockManual(player: PlayerState, manualId: ManualId, events: GameEvent[]): boolean {
  if (player.unlockedManuals.includes(manualId)) return false;
  player.unlockedManuals.push(manualId);
  events.push({
    type: 'toast',
    key: 'toast.manualUnlocked',
    params: { name: `manual.${manualId}.name` },
    tone: 'gold',
  });
  return true;
}

export function unlockMount(player: PlayerState, mountId: MountId, events: GameEvent[]): boolean {
  if (player.unlockedMounts.includes(mountId)) return false;
  player.unlockedMounts.push(mountId);
  if (!player.activeMount) {
    player.activeMount = mountId;
  }
  events.push({
    type: 'toast',
    key: 'toast.mountUnlocked',
    params: { name: `mount.${mountId}.name` },
    tone: 'gold',
  });
  return true;
}

export function advanceQuestProgress(
  player: PlayerState,
  eventType: QuestDef['type'],
  amount = 1,
  meta?: { mapId?: string; bossId?: string }
): void {
  const q = getActiveQuest(player);
  if (q.type !== eventType) return;
  if (q.targetMap && meta?.mapId && q.targetMap !== meta.mapId && q.type !== 'dungeon') return;
  if (q.targetBossId && meta?.bossId && q.targetBossId !== meta.bossId) return;
  player.questProgress = Math.min(q.targetCount, player.questProgress + amount);
}

export function claimActiveQuestReward(world: WorldState, events: GameEvent[]): boolean {
  const p = world.player;
  const q = getActiveQuest(p);
  if (p.questProgress < q.targetCount) return false;

  grantPlayerExp(world, q.rewardExp, events);
  p.silver += q.rewardSilver;
  if (q.rewardKnb) p.knb += q.rewardKnb;
  p.huyenTinhTiers[0] += q.rewardTinh;
  p.huyenTinh = p.huyenTinhTiers[0];
  p.chanKhi += q.rewardChanKhi;
  if (q.rewardMaThao) p.maThao += q.rewardMaThao;
  if (q.rewardManual) unlockManual(p, q.rewardManual, events);
  if (q.rewardMount) unlockMount(p, q.rewardMount, events);

  if (p.questIndex < MAIN_QUESTS.length) {
    p.questIndex += 1;
  } else {
    p.repeatableQuestCount += 1;
  }
  p.questProgress = 0;

  const nextQ = getActiveQuest(p);
  if (nextQ.cutsceneId && !p.seenCutscenes.includes(nextQ.cutsceneId)) {
    p.seenCutscenes.push(nextQ.cutsceneId);
    events.push({ type: 'cutscene_open', cutsceneId: nextQ.cutsceneId });
  }

  // Auto-sync passive quests if already met
  if (nextQ.type === 'hidden_equip' && world.derived.activeHiddenSlots.length > 0) {
    p.questProgress = Math.min(nextQ.targetCount, world.derived.activeHiddenSlots.length);
  } else if (nextQ.type === 'meridian') {
    const sum = Object.values(p.meridians).reduce((a, b) => a + b, 0);
    p.questProgress = Math.min(nextQ.targetCount, sum);
  }

  world.derived = computeDerivedStats(p);
  events.push({ type: 'toast', key: 'toast.questClaimed', tone: 'gold' });
  return true;
}

export function resolveEncounter(
  world: WorldState,
  choiceIndex: 0 | 1,
  spawnEliteCb: () => void,
  events: GameEvent[]
): boolean {
  const enc = ENCOUNTERS.find((e) => e.id === world.activeEncounterId);
  if (!enc) return false;
  const choice = enc.choices[choiceIndex];
  const p = world.player;

  p.alignment = Math.max(-100, Math.min(100, p.alignment + choice.alignmentDelta));
  p.statsTracked.encounters += 1;

  const pickRandomLockedManual = (): ManualId | null => {
    const locked = MANUAL_LIST.filter((m) => !p.unlockedManuals.includes(m.id));
    if (locked.length === 0) return null;
    return locked[Math.floor(Math.random() * locked.length)].id;
  };

  switch (choice.outcome) {
    case 'silver_manual': {
      p.silver = Math.max(0, p.silver - 100);
      p.chanKhi += 120;
      const m = pickRandomLockedManual();
      if (m) unlockManual(p, m, events);
      break;
    }
    case 'rob_buff': {
      p.silver += 280;
      p.guaranteedCritTimer = 15;
      break;
    }
    case 'defend_loot': {
      const rarity = Math.random() < 0.4 ? 'epic' : 'rare';
      if (p.inventory.length < 40) p.inventory.push(generateEquipment(p.level, rarity));
      p.huyenTinhTiers[0] += 2;
      p.huyenTinh = p.huyenTinhTiers[0];
      break;
    }
    case 'loot_silver': {
      p.silver += 480;
      p.huyenTinhTiers[0] += 4;
      p.huyenTinh = p.huyenTinhTiers[0];
      p.chanKhi += 60;
      break;
    }
    case 'black_market': {
      if (p.silver >= 200) {
        p.silver -= 200;
        const rarity = Math.random() < 0.28 ? 'legendary' : 'epic';
        if (p.inventory.length < 40) p.inventory.push(generateEquipment(p.level + 1, rarity));
      } else {
        events.push({ type: 'toast', key: 'toast.notEnoughResource', tone: 'danger' });
      }
      break;
    }
    case 'heal_chankhi': {
      p.hp = world.derived.maxHp;
      p.mp = world.derived.maxMp;
      p.chanKhi += 140;
      grantPlayerExp(world, 140 + p.level * 22, events);
      break;
    }
    case 'absorb_exp': {
      grantPlayerExp(world, 260 + p.level * 38, events);
      p.chanKhi += 90;
      unlockManual(p, 'hap_tinh', events);
      break;
    }
    case 'comprehend': {
      p.chanKhi += 110;
      const m = pickRandomLockedManual();
      if (m) unlockManual(p, m, events);
      break;
    }
    case 'duel_elite': {
      spawnEliteCb();
      break;
    }
  }

  world.derived = computeDerivedStats(p);
  world.activeEncounterId = null;
  world.encounterNode = null;
  return true;
}
