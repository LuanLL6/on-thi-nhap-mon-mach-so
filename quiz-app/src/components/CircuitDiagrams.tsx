import React from 'react';
import type { DiagramId } from '../data/types';

export const DIAGRAM_IDS: ReadonlySet<DiagramId> = new Set<DiagramId>([
  'ex2526-q1-wave16',
  'ex2526-q5-mod14',
  'ex2526-q6-addsub',
  'ex2526-q9-sync3',
  'ex2526-q14-mux-nor',
  'ex2223-q1-jksr',
  'ex2223-q2-mux2',
  'ex2223-q5-dec24',
  'ex2223-q6-mod5',
  'ex2223-q9-wave-t',
  'ex2223-q13-dec-and',
  'ex2122-q1-mux4',
  'ex2122-q2-mux4-xnor',
  'ex2122-q3-ffsr',
  'ex2122-q4-ffjk',
  'ex2122-q5-dec-and',
  'ex2122-q6-sync-t',
  'ex2122-q9-wave-jk',
  'ex2122-q12-dec38-4opts',
  'ex2122-q13-down-mod5',
  'ex1920-q9-muxtree',
  'ex1920-q11-wave-t',
  'ch5-fa-from-ha',
  'ch5-74ls85-8bit',
  'ch6-sr-latch-nand',
  'ch6-async-mod6',
  'ch6-piso-register',
  'ch6-sync-ex3',
]);

const S = 'var(--svg-stroke)';
const W = 'var(--svg-wire)';
const F = 'var(--svg-fill)';
const A = 'var(--svg-accent)';
const T = 'var(--svg-text)';

function WavePath({
  levels,
  yHigh,
  yLow,
  x0,
  step,
  color = A,
}: {
  levels: (0 | 1)[];
  yHigh: number;
  yLow: number;
  x0: number;
  step: number;
  color?: string;
}) {
  if (levels.length === 0) return null;
  let d = `M ${x0} ${levels[0] ? yHigh : yLow}`;
  for (let i = 1; i < levels.length; i++) {
    const x = x0 + i * step;
    const prevY = levels[i - 1] ? yHigh : yLow;
    const nextY = levels[i] ? yHigh : yLow;
    if (prevY !== nextY) d += ` L ${x} ${prevY} L ${x} ${nextY}`;
    else d += ` L ${x} ${nextY}`;
  }
  d += ` L ${x0 + levels.length * step} ${levels[levels.length - 1] ? yHigh : yLow}`;
  return <path d={d} fill="none" stroke={color} strokeWidth="2.2" />;
}

function TimingFrame({
  title,
  edges,
  rows,
  x0 = 56,
  step = 48,
}: {
  title: string;
  edges: number;
  rows: { label: string; levels?: (0 | 1)[]; color?: string; note?: string }[];
  x0?: number;
  step?: number;
}) {
  const width = x0 + (edges + 1) * step + 28;
  const height = 44 + (rows.length + 1) * 38;
  // Build clock with rising edge at x0 + (k + 0.5)*step? No, align edge k+1 at x0 + (k+1)*step.
  const clkPoints: string[] = [`M ${x0} 58`];
  for (let k = 0; k < edges; k++) {
    const ex = x0 + (k + 1) * step;
    const mid = ex - step / 2;
    clkPoints.push(`L ${mid} 58 L ${mid} 58 L ${ex} 58 L ${ex} 38 L ${ex + step / 2} 38 L ${ex + step / 2} 58`);
  }
  clkPoints.push(`L ${x0 + (edges + 1) * step} 58`);

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto max-h-[260px]" role="img" aria-label={title}>
      <text x="12" y="18" fontSize="11" fill={T} fontWeight="600">{title}</text>
      {/* Vertical edge guides */}
      {Array.from({ length: edges }, (_, k) => {
        const ex = x0 + (k + 1) * step;
        return (
          <g key={k}>
            <line x1={ex} y1="26" x2={ex} y2={height - 12} stroke={W} strokeWidth="1" strokeDasharray="3 3" opacity="0.55" />
            <text x={ex} y="32" fontSize="11" fill={A} textAnchor="middle" fontWeight="700">{k + 1}</text>
            <polygon points={`${ex},44 ${ex - 4},52 ${ex + 4},52`} fill={A} />
          </g>
        );
      })}
      {/* CLK row */}
      <text x="12" y="53" fontSize="12" fill={T} fontWeight="700" fontFamily="monospace">CLK</text>
      <path d={clkPoints.join(' ')} fill="none" stroke={S} strokeWidth="2" />
      {/* Signal rows */}
      {rows.map((r, idx) => {
        const baseY = 96 + idx * 38;
        return (
          <g key={r.label}>
            <text x="12" y={baseY - 4} fontSize="12" fill={T} fontWeight="700" fontFamily="monospace">{r.label}</text>
            {r.levels ? (
              <WavePath levels={r.levels} yHigh={baseY - 18} yLow={baseY + 2} x0={x0} step={step / 2} color={r.color ?? A} />
            ) : (
              <g>
                <line x1={x0} y1={baseY + 2} x2={x0 + step * 0.85} y2={baseY + 2} stroke={r.color ?? '#047857'} strokeWidth="2.4" />
                <text x={x0 + step * 1.1} y={baseY} fontSize="11" fill={W} fontStyle="italic">{r.note ?? 'Ban đầu = 0 (tự suy luận tại các cạnh ↑)'}</text>
              </g>
            )}
          </g>
        );
      })}
    </svg>
  );
}

function FlipFlopBox({
  x,
  y,
  w = 62,
  h = 74,
  topL,
  botL,
  topR,
  botR,
  fallingEdge = true,
  clrBubble = false,
  showClr = false,
  clrLabel = 'CLR',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  topL: string;
  botL: string;
  topR: string;
  botR: string;
  fallingEdge?: boolean;
  clrBubble?: boolean;
  showClr?: boolean;
  clrLabel?: string;
}) {
  const clkY = y + h / 2;
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx="3" fill={F} stroke={S} strokeWidth="2" />
      <text x={x + 6} y={y + 18} fontSize="11" fill={T} fontWeight="600" fontFamily="monospace">{topL}</text>
      <text x={x + 6} y={y + h - 10} fontSize="11" fill={T} fontWeight="600" fontFamily="monospace">{botL}</text>
      <text x={x + w - 6} y={y + 18} fontSize="11" fill={T} textAnchor="end" fontWeight="600" fontFamily="monospace">{topR}</text>
      <text x={x + w - 6} y={y + h - 10} fontSize="11" fill={T} textAnchor="end" fontWeight="600" fontFamily="monospace">{botR}</text>
      <polygon points={`${x},${clkY - 5} ${x + 9},${clkY} ${x},${clkY + 5}`} fill="none" stroke={S} strokeWidth="1.6" />
      {fallingEdge && <circle cx={x - 4} cy={clkY} r="3.5" fill={F} stroke={S} strokeWidth="1.6" />}
      {showClr && (
        <>
          <text x={x + w / 2} y={y + h - 4} fontSize="9.5" fill={T} textAnchor="middle" fontFamily="monospace">{clrLabel}</text>
          {clrBubble && <circle cx={x + w / 2} cy={y + h + 4} r="3.5" fill={F} stroke={S} strokeWidth="1.6" />}
        </>
      )}
    </g>
  );
}

