import { useEffect, useMemo, useState } from 'react';
import { escapeHtml } from '../data/topics';
import { buildWorksheet, WORKSHEET_CSS, type ActiveSetsMap } from '../lib/worksheets';
import type { TopicId } from '../types';

interface WorksheetModalProps {
  kind: string | null;
  topicId: TopicId;
  activeSets: ActiveSetsMap;
  onClose: () => void;
}

const DEFAULT_NOTE = 'גודל A4 · מימין לשמאל · אפשר להדפיס ישירות או להוריד כקובץ להדפסה';

export function WorksheetModal({ kind, topicId, activeSets, onClose }: WorksheetModalProps) {
  const [note, setNote] = useState(DEFAULT_NOTE);

  const doc = useMemo(
    () => (kind ? buildWorksheet(kind, activeSets, topicId) : null),
    [kind, activeSets, topicId]
  );

  useEffect(() => {
    if (!kind) return;
    setNote(DEFAULT_NOTE);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [kind, onClose]);

  if (!kind || !doc) return null;

  const scopedCss = WORKSHEET_CSS.replace(/(^|\})\s*([^{}@]+)\{/g, (_m, brace: string, sel: string) => {
    const mapped = sel
      .split(',')
      .map((part) => {
        const t = part.trim();
        return t === 'body' ? '.ws-sheet-body' : `.ws-sheet-body ${t}`;
      })
      .join(',');
    return `${brace}${mapped}{`;
  });

  const handlePrint = () => {
    try {
      window.print();
    } catch {
      setNote('אם ההדפסה נחסמה בתצוגה זו, השתמשו בכפתור ההורדה להדפסה מהמחשב.');
    }
  };

  const handleDownload = () => {
    try {
      const fullHtml = `<!DOCTYPE html><html lang="he" dir="rtl"><head><meta charset="utf-8"><title>${escapeHtml(doc.title)}</title><link href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;700;800&family=Noto+Naskh+Arabic:wght@400;600;700&display=swap" rel="stylesheet"><style>@page{size:A4;margin:14mm}${WORKSHEET_CSS}</style></head><body>${doc.html}<script>window.onload=function(){setTimeout(function(){window.print()},600)}</script></body></html>`;
      const blob = new Blob([fullHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${doc.title}.html`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setNote('✔ הקובץ הורד למחשב. פתחו אותו – חלון ההדפסה ייפתח אוטומטית.');
    } catch {
      setNote('ההורדה נחסמה בדפדפן. נסו ללחוץ על כפתור ההדפסה.');
    }
  };

  return (
    <div
      id="worksheet-print-root"
      role="dialog"
      aria-modal="true"
      aria-label="דף עבודה להדפסה"
      className="fixed inset-0 z-50 bg-[#1e0f19]/75 overflow-auto p-4"
    >
      <div className="no-print sticky top-0 z-10 max-w-[860px] mx-auto mb-3.5 bg-white border-2 border-[#ecdcc8] rounded-2xl p-3 shadow-lg flex flex-wrap justify-center items-center gap-2.5">
        <button
          type="button"
          onClick={handlePrint}
          className="min-h-[44px] px-5 py-2 rounded-[14px] bg-[#4b2147] text-white font-bold cursor-pointer"
        >
          🖨️ הדפסה
        </button>
        <button
          type="button"
          onClick={handleDownload}
          className="min-h-[44px] px-5 py-2 rounded-[14px] bg-[#f2a541] text-[#2a1526] font-bold cursor-pointer"
        >
          ⬇️ הורדה כקובץ להדפסה
        </button>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          className="min-h-[44px] px-5 py-2 rounded-[14px] bg-white border-2 border-[#ecdcc8] text-[#2a1526] font-bold cursor-pointer"
        >
          ✕ סגירה
        </button>
        <div className="w-full text-center text-sm text-[#6e5866]">{note}</div>
      </div>

      <div className="bg-white text-[#1d1020] max-w-[820px] mx-auto px-6 sm:px-10 py-8 rounded-md shadow-2xl">
        <style>{scopedCss}</style>
        <div className="ws-sheet-body" dangerouslySetInnerHTML={{ __html: doc.html }} />
      </div>
    </div>
  );
}
