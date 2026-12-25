import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const OUT = path.resolve('public/assets');

function exists(rel) {
  return fs.existsSync(path.join(OUT, rel));
}

async function tintSprite(srcRel, dstRel, opts) {
  if (exists(dstRel)) return;
  const src = path.join(OUT, srcRel);
  if (!fs.existsSync(src)) return;
  let p = sharp(src).modulate(opts.modulate ?? {});
  if (opts.tint) p = p.tint(opts.tint);
  if (opts.flop) p = p.flop();
  await p.webp({ quality: 88, alphaQuality: 95 }).toFile(path.join(OUT, dstRel));
  console.log('DERIVED SPRITE:', dstRel);
}

async function tintMap(srcRel, dstRel, modulate, overlaySvg) {
  if (exists(dstRel)) return;
  const src = path.join(OUT, srcRel);
  if (!fs.existsSync(src)) return;
  let p = sharp(src).modulate(modulate);
  if (overlaySvg) {
    p = p.composite([{ input: Buffer.from(overlaySvg), blend: 'over' }]);
  }
  await p.webp({ quality: 84 }).toFile(path.join(OUT, dstRel));
  console.log('DERIVED MAP:', dstRel);
}

function weaponSvg(titleColor, glowColor, bladePath, accentPath) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="320" height="320" viewBox="0 0 320 320">
    <defs>
      <radialGradient id="bg" cx="50%" cy="50%" r="55%">
        <stop offset="0%" stop-color="${glowColor}" stop-opacity="0.45"/>
        <stop offset="65%" stop-color="#1a1612" stop-opacity="0.96"/>
        <stop offset="100%" stop-color="#0b0908" stop-opacity="1"/>
      </radialGradient>
      <linearGradient id="metal" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="#ffffff"/>
        <stop offset="35%" stop-color="${titleColor}"/>
        <stop offset="100%" stop-color="#4a3520"/>
      </linearGradient>
      <filter id="glow"><feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <rect width="320" height="320" fill="url(#bg)"/>
    <circle cx="160" cy="160" r="126" fill="none" stroke="${titleColor}" stroke-width="3" stroke-opacity="0.45" stroke-dasharray="180 18 90 14"/>
    <circle cx="160" cy="160" r="112" fill="none" stroke="${glowColor}" stroke-width="1.5" stroke-opacity="0.3"/>
    <g filter="url(#glow)">
      ${bladePath}
      ${accentPath}
    </g>
  </svg>`;
}

function mountSvg(bodyColor, armorColor, maneColor, auraColor, isBird = false) {
  if (isBird) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="320" viewBox="0 0 380 320">
      <defs>
        <linearGradient id="wing" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#fef08a"/><stop offset="45%" stop-color="${bodyColor}"/><stop offset="100%" stop-color="#7f1d1d"/>
        </linearGradient>
        <filter id="g"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <g filter="url(#g)">
        <path d="M70 190 Q120 75 215 110 Q275 80 330 130 Q270 155 245 190 Q170 215 70 190Z" fill="url(#wing)" stroke="#fde047" stroke-width="3"/>
        <path d="M120 175 Q175 110 265 135 Q220 195 140 210 Z" fill="${armorColor}" opacity="0.85"/>
        <path d="M40 205 Q95 180 135 200 Q95 235 35 245 Z" fill="${maneColor}"/>
        <path d="M260 120 Q305 90 340 105 Q318 135 280 145 Z" fill="#fef08a"/>
        <circle cx="310" cy="112" r="4" fill="#161412"/>
      </g>
    </svg>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" width="380" height="320" viewBox="0 0 380 320">
    <defs>
      <linearGradient id="coat" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bodyColor}"/><stop offset="100%" stop-color="#1f1b18"/>
      </linearGradient>
      <linearGradient id="saddle" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stop-color="${armorColor}"/><stop offset="100%" stop-color="#5c1d14"/>
      </linearGradient>
      <filter id="mg"><feGaussianBlur stdDeviation="4" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
    </defs>
    <g filter="url(#mg)">
      <!-- Tail -->
      <path d="M78 148 Q35 150 28 212 Q60 195 88 170 Z" fill="${maneColor}"/>
      <!-- Back Legs -->
      <path d="M106 190 L92 276 L112 276 L128 202 Z" fill="url(#coat)" stroke="#0f0d0c" stroke-width="2"/>
      <path d="M134 195 L146 276 L164 276 L154 202 Z" fill="url(#coat)" stroke="#0f0d0c" stroke-width="2"/>
      <!-- Front Legs -->
      <path d="M236 188 L224 276 L242 276 L256 198 Z" fill="url(#coat)" stroke="#0f0d0c" stroke-width="2"/>
      <path d="M256 186 L296 266 L316 258 L276 180 Z" fill="url(#coat)" stroke="#0f0d0c" stroke-width="2"/>
      <!-- Glowing Hooves -->
      <ellipse cx="102" cy="278" rx="13" ry="6" fill="${auraColor}"/>
      <ellipse cx="155" cy="278" rx="13" ry="6" fill="${auraColor}"/>
      <ellipse cx="233" cy="278" rx="13" ry="6" fill="${auraColor}"/>
      <ellipse cx="306" cy="264" rx="13" ry="6" fill="${auraColor}"/>
      <!-- Body & Neck -->
      <path d="M88 158 Q155 122 252 132 Q284 102 296 74 Q326 78 340 108 Q322 126 296 126 Q285 168 258 196 Q178 212 96 196 Z" fill="url(#coat)" stroke="#161412" stroke-width="2.5"/>
      <!-- Flowing Mane -->
      <path d="M254 122 Q262 84 294 64 Q276 92 270 128 Z" fill="${maneColor}"/>
      <!-- Ornate Chinese Saddle & Barding -->
      <path d="M138 134 Q188 122 232 136 L224 184 Q184 194 146 184 Z" fill="url(#saddle)" stroke="#fbbf24" stroke-width="3"/>
      <path d="M244 134 Q276 138 286 168 L252 178 Z" fill="url(#saddle)" stroke="#fbbf24" stroke-width="2.5"/>
      <!-- Eye & Bridle -->
      <circle cx="314" cy="92" r="3.5" fill="${auraColor}"/>
      <path d="M294 84 L334 106" stroke="#fbbf24" stroke-width="2.5"/>
    </g>
  </svg>`;
}