function MuxBox({
  x,
  y,
  w = 64,
  h = 92,
  inputs,
  sel,
  outLabel = 'F',
  title = 'MUX',
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  inputs: { label: string; wire: string }[];
  sel: string;
  outLabel?: string;
  title?: string;
}) {
  const gap = h / (inputs.length + 1);
  return (
    <g>
      <polygon
        points={`${x},${y} ${x + w},${y + 12} ${x + w},${y + h - 12} ${x},${y + h}`}
        fill={F}
        stroke={S}
        strokeWidth="2"
      />
      <text x={x + w / 2} y={y + h / 2 + 4} fontSize="10.5" fill={A} textAnchor="middle" fontWeight="700">{title}</text>
      {inputs.map((inp, i) => {
        const iy = y + gap * (i + 1);
        return (
          <g key={inp.label}>
            <line x1={x - 28} y1={iy} x2={x} y2={iy} stroke={W} strokeWidth="1.8" />
            <text x={x + 6} y={iy + 3.5} fontSize="10" fill={T} fontFamily="monospace">{inp.label}</text>
            <text x={x - 32} y={iy + 4} fontSize="11" fill={T} textAnchor="end" fontWeight="600" fontFamily="monospace">{inp.wire}</text>
          </g>
        );
      })}
      <line x1={x + w} y1={y + h / 2} x2={x + w + 28} y2={y + h / 2} stroke={W} strokeWidth="1.8" />
      <text x={x + w + 33} y={y + h / 2 + 4} fontSize="12" fill={T} fontWeight="700" fontFamily="monospace">{outLabel}</text>
      <line x1={x + w / 2} y1={y + h - 6} x2={x + w / 2} y2={y + h + 22} stroke={W} strokeWidth="1.8" />
      <text x={x + w / 2} y={y + h + 35} fontSize="11" fill={A} textAnchor="middle" fontWeight="700" fontFamily="monospace">{sel}</text>
    </g>
  );
}

