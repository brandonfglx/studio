import { browser } from '$app/env';
import { isStudioKind, type StudioKind } from '#lib/model/Studios.svelte.ts';
import type { SessionMeta, StudioSession, TimerData, TimerStatus } from '#lib/model/session.ts';
import { readJson, clear, writeJson } from '#lib/utils/storage.ts';

const INDEX_KEY = 'studio.sessions.index.v1';
const MAX_SESSIONS = 50;

function sessionKey(id: string): string {
	return `studio.session.${id}.v1`;
}

export function isRecord(val: unknown): val is Record<string, unknown> {
	return typeof val === 'object' && val !== null && !Array.isArray(val);
}

function isSessionMeta(val: unknown): val is SessionMeta {
	return (
		isRecord(val) &&
		typeof val.id === 'string' &&
		isStudioKind(val.kind) &&
		typeof val.title === 'string' &&
		typeof val.created === 'number' &&
		typeof val.updated === 'number'
	);
}

export function loadSessionIndex(): SessionMeta[] {
	const val = readJson<unknown>(INDEX_KEY, []);

	if (!Array.isArray(val)) {
		return [];
	}

	return val.filter(isSessionMeta).sort((a, b) => b.updated - a.updated);
}

const TIMER_STATUSES: readonly TimerStatus[] = ['idle', 'running', 'paused', 'expired', 'finished'];

function isFiniteNumber(val: unknown): val is number {
	return typeof val === 'number' && Number.isFinite(val);
}

function isTimerData(val: unknown): val is TimerData {
	return (
		isRecord(val) &&
		(val.duration === undefined || (isFiniteNumber(val.duration) && val.duration >= 0)) &&
		isFiniteNumber(val.remaining) &&
		val.remaining >= 0 &&
		(val.endsAt === undefined || isFiniteNumber(val.endsAt)) &&
		typeof val.status === 'string' &&
		(TIMER_STATUSES as readonly string[]).includes(val.status)
	);
}

function isBaseSession(val: Record<string, unknown>, id: string): boolean {
	return (
		val.id === id &&
		isStudioKind(val.kind) &&
		typeof val.title === 'string' &&
		isFiniteNumber(val.created) &&
		isFiniteNumber(val.updated) &&
		isTimerData(val.timer)
	);
}

function isQuizData(val: unknown, kind: 'multi' | 'short'): boolean {
	if (
		!isRecord(val) ||
		val.kind !== kind ||
		!Array.isArray(val.questions) ||
		val.questions.length === 0
	) {
		return false;
	}

	if (val.title !== undefined && typeof val.title !== 'string') {
		return false;
	}

	return val.questions.every((question) => {
		if (!isRecord(question) || typeof question.question !== 'string') {
			return false;
		}

		if (kind === 'multi') {
			return (
				Array.isArray(question.option) &&
				question.option.every((option) => typeof option === 'string') &&
				typeof question.answer === 'number' &&
				Number.isInteger(question.answer)
			);
		}

		return (
			Array.isArray(question.accepted) &&
			question.accepted.every((answer) => typeof answer === 'string')
		);
	});
}

function isStudioSession(val: unknown, id: string): val is StudioSession {
	if (!isRecord(val) || !isBaseSession(val, id)) {
		return false;
	}

	switch (val.kind) {
		case 'essay':
			return (
				typeof val.content === 'string' &&
				typeof val.mode === 'string' &&
				(val.pdf === undefined || typeof val.pdf === 'string')
			);
		case 'code':
			return (
				typeof val.content === 'string' &&
				typeof val.lang === 'string' &&
				(val.pdf === undefined || typeof val.pdf === 'string')
			);
		case 'multi':
		case 'short':
			return (
				isQuizData(val.quiz, val.kind) &&
				(val.answers === undefined ||
					val.answers === null ||
					(isRecord(val.answers) &&
						Object.values(val.answers).every(
							(answer) => typeof answer === 'number' || typeof answer === 'string'
						))) &&
				(val.currIndex === undefined || isFiniteNumber(val.currIndex)) &&
				typeof val.submitted === 'boolean'
			);
		default:
			return false;
	}
}

export function loadSession<T extends StudioSession>(id: string): T | null {
	if (!browser) {
		return null;
	}

	const val = readJson<unknown>(sessionKey(id), null);

	if (!isStudioSession(val, id)) {
		return null;
	}

	return val as T;
}

export function saveSession(session: StudioSession): boolean {
	if (!browser) {
		return false;
	}

	session.updated = Date.now();

	if (!writeJson(sessionKey(session.id), session)) {
		return false;
	}

	const index = loadSessionIndex().filter((entry) => entry.id !== session.id);
	index.unshift({
		id: session.id,
		kind: session.kind,
		title: session.title,
		created: session.created,
		updated: session.updated
	});

	const kept = index.slice(0, MAX_SESSIONS);

	if (!writeJson(INDEX_KEY, kept)) {
		return false;
	}

	for (const old of index.slice(MAX_SESSIONS)) {
		clear(sessionKey(old.id));
	}

	return true;
}

export function deleteSession(id: string): void {
	const index = loadSessionIndex().filter((entry) => entry.id !== id);
	writeJson(INDEX_KEY, index);
	clear(sessionKey(id));
}

export function loadUsageCounts(): Record<StudioKind, number> {
	const counts: Record<StudioKind, number> = {
		essay: 0,
		code: 0,
		multi: 0,
		short: 0
	};

	for (const entry of loadSessionIndex()) {
		counts[entry.kind]++;
	}

	return counts;
}

export function newId(): string {
	if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
		return crypto.randomUUID();
	}

	return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function defaultSessionTitle(label: string): string {
	const date = new Date().toLocaleDateString(undefined, {
		month: 'short',
		day: 'numeric'
	});

	return `${label} - ${date}`;
}
