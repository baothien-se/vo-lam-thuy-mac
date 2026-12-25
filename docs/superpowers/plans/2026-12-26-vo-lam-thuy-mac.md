# Võ Lâm Thủy Mặc: Ngũ Hành Hóa Kình — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build **Võ Lâm Thủy Mặc: Ngũ Hành Hóa Kình**, a responsive Web & Mobile Offline-First PWA 2D Top-Down Ink-Wash Wuxia ARPG featuring Five Elements reactions (*Ngũ Hành Hóa Kình*), Posture/Skill Break & Perfect Dodge (*Phá Chiêu & Khinh Công Phản Kích*), 8 skill-modifying Jianghu Manuals (*Bí Kíp*), Dynamic Encounters & Righteous/Demonic Alignment (*Kỳ Ngộ & Chính–Tà*), Living Ink-Wash visuals (*Thủy Mặc Lưu Ảnh*), full 3-language i18n (`vi` / `en` / `zh`), and an adaptive physical-modeling Web Audio soundtrack & SFX engine.

**Architecture:** Clean 4-layer separation: pure headless TypeScript simulation (`src/game/sim/`) tested via Vitest; DPR-aware HTML5 Canvas 2D Ink-Wash renderer (`src/game/render/`) with zero-allocation object pools; physical-modeling Web Audio engine (`src/audio/`) with adaptive pentatonic music and layered elemental SFX; and a mobile-first responsive React + Tailwind + Zustand UI layer (`src/ui/`, `src/store/`) throttled to 15Hz HUD snapshots with multi-touch `pointerId` virtual controls and PWA offline support.

**Tech Stack:** Vite 6, React 19, TypeScript 5.8, Tailwind CSS 4 (`@tailwindcss/vite`), Zustand 5, `vite-plugin-pwa`, `lucide-react`, Vitest 3.

