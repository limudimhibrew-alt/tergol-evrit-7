export type TopicId =
  | 'topic-1-traditional-food'
  | 'topic-2-neighborly-relations'
  | 'topic-3-small-initiative';

export type DesignId = 'market' | 'portal';

export type GroupKey = 'A' | 'B' | 'C' | 'D';
export type SetFilterKey = GroupKey | 'all';

export type ViewId =
  | 'home'
  | 'vocab'
  | 'flash'
  | 'hear'
  | 'memory'
  | 'race'
  | 'crossword'
  | 'arcade'
  | 'challenge'
  | 'fill'
  | 'lab'
  | 'listen'
  | 'exam'
  | 'teacher'
  | 'l1'
  | 'l2'
  | 'l3'
  | 'l4'
  | 'ml1'
  | 'ml2';

export type WorksheetKind = string;

export interface WordItem {
  he: string;
  nq: string;
  syllables: string;
  phoneticAr: string;
  ar: string;
  pos: string;
  e: string;
  s: string;
  p: string;
  q: string;
  g: GroupKey;
}

export interface TaggedWord extends WordItem {
  topicId: TopicId;
  topicNum: 1 | 2 | 3;
  topicShort: string;
  topicEmoji: string;
  topicColor: string;
}

export interface ChallengeRoomRecord {
  score: number;
  stars: number;
  completed: boolean;
}

export interface PronEntry {
  nq: string;
  syllables: string;
  phoneticAr: string;
}

export interface QuizQuestion {
  q: string;
  o: string[];
  a: number;
  h?: string;
  sk?: string;
  say?: string;
  pron?: string;
  optionSay?: string[];
  optionPron?: string[];
}

export interface ListeningLine {
  w?: string;
  v: 'airy' | 'rounded';
  t: string;
}

export interface ListeningQuestion {
  q: string;
  o: string[];
  sk?: string;
  h?: string;
  a?: number;
}

export interface ListeningPassage {
  id: 'l1' | 'l2' | 'l3' | 'l4';
  t: string;
  tg: string;
  ar: string;
  pre: [string, string][];
  lines: ListeningLine[];
  qs: ListeningQuestion[];
}

export interface MafmarMcq {
  prompt: string;
  skill: string;
  hintAr?: string;
  points: number;
  options: string[];
  correctIndex: number;
}

export interface MafmarListeningPassage {
  id: 'ml1' | 'ml2';
  topicId: TopicId;
  title: string;
  arTitle: string;
  genre: string;
  instructions: string;
  points: number;
  pre: [string, string][];
  lines: ListeningLine[];
  q1: MafmarMcq;
  q2: MafmarMcq;
  q3: {
    prompt: string;
    skill?: string;
    hintAr?: string;
    points: number;
    bank: string[];
    items: Array<{ before: string; after: string; answer: string }>;
  };
  q4: {
    prompt: string;
    skill?: string;
    hintAr?: string;
    points: number;
    statements: Array<{ text: string; answer: 'נכון' | 'לא נכון' }>;
  };
  q5: MafmarMcq;
}

export interface MafmarAnswers {
  q1?: number;
  q2?: number;
  q3: string[];
  q4: string[];
  q5?: number;
}

export interface GradeEntry {
  earned: number;
  max: number;
  correctText: string;
}

export interface MafmarGradeResult {
  total: number;
  max: number;
  details: {
    q1: GradeEntry;
    q2: GradeEntry;
    q3: GradeEntry;
    q4: GradeEntry;
    q5: GradeEntry;
  };
}

export interface TopicConfig {
  topicId: TopicId;
  topicLabel: string;
  topicTitle: string;
  topicSubtitleAr: string;
  words: WordItem[];
  sets: Record<SetFilterKey, string>;
  setsAr: Record<SetFilterKey, string>;
  fillQuestions: QuizQuestion[];
  fillSubtitle: string;
  labQuestions: QuizQuestion[];
  labSubtitle: string;
  listeningPassages: ListeningPassage[];
  listeningSubtitle: string;
  raceTitle: string;
  raceSubtitle: string;
  raceAr: string;
}

export interface StationDef {
  id: Exclude<ViewId, 'home' | 'l1' | 'l2' | 'l3' | 'l4' | 'ml1' | 'ml2'>;
  ic: string;
  n: string;
  ar: string;
  c: string;
  lv: string;
}

export interface ExternalLinkItem {
  title: string;
  subtitle: string;
  icon: string;
  url: string;
}

export interface DesignThemeDef {
  id: DesignId;
  label: string;
  description: string;
}

export interface TopicSceneCard {
  emoji: string;
  title: string;
  ar: string;
  desc: string;
}

export interface TopicValueBadge {
  label: string;
  ar: string;
  icon: string;
}

export interface TopicCatalogItem {
  id: TopicId;
  numberLabel: string;
  title: string;
  shortTitle: string;
  subtitleAr: string;
  level: string;
  imageUrl: string;
  imageAlt: string;
  accentColor: string;
  ringColor: string;
  enabled: boolean;
  teenHook: string;
  teenHookAr: string;
  emotionPrompt: string;
  values?: TopicValueBadge[];
  sceneCards: TopicSceneCard[];
}

export interface MockExamPartInfo {
  part: string;
  domain: string;
  points: number;
}

export interface MockExamMeta {
  ministry: string;
  title: string;
  topic: string;
  durationMinutes: number;
  pdfUrl: string;
  parts: MockExamPartInfo[];
  rules: string[];
}

export interface MockExamListeningClip {
  id: string;
  title: string;
  points: number;
  instructions: string;
  driveUrl?: string;
  lines: ListeningLine[];
}

export interface MockExamParagraph {
  num: number;
  text: string;
}

export interface MockExamAnswers {
  q1?: number;
  q2?: number;
  q3?: number;
  q4?: number;
  q5_1?: string;
  q5_2?: string;
  q5_3?: string;
  q5_4?: string;
  q6?: number;
  q7?: number;
  q8_1?: string;
  q8_2?: string;
  q9_1?: string;
  q9_2?: string;
  q10?: number;
  q11?: number;
  q12?: number[];
  q13?: number;
  q14?: number;
  q15_1?: string;
  q15_2?: string;
  q15_3?: string;
  q16?: number;
  q17?: number;
  q18?: number;
  q19_1?: string;
  q19_2?: string;
  q20?: number;
  q21?: number;
  q22?: string;
  q23?: string;
  q24?: number;
  q25_1?: string;
  q25_2?: string;
  q25_3?: string;
  q26_1?: string;
  q26_2?: string;
  q26_3?: string;
  q27_1?: string;
  q27_2?: string;
  q27_3?: string;
  q28?: string;
  q29_1?: string;
  q29_2?: string;
  q30_text?: string;
  q30_checks: boolean[];
}

export interface MockExamGradeResult {
  partA: number;
  partB: number;
  partC: number;
  total: number;
  details: Record<string, GradeEntry>;
}

export interface ProgressState {
  name: string;
  st: Record<string, boolean>;
  pts: number;
  selfChecks: boolean[];
  selfChecksT2?: boolean[];
  selfChecksT3?: boolean[];
  design: DesignId;
  activeTopicId: TopicId;
  teenMood?: string;
  avatar?: string;
  masteredWords?: string[];
  challengeRooms?: Record<string, ChallengeRoomRecord>;
}

export interface CelebrationState {
  id: number;
  stampLabel: string;
}

export type TtsStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface TtsLineRequest {
  text: string;
  speaker?: string;
  voice?: 'airy' | 'rounded' | string;
}
