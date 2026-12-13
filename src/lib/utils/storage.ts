import { browser } from '$app/env';

export function readJson<T>(key: string, fallback: T): T {
	if (!browser) {
		return fallback;
	}

	try {
		const raw = localStorage.getItem(key);
		return raw ? (JSON.parse(raw) as T) : fallback;
	} catch {
		return fallback;
	}
}

export function writeJson(key: string, val: unknown): boolean {
	if (!browser) {
		return false;
	}

	try {
		localStorage.setItem(key, JSON.stringify(val));
		return true;
	} catch (error) {
		const msg = error instanceof Error ? error.message : String(error);
		console.warn(`Unable to save user data to '${key}': ${msg}`);
		return false;
	}
}

export function clear(key: string): boolean {
	if (!browser) {
		return false;
	}

	try {
		localStorage.removeItem(key);
		return true;
	} catch {
		return false;
	}
}
