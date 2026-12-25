import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const BRAIN_DIR =
  'C:/Users/thinh/AppData/Roaming/orca/agy-sessions/9669b3c8289be87f1d74c1dc09aa6ad2/brain/00f392ce-8b00-47ee-af4c-ad2bf0f648e4';
const OUT = path.resolve('public/assets');

for (const sub of ['heroes', 'enemies', 'maps', 'weapons', 'mounts']) {
  fs.mkdirSync(path.join(OUT, sub), { recursive: true });
}

function findLatest(prefix) {
  const files = fs
    .readdirSync(BRAIN_DIR)
    .filter((f) => f.startsWith(prefix) && /\.(jpg|jpeg|png|webp)$/i.test(f))
    .sort();
  return files.length > 0 ? path.join(BRAIN_DIR, files[files.length - 1]) : null;
}

/**
 * High-quality magenta (#FF00FF) chroma-key removal with smooth anti-aliased edge despill
 */
async function chromaKeyToWebp(inputPath, outputPath, maxSize = 420, cropRegion = null) {
  let img = sharp(inputPath).ensureAlpha();
  if (cropRegion) {
    img = img.extract(cropRegion);
  }
  const { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  const out = Buffer.from(data);

  for (let i = 0; i < out.length; i += 4) {
    const r = out[i];
    const g = out[i + 1];
    const b = out[i + 2];
    // Measure "magentaness": high R & B relative to G
    const minRB = Math.min(r, b);
    const magentaExcess = minRB - g;
    const rbDiff = Math.abs(r - b);

    if (magentaExcess > 72 && rbDiff < 95 && r > 135 && b > 135) {
      out[i + 3] = 0;
    } else if (magentaExcess > 32 && rbDiff < 95 && r > 110 && b > 110) {
      // Smooth feathered edge & magenta spill suppression
      const t = (magentaExcess - 32) / 40;
      out[i + 3] = Math.round(out[i + 3] * (1 - t));
      const despill = Math.min(r, b) - g;
      out[i] = Math.max(0, Math.round(r - despill * 0.55));
      out[i + 2] = Math.max(0, Math.round(b - despill * 0.55));
    }
  }

  await sharp(out, { raw: { width: info.width, height: info.height, channels: 4 } })
    .trim({ threshold: 10 })
    .resize(maxSize, maxSize, { fit: 'inside', withoutEnlargement: true })
    .webp({ quality: 88, alphaQuality: 95 })
    .toFile(outputPath);

  console.log('SPRITE OK:', path.relative(OUT, outputPath));
}

async function copyOptimizedWebp(inputPath, outputPath, maxW, maxH, tint = null) {
  let pipeline = sharp(inputPath).resize(maxW, maxH, { fit: 'cover' });
  if (tint) {
    pipeline = pipeline.modulate(tint.modulate ?? {}).tint(tint.color);
  }
  await pipeline.webp({ quality: 84 }).toFile(outputPath);
  console.log('IMAGE OK:', path.relative(OUT, outputPath));
}

async function slice2x2Sprites(sheetPath, targets, maxSize = 420) {
  const meta = await sharp(sheetPath).metadata();
  const hw = Math.floor(meta.width / 2);
  const hh = Math.floor(meta.height / 2);
  const pad = Math.floor(Math.min(hw, hh) * 0.03);
  const regions = [
    { left: pad, top: pad, width: hw - pad * 2, height: hh - pad * 2 },
    { left: hw + pad, top: pad, width: hw - pad * 2, height: hh - pad * 2 },
    { left: pad, top: hh + pad, width: hw - pad * 2, height: hh - pad * 2 },
    { left: hw + pad, top: hh + pad, width: hw - pad * 2, height: hh - pad * 2 },
  ];
  for (let i = 0; i < targets.length; i++) {
    if (targets[i]) {
      await chromaKeyToWebp(sheetPath, path.join(OUT, targets[i]), maxSize, regions[i]);
    }
  }
}

async function slice2x2Icons(sheetPath, targets, size = 320) {
  const meta = await sharp(sheetPath).metadata();
  const hw = Math.floor(meta.width / 2);
  const hh = Math.floor(meta.height / 2);
  const regions = [
    { left: 0, top: 0, width: hw, height: hh },
    { left: hw, top: 0, width: hw, height: hh },
    { left: 0, top: hh, width: hw, height: hh },
    { left: hw, top: hh, width: hw, height: hh },
  ];
  for (let i = 0; i < targets.length; i++) {
    if (targets[i]) {
      await sharp(sheetPath)
        .extract(regions[i])
        .resize(size, size, { fit: 'cover' })
        .webp({ quality: 88 })
        .toFile(path.join(OUT, targets[i]));
      console.log('ICON OK:', targets[i]);
    }
  }
}

async function main() {
  const bgTitle = findLatest('bg_title_');
  if (bgTitle) await copyOptimizedWebp(bgTitle, path.join(OUT, 'bg_title.webp'), 1440, 810);

  const thieuLam = findLatest('thieu_lam_');
  if (thieuLam) await chromaKeyToWebp(thieuLam, path.join(OUT, 'heroes/thieu_lam.webp'), 400);

  const caiBang = findLatest('cai_bang_');
  if (caiBang) await chromaKeyToWebp(caiBang, path.join(OUT, 'heroes/cai_bang.webp'), 400);

  const voDang = findLatest('vo_dang_');
  if (voDang) await chromaKeyToWebp(voDang, path.join(OUT, 'heroes/vo_dang.webp'), 400);

  const bandit = findLatest('mob_bandit_');
  if (bandit) await chromaKeyToWebp(bandit, path.join(OUT, 'enemies/mob_bandit.webp'), 340);

  const daCau = findLatest('da_cau_bong_');
  if (daCau) await copyOptimizedWebp(daCau, path.join(OUT, 'weapons/da_cau_bong.webp'), 320, 320);

  const hoaSon = findLatest('hoa_son_');
  if (hoaSon) await copyOptimizedWebp(hoaSon, path.join(OUT, 'maps/hoa_son.webp'), 1440, 900);

  const dungeon = findLatest('dungeon_');
  if (dungeon) await copyOptimizedWebp(dungeon, path.join(OUT, 'maps/dungeon.webp'), 1440, 900);

  // Optional generated sheets & maps when available
  const baLang = findLatest('ba_lang_');
  if (baLang) await copyOptimizedWebp(baLang, path.join(OUT, 'maps/ba_lang.webp'), 1440, 900);

  const thanhThanh = findLatest('thanh_thanh_');
  if (thanhThanh) await copyOptimizedWebp(thanhThanh, path.join(OUT, 'maps/thanh_thanh.webp'), 1440, 900);

  const kiemCac = findLatest('kiem_cac_');
  if (kiemCac) await copyOptimizedWebp(kiemCac, path.join(OUT, 'maps/kiem_cac.webp'), 1440, 900);

  const truongBach = findLatest('truong_bach_');
  if (truongBach) await copyOptimizedWebp(truongBach, path.join(OUT, 'maps/truong_bach.webp'), 1440, 900);

  const tongKim = findLatest('tong_kim_');
  if (tongKim) await copyOptimizedWebp(tongKim, path.join(OUT, 'maps/tong_kim.webp'), 1440, 900);

  // Check for composite sheets
  const files = fs.readdirSync(BRAIN_DIR).sort();
  const findSheet = (substr) => {
    const match = files.filter((f) => f.toLowerCase().includes(substr) && /\.(jpg|jpeg|png)$/i.test(f));
    return match.length ? path.join(BRAIN_DIR, match[match.length - 1]) : null;
  };

  const spriteSheet = findSheet('wuxia_sprite_sheet_');
  if (spriteSheet) {
    await slice2x2Sprites(spriteSheet, [
      'heroes/duong_mon.webp',
      'heroes/nga_mi.webp',
      'mounts/xich_tho.webp',
      'mounts/ky_lan.webp',
    ]);
  }

  const bossSheet = findSheet('wuxia_boss_spritesheet_');
  if (bossSheet) {
    await slice2x2Sprites(bossSheet, [
      'enemies/boss_hac_phong.webp',
      'enemies/boss_thiet_chuong.webp',
      'enemies/boss_han_bang.webp',
      'enemies/boss_doc_co.webp',
    ]);
  }

  const weaponSheet = findSheet('wuxia_legendary_weapons_');
  if (weaponSheet) {
    await slice2x2Icons(weaponSheet, [
      'weapons/kim_long_truong.webp',
      'weapons/bao_vu_am_khi.webp',
      'weapons/bang_phach_kiem.webp',
      'weapons/do_long_dao.webp',
    ]);
  }

  const baLangGen = findSheet('ba_lang');
  if (baLangGen) {
    await copyOptimizedWebp(baLangGen, path.join(OUT, 'maps/ba_lang.webp'), 1440, 900);
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
