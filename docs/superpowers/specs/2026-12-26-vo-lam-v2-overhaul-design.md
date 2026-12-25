# Thiết Kế Nâng Cấp v2.0 — Võ Lâm Thủy Mặc: Kiếm Hiệp Cổ Phong Chi Tiết

> **Phiên bản**: 2.0 (Major Visual, Audio, Story & Endgame Overhaul)  
> **Phong cách mỹ thuật**: Kiếm Hiệp Cổ Phong Chi Tiết (VLTK Mobile / Kiếm Thế / Nghịch Thủy Hàn)  
> **Ngày cập nhật**: 2026-12-26

## 1. Lột xác 100% Đồ họa bằng Tranh & Sprite Vẽ Riêng (`public/assets/`)
- **Bản đồ sơn thủy vẽ công phu** (`maps/`): 5 nền bản đồ chi tiết (`ba_lang`, `thanh_thanh`, `kiem_cac`, `truong_bach`, `hoa_son`), chiến trường `tong_kim`, lôi đài `loi_dai` và sảnh Phó Bản (`dungeon`), kết hợp hiệu ứng sương mù, hoa rơi, ánh sáng động và bóng đổ mềm.
- **Nhân vật 5 Môn Phái** (`heroes/`): 5 chân dung kiếm hiệp độ nét cao + 5 sprite nhân vật cắt nền trong suốt chạy thật trên Canvas (có animation nhún bước, xoay hướng, hào quang Thần Binh +7/+10/+13/+15, và hiệu ứng **cưỡi Thú Cưỡi** trực tiếp trên bản đồ).
- **Boss Hoàng Kim, Quái vật & NPC** (`enemies/`, `npcs/`): Sprite thật cắt nền cho 4 Boss Đại Hoàng Kim (*Hắc Phong Lão Quái, Thiết Chưởng Cuồng Ma, Hàn Băng Tiên Tử, Độc Cô Kiếm Ma*), Boss Phó Bản, quái tinh anh/thường và NPC cốt truyện (*Dã Tẩu, Thợ Rèn, Dược Sư, Chưởng Môn, Xa Phu*).
- **Bộ ảnh Vũ Khí & Thú Cưỡi** (`weapons/`, `mounts/`): Hình ảnh vẽ sắc nét riêng cho từng dòng Vũ Khí (Kim Long Trượng, Bạo Vũ Ám Khí, Băng Phách Kiếm, Đả Cẩu Bổng, Thái Cực Thần Kiếm, Đồ Long Bảo Đao) và 5 Thú Cưỡi (*Bạch Long Câu, Xích Thố Truy Phong, Ô Vân Đạp Tuyết, Băng Tinh Kỳ Lân, Hỏa Phụng Thần Thú*).

## 2. Âm thanh Hòa Tấu Cổ Phong Thật (`public/audio/`)
- Thay thế nhạc synth bằng **3 bản thu âm hòa tấu cổ phong Trung Hoa (MP3 bản quyền mở CC-BY/CC0)** chất lượng studio:
  - `peaceful.mp3`: Ba Lăng Huyện / Màn hình chính (Cổ Tranh & Sáo Trúc du dương).
  - `wandering.mp3`: Bản đồ Giang Hồ luyện công (Nhị Hồ & Cổ Tranh phiêu lãng).
  - `battle.mp3`: Boss Đại Hoàng Kim / Phó Bản / Tống Kim / Hoa Sơn Luận Kiếm (Trống Chiến & dàn nhạc hào hùng).
- Hỗ trợ crossfade mượt giữa các bản nhạc, tự unlock trên mobile, **tải file MP3 cá nhân** từ máy người chơi làm nhạc nền tùy chọn trong Cài Đặt, và bộ SFX chiến đấu sắc nét (tiếng kiếm thép va chạm, chưởng lực, cồng Boss, chuông Hoàng Kim).

## 3. Cốt truyện 5 Chương có hồn + Tự Động Tìm Đường (Auto-Pathing)
- **5 Hồi Truyện Giang Hồ** (15 chương hồi chính tuyến + nhiệm vụ Dã Tẩu vô hạn):
  - *Chương I — Họa Khởi Ba Lăng*: Cuộc phục kích của Hắc Phong Giáo và tấm Bản Đồ Bảo Tàng Ngũ Hành thất lạc.
  - *Chương II — Huyết Án Thanh Thành*: Truy lùng Hắc Phong Lão Quái, lần theo manh mối Thiết Chưởng Bang.
  - *Chương III — Kiếm Các Tranh Phong*: Đột phá Kiếm Các Thục Đạo, đánh bại Thiết Chưởng Cuồng Ma, tiến vào Bạch Hổ Đường.
  - *Chương IV — Trường Bạch Tuyết Kiếp*: Phá băng trận Trường Bạch Sơn, giải oan Hàn Băng Tiên Tử, thử thách Tiêu Dao Cốc & Tàng Kiếm Sơn Trang.
  - *Chương V — Hoa Sơn Tuyệt Đỉnh*: Quyết chiến Độc Cô Kiếm Ma hai giai đoạn, xưng bá Hoa Sơn Luận Kiếm & Chiến Trường Tống Kim.
