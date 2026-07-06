export type Category = "ay_imaan_walo" | "ay_logo" | "ay_insaan" | "other";

export interface SurahRef {
  number: number;
  name_en: string;
  name_ar: string;
}

export interface Topic {
  id: number;
  slug: string;
  name: string;
  name_roman_urdu: string;
  description: string;
  description_roman_urdu: string;
  display_order: number;
  message_count: number;
}

export interface DirectMessageListItem {
  id: number;
  reference: string;
  surah: SurahRef;
  ayah_number_in_surah: number;
  category: Category;
  category_label: string;
  display_title: string;
  display_order: number;
  phrase_roman: string;
  arabic: string;
  translation: string;
  simple_explanation: string;
  daily_action: string;
  daily_action_roman_urdu: string;
  topics: Topic[];
  is_bookmarked: boolean;
  is_done: boolean;
}

export interface WordNote {
  id: number;
  arabic_word: string;
  transliteration: string;
  simple_meaning: string;
  note: string;
  source_reference: string;
}

export interface TafsirNote {
  id: number;
  title: string;
  summary: string;
  source_name: string;
  source_reference: string;
  language: string;
  status: string;
}

export interface RelatedMessage {
  direct_address_id: number;
  reference: string;
  category: Category;
  display_title: string;
  relation_type: string;
  note: string;
}

export interface DirectMessageDetail {
  id: number;
  reference: string;
  surah: SurahRef;
  ayah_number_in_surah: number;
  category: Category;
  category_label: string;
  display_title: string;
  display_order: number;
  phrase_ar: string;
  phrase_roman: string;
  arabic: string;
  translation: { edition_identifier: string; text: string };
  simple_explanation_roman_urdu: string;
  simple_explanation_english: string;
  command_summary: string;
  command_summary_roman_urdu: string;
  avoid_summary: string;
  avoid_summary_roman_urdu: string;
  daily_action: string;
  daily_action_roman_urdu: string;
  reflection_question: string;
  reflection_question_roman_urdu: string;
  difficulty: string;
  topics: Topic[];
  word_notes: WordNote[];
  tafsir_notes: TafsirNote[];
  related: RelatedMessage[];
  review_status: string;
  is_bookmarked: boolean;
  is_done: boolean;
  journey_total?: number;
}

export interface Paginated<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface JournalEntry {
  id: number;
  direct_address_id: number;
  reference: string;
  prompt: string;
  body: string;
  created_at: string;
  updated_at: string;
}

export interface CourseLesson {
  id: number;
  title: string;
  description: string;
  direct_address_id: number | null;
  reference: string | null;
  display_order: number;
  is_completed: boolean;
}

export interface CourseModule {
  id: number;
  title: string;
  description: string;
  display_order: number;
  lessons: CourseLesson[];
}

export interface GuidedHelpResult {
  direct_address_id: number;
  reference: string;
  category: Category;
  arabic: string;
  translation: string;
  simple_explanation: string;
  daily_action: string;
  topics: string[];
}

export interface GuidedHelpResponse {
  answer_type: "retrieval";
  message: string;
  results: GuidedHelpResult[];
  suggested_topics?: { slug: string; name: string; name_roman_urdu: string }[];
  safety_note: string;
}

export interface JourneyStats {
  journey_total: number;
  planned_total: number;
  done: number;
  categories: { key: Category; label: string; total: number; done: number }[];
  topics_count: number;
}

export interface ProgressSummary {
  journey_total: number;
  actions_done: number;
  bookmarks: number;
  journal_entries: number;
}

export interface Profile {
  username: string;
  email: string;
  preferred_language: "roman_urdu" | "english" | "bilingual";
  learning_level: "beginner" | "intermediate" | "deep_study";
  goal: "daily_action" | "topic_search" | "complete_111";
}

export const CATEGORY_LABELS: Record<Category, string> = {
  ay_imaan_walo: "O you who believe",
  ay_logo: "O mankind",
  ay_insaan: "O human being",
  other: "Other",
};
