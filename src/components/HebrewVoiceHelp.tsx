import { useEffect, useState } from 'react';

const DISMISS_KEY = 'ivrit7-voice-help-dismissed';

/**
 * Chrome on Windows has no Hebrew voice of its own: it uses the voices installed in Windows.
 * When none is installed, short words would wait for the online voice service, so this
 * banner explains the one-time, free Windows setting that makes Chrome speak Hebrew at once.
 */
export default function HebrewVoiceHelp() {
  const [show, setShow] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
      if (!/Windows/i.test(navigator.userAgent)) return;
      if (window.localStorage.getItem(DISMISS_KEY)) return;
    } catch {
      return;
    }
    const check = () => {
      const voices = window.speechSynthesis.getVoices();
      if (!voices.length) return false;
      setShow(!voices.some((v) => /^(he|iw)/i.test(v.lang)));
      return true;
    };
    if (check()) return;
    const onChange = () => check();
    window.speechSynthesis.addEventListener('voiceschanged', onChange);
    const timer = window.setTimeout(check, 2500);
    return () => {
      window.speechSynthesis.removeEventListener('voiceschanged', onChange);
      window.clearTimeout(timer);
    };
  }, []);

  if (!show) return null;

  const dismiss = () => {
    setShow(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, '1');
    } catch {
      // ignore
    }
  };

  return (
    <div className="max-w-[1140px] w-full mx-auto px-4 pt-3" dir="rtl">
      <div
        role="status"
        className="rounded-xl bg-[#fffbeb] border border-[#fcd34d] text-[#78350f] px-4 py-3 text-[14px] leading-relaxed"
      >
        <div className="flex justify-between items-start gap-3">
          <div>
            <b>🔊 במחשב הזה עדיין אין קול עברי.</b> כדי לשמוע את המילים מיד גם בדפדפן Chrome, צריך להתקין פעם אחת
            קול עברי ב־Windows. זה בחינם ולוקח כשתי דקות.{' '}
            <span className="block text-[13px]">لسماع الكلمات فورًا في Chrome، ثبّتوا مرّة واحدة صوتًا عبريًّا في Windows (مجّانًا).</span>
          </div>
          <button
            type="button"
            onClick={dismiss}
            className="bg-transparent border-0 text-[#78350f] font-bold cursor-pointer px-2"
            aria-label="סגירת הודעה"
          >
            ✕
          </button>
        </div>
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          className="mt-2 rounded-full bg-[#f59e0b] text-white font-bold px-3 py-1 border-0 cursor-pointer"
        >
          {open ? 'הסתר את ההוראות' : 'איך מתקינים? · كيف؟'}
        </button>
        {open && (
          <ol className="mt-2 mb-0 pr-5 space-y-1 list-decimal">
            <li>לוחצים על מקש Windows וכותבים <b>הגדרות דיבור</b> (Speech settings), ופותחים אותן.</li>
            <li>
              ליד <b>ניהול קולות</b> לוחצים על <b>הוסף קולות</b> (Add voices).
            </li>
            <li>
              מחפשים <b>עברית</b> (Hebrew), מסמנים ולוחצים על <b>הוסף</b>. מחכים שההורדה תסתיים.
            </li>
            <li>
              סוגרים את <b>כל</b> חלונות Chrome ופותחים את האתר מחדש. עכשיו המילים יושמעו מיד.
            </li>
            <li className="text-[13px]">
              אפשר גם לפתוח את האתר בדפדפן Microsoft Edge או בטלפון, שבהם כבר יש קול עברי.
            </li>
          </ol>
        )}
      </div>
    </div>
  );
}
