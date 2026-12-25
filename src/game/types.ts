export type Locale = 'vi' | 'en' | 'zh';

export type Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho';

export type SectId = 'thieu_lam' | 'duong_mon' | 'nga_mi' | 'cai_bang' | 'vo_dang';

export type EquipSlot = 'vu_khi' | 'y_phuc' | 'mu' | 'ho_uyen' | 'hai' | 'ngoc_boi';

export type Rarity = 'common' | 'fine' | 'rare' | 'epic' | 'legendary';

export type ReactionId =
  | 'doc_hoa'
  | 'toai_bang'
  | 'thach_bang'
  | 'xich_diem'
  | 'co_doc'
  | 'trong_kiem'
  | 'doan_moc'
  | 'han_doc'
  | 'thuy_hoa'
  | 'dung_nham';

export type ManualId =
  | 'doc_co'
  | 'hap_tinh'
  | 'han_bang'
  | 'cuu_duong'
  | 'thai_cuc'
  | 'lang_ba'
  | 'dich_can'
  | 'quy_hoa';

export type MapId =
  | 'ba_lang'
  | 'thanh_thanh'
  | 'kiem_cac'
  | 'truong_bach'
  | 'hoa_son'
  | 'tong_kim'
  | 'loi_dai';

export type MeridianId =
  | 'bach_hoi'
  | 'dan_trung'
  | 'khi_hai'
  | 'menh_mon'
  | 'lao_cong'
  | 'dung_tuyen'
  | 'hop_coc'
  | 'tuc_tam_ly';

export type SkillSlot = 'basic' | 's1' | 's2' | 'ult';

export type MusicTheme = 'peaceful' | 'wandering' | 'battle';

export type AlignmentBranch = 'righteous' | 'neutral' | 'demonic';

export type NpcRole = 'da_tau' | 'tho_ren' | 'duoc_su' | 'chuong_mon' | 'xa_phu';

export type ItemStatKey =
  | 'atk'
  | 'def'
  | 'maxHp'
  | 'maxMp'
  | 'critRate'
  | 'critDmg'
  | 'moveSpeed'
  | 'lifesteal'
  | 'elemRes'
  | 'cdReduction';

export interface StatLine {
  stat: ItemStatKey;
  value: number;
}

export interface ItemInstance {
  id: string;
  nameKey: string;
  slot: EquipSlot;
  rarity: Rarity;
  element: Element;
  levelReq: number;
  enhanceLevel: number;
  pity: number;
  mainStats: StatLine[];
  hiddenStat: StatLine;
}

export interface PotentialPoints {
  sucManh: number;
  thanPhap: number;
  sinhKhi: number;
  noiCong: number;
}

export interface DerivedStats {
  maxHp: number;
  maxMp: number;
  atk: number;
  def: number;
  critRate: number;
  critDmg: number;
  moveSpeed: number;
  attackSpeed: number;
  lifesteal: number;
  elemRes: number;
  cdReduction: number;
  mpRegen: number;
  dashCooldown: number;
  maxDashCharges: number;
  perfectDodgeWindow: number;
  activeHiddenSlots: EquipSlot[];
  combatPower: number;
}

export interface StatusEffect {
  kind: 'burn' | 'poison' | 'bleed' | 'slow' | 'stun' | 'petrify' | 'armor_shred' | 'weaken' | 'blind';
  remaining: number;
  dps?: number;
  magnitude?: number;
}

export interface ElementalMark {
  element: Element;
  remaining: number;
}

export interface SkillDef {
  slot: SkillSlot;
  nameKey: string;
  descKey: string;
  element: Element;
  mpCost: number;
  cooldown: number;
  damageMult: number;
  range: number;
  radius: number;
  shape: 'arc' | 'circle' | 'projectile' | 'fan' | 'dash_line' | 'barrage' | 'self_aoe';
  interrupt: boolean;
  postureDamage: number;
  healRatio?: number;
  shieldRatio?: number;
}

export interface SectDef {
  id: SectId;
  nameKey: string;
  roleKey: string;
  descKey: string;
  element: Element;
  preferredRange: number;
  baseHp: number;
  baseMp: number;
  baseAtk: number;
  baseDef: number;
  baseSpeed: number;
  weaponStyle: 'staff' | 'darts' | 'sword_frost' | 'palm_fire' | 'sword_taichi';
  suggestedPotential: PotentialPoints;
  skills: Record<SkillSlot, SkillDef>;
}

