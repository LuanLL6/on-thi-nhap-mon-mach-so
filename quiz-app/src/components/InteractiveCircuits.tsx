import React, { useEffect, useRef, useState } from 'react';
import { CheckCircle2, RotateCcw, Zap } from 'lucide-react';
import type { InteractiveLabId } from '../data/types';
import {
  evalCompare4,
  evalDecoder24,
  evalFlipFlop,
  evalFullAdder,
  evalMux41,
  evalParity4,
  stepRippleCounter,
  stepShiftRegister,
  stepSyncDemo,
  SYNC_DEMO_CYCLE,
  toBits3,
  toBits4,
  type Bit,
  type FlipFlopKind,
} from '../utils/circuitSim';
import { playClock, playSwitch } from '../utils/soundFx';

interface InteractiveLabProps {
  labId: InteractiveLabId;
  soundEnabled: boolean;
  missionId?: string;
  onMissionComplete?: () => void;
  compact?: boolean;
}

export const LAB_META: Record<InteractiveLabId, { title: string; subtitle: string; chapter: 'ch5' | 'ch6' }> = {
  'full-adder': {
    title: 'Mạch cộng Full Adder (1-bit)',
    subtitle: 'Bật công tắc x, y, Cin xem Sum, Cout, gᵢ và pᵢ sáng ngay.',
    chapter: 'ch5',
  },
  'decoder-24': {
    title: 'Decoder 2→4 (EN cao / thấp)',
    subtitle: 'Đổi cực tính EN giống 74x139 và chọn ngõ ra Y0..Y3.',
    chapter: 'ch5',
  },
  'mux-41': {
    title: 'MUX 4:1 chọn kênh trực tiếp',
    subtitle: 'Bấm S1, S0 để nối kênh I0..I3 thẳng ra đèn F.',
    chapter: 'ch5',
  },
  'parity-comp': {
    title: 'Parity 4-bit & So sánh 74LS85',
    subtitle: 'Xem P_even/P_odd nhảy theo số bit 1 và so sánh hai số 4-bit.',
    chapter: 'ch5',
  },
  'flip-flop': {
    title: 'Flip-Flop SR / D / T / JK',
    subtitle: 'Cài ngõ vào rồi bấm xung CLK để thấy LED Q/Q\' đổi trạng thái.',
    chapter: 'ch6',
  },
  'ripple-counter': {
    title: 'Bộ đếm Ripple MOD-N',
    subtitle: 'Chọn MOD và chiều đếm, bấm xung CLK để xem đèn CLR! xóa về 0000.',
    chapter: 'ch6',
  },
  'sync-counter': {
    title: 'Bộ đếm đồng bộ 0→1→2→5→4→6',
    subtitle: 'Quan sát trực tiếp ngõ vào kích thích T = Q ⊕ Q⁺ theo từng xung.',
    chapter: 'ch6',
  },
  'shift-register': {
    title: 'Thanh ghi dịch 4-bit & Detect',
    subtitle: 'Dịch bit Q0→Q3 hoặc nạp song song (SH/LD\'=0) để sáng Detect.',
    chapter: 'ch6',
  },
};

function BitSwitch({
  label,
  value,
  onToggle,
  sub,
}: {
  label: string;
  value: Bit;
  onToggle: () => void;
  sub?: string;
}) {
  const on = value === 1;
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-pressed={on}
      className={`focus-ring flex flex-col items-center justify-center rounded-xl border px-3 py-2.5 min-w-[64px] transition-all cursor-pointer select-none active:scale-95 ${
        on
          ? 'border-[var(--led-on)] bg-[var(--ok-soft)] text-[var(--ok)] shadow-sm'
          : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
      }`}
    >
      <span className="text-[11px] font-semibold leading-none">{label}</span>
      <span className="font-mono text-lg font-extrabold mt-1 leading-none">{value}</span>
      {sub && <span className="text-[10px] text-[var(--text-muted)] mt-0.5">{sub}</span>}
    </button>
  );
}

