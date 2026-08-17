export interface Topic { id: string; name: string; part: number; }
export interface Question { id: string; text: string; bulletPoints?: string[]; preparationTime?: number; answerTime?: number; }
export interface CriterionFeedback { band: number | null; feedback: string | null; }
export interface Mistake { original: string; corrected: string; explanation: string; }
export interface SpeakingFeedback { overallBand: number; fluency: CriterionFeedback; vocabulary: CriterionFeedback; grammar: CriterionFeedback; pronunciation: CriterionFeedback; mistakes: Mistake[]; betterAnswer: string; assessmentNote?: string; }
export type SpeakingState = 'selecting' | 'question' | 'recording' | 'transcribing' | 'ready-to-evaluate' | 'evaluating' | 'feedback' | 'completed';
