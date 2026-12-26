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
  | 'loi_dai'
  | 'dungeon';

export type DungeonId =
  | 'truc_lam_me_tran'
  | 'bach_ho'
  | 'thiet_chuong_mat_quat'
  | 'co_kiem_trung'
  | 'tieu_dao'
  | 'han_bang_dia_cung'
  | 'tang_kiem'
  | 'cuu_trong_ma_thap';
export type DungeonDifficulty = 'normal' | 'hard' | 'hell';
export type DungeonRank = 'S' | 'A' | 'B';
export type DungeonMechanicId =
  | 'poison_mist'
  | 'treasure_warden'
  | 'armor_break'
  | 'sword_rain'
  | 'survival_rush'
  | 'frost_altar'
  | 'dual_swordmasters'
  | 'elemental_shift';

export type StoryFlagId =
  | 'trusted_luc_thanh_y'
  | 'doubted_luc_thanh_y'
  | 'spared_loi_chan_thien'
  | 'executed_loi_chan_thien'
  | 'shared_truth_with_luc'
  | 'hid_truth_from_luc'
  | 'exposed_traitor';

export type LoreShardId =
  | 'shard_ba_lang'
  | 'shard_thanh_thanh'
  | 'shard_kiem_cac'
  | 'shard_truong_bach'
  | 'shard_hoa_son';

export type EndingId = 'hiep_gia' | 'huyet_kiem' | 'tieu_dao';

export type SideQuestId = 'sq_luc_thanh_y' | 'sq_tho_ren' | 'sq_to_ngung_suong';

export interface SideQuestProgress {
  accepted: boolean;
  progress: number;
  completed: boolean;
}

export interface SideQuestDef {
  id: SideQuestId;
  characterKey: string;
  portrait: string;
  titleKey: string;
  descKey: string;
  guideKey: string;
  type: 'kill' | 'enhance' | 'dungeon' | 'boss';
  targetMap?: MapId;
  targetCount: number;
  rewardSilver: number;
  rewardKnb: number;
  rewardThongBao: number;
  rewardBond: number;
  rewardMaThao?: number;
  rewardTayLuyen?: number;
  rewardShard?: LoreShardId;
}

export interface ActiveBanter {
  id: number;
  speakerKey: string;
  portrait: string;
  textKey: string;
  tone: 'boss' | 'ally' | 'story';
}

export type MountId = 'bach_long' | 'xich_tho' | 'o_van' | 'ky_lan' | 'hoa_phung';

export type GemKind = 'ruby' | 'jade' | 'sapphire'; // ruby=+ATK, jade=+MaxHP, sapphire=+Crit/ElemRes

export type WeaponArtId =
  | 'kim_long_truong'
  | 'bao_vu_am_khi'
  | 'bang_phach_kiem'
  | 'da_cau_bong'
  | 'thai_cuc_kiem'
  | 'do_long_dao';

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

export interface GemItem {
  kind: GemKind;
  tier: 1 | 2 | 3 | 4 | 5;
}

export interface ItemInstance {
  id: string;
  nameKey: string;
  slot: EquipSlot;
  rarity: Rarity;
  element: Element;
  levelReq: number;
  enhanceLevel: number; // 0..15
  pity: number;
  weaponArt?: WeaponArtId;
  mainStats: StatLine[];
  hiddenStat: StatLine;
  sockets: (GemItem | null)[]; // 3 gem slots
}

export interface MountDef {
  id: MountId;
  nameKey: string;
  descKey: string;
  image: string;
  speedBonus: number; // fraction e.g. 0.28 = +28%
  atkBonus: number;
  hpBonus: number;
  defBonus: number;
  critBonus: number;
  unlockPriceSilver?: number;
  unlockPriceKnb?: number;
}

export interface DungeonDropOdds {
  fine: number;
  rare: number;
  epic: number;
  legendary: number;
}

export interface DungeonDef {
  id: DungeonId;
  mapId: 'thanh_thanh' | 'kiem_cac' | 'truong_bach' | 'hoa_son';
  nameKey: string;
  descKey: string;
  mechanic: DungeonMechanicId;
  mechanicNameKey: string;
  mechanicDescKey: string;
  focusTagKey: string;
  dropBias: 'gem_mathao' | 'tinh_silver' | 'weapon' | 'tayluyen_manual' | 'knb_gem' | 'armor_tinh' | 'legendary_weapon' | 'mythic_all';
  baseOdds: DungeonDropOdds;
  minLevel: number;
  floors: number;
  timeLimitSec: number;
  bossTemplateId: string;
  mobTemplateIds: string[];
  eliteTemplateId: string;
}

