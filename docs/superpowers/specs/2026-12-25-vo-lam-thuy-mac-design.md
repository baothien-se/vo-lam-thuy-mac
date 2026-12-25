# Thiết Kế Tổng Thể: Võ Lâm Thủy Mặc — Ngũ Hành Hóa Kình

> **Thể loại**: 2D Top-Down Action RPG Kiếm Hiệp (phong cách VLTK / Kiếm Thế hiện đại hóa)  
> **Nền tảng**: Web (Desktop) & Mobile (iOS/Android Browser + PWA cài đặt offline)  
> **Mô hình**: Offline-First (100% client-side, auto-save + xuất/nhập file JSON)  
> **Ngôn ngữ**: Đa ngôn ngữ tức thì (`vi` Tiếng Việt mặc định · `en` English · `zh` 简体中文)  
> **Ngày thiết kế**: 2026-12-25 (cập nhật 2026-12-26: Đa ngôn ngữ & Âm thanh Cổ Phong cao cấp)

---

## 1. Tầm Nhìn & Bản Sắc Khác Biệt

**Võ Lâm Thủy Mặc: Ngũ Hành Hóa Kình** giữ trọn cái hồn của dòng game Võ Lâm kinh điển (Ngũ Hành, Ngũ Đại Môn Phái, Săn Boss Hoàng Kim, Chiến Trường Tống Kim, Trang Bị Kích Ẩn Ngũ Hành, Đả Thông Kinh Mạch) nhưng giải quyết 4 điểm yếu của game võ lâm cũ bằng **5 trụ cột đột phá**:

1. **Ngũ Hành Hóa Kình (Elemental Reactions)**: Chồng 2 ấn Ngũ Hành khác nhau lên kẻ địch sẽ kích nổ 1 trong **10 phản ứng võ học** trực tiếp trên chiến trường thay vì chỉ cộng/trừ % ẩn.
2. **Phá Chiêu & Khinh Công Phản Kích**: Boss và Cao Thủ có thanh **Định Lực**, cảnh báo **Vòng Đỏ** (né đúng nhịp kích hoạt chậm thời gian + phản kích) và **Vòng Vàng** (tung chiêu phá tụ lực làm vỡ Định Lực). Auto hỗ trợ cày nhẹ, nhưng điều khiển tay cho phép vượt cấp hạ Boss.
3. **Tàn Quyển Bí Kíp & Biến Chiêu**: Lắp 2 Bí Kíp Giang Hồ vào nhân vật để biến đổi cơ chế chiêu thức gốc và **bổ sung hệ Ngũ Hành thứ hai**, giúp một nhân vật tự kiến tạo chuỗi combo Ngũ Hành Hóa Kình độc bản.
4. **Giang Hồ Kỳ Ngộ & Nhân Quả Chính – Tà**: Sự kiện bất ngờ xuất hiện động trên bản đồ; lựa chọn dẫn nhân vật sang **Chính Đạo** (triệu hồi Hiệp Khách đồng hành, ưu đãi thành thị, bí kíp chính phái) hoặc **Tà Đạo** (bạo kích & hút máu cao, bí kíp ma giáo, bị Bộ Khoái Truy Nã săn thưởng).
5. **Thủy Mặc Lưu Ảnh**: Đường kiếm, chưởng lực và khinh công lưu lại vệt mực loang trên nền bản đồ sơn thủy; khoảnh khắc Phá Chiêu / Né Hoàn Mỹ / Tuyệt Học điểm xuyết ánh sắc **mực tàu – đỏ chu sa** đầy điện ảnh ở 60fps.

---

## 2. Hệ Thống Ngũ Hành & Ngũ Hành Hóa Kình

### 2.1. Quy tắc Ngũ Hành cơ bản
Năm hệ: `kim` (Kim), `moc` (Mộc), `thuy` (Thủy), `hoa` (Hỏa), `tho` (Thổ).

- **Vòng Tương Khắc (chiến đấu)**: `kim → moc → tho → thuy → hoa → kim`
  - Khắc chế mục tiêu: **+25% sát thương**, **+10% tỉ lệ bạo kích**.
  - Bị mục tiêu khắc: **-18% sát thương**.
- **Vòng Tương Sinh (kích ẩn trang bị)**: `kim → thuy → moc → hoa → tho → kim`

### 2.2. Ấn Ngũ Hành & 10 Phản Ứng Ngũ Hành Hóa Kình
Mỗi kỹ năng mang hệ Ngũ Hành sẽ gắn **Ấn Ngũ Hành** tương ứng lên mục tiêu trong `6.0s`. Khi một **Ấn Ngũ Hành khác hệ** được đánh trúng lên mục tiêu đang có sẵn Ấn, cả hai Ấn bị tiêu thụ (cooldown phản ứng trên cùng mục tiêu: `1.5s`) và kích nổ phản ứng tương ứng:

