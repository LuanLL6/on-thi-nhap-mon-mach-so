# Tổng hợp & Phân tích Đề thi Cuối kỳ — PH002 Nhập môn Mạch số

> **Nguồn đối chiếu:** 8 video giải đề thi cuối kỳ trên playlist YouTube [PH002 - Nhập môn Mạch số (Duong Computing)](https://www.youtube.com/playlist?list=PL2E7RWyDOMoj2vkRs4QnpKGLtdZLVe3JN) kết hợp đối chiếu với [DeCuong_OnThi_CuoiKy_MachSo.pdf](../DeCuong_OnThi_CuoiKy_MachSo.pdf) có sẵn trong repo.
>
> **Lưu ý độ chính xác:**
> - **4 đề thi (56 câu trắc nghiệm)** đã được **trích khung hình video 720p và đối chiếu từng ký hiệu, cổng logic, bảng chân trị và giải lại bằng toán học**: HK1 2025–2026 (`Đề số 101`), HK1 2022–2023 (`typ1`), HK2 2021–2022 (`typ1`), và đề 2019–2020 (`2019-2020_final_sem1.pdf`, video ghi tiêu đề cuối kỳ 2).
> - **Video #12 (`z7yeAqYrdto`) và #13 (`1KbsdroEyak`)** đều giải cùng một đề **HK1 2022–2023** (`PH002_2022_2023_sem1_finalterm_typ1.pdf`).
> - **3 đề cũ hơn** (HK2 2018–2019, HK3 2018–2019, HK3 2017–2018) được tổng hợp cấu trúc & dạng câu từ phụ đề tiếng Việt + bảng đáp án CK 3 trong đề cương sẵn có (các câu phụ thuộc hình vẽ chưa trích được khung hình sẽ được ghi rõ, không suy đoán).

---

## 1. Bảng tổng hợp 8 video đề thi cuối kỳ trên playlist

| # | Đề thi | Thời lượng | Cấu trúc | Link YouTube | Mức độ xác minh |
| - | --- | --- | --- | --- | --- |
| 1 | **Cuối HK1 2025–2026** (Đề 101, 90 phút) | 37:43 | 14 trắc nghiệm (7đ) + 2 tự luận (3đ) | [ReIoUcc17II](https://www.youtube.com/watch?v=ReIoUcc17II) | Frame 720p + giải lại |
| 2 | **Cuối HK1 2022–2023** (typ1, 90 phút) — bản 2 | 35:52 | 14 trắc nghiệm (7đ) + 2 tự luận (3đ) | [1KbsdroEyak](https://www.youtube.com/watch?v=1KbsdroEyak) | Frame 720p + giải lại |
| 3 | **Cuối HK1 2022–2023** (typ1, 90 phút) — bản 1 | 38:54 | Trùng đề với bản 2 (`1KbsdroEyak`) | [z7yeAqYrdto](https://www.youtube.com/watch?v=z7yeAqYrdto) | Đối chiếu transcript |
| 4 | **Cuối HK2 2021–2022** (typ1, 75 phút) | 1:11:59 | 14 trắc nghiệm (7đ) + 2 tự luận (3đ) | [ZAKxMqOcG5g](https://www.youtube.com/watch?v=ZAKxMqOcG5g) | Frame 720p + giải lại |
| 5 | **Cuối kỳ 2019–2020** (`final_sem1.pdf`*) | 35:48 | 14 trắc nghiệm (7đ) + 2 tự luận (3đ) | [DXB3QAuG_Uc](https://www.youtube.com/watch?v=DXB3QAuG_Uc) | Frame 720p + giải lại |
| 6 | **Cuối HK2 2018–2019** (CK 3, 75 phút) | 1:16:14 | 14 trắc nghiệm (7đ) + 2 tự luận (3đ) | [Iav2E8wOwxE](https://www.youtube.com/watch?v=Iav2E8wOwxE) | Transcript + đối chiếu CK 3 |
| 7 | **Cuối HK3 2018–2019** (75 phút) | 33:48 | 14 trắc nghiệm + tự luận thiết kế bộ đếm | [Kd8OwfLHpPc](https://www.youtube.com/watch?v=Kd8OwfLHpPc) | Transcript |
| 8 | **Cuối HK3 2017–2018** (75 phút) | 47:08 | 16–18 trắc nghiệm (7đ) + tự luận (3đ) | [76qO6QDRnQk](https://www.youtube.com/watch?v=76qO6QDRnQk) | Transcript |

*\*Lưu ý: Video `DXB3QAuG_Uc` đặt tiêu đề là "cuối kỳ 2 - năm học 2019-2020", nhưng tên file PDF mở trong video là `2019-2020_final_sem1.pdf`.*

---

## 2. Xu hướng ra đề & phân bố chuyên đề hay gặp

Qua 7 đề thi khác nhau (đặc biệt 4 đề gần nhất từ 2019–2026), cấu trúc đề cuối kỳ PH002 rất ổn định:

- **Thời gian:** 75–90 phút, không sử dụng tài liệu, làm trực tiếp trên đề.
- **Phần Trắc nghiệm (7 điểm):** Gồm **14 câu × 0,5 điểm**, tập trung dày đặc vào **Chương 5 & Chương 6** (trên 90% số câu!):
  - **Bộ đếm bất đồng bộ (Ripple counter):** Tìm MOD từ mạch xóa `CLR`/`NAND`/`AND`, tính tần số ngõ ra `f_out = f_in / MOD`, tính trạng thái sau `K` xung clock, tính `f_max = 1 / (N × t_pd)` hoặc số FF tối đa, xác định điều kiện `T_clk ≥ N × t_pd`.
  - **Bộ đếm đồng bộ:** Xác định chu trình đếm từ sơ đồ FF, số FF tối thiểu `⌈log₂(số trạng thái)⌉`, phân biệt đồng bộ vs bất đồng bộ (nối chung CLK hay không).
  - **Latch & Flip-Flop:** Bảng chân trị `PR`/`CLR` bất đồng bộ mức cao/thấp, bảng kích thích `JK/T/D/SR`, chuyển đổi `JK → T`, đọc giản đồ xung (Timing diagram) có chân `EN`.
  - **Mạch cộng & số học:** Số lượng FA cho bộ cộng `n`-bit Carry Ripple, biểu thức `S` của HA/FA, độ trễ `n × t_FA`, mạch cộng/trừ bù 2 (cờ `Add/Sub` + cổng XOR + `c₀ = 1`).
  - **Decoder, Encoder, MUX, Comparator:** Đọc biểu thức Boolean từ MUX 2:1 / 4:1 / 8:1, ghép 2 Decoder 2→4 thành 3→8 (bẫy cực tính `EN`!), hiện thực hàm từ Decoder + cổng `AND`/`NAND`/`OR`, số MUX 2:1 tối thiểu (Shannon, không dùng NOT), mạch so sánh không dấu 4-bit.
  - **Lý thuyết nền tảng:** Phân biệt mạch tổ hợp vs mạch tuần tự, Latch (theo mức) vs Flip-Flop (theo cạnh), kiểm tra bit parity chẵn/lẻ (đề HK2 2018–2019).
- **Phần Tự luận (3 điểm):** Hầu hết gồm đúng **2 bài cố định**:
  1. **Bài 1 (1 điểm — Chương 5):** Thiết kế mạch giải mã (Decoder 3→8 chỉ dùng NAND 2 ngõ / ghép từ 2→4) hoặc hiện thực hàm `F = Σm(...)` / `ΠM(...)` bằng Decoder + cổng NAND/OR/MUX.
  2. **Bài 2 (2 điểm — Chương 6):** Thiết kế **bộ đếm đồng bộ** theo chuỗi đếm tùy ý (ví dụ: MOD-13, `0→1→2→5→4→6→0`, `1→7→2→6→3→5→4→1`), quy định rõ loại FF (`T`, `JK`, `D`, hoặc **trộn JK + D** như HK1 2025–2026!), xử lý trạng thái thừa về trạng thái cho trước, kèm mạch phụ (phát hiện số bit 1 chẵn, hoặc mạch so sánh báo `OVER`/`WARN`).

---

## 3. Chi tiết câu hỏi trắc nghiệm 4 đề đã xác minh khung hình

### 3.1. Đề cuối HK1 năm học 2025–2026 (Đề số 101) — [Xem video](https://www.youtube.com/watch?v=ReIoUcc17II)

| Câu | Nội dung tóm tắt | Đáp án | Giải thích nhanh | Mốc video |
| - | --- | :---: | --- | :---: |
| 1 | Bộ đếm lên bất đồng bộ 4-bit MOD-16 đang ở `DCBA = 0101` (5). Sau 27 xung clock, `DCBA` là? | **B (`0000`)** | `(5 + 27) mod 16 = 32 mod 16 = 0` → `0000`. | [00:33](https://www.youtube.com/watch?v=ReIoUcc17II&t=33s) |
| 2 | Mạch cộng 4-bit Carry Ripple sử dụng mấy Full Adder? | **B (`4`)** | Mỗi cặp bit cần 1 FA → 4 bit cần 4 FA. | [02:21](https://www.youtube.com/watch?v=ReIoUcc17II&t=141s) |
| 3 | FF-JK cạnh xuống: khi `Q(t)=1` và `Q(t+1)=0`, cặp `J, K` là? | **D (`J=X, K=1`)** | Có thể Reset (`0,1`) hoặc Toggle (`1,1`) → `J=X, K=1`. | [02:29](https://www.youtube.com/watch?v=ReIoUcc17II&t=149s) |
| 4 | Biểu thức tổng `S` của Half Adder? | **A (`S = X ⊕ Y`)** | `S = X⊕Y`, `C = X·Y`. | [04:53](https://www.youtube.com/watch?v=ReIoUcc17II&t=293s) |
| 5 | Bộ đếm lên bất đồng bộ 4 FF-JK (`J=K=1`), `NAND(D,C,B)` nối `CLR'` mức thấp, `f_in = 32 kHz`. Tính `f_D`? | **D (`2,286 kHz`)** | Trạng thái xóa đầu tiên là `1110` (14) → MOD-14. `32 / 14 ≈ 2,286 kHz`. *(Lưu ý: hình đề in thiếu nhãn `VCC` ở đường nối J, K).* | [05:24](https://www.youtube.com/watch?v=ReIoUcc17II&t=324s) |
| 6 | Mạch cộng/trừ `n`-bit có cổng XOR ở `Y_i` và `c₀ = Add/Sub`. Khi `Add/Sub = 1`, mạch thực hiện phép gì? | **B (`Trừ`)** | `Y_i ⊕ 1 = Y_i'`, cộng thêm `c₀ = 1` → `X + Y' + 1 = X − Y`. | [09:01](https://www.youtube.com/watch?v=ReIoUcc17II&t=541s) |
| 7 | Chức năng chính của Multiplexer? | **D** | Chọn một trong nhiều ngõ vào dữ liệu đưa ra ngõ ra duy nhất. | [10:32](https://www.youtube.com/watch?v=ReIoUcc17II&t=632s) |
| 8 | Đặc điểm của mạch tổ hợp? | **A** | Ngõ ra chỉ phụ thuộc vào tổ hợp ngõ vào hiện tại. | [11:02](https://www.youtube.com/watch?v=ReIoUcc17II&t=662s) |
| 9 | Bộ đếm đồng bộ 3 FF-JK cạnh xuống (`JA=KA=1`, `JB=KB=A`, `JC=KC=A·B`, `C` là MSB). Chuỗi đếm? | **D (`0,1,2,3,4,5,6,7`)** | Mạch đếm lên nhị phân đồng bộ 3-bit chuẩn (MOD-8). | [11:34](https://www.youtube.com/watch?v=ReIoUcc17II&t=694s) |
| 10 | Bộ đếm MOD-6 cần tối thiểu bao nhiêu flip-flop? | **C (`3`)** | `⌈log₂(6)⌉ = 3` (vì `2² = 4 < 6 ≤ 8 = 2³`). | [14:09](https://www.youtube.com/watch?v=ReIoUcc17II&t=849s) |
| 11 | Ngõ ra bộ so sánh 2 số không dấu 4-bit với `A = 1100` (12), `B = 1001` (9)? | **B** | `(A>B)=1, (A<B)=0, (A=B)=0`. | [14:22](https://www.youtube.com/watch?v=ReIoUcc17II&t=862s) |
| 12 | Ripple Counter 3 FF-JK, `t_pd = 50 ns`, `T = 100 ns`. Bộ đếm hoạt động đúng không? | **C (`Sai`)** | Cần `T ≥ N × t_pd = 3 × 50 = 150 ns`. Vì `100 < 150` → hoạt động sai. | [14:45](https://www.youtube.com/watch?v=ReIoUcc17II&t=885s) |
| 13 | Để chuyển FF-JK thành FF-T, phương trình ngõ vào J, K? | **A (`J = T, K = T`)** | `Q+ = JQ' + K'Q = TQ' + T'Q = T ⊕ Q`. | [16:17](https://www.youtube.com/watch?v=ReIoUcc17II&t=977s) |
| 14 | MUX 2:1 chọn bởi `x`, ngõ `0` nhận `NOR(y', z)`, ngõ `1` nhận `y'`. Hàm `f(x,y,z)`? | **D (`x'(y'+z)' + xy'`)** | Xác minh trực tiếp từ khung hình: cổng trước ngõ `0` là **NOR** (có vòng tròn đảo!). | [16:33](https://www.youtube.com/watch?v=ReIoUcc17II&t=993s) |

**Tự luận HK1 2025–2026:**
- **Bài 1 (1đ):** Thiết kế mạch thực hiện `f(a,b,c) = Σm(0,2,6)` chỉ dùng Decoder 3→8 và cổng NAND ([17:39](https://www.youtube.com/watch?v=ReIoUcc17II&t=1059s)).
- **Bài 2 (2đ):** Thiết kế bộ đếm đồng bộ cạnh xuống thực hiện `0→1→2→5→4→6→0` (3, 7 về 0), dùng `FF-JK(C)` (MSB) + `FF-D(B)` + `FF-D(A)` (LSB), kèm ngõ ra `F = 1` khi tổng số bit 1 là chẵn ([19:48](https://www.youtube.com/watch?v=ReIoUcc17II&t=1188s)).

---

### 3.2. Đề cuối HK1 năm học 2022–2023 (typ1) — [Bản 2](https://www.youtube.com/watch?v=1KbsdroEyak) / [Bản 1](https://www.youtube.com/watch?v=z7yeAqYrdto)

| Câu | Nội dung tóm tắt | Đáp án | Giải thích nhanh | Mốc video (`1KbsdroEyak`) |
| - | --- | :---: | --- | :---: |
| 1 | Mạch gồm `JK(Q1)` và `SR(Q0)` cạnh xuống (`K=Q1'`, `J=Q1'⊕Q0`, `S=Q1`, `R=Q1'·Q0`). Từ `Q1Q0 = 10` sang? | **D (`11`)** | `J=0, K=0` giữ `Q1+=1`; `S=1, R=0` đặt `Q0+=1`. | [00:36](https://www.youtube.com/watch?v=1KbsdroEyak&t=36s) |
| 2 | MUX 2:1 chọn `A`, ngõ `0` nhận `B`, ngõ `1` nhận `1`. Biểu thức `Y`? | **D (`Y = A + B`)** | `Y = A'B + A·1 = A + B`. | [02:28](https://www.youtube.com/watch?v=1KbsdroEyak&t=148s) |
| 3 | Phát biểu ĐÚNG về mạch tổ hợp? | **A** | Ngõ ra thay đổi ngay lập tức khi ngõ vào thay đổi. | [03:14](https://www.youtube.com/watch?v=1KbsdroEyak&t=194s) |
| 4 | Tổng số ngõ vào của mạch cộng HA 1-bit? | **B (`2`)** | Chỉ có 2 ngõ vào `X, Y` (không có `C_in`). | [03:29](https://www.youtube.com/watch?v=1KbsdroEyak&t=209s) |
| 5 | Khối `I1, I0, EN` và 4 ngõ ra `O0..O3` là mạch gì? | **B (`Decoder`)** | 2 ngõ vào mã nhị phân, 4 ngõ ra giải mã 1-trong-4. | [03:47](https://www.youtube.com/watch?v=1KbsdroEyak&t=227s) |
| 6 | Bộ đếm bất đồng bộ 3 FF-JK cạnh xuống (`Q→CLK`), `AND(Q2,Q0)` vào `CLR` mức cao. Loại mạch? | **D (`Đếm lên MOD-5`)** | `0→1→2→3→4→(5 xóa về 0)` → đếm lên MOD-5. | [04:03](https://www.youtube.com/watch?v=1KbsdroEyak&t=243s) |
| 7 | Chu trình đếm của bộ đếm đồng bộ 3 FF (`T, D, T`, `Q2` MSB) | **C (`7→6→5`)** | Xác minh theo vòng chuyển trạng thái của mạch trong đề. | [06:58](https://www.youtube.com/watch?v=1KbsdroEyak&t=418s) |
| 8 | Bộ đếm bất đồng bộ 5-bit, mỗi FF trễ `5 ns`. `f_max` là? | **B (`40 MHz`)** | `T_min = 5 × 5 = 25 ns` → `f_max = 1/(25×10⁻⁹) = 40 MHz`. | [13:00](https://www.youtube.com/watch?v=1KbsdroEyak&t=780s) |
| 9 | Giản đồ xung FF-T cạnh lên có `EN` mức cao (`A=T, B=EN, C=Q`). Giá trị sau xung 6 và 7? | **B (`0, 1`)** | Sau xung 6: `Q=0` (T=0 giữ); sau xung 7: `EN=1, T=1` lật lên `1`. | [14:16](https://www.youtube.com/watch?v=1KbsdroEyak&t=856s) |
| 10 | Số trạng thái đếm của bộ đếm 9-bit đủ (`MOD = 2^N`)? | **D (`512`)** | `2⁹ = 512`. *(Đề gốc in thiếu mũ: `MOD=2N`).* | [15:35](https://www.youtube.com/watch?v=1KbsdroEyak&t=935s) |
| 11 | Phát biểu đúng về Latch và Flip-Flop? | **A** | Chốt hoạt động theo mức, Flip-Flop hoạt động theo cạnh. *(Chính xác hơn: mức cao hoặc mức thấp đều có.)* | [16:39](https://www.youtube.com/watch?v=1KbsdroEyak&t=999s) |
| 12 | Ngõ ra tổng `w` (`S`) của bộ cộng FA với `x, y, z`? | **B (`w = x ⊕ y ⊕ z`)** | Tổng FA bằng XOR 3 ngõ vào. | [17:21](https://www.youtube.com/watch?v=1KbsdroEyak&t=1041s) |
| 13 | Decoder 2→4 mức cao (`EN'=0`), `Y0'` và `Y2'` qua cổng AND → `F`? | **B (`F = M0 · M2`)** | `F = m0' · m2' = M0 · M2` (tích 2 maxterm). | [19:08](https://www.youtube.com/watch?v=1KbsdroEyak&t=1148s) |
| 14 | Phát biểu ĐÚNG về mạch tuần tự? | **B** | Ngõ ra thay đổi phụ thuộc vào ngõ vào và trạng thái trước đó. | [22:25](https://www.youtube.com/watch?v=1KbsdroEyak&t=1345s) |

**Tự luận HK1 2022–2023:**
- **Bài 15 (1đ):** Thiết kế hàm `F(A,B,C)` (dạng `ΠM` có don't care `0, 6`) chỉ dùng MUX 2:1 (sau rút gọn còn `A ⊕ B`, dùng 2 MUX 2:1) ([23:17](https://www.youtube.com/watch?v=1KbsdroEyak&t=1397s)).
- **Bài 16 (2đ):** Thiết kế bộ đếm đồng bộ `1→7→2→6→3→5→4→1` (0 về 1) cạnh xuống dùng `FF-T(Q2)`, `FF-JK(Q1)`, `FF-T(Q0)` ([26:29](https://www.youtube.com/watch?v=1KbsdroEyak&t=1589s)).

---

### 3.3. Đề cuối HK2 năm học 2021–2022 (typ1) — [Xem video](https://www.youtube.com/watch?v=ZAKxMqOcG5g)

| Câu | Nội dung tóm tắt | Đáp án | Giải thích nhanh | Mốc video |
| - | --- | :---: | --- | :---: |
| 1 | MUX 4:1 chọn `(A,B)`: `I00=1, I01=1, I10=A, I11=A'`. Khi nào `F = 0`? | **D (`A=1, B=1`)** | Khi `A=1, B=1`, chọn `I11 = A' = 0`. | [00:27](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=27s) |
| 2 | MUX 4:1 chọn `(A,B)`: `I00=1, I01=0, I10=0, I11=1`. Biểu thức `F(A,B)`? | **B (`(A⊕B)'`)** | `A'B' + AB = A ⊙ B = (A ⊕ B)'`. | [01:18](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=78s) |
| 3 | Ký hiệu FF-SR có tam giác kèm vòng tròn tại chân `CLK`? | **C** | Flip-Flop SR tích cực cạnh xuống. | [02:14](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=134s) |
| 4 | FF-JK cạnh xuống (`J=A, K=B`), `Y=1` muốn chuyển sang `Y+=0`? | **B (`A=X, B=1`)** | Bảng kích thích `1→0` của JK là `J=X, K=1`. | [02:33](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=153s) |
| 5 | Decoder 2→4 mức cao (`EN=C=1`), `Y0', Y1', Y2'` qua cổng AND → `F(A,B)`? | **C (`(A+B')(A'+B)(A+B)`)** | De Morgan từng ngõ: `(A'B')'·(A'B)'·(AB')' = (A+B)(A+B')(A'+B)`. | [03:22](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=202s) |
| 6 | Mạch gồm 3 FF-T nối chung cùng 1 đường `clock` là mạch gì? | **D (`Mạch đếm đồng bộ`)** | Tất cả FF nhận chung xung `CLK` → đồng bộ. | [06:26](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=386s) |
| 7 | Chu trình đếm mạch 3 FF-T (`Q0` đề ghi MSB) | **Lưu ý đề lỗi** | Mạch thực tế đếm `5→6→7→4→5` nếu `Q0` là LSB; video chỉ rõ đề ghi nhầm MSB/LSB. | [06:59](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=419s) |
| 8 | Bộ cộng Carry Ripple 5 FA, mỗi FA trễ `3 ns`. Tổng độ trễ? | **B (`15 ns`)** | `5 × 3 = 15 ns`. | [19:21](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1161s) |
| 9 | Giản đồ xung FF-JK cạnh lên (`A=J, B=K, C=Q`). Giá trị sau xung 5 và 6? | **B (`0, 1`)** | Cạnh 5 (`1,1`) lật về `0`; cạnh 6 (`1,0`) set lên `1`. | [19:40](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1180s) |
| 10 | Số MUX 2:1 tối thiểu (không cổng khác, không NOT) cho `F = xy + z`? | **C (`2`)** | MUX1 chọn `x` tạo `xy`; MUX2 chọn `z` chọn giữa `xy` và `1`. | [20:54](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1254s) |
| 11 | Số FF-D tối thiểu cho bộ đếm đồng bộ chu trình `1→5→7→6→4→3`? | **B (`3`)** | Có 6 trạng thái → `⌈log₂(6)⌉ = 3` FF. | [22:54](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1374s) |
| 12 | Chọn hình ghép 2 Decoder 2→4 thành 3→8 đúng (`C` điều khiển `EN`)? | **C (`Hình 3`)** | Hình 3 có `EN'` (mức thấp) ở IC trên và `EN` (mức cao) ở IC dưới cùng nối `C`. | [23:08](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1388s) |
| 13 | Bộ đếm bất đồng bộ 4 FF-T (`Q'→CLK`, đếm xuống), `AND(Y2, Y3')` vào `CLR` mức cao, `f_in = 10 kHz`. `f_Y4`? | **B (`2 kHz`)** | Chu trình `0→15→14→13→12→(11 xóa về 0)` → MOD-5 → `10/5 = 2 kHz`. | [25:42](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1542s) |
| 14 | Độ trễ lan truyền của bộ đếm bất đồng bộ ảnh hưởng trực tiếp đến? | **A (`Tần số của bộ đếm`)** | Giới hạn `f_max = 1 / (N × t_pd)`. | [29:44](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1784s) |

**Tự luận HK2 2021–2022:**
- **Bài 15 (1đ):** Phân tích hoạt động mạch tuần tự 2 FF-T nối sau Decoder 2→4 ([31:02](https://www.youtube.com/watch?v=ZAKxMqOcG5g&t=1862s)).

---

### 3.4. Đề cuối kỳ 2019–2020 (`2019-2020_final_sem1.pdf`) — [Xem video](https://www.youtube.com/watch?v=DXB3QAuG_Uc)

| Câu | Nội dung tóm tắt | Đáp án | Giải thích nhanh | Mốc video |
| - | --- | :---: | --- | :---: |
| 1 | Trong Ripple Counter, khi thêm FF thì tần số lớn nhất của bộ đếm sẽ? | **C (`Giảm`)** | `f_max = 1/(N·t_pd)`, tăng `N` làm `f_max` giảm. | [00:22](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=22s) |
| 2 | Ripple Counter JK có `t_pd = 12 ns`. Hệ số MOD lớn nhất hoạt động được ở `10 MHz`? | **B (`256`)** | `T = 100 ns`; `N_max = ⌊100/12⌋ = 8` → `2⁸ = 256`. | [02:02](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=122s) |
| 3 | Phát biểu ĐÚNG về Ripple Counter? | **B** | Chỉ có FF có trọng số thấp nhất (LSB) nối trực tiếp xung `CLK`. | [02:56](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=176s) |
| 4 | Giản đồ xung MOD-16 (bắt đầu từ 0). Giá trị `DCBA` ngay sau cạnh xuống thứ 2019? | **D (`0011`)** | `2019 mod 16 = 3` → `0011`. | [03:30](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=210s) |
| 5 | Ripple Counter 3 FF, thêm 3 FF nữa thì MOD lớn nhất là? | **D (`64`)** | Tổng 6 FF → `2⁶ = 64`. | [04:38](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=278s) |
| 6 | Bảng sự thật có `CLK = ↑`, `CLR = 0 → Q = 0`, `PR = 0 → Q = 1` là FF nào? | **B** | FF-D kích cạnh lên, xóa (`CLR`) bất đồng bộ mức thấp. | [04:58](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=298s) |
| 7 | Phát biểu ĐÚNG về bộ giải mã nhị phân (Decoder)? | **A** | Tại một thời điểm, chỉ có một ngõ ra được tích cực. | [06:24](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=384s) |
| 8 | Bộ đếm đồng bộ 3 FF-JK cạnh xuống (`JA=KA=1, JB=KB=A, JC=KC=AB`). Chuỗi đếm? | **C (`0..7`)** | Đếm lên MOD-8 (trùng mạch câu 9 đề 2025–2026). | [07:17](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=437s) |
| 9 | Cây 3 MUX 2:1 (chọn `S1, S0`), cần `Z=0` khi `S1S0 = 10`. Tổ hợp `I3I2I1I0`? | **A (`1010`)** | `S1S0 = 10` chọn `I2`, chỉ có `1010` có `I2 = 0`. | [11:24](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=684s) |
| 10 | Bảng sự thật có `S, R, C` (`C=0` giữ trạng thái, `C=1` thì `Q` theo `S, R`)? | **D (`Chốt SR`)** | Hoạt động theo mức `C=1` (không có mũi tên cạnh `↑/↓`). | [11:59](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=719s) |
| 11 | FF-T cạnh lên có `EN` mức cao (`Q` ban đầu 0). Sau xung 2 và 3? | **A (`0, 0`)** | Xung 1: `EN=0` giữ 0; xung 2 & 3: `EN=1` nhưng `T=0` nên vẫn giữ 0. | [12:40](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=760s) |
| 12 | Ứng dụng giải mã địa chỉ cho các chip nhớ dùng bộ nào? | **C (`n sang 2^n`)** | Binary Decoder `n → 2^n`. | [14:03](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=843s) |
| 13 | Biểu thức tổng `S` của FA (`x, y, c_i`)? | **B (`x ⊕ y ⊕ c_i`)** | Hàm lẻ (XOR 3 biến). | [14:14](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=854s) |
| 14 | Bộ cộng Carry Ripple 5 FA, mỗi FA trễ `5 ns`. Độ trễ `C_out` cuối? | **C (`25 ns`)** | `5 × 5 = 25 ns`. | [15:31](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=931s) |

**Tự luận 2019–2020:**
- **Bài 15 (1đ):** (a) Ghép 2 Decoder 2→4 mức thấp thành Decoder 3→8 mức thấp; (b) Hiện thực `F = M0 · M1` bằng Decoder 3→8 và MUX 2:1 ([15:45](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=945s)).
- **Bài 16 (2đ):** Thiết kế bộ đếm lên đồng bộ **MOD-13** (`0→12→0`, trạng thái thừa 13, 14, 15 về 12) dùng FF-T cạnh xuống + ghép bộ so sánh 4-bit báo `OVER` khi giá trị đếm `> 8` ([24:09](https://www.youtube.com/watch?v=DXB3QAuG_Uc&t=1449s)).

---

## 4. Tóm tắt 3 đề cũ hơn (từ transcript + đối chiếu đề cương)

### 4.1. HK2 2018–2019 (CK 3) — [Xem video](https://www.youtube.com/watch?v=Iav2E8wOwxE)
Đáp án tham chiếu trong `DeCuong_OnThi_CuoiKy_MachSo.pdf` (trang 12): `1C, 2B, 3B, 4A, 5C, 6B, 7B, 8B, 9D, 10B, 11A, 12B, 13D, 14B`.
- **Các câu dạng hay có thể ôn ngay bằng chữ:**
  - Câu 1: Phát biểu sai về mạch tổ hợp/tuần tự → **C** ("Mạch tuần tự luôn đổi ngõ ra ngay lập tức khi ngõ vào đổi" — sai với mạch đồng bộ).
  - Câu 3: Carry Ripple 2-bit: `11 + 01` → `(C2, C1, C0) = (1, 1, 0)` → **B**.
  - Câu 6: `F = xy + xz + yz` chỉ dùng MUX 2:1 (không NOT) → **3 MUX** → **B** *(lưu ý bảng CK 3 giải ra 3 MUX)*.
  - Câu 7: Bộ đếm đồng bộ `1 → 3 → 5 → 7 → 1` cần tối thiểu bao nhiêu FF-SR? **2 FF** (4 trạng thái, `log₂(4)=2` — lưu ý phân biệt với đề hỏi "giá trị đếm trực tiếp từ ngõ ra FF" thì cần 3 FF!).
  - Câu 9: Truyền chuỗi `"NMMS"` (mã ASCII theo đề) chèn **parity lẻ** sau mỗi ký tự → **D**.
  - Câu 10: Chọn FF-D reset bất đồng bộ mức thấp → chân `CLR'` nối trực tiếp mức thấp (không qua ngõ D).
  - Câu 13: Tìm tổ hợp phát hiện lỗi kẹt-ở-1 (stuck-at-1) tại một cổng AND2 trong mạch SOP `K = xy + y'z` (phải ép cổng AND1 = 0 và AND2 đúng ra = 0).
  - Câu 14: So sánh 2 số không dấu `1100` (12) và `1001` (9) → `A>B = 1, A<B = 0, A=B = 0` → **B**.
- **Tự luận CK 3:** Thiết kế Decoder 3→8 chỉ dùng NAND 2 ngõ + hiện thực `F = ΠM(0,3,5,6)` bằng Decoder đó.

### 4.2. HK3 2018–2019 — [Xem video](https://www.youtube.com/watch?v=Kd8OwfLHpPc)
Chủ yếu gồm 14 câu trắc nghiệm lý thuyết & đọc mạch: phân loại mạch tuần tự (đồng bộ vs bất đồng bộ), cổng đa năng (NAND/NOR), số FF cho MOD-16 (4 FF), nhận diện D-Latch vs D-FF qua giản đồ xung, mã BCD 1 chữ số (4 bit), bộ trừ bán phần/toàn phần (`d, b_out`), phát hiện biểu thức sai về T-Latch/D-Latch, định nghĩa MOD-7 (7 trạng thái), phân tích mạch đồng bộ 2 FF-D và hàm XOR.

### 4.3. HK3 2017–2018 — [Xem video](https://www.youtube.com/watch?v=76qO6QDRnQk)
Đề học kỳ hè có 16–18 câu trắc nghiệm + tự luận thiết kế bộ đếm đồng bộ `1→2→3→4→5→6→1` (0, 7 về 1) dùng 3 FF-D: phân loại mạch số (tổ hợp vs tuần tự), cổng logic đa năng, số biến điều khiển cho MUX 8:1 (3 biến), giản đồ xung FF-T vs FF-D, phân biệt HA vs FA (số ngõ vào, có thể dùng HA ở LSB), Encoder thập phân→BCD (4 ngõ ra, 10 ngõ vào), sự khác nhau cơ bản giữa Encoder & Decoder, chức năng MUX, định nghĩa MOD-13 (13 trạng thái, không nhất thiết đếm tới 13), và đọc bảng chân trị mạch trừ / XOR.

---

## 5. Checklist ôn nhanh trước giờ thi (90 phút)

1. **Thuộc lòng 4 bảng kích thích** (`D`, `T`, `JK`, `SR`) — dùng cho cả trắc nghiệm lẫn Bài 2 tự luận (2 điểm).
2. **Làm nhuyễn 5 bước bộ đếm đồng bộ:** Xác định số FF → Lưu đồ (đủ cả trạng thái thừa!) → Bảng chuyển trạng thái & kích thích → Bìa K → Vẽ mạch (chung `CLK`). Luôn thử lại **1 trạng thái cuối chu trình** và **1 trạng thái thừa**.
3. **Đếm nhanh MOD của Ripple Counter:** Xem `Q` hay `Q'` nối `CLK` + cạnh lên hay xuống để biết đếm lên/xuống; xem `CLR`/`PRE` mức cao hay thấp để biết ngưỡng bị xóa ngay lập tức.
4. **Cẩn thận bẫy cực tính IC:** `74x138`, `74x139` có ngõ ra tích cực **mức thấp** (`Y_i'`); `74LS85` so sánh từ MSB xuống LSB và phải nối `A=B_in = 1` khi dùng đơn lẻ 4-bit.
5. **Đổi qua lại `Σm` ↔ `ΠM` và De Morgan:** Đừng quên phủ định 2 lần khi vẽ NAND 2 ngõ hoặc hiện thực bằng Decoder mức thấp.
