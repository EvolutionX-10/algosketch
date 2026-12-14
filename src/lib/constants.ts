import { categories, topicsIn, type TopicCategory } from "./topic-catalog";

export const baseUrl = "https://algosketch.vercel.app";

interface NavItem {
	title: string;
	url: string;
	items?: NavItem[];
}

const topicLinks = (category: TopicCategory): NavItem[] =>
	topicsIn(category).map(({ title, slug }) => ({ title, url: slug }));

export const navData: NavItem[] = [
	{
		title: "Algorithms",
		url: "algorithms",
		items: (["sorting", "searching"] as const).map((category) => ({
			title: categories[category].title,
			url: category,
			items: topicLinks(category),
		})),
	},
	{ title: categories.structures.title, url: "structures", items: topicLinks("structures") },
];
