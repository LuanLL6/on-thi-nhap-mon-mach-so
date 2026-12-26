# Chương 6: Mạch tuần tự (Sequential Circuits) — PH002

> **Nguồn tổng hợp:**
> - 3 bộ slide UIT-CE cục bộ: `[11] Chương 6_Mach tuan tu-Nhan.pdf` (40 tr), `[12] Chương 6_Mach tuan tu (tt-1).pdf` (30 tr), `[13] Chương 6_Mach tuan tu (tt-2)-Nhan.pdf` (29 tr).
> - 3 video bài giảng YouTube: [Các thiết bị lưu trữ (`GWdVfpzaPXM`)](https://www.youtube.com/watch?v=GWdVfpzaPXM), [Mạch tuần tự (`r5svSGS9DaM`)](https://www.youtube.com/watch?v=r5svSGS9DaM), [Bộ đếm (`DdGY2vgDxHo`)](https://www.youtube.com/watch?v=DdGY2vgDxHo).

---

## 1. Mạch chốt (Latch) và Flip-Flop (FF) (`[11]` tr.4–37)

- **Điểm khác biệt cốt lõi:**
  - **Latch (Chốt):** Phần tử nhớ nhạy **theo mức (level-sensitive)** — khi tín hiệu cho phép `C/EN` đang ở mức tích cực, ngõ ra thay đổi theo ngõ vào ngay lập tức (*transparent latch*).
  - **Flip-Flop:** Phần tử nhớ nhạy **theo cạnh (edge-triggered)** — chỉ cập nhật ngõ ra đúng tại thời điểm cạnh lên (`↑`, `0→1`) hoặc cạnh xuống (`↓`, `1→0`, có vòng tròn ở ngõ `CLK`).
  - *Cả Latch và Flip-Flop đều là phần tử nhớ và thuộc mạch tuần tự.*

### 1.1. Các loại Latch (`[11]` tr.5–16)
- **Chốt SR dùng 2 cổng NAND (`S', R'` tích cực mức `0`):**
  - `S'=0, R'=0`: **Không sử dụng** (`Q=1, Q'=1`).
  - `S'=0, R'=1`: Set (`Q=1, Q'=0`).
  - `S'=1, R'=0`: Reset (`Q=0, Q'=1`).
  - `S'=1, R'=1`: **Giữ nguyên** trạng thái cũ.
- **Chốt SR dùng 2 cổng NOR (`S, R` tích cực mức `1`):**
  - `S=0, R=0`: **Giữ nguyên** trạng thái cũ.
  - `S=0, R=1`: Reset (`Q=0, Q'=1`).
  - `S=1, R=0`: Set (`Q=1, Q'=0`).
  - `S=1, R=1`: **Không sử dụng** (`Q=0, Q'=0`).
- **Chốt SR có ngõ vào Enable `C`:** Khi `C` không tích cực → giữ nguyên; khi `C` tích cực → hoạt động như SR Latch. Lưu ý khi `S=R=1` rồi `C` tắt đột ngột (`1→0`) → trạng thái kế tiếp không xác định (*race condition*).
- **Chốt D (Data Latch):** Khắc phục trạng thái cấm của chốt SR bằng cách nối `R = S' = D'`. Khi `C` tích cực → `Q = D` (*transparent*); khi `C` tắt → giữ nguyên.

### 1.2. Flip-Flop Master-Slave & Ngõ vào bất đồng bộ
- FF-D kích cạnh lên gồm 2 chốt D nối tiếp (`Master` mở khi `CLK=0`, `Slave` mở khi `CLK=1`); đảo pha `CLK` sẽ tạo FF-D kích cạnh xuống (`[11]` tr.22–24).
- **Ngõ vào bất đồng bộ `PR` (Preset/Set) và `CLR` (Clear/Reset):**
  - Tác động **ngay lập tức**, bỏ qua `CLK` và các ngõ dữ liệu đồng bộ (`D, T, J, K`).
  - Có vòng tròn hoặc gạch trên đầu (`PR'`, `CLR'`) là **tích cực mức thấp** (`0` mới tác động; bình thường nối lên `1`). Không có vòng tròn là tích cực mức cao.
  - Ngõ reset **đồng bộ** không vào `CLR` mà đi qua cổng logic/MUX ở ngõ `D`, nên phải chờ cạnh xung `CLK`.

### 1.3. Tổng hợp phương trình đặc tính & Bảng kích thích (BẮT BUỘC THUỘC)

| Loại FF | Phương trình đặc tính | Trạng thái đặc biệt |
| --- | --- | --- |
| **D** | `Q⁺ = D` | Nạp trực tiếp dữ liệu |
| **T** | `Q⁺ = T ⊕ Q = T·Q' + T'·Q` | `T=0` giữ; `T=1` lật (toggle) |
| **JK** | `Q⁺ = J·Q' + K'·Q` | `J=K=0` giữ; `0,1` reset; `1,0` set; **`1,1` lật** |
| **SR** | `Q⁺ = S + R'·Q` *(ràng buộc `S·R = 0`)* | **`S=R=1` cấm / không xác định** |

**Bảng kích thích (Excitation Table):**

| `Q(t)` | `Q(t+1)` | `D` | `T` | `J` | `K` | `S` | `R` |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `0` | `0` | `0` | `0` | `0` | `X` | `0` | `X` |
| `0` | `1` | `1` | `1` | `1` | `X` | `1` | `0` |
| `1` | `0` | `0` | `1` | `X` | `1` | `0` | `1` |
| `1` | `1` | `1` | `0` | `X` | `0` | `X` | `0` |

### 1.4. Chuyển đổi giữa các loại Flip-Flop (`[11]` tr.39)
- **JK → T:** `J = T`, `K = T`.
- **JK → D:** `J = D`, `K = D'`.
- **SR → JK:** `S = J·Q'`, `R = K·Q`.
- **D → T:** `D = T ⊕ Q = T'·Q + T·Q'`.
- **D → JK:** `D = J·Q' + K'·Q`.

---

## 2. Bộ đếm bất đồng bộ (Asynchronous / Ripple Counter) (`[12]` tr.3–30)

### 2.1. Đặc điểm & Hệ số đếm MOD
- Chỉ **FF có trọng số thấp nhất (LSB)** nối trực tiếp với xung `CLK` ngoài; các FF sau lấy ngõ ra của FF trước làm `CLK`.
- Tất cả `J = K = 1` (hoặc `T = 1`) để mỗi FF lật khi nhận cạnh tích cực.
- **Hệ số đếm `MOD`:** Số trạng thái ổn định khác nhau trong 1 chu trình lặp.
  - Với `N` FF đếm đủ: `MOD = 2^N`.
  - Muốn đếm đến `M` (hoặc `MOD-M`): chọn `N = ⌈log₂(M)⌉` sao cho `2^N ≥ M`.
  - Tần số ngõ ra tại FF MSB (chu kỳ cả vòng đếm): `f_out = f_in / MOD`. Với bộ đếm nhị phân đủ: `Q_0` có `f/2`, `Q_1` có `f/4`, ..., `Q_{k}` có `f / 2^{k+1}`, **duty cycle luôn = 50%**.

### 2.2. Quy tắc đấu dây Đếm lên / Đếm xuống (`[12]` tr.16)

| Ngõ ra tầng trước nối vào `CLK` tầng sau | FF kích **cạnh xuống** (`↓`) | FF kích **cạnh lên** (`↑`) |
| --- | :---: | :---: |
| Nối từ **`Q`** → `CLK` sau | **Đếm lên** (Up) | **Đếm xuống** (Down) |
| Nối từ **`Q'`** → `CLK` sau | **Đếm xuống** (Down) | **Đếm lên** (Up) |

### 2.3. Thiết kế bộ đếm bất đồng bộ `MOD < 2^N` (4 bước — `[12]` tr.17–22)
1. **Tìm số FF tối thiểu:** `2^N ≥ MOD`.
2. **Vẽ lưu đồ chuyển trạng thái:** Xác định **trạng thái xóa tạm (transient state)** ngay sau trạng thái cuối của chu trình (tồn tại thoáng qua rồi bị xóa/nạp tức thì) và các trạng thái thừa không nằm trong chu trình.
3. **Thiết kế mạch Reset `Z` (từ bìa K):**
   - Nếu `PR`/`CLR` tích cực **mức thấp**: dùng cổng **NAND** để `Z = 0` tại trạng thái xóa (còn `Z = 1` ở các trạng thái hợp lệ).
   - Nếu `PR`/`CLR` tích cực **mức cao**: dùng cổng **AND/OR** để `Z = 1` tại trạng thái xóa.
   - Đưa `Z` vào **`CLR`** của bit có giá trị sau reset bằng `0`, và vào **`PR`** của bit có giá trị sau reset bằng `1`. Các chân `PR`/`CLR` không dùng phải nối về mức không tích cực.
4. **Vẽ mạch logic hoàn chỉnh.**

### 2.4. Độ trễ lan truyền (Propagation Delay) & `f_max` (`[12]` tr.25–28)
- Vì các FF lật nối tiếp nhau (*ripple*), tổng độ trễ toàn mạch là **`N × t_pd`**.
- **Điều kiện hoạt động đúng:**
  $$T_{\text{clock}} \ge N \times t_{pd} \iff f_{\max} = \frac{1}{N \times t_{pd}}$$
- **Hệ quả:** Không phù hợp khi cần tần số cao hoặc số bit lớn. Ví dụ: 3 FF, `t_pd = 50 ns` → cần `T ≥ 150 ns` (`f_max = 6,67 MHz`); nếu cấp `T = 100 ns` mạch hoạt động **sai**.

> **Đính chính slide `[12]` tr.31 câu 2:** Bộ đếm 4-bit MOD-16 đang ở `DCBA = 0101` (5). Sau 27 xung clock phải là `(5 + 27) mod 16 = 32 mod 16 = 0` → **`0000`** (slide ghi nhầm `0110`).

---

## 3. Bộ đếm đồng bộ (Synchronous / Parallel Counter) (`[13]` tr.3–19, video [Counter](https://www.youtube.com/watch?v=DdGY2vgDxHo))

### 3.1. Đặc điểm so với bộ đếm bất đồng bộ
- Tất cả các FF nối **chung một tín hiệu `CLK`** → các FF đổi trạng thái đồng thời.
- Độ trễ toàn mạch chỉ bằng **1 tầng FF** (+ trễ cổng tổ hợp) → chạy được tần số cao hơn hẳn ripple counter.
- Thiết kế được **chuỗi đếm bất kỳ** (không chỉ đếm nhị phân lên/xuống). Thuộc tính lên/xuống **không** phụ thuộc vào cạnh lên/xuống của FF.

### 3.2. Phân tích bộ đếm đồng bộ (3 bước — `[13]` tr.4–6)
1. Viết phương trình ngõ vào cho từng FF (`D_i, T_i, J_i, K_i, S_i, R_i`).
2. Lập bảng chuyển trạng thái (liệt kê đầy đủ `2^N` trạng thái hiện tại `Q` → tính ngõ vào FF → suy ra `Q⁺` từ phương trình đặc tính).
3. Vẽ lưu đồ chuyển trạng thái, xác định chu trình chính, MOD và kiểm tra các trạng thái thừa có tự quay về chu trình hay bị kẹt.

### 3.3. Thiết kế bộ đếm đồng bộ (5–6 bước — `[13]` tr.13–19)
1. Xác định số lượng trạng thái và số FF tối thiểu `N = ⌈log₂(số trạng thái)⌉`.
2. *(Nếu chuỗi đếm có giá trị lặp lại, ví dụ MSSV `99520347` trong video [Counter](https://www.youtube.com/watch?v=DdGY2vgDxHo)):* Thực hiện **mã hóa trạng thái** (`S0..S7` ↔ mã nhị phân `000..111`), rồi tách mạch tổ hợp giải mã ngõ ra theo trạng thái hiện tại.
3. Vẽ lưu đồ chuyển trạng thái (bao gồm cả trạng thái thừa đi về đâu theo đúng yêu cầu đề).
4. Lập bảng chuyển trạng thái và bảng kích thích theo loại FF đề yêu cầu.
5. Rút gọn từng ngõ vào FF bằng **bìa Karnaugh** (chỉ điền `X` cho trạng thái thừa khi đề cho phép tùy định!).
6. Vẽ mạch (chung đường `CLK`) và **tự thử lại 1 trạng thái cuối chu trình + 1 trạng thái thừa**.

### 3.4. Quy tắc nhận biết chuỗi đếm có thiết kế trực tiếp được không (`[13]` tr.19)
- Nếu dùng chính giá trị ngõ ra của FF làm trạng thái, **một trạng thái KHÔNG được xuất hiện 2 lần** với 2 trạng thái kế tiếp khác nhau (ví dụ `0010, 0011, 0100, 0111, 1010, 0100, 1111` → **không** thiết kế trực tiếp được vì `0100` lặp 2 lần!). Muốn tạo chuỗi có giá trị lặp, bắt buộc phải **mã hóa trạng thái** riêng (như máy trạng thái Moore).

---

## 4. Thanh ghi dịch & Thanh ghi song song (Registers) (`[13]` tr.21–25)

*Quy ước tên: Chữ đầu là **cách nạp vào (In)**, chữ sau là **cách lấy ra (Out)** (`S` = Serial / nối tiếp, `P` = Parallel / song song).*

| Loại thanh ghi | Nạp dữ liệu | Lấy dữ liệu | Số xung CLK nạp 4-bit | Ứng dụng chính |
| --- | --- | --- | :---: | --- |
| **SISO** (Serial-In / Serial-Out) | Nối tiếp từng bit | Nối tiếp từng bit | 4 xung | Tạo trễ số, đệm dữ liệu nối tiếp |
| **SIPO** (Serial-In / Parallel-Out) | Nối tiếp từng bit | Song song cả thanh ghi | 4 xung | Chuyển đổi nối tiếp → song song (nhận UART) |
| **PISO** (Parallel-In / Serial-Out) | Song song (`SH/LD' = 0`) | Nối tiếp (`SH/LD' = 1`) | **1 xung** | Chuyển đổi song song → nối tiếp (phát UART) |
| **PIPO** (Parallel-In / Parallel-Out) | Song song | Song song | **1 xung** | Thanh ghi lưu trữ tạm trong CPU |

> **Ghi nhớ mạch PISO (`[13]` tr.23):** Ngõ điều khiển **`SH/LD'`**:
> - `SH/LD' = 0`: Chế độ **Load** (nạp song song `D0..D3` vào các FF).
> - `SH/LD' = 1`: Chế độ **Shift** (dịch nối tiếp từ `SER_IN` sang `SER_OUT`).
