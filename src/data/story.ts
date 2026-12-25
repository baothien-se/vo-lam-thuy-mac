import type {
  EndingId,
  LoreShardId,
  SideQuestDef,
  SideQuestId,
  StoryCutsceneDef,
} from '../game/types';

export interface LoreShardDef {
  id: LoreShardId;
  chapter: number;
  titleKey: string;
  descKey: string;
  hintKey: string;
}

export interface StoryCharacterProfile {
  id: string;
  nameKey: string;
  roleKey: string;
  bioKey: string;
  portrait: string;
  isBondable?: boolean;
}

export interface EndingDef {
  id: EndingId;
  cutsceneId: string;
  titleKey: string;
  badgeKey: string;
  descKey: string;
  reqKey: string;
}

export interface BossBanterDef {
  speakerKey: string;
  portrait: string;
  spawnKey: string;
  phase2Key: string;
  defeatKey: string;
}

const P_DA_TAU = 'assets/enemies/npc_elder.webp';
const P_THO_REN = 'assets/enemies/npc_smith.webp';
const P_LUC_THANH_Y = 'assets/heroes/duong_mon.webp';
const P_CHUONG_MON = 'assets/heroes/vo_dang.webp';
const P_HAC_PHONG = 'assets/enemies/boss_hac_phong.webp';
const P_LOI_CHAN_THIEN = 'assets/enemies/boss_thiet_chuong.webp';
const P_TO_NGUNG_SUONG = 'assets/enemies/boss_han_bang.webp';
const P_DOC_CO = 'assets/enemies/boss_doc_co.webp';

export const STORY_CHARACTERS: StoryCharacterProfile[] = [
  {
    id: 'luc_thanh_y',
    nameKey: 'story.char.luc_thanh_y.name',
    roleKey: 'story.char.luc_thanh_y.role',
    bioKey: 'story.char.luc_thanh_y.bio',
    portrait: P_LUC_THANH_Y,
    isBondable: true,
  },
  {
    id: 'da_tau',
    nameKey: 'npc.da_tau.name',
    roleKey: 'story.char.da_tau.role',
    bioKey: 'story.char.da_tau.bio',
    portrait: P_DA_TAU,
  },
  {
    id: 'hac_phong',
    nameKey: 'enemy.boss_hac_phong',
    roleKey: 'story.char.hac_phong.role',
    bioKey: 'story.char.hac_phong.bio',
    portrait: P_HAC_PHONG,
  },
  {
    id: 'loi_chan_thien',
    nameKey: 'enemy.boss_thiet_chuong',
    roleKey: 'story.char.loi_chan_thien.role',
    bioKey: 'story.char.loi_chan_thien.bio',
    portrait: P_LOI_CHAN_THIEN,
  },
  {
    id: 'to_ngung_suong',
    nameKey: 'enemy.boss_han_bang',
    roleKey: 'story.char.to_ngung_suong.role',
    bioKey: 'story.char.to_ngung_suong.bio',
    portrait: P_TO_NGUNG_SUONG,
  },
  {
    id: 'doc_co',
    nameKey: 'enemy.boss_doc_co',
    roleKey: 'story.char.doc_co.role',
    bioKey: 'story.char.doc_co.bio',
    portrait: P_DOC_CO,
  },
];

export const LORE_SHARDS: LoreShardDef[] = [
  {
    id: 'shard_ba_lang',
    chapter: 1,
    titleKey: 'story.shard.ba_lang.title',
    descKey: 'story.shard.ba_lang.desc',
    hintKey: 'story.shard.ba_lang.hint',
  },
  {
    id: 'shard_thanh_thanh',
    chapter: 2,
    titleKey: 'story.shard.thanh_thanh.title',
    descKey: 'story.shard.thanh_thanh.desc',
    hintKey: 'story.shard.thanh_thanh.hint',
  },
  {
    id: 'shard_kiem_cac',
    chapter: 3,
    titleKey: 'story.shard.kiem_cac.title',
    descKey: 'story.shard.kiem_cac.desc',
    hintKey: 'story.shard.kiem_cac.hint',
  },
  {
    id: 'shard_truong_bach',
    chapter: 4,
    titleKey: 'story.shard.truong_bach.title',
    descKey: 'story.shard.truong_bach.desc',
    hintKey: 'story.shard.truong_bach.hint',
  },
  {
    id: 'shard_hoa_son',
    chapter: 5,
    titleKey: 'story.shard.hoa_son.title',
    descKey: 'story.shard.hoa_son.desc',
    hintKey: 'story.shard.hoa_son.hint',
  },
];

