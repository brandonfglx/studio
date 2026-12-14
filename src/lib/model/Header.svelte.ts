import type { AppPath } from '#lib/model/Studios.svelte.ts';

export default interface NavItem {
	title: string;
	href: AppPath;
}

export const headers: NavItem[] = [
	{
		title: 'Settings',
		href: '/settings'
	}
];
