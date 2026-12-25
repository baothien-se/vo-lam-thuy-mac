import type { ManualDef, ManualId } from '../game/types';

export const MANUALS: Record<ManualId, ManualDef> = {
  doc_co: {
    id: 'doc_co',
    nameKey: 'manual.doc_co.name',
    descKey: 'manual.doc_co.desc',
    element: 'kim',
    alignmentReq: 'any',
    sourceKey: 'manual.doc_co.source',
  },
  hap_tinh: {
    id: 'hap_tinh',
    nameKey: 'manual.hap_tinh.name',
    descKey: 'manual.hap_tinh.desc',
    element: 'moc',
    alignmentReq: 'demonic',
    sourceKey: 'manual.hap_tinh.source',
  },
  han_bang: {
    id: 'han_bang',
    nameKey: 'manual.han_bang.name',
    descKey: 'manual.han_bang.desc',
    element: 'thuy',
    alignmentReq: 'any',
    sourceKey: 'manual.han_bang.source',
  },
  cuu_duong: {
    id: 'cuu_duong',
    nameKey: 'manual.cuu_duong.name',
    descKey: 'manual.cuu_duong.desc',
    element: 'hoa',
    alignmentReq: 'any',
    sourceKey: 'manual.cuu_duong.source',
  },
  thai_cuc: {
    id: 'thai_cuc',
    nameKey: 'manual.thai_cuc.name',
    descKey: 'manual.thai_cuc.desc',
    element: 'tho',
    alignmentReq: 'righteous',
    sourceKey: 'manual.thai_cuc.source',
  },
  lang_ba: {
    id: 'lang_ba',
    nameKey: 'manual.lang_ba.name',
    descKey: 'manual.lang_ba.desc',
    element: 'thuy',
    alignmentReq: 'any',
    sourceKey: 'manual.lang_ba.source',
  },
  dich_can: {
    id: 'dich_can',
    nameKey: 'manual.dich_can.name',
    descKey: 'manual.dich_can.desc',
    element: 'kim',
    alignmentReq: 'righteous',
    sourceKey: 'manual.dich_can.source',
  },
  quy_hoa: {
    id: 'quy_hoa',
    nameKey: 'manual.quy_hoa.name',
    descKey: 'manual.quy_hoa.desc',
    element: 'hoa',
    alignmentReq: 'demonic',
    sourceKey: 'manual.quy_hoa.source',
  },
};

export const MANUAL_LIST: ManualDef[] = [
  MANUALS.han_bang,
  MANUALS.doc_co,
  MANUALS.cuu_duong,
  MANUALS.lang_ba,
  MANUALS.thai_cuc,
  MANUALS.dich_can,
  MANUALS.hap_tinh,
  MANUALS.quy_hoa,
];
