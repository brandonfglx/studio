import type { TimerData } from '#lib/model/session.ts';

export function createTimer(duration?: number): TimerData {
	return {
		duration,
		remaining: duration ?? 0,
		endsAt: undefined,
		status: 'idle'
	};
}

export function startTimer(timer: TimerData, now = Date.now()): void {
	if (timer.duration === undefined) {
		timer.remaining = 0;
		timer.endsAt = undefined;
		timer.status = 'idle';
		return;
	}

	timer.remaining = timer.duration;
	timer.endsAt = now + timer.duration * 1000;
	timer.status = 'running';
}

export function pauseTimer(timer: TimerData, now = Date.now()): void {
	if (timer.status !== 'running') {
		return;
	}

	timer.remaining = remaining(timer, now);
	timer.endsAt = undefined;
	timer.status = timer.remaining > 0 ? 'paused' : 'expired';
}

export function resumeTimer(timer: TimerData, now = Date.now()): void {
	if (timer.status !== 'paused') {
		return;
	}

	if (timer.remaining <= 0) {
		timer.status = 'expired';
		return;
	}

	timer.endsAt = now + timer.remaining * 1000;
	timer.status = 'running';
}

export function finishTimer(timer: TimerData, now = Date.now()): void {
	if (timer.status === 'running') {
		timer.remaining = remaining(timer, now);
		timer.endsAt = undefined;
	}

	if (timer.status !== 'expired') {
		timer.status = 'finished';
	}
}

export function syncTimer(timer: TimerData, now = Date.now()): void {
	if (timer.status !== 'running' || timer.endsAt === undefined) {
		return;
	}

	timer.remaining = remaining(timer, now);

	if (timer.remaining <= 0) {
		timer.remaining = 0;
		timer.endsAt = undefined;
		timer.status = 'expired';
	}
}

export function remaining(timer: TimerData, now = Date.now()): number {
	if (timer.status === 'running' && timer.endsAt !== undefined) {
		return Math.max(0, Math.ceil((timer.endsAt - now) / 1000));
	}

	return Math.max(0, timer.remaining);
}

export function progress(timer: TimerData, now = Date.now()): number {
	if (!timer.duration || timer.duration <= 0) {
		return 0;
	}

	return Math.max(0, Math.min(100, (remaining(timer, now) / timer.duration) * 100));
}

export function format(secs: number): string {
	const safe = Math.max(0, Math.floor(secs));
	const mins = Math.floor(safe / 60);
	return `${String(mins).padStart(2, '0')}:${String(safe % 60).padStart(2, '0')}`;
}