| Cặp Ngũ Hành | Tên Phản Ứng | Hiệu ứng thực chiến |
| :--- | :--- | :--- |
| `moc + hoa` | **Độc Hỏa Phần Thiên** | Nổ AoE bán kính `130px`, gây `180% ATK` + thiêu đốt `3s`. |
| `thuy + kim` | **Toái Băng Phá Giáp** | Gây `150% ATK` xuyên giáp + giảm `35% DEF` mục tiêu trong `6s`. |
| `tho + thuy` | **Thạch Băng Cấm Cố** | Hóa đá `2.2s` (`1.2s` với Boss) + `120% ATK` + `+35` sát thương Định Lực. |
| `hoa + kim` | **Xích Diệm Dung Kim** | Giảm `25% ATK` mục tiêu trong `6s` + chiêu tiếp theo của người chơi chắc chắn Bạo Kích (hiệu lực `5s`). |
| `moc + tho` | **Cổ Độc Hấp Huyết** | Gây `130% ATK`, hồi `12% Max HP` và `+15 MP` cho người chơi. |
| `kim + tho` | **Trọng Kiếm Phá Sơn** | Sóng xung kích `140% ATK` + `+45` sát thương Định Lực. |
| `kim + moc` | **Đoạn Mộc Kinh Phong** | Chảy máu `160% ATK` trong `4s` + tăng `25%` tốc đánh người chơi trong `4s`. |
| `moc + thuy` | **Hàn Độc Tẩm Cốt** | Làm chậm `45%` + độc rút `150% ATK` trong `5s`. |
| `thuy + hoa` | **Thủy Hỏa Bốc Chướng** | Nổ hơi nước AoE `165% ATK` + làm mù (chậm nhịp đánh địch `30%` trong `4s`). |
| `hoa + tho` | **Dung Nham Liệt Địa** | Tạo vùng dung nham bán kính `110px` tồn tại `3.5s`, gây `55% ATK/giây`. |

---

## 3. Ngũ Đại Môn Phái & Bộ Kỹ Năng

Mỗi nhân vật có **4 kỹ năng môn phái** (`Basic`, `Skill 1`, `Skill 2`, `Ultimate`) + **Khinh Công** (mặc định `2` tích trữ, hồi `3.5s/lần`, lướt `160px`, bất tử `0.25s`). `Skill 2` của mọi môn phái đều mang nhãn `interrupt: true` để thực hiện **Phá Chiêu** ổn định.

| Môn Phái | Hệ | Vai trò | Basic (3 nhịp) | Skill 1 (CD ngắn) | Skill 2 (Phá Chiêu / Hỗ trợ) | Tuyệt Học (Ultimate) |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Thiếu Lâm** | `kim` | Cận chiến / Chống chịu | *La Hán Trượng* (quét cận chiến) | *Hoành Tảo Thiên Quân* (quét 220°, ấn Kim) | *Kim Chung Tráo* (khiên 20% MaxHP + phản đòn + sóng phá chiêu) | *Đạt Ma Hàng Ma Trận* (giáng trượng AoE lớn + sát thương Định Lực cực cao) |
| **Đường Môn** | `moc` | Tầm xa / Ám khí Độc | *Tụ Tiễn* (bắn phi tiêu tầm xa) | *Bạo Vũ Lê Hoa* (quạt 5 phi tiêu độc, ấn Mộc) | *Thiên La Địa Võng* (bẫy lưới độc trói & phá chiêu) | *Mãn Thiên Hoa Vũ* (mưa ám khí tự tìm mục tiêu 18 phát) |
| **Nga Mi** | `thuy` | Khống chế / Hồi phục | *Phiêu Tuyết Kiếm* (sóng kiếm băng tầm trung) | *Phong Sương Toái Ảnh* (lưỡi liềm băng làm chậm, ấn Thủy) | *Từ Hàng Phổ Độ* (hồi 28% HP + vòng sóng băng phá chiêu) | *Phật Quang Phổ Chiếu* (liên hoa băng nở rộng đóng băng & hồi máu) |
| **Cái Bang** | `hoa` | Bùng nổ AoE / Sốc dmg | *Hỏa Chưởng* (liên hoàn chưởng lực) | *Phi Long Tại Thiên* (lướt phóng rồng lửa, ấn Hỏa) | *Tiêu Dao Phá Trận* (xoáy lửa diện rộng đẩy lùi & phá chiêu) | *Hàng Long Thập Bát Chưởng* (3 rồng lửa vàng-đỏ càn quét bản đồ) |
| **Võ Đang** | `tho` | Kiếm trận / Toàn diện | *Thái Cực Kiếm* (kiếm khí tầm trung) | *Vô Ngã Vô Kiếm* (kiếm rơi diện rộng, ấn Thổ) | *Bát Quái Kiếm Trận* (trận kiếm xoay choáng & phá chiêu) | *Nhân Kiếm Hợp Nhất* (ấn Thái Cực khổng lồ giáng xuống gây choáng nặng) |

---

## 4. Phá Chiêu, Khinh Công Phản Kích & Auto Thông Minh

