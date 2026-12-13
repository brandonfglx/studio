export function countWords(val: string): number {
	const trimmed = val.trim();
	return trimmed ? trimmed.split(/\s+/).length : 0;
}

export function countChars(val: string): number {
	return val.length;
}

export function countLines(val: string): number {
	return val.split('\n').length;
}