export interface ManualDef {
  id: ManualId;
  nameKey: string;
  descKey: string;
  element: Element;
  alignmentReq: 'any' | 'righteous' | 'demonic';
  sourceKey: string;
}

export interface MeridianDef {
  id: MeridianId;
  nameKey: string;
  descKey: string;
  stat: ItemStatKey;
  perLevel: number;
  maxLevel: number;
  baseCost: number;
  x: number; // 0..100 normalized body chart coords
  y: number;
}

export interface RealmDef {
  index: number;
  nameKey: string;
  minLevel: number;
  atkBonus: number;
  hpBonus: number;
}

export interface QuestDef {
  id: string;
  titleKey: string;
  descKey: string;
  type: 'kill' | 'reaction' | 'break' | 'perfect_dodge' | 'boss' | 'meridian' | 'enhance' | 'tong_kim' | 'loi_dai' | 'encounter' | 'hidden_equip';
  targetMap?: MapId;
  targetBossId?: string;
  targetCount: number;
  rewardExp: number;
  rewardSilver: number;
  rewardTinh: number;
  rewardChanKhi: number;
  rewardManual?: ManualId;
}

export interface EncounterChoiceDef {
  labelKey: string;
  hintKey: string;
  alignmentDelta: number;
  outcome: 'silver_manual' | 'rob_buff' | 'defend_loot' | 'loot_silver' | 'black_market' | 'heal_chankhi' | 'absorb_exp' | 'comprehend' | 'duel_elite';
}

export interface EncounterDef {
  id: string;
  titleKey: string;
  descKey: string;
  choices: [EncounterChoiceDef, EncounterChoiceDef];
}

export interface ObstacleRect {
  x: number;
  y: number;
  w: number;
  h: number;
  kind: 'rock' | 'tree' | 'water' | 'pillar' | 'shrine';
}

export interface NpcEntity {
  id: string;
  role: NpcRole;
  nameKey: string;
  x: number;
  y: number;
}

export interface EnemyTemplate {
  id: string;
  nameKey: string;
  element: Element;
  phase2Element?: Element;
  tier: 'normal' | 'elite' | 'boss' | 'bounty' | 'tong_kim_soldier' | 'tong_kim_captain' | 'tong_kim_general' | 'loi_dai_master';
  sectStyle?: SectId;
  level: number;
  hp: number;
  atk: number;
  def: number;
  speed: number;
  attackRange: number;
  radius: number;
  maxPosture: number;
  expReward: number;
  silverReward: number;
  chanKhiReward: number;
  dropManual?: ManualId;
}

export interface MapDef {
  id: MapId;
  nameKey: string;
  descKey: string;
  minLevel: number;
  maxLevel: number;
  width: number;
  height: number;
  safeZone: boolean;
  mode: 'hub' | 'field' | 'tong_kim' | 'loi_dai';
  theme: MusicTheme;
  biome: 'village' | 'bamboo' | 'cliff' | 'snow' | 'peak' | 'battlefield' | 'arena';
  spawnX: number;
  spawnY: number;
  npcs: NpcEntity[];
  obstacles: ObstacleRect[];
  mobIds: string[];
  eliteId?: string;
  bossId?: string;
}

export interface PlayerState {
  name: string;
  sect: SectId;
  level: number;
  exp: number;
  expToNext: number;
  hp: number;
  mp: number;
  shield: number;
  x: number;
  y: number;
  facing: number;
  silver: number;
  huyenTinh: number;
  chanKhi: number;
  hpPotions: number;
  mpPotions: number;
  bossTokens: number;
  alignment: number; // -100..+100
  unspentPotential: number;
  potential: PotentialPoints;
  meridians: Record<MeridianId, number>;
  equipment: Partial<Record<EquipSlot, ItemInstance>>;
  inventory: ItemInstance[];
  unlockedManuals: ManualId[];
  equippedManuals: [ManualId | null, ManualId | null];
  cooldowns: Record<SkillSlot, number>;
  dashCharges: number;
  dashRechargeTimer: number;
  dashTimer: number;
  dashDirX: number;
  dashDirY: number;
  invulnTimer: number;
  comboStep: number;
  comboResetTimer: number;
  guaranteedCritTimer: number;
  counterBuffTimer: number;
  aspdBuffTimer: number;
  cleanseTimer: number;
  companionCooldown: number;
  autoCombat: boolean;
  manualOverrideTimer: number;
  currentMap: MapId;
  questIndex: number;
  questProgress: number;
  repeatableQuestCount: number;
  loiDaiHighestTier: number;
  tongKimBestMerit: number;
  statsTracked: {
    kills: number;
    reactions: number;
    breaks: number;
    perfectDodges: number;
    bossKills: number;
    encounters: number;
  };
}