**Spec:** [2026-12-25-vo-lam-thuy-mac-design.md](file:///C:/Users/thinh/orca/workspaces/vo-lam/pomfret/docs/superpowers/specs/2026-12-25-vo-lam-thuy-mac-design.md)

## Global Constraints

- **Offline-First PWA**: 100% client-side, zero backend required; `localStorage` key `volam_thuymac_save_v1` with `schemaVersion: 1`, auto-save every 10s + on key events, JSON export/import, corrupt save safe recovery.
- **Multi-Language (`vi` / `en` / `zh`)**: Default `'vi'`. Zero hardcoded UI or gameplay strings in components/sim/renderer — all text and Canvas calligraphy go through typed `src/i18n/` dictionaries with 100% key parity across `vi`, `en`, `zh`.
- **Adaptive Wuxia Audio**: Web Audio API physical synthesis (Karplus-Strong Guzheng, breathy Xiao/Dizi flute, War Drums, Bronze Gong, Convolution Reverb, DynamicsCompressor, Auto-Ducking), 3 adaptive music states (`peaceful`, `wandering`, `battle`), 5 elemental SFX identities, independent Master/BGM/SFX sliders + quick Mute, safe iOS/Android first-gesture unlock.
- **Cross-Platform Web & Mobile Controls**: Desktop (`WASD`/Arrows/Click + `J/Space/1/2/3/K/L/U/Shift/E/Q/R/Z/F/B/C/V/M`) and Mobile multi-touch `pointerId` (floating left-half VirtualJoystick + right-half SkillWheel with radial cooldowns), works in both portrait and landscape (`100dvh`, `touch-action: none`, `env(safe-area-inset-*)`).
- **Pure Simulation Boundary**: Files inside `src/game/sim/` and `src/game/persistence/` MUST NOT import React, DOM (`window`/`document`), Canvas, or Web Audio.
- **TDD & Clean Commits**: Each task follows failing test → minimal implementation → passing test → atomic git commit.

---

### Task 1: Project Scaffolding, PWA/Vite/Vitest Setup & Canonical Types

**Files:**
- Create: `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/icon.svg`, `src/index.css`, `src/main.tsx`, `src/App.tsx`
- Create: `src/game/types.ts`

**Interfaces:**
- Produces: All shared TypeScript domain types in `src/game/types.ts`: `Locale`, `Element`, `SectId`, `EquipSlot`, `Rarity`, `ReactionId`, `ManualId`, `MapId`, `MeridianId`, `SkillSlot`, `SkillDef`, `SectDef`, `ManualDef`, `ItemStatKey`, `ItemInstance`, `PlayerState`, `EnemyEntity`, `NpcEntity`, `EncounterNode`, `Projectile`, `HazardZone`, `GroundLoot`, `GameEvent`, `InputState`, `HudSnapshot`, `AudioSettings`, `SaveData`.

- [ ] **Step 1: Create `package.json`, `tsconfig.json`, `vite.config.ts`, `index.html`, `public/icon.svg`, `src/index.css`**

Create `package.json`:
```json
{
  "name": "vo-lam-thuy-mac",
  "version": "1.0.0",
  "private": true,
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "lucide-react": "^0.511.0",
    "react": "^19.1.0",
    "react-dom": "^19.1.0",
    "zustand": "^5.0.4"
  },
  "devDependencies": {
    "@tailwindcss/vite": "^4.1.6",
    "@types/react": "^19.1.2",
    "@types/react-dom": "^19.1.3",
    "@vitejs/plugin-react": "^4.4.1",
    "tailwindcss": "^4.1.6",
    "typescript": "^5.8.3",
    "vite": "^6.3.5",
    "vite-plugin-pwa": "^1.0.0",
    "vitest": "^3.1.3"
  }
}
```

Configure `vite.config.ts` with `@vitejs/plugin-react`, `@tailwindcss/vite`, and `VitePWA` (manifest with `display: 'standalone'`, `theme_color: '#1b1917'`, `background_color: '#f2eadb'`, `icon.svg`).
Configure `index.html` with mobile viewport (`viewport-fit=cover`, `maximum-scale=1.0`, `user-scalable=no`), Google Fonts fallback (`Noto Serif` / system serif for Vietnamese & CJK), and PWA meta tags.

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: `node_modules` installed with exit code 0.

- [ ] **Step 3: Create `src/game/types.ts` with complete domain interfaces**

Define exact types:
- `Locale = 'vi' | 'en' | 'zh'`
- `Element = 'kim' | 'moc' | 'thuy' | 'hoa' | 'tho'`
- `SectId = 'thieu_lam' | 'duong_mon' | 'nga_mi' | 'cai_bang' | 'vo_dang'`
- `EquipSlot = 'vu_khi' | 'y_phuc' | 'mu' | 'ho_uyen' | 'hai' | 'ngoc_boi'`
- `Rarity = 'common' | 'fine' | 'rare' | 'epic' | 'legendary'`
- `ReactionId = 'doc_hoa' | 'toai_bang' | 'thach_bang' | 'xich_diem' | 'co_doc' | 'trong_kiem' | 'doan_moc' | 'han_doc' | 'thuy_hoa' | 'dung_nham'`
- `ManualId = 'doc_co' | 'hap_tinh' | 'han_bang' | 'cuu_duong' | 'thai_cuc' | 'lang_ba' | 'dich_can' | 'quy_hoa'`
- `MapId = 'ba_lang' | 'thanh_thanh' | 'kiem_cac' | 'truong_bach' | 'hoa_son' | 'tong_kim' | 'loi_dai'`
- `MeridianId = 'bach_hoi' | 'dan_trung' | 'khi_hai' | 'menh_mon' | 'lao_cong' | 'dung_tuyen' | 'hop_coc' | 'tuc_tam_ly'`
- `MusicTheme = 'peaceful' | 'wandering' | 'battle'`
- `WorldState`, `PlayerState`, `EnemyEntity`, `Projectile`, `HazardZone`, `GroundLoot`, `EncounterNode`, `GameEvent` (emitted every frame for renderer & audio consumption), `HudSnapshot`, `InputState`, `AudioSettings`, `SaveData`.

- [ ] **Step 4: Create minimal `src/main.tsx` and `src/App.tsx` placeholder & verify build/test tooling**

Run: `npx tsc --noEmit`
Expected: exit code 0 with zero TypeScript errors.

- [ ] **Step 5: Commit**

```bash
git add -A
git commit -m "chore: scaffold Vite React TypeScript PWA project and core game types"
```

---

### Task 2: Full Multi-Language i18n System (`vi` / `en` / `zh`)

**Files:**
- Create: `src/i18n/types.ts`
- Create: `src/i18n/locales/vi.ts`
- Create: `src/i18n/locales/en.ts`
- Create: `src/i18n/locales/zh.ts`
- Create: `src/i18n/index.ts`
- Test: `src/i18n/i18n.test.ts`

**Interfaces:**
- Consumes: `Locale` from `src/game/types.ts`
- Produces:
  - `TranslationKey` (union of all dictionary keys)
  - `t(locale: Locale, key: TranslationKey, params?: Record<string, string | number>): string`
  - `LOCALES: readonly { id: Locale; label: string; nativeName: string }[]`
  - `loadSavedLocale(): Locale`, `saveLocale(locale: Locale): void`

- [ ] **Step 1: Write the failing test `src/i18n/i18n.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { t, LOCALES } from './index';
import { vi } from './locales/vi';
import { en } from './locales/en';
import { zh } from './locales/zh';

describe('i18n dictionaries', () => {
  const viKeys = Object.keys(vi).sort();
  const enKeys = Object.keys(en).sort();
  const zhKeys = Object.keys(zh).sort();

  it('has identical key sets across vi, en, zh', () => {
    expect(enKeys).toEqual(viKeys);
    expect(zhKeys).toEqual(viKeys);
  });

  it('has no empty values and preserves placeholder tokens across all locales', () => {
    const extractParams = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const key of viKeys) {
      const k = key as keyof typeof vi;
      expect(vi[k].trim().length).toBeGreaterThan(0);
      expect(en[k].trim().length).toBeGreaterThan(0);
      expect(zh[k].trim().length).toBeGreaterThan(0);
      expect(extractParams(en[k])).toEqual(extractParams(vi[k]));
      expect(extractParams(zh[k])).toEqual(extractParams(vi[k]));
    }
  });

  it('interpolates parameters accurately', () => {
    expect(t('vi', 'hud.level', { level: 12 })).toContain('12');
    expect(t('en', 'hud.level', { level: 12 })).toContain('12');
    expect(t('zh', 'hud.level', { level: 12 })).toContain('12');
    expect(LOCALES.map((l) => l.id)).toEqual(['vi', 'en', 'zh']);
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/i18n/i18n.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Implement `src/i18n/types.ts`, `locales/vi.ts`, `locales/en.ts`, `locales/zh.ts`, and `src/i18n/index.ts`**

Populate complete, idiomatic translations for Vietnamese (`vi`), Wuxia English (`en`), and Classical-flavored Simplified Chinese (`zh`) covering:
- App title, subtitle, create/continue flow, language labels
- 5 Elements (`element.kim`, ...), 10 Reactions (`reaction.doc_hoa.name`, `reaction.doc_hoa.desc`, ...)
- 5 Sects + roles + 20 Skills (names + descriptions)
- 8 Bí Kíp Manuals (names + descriptions)
- 5 Maps + Tống Kim + Lôi Đài (names + descriptions)
- 5 NPCs + dialogue greetings, Enemy & Boss names
- 6 Equipment slots, 5 Rarities, Stat labels, Kích Ẩn labels, Enhancement & Salvage labels
- 8 Meridians, 5 Realms, Alignment titles (Chính Đạo / Tiêu Dao / Tà Đạo)
- 12 Dã Tẩu main quests + repeatable quest, 6 Kỳ Ngộ encounters + choices
- HUD, Controls, Canvas Calligraphy (`canvas.break`, `canvas.perfectDodge`, `canvas.levelUp`, `canvas.bossAppear`, `canvas.goldDrop`), Tống Kim ranks & result screen, Lôi Đài tiers, Settings/Audio/Save messages.

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/i18n/i18n.test.ts`
Expected: PASS (all 3 assertions green).

- [ ] **Step 5: Commit**

```bash
git add src/i18n
git commit -m "feat(i18n): add full vi/en/zh localization dictionaries and parity tests"
```

---

### Task 3: Game Data Registry (`src/data/`)

**Files:**
- Create: `src/data/sects.ts`
- Create: `src/data/manuals.ts`
- Create: `src/data/maps.ts`
- Create: `src/data/progression.ts`
- Create: `src/data/index.ts`
- Test: `src/data/data.test.ts`

**Interfaces:**
- Consumes: `src/game/types.ts`, `TranslationKey` from `src/i18n/types.ts`
- Produces:
  - `SECTS: Record<SectId, SectDef>`, `SECT_LIST: SectDef[]`
  - `MANUALS: Record<ManualId, ManualDef>`, `MANUAL_LIST: ManualDef[]`
  - `MAPS: Record<MapId, MapDef>`, `MAP_LIST: MapDef[]`, `ENEMY_TEMPLATES`, `LOI_DAI_TIERS`
  - `MERIDIANS: MeridianDef[]`, `REALMS: RealmDef[]`, `MAIN_QUESTS: QuestDef[]`, `ENCOUNTERS: EncounterDef[]`, `SHOP_ITEMS`

- [ ] **Step 1: Write the failing test `src/data/data.test.ts`**

Verify:
- All 5 sects exist, each covers a distinct Element, each has 4 skills (`basic`, `s1`, `s2`, `ult`), and every sect's `s2` and `ult` have `interrupt: true`.
- All 8 manuals exist and cover all 5 elements.
- All 7 maps (`ba_lang`, 4 field maps, `tong_kim`, `loi_dai`) exist; each of the 4 field maps has a Boss template; `hoa_son` boss supports 2 phases (`hoa` → `tho`).
- All 8 meridians, 5 realms, 12 main quests, and 6 encounters exist.
- Every i18n key referenced in `SECTS`, `MANUALS`, `MAPS`, `MERIDIANS`, `MAIN_QUESTS`, `ENCOUNTERS` exists in `vi`.

- [ ] **Step 2: Run test to verify it fails**

Run: `npx vitest run src/data/data.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/data/sects.ts`, `manuals.ts`, `maps.ts`, `progression.ts`, `index.ts`**

Author balanced, spec-faithful definitions for all 5 sects, 20 skills, 8 manuals, 7 maps, enemies, 4 Bosses, Tống Kim waves, 6 Lôi Đài tiers, 8 meridians, 5 realms, 12 main quests, 6 Kỳ Ngộ encounters, and Dược Sư shop items.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/data/data.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/data
git commit -m "feat(data): add sects, skills, manuals, maps, bosses, meridians, quests and encounters data"
```

---

### Task 4: Five Elements, 10 Ngũ Hành Hóa Kình Reactions & Character Stats

**Files:**
- Create: `src/game/sim/elements.ts`
- Create: `src/game/sim/stats.ts`
- Test: `src/game/sim/elements.test.ts`
- Test: `src/game/sim/stats.test.ts`

**Interfaces:**
- Consumes: `src/game/types.ts`, `src/data/sects.ts`, `src/data/manuals.ts`, `src/data/progression.ts`
- Produces:
  - `countersElement(attacker: Element, defender: Element): boolean`
  - `generatesElement(source: Element, target: Element): boolean`
  - `getElementCombatModifier(attacker: Element, defender: Element): { dmgMult: number; critBonus: number; relation: 'counter' | 'countered' | 'neutral' }`
  - `EQUIP_ACTIVATOR_SLOT: Record<EquipSlot, EquipSlot>`
  - `isHiddenStatActive(slot: EquipSlot, equipment: Partial<Record<EquipSlot, ItemInstance>>): boolean`
  - `resolveReaction(a: Element, b: Element): ReactionDef | null`
  - `computeDerivedStats(player: PlayerState): DerivedStats`
  - `getAlignmentBranch(alignment: number): 'righteous' | 'neutral' | 'demonic'`
  - `getRealmForLevel(level: number): RealmDef`

- [ ] **Step 1: Write failing tests `src/game/sim/elements.test.ts` and `src/game/sim/stats.test.ts`**

Test:
- All 5 Tương Khắc pairs (`kim->moc->tho->thuy->hoa->kim`) return `{ dmgMult: 1.25, critBonus: 0.10, relation: 'counter' }`, reverse returns `{ dmgMult: 0.82, critBonus: 0, relation: 'countered' }`.
- All 5 Tương Sinh pairs (`kim->thuy->moc->hoa->tho->kim`) activate hidden stats across the 6-slot equipment cycle (`vu_khi <- y_phuc <- mu <- ho_uyen <- hai <- ngoc_boi <- vu_khi`).
- All 10 unordered pairs of distinct elements return a distinct `ReactionId`, symmetric (`resolveReaction(a, b) === resolveReaction(b, a)`), and same-element returns `null`.
- `computeDerivedStats` accurately sums base sect stats, level growth, potential points, equipment base + active hidden stats + enhancement scaling, meridian bonuses, manual passives (`dich_can` +20% HP, `quy_hoa` +25% speed/-10% HP), and Tà Đạo (`alignment <= -30`) +15% crit / +6% lifesteal.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run src/game/sim/elements.test.ts src/game/sim/stats.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/game/sim/elements.ts` and `src/game/sim/stats.ts`**

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/game/sim/elements.test.ts src/game/sim/stats.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/sim/elements.ts src/game/sim/stats.ts src/game/sim/elements.test.ts src/game/sim/stats.test.ts
git commit -m "feat(sim): implement Five Elements matrix, 10 reactions, Kích Ẩn activation and derived stats"
```

---

### Task 5: Loot, Equipment Enhancement (Pity), Salvage & Save Persistence

**Files:**
- Create: `src/game/sim/loot.ts`
- Create: `src/game/persistence/save.ts`
- Test: `src/game/sim/loot.test.ts`
- Test: `src/game/persistence/save.test.ts`

**Interfaces:**
- Consumes: `src/game/types.ts`, `src/data/sects.ts`
- Produces:
  - `generateEquipment(level: number, rarity: Rarity, forcedSlot?: EquipSlot, forcedElement?: Element, rng?: () => number): ItemInstance`
  - `getEnhanceCost(level: number): { silver: number; tinh: number; baseRate: number; pityMax: number }`
  - `attemptEnhance(item: ItemInstance, silver: number, tinh: number, rng?: () => number): EnhanceResult`
  - `salvageItems(items: ItemInstance[]): { silver: number; tinh: number; count: number }`
  - `createInitialPlayer(name: string, sect: SectId): PlayerState`
  - `SAVE_KEY`, `SCHEMA_VERSION`, `serializeSave(player: PlayerState, audio: AudioSettings, locale: Locale): string`
  - `validateAndMigrateSave(raw: string): { ok: true; data: SaveData } | { ok: false; error: string }`
  - `saveToStorage(data: SaveData): void`, `loadFromStorage(): SaveData | null`

- [ ] **Step 1: Write failing tests `src/game/sim/loot.test.ts` and `src/game/persistence/save.test.ts`**

Test:
- Legendary items always roll 2 main stats + 1 hidden stat and valid `Element`.
- Enhancement `+0..+4` → `+5` always succeeds (`100%`), never breaks items on failure at `+6..+12`, increments `pity` on fail, and guarantees success when `pity` reaches `pityMax`.
- Salvaging multiple items returns positive `silver` and `tinh` scaled by rarity & enhance level.
- `serializeSave` → `validateAndMigrateSave` round-trips cleanly; malformed JSON or missing required fields returns `{ ok: false }` without throwing; partial/older fields get sanitized safely.

- [ ] **Step 2: Run tests to verify failure**

Run: `npx vitest run src/game/sim/loot.test.ts src/game/persistence/save.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/game/sim/loot.ts` and `src/game/persistence/save.ts`**

- [ ] **Step 4: Run tests to verify they pass**

Run: `npx vitest run src/game/sim/loot.test.ts src/game/persistence/save.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/sim/loot.ts src/game/persistence/save.ts src/game/sim/loot.test.ts src/game/persistence/save.test.ts
git commit -m "feat(sim): add equipment generation, pity enhancement, salvage and validated save persistence"
```

---

### Task 6: Combat System — Damage, 10 Elemental Reactions, Phá Chiêu, Hoàn Mỹ Thiểm Tị & Skills

**Files:**
- Create: `src/game/sim/combat.ts`
- Create: `src/game/sim/skills.ts`
- Test: `src/game/sim/combat.test.ts`

**Interfaces:**
- Consumes: `src/game/types.ts`, `src/data/sects.ts`, `src/data/manuals.ts`, `src/game/sim/elements.ts`, `src/game/sim/stats.ts`
- Produces:
  - `applyPlayerHitToEnemy(world: WorldState, enemy: EnemyEntity, opts: HitOptions): HitResult`
  - `triggerElementalReaction(world: WorldState, enemy: EnemyEntity, reactionId: ReactionId, atk: number): void`
  - `tryPerfectDodge(world: WorldState): boolean`
  - `tryBreakChannel(world: WorldState, enemy: EnemyEntity, postureDamage: number): boolean`
  - `executePlayerSkill(world: WorldState, slot: SkillSlot, aimAngle: number): boolean`
  - `executePlayerDash(world: WorldState, dirX: number, dirY: number): boolean`

- [ ] **Step 1: Write failing test `src/game/sim/combat.test.ts`**

Test:
- Applying `moc` mark followed by `hoa` hit triggers `doc_hoa` AoE reaction dealing damage to nearby enemies and consuming marks.
- Applying `thuy` + `kim` triggers `toai_bang` reducing enemy defense; `moc` + `tho` triggers `co_doc` healing player HP & MP; `hoa` + `kim` triggers `xich_diem` guaranteeing next crit.
- Hitting a Boss channeling a `gold` telegraph with `interrupt: true` executes **Phá Chiêu** (cancels telegraph, adds `+50` posture, triggers `staggered` when full, increases damage taken by `+45%`).
- Executing `executePlayerDash` while inside a `red` telegraph within `0.28s` of impact triggers **Hoàn Mỹ Thiểm Tị** (`timeScale = 0.25`, `slowMoTimer = 0.35`, `+25 MP`, refunds 1 dash charge, applies `counterBuffTimer = 3.5`).
- Equipping `han_bang` manual causes `cai_bang` `s1` to apply `thuy` mark alongside `hoa`, self-triggering `thuy_hoa` reaction!
- Equipping `thai_cuc` manual spawns a `tho` explosive afterimage on dash.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/game/sim/combat.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/game/sim/combat.ts` and `src/game/sim/skills.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/game/sim/combat.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/sim/combat.ts src/game/sim/skills.ts src/game/sim/combat.test.ts
git commit -m "feat(sim): implement combat, 10 elemental reactions, Phá Chiêu, Perfect Dodge and 20 skills with 8 Bí Kíp modifiers"
```

---

### Task 7: AI, Dã Tẩu Quests, Kỳ Ngộ, Tống Kim, Lôi Đài & World Simulation Engine

**Files:**
- Create: `src/game/sim/ai.ts`
- Create: `src/game/sim/quests.ts`
- Create: `src/game/sim/engine.ts`
- Test: `src/game/sim/engine.test.ts`

**Interfaces:**
- Consumes: `src/game/types.ts`, `src/data/*`, `src/game/sim/{elements,stats,loot,combat,skills}.ts`
- Produces:
  - `WorldSimulation` class with:
    - `state: WorldState`
    - `step(dt: number, input: InputState): GameEvent[]`
    - `switchMap(mapId: MapId): void`
    - `startTongKim(): void`, `startLoiDai(tier: number): void`
    - `resolveEncounterChoice(choiceIndex: 0 | 1): void`
    - `summonCompanion(): boolean`
    - `usePotion(kind: 'hp' | 'mp'): boolean`
    - `upgradeMeridian(id: MeridianId): boolean`
    - `allocatePotential(stat: 'sucManh' | 'thanPhap' | 'sinhKhi' | 'noiCong' | 'auto'): void`
    - `equipItem(itemId: string): void`, `equipManual(slot: 0 | 1, manualId: ManualId | null): void`
    - `enhanceItem(itemId: string): EnhanceResult`, `salvageByMaxRarity(maxRarity: Rarity): { silver: number; tinh: number; count: number }`
    - `buyShopItem(shopId: string): boolean`, `claimQuestReward(): boolean`, `changeSect(sect: SectId): void`
    - `getHudSnapshot(): HudSnapshot`

- [ ] **Step 1: Write failing test `src/game/sim/engine.test.ts`**

Test:
- Stepping simulation in `thanh_thanh` spawns mobs, killing mobs increases map `bossMeter` to 100% and spawns Boss Hoàng Kim (`Hắc Phong Lão Quái`), advances Dã Tẩu quest progress.
- Boss Hoàng Kim in `hoa_son` shifts from `hoa` (Phase 1) to `tho` (Phase 2) below 50% HP.
- Auto-combat AI moves toward enemies, casts skills, uses HP potion below 45% HP, and yields immediately for `1.2s` when manual movement input is given.
- Tống Kim match spawns Song & Jin AI units, awards merit points on kills, computes ranks (`binh_si`..`dai_tuong`), and finishes cleanly at 180s with rewards.
- Lôi Đài spawns sect master AI and grants Minh Chủ progression upon victory.
- Kỳ Ngộ choice shifts `alignment` positively (Chính Đạo unlocks companion summon) or negatively (Tà Đạo enables bounty hunter spawns).

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/game/sim/engine.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `src/game/sim/ai.ts`, `src/game/sim/quests.ts`, and `src/game/sim/engine.ts`**

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/game/sim/engine.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/game/sim/ai.ts src/game/sim/quests.ts src/game/sim/engine.ts src/game/sim/engine.test.ts
git commit -m "feat(sim): implement AI, Boss phases, Tống Kim, Lôi Đài, quests, Kỳ Ngộ and WorldSimulation engine"
```

---

### Task 8: Adaptive Wuxia Audio Engine (`src/audio/`)

**Files:**
- Create: `src/audio/instruments.ts`
- Create: `src/audio/musicEngine.ts`
- Create: `src/audio/sfxEngine.ts`
- Create: `src/audio/audioManager.ts`
- Test: `src/audio/audioManager.test.ts`

**Interfaces:**
- Consumes: `AudioSettings`, `Element`, `GameEvent`, `MusicTheme`, `ReactionId` from `src/game/types.ts`
- Produces:
  - `AudioManager` class & singleton `audioManager`:
    - `unlock(): void`
    - `setSettings(partial: Partial<AudioSettings>): void`
    - `getSettings(): AudioSettings`
    - `setTheme(theme: MusicTheme): void`
    - `handleGameEvents(events: GameEvent[]): void`
    - `playUiClick(): void`, `playUiScroll(): void`, `playEnhance(success: boolean): void`
    - `setPaused(paused: boolean): void`

- [ ] **Step 1: Write failing test `src/audio/audioManager.test.ts`**

Test:
- `AudioManager` initializes cleanly even when `AudioContext` is absent (Node/headless test env), never throws on `unlock()`, `setTheme()`, `handleGameEvents()`, `playUiClick()`.
- Volume settings clamp cleanly into `[0, 1]`, mute toggles cleanly, and theme transitions (`peaceful` → `wandering` → `battle`) track active state properly.

- [ ] **Step 2: Run test to verify failure**

Run: `npx vitest run src/audio/audioManager.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `instruments.ts`, `musicEngine.ts`, `sfxEngine.ts`, `audioManager.ts`**

Key audio craftsmanship details:
- **Reverb**: Procedurally generated stereo exponential-decay impulse response buffer (1.8s warm wooden hall) fed to `ConvolverNode` so every Guzheng pluck, Xiao flute phrase, and bronze gong sounds lush and spacious.
- **Guzheng (`playGuzhengNote`)**: Karplus-Strong plucked string buffer (noise burst filtered through damped delay loop at target frequency + subtle pitch slide) routed through warm woody bandpass resonance (`~900Hz`) + dry/reverb send.
- **Xiao / Bamboo Flute (`playFluteNote`)**: Pure sine + soft 2nd/3rd harmonics + narrowband breath noise (`bandpass` at note frequency) with smooth ADSR breath swell and gentle 5.2Hz vibrato LFO.
- **War Drum (`playWarDrum`)**: Sub-bass pitched sine sweep (`135Hz → 48Hz`) layered with short filtered drumhead slap noise.
- **Bronze Gong (`playBronzeGong`)**: Cluster of inharmonic metallic partials (`1.0, 1.41, 1.73, 2.28, 3.12`) with slow shimmering decay and low-pass bloom.
- **Music Engine**: Lookahead Web Audio scheduler (`setInterval` 120ms scheduling `0.25s` ahead on `ctx.currentTime` — jitter-free!) playing rich D-major / B-minor Pentatonic phrases across 3 adaptive themes (`peaceful` 76 BPM, `wandering` 104 BPM, `battle` 134 BPM) with smooth gain crossfading.
- **SFX Engine**: Distinct multi-layered sounds for each of the 5 elements (`kim`, `moc`, `thuy`, `hoa`, `tho`), 10 reaction bursts, Phá Chiêu metallic clash + gong, Hoàn Mỹ Thiểm Tị low-pass time-warp sweep, golden pentatonic arpeggio for Hoàng Kim drops / Level Up, and subtle brush-on-paper UI swish.
- **Auto-Ducking**: Briefly dips BGM gain by `-6dB` for `0.6s` on Boss spawn, Phá Chiêu, or Hoàng Kim drop, then ramps smoothly back up.

- [ ] **Step 4: Run test to verify it passes**

Run: `npx vitest run src/audio/audioManager.test.ts`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/audio
git commit -m "feat(audio): build physical-modeling Wuxia adaptive music and elemental SFX engine"
```

---

### Task 9: Ink-Wash 2D Canvas Renderer — Thủy Mặc Lưu Ảnh (`src/game/render/`)

**Files:**
- Create: `src/game/render/inkPalette.ts`
- Create: `src/game/render/decals.ts`
- Create: `src/game/render/particles.ts`
- Create: `src/game/render/sprites.ts`
- Create: `src/game/render/renderer.ts`

**Interfaces:**
- Consumes: `WorldState`, `GameEvent`, `Locale` from `src/game/types.ts`, `t()` from `src/i18n/index.ts`, `MAPS` from `src/data/maps.ts`
- Produces:
  - `InkRenderer` class:
    - `resize(width: number, height: number, dpr: number): void`
    - `ingestEvents(events: GameEvent[], locale: Locale): void`
    - `render(ctx: CanvasRenderingContext2D, state: WorldState, dt: number, locale: Locale): void`

- [ ] **Step 1: Create `inkPalette.ts`, `decals.ts`, and `particles.ts`**

- Biome palettes for all 7 maps (warm rice-paper Ba Lăng Huyện, emerald-ink Thanh Thành bamboo mist, slate-ink Kiếm Các cliffs, indigo-snow Trường Bạch, crimson-gold Hoa Sơn, battleground Tống Kim, misty cliff Lôi Đài).
- Fixed-size pooled `DecalPool` (64 persistent fading ink brush arcs, craters, footprints, frost/magma rings) and `AmbientPool` (floating petals, bamboo leaves, snow, embers).
- Fixed-size pooled `ParticlePool` (280 combat particles, 48 floating damage/calligraphy texts).

- [ ] **Step 2: Create `sprites.ts` and `renderer.ts`**

- Procedural Ink-Wash character rendering: shadow ellipse, animated robe sway, bamboo hat / martial hairstyle, sect-specific weapon (Shaolin golden staff, Đường Môn twin blades/fans, Nga Mi frost sword, Cái Bang dragon gauntlets/staff, Võ Đang Tai Chi sword), `+7/+10/+12` swirling weapon aura, active Elemental Mark badges above enemies, Boss crown & golden/crimson aura, NPC glowing markers, pulsing Kỳ Ngộ scrolls.
- Telegraph layer: crisp Red (`Sát Chiêu`) and Gold (`Tụ Lực — Phá Chiêu`) pulsing ground zones with fill-progress rings so players can time Perfect Dodge and Skill Break accurately.
- **Thủy Mặc Lưu Ảnh Flash**: When `state.cinematicFlashTimer > 0` (Perfect Dodge / Phá Chiêu / Ultimate), blends a dramatic ink-vignette + vermilion red (`#C83E2B`) brush accent and large translucent calligraphy stroke (`PHÁ!` / `BREAK!` / `破!`).

- [ ] **Step 3: Type-check renderer**

Run: `npx tsc --noEmit`
Expected: exit code 0.

- [ ] **Step 4: Commit**

```bash
git add src/game/render
git commit -m "feat(render): implement HTML5 Canvas 2D Ink-Wash renderer with Thủy Mặc Lưu Ảnh effects"
```

---

### Task 10: Unified Input, Zustand Store, Responsive Web + Mobile UI, Touch Controls & Full App Wiring

**Files:**
- Create: `src/game/input/inputManager.ts`
- Create: `src/store/useGameStore.ts`
- Create: `src/ui/controls/VirtualJoystick.tsx`
- Create: `src/ui/controls/SkillWheel.tsx`
- Create: `src/ui/hud/GameHud.tsx`
- Create: `src/ui/hud/Minimap.tsx`
- Create: `src/ui/panels/InventoryPanel.tsx`
- Create: `src/ui/panels/CharacterPanel.tsx`
- Create: `src/ui/panels/ManualsPanel.tsx`
- Create: `src/ui/panels/MapPanel.tsx`
- Create: `src/ui/panels/NpcPanel.tsx`
- Create: `src/ui/panels/EncounterModal.tsx`
- Create: `src/ui/panels/SettingsPanel.tsx`
- Create: `src/ui/screens/TitleScreen.tsx`
- Create: `src/ui/screens/ModeResultModal.tsx`
- Modify: `src/App.tsx`, `src/index.css`

**Interfaces:**
- Consumes: `WorldSimulation`, `InkRenderer`, `audioManager`, `src/i18n/`, `src/game/persistence/save.ts`
- Produces: Complete playable Web & Mobile PWA application.

- [ ] **Step 1: Implement `src/game/input/inputManager.ts` and `src/store/useGameStore.ts`**

- `InputManager`: merges keyboard state (`WASD`/Arrows, `J/Space/1/2/3/K/L/U/Shift/E/Q/R/Z/F`), pointer click-to-move on desktop canvas, and mobile virtual joystick/button triggers into a clean `InputState` per frame.
- `useGameStore`: holds `screen ('title' | 'playing')`, `locale`, `audioSettings`, `activePanel`, `activeNpc`, `hud: HudSnapshot`, `toastQueue`, and actions dispatching cleanly to `WorldSimulation`, `AudioManager`, and `saveToStorage`.

- [ ] **Step 2: Implement Mobile & Responsive Controls (`VirtualJoystick.tsx`, `SkillWheel.tsx`)**

- `VirtualJoystick`: tracks its own `pointerId` across the left half of the viewport (`touch-action: none`), appears dynamically where the left thumb touches, outputs normalized `{ x, y }` vector.
- `SkillWheel`: right-bottom thumb arc containing Basic attack (large main button), Skill 1, Skill 2 (marked with Break icon), Ultimate (glowing when ready), Khinh Công (with 2–3 charge pips), plus quick Potion & Auto toggle & context Interact/Summon buttons. Works seamlessly with touch AND mouse clicks on desktop!

- [ ] **Step 3: Implement `TitleScreen.tsx`, `GameHud.tsx`, `Minimap.tsx`, `ModeResultModal.tsx`**

- `TitleScreen`: atmospheric Ink-Wash hero landing with instant language toggle (`Tiếng Việt | English | 中文`), Continue Saved Character button (if save exists), and New Character Sect selector displaying all 5 Sects with Element badges, roles, skills preview, and name input.
- `GameHud`: compact top-left Player frame (HP/MP/EXP, Level, Realm, Alignment badge, Silver/Tinh), top-center Boss HP + Posture bar or Tống Kim Merit/Timer bar, top-right Minimap + Map Progress + Quick Mute/Auto/Menu bar, left-middle collapsible Quest Tracker, floating Toast notifications for loot/reactions/quests.

- [ ] **Step 4: Implement All Game Panels**

- `InventoryPanel`: 6-slot character doll with **visual glowing Tương Sinh connecting lines** showing which hidden stats are activated vs inactive, item tooltip comparison, 1-click Equip, Enhance (`+0..+12` with pity bar), and bulk Salvage.
- `CharacterPanel`: Derived stats breakdown, Potential point allocation (+ "Auto Suggested" button), Alignment Chính–Tà gauge & active perks, and an interactive **8-Node Meridian Body Chart (Đồ Hình Kinh Mạch)** with Chân Khí breakthrough buttons.
- `ManualsPanel`: View collected & locked Bí Kíp Giang Hồ (with unlock hints), equip into Slot 1 (Skill Modifier) & Slot 2 (Passive) showing which secondary Element it adds for **Ngũ Hành Hóa Kình**, plus a quick 10-Reaction reference guide!
- `MapPanel`: Travel between Ba Lăng Huyện, 4 Field Maps (showing recommended level & Boss Hoàng Kim status), plus launch buttons for **Chiến Trường Tống – Kim** and **Hoa Sơn Luận Kiếm** (with tier selector).
- `NpcPanel`: Unified ink-scroll modal for Ba Lăng Huyện NPCs (*Dã Tẩu* quests & claim, *Thợ Rèn* enhance/salvage, *Dược Sư* buy potions/boss token with Chính Đạo discount, *Chưởng Môn* sect switch & skill guide, *Xa Phu* map travel).
- `EncounterModal`: Atmospheric scroll choice modal for the 6 Kỳ Ngộ events showing Chính/Tà & reward hints.
- `SettingsPanel`: Instant Language switcher (`vi` / `en` / `zh`), Master/BGM/SFX audio sliders + Test Sound button, Export JSON Save download, Import JSON Save file/paste with validation feedback, Reset character option, and Desktop/Mobile controls guide.

- [ ] **Step 5: Wire `src/App.tsx` and polish Ink-Wash CSS in `src/index.css`**

- Connect `requestAnimationFrame` fixed-timestep loop (`1/60s`, clamped `frameDt <= 0.05s`), auto-pause on `document.visibilitychange` or modal open, auto-save every 10s, first-pointer Audio unlock, responsive portrait/landscape adaptation, and PWA install prompt.

- [ ] **Step 6: Run type-check, unit tests, and production build**

Run: `npx tsc --noEmit; npm test; npm run build`
Expected: All unit tests pass and Vite production + PWA build succeeds cleanly.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat(ui): build responsive Web & Mobile HUD, touch controls, panels and complete app integration"
```

---

### Task 11: End-to-End Live Browser & Mobile Viewport QA + Polish

**Files:**
- Modify: any files needing bugfixes or polish discovered during live QA.

- [ ] **Step 1: Run full automated suite**

Run: `npx tsc --noEmit; npm test; npm run build`
Expected: 100% pass, zero warnings/errors.

- [ ] **Step 2: Live browser verification on Desktop (`1280×800`) and Mobile (`390×844` portrait & `844×390` landscape)**

Start dev/preview server and inspect via browser:
- Verify Title Screen renders cleanly with no overflow on Desktop & Mobile; switch language `vi` → `en` → `zh` → `vi` and verify all text updates immediately.
- Create character, enter Ba Lăng Huyện, interact with NPC, travel to Thanh Thành Sơn.
- Verify Canvas Ink-Wash rendering, movement, attacks, Khinh Công dash, Auto toggle, loot pickup, opening Inventory (Kích Ẩn diagram), Character/Meridians, Manuals, Map (enter Tống Kim & Lôi Đài), Settings (Audio sliders + Export Save), and persistence after page reload.
- Verify zero uncaught console errors or layout overlaps on mobile viewports.

- [ ] **Step 3: Fix any issues found, re-run verification, and commit final polish**

Run: `npx tsc --noEmit; npm test; npm run build`
Expected: Clean pass, zero regressions.
