import { browser } from '$app/env';
import { readJson, writeJson } from '#lib/utils/storage.ts';

export type Theme = 'system' | 'light' | 'dark';
export type Font = 'sans' | 'serif' | 'mono' | 'legible';
export type LineSpacing = 'normal' | 'large';

export interface Settings {
	theme: Theme;
	textScale: number;
	font: Font;
	lineSpacing: LineSpacing;
	timerSound: boolean;
	timerFlash: boolean;
}

export const DEFAULT_SETTINGS: Settings = {
	theme: 'system',
	textScale: 1,
	font: 'mono',
	lineSpacing: 'normal',
	timerSound: true,
	timerFlash: true
};

const STORAGE_KEY = 'studio.settings.v1';
const TEXT_SCALES = [0.9, 1, 1.15, 1.3];

export const settings = $state<Settings>({ ...DEFAULT_SETTINGS });

let loaded = false;

function pick<T extends string>(val: unknown, allowed: readonly T[], fallback: T): T {
	return typeof val === 'string' && (allowed as readonly string[]).includes(val)
		? (val as T)
		: fallback;
}

function sanitize(val: unknown): Settings {
	const source = val && typeof val === 'object' ? (val as Record<string, unknown>) : {};

	const textScale =
		typeof source.textScale === 'number' && TEXT_SCALES.includes(source.textScale)
			? source.textScale
			: DEFAULT_SETTINGS.textScale;

	const timerSound =
		typeof source.timerSound === 'boolean' ? source.timerSound : DEFAULT_SETTINGS.timerSound;

	const timerFlash =
		typeof source.timerFlash === 'boolean' ? source.timerFlash : DEFAULT_SETTINGS.timerFlash;

	return {
		theme: pick(source.theme, ['system', 'light', 'dark'] as const, DEFAULT_SETTINGS.theme),
		textScale,
		font: pick(source.font, ['sans', 'serif', 'mono', 'legible'] as const, DEFAULT_SETTINGS.font),
		lineSpacing: pick(
			source.lineSpacing,
			['normal', 'large'] as const,
			DEFAULT_SETTINGS.lineSpacing
		),
		timerSound,
		timerFlash
	};
}

export function loadSettings(): void {
	if (!browser || loaded) {
		if (browser) {
			applySettings();
		}

		return;
	}

	loaded = true;
	Object.assign(settings, sanitize(readJson<unknown>(STORAGE_KEY, null)));
	applySettings();
}

export function saveSettings(): void {
	if (!browser) {
		return;
	}

	writeJson(STORAGE_KEY, settings);
}

export function applySettings(): void {
	if (!browser) {
		return;
	}

	const root = document.documentElement;
	const theme =
		settings.theme === 'system'
			? window.matchMedia('(prefers-color-scheme: dark)').matches
				? 'dark'
				: 'light'
			: settings.theme;

	root.classList.toggle('dark', theme === 'dark');
	root.style.colorScheme = theme;
	root.style.setProperty('--text-scale', String(settings.textScale));
	root.dataset.font = settings.font;
	root.dataset.lineSpacing = settings.lineSpacing;
}

export function resetSettings(): void {
	Object.assign(settings, DEFAULT_SETTINGS);
	applySettings();
	saveSettings();
}