export interface TelegraphState {
  kind: 'red' | 'gold';
  shape: 'circle' | 'cone';
  x: number;
  y: number;
  radius: number;
  angle: number;
  coneArc: number;
  duration: number;
  elapsed: number;
  damageMult: number;
  resolved: boolean;
}

export interface EnemyEntity {
  uid: string;
  templateId: string;
  nameKey: string;
  faction: 'enemy' | 'ally';
  tier: EnemyTemplate['tier'];
  sectStyle?: SectId;
  element: Element;
  phase2Element?: Element;
  phase: 1 | 2;
  level: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: number;
  radius: number;
  hp: number;
  maxHp: number;
  atk: number;
  def: number;
  speed: number;
  attackRange: number;
  posture: number;
  maxPosture: number;
  staggerTimer: number;
  attackCooldown: number;
  specialCooldown: number;
  mark: ElementalMark | null;
  reactionCooldown: number;
  statuses: StatusEffect[];
  telegraph: TelegraphState | null;
  hitFlash: number;
  lifetime?: number;
  expReward: number;
  silverReward: number;
  chanKhiReward: number;
  dropManual?: ManualId;
}

export interface Projectile {
  uid: string;
  owner: 'player' | 'enemy' | 'ally';
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  element: Element;
  secondaryElement?: Element;
  damage: number;
  postureDamage: number;
  interrupt: boolean;
  piercing: boolean;
  homingTargetId?: string;
  hitIds: string[];
  lifetime: number;
  maxLifetime: number;
  style: 'dart' | 'sword' | 'dragon' | 'frost' | 'orb' | 'slash';
}

export interface HazardZone {
  uid: string;
  owner: 'player' | 'enemy';
  x: number;
  y: number;
  radius: number;
  element: Element;
  dps: number;
  tickTimer: number;
  remaining: number;
  maxRemaining: number;
  kind: 'magma' | 'trap' | 'sword_array' | 'taichi' | 'lotus' | 'frost_trail';
  pullStrength?: number;
  slowAmount?: number;
  lifestealRatio?: number;
}

export interface GroundLoot {
  uid: string;
  x: number;
  y: number;
  kind: 'item' | 'silver' | 'tinh' | 'manual';
  item?: ItemInstance;
  manualId?: ManualId;
  amount?: number;
  age: number;
}

export interface EncounterNode {
  uid: string;
  encounterId: string;
  x: number;
  y: number;
  remaining: number;
}

export interface TongKimState {
  active: boolean;
  timeRemaining: number;
  merit: number;
  songScore: number;
  jinScore: number;
  kills: number;
  waveTimer: number;
  flagOwner: 'song' | 'jin' | 'neutral';
  flagProgress: number; // -100..+100
  flagTickTimer: number;
  finished: boolean;
  rankKey?: string;
  rewards?: { silver: number; tinh: number; chanKhi: number; exp: number; item?: ItemInstance };
}

export interface LoiDaiState {
  active: boolean;
  tier: number;
  finished: boolean;
  victory: boolean;
  rewards?: { silver: number; tinh: number; chanKhi: number; exp: number; manualId?: ManualId; item?: ItemInstance };
}