### 4.1. Thanh Định Lực & Hai loại cảnh báo chiêu
Boss Hoàng Kim, Quái Tinh Anh và Cao Thủ Lôi Đài có thanh **Định Lực (`posture`)**.
- **Vòng Đỏ (Sát Chiêu)**: Hiển thị vòng tròn/hình quạt đỏ đang co giãn trong `0.85s–1.15s`. Nếu người chơi bấm **Khinh Công** trong khoảng `0.28s` cuối khi đang nằm trong vùng nguy hiểm → kích hoạt **Hoàn Mỹ Thiểm Tị**:
  - Làm chậm thời gian toàn cục xuống `0.25x` trong `0.35s` (thời gian thực) kèm hiệu ứng Thủy Mặc – Đỏ Chu Sa.
  - Hồi `+25 MP`, hoàn trả `1` lần Khinh Công, nhận buff **Kiếm Ý Phản Kích** (`+50%` sát thương trong `3.5s`).
- **Vòng Vàng (Hư Chiêu / Tụ Lực)**: Boss tụ lực `1.1s–1.5s`. Đánh trúng bằng chiêu có `interrupt: true` (`Skill 2`, `Ultimate`) hoặc kích nổ phản ứng Ngũ Hành → thực hiện **Phá Chiêu**:
  - Hủy lập tức chiêu Boss, gây `+50` sát thương Định Lực.
  - Khi Định Lực đầy (`posture >= maxPosture`), Boss rơi vào trạng thái **Phá Thế** trong `3.0s` (bất động, nhận `+45%` sát thương, hiện chữ thư pháp **"PHÁ!"**).

### 4.2. Chế độ Auto Thông Minh
- Bật/tắt 1 chạm (`Z` hoặc nút `Auto` trên màn hình).
- Hành vi AI hỗ trợ: tự chọn mục tiêu gần nhất (ưu tiên Tinh Anh/Boss/Quân địch Tống Kim), giữ cự ly phù hợp môn phái (cận chiến áp sát, tầm xa thả diều), ưu tiên tung `Skill 2` khi địch đang tụ lực Vòng Vàng, tự dùng bình Sinh Lực khi `< 45% HP` và Nội Lực khi `< 30% MP`.
- **Quyền ưu tiên tay**: Bất kỳ thao tác joystick/WASD/bấm chiêu nào từ người chơi sẽ lập tức ghi đè lệnh Auto trong `1.2s` mà không cần tắt Auto.

---

## 5. Tàn Quyển Bí Kíp & Biến Chiêu (8 Bí Kíp Giang Hồ)

Người chơi có **2 ô Bí Kíp** mở khóa lần lượt ở cấp 3 (Ô 1: *Tâm Pháp Biến Chiêu*) và cấp 10 (Ô 2: *Nội Công Phụ Trợ*). Mỗi Bí Kíp mang 1 hệ Ngũ Hành riêng để người chơi tự phối hợp kích nổ **Ngũ Hành Hóa Kình**:

1. **Độc Cô Cửu Kiếm** (`kim` — Rơi từ Boss Kiếm Các / Lôi Đài): `Skill 1` phóng thêm kiếm khí xuyên thấu gắn ấn `kim`, tăng `+30%` sát thương Định Lực.
2. **Hấp Tinh Đại Pháp** (`moc` — Yêu cầu Tà Đạo `<= -30` hoặc Kỳ Ngộ): `Skill 2` hút kẻ địch vào tâm, gắn ấn `moc`, hút máu `8%` sát thương gây ra.
3. **Hàn Băng Chân Khí** (`thuy` — Rơi từ Boss Trường Bạch Sơn): Đòn thứ 3 của `Basic` và `Skill 1` gắn ấn `thuy` + làm chậm `25%`.
4. **Cửu Dương Thần Công** (`hoa` — Rơi từ Boss Hoa Sơn / Tống Kim): `Skill 2` đốt cháy mặt đất gắn ấn `hoa`, tăng `+25%` sát thương bạo kích.
5. **Thái Cực Tâm Kinh** (`tho` — Yêu cầu Chính Đạo `>= +30` hoặc Kỳ Ngộ): `Khinh Công` để lại tàn ảnh Thái Cực phát nổ gắn ấn `tho` + choáng `0.8s`.
6. **Lăng Ba Vi Bộ** (`thuy` — Kỳ Ngộ / Nhiệm vụ Dã Tẩu): `+1` tích trữ Khinh Công, mở rộng cửa sổ Né Hoàn Mỹ `+0.10s`, để lại vệt sương gắn ấn `thuy`.
7. **Dịch Cân Kinh** (`kim` — Yêu cầu Chính Đạo `>= +30`): `+20% Max HP`, `+15%` kháng Ngũ Hành, tự giải khống chế mỗi `12s`.
8. **Quỳ Hoa Tâm Pháp** (`hoa` — Yêu cầu Tà Đạo `<= -30`): `+25%` tốc độ di chuyển & tốc đánh, đòn `Basic` gắn ấn `hoa`, đánh đổi `-10% Max HP`.