export interface DungeonState {
  active: boolean;
  dungeonId: DungeonId;
  difficulty: DungeonDifficulty;
  floor: number;
  maxFloors: number;
  timeRemaining: number;
  timeLimit: number;
  mechanicTimer: number;
  finished: boolean;
  victory: boolean;
  rank?: DungeonRank;
  pityTriggered?: boolean;
  rewards?: {
    silver: number;
    knb: number;
    thongBao: number;
    tinhTier: number;
    tinhCount: number;
    chanKhi: number;
    maThao: number;
    tayLuyenDa: number;
    exp: number;
    gem?: GemItem;
    item?: ItemInstance;
    bonusItem?: ItemInstance;
  };
}

export type MarketCurrency = 'silver' | 'knb' | 'thong_bao';
export type MarketCategory = 'all' | 'equip' | 'gem' | 'material' | 'rare';
export type ListingTier = 'fast' | 'standard' | 'auction';

export interface MarketListing {
  id: string;
  kind: 'item' | 'gem' | 'tinh' | 'ma_thao' | 'tay_luyen' | 'dungeon_key' | 'boss_token';
  category: Exclude<MarketCategory, 'all'>;
  currency: MarketCurrency;
  price: number;
  isBargain: boolean;
  item?: ItemInstance;
  gem?: GemItem;
  tinhTier?: number;
  amount?: number;
  sold?: boolean;
}

export interface PlayerListing {
  id: string;
  item: ItemInstance;
  askPrice: number;
  currency: 'silver' | 'knb';
  tier: ListingTier;
  remainingSec: number;
  sold: boolean;
}

export interface MarketState {
  listings: MarketListing[];
  playerListings: PlayerListing[];
  refreshCooldown: number;
  exchangeRateSilverPer10Knb: number;
  exchangeTrend: 'up' | 'down' | 'flat';
}

export interface StoryChoiceDef {
  id: string;
  labelKey: string;
  hintKey: string;
  flag?: StoryFlagId;
  alignmentDelta?: number;
  bondDelta?: number;
  grantShard?: LoreShardId;
  rewardSilver?: number;
  rewardKnb?: number;
  rewardThongBao?: number;
  responseLineIndex?: number;
  triggerEnding?: EndingId;
}

export interface CutsceneLine {
  speakerKey: string;
  roleKey?: string;
  portrait: string;
  side?: 'left' | 'right';
  leftPortrait?: string;
  rightPortrait?: string;
  textKey: string;
  grantShard?: LoreShardId;
  choices?: StoryChoiceDef[];
  nextIndex?: number; // explicit jump after reading a branch response (or -1 to close)
}

export interface StoryCutsceneDef {
  id: string;
  chapter: number;
  titleKey: string;
  backdrop: string;
  lines: CutsceneLine[];
}

export interface AutoPathState {
  active: boolean;
  targetMap: MapId;
  targetX: number;
  targetY: number;
  arriveAction: 'none' | 'npc' | 'combat' | 'dungeon' | 'boss';
  npcRole?: NpcRole;
  guideKey: string;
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
  mountedSpeed: number;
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
  defaultWeaponArt: WeaponArtId;
  heroSprite: string;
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
  x: number;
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
  chapter: number;
  titleKey: string;
  descKey: string;
  guideKey: string;
  cutsceneId?: string;
  type:
    | 'kill'
    | 'reaction'
    | 'break'
    | 'perfect_dodge'
    | 'boss'
    | 'meridian'
    | 'enhance'
    | 'tong_kim'
    | 'loi_dai'
    | 'encounter'
    | 'hidden_equip'
    | 'dungeon'
    | 'gem'
    | 'mount'
    | 'market';
  targetMap?: MapId;
  targetBossId?: string;
  targetNpc?: NpcRole;
  targetCount: number;
  rewardExp: number;
  rewardSilver: number;
  rewardKnb?: number;
  rewardTinh: number;
  rewardChanKhi: number;
  rewardMaThao?: number;
  rewardManual?: ManualId;
  rewardMount?: MountId;
}

export interface EncounterChoiceDef {
  labelKey: string;
  hintKey: string;
  alignmentDelta: number;
  outcome:
    | 'silver_manual'
    | 'rob_buff'
    | 'defend_loot'
    | 'loot_silver'
    | 'black_market'
    | 'heal_chankhi'
    | 'absorb_exp'
    | 'comprehend'
    | 'duel_elite';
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
  sprite: string;
}