function LedIndicator({
  label,
  value,
  tone = 'normal',
  sub,
  pulseKey,
}: {
  label: string;
  value: Bit | string;
  tone?: 'normal' | 'warn' | 'err';
  sub?: string;
  pulseKey?: number;
}) {
  const isOn = value === 1 || value === 'ON';
  const dotClass =
    tone === 'err' && isOn
      ? 'led-dot-err'
      : tone === 'warn' && isOn
        ? 'led-dot-warn'
        : isOn
          ? 'led-dot-on'
          : 'led-dot-off';
  return (
    <div className="flex flex-col items-center gap-1.5 min-w-[60px]">
      <div
        key={pulseKey}
        className={`led-dot ${dotClass} ${isOn ? 'animate-pulse-led' : ''} h-10 w-10 rounded-full border-2 flex items-center justify-center font-mono text-sm font-extrabold ${
          isOn ? 'text-white' : 'text-[var(--text-muted)]'
        }`}
      >
        {value}
      </div>
      <span className="text-[11px] font-semibold text-[var(--text-primary)] leading-tight text-center">
        {label}
      </span>
      {sub && <span className="text-[10px] text-[var(--text-muted)] leading-none">{sub}</span>}
    </div>
  );
}

function ClockButton({
  onClick,
  label = 'Xung CLK',
  count,
}: {
  onClick: () => void;
  label?: string;
  count?: number;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="focus-ring inline-flex items-center gap-2 rounded-xl bg-[var(--accent)] px-4 py-2.5 text-sm font-bold text-white hover:bg-[var(--accent-hover)] active:scale-95 transition-all cursor-pointer shadow-sm"
    >
      <Zap className="h-4 w-4" />
      {label}
      {typeof count === 'number' && (
        <span className="rounded-md bg-white/20 px-1.5 py-0.5 font-mono text-[11px]">
          #{count}
        </span>
      )}
    </button>
  );
}

function MissionPill({ done, text }: { done: boolean; text: string }) {
  return (
    <div
      className={`rounded-lg px-3 py-2 text-xs font-semibold flex items-center gap-2 border ${
        done
          ? 'border-[var(--ok)]/40 bg-[var(--ok-soft)] text-[var(--ok)]'
          : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
      }`}
    >
      <CheckCircle2 className={`h-4 w-4 shrink-0 ${done ? 'text-[var(--ok)]' : 'text-[var(--text-muted)]'}`} />
      <span>{text}</span>
    </div>
  );
}

