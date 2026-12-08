export type VoiceGender = 'female' | 'male';
export type VoicePersonaId = 'noa' | 'maya' | 'yoav' | 'omer';

export interface VoicePersonaDef {
  id: VoicePersonaId;
  name: string;
  gender: VoiceGender;
  genderLabel: string;
  emoji: string;
  badge: string;
  desc: string;
  arDesc: string;
  sampleText: string;
  accent: string;
}

export const VOICE_PERSONAS: VoicePersonaDef[] = [
  {
    id: 'noa',
    name: 'נועה',
    gender: 'female',
    genderLabel: 'קול נשי (בת)',
    emoji: '🌟',
    badge: 'נעורי, חם ושמח · מומלץ',
    desc: 'קול צעיר, חייכני ומעודד שמלווה את התלמידים בשמחה.',
    arDesc: 'صوت شبابي دافئ ومُشجّع',
    sampleText: 'שלום! אני נועה! איזה כיף לתרגל עברית ביחד — בואו נתחיל את ההרפתקה!',
    accent: '#7c3aed',
  },
  {
    id: 'maya',
    name: 'מאיה',
    gender: 'female',
    genderLabel: 'קול נשי (בת)',
    emoji: '🌸',
    badge: 'רך, נעים ורגוע',
    desc: 'קול עדין, סבלני וברור במיוחד לקטעי האזנה ולמילים חדשות.',
    arDesc: 'صوت لطيف وهادئ وواضح جدًّا',
    sampleText: 'היי! אני מאיה. נקשיב יחד למילים בנחת ונצליח במבחן בקלות!',
    accent: '#db2777',
  },
  {
    id: 'yoav',
    name: 'יואב',
    gender: 'male',
    genderLabel: 'קול גברי (בן)',
    emoji: '⚡',
    badge: 'נעורי, אנרגטי וחברי',
    desc: 'קול צעיר, נמרץ ושמח בסגנון חבר למשחקים ולאתגרים.',
    arDesc: 'صوت شبابي نشيط وحماسي للألعاب',
    sampleText: 'אהלן! אני יואב! מוכנים לשבור שיאים במשחקים ולצבור נקודות? יאללה!',
    accent: '#0891b2',
  },
  {
    id: 'omer',
    name: 'עומר',
    gender: 'male',
    genderLabel: 'קול גברי (בן)',
    emoji: '🧭',
    badge: 'חם, ברור ובטוח',
    desc: 'קול ידידותי, רגוע וברור בקצב נוח לכל התרגולים וההאזנות.',
    arDesc: 'صوت ودود وواضح بوتيرة مريحة',
    sampleText: 'שלום חברים! אני עומר. בואו נלמד מילים חדשות בעברית בכיף ובביטחון!',
    accent: '#059669',
  },
];

export const DEFAULT_VOICE_ID: VoicePersonaId = 'noa';

export function getVoicePersona(id?: string): VoicePersonaDef {
  return VOICE_PERSONAS.find((v) => v.id === id) || VOICE_PERSONAS[0];
}
