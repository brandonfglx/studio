export default interface NavItem {
	title: string,
	href: string,
	desc?: string,
	img?: string,
	media?: string,
}

export const headers: NavItem[] = [
	{
		title: "About",
		href: "../about"
	}
];