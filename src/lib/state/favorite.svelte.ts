import { browser } from '$app/env';
import { isStudioKind, type StudioKind } from '#lib/model/Studios.svelte.ts';
import { readJson, writeJson } from '#lib/utils/storage.ts';

const STORAGE_KEY = 'studio.favorites.v1';

export const favorites = $state<StudioKind[]>([]);

let loaded = false;

export function loadFavorites(): void {
	if (!browser || loaded) {
		return;
	}

	loaded = true;
	const val = readJson<unknown>(STORAGE_KEY, []);

	if (!Array.isArray(val)) {
		return;
	}

	const valid = val.filter((kind): kind is StudioKind => isStudioKind(kind));

	favorites.splice(0, favorites.length, ...valid);
}

export function isFavorite(kind: StudioKind): boolean {
	return favorites.includes(kind);
}

export function toggleFavorite(kind: StudioKind): void {
	const index = favorites.indexOf(kind);

	if (index === -1) {
		favorites.push(kind);
	} else {
		favorites.splice(index, 1);
	}

	if (browser) {
		writeJson(STORAGE_KEY, favorites);
	}
}
