# Võ Lâm Thủy Mặc v3.0 — Unified Design Specification
**Scope**: Story v3.0 (*Ngũ Hành Huyết Án*) + Living Entity & Weapon Animations + Currency & Auction Marketplace + Per-Map Multi-Dungeon Drop-Rate Mechanics.

## 1. Living Animations (Canvas 2D Procedural Motion)
- **Player Hero**:
  - Idle breathing squash/stretch + subtle sway.
  - Walking/Running stride bob, directional lean into velocity, pulsing shadow, trailing dust puffs.
  - Mounted gallop rocking pitch + hoof dust particles.
  - **Animated Equipped Weapon**: Real weapon sprite (`assets/weapons/{weaponArt}.webp`) rendered dynamically beside the hero — gently levitating when idle, swinging with stride when moving, and lunging/slashing in a glowing elemental arc during `basic`/`s1`/`s2`/`ult` attacks.
- **Enemies, Elites & Bosses**:
  - Actual velocity tracking (`vx`, `vy`) drives stride bob, predatory lean, and dust.
  - Attack lunge recoil (`attackAnimTimer`) and hit knockback wobble (`hitFlash`).
  - Telegraph charge vibration/levitation with swirling rings; stagger dizzy wobble.
- **NPCs**:
  - Organic idle breathing + subtle pacing sway, smooth facing turn toward nearby player, and role-specific ambient effects (forge embers for Thợ Rèn, golden scroll motes for Dã Tẩu, yin-yang aura for Chưởng Môn).

## 2. Currency & Marketplace Economy
- **3 Currencies**: Bạc (`silver`), Kim Nguyên Bảo (`knb`), Thông Bảo (`thongBao` — earned from Dungeon ranks, Side Quests, and Story milestones).
- **Market Panel (3 Tabs)**:
  - *Săn Hàng Giang Hồ* (Buy): Category filters (All / Equipment / Gems / Materials / Rare), bargain tags, full item stat preview, Thông Bảo rare shop items, refresh button.
  - *Ký Gửi & Đấu Giá* (Sell): 3 pricing strategies (Fast 90% / Standard 100% / High Auction 128%), cancel listing, live countdown & claim.
  - *Tiền Trang* (Currency Exchange): Dynamic Silver ↔ KNB exchange rate with market trend indicator, plus Thông Bảo exchange.

## 3. Per-Map Multi-Dungeon System & Drop-Rate Mechanics
- **8 Unique Dungeons (2 per Field Map)**:
  - `thanh_thanh`: *Trúc Lâm Mê Trận* (Poison Mist waves; Gem & Mã Thảo bias) + *Bạch Hổ Đường* (Treasure Warden bonus wave; Huyền Tinh & Silver bias).
  - `kiem_cac`: *Thiết Chưởng Mật Quật* (Armored Wardens vulnerable to Gold-Break; Epic/Legendary Weapon bias) + *Cổ Kiếm Trủng* (Falling Sword Rain hazards; Đá Tẩy Luyện & Manual bias).
  - `truong_bach`: *Tiêu Dao Cốc* (High-tempo survival gauntlet; KNB & Tier-2 Gem bias) + *Hàn Băng Địa Cung* (Frost Slow Altars; Armor & Tier-3 Huyền Tinh bias).
  - `hoa_son`: *Tàng Kiếm Sơn Trang* (Dual-element Swordmasters; highest Legendary Weapon rate) + *Cửu Trọng Ma Tháp* (Rotating Five-Elements floors; Mythic Pity, Tier-4 Huyền Tinh & Thông Bảo).
- **Drop Mechanics**:
  - Explicit per-difficulty rarity % odds displayed in UI (`normal` / `hard` / `hell`).
  - **Dungeon Legendary Pity (`dungeonPity` 0..5)**: Guaranteed Legendary on 5th run without one.
  - **S / A / B Clear Grading**: S-Rank (`>=50%` time remaining) grants `×1.35` rewards + Bonus Loot Roll + extra Thông Bảo.

## 4. Story System v3.0 — "Ngũ Hành Huyết Án"
- **5-Chapter Branching Narrative** with dual-portrait Visual Novel Cutscenes (`StoryCutsceneModal.tsx`), interactive choices affecting `storyFlags`, `alignment`, `lucThanhYBond` (0..100), and unlocking 5 *Mảnh Ký Ức* (`loreShards`).
- **Gameplay Consequences**: Sparing **Lôi Chấn Thiên** in Ch. III summons him as a high-HP **Allied Captain** fighting beside the player inside **Chiến Trường Tống – Kim** with entrance banter.
- **3 Endings**: *Hiệp Chi Đại Giả* (Righteous), *Huyết Kiếm Bất Hối* (Demonic), *Tiêu Dao Họa Quyển* (Hidden True Ending: spared Lôi Chấn Thiên + trusted Lục Thanh Y + ≥4 Lore Shards).
- **3 Character Side Quests** (*Nhiệm Vụ Nhân Duyên*) + **In-Battle Boss & Ally Banter** + **Giang Hồ Ký Sự** Codex UI (`StoryJournalPanel.tsx`).
- **Save Schema v3**: Backward-compatible migration from v1/v2 saves preserving all existing progress.
