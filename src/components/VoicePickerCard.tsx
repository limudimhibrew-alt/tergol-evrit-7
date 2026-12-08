import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { playTap } from '../lib/sfx';
import {
  getActiveVoiceProfile,
  previewVoiceProfile,
  setActiveVoiceProfile,
  subscribeTts,
  subscribeVoiceProfile,
} from '../lib/tts';
import {
  VOICE_PERSONAS,
  getVoicePersona,
  type VoiceGender,
  type VoicePersonaId,
} from '../lib/voices';
import type { TtsStatus } from '../types';

interface VoicePickerCardProps {
  compact?: boolean;
}

export function VoicePickerCard({ compact = false }: VoicePickerCardProps) {
  const [selectedId, setSelectedId] = useState<VoicePersonaId>(getActiveVoiceProfile);
  const selectedPersona = getVoicePersona(selectedId);
  const [genderFilter, setGenderFilter] = useState<VoiceGender>(selectedPersona.gender);
  const [previewingId, setPreviewingId] = useState<VoicePersonaId | null>(null);
  const [ttsStatus, setTtsStatus] = useState<TtsStatus>('idle');
  const [openMenu, setOpenMenu] = useState(false);

  useEffect(() => {
    const unsubVoice = subscribeVoiceProfile((id) => {
      setSelectedId(id);
      setGenderFilter(getVoicePersona(id).gender);
    });
    const unsubTts = subscribeTts((status) => {
      setTtsStatus(status);
      if (status === 'idle' || status === 'error') {
        setPreviewingId(null);
      }
    });
    return () => {
      unsubVoice();
      unsubTts();
    };
  }, []);

  const handleChooseVoice = (id: VoicePersonaId, autoPreview = false) => {
    playTap();
    setActiveVoiceProfile(id);
    setSelectedId(id);
    setGenderFilter(getVoicePersona(id).gender);
    if (autoPreview) {
      setPreviewingId(id);
      void previewVoiceProfile(id);
    }
  };

  const handleSelectGender = (gender: VoiceGender) => {
    playTap();
    setGenderFilter(gender);
    // Automatically pick the first voice of that gender so the system updates immediately
    const matching = VOICE_PERSONAS.find((v) => v.gender === gender);
    if (matching && selectedPersona.gender !== gender) {
      setActiveVoiceProfile(matching.id);
      setSelectedId(matching.id);
    }
  };

  const handlePreview = (id: VoicePersonaId) => {
    setActiveVoiceProfile(id);
    setSelectedId(id);
    setGenderFilter(getVoicePersona(id).gender);
    setPreviewingId(id);
    void previewVoiceProfile(id);
  };

  if (compact) {
    return (
      <div className="relative">
        <button
          type="button"
          onClick={() => {
            playTap();
            setOpenMenu((v) => !v);
          }}
          aria-expanded={openMenu}
          title="בחירת קול הקריינות ומין הקול"
          className="min-h-[38px] px-3 py-1 rounded-full bg-white border border-[var(--line)] shadow-2xs flex items-center gap-1.5 text-[12px] font-bold text-[var(--ink)] cursor-pointer hover:border-[#6d28d9] whitespace-nowrap"
        >
          <span>🎙️</span>
          <span>
            קול: {selectedPersona.name} ({selectedPersona.gender === 'female' ? 'בת' : 'בן'})
          </span>
          <span className="text-[10px] text-[var(--soft)]">{openMenu ? '▴' : '▾'}</span>
        </button>

        {openMenu && (
          <div className="absolute left-0 mt-2 w-[310px] sm:w-[340px] rounded-2xl bg-white border-2 border-[#ddd6fe] shadow-xl p-3.5 z-40 space-y-3 text-right">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-extrabold text-[#23143d]">
                🎙️ בחירת קול לכל המערכת
              </span>
              <button
                type="button"
                onClick={() => setOpenMenu(false)}
                className="w-7 h-7 rounded-full bg-[#f5f3ff] text-[#5b21b6] font-bold text-xs cursor-pointer"
                aria-label="סגור"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#f8f7ff] border border-[#e4dcf5]">
              {(
                [
                  { id: 'female', label: '👩 קול נשי (בת)' },
                  { id: 'male', label: '👨 קול גברי (בן)' },
                ] as const
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => handleSelectGender(g.id)}
                  className={`min-h-[34px] rounded-lg text-[12px] font-extrabold cursor-pointer transition-colors ${
                    genderFilter === g.id
                      ? 'bg-[#6d28d9] text-white shadow-2xs'
                      : 'bg-transparent text-[#5f537a] hover:text-[#23143d]'
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {VOICE_PERSONAS.filter((v) => v.gender === genderFilter).map((v) => {
                const active = v.id === selectedId;
                const isPlaying = previewingId === v.id && (ttsStatus === 'loading' || ttsStatus === 'playing');
                return (
                  <div
                    key={v.id}
                    className={`rounded-xl border-2 p-2.5 flex items-center justify-between gap-2 transition-colors ${
                      active
                        ? 'bg-[#f5f3ff] border-[#6d28d9]'
                        : 'bg-white border-[#e4dcf5] hover:border-[#06b6d4]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleChooseVoice(v.id)}
                      className="text-right flex-1 bg-transparent border-0 p-0 cursor-pointer"
                    >
                      <div className="text-[14px] font-extrabold text-[#23143d] flex items-center gap-1.5">
                        <span>{v.emoji}</span>
                        <span>{v.name}</span>
                        {active && (
                          <span className="text-[11px] font-bold text-[#059669]">✓ פעיל</span>
                        )}
                      </div>
                      <div className="text-[11px] font-bold text-[#5f537a]">{v.badge}</div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handlePreview(v.id)}
                      className="min-h-[32px] px-2.5 py-1 rounded-lg bg-[#0891b2] text-white text-[11px] font-bold cursor-pointer shrink-0 hover:opacity-95"
                    >
                      {isPlaying ? '🔊 משמיע…' : '🔊 דוגמה'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // Sleek, Compact Gate Page Voice & Gender Bar (doesn't take large space on home screen)
  const visibleVoices = VOICE_PERSONAS.filter((v) => v.gender === genderFilter);

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: 0.04 }}
      className="max-w-[780px] mx-auto bg-white/95 rounded-2xl border border-[#e6def8] px-3.5 py-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2.5"
    >
      {/* Label + Gender Switch */}
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-[13px] font-bold text-[#5c5178] whitespace-nowrap">
          🎙️ קול הקריינות:
        </span>
        <div
          className="inline-flex items-center gap-1 p-0.5 rounded-xl bg-[#f5f1ff] border border-[#e6def8]"
          role="group"
          aria-label="בחירת מין הקול"
        >
          {(
            [
              { id: 'female', label: '👩 בת' },
              { id: 'male', label: '👨 בן' },
            ] as const
          ).map((g) => (
            <button
              key={g.id}
              type="button"
              onClick={() => handleSelectGender(g.id)}
              aria-pressed={genderFilter === g.id}
              className={`min-h-[32px] px-3 py-0.5 rounded-lg text-[13px] font-bold cursor-pointer transition-all whitespace-nowrap ${
                genderFilter === g.id
                  ? 'bg-[#6d28d9] text-white shadow-2xs'
                  : 'bg-transparent text-[#5c5178] hover:text-[#251942]'
              }`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </div>

      {/* Compact Voice Chips + Sample Play Button */}
      <div className="flex flex-wrap items-center gap-1.5">
        {visibleVoices.map((v) => {
          const active = v.id === selectedId;
          return (
            <button
              key={v.id}
              type="button"
              onClick={() => handleChooseVoice(v.id)}
              title={`${v.name} — ${v.badge}: ${v.desc}`}
              className={`min-h-[34px] px-3 py-1 rounded-xl border text-[13px] font-bold cursor-pointer transition-all inline-flex items-center gap-1.5 whitespace-nowrap ${
                active
                  ? 'text-white shadow-2xs'
                  : 'bg-[#fdfbff] border-[#e6def8] text-[#251942] hover:border-[#06b6d4]'
              }`}
              style={
                active
                  ? { backgroundColor: v.accent, borderColor: v.accent }
                  : undefined
              }
            >
              <span>{v.emoji}</span>
              <span>{v.name}</span>
              <span className={`text-[11px] hidden sm:inline ${active ? 'text-white/90' : 'text-[#5c5178]'}`}>
                ({v.badge.split('·')[0].trim()})
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => handlePreview(selectedId)}
          className="min-h-[34px] px-3 py-1 rounded-xl bg-[#ecfeff] border border-[#a5f3fc] text-[#0e7490] text-[12px] font-bold cursor-pointer hover:bg-[#cffafe] whitespace-nowrap"
        >
          {previewingId === selectedId && (ttsStatus === 'loading' || ttsStatus === 'playing')
            ? '🔊 משמיע…'
            : '🔊 דוגמה'}
        </button>
      </div>
    </motion.div>
  );
}
