import React, { useState } from 'react';
import { CHEAT_SHEET_SECTIONS } from '../data/cheatSheet';

export const CheatSheetView: React.FC = () => {
  const [filter, setFilter] = useState<'all' | 'ch5' | 'ch6'>('all');
  const sections =
    filter === 'all'
      ? CHEAT_SHEET_SECTIONS
      : CHEAT_SHEET_SECTIONS.filter((s) => s.chapter === filter);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
            Sổ tay tra cứu nhanh trước giờ thi
          </h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Tập hợp toàn bộ bảng kích thích, công thức CLA/trễ/MOD, cực tính IC và phân loại thanh ghi cần thuộc.
          </p>
        </div>
        <div className="flex gap-1.5">
          {[
            { id: 'all', label: 'Tất cả' },
            { id: 'ch5', label: 'Chương 5' },
            { id: 'ch6', label: 'Chương 6' },
          ].map((btn) => (
            <button
              key={btn.id}
              type="button"
              onClick={() => setFilter(btn.id as typeof filter)}
              className={`focus-ring rounded-lg px-3 py-1.5 text-xs font-semibold ${
                filter === btn.id
                  ? 'bg-[var(--accent)] text-white'
                  : 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)]'
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        {sections.map((sec) => (
          <section key={sec.id} className="surface rounded-xl p-5 space-y-4">
            <div className="space-y-1">
              <div className="text-xs font-mono font-semibold text-[var(--accent)]">
                {sec.chapter === 'ch5' ? 'Chương 5 — Mạch tổ hợp' : 'Chương 6 — Mạch tuần tự'}
              </div>
              <h2 className="text-lg font-bold text-[var(--text-primary)]">{sec.title}</h2>
              {sec.summary && (
                <p className="text-sm text-[var(--text-secondary)]">{sec.summary}</p>
              )}
            </div>

            {sec.formulas && (
              <div className="grid gap-2.5 sm:grid-cols-2">
                {sec.formulas.map((f) => (
                  <div key={f.label} className="surface-subtle rounded-lg p-3 space-y-1">
                    <div className="text-xs font-semibold text-[var(--text-muted)]">{f.label}</div>
                    <div className="font-mono text-sm font-bold text-[var(--text-primary)]">{f.expr}</div>
                    {f.note && <div className="text-xs text-[var(--text-secondary)]">{f.note}</div>}
                  </div>
                ))}
              </div>
            )}

            {sec.tables?.map((tb) => (
              <div key={tb.title} className="space-y-2">
                <h3 className="text-xs font-bold text-[var(--text-secondary)]">{tb.title}</h3>
                <div className="overflow-x-auto table-scroll">
                  <table className="w-full min-w-[420px] border-collapse text-sm">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)]">
                        {tb.headers.map((h) => (
                          <th
                            key={h}
                            className="border border-[var(--border-color)] px-3 py-2 text-left text-xs font-semibold text-[var(--text-primary)]"
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {tb.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className="border border-[var(--border-color)] px-3 py-2 text-xs sm:text-sm font-mono text-[var(--text-secondary)]"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}

            {sec.tips && (
              <ul className="space-y-1.5 rounded-lg bg-[var(--accent-soft)] p-3.5 text-xs text-[var(--accent)]">
                {sec.tips.map((tip) => (
                  <li key={tip} className="leading-relaxed">
                    • {tip}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>
    </div>
  );
};
