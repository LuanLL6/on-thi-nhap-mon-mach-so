import type { QuestionChapter } from './types';

export interface TheorySection {
  heading: string;
  explanation: string;
  diagramText?: string;
  example?: string;
  points?: string[];
}

export interface TheoryLesson {
  id: string;
  order: number;
  chapter: QuestionChapter;
  stageId: string;
  topics: string[];
  title: string;
  shortTitle: string;
  readMinutes: number;
  introAnalogy: string;
  sections: TheorySection[];
  examTraps: string[];
}

export const THEORY_LESSONS: TheoryLesson[] = [
  {
    id: 'lesson-1-adder',
    order: 1,
    chapter: 'ch5',
    stageId: 'stage-1-adder',
    topics: ['Tổng quan mạch tổ hợp', 'Mạch cộng & số học'],
    title: 'Bài 1: Mạch cộng HA, FA, CLA & Trừ bù 2',
    shortTitle: 'Cộng, CLA & bù 2',
    readMinutes: 4,
    introAnalogy:
      'Hãy tưởng tượng bạn đang đặt tính cộng hai số theo kiểu lớp 1 — chỉ có hai chữ số 0 và 1. Mọi mạch cộng trong máy tính đều chỉ làm đúng một việc: cộng từng cột và đẩy số nhớ sang bên trái.',
    sections: [
      {
        heading: '1. Half Adder (HA) & Full Adder (FA) khác nhau chỗ nào?',
        explanation:
          'Mạch cộng chỉ khác ở số lượng đầu vào: có nhận thêm số nhớ từ cột bên phải đẩy sang hay không.',
        points: [
          'Half Adder (HA — bán cộng): chỉ cộng 2 bit x và y. Tổng S = x ⊕ y (XOR: khác nhau ra 1), nhớ C = x·y (chỉ khi 1+1 mới nhớ 1). Vì không có chân nhận số nhớ cũ nên chỉ dùng được ở cột ngoài cùng bên phải (LSB).',
          'Full Adder (FA — toàn phần): cộng 3 bit x, y và số nhớ cũ Cin. Ghép đúng từ 2 mạch HA + 1 cổng OR.',
          'Mẹo tính nhẩm siêu nhanh: đếm xem có mấy số 1 trong 3 bit (x, y, Cin): có 1 số 1 → (Cout=0, Sum=1); có 2 số 1 → (Cout=1, Sum=0); có 3 số 1 → (Cout=1, Sum=1).',
        ],
      },
      {
        heading: '2. Tại sao Ripple chậm, còn CLA lại chỉ tốn đúng 4 tầng cổng?',
        explanation:
          'Mạch cộng nối tiếp (Ripple Adder) bắt cột sau phải ngồi chờ số nhớ của cột trước như hiệu ứng domino. Với n bit, theo slide UIT-CE nó mất tới 2n + 1 tầng cổng nối đuôi nhau (càng nhiều bit càng chậm). Mạch CLA (Carry Look-Ahead — nhìn trước số nhớ) giải quyết bằng cách tính sẵn 2 tín hiệu cho mỗi cột: gᵢ = xᵢ·yᵢ ("tự sinh nhớ" khi 1+1) và pᵢ = xᵢ+yᵢ ("cây cầu chuyền nhớ" khi có ít nhất một bit 1).',
        diagramText: `Tầng 1 (song song): Tính tất cả gᵢ = xᵢ·yᵢ và pᵢ = xᵢ + yᵢ
Tầng 2 (AND):       Nhân các cụm pᵢ·gⱼ, p₁·p₀·c₀ cùng một lúc
Tầng 3 (OR):        Gộp lại ra ngay mọi số nhớ C₁, C₂, C₃...
Tầng 4 (XOR):       Lấy Sᵢ = (xᵢ ⊕ yᵢ) ⊕ Cᵢ  (hoàn thành tổng!)

So sánh độ trễ lý thuyết (slide [8] UIT-CE):
  • Ripple Adder (CR) n-bit : 2n + 1 tầng cổng
  • Look-Ahead Adder (CLA)  : 4 tầng cổng (cố định, không phụ thuộc n!)`,
        example:
          'Tự suy C₂ không cần học vẹt: cột 0 có C₁ = g₀ + p₀·c₀; cột 1 có C₂ = g₁ + p₁·C₁. Thế cục trên vào dưới và nhân phá ngoặc → C₂ = g₁ + p₁·g₀ + p₁·p₀·c₀. (Đọc thành lời: cột 1 tự sinh, HOẶC cột 0 sinh rồi cột 1 chuyền, HOẶC c₀ xuyên qua cả cầu 0 và cầu 1).',
        points: [
          'Nhược điểm thực tế của CLA: khi n quá lớn, các cổng AND/OR ở tầng 2 và 3 phải có quá nhiều chân vào (giới hạn Fan-in), nên thực tế người ta thường ghép theo khối 4-bit.',
        ],
      },
      {
        heading: '3. Phép trừ bù 2 & Cờ tràn số (Overflow)',
        explanation:
          'Máy tính không xây riêng "mạch trừ" mà tận dụng luôn mạch cộng nhờ mẹo bù 2: X − Y = X + Y\' + 1 (đảo toàn bộ bit của Y rồi cộng thêm 1).',
        points: [
          'Gắn một chân điều khiển Add/Sub: nối vào tất cả cổng XOR với yᵢ và nối thẳng vào chân nhớ đầu c₀.',
          'Add/Sub = 0 → yᵢ ⊕ 0 = yᵢ và c₀ = 0 (phép CỘNG X + Y).',
          'Add/Sub = 1 → yᵢ ⊕ 1 = yᵢ\' và c₀ = 1 (phép TRỪ X − Y).',
          'Cờ tràn V = cₙ₋₁ ⊕ cₙ (so sánh số nhớ đi VÀO bit dấu và đi RA khỏi bit dấu): khác nhau thì tràn (V = 1). Cộng 2 số trái dấu (1 dương + 1 âm) KHÔNG BAO GIỜ bị tràn!',
        ],
      },
    ],
    examTraps: [
      'Đề hay hỏi "tổng độ trễ CLA n-bit theo slide" → nhớ đếm đúng 4 tầng (g/p → AND → OR → XOR), đừng nhầm với Ripple (2n + 1).',
      'Khi thấy V = 1 với số có dấu bù 2: kiểm tra nhanh dấu của 2 số hạng — nếu cộng 2 số dương ra âm (hoặc 2 âm ra dương) là chắc chắn tràn.',
      'Ở LSB có thể dùng HA, nhưng từ bit 1 trở đi bắt buộc phải dùng FA.',
    ],
  },
  {
    id: 'lesson-2-decoder',
    order: 2,
    chapter: 'ch5',
    stageId: 'stage-2-decoder',
    topics: ['Decoder & Encoder'],
    title: 'Bài 2: Decoder (74x138/74x139) & Priority Encoder',
    shortTitle: 'Decoder & Encoder',
    readMinutes: 4,
    introAnalogy:
      'Hãy hình dung Decoder giống bảng gọi số phòng: bạn gõ vào một con số nhị phân (ví dụ 101₂ = 5), cả dãy 8 bóng đèn tắt hết, chỉ đúng bóng đèn số 5 được kích hoạt!',
    sections: [
      {
        heading: '1. Decoder n→2ⁿ & Quy tắc soi "vòng tròn đảo" (bubble)',
        explanation:
          'Lỗi mất điểm nhiều nhất ở Chương 5 là không nhìn dấu nháy (\') hoặc vòng tròn nhỏ ở chân IC. Cứ thấy vòng tròn/dấu nháy nghĩa là chân đó "tích cực mức THẤP".',
        diagramText: `Không có vòng tròn (mức CAO) : cấp 1 = BẬT,  cấp 0 = TẮT
Có vòng tròn / dấu ' (THẤP)  : cấp 0 = BẬT,  cấp 1 = TẮT

Ví dụ IC 74x138 (Decoder 3→8, ngõ ra Y' mức thấp):
  • Điều kiện để IC chạy : G1 = 1  VÀ  G2A_L = 0  VÀ  G2B_L = 0
  • Nếu chọn C=1, B=0, A=1 (5) → chỉ chân Y5' = 0, còn lại = 1`,
        points: [
          'IC 74x139 chứa 2 bộ Decoder 2→4 độc lập, chân cho phép G\' và 4 ngõ ra Y\' đều tích cực mức thấp.',
          'Ghép 2 Decoder 2→4 thành 3→8: nối chung A, B vào cả 2 IC. Bit cao nhất C đưa thẳng vào EN\' (có vòng tròn) của khối trên (Y0..Y3) và EN (không vòng tròn) của khối dưới (Y4..Y7) → C=0 bật khối trên, C=1 bật khối dưới.',
        ],
      },
      {
        heading: '2. Dùng Decoder để tạo hàm logic F = Σm / ΠM',
        explanation:
          'Mỗi ngõ ra của Decoder mức cao đúng bằng một minterm (mᵢ), còn mức thấp đúng bằng phủ định của minterm — tức là maxterm (Mᵢ = mᵢ\'). Nhớ đúng 4 ô dưới đây là không bao giờ chọn nhầm cổng:',
        diagramText: `Decoder mức CAO  +  dùng OR   →  F = Σm (tổng các minterm)
Decoder mức CAO  +  dùng NOR  →  F = ΠM (phủ định tổng minterm)
Decoder mức THẤP +  dùng NAND →  F = Σm (nhờ De Morgan!)
Decoder mức THẤP +  dùng AND  →  F = ΠM (tích các maxterm)`,
        example:
          'Đề thi HK1 2022–2023: Decoder mức cao lấy Y0 và Y2 qua 2 cổng NOT (đảo thành M0, M2) rồi đưa vào cổng AND → kết quả là F = M0 · M2 (lưu ý viết chữ M HOA!).',
      },
      {
        heading: '3. Encoder & Priority Encoder (mạch mã hóa ngược lại)',
        explanation:
          'Encoder làm ngược lại Decoder: có 2ⁿ nút bấm vào, xuất ra mã nhị phân n-bit tương ứng nút đang bấm. Vấn đề là lỡ 2 người bấm nút cùng lúc thì sao? Priority Encoder (mã hóa ưu tiên) giải quyết bằng cách chỉ lấy nút có CHỈ SỐ CAO NHẤT.',
        points: [
          'Ví dụ Priority Encoder 4→2 (ưu tiên I3 > I2 > I1 > I0): nếu I3 = 1 và I1 = 1 cùng bật, ngõ ra vẫn xuất 11₂ (mã của I3).',
          'Thường có thêm cờ V (Valid) = 1 báo "có ít nhất 1 ngõ vào đang bật", phân biệt với trường hợp tất cả ngõ vào đều 0.',
        ],
      },
    ],
    examTraps: [
      'Luôn kiểm tra chân EN/EN\' trước tiên: nếu EN bị khóa sai mức, TẤT CẢ ngõ ra đều ở trạng thái tắt (0 hết với mức cao, 1 hết với mức thấp).',
      'Đừng nhầm chữ m thường (minterm = 1 tại ô đó) với M hoa (maxterm = 0 tại ô đó) khi nhìn cổng NOT + AND.',
    ],
  },
  {
    id: 'lesson-3-mux',
    order: 3,
    chapter: 'ch5',
    stageId: 'stage-3-mux',
    topics: ['MUX & Khai triển Shannon'],
    title: 'Bài 3: MUX, DEMUX & Khai triển Shannon',
    shortTitle: 'MUX & Shannon',
    readMinutes: 4,
    introAnalogy:
      'MUX giống hệt cái remote TV: có 4 hoặc 8 kênh truyền hình (dữ liệu vào) đang phát song song, bạn bấm chọn số kênh nào (S1, S0) thì đúng kênh đó hiện lên màn hình duy nhất (F).',
    sections: [
      {
        heading: '1. MUX (nhiều → 1) và DEMUX (1 → nhiều)',
        explanation:
          'MUX 2ⁿ:1 có 2ⁿ ngõ dữ liệu, n chân chọn và 1 ngõ ra. Ví dụ IC 74x151 là MUX 8-to-1 (3 chân chọn C, B, A). DEMUX làm ngược lại: 1 dây dữ liệu vào, rẽ nhánh ra 1 trong 2ⁿ ngõ ra (về cấu tạo giống hệt Decoder khi lấy chân EN làm dữ liệu).',
        diagramText: `MUX 4:1 (chân chọn S1, S0):
  S1S0 = 00 → F = I0
  S1S0 = 01 → F = I1
  S1S0 = 10 → F = I2
  S1S0 = 11 → F = I3

Công thức: F = S1'S0'·I0 + S1'S0·I1 + S1S0'·I2 + S1S0·I3`,
      },
      {
        heading: '2. Mẹo 5 giây: Dựng mọi cổng logic từ MUX 2:1',
        explanation:
          'Đặt biến A vào chân chọn S. Bạn chỉ cần nhớ đúng quy tắc: khi A = 0 mạch lấy dây I0, khi A = 1 mạch lấy dây I1. Muốn tạo cổng nào, cứ thế thử A=0 và A=1 là ra ngay!',
        points: [
          'Cổng NOT (F = A\'): A=0 muốn ra 1 → nối I0=1; A=1 muốn ra 0 → nối I1=0.',
          'Cổng AND (F = A·B): A=0 luôn ra 0 → I0=0; A=1 ra B → I1=B.',
          'Cổng OR (F = A+B): A=0 ra B → I0=B; A=1 luôn ra 1 → I1=1.',
          'Cổng XOR (F = A⊕B): A=0 ra B → I0=B; A=1 ra B\' → I1=B\'.',
        ],
      },
      {
        heading: '3. Khai triển Shannon — "cắt nhỏ hàm lớn để nhét vào MUX"',
        explanation:
          'Nghe tên thì sang nhưng bản chất chỉ là chia đôi trường hợp: chọn 1 biến w làm chân chọn của MUX, rồi thay thử w = 0 và w = 1 vào biểu thức gốc!',
        diagramText: `f(w, x, y) = w' · f(0, x, y)  +  w · f(1, x, y)
                └──── nối I0 ──┘     └──── nối I1 ──┘`,
        example:
          'Cho F = A\'B + AC. Đặt A làm chân chọn của MUX 2:1:\n• Thay A = 0 → F = 1·B + 0 = B  ⇒  nối I0 = B\n• Thay A = 1 → F = 0 + 1·C = C  ⇒  nối I1 = C.',
      },
    ],
    examTraps: [
      'Đề thi HK1 2025–2026 Câu 14 hay gài cổng NOR (có vòng tròn nhỏ ở đầu ra) trước chân MUX — nhớ đọc kỹ dấu phủ định!',
      'Để ý thứ tự chân chọn trên hình vẽ (có lúc đề đảo S1 = B, S0 = A hoặc đổi chỗ nhánh trên/dưới như cây MUX đề 2019–2020).',
    ],
  },
  {
    id: 'lesson-4-parity',
    order: 4,
    chapter: 'ch5',
    stageId: 'stage-4-parity',
    topics: ['Mạch Parity', 'Mạch so sánh (Comparator)'],
    title: 'Bài 4: Mạch Parity (74180) & Bộ so sánh 74LS85',
    shortTitle: 'Parity & 74LS85',
    readMinutes: 3,
    introAnalogy:
      'Parity giống như "kiểm đếm số chiếc dép": trước khi gửi gói bit đi qua dây nhiễu, bạn ghi kèm 1 bit kiểm tra sao cho tổng số bit 1 luôn chẵn (hoặc luôn lẻ).',
    sections: [
      {
        heading: '1. Parity chẵn (XOR) vs Parity lẻ (XNOR) — và điểm mù 2 bit lỗi',
        explanation:
          'Khi truyền dữ liệu (ví dụ 4 bit D3..D0), ta gắn thêm 1 bit Parity (P) đi kèm. IC chuẩn trong bài học là 74180.',
        points: [
          'Parity chẵn (Even — dùng cổng XOR): chọn P sao cho tổng số bit 1 của CẢ GÓI (gồm cả P) luôn là số CHẴN. Ví dụ 1101 có 3 bit 1 (lẻ) → thêm P_even = 1 cho thành 4.',
          'Parity lẻ (Odd — dùng cổng XNOR): tổng số bit 1 cả gói luôn là số LẺ. Với 1101 (3 bit 1) → thêm P_odd = 0. P_odd luôn ngược P_even.',
          'Hạn chế lớn nhất: chỉ phát hiện được SỐ LẺ bit bị lỗi (1, 3, 5... bit). Nếu 2 bit cùng bị nhiễu đảo chiều (ví dụ 00 → 11), tính chẵn/lẻ không đổi nên mạch KHÔNG phát hiện được!',
        ],
      },
      {
        heading: '2. Bộ so sánh 4-bit 74LS85 (Comparator)',
        explanation:
          '74LS85 nhận hai số 4-bit A và B rồi bật 1 trong 3 đèn kết quả: A > B, A = B hoặc A < B. Nó so sánh từ bit cao nhất (MSB) xuống thấp nhất (LSB).',
        diagramText: `Dùng 1 con 74LS85 đơn lẻ (4-bit):
  • Chân nối tầng A=BI = 1   (giả sử phần thấp hơn đang bằng nhau)
  • Chân nối tầng A>BI = 0,  A<BI = 0

Ghép 2 con 74LS85 thành 8-bit:
  [IC thấp: A3..A0 vs B3..B0] ──(A>B, A=B, A<B)──→ [IC cao: A7..A4 vs B7..B4] ──→ KẾT QUẢ CUỐI`,
        example:
          'So sánh A = 1011 (11) và B = 1001 (9): bit 3 giống (1=1), bit 2 giống (0=0), tới bit 1 thấy 1 > 0 → dừng ngay, bật A > B = 1!',
      },
    ],
    examTraps: [
      'Đề hỏi "dùng lẻ 1 IC 74LS85 phải nối chân cascading thế nào?" → nhớ luôn là A=BI nối VCC (1), hai chân kia nối GND (0).',
      'Khi ghép 8-bit, kết quả cuối cùng luôn lấy ở IC xử lý các bit CAO (MSB), vì bit cao quyết định độ lớn của số.',
    ],
  },
  {
    id: 'lesson-5-ff',
    order: 5,
    chapter: 'ch6',
    stageId: 'stage-5-ff',
    topics: ['Latch & Flip-Flop', 'Chuyển đổi Flip-Flop'],
    title: 'Bài 5: Latch vs Flip-Flop & Bí kíp chuyển đổi FF',
    shortTitle: 'Latch & Flip-Flop',
    readMinutes: 5,
    introAnalogy:
      'Mạch tổ hợp (Chương 5) giống chiếc máy tính bỏ túi: thả tay ra là đổi số. Mạch tuần tự (Chương 6) có "trí nhớ" nhờ Flip-Flop: nó nhớ được bit cũ đang là 0 hay 1 để quyết định bước tiếp theo.',
    sections: [
      {
        heading: '1. Latch vs Flip-Flop — khác nhau đúng 2 chữ: MỨC và CẠNH',
        explanation:
          'Hãy hình dung Latch như cái cửa mở suốt lúc đèn bật (mức 1): ngõ vào đổi gì thì ngõ ra đổi liền. Flip-Flop giống nút chụp ảnh: chỉ "chốt" ngõ vào đúng một khoảnh khắc cạnh lên (↑, từ 0→1) hoặc cạnh xuống (↓, từ 1→0) của xung CLK.',
        points: [
          'Chốt SR bằng NAND: tích cực mức 0 → 00 là CẤM, 11 là GIỮ nguyên.',
          'Chốt SR bằng NOR: tích cực mức 1 → 00 là GIỮ nguyên, 11 là CẤM.',
          'Chân PR\'/CLR\' (Preset/Clear bất đồng bộ) có quyền ƯU TIÊN CAO HƠN CLK — vừa bật là ép Q = 1 hoặc Q = 0 ngay lập tức.',
        ],
      },
      {
        heading: '2. Bốn anh em Flip-Flop: D, T, JK, SR',
        explanation:
          'Không cần học thuộc rối rắm — nhớ mỗi con bằng đúng 1 câu tiếng Việt:',
        points: [
          'FF-D (Data — "Chép nguyên xi"): có xung CLK là Q⁺ = D.',
          'FF-T (Toggle — "Công tắc đảo"): T = 0 giữ nguyên; T = 1 đảo ngược bit (0→1, 1→0). Hay nhớ: Q⁺ = T ⊕ Q.',
          'FF-SR (Set/Reset): 00 giữ | 01 xóa về 0 | 10 ghi lên 1 | 11 CẤM.',
          'FF-JK (bản nâng cấp của SR): giống hệt SR, nhưng tổ hợp 11 KHÔNG CẤM nữa mà trở thành ĐẢO (Toggle)!',
        ],
      },
      {
        heading: '3. Tự suy Bảng kích thích & 4 công thức chuyển đổi trong 10 giây',
        explanation:
          'Bảng kích thích trả lời câu hỏi ngược: "Đang là Q, muốn biến thành Q⁺ thì phải đưa gì vào chân?" — cực kỳ cần để làm bài thiết kế bộ đếm tự luận.',
        diagramText: `Q → Q⁺   |  D  |  T  |  J   K  |  S   R
---------+-----+-----+---------+---------
0 → 0    |  0  |  0  |  0   X  |  0   X
0 → 1    |  1  |  1  |  1   X  |  1   0
1 → 0    |  0  |  1  |  X   1  |  0   1
1 → 1    |  1  |  0  |  X   0  |  X   0

Mẹo nhớ JK: 2 dòng trên K = X, 2 dòng dưới J = X (chữ "X" so le cực dễ thuộc!)`,
        points: [
          'Chuyển JK → T: nối chập J = K = T.',
          'Chuyển JK → D: nối J = D, K = D\'.',
          'Chuyển D → T: đặt D = T ⊕ Q (cần 1 cổng XOR).',
          'Chuyển SR → JK: đặt S = J·Q\', R = K·Q (chặn không bao giờ cho S=R=1).',
        ],
      },
    ],
    examTraps: [
      'Nhìn chân CLK có vòng tròn (bubble) → kích cạnh XUỐNG (↓). Không có vòng tròn → kích cạnh LÊN (↑).',
      'Khi vẽ giản đồ xung, luôn kiểm tra xem ngay TẠI thời điểm cạnh CLK thì ngõ vào đang là 0 hay 1 — giữa 2 cạnh CLK thì ngõ ra Q đứng yên!',
    ],
  },
  {
    id: 'lesson-6-ripple',
    order: 6,
    chapter: 'ch6',
    stageId: 'stage-6-ripple',
    topics: ['Bộ đếm bất đồng bộ'],
    title: 'Bài 6: Bộ đếm bất đồng bộ (Ripple) & Thiết kế MOD-N',
    shortTitle: 'Bộ đếm Ripple',
    readMinutes: 4,
    introAnalogy:
      'Bộ đếm Ripple giống trò "chuyền tin": xung CLK chỉ gõ vào bạn đầu tiên (Q0); mỗi khi bạn đầu đổi xong mới vỗ vai bạn thứ 2 (Q1), rồi cứ thế lan tới cuối hàng.',
    sections: [
      {
        heading: '1. Quy tắc đấu dây Đếm LÊN / XUỐNG (nhớ 1 câu là đủ)',
        explanation:
          'Mọi chân J, K (hoặc T) trong bộ đếm Ripple đều nối lên mức 1 để mỗi lần nhận xung là đảo bit. Chiều đếm phụ thuộc duy nhất vào cạnh CLK và dây lấy từ Q hay Q\':',
        diagramText: `                 |  Cạnh XUỐNG (↓)  |  Cạnh LÊN (↑)
-----------------+------------------+----------------
Q  → CLK tầng sau|   ĐẾM LÊN (Up)   |  ĐẾM XUỐNG (Down)
Q' → CLK tầng sau|  ĐẾM XUỐNG (Down)|   ĐẾM LÊN (Up)

Mẹo: nhớ đúng 1 ô "↓ gặp Q là LÊN" — 3 ô còn lại tự đảo ngược lại!`,
      },
      {
        heading: '2. Cách tính tần số f_out, trạng thái sau K xung & giới hạn f_max',
        explanation:
          'Mỗi bộ đếm MOD-N quay tròn qua đúng N trạng thái rồi lặp lại, nên mỗi 1 lần quay hết vòng chỉ tạo ra 1 xung ở ngõ ra cuối.',
        points: [
          'Số Flip-Flop tối thiểu: chọn N nhỏ nhất sao cho 2ᴺ ≥ MOD (ví dụ MOD-10 cần 4 FF vì 2³ = 8 < 10 ≤ 16).',
          'Tần số ngõ ra cả chu trình: f_out = f_in / MOD. (Ví dụ: 32 kHz đi qua MOD-14 ra 32 / 14 ≈ 2,286 kHz).',
          'Trạng thái mới sau K xung (bộ đếm lên đủ vòng): S_mới = (S_cũ + K) mod MOD.',
          'Vì phải chờ sóng lan qua từng FF, tổng trễ tối đa là N × t_pd ⇒ tần số tối đa f_max = 1 / (N × t_pd).',
        ],
      },
      {
        heading: '3. Cắt chu trình MOD-N bằng cổng NAND (CLR\') hoặc AND (CLR)',
        explanation:
          'Ví dụ cần đếm 0 → 1 → 2 → 3 → 4 → 5 (MOD-6) bằng 3 FF (vốn đếm tới 7). Ta để nó vừa chạm số 6 (110₂) là bắt xóa ngay lập tức về 000₂!',
        example:
          'Cần bắt trạng thái 6 = (Q2=1, Q1=1, Q0=0). Vì các chân CLR\' tích cực mức 0 nên dùng cổng NAND nối Q2 và Q1 (chỉ cần các bit bằng 1 của trạng thái xóa tạm!) đưa vào tất cả chân CLR\'. Trạng thái 6 chỉ lóe lên vài nano giây rồi về 0 ngay nên không tính vào 6 trạng thái ổn định.',
        points: [
          'Bẫy kinh điển giữa xóa bất đồng bộ vs đồng bộ tại trạng thái K: bất đồng bộ (Ripple CLR, IC 74161) xóa NGAY → MOD = K (0..K−1). Đồng bộ (IC 74163) chờ cạnh sau → có tính cả K → MOD = K + 1 (0..K).',
        ],
      },
    ],
    examTraps: [
      'Đếm kỹ chiều đếm xuống: nếu Q\' nối CLK cạnh xuống và cắt tại 1011 (11) từ 0→15→14→13→12→(11 xóa về 0), hãy liệt kê từng số ra giấy để đếm chuẩn số trạng thái ổn định!',
      'Đề gốc đôi khi vẽ thiếu nhãn VCC nối các chân J, K — cứ hiểu trong mạch đếm Ripple chuẩn thì J = K = 1.',
    ],
  },
  {
    id: 'lesson-7-sync',
    order: 7,
    chapter: 'ch6',
    stageId: 'stage-7-sync',
    topics: ['Bộ đếm đồng bộ'],
    title: 'Bài 7: Bộ đếm đồng bộ & Quy trình 5 bước tự luận 2 điểm',
    shortTitle: 'Bộ đếm đồng bộ',
    readMinutes: 4,
    introAnalogy:
      'Khác với trò "chuyền tin" chậm chạp của Ripple, bộ đếm đồng bộ giống dàn nhạc có 1 nhạc trưởng: mọi Flip-Flop nối CHUNG 1 dây CLK, nghe hiệu lệnh cùng một lúc nên vừa nhanh vừa tạo được bất kỳ dãy số nào bạn thích!',
    sections: [
      {
        heading: '1. Đặc điểm ăn điểm trắc nghiệm của bộ đếm đồng bộ',
        explanation:
          'Do dùng chung 1 đường CLK, tất cả FF đổi trạng thái đồng thời:',
        points: [
          'Tốc độ cao hơn hẳn Ripple (độ trễ chỉ tính 1 tầng FF + 1 tầng cổng logic).',
          'Chiều đếm (Lên/Xuống) KHÔNG phụ thuộc cạnh lên hay cạnh xuống — muốn đếm kiểu gì là do mạch logic nối vào J/K/D/T quyết định.',
          'Nếu chuỗi đếm có 1 số lặp lại 2 lần nhưng dẫn tới 2 số tiếp theo khác nhau (ví dụ ...3→5... và ...3→4...), không thể thiết kế trực tiếp mà phải mã hóa trạng thái phụ (máy Moore).',
        ],
      },
      {
        heading: '2. Quy trình 5 bước vàng để ăn điểm từng phần (Tự luận 2 điểm)',
        explanation:
          'Kể cả khi bí lúc rút gọn bìa K trong phòng thi, cứ viết đúng 5 bước này bạn vẫn ăn chắc điểm từng phần:',
        diagramText: `Bước 1: Vẽ sơ đồ vòng trạng thái (ví dụ 0 → 1 → 2 → 5 → 4 → 6 → 0)
Bước 2: Chọn số FF tối thiểu (2ᴺ ≥ số trạng thái) & loại FF đề yêu cầu
Bước 3: Lập bảng chuyển trạng thái (Q → Q⁺) + tra bảng kích thích (T/J/K/D)
Bước 4: Vẽ bìa Karnaugh rút gọn từng biểu thức ngõ vào
Bước 5: Vẽ mạch hoàn chỉnh & thử lại với 2 trạng thái (cuối chu trình + thừa)`,
        example:
          'Thử bước 3 với FF-T (siêu dễ: bit ĐỔI ghi 1, bit GIỮ ghi 0):\n• 001 (1) → 010 (2): Q2 giữ, Q1 đổi, Q0 đổi  ⇒  T2=0, T1=1, T0=1\n• 010 (2) → 101 (5): cả 3 bit đều đổi       ⇒  T2=1, T1=1, T0=1.',
      },
    ],
    examTraps: [
      'Đọc kỹ câu hỏi về trạng thái thừa: nếu đề KHÔNG ràng buộc thì đánh X (Don\'t care) cho gọn mạch; nếu đề bắt "khi rơi vào trạng thái thừa phải về 0" thì bắt buộc ghi Q⁺ = 000, KHÔNG được đánh X!',
      'Phân biệt bộ đếm đồng bộ 3-bit quen thuộc: JA=KA=1, JB=KB=A, JC=KC=A·B chính là bộ đếm lên 0→7 (đề 2019–2020 và 2025–2026 đều ra!).',
    ],
  },
  {
    id: 'lesson-8-register',
    order: 8,
    chapter: 'ch6',
    stageId: 'stage-8-register',
    topics: ['Thanh ghi (Register)'],
    title: 'Bài 8: Thanh ghi dịch (SISO..PIPO) & Mạch Detect',
    shortTitle: 'Thanh ghi dịch',
    readMinutes: 3,
    introAnalogy:
      'Thanh ghi 4-bit giống một băng chuyền có 4 chiếc ghế (Q0 → Q1 → Q2 → Q3). Mỗi lần bấm xung CLK, người ngồi ở ghế sau nhích sang ghế kế tiếp để nhường ghế đầu cho bit mới bước vào.',
    sections: [
      {
        heading: '1. Nhớ tên 4 loại thanh ghi trong 5 giây',
        explanation:
          'Chỉ cần dịch đúng 2 chữ cái: S = Serial (nối tiếp — đi từng bit một), P = Parallel (song song — vào/ra cả cụm cùng lúc).',
        diagramText: `Chữ đầu = cách NẠP (In)  |  Chữ sau = cách ĐỌC (Out)
  • SISO : Vào nối tiếp  (4 xung) → Ra nối tiếp  (tạo trễ số)
  • SIPO : Vào nối tiếp  (4 xung) → Ra song song (gom bit thành byte)
  • PISO : Vào song song (1 xung) → Ra nối tiếp  (đẩy dữ liệu đi xa)
  • PIPO : Vào song song (1 xung) → Ra song song (lưu tạm cả 4 bit)`,
        points: [
          'Chân điều khiển SH/LD\' trên thanh ghi PISO: nhớ quy tắc vòng tròn! SH không có dấu nháy → mức 1 là Dịch (Shift); LD\' có dấu nháy → mức 0 là Nạp song song (Load).',
        ],
      },
      {
        heading: '2. Tuyệt chiêu giải bài dò chuỗi bit (Detect)',
        explanation:
          'Đây là dạng câu rất hay xuất hiện ở đề cuối kỳ (như đề CK 3 HK2 2018–2019). Bí kíp nằm ở chỗ: bit đi vào ĐẦU TIÊN sẽ đi được XA NHẤT (tới ghế Q3 sau 4 xung).',
        example:
          'Đề cho thanh ghi dịch D0 → D1 → D2 → D3 và ngõ ra Detect = Q0\' · Q1\' · Q2 · Q3\'. Hỏi đưa chuỗi bit nào vào (bit đầu viết bên trái)?\n• Bước 1: Cho Detect = 1 → cần Q0 = 0, Q1 = 0, Q2 = 1, Q3 = 0.\n• Bước 2: Đọc ngược từ Q3 về Q0 → chuỗi cần nạp lần lượt là 0, 1, 0, 0 (tức 0100).',
      },
    ],
    examTraps: [
      'Cẩn thận hướng dịch trong đề: nếu đề vẽ dịch trái Q3 → Q2 → Q1 → Q0 thì bit đầu tiên lại nằm ở Q0! Luôn kiểm tra mũi tên nối từ Q nào sang D nào.',
      'Để nạp 4-bit vào SISO/SIPO cần 4 xung CLK, nhưng với PISO/PIPO chỉ cần đúng 1 xung CLK.',
    ],
  },
];

export function findLessonByTopic(topic: string): TheoryLesson {
  return (
    THEORY_LESSONS.find((l) => l.topics.includes(topic)) ?? THEORY_LESSONS[0]
  );
}