export const CircuitDiagram: React.FC<{ id: DiagramId }> = ({ id }) => {
  switch (id) {
    case 'ex2526-q1-wave16':
      return (
        <svg viewBox="0 0 560 118" className="w-full h-auto max-h-[180px]" role="img" aria-label="Bộ đếm lên MOD-16">
          <rect x="8" y="8" width="544" height="102" rx="8" fill={F} stroke={S} strokeWidth="1.2" opacity="0.5" />
          <text x="20" y="28" fontSize="12" fill={T} fontWeight="700">Chu trình bộ đếm lên bất đồng bộ 4-bit (MOD-16, D là MSB, A là LSB)</text>
          <text x="20" y="52" fontSize="11" fill={W} fontFamily="monospace">
            CLK: 1(0001) → 2(0010) → ... → 5(0101) → ... → 15(1111) → 16(0000 quay vòng!)
          </text>
          <g transform="translate(20, 68)">
            {Array.from({ length: 16 }, (_, i) => (
              <g key={i} transform={`translate(${i * 32.5}, 0)`}>
                <rect x="0" y="0" width="30" height="28" rx="4" fill={i === 5 || i === 0 ? A : F} stroke={S} strokeWidth="1.2" />
                <text x="15" y="18" fontSize="10.5" textAnchor="middle" fontWeight="700" fontFamily="monospace" fill={i === 5 || i === 0 ? '#FFFFFF' : T}>
                  {i.toString(2).padStart(4, '0')}
                </text>
              </g>
            ))}
          </g>
        </svg>
      );

    case 'ex2526-q5-mod14':
      return (
        <svg viewBox="0 0 560 176" className="w-full h-auto max-h-[224px]" role="img" aria-label="Bộ đếm bất đồng bộ MOD-14">
          <text x="54" y="24" fontSize="10.5" fill={A} fontWeight="600">Tất cả J = K = 1 (VCC)</text>
          <FlipFlopBox x={54} y={40} topL="J" botL="K" topR="A" botR="A'" showClr clrBubble clrLabel="CLR'" />
          <FlipFlopBox x={158} y={40} topL="J" botL="K" topR="B" botR="B'" showClr clrBubble clrLabel="CLR'" />
          <FlipFlopBox x={262} y={40} topL="J" botL="K" topR="C" botR="C'" showClr clrBubble clrLabel="CLR'" />
          <FlipFlopBox x={366} y={40} topL="J" botL="K" topR="D" botR="D'" showClr clrBubble clrLabel="CLR'" />
          {/* Clock in on A (left) */}
          <line x1="8" y1="77" x2="46.5" y2="77" stroke={A} strokeWidth="2" />
          <text x="27" y="69" fontSize="10" fill={A} textAnchor="middle" fontWeight="700" fontFamily="monospace">32 kHz</text>
          <text x="27" y="92" fontSize="10" fill={A} textAnchor="middle" fontWeight="700">CLK</text>
          {/* Ripple Q -> CLK left-to-right */}
          <path d="M 116 58 L 136 58 L 136 77 L 150.5 77" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 220 58 L 240 58 L 240 77 L 254.5 77" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 324 58 L 344 58 L 344 77 L 358.5 77" fill="none" stroke={W} strokeWidth="1.8" />
          {/* Overhead taps from B, C, D to NAND gate on right */}
          <circle cx="240" cy="58" r="2.6" fill={W} />
          <circle cx="344" cy="58" r="2.6" fill={W} />
          <path d="M 240 58 L 240 12 L 456 12 L 456 42 L 468 42" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 344 58 L 344 22 L 448 22 L 448 52 L 468 52" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 428 58 L 442 58 L 442 62 L 468 62" fill="none" stroke={W} strokeWidth="1.6" />
          {/* NAND gate (clear of CLR' bus) */}
          <text x="488" y="28" fontSize="9.5" fill={T} textAnchor="middle" fontWeight="700">NAND</text>
          <path d="M 468 34 L 486 34 A 18 18 0 0 1 486 70 L 468 70 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="485" y="56" fontSize="11" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <circle cx="508" cy="52" r="4" fill={F} stroke={A} strokeWidth="1.8" />
          {/* NAND output cleanly routed below all FFs to CLR' bubbles */}
          <path d="M 512 52 L 534 52 L 534 138 L 85 138 L 85 121.5" fill="none" stroke={A} strokeWidth="1.8" />
          <line x1="189" y1="138" x2="189" y2="121.5" stroke={A} strokeWidth="1.8" />
          <circle cx="189" cy="138" r="2.6" fill={A} />
          <line x1="293" y1="138" x2="293" y2="121.5" stroke={A} strokeWidth="1.8" />
          <circle cx="293" cy="138" r="2.6" fill={A} />
          <line x1="397" y1="138" x2="397" y2="121.5" stroke={A} strokeWidth="1.8" />
          <circle cx="397" cy="138" r="2.6" fill={A} />
          <text x="280" y="160" fontSize="10.5" fill={A} textAnchor="middle" fontWeight="600">
            A là LSB (nhận 32 kHz), D là MSB · Reset về 0000 khi DCBA = 1110 (14₁₀)
          </text>
        </svg>
      );

    case 'ex2526-q6-addsub':
      return (
        <svg viewBox="0 0 480 175" className="w-full h-auto max-h-[210px]" role="img" aria-label="Mạch cộng trừ n-bit">
          {/* Add/Sub line */}
          <line x1="400" y1="24" x2="140" y2="24" stroke={A} strokeWidth="2" />
          <line x1="400" y1="24" x2="400" y2="102" stroke={A} strokeWidth="2" />
          <line x1="400" y1="102" x2="360" y2="102" stroke={A} strokeWidth="2" />
          <text x="406" y="28" fontSize="11.5" fill={A} fontWeight="700">Add/Sub</text>
          {/* 3 XOR gates */}
          {[140, 240, 320].map((cx, i) => (
            <g key={cx}>
              <line x1={cx - 8} y1="24" x2={cx - 8} y2="48" stroke={A} strokeWidth="1.6" />
              <line x1={cx + 8} y1="28" x2={cx + 8} y2="48" stroke={W} strokeWidth="1.6" />
              <text x={cx + 8} y="19" fontSize="10.5" fill={T} textAnchor="middle" fontFamily="monospace">
                {i === 0 ? 'yₙ₋₁' : i === 1 ? 'y₁' : 'y₀'}
              </text>
              <path d={`M ${cx - 16} 48 Q ${cx} 56 ${cx + 16} 48`} fill="none" stroke={S} strokeWidth="1.6" />
              <path d={`M ${cx - 16} 53 Q ${cx} 61 ${cx + 16} 53 Q ${cx + 12} 72 ${cx} 76 Q ${cx - 12} 72 ${cx - 16} 53 Z`} fill={F} stroke={S} strokeWidth="1.8" />
              <line x1={cx} y1="76" x2={cx} y2="96" stroke={W} strokeWidth="1.6" />
            </g>
          ))}
          <text x="190" y="62" fontSize="13" fill={W} textAnchor="middle">...</text>
          {/* n-bit adder block */}
          <polygon points="85,96 360,96 340,136 105,136" fill={F} stroke={S} strokeWidth="2" />
          <text x="222" y="121" fontSize="13" fill={T} textAnchor="middle" fontWeight="700">n-bit Adder</text>
          {/* X inputs */}
          <text x="112" y="90" fontSize="10.5" fill={T} fontFamily="monospace">xₙ₋₁</text>
          <text x="214" y="90" fontSize="10.5" fill={T} fontFamily="monospace">x₁</text>
          <text x="292" y="90" fontSize="10.5" fill={T} fontFamily="monospace">x₀</text>
          <text x="366" y="114" fontSize="11" fill={A} fontFamily="monospace">c₀</text>
          <text x="58" y="114" fontSize="11" fill={T} fontFamily="monospace">cₙ</text>
          <line x1="78" y1="110" x2="96" y2="110" stroke={W} strokeWidth="1.6" />
          {/* S outputs */}
          {[140, 240, 320].map((cx, i) => (
            <g key={cx}>
              <line x1={cx} y1="136" x2={cx} y2="156" stroke={W} strokeWidth="1.6" />
              <text x={cx} y="169" fontSize="10.5" fill={T} textAnchor="middle" fontFamily="monospace">
                {i === 0 ? 'sₙ₋₁' : i === 1 ? 's₁' : 's₀'}
              </text>
            </g>
          ))}
        </svg>
      );

    case 'ex2526-q9-sync3':
      return (
        <svg viewBox="0 0 470 172" className="w-full h-auto max-h-[216px]" role="img" aria-label="Bộ đếm đồng bộ 3-bit JK">
          {/* Flip-Flops ordered left-to-right: A (LSB) -> B -> AND -> C (MSB) */}
          <FlipFlopBox x={60} y={42} topL="J" botL="K" topR="A" botR="A'" />
          <FlipFlopBox x={182} y={42} topL="J" botL="K" topR="B" botR="B'" />
          <FlipFlopBox x={354} y={42} topL="J" botL="K" topR="C" botR="C'" />
          {/* JA = KA = 1 bus left of A (clear of CLK bubble) */}
          <text x="30" y="25" fontSize="11" fill={A} textAnchor="middle" fontWeight="700">1</text>
          <path d="M 30 30 L 30 102 L 60 102" fill="none" stroke={A} strokeWidth="1.8" />
          <line x1="30" y1="60" x2="60" y2="60" stroke={A} strokeWidth="1.8" />
          <circle cx="30" cy="60" r="2.5" fill={A} />
          {/* A.Q -> JB, KB and top input of AND */}
          <line x1="122" y1="60" x2="182" y2="60" stroke={W} strokeWidth="1.8" />
          <circle cx="152" cy="60" r="2.6" fill={W} />
          <path d="M 152 60 L 152 102 L 182 102" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 152 60 L 152 20 L 266 20 L 266 52 L 280 52" fill="none" stroke={W} strokeWidth="1.6" />
          {/* B.Q -> bottom input of AND */}
          <path d="M 244 60 L 258 60 L 258 68 L 280 68" fill="none" stroke={W} strokeWidth="1.8" />
          {/* AND gate between B and C */}
          <path d="M 280 44 L 298 44 A 16 16 0 0 1 298 76 L 280 76 Z" fill={F} stroke={S} strokeWidth="1.8" />
          <text x="295" y="64" fontSize="10.5" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          {/* AND output -> JC, KC (strictly left-to-right, clear of CLK bubble) */}
          <line x1="314" y1="60" x2="354" y2="60" stroke={A} strokeWidth="1.8" />
          <circle cx="328" cy="60" r="2.6" fill={A} />
          <path d="M 328 60 L 328 102 L 354 102" fill="none" stroke={A} strokeWidth="1.8" />
          {/* C output stub */}
          <line x1="416" y1="60" x2="438" y2="60" stroke={W} strokeWidth="1.8" />
          <text x="444" y="64" fontSize="10.5" fill={T} fontWeight="700" fontFamily="monospace">MSB</text>
          {/* Common CLK bus along bottom */}
          <text x="12" y="141" fontSize="11" fill={T} fontWeight="700">CLK</text>
          <line x1="45" y1="137" x2="339" y2="137" stroke={S} strokeWidth="2" />
          <path d="M 45 137 L 45 79 L 52.5 79" fill="none" stroke={S} strokeWidth="1.6" />
          <path d="M 167 137 L 167 79 L 174.5 79" fill="none" stroke={S} strokeWidth="1.6" />
          <circle cx="167" cy="137" r="2.5" fill={S} />
          <path d="M 339 137 L 339 79 L 346.5 79" fill="none" stroke={S} strokeWidth="1.6" />
          {/* Equation labels */}
          <text x="91" y="160" fontSize="10.5" fill={A} fontWeight="600" textAnchor="middle">JA=KA = 1</text>
          <text x="213" y="160" fontSize="10.5" fill={A} fontWeight="600" textAnchor="middle">JB=KB = A</text>
          <text x="385" y="160" fontSize="10.5" fill={A} fontWeight="600" textAnchor="middle">JC=KC = A·B</text>
        </svg>
      );

    case 'ex2526-q14-mux-nor':
      return (
        <svg viewBox="0 0 420 150" className="w-full h-auto max-h-[190px]" role="img" aria-label="MUX 2:1 với cổng NOR">
          {/* z input */}
          <text x="18" y="42" fontSize="13" fill={T} fontWeight="700" fontFamily="monospace">z</text>
          <line x1="32" y1="38" x2="110" y2="38" stroke={W} strokeWidth="1.8" />
          {/* y input + NOT gate */}
          <text x="18" y="96" fontSize="13" fill={T} fontWeight="700" fontFamily="monospace">y</text>
          <line x1="32" y1="92" x2="54" y2="92" stroke={W} strokeWidth="1.8" />
          <polygon points="54,80 54,104 74,92" fill={F} stroke={S} strokeWidth="1.8" />
          <circle cx="78" cy="92" r="3.5" fill={F} stroke={S} strokeWidth="1.8" />
          {/* y' splits to NOR and MUX input 1 */}
          <line x1="82" y1="92" x2="245" y2="92" stroke={W} strokeWidth="1.8" />
          <path d="M 96 92 L 96 58 L 110 58" fill="none" stroke={W} strokeWidth="1.8" />
          <circle cx="96" cy="92" r="2.6" fill={W} />
          <text x="102" y="106" fontSize="10.5" fill={A} fontFamily="monospace">y'</text>
          {/* NOR gate */}
          <path d="M 106 30 Q 118 48 106 66 Q 140 66 156 48 Q 140 30 106 30 Z" fill={F} stroke={S} strokeWidth="2" />
          <circle cx="161" cy="48" r="4.2" fill={F} stroke={A} strokeWidth="2" />
          <text x="131" y="52" fontSize="9.5" fill={T} textAnchor="middle" fontWeight="700">NOR</text>
          <line x1="166" y1="48" x2="245" y2="48" stroke={W} strokeWidth="1.8" />
          {/* MUX 2:1 */}
          <polygon points="245,26 296,38 296,104 245,116" fill={F} stroke={S} strokeWidth="2" />
          <text x="255" y="52" fontSize="11" fill={T} fontWeight="700" fontFamily="monospace">0</text>
          <text x="255" y="96" fontSize="11" fill={T} fontWeight="700" fontFamily="monospace">1</text>
          {/* Select x */}
          <line x1="270" y1="32" x2="270" y2="12" stroke={A} strokeWidth="1.8" />
          <text x="270" y="9" fontSize="12" fill={A} textAnchor="middle" fontWeight="700" fontFamily="monospace">x</text>
          {/* Output f */}
          <line x1="296" y1="71" x2="345" y2="71" stroke={W} strokeWidth="2" />
          <text x="352" y="75" fontSize="13" fill={T} fontWeight="700" fontFamily="monospace">f</text>
        </svg>
      );

    case 'ex2223-q1-jksr':
      return (
        <svg viewBox="0 0 470 150" className="w-full h-auto max-h-[195px]" role="img" aria-label="Mạch JK và SR cạnh xuống">
          <FlipFlopBox x={110} y={24} topL="J" botL="K" topR="Q1" botR="Q1'" />
          <FlipFlopBox x={310} y={24} topL="S" botL="R" topR="Q0" botR="Q0'" />
          {/* XOR feeding J */}
          <path d="M 46 28 Q 54 42 46 56" fill="none" stroke={S} strokeWidth="1.6" />
          <path d="M 52 28 Q 60 42 52 56 Q 76 56 88 42 Q 76 28 52 28 Z" fill={F} stroke={S} strokeWidth="1.8" />
          <line x1="88" y1="42" x2="110" y2="42" stroke={W} strokeWidth="1.8" />
          {/* Q1 -> S */}
          <line x1="172" y1="42" x2="310" y2="42" stroke={W} strokeWidth="1.8" />
          {/* Q1' -> K, XOR, AND */}
          <path d="M 172 80 L 185 80 L 185 112 L 92 112 L 92 80 L 110 80" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 92 112 L 26 112 L 26 34 L 49 34" fill="none" stroke={W} strokeWidth="1.6" />
          {/* AND feeding R */}
          <path d="M 225 66 L 250 66 A 14 14 0 0 1 250 94 L 225 94 Z" fill={F} stroke={S} strokeWidth="1.8" />
          <text x="239" y="84" fontSize="10" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <path d="M 185 80 L 225 80" fill="none" stroke={W} strokeWidth="1.6" />
          <line x1="264" y1="80" x2="310" y2="80" stroke={W} strokeWidth="1.8" />
          {/* Q0 -> AND & XOR */}
          <path d="M 372 42 L 405 42 L 405 126 L 210 126 L 210 88 L 225 88" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 210 126 L 16 126 L 16 49 L 49 49" fill="none" stroke={W} strokeWidth="1.6" />
          {/* Labels */}
          <text x="235" y="143" fontSize="11" fill={A} textAnchor="middle" fontWeight="600">
            J = Q1' ⊕ Q0 | K = Q1' | S = Q1 | R = Q1'·Q0 | CLK chung cạnh xuống
          </text>
        </svg>
      );

    case 'ex2223-q2-mux2':
      return (
        <svg viewBox="0 0 320 138" className="w-full h-auto max-h-[175px]" role="img" aria-label="MUX 2:1">
          <MuxBox
            x={110}
            y={12}
            h={86}
            title="MUX 2:1"
            inputs={[
              { label: '0', wire: 'B' },
              { label: '1', wire: '1' },
            ]}
            sel="A"
            outLabel="Y"
          />
        </svg>
      );

    case 'ex2223-q5-dec24':
      return (
        <svg viewBox="0 0 320 136" className="w-full h-auto max-h-[180px]" role="img" aria-label="Khối giải mã 2 sang 4">
          <rect x="105" y="14" width="100" height="106" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="155" y="66" fontSize="12" fill={A} textAnchor="middle" fontWeight="700">?</text>
          <text x="112" y="34" fontSize="11" fill={T} fontFamily="monospace">I1</text>
          <text x="112" y="56" fontSize="11" fill={T} fontFamily="monospace">I0</text>
          <text x="112" y="102" fontSize="11" fill={T} fontFamily="monospace">EN</text>
          <line x1="65" y1="30" x2="105" y2="30" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="52" x2="105" y2="52" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="98" x2="105" y2="98" stroke={W} strokeWidth="1.8" />
          <text x="58" y="34" fontSize="11" fill={T} textAnchor="end" fontWeight="700">A</text>
          <text x="58" y="56" fontSize="11" fill={T} textAnchor="end" fontWeight="700">B</text>
          <text x="58" y="102" fontSize="11" fill={T} textAnchor="end" fontWeight="700">C</text>
          {[0, 1, 2, 3].map((i) => {
            const yy = 30 + i * 24;
            return (
              <g key={i}>
                <text x="198" y={yy + 4} fontSize="10.5" fill={T} textAnchor="end" fontFamily="monospace">O{i}</text>
                <line x1="205" y1={yy} x2="245" y2={yy} stroke={W} strokeWidth="1.8" />
                <text x="252" y={yy + 4} fontSize="11" fill={T} fontFamily="monospace">Y{i}</text>
              </g>
            );
          })}
        </svg>
      );

    case 'ex2223-q6-mod5':
      return (
        <svg viewBox="0 0 490 165" className="w-full h-auto max-h-[210px]" role="img" aria-label="Bộ đếm lên bất đồng bộ MOD-5">
          <FlipFlopBox x={45} y={22} topL="J" botL="K" topR="Q0" botR="Q0'" showClr clrLabel="CLR" />
          <FlipFlopBox x={170} y={22} topL="J" botL="K" topR="Q1" botR="Q1'" showClr clrLabel="CLR" />
          <FlipFlopBox x={295} y={22} topL="J" botL="K" topR="Q2" botR="Q2'" showClr clrLabel="CLR" />
          {/* Clock in on Q0 */}
          <line x1="12" y1="59" x2="41" y2="59" stroke={A} strokeWidth="2" />
          <text x="12" y="52" fontSize="10.5" fill={A} fontWeight="700">CLK</text>
          {/* Q -> CLK */}
          <path d="M 107 40 L 140 40 L 140 59 L 166 59" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 232 40 L 265 40 L 265 59 L 291 59" fill="none" stroke={W} strokeWidth="1.8" />
          {/* AND gate taking Q2 and Q0 */}
          <path d="M 386 38 L 414 38 A 18 18 0 0 1 414 74 L 386 74 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="401" y="60" fontSize="11" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <path d="M 357 40 L 386 48" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 122 40 L 122 10 L 372 10 L 372 64 L 386 64" fill="none" stroke={W} strokeWidth="1.6" />
          {/* Output to CLR (active high) */}
          <path d="M 432 56 L 452 56 L 452 128 L 76 128 L 76 96" fill="none" stroke={A} strokeWidth="1.8" />
          <line x1="201" y1="128" x2="201" y2="96" stroke={A} strokeWidth="1.8" />
          <line x1="326" y1="128" x2="326" y2="96" stroke={A} strokeWidth="1.8" />
          <text x="245" y="150" fontSize="11" fill={A} textAnchor="middle" fontWeight="600">
            Tất cả J = K = 1 | CLR mức cao nối AND(Q2, Q0) → xóa tại 101 (5)
          </text>
        </svg>
      );

    case 'ex2223-q9-wave-t':
      return (
        <TimingFrame
          title="Giản đồ xung FF-T kích cạnh lên (A = T, B = EN mức cao, C = Q)"
          edges={8}
          rows={[
            { label: 'A (T)', levels: [0, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0, 0, 0, 1, 1, 0, 0] },
            { label: 'B (EN)', levels: [0, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1], color: '#047857' },
            { label: 'C (Q)', note: 'Bắt đầu = 0 trước cạnh 1' },
          ]}
        />
      );

    case 'ex2223-q13-dec-and':
      return (
        <svg viewBox="0 0 380 140" className="w-full h-auto max-h-[180px]" role="img" aria-label="Decoder 2 sang 4 với AND">
          <rect x="88" y="16" width="110" height="106" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="143" y="64" fontSize="11" fill={A} textAnchor="middle" fontWeight="700">Decoder</text>
          <text x="143" y="79" fontSize="10.5" fill={T} textAnchor="middle">2→4</text>
          <text x="95" y="34" fontSize="10.5" fill={T} fontFamily="monospace">I1</text>
          <text x="95" y="58" fontSize="10.5" fill={T} fontFamily="monospace">I0</text>
          <text x="95" y="102" fontSize="10.5" fill={T} fontFamily="monospace">EN</text>
          <circle cx="84" cy="98" r="3.5" fill={F} stroke={S} strokeWidth="1.6" />
          <line x1="50" y1="30" x2="88" y2="30" stroke={W} strokeWidth="1.8" />
          <line x1="50" y1="54" x2="88" y2="54" stroke={W} strokeWidth="1.8" />
          <line x1="50" y1="98" x2="80" y2="98" stroke={W} strokeWidth="1.8" />
          <text x="44" y="34" fontSize="11" fill={T} textAnchor="end" fontWeight="700">A</text>
          <text x="44" y="58" fontSize="11" fill={T} textAnchor="end" fontWeight="700">B</text>
          <text x="44" y="102" fontSize="11" fill={A} textAnchor="end" fontWeight="700">0</text>
          {/* Y0..Y3 */}
          <text x="192" y="34" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y0</text>
          <text x="192" y="56" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y1</text>
          <text x="192" y="78" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y2</text>
          <text x="192" y="100" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y3</text>
          {/* AND with bubble inputs on Y0 and Y2 */}
          <path d="M 198 30 L 235 30 L 235 48 L 258 48" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 198 74 L 235 74 L 235 66 L 258 66" fill="none" stroke={W} strokeWidth="1.8" />
          <circle cx="262" cy="48" r="3.6" fill={F} stroke={A} strokeWidth="1.8" />
          <circle cx="262" cy="66" r="3.6" fill={F} stroke={A} strokeWidth="1.8" />
          <path d="M 266 39 L 290 39 A 18 18 0 0 1 290 75 L 266 75 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="281" y="61" fontSize="10.5" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <line x1="308" y1="57" x2="342" y2="57" stroke={W} strokeWidth="2" />
          <text x="348" y="61" fontSize="12" fill={T} fontWeight="700">F</text>
        </svg>
      );

    case 'ex2122-q1-mux4':
      return (
        <svg viewBox="0 0 360 175" className="w-full h-auto max-h-[210px]" role="img" aria-label="MUX 4:1 câu 1 HK2 2021-2022">
          <MuxBox
            x={130}
            y={12}
            w={78}
            h={126}
            title="MUX 4:1"
            inputs={[
              { label: '00', wire: '1' },
              { label: '01', wire: '1' },
              { label: '10', wire: 'A' },
              { label: '11', wire: "A'" },
            ]}
            sel="S1=A, S0=B"
            outLabel="F"
          />
        </svg>
      );

    case 'ex2122-q2-mux4-xnor':
      return (
        <svg viewBox="0 0 360 175" className="w-full h-auto max-h-[210px]" role="img" aria-label="MUX 4:1 XNOR">
          <MuxBox
            x={130}
            y={12}
            w={78}
            h={126}
            title="MUX 4:1"
            inputs={[
              { label: '00', wire: '1' },
              { label: '01', wire: '0' },
              { label: '10', wire: '0' },
              { label: '11', wire: '1' },
            ]}
            sel="S1=A, S0=B"
            outLabel="F"
          />
        </svg>
      );

    case 'ex2122-q3-ffsr':
      return (
        <svg viewBox="0 0 300 130" className="w-full h-auto max-h-[160px]" role="img" aria-label="Flip-Flop SR cạnh xuống">
          <FlipFlopBox x={112} y={24} w={76} h={84} topL="S" botL="R" topR="Q" botR="Q'" />
          <line x1="65" y1="42" x2="112" y2="42" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="98" x2="112" y2="98" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="66" x2="108" y2="66" stroke={A} strokeWidth="2" />
          <text x="58" y="46" fontSize="11.5" fill={T} textAnchor="end" fontWeight="700">A</text>
          <text x="58" y="102" fontSize="11.5" fill={T} textAnchor="end" fontWeight="700">B</text>
          <text x="58" y="70" fontSize="11" fill={A} textAnchor="end" fontWeight="700">CLK</text>
          <line x1="188" y1="42" x2="232" y2="42" stroke={W} strokeWidth="1.8" />
          <text x="238" y="46" fontSize="11.5" fill={T} fontWeight="700">Y</text>
        </svg>
      );

    case 'ex2122-q4-ffjk':
      return (
        <svg viewBox="0 0 300 130" className="w-full h-auto max-h-[160px]" role="img" aria-label="Flip-Flop JK cạnh xuống">
          <FlipFlopBox x={112} y={24} w={76} h={84} topL="J" botL="K" topR="Q" botR="Q'" />
          <line x1="65" y1="42" x2="112" y2="42" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="98" x2="112" y2="98" stroke={W} strokeWidth="1.8" />
          <line x1="65" y1="66" x2="108" y2="66" stroke={A} strokeWidth="2" />
          <text x="58" y="46" fontSize="11.5" fill={T} textAnchor="end" fontWeight="700">A</text>
          <text x="58" y="102" fontSize="11.5" fill={T} textAnchor="end" fontWeight="700">B</text>
          <text x="58" y="70" fontSize="11" fill={A} textAnchor="end" fontWeight="700">CLK</text>
          <line x1="188" y1="42" x2="232" y2="42" stroke={W} strokeWidth="1.8" />
          <text x="238" y="46" fontSize="11.5" fill={T} fontWeight="700">Y</text>
        </svg>
      );

    case 'ex2122-q5-dec-and':
      return (
        <svg viewBox="0 0 390 140" className="w-full h-auto max-h-[180px]" role="img" aria-label="Decoder 2 sang 4 với Y0' Y1' Y2'">
          <rect x="88" y="16" width="110" height="106" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="143" y="64" fontSize="11" fill={A} textAnchor="middle" fontWeight="700">Decoder</text>
          <text x="143" y="79" fontSize="10.5" fill={T} textAnchor="middle">2→4</text>
          <text x="95" y="34" fontSize="10.5" fill={T} fontFamily="monospace">I1</text>
          <text x="95" y="58" fontSize="10.5" fill={T} fontFamily="monospace">I0</text>
          <text x="95" y="102" fontSize="10.5" fill={T} fontFamily="monospace">EN</text>
          <line x1="50" y1="30" x2="88" y2="30" stroke={W} strokeWidth="1.8" />
          <line x1="50" y1="54" x2="88" y2="54" stroke={W} strokeWidth="1.8" />
          <line x1="50" y1="98" x2="88" y2="98" stroke={W} strokeWidth="1.8" />
          <text x="44" y="34" fontSize="11" fill={T} textAnchor="end" fontWeight="700">A</text>
          <text x="44" y="58" fontSize="11" fill={T} textAnchor="end" fontWeight="700">B</text>
          <text x="44" y="102" fontSize="11" fill={A} textAnchor="end" fontWeight="700">C=1</text>
          <text x="192" y="34" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y0</text>
          <text x="192" y="56" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y1</text>
          <text x="192" y="78" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y2</text>
          <text x="192" y="100" fontSize="10" fill={T} textAnchor="end" fontFamily="monospace">Y3</text>
          <line x1="198" y1="30" x2="258" y2="30" stroke={W} strokeWidth="1.8" />
          <line x1="198" y1="52" x2="258" y2="52" stroke={W} strokeWidth="1.8" />
          <line x1="198" y1="74" x2="258" y2="74" stroke={W} strokeWidth="1.8" />
          <circle cx="262" cy="30" r="3.6" fill={F} stroke={A} strokeWidth="1.8" />
          <circle cx="262" cy="52" r="3.6" fill={F} stroke={A} strokeWidth="1.8" />
          <circle cx="262" cy="74" r="3.6" fill={F} stroke={A} strokeWidth="1.8" />
          <path d="M 266 22 L 292 22 A 28 30 0 0 1 292 82 L 266 82 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="284" y="56" fontSize="11" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <line x1="320" y1="52" x2="352" y2="52" stroke={W} strokeWidth="2" />
          <text x="358" y="56" fontSize="12" fill={T} fontWeight="700">F</text>
        </svg>
      );

    case 'ex2122-q6-sync-t':
      return (
        <svg viewBox="0 0 460 132" className="w-full h-auto max-h-[175px]" role="img" aria-label="3 Flip-Flop T chung CLK">
          <FlipFlopBox x={50} y={18} topL="T" botL="" topR="Q0" botR="Q0'" fallingEdge={false} />
          <FlipFlopBox x={180} y={18} topL="T" botL="" topR="Q1" botR="Q1'" fallingEdge={false} />
          <FlipFlopBox x={310} y={18} topL="T" botL="" topR="Q2" botR="Q2'" fallingEdge={false} />
          <line x1="16" y1="112" x2="300" y2="112" stroke={A} strokeWidth="2.2" />
          <text x="12" y="106" fontSize="11" fill={A} fontWeight="700">CLK chung</text>
          <path d="M 38 112 L 38 55 L 50 55" fill="none" stroke={A} strokeWidth="1.8" />
          <path d="M 168 112 L 168 55 L 180 55" fill="none" stroke={A} strokeWidth="1.8" />
          <path d="M 298 112 L 298 55 L 310 55" fill="none" stroke={A} strokeWidth="1.8" />
          <text x="395" y="60" fontSize="10.5" fill={W}>Logic kết nối T0, T1, T2</text>
        </svg>
      );

    case 'ex2122-q9-wave-jk':
      return (
        <TimingFrame
          title="Giản đồ xung FF-JK kích cạnh lên (A = J, B = K, C = Q)"
          edges={7}
          rows={[
            { label: 'A (J)', levels: [1, 1, 1, 1, 1, 0, 0, 1, 1, 1, 1, 1, 1, 0, 0] },
            { label: 'B (K)', levels: [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0], color: '#047857' },
            { label: 'C (Q)', note: 'Bắt đầu = 0 trước cạnh 1' },
          ]}
        />
      );

    case 'ex2122-q12-dec38-4opts':
      return (
        <svg viewBox="0 0 632 186" className="w-full h-auto max-h-[240px]" role="img" aria-label="4 phương án ghép 2 Decoder 2→4 thành 3→8">
          {[
            { name: 'Hình 1', topBubble: false, topNot: false, botBubble: false, botNot: true },
            { name: 'Hình 2', topBubble: false, topNot: true, botBubble: false, botNot: true },
            { name: 'Hình 3', topBubble: true, topNot: false, botBubble: false, botNot: false },
            { name: 'Hình 4', topBubble: true, topNot: true, botBubble: false, botNot: true },
          ].map((opt, idx) => {
            const ox = idx * 158 + 6;
            return (
              <g key={opt.name} transform={`translate(${ox}, 6)`}>
                <rect x="0" y="0" width="146" height="170" rx="6" fill={F} stroke={S} strokeWidth="1.2" />
                <text x="73" y="159" fontSize="11.5" fill={A} textAnchor="middle" fontWeight="700">{opt.name}</text>
                {/* Top decoder Y0..Y3 */}
                <rect x="48" y="14" width="56" height="52" rx="3" fill="none" stroke={S} strokeWidth="1.6" />
                <text x="76" y="34" fontSize="8.5" fill={T} textAnchor="middle">2→4</text>
                <text x="76" y="45" fontSize="8" fill={W} textAnchor="middle">Y0..Y3</text>
                <text x="52" y="60" fontSize="7.5" fill={T} fontFamily="monospace">EN</text>
                {opt.topBubble && <circle cx="44" cy="57" r="3.2" fill={F} stroke={A} strokeWidth="1.6" />}
                {/* Bottom decoder Y4..Y7 */}
                <rect x="48" y="82" width="56" height="52" rx="3" fill="none" stroke={S} strokeWidth="1.6" />
                <text x="76" y="102" fontSize="8.5" fill={T} textAnchor="middle">2→4</text>
                <text x="76" y="113" fontSize="8" fill={W} textAnchor="middle">Y4..Y7</text>
                <text x="52" y="128" fontSize="7.5" fill={T} fontFamily="monospace">EN</text>
                {opt.botBubble && <circle cx="44" cy="125" r="3.2" fill={F} stroke={A} strokeWidth="1.6" />}
                {/* C wire */}
                <text x="9" y="61" fontSize="10" fill={T} fontWeight="700">C</text>
                <line x1="18" y1="57" x2={opt.topBubble ? 41 : 48} y2="57" stroke={W} strokeWidth="1.4" />
                <path d="M 22 57 L 22 125 L 48 125" fill="none" stroke={W} strokeWidth="1.4" />
                {opt.topNot && (
                  <g transform="translate(27, 51)">
                    <polygon points="0,0 0,12 10,6" fill={F} stroke={S} strokeWidth="1.3" />
                    <circle cx="12.5" cy="6" r="2.2" fill={F} stroke={S} strokeWidth="1.2" />
                  </g>
                )}
                {opt.botNot && (
                  <g transform="translate(27, 119)">
                    <polygon points="0,0 0,12 10,6" fill={F} stroke={S} strokeWidth="1.3" />
                    <circle cx="12.5" cy="6" r="2.2" fill={F} stroke={S} strokeWidth="1.2" />
                  </g>
                )}
                <text x="125" y="34" fontSize="7.5" fill={W} textAnchor="middle">A,B</text>
                <text x="125" y="44" fontSize="7.5" fill={W} textAnchor="middle">chung</text>
              </g>
            );
          })}
        </svg>
      );

    case 'ex2122-q13-down-mod5':
      return (
        <svg viewBox="0 0 560 175" className="w-full h-auto max-h-[220px]" role="img" aria-label="Bộ đếm xuống bất đồng bộ MOD-5">
          <FlipFlopBox x={35} y={24} topL="T=1" botL="" topR="Y1" botR="Y1'" showClr clrLabel="CLR" />
          <FlipFlopBox x={150} y={24} topL="T=1" botL="" topR="Y2" botR="Y2'" showClr clrLabel="CLR" />
          <FlipFlopBox x={265} y={24} topL="T=1" botL="" topR="Y3" botR="Y3'" showClr clrLabel="CLR" />
          <FlipFlopBox x={380} y={24} topL="T=1" botL="" topR="Y4" botR="Y4'" showClr clrLabel="CLR" />
          {/* Clock in on Y1 */}
          <line x1="8" y1="61" x2="31" y2="61" stroke={A} strokeWidth="2" />
          <text x="6" y="52" fontSize="9.5" fill={A} fontWeight="700">10 kHz</text>
          {/* Q' -> CLK next */}
          <path d="M 97 80 L 122 80 L 122 61 L 146 61" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 212 80 L 237 80 L 237 61 L 261 61" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 327 80 L 352 80 L 352 61 L 376 61" fill="none" stroke={W} strokeWidth="1.8" />
          {/* AND(Y2, Y3') */}
          <path d="M 465 32 L 492 32 A 18 18 0 0 1 492 68 L 465 68 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="480" y="54" fontSize="10.5" fill={T} textAnchor="middle" fontWeight="700">&amp;</text>
          <path d="M 212 42 L 222 42 L 222 12 L 456 12 L 456 42 L 465 42" fill="none" stroke={W} strokeWidth="1.5" />
          <path d="M 327 80 L 358 80 L 358 118 L 456 118 L 456 58 L 465 58" fill="none" stroke={W} strokeWidth="1.5" />
          {/* Output to all active-high CLR */}
          <path d="M 510 50 L 528 50 L 528 142 L 66 142 L 66 98" fill="none" stroke={A} strokeWidth="1.8" />
          <line x1="181" y1="142" x2="181" y2="98" stroke={A} strokeWidth="1.8" />
          <line x1="296" y1="142" x2="296" y2="98" stroke={A} strokeWidth="1.8" />
          <line x1="411" y1="142" x2="411" y2="98" stroke={A} strokeWidth="1.8" />
          <text x="275" y="164" fontSize="10.5" fill={A} textAnchor="middle" fontWeight="600">
            Q' → CLK (đếm xuống) | CLR mức cao nối AND(Y2, Y3')
          </text>
        </svg>
      );

    case 'ex1920-q9-muxtree':
      return (
        <svg viewBox="0 0 420 190" className="w-full h-auto max-h-[225px]" role="img" aria-label="Cây 3 MUX 2:1">
          <MuxBox x={90} y={10} w={54} h={68} title="MUX" inputs={[{ label: '0', wire: 'I2' }, { label: '1', wire: 'I3' }]} sel="" outLabel="" />
          <MuxBox x={90} y={96} w={54} h={68} title="MUX" inputs={[{ label: '0', wire: 'I0' }, { label: '1', wire: 'I1' }]} sel="S0" outLabel="" />
          <MuxBox x={245} y={50} w={58} h={76} title="MUX" inputs={[{ label: '0', wire: '' }, { label: '1', wire: '' }]} sel="S1" outLabel="Z" />
          <path d="M 144 44 L 195 44 L 195 100 L 217 100" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 144 130 L 180 130 L 180 75 L 217 75" fill="none" stroke={W} strokeWidth="1.8" />
          <line x1="117" y1="78" x2="117" y2="90" stroke={A} strokeWidth="1.5" strokeDasharray="3 2" />
          <text x="275" y="182" fontSize="10" fill={W} textAnchor="middle">Lưu ý: S1=1 chọn nhánh trên (I2/I3); S0=0 chọn ngõ 0 (I2 hoặc I0)</text>
        </svg>
      );

    case 'ex1920-q11-wave-t':
      return (
        <TimingFrame
          title="Giản đồ xung FF-T kích cạnh lên (EN mức cao, ban đầu Q = 0)"
          edges={6}
          rows={[
            { label: 'EN', levels: [0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], color: '#047857' },
            { label: 'T', levels: [1, 1, 1, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1] },
            { label: 'Q', note: 'Bắt đầu = 0 trước cạnh 1' },
          ]}
        />
      );

    case 'ch5-fa-from-ha':
      return (
        <svg viewBox="0 0 470 150" className="w-full h-auto max-h-[190px]" role="img" aria-label="Full Adder ghép từ 2 Half Adder và cổng OR">
          <rect x="65" y="20" width="90" height="62" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="110" y="55" fontSize="12" fill={A} textAnchor="middle" fontWeight="700">HA 1</text>
          <rect x="210" y="42" width="90" height="62" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="255" y="77" fontSize="12" fill={A} textAnchor="middle" fontWeight="700">HA 2</text>
          <path d="M 350 96 Q 362 114 350 132 Q 382 132 398 114 Q 382 96 350 96 Z" fill={F} stroke={S} strokeWidth="2" />
          <text x="373" y="118" fontSize="10" fill={T} textAnchor="middle" fontWeight="700">OR</text>
          <line x1="25" y1="36" x2="65" y2="36" stroke={W} strokeWidth="1.8" />
          <line x1="25" y1="64" x2="65" y2="64" stroke={W} strokeWidth="1.8" />
          <text x="20" y="40" fontSize="12" fill={T} textAnchor="end" fontWeight="700">x</text>
          <text x="20" y="68" fontSize="12" fill={T} textAnchor="end" fontWeight="700">y</text>
          <path d="M 25 102 L 185 102 L 185 88 L 210 88" fill="none" stroke={A} strokeWidth="1.8" />
          <text x="20" y="106" fontSize="11" fill={A} textAnchor="end" fontWeight="700">Cᵢₙ</text>
          <path d="M 155 38 L 185 38 L 185 58 L 210 58" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 155 68 L 170 68 L 170 124 L 354 124" fill="none" stroke={W} strokeWidth="1.6" />
          <path d="M 300 88 L 325 88 L 325 106 L 354 106" fill="none" stroke={W} strokeWidth="1.6" />
          <line x1="300" y1="60" x2="415" y2="60" stroke={W} strokeWidth="2" />
          <text x="422" y="64" fontSize="12" fill={T} fontWeight="700">S</text>
          <line x1="398" y1="114" x2="425" y2="114" stroke={W} strokeWidth="2" />
          <text x="431" y="118" fontSize="12" fill={T} fontWeight="700">Cₒᵤₜ</text>
        </svg>
      );

    case 'ch5-74ls85-8bit':
      return (
        <svg viewBox="0 0 490 155" className="w-full h-auto max-h-[200px]" role="img" aria-label="Ghép 2 IC 74LS85 thành mạch so sánh 8-bit">
          <rect x="65" y="18" width="128" height="104" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="129" y="42" fontSize="11.5" fill={A} textAnchor="middle" fontWeight="700">74LS85 (Thấp)</text>
          <text x="129" y="58" fontSize="10" fill={W} textAnchor="middle">A3..A0 vs B3..B0</text>
          <text x="129" y="96" fontSize="9.5" fill={T} textAnchor="middle" fontFamily="monospace">A=BI=1, &gt;/&lt;=0</text>
          <rect x="295" y="18" width="128" height="104" rx="4" fill={F} stroke={S} strokeWidth="2" />
          <text x="359" y="42" fontSize="11.5" fill={A} textAnchor="middle" fontWeight="700">74LS85 (Cao)</text>
          <text x="359" y="58" fontSize="10" fill={W} textAnchor="middle">A7..A4 vs B7..B4</text>
          {/* Cascade wires */}
          {[
            { y: 74, label: 'A>B' },
            { y: 92, label: 'A=B' },
            { y: 110, label: 'A<B' },
          ].map((c) => (
            <g key={c.label}>
              <line x1="193" y1={c.y} x2="295" y2={c.y} stroke={A} strokeWidth="1.8" />
              <text x="244" y={c.y - 3} fontSize="9" fill={A} textAnchor="middle" fontFamily="monospace">{c.label}</text>
              <line x1="423" y1={c.y} x2="452" y2={c.y} stroke={W} strokeWidth="1.8" />
              <text x="456" y={c.y + 3} fontSize="9.5" fill={T} fontFamily="monospace">{c.label}</text>
            </g>
          ))}
          <text x="245" y="143" fontSize="10.5" fill={W} textAnchor="middle">Kết quả 4 bit thấp nối vào ngõ nối chồng (cascading) của IC 4 bit cao</text>
        </svg>
      );

    case 'ch6-sr-latch-nand':
      return (
        <svg viewBox="0 0 380 140" className="w-full h-auto max-h-[180px]" role="img" aria-label="Chốt SR dùng 2 cổng NAND">
          <path d="M 110 18 L 145 18 A 20 20 0 0 1 145 58 L 110 58 Z" fill={F} stroke={S} strokeWidth="2" />
          <circle cx="170" cy="38" r="4" fill={F} stroke={S} strokeWidth="1.8" />
          <path d="M 110 82 L 145 82 A 20 20 0 0 1 145 122 L 110 122 Z" fill={F} stroke={S} strokeWidth="2" />
          <circle cx="170" cy="102" r="4" fill={F} stroke={S} strokeWidth="1.8" />
          <line x1="56" y1="28" x2="110" y2="28" stroke={W} strokeWidth="1.8" />
          <line x1="56" y1="112" x2="110" y2="112" stroke={W} strokeWidth="1.8" />
          <text x="48" y="32" fontSize="12" fill={T} textAnchor="end" fontWeight="700">S'</text>
          <text x="48" y="116" fontSize="12" fill={T} textAnchor="end" fontWeight="700">R'</text>
          <line x1="174" y1="38" x2="265" y2="38" stroke={W} strokeWidth="2" />
          <line x1="174" y1="102" x2="265" y2="102" stroke={W} strokeWidth="2" />
          <text x="274" y="42" fontSize="12.5" fill={A} fontWeight="700">Q</text>
          <text x="274" y="106" fontSize="12.5" fill={T} fontWeight="700">Q'</text>
          {/* Cross coupling */}
          <path d="M 215 38 L 215 68 L 88 92 L 110 92" fill="none" stroke={A} strokeWidth="1.6" />
          <path d="M 215 102 L 215 74 L 88 48 L 110 48" fill="none" stroke={A} strokeWidth="1.6" />
        </svg>
      );

    case 'ch6-async-mod6':
      return (
        <svg viewBox="0 0 490 165" className="w-full h-auto max-h-[210px]" role="img" aria-label="Bộ đếm bất đồng bộ MOD-6">
          <FlipFlopBox x={45} y={22} topL="J=1" botL="K=1" topR="C" botR="C'" showClr clrBubble clrLabel="CLR'" />
          <FlipFlopBox x={170} y={22} topL="J=1" botL="K=1" topR="B" botR="B'" showClr clrBubble clrLabel="CLR'" />
          <FlipFlopBox x={295} y={22} topL="J=1" botL="K=1" topR="A" botR="A'" showClr clrBubble clrLabel="CLR'" />
          <line x1="398" y1="59" x2="357" y2="59" stroke={A} strokeWidth="2" />
          <text x="404" y="63" fontSize="11" fill={A} fontWeight="700">CLK</text>
          <path d="M 295 40 L 265 40 L 265 59 L 232 59" fill="none" stroke={W} strokeWidth="1.8" />
          <path d="M 170 40 L 140 40 L 140 59 L 107 59" fill="none" stroke={W} strokeWidth="1.8" />
          {/* NAND(C, B) */}
          <path d="M 180 118 L 210 118 A 14 14 0 0 1 210 146 L 180 146 Z" fill={F} stroke={S} strokeWidth="2" />
          <circle cx="228" cy="132" r="3.8" fill={F} stroke={S} strokeWidth="1.8" />
          <text x="195" y="136" fontSize="9.5" fill={T} textAnchor="middle" fontWeight="700">NAND</text>
          <path d="M 107 40 L 118 40 L 118 125 L 180 125" fill="none" stroke={W} strokeWidth="1.5" />
          <path d="M 232 40 L 242 40 L 242 110 L 160 110 L 160 139 L 180 139" fill="none" stroke={W} strokeWidth="1.5" />
          <path d="M 232 132 L 326 132 L 326 104" fill="none" stroke={A} strokeWidth="1.8" />
          <line x1="76" y1="132" x2="232" y2="132" stroke={A} strokeWidth="1.8" />
          <line x1="76" y1="132" x2="76" y2="104" stroke={A} strokeWidth="1.8" />
          <line x1="201" y1="112" x2="201" y2="104" stroke={A} strokeWidth="1.8" />
          <text x="395" y="138" fontSize="10.5" fill={A} textAnchor="middle" fontWeight="600">Xóa tại CBA = 110 (6)</text>
        </svg>
      );

    case 'ch6-piso-register':
      return (
        <svg viewBox="0 0 490 155" className="w-full h-auto max-h-[195px]" role="img" aria-label="Thanh ghi dịch PISO 4-bit">
          <rect x="24" y="16" width="442" height="122" rx="8" fill={F} stroke={S} strokeWidth="1.6" />
          <text x="245" y="38" fontSize="12" fill={A} textAnchor="middle" fontWeight="700">Thanh ghi PISO 4-bit (Parallel-In / Serial-Out)</text>
          {[68, 168, 268, 368].map((x, i) => (
            <g key={x}>
              <line x1={x + 26} y1="46" x2={x + 26} y2="62" stroke={W} strokeWidth="1.8" />
              <text x={x + 26} y="43" fontSize="10.5" fill={T} textAnchor="middle" fontWeight="700">D{i}</text>
              <rect x={x} y="62" width="52" height="44" rx="3" fill="none" stroke={S} strokeWidth="1.8" />
              <text x={x + 26} y="88" fontSize="11" fill={T} textAnchor="middle" fontWeight="700">FF{i}</text>
              {i < 3 && <line x1={x + 52} y1="84" x2={x + 100} y2="84" stroke={A} strokeWidth="1.8" />}
            </g>
          ))}
          <line x1="34" y1="84" x2="68" y2="84" stroke={A} strokeWidth="1.8" />
          <text x="32" y="78" fontSize="9.5" fill={A} fontWeight="600">SER_IN</text>
          <line x1="420" y1="84" x2="458" y2="84" stroke={A} strokeWidth="2" />
          <text x="458" y="78" fontSize="9.5" fill={A} textAnchor="end" fontWeight="700">SER_OUT</text>
          <text x="245" y="127" fontSize="11" fill={T} textAnchor="middle" fontWeight="600">
            SH/LD' = 0 → Nạp song song (Load) | SH/LD' = 1 → Dịch nối tiếp (Shift)
          </text>
        </svg>
      );

    case 'ch6-sync-ex3':
      return (
        <svg viewBox="0 0 490 140" className="w-full h-auto max-h-[180px]" role="img" aria-label="Bài tập áp dụng 3 Chương 6">
          <FlipFlopBox x={50} y={22} topL="J" botL="K" topR="C" botR="C'" />
          <FlipFlopBox x={200} y={22} topL="J" botL="K" topR="B" botR="B'" />
          <FlipFlopBox x={350} y={22} topL="J" botL="K" topR="A" botR="A'" />
          <text x="81" y="124" fontSize="10.5" fill={A} textAnchor="middle" fontFamily="monospace">JC=BA, KC=B</text>
          <text x="231" y="124" fontSize="10.5" fill={A} textAnchor="middle" fontFamily="monospace">JB=A, KB=C+A</text>
          <text x="381" y="124" fontSize="10.5" fill={A} textAnchor="middle" fontFamily="monospace">JA=(CB)', KA=1</text>
          <line x1="20" y1="108" x2="340" y2="108" stroke={S} strokeWidth="1.8" />
          <text x="16" y="102" fontSize="10" fill={T} fontWeight="700">CLK</text>
          <path d="M 38 108 L 38 59 L 46 59" fill="none" stroke={S} strokeWidth="1.5" />
          <path d="M 188 108 L 188 59 L 196 59" fill="none" stroke={S} strokeWidth="1.5" />
          <path d="M 338 108 L 338 59 L 346 59" fill="none" stroke={S} strokeWidth="1.5" />
        </svg>
      );
  }
};
