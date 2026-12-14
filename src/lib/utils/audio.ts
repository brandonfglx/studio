let context: AudioContext | null = null;

function getContext(): AudioContext | null {
	if (typeof window === 'undefined') {
		return null;
	}

	try {
		context ??= new AudioContext();
		return context;
	} catch {
		return null;
	}
}

export function unlockAudio(): void {
	const ctx = getContext();

	if (ctx?.state === 'suspended') {
		void ctx?.resume();
	}
}

export async function playBeep(): Promise<void> {
	const ctx = getContext();

	if (!ctx) {
		return;
	}

	if (ctx.state === 'suspended') {
		try {
			await ctx.resume();
		} catch {
			return;
		}
	}

	if (ctx.state !== 'running') {
		return;
	}

	// Ring three times so a single missed beep doesn't go unnoticed.
	const pulses = 3;
	const beepDuration = 0.35;
	const gap = 0.15;
	const startAt = ctx.currentTime;

	for (let i = 0; i < pulses; i++) {
		const start = startAt + i * (beepDuration + gap);
		const oscillator = ctx.createOscillator();
		const gain = ctx.createGain();

		oscillator.type = 'sine';
		oscillator.frequency.setValueAtTime(880, start);
		gain.gain.setValueAtTime(0.0001, start);
		gain.gain.exponentialRampToValueAtTime(0.25, start + 0.01);
		gain.gain.exponentialRampToValueAtTime(0.0001, start + beepDuration);

		oscillator.connect(gain);
		gain.connect(ctx.destination);
		oscillator.start(start);
		oscillator.stop(start + beepDuration + 0.01);
	}
}