export const SIDE_QUESTS: Record<SideQuestId, SideQuestDef> = {
  sq_luc_thanh_y: {
    id: 'sq_luc_thanh_y',
    characterKey: 'story.char.luc_thanh_y.name',
    portrait: P_LUC_THANH_Y,
    titleKey: 'story.sq.luc.title',
    descKey: 'story.sq.luc.desc',
    guideKey: 'story.sq.luc.guide',
    type: 'kill',
    targetMap: 'thanh_thanh',
    targetCount: 12,
    rewardSilver: 520,
    rewardKnb: 35,
    rewardThongBao: 25,
    rewardBond: 25,
    rewardMaThao: 5,
  },
  sq_tho_ren: {
    id: 'sq_tho_ren',
    characterKey: 'npc.tho_ren.name',
    portrait: P_THO_REN,
    titleKey: 'story.sq.smith.title',
    descKey: 'story.sq.smith.desc',
    guideKey: 'story.sq.smith.guide',
    type: 'enhance',
    targetCount: 4,
    rewardSilver: 680,
    rewardKnb: 40,
    rewardThongBao: 30,
    rewardBond: 10,
    rewardTayLuyen: 4,
  },
  sq_to_ngung_suong: {
    id: 'sq_to_ngung_suong',
    characterKey: 'enemy.boss_han_bang',
    portrait: P_TO_NGUNG_SUONG,
    titleKey: 'story.sq.suong.title',
    descKey: 'story.sq.suong.desc',
    guideKey: 'story.sq.suong.guide',
    type: 'dungeon',
    targetMap: 'truong_bach',
    targetCount: 2,
    rewardSilver: 1100,
    rewardKnb: 65,
    rewardThongBao: 50,
    rewardBond: 20,
    rewardShard: 'shard_truong_bach',
  },
};

export const SIDE_QUEST_LIST: SideQuestDef[] = [
  SIDE_QUESTS.sq_luc_thanh_y,
  SIDE_QUESTS.sq_tho_ren,
  SIDE_QUESTS.sq_to_ngung_suong,
];

export const STORY_ENDINGS: EndingDef[] = [
  {
    id: 'hiep_gia',
    cutsceneId: 'ending_hiep_gia',
    titleKey: 'story.ending.hiep_gia.title',
    badgeKey: 'story.ending.hiep_gia.badge',
    descKey: 'story.ending.hiep_gia.desc',
    reqKey: 'story.ending.hiep_gia.req',
  },
  {
    id: 'huyet_kiem',
    cutsceneId: 'ending_huyet_kiem',
    titleKey: 'story.ending.huyet_kiem.title',
    badgeKey: 'story.ending.huyet_kiem.badge',
    descKey: 'story.ending.huyet_kiem.desc',
    reqKey: 'story.ending.huyet_kiem.req',
  },
  {
    id: 'tieu_dao',
    cutsceneId: 'ending_tieu_dao',
    titleKey: 'story.ending.tieu_dao.title',
    badgeKey: 'story.ending.tieu_dao.badge',
    descKey: 'story.ending.tieu_dao.desc',
    reqKey: 'story.ending.tieu_dao.req',
  },
];

export const BOSS_BANTERS: Record<string, BossBanterDef> = {
  boss_hac_phong: {
    speakerKey: 'enemy.boss_hac_phong',
    portrait: P_HAC_PHONG,
    spawnKey: 'banter.hac_phong.spawn',
    phase2Key: 'banter.hac_phong.phase2',
    defeatKey: 'banter.hac_phong.defeat',
  },
  boss_thiet_chuong: {
    speakerKey: 'enemy.boss_thiet_chuong',
    portrait: P_LOI_CHAN_THIEN,
    spawnKey: 'banter.loi_chan_thien.spawn',
    phase2Key: 'banter.loi_chan_thien.phase2',
    defeatKey: 'banter.loi_chan_thien.defeat',
  },
  boss_han_bang: {
    speakerKey: 'enemy.boss_han_bang',
    portrait: P_TO_NGUNG_SUONG,
    spawnKey: 'banter.to_ngung_suong.spawn',
    phase2Key: 'banter.to_ngung_suong.phase2',
    defeatKey: 'banter.to_ngung_suong.defeat',
  },
  boss_doc_co: {
    speakerKey: 'enemy.boss_doc_co',
    portrait: P_DOC_CO,
    spawnKey: 'banter.doc_co.spawn',
    phase2Key: 'banter.doc_co.phase2',
    defeatKey: 'banter.doc_co.defeat',
  },
};