export interface EnemyTemplate {
  id: string;
  nameKey: string;
  element: Element;
  phase2Element?: Element;
  tier:
    | 'normal'
    | 'elite'
    | 'boss'
    | 'bounty'
    | 'tong_kim_soldier'
    | 'tong_kim_captain'
    | 'tong_kim_general'
    | 'loi_dai_master';
  sectStyle?: SectId;
  spriteKey: string;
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

export interface MapZoneDef {
  id: string;
  nameKey: string;
  minLevel: number;
  maxLevel: number;
  x: number;
  y: number;
  w: number;
  h: number;
  mobIds: string[];
  eliteId?: string;
  isBossZone?: boolean;
  tint: string;
}

export interface MapLandmark {
  x: number;
  y: number;
  kind: 'lantern' | 'shrine' | 'pond' | 'gate' | 'camp' | 'blossom' | 'crystal';
}

export interface WorldChest {
  uid: string;
  x: number;
  y: number;
  tier: 'common' | 'gold';
  opened: boolean;
  respawnTimer: number;
}

export interface CombatLogEntry {
  id: number;
  channel: 'system' | 'combat' | 'world' | 'loot';
  text: string;
  tone: 'info' | 'gold' | 'danger' | 'success' | 'story';
  timeLabel: string;
}

export interface GainFeedItem {
  id: number;
  text: string;
  tone: 'exp' | 'item' | 'currency';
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
  mode: 'hub' | 'field' | 'tong_kim' | 'loi_dai' | 'dungeon';
  theme: MusicTheme;
  biome: 'village' | 'bamboo' | 'cliff' | 'snow' | 'peak' | 'battlefield' | 'arena' | 'dungeon';
  bgImage: string;
  spawnX: number;
  spawnY: number;
  npcs: NpcEntity[];
  obstacles: ObstacleRect[];
  zones?: MapZoneDef[];
  landmarks?: MapLandmark[];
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
  knb: number; // Kim Nguyên Bảo
  thongBao: number; // Giang Hồ Thông Bảo (Dungeon & Story Prestige Coin)
  huyenTinh: number; // legacy T1 alias (always synced with huyenTinhTiers[0])
  huyenTinhTiers: [number, number, number, number, number]; // Lv1..Lv5 Huyền Tinh
  tayLuyenDa: number;
  maThao: number;
  dungeonKeys: number;
  dungeonPity: number; // 0..5 Guaranteed Hoàng Kim pity counter
  chanKhi: number;
  hpPotions: number;
  mpPotions: number;
  bossTokens: number;
  alignment: number;
  unspentPotential: number;
  potential: PotentialPoints;
  meridians: Record<MeridianId, number>;
  equipment: Partial<Record<EquipSlot, ItemInstance>>;
  inventory: ItemInstance[];
  gems: GemItem[];
  unlockedMounts: MountId[];
  activeMount: MountId | null;
  mounted: boolean;
  mountRanks: Record<MountId, number>;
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
  seenCutscenes: string[];
  storyFlags: StoryFlagId[];
  lucThanhYBond: number; // 0..100
  loreShards: LoreShardId[];
  unlockedEndings: EndingId[];
  activeEnding: EndingId | null;
  sideQuests: Record<SideQuestId, SideQuestProgress>;
  loiDaiHighestTier: number;
  tongKimBestMerit: number;
  dungeonClears: Record<DungeonId, number>;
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
  spriteKey: string;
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
  attackAnimTimer?: number;
  phaseBanterTriggered?: boolean;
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
  kind: 'item' | 'silver' | 'tinh' | 'manual' | 'gem' | 'ma_thao';
  item?: ItemInstance;
  gem?: GemItem;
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
  flagProgress: number;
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
  | { type: 'zone_enter'; zoneNameKey: string; minLevel: number; maxLevel: number }
  | { type: 'rage_burst'; x: number; y: number; element: Element }
  | { type: 'chest_open'; x: number; y: number; tier: 'common' | 'gold'; silver: number; knb: number }
  | { type: 'toast'; key: string; params?: Record<string, string | number>; tone?: 'info' | 'gold' | 'danger' | 'success' }
  | { type: 'encounter_open'; encounterId: string }
  | { type: 'cutscene_open'; cutsceneId: string }
  | { type: 'banter'; speakerKey: string; portrait: string; textKey: string; tone?: 'boss' | 'ally' | 'story' }
  | { type: 'npc_open'; role: NpcRole }
  | { type: 'panel_open'; panel: 'dungeon' }
  | { type: 'player_death' }
  | { type: 'mode_finish'; mode: 'tong_kim' | 'loi_dai' | 'dungeon' };

export interface PlayerMotionState {
  vx: number;
  vy: number;
  speedRatio: number; // 0..1
  walkCycle: number;
  attackAnimTimer: number;
  attackAnimDuration: number;
  attackAnimSlot: SkillSlot;
  attackAnimAngle: number;
  dustTimer: number;
  trail: { x: number; y: number; age: number }[];
  levelUpPillarTimer: number;
}

export interface WorldState {
  player: PlayerState;
  playerMotion: PlayerMotionState;
  derived: DerivedStats;
  mapId: MapId;
  currentZoneId: string | null;
  comboCount: number;
  comboTimer: number;
  rage: number; // 0..100
  rageActiveTimer: number; // >0 means Elemental Overdrive active!
  targetEnemyUid: string | null;
  chests: WorldChest[];
  onlineGiftTimer: number; // seconds until next Quà Online chest is claimable
  onlineGiftCount: number;
  dailyCheckinClaimed: boolean;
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
  bossMeter: number;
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
  autoPath: AutoPathState | null;
  tongKim: TongKimState;
  loiDai: LoiDaiState;
  dungeon: DungeonState;
  market: MarketState;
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
  master: number;
  bgm: number;
  sfx: number;
  muted: boolean;
  customBgmName?: string;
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
  knb: number;
  thongBao: number;
  huyenTinh: number;
  chanKhi: number;
  maThao: number;
  dungeonKeys: number;
  dungeonPity: number;
  lucThanhYBond: number;
  loreShardCount: number;
  unlockedEndings: EndingId[];
  activeEnding: EndingId | null;
  hpPotions: number;
  mpPotions: number;
  bossTokens: number;
  alignment: number;
  alignmentBranch: AlignmentBranch;
  unspentPotential: number;
  combatPower: number;
  mapId: MapId;
  safeZone: boolean;
  playerX: number;
  playerY: number;
  currentZone: { nameKey: string; minLevel: number; maxLevel: number } | null;
  comboCount: number;
  comboTimer: number;
  rage: number;
  rageActiveTimer: number;
  onlineGiftTimer: number;
  onlineGiftReady: boolean;
  dailyCheckinClaimed: boolean;
  selectedTarget: {
    nameKey: string;
    spriteKey: string;
    element: Element;
    level: number;
    tier: EnemyTemplate['tier'];
    hp: number;
    maxHp: number;
    relation: 'counter' | 'countered' | 'neutral';
  } | null;
  bossMeter: number;
  activeMount: MountId | null;
  mounted: boolean;
  autoPathActive: boolean;
  autoPathGuideKey: string | null;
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
    spriteKey: string;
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
  questChapter: number;
  questTitleKey: string;
  questDescKey: string;
  questGuideKey: string;
  questTargetMap?: MapId;
  questRewards: {
    exp: number;
    silver: number;
    knb?: number;
    tinh: number;
    chanKhi: number;
    manualId?: ManualId;
    mountId?: MountId;
  };
  questProgress: number;
  questTarget: number;
  questReady: boolean;
  activeSideQuests: {
    id: SideQuestId;
    titleKey: string;
    progress: number;
    target: number;
    ready: boolean;
  }[];
  tongKim: TongKimState;
  loiDai: LoiDaiState;
  dungeon: DungeonState;
  minimap: {
    mapId: MapId;
    bgImage: string;
    width: number;
    height: number;
    playerX: number;
    playerY: number;
    playerFacing: number;
    zones: { nameKey: string; minLevel: number; maxLevel: number; x: number; y: number; w: number; h: number; isBossZone?: boolean }[];
    chests: { x: number; y: number; tier: 'common' | 'gold' }[];
    enemies: { x: number; y: number; tier: EnemyTemplate['tier']; faction: 'enemy' | 'ally' }[];
    npcs: { x: number; y: number; nameKey: string }[];
    encounter: { x: number; y: number } | null;
    autoPathTarget: { x: number; y: number } | null;
  };
}

export interface SaveData {
  schemaVersion: number;
  savedAt: number;
  locale: Locale;
  audio: AudioSettings;
  player: PlayerState;
}