export const InteractiveLab: React.FC<InteractiveLabProps> = ({
  labId,
  soundEnabled,
  missionId,
  onMissionComplete,
  compact = false,
}) => {
  const firedRef = useRef<string | null>(null);
  const [missionDone, setMissionDone] = useState(false);

  useEffect(() => {
    firedRef.current = null;
    setMissionDone(false);
  }, [labId, missionId]);

  const notifyMission = () => {
    if (!missionId || firedRef.current === missionId) return;
    firedRef.current = missionId;
    setMissionDone(true);
    onMissionComplete?.();
  };

  return (
    <div className={`surface-subtle rounded-2xl ${compact ? 'p-3.5' : 'p-4 sm:p-5'} space-y-4`}>
      {labId === 'full-adder' && (
        <FullAdderLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'decoder-24' && (
        <Decoder24Lab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'mux-41' && (
        <Mux41Lab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'parity-comp' && (
        <ParityCompLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'flip-flop' && (
        <FlipFlopLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'ripple-counter' && (
        <RippleCounterLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'sync-counter' && (
        <SyncCounterLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
      {labId === 'shift-register' && (
        <ShiftRegisterLab
          soundEnabled={soundEnabled}
          missionId={missionId}
          missionDone={missionDone}
          onPass={notifyMission}
        />
      )}
    </div>
  );
};

/* ---------------- 1. FULL ADDER ---------------- */
function FullAdderLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [x, setX] = useState<Bit>(0);
  const [y, setY] = useState<Bit>(0);
  const [cin, setCin] = useState<Bit>(0);
  const out = evalFullAdder(x, y, cin);

  useEffect(() => {
    if (missionId === 'fa-carry-only' && out.sum === 0 && out.cout === 1) {
      onPass();
    }
  }, [missionId, out.sum, out.cout, onPass]);

  const flip = (setter: React.Dispatch<React.SetStateAction<Bit>>) => {
    playSwitch(soundEnabled);
    setter((v) => (v === 1 ? 0 : 1));
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Công tắc ngõ vào</div>
          <div className="flex items-center gap-2">
            <BitSwitch label="x" value={x} onToggle={() => flip(setX)} />
            <BitSwitch label="y" value={y} onToggle={() => flip(setY)} />
            <BitSwitch label="Cin" value={cin} onToggle={() => flip(setCin)} />
          </div>
        </div>

        <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-4 py-3 text-center min-w-[120px]">
          <div className="text-[11px] font-semibold text-[var(--text-muted)]">Phép cộng</div>
          <div className="font-mono text-base font-extrabold text-[var(--text-primary)] mt-0.5">
            {x} + {y} + {cin} = {x + y + cin}
          </div>
          <div className="font-mono text-[11px] text-[var(--accent)] mt-0.5">
            ({out.cout}{out.sum})₂
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Đèn LED ngõ ra</div>
          <div className="flex items-center gap-4">
            <LedIndicator label="Sum" value={out.sum} sub="x⊕y⊕Cin" />
            <LedIndicator label="Cout" value={out.cout} tone="warn" sub="nhớ" />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)] pt-2 border-t border-[var(--border-color)]">
        <span className="font-mono">
          CLA: g = x·y = <strong>{out.g}</strong> | p = x + y = <strong>{out.p}</strong>
        </span>
        {missionId === 'fa-carry-only' && (
          <MissionPill
            done={missionDone}
            text={missionDone ? 'Đạt mục tiêu: Sum = 0, Cout = 1!' : 'Cần đạt: Sum = 0 và Cout = 1'}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- 2. DECODER 2->4 ---------------- */
function Decoder24Lab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [a, setA] = useState<Bit>(0);
  const [b, setB] = useState<Bit>(0);
  const [en, setEn] = useState<Bit>(1);
  const [activeLow, setActiveLow] = useState(false);

  const dec = evalDecoder24(a, b, en, activeLow);

  useEffect(() => {
    if (missionId === 'dec-y2-low' && activeLow && dec.enabled && dec.activeIndex === 2) {
      onPass();
    }
  }, [missionId, activeLow, dec.enabled, dec.activeIndex, onPass]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <BitSwitch
            label="A (MSB)"
            value={a}
            onToggle={() => {
              playSwitch(soundEnabled);
              setA((v) => (v === 1 ? 0 : 1));
            }}
          />
          <BitSwitch
            label="B (LSB)"
            value={b}
            onToggle={() => {
              playSwitch(soundEnabled);
              setB((v) => (v === 1 ? 0 : 1));
            }}
          />
          <BitSwitch
            label={activeLow ? "EN'" : 'EN'}
            value={en}
            sub={activeLow ? '0 = bật' : '1 = bật'}
            onToggle={() => {
              playSwitch(soundEnabled);
              setEn((v) => (v === 1 ? 0 : 1));
            }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            playSwitch(soundEnabled);
            setActiveLow((v) => !v);
          }}
          className={`focus-ring rounded-xl border px-3 py-2 text-xs font-bold transition-colors cursor-pointer ${
            activeLow
              ? 'border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--accent)]'
              : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-primary)]'
          }`}
        >
          Chế độ: {activeLow ? "EN' & Y' mức thấp (74x139)" : 'EN & Y mức cao'}
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3.5">
        <div className="flex flex-wrap items-center justify-around gap-3">
          {dec.outputs.map((val, idx) => {
            const isSelected = dec.activeIndex === idx;
            return (
              <LedIndicator
                key={idx}
                label={activeLow ? `Y${idx}'` : `Y${idx}`}
                value={isSelected ? 'ON' : String(val)}
                tone={isSelected ? 'normal' : 'normal'}
                sub={`logic = ${val}`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-secondary)]">
        <span className="font-mono">
          {dec.enabled
            ? `Đang bật: mã AB = ${a}${b}₂ → chọn ${activeLow ? `Y${dec.activeIndex}' (=0)` : `Y${dec.activeIndex} (=1)`}`
            : 'IC đang TẮT (chưa cấp đúng mức EN)'}
        </span>
        {missionId === 'dec-y2-low' && (
          <MissionPill
            done={missionDone}
            text={missionDone ? "Đạt mục tiêu: Y2' đang tích cực mức 0!" : "Cần đạt: Chế độ EN' thấp, kích hoạt Y2'"}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- 3. MUX 4:1 ---------------- */
function Mux41Lab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [s1, setS1] = useState<Bit>(0);
  const [s0, setS0] = useState<Bit>(0);
  const [inputs, setInputs] = useState<[Bit, Bit, Bit, Bit]>([1, 0, 0, 1]);

  const mux = evalMux41(s1, s0, inputs);

  useEffect(() => {
    if (missionId === 'mux-select-i2' && mux.selectedIndex === 2 && mux.output === 1) {
      onPass();
    }
  }, [missionId, mux.selectedIndex, mux.output, onPass]);

  const toggleInput = (idx: number) => {
    playSwitch(soundEnabled);
    setInputs((prev) => {
      const next = [...prev] as [Bit, Bit, Bit, Bit];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3 items-center">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">4 kênh dữ liệu</div>
          <div className="grid grid-cols-2 gap-2">
            {inputs.map((val, idx) => (
              <div
                key={idx}
                className={`rounded-xl border p-1 transition-colors ${
                  mux.selectedIndex === idx ? 'border-[var(--accent)] bg-[var(--accent-soft)]' : 'border-transparent'
                }`}
              >
                <BitSwitch
                  label={`I${idx}`}
                  value={val}
                  onToggle={() => toggleInput(idx)}
                  sub={mux.selectedIndex === idx ? 'đang nối' : undefined}
                />
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-center gap-2 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3">
          <div className="text-xs font-bold text-[var(--accent)]">Chân chọn kênh</div>
          <div className="flex gap-2">
            <BitSwitch
              label="S1"
              value={s1}
              onToggle={() => {
                playSwitch(soundEnabled);
                setS1((v) => (v === 1 ? 0 : 1));
              }}
            />
            <BitSwitch
              label="S0"
              value={s0}
              onToggle={() => {
                playSwitch(soundEnabled);
                setS0((v) => (v === 1 ? 0 : 1));
              }}
            />
          </div>
          <div className="font-mono text-xs text-[var(--text-secondary)]">
            S1S0 = {s1}{s0}₂ → dẫn <strong>I{mux.selectedIndex}</strong>
          </div>
        </div>

        <div className="flex flex-col items-center justify-center gap-2">
          <LedIndicator label="Ngõ ra F" value={mux.output} sub={`= I${mux.selectedIndex}`} />
        </div>
      </div>

      {missionId === 'mux-select-i2' && (
        <MissionPill
          done={missionDone}
          text={missionDone ? 'Đạt mục tiêu: Đã chọn I2 và F = 1!' : 'Cần đạt: Chọn kênh I2 (S1=1, S0=0) và F = 1'}
        />
      )}
    </div>
  );
}

/* ---------------- 4. PARITY & 74LS85 ---------------- */
function ParityCompLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [bits, setBits] = useState<[Bit, Bit, Bit, Bit]>([1, 0, 1, 0]);
  const [compB, setCompB] = useState(5);
  const p = evalParity4(bits);
  const aVal = bits[0] * 8 + bits[1] * 4 + bits[2] * 2 + bits[3];
  const cmp = evalCompare4(aVal, compB);

  useEffect(() => {
    if (missionId === 'parity-even-1' && p.ones === 3 && p.evenParityBit === 1) {
      onPass();
    }
  }, [missionId, p.ones, p.evenParityBit, onPass]);

  const toggleBit = (idx: number) => {
    playSwitch(soundEnabled);
    setBits((prev) => {
      const next = [...prev] as [Bit, Bit, Bit, Bit];
      next[idx] = next[idx] === 1 ? 0 : 1;
      return next;
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Dữ liệu 4-bit (D3..D0)</div>
          <div className="flex items-center gap-2">
            {bits.map((b, i) => (
              <BitSwitch key={i} label={`D${3 - i}`} value={b} onToggle={() => toggleBit(i)} />
            ))}
          </div>
          <div className="font-mono text-xs text-[var(--text-secondary)]">
            Số bit 1 = <strong>{p.ones}</strong> ({p.ones % 2 === 0 ? 'chẵn' : 'lẻ'}) · Giá trị A = <strong>{aVal}</strong>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <LedIndicator label="P_even" value={p.evenParityBit} sub="XOR" />
          <LedIndicator label="P_odd" value={p.oddParityBit} tone="warn" sub="XNOR" />
        </div>
      </div>

      {/* Mini 74LS85 comparator row */}
      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-3 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="text-xs font-bold text-[var(--text-primary)]">
            So sánh 74LS85: A = <span className="font-mono text-[var(--accent)]">{aVal}</span> vs B ={' '}
            <span className="font-mono text-[var(--accent)]">{compB}</span>
          </div>
          <input
            type="range"
            min={0}
            max={15}
            value={compB}
            aria-label="Chọn giá trị B từ 0 đến 15"
            onChange={(e) => setCompB(Number(e.target.value))}
            className="w-40 accent-[var(--accent)]"
          />
        </div>
        <div className="flex items-center gap-3">
          <LedIndicator label="A > B" value={cmp.gt} />
          <LedIndicator label="A = B" value={cmp.eq} />
          <LedIndicator label="A < B" value={cmp.lt} tone="warn" />
        </div>
      </div>

      {missionId === 'parity-even-1' && (
        <MissionPill
          done={missionDone}
          text={missionDone ? 'Đạt mục tiêu: 3 bit 1 → P_even = 1!' : 'Cần đạt: Đúng 3 bit 1 trên D3..D0 để P_even = 1'}
        />
      )}
    </div>
  );
}

/* ---------------- 5. FLIP-FLOP LAB ---------------- */
function FlipFlopLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [kind, setKind] = useState<FlipFlopKind>('JK');
  const [q, setQ] = useState<Bit>(0);
  const [inA, setInA] = useState<Bit>(0);
  const [inB, setInB] = useState<Bit>(0);
  const [clkCount, setClkCount] = useState(0);
  const [lastAction, setLastAction] = useState('Chưa kích xung CLK');
  const [isForbidden, setIsForbidden] = useState(false);

  const labelA = kind === 'JK' ? 'J' : kind === 'SR' ? 'S' : kind;
  const labelB = kind === 'JK' ? 'K' : 'R';
  const twoInputs = kind === 'JK' || kind === 'SR';

  const handleClock = () => {
    playClock(soundEnabled);
    const res = evalFlipFlop(kind, q, inA, inB);
    const prevQ = q;
    setClkCount((c) => c + 1);
    setQ(res.nextQ);
    setLastAction(res.action);
    setIsForbidden(Boolean(res.forbidden));

    if (
      missionId === 'ff-jk-toggle' &&
      kind === 'JK' &&
      inA === 1 &&
      inB === 1 &&
      prevQ === 0 &&
      res.nextQ === 1
    ) {
      onPass();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {(['JK', 'D', 'T', 'SR'] as FlipFlopKind[]).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => {
              playSwitch(soundEnabled);
              setKind(k);
              setQ(0);
              setInA(0);
              setInB(0);
              setClkCount(0);
              setIsForbidden(false);
              setLastAction(`Đã chuyển sang FF-${k} (reset về 0)`);
            }}
            className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer transition-colors ${
              kind === k
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            FF-{k}
          </button>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        <div className="flex items-center gap-2">
          <BitSwitch
            label={labelA}
            value={inA}
            onToggle={() => {
              playSwitch(soundEnabled);
              setInA((v) => (v === 1 ? 0 : 1));
            }}
          />
          {twoInputs && (
            <BitSwitch
              label={labelB}
              value={inB}
              onToggle={() => {
                playSwitch(soundEnabled);
                setInB((v) => (v === 1 ? 0 : 1));
              }}
            />
          )}
        </div>

        <ClockButton onClick={handleClock} count={clkCount} />

        <div className="flex items-center gap-4">
          <LedIndicator label="Q" value={q} tone={isForbidden ? 'err' : 'normal'} pulseKey={clkCount} />
          <LedIndicator
            label="Q'"
            value={isForbidden ? '!' : ((q ^ 1) as Bit)}
            tone={isForbidden ? 'err' : 'warn'}
            pulseKey={clkCount}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
        <span
          className={`font-semibold ${
            isForbidden ? 'text-[var(--err)]' : 'text-[var(--text-secondary)]'
          }`}
        >
          Trạng thái vừa rồi: {lastAction}
        </span>
        {missionId === 'ff-jk-toggle' && (
          <MissionPill
            done={missionDone}
            text={missionDone ? 'Đạt mục tiêu: JK = 11 đã đảo Q lên 1!' : 'Cần đạt: Chọn FF-JK, bật J=K=1 rồi bấm CLK đảo Q từ 0→1'}
          />
        )}
      </div>
    </div>
  );
}

/* ---------------- 6. RIPPLE COUNTER MOD-N ---------------- */
function RippleCounterLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [mod, setMod] = useState<5 | 6 | 10 | 16>(6);
  const [direction, setDirection] = useState<'up' | 'down'>('up');
  const [value, setValue] = useState(0);
  const [clkCount, setClkCount] = useState(0);
  const [clrFlash, setClrFlash] = useState(false);
  const [lastResetText, setLastResetText] = useState('');

  const bits = toBits4(value);

  const handleClock = () => {
    playClock(soundEnabled);
    const res = stepRippleCounter(value, mod, direction);
    setClkCount((c) => c + 1);
    setValue(res.nextValue);
    if (res.hitReset) {
      setClrFlash(true);
      setLastResetText(
        direction === 'up'
          ? `Chớp trạng thái tạm ${res.resetState} (${toBits4(res.resetState).join('')}) → CLR! xóa về 0000`
          : `Vòng xuống từ 0 → nạp lại ${mod - 1} (${toBits4(mod - 1).join('')})`,
      );
      window.setTimeout(() => setClrFlash(false), 900);
      if (missionId === 'counter-mod6-reset' && mod === 6 && direction === 'up') {
        onPass();
      }
    } else {
      setLastResetText('');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {([5, 6, 10, 16] as const).map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => {
                playSwitch(soundEnabled);
                setMod(m);
                setValue(0);
                setClkCount(0);
                setLastResetText('');
              }}
              className={`focus-ring rounded-lg px-2.5 py-1.5 text-xs font-bold border cursor-pointer ${
                mod === m
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              MOD-{m}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            playSwitch(soundEnabled);
            setDirection((d) => (d === 'up' ? 'down' : 'up'));
          }}
          className="focus-ring rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] cursor-pointer"
        >
          Chiều: {direction === 'up' ? 'Đếm lên (Up)' : 'Đếm xuống (Down)'}
        </button>
      </div>

      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {bits.map((b, i) => (
            <LedIndicator key={i} label={`Q${3 - i}`} value={b} pulseKey={clkCount} />
          ))}
        </div>

        <div className="text-center min-w-[74px]">
          <div className="text-[11px] text-[var(--text-muted)]">Thập phân</div>
          <div className="font-mono text-2xl font-extrabold text-[var(--accent)]">{value}</div>
        </div>

        <LedIndicator label="CLR!" value={clrFlash ? 1 : 0} tone="err" pulseKey={clrFlash ? clkCount : 0} />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <ClockButton onClick={handleClock} count={clkCount} />
          <button
            type="button"
            onClick={() => {
              playSwitch(soundEnabled);
              setValue(0);
              setClkCount(0);
              setLastResetText('');
            }}
            className="focus-ring inline-flex items-center gap-1 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] px-3 py-2.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset 0
          </button>
        </div>
        {lastResetText && (
          <span className="text-xs font-bold text-[var(--err)]">{lastResetText}</span>
        )}
      </div>

      {missionId === 'counter-mod6-reset' && (
        <MissionPill
          done={missionDone}
          text={missionDone ? 'Đạt mục tiêu: Đã thấy đèn CLR! xóa tại trạng thái tạm 6!' : 'Cần đạt: Chọn MOD-6 đếm lên, bấm CLK đến khi CLR! chớp xóa'}
        />
      )}
    </div>
  );
}

/* ---------------- 7. SYNC COUNTER DEMO ---------------- */
function SyncCounterLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [curState, setCurState] = useState(0);
  const [clkCount, setClkCount] = useState(0);
  const info = stepSyncDemo(curState);

  const handleClock = () => {
    playClock(soundEnabled);
    setClkCount((c) => c + 1);
    setCurState(info.nextState);
    if (missionId === 'sync-step-5' && info.nextState === 5) {
      onPass();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-1.5">
        {SYNC_DEMO_CYCLE.map((st, idx) => (
          <React.Fragment key={st}>
            <span
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold border ${
                curState === st
                  ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                  : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {st}
            </span>
            {idx < SYNC_DEMO_CYCLE.length - 1 && <span className="text-[var(--text-muted)] text-xs">→</span>}
          </React.Fragment>
        ))}
        <span className="text-[var(--text-muted)] text-xs">→ 0</span>
      </div>

      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--text-muted)]">Hiện tại Q = {curState} ({info.currentBits.join('')})</div>
          <div className="flex gap-3">
            {info.currentBits.map((b, i) => (
              <LedIndicator key={i} label={`Q${2 - i}`} value={b} pulseKey={clkCount} />
            ))}
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="text-xs font-semibold text-[var(--accent)]">
            Lệnh kế tiếp để lên {info.nextState} ({toBits3(info.nextState).join('')})
          </div>
          <div className="flex gap-3">
            {info.tInputs.map((b, i) => (
              <LedIndicator key={i} label={`T${2 - i}`} value={b} tone="warn" />
            ))}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <ClockButton onClick={handleClock} label="Bước xung CLK" count={clkCount} />
        <span className="font-mono text-xs text-[var(--text-secondary)]">
          T = Q ⊕ Q⁺ → bit đổi sáng <strong>T=1</strong>
        </span>
      </div>

      {missionId === 'sync-step-5' && (
        <MissionPill
          done={missionDone}
          text={missionDone ? 'Đạt mục tiêu: Đã chuyển tới trạng thái 5 (101₂)!' : 'Cần đạt: Bấm xung CLK đi tới trạng thái 5 (0 → 1 → 2 → 5)'}
        />
      )}
    </div>
  );
}

/* ---------------- 8. SHIFT REGISTER ---------------- */
function ShiftRegisterLab({
  soundEnabled,
  missionId,
  missionDone,
  onPass,
}: {
  soundEnabled: boolean;
  missionId?: string;
  missionDone: boolean;
  onPass: () => void;
}) {
  const [q, setQ] = useState<[Bit, Bit, Bit, Bit]>([0, 0, 0, 0]);
  const [mode, setMode] = useState<'shift' | 'load'>('shift');
  const [serialIn, setSerialIn] = useState<Bit>(0);
  const [parallelIn, setParallelIn] = useState<[Bit, Bit, Bit, Bit]>([0, 1, 0, 1]);
  const [clkCount, setClkCount] = useState(0);
  const [detect, setDetect] = useState<Bit>(0);

  const handleClock = () => {
    playClock(soundEnabled);
    const res = stepShiftRegister(q, mode, serialIn, parallelIn);
    setClkCount((c) => c + 1);
    setQ(res.nextQ);
    setDetect(res.detect);
    if (missionId === 'shift-detect-0100' && res.detect === 1) {
      onPass();
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              playSwitch(soundEnabled);
              setMode('shift');
            }}
            className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
              mode === 'shift'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            SH/LD&apos; = 1 (Dịch nối tiếp)
          </button>
          <button
            type="button"
            onClick={() => {
              playSwitch(soundEnabled);
              setMode('load');
            }}
            className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-bold border cursor-pointer ${
              mode === 'load'
                ? 'border-[var(--accent)] bg-[var(--accent)] text-white'
                : 'border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
            }`}
          >
            SH/LD&apos; = 0 (Nạp song song)
          </button>
        </div>

        <button
          type="button"
          onClick={() => {
            playSwitch(soundEnabled);
            setQ([0, 0, 0, 0]);
            setDetect(0);
            setClkCount(0);
          }}
          className="focus-ring inline-flex items-center gap-1 rounded-lg border border-[var(--border-color)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-xs font-semibold text-[var(--text-secondary)] cursor-pointer"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Xóa về 0000
        </button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4">
        {mode === 'shift' ? (
          <BitSwitch
            label="Bit vào"
            value={serialIn}
            onToggle={() => {
              playSwitch(soundEnabled);
              setSerialIn((v) => (v === 1 ? 0 : 1));
            }}
            sub="→ Q0"
          />
        ) : (
          <div className="flex items-center gap-1.5">
            {parallelIn.map((b, i) => (
              <BitSwitch
                key={i}
                label={`d${i}`}
                value={b}
                onToggle={() => {
                  playSwitch(soundEnabled);
                  setParallelIn((prev) => {
                    const next = [...prev] as [Bit, Bit, Bit, Bit];
                    next[i] = next[i] === 1 ? 0 : 1;
                    return next;
                  });
                }}
              />
            ))}
          </div>
        )}

        <ClockButton onClick={handleClock} label={mode === 'shift' ? 'Dịch (CLK)' : 'Nạp (CLK)'} count={clkCount} />
      </div>

      <div className="rounded-xl border border-[var(--border-color)] bg-[var(--bg-surface)] p-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {q.map((b, i) => (
            <LedIndicator key={i} label={`Q${i}`} value={b} pulseKey={clkCount} />
          ))}
        </div>

        <div className="border-l border-[var(--border-color)] pl-4">
          <LedIndicator label="Detect" value={detect} tone={detect ? 'normal' : 'warn'} sub="Q0'Q1'Q2Q3'" pulseKey={detect ? clkCount : 0} />
        </div>
      </div>

      <div className="text-[11px] font-mono text-[var(--text-muted)]">
        Thứ tự bit hiện tại (Q3 Q2 Q1 Q0) = <strong>{`${q[3]}${q[2]}${q[1]}${q[0]}`}</strong> (mục tiêu Detect: <strong>0100</strong>)
      </div>

      {missionId === 'shift-detect-0100' && (
        <MissionPill
          done={missionDone}
          text={missionDone ? 'Đạt mục tiêu: Q3 Q2 Q1 Q0 = 0100 → Detect = 1!' : 'Cần đạt: Dịch bit sao cho đèn Detect = 1 (Q3Q2Q1Q0 = 0100)'}
        />
      )}
    </div>
  );
}