---

## 6. Thế Giới Giang Hồ, Kỳ Ngộ & Chế Độ Chơi

### 6.1. Bản đồ (5 khu vực)
1. **Ba Lăng Huyện (Tân Thủ Thôn — Vùng An Toàn, 1400×1000)**:
   - 5 NPC tương tác (chạm/bấm `F` khi lại gần): *Dã Tẩu* (Nhiệm vụ), *Thợ Rèn* (Cường hóa & Phân giải), *Dược Sư* (Mua bình máu/nội lực/Lệnh bài Boss), *Chưởng Môn* (Nâng võ học, xem/đổi phái), *Xa Phu* (Dịch chuyển nhanh đến bản đồ & chế độ chơi).
2. **Thanh Thành Sơn (Cấp 1–10, 1800×1200)** — Rừng trúc sương mù. Boss Hoàng Kim: **Hắc Phong Lão Quái** (`moc`).
3. **Kiếm Các Thục Đạo (Cấp 10–20, 1800×1200)** — Vách đá tùng bách. Boss Hoàng Kim: **Thiết Chưởng Cuồng Ma** (`kim`).
4. **Trường Bạch Sơn (Cấp 20–30, 1800×1200)** — Tuyết sơn băng hồ. Boss Hoàng Kim: **Hàn Băng Tiên Tử** (`thuy`).
5. **Hoa Sơn Tuyệt Đỉnh (Cấp 30+, 1800×1200)** — Đỉnh núi ráng chiều. Boss Hoàng Kim: **Độc Cô Kiếm Ma** (Giai đoạn 1: `hoa`, dưới 50% HP chuyển Giai đoạn 2: `tho`).

*Cơ chế xuất hiện Boss*: Mỗi bản đồ có thanh **Sát Khí Bản Đồ (0–100%)** tăng khi diệt quái thường (+4%) và Tinh Anh (+15%). Đạt 100% (hoặc dùng **Lệnh Bài Boss**), **Boss Đại Hoàng Kim** xuất hiện kèm thông báo giang hồ & hiệu ứng trống trận.

### 6.2. Chiến Trường Tống – Kim & Hoa Sơn Luận Kiếm
- **Chiến Trường Tống – Kim (`tong_kim`, 2000×1100, 180 giây)**:
  - Hai phe Tống (xanh lam) và Kim (đỏ vàng) liên tục xuất binh AI (Binh Sĩ, Hiệu Úy) và Tướng Địch ở 2 đầu doanh trại. Người chơi tham chiến phe Tống.
  - Ghi điểm Công Trạng khi hạ địch (+25), Hiệu Úy (+120), Đại Tướng Kim (+600) và giữ cờ trung tâm (+15/2s).
  - Kết trận phong quân hàm (*Binh Sĩ / Hiệu Úy / Thống Lĩnh / Phó Tướng / Đại Tướng*) và trao Bạc, Huyền Tinh, Chân Khí, trang bị Tím/Hoàng Kim.
- **Hoa Sơn Luận Kiếm (`loi_dai`, 1200×900, 1v1 AI)**:
  - 5 bậc khiêu chiến Cao Thủ AI đại diện 5 môn phái (tăng dần cấp độ & trí thông minh: biết né chiêu, giữ tầm, dùng combo Ngũ Hành) + bậc 6 *Võ Lâm Minh Chủ* lặp vô hạn tăng cấp.

### 6.3. Giang Hồ Kỳ Ngộ & Chính – Tà Nhân Quả
- Thanh **Chính – Tà (`alignment`)** chạy từ `-100` đến `+100` (khởi đầu `0`):
  - **Chính Đạo (`>= +30`)**: Giảm `15%` giá mua dược phẩm/lệnh bài; mở nút **Triệu Hồi Hiệp Khách Đồng Hành** (AI đồng minh hỗ trợ chiến đấu `35s`, hồi `60s`); mở khóa bí kíp Chính Đạo.
  - **Tà Đạo (`<= -30`)**: `+15%` Tỉ lệ Bạo Kích, `+6%` Hút Sinh Lực; mở khóa bí kíp Tà Đạo; mỗi `90s` trên bản đồ luyện công có xác suất xuất hiện **Bộ Khoái Truy Nã** (mini-boss rơi nhiều Huyền Tinh & trang bị hiếm).
- **6 Sự kiện Kỳ Ngộ** xuất hiện ngẫu nhiên dưới dạng cuộn giấy phát sáng trên bản đồ luyện công (tối đa 1 sự kiện cùng lúc, không ép dừng combat cho tới khi người chơi chủ động chạm vào): *Lão Ăn Mày Truyền Công*, *Tiêu Cục Gặp Nạn*, *Thương Nhân Chợ Đen*, *Hiệp Khách Trúng Ma Độc*, *Bia Đá Võ Học Cổ*, *Cao Thủ Khiêu Chiến*.

---

