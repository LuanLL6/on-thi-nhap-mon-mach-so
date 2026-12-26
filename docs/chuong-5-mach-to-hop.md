# Chương 5: Mạch tổ hợp (Combinational Circuits) — PH002

> **Nguồn tổng hợp:**
> - 3 bộ slide UIT-CE cục bộ: `[8] Chương 5_Mach to hop-Nhan.pdf` (32 tr), `[9] Chương 5_Mach to hop (Tiep theo 1)-Nhan.pdf` (28 tr), `[10] Chương 5_Mach to hop (Tiep theo 2)-Nhan.pdf` (49 tr).
> - 5 video bài giảng YouTube: [Phân cấp thiết kế (`xwWH5_93pJM`)](https://www.youtube.com/watch?v=xwWH5_93pJM), [Full Adder (`tImaBKlsSh4`)](https://www.youtube.com/watch?v=tImaBKlsSh4), [Decoder (`3A9yA8XxaMQ`)](https://www.youtube.com/watch?v=3A9yA8XxaMQ), [Encoder (`A__98ZlA5WI`)](https://www.youtube.com/watch?v=A__98ZlA5WI), [Minh họa MUX (`MWlUhZBDM_Q`)](https://www.youtube.com/watch?v=MWlUhZBDM_Q).

---

## 1. Phân biệt Mạch tổ hợp và Mạch tuần tự (`[8]` tr.4)

| Tiêu chí | Mạch tổ hợp (Combinational) | Mạch tuần tự (Sequential) |
| --- | --- | --- |
| Phụ thuộc ngõ ra | Chỉ phụ thuộc vào **ngõ vào hiện tại** | Phụ thuộc vào **ngõ vào hiện tại VÀ trạng thái trước đó** |
| Tính chất nhớ | **Không** có phần tử nhớ | **Có** phần tử nhớ (Latch, Flip-Flop, thanh ghi) |
| Thời điểm đổi ngõ ra | Thay đổi ngay lập tức khi ngõ vào đổi (bỏ qua trễ cổng) | Mạch đồng bộ chỉ đổi tại cạnh tích cực của `CLK` |
| Ví dụ | HA, FA, Decoder, Encoder, MUX, DEMUX, Comparator, Parity | Flip-Flop, bộ đếm (Counter), thanh ghi (Register) |

---

## 2. Mạch tính toán số học (`[8]` tr.5–30, video [FA](https://www.youtube.com/watch?v=tImaBKlsSh4))

### 2.1. Half Adder (HA — Cộng bán phần)
- **Ngõ vào:** 2 bit (`x, y`) — **không** có `C_in`.
- **Ngõ ra:** 2 bit (`S`: tổng, `C`: số nhớ).
- **Biểu thức:**
  - `S = x ⊕ y`
  - `C = x · y`
- Dùng được ở **vị trí LSB** (bit trọng số thấp nhất) khi cộng nhiều bit vì bit LSB không có số nhớ từ tầng trước.

### 2.2. Full Adder (FA — Cộng toàn phần)
- **Ngõ vào:** 3 bit (`x_i, y_i, c_i`).
- **Ngõ ra:** 2 bit (`S_i, c_{i+1}`).
- **Biểu thức:**
  - `S_i = x_i ⊕ y_i ⊕ c_i` *(bằng 1 khi số bit 1 ở ngõ vào là số **lẻ**: minterm 1, 2, 4, 7)*
  - `c_{i+1} = x_i y_i + x_i c_i + y_i c_i = x_i y_i + c_i (x_i + y_i) = x_i y_i + c_i (x_i ⊕ y_i)`
- **Ghép FA từ HA (`[8]` tr.10):** Cần **2 mạch HA + 1 cổng OR**.
  - `HA1(x, y)` → `S1 = x⊕y`, `C1 = xy`
  - `HA2(S1, c_in)` → `S = x⊕y⊕c_in`, `C2 = c_in(x⊕y)`
  - `c_out = C1 + C2`

### 2.3. Mạch cộng Carry Ripple (CR — Lan truyền số nhớ)
- Ghép nối tiếp `n` khối FA: `c_out` của tầng `i` nối vào `c_in` của tầng `i+1`.
- **Ưu điểm:** Thiết kế đơn giản, ít cổng logic.
- **Nhược điểm:** Chậm khi `n` lớn vì số nhớ phải lan truyền nối tiếp từ LSB đến MSB (*critical path*).
- **Độ trễ (`[8]` tr.14–15):**
  - Tính theo số FA: mỗi FA trễ `Δt` → `C_n` có sau **`n · Δt`**.
  - Tính theo độ trễ cổng (theo slide UIT-CE): `C_1` trễ 3 cổng, `C_2` trễ 5 cổng → tổng quát **`2n + 1` cổng** cho mạch cộng CR `n`-bit.

### 2.4. Mạch cộng nhìn trước số nhớ (CLA — Carry Look-Ahead)
- Định nghĩa 2 hàm tại mỗi bit `i`:
  - **Generate (sinh nhớ):** `g_i = x_i · y_i` *(bằng 1 → chắc chắn sinh carry-out dù `c_i` bằng 0 hay 1)*
  - **Propagate (truyền nhớ):** `p_i = x_i + y_i` *(theo slide `[8]` tr.18; nếu dùng `x_i ⊕ y_i` cũng đúng trong công thức `c_{i+1} = g_i + p_i c_i`)*
- **Biểu thức carry triển khai trực tiếp:**
  - `c_1 = g_0 + p_0 c_0`
  - `c_2 = g_1 + p_1 g_0 + p_1 p_0 c_0`
  - `c_n = g_{n-1} + p_{n-1}g_{n-2} + ... + p_{n-1}...p_1 g_0 + p_{n-1}...p_0 c_0`
- **Độ trễ (theo slide `[8]` tr.22):**
  - `g_i, p_i`: 1 cổng
  - `C_i`: 2 cổng thêm (tức **3 cổng** từ ngõ vào tới mọi `C_n`)
  - Tổng `S_i`: thêm 1 cổng → **Tổng độ trễ CLA `n`-bit = 4 cổng** *(không phụ thuộc `n` trên lý thuyết!)*
- **Giới hạn thực tế (`[8]` tr.23–24):** Khi `n` lớn, số ngõ vào của cổng AND/OR tăng rất nhanh (**Fan-in** lớn → điện dung ngõ vào lớn → mạch vật lý chậm lại và phức tạp).

### 2.5. Mạch trừ, Mạch cộng/trừ bù 2 & Cờ tràn (Overflow) (`[8]` tr.25–30)
- **Phép trừ bằng cộng bù 2:** `D = X − Y = X + Y' + 1`.
- **Mạch cộng/trừ `n`-bit dùng tín hiệu điều khiển `Add/Sub`:**
  - Đưa từng bit `y_i` qua cổng **`XOR`** với `Add/Sub`, đồng thời nối `c_0 = Add/Sub`.
  - `Add/Sub = 0`: `y_i ⊕ 0 = y_i`, `c_0 = 0` → `X + Y`.
  - `Add/Sub = 1`: `y_i ⊕ 1 = y_i'`, `c_0 = 1` → `X + Y' + 1 = X − Y`.
- **Phạm vi số bù 2 `n`-bit:** Từ `−2^{n-1}` đến `2^{n-1} − 1` (ví dụ 4-bit: `−8` đến `+7`).
- **Phát hiện tràn số (Overflow):**
  - `Overflow = c_{n-1} ⊕ c_n` (dùng 1 cổng XOR ở bit dấu và bit carry ra cuối).
  - *Quy tắc nhanh:* Cộng **2 số trái dấu không bao giờ tràn**; cộng 2 số cùng dấu mà ra kết quả khác dấu là tràn (`V = 1` → kết quả sai).

---

## 3. Bộ giải mã (Decoder) & Bộ mã hóa (Encoder) (`[9]` tr.3–19)

| Đặc điểm | Decoder (Giải mã) | Encoder (Mã hóa) |
| --- | --- | --- |
| Số ngõ vào / ra | `n` ngõ vào → `2^n` ngõ ra (`n < m`) | `2^n` ngõ vào → `n` ngõ ra (`n_in > m_out`) |
| Dạng mã vào → ra | Mã nhị phân → 1-trong-`2^n` (one-hot) | 1-trong-`2^n` → Mã nhị phân |
| Số ngõ ra tích cực | Tại 1 thời điểm chỉ **1 ngõ ra** tích cực (khi `EN` bật) | Tạo mã nhị phân của ngõ vào đang tích cực |
| Ứng dụng điển hình | Giải mã địa chỉ chip nhớ, LED 7 đoạn, tạo hàm Boolean | Mã hóa phím bấm, xử lý ngắt ưu tiên (Priority Encoder) |

### 3.1. Các IC Decoder chuẩn UIT-CE
- **74x139 (Dual 2-to-4 Decoder, tích cực mức thấp):**
  - Gồm 2 bộ 2→4 độc lập. Ngõ cho phép `1G` tích cực mức thấp (`1G = 0` mới chạy).
  - Ngõ ra tích cực mức thấp: `1Y_i = 0` khi được chọn, các ngõ còn lại bằng `1`.
  - Ví dụ: `1Y_0 = 1G + 1B + 1A = (1G' · 1B' · 1A')'`.
- **74x138 (3-to-8 Decoder, tích cực mức thấp):**
  - Ngõ cho phép: **`G1 = 1`, `G2A_L = 0`, `G2B_L = 0`** thì chip mới hoạt động; sai bất kỳ điều kiện nào → tất cả 8 ngõ ra `Y7_L..Y0_L` đều bằng `1`.
  - Đầu vào `C` (MSB), `B`, `A` (LSB). Ví dụ `CBA = 101` (5) → **chỉ `Y5_L = 0`**, các ngõ còn lại `= 1`.
- **Ghép mở rộng Decoder (`[9]` tr.12):**
  - Ghép **2 IC 74x138** thành **Decoder 4→16**: nối `N0, N1, N2` vào `A, B, C` chung cả 2 IC; bit cao `N3` nối vào `G2A_L` (mức thấp) của IC1 (`DEC0..7`) và vào `G1` (mức cao) của IC2 (`DEC8..15`); `EN_L` nối chung vào `G2B_L` của cả 2 IC.
  - Ghép **2 Decoder 2→4** thành **3→8**: bit cao `C` nối trực tiếp vào `EN` ngược cực nhau (ví dụ `EN'` mức thấp cho IC trên và `EN` mức cao cho IC dưới; hoặc qua cổng NOT nếu cùng loại `EN`).

### 3.2. Hiện thực hàm Boolean bằng Decoder
- **Decoder mức cao (`Y_i = m_i`):**
  - `F = Σm(a, b, ...)` → nối `Y_a, Y_b, ...` vào cổng **OR**.
  - `F = ΠM(p, q, ...)` → nối `Y_p, Y_q, ...` vào cổng **NOR** (hoặc chuyển sang `Σm` phần bù rồi dùng **OR**).
- **Decoder mức thấp (`Y_i' = m_i' = M_i`):**
  - `F = Σm(a, b, ...)` → nối `Y_a', Y_b', ...` vào cổng **NAND** (theo De Morgan: `(m_a' · m_b')' = m_a + m_b`).
  - `F = ΠM(p, q, ...)` → nối `Y_p', Y_q', ...` vào cổng **AND**.

---

## 4. Multiplexer (MUX), Demultiplexer (DEMUX) & Khai triển Shannon (`[9]` tr.20–26, `[10]` tr.3–16)

- **MUX (`2^n : 1`):** `2^n` ngõ vào dữ liệu, `n` ngõ vào chọn (`Select`), **1** ngõ ra.
  - MUX 2:1: `Out = Sel' · I_0 + Sel · I_1`.
  - MUX 4:1: `Out = S1'S0'·I_0 + S1'S0·I_1 + S1S0'·I_2 + S1S0·I_3`.
  - **IC 74x151:** MUX 8-to-1 (3 chân chọn `C, B, A`).
  - **Ghép cây MUX:** Cần **3 MUX 2:1** để tạo 1 MUX 4:1; **7 MUX 2:1** để tạo 1 MUX 8:1 (tổng quát `2^n − 1` MUX 2:1).
- **DEMUX (`1 : 2^n`):** Ngược với MUX — **1** ngõ vào `DATA`, `n` ngõ vào `Select`, `2^n` ngõ ra (chỉ 1 ngõ ra nhận `DATA`).
- **Định lý khai triển Shannon (`[10]` tr.10):**
  $$f(w_1, w_2, \dots, w_n) = w_1' \cdot f(0, w_2, \dots, w_n) + w_1 \cdot f(1, w_2, \dots, w_n)$$
- **Hiện thực hàm `n` biến bằng MUX:**
  - Dùng **MUX `2^n : 1`**: nối `n` biến vào `Select`, các ngõ vào dữ liệu nối trực tiếp hằng `0` hoặc `1`.
  - Dùng **MUX `2^{n-1} : 1`**: nối `n-1` biến vào `Select`, mỗi ngõ dữ liệu sẽ là `0`, `1`, biến còn lại `x`, hoặc `x'`.
  - **Bài toán đếm số MUX 2:1 tối thiểu (không dùng NOT):** Áp dụng Shannon lần lượt và tận dụng rút gọn. Lưu ý cổng NOT cũng tạo được từ 1 MUX 2:1: `x' = MUX(x; 1, 0)`. Ví dụ:
    - `F = xy + z` → **2 MUX 2:1** (chọn `z`: `I0=xy, I1=1`; `xy` tạo bằng MUX chọn `x`: `I0=0, I1=y`).
    - `F = a ⊕ b` → **2 MUX 2:1** (tạo `b'` rồi chọn theo `a`).
    - `F = xy + xz + yz` (hàm đa số) → **3 MUX 2:1** (chọn `x`: `I0=yz, I1=y+z`).

---

## 5. Mạch tạo & kiểm tra Parity (`[10]` tr.18–27)

- **Chức năng:** Phát hiện lỗi **1 bit** (hoặc số lẻ bit lỗi) trong quá trình truyền dữ liệu.
- **Hai quy tắc:**
  - **Even parity (chẵn):** Chọn `B_e` sao cho tổng số bit `1` của **(dữ liệu + `B_e`)** là số **chẵn**. Dùng chuỗi cổng **`XOR`** (`B_e = 1` nếu dữ liệu có lẻ bit 1).
  - **Odd parity (lẻ):** Chọn `B_o` sao cho tổng số bit `1` của **(dữ liệu + `B_o`)** là số **lẻ**. Dùng chuỗi cổng **`XNOR`** (`B_o = 1` nếu dữ liệu có chẵn bit 1).
- **Giới hạn (`[10]` tr.27):** Không phát hiện được nếu có **2 bit** (hoặc số chẵn bit) bị lỗi cùng lúc, và không tự sửa lỗi. IC thông dụng: **74180**.

---

## 6. Mạch so sánh độ lớn (Comparator — IC `74LS85`) (`[10]` tr.29–47)

- **So sánh 1-bit `(a, b)`:** `gt = ab'`, `eq = (a ⊕ b)' = a ⊙ b`, `lt = a'b`.
- **Nguyên tắc so sánh nhiều bit:** Luôn so sánh từ **MSB xuống LSB**; cặp bit khác nhau đầu tiên quyết định kết quả.
- **IC `74LS85` (4-bit Magnitude Comparator):**
  - 3 ngõ ra: `A>B`, `A=B`, `A<B` (tích cực mức cao, chỉ 1 ngõ lên `1` khi hoạt động bình thường).
  - 3 ngõ vào nối chồng (cascading inputs): `A>BI`, `A=BI`, `A<BI` — chỉ được xét đến khi **cả 4 cặp bit cao bằng nhau**.
  - **Khi dùng đơn lẻ 4-bit:** Nối **`A=BI = 1` (`VCC`)**, `A>BI = 0` và `A<BI = 0` (`GND`).
  - **Khi ghép 2 IC `74LS85` thành mạch so sánh 8-bit:** IC so 4 bit thấp nối `A=BI=1, A>BI=A<BI=0`; 3 ngõ ra (`A>BO, A=BO, A<BO`) của IC bit thấp đưa vào 3 ngõ vào nối chồng của IC bit cao.
  - **Ứng dụng tìm Max/Min:** Đưa kết quả `gt` (hoặc `lt`) vào chân `Sel` của MUX 2:1 (bus 4-bit). Tìm Max/Min của **4 số** cần 3 cặp (Comparator + MUX) xếp theo dạng cây.
