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

export function playBeep(): void {
	const ctx = getContext();

	if (!ctx) {
		return;
	}

	if (ctx.state === 'suspended') {
		void ctx.resume();
	}

	const now = ctx.currentTime;
	const oscillator = ctx.createOscillator();
	const gain = ctx.createGain();

	oscillator.type = 'sine';
	oscillator.frequency.setValueAtTime(880, now);
	gain.gain.setValueAtTime(0.0001, now);
	gain.gain.exponentialRampToValueAtTime(0.2, now + 0.01);
	gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.35);

	oscillator.connect(gain);
	gain.connect(ctx.destination);
	oscillator.start(now);
	oscillator.stop(now + 0.36);
}