## 7. Hệ Thống Tăng Trưởng & Trang Bị Kích Ẩn Ngũ Hành

### 7.1. Trang bị & Kích Ẩn Ngũ Hành
- **6 ô trang bị** tạo thành vòng tròn kích ẩn rõ ràng:
  - `vu_khi` (Vũ Khí) ← kích ẩn bởi `y_phuc` (Y Phục)
  - `y_phuc` (Y Phục) ← kích ẩn bởi `mu` (Mũ)
  - `mu` (Mũ) ← kích ẩn bởi `ho_uyen` (Hộ Uyển)
  - `ho_uyen` (Hộ Uyển) ← kích ẩn bởi `hai` (Hài)
  - `hai` (Hài) ← kích ẩn bởi `ngoc_boi` (Ngọc Bội)
  - `ngoc_boi` (Ngọc Bội) ← kích ẩn bởi `vu_khi` (Vũ Khí)
- **Điều kiện kích hoạt**: Dòng chỉ số Ẩn của món ở ô `A` sẽ tự động kích hoạt khi `element(ô kích hoạt của A)` **Tương Sinh** `element(A)` theo vòng `kim → thuy → moc → hoa → tho → kim`.
- **5 phẩm chất**: `common` (Trắng), `fine` (Lục), `rare` (Lam), `epic` (Tím), `legendary` (Hoàng Kim — luôn có 2 dòng Hiện + 1 dòng Ẩn mạnh).
- **Cường hóa (`+0` đến `+12`)**: Dùng Bạc + Huyền Tinh. Tỉ lệ 100% từ `+1` đến `+5`; từ `+6` đến `+12` có tỉ lệ giảm dần kèm cơ chế **tích lũy chúc phúc (pity 100% sau số lần trượt nhất định)**, **không bao giờ vỡ/mất đồ**. Vũ khí `+7 / +10 / +12` phát hào quang Ngũ Hành quanh nhân vật.
- **Phân giải nhanh**: Một nút lọc & phân giải toàn bộ đồ Trắng/Lục/Lam thừa trong hành trang thành Bạc + Huyền Tinh.

### 7.2. Tiềm Năng, Cảnh Giới, Kinh Mạch & Dã Tẩu
- **Cấp độ & Tiềm Năng**: Mỗi cấp tăng chỉ số gốc + `+5` điểm Tiềm Năng (`sucManh` Công, `thanPhap` Bạo/Né, `sinhKhi` Máu/Thủ, `noiCong` Nội Lực/Sát thương chiêu) — có nút **"Cộng Gợi Ý"** theo môn phái.
- **5 Cảnh Giới**: *Nhập Môn* (Lv 1), *Sơ Khuy* (Lv 10), *Lô Hỏa Thuần Thanh* (Lv 20), *Đăng Phong Tạo Cực* (Lv 30), *Võ Lâm Chí Tôn* (Lv 40).
- **Đả Thông Kinh Mạch (8 Huyệt Đạo)**: Dùng Chân Khí khai mở từng tầng (`Lv 0..5`) cho 8 huyệt: *Bách Hội* (+Công), *Đản Trung* (+Max HP), *Khí Hải* (+Max MP & hồi MP), *Mệnh Môn* (+Kháng Ngũ Hành), *Lao Cung* (+Bạo kích), *Dũng Tuyền* (+Tốc chạy & giảm CD Khinh Công), *Hợp Cốc* (+Giảm CD kỹ năng), *Túc Tam Lý* (+Hút sinh lực).
- **Nhiệm vụ Dã Tẩu**: Chuỗi nhiệm vụ chính tuyến (12 mốc từ Tân Thủ → Kích ẩn trang bị → Phá Chiêu → Đả thông Kinh Mạch → Hạ 4 Boss Hoàng Kim → Tham gia Tống Kim → Đoạt ngôi Minh Chủ) kèm nhiệm vụ tuần hoàn vô hạn sau khi hoàn thành.

---

## 8. Kiến Trúc Kỹ Thuật, Điều Khiển Đa Nền Tảng & Kiểm Thử

