import type { Extension } from '@codemirror/state';
import { javascript } from '@codemirror/lang-javascript';
import { python } from '@codemirror/lang-python';
import { html } from '@codemirror/lang-html';
import { css } from '@codemirror/lang-css';
import { java } from '@codemirror/lang-java';
import { cpp } from '@codemirror/lang-cpp';
import { rust } from '@codemirror/lang-rust';
import type { CodeLanguage } from '#lib/model/session.ts';

export const CODE_LANGUAGES: ReadonlyArray<{ id: CodeLanguage; label: string }> = [
	{ id: 'js', label: 'JavaScript' },
	{ id: 'ts', label: 'TypeScript' },
	{ id: 'py', label: 'Python' },
	{ id: 'html', label: 'HTML' },
	{ id: 'css', label: 'CSS' },
	{ id: 'java', label: 'Java' },
	{ id: 'cpp', label: 'C / C++' },
	{ id: 'rust', label: 'Rust' },
	{ id: 'plain', label: 'Plain text' }
];

export function languageExtension(language: CodeLanguage): Extension {
	switch (language) {
		case 'js':
			return javascript();
		case 'ts':
			return javascript({ typescript: true });
		case 'py':
			return python();
		case 'html':
			return html();
		case 'css':
			return css();
		case 'java':
			return java();
		case 'cpp':
			return cpp();
		case 'rust':
			return rust();
		default:
			return [];
	}
}
