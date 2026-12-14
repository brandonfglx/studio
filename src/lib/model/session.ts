import type { StudioKind } from '#lib/model/Studios.svelte.ts';

export type TimerStatus = 'idle' | 'running' | 'paused' | 'expired' | 'finished';

export interface TimerData {
	duration?: number;
	remaining: number;
	endsAt?: number;
	status: TimerStatus;
}

export interface BaseSession {
	id: string;
	kind: StudioKind;
	title: string;
	created: number;
	updated: number;
	timer: TimerData;
}

export type WritingMode = 'simple' | 'complex';

export interface WritingSession extends BaseSession {
	kind: 'essay';
	mode: WritingMode;
	content: string;
	pdf?: string;
}

export type CodeLanguage = 'plain' | 'js' | 'ts' | 'py' | 'html' | 'css' | 'java' | 'cpp' | 'rust';

export interface CodeSession extends BaseSession {
	kind: 'code';
	lang: CodeLanguage;
	content: string;
	pdf?: string;
}

export interface MultiQuestion {
	question: string;
	option: string[];
	answer: number;
}

export interface ShortQuestion {
	question: string;
	accepted: string[];
}

export type QuizData =
	| { kind: 'multi'; title?: string; questions: MultiQuestion[] }
	| { kind: 'short'; title?: string; questions: ShortQuestion[] };

export interface QuizSession extends BaseSession {
	kind: 'multi' | 'short';
	quiz: QuizData;
	answers: Record<number, number | string>;
	currIndex: number;
	submitted: boolean;
	score?: number;
	submittedAt?: number;
}

export type StudioSession = WritingSession | CodeSession | QuizSession;

export interface SessionMeta {
	id: string;
	kind: StudioKind;
	title: string;
	created: number;
	updated: number;
}
