import type { StudyDocItem } from './types';

export const STUDY_DOCS: StudyDocItem[] = [
  {
    id: 'doc-exam',
    title: 'Phân tích đề thi cuối kỳ PH002',
    subtitle: 'Tổng hợp xu hướng ra đề từ 8 video trên playlist Duong Computing (2017–2026) và đề cương sẵn có',
    sources: [
      'Playlist YouTube PH002 — Duong Computing (8 video cuối kỳ)',
      'DeCuong_OnThi_CuoiKy_MachSo.pdf (repo sẵn có)',
    ],
    blocks: [
      {
        heading: '1. Cấu trúc đề thi chuẩn (75–90 phút, không tài liệu)',
        paragraphs: [
          'Qua 7 đề thi cuối kỳ phân biệt (từ 2017 đến HK1 2025–2026), cấu trúc đề rất ổn định: 14 câu trắc nghiệm (7 điểm, 0,5 điểm/câu) và 2 bài tự luận (3 điểm). Trên 90% câu hỏi nằm trọn trong Chương 5 (Mạch tổ hợp) và Chương 6 (Mạch tuần tự).',
        ],
        table: {
          title: 'Danh sách các đề đã tổng hợp',
          headers: ['Đề thi', 'Cấu trúc', 'Trạng thái xác minh'],
          rows: [
            ['HK1 2025–2026 (Đề 101)', '14 TN + 2 TL', 'Khung hình 720p + giải lại đủ 14 câu'],
            ['HK1 2022–2023 (typ1)', '14 TN + 2 TL', '2 video trùng đề; xác minh 13/14 câu TN'],
            ['HK2 2021–2022 (typ1)', '14 TN + 2 TL', 'Xác minh 13/14 câu (Câu 7 lỗi MSB/LSB gốc)'],
            ['Năm học 2019–2020', '14 TN + 2 TL', 'Khung hình 720p đủ 14 câu (PDF sem1)'],
            ['HK2 2018–2019 (CK 3)', '14 TN + 2 TL', 'Transcript + đáp án CK 3 trong đề cương'],
            ['HK3 2018–2019 & 2017–2018', '14–18 TN + TL', 'Transcript (chọn lọc câu lý thuyết rõ ràng)'],
          ],
        },
      },
      {
        heading: '2. Hai bài Tự luận (3 điểm) xuất hiện đều đặn nhất',
        bullets: [
          'Bài 1 (1 điểm — Chương 5): Hiện thực hàm F = Σm(...) hoặc ΠM(...) bằng Decoder (3→8 hoặc ghép từ 2→4) kết hợp cổng NAND/OR/MUX, hoặc thiết kế Decoder 3→8 chỉ dùng NAND 2 ngõ vào.',
          'Bài 2 (2 điểm — Chương 6): Thiết kế bộ đếm đồng bộ theo chu trình tùy ý (MOD-13, 0→1→2→5→4→6→0, 1→7→2→6→3→5→4→1), dùng FF-T / FF-JK / FF-D hoặc trộn loại FF, xử lý trạng thái thừa về đúng trạng thái đề yêu cầu, kèm mạch phụ (parity chẵn hoặc bộ so sánh báo OVER/WARN).',
        ],
      },
      {
        heading: '3. Mẹo tránh mất điểm oan trong phòng thi',
        bullets: [
          'Luôn ghi rõ từng bước B1..B5 ở câu thiết kế bộ đếm đồng bộ (mỗi bước đều có điểm riêng dù kẹt bìa K).',
          'Kiểm tra lại biểu thức bằng 2 trạng thái: trạng thái cuối chu trình và 1 trạng thái thừa.',
          'Soi thật kỹ vòng tròn đảo (bubble) ở cổng NOR/NAND, chân CLK (cạnh xuống/lên), chân PR\'/CLR\' và chân EN của Decoder.',
        ],
      },
    ],
  },
  {
    id: 'doc-ch5',
    title: 'Tóm tắt trọng tâm Chương 5: Mạch tổ hợp',
    subtitle: 'Đối chiếu 3 bộ slide UIT-CE ([8]–[10]) và 5 video bài giảng Chương 5',
    sources: [
      '[8] Chương 5_Mach to hop-Nhan.pdf (32 trang)',
      '[9] Chương 5_Mach to hop (Tiep theo 1)-Nhan.pdf (28 trang)',
      '[10] Chương 5_Mach to hop (Tiep theo 2)-Nhan.pdf (49 trang)',
      '5 video Ch5 (xwWH5_93pJM, tImaBKlsSh4, 3A9yA8XxaMQ, A__98ZlA5WI, MWlUhZBDM_Q)',
    ],
    blocks: [
      {
        heading: '1. Mạch tính toán số học (HA, FA, Ripple, CLA, Cộng/Trừ)',
        bullets: [
          'Half Adder (2 vào, 2 ra): S = x ⊕ y, C = xy. Full Adder (3 vào, 2 ra): ghép từ 2 HA + 1 OR.',
          'Carry Ripple Adder: đơn giản nhưng chậm; độ trễ n·Δt (hoặc 2n+1 tầng cổng theo slide).',
          'Carry Look-Ahead Adder: gᵢ = xᵢyᵢ, pᵢ = xᵢ+yᵢ, độ trễ lý thuyết 4 cổng nhưng bị giới hạn bởi Fan-in khi n lớn.',
          'Mạch cộng/trừ bù 2 dùng XOR với Add/Sub và c₀ = Add/Sub. Cờ tràn Overflow = c_{n-1} ⊕ c_n.',
        ],
      },
      {
        heading: '2. Decoder, Encoder, MUX/DEMUX & Shannon',
        bullets: [
          'Decoder n→2ⁿ chuyển mã nhị phân sang 1-trong-2ⁿ. IC 74x138 (3→8) chạy khi G1=1, G2A_L=G2B_L=0, ngõ ra tích cực mức thấp.',
          'Encoder 2ⁿ→n làm ngược lại; Priority Encoder giải quyết trường hợp nhiều ngõ vào cùng tích cực bằng cách chọn ngõ ưu tiên cao nhất.',
          'MUX 2ⁿ:1 chọn 1 trong 2ⁿ đường vào; DEMUX 1:2ⁿ phân phối 1 đường vào ra 1 trong 2ⁿ ngõ ra.',
          'Định lý Shannon: f(w₁, w₂, ...) = w₁\'·f(0, ...) + w₁·f(1, ...). Tạo NOT từ MUX 2:1 bằng cách nối I0=1, I1=0.',
        ],
      },
      {
        heading: '3. Parity & Comparator 74LS85',
        bullets: [
          'Parity chẵn (XOR) đảm bảo tổng bit 1 luôn chẵn; Parity lẻ (XNOR) đảm bảo tổng bit 1 luôn lẻ. Chỉ phát hiện số lẻ bit lỗi.',
          '74LS85 so sánh từ MSB xuống LSB. Khi dùng đơn lẻ 4-bit nối A=BI=1, A>BI=A<BI=0; khi ghép 8-bit nối ngõ ra IC thấp sang ngõ nối chồng IC cao.',
        ],
      },
    ],
  },
  {
    id: 'doc-ch6',
    title: 'Tóm tắt trọng tâm Chương 6: Mạch tuần tự',
    subtitle: 'Đối chiếu 3 bộ slide UIT-CE ([11]–[13]) và 3 video bài giảng Chương 6',
    sources: [
      '[11] Chương 6_Mach tuan tu-Nhan.pdf (40 trang)',
      '[12] Chương 6_Mach tuan tu (tt-1).pdf (30 trang)',
      '[13] Chương 6_Mach tuan tu (tt-2)-Nhan.pdf (29 trang)',
      '3 video Ch6 (GWdVfpzaPXM, r5svSGS9DaM, DdGY2vgDxHo)',
    ],
    blocks: [
      {
        heading: '1. Latch vs Flip-Flop & Bảng kích thích',
        bullets: [
          'Latch nhạy theo mức (trong suốt khi C tích cực); Flip-Flop nhạy theo cạnh (Master–Slave, chỉ đổi tại ↑ hoặc ↓).',
          'Chốt SR bằng NAND tích cực mức 0 (cấm 00, giữ 11); chốt SR bằng NOR tích cực mức 1 (giữ 00, cấm 11).',
          'Ngõ PR/CLR bất đồng bộ ưu tiên hơn CLK. Chuyển đổi chuẩn: JK→T (J=K=T), JK→D (J=D, K=D\'), D→T (D=T⊕Q), SR→JK (S=JQ\', R=KQ).',
        ],
      },
      {
        heading: '2. Bộ đếm bất đồng bộ (Ripple) vs Đồng bộ',
        bullets: [
          'Ripple Counter: chỉ FF LSB nhận CLK ngoài. Chiều đếm phụ thuộc nối Q hay Q\' và cạnh ↑ hay ↓. Giới hạn tần số f_max = 1 / (N × t_pd).',
          'Thiết kế Ripple MOD < 2ᴺ (4 bước): xác định N → tìm trạng thái xóa tạm → rút gọn tín hiệu reset Z (NAND cho CLR\', AND cho CLR) → nối PR/CLR theo trạng thái sau reset.',
          'Bộ đếm đồng bộ: chung CLK, tốc độ cao, tạo chuỗi bất kỳ. Nếu có số lặp lại trong chuỗi (như MSSV 99520347), phải mã hóa trạng thái riêng (máy Moore).',
        ],
      },
      {
        heading: '3. Thanh ghi (Registers)',
        bullets: [
          'SISO & SIPO nạp nối tiếp từng bit (4 xung cho 4-bit).',
          'PISO & PIPO nạp song song đồng loạt chỉ trong 1 xung clock.',
          'Thanh ghi PISO dùng chân điều khiển SH/LD\': mức 0 nạp song song, mức 1 dịch nối tiếp.',
        ],
      },
    ],
  },
];
