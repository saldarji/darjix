import React, { useEffect, useRef, useState } from 'react';
import { CHAPTERS, ChapterId, TOTAL_CHAPTERS } from '../chapters';
import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, X } from 'lucide-react';

interface ChapterLayoutProps {
  currentChapterId: ChapterId;
  onNavigate: (id: ChapterId) => void;
  children: React.ReactNode;
}

export const ChapterLayout: React.FC<ChapterLayoutProps> = ({
  currentChapterId,
  onNavigate,
  children,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const headerRef = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const main = useRef<HTMLElement>(null);
  const previousChapter = useRef(currentChapterId);

  useEffect(() => {
    if (previousChapter.current === currentChapterId) return;
    previousChapter.current = currentChapterId;
    setMenuOpen(false);
    main.current?.focus({ preventScroll: true });
  }, [currentChapterId]);

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (event: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    menuButton.current?.focus();
  };

  const currentIdx = CHAPTERS.findIndex((c) => c.id === currentChapterId);
  const current = CHAPTERS[currentIdx] ?? CHAPTERS[0];
  const prevChapter = currentIdx > 0 ? CHAPTERS[currentIdx - 1] : null;
  const nextChapter = currentIdx < CHAPTERS.length - 1 ? CHAPTERS[currentIdx + 1] : null;

  const progressPct =
    current.number === 0 ? 0 : Math.round((current.number / TOTAL_CHAPTERS) * 100);

  const handleSelect = (id: ChapterId) => {
    setMenuOpen(false);
    onNavigate(id);
  };

  return (
    <div className="min-h-screen bg-paper-50 text-slate-900 flex flex-col">
      {/* Slim Sticky Header */}
      <header
        ref={headerRef}
        onKeyDown={(event) => {
          if (menuOpen && event.key === 'Escape') closeMenu();
        }}
        className="sticky top-0 z-40 bg-paper-50/95 backdrop-blur border-b border-stone-200"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <a
              href="https://darjix.com/"
              className="text-xl font-bold text-slate-900 tracking-wider shrink-0"
              style={{
                fontFamily:
                  '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
              }}
            >
              DARJIX
            </a>
            <span className="text-stone-300 hidden sm:inline" aria-hidden="true">
              /
            </span>
            <button
              type="button"
              onClick={() => handleSelect('overview')}
              className="hidden sm:inline text-xs font-medium text-slate-600 hover:text-slate-900 truncate"
            >
              Quincy Finances Guide
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-mono text-slate-600 hidden xs:inline">
              {current.number === 0 ? 'Overview' : `${current.number} / ${TOTAL_CHAPTERS}`}
            </span>
            <button
              type="button"
              ref={menuButton}
              onClick={() => setMenuOpen((o) => !o)}
              aria-expanded={menuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-stone-300 bg-white text-xs font-medium text-slate-800 hover:border-slate-500 transition-colors"
            >
              <BookOpen className="w-3.5 h-3.5 text-rose-700" aria-hidden="true" />
              <span>
                {current.number === 0 ? 'Chapters' : `Part ${current.number} of ${TOTAL_CHAPTERS}`}
              </span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-slate-500 transition-transform ${
                  menuOpen ? 'rotate-180' : ''
                }`}
                aria-hidden="true"
              />
            </button>
          </div>
        </div>

        {/* Thin Reading Progress Bar */}
        <div className="h-0.5 w-full bg-stone-200" aria-hidden="true">
          <div
            className="h-full bg-rose-700 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>

        {/* Clean Slide-Down Chapter Menu */}
        {menuOpen && (
          <div className="absolute inset-x-0 max-h-[calc(100dvh-3.625rem)] overflow-y-auto overscroll-contain border-b border-stone-300 bg-white shadow-lg">
            <nav
              aria-label="Guide chapters"
              className="max-w-4xl mx-auto px-4 sm:px-6 py-4"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs font-mono uppercase tracking-wider font-semibold text-slate-500">
                  Jump to any section
                </span>
                <button
                  type="button"
                  onClick={closeMenu}
                  aria-label="Close chapter menu"
                  className="p-1.5 rounded-lg text-slate-500 hover:bg-stone-100"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
              <ol className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CHAPTERS.map((chap) => {
                  const isActive = chap.id === currentChapterId;
                  return (
                    <li key={chap.id}>
                      <button
                        type="button"
                        aria-current={isActive ? 'page' : undefined}
                        onClick={() => handleSelect(chap.id)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-xl border transition-colors ${
                          isActive
                            ? 'bg-slate-900 text-white border-slate-900'
                            : 'bg-paper-50 text-slate-800 border-stone-200 hover:border-slate-400'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-mono uppercase block ${
                            isActive ? 'text-amber-300' : 'text-rose-800'
                          }`}
                        >
                          {chap.number === 0 ? 'Start Here' : `Part ${chap.number}`}
                        </span>
                        <span className="text-sm font-semibold block leading-snug">
                          {chap.fullTitle}
                        </span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </nav>
          </div>
        )}
      </header>

      {/* Main Chapter Content */}
      <main ref={main} tabIndex={-1} className="flex-grow outline-none">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 sm:py-14">{children}</div>
      </main>

      {/* Bottom Chapter Stepper */}
      <nav
        aria-label="Chapter pagination"
        className="border-t border-stone-200 bg-white py-6"
      >
        <div className="max-w-4xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {prevChapter ? (
            <button
              type="button"
              onClick={() => handleSelect(prevChapter.id)}
              className="flex items-center gap-3 px-4 py-3 rounded-xl border border-stone-300 bg-paper-50 hover:border-slate-500 text-left transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-slate-500 shrink-0" aria-hidden="true" />
              <div>
                <span className="text-[11px] font-mono uppercase text-slate-500 block">
                  Previous
                </span>
                <span className="text-sm font-semibold text-slate-900">
                  {prevChapter.number === 0
                    ? 'Overview'
                    : `${prevChapter.number}. ${prevChapter.shortTitle}`}
                </span>
              </div>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}

          {nextChapter && (
            <button
              type="button"
              onClick={() => handleSelect(nextChapter.id)}
              className="flex items-center justify-between sm:justify-end gap-3 px-5 py-3 rounded-xl bg-slate-900 text-white hover:bg-slate-800 text-left sm:text-right transition-colors"
            >
              <div>
                <span className="text-[11px] font-mono uppercase text-amber-300 block">
                  {nextChapter.number === 1 ? 'Start Reading' : 'Next Part'}
                </span>
                <span className="text-sm font-semibold">
                  {nextChapter.number}. {nextChapter.shortTitle}
                </span>
              </div>
              <ArrowRight className="w-4 h-4 text-amber-300 shrink-0" aria-hidden="true" />
            </button>
          )}
        </div>
      </nav>

      {/* Quiet Minimalist Footer */}
      <footer className="border-t border-stone-200 bg-paper-100 py-8 text-xs text-slate-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 space-y-2">
          <p className="font-medium text-slate-800">
            Quincy Finances — A plain-English civic guide for Quincy residents.
          </p>
          <p>
            Sources: City of Quincy Official Statements (July &amp; September 2026, filed via MSRB
            EMMA), City of Quincy Audited Financial Statements (FY2025), Massachusetts Division of
            Local Services (DLS), and U.S. Treasury.
          </p>
          <p>
            Educational civic research only — not financial or legal advice. Spot an error?{' '}
            <a
              href="https://darjix.com/contact"
              className="underline text-slate-800 hover:text-slate-950"
            >
              Let me know
            </a>
            .
          </p>
        </div>
      </footer>
    </div>
  );
};