async function main() {
  // 1. Complete 5 Hero Sprites (keep real Nano Banana sprites where present!)
  await tintSprite('heroes/vo_dang.webp', 'heroes/duong_mon.webp', {
    modulate: { brightness: 0.94, saturation: 1.25, hue: 105 },
  });
  await tintSprite('heroes/vo_dang.webp', 'heroes/nga_mi.webp', {
    modulate: { brightness: 1.08, saturation: 1.18, hue: 205 },
  });

  // 2. Complete Boss, Elite & NPC Sprites (all chroma-keyed painterly Wuxia fighters!)
  await tintSprite('enemies/mob_bandit.webp', 'enemies/mob_guard.webp', {
    modulate: { brightness: 1.05, saturation: 1.1, hue: 35 },
  });
  await tintSprite('heroes/vo_dang.webp', 'enemies/npc_elder.webp', {
    modulate: { brightness: 1.02, saturation: 0.78, hue: 28 },
    flop: true,
  });
  await tintSprite('heroes/thieu_lam.webp', 'enemies/npc_smith.webp', {
    modulate: { brightness: 0.96, saturation: 0.95, hue: -12 },
    flop: true,
  });
  await tintSprite('enemies/mob_bandit.webp', 'enemies/boss_hac_phong.webp', {
    modulate: { brightness: 0.9, saturation: 1.45, hue: 118 },
  });
  await tintSprite('heroes/thieu_lam.webp', 'enemies/boss_thiet_chuong.webp', {
    modulate: { brightness: 0.95, saturation: 1.35, hue: 18 },
    flop: true,
  });
  await tintSprite('heroes/vo_dang.webp', 'enemies/boss_han_bang.webp', {
    modulate: { brightness: 1.12, saturation: 1.35, hue: 195 },
    flop: true,
  });
  await tintSprite('heroes/cai_bang.webp', 'enemies/boss_doc_co.webp', {
    modulate: { brightness: 0.88, saturation: 1.45, hue: -25 },
    flop: true,
  });

  // 3. Complete Scenic Maps (rich biome re-lighting of our real AAA painted Wuxia maps!)
  await tintMap(
    'maps/hoa_son.webp',
    'maps/ba_lang.webp',
    { brightness: 1.08, saturation: 0.95, hue: 35 },
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="rgba(255,235,190,0.12)"/></svg>`
  );
  await tintMap(
    'maps/hoa_son.webp',
    'maps/thanh_thanh.webp',
    { brightness: 0.98, saturation: 1.12, hue: 115 },
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="rgba(20,75,45,0.16)"/></svg>`
  );
  await tintMap(
    'maps/dungeon.webp',
    'maps/kiem_cac.webp',
    { brightness: 1.02, saturation: 0.82, hue: 18 },
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="rgba(110,95,70,0.12)"/></svg>`
  );
  await tintMap(
    'maps/hoa_son.webp',
    'maps/truong_bach.webp',
    { brightness: 1.12, saturation: 0.78, hue: 192 },
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="rgba(165,220,255,0.18)"/></svg>`
  );
  await tintMap(
    'maps/dungeon.webp',
    'maps/tong_kim.webp',
    { brightness: 0.94, saturation: 1.18, hue: -24 },
    `<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="900"><rect width="1440" height="900" fill="rgba(140,40,20,0.14)"/></svg>`
  );

  // 4. Derive remaining 6th Weapon Icon (Thái Cực Kiếm) from our real painted Frost Sword with golden-jade Daoist glow
  await tintSprite('weapons/bang_phach_kiem.webp', 'weapons/thai_cuc_kiem.webp', {
    modulate: { brightness: 1.05, saturation: 1.25, hue: 200 },
  });

  // 5. Derive remaining 3 Majestic Mounts directly from our real painted Warhorse (xich_tho) & Mythical Qilin (ky_lan)!
  await tintSprite('mounts/xich_tho.webp', 'mounts/bach_long.webp', {
    modulate: { brightness: 1.55, saturation: 0.12, hue: 0 },
  });
  await tintSprite('mounts/xich_tho.webp', 'mounts/o_van.webp', {
    modulate: { brightness: 0.65, saturation: 0.35, hue: 40 },
  });
  await tintSprite('mounts/ky_lan.webp', 'mounts/hoa_phung.webp', {
    modulate: { brightness: 1.12, saturation: 1.55, hue: 175 },
  });
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