- **Hội thoại cắt cảnh minh họa**: Hiện chân dung lớn của NPC/Boss, lời thoại ngắn gọn có hồn, lựa chọn tương tác.
- **Tự Động Tìm Đường (Auto-Pathing)**: Bấm nút **"Đi Làm Nhiệm Vụ"** trên Quest Tracker → tự lên Thú Cưỡi, tự dịch chuyển sang bản đồ mục tiêu, vẽ **đường dẫn sáng vàng kim** trên mặt đất và dẫn nhân vật tới đúng NPC / bãi quái / cửa Phó Bản / Boss kèm bước hướng dẫn cụ thể.

## 4. Độ khó Thử Thách (Cấp 1–60) & 3 Phó Bản Kinh Điển
- Cân bằng lại đường cong EXP, máu/công/thủ của quái và Boss từ cấp 1 đến cấp 60 để người chơi cần thực sự rèn vũ khí, ghép Huyền Tinh, khảm Bảo Thạch, kích ẩn Ngũ Hành, né Vòng Đỏ và Phá Chiêu Vòng Vàng.
- **3 Phó Bản nhiều tầng** (có 3 độ khó **Thường / Khó / Địa Ngục** — thưởng Huyền Tinh cấp cao, Bảo Thạch, Mã Thảo, Phôi Thần Binh Hoàng Kim):
  1. **Bạch Hổ Đường** (3 tầng liên tiếp, vượt sóng hộ vệ & Hộ Pháp, Boss cuối *Bạch Hổ Đường Chủ*).
  2. **Tiêu Dao Cốc** (Thử thách sinh tồn 3 đợt liên hoàn có giới hạn thời gian + Boss *Tiêu Dao Ma Tôn*).
  3. **Tàng Kiếm Sơn Trang** (Phó bản săn Phôi Thần Binh & Bảo Thạch cấp cao, Boss *Tàng Kiếm Trang Chủ*).

## 5. Hệ thống Vũ Khí & Rèn Đúc Thần Binh Chuyên Sâu
- **Cường hóa `+1..+15`** bằng hệ thống **Huyền Tinh Cấp 1 → Cấp 5** (có Lò Ghép 3 viên cấp thấp → 1 viên cấp cao hơn).
- **Khảm 3 Lỗ Bảo Thạch** trên trang bị (Hồng Bảo Thạch `+ATK`, Bích Ngọc `+Max HP`, Lam Tinh `+Crit & Kháng`), hỗ trợ ghép Ngọc cấp 1→5 và tháo lắp tự do.
- **Tẩy Luyện / Đúc Lại (Reforge)**: Dùng Đá Tẩy Luyện / Bạc để quay lại hệ Ngũ Hành (kích ẩn hoàn hảo) hoặc nâng cấp chỉ số ẩn & dòng chính của Vũ Khí/Trang bị.

## 6. Hệ thống Thú Cưỡi (5 Chiến Mã & Linh Thú)
- 5 Thú Cưỡi có hình ảnh riêng và **cưỡi thật trên bản đồ** (nút `T` / Lên Ngựa): *Bạch Long Câu* (+25% tốc), *Xích Thố Truy Phong* (+40% tốc, +ATK), *Ô Vân Đạp Tuyết* (+50% tốc, +DEF/HP), *Băng Tinh Kỳ Lân* (+62% tốc, +Crit), *Hỏa Phụng Thần Thú* (+75% tốc, toàn thuộc tính).
- Bồi dưỡng & đột phá bậc Thú Cưỡi (Bậc 1 → Bậc 10) bằng **Mã Thảo** rơi từ Phó Bản / Chợ / Boss.

## 7. Chợ Giao Dịch Giang Hồ (Marketplace & Đấu Giá)
- Gian hàng biến động định kỳ (có nút Làm Mới Chợ) bán trang bị Tím/Hoàng Kim đủ hệ Ngũ Hành, Bảo Thạch, Huyền Tinh cấp cao, Mã Thảo, Đá Tẩy Luyện, Lệnh Bài Phó Bản (có nhãn **Giá Hời**).
- **Treo Bán (Ký Gửi)**: Đăng bán trang bị & vật phẩm thừa của bạn lên Chợ với giá cao hơn phân giải; các thương nhân giang hồ sẽ tự động khớp lệnh mua lại sau một khoảng thời gian và gửi Bạc + Kim Nguyên Bảo về túi!
