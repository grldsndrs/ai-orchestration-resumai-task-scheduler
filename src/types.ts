export type AddinTab = 'context' | 'ado' | 'command' | 'settings';
export type OutlookContext = 'email_job' | 'calendar_foci' | 'compose_email';

export interface PersonaMessage {
    role: 'Architect' | 'Strategist' | 'Analyst' | 'Clerk';
    content: string;
    timestamp: string;
}

export interface SkillGap {
    skill: string;
    stage: 'evidence-based' | 'resume-based' | 'theoretical' | 'gap';
    questions: { title: string; url: string }[];
}

export interface JDAnalysis {
    wordCloud: { text: string; value: number }[];
    ghostSignals: string[];
    marketFit: number;
}