### 8.1. Cấu trúc thư mục (`src/`)
```text
src/
├── i18n/                 # Hệ thống Đa ngôn ngữ (vi, en, zh), dictionary typed, helper t(key, params) & tự nhận ngôn ngữ trình duyệt
├── data/                 # Dữ liệu tĩnh (dùng i18n key thay vì hardcode text): sects, skills, reactions, manuals, maps, enemies, items, meridians, quests, encounters
├── game/
│   ├── types.ts          # Toàn bộ interface/type dùng chung cho sim, render, UI và save
│   ├── sim/              # Pure TypeScript simulation (KHÔNG import DOM/Canvas/React)
│   │   ├── elements.ts   # Bảng Tương Sinh, Tương Khắc, 10 phản ứng Ngũ Hành Hóa Kình
│   │   ├── stats.ts      # Tính tổng chỉ số nhân vật + trang bị + kích ẩn + kinh mạch + bí kíp + chính tà
│   │   ├── combat.ts     # Sát thương, bạo kích, Định Lực, Phá Chiêu, Hoàn Mỹ Thiểm Tị, hiệu ứng trạng thái
│   │   ├── skills.ts     # Thực thi 20 chiêu thức + biến đổi từ 8 Bí Kíp
│   │   ├── ai.ts         # AI quái thường, Tinh Anh, Boss 2 pha, Tống Kim, Lôi Đài, Đồng Hành, Auto người chơi
│   │   ├── loot.ts       # Sinh trang bị ngẫu nhiên, cường hóa (pity), phân giải, nhặt đồ
│   │   ├── quests.ts     # Tiến độ Dã Tẩu & xử lý lựa chọn Giang Hồ Kỳ Ngộ
│   │   └── engine.ts     # Fixed-timestep WorldSimulation (step(dt, input)) điều phối toàn bộ thế giới
│   ├── render/           # HTML5 Canvas 2D Ink-Wash Renderer
│   │   ├── inkPalette.ts # Bảng màu giấy tuyên, mực tàu, ngũ hành, 5 biome sơn thủy
│   │   ├── decals.ts     # Object pool vệt mực loang (Thủy Mặc Lưu Ảnh) & cánh hoa/lá trúc/tuyết
│   │   ├── particles.ts  # Object pool hạt chưởng lực, kiếm khí, số sát thương, chữ thư pháp (theo ngôn ngữ đang chọn)
│   │   ├── sprites.ts    # Vẽ nhân vật kiếm hiệp (áo bào, nón/tóc, vũ khí, hào quang +7/+10/+12), quái, Boss, NPC
│   │   └── renderer.ts   # Render pipeline 60fps: nền sơn thủy -> decal -> bóng -> thực thể Y-sorted -> telegraph -> hạt -> hiệu ứng mực-son
│   ├── input/            # Hợp nhất bàn phím/chuột (PC) & cảm ứng đa điểm (Mobile pointerId) thành InputState
│   └── persistence/      # Serialize, validate, migrate (schemaVersion), LocalStorage auto-save & Export/Import JSON
├── audio/                # Wuxia Adaptive Audio Engine (Web Audio API cao cấp)
│   ├── instruments.ts    # Tổng hợp nhạc cụ cổ phong chân thực: Cổ Tranh (Karplus-Strong), Sáo Trúc/Tiêu (breathy flute), Trống Chiến, Chuông/Cồng Đồng
│   ├── musicEngine.ts    # Nhạc nền Ngũ Cung thích ứng 3 trạng thái (Thanh Bình / Hành Tẩu / Boss-Tống Kim) + crossfade & reverb phòng gỗ
│   ├── sfxEngine.ts      # SFX đa tầng theo 5 hệ Ngũ Hành, tiếng kiếm va chạm, Phá Chiêu, Slow-mo Hoàn Mỹ Thiểm Tị, rơi đồ Hoàng Kim, lướt bút mực UI
│   └── audioManager.ts   # Master/BGM/SFX Mixer, Compressor chống vỡ tiếng, Auto-Ducking, mở khóa iOS/Android và lưu cấu hình âm lượng
├── store/                # Zustand store đồng bộ snapshot HUD (15Hz) + ngôn ngữ + âm thanh + mở/đóng panel UI
├── ui/
│   ├── hud/              # Thanh HP/MP/EXP/Định Lực Boss, Minimap, Quest Tracker, Thông báo Kỳ Ngộ, Nút Mute & Chuyển Ngôn Ngữ nhanh
│   ├── controls/         # VirtualJoystick (đa điểm nửa trái) & SkillWheel (cụm chiêu cánh quạt + radial CD nửa phải)
│   ├── panels/           # Hành Trang (sơ đồ kích ẩn), Nhân Vật & Kinh Mạch, Võ Học & Bí Kíp, Bản Đồ, Thợ Rèn, Dược Sư, Dã Tẩu, Cài Đặt (Ngôn ngữ / Âm lượng / Save)
│   └── screens/          # Màn hình Khởi đầu / Chọn Môn Phái (có chọn ngôn ngữ ngay đầu), Kết quả Tống Kim / Lôi Đài
└── App.tsx               # Khung responsive 100dvh, PWA install prompt, vòng lặp requestAnimationFrame
```

