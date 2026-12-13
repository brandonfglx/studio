export interface DebouncedSaver {
	schedule: () => void;
	flush: () => void;
	cancel: () => void;
}

export function createDebouncedSaver(fn: () => void, delay = 750): DebouncedSaver {
	let timeout: ReturnType<typeof setTimeout> | undefined;

	const cancel = () => {
		if (timeout !== undefined) {
			clearTimeout(timeout);
			timeout = undefined;
		}
	};

	const flush = () => {
		cancel();
		fn();
	};

	const schedule = () => {
		cancel();
		timeout = setTimeout(() => {
			timeout = undefined;
			fn();
		}, delay);
	};

	return { schedule, flush, cancel };
}
