import type { StudioSession } from '#lib/model/session.ts';
import { createDebouncedSaver } from '#lib/utils/debounce.ts';
import { saveSession } from '#lib/utils/store.ts';

export interface StartConfig {
	title: string;
	time: number;
	untimed: boolean;
}

export interface SessionPersister {
	schedule: () => void;
	persistNow: () => void;
	destroy: () => void;
}

export function createSessionPersister<T extends StudioSession>(
	getSession: () => T | null,
	callbacks?: { onSaved?: () => void; onError?: () => void }
): SessionPersister {
	function save(): boolean {
		const session = getSession();

		if (!session) {
			return false;
		}

		if (saveSession(session)) {
			callbacks?.onSaved?.();
			return true;
		}

		callbacks?.onError?.();
		return false;
	}

	const saver = createDebouncedSaver(save);

	return {
		schedule() {
			if (getSession()) {
				saver.schedule();
			}
		},
		persistNow() {
			saver.cancel();
			save();
		},
		destroy() {
			saver.cancel();
			save();
		}
	};
}

const MAX_PDF_SIZE = 25 * 1024 * 1024;

export function replacePdfUrl(
	currentUrl: string | null,
	file: File
): { url: string | null; error: string | null } {
	if (!file.name.toLowerCase().endsWith('.pdf')) {
		return { url: currentUrl, error: 'Choose a PDF file.' };
	}

	if (file.size > MAX_PDF_SIZE) {
		return { url: currentUrl, error: 'PDF is too large (max 25 MB).' };
	}

	if (currentUrl) {
		URL.revokeObjectURL(currentUrl);
	}

	return { url: URL.createObjectURL(file), error: null };
}

export function clearPdfUrl(currentUrl: string | null): null {
	if (currentUrl) {
		URL.revokeObjectURL(currentUrl);
	}

	return null;
}
