export const categories = {
	sorting: {
		title: "Sorting Algorithms",
		href: "/dashboard/algorithms/sorting",
		description: "Arrange values and compare how sorting algorithms move data.",
	},
	searching: {
		title: "Searching Algorithms",
		href: "/dashboard/algorithms/searching",
		description: "Find a target and see how each search narrows its work.",
	},
	structures: {
		title: "Data Structures",
		href: "/dashboard/structures",
		description: "Explore how stacks, queues, and linked lists store and move data.",
	},
} as const;

export type TopicCategory = keyof typeof categories;
export const categoryKeys = Object.keys(categories) as TopicCategory[];
export const difficulties = ["Easy", "Medium", "Hard"] as const;
export type Difficulty = (typeof difficulties)[number];

type Topic = {
	slug: string;
	title: string;
	category: TopicCategory;
	difficulty: Difficulty;
	description: string;
	time: string;
	space: string;
	prerequisite: string;
	views: readonly string[];
};

const sortViews = ["Bars", "Nodes"];
const barView = ["Bars"];
const operationsView = ["Operations"];

export const topics = [
	{
		slug: "bubble",
		title: "Bubble Sort",
		category: "sorting",
		difficulty: "Easy",
		description: "Compare adjacent values and swap pairs that are out of order.",
		time: "O(n²) average and worst",
		space: "O(1) auxiliary",
		prerequisite: "Arrays and comparisons",
		views: sortViews,
	},
	{
		slug: "insertion",
		title: "Insertion Sort",
		category: "sorting",
		difficulty: "Easy",
		description: "Insert each value into the sorted prefix by shifting larger values.",
		time: "O(n²) average and worst",
		space: "O(1) auxiliary",
		prerequisite: "Arrays and comparisons",
		views: sortViews,
	},
	{
		slug: "selection",
		title: "Selection Sort",
		category: "sorting",
		difficulty: "Easy",
		description: "Find the smallest remaining value and move it into place.",
		time: "O(n²) in all cases",
		space: "O(1) auxiliary",
		prerequisite: "Arrays and comparisons",
		views: sortViews,
	},
	{
		slug: "merge",
		title: "Merge Sort",
		category: "sorting",
		difficulty: "Medium",
		description: "Divide the array into halves, then merge sorted ranges.",
		time: "O(n log n) in all cases",
		space: "O(n) auxiliary",
		prerequisite: "Arrays and recursion",
		views: sortViews,
	},
	{
		slug: "quick",
		title: "Quick Sort",
		category: "sorting",
		difficulty: "Medium",
		description: "Partition around a pivot and sort each resulting range.",
		time: "O(n log n) average, O(n²) worst",
		space: "O(log n) average call stack",
		prerequisite: "Arrays and recursion",
		views: sortViews,
	},
	{
		slug: "heap",
		title: "Heap Sort",
		category: "sorting",
		difficulty: "Hard",
		description: "Build a max heap and move its largest values into sorted positions.",
		time: "O(n log n) worst",
		space: "O(1) with iterative heapify",
		prerequisite: "Arrays and binary heaps",
		views: sortViews,
	},
	{
		slug: "linear",
		title: "Linear Search",
		category: "searching",
		difficulty: "Easy",
		description: "Check values in order until the target is found or the array ends.",
		time: "O(n) worst",
		space: "O(1) auxiliary",
		prerequisite: "Arrays and comparisons",
		views: barView,
	},
	{
		slug: "binary",
		title: "Binary Search",
		category: "searching",
		difficulty: "Easy",
		description: "Find a target in a sorted array by halving the search range.",
		time: "O(log n) worst",
		space: "O(1) with iteration",
		prerequisite: "Arrays sorted in ascending order",
		views: barView,
	},
	{
		slug: "stack",
		title: "Stack",
		category: "structures",
		difficulty: "Easy",
		description: "Push, pop, and peek using last-in, first-out (LIFO) order.",
		time: "O(1) pop and peek, amortized O(1) array push",
		space: "O(n) storage",
		prerequisite: "No prerequisites",
		views: operationsView,
	},
	{
		slug: "queue",
		title: "Queue",
		category: "structures",
		difficulty: "Easy",
		description: "Enqueue and dequeue using first-in, first-out (FIFO) order.",
		time: "O(1) enqueue and dequeue with a linked or ring queue",
		space: "O(n) storage",
		prerequisite: "No prerequisites",
		views: operationsView,
	},
	{
		slug: "linkedlist",
		title: "Linked List",
		category: "structures",
		difficulty: "Medium",
		description: "Connect nodes with pointers and explore insertion, deletion, and search.",
		time: "O(n) search, O(1) insertion after a known node",
		space: "O(n) storage",
		prerequisite: "References and nodes",
		views: operationsView,
	},
] as const satisfies readonly Topic[];

export type CatalogTopic = (typeof topics)[number];
export type TopicSlug = CatalogTopic["slug"];

export function topicHref(topic: CatalogTopic) {
	return `${categories[topic.category].href}/${topic.slug}`;
}

export function topicsIn(category: TopicCategory) {
	return topics.filter((topic) => topic.category === category);
}
