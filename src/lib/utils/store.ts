import { browser } from '$app/env';
import { isStudioKind, type StudioKind } from '#lib/model/Studios.svelte.ts';
import type { SessionMeta, StudioSession } from '../model/session';
import { readJson, clear, writeJson } from './storage';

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

export function loadSession<T extends StudioSession>(id: string): T | null {
	if (!browser) {
		return null;
	}

	const val = readJson<unknown>(sessionKey(id), null);

	if (!isRecord(val) || val.id !== id) {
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

	return `${label} -  ${date}`;
}
