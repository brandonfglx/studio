import type NavItem from "./Header.svelte";

// Base for every studio instance - common information is shown on the user's sidebar
export default interface Studio {
	name: string,
	desc: string,
	dateCreated: Date,
	dateAccessed: Date,
}

export const studios: NavItem[] = [
	{
		title: "Essay",
		href: "/essay",
		desc: "A straight-forward simple or advanced text input for writting essays. A PDF can be placed along side the input. Can be timed or untimed.",
		img: "/media/essay/img.png",
		media: "/media/essay/gif.gif",
	},
	{
		title: "Multi",
		href: "/multi",
		desc: "An easy-to-use multiple choice question interface. Import your own questions using JSON or create them using the Creator. Can be timed or untimed.",
		img: "/media/multi/img.png",
		media: "/media/multi/multi.gif",
	},
	{
		title: "Short",
		href: "/short",
		desc: "A simple interface for short answer questions. Import your questions using JSON or create them using the Creator. Can be timed or untimed.",
		img: "/media/short/img.png",
		media: "/media/short/gif.gif",
	},
	{
		title: "Code",
		href: "/code",
		desc: "A simple interface for testing coding skills. Includes a basic code edtior with highlighting for some languages. A PDF can be placed along side the input. Can be timed or untimed.",
		img: "/media/code/img.png",
		media: "/media/code/gif.gif",
	},
];