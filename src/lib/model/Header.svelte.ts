import type { AppPath } from './Studios.svelte';

export default interface NavItem {
	title: string;
	href: AppPath;
	desc?: string;
	img?: string;
	media?: string;
}

export const headers: NavItem[] = [
	{
		title: 'Settings',
		href: '/settings'
	}
];
