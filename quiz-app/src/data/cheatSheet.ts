import type { CheatSheetSection } from './types';

export const CHEAT_SHEET_SECTIONS: CheatSheetSection[] = [
  {
    id: 'cs-ff',
    title: 'Bảng đặc tính, kích thích & chuyển đổi Flip-Flop',
    chapter: 'ch6',
    summary: 'Nhóm công thức bắt buộc thuộc lòng để làm cả 14 câu trắc nghiệm lẫn bài tự luận 2 điểm.',
    formulas: [
      { label: 'FF-D', expr: 'Q⁺ = D', note: 'Nạp trực tiếp dữ liệu tại cạnh clock' },
      { label: 'FF-T', expr: 'Q⁺ = T ⊕ Q = T·Q\' + T\'·Q', note: 'T=0 giữ nguyên, T=1 đảo trạng thái' },
      { label: 'FF-JK', expr: 'Q⁺ = J·Q\' + K\'·Q', note: '00 giữ | 01 reset | 10 set | 11 đảo' },
      { label: 'FF-SR', expr: 'Q⁺ = S + R\'·Q', note: 'Ràng buộc S·R = 0 (11 cấm)' },
    ],
    tables: [
      {
        title: 'Bảng kích thích chuẩn (Excitation Table)',
        headers: ['Q(t)', 'Q(t+1)', 'D', 'T', 'J', 'K', 'S', 'R'],
        rows: [
          ['0', '0', '0', '0', '0', 'X', '0', 'X'],
          ['0', '1', '1', '1', '1', 'X', '1', '0'],
          ['1', '0', '0', '1', 'X', '1', '0', '1'],
          ['1', '1', '1', '0', 'X', '0', 'X', '0'],
        ],
      },
      {
        title: 'Chuyển đổi giữa các loại Flip-Flop',
        headers: ['Chuyển đổi', 'Phương trình ngõ vào'],
        rows: [
          ['JK → T', 'J = T,  K = T'],
          ['JK → D', 'J = D,  K = D\''],
          ['SR → JK', 'S = J·Q\',  R = K·Q'],
          ['D → T', 'D = T ⊕ Q = T\'·Q + T·Q\''],
          ['D → JK', 'D = J·Q\' + K\'·Q'],
        ],
      },
    ],
    tips: [
      'CLK có vòng tròn: kích cạnh xuống (↓). PR\'/CLR\' có vòng tròn hoặc dấu nháy: tích cực mức thấp (0).',
      'Reset bất đồng bộ đi vào chân CLR (tác động ngay); Reset đồng bộ đi qua ngõ D/MUX (chờ cạnh CLK).',
    ],
  },
  {
    id: 'cs-counter',
    title: 'Bộ đếm bất đồng bộ (Ripple) & đồng bộ',
    chapter: 'ch6',
    formulas: [
      { label: 'Số FF tối thiểu', expr: 'N = ⌈log₂(MOD)⌉  (2ᴺ ≥ MOD)' },
      { label: 'Tần số ngõ ra chu trình', expr: 'f_out = f_in / MOD', note: 'Ripple đủ: Qₖ có f / 2ᵏ⁺¹, duty 50%' },
      { label: 'Điều kiện trễ Ripple', expr: 'T_clk ≥ N × t_pd  ⇔  f_max = 1 / (N × t_pd)' },
      { label: 'Trạng thái sau K xung', expr: 'S_mới = (S_cũ + K) mod MOD', note: 'Áp dụng cho bộ đếm lên đủ vòng' },
    ],
    tables: [
      {
        title: 'Quy tắc đấu dây bộ đếm bất đồng bộ (Up / Down)',
        headers: ['Dây nối từ tầng trước → CLK sau', 'FF cạnh xuống (↓)', 'FF cạnh lên (↑)'],
        rows: [
          ['Q → CLK sau', 'Đếm lên (Up)', 'Đếm xuống (Down)'],
          ['Q\' → CLK sau', 'Đếm xuống (Down)', 'Đếm lên (Up)'],
        ],
      },
      {
        title: 'So sánh xóa/nạp bất đồng bộ vs đồng bộ tại trạng thái K',
        headers: ['Loại chân xóa', 'Thời điểm về 0', 'Chu trình', 'Hệ số MOD'],
        rows: [
          ['Bất đồng bộ (Ripple CLR, 74161 CLR)', 'Xóa ngay, K không tính', '0 → K−1', 'K'],
          ['Đồng bộ (74163 CLR, LOAD)', 'Chờ cạnh kế, K có tính', '0 → K', 'K + 1'],
        ],
      },
    ],
    tips: [
      'Với bộ đếm đồng bộ: tất cả FF chung CLK, chiều đếm KHÔNG phụ thuộc cạnh lên hay cạnh xuống.',
      'Chuỗi đếm có trạng thái lặp lại 2 lần với ngõ ra kế khác nhau thì KHÔNG thiết kế trực tiếp được (phải mã hóa trạng thái riêng).',
    ],
  },
  {
    id: 'cs-adder',
    title: 'Mạch tính toán số học, CLA & Cờ tràn',
    chapter: 'ch5',
    formulas: [
      { label: 'Half Adder (HA)', expr: 'S = x ⊕ y ;  C = x·y', note: '2 ngõ vào, dùng được ở LSB' },
      { label: 'Full Adder (FA)', expr: 'S = x ⊕ y ⊕ cᵢ ;  cᵢ₊₁ = xy + cᵢ(x + y)', note: '1 FA = 2 HA + 1 OR' },
      { label: 'CLA Generate / Propagate', expr: 'gᵢ = xᵢ·yᵢ ;  pᵢ = xᵢ + yᵢ ;  cᵢ₊₁ = gᵢ + pᵢ·cᵢ' },
      { label: 'Độ trễ CR vs CLA (slide)', expr: 'CR: 2n + 1 cổng  |  CLA: 4 cổng', note: 'CLA bị giới hạn bởi Fan-in khi n lớn' },
      { label: 'Phép trừ bù 2', expr: 'X − Y = X + Y\' + 1', note: 'Add/Sub = 1 qua XOR với yᵢ và c₀ = 1' },
      { label: 'Cờ tràn số (Overflow)', expr: 'V = c_{n−1} ⊕ c_n', note: 'Cộng 2 số trái dấu không bao giờ tràn' },
    ],
  },
  {
    id: 'cs-ics',
    title: 'Các IC Chương 5 chuẩn UIT-CE & Shannon',
    chapter: 'ch5',
    tables: [
      {
        title: 'Tổng hợp IC thông dụng',
        headers: ['IC', 'Chức năng', 'Quy tắc quan trọng'],
        rows: [
          ['74x139', '2 bộ Decoder 2→4', 'G\' mức thấp (=0), ngõ ra Y\' mức thấp'],
          ['74x138', 'Decoder 3→8', 'Chạy khi G1=1, G2A_L=0, G2B_L=0; ngõ ra Y\' mức thấp'],
          ['74x151', 'MUX 8-to-1', '3 chân chọn C, B, A; 1 ngõ ra'],
          ['74180', 'Parity Generator/Checker', 'Even dùng XOR; Odd dùng XNOR; bắt lỗi lẻ bit'],
          ['74LS85', 'Comparator 4-bit', 'Dùng lẻ: nối A=BI = 1, A>BI = A<BI = 0; ghép 8-bit: thấp → cao'],
        ],
      },
    ],
    formulas: [
      { label: 'Khai triển Shannon', expr: 'f(w₁, w₂, ...) = w₁\'·f(0, w₂, ...) + w₁·f(1, w₂, ...)' },
      { label: 'Decoder mức cao', expr: 'F = Σm → OR các minterm', note: 'F = ΠM → NOR hoặc OR phần bù' },
      { label: 'Decoder mức thấp', expr: 'F = Σm → NAND các minterm', note: 'F = ΠM → AND các maxterm' },
    ],
  },
  {
    id: 'cs-reg',
    title: 'So sánh 4 loại Thanh ghi 4-bit',
    chapter: 'ch6',
    tables: [
      {
        title: 'S = Serial (nối tiếp) | P = Parallel (song song)',
        headers: ['Loại', 'Vào', 'Ra', 'Số xung nạp 4-bit', 'Ghi chú'],
        rows: [
          ['SISO', 'Nối tiếp', 'Nối tiếp', '4 xung', 'Tạo trễ số'],
          ['SIPO', 'Nối tiếp', 'Song song', '4 xung', 'Chuyển nối tiếp → song song'],
          ['PISO', 'Song song', 'Nối tiếp', '1 xung', 'SH/LD\' = 0 nạp; = 1 dịch'],
          ['PIPO', 'Song song', 'Song song', '1 xung', 'Lưu trữ thanh ghi song song'],
        ],
      },
    ],
  },
];