export const POST_BOSS_CUTSCENE: Record<string, string> = {
  boss_hac_phong: 'ch2_post_boss',
  boss_thiet_chuong: 'ch3_dilemma',
  boss_han_bang: 'ch4_truth',
  boss_doc_co: 'ch5_finale',
};

export const STORY_CUTSCENES: Record<string, StoryCutsceneDef> = {
  // ===== CHƯƠNG I — HỌA KHỞI BA LĂNG =====
  ch1_intro: {
    id: 'ch1_intro',
    chapter: 1,
    titleKey: 'story.ch1.title',
    backdrop: 'assets/maps/ba_lang.webp',
    lines: [
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_LUC_THANH_Y,
        side: 'left',
        textKey: 'story.ch1.l1',
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_LUC_THANH_Y,
        side: 'right',
        textKey: 'story.ch1.l2',
        grantShard: 'shard_ba_lang',
      },
      {
        speakerKey: 'npc.tho_ren.name',
        roleKey: 'npc.tho_ren.role',
        portrait: P_THO_REN,
        leftPortrait: P_THO_REN,
        rightPortrait: P_LUC_THANH_Y,
        side: 'left',
        textKey: 'story.ch1.l3',
        choices: [
          {
            id: 'ch1_trust_luc',
            labelKey: 'story.ch1.c1',
            hintKey: 'story.ch1.c1Hint',
            flag: 'trusted_luc_thanh_y',
            bondDelta: 20,
            alignmentDelta: 5,
            rewardThongBao: 15,
            responseLineIndex: 3,
          },
          {
            id: 'ch1_report_elders',
            labelKey: 'story.ch1.c2',
            hintKey: 'story.ch1.c2Hint',
            flag: 'doubted_luc_thanh_y',
            bondDelta: -5,
            alignmentDelta: 15,
            rewardSilver: 200,
            responseLineIndex: 4,
          },
        ],
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_LUC_THANH_Y,
        side: 'right',
        textKey: 'story.ch1.r1',
        nextIndex: -1,
      },
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_LUC_THANH_Y,
        side: 'left',
        textKey: 'story.ch1.r2',
        nextIndex: -1,
      },
    ],
  },

  // ===== CHƯƠNG II — HUYẾT ÁN THANH THÀNH =====
  ch2_thanh_thanh: {
    id: 'ch2_thanh_thanh',
    chapter: 2,
    titleKey: 'story.ch2.title',
    backdrop: 'assets/maps/thanh_thanh.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_hac_phong',
        roleKey: 'story.char.hac_phong.role',
        portrait: P_HAC_PHONG,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_HAC_PHONG,
        side: 'right',
        textKey: 'story.ch2.l1',
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_HAC_PHONG,
        side: 'left',
        textKey: 'story.ch2.l2',
      },
    ],
  },

  ch2_post_boss: {
    id: 'ch2_post_boss',
    chapter: 2,
    titleKey: 'story.ch2p.title',
    backdrop: 'assets/maps/thanh_thanh.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_hac_phong',
        roleKey: 'story.char.hac_phong.role',
        portrait: P_HAC_PHONG,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_HAC_PHONG,
        side: 'right',
        textKey: 'story.ch2p.l1',
        grantShard: 'shard_thanh_thanh',
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_HAC_PHONG,
        side: 'left',
        textKey: 'story.ch2p.l2',
      },
    ],
  },

  // ===== CHƯƠNG III — KIẾM CÁC TRANH PHONG =====
  ch3_kiem_cac: {
    id: 'ch3_kiem_cac',
    chapter: 3,
    titleKey: 'story.ch3.title',
    backdrop: 'assets/maps/kiem_cac.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_thiet_chuong',
        roleKey: 'story.char.loi_chan_thien.role',
        portrait: P_LOI_CHAN_THIEN,
        leftPortrait: P_CHUONG_MON,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'right',
        textKey: 'story.ch3.l1',
      },
      {
        speakerKey: 'npc.chuong_mon.name',
        roleKey: 'npc.chuong_mon.role',
        portrait: P_CHUONG_MON,
        leftPortrait: P_CHUONG_MON,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'left',
        textKey: 'story.ch3.l2',
      },
    ],
  },

  ch3_dilemma: {
    id: 'ch3_dilemma',
    chapter: 3,
    titleKey: 'story.ch3d.title',
    backdrop: 'assets/maps/kiem_cac.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_thiet_chuong',
        roleKey: 'story.char.loi_chan_thien.role',
        portrait: P_LOI_CHAN_THIEN,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'right',
        textKey: 'story.ch3d.l1',
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'left',
        textKey: 'story.ch3d.l2',
        choices: [
          {
            id: 'ch3_spare_loi',
            labelKey: 'story.ch3d.c1',
            hintKey: 'story.ch3d.c1Hint',
            flag: 'spared_loi_chan_thien',
            bondDelta: 15,
            alignmentDelta: -5,
            grantShard: 'shard_kiem_cac',
            rewardThongBao: 35,
            responseLineIndex: 2,
          },
          {
            id: 'ch3_exec_loi',
            labelKey: 'story.ch3d.c2',
            hintKey: 'story.ch3d.c2Hint',
            flag: 'executed_loi_chan_thien',
            alignmentDelta: 20,
            rewardSilver: 850,
            rewardKnb: 30,
            responseLineIndex: 3,
          },
        ],
      },
      {
        speakerKey: 'enemy.boss_thiet_chuong',
        roleKey: 'story.char.loi_chan_thien.role',
        portrait: P_LOI_CHAN_THIEN,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'right',
        textKey: 'story.ch3d.r1',
        nextIndex: -1,
      },
      {
        speakerKey: 'npc.chuong_mon.name',
        roleKey: 'npc.chuong_mon.role',
        portrait: P_CHUONG_MON,
        leftPortrait: P_CHUONG_MON,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'left',
        textKey: 'story.ch3d.r2',
        nextIndex: -1,
      },
    ],
  },

  // ===== CHƯƠNG IV — TRƯỜNG BẠCH TUYẾT KIẾP =====
  ch4_truong_bach: {
    id: 'ch4_truong_bach',
    chapter: 4,
    titleKey: 'story.ch4.title',
    backdrop: 'assets/maps/truong_bach.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_han_bang',
        roleKey: 'story.char.to_ngung_suong.role',
        portrait: P_TO_NGUNG_SUONG,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'right',
        textKey: 'story.ch4.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'left',
        textKey: 'story.ch4.l2',
      },
    ],
  },

  ch4_truth: {
    id: 'ch4_truth',
    chapter: 4,
    titleKey: 'story.ch4t.title',
    backdrop: 'assets/maps/truong_bach.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_han_bang',
        roleKey: 'story.char.to_ngung_suong.role',
        portrait: P_TO_NGUNG_SUONG,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'right',
        textKey: 'story.ch4t.l1',
        grantShard: 'shard_truong_bach',
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'left',
        textKey: 'story.ch4t.l2',
        choices: [
          {
            id: 'ch4_share_truth',
            labelKey: 'story.ch4t.c1',
            hintKey: 'story.ch4t.c1Hint',
            flag: 'shared_truth_with_luc',
            bondDelta: 25,
            alignmentDelta: 10,
            rewardThongBao: 40,
            responseLineIndex: 2,
          },
          {
            id: 'ch4_hide_truth',
            labelKey: 'story.ch4t.c2',
            hintKey: 'story.ch4t.c2Hint',
            flag: 'hid_truth_from_luc',
            bondDelta: -15,
            alignmentDelta: -15,
            rewardKnb: 45,
            responseLineIndex: 3,
          },
        ],
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'left',
        textKey: 'story.ch4t.r1',
        nextIndex: -1,
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_TO_NGUNG_SUONG,
        side: 'left',
        textKey: 'story.ch4t.r2',
        nextIndex: -1,
      },
    ],
  },

  // ===== CHƯƠNG V — HOA SƠN TUYỆT ĐỈNH =====
  ch5_hoa_son: {
    id: 'ch5_hoa_son',
    chapter: 5,
    titleKey: 'story.ch5.title',
    backdrop: 'assets/maps/hoa_son.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_doc_co',
        roleKey: 'story.char.doc_co.role',
        portrait: P_DOC_CO,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'right',
        textKey: 'story.ch5.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_DOC_CO,
        side: 'left',
        textKey: 'story.ch5.l2',
      },
    ],
  },

  ch5_finale: {
    id: 'ch5_finale',
    chapter: 5,
    titleKey: 'story.ch5f.title',
    backdrop: 'assets/maps/hoa_son.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_doc_co',
        roleKey: 'story.char.doc_co.role',
        portrait: P_DOC_CO,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'right',
        textKey: 'story.ch5f.l1',
        grantShard: 'shard_hoa_son',
      },
      {
        speakerKey: 'enemy.boss_doc_co',
        roleKey: 'story.char.doc_co.role',
        portrait: P_DOC_CO,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'right',
        textKey: 'story.ch5f.l2',
        choices: [
          {
            id: 'ch5_end_hiep_gia',
            labelKey: 'story.ch5f.c1',
            hintKey: 'story.ch5f.c1Hint',
            alignmentDelta: 25,
            rewardKnb: 100,
            rewardThongBao: 80,
            triggerEnding: 'hiep_gia',
            responseLineIndex: 2,
          },
          {
            id: 'ch5_end_huyet_kiem',
            labelKey: 'story.ch5f.c2',
            hintKey: 'story.ch5f.c2Hint',
            alignmentDelta: -30,
            rewardKnb: 100,
            rewardThongBao: 80,
            triggerEnding: 'huyet_kiem',
            responseLineIndex: 3,
          },
          {
            id: 'ch5_end_tieu_dao',
            labelKey: 'story.ch5f.c3',
            hintKey: 'story.ch5f.c3Hint',
            flag: 'exposed_traitor',
            bondDelta: 25,
            rewardKnb: 160,
            rewardThongBao: 120,
            triggerEnding: 'tieu_dao',
            responseLineIndex: 4,
          },
        ],
      },
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_DOC_CO,
        side: 'left',
        textKey: 'story.ending.hiep_gia.epilogue',
        nextIndex: -1,
      },
      {
        speakerKey: 'enemy.boss_doc_co',
        roleKey: 'story.char.doc_co.role',
        portrait: P_DOC_CO,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'right',
        textKey: 'story.ending.huyet_kiem.epilogue',
        nextIndex: -1,
      },
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'left',
        textKey: 'story.ending.tieu_dao.epilogue',
        nextIndex: -1,
      },
    ],
  },

  // Replayable Standalone Epilogues for Codex
  ending_hiep_gia: {
    id: 'ending_hiep_gia',
    chapter: 5,
    titleKey: 'story.ending.hiep_gia.title',
    backdrop: 'assets/maps/hoa_son.webp',
    lines: [
      {
        speakerKey: 'npc.da_tau.name',
        roleKey: 'story.char.da_tau.role',
        portrait: P_DA_TAU,
        leftPortrait: P_DA_TAU,
        rightPortrait: P_CHUONG_MON,
        side: 'left',
        textKey: 'story.ending.hiep_gia.epilogue',
      },
    ],
  },
  ending_huyet_kiem: {
    id: 'ending_huyet_kiem',
    chapter: 5,
    titleKey: 'story.ending.huyet_kiem.title',
    backdrop: 'assets/maps/hoa_son.webp',
    lines: [
      {
        speakerKey: 'enemy.boss_doc_co',
        roleKey: 'story.char.doc_co.role',
        portrait: P_DOC_CO,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_DOC_CO,
        side: 'right',
        textKey: 'story.ending.huyet_kiem.epilogue',
      },
    ],
  },
  ending_tieu_dao: {
    id: 'ending_tieu_dao',
    chapter: 5,
    titleKey: 'story.ending.tieu_dao.title',
    backdrop: 'assets/maps/ba_lang.webp',
    lines: [
      {
        speakerKey: 'story.char.luc_thanh_y.name',
        roleKey: 'story.char.luc_thanh_y.role',
        portrait: P_LUC_THANH_Y,
        leftPortrait: P_LUC_THANH_Y,
        rightPortrait: P_LOI_CHAN_THIEN,
        side: 'left',
        textKey: 'story.ending.tieu_dao.epilogue',
      },
    ],
  },
};

export const CHAPTER_CUTSCENES: { chapter: number; id: string; titleKey: string }[] = [
  { chapter: 1, id: 'ch1_intro', titleKey: 'story.ch1.title' },
  { chapter: 2, id: 'ch2_thanh_thanh', titleKey: 'story.ch2.title' },
  { chapter: 2, id: 'ch2_post_boss', titleKey: 'story.ch2p.title' },
  { chapter: 3, id: 'ch3_kiem_cac', titleKey: 'story.ch3.title' },
  { chapter: 3, id: 'ch3_dilemma', titleKey: 'story.ch3d.title' },
  { chapter: 4, id: 'ch4_truong_bach', titleKey: 'story.ch4.title' },
  { chapter: 4, id: 'ch4_truth', titleKey: 'story.ch4t.title' },
  { chapter: 5, id: 'ch5_hoa_son', titleKey: 'story.ch5.title' },
  { chapter: 5, id: 'ch5_finale', titleKey: 'story.ch5f.title' },
];
