export type StudioKind = 'essay' | 'code' | 'multi' | 'short';

export type AppPath = '/' | '/settings' | '/studios' | '/essay' | '/code' | '/multi' | '/short';

// Base for every studio instance - common information is shown on the user's sidebar
export default interface Studio {
	kind: StudioKind;
	title: string;
	desc: string;
	href: AppPath;
	img?: string;
	media?: string;
}

export const studios: Studio[] = [
	{
		kind: 'essay',
		title: 'Essay',
		href: '/essay',
		desc: 'A straight-forward simple or advanced text input for writting essays. A PDF can be placed along side the input. Can be timed or untimed.',
		img: '/media/essay/img.png',
		media: '/media/essay/gif.gif'
	},
	{
		kind: 'multi',
		title: 'Multi',
		href: '/multi',
		desc: 'An easy-to-use multiple choice question interface. Import your own questions using JSON or create them using the Creator. Can be timed or untimed.',
		img: '/media/multi/img.png',
		media: '/media/multi/multi.gif'
	},
	{
		kind: 'short',
		title: 'Short',
		href: '/short',
		desc: 'A simple interface for short answer questions. Import your questions using JSON or create them using the Creator. Can be timed or untimed.',
		img: '/media/short/img.png',
		media: '/media/short/gif.gif'
	},
	{
		kind: 'code',
		title: 'Code',
		href: '/code',
		desc: 'A simple interface for testing coding skills. Includes a basic code edtior with highlighting for some languages. A PDF can be placed along side the input. Can be timed or untimed.',
		img: '/media/code/img.png',
		media: '/media/code/gif.gif'
	}
];

export const studioByKind: Record<StudioKind, Studio> = Object.fromEntries(
	studios.map((studio) => [studio.kind, studio])
) as Record<StudioKind, Studio>;

export const studioKinds: readonly StudioKind[] = studios.map((studio) => studio.kind);

export function isStudioKind(val: unknown): val is StudioKind {
	return typeof val === 'string' && (studioKinds as readonly string[]).includes(val);
}