export type GameEvent =
  | { type: 'skill_cast'; sect: SectId; slot: SkillSlot; element: Element; x: number; y: number; angle: number; radius: number }
  | { type: 'hit'; x: number; y: number; amount: number; crit: boolean; element: Element; relation: 'counter' | 'countered' | 'neutral'; targetIsPlayer?: boolean }
  | { type: 'reaction'; x: number; y: number; reactionId: ReactionId; a: Element; b: Element }
  | { type: 'break'; x: number; y: number; staggered: boolean }
  | { type: 'perfect_dodge'; x: number; y: number }
  | { type: 'dash'; x: number; y: number; dx: number; dy: number; element: Element }
  | { type: 'boss_spawn'; nameKey: string; x: number; y: number }
  | { type: 'loot_drop'; x: number; y: number; rarity?: Rarity; isGold?: boolean }
  | { type: 'loot_pickup'; labelKey: string; rarity?: Rarity; amount?: number }
  | { type: 'level_up'; level: number; x: number; y: number }
  | { type: 'toast'; key: string; params?: Record<string, string | number>; tone?: 'info' | 'gold' | 'danger' | 'success' }
  | { type: 'encounter_open'; encounterId: string }
  | { type: 'player_death' }
  | { type: 'mode_finish'; mode: 'tong_kim' | 'loi_dai' };

export interface WorldState {
  player: PlayerState;
  derived: DerivedStats;
  mapId: MapId;
  time: number;
  timeScale: number;
  slowMoTimer: number;
  hitStopTimer: number;
  cinematicFlashTimer: number;
  cinematicCalloutKey: string | null;
  cameraX: number;
  cameraY: number;
  shakeTimer: number;
  shakeIntensity: number;
  bossMeter: number; // 0..100
  bossActive: boolean;
  bountyTimer: number;
  encounterSpawnTimer: number;
  mobSpawnTimer: number;
  enemies: EnemyEntity[];
  projectiles: Projectile[];
  hazards: HazardZone[];
  loot: GroundLoot[];
  encounterNode: EncounterNode | null;
  activeEncounterId: string | null;
  tongKim: TongKimState;
  loiDai: LoiDaiState;
  paused: boolean;
}

export interface InputState {
  moveX: number;
  moveY: number;
  aimAngle: number | null;
  basicHeld: boolean;
  skill1Pressed: boolean;
  skill2Pressed: boolean;
  ultPressed: boolean;
  dashPressed: boolean;
  interactPressed: boolean;
  clickTarget: { x: number; y: number } | null;
}

export interface AudioSettings {
  master: number; // 0..1
  bgm: number; // 0..1
  sfx: number; // 0..1
  muted: boolean;
}

export interface HudSnapshot {
  name: string;
  sect: SectId;
  element: Element;
  level: number;
  realmNameKey: string;
  exp: number;
  expToNext: number;
  hp: number;
  maxHp: number;
  mp: number;
  maxMp: number;
  shield: number;
  silver: number;
  huyenTinh: number;
  chanKhi: number;
  hpPotions: number;
  mpPotions: number;
  bossTokens: number;
  alignment: number;
  alignmentBranch: AlignmentBranch;
  unspentPotential: number;
  combatPower: number;
  mapId: MapId;
  safeZone: boolean;
  bossMeter: number;
  cooldowns: Record<SkillSlot, number>;
  maxCooldowns: Record<SkillSlot, number>;
  dashCharges: number;
  maxDashCharges: number;
  dashRechargeProgress: number;
  autoCombat: boolean;
  companionCooldown: number;
  counterBuffActive: boolean;
  guaranteedCritActive: boolean;
  activeBoss: {
    nameKey: string;
    element: Element;
    hp: number;
    maxHp: number;
    posture: number;
    maxPosture: number;
    staggered: boolean;
    phase: 1 | 2;
  } | null;
  nearbyNpc: NpcEntity | null;
  nearbyEncounter: boolean;
  questTitleKey: string;
  questDescKey: string;
  questProgress: number;
  questTarget: number;
  questReady: boolean;
  tongKim: TongKimState;
  loiDai: LoiDaiState;
  minimap: {
    width: number;
    height: number;
    playerX: number;
    playerY: number;
    enemies: { x: number; y: number; tier: EnemyTemplate['tier']; faction: 'enemy' | 'ally' }[];
    npcs: { x: number; y: number }[];
    encounter: { x: number; y: number } | null;
  };
}

export interface SaveData {
  schemaVersion: number;
  savedAt: number;
  locale: Locale;
  audio: AudioSettings;
  player: PlayerState;
}