### 8.2. Hệ thống Đa ngôn ngữ (i18n — `vi` / `en` / `zh`)
- **3 ngôn ngữ đầy đủ ngay từ đầu**: **Tiếng Việt (`vi` — mặc định)**, **English (`en` — bản dịch kiếm hiệp chuẩn thuật ngữ Wuxia)** và **简体中文 (`zh` — nguyên bản cổ phong kiếm hiệp)**.
- **Kiến trúc chuẩn hóa**:
  - Toàn bộ văn bản (UI, tên 5 môn phái, 20 kỹ năng, 10 phản ứng Ngũ Hành Hóa Kình, 8 Bí Kíp, 5 bản đồ, quái/Boss, trang bị, 8 huyệt đạo Kinh Mạch, 12+ nhiệm vụ Dã Tẩu, 6 Kỳ Ngộ, thông báo chiến trường và cả **chữ thư pháp vẽ trên Canvas** như *"PHÁ!" / "BREAK!" / "破!"*, *"HOÀN MỸ!" / "PERFECT!" / "绝闪!"*) đều quản lý qua từ điển có kiểm tra kiểu TypeScript (`src/i18n/locales/{vi,en,zh}.ts`).
  - Hỗ trợ biến nội suy `t('quest.kill', { count, target })` và tự động chọn font phù hợp (serif cổ phong hỗ trợ đầy đủ dấu tiếng Việt & chữ Hán).
  - **Chuyển ngôn ngữ tức thì** ở Màn hình Khởi đầu và trong Bảng Cài Đặt mà không cần tải lại trang hay mất tiến độ trận đấu; lưu lựa chọn vào `localStorage`.

### 8.3. Hệ thống Âm thanh Cổ Phong Đỉnh Cao (`src/audio/`)
Để âm thanh đạt chất lượng **cực hay, giàu cảm xúc kiếm hiệp** mà vẫn tải tức thì trên Web & Mobile (không nặng hàng chục MB file MP3), ta xây dựng **Wuxia Adaptive Audio Engine** bằng Web Audio API chuyên sâu với **Master DynamicsCompressor + Convolution Reverb** (tạo độ vang sơn thủy chân thực):
- **Nhạc cụ cổ phong tổng hợp vật lý (`instruments.ts`)**:
  - **Cổ Tranh (Guzheng)**: Thuật toán dây gảy *Karplus-Strong* kết hợp bộ lọc cộng hưởng thùng gỗ và rung dây (vibrato) tạo tiếng gảy trong trẻo, ngân vang tự nhiên.
  - **Sáo Trúc / Tiêu (Xiao / Dizi)**: Sóng hài ấm trộn luồng hơi lọc bandpass + luyến láy (portamento/vibrato) giàu chất thiền kiếm hiệp.
  - **Trống Chiến & Cồng Chiêng (War Drums & Bronze Gong)**: Màng trống trầm uy lực (pitch envelope + sub-bass) kết hợp cồng đồng hòa âm phi tuyến (inharmonic partials) vang rền khi Boss xuất hiện hoặc vào Tống Kim.
- **Nhạc nền Ngũ Cung Thích Ứng (`musicEngine.ts`)**:
  - Tự động chuyển mượt (crossfade) giữa **3 chủ đề âm nhạc Ngũ Cung (Pentatonic)** tùy tình huống thực tế:
    1. *Thanh Bình (Ba Lăng Huyện)*: Tiết tấu khoan thai (76 BPM), Cổ Tranh rải âm + Sáo Trúc ngân nhẹ.
    2. *Hành Tẩu Giang Hồ (Bản đồ Luyện Công)*: Tiết tấu phiêu lãng (104 BPM), Cổ Tranh dẫn giai điệu + bộ gõ gỗ nhẹ.
    3. *Huyết Chiến (Boss Hoàng Kim / Tống Kim / Hoa Sơn Luận Kiếm)*: Tiết tấu dồn dập (134 BPM), Trống Chiến dồn liên hồi + Cổ Tranh vê dây (tremolo) + tiếng cồng báo hiệu pha chiến đấu.
- **Hiệu ứng Chiến đấu & Tương tác Đa tầng (`sfxEngine.ts`)**:
  - **Âm sắc riêng cho 5 hệ Ngũ Hành**: *Kim* (tiếng kiếm ngân kim loại sắc lạnh), *Mộc* (tiếng ám khí xé gió + xì độc), *Thủy* (tiếng chuông băng vỡ + dòng nước), *Hỏa* (tiếng long ngâm + lửa bùng nổ), *Thổ* (tiếng địa chấn trầm + đá nứt).
  - **Khoảnh khắc điện ảnh**:
    - *Hoàn Mỹ Thiểm Tị*: Hiệu ứng hạ tần số (low-pass time-warp sweep) kèm tiếng gió xé và chuông ngân sắc bén.
    - *Phá Chiêu / Phá Thế*: Tiếng binh khí va chạm nảy lửa + cồng đồng trầm + tiếng vỡ Định Lực cực đã tai.
    - *Ngũ Hành Hóa Kình*: Tiếng hòa âm hai hệ bùng nổ đồng thời (ví dụ: tiếng lửa gầm + độc nổ).
    - *Rơi đồ Hoàng Kim / Lên cấp / Đột phá Kinh Mạch*: Chuỗi chuông ngũ cung ngân sáng tạo cảm giác thỏa mãn.
    - *UI Thủy Mặc*: Tiếng quét bút lông lên giấy tuyên & tiếng lật trang bí kíp tinh tế khi mở bảng/bấm nút.
