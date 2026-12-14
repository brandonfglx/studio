import type { MultiQuestion, QuizData, ShortQuestion } from '#lib/model/session.ts';
import { isRecord } from '#lib/utils/store.ts';

const MAX_QUIZ_JSON_LENGTH = 1_000_000;
const MAX_QUESTIONS = 500;

export type QuizType = 'multi' | 'short';

interface ParseOk {
	ok: true;
	quiz: QuizData;
}

interface ParseFail {
	ok: false;
	errors: string[];
}

export type QuizParseResult = ParseOk | ParseFail;

export function parseQuizJson(raw: string, kind: QuizType): QuizParseResult {
	if (!raw.trim()) {
		return { ok: false, errors: ['Paste or upload JSON first.'] };
	}

	if (raw.length > MAX_QUIZ_JSON_LENGTH) {
		return { ok: false, errors: ['JSON is too large (max 1 MB).'] };
	}

	let parsed: unknown;

	try {
		parsed = JSON.parse(raw);
	} catch (error) {
		const msg = error instanceof Error ? error.message : 'unknown error';
		return { ok: false, errors: [`Invalid JSON: ${msg}`] };
	}

	const root = Array.isArray(parsed) ? { questions: parsed } : parsed;

	if (!isRecord(root)) {
		return { ok: false, errors: ['Expected a JSON array or an object with a questions array.'] };
	}

	const rawQs = root.questions;

	if (!Array.isArray(rawQs)) {
		return { ok: false, errors: ['Missing questions'] };
	}

	if (rawQs.length === 0) {
		return { ok: false, errors: ['No questions found'] };
	}

	if (rawQs.length > MAX_QUESTIONS) {
		return { ok: false, errors: [`Too many questions (max ${MAX_QUESTIONS}).`] };
	}

	const title = typeof root.title === 'string' && root.title.trim() ? root.title.trim() : undefined;
	const errors: string[] = [];

	if (kind === 'multi') {
		const questions: MultiQuestion[] = [];

		rawQs.forEach((entry, index) => {
			const label = `Question ${index + 1}`;

			if (!isRecord(entry)) {
				errors.push(`${label}: must be a record`);
				return;
			}

			const question = typeof entry.question === 'string' ? entry.question.trim() : '';

			if (!question) {
				errors.push(`${label}: question cannot be empty`);
				return;
			}

			const rawOptions = entry.options;

			if (!Array.isArray(rawOptions) || rawOptions.length < 2) {
				errors.push(`${label}: invalid options`);
				return;
			}

			const options = rawOptions.map((option) => (typeof option === 'string' ? option.trim() : ''));

			if (options.some((option) => !option)) {
				errors.push(`${label}: every option cannot be empty`);
				return;
			}

			const answer = entry.answer;
			let correct: number;

			if (typeof answer === 'number' && Number.isInteger(answer)) {
				correct = answer;
			} else if (typeof answer === 'string') {
				correct = options.findIndex((opt) => opt === answer.trim());
			} else {
				errors.push(`${label}: answer must be an option index or option text`);
				return;
			}

			if (correct < 0 || correct >= options.length) {
				errors.push(`${label}: invalid answer`);
				return;
			}

			questions.push({ question, option: options, answer: correct });
		});

		if (errors.length) {
			return { ok: false, errors };
		}

		return {
			ok: true,
			quiz: { kind: 'multi', title, questions }
		};
	}

	const questions: ShortQuestion[] = [];

	rawQs.forEach((entry, index) => {
		const label = `Question ${index + 1}`;

		if (!isRecord(entry)) {
			errors.push(`${label}: must be a record`);
			return;
		}

		const question = typeof entry.question === 'string' ? entry.question.trim() : '';

		if (!question) {
			errors.push(`${label}: question cannot be empty`);
			return;
		}

		const answer = entry.answer;
		const rawAnswers = Array.isArray(answer) ? answer : [answer];

		if (
			rawAnswers.length === 0 ||
			!rawAnswers.every((val) => typeof val === 'string' && val.trim().length > 0)
		) {
			errors.push(`${label}: answer must be a string or array of strings.`);
			return;
		}

		const accepted = rawAnswers.map((val) => (val as string).trim());
		questions.push({ question, accepted });
	});

	if (errors.length) {
		return { ok: false, errors };
	}

	return {
		ok: true,
		quiz: { kind: 'short', title, questions }
	};
}

export function normalizeAnswer(val: string): string {
	return val
		.normalize('NFKC')
		.trim()
		.toLowerCase()
		.replace(/\s+/g, ' ')
		.replace(/[.!?]+$/, '')
		.trim();
}

export function isAnswerCorrect(
	quiz: QuizData,
	index: number,
	val: number | string | undefined
): boolean {
	const question = quiz.questions[index];

	if (!question) {
		return false;
	}

	if (quiz.kind === 'multi') {
		return typeof val === 'number' && val === (question as MultiQuestion).answer;
	}

	if (typeof val !== 'string') {
		return false;
	}

	const normalized = normalizeAnswer(val);
	return (question as ShortQuestion).accepted.some((ans) => normalizeAnswer(ans) === normalized);
}

export function isAnswered(
	quiz: QuizData,
	index: number,
	answers: Record<number, number | string>
): boolean {
	const val = answers[index];

	if (quiz.kind === 'multi') {
		return typeof val === 'number' && Number.isInteger(val);
	}

	return typeof val === 'string' && val.trim().length > 0;
}

export function answeredCount(quiz: QuizData, answers: Record<number, number | string>): number {
	return quiz.questions.reduce(
		(total, _, index) => total + (isAnswered(quiz, index, answers) ? 1 : 0),
		0
	);
}

export function gradeQuiz(quiz: QuizData, answers: Record<number, number | string>): number {
	return quiz.questions.reduce(
		(total, _, index) => total + (isAnswerCorrect(quiz, index, answers[index]) ? 1 : 0),
		0
	);
}
