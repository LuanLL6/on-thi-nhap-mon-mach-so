import React, { useState } from 'react';
import { STUDY_DOCS } from '../data/studyDocs';

export const DocsView: React.FC = () => {
  const [activeId, setActiveId] = useState(STUDY_DOCS[0].id);
  const current = STUDY_DOCS.find((d) => d.id === activeId) ?? STUDY_DOCS[0];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[var(--text-primary)]">
          Tài liệu tổng hợp ôn thi
        </h1>
        <p className="text-sm text-[var(--text-secondary)]">
          Bản tóm lược trực tiếp của các tệp Markdown đầy đủ nằm trong thư mục <code className="font-mono">docs/</code> trên repo GitHub.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {STUDY_DOCS.map((doc) => (
          <button
            key={doc.id}
            type="button"
            onClick={() => setActiveId(doc.id)}
            className={`focus-ring rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-colors ${
              doc.id === current.id
                ? 'bg-[var(--accent)] text-white'
                : 'border border-[var(--border-color)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {doc.title}
          </button>
        ))}
      </div>

      <article className="surface rounded-xl p-5 sm:p-7 space-y-6">
        <header className="space-y-2 pb-4 border-b border-[var(--border-color)]">
          <h2 className="text-xl font-extrabold text-[var(--text-primary)]">{current.title}</h2>
          <p className="text-sm text-[var(--text-secondary)]">{current.subtitle}</p>
          <div className="flex flex-wrap gap-1.5 pt-1">
            {current.sources.map((s) => (
              <span
                key={s}
                className="rounded-md bg-[var(--bg-subtle)] px-2 py-1 text-[11px] text-[var(--text-muted)]"
              >
                {s}
              </span>
            ))}
          </div>
        </header>

        <div className="space-y-6">
          {current.blocks.map((block) => (
            <section key={block.heading} className="space-y-2.5">
              <h3 className="text-base font-bold text-[var(--text-primary)]">{block.heading}</h3>
              {block.paragraphs?.map((p) => (
                <p key={p} className="text-sm leading-relaxed text-[var(--text-secondary)]">
                  {p}
                </p>
              ))}
              {block.bullets && (
                <ul className="space-y-1.5 pl-4 list-disc text-sm leading-relaxed text-[var(--text-secondary)]">
                  {block.bullets.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              )}
              {block.table && (
                <div className="overflow-x-auto table-scroll pt-1">
                  <table className="w-full min-w-[440px] border-collapse text-sm">
                    <thead>
                      <tr className="bg-[var(--bg-subtle)]">
                        {block.table.headers.map((h) => (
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
                      {block.table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => (
                            <td
                              key={ci}
                              className="border border-[var(--border-color)] px-3 py-2 text-xs sm:text-sm text-[var(--text-secondary)]"
                            >
                              {cell}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          ))}
        </div>
      </article>
    </div>
  );
};
