import type { StoryCutsceneDef } from '../game/types';

export const STORY_CUTSCENES: Record<string, StoryCutsceneDef> = {
  ch1_intro: {
    id: 'ch1_intro',
    chapter: 1,
    titleKey: 'story.ch1.title',
    lines: [
      {
        speakerKey: 'npc.da_tau.name',
        portrait: 'assets/enemies/npc_elder.webp',
        textKey: 'story.ch1.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        portrait: 'assets/enemies/npc_elder.webp',
        textKey: 'story.ch1.l2',
      },
      {
        speakerKey: 'npc.tho_ren.name',
        portrait: 'assets/enemies/npc_smith.webp',
        textKey: 'story.ch1.l3',
      },
    ],
  },
  ch2_thanh_thanh: {
    id: 'ch2_thanh_thanh',
    chapter: 2,
    titleKey: 'story.ch2.title',
    lines: [
      {
        speakerKey: 'enemy.boss_hac_phong',
        portrait: 'assets/enemies/boss_hac_phong.webp',
        textKey: 'story.ch2.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        portrait: 'assets/enemies/npc_elder.webp',
        textKey: 'story.ch2.l2',
      },
    ],
  },
  ch3_kiem_cac: {
    id: 'ch3_kiem_cac',
    chapter: 3,
    titleKey: 'story.ch3.title',
    lines: [
      {
        speakerKey: 'enemy.boss_thiet_chuong',
        portrait: 'assets/enemies/boss_thiet_chuong.webp',
        textKey: 'story.ch3.l1',
      },
      {
        speakerKey: 'npc.chuong_mon.name',
        portrait: 'assets/heroes/vo_dang.webp',
        textKey: 'story.ch3.l2',
      },
    ],
  },
  ch4_truong_bach: {
    id: 'ch4_truong_bach',
    chapter: 4,
    titleKey: 'story.ch4.title',
    lines: [
      {
        speakerKey: 'enemy.boss_han_bang',
        portrait: 'assets/enemies/boss_han_bang.webp',
        textKey: 'story.ch4.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        portrait: 'assets/enemies/npc_elder.webp',
        textKey: 'story.ch4.l2',
      },
    ],
  },
  ch5_hoa_son: {
    id: 'ch5_hoa_son',
    chapter: 5,
    titleKey: 'story.ch5.title',
    lines: [
      {
        speakerKey: 'enemy.boss_doc_co',
        portrait: 'assets/enemies/boss_doc_co.webp',
        textKey: 'story.ch5.l1',
      },
      {
        speakerKey: 'npc.da_tau.name',
        portrait: 'assets/enemies/npc_elder.webp',
        textKey: 'story.ch5.l2',
      },
    ],
  },
};