- **Điều khiển & Tối ưu**: 3 thanh trượt **Âm lượng Tổng / Nhạc Nền / Hiệu Ứng** riêng biệt + nút tắt/mở nhanh trên HUD; cơ chế **Auto-Ducking** (tự dịu nhẹ nhạc nền khi nổ Phá Chiêu/Boss/Rơi đồ Hoàng Kim); mở khóa `AudioContext` mượt mà ở cú chạm đầu tiên trên iOS Safari/Android Chrome.

### 8.4. Luồng dữ liệu & Hiệu năng 60fps trên Mobile
- `requestAnimationFrame` chạy `WorldSimulation.step(fixedDt, inputState)` với `fixedDt = 1/60` (kẹp `frameDt <= 0.05s` chống nhảy khung hình), sau đó gọi `InkRenderer.render(sim.state)`.
- **Ngăn React re-render thừa**: Canvas chạy trực tiếp ngoài React; chỉ đẩy bản chụp HUD (`HudSnapshot`) vào Zustand mỗi `~66ms` (15Hz) hoặc ngay khi có sự kiện UI (nhặt đồ, lên cấp, mở Kỳ Ngộ, xong nhiệm vụ).
- **Object Pooling**: Toàn bộ hạt chiêu thức, số sát thương nổi và vệt mực loang dùng mảng tái sử dụng cố định để tránh giật GC trên iOS Safari / Android Chrome.

### 8.5. Trải nghiệm Web + Mobile & PWA
- **Desktop**: `WASD`/Mũi tên hoặc giữ chuột di chuyển; `J`/`Space` đánh thường, `1`/`K`, `2`/`L`, `3`/`U` chiêu thức, `Shift`/`E` Khinh Công, `Q`/`R` uống bình, `Z` Auto, `F` tương tác NPC/Kỳ Ngộ, `B/C/V/M` mở nhanh Hành Trang/Kinh Mạch/Bí Kíp/Bản Đồ.
- **Mobile**: Vùng nửa trái màn hình là Joystick ảo xuất hiện tại vị trí chạm (theo dõi theo `pointerId`), nửa phải là cụm nút kỹ năng hình cánh quạt cỡ lớn thân thiện ngón cái + nút Khinh Công, Auto, Bình máu và nút Tương tác ngữ cảnh. CSS khóa `touch-action: none`, `overscroll-behavior: none`, hỗ trợ `env(safe-area-inset-*)` cho cả màn hình ngang và dọc.
- **PWA**: Cấu hình `vite-plugin-pwa` với manifest tiếng Việt, icon thủy mặc, cache offline toàn bộ tài nguyên tĩnh.

### 8.6. Xử lý lỗi & Phòng vệ
- **Mở khóa âm thanh Mobile**: Khởi tạo/resume `AudioContext` ở tương tác chạm/click đầu tiên; luôn có nút tắt/mở âm thanh.
- **Tạm dừng an toàn**: Khi `document.hidden === true` (chuyển app/tắt màn hình điện thoại) hoặc đang mở bảng Hành Trang/Kỳ Ngộ, tự động tạm dừng combat trên bản đồ đơn để nhân vật không chết oan.
- **An toàn dữ liệu Save**: Mọi file save nạp từ `localStorage` hoặc Import JSON đều đi qua trình kiểm định schema (`validateAndMigrateSave`). Nếu hỏng, giữ bản sao lưu lỗi sang key phụ và khởi tạo sạch kèm thông báo rõ ràng.

### 8.7. Chiến lược Kiểm thử
- **Unit Test (Vitest)** cho `src/game/sim/`, `src/game/persistence/` và `src/i18n/`:
  - Đủ 5 cặp Tương Khắc, 5 cặp Tương Sinh, và toàn bộ 10 phản ứng **Ngũ Hành Hóa Kình**.
  - Kích ẩn trang bị trên cả 6 ô + cường hóa pity + phân giải.
  - Phá Chiêu (hủy tụ lực, phá Định Lực, tăng sát thương Phá Thế) & Hoàn Mỹ Thiểm Tị (slow-mo, hoàn Khinh Công, buff phản kích).
  - Biến chiêu từ Bí Kíp, cộng điểm Tiềm Năng/Kinh Mạch, tiến độ Dã Tẩu, nhánh Chính–Tà.
  - Chấm điểm & quân hàm Chiến Trường Tống Kim, tiến trình Lôi Đài, và validate/migrate file Save.
  - **Kiểm tra độ phủ Đa ngôn ngữ**: Đảm bảo 100% key dịch tồn tại đầy đủ và khớp tham số trên cả 3 bộ từ điển `vi`, `en`, `zh` (không sót key, không chuỗi rỗng).
- **Kiểm chứng thực tế**: `npm test`, `npm run build`, và kiểm tra vận hành trực tiếp trên trình duyệt ở cả khung hình Desktop (`1280×800`) lẫn Mobile (`390×844` dọc & `844×390` ngang), test chuyển đổi ngôn ngữ trực tiếp và xác minh hoạt động của Audio Engine.
